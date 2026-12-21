// Planted errors for the ruled motion (R-45 with 6A, 7A, 9A; MD-43; NM-2; 18A): each is put
// into the file or the record, and tools/check-ruled-motion.mjs must name it.
//   node tools/plant-ruled-motion.mjs <file.sketch>
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { checkRuledMotion } from './check-ruled-motion.mjs';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plantr-'));
execFileSync('unzip', ['-q', '-o', resolveBaseline(process.argv[2], process.env.TMPDIR), '-d', tmp]);
const origPages = fs.readdirSync(path.join(tmp, 'pages')).map((f) => fs.readFileSync(path.join(tmp, 'pages', f), 'utf8'));
const origSeed = fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8');
fs.rmSync(tmp, { recursive: true, force: true });
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); find(c, pred, out); } return out; };
const ms = (pages) => pages.find((p) => p.name === 'Motion Studies');
const board = (pages, fam, M = 'Light') => ms(pages).layers.find((a) => a.name === `Ruled motion / ${fam} / Prism / ${M}`);
const row = (pages, fam, id, r, M) => board(pages, fam, M).layers.find((l) => l.name === 'Recipe / ' + id).layers.find((l) => l.name === 'Row / ' + r);
const frameOf = (pages, fam, id, r, nm, M) => row(pages, fam, id, r, M).layers.find((l) => l.name === nm);
const fr = (r) => r.layers.filter((l) => l.name.startsWith('Frame / '));
const txt = (fg, nm) => fg.layers.find((l) => l.name === nm).attributedString;
const rec = (seed, id) => seed.motionProposal.computed.concat(seed.motionProposal.added).find((c) => c.id === id);
const NOF = 'Navigation, Overlays and Feedback', CF = 'Controls and Forms';
const plants = [
  ['the part-way frame dropped from press', /press Row \/ ruled: 4 frames, the record has 5/, (pg) => { const r = row(pg, CF, 'press', 'ruled'); r.layers = r.layers.filter((l) => !/part-way/.test(l.name)); }],
  ['a frame drawn at the wrong time', /press Row \/ ruled 427ms: says/, (pg) => { txt(frameOf(pg, CF, 'press', 'ruled', 'Frame / 427ms'), 'Time').string = '400ms'; }],
  ['a keyframe that says today’s', /menu-out Row \/ ruled .*keyframe says/, (pg) => { const fg = fr(row(pg, NOF, 'menu-out', 'ruled'))[1]; txt(fg, 'Keyframe').string = 'scale(1.02,.98) · opacity 1'; }],
  ['a material line that says flat for a bulge', /material says “flat/, (pg) => { const fg = fr(row(pg, NOF, 'menu-out', 'ruled'))[1]; txt(fg, 'Material').string = 'flat · level: content'; }],
  ['a plate’s bulge left off', /tab-in Row \/ ruled 650ms: 0 bulge and 0 dip/, (pg) => { const fg = frameOf(pg, NOF, 'tab-in', 'ruled', 'Frame / 650ms'); const s = fg.layers.find((l) => l.name === 'Subject'); s.layers = s.layers.filter((l) => l.name !== 'Face'); }],
  ['a dip drawn on today’s row', /today's row carries a dip/, (pg) => { const src = find(frameOf(pg, NOF, 'tab-in', 'ruled', 'Frame / 0ms'), (l) => l.name === 'Dip')[0], fg = fr(row(pg, NOF, 'tab-in', 'today'))[0]; fg.layers.push(JSON.parse(JSON.stringify(src))); }],
  ['a departure frame at the wrong opacity', /page-out Row \/ ruled 1520ms: subject at opacity 1/, (pg) => { const s = frameOf(pg, NOF, 'page-out', 'ruled', 'Frame / 1520ms').layers.find((l) => l.name === 'Subject'); s.style.contextSettings.opacity = 1; }],
  ['a board missing in dark', /Motion Studies: missing Ruled motion \/ Media \/ Prism \/ Dark/, (pg) => { const p = ms(pg); p.layers = p.layers.filter((a) => a.name !== 'Ruled motion / Media / Prism / Dark'); }],
  ['a departure longer than its arrival (6A)', /menu-out: 900ms, want 827ms/, null, (s) => { rec(s, 'menu-out').R.duration = 900; }],
  ['a departure quicker than two thirds (6A)', /dialog-out: 300ms, want/, null, (s) => { rec(s, 'dialog-out').R.duration = 300; }],
  ['an arrival not doubled (R-45)', /press: 600ms, want twice today's 320ms/, null, (s) => { rec(s, 'press').R.duration = 600; }],
  ['a loop lengthened (7A)', /haze-tide: a composition or loop/, null, (s) => { const c = rec(s, 'haze-tide'); c.R.duration = 2 * c.today.duration; }],
  ['copy-confirm past the 12% ceiling (6A)', /copy-confirm: squashes 13%/, null, (s) => { const c = rec(s, 'copy-confirm'); c.R.keyframes[1] = Object.assign({}, c.R.keyframes[1], { transform: 'scale(1.13,0.885)' }); }],
  ['a part-way frame that loses volume (D-43)', /resin-confluence: scale\(0.9213,1.1624\) does not keep its volume/, null, (s) => { rec(s, 'resin-confluence').R.partWay.keyframe.transform = 'scale(0.9213,1.1624) skewX(-2.5deg)'; }],
  ['an added recipe dropped (9A)', /dialog-out \(9A\) is missing/, null, (s) => { s.motionProposal.added = s.motionProposal.added.filter((c) => c.id !== 'dialog-out'); }],
  ['a material step missing (NM-2)', /hover: 2 material steps for 3 keyframes/, null, (s) => { rec(s, 'hover').R.material.pop(); }],
];
let bad = 0;
for (const [name, want, fn, seedFn] of plants) {
  const pages = origPages.map((t) => JSON.parse(t)), seed = JSON.parse(origSeed), fails = [];
  try { if (fn) fn(pages); if (seedFn) seedFn(seed); } catch (e) { console.log('CANNOT   ' + name + ': ' + e.message); bad++; continue; }
  checkRuledMotion(pages, seed, fails);
  const ok = fails.some((f) => want.test(f)); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name);
  if (!ok) console.log(fails.slice(0, 4).map((f) => '  - ' + f).join('\n') || '  (no mismatch at all)');
}
// and the untouched file passes
{ const fails = []; checkRuledMotion(origPages.map((t) => JSON.parse(t)), JSON.parse(origSeed), fails); if (fails.length) { bad++; console.log('the untouched file fails: ' + fails[0]); } }
console.log((plants.length - bad) + ' of ' + plants.length + ' caught');
process.exit(bad ? 1 : 0);
