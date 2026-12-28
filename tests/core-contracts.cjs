/* Contract tests for the Prismata headless core.
 *
 * These encode decisions rather than implementation details. If one fails, a
 * rule the design system promises has changed: check the specification before
 * the code.
 */
const assert = require('node:assert/strict');
const state = require('../packages/npm/assets/core/state.js');
const preferences = require('../packages/npm/assets/core/preferences.js');

const results = [];
function check(name, fn) {
  try {
    fn();
    results.push({ name, status: 'pass' });
  } catch (error) {
    results.push({ name, status: 'fail', detail: error.message });
  }
}

/* ---------------------------------------------------------- indicators */

check('a check mark is never an indicator state', () => {
  assert.ok(!state.INDICATOR_ORDER.includes('check'));
  const every = [
    state.resolveIndicator({ pressed: true }),
    state.resolveIndicator({ selected: true }),
    state.resolveIndicator({ checked: true }),
    state.resolveIndicator({ current: 'page' }),
    state.resolveIndicator({ busy: true }),
  ];
  assert.ok(every.every((v) => v !== 'check'));
});

check('pressed, selected and checked all resolve to the selection kind', () => {
  assert.equal(state.resolveIndicator({ pressed: true }), 'selection');
  assert.equal(state.resolveIndicator({ selected: true }), 'selection');
  assert.equal(state.resolveIndicator({ checked: true }), 'selection');
});

check('activity outranks current location', () => {
  assert.equal(state.resolveIndicator({ busy: true, current: 'page' }), 'busy');
});

check('current location outranks selection', () => {
  assert.equal(state.resolveIndicator({ current: 'page', pressed: true }), 'current');
});

check('aria-current="false" is not a current location', () => {
  assert.equal(state.resolveIndicator({ current: 'false' }), null);
  assert.equal(state.resolveIndicator({ current: false }), null);
});

check('an unset control shows no indicator', () => {
  assert.equal(state.resolveIndicator({}), null);
  assert.equal(state.resolveIndicator(), null);
  assert.equal(state.resolveIndicator({ pressed: false }), null);
});

/* -------------------------------------------------------------- fields */

check('invalid outranks required and focused', () => {
  assert.equal(state.resolveFieldState({ invalid: true, required: true, focused: true }), 'invalid');
});

check('required outranks focused', () => {
  assert.equal(state.resolveFieldState({ required: true, focused: true }), 'required');
});

check('an untouched field is idle', () => {
  assert.equal(state.resolveFieldState({}), 'idle');
});

/* -------------------------------------------------------------- ranges */

check('range progress clamps outside its bounds', () => {
  assert.equal(state.rangeProgress({ value: 999, min: 0, max: 100 }), 100);
  assert.equal(state.rangeProgress({ value: -999, min: 0, max: 100 }), 0);
});

check('a zero-width range does not divide by zero', () => {
  assert.equal(state.rangeProgress({ value: 5, min: 5, max: 5 }), 0);
});

check('range progress handles a non-zero minimum', () => {
  assert.equal(state.rangeProgress({ value: 28, min: 14, max: 28 }), 100);
  assert.equal(state.rangeProgress({ value: 21, min: 14, max: 28 }), 50);
});

/* --------------------------------------------------------- preferences */

const DEFAULTS = {
  atmosphere: 100, translucency: 35, elevation: 125, radius: 28,
  motionSpeed: 1, mode: 'light', density: 'comfortable', font: 'manrope',
  reduced: false, reduceMotion: false,
};

check('every documented range clamps at both ends', () => {
  for (const [key, [min, max]] of Object.entries(preferences.RANGES)) {
    const low = preferences.normalisePreferences({ [key]: min - 1000 }, DEFAULTS);
    const high = preferences.normalisePreferences({ [key]: max + 1000 }, DEFAULTS);
    assert.equal(low[key], min, `${key} should clamp to ${min}`);
    assert.equal(high[key], max, `${key} should clamp to ${max}`);
  }
});

/* Stage 5 moved the atmosphere range to 15-100 (R-52 3A) in the record and the
   resolver; the headless module every library calls must say the same, or a
   library clamps a 100 the resolver would draw down to 90. Read from the record,
   so the next change to a range cannot leave this module behind again. */
check('the headless ranges are the record\'s ranges, and the resolver\'s', () => {
  const record = require('../baseline/record/values.json').semantic.range;
  const resolver = require('../packages/npm/assets/prismata.js');
  for (const [key, [min, max]] of Object.entries(preferences.RANGES)) {
    const range = String(record[key].$description).match(/valid range ([\d.]+)-([\d.]+)/);
    assert.ok(range, `the record states ${key}'s range`);
    assert.deepEqual([min, max], [Number(range[1]), Number(range[2])], `${key} matches the record`);
    assert.equal(resolver.normalize({ [key]: max + 1000 })[key], max, `the resolver clamps ${key} to ${max} too`);
  }
});

/* R-20: the five overlays are a preference like the palette; Glimmer is the default. */
check('the overlay choice is kept, and only the five overlays are', () => {
  for (const name of ['glimmer', 'reverie', 'oasis', 'aura', 'sky']) {
    assert.equal(preferences.normalisePreferences({ overlay: name }, DEFAULTS).overlay, name);
  }
  assert.equal(preferences.normalisePreferences({ overlay: 'mirage' }, DEFAULTS).overlay, undefined);
  assert.deepEqual([...preferences.CHOICES.overlay], ['glimmer', 'reverie', 'oasis', 'aura', 'sky']);
  const resolver = require('../packages/npm/assets/prismata.js');
  for (const name of preferences.CHOICES.overlay) assert.equal(resolver.normalize({ overlay: name }).overlay, name, `the resolver keeps ${name}`);
});

check('an unknown choice is rejected rather than accepted', () => {
  const result = preferences.normalisePreferences({ mode: 'sepia', density: 'roomy' }, DEFAULTS);
  assert.equal(result.mode, 'light');
  assert.equal(result.density, 'comfortable');
});

check('reduced motion resolves every duration to zero', () => {
  assert.equal(preferences.resolveDuration(1400, 1, true), 0);
  assert.equal(preferences.resolveDuration(120, 2, true), 0);
});

check('the duration ceiling holds at the slowest playback', () => {
  // The liquid recipe at 0.25x would be 5600ms; the contract caps it.
  assert.equal(preferences.resolveDuration(1400, 0.25, false), preferences.DURATION_CEILING);
});

check('ordinary durations scale with the speed preference', () => {
  assert.equal(preferences.resolveDuration(120, 2, false), 60);
  assert.equal(preferences.resolveDuration(120, 0.5, false), 240);
});

check('a missing or invalid speed falls back to 1x', () => {
  assert.equal(preferences.resolveDuration(120, undefined, false), 120);
  assert.equal(preferences.resolveDuration(120, 0, false), 120);
  assert.equal(preferences.resolveDuration(120, 'fast', false), 120);
});

/* ------------------------------------------------------------- springs */

const spring = require('../packages/npm/assets/core/spring.js');

check('a critically damped spring does not overshoot', () => {
  const critical = { stiffness: 180, damping: 2 * Math.sqrt(180), mass: 1 };
  assert.equal(spring.peakOvershoot(critical), 0);
  assert.equal(spring.overshoots(critical), false);
  assert.equal(spring.dampingRatio(critical).toFixed(6), '1.000000');
});

check('an underdamped spring overshoots, which is what reads as momentum', () => {
  const loose = { stiffness: 180, damping: 12, mass: 1 };
  assert.ok(spring.overshoots(loose));
  assert.ok(spring.peakOvershoot(loose) > 0.1);
});

check('critical damping is not NaN', () => {
  // The underdamped solution divides by omega*sqrt(1-zeta^2), which is zero
  // here. A single-formula implementation returns NaN at exactly the value a
  // designer is most likely to choose.
  const critical = { stiffness: 180, damping: 2 * Math.sqrt(180), mass: 1 };
  for (const t of [0, 0.05, 0.2, 1]) {
    assert.ok(Number.isFinite(spring.sampleSpring(critical, t)), `NaN at t=${t}`);
  }
});

check('a spring starts at rest and arrives at its target', () => {
  const s = { stiffness: 180, damping: 22, mass: 1 };
  assert.equal(spring.sampleSpring(s, 0), 0);
  assert.ok(Math.abs(1 - spring.sampleSpring(s, 5)) < 0.001);
});

check('a softer spring takes longer to settle', () => {
  const stiff = spring.settleTime({ stiffness: 400, damping: 30, mass: 1 });
  const soft = spring.settleTime({ stiffness: 60, damping: 14, mass: 1 });
  assert.ok(soft > stiff, `${soft} should exceed ${stiff}`);
});

check('a heavier mass takes longer to settle', () => {
  const light = spring.settleTime({ stiffness: 180, damping: 22, mass: 1 });
  const heavy = spring.settleTime({ stiffness: 180, damping: 22, mass: 3 });
  assert.ok(heavy > light, `${heavy} should exceed ${light}`);
});

check('settle time is bounded by the motion ceiling', () => {
  // A barely-moving spring must still terminate.
  assert.ok(spring.settleTime({ stiffness: 0.01, damping: 0.001, mass: 50 }) <= spring.MAX_SETTLE_MS);
});

check('an invalid spring falls back rather than producing NaN', () => {
  for (const bad of [undefined, {}, { stiffness: 0 }, { stiffness: -5, mass: 0 }, { mass: 'heavy' }]) {
    assert.ok(Number.isFinite(spring.settleTime(bad)), `NaN for ${JSON.stringify(bad)}`);
  }
});

check('the platform mapping round-trips the damping ratio', () => {
  const s = { stiffness: 180, damping: 22, mass: 1 };
  const platform = spring.toPlatform(s);
  assert.equal(platform.compose.dampingRatio, platform.swiftUI.dampingFraction);
  assert.ok(Math.abs(platform.compose.dampingRatio - spring.dampingRatio(s)) < 1e-4);
});

/* ------------------------------------------------- scrollbar mechanisms */

/* Prismata draws its two scrollbars through two mechanisms, and exactly one of
   them may reach any given browser. Chromium 121 and later ignore every
   `::-webkit-scrollbar` pseudo-element on a container whose `scrollbar-width` or
   `scrollbar-color` is not `auto`, and that is every container Prismata styles.
   A webkit rule written outside the `@supports not (scrollbar-color:auto)`
   guard is therefore dead in the browser most people use and live in the ones
   they do not, so one specification renders two ways.

   This is a source check because a branch that did not apply leaves nothing in
   the computed style for a runtime check to look at. */
check('every webkit scrollbar rule sits behind the legacy guard', () => {
  const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8');
  /* Comments name the pseudo-element in order to explain it. Blanked rather than
     deleted so the offsets below still point at the real line. */
  const css = source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
  const guard = css.indexOf('@supports not (scrollbar-color:auto){');
  assert.ok(guard !== -1, 'the legacy guard is missing entirely');

  /* Where the guarded block ends: the first line that closes it at column zero. */
  const end = css.indexOf('\n}\n', guard);
  assert.ok(end > guard, 'the legacy guard is not closed');

  const stray = [];
  for (const match of css.matchAll(/::-webkit-scrollbar/g)) {
    if (match.index < guard || match.index > end) {
      stray.push(css.slice(css.lastIndexOf('\n', match.index) + 1, css.indexOf('\n', match.index)).trim());
    }
  }
  assert.deepEqual(stray, [], 'webkit scrollbar rules outside the guard');
});

/* Prismata's focus is a crisp core inside a feathered halo, and it has to reach
   anything that can take focus, including elements that are not native
   controls. A scroll area that holds nothing focusable becomes a tab stop so
   its content is reachable by keyboard, and it must get Prismata's ring rather
   than the browser's default. */
check('the focus halo reaches anything focusable, not only native controls', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8');
  for (const rule of css.match(/[^{}]*:focus-visible[^{}]*\{[^}]*\}/g) ?? []) {
    if (!/outline:[^;]*var\(--pr-focus-core/.test(rule)) continue;
    assert.match(rule, /\[tabindex\]:focus-visible/,
      'the focus rule does not reach [tabindex]');
    return;
  }
  assert.fail('no focus rule found to check');
});



/* ------------------------------------------------------------- the halo */

/* The focus recipe, held to exactly what Meridian approved.
 *
 * D-11 records that this file "compares the exported halo against the rendered
 * one, layer by layer, blur and spread". The comparison with the rendered page
 * is in `prismata-preview/tests/site-contracts.cjs`, with the site it
 * photographs; this is the library's gate.
 *
 * It checks geometry and alpha, all six layers, in both modes. That is safe
 * because both divergences between the library and the preview are decided:
 * the library carries the elevation layers and the dark-mode lift.
 */
const FOCUS = {
  halo: [[6, 1], [16, 3], [30, 6], [54, 11]],
  lift: [[8, 18], [22, 40]],
  alpha: { light: [46, 30, 17, 8], dark: [56, 38, 22, 11] },
  shadow: 27,
};

function focusBlocks() {
  const css = require('node:fs').readFileSync(
    require('node:path').join(__dirname, '../packages/npm/assets/prismata-theme.css'), 'utf8');
  /* The theme writes a light block and a dark one. Split on the ring so each
     block's feathers are read beside the ring that references them. Otherwise
     both resolve to the first definition in the file and the dark-mode alphas
     are never tested. */
  const blocks = [];
  const re = /--pr-focus-ring:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(css))) {
    const before = css.slice(0, m.index);
    const start = before.lastIndexOf('{');
    /* The selector, and any `@media` wrapping it (which lands in the same
       slice), so the mode is read from what the block is for rather than
       inferred from the alphas it contains. Inferred from the alphas, a
       reverted dark value reports itself as a wrong light block, and the
       failure sends the reader to the wrong file.

       Comments are stripped first. Otherwise the file's own header, which
       says `Set data-prismata-mode="light" or "dark"`, falls inside the first
       block's slice and classifies `:root` as dark. */
    const head = before
      .slice(before.lastIndexOf('}', start) + 1, start)
      .replace(/\/\*[\s\S]*?\*\//g, '');
    blocks.push({
      ring: m[1].trim(),
      scope: css.slice(start, m.index),
      mode: /dark/.test(head) ? 'dark' : 'light',
    });
  }
  return blocks;
}

check('the focus ring is six layers with the approved geometry, in every mode', () => {
  const blocks = focusBlocks();
  assert.ok(blocks.length >= 2, `expected a light and a dark focus ring, found ${blocks.length}`);
  for (const { ring } of blocks) {
    const layers = ring.split(/,(?![^(]*\))/).map((l) => l.trim());
    assert.equal(layers.length, 6, `expected six focus layers, read ${layers.length}: ${ring}`);
    FOCUS.halo.forEach(([blur, spread], i) => {
      assert.match(layers[i], new RegExp(`^0\\s+0\\s+${blur}px\\s+${spread}px\\b`),
        `halo layer ${i + 1} should be 0 0 ${blur}px ${spread}px, read "${layers[i]}"`);
    });
    FOCUS.lift.forEach(([offset, blur], i) => {
      assert.match(layers[4 + i], new RegExp(`^0\\s+${offset}px\\s+${blur}px\\b`),
        `elevation layer ${i + 1} should be 0 ${offset}px ${blur}px, read "${layers[4 + i]}"`);
    });
  }
});

check('the feather alphas lift in dark mode and hold in light', () => {
  const seen = new Set();
  for (const { scope, mode } of focusBlocks()) {
    const alphas = [1, 2, 3, 4].map((n) => {
      const m = new RegExp(`--pr-focus-feather-${n}:\\s*rgba?\\([^)]*?([\\d.]+)\\s*\\)`).exec(scope);
      assert.ok(m, `no --pr-focus-feather-${n} beside this ring`);
      return Math.round(Number(m[1]) * 100);
    });
    assert.deepEqual(alphas, FOCUS.alpha[mode],
      `${mode} feather alphas should be ${FOCUS.alpha[mode].join('/')}, read ${alphas.join('/')}`);
    const shadow = /--pr-focus-shadow:\s*rgba?\([^)]*?([\d.]+)\s*\)/.exec(scope);
    assert.ok(shadow, 'no --pr-focus-shadow beside this ring');
    assert.equal(Math.round(Number(shadow[1]) * 100), FOCUS.shadow,
      `--pr-focus-shadow should be ${FOCUS.shadow}% of the decorative colour`);
    seen.add(mode);
  }
  assert.deepEqual([...seen].sort(), ['dark', 'light'],
    `expected both modes to be checked, saw ${[...seen].join(', ') || 'none'}`);
});

/* `overscroll-behavior: contain` is honoured on an axis an element cannot
   scroll in, so on a scroller in the page's flow it stops the page moving
   under a swipe or a wheel turn. Found on both documentation sites, where a
   phone could not scroll past a table. Only a surface that floats over the
   page may contain both axes. */
check('only a surface over the page contains its scroll on both axes', () => {
  const css = require('node:fs').readFileSync(
    require('node:path').join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const OVERLAYS = /^\.pr-(dialog|dialog-body|scroll-contain)$/;
  const offenders = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/overscroll-behavior\s*:\s*contain/.test(m[2])) continue;
    for (const selector of m[1].split(',').map((x) => x.trim())) {
      if (!OVERLAYS.test(selector)) offenders.push(selector);
    }
  }
  assert.deepEqual(offenders, [], 'these contain both axes and would trap the page: ' + offenders.join(', '));
  assert.match(css, /\.pr-table-scroll\{overscroll-behavior-x:contain\}/, 'the table scroller no longer contains its inline axis');
});

/* A consumer that loads `prismata.css` and not the generated theme still gets a
   focus ring, out of the `var(--pr-focus-ring, …)` fallback. The fallback must
   have the same geometry as the exported theme, or it is a second recipe. It
   kept the withdrawn spreads 2/6/12/22 after D-11 closed, because the fix went
   into the resolver and not the stylesheet. */
check('the stylesheet fallback is the same recipe as the exported theme', () => {
  const css = require('node:fs').readFileSync(
    require('node:path').join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8');
  const m = /box-shadow:\s*var\(--pr-focus-ring,([\s\S]*?)\)\}/.exec(css);
  assert.ok(m, 'no --pr-focus-ring fallback in prismata.css');
  const geometry = [...m[1].matchAll(/0\s+(\d+px|0)\s+(\d+px)(?:\s+(\d+px))?/g)]
    .map((g) => [g[1], g[2], g[3]].filter(Boolean).join(' '));
  const want = [
    ...FOCUS.halo.map(([blur, spread]) => `0 ${blur}px ${spread}px`),
    ...FOCUS.lift.map(([offset, blur]) => `${offset}px ${blur}px`),
  ];
  assert.deepEqual(geometry, want,
    'the fallback in prismata.css is not the recipe the theme exports');
});

/* ------------------------------------------------- tokens vs stylesheet */

/* `prismata.css` is hand-authored; `prismata.tokens.json` is the source of truth.
   Unchecked, the stylesheet padded a button `10px 19px` while the tokens, the
   reference table, the preview site and prismata-react all said `15px 24px`. A
   hand-authored sheet has no generated link to the token file, so the pairs
   are listed by hand, and a listed pair that cannot be found in the stylesheet
   fails. */
const TOKEN_BOUND = [
  { token: 'component.action.paddingBlock', rule: '.pr-button', prop: 'padding', part: 0 },
  { token: 'component.action.paddingInline', rule: '.pr-button', prop: 'padding', part: 1 },
  { token: 'component.action.radius', rule: '.pr-button', prop: 'border-radius' },
  { token: 'component.action.minTarget', rule: '.pr-button', prop: 'min-height' },
  { token: 'component.action.gap', rule: '.pr-button', prop: 'gap' },
];

/* Selectors that may carry a different value from the plain control, because a
   variant is allowed to differ. */
const VARIANT_MAY_DIFFER = [
  /\.pr-button\s*\.|\.pr-button\./,   /* .pr-button.danger and friends */
  /\.pr-dock/,                        /* the dock's own compact controls */
  /aria-(pressed|selected|current)/,  /* selection weight, not geometry */
  /* The 2.2.0 recipes that a <button> may wear instead of the action geometry.
     A bare control, a navigation entry and a drag handle are decided to differ
     from the action (44px floor, no pad, their own padding); see surfaces.json. */
  /\.pr-bare\b/, /\.pr-nav-item\b/, /\.pr-drag-handle\b/,
  /* A button inside a group (2.3.0, D-26): its interior corners square off
     against its neighbours and only the group's ends are round. That is the
     `group` surface, decided to differ from a lone action's pill. */
  /\.pr-group\b/,
];

/* Every rule that sets `prop` and could reach a `<button class="pr-button">`.
   Declaration order and layer are not resolved here. The assertion is the
   stricter "they all agree", which needs neither. */
function rulesReaching(css, prop) {
  const out = [];
  const rule = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  while ((match = rule.exec(css)) !== null) {
    const selector = match[1].trim().replace(/\s+/g, ' ');
    /* A pseudo-element is a different box. `::before` on a control is the Haze
       reading pad, and `border-radius: inherit` there is how the pad follows
       the control's radius. */
    if (/::(before|after|placeholder|selection|marker|backdrop)/.test(selector)) continue;
    /* `.pr-button-face` is the span inside a button, not the button: the class
       name has to end where `pr-button` does. */
    const reaches = /pr-button(?![\w-])/.test(selector) || /(?<![\w.#-])button(?![\w-])/.test(selector);
    if (!reaches) continue;
    const decl = new RegExp(`(?:^|;)\\s*${prop}\\s*:([^;]*)`).exec(match[2]);
    if (decl) out.push({ selector, value: decl[1].trim().split(/\s+/)[0] });
  }
  return out;
}

check('the stylesheet honours the token values it is bound to', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const tokens = JSON.parse(fs.readFileSync(
    path.join(__dirname, '../packages/npm/tokens/prismata.tokens.json'), 'utf8'));
  const css = fs.readFileSync(
    path.join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '');

  const value = (dotted) => dotted.split('.').reduce((node, key) => {
    assert.ok(node && node[key], `no such token: ${dotted}`);
    return node[key];
  }, tokens).$value;

  for (const bound of TOKEN_BOUND) {
    /* The declaration as the reset layer writes it: `.pr-button{…}` exactly,
       not `.pr-button.danger` and not `.pr-dock .pr-button`. */
    const rule = new RegExp(`(?:^|[},])\\s*${bound.rule.replace('.', '\\.')}\\s*\\{([^{}]*)\\}`)
      .exec(css);
    assert.ok(rule, `${bound.rule} has no rule of its own in prismata.css`);
    const decl = new RegExp(`(?:^|;)\\s*${bound.prop}\\s*:([^;]*)`).exec(rule[1]);
    assert.ok(decl, `${bound.rule} does not set ${bound.prop}`);
    const parts = decl[1].trim().split(/\s+/);
    const actual = bound.part === undefined ? parts[0] : parts[bound.part];
    assert.equal(actual, value(bound.token),
      `${bound.rule} { ${bound.prop} } is ${actual}, but ${bound.token} is ${value(bound.token)}`);

    /* And nothing later takes it back.
     *
     * The check above reads the first `.pr-button` rule, which is in
     * `prismata.reset`. A later layer wins regardless of specificity, so a rule
     * in `prismata.component` can leave that declaration dead: when
     * `:is(button,a.pr-button)` there set a different `min-height`, the token
     * disagreed with every button Prismata drew (D-20).
     *
     * So the pair is only honoured if every other rule that could apply to the
     * same element agrees. "Could apply" is approximated by hand, because a
     * text scan cannot resolve selectors: a rule naming `pr-button`, or one
     * selecting the bare `button` element, can reach a `<button class="pr-button">`.
     * A variant that really differs belongs in `VARIANT_MAY_DIFFER` with a
     * reason, so that the difference is recorded as a decision. */
    for (const other of rulesReaching(css, bound.prop)) {
      if (other.selector === bound.rule) continue;
      if (VARIANT_MAY_DIFFER.some((re) => re.test(other.selector))) continue;
      assert.equal(other.value, value(bound.token),
        `${other.selector} { ${bound.prop}: ${other.value} } overrides `
        + `${bound.rule}'s ${value(bound.token)} — the token is bound to a rule `
        + 'that does not render');
    }
  }
});



/* The button vocabulary: what is tinted, what is not, and what no longer exists.
 *
 * The tint is opt-in. A rule of the form `:not(.secondary):not(.quiet):not(.danger)`
 * has to enumerate every variant it must not paint, and one forgotten modifier
 * tints the whole surface. Seventy-two secondary buttons on the preview alone
 * depended on that list being complete.
 *
 * `.secondary` was withdrawn on 22 September 2026 and restored in 3.1, once every
 * palette carried a tested secondary pair. It is held to what `.primary` is held
 * to: one fill rule in its own colour, one ink rule with its tested ink, and
 * nothing else painting a button in that colour without asking for it.
 *
 * A quiet button has no reading fill at all. The base control rule paints a
 * `::before` on every button and one line suppresses it, which does not show in
 * a diff of the rules that create the fill.
 */
check('the button vocabulary is primary, secondary, quiet and danger', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const css = fs.readFileSync(
    path.join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '');

  /* Every rule whose selector names `.pr-button`, in document order. */
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, selector, body]) => ({ selector: selector.trim(), body }))
    .filter(({ selector }) => /\.pr-button\b/.test(selector) && !selector.startsWith('@'));

  const fill = rules.filter(({ selector, body }) => /\.pr-button\.primary::before/.test(selector)
    && /background\s*:\s*var\(--pr-primary\)/.test(body));
  assert.equal(fill.length, 1,
    `expected exactly one rule painting the primary button's Haze fill in the primary colour, found ${fill.length}`);

  const ink = rules.filter(({ selector, body }) => /\.pr-button\.primary$/.test(selector)
    && /color\s*:\s*var\(--pr-on-primary\)/.test(body));
  assert.equal(ink.length, 1,
    `expected exactly one rule giving the primary button the tested ink for that fill, found ${ink.length}`);

  const secondaryFill = rules.filter(({ selector, body }) => /\.pr-button\.secondary::before/.test(selector)
    && /background\s*:\s*var\(--pr-secondary\)/.test(body));
  assert.equal(secondaryFill.length, 1,
    `expected exactly one rule painting the secondary button's fill in the secondary colour, found ${secondaryFill.length}`);
  const secondaryInk = rules.filter(({ selector, body }) => /\.pr-button\.secondary$/.test(selector)
    && /color\s*:\s*var\(--pr-on-secondary\)/.test(body));
  assert.equal(secondaryInk.length, 1,
    `expected exactly one rule giving the secondary button its tested ink, found ${secondaryInk.length}`);

  /* Opt-in. A tint that applies to anything other than its own variant brings
     back the rule that enumerates its exceptions. */
  for (const { selector, body } of rules) {
    if (/background\s*:\s*var\(--pr-primary\)/.test(body)) {
      assert.ok(/\.pr-button\.primary\b/.test(selector),
        `${selector} paints a button in the primary colour without asking for .primary`);
    }
    if (/var\(--pr-(on-)?secondary\)/.test(body)) {
      assert.ok(/\.pr-button\.secondary\b/.test(selector),
        `${selector} paints a button in the secondary colour without asking for .secondary`);
    }
  }

  const quiet = rules.find(({ selector, body }) => /\.pr-button\.quiet::before/.test(selector)
    && /display\s*:\s*none/.test(body));
  assert.ok(quiet, 'a quiet button still paints the Haze reading fill every control gets');

  /* Nothing may put the solid primary back on the element itself, where it
     shows only as a ring of background exposed around the inset fill. */
  const ring = rules.find(({ selector, body }) => /^\.pr-button(\.[a-z-]+)?$/.test(selector)
    && /background\s*:\s*var\(--pr-primary\)/.test(body));
  assert.ok(!ring, `${ring?.selector} paints the element in the solid primary again`);
});


/* --------------------------------------------------- the chart series scale */

/* Six categorical colours per palette per mode, derived in `build-tokens.cjs`.
   These checks hold the properties a chart is allowed to rely on, whatever the
   derivation does. A palette added later, or a lightness moved to make a scale
   prettier, must pass them before it ships. */

const charts = (() => {
  const tokens = require('../packages/npm/tokens/prismata.json');
  const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const linear = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : (((v / 255) + 0.055) / 1.055) ** 2.4);
  const luminance = (hex) => {
    const [r, g, b] = channels(hex).map(linear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (hi + 0.05) / (lo + 0.05);
  };
  /* Converted to OKLab for distance. A perceptual space puts a distance between
     two colours a reader can tell apart, and sRGB does not. */
  const oklab = (hex) => {
    const [r, g, b] = channels(hex).map(linear);
    const m = [
      [0.4122214708, 0.5363325363, 0.0514459929],
      [0.2119034982, 0.6806995451, 0.1073969566],
      [0.0883024619, 0.2817188376, 0.6299787005],
    ].map((row) => Math.cbrt(row[0] * r + row[1] * g + row[2] * b));
    return [
      [0.2104542553, 0.7936177850, -0.0040720468],
      [1.9779984951, -2.4285922050, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.8086757660],
    ].map((row) => row[0] * m[0] + row[1] * m[1] + row[2] * m[2]);
  };
  const distance = (a, b) => Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]));
  const every = [];
  for (const [id, palette] of Object.entries(tokens.palettes)) {
    for (const mode of ['light', 'dark']) {
      const roles = palette.modes[mode];
      const series = Array.from({ length: tokens.component.chart.seriesCount },
        (_, i) => roles[`chartSeries${i + 1}`]);
      every.push({ id, mode, roles, series });
    }
  }
  return { every, contrast, distance, luminance, tokens };
})();

check('every palette and mode carries the full series scale', () => {
  const want = charts.tokens.component.chart.seriesCount;
  assert.equal(charts.every.length, 16, 'eight palettes in two modes');
  for (const { id, mode, series } of charts.every) {
    assert.equal(series.length, want, `${id} ${mode} has ${series.length} series colours`);
    assert.ok(series.every((hex) => /^#[0-9A-F]{6}$/.test(hex ?? '')),
      `${id} ${mode} has a series colour that is not a hex colour: ${series.join(' ')}`);
  }
});

/* A data mark is a graphical object that carries information, so WCAG 1.4.11
   applies to it. Both grounds, because a chart is drawn on a Haze fill over
   whatever it was put on, and the two opaque extremes that fill can sit over are
   the mode's surface and its canvas. */
check('every series colour clears 3:1 against both grounds of its mode', () => {
  const floor = charts.tokens.component.chart.seriesContrast;
  for (const { id, mode, roles, series } of charts.every) {
    series.forEach((hex, i) => {
      for (const ground of ['surface', 'canvas']) {
        const ratio = charts.contrast(hex, roles[ground]);
        assert.ok(ratio >= floor,
          `${id} ${mode} series ${i + 1} (${hex}) is ${ratio.toFixed(2)}:1 on ${ground}`);
      }
    });
  }
});

/* Stacked bars, pie segments and adjacent heatmap cells sit next to each other,
   so the series colours must be distinguishable from one another as well as
   from the ground. */
check('no two series colours in a scale are closer than a visible step', () => {
  const least = 0.10;
  for (const { id, mode, series } of charts.every) {
    for (let i = 0; i < series.length; i += 1) {
      for (let j = i + 1; j < series.length; j += 1) {
        const apart = charts.distance(series[i], series[j]);
        assert.ok(apart >= least,
          `${id} ${mode} series ${i + 1} and ${j + 1} are ${apart.toFixed(3)} apart in OKLab`);
      }
    }
  }
});

/* A series colour is for data marks, and it is never the action colour.
   `component.chart.seriesHueOffset` centres the ring of hues on the palette
   rather than starting it there, so that no slot lands on the seed hue at the
   lightness these are drawn at, which is where the primary already is. The
   closest any of the ninety-six comes to its palette's primary today is 0.050.

   The threshold here is deliberately far below that. The offset decides how
   near a series may come to the action colour, and a palette added later may
   come nearer. This check catches the collapse: somebody "simplifying" the
   first slot to `var(--pr-primary)`, which makes a chart's first series the
   colour of every button on its page, and which nothing else in this file
   would notice. */
check('no series colour is the action colour', () => {
  for (const { id, mode, roles, series } of charts.every) {
    series.forEach((hex, i) => {
      assert.ok(charts.distance(hex, roles.primary) >= 0.02,
        `${id} ${mode} series ${i + 1} (${hex}) is the action colour ${roles.primary}`);
    });
  }
});

/* Both sides read the same flat token file, so this cannot show that the order
   is right. It shows that the scale is published, under the name a stylesheet
   indexes with `var(--pr-chart-series-#{$i})`, and that it stops where the
   token says. Without the digit rule in `camelToKebab`, every one of these
   becomes `--pr-chart-series1`, which resolves to nothing in every chart in
   every consumer and throws no error. */
check('the series scale is published as --pr-chart-series-N, and ends', () => {
  const prismata = require('../packages/npm/assets/prismata.js');
  for (const { id, mode, series } of charts.every) {
    const resolved = prismata.resolve({ palette: id }, mode);
    series.forEach((hex, i) => {
      assert.equal(resolved[`--pr-chart-series-${i + 1}`], hex,
        `${id} ${mode} publishes --pr-chart-series-${i + 1} as `
        + `${resolved[`--pr-chart-series-${i + 1}`]}, not ${hex}`);
    });
    assert.equal(resolved[`--pr-chart-series-${series.length + 1}`], undefined,
      'the scale ends where the token says it ends');
  }
});

/* ------------------------------------------------------ the intensity ramp */

/* The Charts board draws a heat cell as the first series colour at an opacity
   of the floor plus the span times the cell's value, over the plate the plot
   sits on. The five steps are that rule at the values 0, 1/4, 1/2, 3/4 and 1,
   so each is a tint and not a colour of its own. */
const heat = (() => {
  const parse = (value) => {
    const m = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(value);
    assert.ok(m, `an intensity step is a tint, written rgba(r, g, b, a): ${value}`);
    return { hex: '#' + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase(), alpha: Number(m[4]) };
  };
  const over = (value, ground) => {
    const { hex, alpha } = parse(value);
    const [f, g] = [hex, ground].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    return '#' + f.map((v, i) => Math.round(v * alpha + g[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  return { parse, over, grounds: (roles) => [roles.canvas, roles.surface, roles.surfaceAlt] };
})();

check('every intensity step is the first series colour at the board\'s opacity', () => {
  const { intensitySteps: steps, intensityFloor: floor, intensitySpan: span } = charts.tokens.component.chart;
  assert.equal(floor, 0.12);
  assert.equal(span, 0.8);
  for (const { id, mode, roles, series } of charts.every) {
    for (let i = 1; i <= steps; i += 1) {
      const step = heat.parse(roles[`chartHeat${i}`]);
      assert.equal(step.hex, series[0], `${id} ${mode} step ${i} is ${step.hex}, not series 1 (${series[0]})`);
      const want = Math.round((floor + span * (i - 1) / (steps - 1)) * 100) / 100;
      assert.equal(step.alpha, want, `${id} ${mode} step ${i} is at ${step.alpha}, the board's rule gives ${want}`);
    }
    assert.equal(roles[`chartHeat${steps + 1}`], undefined, 'the ramp ends where the token says');
  }
});

/* A heatmap cell and a calendar day are grounds rather than marks: the value
   is written on them. So the text floor applies, and it applies to every step,
   over every ground the plot may sit on. A ramp with an unreadable middle
   bucket hides the values a reader is trying to compare. */
check('every intensity step ships an ink that clears 4.5:1 on it, over every ground', () => {
  const steps = charts.tokens.component.chart.intensitySteps;
  for (const { id, mode, roles } of charts.every) {
    for (let i = 1; i <= steps; i += 1) {
      const ink = roles[`chartOnHeat${i}`];
      assert.ok(roles[`chartHeat${i}`] && ink, `${id} ${mode} has no step ${i}`);
      for (const ground of heat.grounds(roles)) {
        const shown = heat.over(roles[`chartHeat${i}`], ground);
        const ratio = charts.contrast(ink, shown);
        assert.ok(ratio >= 4.5, `${id} ${mode} step ${i}: ${ink} on ${shown} (over ${ground}) is ${ratio.toFixed(2)}:1`);
      }
    }
  }
});

/* Consecutive steps must be distinguishable. Steps a reader cannot tell apart
   make the scale shorter than it claims to be. */
check('consecutive intensity steps are distinguishable', () => {
  const steps = charts.tokens.component.chart.intensitySteps;
  for (const { id, mode, roles } of charts.every) {
    for (const ground of heat.grounds(roles)) {
      for (let i = 1; i < steps; i += 1) {
        const apart = charts.distance(heat.over(roles[`chartHeat${i}`], ground), heat.over(roles[`chartHeat${i + 1}`], ground));
        assert.ok(apart >= 0.05, `${id} ${mode} steps ${i} and ${i + 1} are ${apart.toFixed(3)} apart in OKLab over ${ground}`);
      }
    }
  }
});

/* The ramp is monotone in lightness, in the direction its mode reads. A scale
   that brightened and then dimmed would have two buckets a reader would read as
   the same amount. */
check('the intensity ramp moves one way', () => {
  const steps = charts.tokens.component.chart.intensitySteps;
  for (const { id, mode, roles } of charts.every) {
    for (const ground of heat.grounds(roles)) {
      for (let i = 1; i < steps; i += 1) {
        const from = charts.luminance(heat.over(roles[`chartHeat${i}`], ground));
        const to = charts.luminance(heat.over(roles[`chartHeat${i + 1}`], ground));
        const forward = mode === 'light' ? to < from : to > from;
        assert.ok(forward, `${id} ${mode} step ${i + 1} reverses the ramp over ${ground}`);
      }
    }
  }
});

/* ----------------------------------------------------- surfaces and recipes */

/* A component is specified in a surface, and a surface is implemented by a
   recipe. These checks hold the two together. A surface named in the vocabulary
   with no rule in the stylesheet can be read by only one renderer (D-9, R-15
   and D-11 were each this defect), and a catalogue entry naming a surface
   outside the vocabulary names a material Prismata never defined. */
const surfaces = require('../packages/npm/tokens/surfaces.json').surfaces;
const catalogue = require('node:fs').readdirSync(require('node:path').join(__dirname, '../packages/npm/tokens/catalogue'))
  .filter((f) => f.endsWith('.json')).sort()
  .flatMap((f) => require(require('node:path').join(__dirname, '../packages/npm/tokens/catalogue', f)).components);
const stylesheet = require('node:fs').readFileSync(
  require('node:path').join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8');
const stylesheetCode = stylesheet.replace(/\/\*[\s\S]*?\*\//g, '');

check('every surface in the vocabulary has a recipe in prismata.css', () => {
  for (const s of surfaces) {
    for (const selector of [s.class, ...(s.also || [])]) {
      if (!selector) continue;
      const tokens = selector.startsWith('.') ? selector.split('.').filter(Boolean).map((t) => '.' + t) : [selector];
      for (const token of tokens) {
        assert.ok(stylesheetCode.includes(token), `surface ${s.id}: ${token} has no rule`);
      }
    }
  }
});

check('every catalogue entry names a surface from the vocabulary', () => {
  const ids = new Set(surfaces.map((s) => s.id));
  for (const c of catalogue) {
    assert.ok(Array.isArray(c.surface) && c.surface.length, `${c.id} names no surface`);
    for (const s of c.surface) assert.ok(ids.has(s), `${c.id} names surface "${s}", which is not in the vocabulary`);
  }
});

/* The recipes are published as values so a platform with no selectors can
   reproduce them. The generated file has to be current, cover the whole
   vocabulary, name only tokens Prismata defines, and agree with the stylesheet
   when the stylesheet is read by a different method. */
check('every surface publishes its recipe as token references, and the file is current', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { buildSurfaceRecipes } = require('../tools/build-surface-recipes.cjs');
  const file = path.join(__dirname, '../packages/npm/tokens/surface-recipes.json');
  const onDisk = fs.readFileSync(file, 'utf8');
  assert.equal(onDisk, buildSurfaceRecipes(), 'packages/npm/tokens/surface-recipes.json is stale: run node tools/build-surface-recipes.cjs');
  const recipes = JSON.parse(onDisk).surfaces;
  /* Every surface resolves fully, or its record says why it cannot (C-S1). */
  const { unexplainedGaps } = require('../tools/build-surface-recipes.cjs');
  assert.deepEqual(unexplainedGaps(recipes), [], 'a recipe misses a material it names and surfaces.json gives no reason');

  assert.deepEqual(recipes.map((r) => r.id), surfaces.map((s) => s.id), 'the recipes do not cover the vocabulary in order');
  for (const s of surfaces) {
    const r = recipes.find((x) => x.id === s.id);
    assert.equal(r.selector, s.class, `${s.id}: recipe selector differs from surfaces.json`);
    if (s.class === null) assert.equal(r.kind, 'none', `${s.id}: a surface with no class is not marked as having none`);
    for (const sel of s.also || []) assert.ok(r.also && r.also[sel], `${s.id}: no recipe for ${sel}`);
  }

  const defined = new Set();
  for (const sheet of ['prismata-theme.css', 'prismata.css', 'prismata-fidelity.css']) {
    const text = fs.readFileSync(path.join(__dirname, '../packages/npm/assets', sheet), 'utf8');
    for (const m of text.matchAll(/(--pr-[-\w]+)\s*:/g)) defined.add(m[1]);
  }
  /* The lite tier's measurements (`--pr-lite-w`, `-h`, `-x`, `-y`) are set by the
     fidelity runtime when layout changes, not by a stylesheet. */
  const runtime = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/core/fidelity.js'), 'utf8');
  for (const m of runtime.matchAll(/setProperty\(\s*'(--pr-[-\w]+)'/g)) defined.add(m[1]);
  for (const r of recipes) {
    for (const token of r.tokens) assert.ok(defined.has(token), `${r.id} references ${token}, which no stylesheet defines`);
    for (const m of JSON.stringify(r).matchAll(/var\(\s*(--pr-[-\w]+)/g)) {
      assert.ok(r.tokens.includes(m[1]), `${r.id} uses ${m[1]} without listing it in tokens`);
    }
  }

  /* An independent reading: find the rule by its literal selector and take the
     declaration with a regular expression. */
  const componentLayer = stylesheetCode.indexOf('@layer prismata.component {');
  const rule = (selector) => {
    /* Anchored at a rule boundary, so a selector is not found inside a longer
       list. A selector written `.x {` in the expanded style is looked up in
       the component layer, where the recipes the cascade keeps are authored. */
    const code = /^\S+ \{$/.test(selector) ? stylesheetCode.slice(componentLayer) : stylesheetCode;
    selector = selector.replace(/ \{$/, '');
    const at = code.search(new RegExp('(?<=^|[}\\s])' + selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{'));
    assert.ok(at !== -1, `no rule for ${selector}`);
    return code.slice(code.indexOf('{', at) + 1, code.indexOf('}', at));
  };
  const decl = (selector, property) => {
    const m = rule(selector).match(new RegExp(`(?:^|[;\\s])${property}\\s*:\\s*([^;]+?)\\s*(?:;|$)`));
    assert.ok(m, `${selector} declares no ${property}`);
    return m[1].replace(/\s+/g, ' ');
  };
  const blurOf = (value) => value.match(/blur\(((?:[^()]|\([^()]*\))*)\)/)[1];
  const recipe = (id) => recipes.find((r) => r.id === id);
  const coat = ':is(button,a.pr-button,.pr-control,.pr-field-shell,.pr-resin-haze,.pr-status)';

  /* Panel planes paint glass on ::before; group and field paint on the element itself. */
  const planes = {
    resin: { fill: ':is(.pr-resin,.pr-glass)::before', blur: ':is(.pr-resin,.pr-glass)::before', radius: ':is(.pr-resin,.pr-glass)' },
    frost: { fill: '.pr-frost::before', blur: '.pr-frost::before', radius: '.pr-frost,:is(.pr-resin,.pr-glass)' },
    dock: { fill: '.pr-dock::before {', blur: '.pr-dock::before {', radius: '.pr-dock {' },
    group: { fill: '.pr-group {', blur: '.pr-group {', radius: '.pr-group {' },
    field: { fill: coat, blur: coat, radius: '.pr-field-shell {' },
  };
  for (const [id, where] of Object.entries(planes)) {
    const r = recipe(id);
    for (const field of ['fill', 'blur', 'radius']) assert.ok(r[field] !== null, `${id}: ${field} did not resolve`);
    const fillVal = id === 'group' || id === 'field' ? decl(where.fill, 'background') : decl(where.fill, 'background-color');
    assert.equal(r.fill, fillVal, `${id}: fill`);
    assert.equal(r.blur, blurOf(decl(where.blur, 'backdrop-filter')), `${id}: blur`);
    assert.equal(r.radius, decl(where.radius, 'border-radius'), `${id}: radius`);
  }

  /* Haze and Stone are feathered paint: the element is transparent and the
     fill is on an isolated pseudo-element (::before), which is the layer a
     platform reproduces. The dock's Resin plane holds no Haze: the baseline
     draws only its Stone label backing inside it (05 dock). */
  const feathered = {
    haze: { layer: ':is(.pr-haze,.pr-surface)::before,.pr-well::before,.pr-bubble::before,.pr-content-fill::before', radius: ':is(.pr-haze,.pr-surface)', pseudo: '::before' },
    stone: { layer: '.pr-stone::before,.pr-dock-inner::before', radius: null, pseudo: '::before' },
    group: { layer: '.pr-group::before {', radius: '.pr-group {', pseudo: '::before' },
    field: { layer: coat + '::before', radius: '.pr-field-shell {', pseudo: '::before' },
  };
  for (const [id, where] of Object.entries(feathered)) {
    const r = recipe(id);
    assert.ok(r.haze, `${id}: no feathered paint layer`);
    assert.equal(r.haze.layer, where.pseudo, `${id}: the feathered paint is not on ${where.pseudo}`);
    assert.equal(r.haze.fill, decl(where.layer, 'background'), `${id}: feathered fill`);
    assert.equal(r.haze.feather, blurOf(decl(where.layer, 'filter')), `${id}: feather`);
    assert.equal(r.layers[where.pseudo].background, r.haze.fill, `${id}: layer and haze disagree`);
    if (where.radius) assert.equal(r.radius, decl(where.radius, 'border-radius'), `${id}: radius`);
  }
  assert.ok(!fs.readFileSync(path.join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8').includes('.pr-dock::after {'), 'the dock lays a Haze fill the baseline does not draw');
  assert.equal(recipe('haze').fill, 'transparent', 'haze: the element itself must not paint the reading fill');
  assert.equal(recipe('stone').fill, 'transparent', 'stone: the element itself must not paint the label backing');
  /* Stone sets no radius of its own; the record must say so rather than invent one. */
  assert.ok(!/border-radius/.test(rule('.pr-stone,.pr-dock-inner')), 'stone gained a radius: update this check');
  assert.equal(recipe('stone').radius, null, 'stone: a radius the stylesheet does not set');

  /* The adaptations come through as overrides. */
  assert.equal(recipe('resin').fallbacks.opaque.declarations.background, 'var(--pr-surface)', 'resin: opaque fallback');
  assert.equal(recipe('resin').fallbacks.reducedTransparency.layers['::before']['backdrop-filter'], 'none', 'resin: reduced transparency');
  assert.equal(recipe('haze').fallbacks.forcedColors.layers['::before'].display, 'none', 'haze: forced colours drop the feathered layer');
});

check('every motion id the catalogue claims is a recipe or a material preset', () => {
  const recipes = new Set(require('../packages/npm/tokens/motion-recipes.json').recipes.map((r) => r.id));
  const presets = new Set(require('../packages/npm/assets/core/presets.js').PRESETS);
  for (const c of catalogue) {
    for (const id of c.motion || []) {
      assert.ok(recipes.has(id) || presets.has(id), `${c.id} claims "${id}", which is neither`);
    }
  }
});

/* The material variants (2.7.0, R-28). Each was a surface a platform library
   wrote by hand; published here, each must resolve to the recipe the library
   drew, and keep a route in every mode the base surface has one for. */
check('the material variants resolve to their recipes in every mode', () => {
  const recipes = JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname, '../packages/npm/tokens/surface-recipes.json'), 'utf8')).surfaces;
  const of = (id, sel) => {
    const r = recipes.find((x) => x.id === id);
    assert.ok(r.also && r.also[sel], `${id}: no recipe for ${sel}`);
    return r.also[sel];
  };
  const base = (id) => recipes.find((x) => x.id === id);
  const fb = (r, mode) => r.fallbacks[mode] || {};

  /* Haze. */
  for (const sel of ['.pr-haze.inset', '.pr-haze.flush']) {
    const r = of('haze', sel);
    assert.equal(r.rim, '0', `${sel}: the card has no border box`);
    assert.equal(r.layers['::before']['box-shadow'], 'none', `${sel}: no shadow under the fill`);
    assert.equal(fb(r, 'opaque').layers['::before'].background, 'var(--pr-surface)', `${sel}: opaque`);
    assert.equal(fb(r, 'reducedTransparency').layers['::before'].background, 'var(--pr-surface)', `${sel}: reduced transparency`);
    assert.equal(fb(r, 'forcedColors').declarations.border, '1px solid CanvasText', `${sel}: forced colours keep a boundary`);
    assert.equal(fb(r, 'forcedColors').layers['::before'].display, 'none', `${sel}: forced colours drop the fill`);
  }
  assert.equal(of('haze', '.pr-haze.inset').haze.inset, 'var(--pr-haze-inset)', '.pr-haze.inset: inset');
  assert.equal(of('haze', '.pr-haze.flush').haze.inset, '0', '.pr-haze.flush: inset');
  for (const [sel, ground] of [['.pr-haze.flat', 'var(--pr-surface)'], ['.pr-haze.flat.sunken', 'var(--pr-surface-alt)']]) {
    const r = of('haze', sel);
    assert.equal(r.fill, 'var(--pr-haze-fill)', `${sel}: the fill is on the element`);
    assert.equal(r.layers['::before'].display, 'none', `${sel}: no feathered layer`);
    assert.equal(fb(r, 'opaque').declarations.background, ground, `${sel}: opaque`);
    assert.equal(fb(r, 'reducedTransparency').declarations.background, ground, `${sel}: reduced transparency`);
    assert.equal(fb(r, 'forcedColors').declarations.background, 'Canvas', `${sel}: forced colours`);
  }
  assert.equal(of('haze', '.pr-haze.raised').layers['::before']['box-shadow'], 'var(--pr-shadow-raised)', '.pr-haze.raised: raised shadow');
  assert.equal(of('haze', '.pr-haze.dipped').layers['::before']['box-shadow'], 'var(--pr-shadow-dipped)', '.pr-haze.dipped: dipped shadow');
  assert.equal(of('stone', '.pr-stone.raised').layers['::before']['box-shadow'], 'var(--pr-shadow-raised)', '.pr-stone.raised: raised shadow');
  assert.equal(of('stone', '.pr-stone.dipped').layers['::before']['box-shadow'], 'var(--pr-shadow-dipped)', '.pr-stone.dipped: dipped shadow');
  for (const r of [of('haze', '.pr-haze.raised'), of('haze', '.pr-haze.dipped'), of('stone', '.pr-stone.raised'), of('stone', '.pr-stone.dipped')]) {
    const want = 'var(--pr-shadow-' + (r.selector.endsWith('.raised') ? 'raised' : 'dipped') + ')';
    assert.equal(fb(r, 'opaque').layers['::before']?.['box-shadow'] ?? r.layers['::before']['box-shadow'], want, `${r.selector}: opaque keeps shadow`);
    assert.equal(fb(r, 'reducedTransparency').layers['::before']?.['box-shadow'] ?? r.layers['::before']['box-shadow'], want, `${r.selector}: reducedTransparency keeps shadow`);
    assert.equal(fb(r, 'forcedColors').declarations['box-shadow'] ?? r.shadow, 'none', `${r.selector}: forcedColors removes shadow`);
    assert.equal(fb(r, 'forcedColors').declarations.border, '1px solid CanvasText', `${r.selector}: forcedColors adds border`);
    assert.equal(fb(r, 'forcedColors').layers['::before'].display, 'none', `${r.selector}: forcedColors hides layer`);
  }

  /* Frost. */
  assert.equal(of('frost', '.pr-frost.pane').radius, 'var(--pr-radius)', '.pr-frost.pane: content radius');
  assert.equal(of('frost', '.pr-frost.flat').layers['::before']['background-image'], 'none', '.pr-frost.flat: no grain');
  assert.notEqual(of('frost', '.pr-frost.flat').layers['::before'].display, 'none', '.pr-frost.flat: ::before keeps the glass');
  assert.notEqual(base('frost').layers['::before'].display, 'none', 'frost: the base panel lost its grain');
  assert.match(base('frost').layers['::before']['background-image'] || '', /grain-overlay\.svg/, 'frost: pre-faded grain overlay on ::before');
  const docked = of('frost', '.pr-frost.docked');
  assert.deepEqual([docked.rim, docked.radius, docked.shadow], ['0', '0', 'none'], '.pr-frost.docked: no rim, radius or shadow');
  const sheet = of('frost', '.pr-frost.sheet');
  assert.deepEqual([sheet.rim, sheet.radius, sheet.shadow], ['1px solid var(--pr-edge)', 'var(--pr-radius)', 'var(--pr-shadow-float)'], '.pr-frost.sheet');
  const reading = of('frost', '.pr-frost.reading');
  assert.equal(reading.layers['::after'].background, 'var(--pr-haze-fill)', '.pr-frost.reading: the reading fill is on ::after');
  assert.equal(reading.layers['::after'].inset, 'var(--pr-frost-reading-inset)', '.pr-frost.reading: inset');
  assert.match(stylesheetCode, /\.reading \{\s*--pr-frost-reading-inset: var\(--pr-haze-inset\);/, '.pr-frost.reading: the inset defaults to --pr-haze-inset');
  assert.notEqual(reading.layers['::before'].display, 'none', '.pr-frost.reading: the grain stays on ::before');
  assert.equal(fb(reading, 'opaque').layers['::after'].background, 'var(--pr-surface)', '.pr-frost.reading: opaque');
  assert.equal(fb(reading, 'reducedTransparency').layers['::after'].background, 'var(--pr-surface)', '.pr-frost.reading: reduced transparency');
  assert.equal(fb(reading, 'forcedColors').layers['::after'].display, 'none', '.pr-frost.reading: forced colours');

  /* Resin. */
  const flat = of('resin', '.pr-resin.flat');
  assert.equal(flat.layers['::before']['background-image'], 'none', '.pr-resin.flat: no sheen on ::before');
  assert.notEqual(flat.layers['::before'].display, 'none', '.pr-resin.flat: ::before keeps the glass');
  assert.equal(flat.layers['::after'].display, 'none', '.pr-resin.flat: no sheen on ::after');
  for (const layer of ['::before', '::after']) {
    assert.notEqual(base('resin').layers[layer].display, 'none', `resin: the base plane lost its sheen on ${layer}`);
  }
  const divider = of('resin', '.pr-resin.divider');
  assert.deepEqual([divider.rim, divider.shadow], ['0', 'none'], '.pr-resin.divider: no rim or shadow');
  assert.equal(divider.fill, 'var(--pr-resin-fill)', '.pr-resin.divider: fill');
  for (const mode of ['opaque', 'reducedTransparency', 'noBackdropFilter']) {
    assert.equal(fb(divider, mode).declarations.background, 'var(--pr-outline)', `.pr-resin.divider: ${mode} keeps the line visible`);
  }
  assert.equal(fb(divider, 'forcedColors').declarations.background, 'CanvasText', '.pr-resin.divider: forced colours');
  assert.equal(fb(base('resin'), 'forcedColors').declarations.background, 'Canvas', 'resin: the base forced-colours route moved');

  /* Task 10: .pr-frost-haze + .count, and Resin .pr-dialog + .pr-dialog-reading + 3.x fallback Haze pad. */
  const fh = base('frost-haze');
  assert.equal(fh.layers['::before']['background-color'], 'var(--pr-frost-fill)', '.pr-frost-haze: Frost glass on ::before');
  assert.match(fh.layers['::before']['backdrop-filter'] || '', /blur\(var\(--pr-frost-blur\)\)/, '.pr-frost-haze: Frost blur on ::before');
  assert.equal(fh.layers['::after'].background, 'var(--pr-haze-fill)', '.pr-frost-haze: Haze on ::after');
  assert.equal(fh.layers['::after'].inset, 'var(--pr-haze-inset)', '.pr-frost-haze: 8pt inset');
  assert.equal(fh.layers['::after']['box-shadow'], 'var(--pr-shadow-raised)', '.pr-frost-haze: raised Haze shadow');
  assert.equal(of('frost-haze', '.pr-frost-haze.count').layers['::after'].inset, '0', '.pr-frost-haze.count: inset 0');

  const dlg = base('dialog');
  assert.equal(dlg.rim, '1px solid var(--pr-dialog-rim)', '.pr-dialog: R-53 rim');
  assert.equal(dlg.padding, '16px', '.pr-dialog: 16px padding');
  assert.equal(dlg.radius, 'calc(var(--pr-radius) + 6px)', '.pr-dialog: 34px radius');
  assert.equal(dlg.shadow, 'var(--pr-shadow-float)', '.pr-dialog: float shadow');
  assert.equal(dlg.layers['::before']['background-color'], 'var(--pr-resin-fill)', '.pr-dialog: Resin glass on ::before');
  assert.equal(dlg.layers['::after'].background, 'var(--pr-haze-fill)', '.pr-dialog: 3.x fallback Haze pad on ::after');
  assert.equal(dlg.layers['::after'].inset, '16px', '.pr-dialog: fallback Haze pad 16px inside');
  assert.equal(dlg.layers['::after']['box-shadow'], 'none', '.pr-dialog: fallback Haze has no outer shadow');
  const dlgReading = of('dialog', '.pr-dialog-reading');
  assert.equal(dlgReading.radius, '18px', '.pr-dialog-reading: 18px radius');
  assert.equal(dlgReading.layers['::before'].background, 'var(--pr-haze-fill)', '.pr-dialog-reading: Haze on ::before');
  assert.equal(dlgReading.layers['::before']['box-shadow'], 'none', '.pr-dialog-reading: Haze has no outer shadow');
  for (const mode of ['opaque', 'reducedTransparency', 'noBackdropFilter']) {
    const f = fb(dlg, mode);
    assert.equal(f.declarations.background, 'var(--pr-surface)', `.pr-dialog ${mode}: opaque surface`);
    assert.equal(f.declarations['border-color'], 'var(--pr-outline)', `.pr-dialog ${mode}: outline border`);
    assert.equal(f.layers['::before'].display, 'none', `.pr-dialog ${mode}: drops glass ::before`);
    assert.equal(f.layers['::after'].display, 'none', `.pr-dialog ${mode}: drops fallback Haze ::after`);
    assert.equal(fb(dlgReading, mode).layers['::before'].background, 'var(--pr-surface)', `.pr-dialog-reading ${mode}: opaque surface`);
  }
  const dlgFc = fb(dlg, 'forcedColors');
  assert.equal(dlgFc.declarations.background, 'Canvas', '.pr-dialog forcedColors: Canvas');
  assert.equal(dlgFc.declarations.border, '1px solid CanvasText', '.pr-dialog forcedColors: CanvasText border');
  assert.equal(dlgFc.declarations['box-shadow'], 'none', '.pr-dialog forcedColors: no shadow');
  assert.equal(dlgFc.layers['::before'].display, 'none', '.pr-dialog forcedColors: drops ::before');
  assert.equal(dlgFc.layers['::after'].display, 'none', '.pr-dialog forcedColors: drops ::after');
  const readFc = fb(dlgReading, 'forcedColors');
  assert.equal(readFc.declarations.background, 'Canvas', '.pr-dialog-reading forcedColors: Canvas');
  assert.equal(readFc.declarations.border, '1px solid CanvasText', '.pr-dialog-reading forcedColors: CanvasText border');
  assert.equal(readFc.layers['::before'].display, 'none', '.pr-dialog-reading forcedColors: drops ::before');
  assert.match(stylesheetCode, /\.pr-dialog:has\(> \.pr-dialog-reading\)::after\s*\{/, 'dialog with reading part hides fallback Haze pad');

  /* Mirage and the dialog backdrop give way to accessible overlay paints in opaque mode as in reduced transparency. */
  assert.equal(fb(base('mirage'), 'opaque').layers['::before']['--_p-glimmer'], 'var(--pr-overlay-glimmer-accessible)', 'mirage: opaque glimmer accessible');
  assert.equal(fb(base('mirage'), 'opaque').layers['::before']['--_p-reverie'], 'var(--pr-overlay-reverie-accessible)', 'mirage: opaque reverie accessible');
  assert.equal(fb(base('mirage'), 'opaque').layers['::before']['backdrop-filter'], 'none', 'mirage: opaque drops the backdrop');
  assert.equal(fb(base('dialog'), 'opaque').layers['::backdrop']['--_p-glimmer'], 'var(--pr-overlay-glimmer-accessible)', 'dialog: opaque backdrop');
  assert.equal(fb(base('dialog'), 'opaque').layers['::backdrop']['backdrop-filter'], 'none', 'dialog: opaque drops backdrop filter');

  /* The choice box as a class (2.8.0): the native box's recipe on any element,
     its outlined variant, and an opaque and reduced-transparency route for both
     the class and the native input, which had none. */
  const choice = base('choice');
  const nativeBox = choice.alternatives ? choice.alternatives['input[type=checkbox]'] : choice;
  const box = of('choice', '.pr-choice');
  for (const k of ['fill', 'blur', 'rim', 'shadow', 'radius']) assert.equal(box[k], nativeBox[k], `.pr-choice: ${k} is not the native box's`);
  assert.equal(of('choice', '.pr-choice.radio').radius, '50%', '.pr-choice.radio: round');
  const outline = of('choice', '.pr-choice.outline');
  /* Its one rim is the float's top inner light (Stage 3: white in light, the
     palette's light in dark, R-34 and R-44 4A); 3.x drew white in both. */
  assert.deepEqual([outline.fill, outline.rim, outline.shadow], ['var(--pr-resin-fill)', '1px solid var(--pr-outline)', 'inset 0 2px 1px var(--pr-shell-rim-light,var(--pr-rim))'], '.pr-choice.outline');
  for (const r of [nativeBox, box, outline]) {
    for (const mode of ['opaque', 'reducedTransparency']) {
      assert.equal(fb(r, mode).declarations.background, 'var(--pr-surface)', `${r.selector}: ${mode} gives the surface`);
      assert.equal(fb(r, mode).declarations['backdrop-filter'], 'none', `${r.selector}: ${mode} drops the blur`);
    }
  }
  assert.equal(fb(outline, 'forcedColors').declarations.background, 'Field', '.pr-choice.outline: forced colours');

  /* The field shell as a block. */
  assert.equal(of('field', '.pr-field-shell.block').extras.display, 'flex', '.pr-field-shell.block: display');

  /* Authored in the component layer. The divider's forced-colours rule is the
     one exception, and must be: the base rule it overrides is important and
     sits in the reset layer. */
  const reset = stylesheetCode.slice(0, stylesheetCode.indexOf('@layer prismata.component {'));
  for (const v of ['.inset', '.flush', '.flat', '.sunken', '.raised', '.pane', '.docked', '.sheet', '.reading', '.block', '.pr-choice']) {
    assert.ok(!reset.includes(v), `${v} has a rule in the reset layer`);
  }
  assert.match(reset, /@media\(forced-colors:active\)\{:is\(\.pr-resin,\.pr-glass\)\.divider\{background:CanvasText!important\}\}/, 'the divider has no forced-colours rule beside the base one');
});

/* Task 3: Frost's and Resin's glass (fill + backdrop-filter) sits on ::before beside content,
   not on the panel element itself, in the base recipes and every variant. */
check('Frost and Resin panels paint glass on ::before, not on the panel element', () => {
  const recipes = JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname, '../packages/npm/tokens/surface-recipes.json'), 'utf8')).surfaces;
  const base = (id) => recipes.find((x) => x.id === id);
  const of = (id, sel) => base(id).also[sel];
  const targets = [
    base('frost'),
    ...['.pr-frost.bar', '.pr-frost.pane', '.pr-frost.flat', '.pr-frost.docked', '.pr-frost.sheet', '.pr-frost.reading'].map((s) => of('frost', s)),
    base('resin'),
    base('resin-panel'),
    ...['.pr-resin.transport', '.pr-resin.flat', '.pr-resin.divider'].map((s) => of('resin', s)),
    base('dock'),
    base('table'),
  ];
  for (const r of targets) {
    assert.equal(r.extras['backdrop-filter'], undefined, `${r.selector}: panel element still carries backdrop-filter`);
    assert.ok(r.layers['::before'] && /blur\(/.test(r.layers['::before']['backdrop-filter'] || ''), `${r.selector}: ::before carries no backdrop-filter`);
  }
  assert.ok(!/:is\(\.pr-resin,\.pr-glass,\.pr-resin-haze\)\s*:is\(button,a\.pr-button,\.pr-button,\.pr-control\)/.test(stylesheetCode), 'P-35 A: controls on Resin must keep their glass');
  assert.match(stylesheetCode, /:is\(\.pr-resin,\.pr-glass,\.pr-resin-haze,\.pr-dock,\.pr-table-scroll\)\s*:is\(\.pr-resin,\.pr-glass,\.pr-dock,\.pr-table-scroll\)::before/, 'nested Resin plane must strip its backdrop-filter');
});


/* The library registry names every platform the parity record does, once, and
   a built library names its package. */
check('the library registry covers the parity platforms', () => {
  const { libraries } = require('../packages/npm/tokens/libraries.json');
  const { platforms, libraries: keys } = require('../libraries/parity.json');
  assert.deepEqual(libraries.map((l) => l.key), keys, 'libraries.json keys differ from parity.json');
  assert.deepEqual([...new Set(libraries.map((l) => l.platform))], platforms, 'libraries.json platforms differ from parity.json');
  for (const l of libraries) {
    assert.ok(['built', 'in-development', 'planned'].includes(l.status), `${l.platform}: status "${l.status}"`);
    assert.ok(Array.isArray(l.systems) && l.systems.length && l.systemsFrom, `${l.key}: says where it runs, and from which ruling`);
    assert.equal(l.platform === 'web', l.systems.join() === 'Web', `${l.key}: a web library runs on the web, and only a web library does`);
    if (l.status === 'in-development') assert.ok(l.name && l.repository, `${l.platform}: a library in development names itself and its repository`);
    if (l.status === 'built') assert.ok(l.package && l.registry && l.repository, `${l.platform}: a built library names its package, registry and repository`);
  }
});


function splitSelectors(text) {
  const out = []; let depth = 0, start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') depth++; else if (ch === ')') depth--;
    else if (ch === ',' && depth === 0) { out.push(text.slice(start, i)); start = i + 1; }
  }
  out.push(text.slice(start));
  return out;
}

/* Focus rings only when they are needed (ruled 17 November 2026). A ring is for
   someone moving through the page with the keyboard; drawn after a click, on a
   field or on a list a click opened, it is noise. `core/modality.js` records
   the modality on the document element, and every rule that draws a ring
   stands behind `:root:not([data-prismata-modality=pointer])`, so with no script
   every ring is still drawn. */
check('a dock is concentric with its pills, so a vertical one is not a capsule', () => {
  /* 999px made a column of tabs a capsule whose ends the first and last pill
     poke out of. The radius is half a pill plus the padding and the border. */
  const blocks = [...stylesheetCode.matchAll(/\.pr-dock\s*\{([^}]*)\}/g)].map((match) => match[1]);
  const radii = blocks.map((body) => /border-radius\s*:\s*([^;]+)/.exec(body)?.[1]?.trim()).filter(Boolean);
  assert.ok(radii.length > 0, 'the dock declares a radius');
  for (const radius of radii) assert.doesNotMatch(radius, /999px/, `dock radius ${radius} is a capsule`);
  /* Stage 5 (S-6, P-47 A): the padding is the nest floor at least, and the radius follows it. */
  assert.ok(radii.includes('calc(26px + max(9px,var(--pr-floor-nest,16px)) + 1px)'), 'the dock radius follows its pills, padding and border');
  assert.ok(blocks.some((body) => /padding\s*:\s*max\(9px,var\(--pr-floor-nest,16px\)\)/.test(body)), 'and its padding is the same');
});

check('every focus ring waits for keyboard modality, and the modality is read from the right keys', () => {
  const GATE = ':where(:root:not([data-prismata-modality=pointer]))';
  const rules = [...stylesheetCode.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const drawing = rules.filter(([, selector, body]) => /:focus-(visible|within)/.test(selector)
    && /(outline:[^;]*(var\(--pr-focus-core|Highlight)|var\(--pr-focus-ring)/.test(body)
    && !/:not\(:focus-visible\)/.test(selector));
  assert.ok(drawing.length >= 6, `found only ${drawing.length} focus-ring rules; the check is not reading the stylesheet`);
  for (const [, selector] of drawing) {
    for (const part of splitSelectors(selector)) {
      if (!/:focus-(visible|within)/.test(part)) continue;
      assert.ok(part.trim().startsWith(GATE), `a focus ring drawn whatever the modality: ${part.trim().slice(0, 120)}`);
    }
  }
  const modality = require('../packages/npm/assets/core/modality.js');
  const key = (k, extra = {}) => modality.modalityForKey({ key: k, metaKey: false, ctrlKey: false, altKey: false, target: null, ...extra });
  const field = { nodeType: 1, tagName: 'INPUT', isContentEditable: false, getAttribute: () => 'text' };
  assert.equal(key('Tab'), 'keyboard', 'Tab moves focus');
  assert.equal(key('Tab', { target: field }), 'keyboard', 'Tab moves focus out of a field too');
  assert.equal(key('ArrowDown'), 'keyboard', 'an arrow navigates a list');
  assert.equal(key('ArrowDown', { target: field }), null, 'an arrow in a field moves the caret');
  assert.equal(key('a', { target: field }), null, 'typing is not navigating');
  assert.equal(key('k', { metaKey: true }), null, 'a shortcut is not navigating');
  assert.equal(key('F10', { altKey: true }), 'keyboard', 'Alt+F10 moves to a toolbar');
});

/* A rule authored in `prismata.reset` that the component layer also reaches may
   never render (D-20 and D-21). The recipes added for the catalogue live in the
   component layer only. */
check('the catalogue recipes are authored in the component layer, never the reset layer', () => {
  const reset = stylesheetCode.slice(0, stylesheetCode.indexOf('@layer prismata.component {'));
  for (const selector of ['.pr-bare', '.pr-nav-item', '.pr-drag-handle', '[role=switch]', '.panel']) {
    assert.ok(!reset.includes(selector), `${selector} has a rule in the reset layer`);
    assert.ok(stylesheetCode.includes(selector), `${selector} has no rule at all`);
  }
});

const block = (selector) => {
  const at = stylesheetCode.indexOf(selector + ' {');
  assert.ok(at !== -1, `no rule for ${selector}`);
  return stylesheetCode.slice(at, stylesheetCode.indexOf('}', at));
};

/* Prismata paints the Resin coat by element, in five layers. Measured across 488
   Prismata React stories, eighteen controls that had declared themselves
   transparent were transparent in exactly one of the five. A bare control
   removes all five. */
check('a bare control takes off every layer of the coat and keeps the target', () => {
  const bare = block(':is(button, a, [role=button], .pr-bare).pr-bare');
  /* The coat is (0,1,1) and lives in the same layer; a lone class never wins. */
  for (const selector of [':is(button, a, [role=button], .pr-bare).pr-bare', ':is(button, a, [role=link], .pr-nav-item).pr-nav-item', ':is(button, [role=button], .pr-drag-handle).pr-drag-handle']) {
    assert.ok(stylesheetCode.includes(selector + ' {'), `${selector} does not carry the element compound that outranks the coat`);
  }
  assert.match(bare, /background:\s*transparent/);
  assert.match(bare, /backdrop-filter:\s*none/);
  assert.match(bare, /min-inline-size:\s*44px/);
  assert.match(block('.pr-bare:not(:focus-visible)'), /box-shadow:\s*none/);
  /* The coat's opaque route is (0,2,1) and outranks the (0,2,0) recipes that
     take the coat off, so it must exclude them, at no cost in specificity. */
  assert.match(stylesheetCode, /\[data-effects=opaque\] :is\(button,a\.pr-button,\.pr-control,\.pr-field-shell,\.pr-resin-haze,\.pr-status\):where\(:not\(\.pr-bare,\.pr-nav-item,\.pr-drag-handle\)\) \{\s*background: var\(--pr-surface\)/, 'the coat\'s opaque route reaches the bare control, the navigation entry or the drag handle');
  const pseudo = stylesheetCode.slice(stylesheetCode.indexOf('.pr-bare::before'));
  assert.match(pseudo.slice(0, pseudo.indexOf('}')), /content:\s*none/);
});

/* The reference implementation of selection, exported: label weight, with
   nothing drawn beside the label. */
check('a navigation entry is selected by label weight and never by a mark', () => {
  const current = block('.pr-nav-item:is([aria-current]:not([aria-current=false]),[aria-selected=true],[aria-pressed=true])');
  assert.match(current, /font-weight:\s*800/);
  assert.ok(!/content:/.test(current), 'the current entry draws something');
  const rest = block(':is(button, a, [role=link], .pr-nav-item).pr-nav-item');
  /* 600 at rest, as the baseline draws the nav link (05 Navigation; R-64 over D-22's 650) */
  assert.match(rest, /font-weight:\s*600/);
  assert.match(rest, /background:\s*transparent/, 'an entry is furniture, not a Resin capsule');
  assert.match(rest, /backdrop-filter:\s*none/);
});

/* D-22: current location is a dot and selection is weight; they are two
   indicators. The dot is keyed on aria-current alone, because a selected or
   pressed entry is selection and must not gain it. It is flat (no shadow, no
   blur, no material), and it sits inside the entry's own padding so the label
   never moves: at the inline end, 16px in, as the baseline draws it (05
   Navigation; R-64 over D-22's inline start). */
check('a navigation entry marks its current location with a flat dot inside its padding', () => {
  const selector = '.pr-nav-item:is([aria-current]:not([aria-current=false]))::before';
  const dot = block(selector);
  assert.match(dot, /content:\s*''/, 'the current entry draws no dot');
  assert.match(dot, /position:\s*absolute/, 'a dot in the flow would move the label');
  assert.match(dot, /background:\s*var\(--pr-primary\)/);
  assert.ok(!/box-shadow|backdrop-filter|filter:/.test(dot), 'the dot carries material or elevation');
  const start = Number(/inset-inline-end:\s*(\d+)px/.exec(dot)?.[1]);
  const size = Number(/width:\s*(\d+)px/.exec(dot)?.[1]);
  const rest = block(':is(button, a, [role=link], .pr-nav-item).pr-nav-item');
  /* The inline padding is a floor clamp since Stage 5 (S-1): its least value is the first. */
  const padding = Number(/padding:\s*\d+px\s+(?:max\(\s*)?(\d+)px/.exec(rest)?.[1]);
  assert.ok(start + size < padding, `the dot ends ${start + size}px from the end and the label ends ${padding}px from it`);
  for (const selection of ['[aria-selected', '[aria-pressed']) {
    assert.ok(!selector.includes(selection), `the dot is keyed on ${selection}, which is selection`);
  }
});

/* The stylesheet reads the geometry the package publishes, so the two cannot
   part: the token in the theme, the literal only as the fallback. */
check('the switch and the choice box read their published tokens', () => {
  const theme = require('node:fs').readFileSync(
    require('node:path').join(__dirname, '../packages/npm/assets/prismata-theme.css'), 'utf8');
  for (const name of ['--pr-switch-track-width', '--pr-switch-track-height', '--pr-choice-box-size', '--pr-choice-box-radius', '--pr-action-disabled-opacity']) {
    assert.ok(theme.includes(name + ':'), `${name} is not exported by the theme`);
    assert.ok(stylesheetCode.includes(`var(${name}`), `${name} is exported and nothing reads it`);
  }
  const tokens = require('../packages/npm/tokens/prismata.tokens.json').component;
  assert.match(theme, new RegExp(`--pr-switch-track-width:\\s*${tokens.switch.trackWidth.$value}`));
  assert.match(theme, new RegExp(`--pr-choice-box-size:\\s*${tokens.choice.boxSize.$value}`));
});

/* The rulings of 29 September 2026 (proposals/2026-09-29-rulings.md), each
   checked at the point a later edit could undo it without notice. How they look
   was checked in a browser by an example page, removed with the Prismata 3
   pictures on 21 December 2026; these hold the text of the decision. */
check('the rulings of 29 September 2026 hold in the stylesheet', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const motionCss = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/motion.css'), 'utf8');
  /* D-21: the reset hover that never rendered stays deleted. */
  assert.ok(!/\.pr-button:hover\s*\{[^}]*brightness/.test(stylesheetCode),
    'the reset layer brightens a hovered .pr-button again, which prismata.component erases (D-21)');
  /* 4.4: the preview's class is the preview's. */
  assert.ok(!/tiny-button/.test(stylesheetCode + motionCss), '.tiny-button is back in the library');
  /* D-29: fixed only centres a native dialog. */
  assert.ok(/dialog\.pr-dialog\s*\{\s*position:\s*fixed/.test(stylesheetCode), 'dialog.pr-dialog is not fixed');
  assert.ok(!/(^|[},\s])\.pr-dialog\s*\{\s*position:\s*fixed/.test(stylesheetCode),
    '.pr-dialog is fixed on every element again, which leaves a non-dialog host off-centre (D-29)');
  /* D-25: the body scrolls, a body-less dialog still does. */
  assert.ok(/\.pr-dialog:has\(> \.pr-dialog-body\)\s*\{[^}]*overflow:\s*visible/.test(stylesheetCode), 'a dialog with a body scrolls its surface');
  assert.ok(/\.pr-dialog-body\s*\{[^}]*overflow:\s*auto/.test(stylesheetCode), '.pr-dialog-body does not scroll');
  /* D-26: the dock reaches its other controls without raising specificity. */
  assert.ok(/\.pr-dock :where\(\[role=tab\], a, label:has\(input\[type=radio\]\)\)/.test(stylesheetCode),
    'the dock no longer reaches tabs, links and radio labels, or does so outside :where()');
  /* The new recipes exist. */
  for (const recipe of ['.pr-group', '.pr-group.vertical', ':is(.pr-haze,.pr-surface).overlay', '.pr-resin-haze.count']) {
    assert.ok(stylesheetCode.includes(recipe + ' {') || stylesheetCode.includes(recipe + '{'), `${recipe} has no rule`);
  }
  /* D-27: the glyphs reach any field shell. */
  assert.ok(!/span\.pr-field-shell(:[\w-]+(\([^)]*\))?)*>\.pr-indicator/.test(stylesheetCode),
    'the field glyphs are keyed on span.pr-field-shell again, which a div shell never matches (D-27)');
});

/* The media and text recipes of 2 October 2026. Each was a place where every
   platform invented its own geometry; these hold the numbers the proposal
   measured, so a later edit that moves one has to say so. */
check('the media and text recipes hold their geometry and their rules', () => {
  /* Comments are stripped from stylesheetCode, so the block is found by its first rule. */
  const start = stylesheetCode.indexOf('.pr-media {');
  assert.ok(start !== -1, 'the media and text block is missing');
  const media = stylesheetCode.slice(start);
  const rule = (selector) => {
    const at = media.indexOf(selector + ' {');
    assert.ok(at !== -1, `no rule for ${selector}`);
    return media.slice(at, media.indexOf('}', at));
  };
  /* The transport is inset from the stage, so the pill never meets the
     content radius; 4px block and 12px inline padding around 48px targets. */
  const bar = rule('.pr-media-bar');
  assert.ok(/inset-inline:\s*var\(--pr-spacing-sm\)/.test(bar) && /inset-block-end:\s*var\(--pr-spacing-sm\)/.test(bar), 'the transport is not inset 12px from the stage');
  const transport = rule(':is(.pr-resin,.pr-glass).transport');
  assert.ok(/min-height:\s*58px/.test(transport), 'the transport is not the 48px target plus its padding and rim');
  assert.ok(/padding:\s*var\(--pr-spacing-2xs\) var\(--pr-spacing-sm\)/.test(transport), 'the transport lost its padding');
  /* The readouts are labels over moving pictures and sit on Haze. */
  assert.ok(/background:\s*var\(--pr-haze-fill\)/.test(rule(':is(.pr-resin,.pr-glass).transport :where(time, output, .time)')), 'the time readouts lost their Haze fill');
  /* A caption is Stone and sits above the transport. */
  const caption = media.slice(media.indexOf('.pr-media-caption > *::before {'));
  assert.ok(/var\(--pr-stone-fill\)/.test(caption.slice(0, 300)), 'the caption is not on Stone');
  assert.ok(/inset-block-end:\s*calc\(var\(--pr-media-transport/.test(rule('.pr-media-caption')), 'the caption no longer clears the transport');
  /* The audio card hands its background back to the surface it wears. */
  assert.ok(/background:\s*revert-layer/.test(rule('.pr-media.audio')), 'the audio player paints the letterbox over its Haze card');
  /* Selection is weight, a done item is not struck through, and a checklist's
     marker is the native control. */
  assert.ok(!/content:\s*['"]\\?2713|content:\s*['"]✓/.test(media), 'a check glyph is drawn in the media and text recipes');
  const done = media.slice(media.indexOf('[data-checked=true]'), media.indexOf('[data-checked=true]') + 300);
  assert.ok(!/line-through/.test(done), 'a finished checklist item is struck through');
  /* A checklist's checkbox keeps its 26px box inside an editor's field shell,
     whose text-entry rule would otherwise give it a 44px floor. */
  const choice = rule('.pr-field-shell :is(.pr-prose,.pr-editor) input:is([type=checkbox],[type=radio])');
  assert.ok(/min-height:\s*0/.test(choice), 'a checklist checkbox inside an editor takes the field shell\'s 44px text-entry floor');
  /* The touch toolbar clears the keyboard. */
  assert.ok(/inset-block-end:\s*env\(keyboard-inset-height/.test(media), 'the touch toolbar no longer clears the on-screen keyboard');
  /* The editor's frame outranks the shell's inline layout: a zero-specificity
     rule lost to it and centred the toolbar at a 20px radius. */
  const frame = rule('.pr-field-shell:has(> .pr-editor)');
  assert.ok(/flex-direction:\s*column/.test(frame) && /border-radius:\s*var\(--pr-radius\)/.test(frame) && /align-items:\s*stretch/.test(frame),
    'the editor frame is not a stretched column at the content radius');
  assert.ok(!/:where\(\.pr-field-shell:has\(> \.pr-editor\)\)/.test(media), 'the editor frame is back inside :where() and loses to the shell');
  /* Every new surface selector is registered in the vocabulary. */
  const also = new Set(surfaces.flatMap((s) => s.also || []));
  for (const cls of ['.pr-resin.transport', '.pr-media-caption', '.pr-frost.bar', '.pr-editor']) {
    assert.ok(also.has(cls), `${cls} is not in surfaces.json`);
  }
  /* Authored in the component layer only. */
  const reset = stylesheetCode.slice(0, stylesheetCode.indexOf('@layer prismata.component {'));
  for (const cls of ['.pr-media', '.pr-editor', '.pr-prose', '.transport']) {
    assert.ok(!reset.includes(cls), `${cls} has a rule in the reset layer`);
  }
});

/* A material's diffusion survives a consumer's minifier. lightningcss, which
   Vite 8 minifies CSS with, reads `backdrop-filter` and
   `-webkit-backdrop-filter` as one property and keeps the last declaration.
   Written standard first, only the prefixed one survives, and Chromium ignores
   it: Resin rendered flat in Prismata React's built stories while the dev server
   showed it diffused. Prefixed first, the minifier keeps the standard property
   and adds the prefix back only for targets that need it. */
check('every backdrop-filter is written after its -webkit- form', () => {
  const late = [];
  const alone = [];
  for (const [, selector, body] of stylesheetCode.matchAll(/([^{};]*)\{([^{}]*)\}/g)) {
    const standard = body.search(/(?<![-\w])backdrop-filter\s*:/);
    const prefixed = body.search(/-webkit-backdrop-filter\s*:/);
    if (standard >= 0 && prefixed >= 0 && standard < prefixed) late.push(selector.trim().slice(0, 60));
    /* Safari before 18 reads only the prefixed form, so a blur written without
       it renders no diffusion there, and a reset written without it leaves a
       prefixed blur in place (C-S1). */
    if (standard >= 0 && prefixed < 0) alone.push(selector.trim().slice(0, 60));
  }
  assert.deepEqual(late, [], `${late.length} rule(s) write -webkit-backdrop-filter last, which a minifier keeps alone`);
  assert.deepEqual(alone, [], `${alone.length} rule(s) write backdrop-filter without its -webkit- form`);
});

/* Under forced colours no surface keeps a backdrop blur (D-36). The browser
   leaves backdrop-filter alone, and a normal declaration here lost to the
   choices' later rule of equal specificity, so the reset is important. This
   reads the stylesheet; prismata-preview's browser gate measures the computed
   style with forced colours emulated. */
check('forced colours reset every control surface\'s backdrop-filter, importantly', () => {
  const reset = [...stylesheetCode.matchAll(/([^{};]*)\{([^{}]*backdrop-filter:\s*none\s*!important[^{}]*)\}/g)]
    .map(([, selector]) => selector);
  for (const surface of ['input', '.pr-status', '.pr-resin-haze', 'button', '.pr-field-shell']) {
    assert.ok(reset.some((selector) => selector.includes(surface)), `${surface} has no important backdrop-filter reset`);
  }
});

/* The travelling selection pill (D-37) is three pieces that have to agree:
   the stylesheet reads the five properties, the runtime writes the same five,
   and the recipe it plays is critically damped. A browser measures the travel
   itself; this keeps the names from drifting apart. */
check('the selection pill: stylesheet, runtime and recipe agree', () => {
  const fs = require('node:fs'), path = require('node:path');
  const motion = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/motion.js'), 'utf8');
  const recipes = JSON.parse(fs.readFileSync(path.join(__dirname, '../packages/npm/tokens/motion-recipes.json'), 'utf8')).recipes;
  for (const name of ['x', 'y', 'width', 'height', 'radius']) {
    assert.ok(stylesheetCode.includes(`var(--pr-pill-${name}`), `prismata.css does not read --pr-pill-${name}`);
  }
  assert.ok(/'--pr-pill-'\+key/.test(motion) && motion.includes("'--pr-pill-radius'"), 'motion.js does not write the pill properties');
  assert.ok(/PrismataMotion=Object\.freeze\(\{[^}]*\btravel\b/.test(motion), 'PrismataMotion does not export travel');
  assert.ok(stylesheetCode.includes('.pr-indicator.pill[data-placed]'), 'prismata.css does not draw a placed pill');
  const recipe = recipes.find((r) => r.id === 'selection-travel');
  assert.ok(recipe, 'motion-recipes.json has no selection-travel');
  assert.equal(recipe.overshoot, 'never');
  assert.equal(recipe.spring.dampingRatio, 1);
});

/* ------------------------------------------------------ fidelity tiers */

const fs = require('node:fs');
const path = require('node:path');
const fidelity = require('../packages/npm/assets/core/fidelity.js');

check('fidelity: baseline is the default and the approved look', () => {
  assert.equal(fidelity.resolveFidelity().tier, 'baseline');
  assert.equal(fidelity.resolveFidelity({ requested: 'shiny' }).tier, 'baseline');
  /* A rule never pulls a product off baseline it asked for. */
  assert.equal(fidelity.resolveFidelity({ requested: 'baseline', rules: [{ when: {}, tier: 'lite' }] }).tier, 'baseline');
});

check('fidelity: device rules match per platform, model and GPU, first match wins', () => {
  const pixel = { platform: 'Android', model: 'Pixel 6 Pro', mobile: true, gpu: 'Mali-G78', cores: 8, deviceMemory: 8 };
  const rules = [
    { name: 'old Pixels', when: { platform: 'Android', model: '/^Pixel [3-6]/' }, tier: 'lite' },
    { when: { platform: 'Android' }, tier: 'full' },
  ];
  assert.deepEqual(fidelity.resolveFidelity({ requested: 'full', rules, signals: pixel }), { tier: 'lite', reason: 'rule 0 (old Pixels)' });
  assert.equal(fidelity.resolveFidelity({ requested: 'full', rules, signals: { ...pixel, model: 'Pixel 9' } }).tier, 'full');
  assert.equal(fidelity.resolveFidelity({ requested: 'auto', rules: [{ when: { gpu: /Intel.*UHD/i }, tier: 'lite' }], signals: { gpu: 'ANGLE (Intel, Intel(R) UHD Graphics 620)' } }).tier, 'lite');
  /* A signal the browser does not report never matches: a model rule cannot
     catch Safari, which reports no model. */
  assert.equal(fidelity.ruleMatches({ when: { model: '/Pixel/' } }, { platform: 'iOS' }), false);
  /* An unknown key never matches, so a typo cannot widen a rule to everyone. */
  assert.equal(fidelity.ruleMatches({ when: { modle: 'Pixel 6' } }, pixel), false);
  assert.equal(fidelity.ruleMatches({ when: { maxDeviceMemory: 4 } }, { deviceMemory: 8 }), false);
  assert.equal(fidelity.ruleMatches({ when: { platform: ['Windows', 'Linux'] } }, { platform: 'linux' }), true);
});

check('fidelity: auto sends a device that cannot afford live blur to lite', () => {
  const auto = (signals) => fidelity.resolveFidelity({ requested: 'auto', signals }).tier;
  assert.equal(auto({ gpu: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0)), SwiftShader driver)' }), 'lite');
  assert.equal(auto({ gpu: 'llvmpipe (LLVM 15.0.7, 256 bits)' }), 'lite');
  assert.equal(auto({ saveData: true }), 'lite');
  assert.equal(auto({ deviceMemory: 2 }), 'lite');
  assert.equal(auto({ mobile: true, cores: 4 }), 'lite');
  assert.equal(auto({ gpu: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M2 Pro)', deviceMemory: 8, cores: 12 }), 'full');
  assert.equal(auto({ gpu: 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)' }), 'full');
});

check('fidelity: accessibility settings resolve every request to baseline', () => {
  for (const requested of ['full', 'lite', 'auto']) {
    assert.equal(fidelity.resolveFidelity({ requested, signals: { reducedTransparency: true } }).tier, 'baseline');
    assert.equal(fidelity.resolveFidelity({ requested, signals: { forcedColors: true } }).tier, 'baseline');
    assert.equal(fidelity.resolveFidelity({ requested, effects: 'opaque' }).tier, 'baseline');
  }
});

check('fidelity: the stylesheet keeps every tier inside the layer it overrides', () => {
  const sheet = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/prismata-fidelity.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  /* No rule outside a layer: an unlayered tier rule would outrank every
     accessibility rule in prismata.css whatever its specificity. */
  let depth = 0; let i = 0; const top = [];
  while (i < sheet.length) {
    const open = sheet.indexOf('{', i);
    if (open < 0) break;
    if (depth === 0) top.push(sheet.slice(i, open).trim().split(/\s+/).slice(0, 2).join(' '));
    let d = 1; let j = open + 1;
    while (d) { if (sheet[j] === '{') d++; else if (sheet[j] === '}') d--; j++; }
    i = j;
  }
  for (const head of top) assert.ok(/^@layer prismata\.(reset|component)$|^@property /.test(head), `unlayered or misplaced block: ${head}`);
  /* Every tier selector is scoped by :where(), so it adds no specificity. */
  for (const m of sheet.matchAll(/\[data-prismata-fidelity=(full|lite)\]/g)) {
    assert.equal(sheet.slice(m.index - 7, m.index), ':where(', `an unscoped tier selector near ${sheet.slice(m.index, m.index + 60)}`);
  }
  /* Lite removes the live blur from every surface prismata.css blurs. */
  for (const surface of ['.pr-frost', '.pr-resin', '.pr-dock', '.pr-table-scroll', '.pr-frost-haze', '.pr-dialog', '.pr-mirage', 'button', '.pr-choice', '.pr-group']) {
    assert.ok(sheet.includes(surface), `prismata-fidelity.css does not handle ${surface}`);
  }
});

check('fidelity: BEND direction, falloff and sRGB filter interpolation', () => {
  assert.ok(Array.isArray(fidelity.BEND.resin) && fidelity.BEND.resin.length === 7);
  assert.ok(Array.isArray(fidelity.BEND.frost) && fidelity.BEND.frost.length === 7);
  const edge = fidelity.bendAt(150, 1, { width: 300, height: 300, radius: 26, material: 'resin' });
  assert.ok(edge.dy > 10 && Math.abs(edge.dx) < 1e-6);
  assert.deepEqual(fidelity.bendAt(150, 150, { width: 300, height: 300, radius: 26, material: 'resin' }), { dx: 0, dy: 0 });
  const source = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/core/fidelity.js'), 'utf8');
  assert.ok(/color-interpolation-filters', 'sRGB'/.test(source), 'the bend filter must interpolate in sRGB or the map is re-encoded');
});

check('fidelity: bend SVG filter stages, accessibility guards, and full-without-extras parity', () => {
  const source = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/core/fidelity.js'), 'utf8');
  assert.ok(!/LENS|lensMap|lensSupported|data-pr-lens|--pr-lens/.test(source), 'old lens symbols must be removed');
  assert.ok(/`blur\(\$\{blur\}px\) url\(#\$\{id\}\)`/.test(source) && /setProperty\('--pr-bend'/.test(source), '--pr-bend must place blur() before url()');

  const sheet = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8');
  const bendIdx = sheet.indexOf('[data-pr-bend][data-pr-bend]');
  const ovBendIdx = sheet.indexOf('.pr-dialog[data-pr-overlay-bend][data-pr-overlay-bend]::backdrop');
  const opaqueIdx = sheet.indexOf('[data-effects=opaque] [data-pr-bend][data-pr-bend]');
  const rtIdx = sheet.indexOf('@media (prefers-reduced-transparency:reduce)', bendIdx);
  const fcIdx = sheet.indexOf('@media (forced-colors:active)', bendIdx);
  assert.ok(!sheet.includes('[data-pr-bend][data-pr-bend]:is('), '[data-pr-bend] rules must use :where() so live a11y/lite overrides win on specificity');
  assert.ok(sheet.includes(':where(.pr-overlay,.pr-mirage)[data-pr-bend][data-pr-bend]::before'), 'overlay [data-pr-bend] rule must wrap overlay selector in :where()');
  assert.ok(bendIdx > 0 && ovBendIdx > bendIdx && opaqueIdx > ovBendIdx && rtIdx > opaqueIdx && fcIdx > rtIdx, 'a11y overrides must follow [data-pr-bend] and overlay bend rules');
  assert.ok(/setProperty\('--pr-overlay-bend',\s*val\)/.test(source) || /setProperty\('--pr-overlay-bend'/.test(source), 'dialog backdrop bend must set --pr-overlay-bend');

  /* Minimal DOM harness to inspect the generated SVG <filter> and verify
     accessibility settings + lite + baseline vs full-without-extras parity. */
  const makeEl = (tag = 'div', attrs = {}, box = { left: 10, top: 10, right: 170, bottom: 54, width: 160, height: 44 }, classes = [], beforeFilter = null) => {
    const children = [];
    const attrMap = new Map(Object.entries(attrs));
    const styleMap = new Map();
    const el = {
      tagName: tag.toUpperCase(),
      nodeType: 1,
      isConnected: true,
      attributes: attrMap,
      style: {
        cssText: '',
        setProperty: (k, v) => styleMap.set(k, String(v)),
        getPropertyValue: (k) => styleMap.get(k) || '',
        removeProperty: (k) => styleMap.delete(k),
      },
      children,
      parentElement: null,
      setAttribute: (k, v) => attrMap.set(k, String(v)),
      getAttribute: (k) => (attrMap.has(k) ? attrMap.get(k) : null),
      hasAttribute: (k) => attrMap.has(k),
      removeAttribute: (k) => attrMap.delete(k),
      appendChild: (c) => { c.parentElement = el; children.push(c); return c; },
      matches: (sel) => classes.some((c) => sel.includes(c)) || (tag === 'button' && sel.includes('button')),
      closest: (sel) => {
        let cur = el;
        const m = /^\[([^=\]]+)(?:=([^\]]+))?\]$/.exec(sel);
        while (cur) {
          if (m) {
            const v = cur.getAttribute(m[1]);
            if (v !== null && (!m[2] || v === m[2])) return cur;
          }
          cur = cur.parentElement;
        }
        return null;
      },
      querySelectorAll: (sel) => {
        const out = [];
        const walk = (node) => {
          for (const c of node.children) {
            if (c.nodeType === 1 && c.matches(sel)) out.push(c);
            walk(c);
          }
        };
        walk(el);
        return out;
      },
      getBoundingClientRect: () => box,
      addEventListener: () => {},
      removeEventListener: () => {},
      _classes: classes,
      _beforeFilter: beforeFilter,
    };
    return el;
  };

  const createdFilters = [];
  const docEl = makeEl('html', { 'data-prismata-mode': 'light' });
  const body = makeEl('body');
  docEl.appendChild(body);
  const btn = makeEl('button', {}, { left: 20, top: 20, right: 150, bottom: 64, width: 130, height: 44 }, ['.pr-button', 'button']);
  const panel = makeEl('div', {}, { left: 20, top: 100, right: 320, bottom: 240, width: 300, height: 140 }, ['.pr-frost'], 'blur(40px)');
  panel.appendChild(btn);
  body.appendChild(panel);

  const vm = require('node:vm');
  const runHarness = (modeAttrs, mediaFlags, enhanceOpts) => {
    createdFilters.length = 0;
    btn.removeAttribute('data-pr-bend'); btn.removeAttribute('data-pr-light'); btn.style.removeProperty('--pr-bend');
    panel.removeAttribute('data-pr-bend'); panel.removeAttribute('data-pr-light'); panel.style.removeProperty('--pr-bend');
    for (const k of ['data-prismata-fidelity', 'data-effects']) docEl.removeAttribute(k);
    for (const [k, v] of Object.entries(modeAttrs)) docEl.setAttribute(k, v);

    const ctx = {
      document: {
        documentElement: docEl,
        body,
        createElement: () => ({
          width: 0, height: 0,
          getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: () => {} }),
          toDataURL: () => 'data:image/png;base64,AA==',
        }),
        createElementNS: (_ns, tag) => {
          const el = makeEl(tag);
          if (tag === 'filter') createdFilters.push(el);
          return el;
        },
        addEventListener: () => {},
        removeEventListener: () => {},
      },
      window: {
        CSS: { supports: () => true },
        innerWidth: 1440,
        innerHeight: 900,
        addEventListener: () => {},
        removeEventListener: () => {},
        matchMedia: (q) => ({
          matches: (mediaFlags.rt && q.includes('prefers-reduced-transparency'))
            || (mediaFlags.fc && q.includes('forced-colors')),
        }),
      },
      navigator: { userAgentData: { brands: [{ brand: 'Chromium' }] } },
      CSS: { supports: () => true },
      ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
      MutationObserver: class { observe() {} disconnect() {} },
      IntersectionObserver: class { constructor(cb) { this.cb = cb; } observe() {} unobserve() {} disconnect() {} },
      getComputedStyle: (el, pseudo) => ({
        content: pseudo === '::before' ? '""' : 'normal',
        display: 'block',
        backdropFilter: pseudo === '::before' ? (el._beforeFilter || 'none') : (el.tagName === 'BUTTON' ? 'blur(6px)' : 'none'),
        borderTopLeftRadius: '22px',
        getPropertyValue: (p) => (p === '--pr-frost-blur' ? '40px' : p === '--pr-resin-blur' ? '6px' : p === '--pr-frost-saturation' ? '125%' : p === '--pr-resin-saturation' ? '165%' : p === '--pr-glass-brightness' ? '1.06' : ''),
      }),
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => {},
      Element: function () {},
      Map, Set, Array, Object, Number, String, Math, Uint8ClampedArray, Uint32Array, Uint8Array, Float32Array, Int32Array,
    };
    ctx.globalThis = ctx;
    vm.runInNewContext(source, ctx);
    const stop = ctx.PrismataCore.fidelity.enhance(docEl, enhanceOpts);
    return {
      stop,
      btnBend: btn.getAttribute('data-pr-bend'),
      panelBend: panel.getAttribute('data-pr-bend'),
      btnProp: btn.style.getPropertyValue('--pr-bend'),
      panelProp: panel.style.getPropertyValue('--pr-bend'),
      btnLight: btn.getAttribute('data-pr-light'),
      filters: createdFilters.map((f) => ({
        id: f.getAttribute('id'),
        stages: f.children.map((c) => ({ tag: c.tagName, in: c.getAttribute('in'), in2: c.getAttribute('in2'), values: c.getAttribute('values'), scale: c.getAttribute('scale'), result: c.getAttribute('result') })),
      })),
    };
  };

  /* 1. baseline filter stages and order */
  const base = runHarness({}, {});
  assert.equal(base.btnBend, '');
  assert.equal(base.panelBend, '');
  assert.equal(base.btnLight, null);
  assert.match(base.btnProp, /^blur\(6px\) url\(#pr-bend-resin-/);
  assert.match(base.panelProp, /^blur\(40px\) url\(#pr-bend-frost-/);
  const s = base.filters[0].stages;
  assert.deepEqual(s.map((x) => x.tag.toLowerCase()), ['feimage', 'fecolormatrix', 'fedisplacementmap', 'fecolormatrix']);
  assert.equal(s[1].in, 'SourceGraphic');
  assert.equal(s[1].values, '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1');
  assert.equal(s[2].in, 'opaque');
  assert.equal(s[2].in2, 'map');
  assert.ok(s[3].values.includes('0.0300')); /* (1.06 - 1) / 2 */

  /* 2. accessibility settings prevent data-pr-bend */
  const opaque = runHarness({ 'data-effects': 'opaque' }, {});
  assert.equal(opaque.btnBend, null); assert.equal(opaque.panelBend, null);
  const rt = runHarness({}, { rt: true });
  assert.equal(rt.btnBend, null); assert.equal(rt.panelBend, null);
  const fc = runHarness({}, { fc: true });
  assert.equal(fc.btnBend, null); assert.equal(fc.panelBend, null);

  /* 3. full without extras equals baseline */
  const fullPlain = runHarness({ 'data-prismata-fidelity': 'full' }, {}, { dispersion: false, specular: false });
  assert.deepEqual(fullPlain.filters, base.filters);
  assert.equal(fullPlain.btnProp, base.btnProp);
  assert.equal(fullPlain.panelProp, base.panelProp);
  assert.equal(fullPlain.btnLight, null);
});

check('the shader manifest declares every uniform the shaders read', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '../packages/npm/assets/shaders/manifest.json'), 'utf8'));
  const dir = path.join(__dirname, '../packages/npm/assets/shaders');
  for (const file of fs.readdirSync(dir).filter((f) => /\.(frag|glsl)$/.test(f))) {
    for (const m of fs.readFileSync(path.join(dir, file), 'utf8').matchAll(/^\s*uniform\s+\w+\s+(u_\w+)/gm)) {
      assert.ok(manifest.uniforms[m[1]], `${file} reads ${m[1]}, which the manifest's uniform contract does not declare`);
    }
  }
});

/* ---------------------------------------------------- generated palettes */

const paletteGen = require('../packages/npm/assets/core/palette.js');
const resolver = require('../packages/npm/assets/prismata.js');
const flat = require('../packages/npm/tokens/prismata.json');

check('palettes: any brand colour yields a palette that clears every floor', () => {
  /* A seeded walk, so a failure reproduces. */
  let x = 20261128; const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  const hex = () => '#' + Math.floor(rnd() * 0xffffff).toString(16).padStart(6, '0');
  for (let i = 0; i < 400; i++) {
    const p = paletteGen.generatePalette({ seed: hex(), companion: i % 2 ? hex() : undefined, tint: rnd() });
    assert.ok(p.checks.every((c) => c.pass));
    for (const mode of ['light', 'dark']) {
      for (const role of Object.keys(flat.palettes.prism.modes[mode])) assert.ok(p.modes[mode][role], `${mode} lacks ${role}`);
      for (const role of ['secondary', 'onSecondary', 'secondarySoft', 'onSecondarySoft']) assert.ok(p.modes[mode][role], `${mode} lacks ${role}`);
      const [sec, pri] = [p.modes[mode].secondary, p.modes[mode].primary].map((h) => paletteGen.rgbToOklch(h)[1]);
      assert.ok(sec <= pri + 0.003, `${p.seed} ${mode}: secondary chroma ${sec.toFixed(3)} above primary ${pri.toFixed(3)}`);
    }
  }
});

check('palettes: the floors agree with the eight authored palettes', () => {
  for (const [name, p] of Object.entries(flat.palettes)) {
    const failed = paletteGen.checkPalette(p).filter((c) => !c.pass);
    assert.equal(failed.length, 0, `${name}: ${failed.map((c) => `${c.mode} ${c.role} ${c.ratio}`).join(', ')}`);
  }
});

/* Every authored palette carries a second action pair. Its colours are the Sketch
   baseline's (R-33), and `tools/check-record.mjs` holds core to them. The older limits on it,
   never more saturated than the primary and 0.08 away from it, are not the baseline's
   (R-59). The cap still holds for a palette generated from a brand colour, above. */
check('palettes: every authored palette carries a second action pair that reaches the resolver', () => {
  for (const [name, p] of Object.entries(flat.palettes)) {
    for (const mode of ['light', 'dark']) {
      const m = p.modes[mode];
      for (const role of ['secondary', 'onSecondary', 'secondarySoft', 'onSecondarySoft']) {
        assert.match(m[role] || '', /^#[0-9a-f]{6}$/i, `${name} ${mode} lacks ${role}`);
      }
      const t = resolver.resolve({ palette: name }, mode);
      assert.equal(t['--pr-secondary'], m.secondary);
      assert.equal(t['--pr-on-secondary-soft'], m.onSecondarySoft);
      const audit = resolver.audit({ palette: name }, mode);
      for (const label of ['Secondary label / action', 'Secondary container']) {
        const row = audit.find((r) => r.label === label);
        assert.ok(row && row.ratio >= row.minimum, `${name} ${mode}: ${label} ${row?.ratio}`);
      }
    }
  }
});

/* Ruling 4 of 28 November 2026: the atmosphere styles and the tiers reach the
   native platforms through the recipes. Every non-default atmosphere style
   changes Plastic, lite takes the live blur off Frost, and the lens a native
   port builds is the one the web runtime builds. */
check('recipes: atmosphere styles and fidelity tiers are published as variants', () => {
  const recipes = require('../packages/npm/tokens/surface-recipes.json');
  const fidelity = require('../packages/npm/assets/core/fidelity.js');
  const byId = Object.fromEntries(recipes.surfaces.map((s) => [s.id, s]));
  for (const style of ['horizon', 'spotlight', 'mesh', 'still']) {
    const v = byId.plastic.variants.atmosphere[style];
    assert.ok(v && v.declarations['--pr-atmosphere-image'], `plastic has no ${style} atmosphere`);
  }
  const lite = byId.frost.variants.fidelity.lite.declarations;
  assert.equal(lite['backdrop-filter'], 'none');
  assert.match(lite['background-image'], /var\(--pr-atmosphere-image/);
  for (const s of recipes.surfaces) {
    for (const tier of ['lite', 'full']) {
      const rt = s.variants?.fidelity[tier]?.conditions?.['@media (prefers-reduced-transparency:reduce)'];
      if (rt) assert.equal(rt.declarations.background, 'var(--pr-surface)', `${s.id} ${tier} under reduced transparency`);
    }
  }
  assert.deepEqual(recipes.fidelity.baseline.bend, JSON.parse(JSON.stringify(fidelity.BEND)));
});

check('palettes: a grey brand gets neutral grounds, and the brand colour is kept as decoration', () => {
  const p = paletteGen.generatePalette({ seed: '#222222' });
  assert.equal(p.modes.light.canvas, '#F7F7F7');
  const strong = paletteGen.generatePalette({ seed: '#F5C84C' });
  /* A yellow too light for white ink keeps its identity in decorative. */
  assert.equal(strong.modes.light.decorative, '#F5C84C');
});

check('palettes: the resolver and preferences accept a generated palette in place of a name', () => {
  const p = paletteGen.generatePalette({ seed: '#00C2A8', name: 'Lagoon' });
  const t = resolver.resolve({ palette: p }, 'dark');
  assert.equal(t['--pr-primary'], p.modes.dark.primary);
  assert.equal(t['--pr-secondary'], p.modes.dark.secondary);
  assert.equal(resolver.resolve({ palette: 'cobalt' }, 'light')['--pr-primary'], flat.palettes.cobalt.modes.light.primary);
  /* Anything that is neither a name nor a complete entry is the default. */
  assert.equal(resolver.resolve({ palette: { modes: {} } }, 'light')['--pr-primary'], flat.palettes.prism.modes.light.primary);
  const n = preferences.normalisePreferences({ palette: p, atmosphereStyle: 'mesh' }, { ...flat.default, palettes: flat.palettes });
  assert.equal(n.palette, p);
  assert.equal(n.atmosphereStyle, 'mesh');
  assert.equal(preferences.normalisePreferences({ atmosphereStyle: 'confetti' }, flat.default).atmosphereStyle, undefined);
});

check('atmosphere styles: every style is a Plastic recipe in the stylesheet, and still is flat', () => {
  const css = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8');
  for (const style of preferences.ATMOSPHERE_STYLES.filter((s) => s !== 'aurora')) {
    assert.ok(css.includes(`[data-prismata-atmosphere=${style}]) :is(.pr-plastic,.pr-foundation)`), `no Plastic rule for ${style}`);
  }
  assert.ok(/\[data-prismata-atmosphere=still\]\)\{--pr-atmosphere-image:none\}/.test(css));
});

/* The version the library states is the version that was released.
 *
 * It was a literal in the token source, and stayed at 2.0.0 through 3.2.0:
 * `Prismata.version`, every exported theme's header and every generated token
 * banner said so. Nothing compared it with the package, so nothing noticed.
 */
check('the library states the version of the package it ships in', () => {
  const released = require('../packages/npm/package.json').version;
  const source = require('../packages/npm/tokens/prismata.tokens.json');
  const flat = require('../packages/npm/tokens/prismata.json');
  const prismata = require('../packages/npm/assets/prismata.js');
  assert.equal(source.$meta.version, released, 'the token source states another version; run the token build');
  assert.equal(flat.version, released, 'the generated tokens state another version; run the token build');
  assert.equal(prismata.version, released, 'Prismata.version is not the package version');
  assert.ok(prismata.exportCSS().startsWith(`/* Prismata ${released} `), 'an exported theme names another version');
  assert.equal(prismata.exportJSON().version, released, 'an exported JSON theme names another version');
});

/* A generated palette is accepted wherever a palette name is, exports
   included. `exportCSS` looked its name up among the authored palettes and
   threw. */
check('a generated palette can be exported', () => {
  const prismata = require('../packages/npm/assets/prismata.js');
  const palette = paletteGen.generatePalette({ seed: '#0B7A53', name: 'Fern' });
  const css = prismata.exportCSS({ palette });
  assert.ok(css.includes('· Fern\n'), 'the export does not name the generated palette');
  assert.ok(css.includes(`--pr-primary: ${palette.modes.light.primary};`), 'the export does not carry the generated primary');
  assert.equal(prismata.exportJSON({ palette }).configuration.palette.name, 'Fern');
});

/* The icon gallery is addressed from inside the package: its manifest like
   every other library-relative link in the specification, and the sprite from
   beside the manifest's folder, wherever the package was put. */
check('the icon gallery addresses its files relative to the package', () => {
  const page = fs.readFileSync(path.join(__dirname, '../packages/npm/docs/icons.md'), 'utf8');
  const manifest = /data-manifest="([^"]+)"/.exec(page);
  assert.ok(manifest, 'icons.md has no gallery manifest');
  assert.ok(fs.existsSync(path.join(__dirname, '../packages/npm/docs', manifest[1])), `icons.md addresses ${manifest[1]}, which is not in the package`);
  const script = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/icons.js'), 'utf8');
  assert.ok(!/['"`]\.\.\/assets\/icons\.svg/.test(script), 'icons.js addresses the sprite relative to the page');
});

/* IC-1 (Meridian, 19 December 2026): the sprite draws Prismata's own icons from the baseline's
   record, baseline/record/icons.json, each path 2px at every size; each is one original in the
   manifest, the file of the same name is the same drawing (no sourced one competes), and the Lucide files that draw the same
   thing under another name have left the set (IC-1.4). Lucide is drawn 24/22 about its centre,
   2px at every size (IC-1.5). */
/* A tap on a phone draws the browser's own highlight over a control, a box the baseline never draws:
   Prismata's press, dip and focus states are the feedback (Meridian, 22 December 2026). */
/* The web map (CONTRACT 15): a native control is a part, never the root, so it never holds children;
   .pr-button is only on an element that draws it; an overlay's scrim is ::backdrop; a numbered
   specimen is one repeating part. Prismata Svelte found each of these broken (22 December 2026). */
check('the web map places native controls, buttons, overlays and repeats as the web can draw them', () => {
  const m = require('../packages/npm/web/map.json');
  for (const [id, c] of Object.entries(m.components)) {
    assert.ok(!['input', 'textarea', 'select'].includes(c.element), `${id}: a native control is its root`);
    for (const [k, p] of Object.entries(c.parts)) {
      if (p.class && /\bpr-button\b/.test(p.class)) assert.ok(['button', 'a', 'input'].includes(p.element), `${id} ${k}: .pr-button on a <${p.element}>`);
      if (['input', 'textarea', 'select'].includes(p.element)) for (const [k2, q] of Object.entries(c.parts)) if (k2.startsWith(k + '/')) assert.ok(q.drawnBy, `${id} ${k2}: a child of the native ${p.element}`);
      assert.ok(!/ \d+(\/|$)/.test(k), `${id} ${k}: a numbered specimen, not one repeating part`);
    }
  }
  /* No interactive element inside another (Prismata Svelte, F-02): HTML cannot render it. */
  const I = new Set(['button', 'a', 'input', 'select', 'textarea', 'summary', 'details']);
  for (const [id, c] of Object.entries(m.components)) for (const [k, p] of Object.entries(c.parts)) {
    if (!I.has(p.element)) continue;
    const trail = k.split('/'), above = [c.element];
    for (let i = 1; i < trail.length; i++) { const q = c.parts[trail.slice(0, i).join('/')]; if (q && q.element) above.push(q.element); }
    assert.ok(!above.some((e) => I.has(e)), `${id} ${k}: a <${p.element}> inside a <${above.join('> <')}>`);
  }
  assert.equal(m.components.button.element, 'button');
  assert.equal(m.components.button.parts.Button.drawnBy, 'root');
  const d = m.components.dialog.parts;
  assert.equal(d.Overlay.pseudo, '::backdrop');
  assert.equal(d.Frame.element, 'dialog');
  assert.equal(m.components.tabs.parts.Tab.attrs.role, 'tab');
});

/* Prismata Svelte, F-07: a library never works out for itself which element a state's attribute goes on. */
check('the web map gives every state attribute an element that may carry it', () => {
  const m = require('../packages/npm/web/map.json'), native = new Set(['button', 'a', 'input', 'select', 'textarea', 'summary', 'details']);
  for (const [id, c] of Object.entries(m.components)) for (const [s, v] of Object.entries(c.states)) {
    const attrs = Object.keys(v).filter((a) => !['data-pr-state', 'live', 'trigger', 'on'].includes(a));
    assert.deepEqual(Object.keys(v.on || {}).sort(), attrs.sort(), `${id} ${s}: an attribute with no target, or a target with no attribute`);
    for (const [a, t] of Object.entries(v.on || {})) for (const k of [].concat(t)) {
      if (k === 'trigger') { assert.equal(a, 'aria-expanded', `${id} ${s}: ${a} on a trigger`); continue; }
      const el = k === 'root' ? c.element : c.parts[k] && c.parts[k].element;
      assert.ok(el, `${id} ${s}: ${a} goes on ${k}, which has no element`);
      if (['disabled', 'required', 'readonly', 'checked'].includes(a)) assert.ok(native.has(el), `${id} ${s}: ${a} on a <${el}>`);
    }
  }
  /* Prismata Angular, X-28 */
  for (const [id, c] of Object.entries(m.components)) {
    if (c.element === 'button') for (const [k, p] of Object.entries(c.parts)) assert.ok(!['div', 'label'].includes(p.element), `${id} ${k}: a <${p.element}> inside a <button>`);
    for (const [s, v] of Object.entries(c.states)) if (v['data-prismata-state'] === 'signal' && !['neutral', 'flat'].includes(s)) assert.ok(v['data-prismata-signal'], `${id} ${s}: a signal state that names no signal`);
  }
  assert.equal(m.components['app-bar'].element, 'header');
  /* Prismata Angular, X-55; Prismata Svelte, X-16 */
  for (const id of ['visually-hidden', 'skip-link']) assert.ok(!('hidden' in m.components[id].states.hidden), `${id}: the hidden attribute takes it from screen readers`);
  for (const [id, c] of Object.entries(m.components)) if (c.states.active) assert.notEqual(c.states.active.live, ':active', `${id}: an active state is not a press`);
  assert.equal(m.components['skip-link'].parts['Skip link'].element, 'a');
  const at = (id, s) => m.components[id].states[s].on;
  assert.deepEqual(at('checkbox', 'checked'), { 'data-prismata-state': 'Box/Shell', checked: 'Box/Shell' });
  assert.deepEqual(at('text-input', 'invalid'), { 'data-prismata-state': 'Shell', 'data-prismata-signal': 'Shell', 'aria-invalid': 'Shell/Well' });
  assert.deepEqual(at('menu', 'highlighted'), { 'data-prismata-state': 'Panel/Item', 'aria-selected': 'Panel/Item' });
  assert.deepEqual(at('table', 'selected-row'), { 'data-prismata-state': 'Frame/Fill/Row', 'aria-selected': 'Frame/Fill/Row' });
});

check('a tap draws no browser highlight over a control', () => {
  const css = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8');
  const rule = /:where\(([^)]*)\)\{-webkit-tap-highlight-color:transparent\}/.exec(css);
  assert.ok(rule, 'prismata.css does not clear -webkit-tap-highlight-color');
  for (const el of ['button', 'a', 'input', 'select', 'summary', 'label', '[role=button]', '[tabindex]']) assert.ok(rule[1].split(',').includes(el), `the tap highlight is not cleared on ${el}`);
});

check('the sprite draws the record\'s icons, 2px at every size, and Lucide follows', () => {
  const sprite = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/icons.svg'), 'utf8');
  const set = require('../baseline/record/icons.json');
  const manifest = require('../packages/npm/assets/icons/manifest.json');
  const drawn = (sym) => sym.replace(/ stroke-width="2" vector-effect="non-scaling-stroke"/g, '');
  for (const i of set.icons) for (const [id, d] of [[i.id, i.d], ...(i.s ? [[i.id + '-16', i.s]] : [])]) {
    const sym = new RegExp(`<symbol id="${id}"[^>]*>(.*?)</symbol>`).exec(sprite);
    assert.ok(sym, `the sprite has no ${id}`);
    assert.equal(drawn(sym[1]), d, `${id} is not the record's drawing`);
    for (const el of sym[1].match(/<(path|circle|rect)\b[^>]*>/g)) if (!/stroke="none"/.test(el)) assert.ok(/stroke-width="2"/.test(el) && /vector-effect="non-scaling-stroke"/.test(el), `${id}'s stroke scales with the icon`);
    assert.deepEqual(manifest.icons.filter((e) => e.id === id).map((e) => e.source), ['prismata'], `${id} is not one original in the manifest`);
    /* The file of the same name is ours, drawn as the symbol is, never a sourced one. */
    const file = path.join(__dirname, '../packages/npm/assets/icons', `${id}.svg`);
    assert.ok(fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes(`>${sym[1]}</svg>`), `${id}.svg is not the sprite's drawing: a sourced file competes with it`);
  }
  for (const id of ['x', 'circle-check', 'circle-help', 'circle-question-mark', 'alert-triangle', 'external-link', 'arrow-up-down', 'trending-up', 'rotate-ccw', 'ellipsis', 'wifi-off', 'volume-x', 'minimize', 'shopping-cart', 'shopping-bag', 'credit-card', 'pencil', 'sliders', 'bar-chart', 'user-round'])
    assert.ok(!fs.existsSync(path.join(__dirname, '../packages/npm/assets/icons', `${id}.svg`)), `Lucide's ${id} draws what one of ours draws and is still in the set`);
  for (const e of manifest.icons.filter((x) => x.source === 'lucide').slice(0, 50)) {
    const f = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/icons', `${e.id}.svg`), 'utf8');
    assert.ok(/viewBox="1 1 22 22"/.test(f), `Lucide's ${e.id} is not drawn 24/22 about its centre`);
    assert.ok(!/<(path|circle|rect|line|polyline|polygon|ellipse)\b(?![^>]*vector-effect="non-scaling-stroke")[^>]*>/.test(f.replace(/<[^>]*stroke="none"[^>]*>/g, '')), `Lucide's ${e.id} has a stroke that scales`);
  }
  const css = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8');
  assert.ok(/svg:has\(> use\[href\*="icons\.svg#"\]\) \{\s*overflow: visible;/.test(css), 'an icon svg clips a glyph that reaches past its box');
  assert.ok(/overflow: visible;[\s\S]*?margin: calc\(\(var\(--pr-icon-scale, 1\.5\) - 1\) \/ 2 \* 20px\);/.test(css), 'an icon svg gives its glyph no room (R-66)');
  // R-67 ("2A"): controls keep 44; a symbol well and a field holding the magnifier or calendar grow to their 1.5x glyph
  const tokens = JSON.parse(fs.readFileSync(path.join(__dirname, '../packages/npm/tokens/prismata.json'), 'utf8'));
  const icon = tokens.component.icon;
  assert.ok(!('control' in icon), 'an icon-only control size survives R-67, which keeps controls at 44');
  assert.ok(/inline-size:var\(--pr-symbol-well-size,36px\);/.test(css), 'the symbol well is not 36, as the boards draw it around its 1.5x glyph (R-67)');
  assert.ok(/\.pr-field-shell:has\(use:is\(\[href\$="#search"\], \[href\$="#eye"\], \[href\$="#eye-off"\], \[href\$="#minus"\], \[href\$="#plus"\]\)[^{]*\) :is\(input,select\) \{\s*min-height: var\(--pr-icon-field, 50px\);/.test(css), 'a field holding the magnifier, the eye or a stepper keeps a 44 well, where the boards draw 50 (R-67)');
  assert.ok(/\.pr-field-shell:has\(use\[href\$="#calendar"\][^{]*\) :is\(input,select\) \{\s*min-height: max\(var\(--pr-icon-field, 50px\), 52px\);/.test(css), 'a field holding the calendar is not the 52 the boards draw (R-67)');
});

/* The baseline lays a Haze pad 8pt inside a button group's plane (04
   button-group, Pad) and none in a strip of choices (04 segmented-control,
   05 tabs), so core's group drops its pad when it holds tabs or radios. */
check('a strip of choices is Resin alone, and a button group keeps its Haze pad', () => {
  const css = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/prismata.css'), 'utf8');
  assert.ok(/\.pr-group::before \{[^}]*background: var\(--pr-haze-fill\)/.test(css), 'the button group lost its pad');
  const strip = /\.pr-group:is\(\[role=tablist\], \[role=radiogroup\], :has\(> :is\(\[role=tab\], \[role=radio\]\)\)\)::before \{\s*display: none;/;
  assert.ok(strip.test(css), 'a tab strip or segmented control still draws the pad');
});

/* Task 14 (P-34 A): new code names say `overlay`, keeping `mirage*` working as
   deprecated aliases with identical resolved recipes, tokens, presets, and
   shader sources. */
check('Task 14: overlay code names match deprecated mirage aliases', () => {
  const prismata = require('../packages/npm/assets/prismata.js');
  const presets = require('../packages/npm/assets/core/presets.js');
  const recipesDoc = require('../packages/npm/tokens/surface-recipes.json');
  const manifest = require('../packages/npm/assets/shaders/manifest.json');

  // 1. Surface recipes: `overlay` (.pr-overlay) matches deprecated `mirage` (.pr-mirage)
  const byId = Object.fromEntries(recipesDoc.surfaces.map((s) => [s.id, s]));
  assert.ok(byId.overlay, 'surface-recipes.json is missing surface "overlay"');
  assert.ok(byId.mirage, 'surface-recipes.json must retain deprecated alias "mirage"');
  assert.equal(byId.overlay.selector, '.pr-overlay');
  assert.equal(byId.mirage.selector, '.pr-mirage');
  assert.deepEqual(byId.overlay.layers, byId.mirage.layers, 'overlay and mirage recipe layers differ');
  assert.deepEqual(byId.overlay.fallbacks, byId.mirage.fallbacks, 'overlay and mirage fallbacks differ');

  // 2. Token `--pr-overlay-dim` equals deprecated `--pr-mirage-fill`
  for (const palette of ['prism', 'ember', 'harbor', 'graphite']) {
    for (const mode of ['light', 'dark']) {
      const resolved = prismata.resolve({ palette }, mode);
      assert.ok(resolved['--pr-overlay-dim'], `${palette} ${mode}: missing --pr-overlay-dim`);
      assert.equal(resolved['--pr-overlay-dim'], resolved['--pr-mirage-fill'], `${palette} ${mode}: --pr-overlay-dim !== --pr-mirage-fill`);
    }
  }

  // 3. Motion presets: `overlay` / `overlay-out` match `mirage` / `mirage-out`
  for (const name of ['overlay', 'overlay-out', 'mirage', 'mirage-out']) {
    assert.ok(presets.PRESETS.includes(name), `presets.PRESETS missing "${name}"`);
  }
  assert.equal(presets.DURATION_ROLE.overlay, presets.DURATION_ROLE.mirage);
  assert.equal(presets.DURATION_ROLE['overlay-out'], presets.DURATION_ROLE['mirage-out']);
  assert.ok(presets.EXITING.has('overlay-out') && presets.EXITING.has('mirage-out'));
  for (const from of ['left', 'right', 'top', 'bottom']) {
    for (const softFlow of [false, true]) {
      const opts = { travel: 24, depth: 50, from, softFlow };
      assert.deepEqual(presets.presetKeyframes('overlay', opts), presets.presetKeyframes('mirage', opts), `overlay !== mirage (${from}, soft=${softFlow})`);
      assert.deepEqual(presets.presetKeyframes('overlay-out', opts), presets.presetKeyframes('mirage-out', opts), `overlay-out !== mirage-out (${from}, soft=${softFlow})`);
    }
  }

  // 4. CSS / fidelity / motion runtime include `.pr-overlay` alongside `.pr-mirage`
  for (const rel of [
    '../packages/npm/assets/prismata.css',
    '../packages/npm/assets/prismata-fidelity.css',
    '../packages/npm/assets/motion.css',
    '../packages/npm/assets/core/fidelity.js',
  ]) {
    const src = fs.readFileSync(path.join(__dirname, rel), 'utf8');
    assert.ok(src.includes('.pr-overlay'), `${rel} does not include .pr-overlay`);
    assert.ok(src.includes('.pr-mirage'), `${rel} must retain .pr-mirage`);
  }
  const motionSrc = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/motion.js'), 'utf8');
  assert.ok(/overlay\s*:/.test(motionSrc) && /'overlay-out'\s*:/.test(motionSrc), 'motion.js missing overlay/overlay-out durationNames');

  // 5. Shaders: `overlay-flow` and deprecated `mirage-flow`
  const overlayShader = manifest.shaders.find((s) => s.id === 'overlay-flow');
  const mirageShader = manifest.shaders.find((s) => s.id === 'mirage-flow');
  assert.ok(overlayShader, 'shaders/manifest.json missing overlay-flow');
  assert.ok(mirageShader && mirageShader.deprecated === true, 'shaders/manifest.json must keep mirage-flow marked deprecated');
  const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
  const overlayFrag = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/shaders', overlayShader.file), 'utf8');
  const mirageFrag = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/shaders', mirageShader.file), 'utf8');
  assert.equal(stripComments(overlayFrag), stripComments(mirageFrag), 'overlay-flow.frag and mirage-flow.frag bodies differ');

  // 6. Type definitions document new names and deprecate old ones
  const presetsDts = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/core/presets.d.ts'), 'utf8');
  assert.ok(presetsDts.includes("'overlay'") && presetsDts.includes("'overlay-out'"), 'presets.d.ts missing overlay preset types');
  assert.ok(/@deprecated[\s\S]*mirage/.test(presetsDts), 'presets.d.ts must mark mirage* @deprecated');
  const prismataDts = fs.readFileSync(path.join(__dirname, '../packages/npm/assets/prismata.d.ts'), 'utf8');
  assert.ok(prismataDts.includes('--pr-overlay-dim'), 'prismata.d.ts missing --pr-overlay-dim');
  assert.ok(/@deprecated[\s\S]*--pr-mirage-fill/.test(prismataDts), 'prismata.d.ts must mark --pr-mirage-fill @deprecated');
});

/* Task 4: the portable state artifact is an export, and the family lookup is part of the headless core. */
check('the state families and their lookup are exported by core/state, and ./states ships the artifact', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'packages/npm/package.json'), 'utf8'));
  assert.equal(pkg.exports['./states'], './tokens/states.json');
  assert.equal(state.STATE_FAMILIES.length, 10);
  assert.equal(typeof state.stateFamilyFor, 'function');
  const dts = fs.readFileSync(path.join(__dirname, '..', 'packages/npm/assets/core/state.d.ts'), 'utf8');
  for (const name of ['STATE_FAMILIES', 'STATE_NAME_DEFAULTS', 'COMPONENT_STATE_OVERRIDES', 'stateFamilyFor']) {
    assert.ok(dts.includes(name), `${name} is typed`);
  }
});

/* -------------------------------------------------------------- report */

const failures = results.filter((r) => r.status === 'fail');
console.log(JSON.stringify({
  suite: 'headless core contracts',
  checks: results.length,
  failures: failures.map((f) => ({ name: f.name, detail: f.detail })),
}, null, 2));
if (failures.length) process.exit(1);
