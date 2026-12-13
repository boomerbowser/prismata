// The dialog's outline against each overlay's look without blur, in every palette and mode (MF-1).
import fs from 'node:fs';
const R = JSON.parse(fs.readFileSync(new URL('../../record/seed.json', import.meta.url)));
const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const over = (b, f, a) => b.map((v, i) => v * (1 - a) + f[i] * a);
const worst = {};
for (const [p, P] of Object.entries(R.palettes)) for (const m of ['light', 'dark']) {
  const C = P[m].colours, c = (k) => C[k];
  for (const O of R.explorations.overlays) {
    const base = c('canvas').rgb, grounds = [];
    if (O.base === 'plastic') for (const k of [null, 'atmosphere-one', 'atmosphere-two', 'atmosphere-glow']) grounds.push(k ? over(base, c(k).rgb, c(k).alpha) : base);
    else { let g = base; if (O.dim) g = over(g, c('mirage-fill').rgb, c('mirage-fill').alpha * O.dim); grounds.push(over(g, c(O.fill).rgb, c(O.fill).alpha)); }
    // what can show through the last 12%: the canvas, the surface, the text, the primary
    for (const g of grounds) for (const t of ['canvas', 'surface', 'text', 'primary']) {
      const r = ratio(c('outline').rgb, over(c(t).rgb, g, 0.88)), k = `${O.name} ${m}`;
      if (!worst[k] || r < worst[k].r) worst[k] = { r, at: `${p}, over ${t}` };
    }
  }
}
for (const [k, v] of Object.entries(worst)) console.log(k.padEnd(14), v.r.toFixed(2), v.at);
