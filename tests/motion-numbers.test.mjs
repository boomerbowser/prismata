// N-5 (proposals/2026-12-21-native-export-request.md): every keyframe is also published as
// numbers, and the numbers say what the CSS says.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { framesOf, cssOf, AREA } = require('../tools/motion-numbers.cjs');
const { recipes } = JSON.parse(fs.readFileSync(new URL('../packages/npm/tokens/motion-recipes.json', import.meta.url), 'utf8'));

/* Two frames agree when every number in one is within AREA of the same number in the other. */
const near = (a, b, where) => {
  if (typeof a === 'number' && typeof b === 'number') { assert.ok(Math.abs(a - b) <= AREA, `${where}: ${a} against ${b}`); return; }
  if (a && typeof a === 'object') {
    assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), where);
    for (const k of Object.keys(a)) near(a[k], b[k], `${where}.${k}`);
    return;
  }
  assert.equal(a, b, where);
};

test('every recipe with keyframes carries them as numbers too, one frame for each', () => {
  for (const r of recipes) {
    if (!r.keyframes) continue;
    assert.ok(Array.isArray(r.frames), `${r.id} has no frames`);
    assert.equal(r.frames.length, r.keyframes.length, r.id);
    assert.deepEqual(r.frames, framesOf(r.keyframes), `${r.id}: frames were not written from its keyframes`);
  }
});

test('the numbers written back as CSS read as the same numbers, property for property', () => {
  for (const r of recipes) {
    if (!r.keyframes) continue;
    r.frames.forEach((f, i) => {
      const back = cssOf(f);
      assert.deepEqual(Object.keys(back).sort(), Object.keys(r.keyframes[i]).sort(), `${r.id}[${i}] properties`);
      near(framesOf([back])[0], f, `${r.id}[${i}]`);
    });
  }
});

test('a deformation that keeps its area is one stretch; one that changes it stays two factors', () => {
  let stretches = 0;
  for (const r of recipes) for (const f of r.frames || []) for (const op of f.transform || []) {
    if (op.fn === 'stretch') { stretches += 1; assert.ok(op.x > 0); }
    if (op.fn === 'scale' && op.x != null) assert.ok(Math.abs(op.x * op.y - 1) > AREA, `${r.id}: ${op.x} x ${op.y} keeps its area and should be a stretch`);
  }
  assert.ok(stretches > 0);
});
