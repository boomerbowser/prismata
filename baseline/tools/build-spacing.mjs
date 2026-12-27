// Writes record/spacing.json: the spacing steps and the rooms as numbers (RS-1, Meridian, 26 December
// 2026; REVIEW.md, "Spacing by relationship, room, and text growth"). What was ruled is in the record
// that draws the boards (seed.json `spacingSteps`, from refinements.json RS-1): each step as the gap
// floor times a plain number, and each room as a count of columns with its margin. This tool makes the
// numbers from those, the floors (R-41) and the sizing contract's smallest column, and writes the sum
// beside each. The builder draws from this file, so it is part of the record's hash (build-stamp.mjs).
//
//   node baseline/tools/build-spacing.mjs [--check]     --check fails when the file is not current
import fs from 'node:fs';
import path from 'node:path';

const BASE = path.resolve(import.meta.dirname, '..');
const OUT = path.join(BASE, 'record/spacing.json');
const read = (f) => JSON.parse(fs.readFileSync(path.join(BASE, f), 'utf8'));

export function buildSpacing(given) {
  const seed = given || read('record/seed.json'), sizing = read('record/sizing.json');
  const S = seed.spacingSteps, D = seed.spacingProposal.densities;
  const scale = (seed.spacingProposal.scale.match(/\(([\d, ]+)\)/) || [])[1].split(',').map(Number);
  const relations = {};
  for (const d of Object.keys(D)) relations[d] = Object.fromEntries(S.steps.map((s) => [s.id, s.times.map((t) => t * D[d].floors.gap)]));
  /* A room starts where its columns fit inside its own margin, at comfortable density; compact takes
     the same thresholds, and its smaller steps leave the columns a little wider. */
  const column = sizing.min.column.value.comfortable, C = relations.comfortable, F = D.comfortable.floors;
  const len = (k) => (k in F ? F[k] : C[k][0]), word = (k) => (k === 'textEdge' ? 'text edge' : k);
  const rooms = S.rooms.map((r) => ({ id: r.id, name: r.name, columns: r.columns,
    from: r.columns * column + r.gaps.reduce((a, g) => a + len(g), 0) + 2 * len(r.margin),
    sum: [(r.columns > 1 ? r.columns + ' × ' : '') + 'column', ...r.gaps.map(word), '2 × ' + word(r.margin)].join(' + '),
    margin: r.margin, between: r.between, says: r.says }));
  return {
    $about: 'Prismata’s spacing steps and rooms as numbers (RS-1, ruled 26 December 2026). Written by baseline/tools/build-spacing.mjs from record/seed.json (spacingSteps, the floors) and record/sizing.json (the smallest column); never edited by hand.',
    unit: S.unit, scale, column,
    steps: S.steps.map((s) => ({ id: s.id, times: s.times, says: s.says })), relations, rooms,
    rearranged: S.rearranged,
    textGrowth: 'The floors and the steps stay as they are when text is enlarged (S-11).',
    floors: Object.fromEntries(Object.keys(D).map((d) => [d, D[d].floors])),
    card: Object.fromEntries(Object.keys(D).map((d) => [d, sizing.min.card.value[d]])),
    offScale: Object.entries(relations).flatMap(([d, r]) => Object.entries(r).flatMap(([k, v]) => v.filter((x) => !scale.includes(x)).map((x) => `${d} ${k} ${x}`))),
  };
}
export function checkSpacingRecord(given) {
  const want = JSON.stringify(buildSpacing(given), null, 1) + '\n';
  if (!fs.existsSync(OUT)) return ['record/spacing.json is missing: run tools/build-spacing.mjs'];
  return fs.readFileSync(OUT, 'utf8') === want ? [] : ['record/spacing.json is not what tools/build-spacing.mjs writes from the record: run it'];
}
if (import.meta.url === 'file://' + process.argv[1]) {
  if (process.argv.includes('--check')) { const f = checkSpacingRecord(); if (f.length) { console.error(f.join('\n')); process.exit(1); } console.log('record/spacing.json is current'); }
  else { const out = buildSpacing(); fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n'); console.log(JSON.stringify({ relations: out.relations, rooms: out.rooms.map((r) => r.from + ' = ' + r.sum), offScale: out.offScale })); }
}
