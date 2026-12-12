// Planted errors for R-44 (seventh batch 1A to 5A): the five dark changes in the base parts.
//   node tools/plant-r44.mjs <file.sketch>
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), S = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plant-'));
const FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
const work = path.join(S, 'work'); fs.mkdirSync(work);
execFileSync('unzip', ['-q', '-o', FILE, '-d', work]);
const pageFiles = fs.readdirSync(path.join(work, 'pages'));
const orig = Object.fromEntries(pageFiles.map((f) => [f, fs.readFileSync(path.join(work, 'pages', f), 'utf8')]));
const origDoc = fs.readFileSync(path.join(work, 'document.json'), 'utf8');
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); find(c, pred, out); } return out; };
const board = (pages, nm) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === nm); if (a) return a; } throw new Error('no board ' + nm); };
const btn = (pg, b, pal, name) => { let a = board(pg, b); if (pal) a = a.layers.find((l) => l.name === 'Palette / ' + pal); return find(a, (x) => x.name === name && x._class === 'group')[0]; };
const shadows = (l) => (l.style.shadows || []).concat(l.style.innerShadows || []);
const plants = [
  ['a quiet button without its face lift', /Button \/ Prism \/ Dark Quiet\/Default: 0 resting face lifts want 1/, (pg) => { const g = btn(pg, 'Button / Prism / Dark', null, 'Button / Quiet / Default'); g.layers = g.layers.filter((l) => l.name !== 'Resting face lift'); }],
  ['the face lift leaking into light', /Button \/ Prism \/ Light Quiet\/Default: 1 resting face lifts want 0/, (pg) => { const src = btn(pg, 'Button / Prism / Dark', null, 'Button / Quiet / Default').layers.find((l) => l.name === 'Resting face lift'), g = btn(pg, 'Button / Prism / Light', null, 'Button / Quiet / Default'); g.layers.splice(1, 0, JSON.parse(JSON.stringify(src))); }],
  ['the danger rim dropped on hover', /Button \/ Prism \/ Dark Danger\/Hover: 0 danger rims want 1/, (pg) => { const g = btn(pg, 'Button / Prism / Dark', null, 'Button / Danger / Hover'); g.layers = g.layers.filter((l) => l.name !== 'Danger rim'); }],
  ['the danger rim on a resting danger button', /Button \/ Prism \/ Dark Danger\/Default: 1 danger rims want 0/, (pg) => { const src = btn(pg, 'Button / Prism / Dark', null, 'Button / Danger / Hover').layers.find((l) => l.name === 'Danger rim'), g = btn(pg, 'Button / Prism / Dark', null, 'Button / Danger / Default'); g.layers.push(JSON.parse(JSON.stringify(src))); }],
  ['Graphite’s hover not boosted', /Button \/ All palettes \/ Dark \/ Graphite Neutral\/Hover: shadow/, (pg) => { const sh = find(btn(pg, 'Button / All palettes / Dark', 'Graphite', 'Button / Neutral / Hover'), (x) => x.name === 'Shell')[0]; shadows(sh).forEach((x) => { x.color.alpha = x.color.alpha / 1.6; }); }],
  ['the boost leaking into Prism', /Button \/ All palettes \/ Dark \/ Prism Neutral\/Pressed: shadow/, (pg) => { const sh = find(btn(pg, 'Button / All palettes / Dark', 'Prism', 'Button / Neutral / Pressed'), (x) => x.name === 'Shell')[0]; shadows(sh).forEach((x) => { x.color.alpha = Math.min(1, x.color.alpha * 1.6); }); }],
  ['Resin’s dark inner light back to white', /Material\/Resin\/Ember\/Dark: inner lit light/, null, (doc) => { const st = doc.layerStyles.objects.find((o) => o.name === 'Material/Resin/Ember/Dark'); (st.value.innerShadows || st.value.shadows).filter((x) => x.offsetY === 1 && x.blurRadius === 1).forEach((x) => { x.color.red = 1; x.color.green = 1; x.color.blue = 1; }); }],
  ['a dark skeleton bone back to the plain fill', /Skeleton \/ Prism \/ Dark .*bone fill is not/, (pg) => { const s = (find(board(pg, 'Skeleton / Prism / Light'), (x) => x.name === 'Bone')[0]).style.fills[0], b = find(board(pg, 'Skeleton / Prism / Dark'), (x) => x.name === 'Bone')[0]; const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8')), c = seed.palettes.prism.dark.colours[seed.skeleton.fill].rgb; b.style.fills[0].color.red = c[0] / 255; b.style.fills[0].color.green = c[1] / 255; b.style.fills[0].color.blue = c[2] / 255; }],
];
let bad = 0;
const run = () => { const out = path.join(S, 'planted.sketch'); fs.rmSync(out, { force: true }); execFileSync('zip', ['-q', '-r', out, '.'], { cwd: work }); const r = spawnSync('node', [path.join(ROOT, 'tools/check.mjs'), out], { encoding: 'utf8', env: Object.assign({}, process.env, { TMPDIR: S }), maxBuffer: 1 << 28 }); return r.stdout + r.stderr; };
for (const [name, want, fn, docFn] of plants) {
  const pages = pageFiles.map((f) => JSON.parse(orig[f])); if (fn) fn(pages);
  pageFiles.forEach((f, i) => fs.writeFileSync(path.join(work, 'pages', f), JSON.stringify(pages[i])));
  const doc = JSON.parse(origDoc); if (docFn) docFn(doc); fs.writeFileSync(path.join(work, 'document.json'), JSON.stringify(doc));
  const out = run(), ok = want.test(out); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name);
  if (!ok) console.log(out.split('\n').filter((l) => /^  - /.test(l)).slice(0, 4).join('\n'));
}
console.log((plants.length - bad) + ' of ' + plants.length + ' caught');
process.exit(bad ? 1 : 0);
