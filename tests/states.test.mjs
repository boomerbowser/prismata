/* Stage 3 (states and neumorphism): the neutral state inputs are data in the record, and reach the tokens. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { toTokenSource } from '../generators/values.mjs';
import { stateDistance, expectedState } from '../tools/check-record.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');
const json = (file) => JSON.parse(read(file));
const values = json('baseline/record/values.json');
const seed = json('baseline/record/seed.json');
const readdirCatalogue = () => readdirSync(resolve(ROOT, 'packages/npm/tokens/catalogue')).filter((f) => f.endsWith('.json')).flatMap((f) => json(`packages/npm/tokens/catalogue/${f}`).components || []);
const published = () => json('packages/npm/tokens/prismata.tokens.json');
const flat = () => json('packages/npm/tokens/prismata.json');

test('control.states carries hover, pressed and loading as the seed draws them', () => {
  const { states } = values.control;
  for (const name of ['hover', 'pressed', 'loading']) {
    /* R-7: the record also states each loading track's confirmed milliseconds
       (Stage 4), which the seed names only by token; nothing else differs. */
    const withoutMs = (x) => JSON.parse(JSON.stringify(x, (k, v) => (k === 'ms' ? undefined : v)));
    assert.deepEqual(withoutMs(states[name]), seed.control.states[name], name);
    assert.ok(states[name].elevation.add.light.length && states[name].elevation.add.dark.length, name);
  }
  assert.equal(states.hover.translateY, -1);
  assert.equal(states.hover.lightOpacity, 1);
  assert.equal(states.hover.elevation.inner.alphaScale, 1.2);
  assert.equal(states.pressed.translateY, 2);
  assert.equal(states.pressed.lightOpacity, 0.4);
  assert.equal(states.pressed.padSqueeze, 1);
  assert.equal(states.loading.lightOpacity, 0.5);
  assert.deepEqual(states.hover.convex, seed.control.states.hover.convex);
  for (const key of ['angle', 'light', 'dark']) assert.ok(key in states.hover.face, `face.${key}`);
  assert.ok(states.hover.face.dark.stops.some((s) => s.toward === 'black'), 'a toward-black mix is kept');
  assert.equal(states.loading.progress.frames[0], 0);
  assert.equal(states.loading.progress.inkTrackAlpha, 0.28);
  assert.ok(states.loading.transitions.enter.tracks.length === 3 && states.loading.transitions.exit.tracks.length === 3);
});

test('control.selectedTint is the primary-soft face tint, 85% in light and 100% in dark', () => {
  assert.equal(values.control.selectedTint.role, 'primary-soft');
  assert.deepEqual(values.control.selectedTint.alpha, { light: 0.85, dark: 1 });
});

test('control.darkProposals carries the five R-44 refinements with the neutral rule', () => {
  const q = values.control.darkProposals;
  assert.equal(q.q9.boost, 1.6);
  assert.deepEqual(q.q9.palettes.filter((p) => p !== 'prism'), ['graphite', 'fog']);
  assert.equal(q.q9.neutralRule.chromaMax, 0.03);
  assert.equal(q.q9.neutralRule.space, 'oklch');
  assert.deepEqual(q.q10.lift, { rgb: [255, 255, 255], alpha: 0.07 });
  assert.deepEqual(q.q11.lit, { role: 'decorative', toward: 'white', amount: 0.25 });
  assert.deepEqual(q.q13.bone, { role: 'text', amount: 0.12 });
  assert.equal(q.q13.sweep.length, 5);
  assert.equal(q.q14.rim, 'danger-ink');
  assert.deepEqual(q.ruled, seed.darkProposals.ruled);
});

test('control.skeleton carries the 40% glint, light and dark, over 1200ms', () => {
  const s = values.control.skeleton;
  assert.equal(s.glint.width, 0.4);
  assert.equal(s.period, 1200);
  assert.deepEqual(s.glint.light.stops, seed.skeleton.glint.stops);
  assert.equal(s.glint.light.stops.length, 5);
  assert.deepEqual(s.glint.dark.stops, seed.darkProposals.q13.sweep);
  assert.deepEqual([s.bone.dark.role, s.bone.dark.toward, s.bone.dark.amount], ['surface-alt', 'text', 0.12]);
});

test('the progress bar has a still segment, 40% wide and centred', () => {
  assert.equal(values.component.progressBar.stillSegment.width.value, 0.4);
  assert.equal(values.component.progressBar.stillSegment.centre.value, 0.5);
});

test("Resin's inner light is kept as drawn", () => {
  assert.deepEqual(values.light.resinInnerLight, { x: 1, y: 1, blur: 1, lit: 0.72, shade: 0.28 });
});

test('the token source is the record, and publishes every neutral state input', () => {
  assert.equal(toTokenSource(values, json('packages/npm/package.json').version), read('packages/npm/tokens/prismata.tokens.json'));
  const t = published();
  assert.deepEqual(t.control.states.hover, values.control.states.hover);
  assert.deepEqual(t.control.darkProposals.q9, values.control.darkProposals.q9);
  assert.equal(t.component.progressBar.stillSegment.width.$value, 0.4);
  assert.deepEqual(t.light.resinInnerLight, values.light.resinInnerLight);
  const f = flat();
  for (const key of ['states', 'selectedTint', 'darkProposals', 'skeleton']) assert.deepEqual(f.control[key], values.control[key], `prismata.json control.${key}`);
  assert.deepEqual(f.component.progressBar.stillSegment, { width: 0.4, centre: 0.5 });
  assert.deepEqual(f.light.resinInnerLight, values.light.resinInnerLight);
});

test('every addition is in the change list with a ruling', () => {
  const { changes } = json('baseline/record/changes-from-3.2.2.json');
  for (const prefix of ['control.states.hover', 'control.states.pressed', 'control.states.loading', 'control.selectedTint', 'control.darkProposals', 'control.skeleton', 'light.resinInnerLight', 'component.progressBar']) {
    assert.ok(changes.some((c) => c.path.startsWith(prefix) && c.ruling && c.why), prefix);
  }
  const rulings = changes.filter((c) => c.path.startsWith('control.')).map((c) => c.ruling).join(' ');
  for (const r of ['R-3', 'R-6', 'R-8', 'R-11', 'R-12', 'R-13', 'R-31', 'R-39', 'R-44', 'R-50']) assert.ok(rulings.includes(r), r);
});


/* The dynamic state resolver: prismata.js turns the neutral recipes above into per-palette, per-mode, per-elevation state tokens. */
const core = createRequire(import.meta.url)('../packages/npm/assets/prismata.js');
const PALETTES = Object.keys(flat().palettes);
const MODES = ['light', 'dark'];
const STATES = ['default', 'hover', 'pressed', 'loading'];
const shadowList = (css) => css.split(/,(?![^(]*\))/).map((part) => {
  // an inner layer of a shell carries -1px spread: it starts under the 1px rim, at the outer edge
  const m = /^\s*(inset\s+)?(\S+)\s+(\S+)\s+(\S+)(?:\s+(-?[\d.]+px))?\s+rgba\(([^)]*)\)\s*$/.exec(part);
  assert.ok(m, `a shadow layer: ${part}`);
  const [r, g, b, a] = m[6].split(',').map(Number);
  return { inner: !!m[1], x: parseFloat(m[2]), y: parseFloat(m[3]), blur: parseFloat(m[4]), spread: m[5] ? parseFloat(m[5]) : 0, rgb: [r, g, b], alpha: a };
});
const geometry = (l) => [l.inner, l.x, l.y, l.blur].join('|');

test("every state value in the baseline's record is carried: 0 misses, 8 palettes x 2 modes", () => {
  const { misses, total, matched } = stateDistance();
  assert.deepEqual(misses.slice(0, 5), []);
  assert.equal(matched, total);
  assert.equal(total, 8 * 2 * 34, `${total} state values compared`); // 31, and HP-1's two hovered pads and finished step
});

test('state shadows are aligned: default, hover, pressed and loading share one geometry per index, padded with transparent twins', () => {
  for (const palette of PALETTES) for (const mode of MODES) for (const elevation of [60, 125, 150]) {
    const t = core.resolve({ palette, elevation }, mode);
    const lists = STATES.map((st) => shadowList(t[`--pr-button-${st}-shadow`]));
    const where = `${palette} ${mode} e${elevation}`;
    for (const list of lists) {
      assert.equal(list.length, lists[0].length, `${where}: equal length`);
      list.forEach((l, i) => assert.equal(geometry(l), geometry(lists[0][i]), `${where}: slot ${i}`));
    }
    lists.forEach((list, k) => {
      list.forEach((l, i) => {
        assert.ok(lists.some((o) => o[i].alpha > 0), `${where}: slot ${i} is drawn by some state`);
        if (l.alpha === 0) assert.ok(lists.some((o) => o[i].alpha > 0), `${where} ${STATES[k]}: a twin of slot ${i}`);
      });
    });
    // a state draws exactly the layers the record gives it, painted as Sketch paints them: Sketch
    // puts the record's last layer on top and CSS its first, so CSS lists them in reverse
    STATES.forEach((st, k) => {
      const S = values.control.states[st] || {};
      const record = seed.palettes[palette][mode];
      if (elevation !== 125) return;
      // an inner layer is written at 0.87 of its blur: Sketch draws radius R as sigma 0.435R (build.js)
      const want = expectedState(record, mode, S.elevation, 1).map((l) => (l.inner ? { ...l, blur: l.blur * 0.87 } : l));
      const drawn = lists[k].filter((l) => l.alpha > 0);
      assert.equal(drawn.length, want.length, `${where} ${st}: drawn layers`);
      for (const inner of [false, true]) {
        const order = (xs) => xs.filter((l) => l.inner === inner).map((l) => [l.x, l.y, l.blur].map((v) => Math.round(v * 100) / 100).join('|'));
        const wantOrder = want.filter((l) => l.inner === inner).map((l) => [l.x, l.y, l.blur].map((v) => Math.round(v * 100) / 100).join('|'));
        const gotOrder = order(drawn);
        assert.deepEqual(gotOrder.slice().sort(), wantOrder.slice().sort(), `${where} ${st}: ${inner ? 'inner' : 'outer'} layers`);
        if (palette === 'prism') {
          assert.deepEqual(gotOrder, wantOrder.slice().reverse(), `${where} ${st}: ${inner ? 'inner' : 'outer'} painting order`);
        }
      }
    });
  }
});

test('outer state shadows scale with the elevation setting, 60 to 150, and inner layers stay fixed', () => {
  for (const palette of ['prism', 'graphite']) for (const mode of MODES) {
    const lo = core.resolve({ palette, elevation: 60 }, mode), hi = core.resolve({ palette, elevation: 150 }, mode);
    for (const st of STATES) {
      const a = shadowList(lo[`--pr-button-${st}-shadow`]), b = shadowList(hi[`--pr-button-${st}-shadow`]);
      a.forEach((l, i) => {
        const h = b[i], tag = `${palette} ${mode} ${st} slot ${i}`;
        assert.equal(l.inner, h.inner, tag);
        assert.deepEqual(l.alpha, h.alpha, `${tag}: alpha does not scale`);
        if (l.inner) { assert.equal(l.x, h.x, tag); assert.equal(l.y, h.y, tag); assert.equal(l.blur, h.blur, tag); }
        else if (l.y !== 0 || l.blur !== 0 || l.x !== 0) {
          assert.ok(Math.abs(h.y / l.y - 2.5) < 0.02 || l.y === 0, `${tag}: y ${l.y} -> ${h.y}`);
          assert.ok(Math.abs(h.blur / l.blur - 2.5) < 0.02, `${tag}: blur ${l.blur} -> ${h.blur}`);
        }
      });
    }
    for (const part of ['face-shadow']) assert.equal(lo[`--pr-button-hover-${part}`], hi[`--pr-button-hover-${part}`], 'the face edges are inner layers: fixed');
    assert.equal(lo['--pr-button-hover-convex'], hi['--pr-button-hover-convex']);
    assert.equal(lo['--pr-button-pressed-offset'], hi['--pr-button-pressed-offset']);
  }
});

test('R-44 1A: dark Graphite, Fog and neutral generated palettes take the 1.6x boost, clamped at 1; nothing else does', () => {
  const alphas = (t, st) => shadowList(t[`--pr-button-${st}-shadow`]).map((l) => l.alpha);
  const prism = core.resolve({ palette: 'prism' }, 'dark');
  for (const palette of ['graphite', 'fog']) {
    const t = core.resolve({ palette }, 'dark');
    for (const st of ['hover', 'pressed']) assert.ok(alphas(t, st).some((a) => a >= 0.88), `${palette} ${st} is boosted`);
    for (const st of ['default', 'loading']) assert.deepEqual(alphas(t, st).filter(Boolean).every((a) => a <= 0.7), true, `${palette} ${st} is not`);
    assert.ok(alphas(t, 'hover').every((a) => a <= 1), 'clamped');
    assert.ok(alphas(t, 'hover').includes(1), 'the 0.85 inner light clamps at 1');
    assert.ok(alphas(core.resolve({ palette }, 'light'), 'hover').every((a) => a <= 1 && a !== 0.88), 'light is not boosted');
  }
  assert.ok(alphas(prism, 'hover').every((a) => a <= 1) && !alphas(prism, 'hover').some((a) => Math.abs(a - 0.88) < 0.001), 'Prism is not boosted');
  const grey = structuredClone(flat().palettes.graphite);
  for (const m of MODES) grey.modes[m].primary = m === 'light' ? '#808285' : '#c8cacd';
  const brand = structuredClone(flat().palettes.prism);
  const boosted = core.resolve({ palette: grey }, 'dark'), plain = core.resolve({ palette: brand }, 'dark');
  assert.ok(alphas(boosted, 'hover').some((a) => Math.abs(a - 0.88) < 0.001), 'a generated palette with light-primary chroma <= 0.03 is neutral');
  assert.ok(!alphas(plain, 'hover').some((a) => Math.abs(a - 0.88) < 0.001), 'a chromatic generated palette is not');
  assert.ok(!alphas(core.resolve({ palette: grey }, 'light'), 'hover').some((a) => Math.abs(a - 0.88) < 0.001), 'light is never boosted');
  assert.ok(alphas(boosted, 'default').every((a) => a <= 0.6) && alphas(boosted, 'loading').every((a) => a <= 0.7), 'default and loading are never boosted');
});

test('R-44 2A to 5A and the stage 3 colour tokens follow the mode', () => {
  const l = core.resolve({ palette: 'ion' }, 'light'), d = core.resolve({ palette: 'ion' }, 'dark');
  assert.equal(l['--pr-quiet-dark-wash'], 'transparent');
  assert.equal(d['--pr-quiet-dark-wash'], 'rgba(255, 255, 255, 0.07)');
  assert.equal(l['--pr-resin-inner-light'], 'rgb(255, 255, 255)');
  assert.notEqual(d['--pr-resin-inner-light'], 'rgb(255, 255, 255)');
  assert.equal(l['--pr-button-danger-hover-rim'], 'initial');
  assert.equal(d['--pr-button-danger-hover-rim'], flat().status.dark.danger.ink);
  assert.ok(/, 0\.85\)$/.test(l['--pr-selected-tint']) && /, 1\)$/.test(d['--pr-selected-tint']));
  assert.equal(l['--pr-skeleton-bone'], flat().palettes.ion.modes.light.surfaceAlt);
  assert.notEqual(d['--pr-skeleton-bone'], flat().palettes.ion.modes.dark.surfaceAlt);
  assert.notEqual(l['--pr-skeleton-glint'], d['--pr-skeleton-glint']);
  assert.equal(core.resolve({}, 'light')['--pr-progress-still-width'], '40%');
  assert.equal(core.resolve({}, 'light')['--pr-progress-still-left'], '30%');
});

test('prismata.js stays a standalone browser script and every state token is documented in prismata.d.ts', () => {
  const source = read('packages/npm/assets/prismata.js');
  const context = { window: { PRISMATA_TOKENS: flat() }, console };
  context.globalThis = context.window;
  vm.runInNewContext(source, context);
  const browser = context.window.Prismata.resolve({ palette: 'graphite' }, 'dark');
  assert.equal(JSON.stringify(browser), JSON.stringify(core.resolve({ palette: 'graphite' }, 'dark')));
  const dts = read('packages/npm/assets/prismata.d.ts');
  const names = Object.keys(browser).filter((k) => /^--pr-(button-(default|hover|pressed|loading|danger)|resin-inner-light|shell-rim-light|state-quiet|quiet-dark-wash|selected-tint|skeleton|loading-ring|loading-(enter|exit)-|progress-still)/.test(k));
  assert.ok(names.length >= 30, `${names.length} state tokens`);
  for (const name of names) assert.ok(dts.includes(`'${name}'`), `${name} is in prismata.d.ts`);
});

/* Task 4 (P-38 A, P-40 A): the portable state artifact and the 1,008-state family lookup. */
const stateCore = createRequire(import.meta.url)('../packages/npm/assets/core/state.js');
const FAMILIES = ['rest', 'convex', 'dipped', 'held', 'quiet', 'signal', 'focus', 'lift', 'content', 'raised'];

test('STATE_FAMILIES lists the ten families, in the record\'s order', () => {
  assert.deepEqual([...stateCore.STATE_FAMILIES], FAMILIES);
  assert.deepEqual(Object.keys(seed.stateFamilies.families), FAMILIES);
});

test('stateFamilyFor reproduces every (component, state) pair of the record (1,008 catalogue states plus the 59 that 19A and HP-1 added)', () => {
  let n = 0;
  const wrong = [];
  for (const c of seed.stateMap) {
    for (const [name, family] of Object.entries(c.states)) {
      n += 1;
      const got = stateCore.stateFamilyFor(c.id, name);
      if (got !== family) wrong.push(`${c.id}.${name}: ${got} != ${family}`);
    }
  }
  assert.equal(n, seed.catalogueCounts.states + seed.catalogueCounts.addedStates);
  assert.equal(n, 1067);
  assert.deepEqual(wrong, []);
});

test('component overrides win over the name defaults', () => {
  const f = stateCore.stateFamilyFor;
  assert.equal(f('tour', 'active'), 'rest');
  assert.equal(f('onboarding-block', 'active'), 'dipped');
  assert.equal(f('dialog', 'open'), 'rest');
  assert.equal(f('select', 'open'), 'dipped');
  assert.equal(f('stepper', 'complete'), 'raised');
  assert.equal(f('pin-input', 'complete'), 'content');
  assert.equal(f('slider', 'dragging'), 'dipped');
  assert.equal(f('sortable-list', 'dragging'), 'lift');
  assert.equal(f('drawer', 'dragging'), 'content');
});

test('general state names fall back to their family, whatever the component', () => {
  const f = stateCore.stateFamilyFor;
  assert.equal(f('no-such-component', 'hover'), 'convex');
  assert.equal(f('no-such-component', 'pressed'), 'dipped');
  assert.equal(f('no-such-component', 'loading'), 'held');
  assert.equal(f('no-such-component', 'disabled'), 'quiet');
  assert.equal(f('no-such-component', 'focus-visible'), 'focus');
  assert.equal(f('no-such-component', 'error'), 'signal');
  assert.equal(f('no-such-component', 'default'), 'rest');
  assert.equal(f('no-such-component', 'dragging'), 'lift');
  assert.equal(f(undefined, 'hover'), 'convex');
  assert.equal(f('button', 'never-heard-of-it'), 'content');
  assert.deepEqual(Object.keys(stateCore.STATE_NAME_DEFAULTS).length > 100, true);
  assert.ok(Object.values(stateCore.STATE_NAME_DEFAULTS).every((v) => FAMILIES.includes(v)));
  for (const [id, byState] of Object.entries(stateCore.COMPONENT_STATE_OVERRIDES)) {
    for (const family of Object.values(byState)) assert.ok(FAMILIES.includes(family), `${id}: ${family}`);
  }
});

test('tokens/states.json carries the record: families, 284 components, 1,067 states (1,008, 4 from 19A and 55 from HP-1), neutral recipes', () => {
  const doc = json('packages/npm/tokens/states.json');
  assert.deepEqual(doc.stateFamilies, seed.stateFamilies);
  assert.equal(doc.components.length, 284);
  assert.deepEqual(doc.components, seed.stateMap);
  assert.equal(doc.components.reduce((n, c) => n + Object.keys(c.states).length, 0), 1067);
  assert.deepEqual(doc.recipes.control.states, seed.control.states);
  assert.deepEqual(doc.recipes.control.selectedTint, seed.selectedTint);
  assert.deepEqual(doc.recipes.control.darkProposals, seed.darkProposals);
  assert.deepEqual(doc.recipes.skeleton, seed.skeleton);
  assert.deepEqual(doc.recipes.progressBar, seed.progressBar);
  assert.ok(doc.recipes.progressBar.stillSegment, 'the still segment is kept');
  assert.equal(JSON.stringify(doc).includes('generatedAt'), false, 'no timestamp');
});

test('tokens/states.json resolves default-elevation layers for 8 palettes x 2 modes', () => {
  const doc = json('packages/npm/tokens/states.json');
  const palettes = Object.keys(flat().palettes);
  assert.equal(palettes.length, 8);
  assert.deepEqual(Object.keys(doc.resolved).sort(), [...palettes].sort());
  for (const palette of palettes) {
    for (const mode of ['light', 'dark']) {
      const entry = doc.resolved[palette][mode];
      const t = core.resolve({ palette }, mode);
      for (const name of ['default', 'hover', 'pressed', 'loading']) {
        const s = entry[name];
        assert.equal(s.shadow, t[`--pr-button-${name}-shadow`], `${palette} ${mode} ${name} css`);
        assert.ok(s.layers.length >= 6, `${palette} ${mode} ${name} layers`);
        for (const l of s.layers) {
          assert.equal(typeof l.inset, 'boolean');
          assert.equal(l.rgba.length, 4);
          assert.ok(l.rgba.every((v) => Number.isFinite(v)));
          assert.ok(['x', 'y', 'blur', 'spread'].every((k) => Number.isFinite(l[k])));
        }
        assert.equal(s.offset, t[`--pr-button-${name}-offset`]);
        assert.equal(s.lightOpacity, Number(t[`--pr-button-${name}-light-opacity`]));
      }
      assert.equal(entry.hover.convex, t['--pr-button-hover-convex']);
      assert.equal(entry.hover.face, t['--pr-button-hover-face']);
      assert.equal(entry.hover.faceShadow, t['--pr-button-hover-face-shadow']);
      assert.deepEqual(entry.hover.pads, { primary: t['--pr-button-hover-primary'], secondary: t['--pr-button-hover-secondary'] });
      assert.equal(entry.stepDoneInk, t['--pr-step-done-ink']);
      assert.equal(entry.selectedTint, t['--pr-selected-tint']);
      assert.equal(entry.skeleton.bone, t['--pr-skeleton-bone']);
      assert.equal(entry.skeleton.glint, t['--pr-skeleton-glint']);
      assert.equal(entry.quietDarkWash, t['--pr-quiet-dark-wash']);
    }
  }
});

test('tokens/states.json is rebuilt identically by tools/build-states.cjs', () => {
  const before = read('packages/npm/tokens/states.json');
  const out = createRequire(import.meta.url)('../tools/build-states.cjs').build();
  assert.equal(JSON.stringify(out, null, 2) + '\n', before);
});

/* ---- Task 5: hover bulge, concave press, R-44 2A/3A (prismata.css, motion.css) ---- */

const cssRules = (file) => [...read(file).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => ({ selector: selector.trim().replace(/\s+/g, ' '), body: body.replace(/\s+/g, '') }))
  .filter(({ selector }) => !selector.startsWith('@'));
const pad = (selector, ...needles) => ({ selector, needles });
const ruleWith = (rules, selector, ...needles) => rules.find((r) => selector.test(r.selector) && needles.every((n) => r.body.includes(n)));
const COMPONENT = 'packages/npm/assets/prismata.css';

test('button hover lifts, takes the convex shell, and wears the hover shadow and light (P-39 A: bare button too)', () => {
  const rules = cssRules(COMPONENT);
  const hover = ruleWith(rules, /\.pr-button:hover:not\(:disabled\)/, 'transform:translateY(var(--pr-button-hover-offset', 'box-shadow:var(--pr-button-hover-shadow', 'background-image:var(--pr-button-hover-convex');
  assert.ok(hover, 'hover rule');
  assert.ok(!/\.pr-button-face/.test(hover.selector), 'the bare button needs no face for the dome');
  assert.ok(ruleWith(rules, /\.pr-button:hover:not\(:disabled\)::after/, 'background-position:40%0', 'opacity:var(--pr-button-hover-light-opacity'), 'sheen moves to 40% 0');
  assert.ok(ruleWith(rules, /\.pr-button:not\(:hover\):not\(:active\)|\.pr-button(?!.*:)/, 'box-shadow:var(--pr-button-default-shadow'), 'rest uses the aligned default shadow so the list interpolates');
});

test('.pr-button-face domes the shell: the size of the shell, above the pad, under the label, painted only while hovered or raised', () => {
  const rules = cssRules(COMPONENT);
  const face = ruleWith(rules, /^\.pr-button-face$/, 'display:inline-flex');
  assert.ok(face, 'face box');
  /* 02-mechanisms §5: "the same size as the shell". The span is not positioned,
     so its ::before is placed against the button, whatever its padding or width
     (tests/fidelity/states.mjs measures it). */
  assert.ok(!/position:/.test(face.body), 'the face span is not a containing block');
  const dome = ruleWith(rules, /^\.pr-button-face::before$/, 'z-index:-1', 'inset:calc(-1*var(--pr-button-face-border,1px))', 'background:var(--pr-button-hover-face)', 'box-shadow:var(--pr-button-hover-face-shadow)', 'opacity:0');
  assert.ok(dome, 'dome layer covers the shell and is hidden at rest');
  assert.ok(!/bleed/.test(read(COMPONENT)), 'no padding-dependent bleed');
  assert.ok(ruleWith(rules, /\.pr-button:hover:not\(:disabled\) \.pr-button-face::before/, 'opacity:1'), 'shown on hover');
  assert.ok(ruleWith(rules, /\[data-prismata-state=raised\] \.pr-button-face::before|\.pr-button\[data-prismata-state=raised\] \.pr-button-face::before/, 'opacity:1'), 'shown when raised');
});

test('pressed is concave: +2px, contact shadow, light at 40%, pad squeezed 1px, never lifted', () => {
  const rules = cssRules(COMPONENT);
  assert.ok(ruleWith(rules, /\.pr-button:active:not\(:disabled\)$/, 'transform:translateY(var(--pr-button-pressed-offset', 'box-shadow:var(--pr-button-pressed-shadow'), 'press');
  assert.ok(ruleWith(rules, /\.pr-button:active:not\(:disabled\)::after/, 'opacity:var(--pr-button-pressed-light-opacity'), 'light dims');
  assert.ok(ruleWith(rules, /\.pr-button:active:not\(:disabled\)::before/, 'inset:calc(var(--pr-haze-inset)-var(--pr-rim-width,1px)+var(--pr-button-pressed-pad-squeeze'), 'pad squeeze');
  assert.ok(!ruleWith(rules, /\.pr-button:active:not\(:disabled\) \.pr-button-face::before/, 'opacity:1'), 'the bulge goes while pressed');
  assert.ok(/^button\{transition[^}]*\}|button:active:not\(:disabled\)\{transform:translateY\(var\(--pr-button-pressed-offset/.test(read(COMPONENT).replace(/\s+/g, '')), 'the reset layer reads the token, not 1px');
  assert.ok(!/button:active:not\(:disabled\)\{transform:translateY\(1px\)\}/.test(read(COMPONENT)), 'no hardcoded 1px press');
});

test('R-44 2A and 3A: a 7% dark wash on quiet and danger, and a danger rim that survives hover in dark', () => {
  const rules = cssRules(COMPONENT);
  // the boards draw the wash as its own layer over the whole shell in every state, above the shell's
  // inner shadows ("Resting face lift", document 04): an inset layer at the head of each list
  assert.ok(ruleWith(rules, /^\.pr-button:is\(\.quiet,\.danger\)$/, '--pr-button-lift:inset000999pxvar(--pr-quiet-dark-wash,transparent)'), 'quiet and danger lift');
  for (const [st, list] of [['rest', 'default'], ['convex', 'hover'], ['dipped', 'pressed'], ['held', 'loading']])
    assert.ok(ruleWith(rules, new RegExp(`^\\.pr-button:is\\(\\.quiet,\\.danger\\)\\[data-prismata-state=${st}\\]$`), `box-shadow:var(--pr-button-lift),var(--pr-button-${list}-shadow`), `the lift kept: ${st}`);
  assert.ok(ruleWith(rules, /\.pr-button\.danger:hover:not\(:disabled\)$/, 'border-color:var(--pr-button-danger-hover-rim,var(--pr-danger-ink))'), 'danger rim on hover');
  assert.ok(ruleWith(rules, /\.pr-button\.danger:hover:not\(:disabled\) \.pr-button-face::after$/, 'border:1pxsolidvar(--pr-button-danger-hover-rim,transparent)'), 'the rim is drawn above the face, as Sketch draws it');
});

test('hover is drawn only where a pointer can hover, so a tap does not leave a button lifted', () => {
  const css = read(COMPONENT).replace(/\/\*[\s\S]*?\*\//g, '');
  const outside = css.replace(/@media\(hover:hover\)\s*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '');
  assert.ok(/@media\(hover:hover\)/.test(css), 'a hover media block');
  assert.ok(!/\.pr-button(\.[\w-]+)?:hover:not\(:disabled\)(::after| \.pr-button-face::before)?\s*\{/.test(outside), 'no hover rule outside it');
});

test('a group is one plane (D-26): segments never lift, travel or float; hover is the face and press the dip', () => {
  const rules = cssRules(COMPONENT);
  assert.ok(ruleWith(rules, /^\.pr-group > .*\.pr-button:is\(:hover,:active,\[aria-busy=true\]\):not\(:disabled\)$/, 'transform:none', 'box-shadow:none', 'background-image:none'), 'segments stay on the plane');
  assert.ok(ruleWith(rules, /^\.pr-group > .*\.pr-button:hover:not\(:active,\[aria-busy=true\],:disabled\)$/, 'background-image:var(--pr-button-hover-face)', 'box-shadow:var(--pr-button-hover-face-shadow)'), 'hover: the face on the segment');
  assert.ok(ruleWith(rules, /^\.pr-group > .*\.pr-button:active:not\(\[aria-busy=true\],:disabled\)$/, 'box-shadow:var(--pr-shadow-dipped)'), 'press: the dipped recipe');
});

test('motion.css leaves the button its travel, except under reduced motion; forced colours clears the shadows', () => {
  const motion = read('packages/npm/assets/motion.css');
  assert.ok(!/\.pr-button:hover:not\(:disabled\)\{transform:none\}/.test(motion.replace(/\s+/g, '')), 'hover transform:none removed');
  assert.ok(!/\.pr-button:active:not\(:disabled\)[^{]*\{transform:none\}/.test(motion.replace(/\s+/g, '')), 'active transform:none removed');
  assert.ok(/html\[data-motion=reduce\]button:hover,html\[data-motion=reduce\]button:active\{transform:none!important\}/.test(motion.replace(/\s+/g, '')), 'reduced motion still stills the buttons');
  assert.ok(/prefers-reduced-motion:reduce\)\{[^]*button:hover,button:active\{transform:none!important\}/.test(motion.replace(/\s+/g, '')));
  const forced = cssRules(COMPONENT).find((r) => /\.pr-button/.test(r.selector) && r.body.includes('box-shadow:none!important'));
  assert.ok(forced, 'forced-colors clears the neumorphic shadows and travel');
});

test('lite keeps the neumorphism: only backdrop blur is dropped for buttons', () => {
  const lite = cssRules('packages/npm/assets/prismata-fidelity.css').filter((r) => /fidelity=lite/.test(r.selector) && /pr-button|button/.test(r.selector));
  assert.ok(lite.length > 0);
  for (const r of lite) assert.ok(!/box-shadow|background-image|transform/.test(r.body), `${r.selector} must not remove state layers`);
});

/* ---- Task 6: held / loading, the growing slot, three-track transitions, R-12 and R-13 still frames ---- */

const LOADING = values.control.states.loading;
const trackOf = (list, part) => LOADING.transitions[list].tracks.find((t) => t.part === part);
const tokenOf = { spatial: '--pr-spatial', state: '--pr-state', press: '--pr-press', exit: '--pr-exit' };
const delayOf = (way, t) => `var(--pr-loading-${way}-${t.part}-delay,${t.delay}ms)`;
/* Each track's length is its own token, R-7's milliseconds, since Stage 4 doubled the small tokens. */
const durationOf = (way, t) => `var(--pr-loading-${way}-${t.part}-duration,${t.ms}ms)`;
const listItem = (property, t, way) => `${property} ${durationOf(way, t)} var(--pr-ease-${t.easing}) ${delayOf(way, t)}`;
const busy = /\.pr-button\[aria-busy=true\]/;

test('held: a busy button keeps the float, takes the shallow dip and half light, and does not read as disabled', () => {
  const rules = cssRules(COMPONENT);
  const held = ruleWith(rules, /\.pr-button\[aria-busy=true\]:not\(:disabled\)$/, 'box-shadow:var(--pr-button-loading-shadow', 'transform:translateY(var(--pr-button-loading-offset', 'background-image:none');
  assert.ok(held, 'held rule beats hover and press');
  assert.ok(!/opacity/.test(held.body), 'a busy button is not dimmed like a disabled one');
  assert.ok(ruleWith(rules, /\.pr-button\[aria-busy=true\]:not\(:disabled\)(:not\(\[aria-disabled=true\]\))?::after$/, 'opacity:var(--pr-button-loading-light-opacity', 'background-position:100%0'), 'light at 0.5, and hover does not slide it');
  assert.ok(ruleWith(rules, /\.pr-button\[aria-busy=true\]:not\(:disabled\)::before$/, 'inset:calc(var(--pr-haze-inset)-var(--pr-rim-width,1px))'), 'a press does not squeeze a held pad');
  assert.ok(ruleWith(rules, /\.pr-button\[aria-busy=true\]:not\(:disabled\)[^,]* \.pr-button-face::before$/, 'opacity:0'), 'no bulge while held');
  assert.ok(ruleWith(rules, /\.pr-button:is\(\.quiet,\.danger\)\[aria-busy=true\]/, 'box-shadow:var(--pr-button-lift),var(--pr-button-loading-shadow)'), 'quiet and danger keep their lift when held');
  assert.ok(rules.some((r) => /:focus-visible/.test(r.selector) && busy.test(r.selector) && r.body.includes('var(--pr-focus-ring)')), 'a busy button keeps its focus ring');
});

test('the growing slot: the ring and its gap (32px, R-63) open before the label; the button stays centred', () => {
  const rules = cssRules(COMPONENT);
  assert.equal(LOADING.progress.size + LOADING.progress.gap, 32);
  assert.equal(core.resolve({}, 'light')['--pr-loading-ring-slot'], '32px');
  assert.ok(ruleWith(rules, /\.pr-button:has\(> \.pr-loading-ring\)$/, 'display:inline-grid', 'grid-template-columns:var(--_slot,0px);', 'grid-template-rows:auto', 'grid-auto-flow:column', 'column-gap:0', 'justify-content:center'), 'one row: the slot column, then a column per child');
  assert.ok(ruleWith(rules, /\.pr-button\[aria-busy=true\]:has\(> \.pr-loading-ring\)$/, '--_slot:var(--pr-loading-ring-slot'), 'busy opens the slot');
  assert.ok(ruleWith(rules, /^\.pr-loading-ring$/, 'width:var(--pr-loading-ring-size', 'height:var(--pr-loading-ring-size', 'grid-column:1', 'opacity:0'), 'ring is in the slot, invisible at rest');
  assert.ok(ruleWith(rules, /:has\(> \.pr-loading-ring\) > :not\(\.pr-loading-ring\)$/, 'grid-row:1'), 'a glyph and a label share the row');
  assert.ok(ruleWith(rules, /> :not\(\.pr-loading-ring\) ~ :not\(\.pr-loading-ring\)$/, 'margin-inline-start:9px'), 'with the action\'s gap between them');
});

test('R-50: an icon-only loading control has no gap and a centred ring over the glyph', () => {
  const rules = cssRules(COMPONENT);
  const only = ruleWith(rules, /\.pr-button\.icon-only:has\(> \.pr-loading-ring\)$/, 'grid-template-columns:auto', 'column-gap:0');
  assert.ok(!rules.some((r) => /:only-child/.test(r.selector) && /pr-loading-ring/.test(r.selector)), 'a text label is not an element, so :only-child would shut the slot on every labelled button');
  assert.ok(only, 'ring alone');
  assert.ok(ruleWith(rules, /\.pr-button\.icon-only:has\(> \.pr-loading-ring\) > :not\(\.pr-loading-ring\)$/, 'grid-area:1/1'), 'the glyph shares the ring\'s cell, resting or held, so the button keeps its size');
  assert.ok(ruleWith(rules, /\.pr-button\.icon-only\[aria-busy=true\] > :not\(\.pr-loading-ring\)$/, 'opacity:0'), 'glyph yields to the ring');
  assert.ok(ruleWith(rules, /\.pr-button\.icon-only:has\(> \.pr-loading-ring\) > \.pr-loading-ring|\.pr-button\.icon-only > \.pr-loading-ring/, 'grid-area:1/1', 'justify-self:center'), 'centred');
});

test('three tracks: width, shape and ring each take the record\'s delay, duration and easing, entering and leaving', () => {
  const rules = cssRules(COMPONENT);
  const enter = ruleWith(rules, /\.pr-button\[aria-busy=true\]:has\(> \.pr-loading-ring\)$/, 'transition:');
  assert.ok(enter, 'enter list on the busy button');
  const exit = ruleWith(rules, /\.pr-button:has\(> \.pr-loading-ring\)$/, 'transition:');
  assert.ok(exit, 'exit list on the resting button that can load');
  const flat = (r) => r.body.replace(/\s+/g, '');
  const has = (r, s) => flat(r).includes(s.replace(/\s+/g, ''));
  assert.ok(has(enter, listItem('grid-template-columns', trackOf('enter', 'width'), 'enter')), 'enter width');
  assert.ok(has(enter, listItem('box-shadow', trackOf('enter', 'shape'), 'enter')), 'enter shape');
  assert.ok(has(exit, listItem('grid-template-columns', trackOf('exit', 'width'), 'exit')), 'exit width');
  assert.ok(has(exit, listItem('box-shadow', trackOf('exit', 'shape'), 'exit')), 'exit shape');
  const ring = (track, way) => `opacity ${durationOf(way, track)} var(--pr-ease-${track.easing}) ${delayOf(way, track)}`;
  assert.ok(ruleWith(rules, /^\.pr-loading-ring$/, ring(trackOf('exit', 'ring'), 'exit').replace(/\s+/g, '')), 'exit ring on the ring at rest');
  assert.ok(ruleWith(rules, /\.pr-button\[aria-busy=true\] > \.pr-loading-ring$/, 'opacity:1', ring(trackOf('enter', 'ring'), 'enter').replace(/\s+/g, '')), 'enter ring on the busy ring');
});

test('each track delay is a token from the record, timed like the durations: by motion speed, and none with reduced motion', () => {
  for (const way of ['enter', 'exit']) {
    for (const t of LOADING.transitions[way].tracks) {
      const name = `--pr-loading-${way}-${t.part}-delay`;
      assert.equal(core.resolve({}, 'light')[name], `${t.delay}ms`, name);
      assert.equal(core.resolve({ motionSpeed: 2 }, 'light')[name], `${t.delay / 2}ms`, `${name} at speed 2`);
      assert.equal(core.resolve({ reduceMotion: true }, 'dark')[name], '0ms', `${name} reduced`);
    }
  }
});

test('the ring: 16px, 2px stroke, one turn per 1200ms linear, inks on tinted pads', () => {
  const rules = cssRules(COMPONENT);
  assert.ok(ruleWith(rules, /^\.pr-loading-ring$/, 'border-radius:50%', 'var(--_arc'), 'drawn as a comet on a track');
  assert.ok(ruleWith(rules, /\.pr-button\[aria-busy=true\] > \.pr-loading-ring$/, 'animation:pr-loading-turnvar(--pr-flow)linearinfinite'), 'turns only while busy');
  assert.ok(ruleWith(rules, /\.pr-button\.primary/, '--_arc:var(--pr-loading-ring-primary-arc-ink)', '--_track:var(--pr-loading-ring-primary-track-ink)'), 'primary ink');
  assert.ok(ruleWith(rules, /\.pr-button\.secondary/, '--_arc:var(--pr-loading-ring-secondary-arc-ink)', '--_track:var(--pr-loading-ring-secondary-track-ink)'), 'secondary ink');
  assert.equal(LOADING.progress.inkTrackAlpha, 0.28);
});

test('R-12: reduced motion holds the ring still at its rest rotation; R-13: an indeterminate bar holds a centred 40% segment', () => {
  const css = read(COMPONENT).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '');
  assert.ok(/@media\(prefers-reduced-motion:reduce\)\{[^@]*\.pr-loading-ring\{animation:none;transform:rotate\(var\(--pr-loading-ring-still-rotation/.test(css), 'media query');
  assert.ok(/html\[data-motion=reduce\][^{]*\.pr-loading-ring\{animation:none;transform:rotate\(var\(--pr-loading-ring-still-rotation/.test(css), 'data-motion');
  const rules = cssRules(COMPONENT);
  assert.ok(ruleWith(rules, /^\.pr-progress$/, 'border-radius:999px', 'height:8px'), 'bar track');
  assert.ok(ruleWith(rules, /\.pr-progress\[role=progressbar\]:not\(\[aria-valuenow\]\)::before$/, 'animation:pr-progress-travel'), 'indeterminate travels');
  assert.ok(/prefers-reduced-motion:reduce\)\{[^@]*\.pr-progress\[role=progressbar\]:not\(\[aria-valuenow\]\)::before\{animation:none;left:var\(--pr-progress-still-left,30%\);width:var\(--pr-progress-still-width,40%\)/.test(css), 'still segment');
  assert.equal(values.component.progressBar.stillSegment.width.value, 0.4);
  assert.equal(values.component.progressBar.stillSegment.centre.value, 0.5);
});

/* ---- Task 7: selected tint, Stage 1 dark leftovers, [data-prismata-state], passive raised, dipped pressed ---- */

test('HP-1 in the docs: every hovered pad label is at 4.5:1 or more, and every family is listed', () => {
  const section = (file, name) => { const t = readFileSync(resolve(ROOT, 'packages/npm/docs', file), 'utf8'); const a = t.indexOf(`<!-- generated:${name} -->`), b = t.indexOf(`<!-- /generated:${name} -->`); assert.ok(a > -1 && b > a, `${file} has the ${name} section`); return t.slice(a, b); };
  const rows = section('accessibility.md', 'hover-contrast').split('\n').filter((l) => /^\| \w+, light \|/.test(l));
  assert.equal(rows.length, 8, 'one row for each palette');
  for (const row of rows) for (const m of row.matchAll(/(\d+\.\d+):1/g)) assert.ok(Number(m[1]) >= 4.5, `${row}: under 4.5:1`);
  const H = JSON.parse(readFileSync(resolve(ROOT, 'baseline/record/seed.json'), 'utf8')).pointerStates.hover, listed = section('components.md', 'hover-components');
  for (const id of [...Object.values(H.families).flatMap((f) => f.ids), ...H.none.ids]) assert.ok(listed.includes(`\`${id}\``), `${id} is listed`);
});

test('R-48 19A and HP-1: the catalogue names every state the baseline draws for a component, in the record\'s order', () => {
  const catalogue = readdirCatalogue();
  assert.equal(catalogue.length, seed.stateMap.length);
  for (const entry of catalogue) assert.deepEqual(entry.states, Object.keys(seed.stateMap.find((c) => c.id === entry.id).states), entry.id);
  for (const id of ['button-group', 'copy-button', 'rating', 'file-input']) assert.ok(catalogue.find((c) => c.id === id).states.includes('pressed'), id);
});

const SELECTED = /\[aria-(pressed|selected|checked)=true\]|\[data-prismata-state=selected\]/;
test('the selected face (R-31, R-39): the dipped shell, and primary-soft at 85% light, 100% dark over the pad, under the label', () => {
  const rules = cssRules(COMPONENT);
  for (const mode of ['light', 'dark']) assert.equal(core.resolve({ palette: 'prism' }, mode)['--pr-selected-tint'].endsWith(`${values.control.selectedTint.alpha[mode]})`), true, mode);
  const shell = rules.find((r) => SELECTED.test(r.selector) && /button|pr-control/.test(r.selector) && !/::/.test(r.selector) && r.body.includes('box-shadow:var(--pr-button-pressed-shadow') && r.body.includes('transform:translateY(var(--pr-button-pressed-offset'));
  assert.ok(shell, 'a selected control is the pressed shell');
  const tint = rules.find((r) => SELECTED.test(r.selector) && /::before$/.test(r.selector) && r.body.includes('var(--pr-selected-tint)') && r.body.includes('var(--pr-haze-fill)'));
  assert.ok(tint, 'the tint lies over the pad');
  assert.ok(/:not\([^)]*\[data-swatch\],\.pr-swatch/.test(tint.selector), 'swatches take no tint (16A)');
  assert.ok(!rules.some((r) => SELECTED.test(r.selector) && /::before$/.test(r.selector) && r.body.includes('background:var(--pr-primary)')), 'no opaque primary fill on a selected face');
  assert.ok(ruleWith(rules, /:is\(\.pr-swatch,\[data-swatch\]\)/, 'box-shadow:var(--pr-shadow-dipped)', 'outline:2pxsolidvar(--pr-primary)'), 'a selected swatch dips and takes the 2px primary ring');
});

/* A placed pill takes the selected segment's fill and shadow from it, and the segment keeps its
   ink (D-37). So the pill has to be the paint that ink was chosen for: 4.0.0 gave the label
   on-primary-soft and left the pill on 3.x's primary, 1.1 to 2.9:1 across the palettes. */
test('the travelling pill is the selected segment it stands in for: dipped, under the selected tint (05 Navigation, 04 segmentedCell)', () => {
  const rules = cssRules(COMPONENT);
  const segment = rules.find((r) => r.selector.startsWith('.pr-dock :is(button:is([aria-pressed=true]') && r.body.includes('color:var(--pr-on-primary-soft)'));
  assert.ok(segment, 'the dock\'s selected segment');
  const pill = rules.find((r) => r.selector === '.pr-indicator.pill' && r.body.includes('--pr-pill-x'));
  assert.ok(pill, 'the pill');
  const paint = (rule, name) => rule.body.split(';').find((d) => d.startsWith(`${name}:`));
  for (const name of ['background', 'box-shadow']) assert.equal(paint(pill, name), paint(segment, name), `the pill's ${name}`);
  assert.ok(!rules.some((r) => /\.pr-indicator\.pill/.test(r.selector) && /var\(--pr-primary\)/.test(r.body)), 'no pill is the opaque primary');
});

test('the choice box (checkbox, radio, .pr-choice) as Sketch draws it: a Resin shell at rest, a dipped Haze well 3px in, the tint and an on-primary-soft mark when on', () => {
  const rules = cssRules(COMPONENT);
  assert.ok(ruleWith(rules, /^input:is\(\[type=checkbox\],\[type=radio\]\)$/, 'box-shadow:var(--pr-shadow-float)'), 'native box rests on the float');
  assert.ok(ruleWith(rules, /^\.pr-choice$/, 'box-shadow:var(--pr-shadow-float)'), 'class box rests on the float');
  const well = ruleWith(rules, /input:is\(\[type=checkbox\],\[type=radio\]\):not\(\[role=switch\]\)::before$/, 'background:var(--pr-haze-fill)', 'box-shadow:var(--pr-shadow-dipped)');
  assert.ok(well, 'native well');
  assert.ok(ruleWith(rules, /^\.pr-choice::before$/, 'background:var(--pr-haze-fill)', 'box-shadow:var(--pr-shadow-dipped)'), 'class well');
  for (const sel of [/input\[type=checkbox\]:not\(\[role=switch\]\):checked::after$/, /input\[type=checkbox\]:not\(\[role=switch\]\):indeterminate::after$/, /input\[type=radio\]:checked::after$/, /\.pr-choice:is\(\[aria-checked=true\],\[aria-checked=mixed\],\[aria-selected=true\]\)::before$/]) {
    assert.ok(ruleWith(rules, sel, 'var(--pr-selected-tint)'), `${sel} is tinted`);
  }
  assert.ok(ruleWith(rules, /input\[type=checkbox\]:not\(\[role=switch\]\):checked::after$/, 'color:var(--pr-on-primary-soft)'), 'check mark ink');
  assert.ok(ruleWith(rules, /input\[type=radio\]:checked::after$/, 'var(--pr-on-primary-soft)'), 'radio dot ink');
  const native = read(COMPONENT).replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/input\[type=checkbox\]:checked::after\s*\{[^}]*background:\s*var\(--pr-primary\)/.test(native), 'no opaque primary check');
});

test('Stage 1 dark leftovers: Resin\'s inner lights take --pr-resin-inner-light (R-44 4A); shells, fields and ranges rest on the record\'s float and dipped lists', () => {
  const css = read(COMPONENT).replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/:is\(\.pr-resin,\.pr-glass\)::after\{[^}]*rgba\(255,255,255/.test(css.replace(/\s+/g, '')), 'no white inner light on Resin');
  assert.ok(/:is\(\.pr-resin,\.pr-glass\)::after\{[^}]*color-mix\(insrgb,var\(--pr-resin-inner-light(,#fff)?\)72%,transparent\)[^}]*color-mix\(insrgb,var\(--pr-resin-inner-light(,#fff)?\)28%,transparent\)/.test(css.replace(/\s+/g, '')), 'lit 0.72 and shade 0.28 of the palette light');
  const rules = cssRules(COMPONENT);
  assert.ok(ruleWith(rules, /^\.pr-field-shell$/, 'box-shadow:var(--pr-shadow-float)'), 'the field shell rests on the float');
  assert.ok(!rules.some((r) => /^\.pr-field-shell$/.test(r.selector) && r.body.includes('--pr-control-edge')), 'no hand-written field shadow');
  assert.ok(ruleWith(rules, /^\.pr-field-shell :is\(input,select,textarea\)$/, 'box-shadow:var(--pr-shadow-dipped)'), 'the field is a dipped well at rest (9A)');
  assert.ok(ruleWith(rules, /^input\[type=range\]::-webkit-slider-runnable-track$/, 'box-shadow:var(--pr-shadow-dipped)'), 'the track is a dipped well');
  assert.ok(ruleWith(rules, /^input\[type=range\]::-webkit-slider-thumb$/, 'box-shadow:var(--pr-shadow-float)', 'border:1pxsolidvar(--pr-rim)'), 'the thumb is a Resin shell at rest');
  assert.ok(ruleWith(rules, /^input\[type=range\]::-moz-range-thumb$/, 'box-shadow:var(--pr-shadow-float)'), 'Firefox thumb');
});

test('P-40 A: [data-prismata-state] draws each family on any control, and raised is the face and a 1px lift at rest (R-35, R-51 2a)', () => {
  const rules = cssRules(COMPONENT);
  const st = (name, ...needles) => assert.ok(rules.some((r) => r.selector.includes(`[data-prismata-state=${name}]`) && needles.every((n) => r.body.includes(n))), `${name}: ${needles.join(' ')}`);
  st('rest', 'box-shadow:var(--pr-button-default-shadow');
  st('convex', 'box-shadow:var(--pr-button-hover-shadow', 'background-image:var(--pr-button-hover-convex', 'transform:translateY(var(--pr-button-hover-offset');
  st('dipped', 'box-shadow:var(--pr-button-pressed-shadow', 'transform:translateY(var(--pr-button-pressed-offset');
  st('selected', 'box-shadow:var(--pr-button-pressed-shadow');
  st('held', 'box-shadow:var(--pr-button-loading-shadow');
  st('quiet', 'opacity:var(--pr-state-quiet-opacity');
  assert.equal(core.resolve({}, 'light')['--pr-state-quiet-opacity'], String(seed.control.states.disabled.opacity));
  st('raised', 'transform:translateY(var(--pr-button-hover-offset,-1px))');
  st('lift', 'background:var(--pr-surface)', 'box-shadow:var(--pr-shadow-float)');
  st('focus', 'outline:var(--pr-focus-core-width', 'box-shadow:var(--pr-focus-ring'); // the component model's specimens (5A)
  assert.ok(rules.some((r) => r.selector.includes('[data-prismata-state=signal]') && r.selector.includes('::before') && r.body.includes('background:var(--_signal-surface)')), 'signal paints the pad');
  for (const s of ['success', 'attention', 'danger', 'info']) assert.ok(rules.some((r) => r.selector.includes(`[data-prismata-signal=${s}]`) && r.body.includes(`--pr-${s}-surface`) && r.body.includes(`--pr-${s}-ink`)), `signal ${s}`);
  assert.ok(rules.some((r) => r.selector.trim() === '.pr-overlay-arrow' && r.body.includes('var(--pr-overlay-arrow-size') && r.body.includes('rotate(45deg)')), 'the overlay arrow'); // the component model, overlays (5A)
  assert.ok(rules.some((r) => r.selector.includes('[aria-invalid=true]') && r.selector.includes('.pr-field-shell') && r.body.includes('inset0001.5pxvar(--_signal-ink,var(--pr-danger-ink))')), 'a field signal marks the well'); // the component model, inputs (5A)
  assert.ok(!rules.some((r) => r.selector.trim() === 'span.pr-field-shell' && r.body.includes('padding-inline-end:40px')), 'a shell without a badge keeps its rim all round');
  assert.ok(rules.some((r) => r.selector.trim() === '.pr-field-shell :is(input,select,textarea)' && r.body.includes('border-radius:calc(var(--pr-radius,28px)-7px)')), 'the field well takes the well radius (shape.wellRadius)');
  assert.ok(rules.some((r) => r.selector.trim() === '.pr-field-shell' && r.body.includes('border-radius:calc(var(--pr-radius,28px)-7px+var(--pr-field-rim,12px))')), 'the shell corner is the well corner and the rim');
  assert.ok(rules.some((r) => r.selector.includes('.pr-group >') && r.selector.includes('[data-prismata-state=dipped]') && r.body.includes('box-shadow:var(--pr-shadow-dipped)')), 'a held segment dips in its plane');
  assert.ok(rules.some((r) => r.selector.trim() === ':is(button,a).pr-button.icon-only' && r.body.includes('aspect-ratio:1') && /(^|;)padding:0/.test(r.body)), 'an icon-only control is round, and no padding pushes its glyph off centre');
  assert.ok(rules.some((r) => r.selector.trim() === '.pr-group[data-prismata-state=quiet]'), 'a quiet plane dims once');
  assert.ok(rules.some((r) => r.selector.trim() === 'input[type=checkbox][role=switch]:checked::after' && r.body.includes('background:var(--pr-surface)')), 'a switch that is on keeps its surface thumb (R-31)');
  assert.ok(rules.some((r) => r.selector.includes('input:is([type=checkbox],[type=radio])') && r.selector.includes('[data-prismata-state=focus]')), 'a native choice holds focus');
  assert.ok(rules.some((r) => r.selector.includes('[aria-invalid=true]') && r.selector.includes('[type=checkbox]') && r.body.includes('var(--pr-danger-ink)')), 'an invalid choice marks its well');
  assert.ok(rules.some((r) => r.selector.trim() === '.pr-field-shell[aria-busy=true] .pr-loading-ring' && r.body.includes('opacity:1')), 'a held field shows its ring');
  assert.ok(rules.some((r) => r.selector.includes('[readonly]') && r.selector.includes('.pr-field-shell') && r.body.includes('box-shadow:none')), 'a read-only well is flat');
  assert.ok(rules.some((r) => r.selector.includes('[aria-invalid=true]') && r.body.includes('color:var(--_signal-ink,var(--pr-danger-ink))')), 'a signal inks the value');
  assert.ok(rules.some((r) => r.selector.trim() === 'span.pr-field-shell:has(> .pr-indicator)' && r.body.includes('padding-inline-end:40px')), 'room for the badge when there is one');
  for (const s of ['success', 'attention', 'danger', 'info']) assert.ok(rules.some((r) => r.selector.trim() === `.pr-field-shell[data-prismata-signal=${s}]` && r.body.includes(`--pr-${s}-ink`)), `field signal ${s}`);
  assert.ok(rules.some((r) => r.selector.includes('[data-prismata-state=raised]') && r.body.includes('background-image:var(--pr-button-hover-face)')), 'a raised control without a face span still takes the face');
});

/* ---- Task 8: the skeleton's bone and one band across the group (R-8, R-44 5A) ---- */

test('the skeleton: bone fill, one 40% band across the whole group (02-mechanisms s10), and no band with reduced motion', () => {
  const S = values.control.skeleton;
  for (const mode of ['light', 'dark']) {
    const t = core.resolve({ palette: 'ion' }, mode);
    assert.equal(t['--pr-skeleton-band'], String(S.glint.width), `${mode} band`);
    assert.ok(t['--pr-skeleton-bone'], `${mode} bone`);
  }
  assert.notEqual(core.resolve({}, 'dark')['--pr-skeleton-bone'], core.resolve({}, 'dark')['--pr-surface-alt'], 'R-44 5A: dark bone is 12% toward text');
  const css = read(COMPONENT).replace(/\/\*[\s\S]*?\*\//g, '');
  const flat = css.replace(/\s+/g, '');
  assert.ok(/@property--pr-glint-x\{syntax:'<length>';inherits:true;initial-value:0px;?\}/.test(flat), '--pr-glint-x is a registered length');
  assert.ok(/@property--pr-glint-t\{syntax:'<number>';inherits:true;initial-value:0;?\}/.test(flat), 'the phase is a registered number');
  const rules = cssRules(COMPONENT);
  const group = ruleWith(rules, /:is\(\.pr-skeleton,\[data-prismata-skeleton\]\)$/, 'container-type:inline-size', 'animation:pr-skeleton-sweepvar(--pr-flow)linearinfinite');
  assert.ok(group, 'the group carries the one sweep, once per --pr-flow, linear');
  assert.ok(/@keyframespr-skeleton-sweep\{from\{--pr-glint-t:0;?\}to\{--pr-glint-t:1;?\}\}/.test(flat), 'the phase runs 0 to 1');
  const shape = ruleWith(rules, /\.pr-skeleton-item/, 'background-color:var(--pr-skeleton-bone)', 'background-image:var(--pr-skeleton-glint)', 'background-position-x:calc(var(--pr-glint-x)-var(--pr-shape-left,0px))', 'background-repeat:no-repeat');
  assert.ok(shape, 'each shape paints the part of the one band over it');
  assert.ok(shape.body.includes('--pr-skeleton-width:100cqi'), 'the band is measured on the group');
  assert.ok(/prefers-reduced-motion:reduce\)\{[^@]*:is\(\.pr-skeleton,\[data-prismata-skeleton\]\)\{animation:none/.test(flat), 'reduced motion stops the sweep');
  assert.ok(/prefers-reduced-motion:reduce\)\{[^@]*\.pr-skeleton-item[^{]*\{background-image:none/.test(flat), 'and removes the band, keeping the bone');
  assert.ok(/html\[data-motion=reduce\]:is\(\.pr-skeleton,\[data-prismata-skeleton\]\)\{animation:none/.test(flat), 'the setting too');
});

test('selected ties with hover and press, a selected segment and a toggle set\'s pill are Sketch\'s patch, a focused field keeps its well', () => {
  const rules = cssRules(COMPONENT);
  const shell = rules.find((r) => /^:is\(button,a\.pr-button,\.pr-control\):is\(\[aria-pressed=true\]/.test(r.selector) && !/::/.test(r.selector) && r.body.includes('box-shadow:var(--pr-button-pressed-shadow'));
  assert.ok(/:not\(:disabled,\[aria-disabled=true\],\[aria-busy=true\]\):not\(\[data-swatch\],\.pr-swatch,\.pr-applied\)/.test(shell.selector), 'two :not() for hover\'s (0,4,1), and held stays held');
  // an applied filter chip stays raised, the tint on its pad (Meridian, 20 December 2026: "Keep it raised as 09 draws it")
  assert.ok(ruleWith(rules, /^:is\(button,a\.pr-button\)\.pr-applied:is\(\[aria-pressed=true\].*::before$/, 'inset:calc(var(--pr-haze-inset)-var(--pr-rim-width,1px))', 'background:linear-gradient(var(--pr-selected-tint),var(--pr-selected-tint)),var(--pr-haze-fill)'), 'an applied chip: raised, the tint on its pad');
  assert.ok(ruleWith(rules, /^\.pr-button:is\(\.primary,\.secondary\):is\(\[aria-pressed=true\]/, 'color:var(--pr-text)'), 'a tinted variant\'s label takes the text over the tint');
  assert.ok(ruleWith(rules, /^\.pr-group > .*:not\(\[data-swatch\],\.pr-swatch,\.pr-applied\).*::before$/, 'inset:4px', 'border-radius:999px', 'box-shadow:inset00099pxvar(--pr-selected-tint),var(--pr-shadow-dipped)'), 'segment: the patch 4px in, tint over dip');
  assert.ok(ruleWith(rules, /^\.pr-group > \.pr-indicator\.pill$/, 'border:4pxsolidtransparent', 'box-shadow:inset00099pxvar(--pr-selected-tint),var(--pr-shadow-dipped)'), 'the toggle set\'s pill is the same patch');
  assert.ok(ruleWith(rules, /^\.pr-group:has\(> \.pr-indicator\.pill\[data-placed\]\) > :is\(\[aria-pressed=true\]/, 'color:var(--pr-on-primary-soft)'), 'its label in on-primary-soft');
  assert.ok(ruleWith(rules, /^span\.pr-field-shell :is\(input,select,textarea\):focus-visible$/, 'box-shadow:var(--pr-shadow-dipped)'), 'a focused field keeps its well');
});

test('feedback: the recipes the component model draws a status with (5A)', () => {
  const rules = cssRules(COMPONENT), is = (sel, ...needles) => rules.some((r) => r.selector.trim() === sel && needles.every((n) => r.body.includes(n)));
  for (const s of ['success', 'attention', 'danger', 'info']) assert.ok(is(`:is(.pr-symbol-well,.pr-progress,.pr-progress-ring)[data-prismata-signal=${s}]`, `--_signal-surface:var(--pr-${s}-surface)`, `--_signal-ink:var(--pr-${s}-ink)`), `signal ${s}`);
  assert.ok(is('.pr-symbol-well', 'background:var(--_signal-surface', 'color:var(--_signal-ink', 'border-radius:50%'), 'the symbol well wears the pair');
  assert.ok(is('.pr-progress', 'box-shadow:var(--pr-shadow-dipped)'), 'the bar is a dipped groove, as the slider track is');
  assert.ok(is('.pr-progress[data-prismata-signal]::before', 'background:var(--_signal-ink'), 'a signal paints the fill');
  assert.ok(is('.pr-progress-ring::before', 'conic-gradient(fromvar(--_from,0deg)', 'var(--pr-progress-ring-stroke'), 'the ring is an arc of the value');
  assert.equal(core.resolve({}, 'light')['--pr-progress-ring-stroke'], '6px', 'every progress ring is 6 thick (R-63)');
  assert.equal(values.component.progress.ringStroke.value, seed.batch3.geometry.layout.ringStroke, 'as the board draws it');
  assert.ok(is('.pr-progress-ring.half', '--_from:270deg', '--_span:.5', 'overflow:hidden', 'var(--pr-haze-fill)'), 'the half ring');
  assert.ok(is('.pr-progress-ring[role=progressbar]:not([aria-valuenow])::before', 'var(--pr-loading-ring-arc-ink)', 'animation:pr-loading-turn'), 'a ring of unknown length turns');
  assert.ok(is('.pr-loader', 'var(--pr-loading-ring-arc-ink)', 'var(--pr-loader-size,24px)', 'var(--pr-loader-stroke,3px)'), 'the loader');
  for (const mode of ['light', 'dark']) for (const k of ['', 'primary-', 'secondary-']) assert.ok(core.resolve({}, mode)[`--pr-loading-ring-${k}arc-ink`].startsWith('conic-gradient(from 90deg, '), 'a loading ring starts at three o\'clock, as the board draws it (R-12)');
  for (let n = 2; n <= 6; n++) assert.ok(is(`.pr-meter-segment:nth-child(6n+${n})`, `var(--pr-chart-series-${n})`), `segment ${n}`);
  assert.ok(is('.pr-target-highlight', 'inset:-5px', 'solidvar(--pr-primary)'), 'the tour highlight');
  const flat = read(COMPONENT).replace(/\s+/g, '');
  assert.ok(flat.includes('html[data-motion=reduce].pr-loader,html[data-motion=reduce].pr-progress-ring[role=progressbar]:not([aria-valuenow])::before{animation:none}'), 'data-motion stills them');
  assert.ok(flat.includes('@media(prefers-reduced-motion:reduce){.pr-loader,.pr-progress-ring[role=progressbar]:not([aria-valuenow])::before{animation:none}}'), 'the media query stills them');
  assert.ok(flat.includes('.pr-progress-ring::before{forced-color-adjust:none;'), 'forced colours keeps the arc');
});

test('navigation: the entry wears the button shell on hover and the dipped shell when current (05 Navigation)', () => {
  const rules = cssRules(COMPONENT), is = (sel, ...needles) => rules.some((r) => r.selector.trim() === sel && needles.every((n) => r.body.includes(n)));
  assert.ok(is(':is(button, a, [role=link], .pr-nav-item).pr-nav-item', 'color:var(--pr-text)', 'font-size:16px', 'font-weight:600', 'gap:20px'), 'at rest: text ink, 16px at 600');
  assert.ok(rules.some((r) => r.selector.includes('.pr-nav-item:is(:hover,[data-prismata-state=convex])') && r.body.includes('box-shadow:var(--pr-button-hover-shadow)') && r.body.includes('var(--pr-button-hover-convex)')), 'hover: the button shell, convex');
  assert.ok(rules.some((r) => r.selector.startsWith('.pr-nav-item:is([aria-current]') && r.body.includes('box-shadow:var(--pr-shadow-dipped)') && r.body.includes('color:var(--pr-on-primary-soft)')), 'current: dipped, on-primary-soft');
  assert.ok(rules.some((r) => r.selector.endsWith('::after') && r.selector.startsWith('.pr-nav-item:is([aria-current]') && r.body.includes('inset:3px') && r.body.includes('border-radius:18px') && r.body.includes('var(--pr-selected-tint)')), 'the tint 4px inside, radius 18');
  assert.ok(rules.some((r) => r.selector.trim() === '.pr-nav-item:is([aria-current]:not([aria-current=false]))::before' && r.body.includes('inset-inline-end:16px')), 'the dot 16px from the end');
  assert.ok(rules.some((r) => r.selector.includes('.pr-nav-item[data-prismata-state=focus]') && r.body.includes('box-shadow:var(--pr-focus-ring)') && r.body.includes('outline-offset:var(--pr-focus-core-offset,3px)')), 'focus: the focus ring and its core line');
  assert.ok(is('.pr-nav-item svg', 'width:18px'), 'an 18px glyph');
  assert.ok(rules.some((r) => r.selector.startsWith('.pr-dock :is(button:is([aria-pressed=true]') && r.body.includes('box-shadow:inset000999pxvar(--pr-selected-tint),var(--pr-shadow-dipped)') && r.body.includes('color:var(--pr-on-primary-soft)')), 'the dock\'s selected destination dips under the tint');
  assert.ok(rules.some((r) => r.selector.trim() === '.pr-nav-item.stacked' && r.body.includes('border-radius:18px')), 'a stacked entry is a rounded rectangle (the narrow rail)');
  assert.ok(rules.some((r) => r.selector.includes('a:not([class*=pr-]):focus-visible') && r.body.includes('outline-offset:7px') && r.body.includes('border-radius:4px')), 'a link\'s focus ring 9px out (the anchor)');
});

test('tables as 06 Data display draws them (tableCell): the fill, the band, the hairlines and a row\'s pill', () => {
  const rules = cssRules(COMPONENT);
  const one = (selector, ...need) => assert.ok(rules.some((r) => r.selector === selector && need.every((d) => r.body.includes(d))), `${selector}: ${need.join('; ')}`);
  one(':is(.pr-table-scroll,.pr-table-scroll > *) > .pr-table::before', 'background:var(--pr-haze-fill)', 'inset:0');
  one('.pr-table :is(th,td)', 'height:44px');
  one('.pr-table thead th', 'height:56px', 'font-weight:700');
  one('.pr-table thead th::before', 'inset-block:8px', 'background:var(--pr-primary-soft)');
  one('.pr-table tbody tr:not(:first-child) > :last-child::after', 'inset-inline:16px', 'background:var(--pr-edge)');
  one('.pr-table tbody tr:is(:hover,[data-prismata-state=convex]) > :last-child::before', 'background:var(--pr-button-hover-face)', 'box-shadow:var(--pr-button-hover-face-shadow)');
  one('.pr-table tbody tr:is([aria-selected=true],[data-prismata-state=selected]) > :last-child::before', 'var(--pr-selected-tint),var(--pr-shadow-dipped)');
  assert.ok(!rules.some((r) => /\.pr-table[^,]* tr[^ >]*::(before|after)/.test(r.selector)), 'a pseudo-element of a row is a cell of its own');
});

test('the resizable table\'s grip and line are the board\'s (06 Data display, resizable-table)', () => {
  const rules = cssRules(COMPONENT), one = (sel, ...need) => assert.ok(rules.some((r) => r.selector === sel && need.every((d) => r.body.includes(d))), `${sel}: ${need.join('; ')}`);
  one('.pr-table .pr-table-resizer', 'inset-block:6px', 'inset-inline-end:0', 'width:16px', '100%50%/2px20pxno-repeat');
  one('.pr-table[data-resizing] .pr-table-resizer[data-resizing]', 'var(--pr-primary)');
  one('.pr-table[data-resizing]::after', 'width:2px', 'background:var(--pr-primary)');
});

test('a status badge is framed in Frost, whichever element wears it (06 Data display; Meridian, 23 December 2026)', () => {
  const rules = cssRules(COMPONENT), frame = rules.find((r) => r.selector === ':is(span,div).pr-status' && r.body.includes('min-height:43px'));
  assert.ok(frame, 'the frame, on a span or the web map\'s div');
  for (const d of ['var(--pr-frost-fill)', 'box-shadow:var(--pr-shadow-panel)', 'blur(var(--pr-frost-blur))', 'border-radius:999px']) assert.ok(frame.body.includes(d), d);
  assert.ok(rules.some((r) => /^:is\(span,div\)\.pr-status::before,\s*:is\(span,div\)\.pr-status::after$/.test(r.selector) && r.body.includes('content:none')), 'no Haze pad and no sheen');
  assert.ok(rules.some((r) => r.selector === ':is(span,div).pr-status>span:first-child' && r.body.includes('height:27px')), 'the symbol well is the first child only, so the word may be a span');
  const map = JSON.parse(readFileSync(new URL('../packages/npm/web/map.json', import.meta.url), 'utf8')).components['status-badge'].parts.Shell;
  assert.ok(['span', 'div'].includes(map.element) && /\bpr-status\b/.test(map.class), 'the web map\'s element is one the rule paints');
});

/* HP-1 (Meridian, 28 December 2026): hover on 52 components, a pressed navigation entry, the rail's entry
   without a second raised pill, and hovered fills 4% darker in light mode. */
test('HP-1: the hovered pads and the finished step are the record\'s mix in light mode and the role itself in dark', () => {
  const core = createRequire(import.meta.url)('../packages/npm/assets/prismata.js');
  const HC = seed.pointerStates.contrast;
  assert.deepEqual(flat().pointerStates.contrast, { amount: HC.amount, modes: HC.modes, pads: HC.pads });
  assert.equal(flat().pointerStates.rail.inset, seed.pointerStates.rail.inset);
  assert.deepEqual([HC.amount, HC.modes, HC.pads], [0.04, ['light'], ['primary', 'secondary']]);
  for (const palette of Object.keys(seed.palettes)) for (const mode of ['light', 'dark']) {
    const t = core.resolve({ palette }, mode), want = (role) => {
      const rgb = seed.palettes[palette][mode].colours[role].rgb;
      return HC.modes.includes(mode) ? `rgb(${rgb.map((v) => Math.round(v * (1 - HC.amount))).join(', ')})` : t[`--pr-${role}`];
    };
    for (const role of HC.pads) assert.equal(t[`--pr-button-hover-${role}`], want(role), `${palette} ${mode} ${role}`);
    assert.equal(t['--pr-step-done-ink'], want('primary'), `${palette} ${mode} finished step`);
    if (mode === 'dark') assert.equal(t['--pr-button-hover-primary'], t['--pr-primary'], `${palette}: dark mode keeps the role`);
    else assert.notEqual(t['--pr-button-hover-secondary'], t['--pr-secondary'], `${palette}: light mode darkens`);
    // the label on the hovered pad never reads worse than on the resting one
    const hex = (css) => (css[0] === '#' ? css : '#' + css.match(/\d+/g).slice(0, 3).map((v) => Number(v).toString(16).padStart(2, '0')).join(''));
    for (const role of HC.pads) assert.ok(core.contrast(t[`--pr-on-${role}`], hex(t[`--pr-button-hover-${role}`])) >= core.contrast(t[`--pr-on-${role}`], t[`--pr-${role}`]), `${palette} ${mode} ${role} contrast`);
  }
});

test('HP-1: the stylesheet paints the hovered pad, and not while pressed, loading, selected or in another state', () => {
  const rules = cssRules(COMPONENT);
  // both live rules sit where a pointer can hover: between the hover block's opening and the danger rim that follows them in it
  const sheet = read(COMPONENT), open = sheet.indexOf('@media(hover:hover) {\n:is(button,a):not([aria-disabled=true])'), close = sheet.indexOf('\n}\n}\n', open);
  assert.ok(open > 0 && close > open, 'the hover block');
  for (const role of ['primary', 'secondary']) { const at = sheet.indexOf(`.pr-button.${role}:hover:not(:active`); assert.ok(at > open && at < close, `${role}: inside @media(hover:hover)`); }
  assert.ok(!rules.some((r) => /\.pr-button::before$/.test(r.selector) && r.body.includes('background-color')), 'the pad gains no movement of its own: its colour changes with the state');
  for (const role of ['primary', 'secondary']) {
    const live = ruleWith(rules, new RegExp(`\\.pr-button\\.${role}:hover:not\\(:active,:disabled,\\[aria-busy=true\\],\\[data-prismata-state\\],\\[aria-pressed=true\\],\\[aria-selected=true\\],\\[aria-checked=true\\]\\)::before$`), `background:var(--pr-button-hover-${role},var(--pr-${role}))`);
    assert.ok(live, `${role}: live hover`);
    assert.ok(ruleWith(rules, new RegExp(`^\\.pr-button\\.${role}\\[data-prismata-state=convex\\]::before$`), `background:var(--pr-button-hover-${role},var(--pr-${role}))`), `${role}: the state set by a library`);
  }
});

test('HP-1: the model says where each new state bends, and the rail\'s entry carries its inset', () => {
  const model = Object.fromEntries(readdirSync(resolve(ROOT, 'packages/npm/tokens/components')).filter((f) => f !== 'index.json').flatMap((f) => (json(`packages/npm/tokens/components/${f}`).components || []).map((c) => [c.id, c])));
  const hov = Object.values(seed.pointerStates.hover.families).flatMap((f) => f.ids);
  assert.equal(hov.length, 52);
  for (const id of hov) assert.equal(model[id].states.hover.family, 'convex', id);
  for (const id of seed.pointerStates.pressed.ids) assert.equal(model[id].states.pressed.family, 'dipped', id);
  const rail = model['nav-rail'];
  assert.deepEqual(rail.states.hover.parts, { 'Destination 2': { family: 'convex' } });
  assert.deepEqual(rail.states.pressed.parts, { 'Destination 2': { family: 'dipped' } });
  const entry = rail.parts[0].parts.find((p) => p.name === 'Destination 2');
  assert.deepEqual(entry.geometry, { stateInset: 'pointerStates.rail.inset' });
  assert.ok(!entry.parts.some((p) => p.kind === 'shell' || p.drawnAs === 'Shell'), 'a hovered or pressed rail entry is no second raised pill');
  assert.equal(json('packages/npm/tokens/geometry.json').paths['pointerStates.rail.inset'].value, 4);
  // a group or a set of cells names the one member that bends
  for (const [id, part] of [['checkbox-group', 'Option 2'], ['date-picker', 'Cell 2'], ['stepper', 'Step 2'], ['quantity-stepper', 'Increase'], ['pricing-block', 'Choose 1'], ['drag-handle', 'Grip']]) assert.equal(model[id].states.hover.parts[part].family, 'convex', id);
});

test('HP-1: a pressed navigation link and a pressed dock destination dip without the selected tint', () => {
  const rules = cssRules(COMPONENT);
  const link = rules.find((r) => r.selector.startsWith('.pr-nav-item:is(:active,[data-prismata-state=dipped]):not('));
  assert.ok(link, 'the pressed link');
  for (const part of ['background:var(--pr-resin-fill)', 'box-shadow:var(--pr-shadow-dipped)', 'color:var(--pr-text)']) assert.ok(link.body.includes(part), part);
  assert.ok(!link.body.includes('selected-tint') && !link.body.includes('font-weight'), 'no tint and no heavier label: pressed is not current');
  for (const kept of ['[aria-current]:not([aria-current=false])', '[aria-selected=true]', '[aria-pressed=true]', '[aria-disabled=true]']) assert.ok(link.selector.includes(kept), `the current or disabled entry keeps its own look: ${kept}`);
  const order = rules.map((r) => r.selector);
  assert.ok(order.indexOf(link.selector) > order.findIndex((s) => s.startsWith('.pr-nav-item:is(:hover,[data-prismata-state=convex])')), 'pressed comes after hover, so it wins while the pointer is over the entry');
  const dock = rules.find((r) => r.selector.startsWith('.pr-dock :is(button:not(') && r.selector.endsWith(':is(:active,[data-prismata-state=dipped])'));
  assert.ok(dock, 'the pressed destination');
  assert.ok(dock.body.includes('box-shadow:var(--pr-shadow-dipped)') && !dock.body.includes('selected-tint'), 'dipped, no tint');
  assert.ok(order.indexOf(dock.selector) > order.findIndex((s) => s.startsWith('.pr-dock :is(button:not(') && s.endsWith(':is(:hover,[data-prismata-state=convex])')), 'after hover');
});
