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

/* ---- Task 4: colour atmosphere at every level, against the baseline's own formula ---- */

const { derive } = await import('../baseline/tools/atmosphere.mjs');
const LEVELS = [15, 30, 50, 75, 100];
const parse = (c) => {
  if (c[0] === '#') { const n = c.slice(1).match(/../g).map((x) => parseInt(x, 16)); return { rgb: n.slice(0, 3), alpha: n.length > 3 ? n[3] / 255 : 1 }; }
  const n = c.slice(c.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean).map(Number);
  return { rgb: n.slice(0, 3), alpha: n.length > 3 ? n[3] : 1 };
};
/* 06-colour-atmosphere, "one difference, named": core mixes some shades from a fixed role where
   Sketch drains the resolved one; they differ by at most 2/255 a channel. */
const near = (a, b, where) => {
  a.rgb.forEach((v, i) => assert.ok(Math.abs(v - b.rgb[i]) <= 2, `${where}: rgb ${a.rgb} vs ${b.rgb}`));
  assert.ok(Math.abs(a.alpha - b.alpha) <= 0.002, `${where}: alpha ${a.alpha} vs ${b.alpha}`);
};
const splitList = (css) => css.split(/,(?![^(]*\))/).map((l) => l.trim().match(/rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}/)[0]);

test('R-52, R-54: every palette at every level matches baseline/tools/atmosphere.mjs: light, backdrop and shade roles and the float elevation', () => {
  let checked = 0;
  for (const palette of Object.keys(seed.palettes)) {
    for (const mode of ['light', 'dark']) {
      for (const L of LEVELS) {
        const want = derive(seed, palette, L)[mode];
        const have = core.resolve({ palette, atmosphere: L }, mode);
        for (const role of ['decorative', 'companion', 'glow', 'atmosphere-one', 'atmosphere-two', 'atmosphere-glow', 'shadow-contact']) {
          near(parse(have[`--pr-${role}`]), want.colours[role], `${palette} ${mode} ${L} ${role}`); checked += 1;
        }
        const layers = splitList(have['--pr-shadow-float']);
        const wantLayers = want.elevation.float;
        assert.equal(layers.length, wantLayers.length, `${palette} ${mode} ${L} float layers`);
        layers.forEach((l, i) => { near(parse(l), wantLayers[i].colour, `${palette} ${mode} ${L} float layer ${i}`); checked += 1; });
      }
    }
  }
  /* 8 palettes x 2 modes x 5 levels x (7 roles + the float's layers) */
  assert.equal(checked, Object.keys(seed.palettes).length * 2 * LEVELS.length * (7 + seed.palettes.prism.light.elevation.float.length), `${checked} colours checked`);
});

test('R-52 5A: the fixed roles never change with the level (primary, the tint, text, focus, rim, the dialog rim, signals)', () => {
  const FIXED = ['--pr-primary', '--pr-on-primary', '--pr-primary-soft', '--pr-selected-tint', '--pr-text', '--pr-muted', '--pr-rim', '--pr-dialog-rim', '--pr-focus-core', '--pr-focus-ring', '--pr-danger-ink', '--pr-success-ink', '--pr-surface', '--pr-canvas'];
  for (const palette of Object.keys(seed.palettes)) {
    for (const mode of ['light', 'dark']) {
      const at100 = core.resolve({ palette, atmosphere: 100 }, mode);
      for (const L of [15, 50]) {
        const at = core.resolve({ palette, atmosphere: L }, mode);
        for (const name of FIXED) assert.equal(at[name], at100[name], `${palette} ${mode} ${L}: ${name}`);
      }
    }
  }
});

test('P-46 A: the resolver publishes the level and the base colours, and prismata.css drains them in pure CSS where relative colour is supported', () => {
  const t = core.resolve({ palette: 'ion', atmosphere: 50 }, 'dark');
  const base = core.resolve({ palette: 'ion', atmosphere: 100 }, 'dark');
  assert.equal(t['--pr-atmosphere-level'], '0.5');
  assert.equal(t['--pr-atmosphere-hue'], String(Math.max(0.5, CA.floor)));
  for (const role of ['decorative', 'companion', 'glow', 'atmosphere-one', 'atmosphere-two', 'atmosphere-glow']) assert.equal(t[`--pr-${role}-base`], base[`--pr-${role}`], `${role}-base is the colour at 100`);
  const css = readFileSync(resolve(ROOT, 'packages/npm/assets/prismata.css'), 'utf8').replace(/\s+/g, '');
  assert.ok(/@supports\(color:oklch\(fromredlch\)\)\{[^@]*\[data-prismata-atmosphere-scope\]/.test(css), 'gated on relative colour, for a scope a product marks');
  for (const role of ['decorative', 'companion', 'glow']) assert.ok(css.includes(`--pr-${role}:oklch(fromvar(--pr-${role}-base)lcalc(c*var(--pr-atmosphere-hue))h)`), `${role} drains its chroma`);
  for (const role of ['atmosphere-one', 'atmosphere-two', 'atmosphere-glow']) assert.ok(css.includes(`--pr-${role}:rgb(fromvar(--pr-${role}-base)rgb/calc(alpha*var(--pr-atmosphere-level)))`), `${role} takes the level's alpha`);
  assert.ok(css.includes('--pr-atmosphere-hue:max(var(--pr-atmosphere-level),0.5)'), 'the hue keeps max(level, floor)');
});

/* ---- Task 3: the floors at work (P-47 A): CSS clamps, and a build check that fails under a floor (S-13) ---- */

const spacing = createRequire(import.meta.url)('../tools/check-spacing.cjs');
const recipesNow = () => json('packages/npm/tokens/surface-recipes.json');

test('S-13: every surface meets its floor at both densities, and the field rim is exactly R-50\'s', () => {
  assert.deepEqual(spacing.checkSpacing(recipesNow(), flat().floors), []);
  for (const density of ['comfortable', 'compact']) {
    const t = core.resolve({ density }, 'light');
    assert.equal(t['--pr-field-rim'], `${flat().floors.fieldRim[density]}px`, `${density} rim`);
    assert.equal(t['--pr-floor-text-edge'], `${flat().floors[density].textEdge}px`, `${density} text edge`);
    assert.equal(t['--pr-floor-small-text-edge'], `${flat().floors[density].small.textEdge}px`, `${density} small text edge`);
  }
});

test('S-13: a planted fault fails the check: a surface under its floor, a wrong rim, a surface with no named measure', () => {
  const plant = (id, padding) => { const r = structuredClone(recipesNow()); const s = r.surfaces.find((x) => x.id === id); if (s) s.padding = padding; else r.surfaces.push({ id, padding }); return spacing.checkSpacing(r, flat().floors); };
  assert.ok(plant('bubble', '14px 18px').some((f) => /bubble/.test(f)), 'a bubble whose text is 18px from its side');
  assert.ok(plant('field', '8px').some((f) => /field/.test(f)), 'the 3.x 8px field rim');
  assert.ok(plant('dock', '9px').some((f) => /dock/.test(f)), 'a dock 9px around its destinations');
  assert.ok(plant('status', '10px 8px').some((f) => /status/.test(f)), 'a small control under its small floor');
  assert.ok(plant('new-surface', '4px').some((f) => /new-surface/.test(f)), 'a surface nobody has classified');
  assert.ok(readFileSync(resolve(ROOT, 'package.json'), 'utf8').includes('node tools/check-spacing.cjs'), 'npm test runs it');
});
