/* Prismata headless core: state derivation.
 *
 * Pure functions. No DOM access, no globals, no side effects. A web page, a
 * React component, a SwiftUI view and a Compose composable all need the same
 * answers to "which mark does this control show" and "how full is this range".
 * Deriving them here lets libraries share behaviour instead of reimplementing
 * it and drifting.
 *
 * Usable as a plain <script> (attaches to PrismataCore) or via require().
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PrismataCore = root.PrismataCore || {}).state = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* Indicator precedence. Activity outranks location, which outranks selection:
     a control that is busy should say so before it says where you are, and a
     control that is the current page should say that before it says it is
     selected. The order has no check mark, because a check mark means validated
     or informational, never "this one is selected". */
  const INDICATOR_ORDER = ['busy', 'current', 'selection'];

  function resolveIndicator(flags) {
    const f = flags || {};
    if (f.busy === true) return 'busy';
    if (f.current != null && f.current !== false && f.current !== 'false') return 'current';
    if (f.pressed === true || f.selected === true || f.checked === true) return 'selection';
    return null;
  }

  /* Field precedence. An invalid field must say so even while focused, and a
     required field must say so before it says it is merely idle. */
  function resolveFieldState(flags) {
    const f = flags || {};
    if (f.invalid === true) return 'invalid';
    if (f.required === true) return 'required';
    if (f.focused === true) return 'focused';
    return 'idle';
  }

  /* Range fill, clamped between 0 and 100. A zero-width range is a legitimate
     state (a single-value slider) and must not divide by zero. */
  function rangeProgress(range) {
    const r = range || {};
    const min = Number(r.min);
    const max = Number(r.max);
    const value = Number(r.value);
    if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(value)) return 0;
    if (max <= min) return 0;
    const ratio = ((value - min) / (max - min)) * 100;
    return Math.max(0, Math.min(100, ratio));
  }

  /* Overlay selection. Unknown options fall back to Glimmer; a Frost panel
     never sits on Reverie (R-21), so it falls back to Glimmer too. */
  const OVERLAYS = ['glimmer', 'reverie', 'oasis', 'aura', 'sky'];

  function overlayFor(overlay, panel) {
    const choice = typeof overlay === 'string' && OVERLAYS.includes(overlay) ? overlay : 'glimmer';
    if (choice === 'reverie' && (panel === 'frost' || panel === 'acrylic')) return 'glimmer';
    return choice;
  }

  /* ---- The ten state families (R-28, P-40 A) ----
     Every state of every component in the catalogue belongs to one family, and the family
     says how the material bends (baseline/record/state-map.md, seed.stateMap). A platform
     library asks stateFamilyFor(component, state) instead of carrying its own table.
     The name decides first (STATE_NAME_DEFAULTS); the few components whose meaning differs
     from the name, such as a dialog that is `open` but not pressed in, are
     COMPONENT_STATE_OVERRIDES. Together they reproduce all 1,008 pairs of the record. */
  const STATE_FAMILIES = Object.freeze(['rest', 'convex', 'dipped', 'held', 'quiet', 'signal', 'focus', 'lift', 'content', 'raised']);

  const NAME_LISTS = {
    rest: 'default plain labelled at-rest idle unchecked unselected off closed collapsed field-idle loaded read toggled-off mounted visible shown persistent interactive',
    convex: 'hover hover-preview hover-row highlighted drag-over drop-target on-target',
    dipped: 'pressed active toggled checked checked-item on selected selected-row current start-selected in-range selection-active captions-on playing pinned editing field-focused open expanded menu-open settings-open selection-toolbar-open indeterminate partial',
    held: 'loading busy submitting saving uploading validating updating applying pending requesting reconnecting resolving buffering searching filtering adding accepting selecting',
    quiet: 'disabled disabled-item read-only unavailable out-of-month expired denied locked muted skipped dismissed removed inactive out-of-stock cancelled ended paused hidden unmounted exited off-target zero empty-selection',
    signal: 'error invalid failed rejected rejecting invalid-target danger success succeeded attention warning info positive negative unauthorised not-found duplicate at-limit required complete applied saved copied shipped low backorder in-stock up down flat neutral unread recommended live dirty today',
    focus: 'focus focus-visible focused focusable',
    lift: 'dragging',
    content: 'narrow wrapped vertical at-start scrolling at-end scrolled condensed reflowing all-visible overflowing visited external upcoming empty inline extended filled at-min at-max revealed removable touch-keyboard-open sorted filtered image initials icon count dot overflow selection single-slide block with-copy incoming own grouped overlaid dismissible stacked determinate no-results truncated clamped underlined struck-through attributed entered ltr rtl light dark system full reduced forced-colors played server client picture-in-picture full-screen zoomed focus-mode transitioning changing pushing popping opening closing entering leaving exiting listening resizing repositioned triggered',
  };
  const STATE_NAME_DEFAULTS = {};
  for (const family of Object.keys(NAME_LISTS)) {
    for (const name of NAME_LISTS[family].split(' ')) STATE_NAME_DEFAULTS[name] = family;
  }
  Object.freeze(STATE_NAME_DEFAULTS);

  /* [state, family, components sharing the override] */
  const OVERRIDE_ROWS = [
    ['dragging', 'dipped', 'slider range-slider angle-slider knob color-area color-slider color-wheel image-compare resizable'],
    ['dragging', 'content', 'drawer'],
    ['open', 'rest', 'drawer command-palette popconfirm dialog menu context-menu popover hover-card lightbox cart-drawer submenu gallery search-block'],
    ['checked-item', 'content', 'menu'],
    ['expanded', 'content', 'app-shell nav-rail truncate review spoiler collapse'],
    ['pending', 'content', 'animate-on-scroll'],
    ['saved', 'dipped', 'wishlist-button'],
    ['applied', 'content', 'filter-panel'],
    ['hidden', 'content', 'action-bar helper-text loader loading-overlay tour banner tooltip scrim'],
    ['current', 'content', 'breadcrumbs'],
    ['complete', 'raised', 'stepper'],
    ['pinned', 'rest', 'affix'],
    ['read-only', 'content', 'text-input textarea rating rich-text-surface'],
    ['filtering', 'content', 'combobox transfer mentions'],
    ['partial', 'content', 'rating pin-input cascader'],
    ['complete', 'content', 'pin-input date-range-picker cascader'],
    ['selected', 'content', 'file-input'],
    ['accepting', 'convex', 'dropzone'],
    ['selection-active', 'content', 'rich-text-surface'],
    ['selection-toolbar-open', 'content', 'rich-text-surface'],
    ['selecting', 'dipped', 'upload'],
    ['dismissed', 'content', 'notification banner'],
    ['indeterminate', 'held', 'progress ring-progress semi-circle-progress'],
    ['active', 'rest', 'tour'],
    ['unmounted', 'content', 'portal'],
  ];
  const COMPONENT_STATE_OVERRIDES = {};
  for (const [name, family, components] of OVERRIDE_ROWS) {
    for (const id of components.split(' ')) (COMPONENT_STATE_OVERRIDES[id] = COMPONENT_STATE_OVERRIDES[id] || {})[name] = family;
  }
  for (const id of Object.keys(COMPONENT_STATE_OVERRIDES)) Object.freeze(COMPONENT_STATE_OVERRIDES[id]);
  Object.freeze(COMPONENT_STATE_OVERRIDES);

  /* The family of a component's state. A component's own ruling wins, then the state's name;
     a name the record does not know changes only content or layout, so it is `content`. */
  function stateFamilyFor(componentId, stateName) {
    const own = COMPONENT_STATE_OVERRIDES[componentId];
    if (own && Object.prototype.hasOwnProperty.call(own, stateName)) return own[stateName];
    return Object.prototype.hasOwnProperty.call(STATE_NAME_DEFAULTS, stateName) ? STATE_NAME_DEFAULTS[stateName] : 'content';
  }

  return { STATE_FAMILIES, STATE_NAME_DEFAULTS, COMPONENT_STATE_OVERRIDES, stateFamilyFor, resolveIndicator, resolveFieldState, rangeProgress, INDICATOR_ORDER, OVERLAYS, overlayFor };
});
