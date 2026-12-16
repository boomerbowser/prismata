/* Stage 5: spacing floors and colour atmosphere, from the record (R-41, R-46, R-50, R-52, R-54).
 *
 * Every expected value is read from baseline/record/seed.json; the atmosphere is compared
 * with the baseline's own formula, baseline/tools/atmosphere.mjs. */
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
const SP = seed.spacingProposal;
const CA = seed.colourAtmosphere;

/* ---- Task 2: the record ---- */

test('R-41, R-46: the spacing floors per density, small controls\' values, and R-50\'s field rim are data', () => {
  const F = values.floors;
  assert.ok(F, 'the record has a floors group');
  for (const density of ['comfortable', 'compact']) {
    for (const [key, v] of Object.entries(SP.densities[density].floors)) assert.equal(F[density][key].value, v, `${density} ${key}`);
    for (const [key, v] of Object.entries(SP.densities[density].small)) assert.equal(F[density].small[key].value, v, `${density} small ${key}`);
  }
  assert.equal(F.smallUnder.value, SP.compact.under, 'small means under the 44pt target');
  for (const density of ['comfortable', 'compact']) assert.equal(F.fieldRim[density].value, SP.densities[density].floors.nest - SP.fieldRim.drop, `${density} rim: the nest floor less ${SP.fieldRim.drop}`);
  assert.deepEqual(F.fieldRim.ids, SP.fieldRim.ids, 'the 22 text fields and selects and the 3 commerce fields');
  assert.equal(flat().floors.comfortable.textEdge, 24, 'prismata.json carries the floors');
  assert.ok(changes.some((c) => c.path === 'floors.*' && /R-41/.test(c.ruling) && /R-46/.test(c.ruling) && /R-50/.test(c.ruling)), 'the change list names R-41, R-46 and R-50');
});

test('R-52: colour atmosphere runs 15 to 100, default 100, with its kinds and floor as data', () => {
  const A = values.atmosphere;
  assert.equal(A.setting.min.value, CA.setting.min);
  assert.equal(A.setting.max.value, CA.setting.max);
  assert.equal(A.setting.default.value, CA.setting.default);
  assert.equal(A.floor.value, CA.floor, 'light and shade keep at least half their chroma');
  assert.equal(A.coreFactor.value, 0.9, 'a level is core 3.x\'s value / 0.9');
  assert.deepEqual(A.kinds, CA.kinds);
  assert.equal(values.semantic.range.atmosphere.value, 100);
  assert.equal(values.semantic.range.atmosphere.$extensions['digital.meridian.prismata'].maximum, 100);
  assert.equal(flat().default.atmosphere, 100);
  assert.ok(changes.some((c) => c.path === 'atmosphere.*' && /R-52/.test(c.ruling)), 'the change list names R-52');
});

test('P-48 A: normalize clamps atmosphere to 15 to 100, default 100', () => {
  assert.equal(core.normalize({}).atmosphere, 100);
  assert.equal(core.normalize({ atmosphere: 120 }).atmosphere, 100);
  assert.equal(core.normalize({ atmosphere: 5 }).atmosphere, 15);
  assert.equal(core.normalize({ atmosphere: 50 }).atmosphere, 50);
});
