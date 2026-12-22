// N-6 (proposals/2026-12-21-native-export-request.md): the presets the component model names are
// published as data, and the data is what presets.js computes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { build, spaced } = require('../tools/build-presets.cjs');
const presets = require('../packages/npm/assets/core/presets.js');
const { framesOf } = require('../tools/motion-numbers.cjs');
const published = JSON.parse(fs.readFileSync(new URL('../packages/npm/tokens/presets.json', import.meta.url), 'utf8'));
const tokens = JSON.parse(fs.readFileSync(new URL('../packages/npm/tokens/prismata.json', import.meta.url), 'utf8'));
const read = (dir) => fs.readdirSync(new URL(dir, import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(new URL(dir + f, import.meta.url), 'utf8')));

test('the committed presets.json is what presets.js gives now', () => {
  assert.deepEqual(published, build());
});

test('every motion id the component model names is a recipe or a published preset', () => {
  const recipes = new Set(JSON.parse(fs.readFileSync(new URL('../packages/npm/tokens/motion-recipes.json', import.meta.url), 'utf8')).recipes.map((r) => r.id));
  const missing = new Set();
  const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'motion' && Array.isArray(v)) v.forEach((id) => { if (typeof id === 'string' && !recipes.has(id) && !published.presets[id]) missing.add(id); }); else walk(v); } };
  read('../packages/npm/tokens/components/').forEach(walk);
  for (const id of ['overlay', 'overlay-out', 'dismiss']) assert.ok(published.presets[id], `${id} is not published`);
  assert.ok(![...missing].some((id) => ['overlay', 'overlay-out', 'dismiss'].includes(id)), [...missing].join(', '));
});

test('each variant is presetKeyframes() for its choices, in CSS and in numbers', () => {
  const measured = { travel: tokens.motion.distance.exit, depth: tokens.motion.distance.depth };
  for (const p of Object.values(published.presets)) {
    for (const v of p.variants) {
      const r = presets.presetKeyframes(p.id, { ...measured, ...v.when });
      assert.deepEqual(v.keyframes, r.keyframes, `${p.id} ${JSON.stringify(v.when)}`);
      assert.deepEqual(v.frames, framesOf(spaced(r.keyframes)));
      assert.equal(p.durationToken, r.duration);
      assert.equal(p.duration, tokens.motion[r.duration]);
      assert.equal(p.easing.token, r.easing);
    }
  }
});

test('offsets are spaced as the Web Animations API spaces them', () => {
  assert.deepEqual(spaced([{}, {}, {}]).map((k) => k.offset), [0, 0.5, 1]);
  assert.deepEqual(spaced([{}, { offset: 0.58 }, {}]).map((k) => k.offset), [0, 0.58, 1]);
  assert.deepEqual(spaced([{}, {}, { offset: 0.6 }, {}]).map((k) => k.offset), [0, 0.3, 0.6, 1]);
});
