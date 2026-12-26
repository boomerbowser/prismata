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
  { id: 'bound', times: [0.25, 0.5], drawn: true, says: 'A label and what it names; a note under what it explains; a title and its text.' },
  { id: 'item', times: [1], drawn: true, says: 'One thing and the next of its kind: a field and the next field, a tile and the next tile, a button and the next button.' },
  { id: 'group', times: [1.5], isNew: true, says: 'One group of things and the next group.' },
  { id: 'section', times: [2], isNew: true, says: 'One titled section and the next; the content and its closing actions.' },
  { id: 'region', times: [3], isNew: true, says: 'One region of a view and the next, where there is room for it.' },
];
const relations = {};
for (const d of Object.keys(D)) {
  const g = D[d].floors.gap;
  relations[d] = Object.fromEntries(STEPS.map((s) => [s.id, s.times.map((t) => t * g)]));
}
/* Room: how many of the smallest column fit across a container. The column is the sizing contract's own
   (the 320pt screen less its text edge each side, comfortable), so one column is the smallest screen.
   Each room starts where its columns fit inside that room's own margin, the columns an item step apart
   and a side region a region step away. The thresholds are sums of values already here, at comfortable
   density, and are the same for compact (whose smaller steps only leave the columns a little wider). */
const column = sizing.min.column.value.comfortable, C = relations.comfortable, edge = D.comfortable.floors.textEdge;
const rooms = [
  { id: 'one', name: 'One column', from: column + 2 * edge, sum: 'column + 2 × text edge', margin: 'textEdge', between: 'section', says: 'Blocks stack, a section step apart, inside the text edge.' },
  { id: 'two', name: 'Two columns', from: 2 * column + C.item[0] + 2 * C.section[0], sum: '2 × column + item + 2 × section', margin: 'section', between: 'region', says: 'Things of a kind sit side by side; blocks a region step apart.', isNew: true },
  { id: 'three', name: 'Three columns', from: 3 * column + C.item[0] + C.region[0] + 2 * C.region[0], sum: '3 × column + item + region + 2 × region', margin: 'region', between: 'region', says: 'A side region sits beside the main one, a region step away.', isNew: true },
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
