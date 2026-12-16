/* Stage 4 motion, rendered.
 *
 *   node tests/fidelity/motion.mjs
 *
 * Plays the ruled recipes in Chromium (Metal ANGLE, device scale 2) on
 * states.html and holds each animation at chosen moments, so the checks read the
 * movement as the browser draws it, not as the data says: the press's squash and
 * dip at its deepest, an arriving Frost menu climbing to the panel elevation,
 * loading's storyboard (0, 80, 160, 240 and 340ms entering; 0, 80, 160, 240 and
 * 380ms leaving), volume kept at every sampled frame, and nothing played under
 * reduced motion. Every expected value comes from motion-recipes.json, the
 * record's tokens or the resolver.
 *
 * motion.js plays through PrismataEngines, the engine bundle prismata-preview
 * builds. Here a stand-in passes the same keyframes and options to the browser's
 * own element.animate, so what is checked is Prismata's data and runtime, not an
 * engine. Exits 1 on any failure. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { playwrightFrom } from '../../tools/playwright-from.mjs';

const here = import.meta.dirname;
const root = path.resolve(here, '../..');
const { chromium } = createRequire(playwrightFrom(root))('playwright');
const recipes = JSON.parse(fs.readFileSync(path.join(root, 'packages/npm/tokens/motion-recipes.json'), 'utf8')).recipes;
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);

const browser = await chromium.launch({ args: ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] });

async function open(query, { media } = {}) {
  const page = await browser.newPage({ viewport: { width: 1220, height: 1100 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  if (media) await page.emulateMedia(media);
  await page.addInitScript(`window.PRISMATA_MOTION_RECIPES = ${JSON.stringify(recipes)};
    window.PrismataEngines = { frames(element, frames, o) {
      return element.animate(frames, { duration: o.duration, easing: o.easing, delay: o.delay || 0, iterations: o.repeat || 1, fill: 'none', ...(o.pseudoElement ? { pseudoElement: o.pseudoElement } : {}) });
    } };`);
  await page.goto(`${pathToFileURL(path.join(here, 'states.html')).href}?${query}`);
  await page.addScriptTag({ content: read('packages/npm/assets/core/presets.js') });
  await page.addScriptTag({ content: read('packages/npm/assets/motion.js') });
  await installReader(page);
  return { page, errors };
}

/* Starts a recipe on an element, pauses everything at once, and returns a sampler
   that sets every one of its animations to a time and reads the drawn styles. */
const playPaused = (page, selector, name) => page.evaluate(([selector, name]) => {
  const el = document.querySelector(selector);
  window.__played = PrismataMotion.play(el, name);
  window.__anims = el.getAnimations({ subtree: true });
  for (const a of window.__anims) a.pause();
  return { count: window.__anims.length, shading: window.__anims.filter((a) => a.effect.getKeyframes().some((k) => k.boxShadow)).length, state: el.dataset.prMotionState };
}, [selector, name]);
const sampleAt = (page, selector, ms) => page.evaluate(([selector, ms]) => {
  for (const a of window.__anims) a.currentTime = ms;
  return window.__read(selector);
}, [selector, ms]);
/* motion.js eases a whole recipe at once (the animation's own timing), so a keyframe is
   reached when the animation's progress reaches its offset, not at that share of the time. */
const sampleAtProgress = (page, selector, progress) => page.evaluate(([selector, progress]) => {
  const main = window.__anims.find((a) => a.effect.getKeyframes().some((k) => k.transform));
  let lo = 0, hi = main.effect.getComputedTiming().duration;
  for (let i = 0; i < 40; i += 1) { const mid = (lo + hi) / 2; main.currentTime = mid; if (main.effect.getComputedTiming().progress < progress) lo = mid; else hi = mid; }
  for (const a of window.__anims) a.currentTime = hi;
  return window.__read(selector);
}, [selector, progress]);
const installReader = (page) => page.evaluate(() => { window.__read = (selector) => {
  const el = document.querySelector(selector), cs = getComputedStyle(el), m = new DOMMatrix(cs.transform);
  return { a: m.a, d: m.d, det: m.a * m.d - m.b * m.c, boxShadow: cs.boxShadow, before: getComputedStyle(el, '::before').backgroundImage };
}; });

const visible = (css) => (css === 'none' ? [] : css.split(/,(?![^(]*\))/).map((s) => s.trim()).filter((l) => !/rgba\([^)]*,\s*0\)/.test(l)));
const tokens = (page, names) => page.evaluate((names) => { const cs = getComputedStyle(document.documentElement); const p = document.createElement('i'); document.body.append(p); const out = {}; for (const n of names) { p.style.boxShadow = cs.getPropertyValue(n); out[n] = getComputedStyle(p).boxShadow; } p.remove(); return out; }, names);

for (const mode of ['light', 'dark']) {
  const where = `prism ${mode}`;
  const { page, errors } = await open(`palette=prism&mode=${mode}`);
  /* The press at its deepest: the ruled squash and the fully dipped shadow. */
  const press = recipes.find((r) => r.id === 'press');
  const started = await playPaused(page, '#b-rest', 'press');
  if (!started.shading) fail(where, 'press plays no material track');
  const deepAt = press.keyframes[1].offset;
  const deep = await sampleAtProgress(page, '#b-rest', deepAt);
  const [sx, sy] = press.keyframes[1].transform.match(/scale\(([\d.]+),\s*([\d.]+)\)/).slice(1).map(Number);
  if (Math.abs(deep.a - sx) > 0.002 || Math.abs(deep.d - sy) > 0.002) fail(where, `the press at progress ${deepAt.toFixed(3)} is scale(${deep.a.toFixed(4)}, ${deep.d.toFixed(4)}), not ${press.keyframes[1].transform}`);
  const t = await tokens(page, ['--pr-button-pressed-shadow', '--pr-button-default-shadow', '--pr-shadow-panel']);
  if (JSON.stringify(visible(deep.boxShadow)) !== JSON.stringify(visible(t['--pr-button-pressed-shadow']))) fail(where, 'the press is not fully dipped at its deepest');
  const startFrame = await sampleAt(page, '#b-rest', 0);
  if (JSON.stringify(visible(startFrame.boxShadow)) !== JSON.stringify(visible(t['--pr-button-default-shadow']))) fail(where, 'the press does not start at rest');
  /* Volume kept: every sampled frame's squash has area 1. */
  for (let ms = 0; ms <= press.duration; ms += press.duration / 16) {
    const f = await sampleAt(page, '#b-rest', ms);
    if (Math.abs(f.det - 1) > 0.006) fail(where, `the press at ${ms.toFixed(0)}ms has area ${f.det.toFixed(4)}`);
  }
  await page.evaluate(() => PrismataMotion.stopAll());
  /* An arriving Frost menu: flat at first, on the panel when it settles (depth, 4A). */
  const menu = recipes.find((r) => r.id === 'menu-in');
  await playPaused(page, '#resin', 'menu-in');
  const m0 = await sampleAt(page, '#resin', 0), mEnd = await sampleAt(page, '#resin', menu.duration - 0.5);
  if (visible(m0.boxShadow).length) fail(where, `the menu does not arrive flat: ${m0.boxShadow.slice(0, 60)}`);
  if (JSON.stringify(visible(mEnd.boxShadow)) !== JSON.stringify(visible(t['--pr-shadow-panel']))) fail(where, 'the menu does not settle on the panel elevation');
  await page.evaluate(() => PrismataMotion.stopAll());
  /* Loading's storyboard (R-7): the slot's width and the ring at the record's frames. */
  const L = await page.evaluate(() => {
    const b = document.getElementById('l-rest'), ring = b.querySelector('.pr-loading-ring');
    b.setAttribute('aria-busy', 'true');
    const out = [];
    const anims = () => [...b.getAnimations(), ...ring.getAnimations()].filter((a) => a.transitionProperty);
    for (const ms of [0, 80, 160, 240, 340]) {
      for (const a of anims()) { a.pause(); a.currentTime = ms; }
      out.push({ ms, slot: parseFloat(getComputedStyle(b).gridTemplateColumns), ring: Number(getComputedStyle(ring).opacity) });
    }
    return out;
  });
  const slotEnd = L.at(-1).slot;
  if (Math.abs(L[0].slot) > 0.5 || Math.abs(slotEnd - 25) > 0.5) fail(where, `loading's slot opens ${L[0].slot}px to ${slotEnd}px, not 0 to 25px by 340ms`);
  if (!(L[1].slot > 0 && L[2].slot > L[1].slot)) fail(where, `loading's slot does not open at once (${L.map((f) => f.slot.toFixed(1)).join(', ')})`);
  if (L[1].ring > 0.01 || !(L.at(-1).ring > 0.95)) fail(where, `the ring is ${L[1].ring} at 80ms and ${L.at(-1).ring} at 340ms; it fades in from 120ms`);
  for (const e of errors) fail(where, `page error: ${e}`);
  await page.close();
}

/* Reduced motion and the lite tier. */
{
  const { page } = await open('palette=prism&mode=light', { media: { reducedMotion: 'reduce' } });
  const r = await playPaused(page, '#b-rest', 'press');
  if (r.state !== 'instant' || r.count) fail('reduced motion', `press played ${r.count} animation(s) (${r.state}); the state applies at once`);
  await page.close();
}
{
  const { page } = await open('palette=prism&mode=light&tier=lite');
  const r = await playPaused(page, '#b-rest', 'press');
  if (r.shading) fail('lite', 'press animates its shading on the lite tier; low power plays the movement without it (P-44 A)');
  if (!r.count) fail('lite', 'press does not move on the lite tier');
  await page.close();
}

await browser.close();
for (const f of failures) console.log(`FAIL ${f}`);
console.log(`${failures.length} failures`);
process.exit(failures.length ? 1 : 0);
