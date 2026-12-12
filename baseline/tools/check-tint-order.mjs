// R-31's selected tint is the face of a dipped part: it lies under the part's label and glyph, never
// over them (batch 8: in dark the tint is opaque, alpha 1, and hid the CC label, the settings glyph,
// the applied filter chips and the focus toggle). For every "Selected tint" layer, a text or glyph
// drawn before it in the same cell whose centre lies inside it is covered, and fails.
const CELL = /^(Action|Input|Comp|Surface|Part|Raised \(21A\)) \//;
const INK = (l) => l._class === 'text' || /^(Glyph|Icon|Star|Mark)\b/.test(l.name);
export function checkTintOrder(pages, fails) {
  let tints = 0; const seen = new Set();
  for (const pg of pages) for (const b of pg.layers) {
    const flat = [];
    (function walk(l, ox, oy, cell) { for (const c of l.layers || []) { if (c.isVisible === false) continue; const x = ox + c.frame.x, y = oy + c.frame.y, cl = cell || (CELL.test(c.name) ? c.name : null);
      flat.push({ l: c, x, y, w: c.frame.width, h: c.frame.height, cell: cl }); if (c.layers) walk(c, x, y, cl); } })(b, 0, 0, null);
    flat.forEach((t, ti) => { if (t.l.name !== 'Selected tint') return; tints++;
      for (let i = 0; i < ti; i++) { const u = flat[i]; if (u.cell !== t.cell || !INK(u.l)) continue; const cx = u.x + u.w / 2, cy = u.y + u.h / 2;
        if (cx > t.x && cx < t.x + t.w && cy > t.y && cy < t.y + t.h && u.w * u.h < 4 * t.w * t.h) { const k = `${b.name.split(' / ')[0]} ${t.cell || b.name}: ${u.l.name}`; if (!seen.has(k)) { seen.add(k); fails.push(`tint order (R-31): ${k} lies under the selected tint`); } } } });
  }
  return tints;
}
