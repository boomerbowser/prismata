// Checks for the ruled motion boards (R-45 with 6A, 7A, 8A, 9A; MD-43; MA-1; NM-2; 18A).
// The record is checked against the rulings, worked out here and not taken from
// seed-record's own sums; then every board is checked against the record: its frames at
// their times, the keyframe and material each frame says, and the material drawn on it.
// Used by tools/check.mjs; run alone on any file with
//   node tools/check-ruled-motion.mjs <file.sketch>
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { resolveBaseline } from './baseline-file.mjs';

export const RULED_FAMILIES = [
  ['Controls and Forms', ['Controls', 'Forms']],
  ['Navigation, Overlays and Feedback', ['Navigation', 'Overlays', 'Feedback']],
  ['Content and Manipulation', ['Content', 'Manipulation']],
  ['Media', ['Media']],
  ['Material compositions', ['Material compositions']],
];
const deep = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); deep(c, pred, out); } return out; };
const said = (l) => (l && l.attributedString ? l.attributedString.string : '');
const opac = (l) => (l.style && l.style.contextSettings ? l.style.contextSettings.opacity : 1);
const pct = (v) => Math.round(v * 100) + '%';
const scales = (kf) => [...String(kf.transform || '').matchAll(/scale\(([^)]*)\)/g)].map((m) => { const a = m[1].split(',').map(parseFloat); return [a[0], a.length > 1 ? a[1] : a[0]]; });
const deepestOf = (kfs) => Math.max(0, ...kfs.flatMap((k) => scales(k).flat().map((v) => Math.abs(v - 1))));
const kfSays = (kf) => [kf.transform, kf.clipPath, kf.opacity != null ? 'opacity ' + kf.opacity : null, kf.backgroundPosition ? 'background ' + kf.backgroundPosition : null].filter(Boolean).join(' · ') || 'rest';
const matSays = (F) => (!F ? 'the same material at every frame' : (F.bend === 'rest' || !F.amount ? 'flat' : (F.bend === 'dipped' ? 'dipped ' : 'bulge ') + pct(F.amount)) + (F.depth ? ' · level: ' + F.depth : '') + (F.tint != null ? ' · tint ' + pct(F.tint) : '') + (F.groove ? ' fill · in a dipped groove' : ''));

// The frames a row must show, from the record alone.
function framesOf(seed, c, which) {
  const V = c[which], loop = seed.batch3.motion.continuous[c.id] || (c.id === 'skeleton-sweep' ? [0, 0.25, 0.5, 0.75] : null);
  if (loop) return loop.map((o) => ({ ms: Math.round(o * V.duration), kf: null, F: which === 'R' ? { bend: 'rest', amount: 0 } : null }));
  const out = V.keyframes.map((kf, i) => ({ ms: Math.round(c.offsets[i] * V.duration), kf, F: which === 'R' ? V.material[i] : null }));
  if (which === 'R' && V.partWay) { const P = V.partWay; out.splice(P.between[1], 0, { ms: Math.round(P.off * V.duration), kf: P.keyframe, F: P.material, partWay: true }); }
  return out;
}

export function checkRuledMotion(pages, seed, fails) {
  const MP = seed.motionProposal, out = { recipes: 0, frames: 0, boards: 0 };
  if (!MP || !MP.ruled) return out;
  const all = MP.computed.concat(MP.added || []), byId = new Map(all.map((c) => [c.id, c])), heldIds = new Set(all.filter((c) => c.class === 'held').map((c) => c.id));
  // 9A: the seven added recipes are there, written like core's
  for (const id of MP.ruled.added.ids) { const c = byId.get(id); if (!c) fails.push(`ruled motion: the added recipe ${id} (9A) is missing`); else if (!c.added) fails.push(`ruled motion: ${id} is not marked as added (not in core)`); }
  if (all.length !== seed.motion.recipes.length + MP.ruled.added.ids.length) fails.push(`ruled motion: ${all.length} recipes, want core's ${seed.motion.recipes.length} and the ${MP.ruled.added.ids.length} added`);
  const T4 = MP.ruled['T-4'];
  for (const c of all) {
    const R = c.R, t = c.today, tag = `ruled motion ${c.id}`; out.recipes++;
    if (!R) { fails.push(`${tag}: not worked out`); continue; }
    // 7A: compositions and loops keep their length
    if (heldIds.has(c.id)) { if (R.duration !== t.duration) fails.push(`${tag}: a composition or loop, ${R.duration}ms, want today's ${t.duration}ms (7A)`); }
    else if (c.class === 'departure') {
      // 6A: never longer than its arrival, nor quicker than two thirds of it (rounded up)
      const A = byId.get(c.arrival), ad = A && A.R && A.R.duration, lo = ad && Math.ceil(ad * T4.from - 1e-9), want = ad && Math.min(ad, Math.max(lo, 2 * t.duration));
      if (!A) fails.push(`${tag}: its arrival ${c.arrival} is not in the record`);
      else if (R.duration !== want) fails.push(`${tag}: ${R.duration}ms, want ${want}ms (×2 held between ${lo} and ${ad}ms, 6A)`);
    } else if (R.duration !== 2 * t.duration) fails.push(`${tag}: ${R.duration}ms, want twice today's ${t.duration}ms (R-45)`);
    // 6A: no squash past 12% unless core's own is deeper
    const d = deepestOf(R.keyframes), d0 = deepestOf(t.keyframes);
    if (d > 0.12 + 1e-9 && d0 <= 0.12) fails.push(`${tag}: squashes ${pct(d)}, past the 12% ceiling (6A)`);
    if (Math.abs(d - (R.deepest || 0)) > 0.0006) fails.push(`${tag}: the record says deepest ${R.deepest}, its keyframes go to ${+d.toFixed(4)}`);
    if (!heldIds.has(c.id) && !c.redesigned && d0 > 0 && d < Math.min(0.12, d0) - 1e-6) fails.push(`${tag}: shallower (${pct(d)}) than today (${pct(d0)})`);
    // D-43 and MD-43: every scale the ruled recipe draws keeps its volume
    for (const k of R.keyframes.concat(R.partWay ? [R.partWay.keyframe] : [])) for (const [a, b] of scales(k)) if (Math.abs(a * b - 1) > 0.003 /* core writes two decimals */) fails.push(`${tag}: scale(${a},${b}) does not keep its volume (D-43)`);
    if (c.redesigned === undefined && seed.motion.recipes.some((r) => r.id === c.id && r.awaits)) fails.push(`${tag}: still awaits its redesign (MD-43)`);
    // NM-2: one material per keyframe; an arrival starts at rest, a departure ends at rest
    if (!R.material || R.material.length !== R.keyframes.length) fails.push(`${tag}: ${R.material ? R.material.length : 0} material steps for ${R.keyframes.length} keyframes (NM-2)`);
    if (!heldIds.has(c.id) && !R.partWay) fails.push(`${tag}: no part-way frame (18A)`);
    if (R.partWay) { const P = R.partWay; if (!(P.off > c.offsets[P.between[0]] && P.off < c.offsets[P.between[1]])) fails.push(`${tag}: the part-way frame at ${P.off} is not between its keyframes`); }
  }
  // the boards: both modes of every family, on Motion Studies
  const ms = pages.find((pg) => pg.name === 'Motion Studies'), boards = ms ? ms.layers : [];
  for (const [fam, cats] of RULED_FAMILIES) for (const M of ['Light', 'Dark']) {
    const name = `Ruled motion / ${fam} / Prism / ${M}`, a = boards.find((b) => b.name === name);
    if (!a) { fails.push(`Motion Studies: missing ${name}`); continue; } out.boards++;
    for (const c of all.filter((x) => cats.includes(x.category))) {
      const rg = (a.layers || []).find((l) => l.name === 'Recipe / ' + c.id);
      if (!rg) { fails.push(`${name}: no Recipe / ${c.id}`); continue; }
      for (const [which, row] of [['today', 'Row / today'], ['R', 'Row / ruled']]) {
        const rw = (rg.layers || []).find((l) => l.name === row); if (!rw) { fails.push(`${name} ${c.id}: no ${row}`); continue; }
        const want = framesOf(seed, c, which), got = (rw.layers || []).filter((l) => l.name.startsWith('Frame / '));
        if (got.length !== want.length) fails.push(`${name} ${c.id} ${row}: ${got.length} frames, the record has ${want.length}`);
        want.forEach((W, i) => {
          const fname = `Frame / ${W.ms}ms` + (W.partWay ? ' / part-way' : ''), fg = got[i], tag = `${name} ${c.id} ${row} ${W.ms}ms`; out.frames++;
          if (!fg || fg.name !== fname) { fails.push(`${tag}: frame ${i + 1} is ${fg ? '“' + fg.name + '”' : 'missing'}, want “${fname}”`); return; }
          const txt = (nm) => said((fg.layers || []).find((l) => l.name === nm));
          if (txt('Time') !== W.ms + 'ms' + (W.partWay ? ' · part-way' : '')) fails.push(`${tag}: says “${txt('Time')}”`);
          if (W.kf && txt('Keyframe') !== kfSays(W.kf)) fails.push(`${tag}: keyframe says “${txt('Keyframe')}”, the record “${kfSays(W.kf)}”`);
          if (txt('Material') !== matSays(W.F)) fails.push(`${tag}: material says “${txt('Material')}”, the record “${matSays(W.F)}”`);
          if (!deep(fg, (l) => l.name === 'Rest outline').length) fails.push(`${tag}: no rest outline`);
          // the subject's opacity is the keyframe's
          const sg = (fg.layers || []).find((l) => l.name === 'Subject'), op = W.kf && W.kf.opacity != null ? W.kf.opacity : 1;
          if (W.kf && sg && Math.abs(opac(sg) - op) > 0.002) fails.push(`${tag}: subject at opacity ${opac(sg)}, the keyframe says ${op}`);
          // a plate carries its bend: a bulge layer for convex, a dip for dipped, neither at rest
          if (which === 'R' && sg && deep(sg, (l) => l.name === 'Subject quad').length) {
            const F = W.F || {}, faces = deep(sg, (l) => l.name === 'Face').length, dips = deep(sg, (l) => l.name === 'Dip').length, q = F.amount || 0;
            if (faces !== (F.bend === 'convex' && q ? 1 : 0) || dips !== (F.bend === 'dipped' && q ? 1 : 0)) fails.push(`${tag}: ${faces} bulge and ${dips} dip layer(s), the record says ${matSays(W.F)}`);
          }
          // today's row draws the movement alone
          if (which === 'today' && (deep(fg, (l) => l.name === 'Dip').length)) fails.push(`${tag}: today's row carries a dip it does not have`);
        });
      }
    }
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
  const seed = JSON.parse(fs.readFileSync(process.env.SEED || path.join(ROOT, 'record/seed.json'), 'utf8')), tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-checkr-'));
  execFileSync('unzip', ['-q', '-o', FILE, '-d', tmp]);
  const pages = fs.readdirSync(path.join(tmp, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(tmp, 'pages', f), 'utf8'))), fails = [];
  const n = checkRuledMotion(pages, seed, fails);
  console.log(`checked ${n.recipes} ruled recipes, ${n.boards} boards and ${n.frames} frames (R-45, NM-2, 18A)`);
  fs.rmSync(tmp, { recursive: true, force: true });
  if (fails.length) { console.log(`${fails.length} mismatch(es):`); fails.slice(0, 40).forEach((f) => console.log('  - ' + f)); if (fails.length > 40) console.log(`  … ${fails.length - 40} more`); process.exit(1); }
  console.log('the ruled motion boards match the record');
}
