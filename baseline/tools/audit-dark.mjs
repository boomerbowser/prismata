// Dark mode, read from the file: every shadow on every dark board, against the dark rule
// Meridian confirmed on 3 December (colour rides on the lit side; shade is near-black).
// Flags, by board family and layer:
//   glow   an outer shadow that falls below its shape (the shade side) in a colour lighter
//          than the palette's dark ground: it lightens where it should shade
//   grey   light on a shape (an outer shadow above it, or an inner layer lighter than the
//          ground) that carries no palette colour (chroma under 8)
// It reads values only; what to do about each is a design question.
//   node tools/audit-dark.mjs [file.sketch] [out.json]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-dark-'));
execFileSync('unzip', ['-q', '-o', FILE, '-d', tmp]);
const pages = fs.readdirSync(path.join(tmp, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(tmp, 'pages', f), 'utf8')));
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
function lab([r, g, b]) { const R = lin(r), G = lin(g), B = lin(b), X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const t = (v) => (v > 216 / 24389 ? Math.cbrt(v) : (24389 / 27 * v + 16) / 116); return [116 * t(Y) - 16, 500 * (t(X) - t(Y)), 200 * (t(Y) - t(Z))]; }
const PALS = Object.keys(seed.palettes), capOf = (s) => s[0].toUpperCase() + s.slice(1);
const rows = new Map(); let layers = 0, shadows = 0;
const note = (kind, fam, pal, name, s, L, C) => { const k = [kind, fam, name, (s.inner ? 'in ' : '') + 'y' + s.y + ' b' + s.blur, Math.round(s.rgb[0]) + ',' + Math.round(s.rgb[1]) + ',' + Math.round(s.rgb[2]), s.alpha.toFixed(2)].join(' | ');
  const r = rows.get(k) || { kind, family: fam, layer: name, shadow: (s.inner ? 'in ' : '') + 'y' + s.y + ' b' + s.blur, rgb: s.rgb.map(Math.round).join(','), alpha: +s.alpha.toFixed(2), L: +L.toFixed(1), C: +C.toFixed(1), palettes: new Set(), n: 0 }; r.n++; r.palettes.add(pal); rows.set(k, r); };
function walk(l, fam, pal) {
  const pg = /^Palette \/ (\w+)$/.exec(l.name || ''); if (pg && PALS.includes(pg[1].toLowerCase())) pal = pg[1].toLowerCase();
  const st = l.style;
  if (st && l._class !== 'group' && l._class !== 'artboard') { layers++;
    const ground = lab(seed.palettes[pal].dark.colours.canvas.rgb)[0];
    for (const x of (st.shadows || []).concat(st.innerShadows || [])) { if (!x.isEnabled || !x.color.alpha) continue; shadows++;
      const s = { inner: !!x.isInnerShadow || x._class === 'innerShadow', y: +x.offsetY.toFixed(2), blur: +x.blurRadius.toFixed(2), rgb: [x.color.red * 255, x.color.green * 255, x.color.blue * 255], alpha: x.color.alpha }, [L, a, b] = lab(s.rgb), C = Math.hypot(a, b);
      if (!s.inner && s.y > 0 && L > ground + 2) note('glow', fam, pal, l.name, s, L, C);
      else if ((s.inner || s.y < 0) && L > ground + 2 && C < 8) note('grey', fam, pal, l.name, s, L, C); } }
  for (const c of l.layers || []) walk(c, fam, pal);
}
let boards = 0;
for (const pg of pages) for (const a of pg.layers) { if (!/ \/ Dark$/.test(a.name)) continue; boards++;
  const parts = a.name.split(' / '), named = parts.map((s) => s.toLowerCase()).find((s) => PALS.includes(s)), fam = parts.filter((s) => !PALS.includes(s.toLowerCase()) && s !== 'Dark').join(' / ');
  walk(a, fam, named || 'prism'); }
const out = [...rows.values()].map((r) => Object.assign({}, r, { palettes: [...r.palettes].join(' ') })).sort((x, y) => y.n - x.n);
const by = (kind) => { const m = new Map(); for (const r of out.filter((x) => x.kind === kind)) { const k = r.layer + ' | ' + r.shadow + ' | ' + r.rgb + ' @' + r.alpha; const e = m.get(k) || { layer: r.layer, shadow: r.shadow, rgb: r.rgb, alpha: r.alpha, L: r.L, C: r.C, n: 0, families: new Set() }; e.n += r.n; e.families.add(r.family); m.set(k, e); } return [...m.values()].sort((x, y) => y.n - x.n).map((e) => Object.assign({}, e, { families: e.families.size })); };
console.log(`read ${boards} dark boards, ${layers} layers, ${shadows} shadows`);
for (const kind of ['glow', 'grey']) { const t = by(kind); console.log(`\n${kind}: ${t.reduce((n, e) => n + e.n, 0)} shadows in ${t.length} kinds`); console.table(t.slice(0, 14)); }
if (process.argv[3]) fs.writeFileSync(path.resolve(process.argv[3]), JSON.stringify({ what: 'Every shadow on every dark board, against the dark rule (colour on the lit side, near-black shade). glow: an outer shadow below its shape, lighter than the dark ground. grey: light on a shape with no palette colour.', how: 'tools/audit-dark.mjs', date: '2026-12-05', boards, layers, shadows, glow: by('glow'), grey: by('grey'), byFamily: out }, null, 1) + '\n');
