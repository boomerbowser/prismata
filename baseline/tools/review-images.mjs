// Review pictures, all of them from one export of the current file (fifth batch 20B: one
// source of truth). Each board is scaled to fit, with halves and phone-sized crops where a
// board is too tall to read. Every picture already in exports/review/ that shows a board
// the file still has is remade here; the ones this tool cannot make (a board that is gone,
// a before-and-after pair) are listed in exports/review/NOT-FROM-THE-CURRENT-FILE.txt and
// are deleted only on Meridian's word.
//
//   node tools/review-images.mjs v46
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const V = process.argv[2]; if (!V) throw new Error('which export? e.g. v44');
const EX0 = path.join(ROOT, 'exports', V), RV = path.join(ROOT, 'exports/review');
// Since the folder of documents (step 11), an export holds one folder per document; their boards
// are merged here, file by file, into one view (links, no copies), so every board keeps its path.
const DOCS = fs.readdirSync(EX0).filter((d) => /^\d\d /.test(d) && fs.statSync(path.join(EX0, d)).isDirectory());
const EX = DOCS.length ? path.join(EX0, '.merged') : EX0;
if (DOCS.length) { fs.rmSync(EX, { recursive: true, force: true });
  const merge = (src, dst) => { fs.mkdirSync(dst, { recursive: true }); for (const e of fs.readdirSync(src)) { const a = path.join(src, e), b = path.join(dst, e); if (fs.statSync(a).isDirectory()) merge(a, b); else fs.symlinkSync(a, b); } };
  for (const d of DOCS) merge(path.join(EX0, d), EX); }
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));
const PALS = Object.keys(seed.palettes), cap = (s) => s[0].toUpperCase() + s.slice(1);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sips = (...a) => execFileSync('sips', a, { stdio: 'ignore' });
const written = new Set();
const missing = []; const there = (src) => { if (fs.existsSync(src)) return true; missing.push(path.relative(EX, src)); return false; };
function scaled(src, dest, max = 2400) { if (!there(src)) return; fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(src, dest); sips('-Z', String(max), dest); written.add(path.resolve(dest)); }
function crop(src, dest, x, y, w, h, max = 2400) { if (!there(src)) return; fs.mkdirSync(path.dirname(dest), { recursive: true }); sips('-c', String(h), String(w), '--cropOffset', String(y), String(x), src, '--out', dest); sips('-Z', String(max), dest); written.add(path.resolve(dest)); }
let n = 0;
for (const M of ['Light', 'Dark']) {
  const m = M.toLowerCase(), f = ` ${M}@2x.png`;
  scaled(path.join(EX, 'Actions ', ' Prism ', f), path.join(RV, 'actions', `actions-${m}.png`)); n++;
  for (const g of fs.readdirSync(path.join(EX, 'Inputs ')).map((d) => d.trim())) { scaled(path.join(EX, 'Inputs ', ` ${g} `, ' Prism ', f), path.join(RV, 'inputs', `inputs-${slug(g)}-${m}.png`)); n++; }
  for (const k of ['Actions', 'Inputs']) { scaled(path.join(EX, 'All palettes ', ` ${k} `, f), path.join(RV, 'inputs', `all-palettes-${slug(k)}-${m}.png`)); n++; }
  scaled(path.join(EX, 'Controls and Forms motion ', ' Prism ', f), path.join(RV, 'inputs', `controls-and-forms-motion-${m}.png`)); n++;
  scaled(path.join(EX, 'Button ', ' All palettes ', f), path.join(RV, `button-all-palettes-${m}.png`), 4288); n++;
  // Crops of the all-palettes Inputs sheet (2x): label column 220pt, each palette 1032pt + 30pt gap;
  // the choice rows start 1440pt down and run 1160pt.
  const src = path.join(EX, 'All palettes ', ' Inputs ', f);
  // These crops are fixed pixel offsets into v47's layout (before the step 3 re-spacing): made only from a
  // single-file export; from the folder they would miss their cells, so the v47 pictures stay, listed as not current.
  if (!DOCS.length) for (let i = 0; i < PALS.length; i += 3) { const g = PALS.slice(i, i + 3);
    crop(src, path.join(RV, 'inputs', `all-palettes-inputs-${m}-${g.join('-')}.png`), 440 + i * 2124, 2880, g.length * 2124 - 60, 2320, g.length * 800); n++; }
  for (const p of PALS) { scaled(path.join(EX, 'Palette ', ` ${cap(p)} `, f), path.join(RV, 'palettes-2', `palette-${p}-${m}.png`)); n++; }
  // Batch 3 (navigation, overlays, feedback): each page whole and in two halves, its
  // all-palettes sheet, the motion board, the neumorphic motion study (NM-1) and the dark edge study (DK-1).
  // A crop that starts at 0,0 is taken from the centre by sips, so the first starts at 1,1.
  const size = (file) => { const o = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' }); return [+/pixelWidth: (\d+)/.exec(o)[1], +/pixelHeight: (\d+)/.exec(o)[1]]; };
  const halves = (srcFile, dest, parts = 2) => { if (!there(srcFile)) return; const [w, h] = size(srcFile), step = Math.ceil(h / parts); for (let i = 0; i < parts; i++) { crop(srcFile, dest.replace('.png', `-${i + 1}.png`), 1, Math.max(1, i * step - (i ? 40 : 0)), w - 1, Math.min(step + 40, h - i * step), 3620); n++; } };
  for (const [board, dir] of [['Navigation', 'navigation'], ['Overlay components', 'overlays'], ['Feedback', 'feedback']]) {
    const src3 = path.join(EX, board + ' ', ' Prism ', f), base = path.join(RV, dir, `${slug(board)}-${m}.png`);
    scaled(src3, base, 3600); n++; halves(src3, base);
    scaled(path.join(EX, 'All palettes ', ` ${board} `, f), path.join(RV, dir, `all-palettes-${slug(board)}-${m}.png`), 4288); n++;
  }
  for (const [board, dir, parts] of [['Data display', 'data-display', 3], ['Typography', 'typography', 2], ['Layout', 'layout', 2], ['Utility', 'utility', 2], ['Charts', 'charts', 3], ['Media', 'media', 1], ['Commerce', 'commerce', 3], ['Blocks', 'blocks', 3], ['Screens', 'screens', 2]]) {
    const src4 = path.join(EX, board + ' ', ' Prism ', f), base = path.join(RV, dir, `${slug(board)}-${m}.png`);
    scaled(src4, base, 3600); n++; if (parts > 1) halves(src4, base, parts);
    scaled(path.join(EX, 'All palettes ', ` ${board} `, f), path.join(RV, dir, `all-palettes-${slug(board)}-${m}.png`), 4288); n++;
  }
  { const sf = path.join(EX, 'Surfaces ', ' Prism ', f), sfb = path.join(RV, 'surfaces', `surfaces-${m}.png`); scaled(sf, sfb, 3600); n++; halves(sf, sfb, 3); }
  if (fs.existsSync(path.join(EX, 'Ruled motion '))) for (const r of fs.readdirSync(path.join(EX, 'Ruled motion ')).map((d) => d.trim())) {
    const rm = path.join(EX, 'Ruled motion ', ` ${r} `, ' Prism ', f), rmb = path.join(RV, 'motion', `ruled-motion-${slug(r)}-${m}.png`); scaled(rm, rmb, 3600); n++; halves(rm, rmb, 2); }
  scaled(path.join(EX, seed.spacingProposal.board + ' ', ' Densities ', f), path.join(RV, 'spacing', `spacing-densities-${m}.png`), 2400); n++;
  const mo = path.join(EX, 'Navigation, Overlays and Feedback motion ', ' Prism ', f), mob = path.join(RV, 'motion', `navigation-overlays-feedback-motion-${m}.png`);
  scaled(mo, mob, 3600); n++; halves(mo, mob, 3);
  const st = path.join(EX, 'Neumorphic motion study ', ' Prism ', f), stb = path.join(RV, 'motion', `neumorphic-motion-study-${m}.png`);
  scaled(st, stb, 3600); n++; halves(st, stb, 3);
  // The dark edge (ruled, R-34): what changed, core's row above the baseline's. And raised Haze and Stone (DK-2, a proposal). Dark only.
  if (M === 'Dark') { for (const p of seed.darkEdge.palettes) { scaled(path.join(EX, 'Dark edge study ', ` ${cap(p)} `, f), path.join(RV, 'dark-mode', `dark-edge-study-${p}.png`), 3070); n++; }
    for (const q of (fs.existsSync(path.join(EX, seed.darkProposals.board + ' ')) ? fs.readdirSync(path.join(EX, seed.darkProposals.board + ' ')) : []).map((d) => d.trim())) { scaled(path.join(EX, seed.darkProposals.board + ' ', ` ${q} `, f), path.join(RV, 'dark-mode', `dark-proposals-${slug(q)}.png`), 2600); n++; }
    for (const p of seed.darkRaised.palettes) { scaled(path.join(EX, seed.darkRaised.board + ' ', ` ${cap(p)} `, f), path.join(RV, 'dark-mode', `dark-raised-study-${p}.png`), 3070); n++; } }
  // The close look at dark mode (sixth batch, questions 9 to 14): crops in both modes, so each
  // dark finding is seen beside its light cell. 2x pixels; columns are each sheet's palette pitch.
  const AP = (k) => path.join(EX, 'All palettes ', ` ${k} `, f), BT = path.join(EX, 'Button ', ' All palettes ', f);
  const look = (src, name, x, y, w, h) => { if (DOCS.length) return; crop(src, path.join(RV, 'dark-mode', `look-${name}-${m}.png`), x, y, w, h, 1600); n++; };
  for (const [i, p] of [[6, 'graphite'], [7, 'fog']]) look(AP('Navigation'), `hover-selected-${p}`, 1100 + i * 2862, 820, 1400, 820); // q9
  look(AP('Inputs'), 'date-picker-fog', 15340, 6100, 2100, 1500); // q9
  look(BT, 'quiet-danger-cobalt', 2200, 2900, 2100, 900); look(BT, 'quiet-danger-ion', 2200, 2110, 2100, 460); // q10, q14
  look(path.join(EX, 'Study ', ' Prism ', f), 'resin-rim-prism', 900, 180, 1400, 600); // q11
  look(AP('Inputs'), 'fields-ember', 4688, 300, 2064, 1000); // q12
  look(AP('Feedback'), 'feedback-ion', 9000, 120, 2860, 1740); look(AP('Feedback'), 'skeleton-ion', 11050, 820, 700, 260); // q13
  // The proposals of 5 December: motion timing (M-6) and the spacing guide (SP-1).
  const mt = path.join(EX, seed.motionProposal.board + ' ', ' Prism ', f), mtb = path.join(RV, 'motion', `motion-timing-study-${m}.png`); scaled(mt, mtb, 3600); n++; halves(mt, mtb, 2);
  scaled(path.join(EX, seed.spacingProposal.board + ' ', ' Floors ', f), path.join(RV, 'spacing', `spacing-floors-${m}.png`), 2700); n++;
  scaled(path.join(EX, seed.spacingProposal.board + ' ', ' Today and the floor ', f), path.join(RV, 'spacing', `spacing-today-and-the-floor-${m}.png`), 2400); n++;
  // Older review pictures, remade from today's boards under the names they have always had.
  const OLD = [['elevation/elevation-guide', 'Elevation guide / Prism'], ['elevation/haze-stone-raised-dipped', 'Haze and Stone, raised and dipped / Prism'], ['examples/docs-hero-chip', 'Example / Docs hero chip / Prism'], ['examples/docs-hero-chip-dipped-tag', 'Example / Docs hero chip, dipped tag / Prism'],
    ['button-loading-transitions-prism', 'Button loading in and out / Prism'], ['hierarchy-prism', 'Scene / Material hierarchy / Prism'], ['nesting/frost-on-resin', 'Scene / Frost on Resin / Prism'], ['nesting/haze-raised', 'Scene / Haze raised / Prism'], ['states/states-sheet', 'States sheet / Prism'], ['overlays/overlay-picking', 'Overlay picking / Prism'], ['study-mirage-default-prism', 'Study / Prism']]
.concat(['aura', 'glimmer', 'oasis', 'reverie', 'sky'].map((o) => ['overlays/mirage-' + o, 'Overlay / ' + cap(o) + ' / Prism']));
  for (const [name, board] of OLD) { const parts = board.split(' / '), src0 = path.join(EX, ...parts.map((q, i) => (i ? ' ' : '') + q + ' '), f), dest = path.join(RV, `${name}-${m}.png`);
    if (!fs.existsSync(src0)) { console.log('no board today for', name, '(' + board + ')'); continue; }
    const max = fs.existsSync(dest) ? Math.max(...size(dest)) : 2400; scaled(src0, dest, Math.max(max, 2400)); n++; }
}
// Any other picture whose name is a board's name is remade at the size it had.
const walk = (d, o = []) => { for (const e of fs.readdirSync(d)) { const q = path.join(d, e); if (fs.statSync(q).isDirectory()) walk(q, o); else o.push(q); } return o; };
const boards = new Map(walk(EX).filter((q) => q.endsWith('@2x.png')).map((q) => [slug(path.relative(EX, q).replace(/@2x\.png$/, '')), q]));
const sizeOf = (file) => { const o = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' }); return Math.max(+/pixelWidth: (\d+)/.exec(o)[1], +/pixelHeight: (\d+)/.exec(o)[1]); };
const stale = [];
for (const q of walk(RV).filter((x) => x.endsWith('.png'))) { if (written.has(path.resolve(q))) continue; const nm = path.basename(q, '.png'), b = boards.get(nm) || boards.get('scene-' + nm);
  if (b) { scaled(b, q, Math.max(2400, sizeOf(q))); n++; } else stale.push(path.relative(RV, q)); }
fs.writeFileSync(path.join(RV, 'NOT-FROM-THE-CURRENT-FILE.txt'), 'Pictures in this folder that tools/review-images.mjs did not make from ' + V + ' (the current file).\nThey show a board the file no longer has, or a before-and-after pair from an earlier ruling.\nThey are not the baseline: the file is. Kept until Meridian says to delete them.\n\n' + stale.sort().join('\n') + '\n');
console.log(stale.length + ' pictures are not from the current file: see exports/review/NOT-FROM-THE-CURRENT-FILE.txt');
if (missing.length) console.log(missing.length + ' boards not drawn in ' + V + ' (retired at step 10, or never drawn): ' + [...new Set(missing.map((q) => q.replace(/ (Light|Dark)@2x\.png$/, '').split(path.sep).map((x) => x.trim()).join(' / ')))].join('; '));
console.log('wrote', written.size, 'review images from', V);
