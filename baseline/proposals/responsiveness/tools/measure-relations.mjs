// What the boards already draw between things, by relationship. For every component cell on the Prism light
// boards it reads the distance between each element and the next one below it or beside it on the same
// surface, and sorts the pairs: two lines of text, a text and a control, two controls, two surfaces.
// It reads the ten documents; it changes nothing.
//
//   node baseline/proposals/responsiveness/tools/measure-relations.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';

const HERE = path.resolve(import.meta.dirname, '..'), BASE = path.resolve(HERE, '../..'), DOCS = path.join(BASE, 'Prismata Baseline');
const SURF = /^(Shell|Pad|Haze|Haze raised|Haze dipped|Stone|Stone raised|Stone dipped|Resin|Frost|Symbol well|Well)$/;
const NOTE = /^(Transition note|Part-way note|Note|Not shown|Head \/|No recipe \/)/;
const r2 = (v) => Math.round(v / 2) * 2;

function collect(g, ox, oy, out) {
  for (const c of g.layers || []) {
    if (c.isVisible === false || c.hasClippingMask) continue;
    const r = { x: ox + c.frame.x, y: oy + c.frame.y, w: c.frame.width, h: c.frame.height };
    if (c.layers) { if (/^Part-way$/.test(c.name)) continue; collect(c, r.x, r.y, out); continue; }
    if (c._class === 'text') { if (!NOTE.test(c.name)) out.push({ kind: 'text', name: c.name, r, size: (((c.style || {}).textStyle || {}).encodedAttributes || {}).MSAttributedStringFontAttribute?.attributes?.size || 0 }); continue; }
    const fills = ((c.style && c.style.fills) || []).filter((f) => f.isEnabled);
    if (SURF.test(c.name) && (fills.length || c.sharedStyleID)) out.push({ kind: 'surface', name: c.name, r });
  }
  return out;
}
const inside = (a, b) => a.x >= b.x - 0.5 && a.y >= b.y - 0.5 && a.x + a.w <= b.x + b.w + 0.5 && a.y + a.h <= b.y + b.h + 0.5;
const area = (r) => r.w * r.h;
const rows = [];
for (const file of fs.readdirSync(DOCS).filter((f) => f.endsWith('.sketch'))) {
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-rel-'));
  execFileSync('unzip', ['-q', '-o', path.join(DOCS, file), '-d', tmp]);
  for (const f of fs.readdirSync(path.join(tmp, 'pages'))) {
    const pg = JSON.parse(fs.readFileSync(path.join(tmp, 'pages', f), 'utf8'));
    for (const a of pg.layers) { if (!/ \/ Prism \/ Light$/.test(a.name)) continue;
      for (const g of a.layers || []) { const mt = /^(Action|Input|Comp|Surface|Part) \/ ([^/]+) \/ (.+)$/.exec(g.name || ''); if (!mt || !g.layers) continue;
        const all = collect(g, 0, 0, []), surfs = all.filter((x) => x.kind === 'surface');
        /* Each element's own surface: the smallest one that holds it. A surface's own surface is the smallest larger one. */
        const home = (x) => surfs.filter((s) => s !== x && inside(x.r, s.r) && area(s.r) > area(x.r)).sort((p, q) => area(p.r) - area(q.r))[0] || null;
        const kids = new Map();
        for (const x of all) { const h = home(x); if (!h) continue; (kids.get(h) || kids.set(h, []).get(h)).push(x); }
        for (const [, list] of kids) {
          /* Only what sits directly on this surface: drop elements that sit on a smaller surface inside it. */
          for (const a1 of list) {
            const below = list.filter((b) => b !== a1 && b.r.y >= a1.r.y + a1.r.h - 0.5 && b.r.x < a1.r.x + a1.r.w && a1.r.x < b.r.x + b.r.w).sort((p, q) => p.r.y - q.r.y)[0];
            if (below) rows.push({ doc: file.slice(0, 2), comp: mt[2], state: mt[3], axis: 'below', pair: a1.kind + ' / ' + below.kind, a: a1.name, b: below.name, v: r2(below.r.y - (a1.r.y + a1.r.h)) });
            const beside = list.filter((b) => b !== a1 && b.kind === 'surface' && a1.kind === 'surface' && b.r.x >= a1.r.x + a1.r.w - 0.5 && b.r.y < a1.r.y + a1.r.h && a1.r.y < b.r.y + b.r.h).sort((p, q) => p.r.x - q.r.x)[0];
            if (beside) rows.push({ doc: file.slice(0, 2), comp: mt[2], state: mt[3], axis: 'beside', pair: 'surface / surface', a: a1.name, b: beside.name, v: r2(beside.r.x - (a1.r.x + a1.r.w)) });
          }
        }
      } }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}
/* One row per component and pair of names: a state repeats the same geometry. */
const seen = new Set(), uniq = rows.filter((r) => { const k = [r.comp, r.axis, r.a, r.b, r.v].join('|'); if (seen.has(k)) return false; seen.add(k); return true; });
const tally = {};
for (const r of uniq) { const k = r.axis + ': ' + r.pair, t = tally[k] = tally[k] || {}; t[r.v] = (t[r.v] || 0) + 1; }
const out = { what: 'Distances the boards draw between an element and the next one on the same surface (Prism, light, comfortable), in twos. Text is measured by its line box.', pairs: uniq.length, tally, rows: uniq };
fs.writeFileSync(path.join(HERE, 'evidence/relations.json'), JSON.stringify(out));
for (const [k, t] of Object.entries(tally)) { const n = Object.values(t).reduce((a, b) => a + b, 0); console.log(k.padEnd(28), String(n).padStart(5), ' ', Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([v, c]) => v + ':' + c).join('  ')); }
