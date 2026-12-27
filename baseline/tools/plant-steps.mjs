// Planted errors for the steps check (RS-1): each is put into a copy of the pages, and
// tools/check-steps.mjs must name it.
//   node tools/plant-steps.mjs [file.sketch]      default: "Prismata Baseline/02 Guides.sketch"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSketch } from './extract-record.mjs';
import { checkSteps } from './check-steps.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2] || path.join(ROOT, 'Prismata Baseline/02 Guides.sketch');
const orig = readSketch(file).pages.map((p) => JSON.stringify(p));
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));
const board = (pg, name) => { for (const p of pg) for (const a of p.layers) if (a.name === name) return a; throw new Error('no board ' + name); };
const find = (l, pred) => { for (const c of l.layers || []) { if (pred(c)) return c; const d = find(c, pred); if (d) return d; } return null; };
const said = (l) => (l.attributedString && l.attributedString.string) || '';
// the first mark on a board whose label matches: its line and its label
const mark = (ab, re) => { const k = ab.layers, i = k.findIndex((l, j) => l.name === 'Measure label' && re.test(said(l)) && k[j - 3] && k[j - 3].name === 'Measure'); if (i < 0) throw new Error('no mark ' + re); return { line: k[i - 3], label: k[i] }; };
const say = (l, t) => { l.attributedString.string = t; };
const AR = 'Arrangements / Comfortable / Light', RM = 'Room / Comfortable / Light', MO = 'More arrangements / Compact / Dark', GR = 'When text grows / Comfortable / Light';
const plants = [
  ['a mark 4pt longer than it says', /Arrangements Comfortable Light: a mark says "group 24" and is 28 long/, (pg) => { mark(board(pg, AR), /^group 24$/).line.frame.height += 4; }],
  ['a group step drawn and marked at 20', /Arrangements Comfortable Light: a mark says "group 20"; the record's group at comfortable density is 24/, (pg) => { const m = mark(board(pg, AR), /^group 24$/); m.line.frame.height = 20; say(m.label, 'group 20'); }],
  ['the compact item step marked with the comfortable value', /More arrangements Compact Dark: a mark says "item 16"/, (pg) => { const m = mark(board(pg, MO), /^item 8$/); m.line.frame.height = 16; say(m.label, 'item 16'); }],
  ['a specimen moved 3pt away from its mark', /Arrangements Comfortable Light: the mark "group 24" does not run from the edge of one part/, (pg) => { const ab = board(pg, AR), k = ab.layers, i = k.indexOf(mark(ab, /^group 24$/).label); let j = i; while (!/^Comp \//.test(k[j].name)) j--; k[j].frame.y += 3; }],
  ['a doubled step where the rule keeps it', /When text grows Comfortable Light: a mark says "group 48"; the record's group at comfortable density is 24/, (pg) => { const ab = board(pg, GR), k = ab.layers, j = k.findIndex((l) => /2x \/ floors 1x$/.test(l.name)), i = k.findIndex((l, n) => n > j && l.name === 'Measure label' && /^group 24$/.test(said(l))); k[i - 3].frame.height = 48; say(k[i], 'group 48'); }],
  ['a fill 4pt nearer its frame', /Room Comfortable Light: a fill inside its frame 12, the floor is 16/, (pg) => { const h = find(board(pg, RM), (l) => / \/ Haze$/.test(l.name)); h.frame.x -= 4; }],
  ['text 8pt nearer the side of its fill', /Room Comfortable Light: text to the side of its fill 16, the floor is 24/, (pg) => { const c = find(board(pg, RM), (l) => /^Comp \//.test(l.name)), t = find(c, (l) => l._class === 'text' && /^Tile/.test(l.name)); t.frame.x -= 8; }],
  ['two panels 4pt nearer each other', /Room Comfortable Light: panel to panel 12, the floor is 16/, (pg) => { const c = board(pg, RM).layers.find((l) => l.name === 'Comp / view / two'), rs = []; (function w(l) { for (const x of l.layers || []) { if (/ \/ Resin$/.test(x.name)) rs.push([x, l]); w(x); } })(c); const [a] = rs.filter(([x]) => x.frame.x > rs[0][0].frame.x + 10).sort((p, q) => p[0].frame.y - q[0].frame.y || p[0].frame.x - q[0].frame.x); a[0].frame.x -= 4; }],
  ['a board left out', /More arrangements has no Compact Dark board/, (pg) => { for (const p of pg) p.layers = p.layers.filter((a) => a.name !== MO); }],
  ['a step changed in the record and spacing.json not written again', /record\/spacing\.json is not what tools\/build-spacing\.mjs writes/, (pg, sd) => { sd.spacingSteps.steps.find((x) => x.id === 'group').times = [2]; }],
  ['a requirement too long for its line', /Spacing guide \/ Floors \/ Light S-11 is 1354 wide in a box of 1240/, (pg) => { const t = find(pg.find((p) => p.name === 'Spacing Guide'), (l) => l.name === 'Requirement / S-11'); t.glyphBounds = '{{0, 3}, {1354, 16}}'; }],
  ['a page left out', /the page Room is missing/, (pg) => { const i = pg.findIndex((p) => p.name === 'Room'); pg.splice(i, 1); }],
];
let bad = 0;
for (const [name, want, fn] of plants) {
  const pages = orig.map((t) => JSON.parse(t)), sd = structuredClone(seed), fails = [];
  try { fn(pages, sd); } catch (e) { console.log('CANNOT   ' + name + ': ' + e.message); bad++; continue; }
  checkSteps(pages, sd, fails);
  const ok = fails.some((f) => want.test(f)); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name);
  if (!ok) console.log(fails.slice(0, 4).map((f) => '  - ' + f).join('\n') || '  (no mismatch at all)');
}
{ const fails = []; checkSteps(orig.map((t) => JSON.parse(t)), seed, fails); if (fails.length) { bad++; console.log('the untouched file fails: ' + fails.slice(0, 3).join(' / ')); } }
console.log((plants.length - bad) + ' of ' + plants.length + ' caught');
process.exit(bad ? 1 : 0);
