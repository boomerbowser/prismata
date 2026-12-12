// Planted errors for the batch 3 motion check.  node plant-motion.mjs <file.sketch>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), S = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plant-'));
const FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
const work = path.join(S, 'plant-work-m'); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work);
execFileSync('unzip', ['-q', '-o', FILE, '-d', work]);
const pageFiles = fs.readdirSync(path.join(work, 'pages'));
const orig = Object.fromEntries(pageFiles.map((f) => [f, fs.readFileSync(path.join(work, 'pages', f), 'utf8')]));
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); find(c, pred, out); } return out; };
const B = 'Navigation, Overlays and Feedback motion / Prism / Light';
const frame = (pages, id, ms) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === B); if (a) return find(a, (x) => x.name === `Frame / ${id} / ${ms}ms`)[0]; } throw new Error('no board'); };
const part = (pages, id, ms, nm) => { const l = find(frame(pages, id, ms), (x) => x.name === nm)[0]; if (!l) throw new Error('no ' + nm); return l; };
const plants = [
  ['a tilted corner moved 2pt', /drawer-in 0ms: the drawn shape is .* off the corners a browser gives/, (pg) => { const q = part(pg, 'drawer-in', 0, 'Subject quad'); q.points[1].point = q.points[1].point.replace(/\{([-\d.e]+), /, (m, x) => '{' + (+x - 2 / q.frame.width) + ', '); }],
  ['a flat shape where core tilts', /page-in 0ms: the drawn shape is/, (pg) => { const q = part(pg, 'page-in', 0, 'Subject quad'); q.points[0].point = '{0, 0}'; q.points[1].point = '{1, 0}'; q.points[2].point = '{1, 1}'; q.points[3].point = '{0, 1}'; }],
  ['opacity', /view-push-out 700ms: opacity 1, the keyframe says 0.55/, (pg) => { part(pg, 'view-push-out', 700, 'Subject').style.contextSettings.opacity = 1; }],
  ['clip inset', /toast-in 0ms: mask is not inset/, (pg) => { const c = part(pg, 'toast-in', 0, 'Clip'); c.frame.width += 6; }],
  ['clip radius', /tooltip-in 0ms: mask radius/, (pg) => { part(pg, 'tooltip-in', 0, 'Clip').points.forEach((p) => { p.cornerRadius = 2; }); }],
  ['menu scale', /menu-in 310ms: panel .* not scale\(1.02,0.98\)/, (pg) => { const s = part(pg, 'menu-in', 310, 'Subject panel'); s.frame.width -= 4; }],
  ['progress fill', /progress-change 0ms: the fill is not inset 6%/, (pg) => { part(pg, 'progress-change', 0, 'Bar fill').frame.width += 5; }],
  ['arc turn', /activity-turn 300ms: arc turned/, (pg) => { part(pg, 'activity-turn', 300, 'Progress arc').rotation = -45; }],
  ['segment travel', /activity-travel 600ms: segment/, (pg) => { part(pg, 'activity-travel', 600, 'Bar segment').frame.x += 30; }],
  ['a missing frame', /breadcrumb: frames 0, 310, 500ms not all drawn/, (pg) => { frame(pg, 'breadcrumb', 310).name = 'Frame / breadcrumb / 300ms'; }],
  ['crumb travel', /breadcrumb 0ms: crumb/, (pg) => { part(pg, 'breadcrumb', 0, 'Subject').frame.x += 4; }],
];
let bad = 0;
const run = () => { const out = path.join(S, 'planted-m.sketch'); fs.rmSync(out, { force: true }); execFileSync('zip', ['-q', '-r', out, '.'], { cwd: work }); const r = spawnSync('node', [path.join(ROOT, 'tools/check.mjs'), out], { encoding: 'utf8', env: Object.assign({}, process.env, { TMPDIR: S }) }); return r.stdout + r.stderr; };
for (const [name, want, fn] of plants) {
  const pages = pageFiles.map((f) => JSON.parse(orig[f])); fn(pages);
  pageFiles.forEach((f, i) => fs.writeFileSync(path.join(work, 'pages', f), JSON.stringify(pages[i])));
  const out = run(), ok = want.test(out); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name);
  if (!ok) console.log(out.split('\n').filter((l) => /Feedback motion/.test(l)).slice(0, 4).join('\n'));
}
process.exit(bad ? 1 : 0);
