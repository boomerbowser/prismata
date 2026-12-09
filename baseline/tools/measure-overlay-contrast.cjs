#!/usr/bin/env node
// Contrast of the overlay boards' dialog edge against each Mirage option (R-22, answer 2A).
// Usage: TMPDIR=<scratch> node tools/measure-overlay-contrast.cjs exports/vN [out.json] [--min-dark 3]
// Converts each 'Overlay / <option> / Prism / <mode>@2x.png' to BMP with sips, samples 5x5
// patches 6pt inside the dialog's edge and 4pt ("near", in its shadow) and 24pt ("far")
// outside it on each side, and the 1pt rim line (the strongest of the first 2pt inside the
// edge) against 4pt outside, and reports the WCAG contrast ratio of relative luminance.
// Luminance only: blur, grain and hue differences also separate, and are not measured here.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
function bmp(p) { const b = fs.readFileSync(p), off = b.readUInt32LE(10), w = b.readInt32LE(18), h0 = b.readInt32LE(22), bpp = b.readUInt16LE(28) / 8, h = Math.abs(h0), row = Math.ceil(w * bpp / 4) * 4;
  return { w, h, px(x, y) { const yy = h0 > 0 ? h - 1 - y : y, i = off + yy * row + x * bpp; return [b[i + 2], b[i + 1], b[i]]; } }; }
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const L = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
const patch = (I, x, y) => { let s = [0, 0, 0], n = 0; for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) { const c = I.px(Math.round(x * 2) + dx, Math.round(y * 2) + dy); s = s.map((v, k) => v + c[k]); n++; } return s.map((v) => v / n); };
const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const W = 640, H = 420, dw = 330, dh = 190, dx = (W - dw) / 2, dy = (H - dh) / 2;
const sides = { top: [[320, dy + 6], [320, dy - 24], [320, dy - 4]], left: [[dx + 6, 210], [dx - 24, 210], [dx - 4, 210]], right: [[dx + dw - 6, 210], [dx + dw + 24, 210], [dx + dw + 4, 210]], bottom: [[250, dy + dh - 6], [250, dy + dh + 24], [250, dy + dh + 4]] };
// A line of pixels k px inside the dialog's edge (2x export), averaged along the edge.
function rimLine(I, side, k) { const X0 = dx * 2, X1 = (dx + dw) * 2 - 1, Y0 = dy * 2, Y1 = (dy + dh) * 2 - 1; let s = [0, 0, 0];
  for (let t = -4; t <= 4; t++) { const c = side === 'top' ? I.px(640 + t, Y0 + k) : side === 'bottom' ? I.px(500 + t, Y1 - k) : side === 'left' ? I.px(X0 + k, 420 + t) : I.px(X1 - k, 420 + t); s = s.map((v, i) => v + c[i]); }
  return s.map((v) => v / 9); }
const dir = process.argv[2], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-'));
const opts = fs.readdirSync(path.join(dir, 'Overlay ')).map((d) => d.trim()).filter((d) => fs.existsSync(path.join(dir, 'Overlay ', ' ' + d + ' ', ' Prism ')));
const out = [];
for (const o of opts) for (const m of ['Light', 'Dark']) {
  const png = path.join(dir, 'Overlay ', ' ' + o + ' ', ' Prism ', ' ' + m + '@2x.png'), b = path.join(tmp, o + '-' + m + '.bmp');
  if (!fs.existsSync(png)) continue;
  execFileSync('sips', ['-s', 'format', 'bmp', png, '--out', b], { stdio: 'ignore' });
  const I = bmp(b), r = {};
  for (const [s, [inn, far, near]] of Object.entries(sides)) { const a = patch(I, ...inn), nr = patch(I, ...near);
    // the 1pt rim: the brightest-contrast 2px line within 2pt inside the edge, averaged along 9px of the edge
    let rim = 1; for (let k = 0; k < 4; k++) { const e = rimLine(I, s, k); rim = Math.max(rim, ratio(e, nr)); }
    r[s] = { near: +ratio(a, nr).toFixed(2), far: +ratio(a, patch(I, ...far)).toFixed(2), rim: +rim.toFixed(2) }; }
  out.push({ option: o, mode: m.toLowerCase(), minRim: Math.min(...Object.values(r).map((v) => v.rim)), minNear: Math.min(...Object.values(r).map((v) => v.near)), minFar: Math.min(...Object.values(r).map((v) => v.far)), sides: r });
}
const minDark = process.argv.includes('--min-dark') ? Number(process.argv[process.argv.indexOf('--min-dark') + 1]) : null;
const res = { source: dir, measured: 'WCAG contrast of relative luminance, dialog edge (6pt inside) against 4pt (near) and 24pt (far) outside, and the rim line (strongest of the first 2pt inside) against 4pt outside, per side', results: out };
if (process.argv[3] && !process.argv[3].startsWith('--')) fs.writeFileSync(process.argv[3], JSON.stringify(res, null, 1) + '\n');
for (const r of out) console.log((r.option + ' ' + r.mode).padEnd(16), 'min rim', r.minRim.toFixed(2), 'min near', r.minNear.toFixed(2), 'min far', r.minFar.toFixed(2));
if (minDark) { const low = out.filter((r) => r.mode === 'dark' && r.minRim < minDark);
  if (low.length) { console.log('dark rim below ' + minDark + ' (R-26): ' + low.map((r) => r.option + ' ' + r.minRim.toFixed(2)).join(', ')); process.exit(1); }
  console.log('dark rim at least ' + minDark + ' over every option (R-26)'); }
