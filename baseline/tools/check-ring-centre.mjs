// A loading ring with nothing after it (an icon-only control in its loading state: the media
// buffering state, the coupon's Apply, an icon button) sits in the centre of its shell. The ring
// used to keep the gap that leads a label even when there was no label, which set it 8pt left of
// centre (Meridian, 6 December). Each group holding a Shell and a Progress arc, with no label or
// glyph of its own, fails when the ring's centre is more than half a point off the shell's.
const INK = (l) => l._class === 'text' || /^(Glyph|Icon)\b/.test(l.name);
export function checkRingCentre(pages, fails) {
  let n = 0; const seen = new Set();
  for (const pg of pages) for (const b of pg.layers) (function walk(l, ox, oy, path) {
    for (const c of l.layers || []) { if (c.isVisible === false || !c.layers) continue; const x = ox + c.frame.x, y = oy + c.frame.y, P = path.concat(c.name);
      const kids = c.layers, sh = kids.find((k) => k.name === 'Shell'), arc = kids.find((k) => k.name === 'Progress arc');
      if (sh && arc && !kids.some(INK)) { n++;
        const dx = (arc.frame.x + arc.frame.width / 2) - (sh.frame.x + sh.frame.width / 2), dy = (arc.frame.y + arc.frame.height / 2) - (sh.frame.y + sh.frame.height / 2);
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) { const cell = P.find((s) => /^(Action|Input|Comp|Surface|Part|Raised \(21A\)) \//.test(s)) || P[0], k = `${b.name.split(' / ')[0]} ${cell}: ${c.name}`;
          if (!seen.has(k)) { seen.add(k); fails.push(`ring centre: ${k}: the ring sits ${Math.round(dx * 10) / 10}, ${Math.round(dy * 10) / 10} off the centre of its shell`); } } }
      walk(c, x, y, P); } })(b, 0, 0, [b.name]);
  return n;
}
