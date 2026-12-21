// Planted errors for the spacing check (10A, 11A): each is put into the file, and
// tools/check-spacing.mjs must name it.   node tools/plant-spacing.mjs <file.sketch>
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { checkSpacing } from './check-spacing.mjs';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plants-'));
execFileSync('unzip', ['-q', '-o', resolveBaseline(process.argv[2], process.env.TMPDIR), '-d', tmp]);
const origPages = fs.readdirSync(path.join(tmp, 'pages')).map((f) => fs.readFileSync(path.join(tmp, 'pages', f), 'utf8'));
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));
fs.rmSync(tmp, { recursive: true, force: true });
const find = (l, pred) => { for (const c of l.layers || []) { if (pred(c)) return c; const d = find(c, pred); if (d) return d; } return null; };
const board = (pg, name) => { for (const p of pg) for (const a of p.layers) if (a.name === name) return a; throw new Error('no board ' + name); };
const cellOf = (pg, b, nm) => board(pg, b).layers.find((l) => l.name === nm);
const named = (pg, b, cell, nm) => find(cellOf(pg, b, cell), (l) => l.name === nm);
const move = (l, dx, dy) => { l.frame.x += dx; l.frame.y += dy || 0; };
const FB = 'Feedback / Prism / Light', IN = 'Inputs / Text fields / Prism / Light', NV = 'Navigation / Prism / Light', DN = 'Spacing guide / Densities / Light';
const plants = [
  ['toast text 8pt nearer its fill’s edge', /Feedback toast: Toast message on Haze raised, text start to edge 16/, (pg) => move(named(pg, FB, 'Comp / toast / visible', 'Toast message'), -8)],
  ['an alert’s reading fill 8pt from its Frost', /Feedback alert: Haze raised in Frost on Frost, surface inside a surface 8/, (pg) => { const r = named(pg, FB, 'Comp / alert / success', 'Reading fill'); move(r, -8, -8); }],
  ['a toast’s action 10pt from the fill beside it', /Feedback toast: Haze raised \| Shell on Frost, surfaces side by side 6/, (pg) => { const c = cellOf(pg, FB, 'Comp / toast / visible'), a = find(c, (l) => /^Toast action/.test(l.name)); move(a, -10); }],
  ['a field glyph against its well', /Inputs search-input: Glyph \/ search on Haze dipped, element to edge/, (pg) => { const c = cellOf(pg, IN, 'Input / search-input / idle'), gl = find(c, (l) => /^Glyph \/ search/.test(l.name)); move(gl, -12); }],
  ['a menu row’s text at 12', /Overlay components menu: Row on Haze raised, text start to edge 12/, (pg) => { const c = cellOf(pg, 'Overlay components / Prism / Light', 'Comp / menu / highlighted'), rows = []; (function w(l) { for (const x of l.layers || []) { if (x.name === 'Row' && x._class === 'text') rows.push(x); w(x); } })(c); move(rows[1], -12); }],
  ['the compact button’s label at 4', /Spacing guide button \(compact\): Label on Shell, text start to edge/, (pg) => { const g = board(pg, DN).layers.find((l) => l.name === 'Density / compact / button'), lab = find(g, (l) => l.name === 'Label'), ic = find(g, (l) => /^Glyph \/ plus/.test(l.name)); move(lab, -30); if (ic) move(ic, -30); }],
  ['the density sheet left out', /compact column of the density sheet is not measured/, (pg) => { for (const p of pg) p.layers = p.layers.filter((a) => !/Densities/.test(a.name)); }],
  ['the navigation boards left out', /nothing measured on Navigation/, (pg) => { for (const p of pg) p.layers = p.layers.filter((a) => !/^Navigation \//.test(a.name)); }],
];
let bad = 0;
for (const [name, want, fn] of plants) {
  const pages = origPages.map((t) => JSON.parse(t)), fails = [];
  try { fn(pages); } catch (e) { console.log('CANNOT   ' + name + ': ' + e.message); bad++; continue; }
  checkSpacing(pages, seed, fails);
  const ok = fails.some((f) => want.test(f)); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name);
  if (!ok) console.log(fails.slice(0, 4).map((f) => '  - ' + f).join('\n') || '  (no mismatch at all)');
}
{ const fails = []; checkSpacing(origPages.map((t) => JSON.parse(t)), seed, fails); if (fails.length) { bad++; console.log('the untouched file fails: ' + fails.slice(0, 3).join(' / ')); } }
console.log((plants.length - bad) + ' of ' + plants.length + ' caught');
process.exit(bad ? 1 : 0);
