// Planted faults for the colour-atmosphere checks (R-54 step 4): each must be caught by
// tools/check-atmosphere.mjs (or, for the rim, tools/check-dialog-rim.mjs), the functions
// tools/check.mjs runs. Faults in the drawing are planted in a copy of 02 Guides; faults in the
// formula are a wrong `derive` handed to the check.
//   TMPDIR=<scratch> node tools/plant-atmosphere.mjs ["Prismata Baseline/02 Guides.sketch"]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { checkAtmosphere } from './check-atmosphere.mjs'; import { checkDialogRim } from './check-dialog-rim.mjs';
import { loadSeed, derive, drain } from './atmosphere.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), seed = loadSeed();
const FILE = path.resolve(process.argv[2] || path.join(ROOT, 'Prismata Baseline/02 Guides.sketch')), S = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'atm-plant-'));
const work = path.join(S, 'work'); fs.mkdirSync(work); execFileSync('unzip', ['-q', '-o', FILE, '-d', work]);
const pageFiles = fs.readdirSync(path.join(work, 'pages')), orig = Object.fromEntries(pageFiles.map((f) => [f, fs.readFileSync(path.join(work, 'pages', f), 'utf8')]));
const boardOf = (pages, nm) => { for (const pg of pages) { const b = pg.layers.find((x) => x.name === nm); if (b) return [pg, b]; } throw new Error('no board ' + nm); };
const cellOf = (pages, bn, L) => boardOf(pages, bn)[1].layers.find((l) => l.name === 'Cell / ' + L);
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); find(c, pred, out); } return out; };
const colours = (o, out = []) => { if (Array.isArray(o)) o.forEach((x) => colours(x, out)); else if (o && typeof o === 'object') { if (o._class === 'color') out.push(o); else for (const k of Object.keys(o)) colours(o[k], out); } return out; };
const rgbOf = (c) => [c.red, c.green, c.blue].map((v) => Math.round(v * 255)), setRgb = (c, rgb) => { c.red = rgb[0] / 255; c.green = rgb[1] / 255; c.blue = rgb[2] / 255; };
// the first colour of a cell that changed from 100 to L only in hue: a derived light or shade
const firstDrained = (pages, bn, L) => { const a = colours(cellOf(pages, bn, 100)), b = colours(cellOf(pages, bn, L)); const i = b.findIndex((c, j) => Math.abs(c.alpha - a[j].alpha) < 0.003 && rgbOf(c).some((v, k) => Math.abs(v - rgbOf(a[j])[k]) > 3)); return [a[i], b[i]]; };
const plants = [
  ['a palette at 100 that is not the record', /Prism light at 100 is not the record|prism light at 100 is not the record/, null, { derive: (s, p, L) => derive(s, p, L === 100 ? 99 : L) }],
  ['the builder drawing from stale palettes', /the builder's input prism~50 is not the formula's/, null, { input: (() => { const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'atmosphere-derived.json'), 'utf8')); D.derived['prism~50'].dark.colours.decorative.rgb = [1, 2, 3]; const f = path.join(S, 'stale.json'); fs.writeFileSync(f, JSON.stringify(D)); return f; })() }],
  ['a light left at its 100 colour', /Colour atmosphere \/ Prism \/ Dark 15: colour \d+ is/, (pg) => { const [a, b] = firstDrained(pg, 'Colour atmosphere / Prism / Dark', 15); setRgb(b, rgbOf(a)); }],
  ['a fixed role moved (the title ink drained)', /Colour atmosphere \/ Ember \/ Light 50: .*a fixed role never moves/, (pg) => { const t = find(cellOf(pg, 'Colour atmosphere / Ember / Light', 50), (x) => x.name === 'Title')[0]; for (const c of colours(t)) setRgb(c, drain(rgbOf(c), 0.2).map((v) => Math.min(255, v + 20))); }],
  ['a light drained under the floor', /Colour atmosphere \/ Ember \/ Dark 15: colour \d+ keeps 0\.[0-3]\d* of its chroma, under the floor/, (pg) => { const [a, b] = firstDrained(pg, 'Colour atmosphere / Ember / Dark', 15); setRgb(b, drain(rgbOf(a), 0.2)); }],
  ['Plastic’s glows not faded', /Colour atmosphere \/ Fog \/ Light 15: [0-2] glows at alpha × 0\.15, want 3/, (pg) => { const pl = find(cellOf(pg, 'Colour atmosphere / Fog / Light', 15), (x) => x.name === 'Plastic')[0], top = find(cellOf(pg, 'Colour atmosphere / Fog / Light', 100), (x) => x.name === 'Plastic')[0]; pl.style.fills.forEach((f, i) => { if (f.gradient) f.gradient.stops.forEach((s, j) => { s.color.alpha = top.style.fills[i].gradient.stops[j].color.alpha; }); }); }],
  ['the pressed edge flattened at 15', /Colour atmosphere \/ Cobalt \/ Dark: the pressed ring keeps/, (pg) => { const btn = find(cellOf(pg, 'Colour atmosphere / Cobalt / Dark', 15), (x) => /^Button \/ pressed \//.test(x.name))[0]; for (const l of find(btn, () => true)) if (l.style) { l.style.innerShadows = []; l.style.shadows = []; } }],
  ['the dialog’s rim faint over Sky at 15', /dialog rim: Sky \/ 15 \/ Fuchsia \/ Dark/, (pg) => { const d = find(boardOf(pg, 'Sky / 15 / Fuchsia / Dark')[1], (x) => x.name === 'Dialog')[0], sh = d.layers[0]; sh.style.borders.forEach((b) => { b.color.alpha = 0.12; }); }],
  ['no dialog over Sky at 15', /no dialog over Sky at 15 for Harbor/, (pg) => { const [p, b] = boardOf(pg, 'Sky / 15 / Harbor / Dark'); p.layers = p.layers.filter((x) => x !== b); }],
  ['the focus ring’s halo drained with the shade', /the focus elevation moved/, null, { derive: (s, p, L) => { const D = derive(s, p, L); if (L < 100) for (const m of ['light', 'dark']) D[m].elevation.focus.forEach((l) => { l.colour = Object.assign({}, l.colour, { rgb: drain(l.colour.rgb, 0.5) }); }); return D; } }],
  ['a signal colour moved', /the fixed role danger-ink moved/, null, { derive: (s, p, L) => { const D = derive(s, p, L); if (L < 100) D.dark.colours['danger-ink'] = Object.assign({}, D.dark.colours['danger-ink'], { rgb: [1, 2, 3] }); return D; } }],
  ['text over a ground that brightens instead of fading', /over the faded ground .* under its/, null, { derive: (s, p, L) => { const D = derive(s, p, L); if (L < 100) for (const m of ['light', 'dark']) for (const r of s.colourAtmosphere.kinds.backdrop) { const c = D[m].colours[r]; c.alpha = Math.min(1, s.palettes[p][m].colours[r].alpha * 2.5); } return D; } }],
];
let bad = 0;
for (const [name, want, fn, opts] of plants) {
  const pages = pageFiles.map((f) => JSON.parse(orig[f])); if (fn) fn(pages);
  pageFiles.forEach((f, i) => fs.writeFileSync(path.join(work, 'pages', f), JSON.stringify(pages[i])));
  const out = path.join(S, 'planted.sketch'); fs.rmSync(out, { force: true }); execFileSync('zip', ['-q', '-r', out, '.'], { cwd: work });
  const fails = [];
  checkAtmosphere(pages, seed, fails, Object.assign({ file: out, tmp: S }, opts || {}));
  if (/Sky/.test(name)) checkDialogRim(out, pages, seed, fails, S);
  const ok = fails.some((f) => want.test(f)); if (!ok) bad++;
  console.log((ok ? 'caught   ' : 'MISSED   ') + name + (ok ? '  — ' + fails.find((f) => want.test(f)).slice(0, 150) : ''));
  if (!ok) fails.slice(0, 4).forEach((f) => console.log('    ' + f.slice(0, 200)));
}
fs.rmSync(S, { recursive: true, force: true });
console.log((plants.length - bad) + ' of ' + plants.length + ' caught');
process.exit(bad ? 1 : 0);
