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

const { uncovered } = createRequire(import.meta.url)('../tools/changes.cjs');
const entry = (path) => ({ path, ruling: 'R-1', why: 'test' });

test('a changed, added or removed value needs an entry in the change list', () => {
  const was = { a: { b: 1, c: 2 }, gone: 3 };
  const is = { a: { b: 1, c: 5 }, fresh: 4 };
  assert.deepEqual(uncovered(was, is, []).unlisted, ['a.c: 2 -> 5', 'fresh: added 4', 'gone: removed 3']);
  assert.deepEqual(uncovered(was, is, [entry('a.*'), entry('fresh'), entry('gone')]), { unlisted: [], unused: [] });
});

test('an entry that covers no change is reported', () => {
  assert.deepEqual(uncovered({ a: 1 }, { a: 1 }, [entry('a')]).unused, ['a']);
});

test('an entry without a ruling or a reason is refused', () => {
  assert.throws(() => uncovered({ a: 1 }, { a: 2 }, [{ path: 'a', why: 'x' }]), /a.*ruling/);
});

test('the gauge reads core and the record, and says what it does not carry', async () => {
  const { distance } = await import('../tools/check-record.mjs');
  const d = distance();
  assert.equal(d.total, 1216); // 8 palettes x 2 modes x (61 colours + 5 shadows + 10 material values)
  assert.equal(d.matched + d.misses.length, d.total);
  assert.deepEqual(d.notCarried.map((n) => n.stage), [2, 2]);
});

const PALETTES = ['prism', 'fuchsia', 'ember', 'ion', 'harbor', 'cobalt', 'graphite', 'fog'];
const require = createRequire(import.meta.url);

test('core has the eight palettes of the baseline, in its order', () => {
  assert.deepEqual(Object.keys(flat().palettes), PALETTES);
  for (const palette of Object.values(flat().palettes)) {
    assert.ok(palette.name && palette.description && palette.seed && palette.companion && palette.glow);
    assert.equal(Object.keys(palette.modes.light).length, 35);
    assert.equal(Object.keys(palette.modes.dark).length, 35);
  }
});

test('a stored choice of a palette that left falls back to the default', () => {
  assert.equal(require('../packages/npm/assets/prismata.js').normalize({ palette: 'amethyst' }).palette, 'prism');
});

test("core's contrast table is the baseline's: the same pairs, the same ratios", () => {
  const { pairs } = require('../tools/baseline-contrast.cjs');
  const chosen = json('baseline/record/palettes-chosen.json').palettes;
  for (const palette of PALETTES) {
    for (const mode of ['light', 'dark']) {
      const mine = pairs(theme({ palette }, mode));
      const want = chosen[palette][mode].contrast;
      assert.deepEqual(mine.map((p) => [p.pair, p.floor]), want.map((p) => [p.pair, p.floor]));
      /* One channel step of rounding in a composite moves a ratio by under 0.01. */
      mine.forEach((p, i) => assert.ok(Math.abs(p.ratio - want[i].ratio) < 0.01,
        `${palette} ${mode} ${p.pair}: ${p.ratio}, the baseline has ${want[i].ratio}`));
    }
  }
});

test('reduced transparency gives every palette solid fills', () => {
  for (const palette of PALETTES) {
    for (const mode of ['light', 'dark']) {
      const t = theme({ palette, reduced: true }, mode);
      for (const material of ['frost', 'resin', 'haze', 'stone']) {
        assert.equal(t[`--pr-${material}-fill`], t['--pr-surface'], `${palette} ${mode} ${material}`);
      }
    }
  }
});

test('a palette made from a brand colour is what 3.2.2 makes', () => {
  const now = require('../packages/npm/assets/core/palette.js').generatePalette;
  const then = require('../baseline/record/core-3.2.2/packages/npm/assets/core/palette.js').generatePalette;
  for (const seed of ['#00C2A8', '#B5402A', '#777777']) assert.deepEqual(now({ seed }), then({ seed }));
});

test("the signal colours are the baseline's, and the same in every palette", () => {
  const record = json('baseline/record/seed.json').palettes.prism;
  for (const mode of ['light', 'dark']) {
    for (const signal of ['success', 'attention', 'danger', 'info']) {
      for (const part of ['ink', 'surface']) {
        const want = record[mode].colours[`${signal}-${part}`].sketch.slice(0, 7).toUpperCase();
        for (const palette of PALETTES) assert.equal(theme({ palette }, mode)[`--pr-${signal}-${part}`].toUpperCase(), want);
      }
    }
  }
  assert.equal(theme({}, 'light')['--pr-danger-ink'].toUpperCase(), '#B01226');
});

test("Resin's blur is 6, in the theme and where the fidelity runtime falls back", () => {
  assert.equal(theme({})['--pr-resin-blur'], '6px');
  assert.doesNotMatch(read('packages/npm/assets/core/fidelity.js'), /\|\| 20\b/);
});

test('glass brightness is 1.06 light, 0.96 dark, and 1 with reduced transparency', () => {
  assert.equal(theme({}, 'light')['--pr-glass-brightness'], '1.06');
  assert.equal(theme({}, 'dark')['--pr-glass-brightness'], '0.96');
  assert.equal(theme({ reduced: true }, 'light')['--pr-glass-brightness'], '1');
  assert.equal(theme({ reduced: true }, 'dark')['--pr-glass-brightness'], '1');
});
