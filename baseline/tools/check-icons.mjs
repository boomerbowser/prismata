// IC-1 (Meridian, 19 December 2026): every icon on the boards is drawn from record/icons.json.
// For each 'Icon / <id>' group: the id is in the set, it holds its hidden 'Icon box', every part
// it draws is named 'Glyph / <id>' and strokes 2pt, and what it draws stays inside its box, or,
// for the five that keep R-65's extent (IC-2.1 A), passes it by no more than R-65 drew them.
// A glyph drawn outside the set fails too; a control's own mark (a checkbox's check) is not an icon.
//   checkIcons(pages, iconSet, fails) -> { icons, ids }
export const REACH_PAST = 3.45; // the most R-65 drew past a 24pt box: the eye (IC-1.1's table); scaled with the box
const TOL = 0.6; // a curve's frame against its drawn box, and rounding in the file
const MARK = /^Glyph \/ check (a|b)$/; // GLYPH_MARK: the drawn check inside a checkbox or a check well
export function checkIcons(pages, iconSet, fails) {
  const byId = new Map(iconSet.icons.map((i) => [i.id, i])), seen = new Set(), used = new Set(); let icons = 0;
  const once = (k, msg) => { if (!seen.has(k)) { seen.add(k); fails.push('icons: ' + msg); } };
  for (const pg of pages) for (const b of pg.layers || []) (function walk(l, ox, oy, inIcon) {
    for (const c of l.layers || []) {
      const x = ox + c.frame.x, y = oy + c.frame.y, where = b.name;
      if (c.layers && /^Icon \//.test(c.name) && !/^Icon set \//.test(c.name)) {
        icons++; const id = c.name.slice(7); used.add(id); const ic = byId.get(id);
        if (!ic) { once('id ' + id, `${where}: ${c.name} is not in record/icons.json`); continue; }
        const box = c.layers.find((k) => k.name === 'Icon box');
        if (!box || box.isVisible !== false) { once('box ' + id + where, `${where}: ${c.name} has no hidden Icon box`); continue; }
        const B = { x: x + box.frame.x, y: y + box.frame.y, s: box.frame.width }, lim = (ic.reach ? REACH_PAST * B.s / 24 : 0) + TOL;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        (function parts(g, gx, gy) { for (const k of g.layers || []) { if (k === box || k.isVisible === false) continue; const kx = gx + k.frame.x, ky = gy + k.frame.y;
          if (k.layers && k._class !== 'shapeGroup') { parts(k, kx, ky); continue; } // a compound shape is one part: its style is the group's
          if (k.name !== 'Glyph / ' + id) once('name ' + id + k.name, `${where}: a part of ${c.name} is named ${k.name}`);
          const bs = ((k.style && k.style.borders) || []).filter((q) => q.isEnabled), half = bs.length ? 1 : 0;
          for (const q of bs) if (Math.abs(q.thickness - 2) > 0.01) once('stroke ' + id + where, `${where}: ${c.name} strokes ${q.thickness}pt, not 2pt`);
          x0 = Math.min(x0, kx - half); y0 = Math.min(y0, ky - half); x1 = Math.max(x1, kx + k.frame.width + half); y1 = Math.max(y1, ky + k.frame.height + half); } })(c, x, y);
        const past = Math.max(B.x - x0, B.y - y0, x1 - (B.x + B.s), y1 - (B.y + B.s));
        if (past > lim) once('past ' + id + where, `${where}: ${c.name} passes its ${Math.round(B.s * 10) / 10}pt box by ${Math.round(past * 10) / 10}pt`);
        continue;
      }
      const part = !c.layers || c._class === 'shapeGroup';
      if (part && !inIcon && /^Glyph \//.test(c.name) && !MARK.test(c.name)) once('outside ' + c.name + where, `${where}: ${c.name} is drawn outside the icon set`);
      if (!part) walk(c, x, y, inIcon);
    } })(b, 0, 0, false);
  return { icons, ids: used.size };
}
