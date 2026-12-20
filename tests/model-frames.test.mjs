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
