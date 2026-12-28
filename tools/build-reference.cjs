/* Generate the parts of the documentation that are derivable from the sources.
 *
 * A token table transcribed by hand goes stale within a release. Everything
 * here is written from `tokens/`, `packages/npm/assets/shaders/` and the motion
 * recipes, so the documentation cannot disagree with what ships.
 *
 * Whole-file outputs are written directly. Sections inside a hand-written page
 * are delimited by <!-- generated:NAME --> ... <!-- /generated:NAME --> markers
 * so prose and generated tables can share one source file.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const spring = require(path.join(ROOT, 'packages/npm/assets/core/spring.js'));

const read = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const esc = s => String(s).replace(/\|/g, '\\|');

/* ---------- tokens ---------- */

function leaves(node, trail, out) {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    const next = [...trail, key];
    if (value && value.$value !== undefined) out.push({ name: next.join('.'), token: value });
    else if (value && typeof value === 'object') leaves(value, next, out);
  }
}

function formatValue(v) {
  if (typeof v === 'object' && v !== null) return '`' + JSON.stringify(v) + '`';
  return '`' + v + '`';
}

const TIERS = {
  primitive: ['Primitive', 'Raw values. A component never references a primitive directly: a primitive is what a semantic token points at, so the meaning can be re-pointed without editing every use site.'],
  semantic: ['Semantic', 'What a value means: the surface a card sits on, the duration a control settles over. Components consume this tier and nothing below it.'],
  component: ['Component', 'Values that belong to one component family and would be wrong to reuse elsewhere. This tier exists so a component can be specific without inventing a private constant.'],
};

function tokensPage() {
  const tokens = read('packages/npm/tokens/prismata.tokens.json');
  const deprecated = tokens.$deprecated || {};
  const lines = [
    '# Tokens',
    '',
    'Every value Prismata ships, from `packages/npm/tokens/prismata.tokens.json`, a W3C Design',
    'Tokens (DTCG) file. It is generated from `baseline/record/values.json` in Prismata\'s',
    'repository, the one place a value is edited. This page is written by',
    '`tools/build-reference.cjs`, and the next build overwrites any edit made here by hand.',
    '',
    '## How the three tiers work',
    '',
    'Prismata resolves a value through three tiers, and the direction is one way only:',
    'a component reads a semantic token, a semantic token reads a primitive, and nothing',
    'reads upward. A palette swap is therefore a change to one tier, with no search',
    'across the codebase.',
    '',
    '```',
    'component.action.radius  →  semantic.shape.pill  →  primitive.distance.full',
    '```',
    '',
    '**A component that reads a primitive directly is a bug.** It works, and it opts that',
    'component out of every theme, mode and palette change made at the semantic tier.',
    '`tools/validate-tokens.cjs` checks the direction of every reference.',
    '',
  ];
  const all = [];
  leaves(tokens, [], all);
  for (const [tier, [label, blurb]] of Object.entries(TIERS)) {
    const rows = all.filter(t => t.name.startsWith(tier + '.'));
    if (!rows.length) continue;
    lines.push(`## ${label} tokens`, '', blurb, '', `${rows.length} tokens.`, '');
    // Group by the segment below the tier, so the tables stay readable.
    const groups = new Map();
    for (const row of rows) {
      const group = row.name.split('.')[1];
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(row);
    }
    for (const [group, items] of groups) {
      lines.push(`### ${label} · ${group}`, '',
        '| Token | Type | Value | Meaning |', '| --- | --- | --- | --- |');
      for (const { name, token } of items) {
        const note = deprecated[name] ? ` **Deprecated**: ${deprecated[name]}` : '';
        lines.push(`| \`${name}\` | ${token.$type || 'None'} | ${formatValue(token.$value)} | ${esc(token.$description || 'None')}${note} |`);
      }
      lines.push('');
    }
  }
  const dep = Object.entries(deprecated);
  if (dep.length) {
    lines.push('## Deprecations', '',
      'A deprecated token still resolves. Its name is kept, and listed here, only so',
      'adopters can migrate before it is removed.',
      '', '| Token | Replacement or reason |', '| --- | --- |');
    for (const [name, why] of dep) lines.push(`| \`${name}\` | ${esc(why)} |`);
    lines.push('');
  }
  return lines.join('\n');
}

/* ---------- motion recipes ---------- */

function recipeSection() {
  const motion = read('packages/npm/tokens/motion-recipes.json');
  const lines = [
    `All ${motion.recipes.length} recipes in ${new Set(motion.recipes.map(r => r.category)).size} categories, generated from \`packages/npm/tokens/motion-recipes.json\`. Damping ratio and`,
    'overshoot are derived from each recipe\'s spring by `packages/npm/assets/core/spring.js`, so a',
    'retuned spring cannot leave a stale number in this table.',
    '',
    'A damping ratio below 1 overshoots and settles back; exactly 1 is the fastest approach',
    'with no overshoot; above 1 crawls in without ever passing the target. Which one is',
    'correct is a material question; see the signature policy below.',
    '',
  ];
  const categories = [...new Set(motion.recipes.map(r => r.category))];
  for (const category of categories) {
    const rows = motion.recipes.filter(r => r.category === category);
    lines.push(`#### ${category}`, '',
      '| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const r of rows) {
      /* A continuous recipe has no spring, because it has no rest position to
         settle to. Asking spring.js for its damping ratio would return the
         defaults' ratio and print physics the recipe does not have. */
      let zetaCell, over;
      if (!r.spring) {
        zetaCell = 'linear loop';
        over = 'None';
      } else {
        const peak = spring.peakOvershoot(r.spring);
        zetaCell = spring.dampingRatio(r.spring).toFixed(3);
        over = peak > 0.001 ? `${(peak * 100).toFixed(1)}%` : 'none';
      }
      const stagger = r.stagger ? ` Staggered ${r.stagger.step}ms per mark, up to ${r.stagger.maxMarks}.` : '';
      lines.push(`| \`${r.id}\`: ${esc(r.label)} | ${r.duration}ms | ${r.signature || 'None'} | ${r.material || 'None'} | ${zetaCell} | ${over} | ${esc((r.use || 'None') + stagger)} | ${esc(r.reduced || 'None')} |`);
    }
    lines.push('');
  }
  lines.push('**Spring policy.** ' + motion.springPolicy, '');
  lines.push('**Continuous policy.** ' + motion.continuousPolicy, '');
  lines.push('**Stagger policy.** ' + motion.staggerPolicy, '');
  lines.push('**Travel policy.** ' + motion.travelPolicy, '');
  lines.push('**Incompressibility.** ' + motion.incompressibility, '');
  return lines.join('\n');
}

/* ---------- shader contract ---------- */

function shaderSection() {
  const m = read('packages/npm/assets/shaders/manifest.json');
  const lines = [
    `Generated from \`packages/npm/assets/shaders/manifest.json\` (version ${m.version}).`,
    '',
    '**The contract is the uniform set, not the GLSL.** A platform that honours these',
    'uniforms has implemented Prismata\'s shader layer correctly, whether it does so in',
    'GLSL, Metal or AGSL. The `.frag` files in this repository are one implementation.',
    '',
    '### Uniforms', '',
    '| Uniform | Type | Meaning |', '| --- | --- | --- |',
  ];
  for (const [name, u] of Object.entries(m.uniforms)) {
    lines.push(`| \`${name}\` | ${u.type || 'None'} | ${esc(u.description || u.meaning || 'None')} |`);
  }
  lines.push('', '### Shaders', '');
  for (const s of m.shaders) {
    lines.push(`#### \`${s.id}\``, '',
      `- **Material**: ${s.material}`,
      `- **Signatures**: ${(s.signatures || []).join(', ') || 'None'}`,
      `- **Blend mode**: \`${s.blend}\``,
      `- **Degrades to**: ${s.degradesTo || 'the CSS approximation'}`,
      '', esc(s.claim || ''), '');
  }
  if (m.compositing) {
    lines.push('### Compositing', '');
    for (const [k, v] of Object.entries(m.compositing)) {
      lines.push(`**${k}**: ${typeof v === 'string' ? v : JSON.stringify(v)}`, '');
    }
  }
  if (m.opticalModel) {
    lines.push('### The optical model', '');
    for (const [k, v] of Object.entries(m.opticalModel)) {
      lines.push(`**${k}**: ${typeof v === 'string' ? v : JSON.stringify(v)}`, '');
    }
  }
  if (m.platformMapping) {
    lines.push('### Platform mapping', '', '| Platform | Shading language |', '| --- | --- |');
    for (const [k, v] of Object.entries(m.platformMapping)) lines.push(`| ${k} | ${esc(v)} |`);
    lines.push('');
  }
  return lines.join('\n');
}


/* ---------- the component recipe catalog ---------- */

function componentRecipeTable() {
  const motion = read('packages/npm/tokens/motion-recipes.json');
  const lines = ['| ID | Material / behavior | Engine | Base duration | Intended use |',
                 '|---|---|---|---|---|'];
  for (const r of motion.recipes) {
    const length = r.loop ? `${r.duration}ms per cycle, while pending` : `${r.duration}ms`;
    lines.push(`| \`${r.id}\` | ${r.material} / ${r.signature} | ${r.engine} | ${length} | ${esc(r.use || 'None')} |`);
  }
  return lines.join('\n');
}


/* ---------- values that live in the token file ---------- */

/* These tables are written from the numbers in `packages/npm/tokens/prismata.json`
   rather than transcribed, because a transcribed material recipe disagrees with
   the build sooner or later, and the material specification may never drift. */

function defaultsTable() {
  const tokens = read('packages/npm/tokens/prismata.tokens.json');
  const ranges = tokens.semantic.range;
  const label = {
    atmosphere: 'Color atmosphere', translucency: 'Frost base tint', elevation: 'Elevation',
    radius: 'Corner radius', motionSpeed: 'Motion speed',
  };
  const unit = { radius: 'px', motionSpeed: '\u00d7' };
  const lines = ['| Setting | Recommended default | Valid range |', '|---|---|---|'];
  for (const [key, token] of Object.entries(ranges)) {
    if (key.startsWith('$')) continue;
    const range = /range ([\d.]+)-([\d.]+)/.exec(token.$description || '');
    const u = unit[key] ?? '%';
    lines.push(`| ${label[key] || key} | ${token.$value}${u} | ${range ? `${range[1]}${u} to ${range[2]}${u}` : 'None'} |`);
  }
  const d = tokens.semantic.default;
  for (const [key, token] of Object.entries(d)) {
    if (key.startsWith('$')) continue;
    const words = key.replace(/([A-Z])/g, ' $1').toLowerCase();
    lines.push(`| ${words[0].toUpperCase() + words.slice(1)} | \`${token.$value}\` | None |`);
  }
  return lines.join('\n');
}

function materialRecipeTable() {
  const r = read('packages/npm/tokens/prismata.json').material;
  const pct = v => `${Math.round(v * 100)}%`;
  const rows = [
    ['Plastic', 'Opaque. No backdrop filter at all.', 'None'],
    ['Frost', `${r.frostBlur}px blur, ${r.frostSaturation}% saturation`, `grain ${r.grainOpacity}`],
    ['Resin', `${r.glassBlur}px blur, ${r.glassSaturation}% saturation`, `fixed ${pct(r.glassOpacity)} fill, both modes`],
    ['Haze', `${pct(r.contentOpacity)} content fill`, `${r.contentFeather}px feather`],
    ['Stone', `${pct(r.labelVeil)} light / ${pct(r.labelVeilDark)} dark`, `${r.stoneFeather || r.contentFeather}px feather`],
    ['Overlays (Mirage family)', 'Five options (Glimmer default, Reverie, Oasis, Aura, Sky)',
      `${r.mirageColor} at ${pct(r.mirageOpacity)} (half dims Glimmer); 88% over canvas without blur`],
  ];
  return ['| Material | Diffusion | Fill |', '|---|---|---|']
    .concat(rows.map(([a, b, c]) => `| **${a}** | ${b} | ${c} |`)).join('\n');
}

function paletteTable() {
  const tokens = read('packages/npm/tokens/prismata.tokens.json');
  const lines = ['| Identity | Seed | Companion | Glow |', '|---|---|---|---|'];
  for (const [name, p] of Object.entries(tokens.primitive.palette)) {
    if (name.startsWith('$')) continue;
    const v = k => (p[k] && p[k].$value) ? `\`${p[k].$value}\`` : 'None';
    lines.push(`| ${name[0].toUpperCase() + name.slice(1)} | ${v('seed')} | ${v('companion')} | ${v('glow')} |`);
  }
  return lines.join('\n');
}

/* Read from the library's own exported theme, because this is the library's
   specification and it may only describe what the library ships. The preview
   site's `controls.css` overrides `--pr-focus-ring` and must not be the source
   (D-11), and it is not in this repository.

   Six layers since 21 September 2026. Meridian decided the library carries the
   two elevation layers, so they belong in this table. Layers are classified by
   their y-offset rather than counted by position: a halo layer is
   `0 0 blur spread` and an elevation layer is `0 Ny blur` with no spread, so
   reading the second and third numbers as blur and spread would report the
   lift as "blur 8, spread 18". */
function focusRecipeTable() {
  const css = fs.readFileSync(path.join(ROOT, 'packages/npm/assets/prismata-theme.css'), 'utf8');
  const ring = /--pr-focus-ring:\s*([^;]+);/.exec(css);
  if (!ring) throw new Error('packages/npm/assets/prismata-theme.css: no --pr-focus-ring to read');

  /* The ring names its colours rather than inlining them, so the alpha, which
     is what makes the falloff, has to be looked up. First occurrence of each:
     the theme carries a light block and a dark one, and this table documents
     the light. */
  const colour = (name) => {
    const m = new RegExp(`--${name}:\\s*([^;]+);`).exec(css);
    if (!m) throw new Error(`packages/npm/assets/prismata-theme.css: no --${name} to resolve`);
    return m[1].trim();
  };
  const alphaOf = (value) => {
    const ref = /var\(\s*--([a-z0-9-]+)/.exec(value);
    const resolved = ref ? colour(ref[1]) : value;
    const m = /rgba?\([^)]*?([\d.]+)\s*\)/.exec(resolved);
    if (!m) throw new Error(`unreadable focus colour: ${value}`);
    return Math.round(Number(m[1]) * 100);
  };

  const layers = ring[1].split(/,(?![^(]*\))/).map((s) => s.trim());
  if (layers.length !== 6) throw new Error(`expected six focus layers, read ${layers.length}`);

  const lines = ['| Layer | Blur | Spread | Role |', '|---|---|---|---|',
    '| `outline: 2px solid var(--pr-focus-core)` at `outline-offset: 3px` | None | None | The crisp core. Never feathered, and the only part that survives forced colours. |'];
  let halo = 0;
  let lift = 0;
  for (const layer of layers) {
    const feathered = /^0\s+0\s+([\d.]+\w*)\s+([\d.]+\w*)\s+(.+)$/.exec(layer);
    if (feathered) {
      const [, blur, spread, value] = feathered;
      halo += 1;
      lines.push(`| Halo ${halo} | ${blur} | ${spread} | ${alphaOf(value)}% of the primary colour |`);
      continue;
    }
    const elevated = /^0\s+([\d.]+\w*)\s+([\d.]+\w*)\s+(.+)$/.exec(layer);
    if (!elevated) throw new Error(`unreadable focus layer: ${layer}`);
    const [, offset, blur, value] = elevated;
    lift += 1;
    const role = lift === 1
      ? `${alphaOf(value)}% of the primary colour, offset ${offset}: the directional lift`
      : `${alphaOf(value)}% of the decorative colour, offset ${offset}: the broad lift`;
    lines.push(`| Elevation ${lift} | ${blur} | None | ${role} |`);
  }
  if (halo !== 4 || lift !== 2) {
    throw new Error(`expected four halo layers and two elevation layers, read ${halo} and ${lift}`);
  }
  return lines.join('\n');
}

function contrastFigures() {
  const checks = read('validation/token-checks.json');
  const text = checks.results.filter(r => r.minimum === 4.5).map(r => r.ratio);
  return [
    `${checks.checks.toLocaleString()} contrast cases are computed across all eight palettes in both`,
    'modes, including bounded composites: Resin and Haze control labels are checked with the',
    'optical sheen beneath the protective fill, against content composites and RGB-corner',
    'backdrops with the fixed Resin fill.',
    '',
    '| Measure | Result |',
    '|---|---|',
    `| Cases computed | ${checks.checks.toLocaleString()} |`,
    `| Failures | ${checks.failures.length} |`,
    `| Under their floor, as the Sketch baseline draws them | ${checks.asDrawn.length} |`,
    `| Lowest result of any kind | ${checks.minimum.toFixed(2)}:1 |`,
    `| Lowest normal-text result | ${Math.min(...text).toFixed(2)}:1 |`,
    `| Checks run | ${String(checks.date).slice(0, 10)} |`,
    '',
    'Normal text is held to 4.5:1. Essential non-text (focus rings, control boundaries,',
    'indicator lines) is held to the separate 3:1 threshold that applies to those elements.',
    '',
    `${checks.asDrawn.length} cases are exceptions, by ruling (R-59). The Sketch baseline measures these colours on the`,
    'ground they are drawn on, where they pass, and these cases use a harsher one:',
    '',
    '| Palette | Case | Ground | Result | Floor |',
    '|---|---|---|---|---|',
    ...checks.asDrawn.map((x) => `| ${x.palette}, ${x.mode} | ${x.label} | \`${x.background || x.backdrop}\` | ${x.ratio.toFixed(2)}:1 | ${x.minimum}:1 |`),
  ].join('\n');
}

/* The label on a hovered primary or secondary pad (HP-1): the resolver's own colours, in every palette.
   The amount and the modes it applies in are the record's (pointerStates.contrast in prismata.json). */
function hoverContrastTable() {
  const P = require(path.join(ROOT, 'packages/npm/assets/prismata.js'));
  const data = read('packages/npm/tokens/prismata.json'), HC = data.pointerStates.contrast;
  const hex = (c) => (/^#/.test(c) ? c : '#' + c.match(/\d+/g).slice(0, 3).map((n) => (+n).toString(16).padStart(2, '0')).join(''));
  const rows = [], lows = { rest: Infinity, hover: Infinity };
  for (const palette of Object.keys(data.palettes)) for (const mode of HC.modes) {
    const t = P.resolve({ palette }, mode), cells = [];
    for (const role of HC.pads) {
      const rest = P.contrast(hex(t[`--pr-on-${role}`]), hex(t[`--pr-${role}`]));
      const hover = P.contrast(hex(t[`--pr-on-${role}`]), hex(t[`--pr-button-hover-${role}`]));
      lows.rest = Math.min(lows.rest, rest); lows.hover = Math.min(lows.hover, hover);
      cells.push(`${rest.toFixed(2)}:1`, `${hover.toFixed(2)}:1`);
    }
    rows.push(`| ${palette}, ${mode} | ${cells.join(' | ')} |`);
  }
  const pct = `${Math.round(HC.amount * 100)}%`, other = ['light', 'dark'].filter((m) => !HC.modes.includes(m));
  return [
    `In ${HC.modes.join(' and ')} mode a hovered ${HC.pads.join(' or ')} pad is its role mixed ${pct} toward black`,
    '(HP-1; `pointerStates.contrast` in `prismata.json`). Hover lights the pad from above, so its label',
    'sits on a lighter ground than at rest, and the darker pad gives that back. The figures are the label',
    'on the pad\'s flat colour, before hover\'s lights:',
    '',
    `| Palette | ${HC.pads.map((r) => `${r[0].toUpperCase() + r.slice(1)}, at rest | ${r[0].toUpperCase() + r.slice(1)}, hovered`).join(' | ')} |`,
    `|---|${HC.pads.map(() => '---|---|').join('')}`,
    ...rows,
    '',
    `The lowest is ${lows.rest.toFixed(2)}:1 at rest and ${lows.hover.toFixed(2)}:1 hovered.` +
      (other.length ? ` ${other.map((m) => m[0].toUpperCase() + m.slice(1)).join(' and ')} mode keeps the role itself: its pads are light and their labels dark, so a darker pad would lower the contrast.` : ''),
    'A finished checkout step\'s ink (`--pr-step-done-ink`) is darkened by the same rule.',
  ].join('\n');
}

/* The components that keep no hover, and why (HP-1): the record's own list. */
function noHoverList() {
  const H = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/seed.json'), 'utf8')).pointerStates.hover;
  const total = Object.values(H.families).reduce((n, f) => n + f.ids.length, 0);
  const why = H.none.why[0].toLowerCase() + H.none.why.slice(1);
  return [
    `HP-1 gave ${total} components a hover, in ${Object.keys(H.families).length} families. Each is drawn convex:`,
    '',
    '| Family | Components |',
    '|---|---|',
    ...Object.entries(H.families).map(([name, f]) => `| ${name[0].toUpperCase() + name.slice(1)} (${f.ids.length}) | ${f.ids.map((id) => `\`${id}\``).join(', ')} |`),
    '',
    `${H.none.ids.length} components keep no hover: ${H.none.ids.map((id) => `\`${id}\``).join(', ')}.`,
    `They have ${why}.`,
    ...(H.none.already && H.none.already.length ? ['', `Already drawn before HP-1 under another name: ${H.none.already.map((s) => s.replace(/^(\S+)/, '`$1`')).join(', ')}.`] : []),
  ].join('\n');
}

function iconFigures() {
  const sprite = fs.readFileSync(path.join(ROOT, 'packages/npm/assets/icons.svg'), 'utf8');
  const ui = (sprite.match(/<symbol /g) || []).length;
  const manifest = read('packages/npm/assets/icons/manifest.json');
  const g = manifest.grid || {};
  const lines = ['| Source | Count | Licence |', '|---|---|---|'];
  for (const [name, s] of Object.entries(manifest.sources || {})) {
    /* The manifest records a path from the library root; this table lives in
       the library's own docs/, one level down. Package-relative, so the link
       resolves inside @prismata/core wherever it is installed. The website's
       renderer maps it onto the site. */
    const notice = s.notice ? ` ([notice](../${s.notice.replace(/^packages\/npm\//, '')}))` : '';
    lines.push(`| ${name} | ${s.count} | ${esc(s.license || 'None')}${notice} |`);
  }
  lines.push(`| **Total** | **${manifest.total}** | |`);
  lines.push('');
  lines.push(`One grid: \`${g.viewBox}\` view box, ${g.strokeWidth}px strokes, ` +
    `${g.linecap} caps and ${g.linejoin} joins, and \`currentColor\` so every icon inherits a ` +
    'tested foreground colour.');
  lines.push('');
  const own = manifest.icons.filter((i) => i.source === 'prismata');
  const small = own.filter((i) => i.drawnFor).length;
  lines.push(`Prismata's own icons are the ${ui} symbols of the sprite \`assets/icons.svg\`: ${own.length - small} icons, ` +
    `and a 16px drawing for ${small} of them. Lucide's are one file per icon under \`assets/icons/\`, beside the manifest.`);
  return lines.join('\n');
}

/* The construction every one of Prismata's own icons is drawn on, from the record (IC-1). */
function iconConstruction() {
  const c = read('packages/npm/assets/icons/manifest.json').construction;
  const k = c.keylines;
  const box = (b) => `${b.w} by ${b.h} at (${b.x}, ${b.y}), corners ${b.r}`;
  return [
    '| Part | Value |',
    '|---|---|',
    `| Grid | ${c.grid} by ${c.grid}; a drawing fills it edge to edge (${c.liveArea[0]} to ${c.liveArea[1]}) |`,
    `| Stroke | ${c.stroke}px at every size, ${c.caps} caps, ${c.joins} joins |`,
    `| Circle keyline | radius ${k.circle.r} about (${k.circle.cx}, ${k.circle.cy}): its outer edge meets the box |`,
    `| Square keyline | ${box(k.square)} |`,
    `| Portrait keyline | ${box(k.portrait)} |`,
    `| Landscape keyline | ${box(k.landscape)} |`,
    `| Open strokes | span ${c.openSpan} of ${c.grid} |`,
    `| Corners | ${c.corner.body} on bodies ${c.corner.partBelow} across or more, ${c.corner.part} on smaller parts |`,
    `| Dot | a filled circle ${c.dot} across |`,
    `| Clear space | ${c.clear} between strokes that do not join |`,
    `| Small drawing | the same grid at a ${c.smallStroke}-unit stroke, for a ${c.smallBox}px box, where a ${c.stroke}px stroke is ${c.smallStroke} units |`,
  ].join('\n');
}

/* Prismata's own icons by group, in the record's order (IC-1). */
function iconGroups() {
  const m = read('packages/npm/assets/icons/manifest.json');
  const own = m.icons.filter((i) => i.source === 'prismata' && !i.drawnFor);
  const lines = ['| Group | Count | Icons |', '|---|---|---|'];
  for (const g of m.groups) {
    const ids = own.filter((i) => i.group === g).map((i) => `\`${i.id}\``);
    lines.push(`| ${esc(g)} | ${ids.length} | ${ids.join(', ')} |`);
  }
  lines.push(`| **Total** | **${own.length}** | |`);
  return lines.join('\n');
}

function librariesTable() {
  const { libraries } = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/libraries.json'), 'utf8'));
  const link = (label, href) => (href ? `[${label}](${href})` : '');
  const lines = ['| Platform | Library | Runs on | Status | Package | Documentation |', '|---|---|---|---|---|---|'];
  for (const l of libraries) {
    const status = l.status === 'built' ? `Built${l.stage ? ` (${l.stage})` : ''}` : l.status === 'in-development' ? 'In development' : 'Planned';
    const pkg = l.package ? (l.registry ? link(`\`${l.package}\``, l.registry) : `\`${l.package}\`, not yet published`) : 'Not yet published';
    const docs = l.documentation ? link('Documentation', l.documentation) : (l.repository ? `${link('Repository', l.repository)}; no website yet` : 'Not yet');
    const runs = l.systems.join(', ') + (l.systemsLater ? `; later ${l.systemsLater.join(', ')}` : '');
    lines.push(`| ${l.framework} | ${l.name ?? 'Not yet named'} | ${runs} | ${status} | ${pkg} | ${docs} |`);
  }
  return lines.join('\n');
}

/* The sizing contract (Meridian, 22 December 2026): the kinds, the rules below a minimum and every
   number, from prismata.json and the record, so the chapter cannot fall behind the data. */
function sizingTables() {
  const { sizing } = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/prismata.json'), 'utf8'));
  const rec = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/sizing.json'), 'utf8'));
  const comps = [];
  const dir = path.join(ROOT, 'packages/npm/tokens/components');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && !['index.json', 'patterns.json'].includes(x))) {
    const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).components;
    comps.push(...(Array.isArray(c) ? c : Object.values(c)));
  }
  const n = (pred) => comps.filter(pred).length;
  const pt = (v) => (typeof v === 'object' ? `${v.comfortable}pt / ${v.compact}pt` : `${v}pt`);
  const out = ['| Kind | Components | How it takes width |', '|---|---|---|'];
  for (const [k, say] of Object.entries(sizing.kinds)) out.push(`| \`${k}\` | ${n((c) => c.sizing.kind === k)} | ${say} |`);
  out.push('', '| Below its minimum | Components | What happens |', '|---|---|---|');
  for (const [k, say] of Object.entries(sizing.below)) out.push(`| \`${k}\` | ${n((c) => c.sizing.below === k)} | ${say} |`);
  out.push('', '| Value | Width | Made from |', '|---|---|---|');
  for (const [k, v] of Object.entries(sizing.min)) out.push(`| \`min.${k}\` | ${pt(v)} | ${rec.min[k].from} |`);
  for (const [k, v] of Object.entries(sizing.max)) out.push(`| \`max.${k}\` | ${k === 'bubble' ? `${Math.round(v * 100)}% of the thread` : pt(v)} | ${rec.max[k].from} |`);
  /* The spacing steps and the rooms (RS-1, Meridian, 26 December 2026), from the record. */
  const RS = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/spacing.json'), 'utf8'));
  const span = (v) => (v.length > 1 ? `${v[0]} to ${v[1]}pt` : `${v[0]}pt`);
  out.push('', '| Step | Comfortable | Compact | Between |', '|---|---|---|---|');
  for (const st of RS.steps) out.push(`| \`steps.${st.id}\` | ${span(RS.relations.comfortable[st.id])} | ${span(RS.relations.compact[st.id])} | ${st.says} |`);
  out.push('', '| Room | From | Made from | Margin | Between blocks | What it holds |', '|---|---|---|---|---|---|');
  for (const r of RS.rooms) out.push(`| \`rooms.${r.id}\` | ${r.from}pt | ${r.sum} | \`${r.margin}\` | \`${r.between}\` | ${r.says} |`);
  out.push('', '| Rule | Components | Step between the rearranged parts |', '|---|---|---|');
  for (const [k, v] of Object.entries(sizing.between)) out.push(`| \`${k}\` | ${n((c) => c.sizing.below === k)} | ${v.says} |`);
  out.push('', sizing.textGrowth);
  return out.join('\n');
}

/* Growing and shrinking (Meridian, 22 December 2026): the eight approved patterns and how many states
   take each, from the record and the model. */
function growthTable() {
  const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/growth.json'), 'utf8'));
  const dir = path.join(ROOT, 'packages/npm/tokens/components'), n = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && !['index.json', 'patterns.json'].includes(x))) {
    const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).components;
    for (const x of (Array.isArray(c) ? c : Object.values(c))) for (const g of x.grows || []) n[g.pattern] = (n[g.pattern] || 0) + 1;
  }
  const out = ['| Pattern | Grows | States | What happens |', '|---|---|---|---|'];
  for (const [k, p] of Object.entries(G.patterns)) out.push(`| ${k}. ${p.name} | ${p.axis} | ${n[k] || 0} | ${p.says} |`);
  return out.join('\n');
}

/* ---------- writing ---------- */

function replaceSection(file, name, body) {
  const full = path.join(ROOT, file);
  const text = fs.readFileSync(full, 'utf8');
  const open = `<!-- generated:${name} -->`;
  const close = `<!-- /generated:${name} -->`;
  const start = text.indexOf(open);
  const end = text.indexOf(close);
  if (start === -1 || end === -1) {
    throw new Error(`${file}: no ${open} ... ${close} region. Generated sections must be ` +
      `delimited so hand-written prose around them is never overwritten.`);
  }
  const next = text.slice(0, start + open.length) + '\n\n' + body + '\n' + text.slice(end);
  if (next !== text) fs.writeFileSync(full, next);
  return next !== text;
}

fs.writeFileSync(path.join(ROOT, 'packages/npm/docs/tokens.md'), tokensPage() + '\n');
const changed = [
  replaceSection('packages/npm/docs/motion.md', 'recipes', recipeSection()),
  replaceSection('packages/npm/docs/motion.md', 'shaders', shaderSection()),
  /* Generated from the recipe file, because a hand-maintained copy of it falls
     behind. */
  replaceSection('packages/npm/docs/motion-components.md', 'component-recipes', componentRecipeTable()),
  replaceSection('packages/npm/docs/materials.md', 'defaults', defaultsTable()),
  replaceSection('packages/npm/docs/materials.md', 'material-recipes', materialRecipeTable()),
  replaceSection('packages/npm/docs/colors.md', 'palettes', paletteTable()),
  replaceSection('packages/npm/docs/components.md', 'focus-recipe', focusRecipeTable()),
  replaceSection('packages/npm/docs/components.md', 'sizing', sizingTables()),
  replaceSection('packages/npm/docs/components.md', 'growth', growthTable()),
  replaceSection('packages/npm/docs/accessibility.md', 'contrast', contrastFigures()),
  replaceSection('packages/npm/docs/accessibility.md', 'hover-contrast', hoverContrastTable()),
  replaceSection('packages/npm/docs/components.md', 'hover-components', noHoverList()),
  replaceSection('packages/npm/docs/icons.md', 'icon-counts', iconFigures()),
  replaceSection('packages/npm/docs/icons.md', 'icon-construction', iconConstruction()),
  replaceSection('packages/npm/docs/icons.md', 'icon-groups', iconGroups()),
  replaceSection('packages/npm/docs/adoption.md', 'libraries', librariesTable()),
];
console.log(`Generated packages/npm/docs/tokens.md and ${changed.length} reference sections.`);
