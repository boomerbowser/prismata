// Writes the icons into the record and an inspection sheet, and measures every drawing.
//   node render.mjs            -> ../../record/icons.json, build/sheet.html, build/svg/<id>.svg
//   node render.mjs --check    -> also runs the sheet in headless Chrome and prints the measures
// Measures: each glyph's inked bounds (stroke included) against the 0..24 box, and the
// narrowest clear space between strokes that do not join, at 24 and as drawn in a 16pt box.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { ICONS as SOURCE, CONSTRUCTION, svg, drawn } from './icons.mjs';

const ICONS = SOURCE.map(drawn); // reach applied (IC-2.1 A)
const REACH_PAST = 3.45; // the most R-65 drew past a box: the eye, 3.4 at 24 (IC-1.1's table)

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'build');
const CORE = path.resolve(HERE, '../../../packages/npm/assets/icons.svg');
fs.mkdirSync(path.join(OUT, 'svg'), { recursive: true });

const today = {};
for (const m of fs.readFileSync(CORE, 'utf8').matchAll(/<symbol id="([^"]+)"([^>]*)>([\s\S]*?)<\/symbol>/g)) today[m[1]] = { attrs: m[2], inner: m[3] };

const ids = new Set();
for (const ic of ICONS) { if (ids.has(ic.id)) throw new Error('duplicate id ' + ic.id); ids.add(ic.id); }
for (const ic of ICONS) {
  fs.writeFileSync(path.join(OUT, 'svg', ic.id + '.svg'), svg(ic.d));
  if (ic.s) fs.writeFileSync(path.join(OUT, 'svg', ic.id + '.small.svg'), svg(ic.s, { stroke: CONSTRUCTION.smallStroke }));
}
fs.writeFileSync(path.join(OUT, 'icons.json'), JSON.stringify({ construction: CONSTRUCTION, icons: ICONS.map((i) => ({ ...i, today: !!today[i.id] })) }, null, 1));
const RECORD = path.resolve(HERE, '../../record/icons.json');
fs.writeFileSync(RECORD, JSON.stringify({
  $description: "Prismata's icons (IC-1 and IC-2, ruled 19 December 2026; REVIEW.md). Written by baseline/tools/icons/render.mjs from icons.mjs: never edit by hand. Each icon's d is the inside of a 24x24 SVG drawn with stroke 2, round caps and joins, no fill (elements marked fill draw filled); s, where present, is its drawing for a 16pt box, at stroke 3 on the same grid. reach marks the five icons that keep R-65's size and pass their box (IC-2.1 A). tight names a clear space under 2 kept on purpose.",
  construction: CONSTRUCTION,
  icons: ICONS.map(({ id, group, was, cites, reach, tight, d, s }) => ({ id, group, ...(was && { was }), cites, ...(reach && { reach }), ...(tight && { tight }), d, ...(s && { s }) })),
}, null, 1) + '\n');

const todaySvg = (id, size) => {
  const t = today[id]; if (!t) return '';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="overflow:visible"${t.attrs.replace(/\sid="[^"]*"/, '').replace(/viewBox="[^"]*"/, '')}>${t.inner}</svg>`;
};
const cell = (ic) => `<figure data-id="${ic.id}">
  <div class="big">${svg(ic.d, { size: 96, extra: 'class="g"' }).replace('viewBox="0 0 24 24"', 'viewBox="0 0 24 24" style="overflow:visible"')}<span class="box"></span></div>
  <div class="row"><span class="at">${svg(ic.d, { size: 24 })}</span><span class="at">${ic.s ? svg(ic.s, { size: 16, stroke: 3 }) : svg(ic.d, { size: 16, stroke: 3 })}</span>${today[ic.id] ? `<span class="was">${todaySvg(ic.id, 24)}</span>` : ''}</div>
  <figcaption>${ic.id}${ic.was ? ' <i>' + ic.was + '</i>' : ''}${ic.s ? ' <b>s</b>' : ''}</figcaption></figure>`;

const html = `<!doctype html><meta charset="utf-8"><title>IC-1 inspection sheet</title>
<style>body{font:12px system-ui;margin:16px;color:#1d2030;background:#f4f4f7}section{display:grid;grid-template-columns:repeat(8,128px);gap:10px;margin-bottom:24px}
h2{font-size:14px;margin:8px 0}figure{margin:0;background:#fff;border-radius:10px;padding:8px}.big{position:relative;width:96px;height:96px;margin:0 auto;
background-image:linear-gradient(#0000000d 1px,transparent 1px),linear-gradient(90deg,#0000000d 1px,transparent 1px);background-size:4px 4px}
.box{position:absolute;inset:0;outline:1px solid #e04;pointer-events:none}.row{display:flex;gap:10px;align-items:center;justify-content:center;margin-top:6px}
.was{color:#b33;opacity:.8}figcaption{text-align:center;margin-top:4px}i{color:#888;font-style:normal}b{color:#06c}</style>
${[...new Set(ICONS.map((i) => i.group))].map((g) => `<h2 id="g${[...new Set(ICONS.map((i) => i.group))].indexOf(g)}">${g}</h2><section>${ICONS.filter((i) => i.group === g).map(cell).join('')}</section>`).join('')}
<pre id="out"></pre>
<script>
const res = [];
for (const fig of document.querySelectorAll('figure')) {
  const g = fig.querySelector('svg.g'), els = [...g.querySelectorAll('path,circle,rect')];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const pts = [];
  let sub = -1;
  els.forEach((el, ei) => {
    const filledOnly = el.getAttribute('stroke') === 'none', half = filledOnly ? 0 : 1, m = el.getCTM(), gm = g.getCTM().inverse();
    const L = el.getTotalLength(), n = Math.max(8, Math.ceil(L / 0.25)); let prev = null;
    for (let k = 0; k <= n; k++) {
      const s = L * k / n, p = el.getPointAtLength(s), q = new DOMPoint(p.x, p.y).matrixTransform(m).matrixTransform(gm);
      x0 = Math.min(x0, q.x - half); y0 = Math.min(y0, q.y - half); x1 = Math.max(x1, q.x + half); y1 = Math.max(y1, q.y + half);
      if (filledOnly) continue;
      if (!prev || Math.hypot(q.x - prev.x, q.y - prev.y) > 1) sub++; // a moveto starts a new subpath
      pts.push(prev = { x: q.x, y: q.y, u: sub, s });
    }
  });
  // each subpath: its length span, and whether it closes on itself
  const span = {}; for (const p of pts) { const t = span[p.u] || (span[p.u] = { a: p, b: p }); if (p.s < t.a.s) t.a = p; if (p.s > t.b.s) t.b = p; }
  for (const k in span) { const t = span[k]; t.len = t.b.s - t.a.s; t.closed = Math.hypot(t.a.x - t.b.x, t.a.y - t.b.y) < 0.3; }
  // junctions: where two subpaths meet
  const J = [];
  for (let i = 0; i < pts.length; i += 2) for (let j = i + 2; j < pts.length; j += 2) { const a = pts[i], b = pts[j]; if (a.u !== b.u && Math.hypot(a.x - b.x, a.y - b.y) < 0.6) J.push(a); }
  const alongJ = (a, b, lim) => J.some((q) => Math.hypot(a.x - q.x, a.y - q.y) + Math.hypot(b.x - q.x, b.y - q.y) < lim);
  let clear = 99, where = '';
  for (let i = 0; i < pts.length; i += 2) for (let j = i + 2; j < pts.length; j += 2) {
    const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y), lim = d * 1.9 + 2.2;
    if (d >= 4.6) continue;
    if (a.u === b.u) { let ds = Math.abs(a.s - b.s); if (span[a.u].closed) ds = Math.min(ds, span[a.u].len - ds); if (ds < lim) continue; }
    else if (d < 0.6 || alongJ(a, b, lim)) continue;
    if (d - 2 < clear) { clear = d - 2; where = a.x.toFixed(1) + ',' + a.y.toFixed(1) + ' ~ ' + b.x.toFixed(1) + ',' + b.y.toFixed(1); }
  }
  res.push({ id: fig.dataset.id, bounds: [x0, y0, x1, y1].map((v) => +v.toFixed(2)), clear24: +clear.toFixed(2), clear16: +(clear === 99 ? 99 : (clear + 2) * 2 / 3 - 2).toFixed(2), where });
}
document.getElementById('out').textContent = JSON.stringify(res);
</script>`;
fs.writeFileSync(path.join(OUT, 'sheet.html'), html);
console.log('wrote', ICONS.length, 'icons;', ICONS.filter((i) => i.s).length, 'small drawings');

if (process.argv.includes('--check')) {
  const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const dom = execFileSync(chrome, ['--headless=new', '--disable-gpu', '--virtual-time-budget=5000', '--dump-dom', 'file://' + path.join(OUT, 'sheet.html')], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
  const m = /<pre id="out">([\s\S]*?)<\/pre>/.exec(dom), res = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
  fs.writeFileSync(path.join(OUT, 'measures.json'), JSON.stringify(res, null, 1));
  let bad = 0;
  for (const r of res) {
    const [x0, y0, x1, y1] = r.bounds, ic = ICONS.find((i) => i.id === r.id), lim = ic.reach ? REACH_PAST : 0.05;
    const out = x0 < -lim || y0 < -lim || x1 > 24 + lim || y1 > 24 + lim, tight = r.clear24 < CONSTRUCTION.clear - 0.05 && !ic.tight, small = r.clear16 < 0.6 && !ic.s && !ic.tight;
    if (out || tight || small) { bad++; console.log(r.id.padEnd(20), out ? 'OUT ' + r.bounds.join(' ') : '', tight ? 'CLEAR24 ' + r.clear24 + ' at ' + r.where : '', small ? 'NEEDS-SMALL clear16 ' + r.clear16 + ' at ' + r.where : ''); }
  }
  console.log(res.length + ' measured, ' + bad + ' to look at');
}

// one small sheet per two groups, for looking at by screenshot
{
  const groups = [...new Set(ICONS.map((i) => i.group))], head = html.slice(0, html.indexOf('</style>') + 8);
  for (let k = 0; k < groups.length; k += 2) {
    const part = groups.slice(k, k + 2).map((g) => `<h2>${g}</h2><section>${ICONS.filter((i) => i.group === g).map(cell).join('')}</section>`).join('');
    fs.writeFileSync(path.join(OUT, `part-${k / 2}.html`), head + part);
  }
}
