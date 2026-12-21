import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const state = require(path.join(ROOT, 'packages/npm/assets/core/state.js'));
const Prismata = require(path.join(ROOT, 'packages/npm/assets/prismata.js'));
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/seed.json'), 'utf8'));

function parseRgba(css) {
  const m = /^rgba?\(([^)]+)\)$/.exec(css.trim());
  assert.ok(m, `Expected rgba(...) paint, got "${css}"`);
  const parts = m[1].split(',').map((s) => Number(s.trim()));
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
}

function sameRgba(actual, [r, g, b, a], label) {
  const got = parseRgba(actual);
  for (let i = 0; i < 3; i++) {
    assert.ok(Math.abs(got[i] - [r, g, b][i]) <= 1, `${label}: channel ${i} got ${got[i]}, want ${[r, g, b][i]} (${actual})`);
  }
  assert.ok(Math.abs(got[3] - a) <= 0.002, `${label}: alpha got ${got[3]}, want ${a} (${actual})`);
}

function ownColour(T, O) {
  let c = T.colours.canvas.rgb.slice();
  const over = (rgb, a) => {
    c = c.map((v, i) => v * (1 - a) + rgb[i] * a);
  };
  if (O.dim) {
    const d = T.colours['mirage-fill'];
    over(d.rgb, d.alpha * O.dim);
  }
  if (O.fill) {
    const f = T.colours[O.fill];
    over(f.rgb, f.alpha);
  }
  return c.map((v) => Math.round(v));
}

test('state.OVERLAYS and state.overlayFor handle all five overlays, unknown inputs, and Frost panels on Reverie', () => {
  assert.deepEqual(state.OVERLAYS, ['glimmer', 'reverie', 'oasis', 'aura', 'sky']);
  for (const name of state.OVERLAYS) {
    assert.equal(state.overlayFor(name), name);
  }
  assert.equal(state.overlayFor(undefined), 'glimmer');
  assert.equal(state.overlayFor('nonsense'), 'glimmer');
  assert.equal(state.overlayFor('reverie', 'frost'), 'glimmer');
  assert.equal(state.overlayFor('oasis', 'frost'), 'oasis');
});

test('Prismata.normalize accepts valid overlay names and falls back to glimmer', () => {
  assert.equal(Prismata.normalize({ overlay: 'nonsense' }).overlay, 'glimmer');
  assert.equal(Prismata.normalize({}).overlay, 'glimmer');
  for (const name of state.OVERLAYS) {
    assert.equal(Prismata.normalize({ overlay: name }).overlay, name);
  }
});

test('resolved overlay and accessible paints match seed.json across all palettes and modes', () => {
  const accAlpha = seed.overlays.accessible.opacity;
  const specs = Object.fromEntries(seed.explorations.overlays.map((o) => [o.name.toLowerCase(), o]));

  for (const [palette, modes] of Object.entries(seed.palettes)) {
    for (const mode of ['light', 'dark']) {
      const T = modes[mode];
      const tokens = Prismata.resolve({ palette }, mode);
      const reduced = Prismata.resolve({ palette, reduced: true }, mode);

      // Glimmer: top resin-fill, bottom half mirage-fill
      const glimmerMatch = /^linear-gradient\((rgba?\([^)]+\)),\s*(rgba?\([^)]+\))\),\s*(rgba?\([^)]+\))$/.exec(tokens['--pr-overlay-glimmer']);
      assert.ok(glimmerMatch, `${palette} ${mode}: unexpected glimmer paint ${tokens['--pr-overlay-glimmer']}`);
      assert.equal(glimmerMatch[1], glimmerMatch[2]);
      sameRgba(glimmerMatch[1], [...T.colours['resin-fill'].rgb, T.colours['resin-fill'].alpha], `${palette} ${mode} glimmer top`);
      sameRgba(glimmerMatch[3], [...T.colours['mirage-fill'].rgb, T.colours['mirage-fill'].alpha * 0.5], `${palette} ${mode} glimmer bottom`);

      // Reverie: frost-fill
      sameRgba(tokens['--pr-overlay-reverie'], [...T.colours['frost-fill'].rgb, T.colours['frost-fill'].alpha], `${palette} ${mode} reverie`);

      // Oasis: haze-fill at 0.85 opacity baked into alpha
      sameRgba(tokens['--pr-overlay-oasis'], [...T.colours['haze-fill'].rgb, T.colours['haze-fill'].alpha * specs.oasis.opacity], `${palette} ${mode} oasis`);

      // Aura: stone-fill
      sameRgba(tokens['--pr-overlay-aura'], [...T.colours['stone-fill'].rgb, T.colours['stone-fill'].alpha], `${palette} ${mode} aura`);

      // Sky: atmosphere over canvas
      assert.equal(tokens['--pr-overlay-sky'], `var(--pr-atmosphere-image) ${T.colours.canvas.sketch.slice(0, 7)}`);
      assert.equal(tokens['--pr-overlay-sky-accessible'], `var(--pr-atmosphere-image) ${T.colours.canvas.sketch.slice(0, 7)}`);

      // Accessible variants and reduced: true
      for (const name of ['glimmer', 'reverie', 'oasis', 'aura']) {
        const wantRgb = ownColour(T, specs[name]);
        sameRgba(tokens[`--pr-overlay-${name}-accessible`], [...wantRgb, accAlpha], `${palette} ${mode} ${name} accessible`);
        assert.equal(reduced[`--pr-overlay-${name}`], tokens[`--pr-overlay-${name}-accessible`], `${palette} ${mode} reduced ${name}`);
      }
      assert.equal(reduced['--pr-overlay-sky'], tokens['--pr-overlay-sky-accessible']);
      assert.equal(reduced['--pr-overlay-grain'], 'none');
    }
  }
});

test('exportCSS({ overlay }) switches the chosen overlay on at :root', () => {
  const css = Prismata.exportCSS({ overlay: 'sky' });
  assert.match(css, /:root:not\(\[data-prismata-overlay\]\)[^}]*--pr-overlay-name:\s*sky/);
  assert.match(css, /:root:not\(\[data-prismata-overlay\]\)[^}]*--pr-overlay-is-sky:\s*;/);
});

test('check-record carries every role with empty NOT_CARRIED and zero misses', async () => {
  const { distance } = await import('../tools/check-record.mjs');
  const d = distance();
  assert.deepEqual(d.notCarried, []);
  assert.deepEqual(d.misses, []);
});

test('surfaces.stacking matches seed.hierarchy and mirage surface is named Overlay with no material', () => {
  const surfaces = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/surfaces.json'), 'utf8'));
  assert.deepEqual(surfaces.stacking, {
    allowed: seed.hierarchy.allowed,
    conditional: seed.hierarchy.conditional,
    never: seed.hierarchy.banned,
    framing: seed.hierarchy.framing,
  });
  const ov = surfaces.surfaces.find((s) => s.id === 'overlay');
  assert.ok(ov);
  assert.equal(ov.name, 'Overlay');
  assert.equal(ov.class, '.pr-overlay');
  assert.deepEqual(ov.materials, []);
  const alias = surfaces.surfaces.find((s) => s.id === 'mirage');
  assert.ok(alias);
  assert.equal(alias.deprecated, true);
  assert.equal(alias.aliasOf, 'overlay');
  assert.equal(alias.class, '.pr-mirage');
  assert.deepEqual(alias.materials, []);
});
