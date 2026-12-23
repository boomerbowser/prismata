/* The spacing floors as a check (S-13; R-41, R-46, R-50; P-47 A).
 *
 *   node tools/check-spacing.cjs        exits 1 if a surface is under its floor
 *
 * Every surface Prismata publishes a padding for (packages/npm/tokens/surface-recipes.json) is
 * evaluated at both densities with the floors core publishes (prismata.json `floors`), against
 * the floor its content takes: the text edge for a surface text sits on (S-1), the nest floor
 * for a surface that holds another (S-6), the edge floor for one that holds a glyph (S-3), a
 * small control's smaller values (under 44pt), and for a text field or select the field rim
 * exactly (R-50), measured from the shell's outer edge. A surface with a padding and no measure
 * named here fails, so a new surface cannot pass unmeasured. The bare recipe has no surface for
 * its text to sit on, so it is named and exempt.
 *
 * Sketch measures the drawn text (tools/audit-spacing.mjs in the baseline); this measures the
 * padding the stylesheet publishes. tests/fidelity/spacing-atmosphere.mjs measures rendered
 * fields in Chromium. */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
/* What each published surface's padding must meet: `inline` the sides, `all` every side. */
const MEASURE = {
  control: { inline: 'textEdge' },
  compact: { inline: 'textEdge' },
  'frost-haze': { inline: 'textEdge' },
  bubble: { inline: 'textEdge' },
  /* the entry leads with its glyph (S-3) and ends on its label (S-1), as the baseline draws the
     nav link (05 Navigation): 20px to the glyph, 24px after the label */
  'nav-item': { left: 'edge', right: 'textEdge' },
  status: { inline: 'textEdge', small: true },
  dialog: { all: 'nest' },
  dock: { all: 'nest' },
  /* the fill sits 16 inside the frame's outer edge (06 Data display, tableCell), its 1px rim included, as R-50
     measures a field's */
  table: { all: 'nest', edge: 1 },
  'drag-handle': { all: 'edge', small: true },
  field: { rim: true },
  bare: { exempt: 'no surface: a bare control has no coat for its text to sit on' },
};

/* A padding value with the floors substituted: px, max(), min() and calc() of px. */
function evaluate(value, density, floors) {
  const kebab = (k) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
  let expr = value;
  for (const [key, v] of Object.entries(floors[density])) if (typeof v === 'number') expr = expr.replace(new RegExp(`var\\(--pr-floor-${kebab(key)}(?:\\s*,[^)]*)?\\)`, 'g'), `${v}px`);
  for (const [key, v] of Object.entries(floors[density].small)) expr = expr.replace(new RegExp(`var\\(--pr-floor-small-${kebab(key)}(?:\\s*,[^)]*)?\\)`, 'g'), `${v}px`);
  expr = expr.replace(/var\(--pr-field-rim(?:\s*,[^)]*)?\)/g, `${floors.fieldRim[density]}px`);
  if (/var\(/.test(expr)) throw new Error(`cannot evaluate "${value}": an unknown variable`);
  const js = expr.replace(/(-?[\d.]+)px/g, '$1').replace(/\bmax\(/g, 'Math.max(').replace(/\bmin\(/g, 'Math.min(').replace(/\bcalc\(/g, '(');
  if (!/^[\d\s.+\-*/(),]*$/.test(js.replace(/Math\.(max|min)/g, ''))) throw new Error(`cannot evaluate "${value}"`);
  return Function(`return (${js})`)();
}
/* A padding shorthand as [top, right, bottom, left], each evaluated. */
function sides(padding, density, floors) {
  const parts = [];
  let depth = 0, cur = '';
  for (const ch of padding.trim()) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (/\s/.test(ch) && !depth) { if (cur) parts.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) parts.push(cur);
  const v = parts.map((p) => evaluate(p, density, floors));
  const [t, r = t, b = t, l = r] = v;
  return { top: t, right: r, bottom: b, left: l };
}

function checkSpacing(recipes, floors) {
  const found = [];
  for (const s of recipes.surfaces) {
    if (!s.padding) continue;
    const m = MEASURE[s.id];
    if (!m) { found.push(`${s.id}: publishes a padding (${s.padding}) and names no spacing measure (tools/check-spacing.cjs)`); continue; }
    if (m.exempt) continue;
    for (const density of ['comfortable', 'compact']) {
      const p = sides(s.padding, density, floors);
      if (m.rim) {
        /* R-50: the well sits exactly the rim inside the shell's outer edge (its 1px boundary included). */
        for (const [side, v] of Object.entries(p)) if (Math.abs(v + 1 - floors.fieldRim[density]) > 0.01) found.push(`${s.id} (${density}): the well is ${v + 1}px inside on the ${side}, R-50 rules ${floors.fieldRim[density]}px`);
        continue;
      }
      const table = m.small ? floors[density].small : floors[density];
      // a measure names one floor for the sides it covers, or one floor per side (left, right)
      const per = m.left || m.right ? { left: m.left, right: m.right } : null;
      const which = per ? Object.keys(per).filter((k) => per[k]) : m.inline ? ['left', 'right'] : ['top', 'right', 'bottom', 'left'];
      for (const side of which) {
        const floor = per ? per[side] : m.inline || m.all, want = table[floor];
        if (p[side] + (m.edge || 0) < want - 0.01) found.push(`${s.id} (${density}): ${side} padding ${p[side]}px, under the ${m.small ? 'small ' : ''}${floor} floor ${want}px`);
      }
    }
  }
  return found;
}

if (require.main === module) {
  const recipes = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/surface-recipes.json'), 'utf8'));
  const floors = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/prismata.json'), 'utf8')).floors;
  const found = checkSpacing(recipes, floors);
  if (found.length) { console.error(`Spacing floors (S-13): ${found.length} under:`); for (const f of found) console.error('  ' + f); process.exit(1); }
  console.log(`Spacing floors (S-13): every published surface meets its floor at both densities (${recipes.surfaces.filter((s) => s.padding).length} surfaces).`);
}
module.exports = { checkSpacing, evaluate, MEASURE };
