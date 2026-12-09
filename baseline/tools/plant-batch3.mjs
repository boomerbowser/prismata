// Planted errors for the batch 3 checks: each changes one thing in a copy of the file and
// expects check.mjs to name it.  node plant-b3.mjs <file.sketch>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), S = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plant-'));
const FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
const work = path.join(S, 'plant-work'); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work);
execFileSync('unzip', ['-q', '-o', FILE, '-d', work]);
const doc = JSON.parse(fs.readFileSync(path.join(work, 'document.json'), 'utf8'));
const styleId = (name) => { const s = doc.layerStyles.objects.find((x) => x.name === name); if (!s) throw new Error('no style ' + name); return s.do_objectID; };
const pageFiles = fs.readdirSync(path.join(work, 'pages'));
const orig = Object.fromEntries(pageFiles.map((f) => [f, fs.readFileSync(path.join(work, 'pages', f), 'utf8')]));
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); find(c, pred, out); } return out; };
function cell(pages, board, name) { for (const pg of pages) { const a = pg.layers.find((x) => x.name === board); if (a) { const g = a.layers.find((l) => l.name === name); if (g) return g; } } throw new Error('no cell ' + board + ' ' + name); }
const N = 'Navigation / Prism / Light', O = 'Overlay components / Prism / Light', F = 'Feedback / Prism / Light';
const plants = [
  ['Mirage option + R-21', /want one Overlay\/Glimmer[\s\S]*a Frost panel on Reverie \(R-21\)/, (pages) => { const g = cell(pages, O, 'Comp / drawer / open'); const l = find(g, (x) => x.name === 'Glimmer')[0]; l.sharedStyleID = styleId('Overlay/Reverie/Prism/Light'); }],
  ['R-9 Haze on Frost', /alert\/success: Haze directly on Frost \(R-9/, (pages) => { const g = cell(pages, F, 'Comp / alert / success'); const l = find(g, (x) => x.name === 'Haze raised')[0]; l.sharedStyleID = styleId('Material/Haze/Prism/Light'); }],
  ['R-10 Haze on Plastic', /tree-view\/collapsed: Haze on Plastic \(R-10\)/, (pages) => { const g = cell(pages, N, 'Comp / tree-view / collapsed'); const l = find(g, (x) => x.name === 'Resin')[0]; delete l.sharedStyleID; }],
  ['R-31 tint', /nav-link\/current: R-31 tint missing or not/, (pages) => { const g = cell(pages, N, 'Comp / nav-link / current'); find(g, (x) => x.name === 'Selected tint')[0].style.fills[0].color.alpha = 0.3; }],
  ['dipped', /burger\/open: not dipped/, (pages) => { const g = cell(pages, N, 'Comp / burger / open'); find(g, (x) => x.name === 'Shell').forEach((l) => { l.style.shadows = (l.style.shadows || []).filter((s) => !s.isInnerShadow); l.style.innerShadows = []; }); }],
  ['convex', /nav-link\/hover: not convex/, (pages) => { const g = cell(pages, N, 'Comp / nav-link / hover'); find(g, (x) => x.name === 'Face').forEach((l) => { l.name = 'Plain'; }); }],
  ['focus', /banner\/focus-visible: no focus ring/, (pages) => { const g = cell(pages, F, 'Comp / banner / focus-visible'); find(g, (x) => x.name === 'Focus core')[0].style.borders[0].thickness = 1; }],
  ['held bar', /progress\/indeterminate: held bar is not the still segment/, (pages) => { const g = cell(pages, F, 'Comp / progress / indeterminate'); find(g, (x) => x.name === 'Bar segment')[0].frame.x -= 40; }],
  ['signal', /result\/warning: no attention colour/, (pages) => { const g = cell(pages, F, 'Comp / result / warning'); find(g, (x) => x.name === 'Symbol well')[0].style.fills[0].color = { _class: 'color', red: 0.5, green: 0.5, blue: 0.5, alpha: 1 }; find(g, (x) => /^Glyph/.test(x.name)).forEach((l) => { (l.style.fills || []).forEach((f) => { f.color = { _class: 'color', red: 0.1, green: 0.1, blue: 0.1, alpha: 1 }; }); }); }],
  ['lift', /floating-window\/dragging: lifted part is not the opaque surface/, (pages) => { const g = cell(pages, O, 'Comp / floating-window / dragging'); const w = find(g, (x) => /lifted/.test(x.name))[0]; w.layers[0].style.fills[0].color = { _class: 'color', red: 1, green: 0, blue: 0, alpha: 1 }; }],
  ['dimmed twice', /tabs\/disabled: dimmed to/, (pages) => { const g = cell(pages, N, 'Comp / tabs / disabled'); g.style.contextSettings = { _class: 'graphicsContextSettings', blendMode: 0, opacity: 0.55 }; }],
  ['quiet not dimmed', /nav-link\/disabled: not at the disabled opacity/, (pages) => { const g = cell(pages, N, 'Comp / nav-link / disabled'); g.style.contextSettings.opacity = 1; }],
  ['missing cell', /no Comp \/ toast \/ stacked/, (pages) => { cell(pages, F, 'Comp / toast / stacked').name = 'Comp / toast / piled'; }],
  ['core size', /burger\/closed: targets are not 44pt/, (pages) => { const g = cell(pages, N, 'Comp / burger / closed'); find(g, (x) => x.name === 'Shell')[0].frame.width = 40; }],
  ['tooltip radius', /tooltip\/visible: tooltip radius/, (pages) => { const g = cell(pages, O, 'Comp / tooltip / visible'); find(g, (x) => x.name === 'Frost')[0].points.forEach((pt) => { pt.cornerRadius = 34; }); }],
  ['all-palettes value', /All palettes \/ Navigation \/ Light ember pagination\/current: R-31 tint/, (pages) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === 'All palettes / Navigation / Light'); if (!a) continue; const P = a.layers.find((l) => l.name === 'Palette / Ember'), g = P.layers.find((l) => l.name === 'Comp / pagination / current'); find(g, (x) => x.name === 'Selected tint')[0].style.fills[0].color.red = 0; return; } throw new Error('no sheet'); }],
];
let bad = 0;
const run = (seedPath) => { const out = path.join(S, 'planted.sketch'); fs.rmSync(out, { force: true }); execFileSync('zip', ['-q', '-r', out, '.'], { cwd: work }); const r = spawnSync('node', [path.join(ROOT, 'tools/check.mjs'), out], { encoding: 'utf8', env: Object.assign({}, process.env, { TMPDIR: S }, seedPath ? { SEED: seedPath } : {}) }); return r.stdout + r.stderr; };
for (const [name, want, fn] of plants) {
  const pages = pageFiles.map((f) => JSON.parse(orig[f]));
  fn(pages);
  pageFiles.forEach((f, i) => fs.writeFileSync(path.join(work, 'pages', f), JSON.stringify(pages[i])));
  const out = run();
  const ok = want.test(out); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name);
  if (!ok) console.log(out.split('\n').filter((l) => /Navigation|Overlay comp|Feedback|batch 3/.test(l)).slice(0, 6).join('\n'));
}
// a Mirage layer where the record names none: the record loses scrim’s entry
pageFiles.forEach((f) => fs.writeFileSync(path.join(work, 'pages', f), orig[f]));
{ const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8')); delete seed.batch3.mirageOn.scrim; const sp = path.join(S, 'seed-plant.json'); fs.writeFileSync(sp, JSON.stringify(seed)); const out = run(sp); const ok = /scrim\/visible: a Mirage layer where the record names none/.test(out); if (!ok) bad++; console.log((ok ? 'caught   ' : 'MISSED   ') + 'Mirage where the record names none'); }
{ const out = run(); const lines = out.split('\n').filter((l) => /^\s+- /.test(l)); console.log('clean copy: ' + lines.length + ' failure(s)' + (lines.length ? '\n' + lines.slice(0, 5).join('\n') : '')); }
process.exit(bad ? 1 : 0);
