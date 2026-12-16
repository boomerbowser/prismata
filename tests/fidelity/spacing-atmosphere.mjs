/* Stage 5, rendered: the field rim and the atmosphere's plain-CSS path.
 *
 *   node tests/fidelity/spacing-atmosphere.mjs
 *
 * In Chromium (Metal ANGLE, device scale 2), on states.html: a single-line text field is
 * 68pt at comfortable density and 52pt at compact (R-50: a 44pt well, the rim around it,
 * measured from the shell's outer edge), its well sits the rim inside on every side, and its
 * value starts the text-edge floor inside the well (S-1). And a scope that sets
 * --pr-atmosphere-level in plain CSS (P-46 A) draws the light role and the backdrop glow within
 * 2/255 of the resolver's exact values at that level. Exits 1 on any failure. */
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { playwrightFrom } from '../../tools/playwright-from.mjs';

const here = import.meta.dirname;
const root = path.resolve(here, '../..');
const { chromium } = createRequire(playwrightFrom(root))('playwright');
const core = createRequire(import.meta.url)('../../packages/npm/assets/prismata.js');
const floors = createRequire(import.meta.url)('../../packages/npm/tokens/prismata.json').floors;
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const browser = await chromium.launch({ args: ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const rgbOf = (c) => c.match(/[\d.]+/g).map(Number);

for (const density of ['comfortable', 'compact']) {
  for (const mode of ['light', 'dark']) {
    const where = `${density} ${mode}`;
    const page = await browser.newPage({ viewport: { width: 1220, height: 1100 }, deviceScaleFactor: 2 });
    await page.goto(`${pathToFileURL(path.join(here, 'states.html')).href}?palette=prism&mode=${mode}&density=${density}`);
    const f = await page.evaluate(() => {
      const shell = document.getElementById('field'), input = shell.querySelector('input');
      const s = shell.getBoundingClientRect(), w = input.getBoundingClientRect(), cs = getComputedStyle(input);
      return { shell: s.height, top: w.top - s.top, bottom: s.bottom - w.bottom, left: w.left - s.left, well: w.height, textEdge: parseFloat(cs.paddingLeft) };
    });
    const rim = floors.fieldRim[density];
    if (Math.abs(f.shell - (44 + 2 * rim)) > 0.6) fail(where, `the field is ${f.shell}px tall, not ${44 + 2 * rim}px`);
    for (const side of ['top', 'bottom', 'left']) if (Math.abs(f[side] - rim) > 0.6) fail(where, `the well sits ${f[side]}px inside on the ${side}, R-50 rules ${rim}px`);
    if (Math.abs(f.textEdge - floors[density].textEdge) > 0.01) fail(where, `the value starts ${f.textEdge}px inside its well, S-1 rules ${floors[density].textEdge}px`);
    /* P-46 A: the scope at 50, against the resolver at 50. */
    /* Any CSS colour (Chromium reports oklch() as written) as sRGB, by painting it. */
    const got = await page.evaluate(() => {
      const i = document.getElementById('atm-probe'), cs = getComputedStyle(i);
      const c = new OffscreenCanvas(1, 1).getContext('2d');
      const srgb = (css) => { c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${d[3] / 255})`; };
      return { light: srgb(cs.color), glow: cs.backgroundColor };
    });
    const want = core.resolve({ palette: 'prism', atmosphere: 50, density }, mode);
    const wantLight = rgbOf(want['--pr-decorative'].startsWith('#') ? `${parseInt(want['--pr-decorative'].slice(1, 3), 16)},${parseInt(want['--pr-decorative'].slice(3, 5), 16)},${parseInt(want['--pr-decorative'].slice(5, 7), 16)}` : want['--pr-decorative']);
    const haveLight = rgbOf(got.light);
    if (wantLight.some((v, i) => Math.abs(v - haveLight[i]) > 2)) fail(where, `the scoped decorative is ${got.light}, the resolver draws ${want['--pr-decorative']}`);
    const wantGlow = rgbOf(want['--pr-atmosphere-one']), haveGlow = rgbOf(got.glow);
    if (Math.abs(wantGlow[3] - (haveGlow[3] ?? 1)) > 0.004) fail(where, `the scoped glow's alpha is ${haveGlow[3]}, the resolver's ${wantGlow[3]}`);
    await page.close();
  }
}
await browser.close();
for (const f of failures) console.log(`FAIL ${f}`);
console.log(`${failures.length} failures`);
process.exit(failures.length ? 1 : 0);
