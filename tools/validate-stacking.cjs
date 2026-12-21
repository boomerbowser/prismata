/* Enforce the material stacking contract on the component catalogue (R-9, R-10, P-49 A).
 *
 * Haze and Stone never stand on their own: every catalogue entry whose surfaces include Haze or
 * Stone carries a Resin or a Frost frame (Resin if it is interactive, Frost if it is static:
 * seed.hierarchy.framing), or names in `partOf` the framed component it is drawn inside (a
 * chart's plot, a tree's rows, a badge on a card). A `partOf` that names nothing, or a chain
 * that never reaches a frame, fails. Stage 6 retired the waiver list (tools/unframed.json).
 *
 *   node tools/validate-stacking.cjs
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const surfacesDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/surfaces.json'), 'utf8'));
const catalogueDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/catalogue.json'), 'utf8'));

const byId = Object.fromEntries(surfacesDoc.surfaces.map((s) => [s.id, s]));
const components = (catalogueDoc.categories || []).flatMap((cat) => cat.components || []);
const byComponent = new Map(components.map((c) => [c.id, c]));
const materialsOf = (c) => new Set((Array.isArray(c.surface) ? c.surface : [c.surface]).flatMap((id) => byId[id]?.materials || []));
const isFramed = (c) => { const m = materialsOf(c); return m.has('Resin') || m.has('Frost'); };

const failures = [];
const parts = [];
for (const c of components) {
  const m = materialsOf(c);
  if (m.has('Plastic') && (m.has('Haze') || m.has('Stone')) && !isFramed(c)) failures.push(`"${c.id}": Haze and Stone never sit on Plastic (R-10)`);
  const needsFrame = (m.has('Haze') || m.has('Stone')) && !isFramed(c);
  if (!needsFrame) continue;
  if (!c.partOf) { failures.push(`unframed Haze/Stone component "${c.id}" (${[].concat(c.surface).join(', ')}) has no Resin or Frost frame and names no framed parent in partOf`); continue; }
  let parent = byComponent.get(c.partOf), hops = 0;
  while (parent && !isFramed(parent) && parent.partOf && hops < 5) { parent = byComponent.get(parent.partOf); hops += 1; }
  if (!parent) failures.push(`"${c.id}" is partOf "${c.partOf}", which is not a catalogue component`);
  else if (!isFramed(parent)) failures.push(`"${c.id}" is partOf "${c.partOf}", which never reaches a Resin or Frost frame`);
  else parts.push(c.id);
}

console.log(JSON.stringify({ checked: components.length, partOf: parts.length, unframed: 0, failures }, null, 2));
if (failures.length) process.exit(1);
