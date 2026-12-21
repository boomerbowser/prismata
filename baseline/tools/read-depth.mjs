// Does dark read like light? Samples the exported button sheets (2x PNG) and measures,
// for every variant and state, how much lighter the top of the button is than its
// bottom, on the shell's ring and across the pad (between the ring and the label).
// A state's "shape" is its change from default: convex (hover) lifts the top against
// the bottom (> 0), concave (pressed) sinks it (< 0). The two modes must agree in sign
// and be of comparable strength (Weber contrast, so dark and light are comparable).
//
//   node tools/read-depth.mjs <export dir> [scale=2] [--bands]   exits 1 when the modes disagree
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
if (!process.argv[2]) throw new Error('which export folder? It needs the button sheets at the scale given (default 2); exports/v47 was removed on 8 December (R-57) and exports/v49 is at 1x');
const DIR = path.resolve(process.argv[2]), SC = Number(process.argv[3] || 2);
const log = JSON.parse(fs.readFileSync(path.join(ROOT, 'build-log.json'), 'utf8'));
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'depth-'));
function bmp(file) { // sips -> 32-bit BMP; rows bottom-up unless height is negative
  const out = path.join(tmp, path.basename(file) + '.bmp'); execFileSync('sips', ['-s', 'format', 'bmp', file, '--out', out], { stdio: 'ignore' });
  const b = fs.readFileSync(out), off = b.readUInt32LE(10), w = b.readInt32LE(18), hh = b.readInt32LE(22), bpp = b.readUInt16LE(28) / 8, h = Math.abs(hh), row = Math.ceil(w * bpp / 4) * 4;
  return { w, h, px: (x, y) => { const r = hh > 0 ? h - 1 - y : y, i = off + r * row + x * bpp; return [b[i + 2], b[i + 1], b[i]]; } };
}
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
function lab([r, g, b]) { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const R = f(r), G = f(g), B = f(b);
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const t = (v) => v > 216 / 24389 ? Math.cbrt(v) : (24389 / 27 * v + 16) / 116; return [116 * t(Y) - 16, 500 * (t(X) - t(Y)), 200 * (t(Y) - t(Z))]; }
function chroma(img, x0, x1, y0, y1) { let s = 0, n = 0; for (let y = Math.round(y0 * SC); y < Math.round(y1 * SC); y++) for (let x = Math.round(x0 * SC); x < Math.round(x1 * SC); x++) { const [, a, b] = lab(img.px(x, y)); s += Math.hypot(a, b); n++; } return s / n; }
function band(img, x0, x1, y0, y1) { let s = 0, n = 0; for (let y = Math.round(y0 * SC); y < Math.round(y1 * SC); y++) for (let x = Math.round(x0 * SC); x < Math.round(x1 * SC); x++) { s += lum(img.px(x, y)); n++; } return s / n; }
const files = {}; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else files[path.relative(DIR, p).replace(/@\dx\.png$/, '').split(path.sep).map((s) => s.trim()).join(' / ')] = p; } })(DIR);
const res = {};
for (const B of log.buttons.filter((b) => /^Button \/ /.test(b.board) && b.frame == null)) {
  const file = files[B.board]; if (!file) continue;
  const img = files[B.board] && (files['@' + B.board] || (files['@' + B.board] = bmp(file)));
  const [X, Y, w, h] = B.shell, r = h / 2;
  const ringTop = band(img, X + r, X + w - r, Y + 1.5, Y + 6), ringBot = band(img, X + r, X + w - r, Y + h - 6, Y + h - 1.5);
  const padTop = band(img, X + r, X + w - r, Y + 9, Y + 12.5), padBot = band(img, X + r, X + w - r, Y + h - 12.5, Y + h - 9);
  const Lstar = (Y) => Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y;
  const weber = (t, b) => Lstar(t) - Lstar(b); // top minus bottom, in L*
    const C = (chroma(img, X + r, X + w - r, Y + 1.5, Y + 6) + chroma(img, X + r, X + w - r, Y + h - 6, Y + h - 1.5)) / 2;
  const Ls = (Y) => Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y;
  (res[B.variant] = res[B.variant] || {})[B.mode + ' ' + B.state] = { top: Ls(ringTop), bottom: Ls(ringBot), ring: weber(ringTop, ringBot), pad: weber(padTop, padBot), tint: C };
}
let bad = 0; const rows = [];
for (const [v, S] of Object.entries(res)) for (const st of ['hover', 'pressed']) for (const part of ['ring', 'pad', 'tint']) {
  const d = (m) => S[m + ' ' + st][part] - S[m + ' default'][part], L = d('light'), D = d('dark');
  const want = part === 'tint' ? Math.sign(d('light')) : st === 'hover' ? 1 : -1, noise = Math.abs(L) < 1 && Math.abs(D) < 1.5;
  const ok = noise || (Math.sign(L) === Math.sign(D) && Math.abs(D) >= 0.5 * Math.abs(L) && Math.abs(D) <= 2 * Math.abs(L));
  const shapeOk = noise ? true : Math.sign(L) === want; // light pressed (confirmed) shades only the ring
  if (!ok) bad++;
  rows.push(`${ok ? '  ' : '✗ '}${v.padEnd(10)}${st.padEnd(8)}${part.padEnd(5)} light ${L >= 0 ? '+' : ''}${L.toFixed(1)}  dark ${D >= 0 ? '+' : ''}${D.toFixed(1)}  ${part === 'tint' ? 'C*' : 'L*'}${shapeOk ? '' : '  (light itself has the other sign)'}`);
}
console.log(rows.join('\n'));
// --bands: the shaded side itself, absolutely: does shade darken? (pressed: the ring's top;
// hover: the ring's bottom, each against default, in L*)
if (process.argv.includes('--bands')) for (const [v, S] of Object.entries(res)) for (const m of ['light', 'dark'])
  console.log(`${v.padEnd(10)}${m.padEnd(6)} pressed top ${(S[m + ' pressed'].top - S[m + ' default'].top).toFixed(1).padStart(6)} L*   hover bottom ${(S[m + ' hover'].bottom - S[m + ' default'].bottom).toFixed(1).padStart(6)} L*   (default top ${S[m + ' default'].top.toFixed(1)}, bottom ${S[m + ' default'].bottom.toFixed(1)})`);
console.log(bad ? `${bad} readings where dark does not read like light` : 'dark reads like light');
process.exit(bad ? 1 : 0);
