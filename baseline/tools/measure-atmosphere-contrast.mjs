// Text over each palette's own atmosphere (pass 5 of Palettes 2 left this for the plan).
// Samples the Plastic ground as the record draws it (record.light.atmosphere over canvas,
// on the 1280 x 800 reference) and reports the lowest WCAG contrast of the text and muted
// inks anywhere on it. Reading text sits on materials, not on bare Plastic, so this is the
// hardest case, not the usual one.
//
//   node tools/measure-atmosphere-contrast.mjs [out.json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const seed = JSON.parse(fs.readFileSync(process.env.SEED || path.join(ROOT, 'record/seed.json'), 'utf8'));
const W = 1280, H = 800, STEP = 8;
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const layers = seed.light.atmosphere.layers;
function strength(L, x, y) { // 1 at the centre, 0 at the stop, linear (a CSS radial-gradient to transparent)
  const cx = L.at[0] * W, cy = L.at[1] * H;
  let rx, ry;
  if (L.size === 'explicit') { rx = L.ellipse[0] * W; ry = L.ellipse[1] * H; }
  else { // farthest-corner ellipse: the farthest corner lies on it, keeping the box's aspect of offsets
    const dx = Math.max(cx, W - cx), dy = Math.max(cy, H - cy); rx = dx * Math.SQRT2; ry = dy * Math.SQRT2; }
  const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
  return Math.max(0, 1 - d / L.stop);
}
const out = { tool: 'tools/measure-atmosphere-contrast.mjs', record: seed.$generated, palettes: seed.paletteSource,
  what: 'lowest WCAG contrast of the text and muted inks against the Plastic ground, sampled every ' + STEP + 'pt on the 1280 x 800 reference; floor 4.5 for reading text', rows: [] };
let worst = [99, ''];
for (const [pn, P] of Object.entries(seed.palettes)) for (const mo of ['light', 'dark']) {
  const C = P[mo].colours, row = { palette: pn, mode: mo, text: 99, muted: 99 };
  for (let y = 0; y <= H; y += STEP) for (let x = 0; x <= W; x += STEP) {
    let g = C.canvas.rgb.slice();
    for (let i = layers.length - 1; i >= 0; i--) { const L = layers[i], c = C[L.colour], a = c.alpha * strength(L, x, y); g = g.map((v, k) => c.rgb[k] * a + v * (1 - a)); }
    for (const ink of ['text', 'muted']) { const k = cr(C[ink].rgb, g); if (k < row[ink]) { row[ink] = k; row[ink + 'At'] = [x, y]; } }
  }
  for (const ink of ['text', 'muted']) { if (row[ink] < worst[0]) worst = [row[ink], pn + ' ' + mo + ' ' + ink]; row[ink] = Math.round(row[ink] * 100) / 100; }
  row.canvasText = Math.round(cr(C.text.rgb, C.canvas.rgb) * 100) / 100; row.canvasMuted = Math.round(cr(C.muted.rgb, C.canvas.rgb) * 100) / 100;
  out.rows.push(row);
  console.log(pn.padEnd(9), mo.padEnd(5), 'text', row.text, 'muted', row.muted, '(bare canvas:', row.canvasText, row.canvasMuted + ')');
}
out.lowest = { contrast: Math.round(worst[0] * 100) / 100, where: worst[1] };
console.log('lowest', out.lowest.contrast, out.lowest.where);
if (process.argv[2]) { fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1) + '\n'); console.log('wrote', process.argv[2]); }
