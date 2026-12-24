// The native motion recipes (R-71): what core publishes is the record's, in core's shapes, and Swift has them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(import.meta.dirname, '..'), require = createRequire(import.meta.url);
const record = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/native.json'), 'utf8'));
const file = path.join(root, 'packages/npm/tokens/native-recipes.json'), out = JSON.parse(fs.readFileSync(file, 'utf8'));
const spring = require('../packages/npm/assets/core/spring.js');

test('the published file is what the generator writes from the record', () => {
  assert.equal(fs.readFileSync(file, 'utf8'), JSON.stringify(require('../tools/build-native-recipes.cjs').build(), null, 1) + '\n');
  assert.deepEqual(out.recipes.map((r) => r.id), record.recipes.map((r) => r.id));
  assert.equal(out.recipes.length, 11);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'packages/npm/package.json'), 'utf8'));
  assert.equal(pkg.exports['./native-recipes'], './tokens/native-recipes.json', 'a library can import it');
});

test('every frame carries the record\'s numbers, and a resting property is left out of all of them', () => {
  for (const r of record.recipes) {
    const o = out.recipes.find((x) => x.id === r.id);
    assert.equal(o.duration, r.duration, r.id); assert.equal(o.timing, r.timing); assert.equal(o.frames.length, r.keyframes.length);
    r.keyframes.forEach((k, i) => {
      const f = o.frames[i], t = Object.fromEntries((f.transform || []).map((x) => [x.fn + (x.axis || ''), x]));
      assert.equal(f.offset, k.offset);
      if (t.translatey) assert.equal(t.translatey.distance.unit === '%' ? `${t.translatey.distance.value}%` : t.translatey.distance.value, k.ty, `${r.id} ty`); else assert.ok(r.keyframes.every((q) => q.ty === 0), `${r.id}: a moved ty is missing`);
      if (t.stretch) assert.deepEqual([t.stretch.x, t.stretch.y], [k.sx, k.sy], `${r.id} stretch`); else if (!t.scale) assert.ok(r.keyframes.every((q) => q.sx === 1 && q.sy === 1), `${r.id}: a stretch is missing`);
      if ('opacity' in f) assert.equal(f.opacity, k.op); else assert.ok(r.keyframes.every((q) => q.op === 1));
      assert.equal(f.reveal, k.w); assert.equal(f.grow, k.grow);
      if (o.tracks && o.tracks.bend) assert.deepEqual(o.tracks.bend[i], { state: k.m.bend || 'rest', amount: k.m.amount || 0 });
      if (o.tracks && o.tracks.depth) assert.equal(o.tracks.depth[i], k.m.depth ?? null);
    });
    if (r.spring) { assert.equal(o.spring.stiffness, r.spring.stiffness); assert.deepEqual(o.spring.platform, spring.toPlatform(r.spring)); }
  }
});

test('focus at room distance never overshoots, and leaves backwards in two thirds of the time, as the record says', () => {
  const f = out.recipes.find((r) => r.id === 'focus-move'), rec = record.recipes.find((r) => r.id === 'focus-move');
  assert.equal(f.overshoot, 'never'); assert.equal(rec.damping, 1);
  assert.match(rec.use, /plays it backwards in two thirds of the time/);
  assert.deepEqual(f.leaving, { reversed: true, durationRatio: 0.6667 });
  assert.equal(f.frames.at(-1).transform[0].distance.value, -record.room.rise, 'it rises the room\'s rise');
  assert.equal(out.recipes.find((r) => r.id === 'sheet-detent').springCritical.dampingRatio, 1);
  const k = out.recipes.find((r) => r.id === 'keyboard-track'); assert.equal(k.duration, null); assert.deepEqual(k.frames, []);
});

test('the tiers and device classes are the record\'s, and Swift names every recipe that has frames', () => {
  assert.deepEqual(out.tiers, record.profiles.tiers); assert.deepEqual(out.classes, record.profiles.classes);
  const swift = fs.readFileSync(path.join(root, 'packages/swift/Sources/PrismataCore/PrismataMotion.swift'), 'utf8');
  const name = (id) => id.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const playable = out.recipes.filter((r) => r.frames.length);
  for (const r of playable) assert.ok(swift.includes(`public static let ${name(r.id)}: PrismataRecipe = PrismataRecipe(id: "${r.id}", category: "Native", duration: ${r.duration},`), r.id);
  assert.ok(swift.includes(`public static let native: [PrismataRecipe] = [${playable.map((r) => name(r.id)).join(', ')}]`));
  assert.ok(swift.includes('neverOvershoots: true, leavingDurationRatio: 0.6667'));
  assert.ok(!swift.includes('keyboardTrack'), 'keyboard-track has nothing to play');
});
