// Planted errors for the motion timing study (M-6) and the spacing guide (SP-1).  node tools/plant-proposals.mjs <file.sketch>
// Each plant changes the file (or, for the last two, the record) and the check must name it.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), S = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plantp-'));
const FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
const work = path.join(S, 'work'); fs.mkdirSync(work);
execFileSync('unzip', ['-q', '-o', FILE, '-d', work]);
const pageFiles = fs.readdirSync(path.join(work, 'pages'));
const orig = Object.fromEntries(pageFiles.map((f) => [f, fs.readFileSync(path.join(work, 'pages', f), 'utf8')]));
const seedText = fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8');
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); find(c, pred, out); } return out; };
const board = (pages, nm) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === nm); if (a) return a; } throw new Error('no board ' + nm); };
const part = (b, group, nm) => find(b.layers.find((l) => l.name === group), (c) => c.name === nm);
const DB = 'Dark proposals study / ';
const T = 'Motion timing study / Prism / ', F = 'Spacing guide / Floors / ', P = 'Spacing guide / Today and the floor / ';
const plants = [
  ['a proposed bar drawn longer than its movement', /Motion timing study \/ Prism \/ Light press: proposed bar is 232pt, want 192pt/, (pg) => { find(board(pg, T + 'Light').layers.find((l) => l.name === 'Timing / press'), (c) => c.name === 'Bar / proposed')[0].layers.find((l) => l.name === 'Length').frame.width += 40; }],
  ['a keyframe tick moved', /Motion timing study \/ Prism \/ Dark hover: today ticks at/, (pg) => { const bar = find(board(pg, T + 'Dark').layers.find((l) => l.name === 'Timing / hover'), (c) => c.name === 'Bar / today')[0]; bar.layers.filter((l) => l.name === 'Tick')[1].frame.x += 30; }],
  ['a proposed pose no deeper than today’s', /Motion timing study \/ Prism \/ Light press: proposed pose is 126\.6×37\.9/, (pg) => { const g = board(pg, T + 'Light').layers.find((l) => l.name === 'Timing / press'), t = find(find(g, (c) => c.name === 'Pose / today')[0], (c) => c.name === 'Deepest')[0], p = find(find(g, (c) => c.name === 'Pose / proposed')[0], (c) => c.name === 'Deepest')[0]; p.frame.width = t.frame.width; p.frame.height = t.frame.height; }],
  ['a timing row missing', /Motion timing study \/ Prism \/ Dark: no row for drawer-in/, (pg) => { const b = board(pg, T + 'Dark'); b.layers = b.layers.filter((l) => l.name !== 'Timing / drawer-in'); }],
  ['a floor drawn tighter than the record', /Spacing guide \/ Floors \/ Light S-1: the marked distance is 8×2pt, want 24pt long/, (pg) => { part(board(pg, F + 'Light'), 'Tile / S-1', 'Dimension')[0].frame.width = 8; }],
  ['a floor’s number rewritten', /Spacing guide \/ Floors \/ Dark S-6: the distance is written 6pt, want 16pt/, (pg) => { part(board(pg, F + 'Dark'), 'Tile / S-6', 'Dimension value')[0].attributedString.string = '6pt'; }],
  ['today’s distance drawn kinder than measured', /Spacing guide \/ Today and the floor \/ Light Tree view today: the marked distance is 8×2pt|Tree view today: the marked distance is 2×8pt/, (pg) => { const t = board(pg, P + 'Light').layers.find((l) => l.name === 'Pair / Tree view').layers.find((l) => l.name === 'Today'), d = find(t, (c) => c.name === 'Dimension')[0]; if (d.frame.width > d.frame.height) d.frame.width = 8; else d.frame.height = 8; }],
  ['a requirement dropped', /Spacing guide \/ Floors \/ Light: requirement S-10 is not written/, (pg) => { const b = board(pg, F + 'Light'); b.layers = b.layers.filter((l) => l.name !== 'Requirement / S-10'); }],
  ['the record’s proposal breaking its own rule', /motion proposal: press fall short of T-2 as proposed/, null, (seed) => { seed.motionProposal.meets.A['T-2'].push('press'); }],
  ['the record squashing without keeping the volume', /motion proposal A: press does not keep its volume/, null, (seed) => { seed.motionProposal.computed.find((c) => c.id === 'press').A.keyframes[1].transform = 'scale(1.0878,0.95)'; }],
  ['a proposed danger rim dropped', /Dark proposals study \/ Question 14 \/ Dark ion: 0 danger rims, want 1/, (pg) => { const c = find(board(pg, DB + 'Question 14 / Dark').layers.find((l) => l.name === 'Row / proposed'), (x) => x.name === 'Cell / ion')[0]; const strip = (l) => { l.layers = (l.layers || []).filter((x) => x.name !== 'Danger rim'); (l.layers || []).forEach(strip); }; strip(c); }],
  ['a Resin inner light left white', /Dark proposals study \/ Question 11 \/ Dark ember: the proposed inner lights are not the palette/, (pg) => { const c = find(board(pg, DB + 'Question 11 / Dark').layers.find((l) => l.name === 'Row / proposed'), (x) => x.name === 'Cell / ember')[0], r = find(c, (x) => x.name === 'Resin' && !x.layers)[0]; r.style.shadows.filter((x) => x.isInnerShadow).forEach((x) => { x.color.red = 1; x.color.green = 1; x.color.blue = 1; }); }],
  ['the proposal drawn in today’s row', /Dark proposals study \/ Question 10 \/ Dark cobalt: today’s row draws a proposal/, (pg) => { const b = board(pg, DB + 'Question 10 / Dark'), t = find(b.layers.find((l) => l.name === 'Row / today'), (x) => x.name === 'Cell / cobalt')[0], z = find(b.layers.find((l) => l.name === 'Row / proposed'), (x) => x.name === 'Resting face lift')[0]; t.layers.push(JSON.parse(JSON.stringify(z))); }],
  ['a skeleton bone left faint', /Dark proposals study \/ Question 13 \/ Dark fog: a proposed bone is/, (pg) => { const c = find(board(pg, DB + 'Question 13 / Dark').layers.find((l) => l.name === 'Row / proposed'), (x) => x.name === 'Cell / fog')[0]; find(c, (x) => x.name === 'Bone')[0].style.fills[0].color.red = 0; }],
];
let bad = 0;
const run = (seedPath) => { const out = path.join(S, 'planted.sketch'); fs.rmSync(out, { force: true }); execFileSync('zip', ['-q', '-r', out, '.'], { cwd: work }); const r = spawnSync('node', [path.join(ROOT, 'tools/check-proposals.mjs'), out], { encoding: 'utf8', env: Object.assign({}, process.env, { TMPDIR: S }, seedPath ? { SEED: seedPath } : {}) }); return r.stdout + r.stderr; };
for (const [name, want, fn, sfn] of plants) {
  const pages = pageFiles.map((f) => JSON.parse(orig[f])); if (fn) fn(pages);
  pageFiles.forEach((f, i) => fs.writeFileSync(path.join(work, 'pages', f), JSON.stringify(pages[i])));
  let sp = null; if (sfn) { const seed = JSON.parse(seedText); sfn(seed); sp = path.join(S, 'seed.json'); fs.writeFileSync(sp, JSON.stringify(seed)); }
  const out = run(sp), ok = want.test(out); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name);
  if (!ok) console.log(out.split('\n').slice(0, 6).join('\n'));
}
process.exit(bad ? 1 : 0);
