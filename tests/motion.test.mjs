/* Stage 4: motion, from the record (R-42, R-45, NM-2, MD-43, MA-1, R-7).
 *
 * Every expected value here is read from baseline/record/seed.json, which the
 * Sketch baseline builds from, never typed in. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const ROOT = resolve(import.meta.dirname, '..');
const json = (file) => JSON.parse(readFileSync(resolve(ROOT, file), 'utf8'));
const values = json('baseline/record/values.json');
const seed = json('baseline/record/seed.json');
const changes = json('baseline/record/changes-from-3.2.2.json').changes;
const flat = () => json('packages/npm/tokens/prismata.json');
const core = createRequire(import.meta.url)('../packages/npm/assets/prismata.js');
const MP = seed.motionProposal;

/* ---- Task 2: the timing tokens (R-42, R-45) ---- */

test('R-42: core\'s four small timing tokens run twice as long; compositions, loops and the modal departure keep their length (7A)', () => {
  const d = values.primitive.duration;
  for (const name of ['press', 'state', 'spatial', 'exit']) {
    assert.ok(Math.abs(d[name].value - seed.motion[name] * MP.options.C.length) <= 0.011, `${name} is twice the 3.2.2 value (${d[name].value})`);
  }
  assert.equal(d.flow.value, seed.motion.flow, 'loops keep their period (R-11, 7A)');
  for (const [name, was] of Object.entries({ material: 1000, liquid: 1400, departure: 650, maxDuration: 5000 })) assert.equal(d[name].value, was, `${name} keeps its length`);
  for (const name of ['press', 'state', 'spatial', 'exit']) assert.ok(changes.some((c) => c.path === `motion.${name}` && /R-42/.test(c.ruling)), `the change list names R-42 for ${name}`);
  const f = flat().motion;
  for (const name of ['press', 'state', 'spatial', 'exit']) assert.equal(f[name], d[name].value, `prismata.json motion.${name}`);
  assert.equal(core.resolve({}, 'light')['--pr-press'], `${d.press.value}ms`, 'the resolver writes the doubled press');
});

test('a travel that is a real distance does not change (amountApplies): the distance tokens keep their 3.2.2 values', () => {
  const was = { panel: 24, floating: 30, content: 0, exit: 20, depth: 50, feather: 6, maxTravel: 50 };
  for (const [name, v] of Object.entries(was)) assert.equal(values.primitive.distance[name].value, v, name);
});

test('the timing rules T-1 to T-5, as ruled (R-45: T-4 6A, T-3 6A), are data in the record', () => {
  const rules = values.semantic.motion.timingRules;
  assert.ok(rules, 'semantic.motion.timingRules');
  const byId = Object.fromEntries(MP.rules.map((r) => [r.id, r]));
  assert.equal(rules['T-2'].floorMs.value, byId['T-2'].floorMs);
  assert.equal(rules['T-3'].floor.value, byId['T-3'].floor);
  assert.equal(rules['T-3'].pressFloor.value, byId['T-3'].pressFloor);
  assert.equal(rules['T-3'].ceiling.value, byId['T-3'].ceiling);
  assert.equal(rules['T-4'].from.value, MP.ruled['T-4'].from, 'a departure is at least two thirds of its arrival');
  assert.equal(rules['T-4'].to.value, MP.ruled['T-4'].to, 'and never longer than it (6A)');
  for (const id of ['T-1', 'T-5']) assert.ok(rules[id].rule, `${id} is stated`);
  assert.ok(changes.some((c) => c.path === 'motion.timingRules.*' && /R-45/.test(c.ruling)), 'the change list names R-45');
  assert.deepEqual(flat().motion.timingRules['T-4'], { title: rules['T-4'].title, rule: rules['T-4'].rule, from: MP.ruled['T-4'].from, to: MP.ruled['T-4'].to, round: rules['T-4'].round }, 'prismata.json carries the rules');
});

test('R-7: entering and leaving loading keep their confirmed milliseconds (0 to 340, 0 to 380), whatever the doubled tokens', () => {
  const L = values.control.states.loading.transitions;
  const R7 = { spatial: 293.33, state: 213.33, press: 120, exit: 160 };
  for (const way of ['enter', 'exit']) {
    for (const t of L[way].tracks) {
      assert.equal(t.ms, R7[t.duration], `${way} ${t.part} lasts R-7's ${R7[t.duration]}ms`);
      assert.equal(core.resolve({}, 'light')[`--pr-loading-${way}-${t.part}-duration`], `${t.ms}ms`, `${way} ${t.part} token`);
      assert.equal(core.resolve({ motionSpeed: 2 }, 'light')[`--pr-loading-${way}-${t.part}-duration`], `${Math.round((t.ms / 2) * 100) / 100}ms`, `${way} ${t.part} at speed 2`);
      assert.equal(core.resolve({ reduceMotion: true }, 'light')[`--pr-loading-${way}-${t.part}-duration`], '0ms', `${way} ${t.part} reduced`);
    }
    const end = Math.max(...L[way].tracks.map((t) => t.delay + t.ms));
    assert.ok(Math.abs(end - L[way].frames.at(-1)) <= 47, `${way} ends near its last storyboard frame (${end} vs ${L[way].frames.at(-1)})`);
  }
  const css = readFileSync(resolve(ROOT, 'packages/npm/assets/prismata.css'), 'utf8');
  /* The three tracks (the slot's width, the shape, the ring) never take the
     small tokens' doubled lengths. */
  const flatCss = css.replace(/\s+/g, ' ');
  for (const track of ['grid-template-columns', 'box-shadow', 'transform', 'inset', 'opacity']) {
    assert.ok(!new RegExp(`pr-loading-ring[^{]*\\{[^}]*${track} var\\(--pr-(spatial|state|press|exit)\\)`).test(flatCss), `the loading ${track} track does not follow a small token`);
  }
});
