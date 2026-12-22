/* The web's reading of the component model, for every Prismata Web library (Meridian, 22 December
 * 2026, d106io; Prismata Svelte D-6, Vue X-2 and X-8, Angular D-5). Generated beside the web register,
 * never inside the model (x8el): the model stays in Prismata's own terms, and this says how the web
 * draws it.
 *
 *   packages/npm/web/map.json    role to element, surface to class, part to class, state to attribute
 *   packages/npm/web/layout.css  each component's own layout: its direction, its gap, its sizing
 *
 * Exported as @prismata/core/web/map and @prismata/core/web/layout.css. Every class and attribute is
 * one prismata.css already draws, or a component's own `pr-c-<id>` and `pr-c-<id>__<part>`, which only
 * layout.css styles. A library builds its markup from this and adds no class or attribute of its own
 * for these jobs.
 *
 *   node tools/build-web-map.cjs [--check]
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const NPM = path.join(ROOT, 'packages/npm');
const OUT = path.join(NPM, 'web');
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/* A role becomes an element, as platforms/web.json rules (d106io). */
const ROLES = {
  action: { element: 'button', attrs: { type: 'button' } },
  container: { element: 'div', attrs: { role: 'group' }, needs: 'an accessible name (aria-label or aria-labelledby)' },
  overlay: { element: 'dialog', attrs: {}, needs: 'showModal() for a modal, the popover attribute for a popover; role menu or tooltip where the overlay is one' },
  display: { element: 'div', attrs: {} },
  media: { element: 'figure', attrs: {}, needs: 'an <img> with alt text, or alt="" where it only decorates' },
  navigation: { element: 'a', attrs: { href: '' } },
  'text-entry': { element: 'input', attrs: {}, needs: 'a <label>; aria-invalid and aria-describedby for the helper' },
  choice: { element: 'input', attrs: { type: 'checkbox' }, needs: 'type radio for one of a set; a custom list is role listbox with role option rows' },
  toggle: { element: 'input', attrs: { type: 'checkbox', role: 'switch' } },
  range: { element: 'input', attrs: { type: 'range' } },
  status: { element: 'div', attrs: { role: 'status' }, needs: 'role alert only when urgent; role progressbar with aria-valuenow for progress' },
  chart: { element: 'svg', attrs: { role: 'img' }, needs: 'an accessible name, and the same data as a table' },
};

/* A state's own attribute, where the web has one. Every state also takes data-pr-state="<name>",
   and its family data-prismata-state="<family>", which prismata.css draws (P-40 A). Hover, press
   and focus are the browser's own (:hover, :active, :focus-visible) and need nothing. */
const BUSY = ['loading', 'busy', 'saving', 'uploading', 'validating', 'submitting', 'pending', 'updating', 'applying', 'adding', 'searching', 'filtering', 'requesting', 'resolving', 'reconnecting', 'buffering', 'changing', 'rejecting', 'accepting'];
const ATTRIBUTE = (role, s) => {
  if (s === 'disabled' || s === 'disabled-item') return role === 'action' || role === 'choice' || role === 'toggle' || role === 'range' || role === 'text-entry' ? { disabled: '' } : { 'aria-disabled': 'true' };
  if (s === 'read-only') return { readonly: '' };
  if (s === 'required') return { required: '' };
  if (BUSY.includes(s)) return { 'aria-busy': 'true' };
  if (['invalid', 'error', 'failed', 'rejected', 'denied'].includes(s)) return { 'aria-invalid': 'true' };
  if (['expanded', 'open', 'menu-open', 'settings-open'].includes(s)) return { 'aria-expanded': 'true' };
  if (['collapsed', 'closed'].includes(s)) return { 'aria-expanded': 'false' };
  if (s === 'current') return { 'aria-current': role === 'navigation' ? 'page' : 'true' };
  if (['checked', 'on', 'checked-item'].includes(s)) return role === 'toggle' || role === 'choice' ? { checked: '' } : { 'aria-checked': 'true' };
  if (['unchecked', 'off'].includes(s)) return role === 'toggle' || role === 'choice' ? {} : { 'aria-checked': 'false' };
  if (s === 'indeterminate') return { 'aria-checked': 'mixed' };
  if (['selected', 'selected-row', 'highlighted'].includes(s)) return role === 'choice' ? { 'aria-selected': 'true' } : role === 'action' || role === 'toggle' ? { 'aria-pressed': 'true' } : { 'aria-selected': 'true' };
  if (['toggled', 'applied'].includes(s)) return role === 'action' || role === 'toggle' ? { 'aria-pressed': 'true' } : {};
  if (s === 'pressed') return role === 'toggle' ? { 'aria-pressed': 'true' } : {};
  if (s === 'hidden') return { hidden: '' };
  if (s === 'dragging') return { 'aria-grabbed': 'true' };
  if (s === 'sorted') return { 'aria-sort': 'ascending' };
  return {};
};

/* A native input draws its own track, thumb, fill, well and box: those parts get no element. */
const NATIVE_ROLES = ['range', 'toggle', 'choice', 'text-entry'];
const NATIVE_KINDS = ['track', 'thumb', 'mark', 'well'];
/* Hover, press and focus are the browser's own in use; data-prismata-state holds them for display. */
const PSEUDO = { hover: ':hover', pressed: ':active', active: ':active', focus: ':focus-visible', 'focus-visible': ':focus-visible', focused: ':focus-visible' };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function build() {
  const surfaces = json(path.join(NPM, 'tokens/surfaces.json')).surfaces;
  const surfaceClass = Object.fromEntries(surfaces.filter((s) => s.class && s.class.startsWith('.')).map((s) => [s.id, s.class.split('.').filter(Boolean).join(' ')]));
  const patterns = json(path.join(NPM, 'tokens/components/patterns.json')).patterns;
  const index = json(path.join(NPM, 'tokens/components/index.json'));
  const sizing = json(path.join(NPM, 'tokens/prismata.json')).sizing;
  const components = {};
  const css = [];
  for (const { file } of index.categories) {
    for (const c of json(path.join(NPM, 'tokens/components', file)).components) {
      const R = ROLES[c.role];
      if (!R) throw new Error(`${c.id}: role ${c.role} has no web element`);
      const partsOut = {};
      const walk = (parts, trail) => parts.forEach((p) => {
        const key = [...trail, p.name].join('/');
        const native = NATIVE_ROLES.includes(c.role) && NATIVE_KINDS.includes(p.kind);
        const cls = ['pr-c-' + c.id + '__' + slug([...trail, p.name].join(' '))];
        if (p.pattern && patterns[p.pattern]) cls.push(p.pattern === 'button' ? 'pr-button' : 'pr-' + p.pattern);
        if (p.pattern === 'button' && p.variant && p.variant !== 'neutral') cls.push(p.variant);
        if (p.surface && surfaceClass[p.surface]) cls.push(surfaceClass[p.surface]);
        partsOut[key] = native ? { kind: p.kind, drawnBy: 'the element' } : { kind: p.kind || (p.pattern ? 'pattern' : undefined), class: [...new Set(cls)].join(' '), ...(p.when ? { when: p.when } : {}) };
        if (p.parts) walk(p.parts, [...trail, p.name]);
      });
      walk(c.parts, []);
      const states = Object.fromEntries(Object.entries(c.states).map(([s, v]) => [s, { ...(PSEUDO[s] ? { live: PSEUDO[s] } : {}), 'data-pr-state': s, ...(v.family && v.family !== 'rest' && v.family !== 'content' ? { 'data-prismata-state': v.family } : {}), ...ATTRIBUTE(c.role, s) }]));
      components[c.id] = { role: c.role, element: R.element, attrs: R.attrs, class: 'pr-c-' + c.id, parts: partsOut, states };

      /* layout.css: the component's own arrangement, from the model and the sizing contract */
      const z = c.sizing || {}, d = c.layout.direction, rule = [];
      if (d === 'row' || d === 'column') rule.push('display: flex', `flex-direction: ${d}`, 'gap: var(--pr-floor-gap, 16px)');
      if (d === 'stack') rule.push('display: grid');
      if (d === 'layer') rule.push('position: relative');
      if (z.kind === 'fill' || z.kind === 'ratio') rule.push('inline-size: 100%');
      if (z.kind === 'hug') rule.push('inline-size: fit-content', 'max-inline-size: 100%');
      if (z.min) rule.push(`min-inline-size: min(100%, var(--pr-sizing-min-${slug(z.min.replace(/([A-Z])/g, '-$1'))}))`);
      if (z.max) rule.push(z.max === 'bubble' ? 'max-inline-size: var(--pr-sizing-max-bubble, 80%)' : `max-inline-size: var(--pr-sizing-max-${slug(z.max)})`);
      if (z.below === 'wrap' && (d === 'row')) rule.push('flex-wrap: wrap');
      if (z.below === 'scroll') rule.push('overflow-x: auto', 'overscroll-behavior-x: contain');
      if (rule.length) css.push(`.pr-c-${c.id} { ${rule.join('; ')}; }`);
      if (d === 'stack') css.push(`.pr-c-${c.id} > * { grid-area: 1 / 1; }`);
    }
  }
  for (const side of ['min', 'max']) for (const k of Object.keys(sizing[side])) if (k !== 'bubble' && !css.join('\n').includes('--pr-sizing-' + side + '-' + slug(k.replace(/([A-Z])/g, '-$1'))) && !['column', 'reading', 'popover', 'toast', 'progress', 'pin', 'rangeSlider', 'segment', 'slider', 'dialog', 'tooltip', 'card', 'calendar', 'field'].includes(k)) throw new Error(`sizing ${side}.${k} is used by no component`);
  const map = {
    $description: 'How the web draws Prismata\'s component model, for every Prismata Web library (d106io). Generated by tools/build-web-map.cjs from tokens/components, tokens/surfaces.json and platforms/web.json; do not edit. `roles`: the element each role becomes, as platforms/web.json rules, and what it still needs. `components.<id>`: the root element and its class `pr-c-<id>`; `parts.<path>.class`, the class each part wears (its own `pr-c-<id>__<part>`, then the pattern or surface class prismata.css draws), or `drawnBy: the element` where a native input draws the part itself; `states.<name>`, the attributes a state sets: data-pr-state always, data-prismata-state with the family prismata.css draws (P-40 A) when the state is held for display, and the native or ARIA attribute where the web has one. `live` names the browser\'s own pseudo-class for hover, press and focus, which need no attribute in use. layout.css holds each component\'s own arrangement from its layout direction and sizing; load it after prismata.css.',
    version: json(path.join(NPM, 'package.json')).version,
    roles: ROLES,
    surfaces: surfaceClass,
    components,
  };
  const layout = `/* Prismata ${map.version}: each component's own layout, for every Prismata Web library (d106io).\n   Generated by tools/build-web-map.cjs from the component model's layout and sizing; do not edit.\n   Load after prismata.css. Each rule styles only the component's own class, pr-c-<id>, which prismata.css never uses. */\n@layer prismata.component {\n${css.join('\n')}\n}\n`;
  return { map: JSON.stringify(map, null, 1) + '\n', layout };
}

if (require.main === module) {
  const { map, layout } = build();
  const check = process.argv.includes('--check');
  fs.mkdirSync(OUT, { recursive: true });
  const files = { 'map.json': map, 'layout.css': layout };
  const stale = Object.entries(files).filter(([f, t]) => !fs.existsSync(path.join(OUT, f)) || fs.readFileSync(path.join(OUT, f), 'utf8') !== t).map(([f]) => f);
  if (check && stale.length) { console.error(`packages/npm/web is stale: ${stale.join(', ')}. Run node tools/build-web-map.cjs`); process.exit(1); }
  if (!check) for (const [f, t] of Object.entries(files)) fs.writeFileSync(path.join(OUT, f), t);
  console.log(`web map: ${Object.keys(JSON.parse(map).components).length} components; layout.css ${layout.split('\n').length} lines`);
}
module.exports = { build };
