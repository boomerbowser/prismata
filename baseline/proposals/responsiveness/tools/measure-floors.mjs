// Reads Responsiveness.sketch and reports the smallest distances its boards draw, from the file and not
// from the marks on the boards: surface to surface, and text to the edge of the fill it sits on. Each is
// compared with the density's floor from the baseline's record. Exits 1 if any is under its floor.
//
//   node baseline/proposals/responsiveness/tools/measure-floors.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const HERE = path.resolve(import.meta.dirname, '..'), BASE = path.resolve(HERE, '../..');
const floors = JSON.parse(fs.readFileSync(path.join(BASE, 'record/seed.json'), 'utf8')).spacingProposal.densities;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'resp-'));
execFileSync('unzip', ['-q', '-o', path.join(HERE, 'Responsiveness.sketch'), 'pages/*', '-d', tmp]);
const pages = fs.readdirSync(path.join(tmp, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(tmp, 'pages', f), 'utf8')));
fs.rmSync(tmp, { recursive: true });

const flat = (l, ox, oy, comp, out) => {
  for (const c of l.layers || []) {
    const x = ox + c.frame.x, y = oy + c.frame.y, cm = c.name.startsWith('Comp / ') ? c.name : comp;
    out.push({ name: c.name, cls: c._class, x, y, w: c.frame.width, h: c.frame.height, comp: cm });
    flat(c, x, y, cm, out);
  }
  return out;
};
const rows = [], fails = [];
const least = (board, kind, v, what, floor) => { rows.push({ board, kind, v: Math.round(v * 100) / 100, what, floor }); };
for (const pg of pages) for (const ab of pg.layers) {
  const dens = / \/ Compact \//.test(ab.name) ? 'compact' : 'comfortable', F = floors[dens].floors;
  /* Left out: the chart's axis labels, which the baseline's own chartGrid places and its own check measures;
     and the 'as ruled today' drawings on the text board, whose floors are doubled on purpose. */
  const all = flat(ab, 0, 0, null, []).filter((l) => l.comp && l.name !== 'Axis label' && !/floors 2x$/.test(l.comp));
  const surf = all.filter((l) => / \/ Resin$/.test(l.name)), fills = all.filter((l) => / \/ Haze$/.test(l.name)), texts = all.filter((l) => l.cls === 'text');
  let g = null, t = null, tt = null, fr = null;
  for (const a of surf) for (const b of surf) {
    if (a === b || a.comp !== b.comp) continue;
    const overY = a.y < b.y + b.h && b.y < a.y + a.h, overX = a.x < b.x + b.w && b.x < a.x + a.w;
    const d = overY && b.x >= a.x + a.w ? b.x - a.x - a.w : overX && b.y >= a.y + a.h ? b.y - a.y - a.h : null;
    if (d != null && (!g || d < g.v)) g = { v: d, what: `${a.name} to ${b.name} in ${a.comp}` };
  }
  for (const x of texts) {
    const inside = fills.filter((f) => f.comp === x.comp && x.x >= f.x && x.y >= f.y && x.x + 1 <= f.x + f.w && x.y + x.h <= f.y + f.h).sort((a, b) => a.w * a.h - b.w * b.h)[0];
    if (!inside) continue;
    const d = x.x - inside.x, top = x.y - inside.y, bottom = inside.y + inside.h - x.y - x.h;
    if (!t || d < t.v) t = { v: d, what: `${x.name} in ${inside.name}, ${x.comp}` };
    const tb = Math.min(top, bottom); if (!tt || tb < tt.v) tt = { v: tb, what: `${x.name} in ${inside.name}, ${x.comp}` };
  }
  for (const f of fills) { const s = surf.filter((r) => r.comp === f.comp && f.x >= r.x && f.y >= r.y && f.x + f.w <= r.x + r.w && f.y + f.h <= r.y + r.h).sort((a, b) => a.w * a.h - b.w * b.h)[0];
    if (s) { const d = Math.min(f.x - s.x, f.y - s.y, s.x + s.w - f.x - f.w, s.y + s.h - f.y - f.h); if (!fr || d < fr.v) fr = { v: d, what: `${f.name} in ${s.name}, ${f.comp}` }; } }
  if (g) least(ab.name, 'surface to surface', g.v, g.what, F.gap);
  if (fr) least(ab.name, 'fill inside its frame', fr.v, fr.what, F.nest);
  if (t) least(ab.name, 'text to the side of its fill', t.v, t.what, F.textEdge);
  if (tt) least(ab.name, 'text line box to the top or bottom of its fill', tt.v, tt.what, F.textLine);
}
for (const r of rows) { const ok = r.v >= r.floor; if (!ok) fails.push(r); console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.board} · ${r.kind}: ${r.v} (floor ${r.floor}) · ${r.what}`); }
console.log(fails.length ? `${fails.length} under a floor` : `all ${rows.length} smallest distances are at or above their floors`);
process.exit(fails.length ? 1 : 0);
