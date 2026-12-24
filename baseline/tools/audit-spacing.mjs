// Spacing, read from the file (Meridian, 5 December: sub-elements "right up against each
// other", "stuck inside corners"). For every component cell on the Prism light boards
// (geometry is the same in every palette and mode), each text, glyph and indicator is
// measured against the surface it sits on:
//
//   edge     the gap between the element and the nearest edge of its surface
//   corner   how far the element's nearest corner sits inside the surface's corner curve
//            (negative: it pokes past the curve)
//   gap      the gap to the neighbour beside it on the same surface
//   overlap  two elements on one surface whose boxes cross
//
// What can be measured exactly: a shape's box, a text's line box (top and bottom), and
// the starting edge of left-aligned text. A text's far edge is not known without laying
// out the font, so it is not measured, and centred text is measured top and bottom only.
// It reads values and sorts them against the floors in record.spacingProposal (a proposal).
//   node tools/audit-spacing.mjs [file.sketch] [out.json]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { resolveBaseline } from './baseline-file.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Measures every cell; used by tools/check.mjs (each measure under its floor fails) and by the report below.
export function measureSpacing(pages, seed) {
  const SP = seed.spacingProposal || { floors: { edge: 8, textEdge: 12, corner: 4, gap: 8, textLine: 8, mark: 2, nest: 8, beside: 8 }, compact: { under: 44, floors: { edge: 4, textEdge: 8, corner: 4, gap: 4, textLine: 4, mark: 2, nest: 4, beside: 4 } } };
  // R-50: the Text fields and Selects components set their well (tags, a transfer's rows) the nest floor less 4pt inside their own shell or frame
  const RIM = SP.fieldRim, rimDrop = (comp, H) => (RIM && (RIM.ids.indexOf(comp) !== -1 || (RIM.parts || []).indexOf(comp) !== -1) && /^(Shell|Resin)$/.test(H.name) ? RIM.drop : 0);
  // R-67 (Meridian, 19 December 2026, 2A): inside a control (a Shell no taller than control.height) a glyph's edge and corner
  // floors are measured to its box: what is drawn, divided by icon.scale about its centre (its extent before R-65), so the
  // glyph may reach a quarter of its box past it. Its gap to a label, and every glyph outside a control, are measured from
  // what is drawn.
  const ICON = seed.icon || {}, K = ICON.scale || 1, CTLH = (seed.control && seed.control.height) || 48;
  const inControl = (S) => ICON.inControl === 'box' && K !== 1 && S.name === 'Shell' && Math.min(S.r.w, S.r.h) <= CTLH;
  // R-67 defines that box as what is drawn divided by icon.scale, and an icon drawn from record/icons.json (IC-1) is
  // measured the same way: its parts merge within their own 'Icon / <id>' group (below), and the hidden 'Icon box' is
  // left to tools/check-icons.mjs.
  const boxed = (it) => { const c = { x: it.r.x + it.r.w / 2, y: it.r.y + it.r.h / 2 }; return { x: c.x + (it.r.x - c.x) / K, y: c.y + (it.r.y - c.y) / K, w: it.r.w / K, h: it.r.h / K }; };
  let FS = SP.floors, FC = SP.compact.floors; const tierOf = (S) => (Math.min(S.r.w, S.r.h) < SP.compact.under ? 'compact' : 'standard'); // a control shorter than the touch target takes the compact floors
  let F = FS;
  const SURF = /^(Shell|Pad|Haze|Haze raised|Haze dipped|Stone|Stone raised|Stone dipped|Resin|Frost|Symbol well|Well)$/;
  const ITEM = /^(Glyph \/|Mark|Avatar|Progress arc|Value arc|Bone|Colour$|Swatch$|Location dot|Pointer)/; // a text caret touches its text by nature: left out
  const MARK = /^(Mark|Value arc|Pointer|Progress arc|Glyph \/ check|Glyph \/ minus)/; // an indicator made to fill its own small well (a thumb, a tick, a ring): its own, smaller floor
  const BADGE_COMPS = /^(badge|delta-badge|discount-badge|compact)$/;
  const NOTE = /^(Transition note|Part-way note|Note|Not shown|Head \/|No recipe \/)/; // captions about the cell, not parts of the component
  const r1 = (v) => Math.round(v * 10) / 10, CAP = 0.72; // Manrope’s capital height, as a share of the type size
  const radiusOf = (l, w, h) => { if (l._class === 'oval') return Math.min(w, h) / 2; const p = l.points && l.points[0]; return Math.min(p ? p.cornerRadius || 0 : 0, Math.min(w, h) / 2); };
  function collect(g, ox, oy, out, hidden, part, icon) { // part: the id of the nearest 'Part / <id>' group (a block's embedded component); icon: the 'Icon / <id>' group it is part of, with its box
    for (const c of g.layers || []) { const r = { x: ox + c.frame.x, y: oy + c.frame.y, w: c.frame.width, h: c.frame.height };
      if (c.isVisible === false) continue;
      if (c.layers) { if (/^Part-way$/.test(c.name)) continue; if (/^Overlay \//.test(c.name)) out.push({ kind: 'veil', name: c.name, r, z: out.length });
        let ic = icon; if (/^Icon set \//.test(c.name)) ic = { id: c.do_objectID, set: true, box: null }; /* icons shown as one element (a rating's five stars) */ else if (/^Icon \//.test(c.name) && !(icon && icon.set)) { const b = c.layers.find((l) => l.name === 'Icon box'); ic = { id: c.do_objectID, box: b ? { x: r.x + b.frame.x, y: r.y + b.frame.y, w: b.frame.width, h: b.frame.height } : null }; }
        collect(c, r.x, r.y, out, hidden, (/^Part \/ ([^/]+)$/.exec(c.name) || [])[1] || part, ic); continue; }
      if (c.hasClippingMask) continue;
      if (c._class === 'text') { if (NOTE.test(c.name)) continue; const ps = c.style && c.style.textStyle && c.style.textStyle.encodedAttributes && c.style.textStyle.encodedAttributes.paragraphStyle, al = ps ? ps.alignment : 0; const fa = c.attributedString && c.attributedString.attributes[0] && c.attributedString.attributes[0].attributes.MSAttributedStringFontAttribute, size = fa ? fa.attributes.size : 16; out.push({ kind: 'text', name: c.name, r, size, align: al === 2 ? 'center' : al === 1 ? 'right' : 'left', z: out.length }); continue; }
      const fills = ((c.style && c.style.fills) || []).filter((f) => f.isEnabled);
      if (SURF.test(c.name) && (fills.length || c.sharedStyleID)) out.push({ kind: 'surface', name: c.name, r, rad: radiusOf(c, r.w, r.h), z: out.length, part });
      else if (ITEM.test(c.name)) out.push({ kind: 'item', name: c.name.replace(/ (a|b|h|v|stem|head|dot|bar|ring|handle|\d+)$/, ''), r, oval: c._class === 'oval', z: out.length, icon: icon && icon.id, box: icon && icon.box }); }
    return out;
  }
  const inside = (a, b, t) => a.x >= b.x - t && a.y >= b.y - t && a.x + a.w <= b.x + b.w + t && a.y + a.h <= b.y + b.h + t;
  const rows = []; let cells = 0, measured = 0;
  function cornerClear(pt, S) { // distance the point sits inside the surface's corner arc; null when it is not in a corner zone
    const r = S.rad; if (r <= 0.5) return null; const s = S.r, cx = pt.x < s.x + r ? s.x + r : pt.x > s.x + s.w - r ? s.x + s.w - r : null, cy = pt.y < s.y + r ? s.y + r : pt.y > s.y + s.h - r ? s.y + s.h - r : null;
    if (cx == null || cy == null) return null; return r - Math.hypot(pt.x - cx, pt.y - cy); }
  function cell(board, g, comp, state) {
    cells++; const all0 = collect(g, 0, 0, []), veils = all0.filter((x) => x.kind === 'veil').map((x) => x.z), all = all0.filter((x) => x.kind !== 'veil');
    // an overlay (a Mirage or scrim) hides what was drawn before it: nothing drawn after it sits on a surface under it
    const veilBelow = (z) => Math.max(-1, ...veils.filter((v) => v < z)), above = (s, z) => s.z > veilBelow(z);
    const surfs = all.filter((x) => x.kind === 'surface');
    // merge the parts of one glyph (its strokes) into one box
    const items = []; for (const it of all.filter((x) => x.kind !== 'surface')) { const prev = it.kind === 'item' && items.find((q) => q.kind === 'item' && q.name === it.name && (q.icon || it.icon ? q.icon === it.icon : Math.abs(q.r.x - it.r.x) < 26 && Math.abs(q.r.y - it.r.y) < 26)); // an icon's parts merge within their own group
      if (prev) { const x0 = Math.min(prev.r.x, it.r.x), y0 = Math.min(prev.r.y, it.r.y), x1 = Math.max(prev.r.x + prev.r.w, it.r.x + it.r.w), y1 = Math.max(prev.r.y + prev.r.h, it.r.y + it.r.h); prev.r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; } else items.push(Object.assign({}, it)); }
    // A small control's face (checkbox, radio, switch track, chip): a well or plate set evenly no more than 4pt inside its own
    // shell, which is the control's rim, not a holder (Claude's call, R-46; the seventh batch kept core's 28pt switch track).
    // Its content is measured against the rim, and the face is not measured as a surface inside a surface.
    // A badge is one pill: its raised Haze sits 2pt inside its Frost frame, the one named exception to the nest floor
    // (Meridian, 24 December 2026: "Raise the fill, keep 2pt"; REVIEW.md).
    const rimOf = (x) => { const H = surfs.filter((s) => s !== x && s.z < x.z && above(s, x.z) && (s.name === 'Shell' || (s.name === 'Frost' && BADGE_COMPS.test(comp))) && inside(x.r, s.r, 1)).sort((a, b) => a.r.w * a.r.h - b.r.w * b.r.h)[0]; if (!H || tierOf(H) !== 'compact') return null;
      const ins = [x.r.x - H.r.x, x.r.y - H.r.y, H.r.x + H.r.w - x.r.x - x.r.w, H.r.y + H.r.h - x.r.y - x.r.h]; return Math.max(...ins) <= 4.01 && Math.max(...ins) - Math.min(...ins) <= 2.01 /* a pressed face moves down 1pt */ ? H : null; };
    const on = new Map();
    for (const it of items) { const anchorX = it.kind !== 'text' ? null : it.align === 'left' ? it.r.x + 1 : it.align === 'right' ? it.r.x + it.r.w - 1 : it.r.x + it.r.w / 2; // a text box is wider than its words: place it by its starting edge (or its centre)
      let S = surfs.filter((s) => s.z < it.z && above(s, it.z) && (it.kind === 'text' ? (anchorX >= s.r.x && anchorX <= s.r.x + s.r.w && it.r.y >= s.r.y - 1 && it.r.y + it.r.h <= s.r.y + s.r.h + 1) : inside(it.r, s.r, 1))).sort((a, b) => b.z - a.z)[0]; /* the topmost surface under it: a panel drawn over a card covers the card */ if (!S) continue; if (it.kind !== 'text' && rimOf(S)) S = rimOf(S); if (S.name === 'Pad') S = surfs.filter((q) => q.name === 'Shell' && q.z < S.z && inside(S.r, q.r, 1)).sort((a, b) => a.r.w * a.r.h - b.r.w * b.r.h)[0] || S; // a Pad is material: its label sits on the shell
      measured++; it.S = S; (on.get(S) || on.set(S, []).get(S)).push(it); F = tierOf(S) === 'compact' ? FC : FS;
      const s = S.r, r = it.kind === 'item' && !MARK.test(it.name) && inControl(S) ? boxed(it) : it.r, where = { board, comp, state, item: it.name, kind: it.kind, on: S.name, tier: tierOf(S), size: [r1(s.w), r1(s.h)], boxed: r !== it.r };
      const top = r.y - s.y, bottom = s.y + s.h - (r.y + r.h), left = r.x - s.x, right = s.x + s.w - (r.x + r.w);
      if (it.kind === 'text') { const oneLine = r.h < it.size * 2, cap = it.size * CAP, ink = Math.min(top, bottom) + (oneLine ? (r.h - cap) / 2 : (it.size * 1.3 - cap) / 2); // the capital letters' height, centred in the line: an estimate of where the ink starts
        rows.push(Object.assign({ measure: 'text to top or bottom edge', value: r1(ink), floor: F.textLine }, where));
        if (it.align === 'left') { rows.push(Object.assign({ measure: 'text start to edge', value: r1(left), floor: F.textEdge }, where));
          const cc = [cornerClear({ x: r.x, y: r.y }, S), cornerClear({ x: r.x, y: r.y + r.h }, S)].filter((v) => v != null); if (cc.length) rows.push(Object.assign({ measure: 'corner', value: r1(Math.min.apply(null, cc)), floor: F.corner }, where)); } }
      else { const mark = MARK.test(it.name) && Math.min(s.w, s.h) <= (/arc/.test(it.name) ? 120 : 48); rows.push(Object.assign({ measure: mark ? 'mark in its well' : 'element to edge', value: r1(Math.min(top, bottom, left, right)), floor: mark ? F.mark : F.edge }, where)); if (mark) continue;
        const q = it.oval ? (1 - Math.SQRT1_2) / 2 : 0; /* a round item: its points at 45°, not its box's corners */ const cc = [[r.x + q * r.w, r.y + q * r.h], [r.x + r.w - q * r.w, r.y + q * r.h], [r.x + q * r.w, r.y + r.h - q * r.h], [r.x + r.w - q * r.w, r.y + r.h - q * r.h]].map((p) => cornerClear({ x: p[0], y: p[1] }, S)).filter((v) => v != null); if (cc.length) rows.push(Object.assign({ measure: 'corner', value: r1(Math.min.apply(null, cc)), floor: F.corner }, where)); } }
    // a surface inside a surface, and surfaces side by side inside one
    const holderOf = (x) => surfs.filter((s) => s !== x && s.z < x.z && above(s, x.z) && inside(x.r, s.r, 1) && (s.r.w > x.r.w + 2 || s.r.h > x.r.h + 2)).sort((a, b) => b.z - a.z)[0];
    const kids = new Map();
    // a control's Pad is core's feathered ::before tint 8pt inside its shell: part of the material, not a surface set inside another (Claude's call, R-46)
    for (const x of surfs) { const H = holderOf(x); if (!H || x.name === 'Pad' || rimOf(x)) continue; (kids.get(H) || kids.set(H, []).get(H)).push(x); F = tierOf(H) === 'compact' ? FC : FS; const s = H.r, r = x.r, inset = Math.min(r.x - s.x, r.y - s.y, s.x + s.w - (r.x + r.w), s.y + s.h - (r.y + r.h));
      rows.push({ board, comp, state, tier: tierOf(H), item: x.name + ' in ' + H.name, kind: 'surface', on: H.name, measure: 'surface inside a surface', value: r1(inset), floor: F.nest - rimDrop(x.part || comp, H), part: x.part }); }
    for (const [H, list] of kids) for (const a of list) for (const b of list) { if (a === b || holderOf(b) !== H) continue; const va = a.r, vb = b.r; F = tierOf(H) === 'compact' ? FC : FS;
      if (va.y < vb.y + vb.h && vb.y < va.y + va.h && vb.x >= va.x + va.w - 0.5) rows.push({ board, comp, state, tier: tierOf(H), item: a.name + ' | ' + b.name, kind: 'surface', on: H.name, measure: 'surfaces side by side', value: r1(vb.x - (va.x + va.w)), floor: F.beside });
      else if (va.x < vb.x + vb.w && vb.x < va.x + va.w && vb.y >= va.y + va.h - 0.5) rows.push({ board, comp, state, tier: tierOf(H), item: a.name + ' over ' + b.name, kind: 'surface', on: H.name, measure: 'surfaces side by side', value: r1(vb.y - (va.y + va.h)), floor: F.beside }); }
    // neighbours on one surface: a shape beside left-aligned text or another shape, on one line
    for (const [S, list] of on) for (const a of list) for (const b of list) { if (a === b) continue; F = tierOf(S) === 'compact' ? FC : FS; const va = a.r, vb = b.r, sameLine = va.y < vb.y + vb.h && vb.y < va.y + va.h;
      if (!sameLine || a.kind !== 'item') continue;
      if (b.kind === 'item' && vb.x >= va.x + va.w - 0.5 && a.z < b.z + 9999 && vb.x > va.x) rows.push({ board, comp, state, item: a.name + ' → ' + b.name, kind: 'pair', tier: tierOf(S), on: S.name, measure: 'gap', value: r1(vb.x - (va.x + va.w)), floor: F.gap });
      if (b.kind === 'text' && b.align === 'left' && vb.x >= va.x + va.w - 12) rows.push({ board, comp, state, item: a.name + ' → “' + b.name + '”', kind: 'pair', tier: tierOf(S), on: S.name, measure: 'gap', value: r1(vb.x - (va.x + va.w)), floor: F.gap }); }
  }
  for (const pg of pages) for (const a of pg.layers) { if (!/ \/ Prism \/ Light$/.test(a.name)) continue;
    for (const g of a.layers || []) { const mt = /^(Action|Input|Comp|Surface|Part) \/ ([^/]+) \/ (.+)$/.exec(g.name || ''); if (mt && g.layers) cell(a.name, g, mt[2], mt[3]); } }
  // the density sheet (11A): each column against its own density's floors
  const DEN = SP.densities || {};
  for (const pg of pages) for (const a of pg.layers) { if (!/ \/ Densities \/ Light$/.test(a.name)) continue;
    for (const g of a.layers || []) { const mt = /^Density \/ (comfortable|compact) \/ (.+)$/.exec(g.name || ''); if (!mt || !g.layers || !DEN[mt[1]]) continue;
      FS = DEN[mt[1]].floors; FC = DEN[mt[1]].small; cell(a.name, g, mt[2], mt[1]); }
    FS = SP.floors; FC = SP.compact.floors; }
  return { rows, cells, measured, SP };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-space-'));
execFileSync('unzip', ['-q', '-o', FILE, '-d', tmp]);
const pages = fs.readdirSync(path.join(tmp, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(tmp, 'pages', f), 'utf8')));
const { rows, cells, measured, SP } = measureSpacing(pages, seed), FS = SP.floors, FC = SP.compact.floors;
fs.rmSync(tmp, { recursive: true, force: true });
const under = rows.filter((r) => r.value < r.floor), KEY = { 'element to edge': 'edge', corner: 'corner', 'text to top or bottom edge': 'textLine', 'text start to edge': 'textEdge', gap: 'gap', 'surface inside a surface': 'nest', 'mark in its well': 'mark', 'surfaces side by side': 'beside' };
const byMeasure = {}; for (const r of rows) { const e = byMeasure[r.measure] = byMeasure[r.measure] || { measured: 0, under: 0, floor: FS[KEY[r.measure]] + ' (compact ' + FC[KEY[r.measure]] + ')', min: Infinity, values: {} }; e.measured++; if (r.value < r.floor) e.under++; e.min = Math.min(e.min, r.value); const k = String(Math.floor(r.value / 2) * 2); e.values[k] = (e.values[k] || 0) + 1; }
console.log(`spacing: ${cells} cells, ${measured} elements on a surface, ${rows.length} measures, ${under.length} under the proposed floors`);
console.table(Object.entries(byMeasure).map(([k, e]) => ({ measure: k, floor: e.floor, measured: e.measured, under: e.under, smallest: e.min })));
for (const [k, e] of Object.entries(byMeasure)) console.log(k + ' (pt, in twos): ' + Object.entries(e.values).sort((x, y) => x[0] - y[0]).map(([v, n]) => v + ':' + n).join('  '));
// group the offenders by component and element (a state repeats the same geometry)
const grp = new Map(); for (const r of under) { const k = [r.comp, r.item, r.on, r.measure].join(' | '); const e = grp.get(k) || { component: r.comp, element: r.item, on: r.on, tier: r.tier, measure: r.measure, floor: r.floor, value: r.value, states: new Set(), board: r.board }; e.value = Math.min(e.value, r.value); e.states.add(r.state); grp.set(k, e); }
const off = [...grp.values()].map((e) => Object.assign({}, e, { states: e.states.size })).sort((a, b) => (a.value - a.floor) - (b.value - b.floor));
console.log(`\n${off.length} kinds of offender, worst first:`); console.table(off.slice(0, 60).map((e) => ({ component: e.component, element: e.element.slice(0, 34), on: e.on, measure: e.measure, value: e.value, floor: e.floor, states: e.states })));
// the proposal's examples (SP-1), as this file measures them: the smallest value for that component and floor
const examples = {}; for (const e of (seed.spacingProposal.examples || [])) { const id = e.component.toLowerCase().replace(/ /g, '-'), vs = rows.filter((r) => r.comp === id && KEY[r.measure] === e.key).map((r) => r.value); if (vs.length) examples[e.component + '/' + e.key] = Math.min(...vs); }
console.log('the proposal’s examples as measured: ' + JSON.stringify(examples));
if (process.argv[3]) fs.writeFileSync(path.resolve(process.argv[3]), JSON.stringify({ examples, what: 'Spacing read from the file: every text, glyph and indicator in every component cell (Prism, light), against the surface it sits on.', how: 'tools/audit-spacing.mjs', date: '2026-12-05', limits: 'A text’s far edge is not measured (no font layout). Top and bottom are measured to an estimate of the capital letters (72% of the type size, centred in the line); the starting edge is exact for left-aligned text. Resize handles and text carets are left out: they sit on an edge or against text by nature. Rotated strokes are measured by their unrotated boxes. Elements that sit on no surface (text on the ground) are not measured. Floors are a proposal.', floors: FS, compact: SP.compact, cells, measured, measures: rows.length, under: under.length, byMeasure, offenders: off, rows: under }, null, 1) + '\n');

}
