// The spacing steps and rooms as a check (RS-1, Meridian, 26 December 2026). It reads the five pages
// of the Guides document that draw them (Spacing by relationship, Room, Arrangements, More arrangements,
// When text grows), in both densities and both modes, and fails when:
//
//   - record/spacing.json is not what tools/build-spacing.mjs writes from the record;
//   - a page or one of its four boards is missing;
//   - a measure mark's length is not the number beside it;
//   - a mark that names a step or a floor does not carry the record's value for the board's density
//     (twice it only in the drawings of When text grows that show the floors growing, which is not the rule);
//   - a requirement on the Spacing Guide is wider than its one-line box;
//   - an end of a mark does not lie on the edge of a part of its own specimen (or, for a margin, of the
//     space given),
//     so the mark measures nothing;
//   - two panels, a fill and its frame, or text and the fill it sits on come closer than their floor.
//
// What it does not measure: distances that carry no mark, and text that sits straight on the ground.
// The chart's axis labels are the builder's own chartGrid and are left to the spacing check of Charts.
import { checkSpacingRecord, buildSpacing } from './build-spacing.mjs';

export const STEP_PAGES = ['Spacing by relationship', 'Room', 'Arrangements', 'More arrangements', 'When text grows'];
const NOTES = new Set(['Measure', 'Measure label', 'Space given']);
const near = (a, b) => Math.abs(a - b) <= 0.51;

const flat = (l, ox, oy, comp, out) => {
  for (const c of l.layers || []) {
    const x = ox + c.frame.x, y = oy + c.frame.y, cm = /^Comp \//.test(c.name) ? c.name : comp;
    out.push({ name: c.name, cls: c._class, x, y, w: c.frame.width, h: c.frame.height, comp: cm, leaf: !(c.layers && c.layers.length) });
    flat(c, x, y, cm, out);
  }
  return out;
};
const textOf = (l) => (l.attributedString && l.attributedString.string) || '';

export function checkSteps(pages, seed, fails) {
  for (const f of checkSpacingRecord(seed)) fails.push('steps (RS-1): ' + f);
  const S = buildSpacing(seed), n = { boards: 0, marks: 0, named: 0, floors: 0 };
  /* The Spacing Guide writes each requirement on one line, in a box a line tall: a sentence wider than
     its box wraps onto the requirement under it (S-11's first two wordings did, 26 December 2026). */
  const guide = pages.find((p) => p.name === 'Spacing Guide');
  if (guide) (function walk(l, board) {
    for (const c of l.layers || []) {
      const m = /^Requirement \/ (S-\d+)$/.exec(c.name), g = m && /\{\{[-\d.]+, [-\d.]+\}, \{([\d.]+), /.exec(c.glyphBounds || '');
      if (m) { n.lines = (n.lines || 0) + 1; if (!g || Number(g[1]) > c.frame.width) fails.push(`steps (RS-1): ${board} ${m[1]} is ${g ? Math.round(Number(g[1])) : '?'} wide in a box of ${c.frame.width}, so it runs onto a second line`); }
      walk(c, board || c.name);
    }
  })(guide, '');
  for (const name of STEP_PAGES) {
    const pg = pages.find((p) => p.name === name);
    if (!pg) { fails.push(`steps (RS-1): the page ${name} is missing`); continue; }
    for (const d of ['Comfortable', 'Compact']) for (const m of ['Light', 'Dark']) {
      const ab = pg.layers.find((a) => a.name === `${name} / ${d} / ${m}`);
      if (!ab) { fails.push(`steps (RS-1): ${name} has no ${d} ${m} board`); continue; }
      n.boards++;
      const dens = d.toLowerCase(), R = S.relations[dens], F = S.floors[dens], where = `${name} ${d} ${m}`;
      const all = flat(ab, 0, 0, null, []);
      const parts = all.filter((l) => l.leaf && !NOTES.has(l.name) && l.w < ab.frame.width - 1);
      // -- the marks: a line, its two ends and the label, drawn in that order straight on the board
      const kids = ab.layers;
      let host = null;
      for (let i = 0; i < kids.length; i++) {
        if (/^Comp \//.test(kids[i].name)) host = kids[i];
        if (kids[i].name !== 'Measure') continue;
        const line = kids[i].frame, label = kids[i + 3];
        if (!label || label.name !== 'Measure label' || kids[i + 1].name !== 'Measure' || kids[i + 2].name !== 'Measure') { fails.push(`steps (RS-1): ${where}: a measure mark is not a line, two ends and a label`); continue; }
        i += 3; n.marks++;
        const upright = line.width === 1, len = upright ? line.height : line.width, said = textOf(label).trim();
        const mt = /^(?:(bound|item|group|section|region|text edge|margin|box) )?(\d+(?:\.\d+)?)$/.exec(said);
        if (!mt) { fails.push(`steps (RS-1): ${where}: a mark says "${said}", which names no length`); continue; }
        const num = Number(mt[2]), what = mt[1] || '';
        if (!near(len, num)) fails.push(`steps (RS-1): ${where}: a mark says "${said}" and is ${len} long`);
        // which drawing the mark belongs to: the specimen drawn just before it
        const grown = host && /floors 2x$/.test(host.name) ? 2 : 1;
        if (what && what !== 'box') {
          n.named++;
          const ruled = (what === 'text edge' ? [F.textEdge] : what === 'margin' ? [...new Set(S.rooms.map((r) => (r.margin in F ? F[r.margin] : R[r.margin][0])))] : R[what]).map((v) => v * grown);
          if (!ruled.some((v) => near(v, num))) fails.push(`steps (RS-1): ${where}: a mark says "${said}"; the record's ${what} at ${dens} density is ${ruled.join(what === 'margin' ? ', ' : ' to ')}`);
        }
        // each end lies on an edge of a drawn part
        const a0 = upright ? line.y : line.x, a1 = a0 + len;
        const edges = (l) => (upright ? [l.y, l.y + l.h] : [l.x, l.x + l.w]);
        // a margin runs to the edge of the space given, which is drawn 8pt outside it
        const given = what === 'margin' ? all.filter((l) => l.name === 'Space given').flatMap((l) => (upright ? [l.y + 8, l.y + l.h - 8] : [l.x + 8, l.x + l.w - 8])) : [];
        // the parts of the mark's own specimen: a part of another drawing at the same height does not count
        const own = host ? parts.filter((l) => l.comp === host.name) : parts;
        const meets = (v) => own.some((l) => edges(l).some((e) => near(e, v))) || given.some((e) => near(e, v));
        if (!meets(a0) || !meets(a1)) fails.push(`steps (RS-1): ${where}: the mark "${said}" does not run from the edge of one part to the edge of another`);
      }
      // -- the floors, read from the file and not from the marks
      const inComp = all.filter((l) => l.comp && l.name !== 'Axis label' && !/floors 2x$/.test(l.comp));
      const surf = inComp.filter((l) => / \/ Resin$/.test(l.name)), fills = inComp.filter((l) => / \/ Haze$/.test(l.name)), texts = inComp.filter((l) => l.cls === 'text');
      const under = (kind, v, floor, what) => { n.floors++; if (v < floor - 1e-9) fails.push(`steps (RS-1): ${where}: ${kind} ${Math.round(v * 100) / 100}, the floor is ${floor} (${what})`); };
      for (const a of surf) for (const b of surf) {
        if (a === b || a.comp !== b.comp) continue;
        const overY = a.y < b.y + b.h && b.y < a.y + a.h, overX = a.x < b.x + b.w && b.x < a.x + a.w;
        const gap = overY && b.x >= a.x + a.w ? b.x - a.x - a.w : overX && b.y >= a.y + a.h ? b.y - a.y - a.h : null;
        if (gap != null) under('panel to panel', gap, F.gap, `${a.name} to ${b.name}`);
      }
      for (const f of fills) {
        const s = surf.filter((r) => r.comp === f.comp && f.x >= r.x && f.y >= r.y && f.x + f.w <= r.x + r.w && f.y + f.h <= r.y + r.h).sort((a, b) => a.w * a.h - b.w * b.h)[0];
        if (s) under('a fill inside its frame', Math.min(f.x - s.x, f.y - s.y, s.x + s.w - f.x - f.w, s.y + s.h - f.y - f.h), F.nest, `${f.name} in ${s.name}`);
      }
      for (const t of texts) {
        const on = fills.filter((f) => f.comp === t.comp && t.x >= f.x && t.y >= f.y && t.x + 1 <= f.x + f.w && t.y + t.h <= f.y + f.h).sort((a, b) => a.w * a.h - b.w * b.h)[0];
        if (!on) continue;
        under('text to the side of its fill', t.x - on.x, F.textEdge, `${t.name} in ${on.name}`);
        under('text to the top or bottom of its fill', Math.min(t.y - on.y, on.y + on.h - t.y - t.h), F.textLine, `${t.name} in ${on.name}`);
      }
    }
  }
  if (n.boards && !n.named) fails.push('steps (RS-1): no mark on the five pages names a step');
  return n;
}
