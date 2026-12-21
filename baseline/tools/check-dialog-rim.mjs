// R-26 with R-53 (2A): in dark mode the rim of every dialog over an overlay is at least 3:1
// against the overlay just outside it, read at every 4pt along its four straight edges (the
// rounded corners left out). R-44 lowered the bottom rim under 3:1 unseen on 6 December, because
// the only check compared the rim's alpha with the record; this one reads the pixels.
//
// Each dark board holding a dialog (a 'Dialog' group, or the command palette's 'Palette / Resin')
// is exported at 2x. At each point the rim is the strongest of the first four pixel lines inside
// the edge, averaged along 9px, against a 5x5 patch 4pt outside (the method of
// tools/measure-overlay-contrast.cjs, which reads one point per side). WCAG contrast of luminance.
//
//   checkDialogRim(sketchFile, pages, seed, fails, tmp) -> { dialogs, points, lowest }
//   TMPDIR=<scratch> node tools/check-dialog-rim.mjs [file-or-folder]   (on its own)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const NAMES = new Set(['Dialog', 'Palette / Resin']), SC = 2, STEP = 4;
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (r) => 0.2126 * lin(r[0]) + 0.7152 * lin(r[1]) + 0.0722 * lin(r[2]);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function bmp(file, tmp) { const o = path.join(tmp, Math.random().toString(36).slice(2) + '.bmp'); execFileSync('sips', ['-s', 'format', 'bmp', file, '--out', o], { stdio: 'ignore' });
  const b = fs.readFileSync(o), off = b.readUInt32LE(10), w = b.readInt32LE(18), hh = b.readInt32LE(22), bpp = b.readUInt16LE(28) / 8, h = Math.abs(hh), row = Math.ceil(w * bpp / 4) * 4; fs.rmSync(o);
  return { w, h, px: (x, y) => { const r = hh > 0 ? h - 1 - y : y, i = off + r * row + x * bpp; return [b[i + 2], b[i + 1], b[i]]; } }; }
const mean = (I, pts) => { const s = [0, 0, 0]; for (const [x, y] of pts) { const c = I.px(x, y); s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; } return s.map((v) => v / pts.length); };

// the dialogs of one board, with their frames in the board's points
function dialogsOf(board) { const out = []; (function walk(l, ox, oy) { for (const c of l.layers || []) { if (c.isVisible === false) continue; const x = ox + c.frame.x, y = oy + c.frame.y;
  if (NAMES.has(c.name)) { const sh = (c.layers || [])[0]; out.push({ x: x + (sh ? sh.frame.x : 0), y: y + (sh ? sh.frame.y : 0), w: sh ? sh.frame.width : c.frame.width, h: sh ? sh.frame.height : c.frame.height }); } else walk(c, x, y); } })(board, 0, 0); return out; }

function readDialog(I, d, rad) {
  const X0 = Math.round(d.x * SC), X1 = Math.round((d.x + d.w) * SC) - 1, Y0 = Math.round(d.y * SC), Y1 = Math.round((d.y + d.h) * SC) - 1, inImg = (x, y) => x >= 2 && y >= 2 && x < I.w - 2 && y < I.h - 2;
  let low = { v: Infinity }, n = 0;
  const at = (side, t) => { const T = Math.round(t * SC), o = 4 * SC;
    const [nx, ny] = side === 'top' ? [T, Y0 - o] : side === 'bottom' ? [T, Y1 + o] : side === 'left' ? [X0 - o, T] : [X1 + o, T];
    if (!inImg(nx, ny)) return null;
    const near = mean(I, [...Array(25)].map((_, i) => [nx - 2 + (i % 5), ny - 2 + Math.floor(i / 5)]));
    return Math.max(...[0, 1, 2, 3].map((k) => ratio(mean(I, [...Array(9)].map((_, i) => { const s = T - 4 + i; return side === 'top' ? [s, Y0 + k] : side === 'bottom' ? [s, Y1 - k] : side === 'left' ? [X0 + k, s] : [X1 - k, s]; })), near))); };
  for (const side of ['top', 'bottom']) for (let t = d.x + rad + 4; t <= d.x + d.w - rad - 4; t += STEP) { const v = at(side, t); if (v == null) continue; n++; if (v < low.v) low = { v, side, at: Math.round(t - d.x) }; }
  for (const side of ['left', 'right']) for (let t = d.y + rad + 4; t <= d.y + d.h - rad - 4; t += STEP) { const v = at(side, t); if (v == null) continue; n++; if (v < low.v) low = { v, side, at: Math.round(t - d.y) }; }
  return { low, n };
}

export function checkDialogRim(file, pages, seed, fails, tmpRoot) {
  const min = seed.overlays.separation.minimum.dark, rad = seed.shape.frostRadius;
  const boards = pages.flatMap((pg) => pg.layers).filter((b) => /\/ Dark$/.test(b.name.trim()) && dialogsOf(b).length);
  if (!boards.length) { fails.push('dialog rim (R-26, R-53): no dark board with a dialog over an overlay'); return { dialogs: 0, points: 0, lowest: null }; }
  const tmp = fs.mkdtempSync(path.join(tmpRoot || os.tmpdir(), 'rim-')), out = path.join(tmp, 'png');
  execFileSync('/Applications/Sketch.app/Contents/MacOS/sketchtool', ['export', 'artboards', file, '--items=' + boards.map((b) => b.do_objectID).join(','), '--formats=png', '--scales=' + SC, '--use-id-for-name', '--output=' + out], { stdio: 'ignore' });
  let dialogs = 0, points = 0, lowest = null;
  for (const b of boards) {
    const png = path.join(out, b.do_objectID + '@2x.png');
    if (!fs.existsSync(png)) { fails.push(`dialog rim: ${b.name} did not export`); continue; }
    const I = bmp(png, tmp);
    for (const d of dialogsOf(b)) { const r = readDialog(I, d, rad); dialogs++; points += r.n;
      if (!r.n) { fails.push(`dialog rim: ${b.name}: no point of the rim could be read`); continue; }
      if (!lowest || r.low.v < lowest.v) lowest = { v: r.low.v, board: b.name, side: r.low.side, at: r.low.at };
      if (r.low.v < min) fails.push(`dialog rim: ${b.name}: ${r.low.v.toFixed(2)}:1 on the ${r.low.side} edge, ${r.low.at}pt along; R-26 asks ${min}:1 (R-53 reads the whole edge)`); }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return { dialogs, points, lowest };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { resolveBaseline, ROOT } = await import('./baseline-file.mjs');
  const FILE = resolveBaseline(process.argv[2], process.env.TMPDIR), t = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'dr-'));
  execFileSync('unzip', ['-q', '-o', FILE, '-d', t]);
  const pages = fs.readdirSync(path.join(t, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(t, 'pages', f), 'utf8')));
  const seed = JSON.parse(fs.readFileSync(process.env.SEED || path.join(ROOT, 'record/seed.json'), 'utf8')), fails = [];
  const r = checkDialogRim(FILE, pages, seed, fails, process.env.TMPDIR);
  console.log(`checked ${r.dialogs} dark dialog rims over overlays at ${r.points} points along their edges; lowest ${r.lowest ? r.lowest.v.toFixed(2) + ':1 (' + r.lowest.board + ', ' + r.lowest.side + ')' : 'none'}`);
  fails.forEach((f) => console.log('FAIL ' + f)); process.exit(fails.length ? 1 : 0);
}
