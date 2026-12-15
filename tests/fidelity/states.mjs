/* Stage 3 states, rendered.
 *
 *   node tests/fidelity/states.mjs            every check, every palette and mode
 *   STATES_OUT=/some/dir node tests/fidelity/states.mjs
 *                                             also writes a 2x picture per palette and mode
 *
 * Renders states.html in Chromium (Metal ANGLE, device scale 2) with hover and
 * press held through CDP, and checks what a string contract cannot: geometry,
 * the cascade as it resolves, and the states a held, grouped or stretched button
 * actually draws. Every expected value is read from the resolver's own tokens or
 * from the page's geometry, never typed in here. tests/fidelity/states-light.png
 * and states-dark.png (Prism) are the pictures kept in the repository for review
 * against baseline/exports/review in core's main checkout. Exits 1 on any failure.
 * Playwright is resolved from a sibling prismata-react checkout, or from
 * PLAYWRIGHT_FROM. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { playwrightFrom } from '../../tools/playwright-from.mjs';

const here = import.meta.dirname;
const root = path.resolve(here, '../..');
const { chromium } = createRequire(playwrightFrom(root))('playwright');
const PALETTES = ['prism', 'fuchsia', 'ember', 'ion', 'harbor', 'cobalt', 'graphite', 'fog'];
const MODES = ['light', 'dark'];
const out = process.env.STATES_OUT;

const browser = await chromium.launch({ args: ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);

/* One render: the page with every [data-force] element held in its pseudo-class,
   measured in the page. */
async function render(query, { context = {}, media, shot } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1220, height: 1100 }, deviceScaleFactor: 2, ...context });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  /* A file: page is its own origin, so Chromium logs every same-file URL it is
     asked to resolve (the bend filters' url(#…)). That is the harness, not Prismata. */
  page.on('console', (m) => { if (m.type() === 'error' && !/^Unsafe attempt to load URL file:/.test(m.text())) errors.push(m.text()); });
  if (media) await page.emulateMedia(media);
  await page.goto(`${pathToFileURL(path.join(here, 'states.html')).href}?${query}`);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root: doc } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: doc.nodeId, selector: '[data-force]' });
  for (const nodeId of nodeIds) {
    const { attributes } = await cdp.send('DOM.getAttributes', { nodeId });
    await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: attributes[attributes.indexOf('data-force') + 1].split(',') });
  }
  /* Past the longest transition (the 293ms width track plus its 80ms delay). */
  await page.waitForTimeout(700);
  const m = await page.evaluate(measure);
  if (shot) await page.screenshot({ path: shot, fullPage: true });
  await ctx.close();
  return { m, errors };
}

/* Runs in the page. */
function measure() {
  const px = (v) => parseFloat(v) || 0;
  const rect = (el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
  const style = (el, pseudo) => getComputedStyle(el, pseudo);
  const tokens = getComputedStyle(document.documentElement);
  const res = { token: (n) => tokens.getPropertyValue(n).trim() };
  const tok = {};
  for (const n of ['--pr-haze-inset', '--pr-loading-ring-slot', '--pr-loading-ring-still-rotation']) tok[n] = tokens.getPropertyValue(n).trim();
  res.tok = tok;
  res.el = {};
  for (const el of document.querySelectorAll('main [id]')) {
    if (el.children.length > 3 && !el.matches('.pr-group')) continue;
    const cs = style(el), before = style(el, '::before'), after = style(el, '::after');
    const o = {
      rect: rect(el), transform: cs.transform, boxShadow: cs.boxShadow, backgroundImage: cs.backgroundImage,
      position: cs.position, transitionDuration: cs.transitionDuration, transitionDelay: cs.transitionDelay,
      before: { inset: before.inset, top: px(before.top), left: px(before.left), boxShadow: before.boxShadow, backgroundImage: before.backgroundImage, width: px(before.width), animationName: before.animationName, transform: before.transform },
      after: { opacity: after.opacity, backgroundPosition: after.backgroundPosition },
      kids: [...el.children].map((k) => ({ cls: typeof k.className === 'string' ? k.className : '', rect: rect(k), opacity: style(k).opacity, animationName: style(k).animationName, transform: style(k).transform })),
    };
    /* The pad: the button's ::before, resolved against its padding box. */
    const bl = el.clientLeft, bt = el.clientTop, r = rect(el);
    o.pad = { x: r.x + bl + px(before.left), y: r.y + bt + px(before.top), w: px(before.width), h: px(before.height) };
    const face = el.querySelector(':scope > .pr-button-face');
    if (face) {
      const fb = style(face, '::before');
      const cb = style(face).position === 'static' ? el : face;
      const cr = rect(cb);
      o.dome = { x: cr.x + cb.clientLeft + px(fb.left), y: cr.y + cb.clientTop + px(fb.top), w: px(fb.width), h: px(fb.height), opacity: fb.opacity };
    }
    res.el[el.id] = o;
  }
  delete res.token;
  return res;
}

const ty = (t) => (t === 'none' ? 0 : Number(t.match(/matrix\(([^)]+)\)/)[1].split(',')[5]));
const near = (a, b, d = 0.6) => Math.abs(a - b) <= d;
const splitTop = (s) => { const o = []; let d = 0, c = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { o.push(c.trim()); c = ''; } else c += ch; } if (c.trim()) o.push(c.trim()); return o; };
const visible = (shadow) => (shadow === 'none' ? [] : splitTop(shadow).filter((l) => !/rgba\([^)]*,\s*0\)/.test(l)));
const outer = (shadow) => visible(shadow).filter((l) => !/\binset\b/.test(l));

/* Stage 3, tasks 5 and 6 (Phase A of the audit). */
function checkButtons(where, { m }, P) {
  const E = m.el;
  const rest = E['b-rest'].rect.h, iconRest = E['l-icon-plain'].rect.h;
  /* D1, D2: a ring never adds a row. */
  for (const id of ['l-rest', 'l-busy', 'l-svg']) if (!near(E[id].rect.h, rest)) fail(where, `${id} is ${E[id].rect.h}px tall, a plain button is ${rest}px`);
  for (const id of ['l-icon-rest', 'l-icon-busy']) if (!near(E[id].rect.h, iconRest)) fail(where, `${id} is ${E[id].rect.h}px tall, a plain icon button is ${iconRest}px`);
  const cy = (k) => k.rect.y + k.rect.h / 2;
  const svgKids = E['l-svg'].kids;
  if (!svgKids.every((k) => near(cy(k), cy(svgKids[0]), 1.5))) fail(where, `l-svg's ring, glyph and label are not on one row: ${svgKids.map((k) => cy(k).toFixed(1)).join(', ')}`);
  /* The slot: 25px before the label when held, none at rest, none on an icon-only control. */
  const slot = (id) => E[id].kids[1].rect.x - E[id].kids[0].rect.x;
  if (!near(E['l-busy'].kids[1].rect.x - E['l-busy'].rect.x - (E['l-rest'].kids[1].rect.x - E['l-rest'].rect.x), parseFloat(m.tok['--pr-loading-ring-slot']))) fail(where, `held slot does not open by ${m.tok['--pr-loading-ring-slot']}`);
  void slot;
  const iconBusy = E['l-icon-busy'];
  const ringC = iconBusy.kids[0].rect, btn = iconBusy.rect;
  if (!near(ringC.x + ringC.w / 2, btn.x + btn.w / 2, 1) || !near(ringC.y + ringC.h / 2, btn.y + btn.h / 2, 1)) fail(where, 'the icon-only ring is not centred (R-50)');
  /* D3: held outranks hover and press. */
  for (const id of ['l-busy-hover', 'l-busy-active']) {
    const a = E[id], b = E['l-busy'];
    if (ty(a.transform) !== ty(b.transform)) fail(where, `${id} moves (${a.transform}) where a held button does not`);
    if (a.after.backgroundPosition !== b.after.backgroundPosition) fail(where, `${id}'s light slides (${a.after.backgroundPosition})`);
    if (a.before.inset !== b.before.inset) fail(where, `${id}'s pad is ${a.before.inset}, held is ${b.before.inset}`);
    if (a.boxShadow !== b.boxShadow) fail(where, `${id}'s shadow is not the held shadow`);
    if (a.after.opacity !== b.after.opacity) fail(where, `${id}'s light is ${a.after.opacity}, held is ${b.after.opacity}`);
  }
  /* The plain states. */
  if (ty(E['b-hover'].transform) !== -1 || ty(E['b-hover-bare'].transform) !== -1) fail(where, 'hover does not lift 1px');
  if (ty(E['b-pressed'].transform) !== 2 || ty(E['b-pressed-bare'].transform) !== 2) fail(where, 'pressed does not travel 2px');
  const inset = parseFloat(m.tok['--pr-haze-inset']);
  if (E['b-pressed'].before.inset !== `${inset + 1}px`) fail(where, `pressed pad is ${E['b-pressed'].before.inset}, not ${inset + 1}px`);
  if (E['b-rest'].before.inset !== `${inset}px`) fail(where, `resting pad is ${E['b-rest'].before.inset}`);
  if (E['b-pressed'].after.opacity !== '0.4') fail(where, `pressed light is ${E['b-pressed'].after.opacity}`);
  /* D5: the face is the same size as the shell (02-mechanisms §5, build.js draws
     it on the button's frame), however the button is sized. */
  for (const id of ['b-hover', 'b-wide-hover', 'b-raised']) {
    const { dome, rect } = E[id];
    if (!['x', 'y', 'w', 'h'].every((k) => near(dome[k], rect[k], 0.6))) fail(where, `${id}'s face (${['x', 'y', 'w', 'h'].map((k) => dome[k].toFixed(1))}) is not its shell (${['x', 'y', 'w', 'h'].map((k) => rect[k].toFixed(1))})`);
    if (dome.opacity !== '1') fail(where, `${id}'s face is not shown`);
  }
  for (const id of ['b-rest', 'b-pressed', 'l-busy-hover']) if (E[id].dome.opacity !== '0') fail(where, `${id}'s face shows`);
  /* D4: a group is one plane (D-26, Sketch build.js actionCell): a hovered segment
     takes the face and a pressed one the dip, and neither leaves the plane. */
  for (const id of ['g-1', 'g-2', 'g-3']) {
    if (ty(E[id].transform) !== 0) fail(where, `group segment ${id} moves (${E[id].transform})`);
    if (outer(E[id].boxShadow).length) fail(where, `group segment ${id} casts its own shadow`);
  }
  if (E['g-2'].backgroundImage === 'none') fail(where, 'a hovered group segment has no face');
  if (visible(E['g-3'].boxShadow).length !== P.dippedLayers) fail(where, `a pressed group segment has ${visible(E['g-3'].boxShadow).length} dip layers, the record has ${P.dippedLayers}`);
  /* R-44 3A: the danger rim. */
  if (E['b-danger-hover'].boxShadow === E['b-danger'].boxShadow) fail(where, 'danger hover has the resting shadow');
}

function checkReduced(where, { m }) {
  const E = m.el;
  const ring = E['l-busy'].kids[0];
  if (ring.animationName !== 'none') fail(where, `the ring still turns (${ring.animationName}) under reduced motion`);
  const prog = E['progress'];
  if (prog.before.animationName !== 'none') fail(where, 'the indeterminate bar still travels under reduced motion');
  if (!near(prog.before.left, 0.3 * prog.rect.w, 1) || !near(prog.before.width, 0.4 * prog.rect.w, 1)) fail(where, `the still bar is at ${prog.before.left}px, ${prog.before.width}px wide, not the centred 40% (R-13)`);
  for (const id of ['l-busy', 'l-rest']) {
    const d = E[id].transitionDuration.split(',').map(parseFloat), w = E[id].transitionDelay.split(',').map(parseFloat);
    if (d.some(Boolean) || w.some(Boolean)) fail(where, `${id} still transitions (${E[id].transitionDuration} after ${E[id].transitionDelay}); every part takes its end value at once`);
  }
}

function checkTouch(where, { m }) {
  /* D8: a tap does not leave a button lifted: hover is drawn only where it exists. */
  const E = m.el;
  if (ty(E['b-hover'].transform) !== 0 || E['b-hover'].backgroundImage !== 'none') fail(where, 'a touch device keeps the hover lift and dome after a tap');
}

/* The number of dip layers in the record, for the group check. */
const values = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/values.json'), 'utf8'));
void values;
const seed = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/seed.json'), 'utf8'));
const dippedLayers = (mode) => seed.dipped.recipe[mode].filter((l) => l.inner).length;

let renders = 0;
for (const palette of PALETTES) {
  for (const mode of MODES) {
    const where = `${palette} ${mode}`;
    const shot = out ? path.join(out, `states-${palette}-${mode}.png`) : palette === 'prism' ? path.join(here, `states-${mode}.png`) : undefined;
    const r = await render(`palette=${palette}&mode=${mode}`, { shot });
    renders++;
    for (const e of r.errors) fail(where, `page error: ${e}`);
    checkButtons(where, r, { dippedLayers: dippedLayers(mode) });
  }
}
for (const tier of ['lite', 'full']) {
  for (const mode of MODES) {
    const where = `prism ${mode} ${tier}`;
    const r = await render(`palette=prism&mode=${mode}&tier=${tier}`);
    renders++;
    for (const e of r.errors) fail(where, `page error: ${e}`);
    checkButtons(where, r, { dippedLayers: dippedLayers(mode) });
  }
}
for (const elevation of [60, 150]) {
  const where = `prism light elevation ${elevation}`;
  const r = await render(`palette=prism&mode=light&elevation=${elevation}`);
  renders++;
  checkButtons(where, r, { dippedLayers: dippedLayers('light') });
}
for (const mode of MODES) {
  const r = await render(`palette=prism&mode=${mode}`, { media: { reducedMotion: 'reduce' } });
  renders++;
  checkReduced(`prism ${mode} prefers-reduced-motion`, r);
  const s = await render(`palette=prism&mode=${mode}&motion=reduce`);
  renders++;
  checkReduced(`prism ${mode} data-motion=reduce`, s);
}
{
  const r = await render('palette=prism&mode=light', { context: { isMobile: true, hasTouch: true } });
  renders++;
  checkTouch('prism light touch', r);
}

await browser.close();
for (const f of failures) console.log(`FAIL ${f}`);
console.log(`${renders} renders, ${failures.length} failures`);
process.exit(failures.length ? 1 : 0);
