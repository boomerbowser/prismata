// Does dark read like light, in every palette? read-depth.mjs reads the Prism button sheet; this
// reads the all-palettes button board (owed since batch 2): every palette, variant and state.
// Each button's shell is found in the document itself (no build log needed), the two boards are
// exported at 2x, and the same measures are taken: how much lighter the top of the shell's ring
// and pad is than the bottom, as each state's change from default, in L*. Hover (convex) must
// lift the top, pressed (concave) sink it, and dark must agree with light in sign and be of
// comparable strength (half to twice).
//
//   node tools/read-depth-palettes.mjs [folder | file.sketch]     exits 1 when the modes disagree
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { resolveBaseline, FOLDER } from './baseline-file.mjs';
const SC = 2, tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'depth-pal-'));
const arg = process.argv[2];
// the boards live in one document of the folder; export from that document (or the single file)
const docs = arg && arg.endsWith('.sketch') ? [path.resolve(arg)] : fs.readdirSync(path.resolve(arg || FOLDER)).filter((f) => f.endsWith('.sketch')).map((f) => path.join(path.resolve(arg || FOLDER), f));
let SRC = null, pages = null;
for (const d of docs) { const u = path.join(tmp, 'u-' + path.basename(d, '.sketch').replace(/\W+/g, '_')); fs.mkdirSync(u); execFileSync('unzip', ['-q', '-o', d, '-d', u]);
  const ps = fs.readdirSync(path.join(u, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(u, 'pages', f), 'utf8')));
  if (ps.some((p) => p.layers.some((b) => /^Button \/ All palettes \//.test(b.name)))) { SRC = d; pages = ps; break; } }
if (!SRC) { console.error('no "Button / All palettes" board found'); process.exit(2); }
const boards = pages.flatMap((p) => p.layers).filter((b) => /^Button \/ All palettes \/ (Light|Dark)$/.test(b.name));
const out = path.join(tmp, 'png');
execFileSync('/Applications/Sketch.app/Contents/MacOS/sketchtool', ['export', 'artboards', SRC, '--items=' + boards.map((b) => b.do_objectID).join(','), '--formats=png', '--scales=' + SC, '--output=' + out], { stdio: 'ignore' });
const pngs = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith('.png')) pngs.push(p); } })(out);
function bmp(file) { const o = path.join(tmp, path.basename(file).replace(/\W+/g, '_') + '.bmp'); execFileSync('sips', ['-s', 'format', 'bmp', file, '--out', o], { stdio: 'ignore' });
  const b = fs.readFileSync(o), off = b.readUInt32LE(10), w = b.readInt32LE(18), hh = b.readInt32LE(22), bpp = b.readUInt16LE(28) / 8, h = Math.abs(hh), row = Math.ceil(w * bpp / 4) * 4;
  return (x, y) => { const r = hh > 0 ? h - 1 - y : y, i = off + r * row + x * bpp; return [b[i + 2], b[i + 1], b[i]]; }; }
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const Ls = (Y) => (Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y);
const band = (px, x0, x1, y0, y1) => { let s = 0, n = 0; for (let y = Math.round(y0 * SC); y < Math.round(y1 * SC); y++) for (let x = Math.round(x0 * SC); x < Math.round(x1 * SC); x++) { s += lum(px(x, y)); n++; } return s / n; };
const res = {};
for (const b of boards) {
  const mode = b.name.endsWith('Dark') ? 'dark' : 'light', file = pngs.find((p) => p.includes(path.join('Button ', 'All palettes ', (mode === 'dark' ? 'Dark' : 'Light'))) || (p.includes('All palettes') && p.includes(mode === 'dark' ? 'Dark' : 'Light')));
  const px = bmp(file);
  for (const pal of b.layers.filter((l) => /^Palette \//.test(l.name))) {
    const P = pal.name.slice(10);
    (function walk(l, ox, oy) { for (const c of l.layers || []) { const x = ox + c.frame.x, y = oy + c.frame.y; const mt = /^Button \/ ([^/]+) \/ ([^/]+)$/.exec(c.name);
      if (mt) { const sh = (c.layers || []).find((s) => s.name === 'Shell'); if (!sh) continue; const X = x + sh.frame.x, Y = y + sh.frame.y, w = sh.frame.width, h = sh.frame.height, r = h / 2;
        const v = mt[1].toLowerCase(), st = mt[2].toLowerCase(), k = `${P} ${v}`;
        (res[k] = res[k] || {})[mode + ' ' + st] = { ring: Ls(band(px, X + r, X + w - r, Y + 1.5, Y + 6)) - Ls(band(px, X + r, X + w - r, Y + h - 6, Y + h - 1.5)), pad: Ls(band(px, X + r, X + w - r, Y + 9, Y + 12.5)) - Ls(band(px, X + r, X + w - r, Y + h - 12.5, Y + h - 9)) };
        continue; }
      if (c.layers) walk(c, x, y); } })(pal, pal.frame.x, pal.frame.y);
  }
}
let bad = 0, n = 0, flips = 0, stronger = 0, zero = 0; const rows = [];
for (const [k, S] of Object.entries(res)) for (const st of ['hover', 'pressed']) for (const part of ['ring', 'pad']) {
  if (!S['light ' + st] || !S['dark ' + st] || !S['light default'] || !S['dark default']) continue; n++;
  const d = (m) => S[m + ' ' + st][part] - S[m + ' default'][part], L = d('light'), D = d('dark');
  const noise = Math.abs(L) < 1 && Math.abs(D) < 1.5, ok = noise || (Math.sign(L) === Math.sign(D) && Math.abs(D) >= 0.5 * Math.abs(L) && Math.abs(D) <= 2 * Math.abs(L));
  if (!ok) { bad++; if (Math.abs(L) < 1) zero++; else if (Math.sign(L) !== Math.sign(D)) flips++; else if (Math.abs(D) > 2 * Math.abs(L)) stronger++; }
  rows.push(`${ok ? '  ' : '✗ '}${k.padEnd(22)}${st.padEnd(8)}${part.padEnd(5)} light ${L >= 0 ? '+' : ''}${L.toFixed(1)}  dark ${D >= 0 ? '+' : ''}${D.toFixed(1)} L*`);
}
console.log(rows.join('\n'));
console.log(`${n} readings, ${Object.keys(res).length} palette × variant pairs; ` + (bad ? `${bad} where dark does not read like light: ${flips} turn the other way, ${stronger} read more than twice as strong in dark, ${zero} where light reads about 0 and dark does not` : 'dark reads like light in every palette'));
process.exit(bad ? 1 : 0);
