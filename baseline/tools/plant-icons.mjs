// Planted errors for the icon check (IC-1): each fault is planted in a copy of the built pages and
// must be named by checkIcons.  node tools/plant-icons.mjs [file.sketch]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { resolveBaseline } from './baseline-file.mjs'; import { checkIcons } from './check-icons.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8')), set = JSON.parse(fs.readFileSync(path.join(ROOT, seed.icon.set), 'utf8'));
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plant-icons-')); execFileSync('unzip', ['-q', '-o', FILE, '-d', tmp]);
const load = () => fs.readdirSync(path.join(tmp, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(tmp, 'pages', f), 'utf8')));
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); find(c, pred, out); } return out; };
const first = (pages, pred) => { for (const pg of pages) { const f = find(pg, pred); if (f.length) return f[0]; } throw new Error('nothing to plant in'); };
const leaf = (g) => g.layers.find((k) => k.name !== 'Icon box'); // a part of the icon: a path, or a compound shape
const plants = [
  ['an icon not in the set', /is not in record\/icons\.json/, (pg) => { first(pg, (c) => /^Icon \/ plus$/.test(c.name)).name = 'Icon / nope'; }],
  ['a stroke of 1.5pt', /strokes 1\.5pt, not 2pt/, (pg) => { leaf(first(pg, (c) => /^Icon \/ close$/.test(c.name))).style.borders.forEach((b) => { b.thickness = 1.5; }); }],
  ['a part moved out of its box', /passes its [\d.]+pt box by/, (pg) => { leaf(first(pg, (c) => /^Icon \/ chevron$/.test(c.name))).frame.x += 6; }],
  ['the box shown', /has no hidden Icon box/, (pg) => { first(pg, (c) => c.name === 'Icon box').isVisible = true; }],
  ['a glyph drawn the old way', /Glyph \/ plus h is drawn outside the icon set/, (pg) => { const g = first(pg, (c) => /^Icon \/ plus$/.test(c.name)); const k = leaf(g); g.layers = g.layers.filter((x) => x !== k); k.name = 'Glyph / plus h'; g.__parent = null; pg[0].layers[0].layers.push(k); }],
];
const clean = Array.of(); checkIcons(load(), set, clean); console.log(`unplanted: ${clean.length} icon failures`);
let bad = 0;
for (const [what, want, plant] of plants) { const pages = load(); plant(pages); const f = Array.of(); checkIcons(pages, set, f); const hit = f.some((m) => want.test(m)); if (!hit) bad++; console.log((hit ? 'caught  ' : 'MISSED  ') + what + (hit ? '' : '  (' + f.slice(0, 2).join(' | ') + ')')); }
fs.rmSync(tmp, { recursive: true, force: true }); process.exit(bad ? 1 : 0);
