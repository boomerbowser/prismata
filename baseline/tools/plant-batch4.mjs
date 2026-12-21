// Planted errors for the batch 4 checks (20A, 21A): each changes one thing in a copy of the file and
// expects check.mjs to name it.  node tools/plant-batch4.mjs <file.sketch>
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
const D = 'Data display / Prism / Light', T = 'Typography / Prism / Light', U = 'Utility / Prism / Light', L = 'Layout / Prism / Light', CH = 'Charts / Prism / Light', ME = 'Media / Prism / Light', CO = 'Commerce / Prism / Light', BL = 'Blocks / Prism / Light', SC = 'Screens / Prism / Light', SF = 'Surfaces / Prism / Light';
const grey = (g) => find(g, () => true).forEach((l) => { if (!l.style) return; (l.style.fills || []).concat(l.style.borders || []).forEach((f) => { if (f.color) f.color = { _class: 'color', red: 0.5, green: 0.5, blue: 0.5, alpha: 1 }; }); if (l.attributedString) (l.attributedString.attributes || []).forEach((a) => { if (a.attributes && a.attributes.MSAttributedStringColorAttribute) a.attributes.MSAttributedStringColorAttribute = { _class: 'color', red: 0.5, green: 0.5, blue: 0.5, alpha: 1 }; }); });
const plants = [
  ['dipped', /list\/selected: not dipped/, (pages) => { const g = cell(pages, D, 'Comp / list / selected'), hz = styleId('Material/Haze/Prism/Light'), dip = doc.layerStyles.objects.filter((o) => /^Material\/(Haze|Stone) dipped\//.test(o.name)).map((o) => o.do_objectID);
    find(g, () => true).forEach((l) => { if (l.style) { l.style.shadows = (l.style.shadows || []).filter((s) => !s.isInnerShadow); l.style.innerShadows = []; } if (dip.includes(l.sharedStyleID)) l.sharedStyleID = hz; }); }],
  ['convex', /kpi-tile\/on-target: not convex/, (pages) => { const g = cell(pages, D, 'Comp / kpi-tile / on-target'); find(g, (x) => x.name === 'Haze raised').forEach((l) => { l.sharedStyleID = styleId('Material/Haze/Prism/Light'); l.name = 'Haze'; }); }],
  ['R-10 Haze on Plastic', /card\/interactive: Haze on Plastic \(R-10\)/, (pages) => { const g = cell(pages, D, 'Comp / card / interactive'); const l = find(g, (x) => x.name === 'Resin')[0]; delete l.sharedStyleID; }],
  ['R-9 Haze on Frost', /description-list\/default: Haze directly on Frost \(R-9/, (pages) => { const g = cell(pages, D, 'Comp / description-list / default'); const l = find(g, (x) => x.name === 'Haze raised')[0]; l.sharedStyleID = styleId('Material/Haze/Prism/Light'); }],
  ['lift', /drag-handle\/dragging: lifted part is not the opaque surface/, (pages) => { const g = cell(pages, U, 'Comp / drag-handle / dragging'); const w = find(g, (x) => /lifted/.test(x.name))[0]; w.layers[0].style.shadows = []; }],
  ['signal', /trend-indicator\/up: no success colour/, (pages) => { const g = cell(pages, D, 'Comp / trend-indicator / up'); find(g, () => true).forEach((l) => { if (!l.style) return; (l.style.fills || []).concat(l.style.borders || []).forEach((f) => { if (f.color) f.color = { _class: 'color', red: 0.5, green: 0.5, blue: 0.5, alpha: 1 }; }); if (l.attributedString) (l.attributedString.attributes || []).forEach((a) => { if (a.attributes && a.attributes.MSAttributedStringColorAttribute) a.attributes.MSAttributedStringColorAttribute = { _class: 'color', red: 0.5, green: 0.5, blue: 0.5, alpha: 1 }; }); }); }],
  ['held', /avatar\/loading: held without a ring or a bone/, (pages) => { const g = cell(pages, D, 'Comp / avatar / loading'); find(g, (x) => x.name === 'Bone').forEach((l) => { l.name = 'Placeholder'; }); }],
  ['focus', /calendar\/focus-visible: no focus ring/, (pages) => { const g = cell(pages, D, 'Comp / calendar / focus-visible'); find(g, (x) => x.name === 'Focus core')[0].style.borders[0].thickness = 1; }],
  ['quiet not dimmed', /resizable\/disabled: not at the disabled opacity|resizable\/disabled: .*dim/, (pages) => { const g = cell(pages, U, 'Comp / resizable / disabled'); find(g, (x) => x.name === 'Handle')[0].style.contextSettings.opacity = 1; }],
  ['missing cell', /no Comp \/ qr-code \/ expired/, (pages) => { cell(pages, U, 'Comp / qr-code / expired').name = 'Comp / qr-code / old'; }],
  ['21A drawing missing', /no Raised \(21A\) \/ prose-list \/ checked/, (pages) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === T); if (a) a.layers = a.layers.filter((l) => l.name !== 'Raised (21A) / prose-list / checked'); } }],
  ['21A raised in today\'s', /timeline: today's drawing carries 1 raised/, (pages) => { const a = pages.flatMap((pg) => pg.layers).find((x) => x.name === D), R = a.layers.find((l) => l.name === 'Raised (21A) / timeline / complete'), f = find(R, (x) => x.name === 'Face')[0]; cell(pages, D, 'Comp / timeline / complete').layers.push(JSON.parse(JSON.stringify(f))); }],
  // batch 5 (20A, 21A)
  ['B5 convex', /bar-chart\/hover: not convex/, (pages) => { const g = cell(pages, CH, 'Comp / bar-chart / hover'); find(g, (x) => x.name === 'Face').forEach((l) => { l.name = 'Plain'; }); }],
  ['B5 held', /video-player\/buffering: held without a ring/, (pages) => { const g = cell(pages, ME, 'Comp / video-player / buffering'); find(g, (x) => x.name === 'Progress arc').forEach((l) => { l.name = 'Arc'; }); }],
  ['B5 signal', /coupon-input\/applied: no success colour/, (pages) => grey(cell(pages, CO, 'Comp / coupon-input / applied'))],
  ['B5 dipped', /variant-selector\/selected: not dipped/, (pages) => { const g = cell(pages, CO, 'Comp / variant-selector / selected'), hz = styleId('Material/Haze/Prism/Light'), dip = doc.layerStyles.objects.filter((o) => /^Material\/(Haze|Stone) dipped\//.test(o.name)).map((o) => o.do_objectID);
    find(g, () => true).forEach((l) => { if (l.style) { l.style.shadows = (l.style.shadows || []).filter((q) => !q.isInnerShadow); l.style.innerShadows = []; } if (dip.includes(l.sharedStyleID)) l.sharedStyleID = hz; }); }],
  ['B5 21A drawing missing', /no Raised \(21A\) \/ checkout-steps \/ complete/, (pages) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === CO); if (a) a.layers = a.layers.filter((l) => l.name !== 'Raised (21A) / checkout-steps / complete'); } }],
  ['B6 signal', /crud-form-block\/saved: no success colour/, (pages) => grey(cell(pages, BL, 'Comp / crud-form-block / saved'))],
  ['B6 R-9 Haze on Frost', /master-detail\/narrow: Haze directly on Frost \(R-9/, (pages) => { const g = cell(pages, SC, 'Comp / master-detail / narrow'); find(g, (x) => x.name === 'Haze raised').forEach((l) => { l.sharedStyleID = styleId('Material/Haze/Prism/Light'); }); }],
  ['B6 21A drawing missing', /no Raised \(21A\) \/ onboarding-block \/ complete/, (pages) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === BL); if (a) a.layers = a.layers.filter((l) => l.name !== 'Raised (21A) / onboarding-block / complete'); } }],
  ['B7 missing surface', /no Surface \/ resin \/ \.pr-resin\.divider/, (pages) => { for (const pg of pages) { const a = pg.layers.find((x) => x.name === SF); if (a) a.layers = a.layers.filter((l) => l.name !== 'Surface / resin / .pr-resin.divider'); } }],
  ['B8 tint over a label', /tint order \(R-31\): Commerce Comp \/ filter-panel \/ applied: Label lies under the selected tint/, (pages) => { const g = cell(pages, CO, 'Comp / filter-panel / applied'); const t = find(g, (x) => x.name === 'Selected tint')[0], par = find(g, (x) => (x.layers || []).includes(t))[0] || g; par.layers = par.layers.filter((l) => l !== t).concat([t]); }],
  ['B8 ring off centre', /ring centre: Media Comp \/ video-player \/ buffering: Play \/ loading: the ring sits -8, 0 off/, (pages) => { const g = cell(pages, ME, 'Comp / video-player / buffering'); find(g, (x) => x.name === 'Progress arc' || x.name === 'Progress track').forEach((l) => { l.frame.x -= 8; }); }],
  ['R-50 field rim at 16', /rim \(R-50\): Commerce \| coupon-input \| at-rest: .* sits 16 inside, ruled 12/, (pages) => { const g = cell(pages, CO, 'Comp / coupon-input / at-rest'); find(g, (x) => x.name === 'Shell' && x.frame.height === 68).forEach((l) => { l.frame.x -= 4; l.frame.y -= 4; l.frame.width += 8; l.frame.height += 8; }); }],
  ['B7 R-10 Haze on Plastic', /Surface \/ haze \/ base: Haze on Plastic \(R-10\)/, (pages) => { const g = cell(pages, SF, 'Surface / haze / base'); const l = find(g, (x) => x.name === 'Resin')[0]; delete l.sharedStyleID; }],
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
  if (!ok) console.log(out.split('\n').filter((l) => /Data display|Typography|Layout|Utility|Charts|Media|Commerce|Blocks|Screens|Surface|21A|batch 3|batch 7/.test(l)).slice(0, 6).join('\n'));
}
pageFiles.forEach((f) => fs.writeFileSync(path.join(work, 'pages', f), orig[f]));
{ const out = run(); const lines = out.split('\n').filter((l) => /^\s+- /.test(l)); console.log('clean copy: ' + lines.length + ' failure(s)' + (lines.length ? '\n' + lines.slice(0, 5).join('\n') : '')); }
process.exit(bad ? 1 : 0);
