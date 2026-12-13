/* Core's values are generated from the baseline's record. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { toTokenSource } from '../generators/values.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');
const json = (file) => JSON.parse(read(file));

test('the record regenerates the token source', () => {
  const version = json('packages/npm/package.json').version;
  assert.equal(toTokenSource(json('baseline/record/values.json'), version), read('packages/npm/tokens/prismata.tokens.json'));
});

test('a length is written in points and published in pixels, a time in milliseconds', () => {
  const out = JSON.parse(toTokenSource({ $meta: { version: '' },
    a: { $type: 'dimension', value: 1.95, unit: 'pt' }, b: { $type: 'duration', value: 160, unit: 'ms' },
    c: { $type: 'number', value: 0.8 } }, '9.9.9'));
  assert.deepEqual([out.a.$value, out.b.$value, out.c.$value, out.$meta.version], ['1.95px', '160ms', 0.8, '9.9.9']);
});

test('an unknown unit is refused', () => {
  assert.throws(() => toTokenSource({ $meta: { version: '' }, a: { $type: 'dimension', value: 1, unit: 'rem' } }, '1.0.0'), /rem/);
});
