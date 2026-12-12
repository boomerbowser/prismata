// Planted errors for the neumorphic motion study's check.  node plant-nm.mjs <file.sketch>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), S = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plant-'));
const FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
const work = path.join(S, 'plant-work-n'); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work);
execFileSync('unzip', ['-q', '-o', FILE, '-d', work]);
const pageFiles = fs.readdirSync(path.join(work, 'pages'));
const orig = Object.fromEntries(pageFiles.map((f) => [f, fs.readFileSync(path.join(work, 'pages', f), 'utf8')]));
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); find(c, pred, out); } return out; };
const B = 'Neumorphic motion study / Prism / Light';
const frame = (pages, nm) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === B); if (a) { const f = find(a, (x) => x.name === 'Frame / ' + nm)[0]; if (!f) throw new Error('no frame ' + nm); return f; } } throw new Error('no board'); };
const part = (pages, fr, nm) => { const l = find(frame(pages, fr), (x) => x.name === nm)[0]; if (!l) throw new Error('no ' + nm); return l; };
const plants = [
  ['a bulge stronger than the record', /press material 213ms: bulge at .* of the recorded face, the record says 0.37/, (pg) => { part(pg, 'press / material / 213ms', 'Face').style.fills[0].gradient.stops[0].color.alpha *= 2; }],
  ['a bulge where the record says flat', /press material 320ms: 1 bulge layer/, (pg) => { const f = frame(pg, 'press / material / 320ms'), src = part(pg, 'press / material / 213ms', 'Face'); find(f, (x) => x.name === 'Subject')[0].layers.push(JSON.parse(JSON.stringify(src))); }],
  ['a shallower dip', /press material 107ms: dip 0.50, the record says 1/, (pg) => { const s = part(pg, 'press / material / 107ms', 'Shell'); (s.style.shadows || []).concat(s.style.innerShadows || []).forEach((x) => { if ((x.isInnerShadow || x._class === 'innerShadow') && x.offsetY === 4 && x.blurRadius === 8) x.color.alpha *= 0.5; }); }],
  ['a level the record does not name', /menu-in material and depth 155ms: shadows .* are not the record's content level/, (pg) => { const fr = part(pg, 'menu-in / material and depth / 155ms', 'Frost'); (fr.style.shadows || []).filter((x) => !x.isInnerShadow)[0].offsetY += 6; }],
  ['elevation moved where it should not', /menu-in material 310ms: elevation changed in a row that leaves it alone/, (pg) => { const fr = part(pg, 'menu-in / material / 310ms', 'Frost'); fr.style.shadows = (fr.style.shadows || []).filter((x) => x.isInnerShadow); }],
  ['tint out of step', /selection material 105ms: tint 1, the record says 0.5/, (pg) => { part(pg, 'selection / material / 105ms', 'Selected tint').style.contextSettings.opacity = 1; }],
  ['core’s movement changed', /press material 107ms: .* is not core's scale\(1.0549,0.9479\)/, (pg) => { part(pg, 'press / material / 107ms', 'Shell').frame.width -= 6; }],
  ['core’s tilt changed', /tab-in material and depth 0ms: the shape is not core's keyframe/, (pg) => { const q = part(pg, 'tab-in / material and depth / 0ms', 'Subject quad'); q.points[2].point = '{1, 1}'; q.points[3].point = '{0, 1}'; }],
  ['a flat track', /activity-travel material 300ms: the track is not a dipped groove/, (pg) => { const w = part(pg, 'activity-travel / material / 300ms', 'Well'); w.style.innerShadows = []; w.style.shadows = (w.style.shadows || []).filter((x) => !x.isInnerShadow); }],
  ['a missing frame', /attention material 250ms: not drawn/, (pg) => { frame(pg, 'attention / material / 250ms').name = 'Frame / attention / material / 240ms'; }],
];
let bad = 0;
const run = () => { const out = path.join(S, 'planted-n.sketch'); fs.rmSync(out, { force: true }); execFileSync('zip', ['-q', '-r', out, '.'], { cwd: work }); const r = spawnSync('node', [path.join(ROOT, 'tools/check.mjs'), out], { encoding: 'utf8', env: Object.assign({}, process.env, { TMPDIR: S }) }); return r.stdout + r.stderr; };
for (const [name, want, fn] of plants) {
  const pages = pageFiles.map((f) => JSON.parse(orig[f])); fn(pages);
  pageFiles.forEach((f, i) => fs.writeFileSync(path.join(work, 'pages', f), JSON.stringify(pages[i])));
  const out = run(), ok = want.test(out); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name);
  if (!ok) console.log(out.split('\n').filter((l) => /Neumorphic motion study/.test(l)).slice(0, 4).join('\n'));
}
process.exit(bad ? 1 : 0);
