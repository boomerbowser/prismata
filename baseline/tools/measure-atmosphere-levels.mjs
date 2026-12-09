// Colour atmosphere below 100 (R-54 step 2): every palette measured at the guide's levels, from
// the formula (tools/atmosphere.mjs) and from the drawn guide page, before the page joins the
// baseline. Five readings, with what each must hold:
//   text    text and quiet text against the faded Plastic ground, lowest anywhere on the 1280 x 800
//           reference (the compositing of tools/measure-atmosphere-contrast.mjs, on the derived
//           palette): never under its own value at 100
//   hue     the OKLab chroma the light roles keep (decorative, control-light), against 100: the
//           formula's max(level, floor), and never under the floor, within one 8-bit step
//   depth   from the pixels (pass 1's points; pass 1, CA-1, was retired in R-55):
//           how far hover lifts and pressed sinks the button's ring against rest, in L*, and that
//           as a share of the same board's 100; the dark pressed ring keeps 85% at 15 (R-54)
//   shade   the shade 3 to 6pt under the rest button against open ground beside it, in L*:
//           negative, a shade, at every level and in both modes (the dark rule)
//   rim     the dialog's rim against Sky 4pt outside (R-26's method; R-53): 3:1 in dark
//
//   TMPDIR=<scratch> node tools/measure-atmosphere-levels.mjs <file.sketch> [out.json]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { loadSeed, derive, chroma, rule } from './atmosphere.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SC = 2;
const seed = loadSeed(), R = rule(seed), FILE = path.resolve(process.argv[2] || path.join(ROOT, 'Prismata Baseline/02 Guides.sketch'));
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const Ls = (Y) => (Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y);
const r2 = (v) => Math.round(v * 100) / 100;

// ---- from the formula: text over the faded ground, and the hue kept
const W = 1280, H = 800, STEP = 8, AL = seed.light.atmosphere.layers;
function strength(L, x, y) { const cx = L.at[0] * W, cy = L.at[1] * H; let rx, ry;
  if (L.size === 'explicit') { rx = L.ellipse[0] * W; ry = L.ellipse[1] * H; } else { const dx = Math.max(cx, W - cx), dy = Math.max(cy, H - cy); rx = dx * Math.SQRT2; ry = dy * Math.SQRT2; }
  return Math.max(0, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry) / L.stop); }
function textOver(C) { const o = { text: 99, muted: 99 };
  for (let y = 0; y <= H; y += STEP) for (let x = 0; x <= W; x += STEP) { let g = C.canvas.rgb.slice();
    for (let i = AL.length - 1; i >= 0; i--) { const L = AL[i], c = C[L.colour], a = c.alpha * strength(L, x, y); g = g.map((v, k) => c.rgb[k] * a + v * (1 - a)); }
    for (const ink of ['text', 'muted']) o[ink] = Math.min(o[ink], ratio(C[ink].rgb, g)); }
  return o; }
const levelsOf = (p) => [...new Set([...R.guide.levels, ...(p === R.guide.strip.palette ? R.guide.strip.levels : [])])].sort((a, b) => b - a);
const text = [], hue = [], fails = [];
for (const p of Object.keys(seed.palettes)) for (const m of ['light', 'dark']) {
  const base = textOver(seed.palettes[p][m].colours);
  for (const L of levelsOf(p)) { const D = derive(seed, p, L)[m].colours, t = textOver(D);
    text.push({ palette: p, mode: m, level: L, text: r2(t.text), muted: r2(t.muted), atHundred: { text: r2(base.text), muted: r2(base.muted) } });
    for (const ink of ['text', 'muted']) if (t[ink] < base[ink] - 0.005) fails.push(`text: ${p} ${m} ${L}: ${ink} ${t[ink].toFixed(2)}:1, under its ${base[ink].toFixed(2)} at 100`);
    for (const role of ['decorative', 'control-light']) { const c0 = chroma(seed.palettes[p][m].colours[role].rgb), k = c0 < 0.005 ? null : chroma(D[role].rgb) / c0, want = Math.max(L / 100, R.floor);
      hue.push({ palette: p, mode: m, level: L, role, kept: k == null ? null : r2(k), want });
      // tolerance in chroma, not as a share: one 8-bit step moves OKLab chroma by up to ~0.0012, which
      // is 4% of a near-grey light such as Fog's (chroma 0.03), so a share would fail on rounding alone
      const got = chroma(D[role].rgb), TOL = 0.0015;
      if (k != null && (got < c0 * R.floor - TOL || Math.abs(got - c0 * want) > TOL)) fails.push(`hue: ${p} ${m} ${L} ${role}: chroma ${got.toFixed(4)}, the formula gives ${(c0 * want).toFixed(4)} (${want} of ${c0.toFixed(4)})`); } }
}

// ---- from the pixels
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'atl-')), u = path.join(tmp, 'u'); fs.mkdirSync(u);
execFileSync('unzip', ['-q', '-o', FILE, '-d', u]);
const pages = fs.readdirSync(path.join(u, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(u, 'pages', f), 'utf8')));
const boards = pages.flatMap((pg) => pg.layers).filter((b) => /^(Colour atmosphere( strip)? \/|Sky \/ \d+ \/)/.test(b.name));
if (!boards.length) { console.log('no colour-atmosphere boards in ' + FILE); process.exit(1); }
const out = path.join(tmp, 'png');
execFileSync('/Applications/Sketch.app/Contents/MacOS/sketchtool', ['export', 'artboards', FILE, '--items=' + boards.map((b) => b.do_objectID).join(','), '--formats=png', '--scales=' + SC, '--use-id-for-name', '--output=' + out], { stdio: 'ignore' });
function bmp(file) { const o = path.join(tmp, Math.random().toString(36).slice(2) + '.bmp'); execFileSync('sips', ['-s', 'format', 'bmp', file, '--out', o], { stdio: 'ignore' });
  const b = fs.readFileSync(o), off = b.readUInt32LE(10), w = b.readInt32LE(18), hh = b.readInt32LE(22), bpp = b.readUInt16LE(28) / 8, h = Math.abs(hh), row = Math.ceil(w * bpp / 4) * 4;
  return (x, y) => { const r = hh > 0 ? h - 1 - y : y, i = off + r * row + x * bpp; return [b[i + 2], b[i + 1], b[i]]; }; }
const avg = (px, x0, x1, y0, y1) => { const s = [0, 0, 0]; let n = 0; for (let y = Math.round(y0 * SC); y < Math.round(y1 * SC); y++) for (let x = Math.round(x0 * SC); x < Math.round(x1 * SC); x++) { const c = px(x, y); s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n++; } return s.map((v) => v / n); };
const band = (px, x0, x1, y0, y1) => Ls(lum(avg(px, x0, x1, y0, y1)));
const depth = [], rim = [];
for (const b of boards.filter((q) => q.name.startsWith('Colour atmosphere'))) {
  const parts = b.name.split(' / '), pal = parts[1].toLowerCase(), mode = parts[2].toLowerCase(), strip = parts[0].endsWith('strip'), px = bmp(path.join(out, b.do_objectID + '@2x.png')), rows = [];
  for (const cell of b.layers.filter((l) => /^Cell \/ \d+$/.test(l.name))) {
    const r = { palette: pal, mode, level: Number(cell.name.split(' / ')[1]), board: strip ? 'strip' : 'guide' };
    (function walk(l, ox, oy) { for (const c of l.layers || []) { const x = ox + c.frame.x, y = oy + c.frame.y, mt = /^Button \/ (rest|hover|pressed) \//.exec(c.name);
      if (mt) { const sh = (c.layers || []).find((s) => s.name === 'Shell'); if (sh) { const X = x + sh.frame.x, Y = y + sh.frame.y, w = sh.frame.width, h = sh.frame.height, rr = h / 2;
        r[mt[1]] = { ring: band(px, X + rr, X + w - rr, Y + 1.5, Y + 6) - band(px, X + rr, X + w - rr, Y + h - 6, Y + h - 1.5), pad: band(px, X + rr, X + w - rr, Y + 9, Y + 12.5) - band(px, X + rr, X + w - rr, Y + h - 12.5, Y + h - 9) };
        if (mt[1] === 'hover') r.hoverChroma = r2(chroma(avg(px, X + rr, X + w - rr, Y + 1.5, Y + 6)) * 1000) / 1000;
        if (mt[1] === 'rest') r.shadeVsGround = r2(band(px, X + rr, X + w - rr, Y + h + 3, Y + h + 6) - band(px, cell.frame.x + 450, cell.frame.x + 456, cell.frame.y + 142, cell.frame.y + 150)); } continue; }
      if (c.layers) walk(c, x, y); } })(cell, cell.frame.x, cell.frame.y);
    for (const st of ['hover', 'pressed']) r[st + 'Ring'] = r2(r[st].ring - r.rest.ring);
    delete r.rest; delete r.hover; delete r.pressed; rows.push(r);
  }
  const top = rows.find((q) => q.level === 100);
  for (const r of rows) { for (const st of ['hover', 'pressed']) r[st + 'Share'] = Math.abs(top[st + 'Ring']) < 0.5 ? null : r2(r[st + 'Ring'] / top[st + 'Ring']);
    if (r.shadeVsGround >= 0) fails.push(`shade: ${pal} ${mode} ${r.level} (${r.board}): the shade under the rest button is ${r.shadeVsGround} L* against the ground, not a shade`);
    if (mode === 'dark' && r.level === R.setting.min && r.pressedShare != null && r.pressedShare < R.checks.depthKeptAt15) fails.push(`depth: ${pal} dark ${r.level}: the pressed ring keeps ${r.pressedShare} of its depth, under ${R.checks.depthKeptAt15}`);
    depth.push(r); }
}
for (const b of boards.filter((q) => q.name.startsWith('Sky'))) {
  const [, L, pal, mode] = b.name.split(' / '), px = bmp(path.join(out, b.do_objectID + '@2x.png')), w = 640, h = 420, dw = 330, dh = 190, dx = (w - dw) / 2, dy = (h - dh) / 2;
  const patch = (x, y) => avg(px, x - 1.25, x + 1.25, y - 1.25, y + 1.25), X0 = dx * 2, X1 = (dx + dw) * 2 - 1, Y0 = dy * 2, Y1 = (dy + dh) * 2 - 1;
  const line = (side, k) => { const s = [0, 0, 0]; for (let t = -4; t <= 4; t++) { const c = side === 'top' ? px(640 + t, Y0 + k) : side === 'bottom' ? px(500 + t, Y1 - k) : side === 'left' ? px(X0 + k, 420 + t) : px(X1 - k, 420 + t); s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; } return s.map((v) => v / 9); };
  const nearOf = { top: patch(320, dy - 4), bottom: patch(250, dy + dh + 4), left: patch(dx - 4, 210), right: patch(dx + dw + 4, 210) };
  const v = Math.min(...Object.entries(nearOf).map(([s, nr]) => Math.max(...[0, 1, 2, 3].map((k) => ratio(line(s, k), nr)))));
  rim.push({ palette: pal.toLowerCase(), mode: mode.toLowerCase(), level: Number(L), rim: r2(v) });
  if (mode.toLowerCase() === 'dark' && v < seed.overlays.separation.minimum.dark) fails.push(`rim: ${pal} dark ${L}: ${v.toFixed(2)}:1 against Sky, under ${seed.overlays.separation.minimum.dark}:1`);
}
fs.rmSync(tmp, { recursive: true, force: true });

// ---- report
const lo = (xs, k) => xs.reduce((a, b) => (b[k] != null && (a == null || b[k] < a[k]) ? b : a), null);
console.log('text over the faded ground (lowest anywhere; at 100 in brackets)');
for (const p of Object.keys(seed.palettes)) for (const m of ['light', 'dark']) console.log(`  ${p.padEnd(9)}${m.padEnd(6)}` + text.filter((t) => t.palette === p && t.mode === m).map((t) => `${t.level}: ${t.text.toFixed(2)} / ${t.muted.toFixed(2)}`).join('   ') + `   [100: ${text.find((t) => t.palette === p && t.mode === m).atHundred.text} / ${text.find((t) => t.palette === p && t.mode === m).atHundred.muted}]`);
console.log('depth: the ring’s change from rest in L* (share of the board’s 100); hover chroma; shade against ground');
for (const r of depth) console.log(`  ${r.palette.padEnd(9)}${r.mode.padEnd(6)}${String(r.level).padStart(3)} ${r.board.padEnd(6)} hover ${r.hoverRing} (${r.hoverShare})  pressed ${r.pressedRing} (${r.pressedShare})  C ${r.hoverChroma}  shade ${r.shadeVsGround}`);
console.log('rim against Sky: ' + rim.filter((r) => r.mode === 'dark').map((r) => `${r.palette} ${r.level} ${r.rim}`).join(', '));
const dk15 = depth.filter((r) => r.mode === 'dark' && r.level === R.setting.min);
const summary = { lowestText: lo(text, 'text'), lowestMuted: lo(text, 'muted'), lowestPressedShareDark15: lo(dk15, 'pressedShare'), highestShade: depth.reduce((a, b) => (b.shadeVsGround > a.shadeVsGround ? b : a)), lowestRim: lo(rim, 'rim'), hueKept: { min: Math.min(...hue.filter((h) => h.kept != null).map((h) => h.kept)) } };
console.log('summary', JSON.stringify(summary));
fails.forEach((f) => console.log('FAIL ' + f));
console.log(fails.length ? fails.length + ' readings fail' : 'every reading holds');
if (process.argv[3]) fs.writeFileSync(path.resolve(process.argv[3]), JSON.stringify({ what: 'colour atmosphere below 100, every palette at the guide’s levels (R-54 step 2)', date: '2026-12-06', tool: 'tools/measure-atmosphere-levels.mjs', file: path.relative(ROOT, FILE), rule: 'R-52, R-54', summary, fails, text, hue, depth, rim }, null, 1) + '\n');
process.exit(fails.length ? 1 : 0);
