// N-3 (proposals/2026-12-21-native-export-request.md): every geometry path the component model
// names resolves in the published geometry.json, to the record's value at that path.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { build, modelPaths } = require('../tools/build-geometry.cjs');
const published = JSON.parse(fs.readFileSync(new URL('../packages/npm/tokens/geometry.json', import.meta.url), 'utf8'));
const seed = JSON.parse(fs.readFileSync(new URL('../baseline/record/seed.json', import.meta.url), 'utf8'));
const get = (p) => p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), seed);

test('the committed geometry.json is what the record and the model give now', () => {
  assert.deepEqual(published, build());
});

test('every geometry path the model names is published, with the record\'s value', () => {
  const named = [...modelPaths().keys()];
  assert.ok(named.length >= 40, `only ${named.length} paths`);
  for (const p of named) {
    assert.ok(published.paths[p], `${p} is named by the model and missing from geometry.json`);
    assert.deepEqual(published.paths[p].value, get(p), `${p} differs from the record`);
  }
  assert.deepEqual(Object.keys(published.paths).sort(), named.sort());
});

test('a number carries a unit', () => {
  for (const [p, e] of Object.entries(published.paths)) if (typeof e.value === 'number') assert.ok(e.unit, `${p} has no unit`);
});
