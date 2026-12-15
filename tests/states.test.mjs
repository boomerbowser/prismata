/* Stage 3 (states and neumorphism): the neutral state inputs are data in the record, and reach the tokens. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { toTokenSource } from '../generators/values.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');
const json = (file) => JSON.parse(read(file));
const values = json('baseline/record/values.json');
const seed = json('baseline/record/seed.json');
const published = () => json('packages/npm/tokens/prismata.tokens.json');
const flat = () => json('packages/npm/tokens/prismata.json');

test('control.states carries hover, pressed and loading as the seed draws them', () => {
  const { states } = values.control;
  for (const name of ['hover', 'pressed', 'loading']) {
    assert.deepEqual(states[name], seed.control.states[name], name);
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
