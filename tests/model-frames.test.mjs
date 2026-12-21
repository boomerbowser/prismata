// The model check places a state's layers by their box (baseline/tools/component-model.cjs):
// a hover face or focus ring drawn on one part, where the state names its neighbour, fails,
// whether the board draws the layer just after the part or after every part.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const M = require('../baseline/tools/component-model.cjs');

const patterns = { patterns: {}, stateLayers: [{ name: 'Face', families: ['convex'] }], notes: [], standIns: {}, glyphs: {} };
const model = (claim) => M.createModel({}, patterns, [{ category: 't', components: [{ id: 'bars', parts: [{ name: 'Bar 1', kind: 'mark', drawnAs: 'Bar' }, { name: 'Bar 2', kind: 'mark', drawnAs: 'Bar' }, { name: 'Bar 3', kind: 'mark', drawnAs: 'Bar' }], states: { hover: { parts: { [claim]: { family: 'convex' } } } } }] }]);
const box = (name, x) => ({ name, frame: { x, y: 0, width: 20, height: 40 } });
// the face drawn on the second bar, right after it
const after = { layers: [box('Bar', 0), box('Bar', 30), box('Face', 30), box('Bar', 60)] };
// the face drawn on the second bar, after every part
const last = { layers: [box('Bar', 0), box('Bar', 30), box('Bar', 60), box('Face', 30)] };

test('a layer on the part the state names passes', () => {
  assert.deepEqual(model('Bar 2').compareCell('bars', 'hover', 'convex', 'light', after), []);
  assert.deepEqual(model('Bar 2').compareCell('bars', 'hover', 'convex', 'light', last), []);
});
test('a layer on the neighbour of the part the state names fails', () => {
  for (const tree of [after, last]) {
    const p = model('Bar 3').compareCell('bars', 'hover', 'convex', 'light', tree);
    assert.equal(p.length, 1);
    assert.match(p[0], /"Face" is drawn on Bar 2, not on Bar 3/);
  }
});

// a ring round one item, where the state names the fill that holds them all
const held = M.createModel({}, { patterns: {}, stateLayers: [{ name: 'Focus halo', families: ['focus'] }], notes: [], standIns: {}, glyphs: {} }, [{ category: 't', components: [{ id: 'table', parts: [{ name: 'Fill', kind: 'pad', drawnAs: 'Haze', parts: [{ name: 'Cell 1', kind: 'label', drawnAs: 'Cell' }, { name: 'Cell 2', kind: 'label', drawnAs: 'Cell' }] }], states: { focus: { parts: { Fill: { family: 'focus' } } } } }] }]);
test('a ring round one item fails where the state names what holds it', () => {
  const tree = { layers: [{ name: 'Haze', frame: { x: 0, y: 0, width: 300, height: 200 } }, box('Cell', 20), { name: 'Cell', frame: { x: 120, y: 0, width: 20, height: 40 } }, { name: 'Focus halo', frame: { x: 116, y: -4, width: 28, height: 48 } }] };
  const p = held.compareCell('table', 'focus', 'focus', 'light', tree);
  assert.equal(p.length, 1);
  assert.match(p[0], /"Focus halo" is drawn on Cell 2, not on Fill/);
});
