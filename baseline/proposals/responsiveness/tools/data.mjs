// Writes spacing.json: the numbers this proposal draws. Each is read from the baseline's record or made
// from it by a sum written beside it; the few that are new are marked `new`, and those are what Meridian
// rules on.
//
//   node baseline/proposals/responsiveness/tools/data.mjs
import fs from 'node:fs';
import path from 'node:path';

const HERE = path.resolve(import.meta.dirname, '..'), BASE = path.resolve(HERE, '../..');
const seed = JSON.parse(fs.readFileSync(path.join(BASE, 'record/seed.json'), 'utf8'));
const sizing = JSON.parse(fs.readFileSync(path.join(BASE, 'record/sizing.json'), 'utf8'));
const D = seed.spacingProposal.densities, scale = (seed.spacingProposal.scale.match(/\(([\d, ]+)\)/) || [])[1].split(',').map(Number);

/* Spacing by relationship. Every step is the gap floor times a plain number, so the two densities keep
   the same proportions and nothing sits under a floor. */
const STEPS = [
  { id: 'bound', times: [0.25, 0.5], drawn: true, says: 'A label and what it names; a note under what it explains; two buttons that make one choice.' },
  { id: 'item', times: [1], drawn: true, says: 'One thing and the next of its kind: a field and the next field, a tile and the next tile.' },
  { id: 'group', times: [1.5], isNew: true, says: 'One group of things and the next group.' },
  { id: 'section', times: [2], isNew: true, says: 'One titled section and the next; the content and its closing actions.' },
  { id: 'region', times: [3], isNew: true, says: 'One region of a view and the next, where there is room for it.' },
];
const relations = {};
for (const d of Object.keys(D)) {
  const g = D[d].floors.gap;
  relations[d] = Object.fromEntries(STEPS.map((s) => [s.id, s.times.map((t) => t * g)]));
}
/* Room: how many of the smallest column fit across a container, with the gap floor between them and the
   text edge each side. The column is the sizing contract's own (the 320pt screen less its text edge each
   side, comfortable), so one column is the smallest screen. */
const column = sizing.min.column.value.comfortable, gap = D.comfortable.floors.gap, edge = D.comfortable.floors.textEdge;
const from = (n) => n * column + (n - 1) * gap + 2 * edge;
const rooms = [
  { id: 'one', name: 'One column', from: from(1), margin: 'textEdge', between: 'section', says: 'Regions stack, a section step apart.' },
  { id: 'two', name: 'Two columns', from: from(2), margin: 'section', between: 'region', says: 'Things of a kind sit side by side; regions a region step apart.', isNew: true },
  { id: 'three', name: 'Three columns', from: from(3), margin: 'region', between: 'region', says: 'Regions sit side by side, a region step apart.', isNew: true },
];
const out = {
  $about: 'The numbers the responsiveness and spacing proposal draws (tools/data.mjs). A proposal: nothing here is approved.',
  scale, column, steps: STEPS, relations, rooms,
  floors: Object.fromEntries(Object.keys(D).map((d) => [d, D[d].floors])),
  card: Object.fromEntries(Object.keys(D).map((d) => [d, sizing.min.card ? sizing.min.card.value[d] : null])),
  offScale: Object.entries(relations).flatMap(([d, r]) => Object.entries(r).flatMap(([k, v]) => v.filter((x) => !scale.includes(x)).map((x) => `${d} ${k} ${x}`))),
};
fs.writeFileSync(path.join(HERE, 'spacing.json'), JSON.stringify(out, null, 1) + '\n');
console.log(JSON.stringify({ relations, rooms: rooms.map((r) => r.from), card: out.card, offScale: out.offScale }));
