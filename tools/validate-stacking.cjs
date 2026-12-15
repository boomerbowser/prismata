/* Enforce the material stacking contract on the component catalogue.
 *
 * Every catalogue entry whose surfaces include Haze or Stone must also carry a
 * Resin or Frost frame, unless listed in `tools/unframed.json` with either its
 * remediation stage or why it is strictly a fill, row, mark, or track inside
 * another framed surface. A stale entry in `unframed.json` fails as well.
 *
 *   node tools/validate-stacking.cjs
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const surfacesDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/surfaces.json'), 'utf8'));
const catalogueDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/catalogue.json'), 'utf8'));
const unframedDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/unframed.json'), 'utf8'));

const byId = Object.fromEntries(surfacesDoc.surfaces.map((s) => [s.id, s]));
const components = (catalogueDoc.categories || []).flatMap((cat) => cat.components || []);
const allowlisted = unframedDoc.components || {};

const failures = [];
const actualUnframed = new Set();

for (const c of components) {
  const list = Array.isArray(c.surface) ? c.surface : [c.surface];
  const mats = new Set();
  for (const id of list) {
    for (const m of (byId[id]?.materials || [])) mats.add(m);
  }
  const needsFrame = (mats.has('Haze') || mats.has('Stone')) && !mats.has('Resin') && !mats.has('Frost');
  if (!needsFrame) continue;
  actualUnframed.add(c.id);
  const entry = allowlisted[c.id];
  if (!entry) {
    failures.push(`unframed Haze/Stone component "${c.id}" (${list.join(', ')}) has no Resin/Frost frame and is not listed in tools/unframed.json`);
    continue;
  }
  const hasStage = typeof entry.stage === 'number' && Number.isFinite(entry.stage);
  const hasWhy = typeof entry.why === 'string' && entry.why.trim().length > 0;
  if (!hasStage && !hasWhy) {
    failures.push(`tools/unframed.json entry "${c.id}" needs a stage number or a non-empty why reason`);
  }
}

for (const id of Object.keys(allowlisted)) {
  if (!actualUnframed.has(id)) {
    failures.push(`tools/unframed.json lists "${id}", which is no longer an unframed Haze/Stone component`);
  }
}

console.log(JSON.stringify({ checked: components.length, unframed: actualUnframed.size, failures }, null, 2));
if (failures.length) process.exit(1);
