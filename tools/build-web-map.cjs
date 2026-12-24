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
const SEEN_BY_READERS = new Set(['visually-hidden', 'skip-link']);
const ATTRIBUTE = (role, s, id) => {
  if (s === 'disabled' || s === 'disabled-item') return role === 'action' || role === 'choice' || role === 'toggle' || role === 'range' || role === 'text-entry' ? { disabled: '' } : { 'aria-disabled': 'true' };
  if (s === 'read-only') return { readonly: '' };
  if (s === 'required') return { required: '' };
  if (BUSY.includes(s)) return { 'aria-busy': 'true' };
  if (['invalid', 'error', 'failed', 'rejected', 'denied'].includes(s)) return { 'aria-invalid': 'true' };
  if (['expanded', 'open', 'menu-open', 'settings-open'].includes(s)) return role === 'overlay' ? { trigger: { 'aria-expanded': 'true' }, open: '' } : { 'aria-expanded': 'true' };
  if (['collapsed', 'closed'].includes(s)) return role === 'overlay' ? { trigger: { 'aria-expanded': 'false' } } : { 'aria-expanded': 'false' };
  if (s === 'current') return { 'aria-current': role === 'navigation' ? 'page' : 'true' };
  if (['checked', 'on', 'checked-item'].includes(s)) return role === 'toggle' || role === 'choice' ? { checked: '' } : { 'aria-checked': 'true' };
  if (['unchecked', 'off'].includes(s)) return role === 'toggle' || role === 'choice' ? {} : { 'aria-checked': 'false' };
  if (s === 'indeterminate') return { 'aria-checked': 'mixed' };
  if (['selected', 'selected-row', 'highlighted'].includes(s)) return role === 'choice' ? { 'aria-selected': 'true' } : role === 'action' || role === 'toggle' ? { 'aria-pressed': 'true' } : { 'aria-selected': 'true' };
  if (['toggled', 'applied'].includes(s)) return role === 'action' || role === 'toggle' ? { 'aria-pressed': 'true' } : {};
  if (s === 'pressed') return role === 'toggle' ? { 'aria-pressed': 'true' } : {};
  /* Visually hidden content and a skip link at rest are out of sight and still read and reached: the HTML
     hidden attribute would take them out of the accessibility tree and the tab order (Prismata Angular, X-55). */
  if (s === 'hidden') return SEEN_BY_READERS.has(id) ? {} : { hidden: '' };
  if (s === 'dragging') return { 'aria-grabbed': 'true' };
  if (s === 'sorted') return { 'aria-sort': 'ascending' };
  return {};
};

/* The signal a state shows (prismata.css paints the pair it names): the part's own, else the record's by name. */
const SIGNAL_INK = json(path.join(ROOT, 'baseline/record/seed.json')).stateFamilies.signalInk;
const SIGNAL = (s, v) => { const g = Object.values(v.parts || {}).map((p) => p.signal).find(Boolean) || SIGNAL_INK[s]; return g === 'none' ? null : g; };
/* A native input draws its own track, thumb, fill, well and box: those parts get no element. */
const NATIVE_ROLES = ['range', 'toggle', 'choice', 'text-entry'];
const NATIVE_KINDS = ['track', 'thumb', 'mark', 'well'];
/* Hover, press and focus are the browser's own in use; data-prismata-state holds them for display. */
/* A state named `active` is a trap, a step or an entry in use, never a pointer press (Prismata Svelte, X-16). */
const PSEUDO = { hover: ':hover', pressed: ':active', focus: ':focus-visible', 'focus-visible': ':focus-visible', focused: ':focus-visible' };
/* The native element a component's control is, and the part it stands at. */
const NATIVE_AT = { 'text-entry': ['Well'], choice: ['Shell', 'Box'], toggle: ['Track'], range: ['Track'] };
const FIELD_TYPE = { textarea: ['textarea', {}], 'json-input': ['textarea', {}], 'native-select': ['select', {}], 'number-input': ['input', { type: 'text', inputmode: 'numeric' }], 'password-input': ['input', { type: 'password' }], 'search-input': ['input', { type: 'search' }], 'text-input': ['input', { type: 'email' }], 'rich-text-surface': ['div', { role: 'textbox', 'aria-multiline': 'true', contenteditable: '' }] };
const LISTBOX = /select|combobox|autocomplete|cascader|sort-select|multi-select/;
/* A link or button whose drawing has a control Shell wears .pr-button, which draws that shell, its
   light, pad and tint itself. */
function BUTTON_INSIDE(trail, partsOut) {
  for (let n = trail.length; n > 0; n--) { const k = trail.slice(0, n).join('/'), o = partsOut[k]; if (o && o.class && /\bpr-button\b/.test(o.class) && /^(a|button)$/.test(o.element || '')) return k; }
  return null;
}
function nativeOf(c) {
  const ats = NATIVE_AT[c.role]; if (!ats) return null;
  const has = (n) => { let f = false; const w = (ps) => ps.forEach((p) => { if (p.name === n) f = true; if (p.parts) w(p.parts); }); w(c.parts); return f; };
  const at = ats.find(has); if (!at) return null;
  if (c.role === 'text-entry') { const [element, attrs] = FIELD_TYPE[c.id] || ['input', { type: 'text' }]; return { at, element, attrs, cls: '', siblings: ['Flat well', 'Caret', 'Value', 'Selection'] }; }
  if (c.role === 'choice' && LISTBOX.test(c.id)) return { at: 'Well', element: 'input', attrs: { type: 'text', role: 'combobox', 'aria-haspopup': 'listbox' }, cls: '', siblings: ['Caret', 'Value'] };
  if (c.role === 'choice') return { at, element: 'input', attrs: { type: /radio|shipping|payment/.test(c.id) ? 'radio' : 'checkbox' }, cls: '', siblings: [] };
  if (c.role === 'toggle') return { at, element: 'input', attrs: { type: 'checkbox', role: 'switch' }, cls: '', siblings: [] };
  if (c.id === 'range-slider') return { at: 'Start', element: 'input', attrs: { type: 'range' }, cls: '', siblings: ['Fill'], also: 'End' };
  return { at, element: 'input', attrs: { type: 'range' }, cls: '', siblings: ['Fill', 'Thumb'] };
}
/* A button holds only phrasing content, so a part of a component that is one button is a <span>. */
const ROOT_BUTTON = (c) => !JSON.stringify(c.parts).includes('"pattern":"button"');
/* An overlay's scene is behind it, outside its markup; its scrim is the dialog's ::backdrop. */
function OVERLAY_SKIP(c, p) {
  if (c.role !== 'overlay') return null;
  if (p.kind === 'slot') return { outside: 'what the overlay opens over; not the overlay\'s markup' };
  if (p.kind === 'scrim') return { pseudo: '::backdrop', class: 'pr-overlay' };
  return null;
}
const TABS = /^tabs$/;
function elementOf(c, p, trail) {
  if (p.pattern === 'button') return { element: 'button', attrs: { type: 'button' } };
  if (c.role === 'overlay' && p.kind === 'frame') return { element: 'dialog' };
  if (c.id === 'skip-link' && p.name === 'Skip link') return { element: 'a', attrs: { href: '' } };
  if (TABS.test(c.id) && p.name === 'Plane') return { element: 'div', attrs: { role: 'tablist' }, cls: 'pr-group' };
  if (TABS.test(c.id) && /^Tab \d+$/.test(p.name)) return { element: 'button', attrs: { type: 'button', role: 'tab' } };
  if (TABS.test(c.id) && p.name === 'Tab panel') return { element: 'div', attrs: { role: 'tabpanel' } };
  if (LISTBOX.test(c.id) && p.name === 'List') return { element: 'div', attrs: { role: 'listbox', popover: '' } };
  if (LISTBOX.test(c.id) && /^Option( \d+)?$/.test(p.name)) return { element: 'div', attrs: { role: 'option' } };
  if (c.role === 'text-entry' && p.name === 'Shell') return { element: 'span', cls: 'pr-field-shell' };
  if (LISTBOX.test(c.id) && p.name === 'Shell') return { element: 'span', cls: 'pr-field-shell' };
  if (p.kind === 'label' && p.name === 'Label' && !(trail || []).length && !['navigation', 'display'].includes(c.role)) return { element: 'label' };
  if (c.role === 'navigation' && p.kind === 'segment') return { element: 'a', attrs: { href: '' } };
  if (p.kind === 'segment' && (c.role === 'choice' || c.role === 'toggle')) return { element: 'label' };
  if (['label', 'symbol', 'mark', 'face', 'sheen', 'well'].includes(p.kind) || c.role === 'action' && ROOT_BUTTON(c)) return { element: 'span' };
  return { element: 'div' };
}
/* The root: a native control is never the root; a navigation of several entries is a <nav>, a tab
   strip a <div>; an overlay's root is its <dialog>, the Frame. */
const INTERACTIVE = new Set(['button', 'a', 'input', 'select', 'textarea', 'summary', 'details']);
function rootOf(c, R) {
  if (c.role === 'overlay') return { element: c.parts.some((p) => p.kind === 'frame') ? 'div' : R.element, attrs: {}, note: 'The <dialog> is the Frame part, opened with showModal() or as a popover; aria-expanded and aria-controls go on the trigger that opens it.' };
  if (NATIVE_AT[c.role]) return { element: (c.role === 'toggle' || (c.role === 'choice' && !LISTBOX.test(c.id) && !/group|picker|selector/.test(c.id))) ? 'div' : 'div', attrs: c.role === 'choice' && /group|picker|selector/.test(c.id) ? { role: 'group' } : {} };
  if (c.id === 'app-bar') return { element: 'header', attrs: {} };
  if (c.id === 'affix' || c.id === 'skip-link') return { element: 'div', attrs: {} };
  if (c.role === 'navigation') {
    if (TABS.test(c.id)) return { element: 'div', attrs: {} };
    const entries = c.parts.filter((p) => p.kind === 'segment' || /\d+$/.test(p.name)).length;
    return entries > 1 || /rail|tree|menu|steps|stepper|pagination|breadcrumbs|dock|navigation|contents/.test(c.id) ? { element: 'nav', attrs: {} } : { element: 'a', attrs: { href: '' } };
  }
  return { element: R.element, attrs: R.attrs };
}
/* The element each of a state's attributes goes on (Prismata Svelte, F-07): "root", a part's path, or several.
   The look (data-prismata-state) goes on the part the model says bends, else on the part prismata.css paints: the
   field shell, the native control, the one button. A native or ARIA state goes on the control itself. What is
   true of the whole component (busy, hidden) goes on the shell that shows it, else the root. */
const PAINTED = /\bpr-(button|field-shell|nav-item|status|resin-haze|choice)\b/;
const WHOLE = ['aria-busy', 'hidden', 'aria-grabbed'];
/* Where the drawing doesn't say it: the part a choice or a press lands on. */
const LANDS_ON = { 'calendar.selected': 'Frame/Grid/Day', 'tree-view.selected': 'Tree/First child', 'chip.selected': 'Shell', 'chip.disabled': 'Shell' };
const OPENS = /(^|\/)([A-Z][a-z]* )?([Tt]rigger|Toggle|Parent row|Item)$/;
function targetsOf(c, state, attrs, root, parts) {
  const keys = Object.keys(parts);
  const real = (k) => { let p = parts[k], n = 0; while (p && p.drawnBy && n++ < 9) { if (p.drawnBy === 'root') return 'root'; k = p.drawnBy; p = parts[k]; } return p && p.element ? k : null; };
  const find = (name) => { const w = name.replace(/ \d+(?=\/|$)/g, ''); const k = keys.find((x) => x === w) || keys.find((x) => x.endsWith('/' + w)); return k && real(k); };
  const named = [...new Set(Object.entries((c.states[state] || {}).parts || {}).filter(([, v]) => v.family && v.family === attrs['data-prismata-state']).map(([n]) => find(n)).filter(Boolean))];
  const controls = keys.filter((k) => INTERACTIVE.has(parts[k].element));
  const inputs = controls.filter((k) => /^(input|textarea|select)$/.test(parts[k].element));
  const shell = keys.find((k) => parts[k].class && /\bpr-field-shell\b/.test(parts[k].class));
  const one = (l) => (l.length === 1 ? l[0] : l);
  const control = NATIVE_AT[c.role] && inputs.length ? one(inputs) : INTERACTIVE.has(root.element) ? 'root' : named.length ? one(named) : controls.length === 1 ? controls[0] : 'root';
  const painted = keys.filter((k) => parts[k].class && PAINTED.test(parts[k].class));
  const look = shell || (named.length ? one(named) : control !== 'root' ? control : painted.length === 1 ? painted[0] : 'root');
  const el = (k) => (k === 'root' ? root.element : parts[k].element);
  const set = [].concat(control), native = set.every((k) => INTERACTIVE.has(el(k)));
  /* An attribute HTML or ARIA doesn't allow where the state lands is not a state's to set: a container is
     aria-disabled, not disabled; only a control is invalid, required or read-only; a progress bar and a list
     are not checked; a slider whose thumbs meet is not collapsed. */
  if (!native && 'disabled' in attrs) { delete attrs.disabled; attrs['aria-disabled'] = 'true'; }
  if (!native) { delete attrs.required; delete attrs.readonly; delete attrs.checked; }
  if ('aria-invalid' in attrs && !set.some((k) => /^(input|textarea|select)$/.test(el(k))) && c.role !== 'choice') delete attrs['aria-invalid'];
  if ('aria-checked' in attrs && !['choice', 'toggle', 'overlay'].includes(c.role)) delete attrs['aria-checked'];
  if (c.role === 'range') delete attrs['aria-expanded'];
  const lands = LANDS_ON[c.id + '.' + state];
  if (lands && !parts[lands]) throw new Error(`${c.id}: no part ${lands} for ${state}`);
  const on = {};
  for (const a of Object.keys(attrs)) {
    if (a === 'data-pr-state' || a === 'live' || a === 'trigger') continue;
    if (lands && a.startsWith('aria-')) { on[a] = lands; continue; }
    if (a === 'aria-expanded' && control === 'root' && !INTERACTIVE.has(root.element)) { on[a] = keys.find((k) => OPENS.test(k) && parts[k].element) || 'trigger'; continue; }
    if (a === 'data-prismata-state' || a === 'data-prismata-signal') on[a] = look;
    else if (a === 'open') on[a] = keys.find((k) => parts[k].element === 'dialog') || 'root';
    else if (WHOLE.includes(a)) on[a] = shell && a === 'aria-busy' ? shell : 'root';
    else on[a] = control;
  }
  return on;
}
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
      /* Where each part goes in the web's markup. A native control is one part of the component,
         never its root: the root is a container, and the native element stands at the part it draws
         (a field's Well, a box's Shell, a switch's Track, a slider's Track), with the parts inside it
         drawn by it. A drawn specimen's numbered instances (Option 1, Option 2) are one repeating part. */
      const NATIVE = nativeOf(c);
      const partsOut = {};
      let drawnBy = null;
      const walk = (parts, trail, inside) => [...parts].sort((a, b) => (NATIVE && a.name === NATIVE.at ? -1 : NATIVE && b.name === NATIVE.at ? 1 : 0)).forEach((p) => {
        const name = p.name.replace(/ \d+$/, ''), repeats = name !== p.name, path = [...trail, name], key = path.join('/');
        if (partsOut[key]) { partsOut[key].repeats = true; if (p.parts) walk(p.parts, path, inside); return; }
        const own = 'pr-c-' + c.id + '__' + slug(path.join(' '));
        let out;
        const shellOwner = BUTTON_INSIDE(trail, partsOut);
        /* The avatar's board stands two smaller avatars beside its initials to show its other sizes: they are
           not in an avatar's markup (Prismata Svelte, F-09). */
        if (c.id === 'avatar' && path[0] === 'Size') out = { kind: p.kind, specimen: true };
        else if (inside) out = { kind: p.kind, drawnBy: inside };
        else if (NATIVE && NATIVE.siblings.includes(p.name) && partsOut[[...trail, NATIVE.at].join('/')]) out = { kind: p.kind, drawnBy: [...trail, NATIVE.at].join('/') };
        else if (shellOwner && ['shell', 'sheen', 'pad', 'face'].includes(p.kind)) out = { kind: p.kind, drawnBy: shellOwner };
        else if (NATIVE && (NATIVE.at === p.name || NATIVE.also === p.name)) out = { kind: p.kind, element: NATIVE.element, attrs: NATIVE.attrs, class: [own, NATIVE.cls].filter(Boolean).join(' ') };
        else if (OVERLAY_SKIP(c, p)) out = { kind: p.kind, ...OVERLAY_SKIP(c, p) };
        else {
          const el = elementOf(c, p, trail);
          const cls = [own];
          if (p.pattern === 'button' || el.element === 'button' || el.element === 'a') { if (p.pattern === 'button' || p.surface === 'control' || (p.parts || []).some((q) => q.kind === 'shell' && q.surface === 'control')) cls.push('pr-button'); if (p.pattern === 'button' && p.variant && p.variant !== 'neutral') cls.push(p.variant); }
          else if (p.surface && surfaceClass[p.surface] && p.surface !== 'control') { cls.push(surfaceClass[p.surface]); /* a raised or dipped fill keeps its form (prismata.css: .pr-haze.raised, .dipped; Prismata React) */ if (p.form === 'raised' || p.form === 'dipped') cls.push(p.form); }
          else if (p.surface === 'control' && el.cls) cls.push(el.cls);
          out = { kind: p.kind || (p.pattern ? 'pattern' : undefined), element: el.element, ...(el.attrs ? { attrs: el.attrs } : {}), class: [...new Set(cls)].join(' ') };
        }
        if (repeats) out.repeats = true;
        if (p.when) out.when = p.when;
        partsOut[key] = out;
        const drawsInside = NATIVE && NATIVE.at === p.name ? key : inside;
        if (p.parts) walk(p.parts, path, drawsInside);
      });
      walk(c.parts, [], null);
      const states = Object.fromEntries(Object.entries(c.states).map(([s, v]) => [s, { ...(PSEUDO[s] ? { live: PSEUDO[s] } : {}), 'data-pr-state': s, ...(v.family && v.family !== 'rest' && v.family !== 'content' ? { 'data-prismata-state': v.family } : {}), ...(v.family === 'signal' && SIGNAL(s, v) ? { 'data-prismata-signal': SIGNAL(s, v) } : {}), ...ATTRIBUTE(c.role, s, c.id) }]));
      let root = rootOf(c, R), rootClass = 'pr-c-' + c.id;
      /* HTML allows no interactive element inside another (Prismata Svelte, F-02). Where the root and a part
         are both interactive: a part that is the whole control (a button's Button, a burger's Button)
         becomes the root, its classes and attributes with it, and is drawnBy "root"; otherwise the root is
         a plain container. */
      if (INTERACTIVE.has(root.element)) {
        const inner = Object.entries(partsOut).filter(([, p]) => INTERACTIVE.has(p.element));
        if (inner.length) {
          const top = Object.keys(partsOut).filter((k) => !k.includes('/'));
          const [k, p] = inner[0];
          if (inner.length === 1 && top.length === 1 && top[0] === k) {
            root = { element: p.element, attrs: { ...(p.attrs || {}) }, ...(root.note ? { note: root.note } : {}) };
            rootClass = [rootClass, ...p.class.split(' ').filter((x) => x !== 'pr-c-' + c.id + '__' + slug(k))].join(' ');
            partsOut[k] = { kind: p.kind, drawnBy: 'root', ...(p.when ? { when: p.when } : {}) };
          } else root = { element: 'div', attrs: {}, ...(root.note ? { note: root.note } : {}) };
        }
      }
      for (const [s, v] of Object.entries(states)) { const on = targetsOf(c, s, v, root, partsOut); if (Object.keys(on).length) v.on = on; }
      components[c.id] = { role: c.role, element: root.element, attrs: root.attrs, class: rootClass, ...(root.note ? { note: root.note } : {}), parts: partsOut, states };

      /* layout.css: the component's own arrangement, from the model and the sizing contract */
      const z = c.sizing || {}, d = c.layout.direction, rule = [];
      if (d === 'row' || d === 'column') rule.push('display: flex', `flex-direction: ${d}`, 'gap: var(--pr-floor-gap)');
      if (d === 'stack') rule.push('display: grid');
      if (d === 'layer') rule.push('position: relative');
      if (z.kind === 'fill' || z.kind === 'ratio') rule.push('inline-size: 100%');
      if (z.kind === 'hug') rule.push('inline-size: fit-content', 'max-inline-size: 100%');
      if (z.min) rule.push(`min-inline-size: min(100%, var(--pr-sizing-min-${slug(z.min.replace(/([A-Z])/g, '-$1'))}))`);
      if (z.max) rule.push(z.max === 'bubble' ? 'max-inline-size: var(--pr-sizing-max-bubble)' : `max-inline-size: var(--pr-sizing-max-${slug(z.max)})`);
      if (root.element === 'figure') rule.push('margin: 0'); // a browser gives a figure 40px at each side (Prismata Svelte, F-09)
      if (z.below === 'wrap' && (d === 'row')) rule.push('flex-wrap: wrap');
      if (z.below === 'scroll') rule.push('overflow-x: auto', 'overscroll-behavior-x: contain');
      if (z.kind === 'fixed' && z.min) rule.push(`inline-size: var(--pr-sizing-min-${slug(z.min.replace(/([A-Z])/g, '-$1'))})`);
      if (rule.length) css.push(`.pr-c-${c.id} { ${rule.join('; ')}; }`);
      /* A fixed component's field shells keep its size: the field's own minimum (min.field) is for a field
         alone, and would stretch a PIN digit or a stepper (Prismata React, 5.4.0). */
      if (z.kind === 'fixed' && JSON.stringify(partsOut).includes('pr-field-shell')) css.push(`.pr-c-${c.id} .pr-field-shell { min-inline-size: 0; }`);
      if (d === 'stack') css.push(`.pr-c-${c.id} > * { grid-area: 1 / 1; }`);
    }
  }
  for (const side of ['min', 'max']) for (const k of Object.keys(sizing[side])) if (k !== 'bubble' && !css.join('\n').includes('--pr-sizing-' + side + '-' + slug(k.replace(/([A-Z])/g, '-$1'))) && !['column', 'reading', 'popover', 'toast', 'progress', 'pin', 'rangeSlider', 'segment', 'slider', 'dialog', 'tooltip', 'card', 'calendar', 'field'].includes(k)) throw new Error(`sizing ${side}.${k} is used by no component`);
  const map = {
    $description: 'How the web draws Prismata\'s component model, for every Prismata Web library (d106io). Generated by tools/build-web-map.cjs from tokens/components, tokens/surfaces.json and platforms/web.json; do not edit. `roles`: the element each role becomes, as platforms/web.json rules, and what it still needs. `components.<id>`: the root element and its class `pr-c-<id>`; `parts.<path>.class`, the class each part wears (its own `pr-c-<id>__<part>`, then the pattern or surface class prismata.css draws), or `drawnBy: the element` where a native input draws the part itself, or `drawnBy: "root"` where the part is the whole control and the root is its element (no interactive element is inside another), or `specimen: true` where the board shows an example that is not in the component\'s markup; `states.<name>`, the attributes a state sets: data-pr-state always, data-prismata-state with the family prismata.css draws (P-40 A) when the state is held for display, and the native or ARIA attribute where the web has one. `live` names the browser\'s own pseudo-class for hover, press and focus, which need no attribute in use; `states.<name>.on` gives the element each attribute goes on: "root", a part\'s path (or several), or "trigger", the control the library gives to open it. data-pr-state always goes on the root. layout.css holds each component\'s own arrangement from its layout direction and sizing; load it after prismata.css.',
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
