import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const fidelity = require(path.join(root, 'packages/npm/assets/core/fidelity.js'));
const measured = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/measurements/2026-12-13-glass-refraction.json'), 'utf8'));
const values = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/values.json'), 'utf8'));

const SHAPES = {
  24: [160, 24, 12],
  32: [160, 32, 16],
  44: [160, 44, 22],
  56: [160, 56, 26],
  72: [160, 72, 26],
  96: [160, 96, 26],
  120: [160, 120, 26],
  160: [160, 160, 26],
  300: [300, 300, 26],
  430: [430, 430, 0],
};

test('at the middle of a side, for every size and both materials, bendAt is within 0.7pt of each sample', () => {
  for (const [material, key] of [['resin', '0.3'], ['frost', '0.5']]) {
    for (const [shortStr, profile] of Object.entries(measured.profiles[key])) {
      const [width, height, radius] = SHAPES[shortStr];
      const shape = { width, height, radius, material };
      for (let k = 1; k < profile.length; k++) {
        const y = k / 2 + 0.25;
        const { dx, dy } = fidelity.bendAt(width / 2, y, shape);
        assert.ok(Math.abs(dx) < 1e-6, `${material} ${shortStr} k=${k}: expected centre column dx≈0, got ${dx}`);
        const expected = Math.max(0, profile[k]);
        assert.ok(
          Math.abs(dy - expected) <= 0.7,
          `${material} ${shortStr} k=${k} (d=${y}): got ${dy.toFixed(3)}, expected ${expected} (err=${Math.abs(dy - expected).toFixed(3)})`,
        );
      }
    }
  }
});

test('300 x 300, radius 26, Resin: corner diagonal 2.5pt deep is 14.7 ± 1; corner-side join 0.6pt deep is 40° ± 2°', () => {
  const shape = { width: 300, height: 300, radius: 26, material: 'resin' };
  const c = 26 - (26 - 2.5) / Math.SQRT2;
  const diag = fidelity.bendAt(c, c, shape);
  const mag = Math.hypot(diag.dx, diag.dy);
  assert.ok(Math.abs(mag - 14.7) <= 1, `diagonal 2.5pt deep: got ${mag.toFixed(2)}, want 14.7 ± 1`);

  const join = fidelity.bendAt(0.6, 26, shape);
  const deg = Math.atan2(join.dy, join.dx) * 180 / Math.PI;
  assert.ok(Math.abs(deg - 40) <= 2, `corner-side join direction: got ${deg.toFixed(2)}°, want 40° ± 2°`);
});

test('over the corner of each measured shape, both materials, the mean error is at most 1pt', () => {
  for (const material of ['resin', 'frost']) {
    for (const [shortStr, entry] of Object.entries(measured.corners[material])) {
      const shape = { width: entry.width, height: entry.height, radius: entry.radius, material };
      let sum = 0;
      for (const [x, y, dx, dy] of entry.samples) {
        const got = fidelity.bendAt(x, y, shape);
        sum += Math.hypot(dx - got.dx, dy - got.dy);
      }
      const mean = sum / entry.samples.length;
      assert.ok(mean <= 1.0, `${material} ${shortStr}: mean corner error ${mean.toFixed(3)}pt exceeds 1.0pt`);
    }
  }
});

test('the centre does not move; a point deeper than 30pt does not move', () => {
  const big = { width: 300, height: 300, radius: 26, material: 'frost' };
  assert.deepEqual(fidelity.bendAt(150, 150, big), { dx: 0, dy: 0 });
  assert.deepEqual(fidelity.bendAt(35, 35, big), { dx: 0, dy: 0 });
  assert.deepEqual(fidelity.bendAt(150, 31, big), { dx: 0, dy: 0 });
});

test('a 1 x 1 shape and a radius larger than half the short side do not throw', () => {
  const tiny = { width: 1, height: 1, radius: 10, material: 'resin' };
  const p = fidelity.bendAt(0.5, 0.5, tiny);
  assert.ok(Number.isFinite(p.dx) && Number.isFinite(p.dy));
  const m1 = fidelity.bendMap(tiny);
  assert.equal(m1.width, 1);
  assert.equal(m1.height, 1);
  assert.equal(m1.data.length, 4);

  const pill = { width: 40, height: 24, radius: 30, material: 'frost' };
  const q = fidelity.bendAt(12, 2, pill);
  assert.ok(Number.isFinite(q.dx) && Number.isFinite(q.dy));
  const m2 = fidelity.bendMap(pill);
  assert.equal(m2.width, 40);
  assert.equal(m2.height, 24);
  assert.equal(m2.data.length, 40 * 24 * 4);
});

test('values.json gives Resin 0.3 and 0.3, Frost 0.5 and 0.5, the settings BEND was measured at', () => {
  const m = values.primitive.material;
  assert.equal(m.resinDistortion.value, 0.3);
  assert.equal(m.resinDepth.value, 0.3);
  assert.equal(m.frostDistortion.value, 0.5);
  assert.equal(m.frostDepth.value, 0.5);
});

test('bendMap encodes the centre as 128 and edges inward within reach', () => {
  const shape = { width: 130, height: 44, radius: 22, material: 'resin' };
  const map = fidelity.bendMap(shape);
  assert.equal(map.width, 130);
  assert.equal(map.height, 44);
  assert.ok(map.reach >= 20);
  const mid = (22 * 130 + 65) * 4;
  assert.deepEqual([...map.data.subarray(mid, mid + 4)], [128, 128, 128, 255]);
  const top = (0 * 130 + 65) * 4;
  assert.ok(map.data[top + 1] > 128, `top edge green channel should bend inward (>128), got ${map.data[top + 1]}`);
});
