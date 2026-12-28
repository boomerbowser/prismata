// Seed record for Prismata's Sketch baseline v1 (B-2: "Script seeds, we approve").
//
// Runs @prismata/core's own resolver for every palette x mode and writes the
// values in neutral form: colours as sRGB components + alpha (and #RRGGBBAA for
// Sketch), shadows as layer lists, lengths as points (1pt = 1 CSS px), and
// multipliers instead of CSS percents. Values that exist only in prismata.css
// (Resin sheen and inner light, Plastic atmosphere geometry, Frost grain) are
// transcribed below with their source cited.
//
// This is a seed for the Sketch work, not core's neutral record (that is M1, and
// is core's to publish). It is regenerated, never hand-edited.
//
//   node tools/seed-record.mjs [path to core's repository]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import corePath from './core-path.cjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CORE_REPO = corePath.coreRepo(process.argv[2]);
const CORE = corePath.corePackage(CORE_REPO);
console.error(`core: ${CORE_REPO}`);
const ctx = { window: {} };
vm.createContext(ctx);
for (const n of ['tokens.js', 'prismata.js']) vm.runInContext(fs.readFileSync(path.join(CORE, 'assets', n), 'utf8'), ctx);
const C = ctx.window.Prismata, D = ctx.window.PRISMATA_TOKENS;
const pkg = JSON.parse(fs.readFileSync(path.join(CORE, 'package.json'), 'utf8'));

// ---------------------------------------------------------------- parsing
const splitTop = (s) => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
const h2 = (n) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();
function colour(v, env) {
  v = String(v).trim();
  let m;
  if ((m = /^var\((--[\w-]+)\)$/.exec(v))) return colour(env[m[1]], env);
  if ((m = /^#([0-9a-f]{3})$/i.exec(v))) v = '#' + [...m[1]].map((c) => c + c).join('');
  if ((m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(v))) {
    const n = parseInt(m[1], 16);
    return mk([(n >> 16) & 255, (n >> 8) & 255, n & 255], m[2] ? parseInt(m[2], 16) / 255 : 1);
  }
  if ((m = /^rgba?\(([^)]+)\)$/.exec(v))) { const p = m[1].split(',').map((x) => Number(x.trim())); return mk(p.slice(0, 3), p[3] ?? 1); }
  if ((m = /^color-mix\(in srgb,\s*(.+?)\s+([\d.]+)%,\s*transparent\)$/.exec(v))) { const c = colour(m[1], env); return mk(c.rgb, c.alpha * Number(m[2]) / 100); }
  if (v === 'transparent') return mk([0, 0, 0], 0);
  return null;
}
function mk(rgb, alpha) { alpha = Math.round(alpha * 10000) / 10000; return { rgb, alpha, sketch: '#' + rgb.map(h2).join('') + h2(alpha * 255) }; }
const len = (v) => { const m = /^(-?[\d.]+)(px)?$/.exec(String(v).trim()); return m ? Number(m[1]) : null; };
const pct = (v) => { const m = /^([\d.]+)%$/.exec(String(v).trim()); return m ? Number(m[1]) / 100 : Number(v); };
function shadows(v, env) {
  return splitTop(v).map((s) => {
    const inner = /^inset\s/.test(s); s = s.replace(/^inset\s+/, '');
    const cm = /(rgba?\([^)]*\)|#[0-9a-f]{3,8}|var\([^)]*\))\s*$/i.exec(s);
    const nums = s.slice(0, cm.index).trim().split(/\s+/).map(len);
    const [x, y, blur = 0, spread = 0] = nums;
    return { inner, x, y, blur, spread, colour: colour(cm[1], env) };
  });
}

// --------------------------------------------------------------- per theme
const COLOUR_KEYS = ['canvas', 'surface', 'surface-alt', 'text', 'muted', 'primary', 'on-primary', 'primary-soft', 'on-primary-soft',
  'secondary', 'on-secondary', 'secondary-soft', 'on-secondary-soft', 'outline', 'decorative', 'companion', 'glow', 'edge', 'rim',
  'control-edge', 'control-color', 'control-light', 'atmosphere-one', 'atmosphere-two', 'atmosphere-glow', 'plastic-inactive',
  'frost-fill', 'resin-fill', 'haze-fill', 'haze-own-fill', 'stone-fill', 'label-fill', 'mirage-fill', 'mirage-fallback-fill',
  'focus-core', 'focus-feather-1', 'focus-feather-2', 'focus-feather-3', 'focus-feather-4', 'focus-shadow',
  'scrollbar-frost-thumb', 'scrollbar-resin-thumb', 'scrollbar-track', 'chart-grid', 'chart-axis',
  ...[1, 2, 3, 4, 5, 6].map((i) => 'chart-series-' + i),
  'success-ink', 'success-surface', 'attention-ink', 'attention-surface', 'danger-ink', 'danger-surface', 'info-ink', 'info-surface',
  'content-muted', 'shadow-contact'];
// Haze's own crisp edge when it sits in Resin. Written only in prismata.css (core 3.2.1):
// :is(.pr-resin,.pr-glass,.pr-resin-haze) :is(.pr-haze,.pr-surface,.pr-well,.pr-content-fill)
// { box-shadow: inset 0 1px 2px var(--pr-shadow-contact), inset 0 -1px 0 var(--pr-rim) }.
// Resolved per theme with the resolver's own colours.
const HAZE_IN_RESIN = 'inset 0 1px 2px var(--pr-shadow-contact),inset 0 -1px 0 var(--pr-rim)';
const SHADOW_KEYS = ['shadow-content', 'shadow-panel', 'shadow-float'];

function theme(palette, mode) {
  const env = C.resolve({ palette, mode }, mode);
  const colours = {}, missing = [];
  for (const k of COLOUR_KEYS) { const c = env['--pr-' + k] != null ? colour(env['--pr-' + k], env) : null; if (c) colours[k] = c; else missing.push(k); }
  const elevation = {};
  for (const k of SHADOW_KEYS) elevation[k.replace('shadow-', '')] = shadows(env['--pr-' + k], env);
  elevation.focus = shadows(env['--pr-focus-ring'], env);
  elevation.hazeInResin = shadows(HAZE_IN_RESIN, env);
  return {
    colours, elevation, missing,
    materials: {
      frost: { diffusion: len(env['--pr-frost-blur']), saturation: pct(env['--pr-frost-saturation']), grain: Number(env['--pr-grain-opacity']) },
      resin: { diffusion: len(env['--pr-resin-blur']), saturation: pct(env['--pr-resin-saturation']) },
      haze: { feather: len(env['--pr-haze-feather']), inset: len(env['--pr-haze-inset']) },
      stone: { feather: len(env['--pr-stone-feather']) },
      mirage: { diffusion: len(env['--pr-mirage-blur']), saturation: pct(env['--pr-mirage-saturation']), brightness: pct(env['--pr-mirage-brightness']) },
    },
  };
}

// R-33: the baseline's palettes are Meridian's chosen Palettes 2 (record/palettes.json, copied
// from the proposal by tools/import-palettes.mjs), resolved here with core's own resolver as
// core's six were. Without that file, core's own palettes.
const PAL_FILE = path.join(HERE, '../record/palettes.json');
const PAL = fs.existsSync(PAL_FILE) ? JSON.parse(fs.readFileSync(PAL_FILE, 'utf8')) : null;
const palettes = {};
if (PAL) for (const p of PAL.order) palettes[p] = { name: PAL.palettes[p].name, light: theme(PAL.palettes[p].entry, 'light'), dark: theme(PAL.palettes[p].entry, 'dark') };
else for (const p of Object.keys(D.palettes)) palettes[p] = { name: D.palettes[p].name || p, light: theme(p, 'light'), dark: theme(p, 'dark') };
const env0 = C.resolve({ palette: 'prism', mode: 'light' }, 'light');
const scale = ['display', 'title', 'heading', 'subheading', 'body', 'caption'].map((s) => ({
  name: s, size: len(env0[`--pr-text-${s}-size`]), leading: Number(env0[`--pr-text-${s}-leading`]),
  tracking: String(env0[`--pr-text-${s}-tracking`]).endsWith('em') ? parseFloat(env0[`--pr-text-${s}-tracking`]) : 0,
}));

const record = {
  $generated: `tools/seed-record.mjs from @prismata/core ${pkg.version} (resolver output, every palette x mode). Never edit by hand.`,
  units: { length: 'pt (1pt = 1 CSS px = 1 iOS pt = 1 Android dp)', diffusion: 'Gaussian sigma in pt (Sketch blur radius = sigma, measured 2026-12-03)', saturation: 'multiplier', brightness: 'multiplier', colour: 'sRGB, encoded' },
  core: pkg.version,
  paletteSource: PAL ? PAL.source + ' (' + PAL.ruling + ')' : 'core ' + pkg.version,
  palettes,
  typography: { family: 'Manrope', weights: { body: 400, label: 750, heading: 700 }, scale },
  shape: { radius: len(env0['--pr-radius']), frostRadius: len(env0['--pr-radius']) + 6, wellRadius: len(env0['--pr-radius']) - 7, pill: 'capsule', corner: 'circular' },
  spacing: Object.fromEntries(['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'].map((k) => [k, len(env0['--pr-spacing-' + k])])),
  control: {
    source: 'prismata.css .pr-button, :is(button,a.pr-button,.pr-control,...) and ::before/::after; motion.js hover light (core 3.2.1)',
    height: 48, padX: 24, padY: 15, gap: 9, minTarget: 44, labelWeight: 750, labelSize: 16, labelLeading: 1.3,
    disabledOpacity: Number(env0['--pr-action-disabled-opacity']),
    shell: { fill: 'resin-fill', rim: 'rim', elevation: 'float', diffusion: 'resin', corner: 'capsule' },
    pad: { inset: len(env0['--pr-haze-inset']), feather: 'haze', fills: { neutral: 'haze-fill', primary: 'primary', secondary: 'secondary', quiet: null, danger: 'haze-fill' } },
    labelInk: { neutral: 'text', primary: 'on-primary', secondary: 'on-secondary', quiet: 'text', danger: 'text' },
    boundary: { danger: 'danger-ink' },
    light: {
      inset: 2, blur: 2,
      sheen: { angle: 115, size: 2.2, restPosition: 1.0, stops: [[0.20, 0], [0.43, 0.188], [0.55, 0.039], [0.72, 0]], colour: [255, 255, 255] },
      glow: { colour: 'control-light', at: [0.12, 0], stop: 0.75 },
      tint: { angle: 135, stops: [[0, 'control-color'], [0.60, null], [1, 'control-light']] },
    },
    states: {
      hover: { source: 'motion.js hover light, frame at offset .48', sheenPosition: 0.40, lightOpacity: 1 },
      pressed: { source: 'prismata.css button:active', translateY: 1 },
      focus: { source: 'prismata.css :focus-visible outline + --pr-focus-ring', ring: 'focus' },
      disabled: { opacity: Number(env0['--pr-action-disabled-opacity']) },
      loading: { undesigned: true, note: 'components.md: specification only; Prismata React has no loading state' },
    },
  },
  focus: { coreWidth: len(env0['--pr-focus-core-width']), coreOffset: len(env0['--pr-focus-core-offset']) },
  // Values written only in prismata.css (core 3.2.1); cited so the record carries them.
  light: {
    resinSheen: { source: 'prismata.css :is(.pr-resin,.pr-glass)::before', angle: 145, colour: [255, 255, 255], stops: [[0, 0.23], [0.32, 0], [0.69, 0], [1, 0.10]] },
    resinInnerLight: { source: 'prismata.css :is(.pr-resin,.pr-glass)::after', lit: { x: 1, y: 1, blur: 1, alpha: 0.72 }, shade: { x: -1, y: -1, blur: 1, alpha: 0.28 } },
    hazeInResin: { source: 'prismata.css :is(.pr-resin,.pr-glass,.pr-resin-haze) :is(.pr-haze,...) box-shadow; resolved per theme as elevation.hazeInResin', note: 'on the Haze element itself, so painted in its background phase (clipped to the padding box, 1pt inside the transparent border, radius - 1) and UNDER its isolated z-index:-1 ::before, the feathered 80% fill in the same padding box' },
    frostGrain: { source: 'core/assets/grain.svg (fractal noise, baseFrequency .86, 3 octaves, greyscale, 160x160 tile)', tile: 160 },
    atmosphere: { source: 'prismata.css :is(.pr-plastic,.pr-foundation)', layers: [
      { colour: 'atmosphere-glow', ellipse: [0.58, 0.44], at: [0.26, 0.34], stop: 0.72, size: 'explicit' },
      { colour: 'atmosphere-one', at: [0.05, 0.12], stop: 0.64, size: 'farthest-corner' },
      { colour: 'atmosphere-two', at: [0.96, 0.88], stop: 0.63, size: 'farthest-corner' } ] },
  },
};
// Composition of the approved "Haze over Resin" study (approved-crystal/haze-over-resin.png),
// measured from the preview's own study CSS, not from the capture.
record.studies = {
  hazeOverResin: {
    source: 'prismata-preview website/assets/site.css .content-study, .content-study-glass, .content-study-card (+ h3, p); markup src/pages/PlaygroundPage.vue #content-blending; prismata.css h1-h4 and body',
    ground: { angle: 120, roles: ['decorative', 'glow', 'companion'], padding: 26, radius: 'shape.radius', note: '.content-study is a plain gradient section, not .pr-plastic' },
    shell: { material: 'resin', maxWidth: 700, padding: 24, radius: 'shape.frostRadius', note: '.content-study-glass.pr-resin, centred (margin:auto)' },
    card: { material: 'haze', padding: 24, border: 1, radius: 'shape.radius', note: '.content-study-card.pr-haze: 1px transparent border, so text sits 25pt inside its edge' },
    heading: { text: 'Part of the same material world.', size: 23, leading: 1.2, tracking: -0.04, weight: 700, gap: 10, colour: 'text', note: 'size and gap from .content-study-card h3; leading and tracking from prismata.css h1-h4; weight is the h3 default (bold), = typography.weights.heading' },
    body: { text: '80% content fill, softly feathered edges, and crisp text. Color carries through from the Resin beneath it.', step: 'body', colour: 'content-muted', note: 'body 16px at --pr-leading 1.6; colour from .content-study-card p' },
  },
};
record.studies.materialHierarchy = {
  source: 'prismata-preview website/assets/site.css .materials, .material-card, .material-scene(:before/:after), .material-sample(.foundation), .material-sample .protected, .material-info (h3, p), .stage-note; markup src/pages/PlaygroundPage.vue (materials section); prismata.css h1-h4 and body',
  note: { text: 'Plastic \u2192 Frost \u2192 Resin defines the main stack. Haze carries readable content, Stone protects labels, and Mirage dims the scene behind a modal.', size: 12, leading: 1.6, colour: 'muted', marginTop: 14, marginX: 5, marginBottom: 12, marginBottomSource: 'browser default p margin-bottom 1em (prismata.css resets only margin-top)' },
  grid: { columns: 3, gap: 20 },
  card: { fill: 'surface', border: 1, borderColour: 'edge', radius: 24 },
  scene: { height: 205, fill: 'canvas',
    band: { width: 260, height: 130, left: -40, top: 60, rotate: -35, radius: 100, angle: 45, roles: ['decorative', 'companion'] },
    glow: { size: 120, right: -18, top: -15, role: 'glow' } },
  sample: { width: 0.75, height: 112, radius: 22, padding: 15,
    plastic: { fill: 'canvas', angle: 135, roles: ['atmosphere-one', 'atmosphere-two'], elevation: 'content', border: 'edge' } },
  label: { material: 'stone', padY: 12, padX: 14, size: 13, weight: 800, leading: 1.6, corner: 'capsule', colour: 'text' },
  info: { padding: 22,
    title: { size: 20, leading: 1.2, tracking: -0.04, weight: 700, gapBelow: 9, colour: 'text' },
    body: { size: 13, leading: 1.7, colour: 'muted' } },
  cards: [
    { material: 'plastic', label: 'Plastic foundation', title: 'The atmosphere', body: 'A fully opaque base, infused with color. It grounds the product and does not reveal the desktop.' },
    { material: 'frost', label: 'Frost middle layer', title: 'The intermediate layer', body: 'Visible frost, controlled tint and fine grain. The intermediate surface holds protected content wells.' },
    { material: 'resin', label: 'Resin controls', title: 'Above the content', body: 'A defined rim and deeper shadow. One floating control plane, with protected, readable labels.' },
  ],
};
// Meridian's refinements (record/refinements.json), layered over core's values. Every
// value that departs from core is listed in record.refinements for core to follow later.
const REF = JSON.parse(fs.readFileSync(path.join(HERE, '../record/refinements.json'), 'utf8'));
// Motion tokens (core tokens.js `motion`, also --pr-press, --pr-ease-* in motion.css):
// durations in ms and the three easings, as cubic-bezier control points.
const bez = (str) => str.match(/-?[\d.]+/g).map(Number);
record.motion = { press: D.motion.press, state: D.motion.state, spatial: D.motion.spatial, exit: D.motion.exit, flow: D.motion.flow,
  easing: Object.fromEntries(Object.entries(D.motion.easing).map(([k, v]) => [k, bez(v)])), source: 'core tokens.js motion' };
// Core's indeterminate bar, as its catalogue writes it (core/tokens/catalogue/06-feedback.json,
// "progress": "8px track at pill radius", "Primary fill on a primary-soft track"; motion
// activity-travel). Not designed in the baseline yet: drawn only for the still-frame
// question. stillSegment is our proposal for that question, not core and not ruled.
record.progressBar = { height: 8, radius: 'pill', track: 'primary-soft', fill: 'primary', motion: 'activity-travel',
  source: 'core catalogue 06-feedback.json progress; motion-recipes.json activity-travel',
  stillSegment: { width: 0.4, centre: 0.5, status: 'proposal, not ruled',
    why: 'every frame of core\'s keyframes (translateX(-100%) to 100%) is a fill touching one end, which reads as measured progress; a centred segment touches neither end' } };
// Choosing an overlay (open question 2): who picks a product's overlay and how far the
// choice reaches, drawn as three options over the same three moments. Every value here is
// our proposal for that question, not core and not ruled. Core today: dialog, drawer and
// loading-overlay (and seven more catalogue entries) all use Mirage (core/tokens/catalogue).
record.overlayPicking = { status: 'proposal, not ruled',
  question: 'Who picks a product’s overlay, and how far does the choice reach?',
  defaultOverlay: { name: 'Mirage', status: 'proposal: core’s dialog uses Mirage today (core/docs/materials.md); R-4 added five overlays without naming a default' },
  moments: [{ id: 'dialog', label: 'Dialog' }, { id: 'drawer', label: 'Drawer' }, { id: 'loading', label: 'Loading overlay, over one region' }],
  options: [
    { id: 'product', label: 'One overlay for the whole product', chooser: 'The product picks one overlay, and every dialog, drawer and region uses it.',
      cells: { dialog: { base: 'resin', note: 'the product’s overlay' }, drawer: { base: 'resin', note: 'the product’s overlay' }, loading: { base: 'resin', note: 'the product’s overlay' } } },
    { id: 'default-and-use', label: 'A product default; one use may change it', chooser: 'The product picks a default. A single dialog, drawer or region may pick another.',
      cells: { dialog: { base: 'resin', note: 'the default' }, drawer: { base: 'resin', note: 'the default' }, loading: { base: 'frost', note: 'changed for this one region' } } },
    { id: 'kind', label: 'Set by component kind', chooser: 'The design system pairs each kind with an overlay; products do not choose. The pairings drawn are stand-ins, not ruled.',
      cells: { dialog: { base: 'haze', note: 'every dialog (stand-in)' }, drawer: { base: 'resin', note: 'every drawer (stand-in)' }, loading: { base: 'frost', note: 'every loading overlay (stand-in)' } } }],
  source: 'drawn for open question 2 (handoff/05-sequence.md §3)' };
record.refinements = [];
for (const e of REF.entries) for (const [key, spec] of Object.entries(e.set)) {
  if (e.scope === 'record') { // one value for the whole record (e.g. control.states.*), merged shallowly
    const parts = key.split('.'); let o = record;
    for (const k of parts.slice(0, -1)) o = o[k] = o[k] || {};
    const leaf = parts[parts.length - 1], v = JSON.parse(JSON.stringify(spec.value));
    o[leaf] = (o[leaf] && typeof o[leaf] === 'object') ? Object.assign(o[leaf], v) : v;
    record.refinements.push({ id: e.id, status: spec.status || e.status, date: e.date, key, value: spec.value, core: spec.core, why: spec.why });
    continue;
  }
  for (const [pn, P] of Object.entries(record.palettes)) for (const mode of ['light', 'dark']) {
    const parts = key.split('.'); let o = P[mode];
    for (const k of parts.slice(0, -1)) o = o[k] = o[k] || {};
    const leaf = parts[parts.length - 1];
    let v = spec.value;
    if (v && typeof v === 'object' && 'light' in v && 'dark' in v) v = v[mode];
    v = JSON.parse(JSON.stringify(v)); // own copy per palette and mode
    o[leaf] = (v && typeof v === 'object' && o[leaf] && typeof o[leaf] === 'object') ? Object.assign(o[leaf], v) : v;
  }
  record.refinements.push({ id: e.id, status: spec.status || e.status, date: e.date, key, value: spec.value, core: spec.core, why: spec.why });
}
// R-29: dark Content realigned with light. Core's content stays as elevation.contentCore
// (raised Haze, R-24, builds on it); the dark recipe is role-based and resolved per palette.
if (record.contentElevation) {
  const CE = record.contentElevation, hex2 = (n) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();
  for (const P of Object.values(record.palettes)) for (const mode of ['light', 'dark']) {
    const T = P[mode]; T.elevation[CE.keepCoreAs] = JSON.parse(JSON.stringify(T.elevation.content));
    if (!CE[mode]) continue;
    T.elevation.content = CE[mode].map((l) => { const base = T.colours[l.role].rgb, t = l.toward === 'white' ? 255 : l.toward === 'black' ? 0 : null;
      const rgb = t == null ? base.slice() : base.map((v) => Math.round(v + (t - v) * l.amount));
      return { inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, spread: 0, colour: { rgb, alpha: l.alpha, sketch: '#' + rgb.map(hex2).join('') + hex2(l.alpha * 255) } }; });
  }
}
// R-34: the resting edge in dark mode. Core's dark panel and float levels stay in the record
// as elevation.panelCore and elevation.floatCore (the Dark edge study's upper row draws them);
// the levels themselves take R-29's three moves, resolved per palette: the same layers,
// offsets and blurs, with the shade near-black and the edge lines in the palette's light.
if (record.darkEdge && record.darkEdge.ruled) {
  const D = record.darkEdge, hex2 = (n) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();
  const ink = (T, q) => { const base = T.colours[q.role].rgb, t = q.toward === 'white' ? 255 : q.toward === 'black' ? 0 : null; return t == null ? base.slice() : base.map((v) => Math.round(v + (t - v) * q.amount)); };
  for (const P of Object.values(record.palettes)) { const T = P.dark;
    for (const level of D.levels) { const core = JSON.parse(JSON.stringify(T.elevation[level])); T.elevation[D.keepCoreAs[level]] = core; let o = 0;
      T.elevation[level] = core.map((l) => { const q = !l.inner ? D.shade : l.y > 0 ? D.lit : D.lower, rgb = ink(T, q), a = !l.inner ? D.shade.alphas[o++] : q.alpha;
        return { inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, spread: l.spread || 0, colour: { rgb, alpha: a, sketch: '#' + rgb.map(hex2).join('') + hex2(a * 255) } }; }); } }
}
// Overlay names (R-16): each overlay's display name comes from record.overlays.names, keyed by
// what it is built from. Core's token names (mirage, mirage-fill, …) are unchanged here.
{
  const N = (record.overlays && record.overlays.names) || {};
  for (const k of Object.keys(N)) if (N[k] == null) delete N[k];
  // Scrapped overlays (R-17: the darkened Mirage) leave the family; kept under overlays.scrappedOverlays for history.
  const X = (record.overlays && record.overlays.scrapped) || {};
  record.overlays.scrappedOverlays = record.explorations.overlays.filter((O) => X[O.base]).map((O) => Object.assign({}, O, { scrapped: X[O.base] }));
  record.explorations.overlays = record.explorations.overlays.filter((O) => !X[O.base]);
  for (const O of record.explorations.overlays) { if (N[O.base] && N[O.base] !== O.name) { O.formerly = O.name; O.name = N[O.base]; } }
  record.overlays.family = record.explorations.overlays.map((O) => O.name);
  const NR = record.refinements.filter((r) => r.key === 'overlays.names').pop();
  record.overlays.namesStatus = NR ? NR.id + ': ' + NR.status : 'core';
  for (const o of record.overlayPicking.options) for (const c of Object.values(o.cells)) c.overlay = record.explorations.overlays.find((O) => O.base === c.base).name;
  const D = record.explorations.overlays.find((O) => O.base === record.overlays.picking.default);
  record.overlayPicking.defaultOverlay.name = D.name;
  record.overlays.defaultName = D.name;
  record.overlayPicking.status = 'ruled: default-and-use (R-14) and the default, ' + D.name + ' (R-17); the other cells remain proposals';
  record.overlays.picking.defaultRule = 'Until a product picks its own default, every overlay is ' + D.name;
}
// Batch 1 of the full build: core's catalogue, surfaces and motion recipes, read as core
// states them (no new values), and every component state mapped to a family (R-28).
{
  const T = path.join(CORE, 'tokens'), cat = path.join(T, 'catalogue');
  record.components = fs.readdirSync(cat).sort().flatMap((f) => { const j = JSON.parse(fs.readFileSync(path.join(cat, f), 'utf8'));
    return j.components.map((c) => ({ id: c.id, name: c.name, category: j.id, categoryName: j.name, anatomy: c.anatomy, states: c.states || [], material: c.material, surface: c.surface, geometry: c.geometry })); });
  // 19A (R-48): a dipped pressed state for the four that core names none for, after hover; marked as
  // added (not core's) until the realignment adds it to core's states.
  const P19 = record.batch2Ruled && record.batch2Ruled.seventh && record.batch2Ruled.seventh.pressed;
  if (P19) for (const c of record.components) if (P19.ids.includes(c.id) && !c.states.includes('pressed')) { const i = c.states.indexOf('hover'); c.states = i < 0 ? c.states.concat(['pressed']) : c.states.slice(0, i + 1).concat(['pressed'], c.states.slice(i + 1)); c.addedStates = ['pressed']; }
  // HP-1 (a proposal, 28 December 2026): hover for the pressed or chosen components the baseline draws none
  // for, after the first state, and pressed for the three navigation parts, after hover. Marked as added.
  const HP = record.pointerProposal;
  if (HP) {
    const hov = Object.values(HP.hover.families).flatMap((f) => f.ids), add = (c, st) => { c.addedStates = (c.addedStates || []).concat([st]); };
    for (const c of record.components) {
      if (hov.includes(c.id) && !c.states.includes('hover')) { c.states = c.states.slice(0, 1).concat(['hover'], c.states.slice(1)); add(c, 'hover'); }
      if (HP.pressed.ids.includes(c.id) && !c.states.includes('pressed')) { const i = c.states.indexOf('hover'); c.states = i < 0 ? c.states.concat(['pressed']) : c.states.slice(0, i + 1).concat(['pressed'], c.states.slice(i + 1)); add(c, 'pressed'); }
    }
  }
  const S = JSON.parse(fs.readFileSync(path.join(T, 'surfaces.json'), 'utf8'));
  record.surfaces = { rule: S.$rule, list: S.surfaces };
  // CM-1A (Meridian, 16 December 2026, "Approve, all A"): the surface id `mirage` is `overlay`.
  // R-61: "overlay" is the word for the thing and Mirage is only the family's name. Core 4.0
  // names it `overlay` (`.pr-overlay`) and keeps `mirage` (`.pr-mirage`) as a deprecated alias.
  for (const s of record.surfaces.list) if (s.id === 'mirage') Object.assign(s, { id: 'overlay', name: 'Overlay', class: '.pr-overlay', renamedFrom: 'mirage' });
  for (const c of record.components) c.surface = (c.surface || []).map((id) => (id === 'mirage' ? 'overlay' : id));
  const MR = JSON.parse(fs.readFileSync(path.join(T, 'motion-recipes.json'), 'utf8'));
  record.motion.recipes = MR.recipes;
  const SF = record.stateFamilies, byState = {};
  for (const [fam, names] of Object.entries(SF.byName)) for (const n of names) byState[n] = fam;
  // Batch 2 proposals (B2-1) apply after the ruled overrides; each is marked so the map shows it.
  // Batch 3's (B3-1) the same way; a component is in one batch, so the two never meet.
  const PO = (record.stateProposals && record.stateProposals.overrides) || {}, PO3 = (record.batch3 && record.batch3.overrides) || {};
  record.stateMap = record.components.map((c) => { const pr = PO[c.id] || PO3[c.id] || {};
    const m = { id: c.id, category: c.category, states: Object.fromEntries(c.states.map((s) => [s, pr[s] || (SF.overrides[c.id] || {})[s] || byState[s] || 'unmapped'])) };
    const prop = c.states.filter((s) => pr[s]); if (prop.length && (PO[c.id] || !(record.batch3 && record.batch3.callsRuled))) { /* batch 3’s calls are ruled (R-37): no longer marked */ m.proposed = prop; m.proposedBy = PO[c.id] ? 'B2-1' : 'B3-1'; } return m; });
  record.catalogueCounts = { components: record.components.length, states: record.components.reduce((n, c) => n + c.states.length - (c.addedStates || []).length, 0), addedStates: record.components.reduce((n, c) => n + (c.addedStates || []).length, 0), surfaces: record.surfaces.list.length, motionRecipes: record.motion.recipes.length };
  // M-6 (a proposal): every recipe at the proposed length and amount, worked out here once so
  // the builder, the check and the moving preview all read the same numbers.
  if (record.motionProposal) {
    const MP = record.motionProposal, r2 = (v) => Math.round(v * 100) / 100, r4 = (v) => Math.round(v * 10000) / 10000, R = {}; for (const q of MP.rules) R[q.id] = q;
    const byId = {}; for (const r of record.motion.recipes) byId[r.id] = r;
    const devOf = (k) => { const mt = /scale\(([^,)]+),([^)]+)\)/.exec(k.transform || ''); if (!mt) return 0; return Math.max(Math.abs(parseFloat(mt[1]) - 1), Math.abs(parseFloat(mt[2]) - 1)); };
    const deepOf = (kfs) => Math.max(...kfs.map(devOf));
    // The deepest keyframe's pose and when it comes, so the builder need not parse a transform.
    const poseOf = (r, kfs, dur) => { const n = kfs.length; let bi = 0; kfs.forEach((q, i) => { if (devOf(q) > devOf(kfs[bi])) bi = i; }); const mt = /scale\(([^,)]+),([^)]+)\)/.exec(kfs[bi].transform || ''), off = r.keyframes[bi].offset == null ? (n === 1 ? 0 : bi / (n - 1)) : r.keyframes[bi].offset;
      return mt && devOf(kfs[bi]) > 0 ? { pose: [parseFloat(mt[1]), parseFloat(mt[2])], deepestAt: Math.round(off * dur) } : {}; };
    const classOf = (r) => (r.category === 'Material compositions' || /^(activity-|skeleton-sweep)/.test(r.id) ? 'held' : /-out$|^check-off$/.test(r.id) ? 'departure' : MP.classes.passive.ids.includes(r.id) ? 'passive' : ['Controls', 'Forms', 'Manipulation'].includes(r.category) ? 'touch' : 'arrival');
    const arrivalOf = (id) => byId[id === 'check-off' ? 'check' : id.replace(/-out$/, '-in')];
    // The amount: squash and bulge (volume kept), tilts, and the overshoot in the middle keyframes.
    const amp = (kf, k, middle) => { const o = Object.assign({}, kf); if (!o.transform || k === 1) return o;
      o.transform = o.transform.replace(/scale\(([^,)]+),([^)]+)\)/g, (m0, a) => { const sx = 1 + (parseFloat(a) - 1) * k; return `scale(${r4(sx)},${r4(1 / sx)})`; })
        .replace(/(rotate[XYZ]?|skew[XY])\(([-\d.]+)deg\)/g, (m0, fn, v) => `${fn}(${r2(parseFloat(v) * k)}deg)`);
      if (middle) o.transform = o.transform.replace(/(translate[XYZ])\(([-\d.]+)px\)/g, (m0, fn, v) => `${fn}(${r2(parseFloat(v) * k)}px)`);
      return o; };
    const kOf = (r, cls, amount) => { const d = deepOf(r.keyframes); if (MP.awaitingRedesign.ids.includes(r.id) || cls === 'held') return 1; if (!(d > 0)) return amount;
      const floor = cls === 'touch' || cls === 'passive' ? (r.id === 'press' ? R['T-3'].pressFloor : R['T-3'].floor) : 0;
      return Math.max(1, Math.min(Math.max(amount, floor / d), R['T-3'].ceiling / d)); };
    const at = (r, cls, length, amount, opt) => { const k = kOf(r, cls, amount), n = r.keyframes.length; let dur = Math.round(r.duration * length / 10) * 10;
      if (cls === 'departure' && opt === 'A') { const a = arrivalOf(r.id); if (a) { const ad = Math.round(a.duration * MP.classes[classOf(a)].length / 10) * 10; dur = Math.round(Math.min(Math.max(dur, ad * R['T-4'].from), ad * R['T-4'].to) / 10) * 10; } }
      const kfs = r.keyframes.map((q, i) => amp(q, k, i > 0 && i < n - 1));
      return Object.assign({ duration: dur, amount: r2(k), deepest: r4(deepOf(kfs)), keyframes: kfs }, poseOf(r, kfs, dur)); };
    MP.computed = record.motion.recipes.map((r) => { const cls = classOf(r), C = MP.classes[cls], n = r.keyframes.length, held = cls === 'held';
      const out = { id: r.id, label: r.label, category: r.category, class: cls, material: r.material, offsets: r.keyframes.map((k, i) => (k.offset == null ? (n === 1 ? 0 : r4(i / (n - 1))) : r4(k.offset))),
        today: Object.assign({ duration: r.duration, amount: 1, deepest: r4(deepOf(r.keyframes)), keyframes: r.keyframes.map((q) => { const o = {}; for (const key of ['transform', 'opacity', 'clipPath']) if (q[key] != null) o[key] = q[key]; return o; }) }, poseOf(r, r.keyframes, r.duration)),
        A: at(r, cls, C.length, C.amount, 'A'), B: at(r, cls, held ? 1 : MP.options.B.length, MP.options.B.amount, 'B'), C: at(r, cls, held ? 1 : MP.options.C.length, MP.options.C.amount, 'C') };
      if (MP.awaitingRedesign.ids.includes(r.id)) out.awaits = 'D-43';
      const a = cls === 'departure' ? arrivalOf(r.id) : null; if (a) out.arrival = a.id;
      return out; });
    // How each option stands against the rules that can be counted.
    const cById = {}; for (const c of MP.computed) cById[c.id] = c;
    const shortest = (c, o) => { let mn = Infinity; for (let i = 1; i < c.offsets.length; i++) mn = Math.min(mn, (c.offsets[i] - c.offsets[i - 1]) * c[o].duration); return Math.round(mn); };
    MP.meets = {};
    for (const o of ['today', 'A', 'B', 'C']) { const m = { 'T-2': [], 'T-3': [], 'T-4': [] };
      for (const c of MP.computed) { if (c.class === 'held') continue;
        c[o].shortest = shortest(c, o); if (c[o].shortest < R['T-2'].floorMs) m['T-2'].push(c.id);
        if ((c.class === 'touch' || c.class === 'passive') && !c.awaits && c[o].deepest > 0 && c[o].deepest < (c.id === 'press' ? R['T-3'].pressFloor : R['T-3'].floor) - 0.0002) m['T-3'].push(c.id);
        else if ((c.class === 'touch' || c.class === 'passive') && !c.awaits && c[o].deepest > R['T-3'].ceiling + 0.0002 && c.today.deepest <= R['T-3'].ceiling + 0.0002) m['T-3'].push(c.id); // past the ceiling, and not already deeper today
        if (c.arrival) { const q = c[o].duration / cById[c.arrival][o].duration; c[o].ofArrival = r2(q); if (q < R['T-4'].from - 0.02 || q > R['T-4'].to + 0.02) m['T-4'].push(c.id); } }
      MP.meets[o] = m; }
    MP.short = { today: Array.from(new Set([].concat(MP.meets.today['T-2'], MP.meets.today['T-3'], MP.meets.today['T-4']))).length, A: Array.from(new Set([].concat(MP.meets.A['T-2'], MP.meets.A['T-3'], MP.meets.A['T-4']))).length };
    MP.count = MP.computed.length;
    // R-45 (seventh batch 6A to 9A): the ruled timings, "R". Option C (×2 length and depth) with
    // 6A's departure rule (never longer than its arrival, never quicker than two thirds, rounded
    // up) and T-3's ceiling (no squash past 12% unless core's own is deeper); compositions and
    // loops keep their length (7A). The eleven D-43 recipes move as redesigned (MD-43), and the
    // added recipes (MA-1, 9A) are worked out the same way beside core's.
    // A keyframe between two: each transform function's arguments mixed (a missing one is its
    // identity), opacity and an inset clip mixed. Units are kept as written.
    const mixKf = (a, b, t) => { const fnsOf = (s) => { const o = []; const re = /(\w+)\(([^)]*)\)/g; let mt; while ((mt = re.exec(s || ''))) o.push({ fn: mt[1], args: mt[2].split(',').map((v) => v.trim()) }); return o; };
      const idOf = (fn, n) => Array.from({ length: n }, () => (fn === 'scale' ? '1' : fn === 'perspective' ? null : '0'));
      const A = fnsOf(a.transform), B = fnsOf(b.transform), names = []; for (const q of A.concat(B)) if (!names.includes(q.fn)) names.push(q.fn);
      const num = (v) => parseFloat(v), unit = (v) => String(v).replace(/^[-\d.e+]+/, '');
      const out = {}, parts = names.map((fn) => { const x = A.find((q) => q.fn === fn), y = B.find((q) => q.fn === fn), n = Math.max(x ? x.args.length : 0, y ? y.args.length : 0);
        const xa = x ? x.args : idOf(fn, n), ya = y ? y.args : idOf(fn, n);
        if (fn === 'perspective') return `perspective(${(x || y).args[0]})`;
        return fn + '(' + Array.from({ length: n }, (_, i) => { const u = unit(xa[i] != null ? xa[i] : ya[i]) || unit(ya[i] || ''), v = num(xa[i] != null ? xa[i] : (fn === 'scale' ? xa[0] : 0)) * (1 - t) + num(ya[i] != null ? ya[i] : (fn === 'scale' ? ya[0] : 0)) * t; return r4(v) + u; }).join(',') + ')'; });
      const vk = (q) => !q || q.args.length < 2 || Math.abs(num(q.args[0]) * num(q.args[1]) - 1) < 0.003; // both ends keep volume (core writes two decimals: 1.16 × .86 = 0.9976): so does the frame between (D-43)
      if (vk(A.find((q) => q.fn === 'scale')) && vk(B.find((q) => q.fn === 'scale'))) parts.forEach((q, i) => { const mt = /^scale\(([^,]+),([^)]+)\)$/.exec(q); if (mt) parts[i] = `scale(${mt[1]},${r4(1 / num(mt[1]))})`; });
      if (parts.length) out.transform = parts.join(' ');
      if (a.opacity != null || b.opacity != null) out.opacity = r4((a.opacity == null ? 1 : a.opacity) * (1 - t) + (b.opacity == null ? 1 : b.opacity) * t);
      if (a.clipPath || b.clipPath) { const ins = (s) => { const mt = /inset\(([^)]*?)(?: round ([\d.]+)px)?\)/.exec(s || 'inset(0 0 0 0)'); if (!mt) return null; const v = mt[1].trim().split(/\s+/).map(num); const T = v[0], R = v.length > 1 ? v[1] : T, Bt = v.length > 2 ? v[2] : T, L = v.length > 3 ? v[3] : R; return [T, R, Bt, L, mt[2] ? num(mt[2]) : 0]; };
        const x = ins(a.clipPath), y = ins(b.clipPath); if (x && y) { const z = x.map((v, i) => r4(v * (1 - t) + y[i] * t)); out.clipPath = `inset(${z[0]}% ${z[1]}% ${z[2]}% ${z[3]}% round ${z[4]}px)`; } else out.clipPath = t < 0.5 ? a.clipPath : b.clipPath; }
      return out; };
    if (MP.ruled) {
      const RU = MP.ruled, C = MP.options.C, RD = (record.motionRedesign && record.motionRedesign.recipes) || {}, ADD = (record.motionAdded && record.motionAdded.recipes) || [];
      const all = record.motion.recipes.map((r) => Object.assign({}, r, RD[r.id] ? { keyframes: RD[r.id].keyframes, redesigned: 'D-43' } : {})).concat(ADD.map((r) => Object.assign({ added: 'MA-1' }, r)));
      const byAll = {}; for (const r of all) byAll[r.id] = r;
      const clsOf = (r) => r.class || classOf(r), arrOf = (r) => (r.arrival ? byAll[r.arrival] : (r.added ? null : arrivalOf(r.id)));
      const lenOf = (r) => (clsOf(r) === 'held' ? r.duration : Math.round(r.duration * C.length / 10) * 10);
      const ampAll = (r, k) => r.keyframes.map((q, i) => amp(q, k, i > 0 && i < r.keyframes.length - 1));
      const ruledOf = (r) => { const cls = clsOf(r), d = deepOf(r.keyframes); let dur = lenOf(r);
        if (cls === 'departure') { const a = arrOf(r); if (a) { const ad = lenOf(a); dur = Math.min(Math.max(dur, Math.ceil(ad * RU['T-4'].from - 1e-9)), ad); } }
        let k = cls === 'held' ? 1 : !(d > 0) ? C.amount : Math.max(1, Math.min(Math.max(C.amount, (cls === 'touch' || cls === 'passive' ? (r.id === 'press' ? R['T-3'].pressFloor : R['T-3'].floor) : 0) / d), R['T-3'].ceiling / d));
        let kfs = ampAll(r, k);
        if (deepOf(kfs) > R['T-3'].ceiling + 0.0002 && d <= R['T-3'].ceiling + 0.0002) { let lo = 1, hi = k; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (deepOf(ampAll(r, mid)) > R['T-3'].ceiling) hi = mid; else lo = mid; } k = lo; kfs = ampAll(r, k); }
        return Object.assign({ duration: dur, amount: r2(k), deepest: r4(deepOf(kfs)), keyframes: kfs }, poseOf(r, kfs, dur)); };
      const offs = (r) => r.keyframes.map((k, i, a) => (k.offset == null ? (a.length === 1 ? 0 : r4(i / (a.length - 1))) : r4(k.offset)));
      for (const c of MP.computed) { const r = byAll[c.id]; c.R = ruledOf(r); if (r.redesigned) { c.redesigned = 'D-43'; c.offsets = offs(r); delete c.awaits; } }
      MP.added = ADD.map((r0) => { const r = byAll[r0.id], cls = clsOf(r), a = arrOf(r);
        return { id: r.id, label: r.label, category: r.category, class: cls, material: r.material, added: 'MA-1', use: r.use, tracks: r.tracks || {}, arrival: a ? a.id : undefined, offsets: offs(r),
          today: Object.assign({ duration: r.duration, amount: 1, deepest: r4(deepOf(r.keyframes)), keyframes: r.keyframes.map((q) => { const o = {}; for (const key of ['transform', 'opacity', 'clipPath']) if (q[key] != null) o[key] = q[key]; return o; }) }, poseOf(r, r.keyframes, r.duration)), R: ruledOf(r) }; });
      // How the ruled timings stand: T-2's floor, T-3's floor and ceiling, and 6A's departure rule.
      const list = MP.computed.concat(MP.added), byC = {}; for (const c of list) byC[c.id] = c; const m = { 'T-2': [], 'T-3': [], 'T-4': [] };
      for (const c of list) { if (c.class === 'held') continue; c.R.shortest = shortest(c, 'R'); if (c.R.shortest < R['T-2'].floorMs) m['T-2'].push(c.id);
        if ((c.class === 'touch' || c.class === 'passive') && c.R.deepest > 0 && (c.R.deepest < (c.id === 'press' ? R['T-3'].pressFloor : R['T-3'].floor) - 0.0002 || (c.R.deepest > R['T-3'].ceiling + 0.0002 && c.today.deepest <= R['T-3'].ceiling + 0.0002))) m['T-3'].push(c.id);
        if (c.arrival && byC[c.arrival]) { const q = c.R.duration / byC[c.arrival].R.duration; c.R.ofArrival = r2(q); if (q < RU['T-4'].from - 0.0005 || q > RU['T-4'].to + 0.0005) m['T-4'].push(c.id); } }
      MP.meets.R = m; MP.ruledCount = list.length;
      // NM-2: the material tracks for every ruled frame (bend, amount, depth, tint), worked out once here.
      const NMR = record.neumorphicMotion && record.neumorphicMotion.ruled;
      if (NMR) {
        const pressDeep = byC.press.R.deepest, scl = (kf) => { const mt = /scale\(([^,)]+)(?:,([^)]+))?\)/.exec(kf.transform || ''); if (!mt) return [1, 1]; const a = parseFloat(mt[1]); return [a, mt[2] != null ? parseFloat(mt[2]) : a]; };
        const moved = (kf) => /translate[XYZ]?\((?!0[)p%]|0\))/.test(kf.transform || '');
        for (const c of list) {
          const drawn = NMR.drawnAs[c.id] || c.material, ks = c.R.keyframes, n = ks.length, S = NMR.states[c.id] || {}, rest = NMR.restLevel[drawn] || 'panel', loop = c.class === 'held' && c.category !== 'Material compositions';
          const study = (record.neumorphicMotion.recipes || []).find((d) => d.id === c.id), sRow = study && (study.rows.find((r) => r.name === 'material and depth') || study.rows[0]);
          const devs = ks.map((kf) => { const [a, b] = scl(kf); return { dev: Math.max(Math.abs(a - 1), Math.abs(b - 1)), wide: a > 1.0001 }; }), maxSq = Math.max(0, ...devs.filter((d) => d.wide).map((d) => d.dev));
          c.R.material = ks.map((kf, i) => { const d = devs[i], F = { bend: 'rest', amount: 0 };
            if (loop) return F;
            const sf = sRow && sRow.frames.find((q) => q.kf === i); if (sf) { F.bend = sf.bend; F.amount = sf.amount || 0; if (sf.tint != null) F.tint = sf.tint; if (sf.depth) F.depth = sf.depth; F.from = 'NM-1'; return F; } // the study's own frame
            if ((c.class === 'arrival' && i === 0) || (c.class === 'departure' && !S.start && i === n - 1)) { if (c.class === 'arrival') F.depth = 'flat'; else F.depth = 'flat'; return F; } // nothing to see bend: it is not yet there, or gone
            if (S.all) { F.bend = S.all; F.amount = 1; }
            else if (i === 0 && S.start) { F.bend = S.start; F.amount = S.start === 'rest' ? 0 : 1; }
            else if (i === n - 1 && S.end) { F.bend = S.end; F.amount = S.end === 'rest' ? 0 : 1; }
            else if (S.peak && d.dev > 0) { F.bend = S.peak; F.amount = 1; }
            else if (S.squash && d.wide && d.dev > 0) { F.bend = S.squash; F.amount = r4(d.dev / maxSq); }
            else if (d.dev > 0) { F.bend = 'convex'; F.amount = r4(Math.min(1, d.dev / pressDeep)); }
            if (S.tint) F.tint = F.bend === 'dipped' ? F.amount : 0;
            if (c.class === 'arrival') F.depth = i === 0 ? 'flat' : i === n - 1 ? rest : (d.dev > 0 || moved(kf) ? 'float' : 'content');
            if (c.class === 'departure' && !S.start) F.depth = i === 0 ? rest : i === n - 1 ? 'flat' : 'content';
            return F; });
          if ((NMR.faceless || []).includes(c.id)) c.R.material.forEach((F) => { if (F.bend !== 'dipped' || !F.tint) { F.bend = 'rest'; F.amount = 0; } });
          // R-36 and 18A: one part-way frame, half-way through the stretch in which the element
          // arrives (first two keyframes) or leaves (last two); a touch, half-way to its deepest.
          if (!loop) { const deepI = devs.reduce((bi, d, i) => (d.dev > devs[bi].dev ? i : bi), 0), i0 = c.class === 'departure' ? n - 2 : (c.class === 'touch' || c.class === 'passive') && deepI > 0 ? deepI - 1 : 0, t = record.batch3.partWay.fraction;
            const LV = ['dipped', 'flat', 'content', 'panel', 'float'], A = c.R.material[i0], B = c.R.material[i0 + 1], offs = c.offsets;
            const F = { bend: B.bend !== 'rest' ? B.bend : A.bend, amount: r4((A.bend === (B.bend !== 'rest' ? B.bend : A.bend) ? A.amount : 0) * (1 - t) + (B.bend === (B.bend !== 'rest' ? B.bend : A.bend) ? B.amount : 0) * t) };
            if (!F.amount) { F.bend = 'rest'; F.amount = 0; }
            if (A.tint != null || B.tint != null) F.tint = r4((A.tint || 0) * (1 - t) + (B.tint || 0) * t);
            if (A.depth || B.depth) F.depth = LV[Math.round(LV.indexOf(A.depth || rest) * (1 - t) + LV.indexOf(B.depth || rest) * t)];
            c.R.partWay = { between: [i0, i0 + 1], t, off: r4(offs[i0] + (offs[i0 + 1] - offs[i0]) * t), keyframe: mixKf(ks[i0], ks[i0 + 1], t), material: F }; }
        }
      }
    }
  }
  // One home for the confirmed dipped recipe (R-25 kept, 5A): record.dipped.
  record.dipped = record.explorations.dipped;
}
const out = path.join(HERE, '../record/seed.json');
fs.writeFileSync(out, JSON.stringify(record, null, 1) + '\n');
const miss = [...new Set(Object.values(palettes).flatMap((p) => [...p.light.missing, ...p.dark.missing]))];
console.log('wrote', path.relative(process.cwd(), out), 'core', pkg.version, 'palettes', Object.keys(palettes).length, 'missing keys:', miss.join(',') || 'none');
