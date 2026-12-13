/* Core's values are generated from the baseline's record. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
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

const flat = () => json('packages/npm/tokens/prismata.json');
const { resolve: theme, exportCSS } = createRequire(import.meta.url)('../packages/npm/assets/prismata.js');
const lengths = (shadow) => shadow.split(/,\s*(?![^(]*\))/).map((layer) => ({
  inner: layer.startsWith('inset'),
  y: Number(/^(?:inset )?0 (-?[\d.]+)/.exec(layer)[1]),
  blur: Number(/^(?:inset )?0 \S+ ([\d.]+)/.exec(layer)[1]),
}));

test('the resting shadows are data, for each level and mode', () => {
  const { elevation } = flat();
  assert.deepEqual(Object.keys(elevation), ['content', 'panel', 'float']);
  for (const level of Object.values(elevation)) {
    for (const mode of ['light', 'dark']) {
      for (const layer of level[mode]) {
        assert.equal(typeof layer.inner, 'boolean');
        assert.ok(Number.isFinite(layer.y) && Number.isFinite(layer.blur) && layer.ink.role);
      }
    }
  }
});

test('the elevation setting moves a shadow and leaves an edge line where it is', () => {
  for (const level of ['content', 'panel', 'float']) {
    const [low, high] = [60, 150].map((elevation) => lengths(theme({ elevation }, 'dark')[`--pr-shadow-${level}`]));
    low.forEach((layer, i) => {
      const scale = layer.inner ? 1 : 150 / 60;
      assert.ok(Math.abs(high[i].y - layer.y * scale) < 1e-9, `${level} layer ${i}`);
      assert.ok(Math.abs(high[i].blur - layer.blur * scale) < 1e-9, `${level} layer ${i}`);
    });
  }
});

test("a system theme's dark block carries the dark shadows", () => {
  const dark = exportCSS({ mode: 'system' }).split('@media (prefers-color-scheme: dark)')[1];
  assert.ok(dark.includes(`--pr-shadow-float: ${theme({}, 'dark')['--pr-shadow-float']};`));
});
