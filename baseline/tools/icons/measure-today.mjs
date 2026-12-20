// Today's sprite against the set as drawn (reach applied), glyph by glyph: inked width and height at a 24pt box
// (2pt stroke), measured in headless Chrome the same way render.mjs measures the set.
//   node measure-today.mjs   -> build/today-vs-proposed.json and a table on stdout
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { ICONS as SOURCE, drawn } from './icons.mjs';

const ICONS = SOURCE.map(drawn);

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'build');
const sprite = fs.readFileSync(path.resolve(HERE, '../../../packages/npm/assets/icons.svg'), 'utf8');
const today = {};
for (const m of sprite.matchAll(/<symbol id="([^"]+)"([^>]*)>([\s\S]*?)<\/symbol>/g)) today[m[1]] = m[3].replace(/\s(stroke-width|vector-effect)="[^"]*"/g, '');
const ids = Object.keys(today).filter((id) => ICONS.find((i) => i.id === id));
const cell = (id, who, inner) => `<svg data-id="${id}" data-who="${who}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="overflow:visible">${inner}</svg>`;
const html = `<!doctype html><body>${ids.map((id) => cell(id, 'today', today[id]) + cell(id, 'proposed', ICONS.find((i) => i.id === id).d)).join('')}<pre id="out"></pre><script>
const res = {};
for (const g of document.querySelectorAll('svg')) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const el of g.querySelectorAll('path,circle,rect')) {
    const half = el.getAttribute('stroke') === 'none' ? 0 : 1, m = el.getCTM(), gm = g.getCTM().inverse(), L = el.getTotalLength(), n = Math.max(8, Math.ceil(L / 0.1));
    for (let k = 0; k <= n; k++) { const p = el.getPointAtLength(L * k / n), q = new DOMPoint(p.x, p.y).matrixTransform(m).matrixTransform(gm); x0 = Math.min(x0, q.x - half); y0 = Math.min(y0, q.y - half); x1 = Math.max(x1, q.x + half); y1 = Math.max(y1, q.y + half); }
  }
  (res[g.dataset.id] = res[g.dataset.id] || {})[g.dataset.who] = { w: +(x1 - x0).toFixed(2), h: +(y1 - y0).toFixed(2), x0: +x0.toFixed(2), y0: +y0.toFixed(2), x1: +x1.toFixed(2), y1: +y1.toFixed(2) };
}
document.getElementById('out').textContent = JSON.stringify(res);
</script></body>`;
fs.writeFileSync(path.join(OUT, 'today-vs-proposed.html'), html);
const dom = execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', '--virtual-time-budget=4000', '--dump-dom', 'file://' + path.join(OUT, 'today-vs-proposed.html')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const res = JSON.parse(/<pre id="out">([\s\S]*?)<\/pre>/.exec(dom)[1].replace(/&quot;/g, '"'));
const rows = ids.map((id) => { const t = res[id].today, p = res[id].proposed, big = (r) => Math.max(r.w, r.h); return { id, today: t, proposed: p, change: +((big(p) / big(t) - 1) * 100).toFixed(1), pastBox: +Math.max(0, -t.x0, -t.y0, t.x1 - 24, t.y1 - 24).toFixed(2) }; });
fs.writeFileSync(path.join(OUT, 'today-vs-proposed.json'), JSON.stringify(rows, null, 1));
console.log('id'.padEnd(14) + 'today w x h'.padEnd(16) + 'past box'.padEnd(10) + 'proposed w x h'.padEnd(18) + 'larger side');
for (const r of rows) console.log(r.id.padEnd(14) + (r.today.w + ' x ' + r.today.h).padEnd(16) + String(r.pastBox).padEnd(10) + (r.proposed.w + ' x ' + r.proposed.h).padEnd(18) + (r.change > 0 ? '+' : '') + r.change + '%');
