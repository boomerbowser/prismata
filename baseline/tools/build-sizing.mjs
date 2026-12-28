// Writes the sizing contract into the record (Meridian, 22 December 2026: approved as drawn, the
// calendar's days shrinking inside the text edge; the sizing proposal, retired 22 December 2026; baseline/REVIEW.md). Every number the
// baseline already holds is read from record/seed.json, with the sum that makes it; the rest were
// approved as drawn. Two outputs:
//
//   record/sizing.json                 the kinds, the rules below a minimum, and every minimum and maximum
//   record/components/<category>.json  each component's own sizing: kind, rule, and its minimum and maximum by name
//
// The record that draws the boards (seed.json, refinements.json) is only read, never written (R-64).
//
//   node baseline/tools/build-sizing.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';

const BASE = path.resolve(import.meta.dirname, '..');
const CORE = path.resolve(BASE, '..');
const MODEL = path.join(BASE, 'record/components');
const corePrismata = JSON.parse(fs.readFileSync(path.join(CORE, 'packages/npm/tokens/prismata.json'), 'utf8'));
const seed = JSON.parse(fs.readFileSync(path.join(BASE, 'record/seed.json'), 'utf8'));
const D = seed.spacingProposal.densities;
const IG = seed.inputGeometry;
const T = seed.control.minTarget;
const R = seed.spacingProposal.fieldRim;
const up8 = (v) => Math.ceil(v / 8) * 8;

/* The smallest screen Prismata supports: 320pt, with no sideways scroll (principles, "Geometry,
   spacing and responsive layout"). Every minimum below fits the column a 320pt screen leaves. */
const SCREEN = 320;
const column = (d) => SCREEN - 2 * D[d].floors.textEdge;
/* A field must hold eight characters of 16pt Manrope (about 12pt each) beside its trailing glyph. */
const CHARS = 8, CHAR = 12, GLYPH = 18;
const rim = (d) => D[d].floors.nest - R.drop;
const field = (d) => up8(2 * rim(d) + D[d].floors.textEdge + CHARS * CHAR + D[d].floors.gap + GLYPH + D[d].floors.edge);
const per = (f) => ({ comfortable: f('comfortable'), compact: f('compact') });

const min = {
  column: { value: per(column), from: `the ${SCREEN}pt screen less its text edge on each side` },
  field: { value: per(field), from: `field rim + text edge + ${CHARS} characters at ${CHAR}pt + gap + ${GLYPH}pt glyph + edge, to the next 8` },
  slider: { value: IG.slider.thumb * 5, from: 'the thumb, and four thumbs of travel' },
  rangeSlider: { value: IG.slider.thumb * 6, from: 'two thumbs, and four thumbs of travel' },
  progress: { value: 12 * seed.progressBar.height, from: 'twelve times the bar\'s height', isNew: true },
  segment: { value: 68, from: 'the segment the baseline draws (Day, Week, Month)' },
  card: { value: per((d) => 4 * seed.control.height + 2 * D[d].floors.textEdge), from: 'four control heights of content and the text edge each side', isNew: true },
  calendar: { value: per(column), from: `seven days across the column: a day may go under the ${T}pt target, to a seventh of it (Meridian, 22 December 2026, option B)` },
  pin: { value: 6 * 38 + 5 * D.comfortable.floors.gap / 2, from: `six 38pt cells, each with its ${T}pt target reaching into the 8pt gaps beside it: what compact density draws once its boxes narrow, and what six digits take at comfortable density, with the compact rim and gap (Meridian, 26 December 2026)` },
};
const max = {
  reading: { value: 680, from: '75 characters of 16pt reading type (principles: 45 to 75 a line)', isNew: true },
  dialog: { value: corePrismata.component.overlay.maxWidth, from: 'core\'s component.overlay.maxWidth (prismata.json)' },
  popover: { value: 320, from: 'one column of a 320pt screen', isNew: true },
  tooltip: { value: corePrismata.component.overlay.tooltipMaxWidth, from: 'core\'s component.overlay.tooltipMaxWidth (prismata.json)' },
  toast: { value: 420, from: 'a two-line message and one action', isNew: true },
  bubble: { value: 0.8, from: 'a fraction of the thread\'s width, so the two sides read' },
};

/* How a component takes width. */
const KINDS = {
  hug: 'As wide as its content. Its label wraps onto more lines rather than being cut off; it never truncates.',
  fill: 'As wide as the space it is given, from its minimum up to its maximum, if it has one.',
  fixed: 'Drawn at one size, which never changes with the space around it (its target stays at least 44pt).',
  ratio: 'Fills the width it is given and keeps its proportions, down to its minimum.',
  container: 'Lays out its children; its width comes from its parent, and its rule is how the children reflow.',
  none: 'Draws no box of its own.',
};
/* What a component does when it is given less than its minimum, or its content needs more than it has. */
const SQUEEZE = {
  stack: 'Parts that sat side by side go one above the other: the label above the field, the actions under the text.',
  wrap: 'Its items flow onto further rows.',
  collapse: 'The items that do not fit fold into a More menu, the current one kept in view.',
  scroll: 'Its content scrolls sideways inside it, with the scroll container\'s four duties.',
  reflow: 'Its columns become rows, each column at least its own minimum.',
  select: 'Its options become a select with the same choices.',
  simplify: 'Fewer ticks and labels, the legend below; marks never go below their minimum size.',
  truncate: 'One line with an ellipsis, only where the full text stays reachable (a tooltip and the accessible name).',
  grow: 'It grows taller instead, never narrower than its minimum.',
  shrink: 'Its boxes narrow so they all fit, their height kept and still a floor apart. A box may go under the 44pt target in width.',
};
/* The step that sits between a component's parts once a rule has rearranged them (RS-1, Meridian,
   26 December 2026: "Approve as drawn"; the boards Arrangements and More arrangements). The steps and
   their values are record/spacing.json. */
const BETWEEN = {
  stack: { step: 'relationship', says: 'Stacked parts keep the step of their relationship: actions under a title or its text sit a group step below; stacked buttons, fields and tiles sit an item step apart; a line that moves under its detail sits a bound step below.' },
  wrap: { step: 'item', says: 'Items sit an item step apart, and so do their rows.' },
  reflow: { step: 'item', says: 'Columns that become rows sit an item step apart. The blocks of a view take their room’s distance: a section step in one column, a region step in two or three.' },
  simplify: { step: 'item', says: 'The legend moves under the plot, an item step below it.' },
};

// id -> [kind, squeeze, minimum key or number, maximum key]
const A = {};
const set = (ids, v) => ids.split(' ').forEach((id) => { A[id] = v; });
// actions
set('button copy-button split-button', ['hug', 'grow']);
set('icon-button close-button floating-action speed-dial wishlist-button burger', ['fixed', null]);
set('button-group', ['hug', 'stack']);
set('action-bar toolbar command-bar app-bar menubar navigation-menu overflow-list', ['fill', 'collapse']);
// blocks and screens
set('dashboard-shell metrics-row analytics-panel data-table-block crud-form-block settings-block auth-block profile-block activity-feed notification-centre player-shell playlist-block storefront-block product-detail-block checkout-block pricing-block editor-block', ['fill', 'reflow', 'column']);
set('cart-drawer onboarding-block search-block', ['fill', 'reflow', 'column', 'dialog']);
set('screen page-header workspace focus-mode empty-screen error-screen loading-screen offline-screen not-found-screen permission-screen', ['fill', 'reflow', 'column']);
set('view-stack', ['fill', null, 'column']);
set('master-detail split-view', ['fill', 'reflow', 'column']);
set('status-bar', ['fill', 'collapse']);
// charts
set('chart-surface bar-chart line-chart area-chart pie-chart donut-chart scatter-chart radar-chart heatmap funnel-chart calendar-heatmap treemap sankey candlestick-chart waterfall-chart box-plot histogram geo-map network-graph', ['ratio', 'simplify', 'card']);
set('spark-line bullet-chart', ['fill', 'simplify', 'progress']);
set('gauge semi-circle-progress ring-progress loader', ['fixed', null]);
set('chart-legend', ['fill', 'wrap']);
set('chart-tooltip tooltip', ['hug', 'grow', null, 'tooltip']);
// commerce
set('price discount-badge delivery-estimate stock-indicator price-range', ['hug', 'wrap']);
set('quantity-stepper rating color-swatch', ['fixed', null]);
set('variant-selector color-swatch-picker', ['fill', 'wrap']);
set('product-card review rating-summary order-summary cart-summary payment-method shipping-selector filter-panel', ['fill', 'stack', 'card']);
set('cart-item', ['fill', 'stack', 'column']);
set('coupon-input', ['fill', 'stack', 'field']);
set('checkout-steps stepper pagination breadcrumbs', ['fill', 'collapse']);
set('address-form', ['fill', 'reflow', 'field']);
set('sort-select', ['fill', null, 'field']);
set('compare-table recently-viewed', ['fill', 'scroll', 'column']);
// data display
set('card stat-card kpi-tile statistic', ['fill', 'stack', 'card']);
set('table data-table resizable-table organization-chart code code-block terminal', ['fill', 'scroll', 'column']);
set('list description-list accordion collapse spoiler timeline navigation-tree tree-view table-of-contents data-view', ['fill', 'stack', 'column']);
set('avatar indicator theme-icon overlay-arrow drag-handle qr-code', ['fixed', null]);
set('avatar-group', ['hug', 'collapse']);
set('badge status-badge kbd overlay-badge trend-indicator delta-badge rolling-number', ['hug', 'wrap']);
set('image image-compare aspect-ratio video-player product-gallery color-area color-wheel', ['ratio', null, 'column']);
set('carousel image-list', ['fill', 'scroll', 'column']);
set('authored-bubble', ['fill', 'grow', null, 'bubble']);
set('caption helper-text marquee', ['fill', 'wrap']);
set('calendar date-picker', ['fill', null, 'calendar']);
set('date-range-picker', ['fill', 'stack', 'calendar']);
set('month-picker year-picker digital-clock', ['fill', null, 'column']);
// feedback
set('alert notification banner empty-state result', ['fill', 'stack', 'column']);
set('toast', ['fill', 'stack', 'column', 'toast']);
set('progress meter-group', ['fill', null, 'progress']);
set('skeleton loading-overlay scrim watermark drop-indicator divider', ['fill', null]);
set('popconfirm tour popover hover-card menu context-menu submenu', ['hug', 'grow', null, 'popover']);
// inputs
set('text-input textarea number-input password-input search-input mask-input json-input date-input time-input date-time-picker color-input select native-select combobox autocomplete multi-select cascader mentions file-input', ['fill', null, 'field']);
set('tags-input token-field', ['fill', 'wrap', 'field']);
set('pin-input', ['fixed', 'shrink', 'pin']);
set('rich-text-surface', ['fill', 'collapse', 'column']);
set('form-field', ['fill', 'stack', 'field']);
set('fieldset checkbox-group radio-group', ['fill', 'wrap', 'field']);
set('checkbox radio switch chip anchor nav-link', ['hug', 'grow']);
set('segmented-control', ['hug', 'select', 'segment']);
set('tabs', ['fill', 'scroll']);
set('slider color-slider', ['fill', 'stack', 'slider']);
set('range-slider', ['fill', 'stack', 'rangeSlider']);
set('angle-slider knob', ['fixed', null]);
set('transfer', ['fill', 'stack', 'column']);
set('upload dropzone upload-zone', ['fill', null, 'field']);
// layout
set('app-shell', ['container', 'reflow']);
set('container center stack', ['container', null]);
set('grid simple-grid masonry', ['container', 'reflow']);
set('group', ['container', 'wrap']);
set('scroll-area', ['fill', 'scroll']);
set('space portal router-provider ssr-provider direction-provider theme-provider reduced-effects global-styles no-ssr visually-hidden focus-trap click-away animate-on-scroll transition shared-element-transition virtualizer border-beam', ['none', null]);
// media
set('audio-player media-controls', ['fill', 'wrap', 'column']);
set('gallery', ['container', 'reflow']);
set('lightbox dialog drawer command-palette floating-window', ['fill', 'grow', 'column', 'dialog']);
// navigation
set('nav-rail', ['fixed', 'reflow']);
set('dock bottom-navigation', ['fill', 'collapse']);
set('affix skip-link pressable focusable', ['hug', 'grow']);
// typography
set('title text blockquote mark prose highlight number-formatter display heading lead prose-list cite abbreviation text-balance gradient-text', ['fill', 'wrap', null, 'reading']);
set('truncate', ['fill', 'truncate']);
// utility
set('resizable', ['container', 'stack']);

/* A stacking component's parts keep the step of their relationship (BETWEEN.stack), which depends on
   which parts stack: the contract does not say that for each component, and the boards draw three cases.
   So a stacking component names "relationship", and only the ones a board settles name a step: the cart
   row (Arrangements: its total under its detail, a bound step) and the button group (Arrangements, the
   view's header: stacked buttons an item step apart). */
const STACK_OF = { 'cart-item': 'bound', 'button-group': 'item' };
const betweenOf = (id, below) => (below === 'stack' ? STACK_OF[id] || 'relationship' : BETWEEN[below] ? BETWEEN[below].step : null);

/* One exception to the target, ruled by Meridian: a calendar's day may be narrower than the 44pt
   target, down to a seventh of the column, so a month fits a 320pt screen inside its text edge. */
const EXCEPTIONS = { 'calendar-day': `A calendar's day may be narrower than the ${T}pt target, down to a seventh of the column, so a month fits the smallest screen inside its text edge (Meridian, 22 December 2026).`,
  'pin-box': `A pin input's box may be narrower than the ${T}pt target, as a calendar's day may; its height stays. Four digits narrow at their own density's rim and gap. Six digits at comfortable density also take the compact rim and gap and stay on one row (Meridian, 26 December 2026). Five digits, and seven or more, take the six-digit sizes (Meridian, 28 December 2026).` };
// Where a container puts each child (Meridian, 28 December 2026).
const PLACEMENT = { 'shortest-column': "Each tile goes to the column that is shortest so far. A tile changes column only when the number of columns changes, and then it slides with the component's reorder motion (Meridian, 28 December 2026)." };
const PLACEMENT_OF = { masonry: 'shortest-column' };
const EXCEPTION_OF = { calendar: 'calendar-day', 'date-picker': 'calendar-day', 'date-range-picker': 'calendar-day', 'pin-input': 'pin-box' };

const files = fs.readdirSync(MODEL).filter((f) => f.endsWith('.json') && !['patterns.json', 'schema.json'].includes(f)).sort();
const ids = [];
const check = process.argv.includes('--check');
let stale = [];
for (const f of files) {
  const file = path.join(MODEL, f), raw = fs.readFileSync(file, 'utf8'), cat = JSON.parse(raw);
  cat.components = cat.components.map((c) => {
    ids.push(c.id);
    const a = A[c.id];
    if (!a) return c;
    const [kind, below, mn, mx] = a;
    const sizing = { kind, ...(below && { below }), ...(betweenOf(c.id, below) && { between: betweenOf(c.id, below) }), ...(mn && { min: mn }), ...(mx && { max: mx }), ...(EXCEPTION_OF[c.id] && { exception: EXCEPTION_OF[c.id] }), ...(PLACEMENT_OF[c.id] && { placement: PLACEMENT_OF[c.id] }) };
    const o = {};
    for (const [k, v] of Object.entries(c)) { if (k === 'sizing') continue; o[k] = v; if (k === 'layout') o.sizing = sizing; }
    return o;
  });
  const text = JSON.stringify(cat, null, 1) + '\n';
  if (text !== raw) { stale.push(f); if (!check) fs.writeFileSync(file, text); }
}
const overstepped = Object.keys(STACK_OF).filter((id) => !A[id] || A[id][1] !== 'stack');
if (overstepped.length) { console.error(`Named a stacking step but does not stack: ${overstepped.join(', ')}.`); process.exit(1); }
const missing = ids.filter((id) => !A[id]);
const extra = Object.keys(A).filter((id) => !ids.includes(id));
if (missing.length || extra.length) {
  console.error(`Every component needs a kind. Missing: ${missing.join(', ') || 'none'}. Not in the model: ${extra.join(', ') || 'none'}.`);
  process.exit(1);
}
const count = (k) => ids.filter((id) => A[id][0] === k).length;
const out = {
  $about: 'Prismata\'s sizing contract (Meridian, 22 December 2026: approved as drawn; the sizing proposal, retired 22 December 2026; baseline/REVIEW.md). How a component takes width (kinds), what it does with less than its minimum (below), the step between its parts once that rule has rearranged them (between; RS-1, 26 December 2026), and every minimum and maximum, each with the sum that makes it. Each component\'s own sizing is in record/components. Written by tools/build-sizing.mjs; do not edit.',
  screen: { smallest: SCREEN, sideways: 'never' },
  kinds: KINDS,
  below: SQUEEZE,
  between: BETWEEN,
  spacing: 'record/spacing.json: the steps named in `between`, their values in both densities, and the rooms (RS-1).',
  min: Object.fromEntries(Object.entries(min).map(([k, v]) => [k, { value: v.value, from: v.from }])),
  max: Object.fromEntries(Object.entries(max).map(([k, v]) => [k, { value: v.value, from: v.from }])),
  exceptions: EXCEPTIONS,
  placement: PLACEMENT,
  textGrowth: 'When text is enlarged the floors and the steps stay as they are (S-11). A component\'s minimum is counted with its text, so it takes its rule sooner.',
  height: 'Every component grows taller with its content and with the person\'s text size, and is never clipped. Height has no maximum except a scroll container\'s.',
  text: 'Labels, titles and messages wrap. Only the truncate rule cuts text, and only where the full text stays reachable.',
  counts: Object.fromEntries(Object.keys(KINDS).map((k) => [k, count(k)])),
};
const outFile = path.join(BASE, 'record/sizing.json'), outText = JSON.stringify(out, null, 1) + '\n';
if (!fs.existsSync(outFile) || fs.readFileSync(outFile, 'utf8') !== outText) { stale.push('sizing.json'); if (!check) fs.writeFileSync(outFile, outText); }
if (check && stale.length) { console.error(`The sizing record is stale: ${stale.join(', ')}. Run: node baseline/tools/build-sizing.mjs`); process.exit(1); }
console.log(JSON.stringify({ components: ids.length, counts: out.counts, written: check ? [] : stale }));
