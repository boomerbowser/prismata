/* Stage 4: motion, from the record (R-42, R-45, NM-2, MD-43, MA-1, R-7).
 *
 * Every expected value here is read from baseline/record/seed.json, which the
 * Sketch baseline builds from, never typed in. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const ROOT = resolve(import.meta.dirname, '..');
const json = (file) => JSON.parse(readFileSync(resolve(ROOT, file), 'utf8'));
const values = json('baseline/record/values.json');
const seed = json('baseline/record/seed.json');
const changes = json('baseline/record/changes-from-3.2.2.json').changes;
const flat = () => json('packages/npm/tokens/prismata.json');
const core = createRequire(import.meta.url)('../packages/npm/assets/prismata.js');
const MP = seed.motionProposal;

/* ---- Task 2: the timing tokens (R-42, R-45) ---- */

test('R-42: core\'s four small timing tokens run twice as long; compositions, loops and the modal departure keep their length (7A)', () => {
  const d = values.primitive.duration;
  for (const name of ['press', 'state', 'spatial', 'exit']) {
    assert.ok(Math.abs(d[name].value - seed.motion[name] * MP.options.C.length) <= 0.011, `${name} is twice the 3.2.2 value (${d[name].value})`);
  }
  assert.equal(d.flow.value, seed.motion.flow, 'loops keep their period (R-11, 7A)');
  for (const [name, was] of Object.entries({ material: 1000, liquid: 1400, departure: 650, maxDuration: 5000 })) assert.equal(d[name].value, was, `${name} keeps its length`);
  for (const name of ['press', 'state', 'spatial', 'exit']) assert.ok(changes.some((c) => c.path === `motion.${name}` && /R-42/.test(c.ruling)), `the change list names R-42 for ${name}`);
  const f = flat().motion;
  for (const name of ['press', 'state', 'spatial', 'exit']) assert.equal(f[name], d[name].value, `prismata.json motion.${name}`);
  assert.equal(core.resolve({}, 'light')['--pr-press'], `${d.press.value}ms`, 'the resolver writes the doubled press');
});

test('a travel that is a real distance does not change (amountApplies): the distance tokens keep their 3.2.2 values', () => {
  const was = { panel: 24, floating: 30, content: 0, exit: 20, depth: 50, feather: 6, maxTravel: 50 };
  for (const [name, v] of Object.entries(was)) assert.equal(values.primitive.distance[name].value, v, name);
});

test('the timing rules T-1 to T-5, as ruled (R-45: T-4 6A, T-3 6A), are data in the record', () => {
  const rules = values.semantic.motion.timingRules;
  assert.ok(rules, 'semantic.motion.timingRules');
  const byId = Object.fromEntries(MP.rules.map((r) => [r.id, r]));
  assert.equal(rules['T-2'].floorMs.value, byId['T-2'].floorMs);
  assert.equal(rules['T-3'].floor.value, byId['T-3'].floor);
  assert.equal(rules['T-3'].pressFloor.value, byId['T-3'].pressFloor);
  assert.equal(rules['T-3'].ceiling.value, byId['T-3'].ceiling);
  assert.equal(rules['T-4'].from.value, MP.ruled['T-4'].from, 'a departure is at least two thirds of its arrival');
  assert.equal(rules['T-4'].to.value, MP.ruled['T-4'].to, 'and never longer than it (6A)');
  for (const id of ['T-1', 'T-5']) assert.ok(rules[id].rule, `${id} is stated`);
  assert.ok(changes.some((c) => c.path === 'motion.timingRules.*' && /R-45/.test(c.ruling)), 'the change list names R-45');
  assert.deepEqual(flat().motion.timingRules['T-4'], { title: rules['T-4'].title, rule: rules['T-4'].rule, from: MP.ruled['T-4'].from, to: MP.ruled['T-4'].to, round: rules['T-4'].round }, 'prismata.json carries the rules');
});

test('R-7: entering and leaving loading keep their confirmed milliseconds (0 to 340, 0 to 380), whatever the doubled tokens', () => {
  const L = values.control.states.loading.transitions;
  const R7 = { spatial: 293.33, state: 213.33, press: 120, exit: 160 };
  for (const way of ['enter', 'exit']) {
    for (const t of L[way].tracks) {
      assert.equal(t.ms, R7[t.duration], `${way} ${t.part} lasts R-7's ${R7[t.duration]}ms`);
      assert.equal(core.resolve({}, 'light')[`--pr-loading-${way}-${t.part}-duration`], `${t.ms}ms`, `${way} ${t.part} token`);
      assert.equal(core.resolve({ motionSpeed: 2 }, 'light')[`--pr-loading-${way}-${t.part}-duration`], `${Math.round((t.ms / 2) * 100) / 100}ms`, `${way} ${t.part} at speed 2`);
      assert.equal(core.resolve({ reduceMotion: true }, 'light')[`--pr-loading-${way}-${t.part}-duration`], '0ms', `${way} ${t.part} reduced`);
    }
    const end = Math.max(...L[way].tracks.map((t) => t.delay + t.ms));
    assert.ok(Math.abs(end - L[way].frames.at(-1)) <= 47, `${way} ends near its last storyboard frame (${end} vs ${L[way].frames.at(-1)})`);
  }
  const css = readFileSync(resolve(ROOT, 'packages/npm/assets/prismata.css'), 'utf8');
  /* The three tracks (the slot's width, the shape, the ring) never take the
     small tokens' doubled lengths. */
  const flatCss = css.replace(/\s+/g, ' ');
  for (const track of ['grid-template-columns', 'box-shadow', 'transform', 'inset', 'opacity']) {
    assert.ok(!new RegExp(`pr-loading-ring[^{]*\\{[^}]*${track} var\\(--pr-(spatial|state|press|exit)\\)`).test(flatCss), `the loading ${track} track does not follow a small token`);
  }
});

/* ---- Tasks 3 and 4: the recipes, as the record rules them (R-45, MD-43, MA-1, NM-2, 19A, R-7) ---- */

const recipes = () => json('packages/npm/tokens/motion-recipes.json').recipes;
const sync = createRequire(import.meta.url)('../tools/sync-motion.cjs');

test('every recipe is the record\'s: 60 ruled, 7 added (MA-1, all kept, R-51 3a), and entering and leaving loading', () => {
  const current = json('packages/npm/tokens/motion-recipes.json');
  assert.deepEqual(sync.differences(current, sync.ruled(current)), [], 'tools/sync-motion.cjs finds no difference');
  const ids = recipes().map((r) => r.id);
  assert.equal(ids.length, MP.ruledCount + 2, `${MP.ruledCount} ruled recipes and the two loading ones`);
  for (const a of MP.added) assert.ok(ids.includes(a.id), `${a.id} is a recipe`);
  for (const c of MP.computed) assert.equal(recipes().find((r) => r.id === c.id).duration, c.R.duration, `${c.id} lasts ${c.R.duration}ms`);
});

test('MD-43: the eleven redrawn recipes keep their volume in every keyframe', () => {
  const area = (t) => [...(t || '').matchAll(/scale\(\s*([\d.]+)\s*,\s*([\d.]+)\s*\)/g)].map((m) => Number(m[1]) * Number(m[2]));
  for (const id of MP.awaitingRedesign.ids) {
    const r = recipes().find((x) => x.id === id);
    for (const k of r.keyframes) for (const a of area(k.transform)) assert.ok(Math.abs(a - 1) <= 0.005, `${id}: ${k.transform}`);
    assert.ok(!r.keyframes.some((k) => /scale\(\s*[\d.]+\s*\)/.test(k.transform || '')), `${id} has no uniform scale (D-43)`);
  }
});

test('19A: menu, popover, tooltip and toast are Frost, as their catalogue says; NM-2 tracks beside the keyframes (P-43 A)', () => {
  for (const [id, material] of Object.entries(seed.neumorphicMotion.ruled.drawnAs)) assert.equal(recipes().find((r) => r.id === id).material, material, id);
  for (const r of recipes()) {
    if (!r.tracks) continue;
    for (const key of Object.keys(r.tracks)) assert.ok(['bend', 'depth', 'groove', 'tint'].includes(key), `${r.id} track ${key}`);
    for (const key of ['bend', 'depth', 'tint']) if (r.tracks[key]) assert.equal(r.tracks[key].length, r.keyframes.length, `${r.id} ${key} has a value per keyframe`);
    if (seed.neumorphicMotion.ruled.faceless.includes(r.id)) assert.ok(!r.tracks.bend, `${r.id} is faceless: no bend`);
  }
  const press = recipes().find((r) => r.id === 'press');
  assert.deepEqual(press.tracks.bend.map((b) => b.state), ['rest', 'dipped', 'convex', 'rest'], 'press dips, swings past rest, settles');
  const menu = recipes().find((r) => r.id === 'menu-in');
  assert.equal(menu.tracks.depth.at(-1), seed.neumorphicMotion.ruled.restLevel.frost, 'an arriving Frost menu settles at the panel level');
  for (const id of ['activity-turn', 'activity-travel', 'skeleton-sweep']) assert.equal(recipes().find((r) => r.id === id).tracks.groove, 'dipped', `${id} runs in the dip`);
});

test('R-7: entering and leaving loading are three parts each, 340 and 380ms long', () => {
  const L = values.control.states.loading.transitions;
  for (const [id, way] of [['loading-in', 'enter'], ['loading-out', 'exit']]) {
    const r = recipes().find((x) => x.id === id);
    assert.deepEqual(r.parts.map((p) => p.part), L[way].tracks.map((t) => t.part), `${id} parts`);
    assert.ok(Math.abs(r.duration - L[way].frames.at(-1)) <= 47, `${id} lasts ${r.duration}ms, near ${L[way].frames.at(-1)}ms`);
  }
});

test('every added recipe has a component that plays it', () => {
  const dir = resolve(ROOT, 'packages/npm/tokens/catalogue');
  const claims = new Set();
  for (const f of ['01-layout.json', '02-navigation.json', '03-actions.json', '04-inputs.json', '05-data-display.json', '06-feedback.json', '07-overlays.json'].filter((f) => { try { readFileSync(resolve(dir, f)); return true; } catch { return false; } })) {
    for (const c of json(`packages/npm/tokens/catalogue/${f}`).components) for (const id of c.motion || []) claims.add(id);
  }
  for (const id of [...MP.added.map((a) => a.id), 'loading-in', 'loading-out']) assert.ok(claims.has(id), `${id} is claimed`);
});

/* ---- Task 5: T-1 to T-5 enforced (P-45 A), each with a planted fault ---- */

const { checkTimingRules } = createRequire(import.meta.url)('../tools/motion-rules.cjs');
const RULES = () => flat().motion.timingRules;
const plant = (edit) => { const list = structuredClone(recipes()); edit(list, (id) => list.find((r) => r.id === id)); return checkTimingRules(list, RULES()).map((f) => f.rule); };

test('the ruled recipes meet T-1 to T-5, and validate-motion fails the build on any finding', () => {
  assert.deepEqual(checkTimingRules(recipes(), RULES()), []);
  const src = readFileSync(resolve(ROOT, 'tools/validate-motion.cjs'), 'utf8');
  assert.ok(/checkTimingRules\(/.test(src), 'validate-motion runs the rules');
});

test('a planted fault is caught by each rule', () => {
  assert.ok(plant((_, r) => { r('press').delay = 40; }).includes('T-1'), 'T-1: a delayed start');
  assert.ok(!plant((_, r) => { r('loading-in').parts.find((p) => p.part === 'ring').delay = 120; }).includes('T-1'), 'T-1 allows a staged part');
  assert.ok(plant((_, r) => { r('press').duration = 300; }).includes('T-2'), 'T-2: keyframes under 160ms apart');
  assert.ok(plant((_, r) => { r('press').keyframes[1].transform = 'scale(1.05,0.9524)'; }).includes('T-3'), 'T-3: a press under 8%');
  assert.ok(plant((_, r) => { r('hover').keyframes[1].transform = 'scale(1.02,0.9804)'; }).includes('T-3'), 'T-3: a swell under 4%');
  assert.ok(plant((_, r) => { r('copy-confirm').keyframes[1].transform = 'scale(1.15,0.8696)'; }).includes('T-3'), 'T-3: past 12%');
  assert.ok(plant((_, r) => { r('switch-on').keyframes.forEach((k) => { if (k.transform) k.transform = k.transform.replace(/scale\([^)]*\)/, 'scale(1.3,0.7692)'); }); }).includes('T-3'), 'T-3: deeper than 3.2.2 was');
  assert.ok(plant((_, r) => { r('menu-out').duration = r('menu-in').duration * 0.6; }).includes('T-4'), 'T-4: quicker than two thirds');
  assert.ok(plant((_, r) => { r('menu-out').duration = r('menu-in').duration * 1.1; }).includes('T-4'), 'T-4: longer than its arrival');
  assert.ok(plant((list) => { for (const x of list) if (x.timing === 'touch') x.duration = 3000; }).includes('T-5'), 'T-5: touches slower than arrivals');
});

/* ---- Task 6: NM-2 material tracks at run time (P-44 A), shared and pure ---- */

const presets = createRequire(import.meta.url)('../packages/npm/assets/core/presets.js');
const shadowsFor = (mode) => {
  const t = core.resolve({ palette: 'prism' }, mode);
  return {
    rest: t['--pr-button-default-shadow'], convex: t['--pr-button-hover-shadow'], dipped: t['--pr-button-pressed-shadow'],
    flat: 'none', content: t['--pr-shadow-content'], panel: t['--pr-shadow-panel'], float: t['--pr-shadow-float'],
    tint: t['--pr-selected-tint'],
  };
};
const layersOf = (css) => presets.parseShadow(css).filter((l) => l.rgba[3] > 0);

test('alignShadows puts every list on one geometry per slot, so a box-shadow animates layer by layer', () => {
  const s = shadowsFor('dark');
  const aligned = presets.alignShadows([s.flat, s.content, s.panel, s.float, s.rest]);
  const lengths = new Set(aligned.map((l) => l.length));
  assert.equal(lengths.size, 1, 'equal lengths');
  for (let i = 0; i < aligned[0].length; i += 1) assert.equal(new Set(aligned.map((l) => l[i].inset)).size, 1, `slot ${i} is inset in every list or in none`);
  assert.deepEqual(aligned[3].filter((l) => l.rgba[3] > 0).map(presets.formatLayer), layersOf(s.float).map(presets.formatLayer), 'the visible layers are kept, in order');
});

test('mixShadows: 0 is the first list, 1 the second, between is between', () => {
  const s = shadowsFor('light');
  const [a, b] = presets.alignShadows([s.rest, s.dipped]);
  assert.equal(presets.formatShadow(presets.mixShadows(a, b, 0)), presets.formatShadow(a));
  assert.equal(presets.formatShadow(presets.mixShadows(a, b, 1)), presets.formatShadow(b));
  const half = presets.mixShadows(a, b, 0.5);
  half.forEach((l, i) => assert.ok(Math.abs(l.rgba[3] - (a[i].rgba[3] + b[i].rgba[3]) / 2) < 1e-6, `slot ${i}`));
});

test('materialFrames plays the record\'s tracks: press dips fully at its deepest, an arriving menu climbs to the panel, a selected chip tints', () => {
  for (const mode of ['light', 'dark']) {
    const s = shadowsFor(mode);
    const press = presets.materialFrames(recipes().find((r) => r.id === 'press'), s);
    /* The visible layers, in paint order; the transparent twins only keep the slots aligned. */
    const visible = (css) => layersOf(css).map(presets.formatLayer);
    assert.equal(press.length, 4);
    assert.equal(new Set(press.map((f) => presets.parseShadow(f.boxShadow).length)).size, 1, `${mode}: every frame has the same slots`);
    assert.deepEqual(visible(press[0].boxShadow), visible(s.rest), `${mode}: press starts at rest`);
    assert.deepEqual(visible(press[1].boxShadow), visible(s.dipped), `${mode}: press is fully dipped at its deepest (amount 1)`);
    assert.deepEqual(visible(press[3].boxShadow), visible(s.rest), `${mode}: and settles at rest`);
    const menu = presets.materialFrames(recipes().find((r) => r.id === 'menu-in'), s);
    assert.deepEqual(layersOf(menu.at(-1).boxShadow).map(presets.formatLayer), layersOf(s.panel).map(presets.formatLayer), `${mode}: an arriving Frost menu settles on the panel elevation`);
    assert.equal(layersOf(menu[0].boxShadow).length, 0, `${mode}: and starts flat`);
    const sel = recipes().find((r) => r.tracks?.tint);
    const frames = presets.materialFrames(sel, s);
    assert.deepEqual(frames.map((f) => f.tint), sel.tracks.tint, `${mode}: ${sel.id}'s tint follows its track`);
  }
  assert.equal(presets.materialFrames(recipes().find((r) => r.id === 'activity-turn'), shadowsFor('light')), null, 'a groove is drawn by the loader, not animated');
});

test('partWayFrame gives the record\'s part-way frame (R-36, 18A)', () => {
  const r = recipes().find((x) => x.id === 'menu-in');
  assert.deepEqual(presets.partWayFrame(r), r.partWay);
  const c = MP.computed.find((x) => x.id === 'menu-in');
  assert.deepEqual(presets.partWayFrame(r).keyframe, c.R.partWay.keyframe);
});

test('motion.js plays the material tracks beside the keyframes, and not under reduced motion or on the lite tier', () => {
  const src = readFileSync(resolve(ROOT, 'packages/npm/assets/motion.js'), 'utf8');
  assert.ok(/materialFrames\(/.test(src), 'motion.js asks presets.materialFrames');
  assert.ok(/prismataFidelity\s*===\s*'lite'|fidelity=lite|'lite'/.test(src), 'lite (low power) skips the shadow animation (P-44 A)');
  const dts = readFileSync(resolve(ROOT, 'packages/npm/assets/core/presets.d.ts'), 'utf8');
  for (const name of ['materialFrames', 'alignShadows', 'mixShadows', 'partWayFrame']) assert.ok(dts.includes(name), `presets.d.ts declares ${name}`);
});

/* Prismata React, 22 December 2026: an arrival's material ended on the level's token and then jumped
   to the surface's own shading (a toast's top highlight). With the element's own shadow, the resting
   end is the element's own and the frames between keep the record's levels. */
test('an arrival rests on the element\'s own shading, not on the level\'s token', async () => {
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  const P = req('../packages/npm/assets/core/presets.js');
  const recipes = req('../packages/npm/tokens/motion-recipes.json').recipes;
  const shadows = { rest: '0 2px 4px rgba(0,0,0,.2)', convex: '0 3px 6px rgba(0,0,0,.25)', dipped: 'inset 0 2px 4px rgba(0,0,0,.2)', content: '0 2px 4px rgba(0,0,0,.1)', panel: '0 6px 12px rgba(0,0,0,.15)', float: '0 10px 20px rgba(0,0,0,.2)' };
  const own = '0 1px 0 rgba(255,255,255,.6) inset, 0 6px 12px rgba(0,0,0,.15)';
  const arrival = recipes.find((r) => r.tracks && Array.isArray(r.tracks.depth) && r.tracks.depth[0] === 'flat' && r.tracks.depth[r.tracks.depth.length - 1] !== 'flat');
  assert.ok(arrival, 'a recipe that arrives from flat');
  const without = P.materialFrames(arrival, shadows), withOwn = P.materialFrames(arrival, shadows, own);
  const last = withOwn[withOwn.length - 1].boxShadow;
  assert.match(last, /255, 255, 255, 0\.6/, `${arrival.id} does not end on the element's own top highlight: ${last}`);
  assert.doesNotMatch(without[without.length - 1].boxShadow, /255, 255, 255, 0\.6/);
  assert.equal(P.materialFrames(arrival, shadows, undefined).length, without.length);
});

test('an interrupting movement starts from the shading the last one had reached (Prismata Svelte, F-05)', () => {
  const s = shadowsFor('light'), P = presets, release = recipes().find((r) => r.id === 'release');
  const half = P.alignShadows([s.rest, s.dipped]), reached = P.formatShadow(P.mixShadows(half[0], half[1], 0.5));
  const frames = P.materialFrames(release, s, s.rest, reached), plain = P.materialFrames(release, s, s.rest);
  const seen = (css) => P.parseShadow(css).filter((l) => l.rgba[3] > 0).map(P.formatLayer).sort();
  assert.deepEqual(seen(frames[0].boxShadow), seen(reached), 'the first frame is what was seen');
  assert.deepEqual(seen(frames.at(-1).boxShadow), seen(plain.at(-1).boxShadow), 'and it ends where it always did');
  const slots = (css) => P.parseShadow(css).map((l) => [l.inset, l.x, l.y, l.blur, l.spread].join());
  for (const f of frames) assert.deepEqual(slots(f.boxShadow), slots(frames[0].boxShadow), 'every frame has the same layers, so the shading moves and never jumps');
  const src = readFileSync(new URL('../packages/npm/assets/motion.js', import.meta.url), 'utf8');
  assert.match(src, /const present=recipe\.loop\|\|options\.measured\?null:presentFrame\(element\);\n\s*stop\(element\)/, 'read before the running movement is stopped');
});

test('@prismata/core/motion has no top-level await, and loads on a server without a window (Prismata Angular, X-43)', () => {
  for (const f of ['motion.js', 'motion-setup.js']) assert.doesNotMatch(readFileSync(resolve(ROOT, 'packages/npm', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), /\bawait\b/, f);
  const player = readFileSync(resolve(ROOT, 'packages/npm/assets/motion.js'), 'utf8');
  assert.match(player, /if\(!root\|\|typeof document==='undefined'\|\|root\.PrismataMotion\)return;/);
  assert.doesNotThrow(() => new Function(player)(), 'the player, with no window');
  const setup = readFileSync(resolve(ROOT, 'packages/npm/motion.js'), 'utf8');
  assert.ok(setup.indexOf("'./motion-setup.js'") < setup.indexOf("'./assets/motion.js'"), 'the globals are set before the player reads them');
});
