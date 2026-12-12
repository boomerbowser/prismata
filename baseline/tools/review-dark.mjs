// Dark mode, reviewed across the whole baseline (Meridian, 5 December: "a close look, care,
// and attention-to-detail with all of Dark mode across all of Prismata"). Two readings:
//
//   1. From the record, for all eight palettes: every pairing the dark boards draw, as a
//      number. Grounds are the material fills composited in the order the baseline nests
//      them (Plastic; Frost on it; Resin on Plastic or Frost; Haze or Stone in Resin; raised
//      Haze on Frost; the opaque lifted surface). Blur, grain, sheen and the atmosphere are
//      left out: tools/measure-atmosphere-contrast.mjs covers text on the atmosphere.
//   2. From the file: every text layer on every dark board, its ink matched to a palette
//      role, so the pairings in (1) are the ones actually drawn, and nothing else is.
//
// WCAG bars are named as WCAG's. The other bars are ours and are marked "ours": they are
// there to sort the list, not to rule on it. It reads values; what to do is Meridian's call.
//   node tools/review-dark.mjs [file.sketch] [out.json]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function lab([r, g, b]) { const R = lin(r), G = lin(g), B = lin(b), X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const t = (v) => (v > 216 / 24389 ? Math.cbrt(v) : (24389 / 27 * v + 16) / 116); return [116 * t(Y) - 16, 500 * (t(X) - t(Y)), 200 * (t(Y) - t(Z))]; }
const over = (top, a, under) => top.map((v, i) => v * a + under[i] * (1 - a));
const toward = (c, t, q) => c.map((v) => v + (t - v) * q);
const PALS = Object.keys(seed.palettes), r2 = (v) => Math.round(v * 100) / 100;
const rows = [];
const add = (pal, group, what, value, bar, kind, unit) => rows.push({ palette: pal, group, what, value: r2(value), bar, kind, unit: unit || ':1', ok: bar == null ? null : value >= bar });
for (const P of PALS) {
  const T = seed.palettes[P].dark, C = (k) => T.colours[k].rgb, A = (k) => T.colours[k].alpha;
  const fill = (k, under) => over(C(k), A(k), under);
  const plastic = C('canvas'), frost = fill('frost-fill', plastic), resin = fill('resin-fill', plastic), resinOnFrost = fill('resin-fill', frost);
  const G = { Plastic: plastic, Frost: frost, 'Resin on Plastic': resin, 'Resin on Frost': resinOnFrost, 'Haze in Resin': fill('haze-fill', resin), 'Stone in Resin': fill('stone-fill', resin), 'Raised Haze on Frost': fill('haze-fill', frost), 'Lifted surface': C('surface') };
  // 1. reading text and muted text on every ground (WCAG 1.4.3: 4.5)
  for (const [g, c] of Object.entries(G)) { add(P, 'text', `text on ${g}`, cr(C('text'), c), 4.5, 'WCAG'); add(P, 'text', `muted on ${g}`, cr(C('muted'), c), 4.5, 'WCAG'); }
  // 2. disabled (55%): WCAG exempts it; our bar is 3, so a disabled label can still be read
  const D = seed.control.states.disabled.opacity;
  for (const g of ['Resin on Plastic', 'Haze in Resin']) add(P, 'disabled', `disabled text on ${g}`, cr(over(C('text'), D, G[g]), G[g]), 3, 'ours');
  // 3. filled controls: the label on the fill (WCAG 4.5), and the fill against what it sits on (WCAG 1.4.11: 3)
  for (const k of ['primary', 'secondary']) { add(P, 'controls', `on-${k} on ${k}`, cr(C('on-' + k), C(k)), 4.5, 'WCAG'); add(P, 'controls', `${k} fill against Resin on Plastic`, cr(C(k), resin), 3, 'WCAG'); }
  add(P, 'controls', 'primary as link text on Plastic', cr(C('primary'), plastic), 4.5, 'WCAG');
  add(P, 'controls', 'primary as link text on Haze in Resin', cr(C('primary'), G['Haze in Resin']), 4.5, 'WCAG');
  // 4. the selected tint (R-31): primary-soft at the dark strength over the dipped face
  const st = seed.selectedTint, tint = over(C(st.role), st.alpha.dark, resin);
  add(P, 'selected tint', 'tinted face against the untinted face', cr(tint, resin), 1.25, 'ours');
  add(P, 'selected tint', 'tinted face against Plastic', cr(tint, plastic), 1.25, 'ours');
  add(P, 'selected tint', 'text on the tinted face', cr(C('text'), tint), 4.5, 'WCAG');
  add(P, 'selected tint', 'primary mark on the tinted face', cr(C('primary'), tint), 3, 'WCAG');
  // 5. signal colours (R-30): ink as text on the grounds; ink on its own surface; the surface against its ground
  for (const s of ['success', 'attention', 'danger', 'info']) {
    add(P, 'signal', `${s} ink as text on Plastic`, cr(C(s + '-ink'), plastic), 4.5, 'WCAG');
    add(P, 'signal', `${s} ink as text on Haze in Resin`, cr(C(s + '-ink'), G['Haze in Resin']), 4.5, 'WCAG');
    add(P, 'signal', `${s} ink on its surface`, cr(C(s + '-ink'), C(s + '-surface')), 4.5, 'WCAG');
    add(P, 'signal', `${s} surface against raised Haze`, cr(C(s + '-surface'), G['Raised Haze on Frost']), 1.25, 'ours'); }
  // 6. focus ring (WCAG 1.4.11: 3) on the grounds a focused control sits on
  for (const g of ['Plastic', 'Frost', 'Resin on Plastic']) add(P, 'focus', `focus ring on ${g}`, cr(C('focus-core'), G[g]), 3, 'WCAG');
  // 7. lines: the edge colour (connectors, separators) and the rim, over what they sit on
  add(P, 'lines', 'edge line on Plastic', cr(over(C('edge'), A('edge'), plastic), plastic), 1.25, 'ours');
  add(P, 'lines', 'edge line on Haze in Resin', cr(over(C('edge'), A('edge'), G['Haze in Resin']), G['Haze in Resin']), 1.25, 'ours');
  add(P, 'lines', 'rim on a Resin shell', cr(over(C('rim'), A('rim'), resin), resin), 1.25, 'ours');
  // 8. fills that must separate from their ground
  add(P, 'fills', 'Haze in Resin against the Resin', cr(G['Haze in Resin'], resin), 1.05, 'ours');
  add(P, 'fills', 'Resin shell against Plastic', cr(resin, plastic), 1.05, 'ours');
  add(P, 'fills', 'Frost against Plastic', cr(frost, plastic), 1.05, 'ours');
  add(P, 'fills', 'skeleton bone against Haze in Resin', cr(C(seed.skeleton.fill), G['Haze in Resin']), 1.25, 'ours');
  add(P, 'fills', 'lifted surface against Plastic', cr(C('surface'), plastic), 1.05, 'ours');
  // 9. the neumorphic edge (R-34): how much the lit line shows, how much colour it carries, how far the shade can fall
  const DE = seed.darkEdge, litC = toward(C(DE.lit.role), 255, DE.lit.amount), lit = over(litC, DE.lit.alpha, resin), shade = toward(C(DE.shade.role), 0, DE.shade.amount), LL = lab(litC), Lg = lab(plastic)[0];
  add(P, 'edge', 'lit edge line against the shell', cr(lit, resin), 1.25, 'ours');
  add(P, 'edge', 'colour in the lit edge (chroma)', Math.hypot(LL[1], LL[2]), 8, 'ours', 'C*');
  add(P, 'edge', 'room for the shade below the ground (lightness)', Lg - lab(shade)[0], 2, 'ours', 'L*');
  const lowC = toward(C(DE.lower.role), 255, 0), LC = lab(lowC);
  add(P, 'edge', 'colour in float’s lower edge line (chroma)', Math.hypot(LC[1], LC[2]), 8, 'ours', 'C*');
  // 10. hover and pressed (confirmed 3 December): colour in their lights
  for (const [nm, layers] of [['hover', seed.control.states.hover.elevation.add.dark], ['pressed', seed.control.states.pressed.elevation.add.dark]]) for (const l of layers.filter((q) => q.toward !== 'black')) { const c = l.toward ? toward(C(l.role), 255, l.amount) : C(l.role), L2 = lab(c); add(P, 'states', `${nm}: colour in the ${l.role} light (chroma)`, Math.hypot(L2[1], L2[2]), 8, 'ours', 'C*'); }
}
// ---- the file: every text layer on every dark board
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-darkrev-'));
execFileSync('unzip', ['-q', '-o', FILE, '-d', tmp]);
const pages = fs.readdirSync(path.join(tmp, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(tmp, 'pages', f), 'utf8')));
const inks = new Map(), unknown = new Map(); let texts = 0, boards = 0, small = 0, minSize = 99;
const roleOf = (pal, rgb) => { const T = seed.palettes[pal].dark.colours; return Object.keys(T).filter((k) => T[k].rgb.every((v, i) => Math.abs(v - rgb[i]) <= 1)); };
function walk(l, pal, board) {
  const pg = /^Palette \/ (\w+)$/.exec(l.name || ''); if (pg && PALS.includes(pg[1].toLowerCase())) pal = pg[1].toLowerCase();
  if (l._class === 'text' && l.attributedString) { texts++;
    for (const a of l.attributedString.attributes || []) { const c = a.attributes.MSAttributedStringColorAttribute, f = a.attributes.MSAttributedStringFontAttribute, size = f && f.attributes && f.attributes.size; if (size) { minSize = Math.min(minSize, size); if (size < 12) small++; }
      if (!c) continue; const rgb = [c.red, c.green, c.blue].map((v) => Math.round(v * 255)), roles = roleOf(pal, rgb), key = roles.length ? roles.filter((k) => !/^(content-muted|focus-core|scrollbar|chart)/.test(k))[0] || roles[0] : null;
      if (key) { const e = inks.get(key) || { role: key, n: 0, palettes: new Set() }; e.n++; e.palettes.add(pal); inks.set(key, e); }
      else { const k = rgb.join(',') + ' in ' + pal; const e = unknown.get(k) || { ink: rgb.join(','), palette: pal, n: 0, boards: new Set(), sample: l.name }; e.n++; e.boards.add(board); unknown.set(k, e); } } }
  for (const c of l.layers || []) walk(c, pal, board);
}
for (const pg of pages) for (const a of pg.layers) { if (!/ \/ Dark$/.test(a.name)) continue; boards++; const parts = a.name.split(' / ').map((s) => s.toLowerCase()); walk(a, parts.find((s) => PALS.includes(s)) || 'prism', a.name); }
// ---- report
const fails = rows.filter((r) => r.ok === false);
console.log(`dark review: ${rows.length} pairings across ${PALS.length} palettes; ${fails.length} under their bar (${fails.filter((r) => r.kind === 'WCAG').length} WCAG, ${fails.filter((r) => r.kind === 'ours').length} ours)`);
const byWhat = new Map(); for (const r of rows) { const k = r.group + ' | ' + r.what.replace(/^(success|attention|danger|info) /, 'signal ').replace(/ (success|attention|danger|info) /, ' signal '); const e = byWhat.get(k) || { group: r.group, what: k.split(' | ')[1], bar: r.bar, kind: r.kind, unit: r.unit, min: Infinity, max: -Infinity, minPal: '', under: [] }; if (r.value < e.min) { e.min = r.value; e.minPal = r.palette; } e.max = Math.max(e.max, r.value); if (r.ok === false) e.under.push(r.palette + (/(success|attention|danger|info)/.test(r.what) ? ' ' + /(success|attention|danger|info)/.exec(r.what)[1] : '') + ' ' + r.value); byWhat.set(k, e); }
const summary = [...byWhat.values()].map((e) => ({ group: e.group, what: e.what, bar: e.bar + ' ' + e.kind, lowest: e.min + e.unit + ' (' + e.minPal + ')', highest: e.max + e.unit, under: e.under.join('; ') }));
console.table(summary.map((e) => ({ what: e.what, bar: e.bar, lowest: e.lowest, under: e.under.slice(0, 110) })));
console.log(`\nthe file: ${boards} dark boards, ${texts} text layers; smallest type ${minSize}pt; ${small} under 12pt`);
console.table([...inks.values()].sort((a, b) => b.n - a.n).map((e) => ({ ink: e.role, layers: e.n, palettes: e.palettes.size })));
if (unknown.size) { console.log(`inks that are no palette role: ${unknown.size}`); console.table([...unknown.values()].sort((a, b) => b.n - a.n).slice(0, 12).map((e) => ({ ink: e.ink, palette: e.palette, layers: e.n, boards: e.boards.size, sample: e.sample, first: [...e.boards][0] }))); }
if (process.argv[3]) fs.writeFileSync(path.resolve(process.argv[3]), JSON.stringify({ what: 'Dark mode across the baseline: every pairing the dark boards draw, as a number, for all eight palettes; and every text ink in the file, matched to a palette role.', how: 'tools/review-dark.mjs', date: '2026-12-05', leftOut: 'Blur, grain, sheen, refraction and the atmosphere are not in the ground colours (the atmosphere is covered by tools/measure-atmosphere-contrast.mjs). Bars marked "ours" are for sorting, not rulings. Covers the Sketch baseline only: core, the libraries and the docs are not read.', pairings: rows.length, under: fails, summary, file: { boards, texts, smallestType: minSize, under12pt: small, inks: [...inks.values()].map((e) => ({ role: e.role, layers: e.n, palettes: [...e.palettes] })), unknown: [...unknown.values()].map((e) => ({ ink: e.ink, palette: e.palette, layers: e.n, boards: [...e.boards].slice(0, 6), sample: e.sample })) }, rows }, null, 1) + '\n');
