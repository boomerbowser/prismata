// Planted errors for the dark edge (R-34), the raised proposal (DK-2), the raised steps (R-35), the part-way frames (R-36) and the study's level track.  node tools/plant-dark-edge.mjs <file.sketch>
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
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); find(c, pred, out); } return out; };
const board = (pages, nm) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === nm); if (a) return a; } throw new Error('no board ' + nm); };
const all = (l) => (l.style.shadows || []).concat(l.style.innerShadows || []);
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));
const outer = (l) => all(l).filter((x) => !x.isInnerShadow && x._class !== 'innerShadow');
const paint = (x, rgb, a) => { x.color.red = rgb[0] / 255; x.color.green = rgb[1] / 255; x.color.blue = rgb[2] / 255; if (a != null) x.color.alpha = a; };
const cellOf = (pg, b, nm) => board(pg, b).layers.find((l) => l.name === nm);
const plants = [
  ['the baseline row’s shade back to core’s glow', /Dark edge study \/ Prism \/ Dark baseline Cell \/ rest \/ default: lacks 2 of its level/, (pg) => { const row = board(pg, 'Dark edge study / Prism / Dark').layers.find((l) => l.name === 'Row / baseline'), c = find(row, (x) => x.name === 'Cell / rest / default')[0], sh = find(c, (x) => x.name === 'Shell')[0]; outer(sh).forEach((x) => paint(x, [70, 26, 91])); }],
  ['the baseline’s level in core’s row', /Dark edge study \/ Fog \/ Dark core Cell \/ frost panel: .*carries/, (pg) => { const b = board(pg, 'Dark edge study / Fog / Dark'), t = b.layers.find((l) => l.name === 'Row / core'), p = b.layers.find((l) => l.name === 'Row / baseline'); const src = find(find(p, (x) => x.name === 'Cell / frost panel')[0], (x) => x.name === 'Frost' && x._class !== 'group')[0], dst = find(find(t, (x) => x.name === 'Cell / frost panel')[0], (x) => x.name === 'Frost' && x._class !== 'group')[0]; dst.style.shadows = JSON.parse(JSON.stringify(src.style.shadows)); dst.style.innerShadows = JSON.parse(JSON.stringify(src.style.innerShadows || [])); }],
  ['core’s glow on a board outside the study', /core’s dark glow level \(replaced by R-34\) is still drawn on 1 board\(s\): Navigation \/ Prism \/ Dark/, (pg) => { const C = seed.palettes.prism.dark.elevation.floatCore.filter((l) => !l.inner), sh = find(board(pg, 'Navigation / Prism / Dark'), (x) => x.name === 'Shell' && outer(x).length === C.length)[0]; outer(sh).forEach((x, k) => { x.offsetY = C[k].y; x.blurRadius = C[k].blur; paint(x, C[k].colour.rgb, C[k].colour.alpha); }); }],
  ['the raised proposal’s top light back to white', /Dark raised study \/ Prism \/ Dark proposed Cell \/ haze raised: top light/, (pg) => { const row = board(pg, 'Dark raised study / Prism / Dark').layers.find((l) => l.name === 'Row / proposed'), sh = find(find(row, (x) => x.name === 'Cell / haze raised')[0], (x) => x.name === 'Haze raised')[0]; outer(sh).filter((x) => x.offsetY === -4).forEach((x) => paint(x, [255, 255, 255])); }],
  ['the white top light R-38 replaced, back on a component board', /raised Haze or Stone in dark still has the white top light R-38 replaced: Feedback \/ Prism \/ Dark/, (pg) => { const c = seed.palettes.prism.dark.colours.rim.rgb, sh = find(board(pg, 'Feedback / Prism / Dark'), (x) => x.name === 'Haze raised' && !x.layers)[0]; outer(sh).filter((x) => x.offsetY === -4).forEach((x) => paint(x, c)); }],
  ['a completed step drawn flat', /Navigation \/ Prism \/ Light stepper\/current: raised steps flat,flat,flat/, (pg) => { const g = cellOf(pg, 'Navigation / Prism / Light', 'Comp / stepper / current'), st = g.layers.find((l) => l.name === 'Step / 1'); st.layers = st.layers.filter((l) => l.name !== 'Face'); }],
  ['an upcoming step drawn raised', /Navigation \/ Prism \/ Dark stepper\/complete: raised steps up,up,up/, (pg) => { const g = cellOf(pg, 'Navigation / Prism / Dark', 'Comp / stepper / complete'), a = g.layers.find((l) => l.name === 'Step / 2'), b = g.layers.find((l) => l.name === 'Step / 3'); b.layers.push(JSON.parse(JSON.stringify(a.layers.find((l) => l.name === 'Face')))); }],
  ['a part-way frame at full opacity', /Feedback \/ Prism \/ Light toast\/entering: part-way opacity 1 want 0.5/, (pg) => { const g = cellOf(pg, 'Feedback / Prism / Light', 'Comp / toast / entering'); g.layers.find((l) => l.name === 'Part-way').style.contextSettings.opacity = 1; }],
  ['a part-way frame missing', /Overlay components \/ Prism \/ Dark hover-card\/closing: 0 part-way frames/, (pg) => { const g = cellOf(pg, 'Overlay components / Prism / Dark', 'Comp / hover-card / closing'); g.layers = g.layers.filter((l) => l.name !== 'Part-way'); }],
  ['a part-way frame unclipped', /Feedback \/ Prism \/ Dark toast\/leaving: part-way clip is not/, (pg) => { const g = cellOf(pg, 'Feedback / Prism / Dark', 'Comp / toast / leaving'), pw = g.layers.find((l) => l.name === 'Part-way'); pw.layers.find((l) => l.name === 'Clip').hasClippingMask = false; }],
  ['a part-way frame on a settled state', /Feedback \/ Prism \/ Light toast\/visible: a part-way frame where the record names no recipe/, (pg) => { const src = cellOf(pg, 'Feedback / Prism / Light', 'Comp / toast / entering').layers.find((l) => l.name === 'Part-way'); cellOf(pg, 'Feedback / Prism / Light', 'Comp / toast / visible').layers.push(JSON.parse(JSON.stringify(src))); }],
  ['a movement with no recipe left unnamed', /Overlay components \/ Prism \/ Light popover\/repositioned: a movement with no core recipe is not named/, (pg) => { const b = board(pg, 'Overlay components / Prism / Light'); b.layers = b.layers.filter((l) => l.name !== 'No recipe / popover / repositioned'); }],
  ['a level step without its edge light', /Neumorphic motion study \/ Prism \/ Dark menu-in material and depth 155ms: shadows .* are not the record's content level, edge light included/, (pg) => { const f = find(board(pg, 'Neumorphic motion study / Prism / Dark'), (x) => x.name === 'Frame / menu-in / material and depth / 155ms')[0], fr = find(f, (x) => x.name === 'Frost' && x._class !== 'group')[0]; fr.style.innerShadows = []; fr.style.shadows = (fr.style.shadows || []).filter((x) => !x.isInnerShadow); }],
];
let bad = 0;
const run = () => { const out = path.join(S, 'planted.sketch'); fs.rmSync(out, { force: true }); execFileSync('zip', ['-q', '-r', out, '.'], { cwd: work }); const r = spawnSync('node', [path.join(ROOT, 'tools/check.mjs'), out], { encoding: 'utf8', env: Object.assign({}, process.env, { TMPDIR: S }) }); return r.stdout + r.stderr; };
for (const [name, want, fn] of plants) {
  const pages = pageFiles.map((f) => JSON.parse(orig[f])); fn(pages);
  pageFiles.forEach((f, i) => fs.writeFileSync(path.join(work, 'pages', f), JSON.stringify(pages[i])));
  const out = run(), ok = want.test(out); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name);
  if (!ok) console.log(out.split('\n').filter((l) => /Dark edge|Dark raised|Neumorphic|glow|DK-2|stepper|part-way|recipe/.test(l)).slice(0, 4).join('\n'));
}
process.exit(bad ? 1 : 0);
