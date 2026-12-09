// Does the study's bend read the same way in dark as in light? For the press row of the
// Neumorphic motion study it samples the exported boards and measures how much lighter the
// top of the button's ring is than its bottom (L*), frame by frame. A dip sinks the top
// against the bottom (below the flat frame); a bulge lifts it (above). The two modes must
// agree in direction at every frame that bends (a flat frame is within 1.5 L* of the first),
// and in dark the lit side of a bend must carry colour (chroma 8 or more): the dark rule.
//   node tools/read-study-depth.mjs <file.sketch> <export dir> [scale=1]     exits 1 when they disagree
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const FILE = path.resolve(process.argv[2]), DIR = path.resolve(process.argv[3]), SC = Number(process.argv[4] || 1);
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'study-depth-'));
execFileSync('unzip', ['-q', '-o', FILE, '-d', tmp]);
const pages = fs.readdirSync(path.join(tmp, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(tmp, 'pages', f), 'utf8')));
const pngs = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.png$/.test(f)) pngs.push(p); } })(DIR);
function bmp(file) { const out = path.join(tmp, 'b' + Math.random().toString(36).slice(2) + '.bmp'); execFileSync('sips', ['-s', 'format', 'bmp', file, '--out', out], { stdio: 'ignore' });
  const b = fs.readFileSync(out), off = b.readUInt32LE(10), w = b.readInt32LE(18), hh = b.readInt32LE(22), bpp = b.readUInt16LE(28) / 8, h = Math.abs(hh), row = Math.ceil(w * bpp / 4) * 4;
  return (x, y) => { const r = hh > 0 ? h - 1 - y : y, i = off + r * row + x * bpp; return [b[i + 2], b[i + 1], b[i]]; }; }
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const Ls = (Y) => (Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y);
const labOf = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, R = f(r), G = f(g), B = f(b), X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883, t = (v) => (v > 216 / 24389 ? Math.cbrt(v) : (24389 / 27 * v + 16) / 116); return [116 * t(Y) - 16, 500 * (t(X) - t(Y)), 200 * (t(Y) - t(Z))]; };
const chroma = (px, x0, x1, y0, y1) => { let s = 0, n = 0; for (let y = Math.round(y0 * SC); y < Math.round(y1 * SC); y++) for (let x = Math.round(x0 * SC); x < Math.round(x1 * SC); x++) { const [, a, b] = labOf(px(x, y)); s += Math.hypot(a, b); n++; } return s / n; };
const band = (px, x0, x1, y0, y1) => { let s = 0, n = 0; for (let y = Math.round(y0 * SC); y < Math.round(y1 * SC); y++) for (let x = Math.round(x0 * SC); x < Math.round(x1 * SC); x++) { s += lum(px(x, y)); n++; } return Ls(s / n); };
const find = (l, nm, ox, oy) => { for (const c of l.layers || []) { const x = ox + c.frame.x, y = oy + c.frame.y; if (c.name === nm) return { x, y, w: c.frame.width, h: c.frame.height }; const r = find(c, nm, x, y); if (r) return r; } return null; };
const res = {};
for (const M of ['Light', 'Dark']) {
  const a = pages.flatMap((p) => p.layers).find((x) => x.name === `Neumorphic motion study / Prism / ${M}`); if (!a) { console.error('no study board for ' + M); process.exit(1); }
  const png = pngs.find((p) => /Neumorphic motion study/.test(p) && new RegExp(M + '(@\\dx)?\\.png$').test(p)); if (!png) { console.error('no export for ' + M); process.exit(1); }
  const px = bmp(png), rg = a.layers.find((l) => l.name === 'Study / press');
  res[M] = rg.layers.filter((l) => /^Frame \/ press \/ material \//.test(l.name)).map((f) => { const s = find(f, 'Shell', f.frame.x + rg.frame.x, f.frame.y + rg.frame.y), r = s.h / 2;
    return { frame: f.name.split(' / ').pop(), ring: +(band(px, s.x + r, s.x + s.w - r, s.y + 1.5, s.y + 6) - band(px, s.x + r, s.x + s.w - r, s.y + s.h - 6, s.y + s.h - 1.5)).toFixed(2), topC: chroma(px, s.x + r, s.x + s.w - r, s.y + 1.5, s.y + 6), botC: chroma(px, s.x + r, s.x + s.w - r, s.y + s.h - 6, s.y + s.h - 1.5) }; });
}
let bad = 0; const rows = res.Light.map((L, i) => { const D = res.Dark[i], l = +(L.ring - res.Light[0].ring).toFixed(2), d = +(D.ring - res.Dark[0].ring).toFixed(2), flat = Math.abs(l) < 1.5 && Math.abs(d) < 1.5, ok = i === 0 || flat || Math.sign(l) === Math.sign(d); /* a flat frame sits on another part of the ground, which shows through the Resin: under 1.5 L* is that, not a bend */ const lit = (F, dv) => +(dv > 0 ? F.topC : F.botC).toFixed(1), bends = !flat && i > 0, coloured = !bends || lit(D, d) >= 8; /* the dark rule: colour rides on the lit side (a bulge's top, a dip's lower lip) */ if (!ok || !coloured) bad++; return { frame: L.frame, light: l, dark: d, agree: ok, litColourLight: bends ? lit(L, l) : '', litColourDark: bends ? lit(D, d) : '', darkLitSideColoured: coloured }; });
console.log('press, with the material: top of the ring against its bottom, as a change from the flat frame (L*)'); console.table(rows);
if (process.argv[5]) fs.writeFileSync(path.resolve(process.argv[5]), JSON.stringify({ what: 'Neumorphic motion study, press row: the ring’s top minus its bottom in L*, as a change from the 0ms (flat) frame. Below zero is a dip, above is a bulge. Light and dark must agree in direction.', how: 'tools/read-study-depth.mjs, on the exported study boards', date: '2026-12-05', rows }, null, 1) + '\n');
process.exit(bad ? 1 : 0);
