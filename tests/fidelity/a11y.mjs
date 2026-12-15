/* Accessibility outranks every fidelity tier.
 *
 *   node tests/fidelity/a11y.mjs
 *
 * Renders bench.html, showcase.html, glass.html, overlays.html and states.html in Chromium under reduced transparency,
 * the opaque effects setting and forced colours, once per tier, and requires
 * the full and lite renders to match baseline pixel for pixel (a channel sum
 * difference above 6 counts as a different pixel). The tier attribute is set
 * by hand here, regardless of the setting, so the stylesheet is tested on its
 * own and not only through resolveFidelity(), which already returns baseline
 * under these settings. Exits 1 on any difference. Playwright is resolved from
 * a sibling prismata-react checkout, or from PLAYWRIGHT_FROM. */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { playwrightFrom } from '../../tools/playwright-from.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const from = playwrightFrom(root);
console.error(`playwright: ${from}`);
const { chromium } = createRequire(from)('playwright');

const settings = {
  'reduced transparency': (page, cdp) => cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] }),
  'opaque effects': (page) => page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.documentElement.setAttribute('data-effects', 'opaque'))),
  'forced colours': (page) => page.emulateMedia({ forcedColors: 'active' }),
};

const browser = await chromium.launch({ args: ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const comparer = await browser.newPage();

async function render(file, tier, setting) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  const cdp = await page.context().newCDPSession(page);
  await settings[setting](page, cdp);
  await page.goto(`${pathToFileURL(path.join(here, file)).href}?tier=${tier}`);
  /* Hold every [data-force] element in its pseudo-class (states.html holds hover
     and press), so the settings are tested on the states, not only at rest. */
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root: doc } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: doc.nodeId, selector: '[data-force]' });
  for (const nodeId of nodeIds) {
    const { attributes } = await cdp.send('DOM.getAttributes', { nodeId });
    await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: attributes[attributes.indexOf('data-force') + 1].split(',') });
  }
  await page.waitForTimeout(600);
  /* On states.html the infinite animations (a loading ring, an indeterminate bar,
     the skeleton's sweep) are cancelled to their first frame, so two loads compare
     the tier and not the moment. The other pages have none. */
  const png = (await page.screenshot(file === 'states.html' ? { animations: 'disabled' } : {})).toString('base64');
  await page.close();
  return png;
}

/* Decode both screenshots in a page and count differing pixels there, so the
   test needs no image library. */
const differing = (a, b) => comparer.evaluate(async ([a, b]) => {
  const load = async (src) => { const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode(); return img; };
  const [ia, ib] = await Promise.all([load(a), load(b)]);
  const data = (img) => { const c = new OffscreenCanvas(img.width, img.height); const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, img.width, img.height).data; };
  const da = data(ia); const db = data(ib); let n = 0;
  for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 6) n++;
  return n;
}, [a, b]);

let failures = 0;
for (const file of ['bench.html', 'showcase.html', 'glass.html', 'overlays.html', 'states.html']) {
  for (const setting of Object.keys(settings)) {
    const baseline = await render(file, 'baseline', setting);
    for (const tier of ['full', 'lite']) {
      const n = await differing(baseline, await render(file, tier, setting));
      if (n) failures++;
      console.log(`${n ? 'FAIL' : 'ok  '} ${file.padEnd(14)} ${setting.padEnd(21)} ${tier.padEnd(5)} ${n} differing pixels`);
    }
  }
}
await browser.close();
process.exit(failures ? 1 : 0);
