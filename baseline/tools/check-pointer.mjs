// HP-1 (Meridian, 28 December 2026), the three parts of it a state map cannot show.
//
// 1. A hovered primary or secondary pad is mixed toward black by the record's amount in the modes
//    the record names (light, 4%), so its label reads at 4.5:1; no other pad is.
// 2. A finished checkout step's words take the same darker primary in those modes.
// 3. The rail's hovered or pressed entry is a face or a dip inset in its row. The rail's one raised
//    pill stays on the current entry: a second one sat 1 to 4pt from it, under the 16pt floor.
//
// A pad is hovered when it shares its group with the hover's Face.
const rgbOf = (c) => [c.red, c.green, c.blue].map((v) => Math.round(v * 255));
const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 1);
const fillOf = (l) => { const f = ((l.style && l.style.fills) || []).find((x) => x.isEnabled !== false); return f && f.fillType === 0 && f.color && f.color.alpha === 1 ? rgbOf(f.color) : null; };
const inkOf = (l) => { try { return rgbOf(l.attributedString.attributes[0].attributes.MSAttributedStringColorAttribute); } catch (e) { return null; } };
export const darkened = (rgb, amount) => rgb.map((v) => Math.round(v * (1 - amount)));

export function checkPointer(pages, seed, fails) {
  const P = seed.pointerStates; if (!P) { fails.push('HP-1: the record has no pointerStates'); return { pads: 0, steps: 0, rails: 0 }; }
  const C = P.contrast, names = Object.keys(seed.palettes), n = { pads: 0, steps: 0, rails: 0 }, seen = new Set();
  const fail = (s) => { if (!seen.has(s)) { seen.add(s); fails.push(s); } };
  for (const pg of pages) for (const b of pg.layers || []) {
    const segs = b.name.split(' / '), mode = (segs[segs.length - 1] || '').toLowerCase(); if (mode !== 'light' && mode !== 'dark') continue;
    const boardPal = names.find((p) => segs.some((s) => s.toLowerCase() === p)) || null, on = C.modes.includes(mode);
    (function walk(l, pal, path) {
      const kids = l.layers || [], hov = kids.some((k) => k.name === 'Face');
      for (const c of kids) { if (c.isVisible === false) continue;
        const pm = /^Palette \/ (.+)$/.exec(c.name), cp = pm ? pm[1].toLowerCase() : pal, T = cp && seed.palettes[cp] ? seed.palettes[cp][mode].colours : null, where = `${b.name} ${path.concat(c.name).slice(-3).join(' > ')}`;
        if (T && c.name === 'Pad') { const f = fillOf(c);
          if (f) for (const role of C.pads) { const rest = T[role].rgb, dk = darkened(rest, C.amount);
            if (on && hov && same(f, rest) && !same(rest, dk)) fail(`HP-1: ${where}: a hovered ${role} pad is not ${C.amount * 100}% darker`);
            else if (same(f, dk) && !same(rest, dk) && !(on && hov)) fail(`HP-1: ${where}: a ${role} pad is darkened outside hover in ${C.modes.join(', ')} mode`);
            else if (on && hov && same(f, dk)) n.pads++; } }
        if (T && c.name === 'Step label') { const ink = inkOf(c), rest = T.primary.rgb, dk = darkened(rest, C.amount);
          if (ink && on && same(ink, rest) && !same(rest, dk)) fail(`HP-1: ${where}: a finished step's words are not ${C.amount * 100}% darker`);
          else if (ink && !on && same(ink, dk) && !same(rest, dk)) fail(`HP-1: ${where}: a finished step's words are darkened in ${mode} mode`);
          else if (ink && on && same(ink, dk)) n.steps++; }
        const rm = /^Comp \/ nav-rail \/ (hover|pressed)$/.exec(c.name);
        if (rm) { n.rails++; const top = c.layers || [], shells = top.filter((k) => k.name === 'Shell'), want = rm[1] === 'hover' ? 'Face' : 'Dipped', marks = top.filter((k) => k.name === want);
          if (shells.length !== 1) fail(`HP-1: ${where}: ${shells.length} raised pills, want the current entry's only`);
          if (marks.length !== 1) fail(`HP-1: ${where}: ${marks.length} ${want} layers, want one on the ${rm[1]} entry`);
          else if (shells.length === 1) { const s = shells[0].frame, m = marks[0].frame;
            if (Math.abs(m.x - (s.x + P.rail.inset)) > 0.01 || Math.abs(m.width - (s.width - 2 * P.rail.inset)) > 0.01) fail(`HP-1: ${where}: the ${rm[1]} entry is not inset ${P.rail.inset}pt in its row`);
            if (m.y < s.y + s.height) fail(`HP-1: ${where}: the ${rm[1]} entry overlaps the current entry's pill`); } }
        if (c.layers) walk(c, cp, path.concat(c.name)); } })(b, boardPal, []);
  }
  return n;
}
