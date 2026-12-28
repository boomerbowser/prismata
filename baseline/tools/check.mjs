// Check the baseline against record/seed.json, reading the documents' JSON directly
// (no Sketch needed). Exits non-zero on any mismatch. With no argument it reads the
// folder "Prismata Baseline" (every document merged, tools/baseline-file.mjs).
//
//   node tools/check.mjs [folder | file.sketch]
//
// Checks:
//   swatches    every palette x mode x role in the record exists, with its value
//   styles      every Material/<M>/<Palette>/<Mode> layer style carries the record's
//               diffusion (blur radius = sigma), saturation, brightness and fill
//   text        every Type/<Mode>/<step> style has the record's size, leading, tracking
//   lint        no fill is a bare colour (Sketch saves it as a colour, renders white)
import fs from 'node:fs';
import { checkProposals } from './check-proposals.mjs';
import { checkRuledMotion, RULED_FAMILIES } from './check-ruled-motion.mjs';
import { checkSpacing } from './check-spacing.mjs';
import { checkSteps } from './check-steps.mjs';
import { checkTintOrder } from './check-tint-order.mjs';
import { checkRingCentre } from './check-ring-centre.mjs';
import { checkPointer } from './check-pointer.mjs';
import { checkDialogRim } from './check-dialog-rim.mjs';
import { checkAtmosphere } from './check-atmosphere.mjs';
import { checkIcons } from './check-icons.mjs';
import { resolveBaseline, FOLDER } from './baseline-file.mjs';
import { mergedBaseline, readSketch } from './extract-record.mjs';
import { checkStamps } from './build-stamp.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
// --json-only (Stage 8): read the documents and nothing else, for a machine with no Sketch (Linux
// CI). The two checks that read pixels Sketch exports (R-53's dialog rim, R-52's atmosphere
// depth) are left to a run with Sketch, and the output says so.
const JSON_ONLY = process.argv.includes('--json-only');
const TARGET = process.argv.slice(2).find((a) => !a.startsWith('--'));
const seed = JSON.parse(fs.readFileSync(process.env.SEED || path.join(ROOT, 'record/seed.json'), 'utf8'));
// The documents are read with Node (extract-record.mjs, P-53 A): the folder merged in memory, or
// one .sketch. Pages are taken in the order of their ids, the order the merged folder's pages
// directory listed them in before.
const { document: doc, pages } = (() => {
  const t = path.resolve(TARGET || FOLDER);
  if (fs.statSync(t).isDirectory()) { const m = mergedBaseline(t); return { document: m.document, pages: m.pages.sort((a, b) => (a.do_objectID < b.do_objectID ? -1 : 1)) }; }
  const d = readSketch(t); return { document: d.document, pages: d.pages.sort((a, b) => (a.do_objectID < b.do_objectID ? -1 : 1)) };
})();
// Sketch exports what the pixel checks read from a file: the folder merged to one, or the file given.
let merged = null;
const FILE = () => (merged ??= resolveBaseline(TARGET, process.env.TMPDIR));
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const fails = [], counts = { swatches: 0, styles: 0, text: 0, layers: 0 };
const near = (a, b, e = 0.002) => Math.abs(a - b) <= e;
const toRgb = (c) => [c.red, c.green, c.blue].map((v) => Math.round(v * 255));

// swatches
const sw = new Map(doc.sharedSwatches.objects.map((s) => [s.name, s.value]));
for (const [p, P] of Object.entries(seed.palettes)) for (const m of ['light', 'dark']) for (const [role, c] of Object.entries(P[m].colours)) {
  const name = `${cap(p)}/${cap(m)}/${role}`, v = sw.get(name); counts.swatches++;
  if (!v) { fails.push(`swatch missing: ${name}`); continue; }
  const rgb = toRgb(v);
  if (rgb.some((x, i) => Math.abs(x - c.rgb[i]) > 1) || !near(v.alpha, c.alpha, 0.004)) fails.push(`swatch ${name}: sketch ${rgb}/${v.alpha.toFixed(3)} record ${c.rgb}/${c.alpha}`);
}

// palettes (R-33): the record holds exactly the palettes Meridian chose, value for value,
// and the file holds no swatch or style of a palette that left. The chosen design is
// record/palettes-chosen.json, cut from the palettes-2 proposal when it was retired (R-56);
// a missing file is a failure, never a skipped check.
{
  const PF = path.join(ROOT, 'record/palettes.json');
  if (fs.existsSync(PF)) {
    const PAL = JSON.parse(fs.readFileSync(PF, 'utf8'));
    const want = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/palettes-chosen.json'), 'utf8')).palettes;
    if (Object.keys(seed.palettes).join() !== Object.keys(want).join()) fails.push(`palettes: record has ${Object.keys(seed.palettes)} want ${Object.keys(want)}`);
    if (PAL.order.join() !== Object.keys(want).join()) fails.push('palettes: record/palettes.json order differs from the chosen design');
    let n = 0;
    for (const [pn, W] of Object.entries(want)) {
      if (JSON.stringify(PAL.palettes[pn] && PAL.palettes[pn].entry) !== JSON.stringify(W.entry)) fails.push(`palettes: record/palettes.json ${pn} differs from the chosen design's entry`);
      for (const m of ['light', 'dark']) {
        const G = seed.palettes[pn] && seed.palettes[pn][m]; if (!G) continue;
        for (const [role, c] of Object.entries(W[m].colours)) { n++; const g = G.colours[role]; if (!g || g.sketch !== c.sketch) fails.push(`palettes: ${pn} ${m} ${role} record ${g && g.sketch} chosen ${c.sketch}`); }
        for (const [k, e] of Object.entries(W[m].elevation)) { n++; const kept = m === 'dark' && seed.darkEdge && seed.darkEdge.ruled && seed.darkEdge.keepCoreAs[k]; /* R-34: the chosen design's dark panel and float are kept as panelCore and floatCore */ if (JSON.stringify(G.elevation[kept || k]) !== JSON.stringify(e)) fails.push(`palettes: ${pn} ${m} elevation ${k} differs from the chosen design`); }
      }
    }
    counts.chosen = n;
    const known = new Set(Object.keys(seed.palettes).map(cap));
    for (const name of sw.keys()) { const pfx = name.split('/')[0]; if (/^[A-Z][a-z]+$/.test(pfx) && name.split('/').length === 3 && /^(Light|Dark)$/.test(name.split('/')[1]) && !known.has(pfx)) fails.push('palettes: stale swatch ' + name); }
    for (const o of doc.layerStyles.objects) { const q = o.name.split('/'); if (q[0] === 'Material' && q.length >= 4 && /^(Light|Dark)$/.test(q[3]) && !known.has(q[2])) fails.push('palettes: stale style ' + o.name); }
  }
}

// layer styles
const ls = new Map(doc.layerStyles.objects.map((s) => [s.name, s.value]));
const lsById = new Map(doc.layerStyles.objects.map((s) => [s.do_objectID, s]));
// R-44 (seventh batch 1A to 5A), worked out from the record: whether a ruled dark change applies.
const DKR = seed.darkProposals && seed.darkProposals.ruled;
const dkOn = (m, q, p) => !!DKR && m === 'dark' && !!DKR[q] && (!DKR[q].palettes || DKR[q].palettes.includes(p));
const boosted = (xs, k) => xs.map((l) => ({ ...l, alpha: Math.min(1, l.alpha * k) }));
const k9T = (T, m) => { const p = Object.keys(seed.palettes).find((k) => seed.palettes[k][m] === T); return dkOn(m, 'q9', p) ? DKR.q9.boost : 1; };
for (const [p, P] of Object.entries(seed.palettes)) for (const m of ['light', 'dark']) {
  const M = P[m].materials, base = `/${cap(p)}/${cap(m)}`;
  const want = {
    Frost: { blur: M.frost.diffusion, sat: M.frost.saturation, glass: M.frost.glass, fill: 'frost-fill' },
    Resin: { blur: M.resin.diffusion, sat: M.resin.saturation, glass: M.resin.glass, fill: 'resin-fill' },
    Haze: { blur: M.haze.feather, fill: 'haze-fill' },
    Stone: { blur: M.stone.feather, fill: 'stone-fill' },
    Plastic: { fill: 'canvas' },
  };
  for (const [mat, w] of Object.entries(want)) {
    const name = `Material/${mat}${base}`, st = ls.get(name); counts.styles++;
    if (!st) { fails.push(`layer style missing: ${name}`); continue; }
    const b = (st.blurs || []).find((x) => x.isEnabled);
    if (w.blur != null && (!b || !near(b.radius, w.blur, 0.01))) fails.push(`${name}: blur ${b && b.radius} want ${w.blur}`);
    if (w.sat != null && (!b || !near(b.saturation, w.sat))) fails.push(`${name}: saturation ${b && b.saturation} want ${w.sat}`);
    if (w.bri != null && (!b || !near(b.brightness, w.bri))) fails.push(`${name}: brightness ${b && b.brightness} want ${w.bri}`);
    if (w.glass) { // Glass (type 4): refraction and brightness from the record (refinements.json)
      const G = w.glass;
      if (!b || b.type !== 4) fails.push(`${name}: blur type ${b && b.type} want Glass (4)`);
      else for (const [k, f] of [['distortion', 'distortion'], ['depth', 'depth'], ['chromaticAberration', 'chromaticAberrationMultiplier'], ['brightness', 'brightness']])
        if (!near(b[f], G[k])) fails.push(`${name}: ${k} ${b[f]} want ${G[k]}`);
      if (b && b.skipLightingEffects !== !G.specular) fails.push(`${name}: specular ${!b.skipLightingEffects} want ${!!G.specular}`);
    }
    const f = (st.fills || []).find((x) => x.fillType === 0 && x.isEnabled);
    const c = P[m].colours[w.fill];
    if (!f) fails.push(`${name}: no solid fill`);
    else { const rgb = toRgb(f.color); if (rgb.some((x, i) => Math.abs(x - c.rgb[i]) > 1) || !near(f.color.alpha, c.alpha, 0.004)) fails.push(`${name}: fill ${rgb}/${f.color.alpha} want ${c.rgb}/${c.alpha}`); if (!f.color.swatchID) fails.push(`${name}: fill not linked to a swatch`); }
    if (mat === 'Resin') { // its two inner lights: white, or in dark the palette's light (R-44 4A)
      const IL = seed.light.resinInnerLight, lit = dkOn(m, 'q11', p) ? ((q) => P[m].colours[q.role].rgb.map((v) => Math.round(v + ((q.toward === 'white' ? 255 : 0) - v) * q.amount)))(DKR.q11.lit) : seed.light.resinSheen.colour;
      for (const [k, L] of [['lit', IL.lit], ['shade', IL.shade]]) {
        const s = (st.innerShadows || []).concat(st.shadows || []).filter((x) => x.isEnabled && (x.isInnerShadow || x._class === 'innerShadow')).find((x) => near(x.offsetX, L.x, 0.01) && near(x.offsetY, L.y, 0.01) && near(x.blurRadius, L.blur, 0.01) && near(x.color.alpha, L.alpha, 0.004));
        if (!s || toRgb(s.color).some((v, i) => Math.abs(v - lit[i]) > 1)) fails.push(`${name}: inner ${k} light ${s ? toRgb(s.color) : 'missing'} want ${lit}`);
      }
    }
  }
}

// text styles
const ts = new Map(doc.layerTextStyles.objects.map((s) => [s.name, s.value]));
for (const m of ['light', 'dark']) for (const st of seed.typography.scale) {
  const name = `Type/${cap(m)}/${st.name}`, v = ts.get(name); counts.text++;
  const a = v && v.textStyle && v.textStyle.encodedAttributes;
  if (!a) { fails.push(`text style missing or empty: ${name}`); continue; }
  const size = a.MSAttributedStringFontAttribute.attributes.size;
  if (!near(size, st.size, 0.01)) fails.push(`${name}: size ${size} want ${st.size}`);
  const lh = a.paragraphStyle && a.paragraphStyle.maximumLineHeight;
  if (lh != null && !near(lh, Math.round(st.size * st.leading * 100) / 100, 0.02)) fails.push(`${name}: leading ${lh} want ${st.size * st.leading}`);
  const k = a.kerning || 0;
  if (!near(k, st.tracking * st.size, 0.02)) fails.push(`${name}: tracking ${k} want ${(st.tracking * st.size).toFixed(2)}`);
}

// scene: Haze over Resin (record.studies.hazeOverResin), every palette x mode it is drawn for
const SHADOW_SIGMA_PER_BLUR = 0.435;
counts.scenes = 0;
(function sceneHazeOverResin() {
  const S = seed.studies && seed.studies.hazeOverResin;
  if (!S) { fails.push('record has no studies.hazeOverResin'); return; }
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^Scene \/ Haze over Resin \/ /.test(a.name));
  if (!boards.length) { fails.push('scene missing: Scene / Haze over Resin'); return; }
  const find = (l, name, cls) => { if (l.name === name && (!cls || l._class === cls)) return l; for (const c of l.layers || []) { const r = find(c, name, cls); if (r) return r; } return null; };
  const abs = (root, target) => { let x = 0, y = 0; (function w(l, ox, oy) { if (l === target) { x = ox + l.frame.x; y = oy + l.frame.y; return true; } return (l.layers || []).some((c) => w(c, ox + (l === root ? 0 : l.frame.x), oy + (l === root ? 0 : l.frame.y))); })(root, 0, 0); return { x, y, w: target.frame.width, h: target.frame.height }; };
  const sameColour = (c, want) => c && toRgb(c).every((v, i) => Math.abs(v - want.rgb[i]) <= 1) && near(c.alpha, want.alpha, 0.004);
  for (const a of boards) {
    const [, , pal, mode] = a.name.split(' / '); const p = pal.toLowerCase(), m = mode.toLowerCase();
    const T = seed.palettes[p] && seed.palettes[p][m]; const tag = a.name; counts.scenes++;
    if (!T) { fails.push(`${tag}: no record theme`); continue; }
    const need = (cond, msg) => { if (!cond) fails.push(`${tag}: ${msg}`); };
    const ground = find(a, 'Ground', 'rectangle'), resin = find(a, 'Resin', 'rectangle'), haze = find(a, 'Haze', 'rectangle'), edge = find(a, 'Haze edge', 'rectangle');
    const head = find(a, 'Heading', 'text'), body = find(a, 'Body', 'text');
    if (!(ground && resin && haze && edge && head && body)) { fails.push(`${tag}: layers missing`); continue; }
    // ground: the study's linear gradient, not Plastic
    const gf = ground.style.fills.filter((f) => f.isEnabled);
    const gs = gf.length === 1 && gf[0].fillType === 1 && gf[0].gradient.stops;
    need(gs && gs.length === S.ground.roles.length && S.ground.roles.every((r, i) => sameColour(gs[i].color, T.colours[r]) && near(gs[i].position, i / (S.ground.roles.length - 1))), 'ground gradient stops are not ' + S.ground.roles.join(' -> '));
    need(ground.style.corners.radii[0] === seed.shape.radius && ground.style.corners.style === 0, 'ground radius');
    // geometry from the study CSS
    const G = abs(a, ground), R = abs(a, resin), H = abs(a, haze), E = abs(a, edge), HT = abs(a, head), BT = abs(a, body);
    need(near(R.w, S.shell.maxWidth, 0.01) && near(R.x - G.x, G.w - (R.x - G.x) - R.w, 0.01), `shell ${R.w} wide, centred`);
    need(near(R.y - G.y, S.ground.padding, 0.01) && near(G.y + G.h - (R.y + R.h), S.ground.padding, 0.01), 'ground padding');
    const pad = 1 + S.shell.padding + S.card.border; // Resin rim + padding + the card's transparent border
    need(near(H.x - R.x, pad, 0.01) && near(H.y - R.y, pad, 0.01) && near(R.x + R.w - (H.x + H.w), pad, 0.01) && near(R.y + R.h - (H.y + H.h), pad, 0.01), 'haze fill in the card padding box');
    need(near(E.x, H.x, 0.01) && near(E.y, H.y, 0.01) && near(E.w, H.w, 0.01) && near(E.h, H.h, 0.01) && edge.style.corners.radii[0] === seed.shape.radius - S.card.border, 'haze edge = padding box, radius - border');
    need(near(HT.x - H.x, S.card.padding, 0.01) && near(HT.y - H.y, S.card.padding, 0.01), 'heading inset');
    need(near(BT.y - (HT.y + HT.h), S.heading.gap, 0.01) && near(H.y + H.h - (BT.y + BT.h), S.card.padding, 0.01), 'body gap and bottom padding');
    // resin and haze materials
    const rb = (resin.style.blurs || []).find((b) => b.isEnabled);
    need(rb && near(rb.radius, T.materials.resin.diffusion, 0.01) && near(rb.saturation, T.materials.resin.saturation), 'resin glass blur/saturation');
    need(sameColour((resin.style.fills.find((f) => f.isEnabled && f.fillType === 0) || {}).color, T.colours['resin-fill']), 'resin fill');
    const hb = (haze.style.blurs || []).find((b) => b.isEnabled);
    need(hb && hb.type === 0 && near(hb.radius, T.materials.haze.feather, 0.01), `haze feather ${hb && hb.radius} want ${T.materials.haze.feather}`);
    need(sameColour((haze.style.fills.find((f) => f.isEnabled && f.fillType === 0) || {}).color, T.colours['haze-fill']), 'haze fill (80%)');
    const hs = (haze.style.shadows || []).filter((x) => x.isEnabled && !x.isInnerShadow);
    const CO = T.elevation.content.filter((L) => !L.inner), CI = T.elevation.content.filter((L) => L.inner), hi = (haze.style.shadows || []).filter((x) => x.isEnabled && x.isInnerShadow);
    // Sketch converts an outer shadow's blur to its own radius; an inner shadow's blur is stored as given.
    const same = (got, want) => got.length === want.length && want.every((L, i) => near(got[i].offsetY, L.y) && near(got[i].blurRadius, L.inner ? L.blur : L.blur / 2 / SHADOW_SIGMA_PER_BLUR, 0.01) && sameColour(got[i].color, L.colour));
    need(same(hs, CO), 'haze content shadow'); need(same(hi, CI), 'haze content inner edge (R-29)');
    // the card's crisp edge: no fill, the Haze-in-Resin inset shadows, no blur
    need(!edge.style.fills.some((f) => f.isEnabled), 'haze edge has a fill');
    need(!(edge.style.blurs || []).some((b) => b.isEnabled), 'haze edge is blurred');
    const es = (edge.style.shadows || []).filter((x) => x.isEnabled && x.isInnerShadow);
    need(es.length === T.elevation.hazeInResin.length && T.elevation.hazeInResin.every((L, i) => near(es[i].offsetX, L.x) && near(es[i].offsetY, L.y) && near(es[i].blurRadius, L.blur) && sameColour(es[i].color, L.colour)), 'haze edge inset shadows');
    // crisp text, in Manrope, from the record
    for (const [t, want, wt, colour] of [[head, { size: S.heading.size, lh: Math.round(S.heading.size * S.heading.leading * 100) / 100, k: S.heading.tracking * S.heading.size }, S.heading.weight, S.heading.colour],
      [body, (() => { const st = seed.typography.scale.find((x) => x.name === S.body.step); return { size: st.size, lh: Math.round(st.size * st.leading * 100) / 100, k: st.tracking * st.size }; })(), seed.typography.weights.body, S.body.colour]]) {
      for (const run of t.attributedString.attributes) {
        const at = run.attributes, font = at.MSAttributedStringFontAttribute.attributes;
        need(/^Manrope/.test(font.name), `${t.name} font ${font.name}`);
        need(near(font.size, want.size, 0.01), `${t.name} size ${font.size} want ${want.size}`);
        need(near((at.paragraphStyle || {}).maximumLineHeight, want.lh, 0.02), `${t.name} leading ${(at.paragraphStyle || {}).maximumLineHeight} want ${want.lh}`);
        need(near(at.kerning || 0, want.k, 0.02), `${t.name} tracking ${at.kerning} want ${want.k}`);
        need(Object.values(font.variation || {})[0] === wt, `${t.name} weight ${JSON.stringify(font.variation)} want ${wt}`);
        need(sameColour(at.MSAttributedStringColorAttribute, T.colours[colour]), `${t.name} colour is not ${colour}`);
      }
      need(!(t.style.blurs || []).some((b) => b.isEnabled), `${t.name} is blurred`);
    }
    const hazeGroup = a.layers.find((l) => l.name === 'Haze');
    need(a.layers.indexOf(edge) < a.layers.indexOf(hazeGroup) && a.layers.indexOf(hazeGroup) < a.layers.indexOf(head) && a.layers.indexOf(hazeGroup) < a.layers.indexOf(body), 'stacking: edge < haze fill < text (CSS paint order)');
  }
})();

// A spec'd elevation (R-3, R-5) worked out from the record, independently of the builder.
// R-38 (sixth batch 6A): in dark, raised Haze and Stone take DK-2's top light and near-black base everywhere.
function raisedFor(m) { if (m !== 'dark') return seed.hazeRaised; const R = seed.darkRaised, H = seed.hazeRaised;
  return { base: R.base, outer: H.outer, inner: R.inner, add: { light: H.add.light, dark: H.add.dark.map((l) => (l.role === 'rim' && !l.inner) ? { role: R.rim.role, toward: R.rim.toward, amount: R.rim.amount, x: l.x, y: l.y, blur: l.blur, alpha: l.alpha } : l) } }; }
function expectedElevation(T, m, spec) {
  const norm = (l) => ({ inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, rgb: l.colour.rgb, alpha: l.colour.alpha });
  if (!spec) return T.elevation.float.map(norm);
  const base = T.elevation[spec.base], out = [];
  for (const inner of [false, true]) {
    const rule = (inner ? spec.inner : spec.outer) || {};
    base.filter((l) => !!l.inner === inner).forEach((l, i) => { if (rule.keep && !rule.keep.includes(i)) return;
      out.push({ inner, x: l.x, y: inner ? l.y : l.y * (rule.yScale || 1), blur: inner ? l.blur : l.blur * (rule.blurScale || 1), rgb: l.colour.rgb, alpha: Math.min(1, l.colour.alpha * (typeof rule.alphaScale === 'object' ? rule.alphaScale[m] : (rule.alphaScale || 1))) }); });
  }
  out.push(...expectedAdded(T, m, spec.add));
  return out;
}
// Per-mode values and mixed inks (R-3 dark), worked out independently of the builder.
const pickMode = (v, m) => (v && typeof v === 'object' && !Array.isArray(v) && ('light' in v || 'dark' in v)) ? v[m] : v;
const expectedRgb = (T, s) => { const c = T.colours[s.role].rgb; if (!s.toward) return c; const t = s.toward === 'white' ? 255 : 0; return c.map((v) => Math.round(v + (t - v) * s.amount)); };
function expectedAdded(T, m, add) {
  return (pickMode(add, m) || []).map((l) => ({ inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, rgb: expectedRgb(T, l), alpha: pickMode(l.alpha, m) }));
}

// button states (record.control.states.*, R-3): each state's shell shadows and offset,
// worked out from the record independently of the builder.
counts.buttons = 0;
(function buttonStates() {
  const K = seed.control, SIG = 0.435;
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^Button \/ /.test(a.name));
  if (!boards.length) { fails.push('button sheet missing'); return; }
  const want = expectedElevation;
  const find = (l, re) => { if (re.test(l.name || '')) return l; for (const c of l.layers || []) { const r = find(c, re); if (r) return r; } return null; };
  // A board is one palette (Button / Prism / Light), or every palette on one sheet (Button /
  // All palettes / Light, answer 5A), where each 'Palette / <name>' group is checked on its own.
  const units = [];
  for (const B of boards) {
    const [, pal, mode] = B.name.split(' / ').map((x) => x.trim());
    if (pal !== 'All palettes') { units.push({ a: B, p: pal.toLowerCase(), m: mode.toLowerCase() }); continue; }
    const PG = (B.layers || []).filter((l) => /^Palette \/ /.test(l.name));
    const names = PG.map((l) => l.name.slice(10).toLowerCase()).sort().join();
    if (names !== Object.keys(seed.palettes).sort().join()) fails.push(`${B.name}: palettes ${names} want every palette`);
    PG.forEach((l) => units.push({ a: Object.assign({}, l, { name: B.name + ' / ' + l.name.slice(10) }), p: l.name.slice(10).toLowerCase(), m: mode.toLowerCase(), want: 20 }));
  }
  for (const U of units) {
    const a = U.a, p = U.p, m = U.m, T = seed.palettes[p][m];
    const groups = []; (function w(l) { for (const c of l.layers || []) { if (/^Button \/ \w+ \/ \w+$/.test(c.name) && c._class === 'group') groups.push(c); else w(c); } })(a);
    const def = {}; groups.filter((g) => / \/ Default$/.test(g.name)).forEach((g) => { def[g.name.split(' / ')[1]] = g; });
    if (U.want && groups.length !== U.want) fails.push(`${a.name}: ${groups.length} buttons want ${U.want}`);
    for (const g of groups) {
      const [, variant, state] = g.name.split(' / '), st = state.toLowerCase(), S = K.states[st] || {}, tag = `${a.name} ${variant}/${state}`; counts.buttons++;
      const shell = find(g, /^Shell$/); if (!shell) { fails.push(`${tag}: no shell`); continue; }
      const got = (shell.style.shadows || []).concat(shell.style.innerShadows || []).filter((x) => x.isEnabled)
        .map((x) => ({ inner: !!x.isInnerShadow || x._class === 'innerShadow', x: x.offsetX, y: x.offsetY, blur: x.blurRadius, rgb: toRgb(x.color), alpha: x.color.alpha }));
      const k9 = dkOn(m, 'q9', p) && DKR.q9.buttonStates.includes(st) ? DKR.q9.boost : 1; // 1A
      const exp = boosted(want(T, m, S.elevation), k9).map((l) => Object.assign({}, l, { blur: l.inner ? l.blur : l.blur / 2 / SIG }));
      { const v = variant.toLowerCase(), lifts = (g.layers || []).filter((l) => l.name === 'Resting face lift'), rims = (g.layers || []).filter((l) => l.name === 'Danger rim'); // 2A, 3A
        const wantLift = dkOn(m, 'q10', p) && DKR.q10.variants.includes(v), wantRim = dkOn(m, 'q14', p) && v === DKR.q14.variant && st === DKR.q14.state;
        if (lifts.length !== (wantLift ? 1 : 0)) fails.push(`${tag}: ${lifts.length} resting face lifts want ${wantLift ? 1 : 0} (R-44 2A)`);
        else if (wantLift) { const f = (lifts[0].style.fills || []).find((x) => x.isEnabled); if (!f || toRgb(f.color).some((c, i) => Math.abs(c - DKR.q10.lift.rgb[i]) > 1) || !near(f.color.alpha, DKR.q10.lift.alpha, 0.004)) fails.push(`${tag}: face lift is not white at ${DKR.q10.lift.alpha}`);
          const names = g.layers.map((l) => l.name); if (!(names.indexOf('Shell') < names.indexOf('Resting face lift') && names.indexOf('Resting face lift') < names.indexOf('Label'))) fails.push(`${tag}: face lift is not between the shell and the label`); }
        if (rims.length !== (wantRim ? 1 : 0)) fails.push(`${tag}: ${rims.length} danger rims want ${wantRim ? 1 : 0} (R-44 3A)`);
        else if (wantRim) { const bd = (rims[0].style.borders || []).find((x) => x.isEnabled), names = g.layers.map((l) => l.name); if (!bd || toRgb(bd.color).some((c, i) => Math.abs(c - T.colours[DKR.q14.rim].rgb[i]) > 1)) fails.push(`${tag}: danger rim is not ${DKR.q14.rim}`);
          if (names.includes('Face') && names.indexOf('Danger rim') < names.indexOf('Face')) fails.push(`${tag}: danger rim is under the hover's face`); } }
      const key = (l) => [l.inner, l.x.toFixed(2), l.y.toFixed(2)].join();
      const sorted = (xs) => xs.slice().sort((u, v) => key(u) < key(v) ? -1 : 1);
      const G = sorted(got), E = sorted(exp);
      if (G.length !== E.length) { fails.push(`${tag}: ${G.length} shadows want ${E.length}`); continue; }
      E.forEach((e, i) => { const h = G[i];
        if (h.inner !== e.inner || !near(h.x, e.x, 0.01) || !near(h.y, e.y, 0.01) || !near(h.blur, e.blur, 0.02) || h.rgb.some((v, k) => Math.abs(v - e.rgb[k]) > 1) || !near(h.alpha, e.alpha, 0.004))
          fails.push(`${tag}: shadow ${i} ${JSON.stringify(h)} want ${JSON.stringify(e)}`); });
      const grad = (f) => f && f.isEnabled && f.fillType === 1 && f.gradient;
      const stopIs = (st, rgb, alpha) => st && toRgb(st.color).every((v, k) => Math.abs(v - rgb[k]) <= 1) && near(st.color.alpha, alpha, 0.004);
      if (S.convex) { // R-3 hover: the convex shell
        const C = pickMode(S.convex, m), gr = (shell.style.fills || []).map(grad).find(Boolean);
        if (!gr || !stopIs(gr.stops[0], expectedRgb(T, C.from), pickMode(C.from.alpha, m)) || !stopIs(gr.stops[gr.stops.length - 1], expectedRgb(T, C.to), pickMode(C.to.alpha, m))) fails.push(`${tag}: convex shell is not ${C.from.role} -> ${C.to.role}`);
      }
      const face = find(g, /^Face$/);
      if (S.face) { // R-3 hover: the bulge across the pad, above it and under the label
        const F = S.face[m], names = g.layers.map((l) => l.name), fg = face && (face.style.fills || []).map(grad).find(Boolean);
        if (!face) fails.push(`${tag}: no Face`);
        else {
          if (names.includes('Pad') && !(names.indexOf('Pad') < names.indexOf('Face'))) fails.push(`${tag}: Face is under the pad`);
          if (!(names.indexOf('Face') < names.indexOf('Label'))) fails.push(`${tag}: Face is over the label`);
          if (!near(face.frame.width, shell.frame.width, 0.01) || !near(face.frame.height, shell.frame.height, 0.01)) fails.push(`${tag}: Face is not the shell's size`);
          if (!fg || fg.stops.length !== F.stops.length || F.stops.some((st, k) => !near(fg.stops[k].position, st.at, 0.001) || !stopIs(fg.stops[k], expectedRgb(T, st), st.alpha))) fails.push(`${tag}: Face gradient`);
          const fin = (face.style.shadows || []).concat(face.style.innerShadows || []).filter((x) => x.isEnabled && (x.isInnerShadow || x._class === "innerShadow")).map((x) => ({ x: x.offsetX, y: x.offsetY, blur: x.blurRadius, rgb: toRgb(x.color), alpha: x.color.alpha }));
          const fe = boosted(expectedAdded(T, m, F.inner), dkOn(m, 'q9', p) ? DKR.q9.boost : 1);
          if (fin.length !== fe.length || fe.some((e, k) => !near(fin[k].x, e.x, 0.01) || !near(fin[k].y, e.y, 0.01) || !near(fin[k].blur, e.blur, 0.02) || fin[k].rgb.some((v, i) => Math.abs(v - e.rgb[i]) > 1) || !near(fin[k].alpha, e.alpha, 0.004))) fails.push(`${tag}: Face edges ${JSON.stringify(fin)} want ${JSON.stringify(fe)}`);
        }
      } else if (face) fails.push(`${tag}: Face on a state without one`);
      if (S.progress) { // R-6 loading: ring, track and sweep
        const PR = S.progress, inkRole = PR.inkOn && PR.inkOn[variant.toLowerCase()];
        const arc = find(g, /^Progress arc$/), track = find(g, /^Progress track$/), sweep = find(g, /^Sweep$/);
        if (!arc || !track || (!sweep) !== (!S.sweep)) fails.push(`${tag}: ring missing, or sweep ${S.sweep ? 'missing' : 'present though the record has none'}`);
        else {
          if (!near(arc.frame.width, PR.size, 0.01)) fails.push(`${tag}: ring ${arc.frame.width} want ${PR.size}`);
          const ab = (arc.style.borders || []).find((b) => b.isEnabled), ag = ab && ab.fillType === 1 && ab.gradient;
          if (!ag || ag.gradientType !== 2 || ag.stops.length !== PR.arc.length) fails.push(`${tag}: ring is not an angular comet`);
          else PR.arc.forEach((st, k) => { const rgb = (inkRole ? T.colours[inkRole] : T.colours[st[1]]).rgb; if (!stopIs(ag.stops[k], rgb, st[2])) fails.push(`${tag}: ring stop ${k}`); });
          if (!near(ab.thickness, PR.stroke, 0.01)) fails.push(`${tag}: ring stroke`);
          const tb = (track.style.borders || []).find((b) => b.isEnabled);
          const tWant = inkRole ? { rgb: T.colours[inkRole].rgb, alpha: PR.inkTrackAlpha } : T.colours[PR.track.role];
          if (!tb || !stopIs({ color: tb.color }, tWant.rgb, tWant.alpha)) fails.push(`${tag}: track colour`);
          const sg = sweep && (sweep.style.fills || []).map(grad).find(Boolean);
          if (S.sweep && (!sg || sg.stops.length !== S.sweep.stops.length || S.sweep.stops.some((st, k) => !stopIs(sg.stops[k], T.colours[st[1]].rgb, st[2])))) fails.push(`${tag}: sweep stops`);
        }
      }
      const li = find(g, /^Light$/), lo = li && li.style.contextSettings ? li.style.contextSettings.opacity : 1; // the sheen's dimming
      if (li && !near(lo, S.lightOpacity == null ? 1 : S.lightOpacity, 0.004)) fails.push(`${tag}: light at ${lo} want ${S.lightOpacity == null ? 1 : S.lightOpacity}`);
      const d = def[variant] && find(def[variant], /^Shell$/);
      if (d && !near(shell.frame.y + (g.frame.y || 0) - (d.frame.y + def[variant].frame.y), S.translateY || 0, 0.01) && st !== 'focus' && st !== 'disabled')
        fails.push(`${tag}: offset ${shell.frame.y + g.frame.y - d.frame.y - def[variant].frame.y} want ${S.translateY || 0}`);
    }
  }
})();

// loading transitions (R-7): every frame of "Button loading in and out" worked out from
// the record (core motion tokens, the tracks, the two states it moves between).
counts.transitions = 0;
(function loadingTransitions() {
  const K = seed.control, L = K.states.loading, TR = L.transitions, M = seed.motion, SIG = 0.435;
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^Button loading in and out \/ /.test(a.name));
  if (!boards.length) { fails.push('loading transitions board missing'); return; }
  const bez = (c, x) => { if (x <= 0) return 0; if (x >= 1) return 1; // CSS cubic-bezier, solved by Newton then bisection
    const f = (a, b, t) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
    let t = x; for (let i = 0; i < 8; i++) { const e = f(c[0], c[2], t) - x, d = 3 * (1 - 3 * c[2] + 3 * c[0]) * t * t + 2 * (3 * c[2] - 6 * c[0]) * t + 3 * c[0]; if (Math.abs(e) < 1e-7) break; if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; if (Math.abs(f(c[0], c[2], t) - x) > 1e-5) for (let i = 0; i < 60; i++) { t = (lo + hi) / 2; if (f(c[0], c[2], t) < x) lo = t; else hi = t; }
    return f(c[1], c[3], t); };
  const at = (tr, ms) => bez(M.easing[tr.easing], (ms - tr.delay) / M[tr.duration]);
  const find = (l, re) => { if (re.test(l.name || '')) return l; for (const c of l.layers || []) { const r = find(c, re); if (r) return r; } return null; };
  const opac = (l) => l && l.style && l.style.contextSettings ? l.style.contextSettings.opacity : 1;
  const mainSheet = (m) => pages.flatMap((pg) => pg.layers).find((a) => a.name === `Button / Prism / ${cap(m)}`);
  const shellOf = (board, variant, state) => { const g = find(board, new RegExp(`^Button / ${cap(variant)} / ${state}$`)); return g && find(g, /^Shell$/); };
  for (const a of boards) {
    const m = a.name.split(' / ')[2].trim().toLowerCase(), T = seed.palettes.prism[m], sheet = mainSheet(m);
    for (const ph of ['enter', 'exit']) {
      const P = TR[ph], enter = ph === 'enter', A = enter ? P.from : 'loading', B = enter ? 'loading' : P.to, SA = K.states[A] || {}, SB = K.states[B] || {};
      for (const variant of ['primary', 'neutral']) {
        const wDef = shellOf(sheet, variant, 'Default').frame.width, wLoad = shellOf(sheet, variant, 'Loading').frame.width;
        const groups = P.frames.map((ms) => find(a, new RegExp(`^Button / ${cap(variant)} / ${enter ? 'Enter' : 'Exit'} ${ms}ms$`)));
        if (groups.some((g) => !g)) { fails.push(`${a.name} ${ph} ${variant}: frames missing`); continue; }
        // centred: each frame's shell centre sits at the same point of its 240pt column
        const centres = groups.map((g, k) => { const sh = find(g, /^Shell$/); return g.frame.x + sh.frame.x + sh.frame.width / 2 - k * 240; });
        if (Math.max(...centres) - Math.min(...centres) > 1) fails.push(`${a.name} ${ph} ${variant}: not centred (${centres.map((c) => c.toFixed(1)).join(', ')})`);
        const restMs = enter ? P.frames[P.frames.length - 1] : P.frames[0]; // translateY is 0 in loading: the baseline
        const restG = groups[P.frames.indexOf(restMs)], baseY = restG.frame.y + find(restG, /^Shell$/).frame.y;
        P.frames.forEach((ms, k) => {
          const g = groups[k], tag = `${a.name} ${ph} ${variant} ${ms}ms`, v = {}; counts.transitions++;
          P.tracks.forEach((tr) => { v[tr.part] = at(tr, ms); });
          const held = (x) => enter ? x : 1 - x, q = v.shape, lerp = (x, y) => x + (y - x) * q, n = (x, d) => x == null ? d : x;
          const shell = find(g, /^Shell$/), arc = find(g, /^Progress arc$/), track = find(g, /^Progress track$/), sweep = find(g, /^Sweep$/), light = find(g, /^Light$/);
          if (!near(opac(arc), held(v.ring), 0.004) || !near(opac(track), held(v.ring), 0.004)) fails.push(`${tag}: ring at ${opac(arc)} want ${held(v.ring).toFixed(3)}`);
          if (v.sweep == null ? sweep : !near(opac(sweep), held(v.sweep), 0.004)) fails.push(`${tag}: sweep at ${opac(sweep)} want ${held(v.sweep).toFixed(3)}`);
          if (!near(opac(light), lerp(n(SA.lightOpacity, 1), n(SB.lightOpacity, 1)), 0.004)) fails.push(`${tag}: light at ${opac(light)}`);
          const wantW = wDef + (wLoad - wDef) * held(v.width);
          if (Math.abs(shell.frame.width - wantW) > 1) fails.push(`${tag}: width ${shell.frame.width} want ${wantW.toFixed(1)}`);
          const dy = g.frame.y + shell.frame.y - baseY, wantDy = lerp(n(SA.translateY, 0), n(SB.translateY, 0));
          if (!near(dy, wantDy, 0.01)) fails.push(`${tag}: offset ${dy} want ${wantDy}`);
          // shading: layers both states share change alpha; the rest fade (R-7)
          const EA = expectedElevation(T, m, SA.elevation), EB = expectedElevation(T, m, SB.elevation), used = new Set(), exp = [];
          const key = (l) => [l.inner, l.x, l.y, l.blur, l.rgb.join('.')].join('|');
          EA.forEach((x) => { const j = EB.findIndex((y, i) => !used.has(i) && key(y) === key(x)); if (j >= 0) { used.add(j); exp.push({ ...x, alpha: x.alpha * (1 - q) + EB[j].alpha * q }); } else exp.push({ ...x, alpha: x.alpha * (1 - q) }); });
          EB.forEach((y, i) => { if (!used.has(i)) exp.push({ ...y, alpha: y.alpha * q }); });
          const E = exp.filter((l) => l.alpha > 0.0005).map((l) => ({ ...l, blur: l.inner ? l.blur : l.blur / 2 / SIG }));
          const got = (shell.style.shadows || []).concat(shell.style.innerShadows || []).filter((x) => x.isEnabled)
            .map((x) => ({ inner: !!x.isInnerShadow || x._class === 'innerShadow', x: x.offsetX, y: x.offsetY, blur: x.blurRadius, rgb: toRgb(x.color), alpha: x.color.alpha }));
          const sk = (l) => [l.inner, l.x.toFixed(2), l.y.toFixed(2), l.blur.toFixed(2), l.rgb.join('.')].join();
          const G = got.slice().sort((u, w) => sk(u) < sk(w) ? -1 : 1), X = E.slice().sort((u, w) => sk(u) < sk(w) ? -1 : 1);
          if (G.length !== X.length) fails.push(`${tag}: ${G.length} shadows want ${X.length}`);
          else X.forEach((e, i) => { const h = G[i]; if (h.inner !== e.inner || !near(h.x, e.x, 0.01) || !near(h.y, e.y, 0.01) || !near(h.blur, e.blur, 0.02) || h.rgb.some((c, j) => Math.abs(c - e.rgb[j]) > 1) || !near(h.alpha, e.alpha, 0.006)) fails.push(`${tag}: shadow ${JSON.stringify(h)} want ${JSON.stringify(e)}`); });
        });
      }
    }
  }
})();

// raised Haze (R-5) and the overlay family (R-4) as shared styles
counts.extra = 0;
for (const [p, P] of Object.entries(seed.palettes)) for (const m of ['light', 'dark']) {
  const T = P[m], base = `/${cap(p)}/${cap(m)}`, colourIs = (c, want, alpha) => c && toRgb(c).every((v, i) => Math.abs(v - want.rgb[i]) <= 1) && near(c.alpha, alpha == null ? want.alpha : alpha, 0.004);
  const hr = ls.get('Material/Haze raised' + base); counts.extra++;
  if (!hr) fails.push('missing Material/Haze raised' + base);
  else {
    const exp = expectedElevation(T, m, raisedFor(m)).map((l) => Object.assign({}, l, { blur: l.inner ? l.blur : l.blur / 2 / 0.435 }));
    const got = (hr.shadows || []).concat(hr.innerShadows || []).filter((x) => x.isEnabled).map((x) => ({ inner: !!x.isInnerShadow || x._class === 'innerShadow', x: x.offsetX, y: x.offsetY, blur: x.blurRadius, rgb: toRgb(x.color), alpha: x.color.alpha }));
    const key = (l) => [l.inner, l.x.toFixed(2), l.y.toFixed(2), l.rgb.join('.')].join();
    const G = got.slice().sort((u, v) => key(u) < key(v) ? -1 : 1), E = exp.slice().sort((u, v) => key(u) < key(v) ? -1 : 1);
    if (G.length !== E.length) fails.push(`Haze raised${base}: ${G.length} shadows want ${E.length}`);
    else E.forEach((e, i) => { const h = G[i]; if (h.inner !== e.inner || !near(h.y, e.y, 0.01) || !near(h.x, e.x, 0.01) || !near(h.blur, e.blur, 0.02) || h.rgb.some((v, k) => Math.abs(v - e.rgb[k]) > 1) || !near(h.alpha, e.alpha, 0.004)) fails.push(`Haze raised${base}: shadow ${JSON.stringify(h)} want ${JSON.stringify(e)}`); });
    const b = (hr.blurs || []).find((x) => x.isEnabled);
    if (!b || b.type !== 0 || !near(b.radius, T.materials.haze.feather, 0.01)) fails.push(`Haze raised${base}: feather`);
  }
  // R-27: Haze and Stone, raised and dipped. Raised is raised Haze's recipe; dipped is the
  // dipped recipe's inner layers (R-25), with no outer shadow.
  for (const [mat, form] of [['Haze', 'dipped'], ['Stone', 'raised'], ['Stone', 'dipped']]) {
    const nm = `Material/${mat} ${form}${base}`, st = ls.get(nm); counts.extra++;
    if (!st) { fails.push('missing ' + nm); continue; }
    const exp = (form === 'raised' ? expectedElevation(T, m, raisedFor(m)) : expectedAdded(T, m, seed.explorations.dipped.recipe).filter((l) => l.inner))
      .map((l) => Object.assign({}, l, { blur: l.inner ? l.blur : l.blur / 2 / 0.435 }));
    const got = (st.shadows || []).concat(st.innerShadows || []).filter((x) => x.isEnabled).map((x) => ({ inner: !!x.isInnerShadow || x._class === 'innerShadow', x: x.offsetX, y: x.offsetY, blur: x.blurRadius, rgb: toRgb(x.color), alpha: x.color.alpha }));
    const key = (l) => [l.inner, l.x.toFixed(2), l.y.toFixed(2), l.rgb.join('.')].join();
    const G = got.slice().sort((u, v) => key(u) < key(v) ? -1 : 1), E = exp.slice().sort((u, v) => key(u) < key(v) ? -1 : 1);
    if (G.length !== E.length) fails.push(`${mat} ${form}${base}: ${G.length} shadows want ${E.length}`);
    else E.forEach((e, i) => { const h = G[i]; if (h.inner !== e.inner || !near(h.y, e.y, 0.01) || !near(h.x, e.x, 0.01) || !near(h.blur, e.blur, 0.02) || h.rgb.some((v, k) => Math.abs(v - e.rgb[k]) > 1) || !near(h.alpha, e.alpha, 0.004)) fails.push(`${mat} ${form}${base}: shadow ${JSON.stringify(h)} want ${JSON.stringify(e)}`); });
    const fill = (st.fills || []).find((x) => x.isEnabled), role = mat === 'Haze' ? 'haze-fill' : 'stone-fill';
    if (!fill || !colourIs(fill.color, T.colours[role])) fails.push(`${mat} ${form}${base}: fill is not ${role}`);
  }
  for (const O of seed.explorations.overlays) {
    const name = `Overlay/${O.name}${base}`, st = ls.get(name); counts.extra++;
    if (!st) { fails.push('missing ' + name); continue; }
    const fills = (st.fills || []).filter((f) => f.isEnabled), b = (st.blurs || []).find((x) => x.isEnabled);
    if (O.fill) {
      const solidF = fills.find((f) => f.fillType === 0 && f.color.swatchID);
      if (!colourIs(solidF && solidF.color, T.colours[O.fill])) fails.push(`${name}: fill is not ${O.fill}`);
      if (O.dim) { const mf = T.colours['mirage-fill']; if (!fills.some((f) => f.fillType === 0 && colourIs(f.color, mf, mf.alpha * O.dim))) fails.push(`${name}: no mirage dim at ${O.dim}`); }
    } else if (!fills.some((f) => f.fillType === 1)) fails.push(`${name}: no atmosphere`);
    if (O.base === 'frost' || O.base === 'resin') {
      const M = T.materials[O.base];
      if (!b || b.type !== 4 || !near(b.radius, M.diffusion, 0.01) || !near(b.distortion, M.glass.distortion) || !near(b.depth, M.glass.depth)) fails.push(`${name}: not ${O.base}'s Glass`);
    } else if (b) fails.push(`${name}: should not blur`);
    const op = st.contextSettings ? st.contextSettings.opacity : 1;
    if (!near(op, O.opacity || 1)) fails.push(`${name}: opacity ${op} want ${O.opacity || 1}`);
  }
}

// R-17: the darkened Mirage is scrapped. No style or layer may carry its recipe (core's
// --pr-mirage-blur, -saturation and -brightness together), whatever it is called, and
// every Study board ends on Mirage's default option.
{
  const recipes = [];
  for (const P of Object.values(seed.palettes)) for (const m of ['light', 'dark']) recipes.push(P[m].materials.mirage);
  const isRecipe = (b) => b && b.isEnabled !== false && recipes.some((R) => near(b.radius, R.diffusion, 0.01) && near(b.saturation, R.saturation) && near(b.brightness, R.brightness));
  const blursOf = (st) => (st ? [].concat(st.blurs || [], st.blur ? [st.blur] : []) : []);
  const gone = (seed.overlays.scrappedOverlays || []).map((O) => O.name);
  for (const st of doc.layerStyles.objects) {
    if (blursOf(st.value).some(isRecipe)) fails.push(`layer style ${st.name}: carries the scrapped Mirage recipe (R-17)`);
    if (/^Material\/Mirage\//.test(st.name) || gone.some((n) => st.name.startsWith('Overlay/' + n + '/'))) fails.push(`layer style ${st.name}: a scrapped overlay (R-17)`);
  }
  const walkR = function walk(l, where) {
    if (l.style && blursOf(l.style).some(isRecipe)) fails.push(`${where} / ${l.name}: carries the scrapped Mirage recipe (R-17)`);
    (l.layers || []).forEach((c) => walk(c, where + ' / ' + l.name));
  };
  pages.forEach((pg) => (pg.layers || []).forEach((l) => walkR(l, pg.name)));
  const D = seed.explorations.overlays.find((O) => O.base === seed.overlays.picking.default);
  const styleNameOf = new Map(doc.layerStyles.objects.map((st) => [st.do_objectID, st.name]));
  const studies = pages.find((pg) => pg.name === 'Material studies');
  for (const ab of (studies ? studies.layers : []).filter((l) => /^Study \//.test(l.name))) {
    counts.studies = (counts.studies || 0) + 1;
    const [, P, M] = ab.name.split(' / ');
    const g = (ab.layers || []).find((l) => l.name === 'Overlay / ' + D.name);
    const sh = g && (g.layers || []).find((l) => l.name === D.name);
    const want = `Overlay/${D.name}/${P}/${M}`;
    if (!sh) fails.push(`${ab.name}: no ${D.name} panel (Mirage's default, R-17)`);
    else if (styleNameOf.get(sh.sharedStyleID) !== want) fails.push(`${ab.name}: ${D.name} panel styled ${styleNameOf.get(sh.sharedStyleID)}, want ${want}`);
    const label = (ab.layers || []).some((l) => l._class === 'text' && l.attributedString && l.attributedString.string === D.name);
    if (!label) fails.push(`${ab.name}: no ${D.name} label`);
  }
}

// lint: bare colours in fills
(function walk(o, where) {
  if (!o || typeof o !== 'object') return;
  if (o._class && o.style && Array.isArray(o.style.fills)) { counts.layers++; o.style.fills.forEach((f) => { if (f._class === 'color') fails.push(`bare colour fill on "${where}/${o.name}"`); }); }
  for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') walk(v, o.name ? where + '/' + o.name : where);
})(pages, '');

// Nesting (R-9): on the Frost on Resin boards no Stone or Haze sits directly in the Frost
// pane's area; each chip is framed in Resin and the static label in Plastic, Stone inside.
counts.nesting = 0;
{
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^Scene \/ Frost on Resin \//.test(a.name));
  if (boards.length !== 2) fails.push(`Frost on Resin boards: ${boards.length} want 2`);
  const H = seed.hierarchy, inner = (mat, fr) => { const c = H.conditional.find((x) => x.pair[0] === mat && x.pair[1] === fr); return c && c.draw ? c.draw : mat; };
  const want = { 'Chip / Filters': ['Resin', 'Stone'], 'Chip / Recent': ['Resin', 'Stone'], 'Chip / Shared': ['Resin', 'Stone'], 'Label / 3 saved': [H.framing.static, inner('Haze', H.framing.static)] };
  for (const a of boards) {
    const top = a.layers || [];
    const fz = top.find((l) => l.name === 'Frost'), within = (l) => fz && l.frame.x >= fz.frame.x && l.frame.y >= fz.frame.y && l.frame.x + l.frame.width <= fz.frame.x + fz.frame.width && l.frame.y + l.frame.height <= fz.frame.y + fz.frame.height;
    if (!fz) fails.push(`${a.name}: no Frost pane`);
    if (top.some((l) => (l.name === 'Stone' || l.name === 'Haze' || l.name === 'Haze raised') && within(l))) fails.push(`${a.name}: Haze or Stone directly on the nested Frost`);
    for (const [name, [mat, content]] of Object.entries(want)) {
      const g = top.find((l) => l.name === name), kids = (g && g.layers) || [];
      const fr = kids.find((l) => l.name === 'Frame / ' + mat), st = kids.find((l) => l.name === 'Content / ' + content);
      counts.nesting++;
      if (!g || !fr || !st) { fails.push(`${a.name}: ${name} needs a ${mat} frame around its ${content}`); continue; }
      const inside = st.frame.x > fr.frame.x && st.frame.y > fr.frame.y && st.frame.x + st.frame.width < fr.frame.x + fr.frame.width && st.frame.y + st.frame.height < fr.frame.y + fr.frame.height;
      if (!inside) fails.push(`${a.name}: ${name} ${content} is not inside its frame`);
      if (kids.indexOf(st) < kids.indexOf(fr)) fails.push(`${a.name}: ${name} ${content} is under its frame`);
    }
  }
  // R-10: Haze and Stone never on Plastic. On every board drawn on a Plastic ground, no Haze
  // or Stone sits on the board itself outside a frame, a Resin, a Frost or an overlay.
  const plasticBoards = pages.flatMap((pg) => pg.layers).filter((a) => /^(Scene \/ (Haze raised|Frost on Resin)|Example \/ Docs hero chip) \//.test(a.name));
  for (const a of plasticBoards) {
    const top = a.layers || [], panes = top.filter((l) => ['Frost', 'Resin'].includes(l.name));
    const on = (l) => panes.some((q) => l.frame.x >= q.frame.x && l.frame.y >= q.frame.y && l.frame.x + l.frame.width <= q.frame.x + q.frame.width && l.frame.y + l.frame.height <= q.frame.y + q.frame.height);
    top.filter((l) => /^(Haze|Haze raised|Stone)$/.test(l.name)).forEach((l) => { counts.nesting++; if (!on(l)) fails.push(`${a.name}: ${l.name} on Plastic`); });
  }
  for (const a of plasticBoards.filter((b) => /^Example/.test(b.name))) {
    const g = (a.layers || []).find((l) => l.name === 'Label / Docs hero chip'), kids = (g && g.layers) || [];
    counts.nesting++;
    if (!kids.find((l) => l.name === 'Frame / ' + H.framing.static) || !kids.find((l) => l.name === 'Content / ' + inner('Haze', H.framing.static))) fails.push(`${a.name}: the chip needs Haze in a ${H.framing.static} frame`);
  }
}
console.log(`checked ${counts.nesting} framed elements on nested Frost`);

// R-23 (answer 3A): each overlay board names its option in a Frost frame with the Stone
// plate inside, never a bare Stone plate.
{
  const BL = seed.hierarchy.boardLabels; let n = 0;
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^Overlay \/ [^/]+ \/ [^/]+ \/ [^/]+$/.test(a.name));
  for (const a of boards) {
    const name = a.name.split(' / ')[1], g = (a.layers || []).find((l) => l.name === 'Label / ' + name);
    const fr = g && (g.layers || []).find((l) => l.name === 'Frame / ' + BL.frame), ct = g && (g.layers || []).find((l) => l.name === 'Content / ' + BL.content);
    if (!g || !fr || !ct) { fails.push(`${a.name}: the name label needs a ${BL.frame} frame with ${BL.content} inside (R-23)`); continue; }
    if ((a.layers || []).some((l) => l.name === 'Stone')) fails.push(`${a.name}: a bare Stone plate (R-23)`);
    n++;
  }
  if (boards.length !== seed.explorations.overlays.length * 2) fails.push(`overlay boards: ${boards.length} want ${seed.explorations.overlays.length * 2}`);
  console.log(`checked ${n} overlay-board labels in ${BL.frame} frames`);
}

// R-26 (answer 1B): a dialog over an overlay has a rim of 3:1 in dark mode, from the record's
// darkRim; in light mode it keeps Resin's rim. (The 3:1 itself is measured on the export by
// tools/measure-overlay-contrast.cjs --min-dark 3.)
{
  const R = seed.overlays.separation.darkRim; let n = 0;
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^Overlay( picking)? \/ /.test(a.name) && !/ \/ accessible \/ /.test(a.name));
  const dialogs = (l, acc) => { for (const c of l.layers || []) { if (c.name === 'Dialog') acc.push(c); else dialogs(c, acc); } return acc; };
  for (const a of boards) {
    const mode = a.name.split(' / ').pop().trim().toLowerCase(), D = dialogs(a, []);
    if (!D.length && !/^Overlay picking/.test(a.name)) fails.push(`${a.name}: no Dialog`);
    for (const d of D) { const sh = (d.layers || [])[0], bd = sh && (sh.style.borders || []).find((x) => x.isEnabled); n++;
      const want = mode === 'dark' ? R.alpha : seed.palettes.prism.light.colours.rim.alpha;
      if (!bd || !near(bd.color.alpha, want, 0.004)) fails.push(`${a.name}: dialog rim ${bd && bd.color.alpha} want ${want} (R-26)`); }
  }
  console.log(`checked ${n} dialog rims over overlays`);
}
// R-60 (24A): accessible overlay boards (without blur / less transparency) — fill, 0.88 opacity, and opaque dialog.
{
  const acc = seed.overlays.accessible;
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^Overlay \/ [^/]+ \/ accessible \/ [^/]+ \/ [^/]+$/.test(a.name));
  const ownColour = (T, O) => {
    let c = T.colours.canvas.rgb.slice();
    const over = (r, a) => { c = c.map((v, i) => v * (1 - a) + r[i] * a); };
    if (O.dim) { const d = T.colours['mirage-fill']; over(d.rgb, d.alpha * O.dim); }
    if (O.fill) { const f = T.colours[O.fill]; over(f.rgb, f.alpha); }
    return c.map((v) => Math.round(v));
  };
  let n = 0;
  for (const a of boards) {
    const [, oname, , pal, mode] = a.name.split(' / ');
    const p = pal.toLowerCase(), m = mode.toLowerCase(), T = seed.palettes[p] && seed.palettes[p][m];
    const O = seed.explorations.overlays.find((o) => o.name === oname);
    if (!T || !O) { fails.push(`${a.name}: unknown palette/overlay`); continue; }
    n++;
    const ov = (a.layers || []).find((l) => l.name === `${O.name} without blur`);
    if (!ov || !ov.style) { fails.push(`${a.name}: missing ${O.name} without blur`); continue; }
    if ((ov.style.blurs || []).some((b) => b.isEnabled)) fails.push(`${a.name}: accessible overlay must not blur (R-60)`);
    const fills = (ov.style.fills || []).filter((f) => f.isEnabled);
    const layerOp = ov.style.contextSettings ? ov.style.contextSettings.opacity : 1;
    if (O.base === 'plastic') {
      if (!fills.some((f) => f.fillType === 1)) fails.push(`${a.name}: Sky accessible missing atmosphere`);
      if (!near(layerOp, acc.opacity, 0.004)) fails.push(`${a.name}: opacity ${layerOp} want ${acc.opacity} (R-60)`);
    } else {
      const f = fills.find((x) => x.fillType === 0), wantRgb = ownColour(T, O);
      if (!f) fails.push(`${a.name}: missing solid fill`);
      else {
        const gotRgb = toRgb(f.color), effOp = f.color.alpha * layerOp;
        if (gotRgb.some((v, i) => Math.abs(v - wantRgb[i]) > 1)) fails.push(`${a.name}: fill ${gotRgb} want ${wantRgb} (R-60)`);
        if (!near(effOp, acc.opacity, 0.004)) fails.push(`${a.name}: opacity ${effOp} want ${acc.opacity} (R-60)`);
      }
    }
    const dlg = (a.layers || []).find((l) => l.name === 'Dialog, opaque');
    if (!dlg || !dlg.style) { fails.push(`${a.name}: missing Dialog, opaque (R-60)`); continue; }
    const df = (dlg.style.fills || []).find((f) => f.fillType === 0 && f.isEnabled), surf = T.colours.surface;
    if (!df || toRgb(df.color).some((v, i) => Math.abs(v - surf.rgb[i]) > 1) || !near(df.color.alpha, surf.alpha, 0.004)) fails.push(`${a.name}: opaque dialog fill is not surface`);
    const db = (dlg.style.borders || []).find((b) => b.isEnabled), outl = T.colours.outline;
    if (!db || !near(db.thickness, 1, 0.01) || toRgb(db.color).some((v, i) => Math.abs(v - outl.rgb[i]) > 1) || !near(db.color.alpha, outl.alpha, 0.004)) fails.push(`${a.name}: opaque dialog border is not outline`);
    const wantSh = T.elevation.float.filter((l) => !l.inner);
    const gotSh = (dlg.style.shadows || []).filter((s) => s.isEnabled);
    if (gotSh.length !== wantSh.length || (dlg.style.innerShadows || []).some((s) => s.isEnabled)) fails.push(`${a.name}: opaque dialog shadows want ${wantSh.length} outer, 0 inner`);
  }
  if (boards.length !== seed.explorations.overlays.length * 2) fails.push(`accessible overlay boards: ${boards.length} want ${seed.explorations.overlays.length * 2}`);
  console.log(`checked ${n} accessible overlay boards (R-60)`);
}
// R-53 (2A): the rim's 3:1 itself, read from the pixels at every 4pt along each dark dialog's edge
if (JSON_ONLY) console.log('dark dialog rims over overlays (R-26, R-53): read from Sketch\'s pixels, left to a run with Sketch');
else { const r = checkDialogRim(FILE(), pages, seed, fails, process.env.TMPDIR); console.log(`checked ${r.dialogs} dark dialog rims over overlays at ${r.points} points along their edges, lowest ${r.lowest ? r.lowest.v.toFixed(2) + ':1' : 'none'} (R-26, R-53)`); }
// colour atmosphere below 100 (R-52, R-54): the guide page draws the rule, and the rule holds
{ const r = checkAtmosphere(pages, seed, fails, { file: JSON_ONLY ? null : FILE(), tmp: process.env.TMPDIR });
  if (JSON_ONLY) console.log('colour atmosphere depth (R-52): read from Sketch\'s pixels, left to a run with Sketch');
  console.log(`checked colour atmosphere: ${r.boards} boards, ${r.cells} cells below 100, ${r.colours} colours against the rule (${r.changed} changed), ${r.sky} dialogs over Sky; pressed depth kept at ${seed.colourAtmosphere.setting.min}, lowest ${r.depthLowest ? r.depthLowest.v.toFixed(2) : 'none'}; text over the faded ground, lowest ${r.textLowest ? r.textLowest.v.toFixed(2) + ':1' : 'none'} (R-54)`); }

// The elevation guide (Meridian, 4 December): six levels, deepest to highest, each specimen
// in its material's shared style and on the ground it may sit on.
{
  const order = [['Dipped', 'Haze dipped', 'Resin'], ['Flat', null, null], ['Content', 'Haze', 'Resin'], ['Raised', 'Haze raised', 'Frost'], ['Panel', 'Frost', null], ['Float', 'Resin', null]];
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^Elevation guide \/ /.test(a.name));
  if (boards.length !== 2) fails.push(`elevation guide: ${boards.length} boards want 2`);
  const styleOf = (l) => { for (const c of l.layers || []) { if (c.sharedStyleID) return (lsById.get(c.sharedStyleID) || {}).name; const r = styleOf(c); if (r) return r; } return null; };
  for (const a of boards) {
    const [, P, M] = a.name.split(' / ').map((x) => x.trim()), levels = (a.layers || []).filter((l) => /^Level \//.test(l.name));
    if (levels.map((l) => l.name.slice(8)).join() !== order.map((o) => o[0]).join()) { fails.push(`${a.name}: levels ${levels.map((l) => l.name.slice(8)).join()}`); continue; }
    levels.forEach((l, i) => { const [nm, mat, ground] = order[i];
      const sp = (l.layers || []).find((x) => /^Specimen \//.test(x.name)), gr = (l.layers || []).find((x) => /^Ground \//.test(x.name));
      if (!mat !== !sp || (sp && styleOf(sp) !== `Material/${mat}/${P}/${M}`)) fails.push(`${a.name} ${nm}: specimen ${sp && styleOf(sp)} want ${mat}`);
      if (!ground !== !gr || (gr && styleOf(gr) !== `Material/${ground}/${P}/${M}`)) fails.push(`${a.name} ${nm}: ground ${gr && styleOf(gr)} want ${ground}`); });
  }
  console.log(`checked ${boards.length} elevation guide boards`);
}

// Batch 1 (R-28): every catalogue state maps to a family, and the record holds the whole
// catalogue (284 components, their 1,008 states, 23 surfaces, 60 motion recipes in core 3.2.2).
{
  const fams = Object.keys(seed.stateFamilies.families); let n = 0;
  for (const c of seed.stateMap || []) for (const [st, fam] of Object.entries(c.states)) { n++; if (!fams.includes(fam)) fails.push(`state map: ${c.id} / ${st} is ${fam} (R-28)`); }
  const C = seed.catalogueCounts || {};
  if (!seed.components || C.components !== seed.components.length || n !== C.states + (C.addedStates || 0)) fails.push(`state map: ${n} states mapped, catalogue has ${C.states} and ${C.addedStates || 0} added`);
  // 19A (R-48): the pressed state added to four components, dipped. HP-1 (28 December 2026): hover added to
  // the components its families name, convex, and pressed to its three navigation entries, dipped. Nothing else added.
  { const P = seed.batch2Ruled && seed.batch2Ruled.seventh && seed.batch2Ruled.seventh.pressed, ids = P ? P.ids : [];
    const HP = seed.pointerStates || { hover: { families: {} }, pressed: { ids: [] } };
    const hov = Object.values(HP.hover.families).flatMap((f) => f.ids), want = { pressed: 'dipped', hover: 'convex' };
    if (new Set(hov).size !== hov.length) fails.push('HP-1: a component is in two hover families');
    for (const id of hov.concat(HP.pressed.ids, ids)) if (!seed.components.some((c) => c.id === id)) fails.push(`HP-1/19A: ${id} is not a component`);
    for (const c of seed.components) { const add = c.addedStates || [];
      const ruled = [].concat(ids.includes(c.id) ? [['pressed', '19A']] : [], hov.includes(c.id) ? [['hover', 'HP-1']] : [], HP.pressed.ids.includes(c.id) ? [['pressed', 'HP-1']] : []);
      for (const [st, by] of ruled) if (!add.includes(st)) fails.push(`${by}: ${c.id} has no added ${st} state`);
      for (const st of add) { if (!ruled.some((r) => r[0] === st)) fails.push(`added states: ${c.id} has ${st}, which no ruling gives it`);
        const mp = (seed.stateMap.find((q) => q.id === c.id) || { states: {} }).states[st]; if (mp !== want[st]) fails.push(`added states: ${c.id} / ${st} is ${mp}, want ${want[st]}`);
        if (c.states.filter((x) => x === st).length !== 1) fails.push(`added states: ${c.id} lists ${st} ${c.states.filter((x) => x === st).length} times`); } } }
  const inks = ['success', 'attention', 'danger', 'info', 'none'], SI = seed.stateFamilies.signalInk || {};
  for (const c of seed.stateMap || []) for (const [st, fam] of Object.entries(c.states)) if (fam === 'signal' && !inks.includes(SI[st])) fails.push(`state map: ${c.id} / ${st} has no signal ink`);
  console.log(`checked ${n} catalogue states mapped to families`);
}

// Batch 1, the states sheet (R-28, 9A, R-9): every family on four parts. The shell is the
// confirmed button by its own state names; the chip is Stone in a Resin frame; the field's
// well is dipped at rest (core's inset only in its comparison column); the row's Haze
// follows its family; focus cells carry the focus ring; quiet cells the disabled opacity.
{
  const COLS = ['rest', 'convex', 'dipped', 'selected', 'held', 'quiet', 'focus', 'lift', 'success', 'attention', 'danger', 'info'];
  const BTN = { rest: 'default', convex: 'hover', dipped: 'pressed', held: 'loading', quiet: 'disabled', focus: 'focus' };
  const rowMat = (c) => (c === 'convex' ? 'Haze raised' : (c === 'dipped' || c === 'selected') ? 'Haze dipped' : 'Haze');
  const styleName = (l) => l && l.sharedStyleID ? (lsById.get(l.sharedStyleID) || {}).name : null;
  const styleIn = (l) => { if (!l) return null; const s = styleName(l); if (s) return s; for (const c of l.layers || []) { const r = styleIn(c); if (r) return r; } return null; };
  const find = (l, re) => { for (const c of l.layers || []) { if (re.test(c.name)) return c; const r = find(c, re); if (r) return r; } return null; };
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^States sheet \/ /.test(a.name));
  if (boards.length !== 2) fails.push(`states sheet: ${boards.length} boards want 2`);
  let cells = 0;
  for (const a of boards) {
    const [, P, M] = a.name.split(' / ').map((x) => x.trim()), mat = (x) => `Material/${x}/${P}/${M}`;
    const parts = new Map((a.layers || []).filter((l) => l._class === 'group' && /^Part \/ \w+ \/ .+$/.test(l.name)).map((l) => [l.name.slice(7), l]));
    const want = ['Shell', 'Chip', 'Field', 'Row'].flatMap((pt) => COLS.map((c) => `${pt} / ${c}`)).concat(['Field / core inset']);
    for (const k of want) {
      const g = parts.get(k); if (!g) { fails.push(`${a.name}: no Part / ${k}`); continue; }
      cells++; const [pt, c] = k.split(' / '), quietOk = c !== 'quiet' || pt === 'Shell' || near(g.style.contextSettings ? g.style.contextSettings.opacity : 1, seed.control.states.disabled.opacity);
      if (!quietOk) fails.push(`${a.name} ${k}: opacity want ${seed.control.states.disabled.opacity}`);
      if (c === 'focus' && pt !== 'Shell' && !find(g, /^Focus core$/)) fails.push(`${a.name} ${k}: no focus ring`);
      if (pt === 'Shell') { const b = find(g, /^Button \//); if (BTN[c] ? !(b && b.name.toLowerCase().endsWith(' / ' + BTN[c])) : !!b) fails.push(`${a.name} ${k}: button ${b && b.name} want ${BTN[c] || 'none'}`); }
      if (pt === 'Chip' && c !== 'lift') { const s = find(g, /^Content \/ Stone$/); if (styleName(s) !== mat('Stone') || !find(g, /^Shell$/)) fails.push(`${a.name} ${k}: chip ${styleName(s)} want Stone in a Resin shell (R-9)`); }
      if (c === 'selected' && (pt === 'Chip' || pt === 'Row') && !find(g, /^Selected tint$/)) fails.push(`${a.name} ${k}: selected without its primary tint (R-31)`);
      if (pt === 'Field' && c !== 'lift' && c !== 'selected') { const w = styleIn(find(g, /^Well$/)), wm = c === 'core inset' ? 'Haze' : 'Haze dipped'; if (w !== mat(wm)) fails.push(`${a.name} ${k}: well ${w} want ${wm} (9A)`); }
      if (pt === 'Row') { const r = styleIn(find(g, /^Row \//)); if (r !== mat(rowMat(c))) fails.push(`${a.name} ${k}: row ${r} want ${rowMat(c)}`); }
      // lift is core's lifted item: the opaque surface with the float shadow, held level (drag-handle)
      if (pt === 'Row' && c === 'lift') {
        const L = find(g, /^Row \/ lifted/), sh = L && (L.layers || [])[0], T = seed.palettes[P.toLowerCase()][M.toLowerCase()];
        const fill = sh && (sh.style.fills || []).find((f) => f.isEnabled), outer = sh ? (sh.style.shadows || []).filter((x) => x.isEnabled) : [];
        const fl = expectedElevation(T, M.toLowerCase(), null), want = fl.filter((l) => !l.inner);
        const shadowOk = sh && want.length === outer.filter((x) => !x.isInnerShadow).length && want.every((l, i) => { const x = outer.filter((q) => !q.isInnerShadow)[i]; return near(x.offsetY, l.y, 0.01) && near(x.blurRadius, l.blur / (2 * SHADOW_SIGMA_PER_BLUR), 0.01); });
        if (!L || (g.rotation || 0) !== 0 || !fill || toRgb(fill.color).join() !== T.colours.surface.rgb.join() || !shadowOk) fails.push(`${a.name} ${k}: want core’s lifted item, level: the opaque surface with the float shadow`);
      }
      // held never looks disabled (R-6): a part that holds shows the ring and grows for it
      if (c === 'held' && pt !== 'Shell' && !find(g, /^Progress arc$/)) fails.push(`${a.name} ${k}: held without its ring`);
    }
  }
  console.log(`checked ${cells} states sheet cells`);
  // Batch 2, actions: every action component has a cell for every state core names, drawn
  // from its family: R-31's tint on selected-kin, the R-30 pair on signal states, the focus
  // ring on focus states, the button's pressed recipe on dipped, the disabled opacity on quiet.
  const AB = pages.flatMap((pg) => pg.layers).filter((x) => /^Actions \/ /.test(x.name)); let acells = 0;
  if (AB.length !== 2) fails.push(`actions: ${AB.length} boards want 2`);
  const famOf = (id, st) => (seed.stateMap.find((c) => c.id === id) || { states: {} }).states[st];
  for (const a of AB) {
    const [, P, M] = a.name.split(' / ').map((x) => x.trim()), T = seed.palettes[P.toLowerCase()][M.toLowerCase()];
    for (const c of seed.components.filter((x) => x.category === 'actions')) for (const st of c.states) {
      const g = (a.layers || []).find((l) => l.name === `Action / ${c.id} / ${st}`); if (!g) { fails.push(`${a.name}: no Action / ${c.id} / ${st}`); continue; }
      acells++; const fam = famOf(c.id, st), where = `${a.name} ${c.id}/${st}`;
      { let min = 1; (function w(l, prod) { if (!l.layers) return; const q = prod * (l.style && l.style.contextSettings ? l.style.contextSettings.opacity : 1); min = Math.min(min, q); l.layers.forEach((x) => w(x, q)); })(g, 1);
        if (min < seed.control.states.disabled.opacity - 0.001) fails.push(`${where}: dimmed to ${min.toFixed(2)}, below the disabled opacity (dimmed twice)`); }
      if (seed.selectedTint.states.includes(st) && !find(g, /^Selected tint$/)) fails.push(`${where}: no selected tint (R-31)`);
      if (fam === 'signal') { const ink = seed.stateFamilies.signalInk[st], pad = find(g, /^Pad$/), f = pad && (pad.style.fills || []).find((x) => x.isEnabled);
        if (!f || toRgb(f.color).join() !== T.colours[ink + '-surface'].rgb.join()) fails.push(`${where}: pad want ${ink}-surface (R-30)`); }
      if (fam === 'focus' && !find(g, /^Focus core$/)) fails.push(`${where}: no focus ring`);
      if (fam === 'dipped' && !find(g, /^Button \/ .* \/ Pressed$|^Dipped$|^Part \/ .* \/ pressed$/)) fails.push(`${where}: not dipped`);
      if (fam === 'quiet' && !(near((g.style.contextSettings || {}).opacity || 1, seed.control.states.disabled.opacity) || find(g, /^Button \/ .* \/ Disabled$|^Part \/ .* \/ disabled$/))) fails.push(`${where}: not quiet`);
    }
  }
  console.log(`checked ${acells} action cells`);
  // Batch 2, inputs and forms: every input component has a cell for every state core names,
  // and each family is checked by value, not by name: R-31's tint (role and alpha), the
  // dipped inner shadow (the confirmed recipe's first layer), the focus ring's colour and
  // width, the disabled opacity, the ring's size, the R-30 inks; 9A's dipped well at rest
  // (flat for read-only, B2-1); R-9/R-10 framing for every Haze and Stone; core's sizes.
  {
    const IB = pages.flatMap((pg) => pg.layers).filter((x) => /^Inputs \/ /.test(x.name)); let icells = 0, iframed = 0;
    const comps = seed.components.filter((x) => x.category === 'inputs'), BP = seed.stateProposals, IG = seed.inputGeometry, PRs = seed.control.states.loading.progress.size;
    const groups = new Set(IB.map((a) => a.name.split(' / ')[1]));
    if (!IB.length || IB.length !== groups.size * 2) fails.push(`inputs: ${IB.length} boards for ${groups.size} groups, want two modes each`);
    const tintOn = (id, st) => famOf(id, st) === 'dipped' && !BP.tintExempt.includes(id) && seed.selectedTint.states.concat(BP.tintAlso).includes(st); // R-31 is for selected-kin that dip; a name moved out of dipped (B2-1) takes no tint
    const marks = ['checkbox', 'radio', 'switch', 'checkbox-group', 'radio-group'];
    const walk = (l, ox, oy, out) => { for (const c of l.layers || []) { const r = { x: ox + c.frame.x, y: oy + c.frame.y, w: c.frame.width, h: c.frame.height }; out.push({ l: c, r }); if (c.layers) walk(c, r.x, r.y, out); } return out; };
    const fillsOf = (l) => ((l.style && l.style.fills) || []).filter((f) => f.isEnabled);
    const bordersOf = (l) => ((l.style && l.style.borders) || []).filter((f) => f.isEnabled);
    const sameRgb = (c, rgb) => c && toRgb(c).every((v, k) => Math.abs(v - rgb[k]) <= 1);
    const matOf = (l) => { const s = styleName(l); const mm = s && /^Material\/([^/]+)\//.exec(s); return mm ? mm[1] : null; };
    const inside = (a, b) => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;
    // Dimming: the product of group opacities down each chain never falls below the disabled
    // opacity (a part dimmed twice reads near 30%); a quiet cell reaches it.
    const DIS = seed.control.states.disabled.opacity;
    const dimOk = (g, fam, where) => { let min = 1, hit = false;
      (function w(l, prod) { const o = l.style && l.style.contextSettings ? l.style.contextSettings.opacity : 1, q = prod * (l.layers ? o : 1);
        if (l.name === 'Part-way') return; /* R-36: a frame of a movement, at its keyframe's opacity */ if (l.layers) { min = Math.min(min, q); if (near(q, DIS, 0.001)) hit = true; (l.layers || []).forEach((c) => w(c, q)); } })(g, 1);
      if (min < DIS - 0.001) fails.push(`${where}: dimmed to ${min.toFixed(2)}, below the disabled ${DIS} (dimmed twice)`);
      if (fam === 'quiet' && !hit) fails.push(`${where}: not at the disabled opacity`); };
    // One cell, checked by value against palette T in mode M (also used by the all-palettes sheet).
    // HP-1: a hovered swatch keeps its colour clear: a Raise shape under it carries the raised Haze's shadows
    const HPS = { swatches: ['color-swatch', 'color-swatch-picker'], links: (((seed.pointerStates || {}).hover || { families: {} }).families.links || { ids: [] }).ids };
    const swatchRaised = (l, id) => HPS.swatches.includes(id) && l.name === 'Raise' && ((l.style && l.style.shadows) || []).some((s) => s.isEnabled && !s.isInnerShadow);
    const cellOk = (g, c, st, T, M, where) => {
        const r0 = seed.dipped.recipe[M][0], r0rgb = expectedRgb(T, r0);
        const dipped = (l) => ((l.style && l.style.shadows) || []).some((s) => s.isEnabled && s.isInnerShadow && near(s.offsetY, r0.y, 0.01) && near(s.blurRadius, r0.blur, 0.01) && sameRgb(s.color, r0rgb) && (near(s.color.alpha, pickMode(r0.alpha, M), 0.01) || near(s.color.alpha, Math.min(1, pickMode(r0.alpha, M) * k9T(T, M)), 0.01))); // 1A: Graphite and Fog dark at 1.6
        const fam = famOf(c.id, st), all = walk(g, 0, 0, []), named = (re) => all.filter((x) => re.test(x.l.name));
        dimOk(g, fam, where);
        if (c.category !== 'inputs') { // an action: the family's evidence only
          if (fam === 'dipped' && !all.some((x) => dipped(x.l))) fails.push(`${where}: not dipped`);
          if (fam === 'convex' && !named(/^Face$/).length) fails.push(`${where}: not convex`);
          if (fam === 'held' && !named(/^Progress arc$/).some((x) => near(x.r.w, PRs, 0.01))) fails.push(`${where}: held without its ring`);
          if (tintOn(c.id, st)) { const t = named(/^Selected tint$/).map((x) => fillsOf(x.l)[0]); if (!t.length || !t.every((f) => f && sameRgb(f.color, T.colours[seed.selectedTint.role].rgb))) fails.push(`${where}: R-31 tint not this palette's ${seed.selectedTint.role}`); }
          return;
        }
        if (tintOn(c.id, st)) { const t = named(/^Selected tint$/).map((x) => fillsOf(x.l)[0]); if (!t.length || !t.every((f) => f && sameRgb(f.color, T.colours[seed.selectedTint.role].rgb) && near(f.color.alpha, seed.selectedTint.alpha[M], 0.01))) fails.push(`${where}: R-31 tint missing or not ${seed.selectedTint.role} at ${seed.selectedTint.alpha[M]}`); }
        if (fam === 'dipped' && BP.tintExempt.includes(c.id) && !named(/^Selection ring$/).length) fails.push(`${where}: a selected swatch takes core's ring`);
        if (fam === 'dipped' && marks.includes(c.id) && !named(/^Mark/).length) fails.push(`${where}: the mark carries the state (Q4)`);
        if (fam === 'dipped' && !marks.includes(c.id) && !all.some((x) => x.l.name !== 'Well' && (dipped(x.l) || /^(Haze|Stone) dipped$/.test(matOf(x.l) || '')))) fails.push(`${where}: not dipped (no dipped inner shadow outside the resting well)`);
        if (fam === 'convex' && !all.some((x) => (x.l.name === 'Face' && fillsOf(x.l)[0] && fillsOf(x.l)[0].gradient && fillsOf(x.l)[0].gradient.stops.length === seed.control.states.hover.face[M].stops.length) || matOf(x.l) === 'Haze raised' || swatchRaised(x.l, c.id))) fails.push(`${where}: not convex (no hover face or raised Haze)`);
        if (fam === 'convex' && HPS.swatches.includes(c.id) && named(/^Face$/).length) fails.push(`${where}: a hovered swatch is raised, with no face over its colour (HP-1)`);
        if (fam === 'focus') { const f = named(/^Focus core$/); if (!f.length || !f.every((x) => { const b = bordersOf(x.l)[0]; return b && sameRgb(b.color, T.colours['focus-core'].rgb) && near(b.thickness, seed.focus.coreWidth, 0.01); })) fails.push(`${where}: no focus ring in focus-core at ${seed.focus.coreWidth}pt`); }
        if (fam === 'held' && !named(/^Progress arc$/).some((x) => near(x.r.w, PRs, 0.01))) fails.push(`${where}: held without its ${PRs}pt ring (R-6)`);
        if (fam === 'signal') { const ink = seed.stateFamilies.signalInk[st], rgbs = ink === 'none' ? ['surface-alt', 'muted', 'text'].map((k) => T.colours[k].rgb) : [T.colours[ink + '-ink'].rgb, T.colours[ink + '-surface'].rgb]; // a neutral signal (core: none) is drawn in the neutral pair
          const wells = named(/^Well$/).map((x) => x.l.layers ? x.l.layers[0] : x.l);
          const ok = wells.length && c.surface.includes('field') && !['form-field', 'fieldset'].includes(c.id) ? wells.every((w) => { const b = bordersOf(w)[0]; return b && sameRgb(b.color, rgbs[0]); })
            : all.some((x) => fillsOf(x.l).concat(bordersOf(x.l)).some((f) => f.color && rgbs.some((rgb) => sameRgb(f.color, rgb))));
          if (!ok) fails.push(`${where}: no ${ink} ink (R-30)`); }
        // 9A: the part that takes input is a dipped well at rest; read-only is flat (B2-1)
        const calendar = ['date-picker', 'date-range-picker'].includes(c.id); // drawn as the calendar surface; their field trigger is date-input's
        if (!calendar && (c.surface.includes('field') || marks.includes(c.id))) { // every state: the well stays dipped; flat only when read-only
          const w = named(/^Well$/), want = st === 'read-only' ? 'Haze' : 'Haze dipped';
          if (!w.length || !w.every((x) => matOf(x.l.layers ? x.l.layers[0] : x.l) === want)) fails.push(`${where}: well ${w.map((x) => matOf(x.l.layers ? x.l.layers[0] : x.l)).join(',') || 'none'} want ${want} (9A)`);
        }
        // R-9, R-10: every Haze and Stone sits inside a Resin (or a shell), or raised on a Frost frame; never on Plastic
        const conts = all.map((x, i) => ({ x, i })).filter((q) => q.x.l.name === 'Shell' || ['Resin', 'Frost'].includes(matOf(q.x.l)));
        all.forEach((x, i) => { const mt = matOf(x.l); if (!mt || !/^(Haze|Stone)/.test(mt)) return; iframed++;
          const hold = conts.filter((q) => q.i < i && inside(x.r, q.x.r)).sort((p1, p2) => p1.x.r.w * p1.x.r.h - p2.x.r.w * p2.x.r.h)[0];
          if (!hold) fails.push(`${where}: ${mt} on Plastic (R-10)`);
          else if (matOf(hold.x.l) === 'Frost' && !/^(Haze raised|Stone)$/.test(mt)) fails.push(`${where}: ${mt} directly on Frost (R-9: raised Haze on a Frost frame)`); });
        // core's sizes (record.inputGeometry)
        const shell = named(/^Shell$/)[0];
        const size = { checkbox: [IG.checkbox.box, IG.checkbox.box], radio: [IG.checkbox.box, IG.checkbox.box], switch: [IG.switch.w, IG.switch.h], chip: [null, IG.chip.h], slider: [IG.slider.thumb, IG.slider.thumb] }[c.id];
        if (size && (!shell || (size[0] && !near(shell.r.w, size[0], 0.01)) || !near(shell.r.h, size[1], 0.01))) fails.push(`${where}: shell ${shell ? shell.r.w + '×' + shell.r.h : 'none'} want ${size.join('×')} (core geometry)`);
        if (c.id === 'slider') { const w = named(/^Well$/)[0]; if (!w || !near(w.r.h, IG.slider.track, 0.01)) fails.push(`${where}: track ${w && w.r.h} want ${IG.slider.track}`); }
        if (/^(dropzone|upload-zone)$/.test(c.id) && !(shell && shell.r.h >= IG.dropzone.minH)) fails.push(`${where}: under core's ${IG.dropzone.minH}pt minimum`);
    };
    for (const a of IB) {
      const parts = a.name.split(' / '), M = parts[3].toLowerCase(), P = parts[2].toLowerCase(), T = seed.palettes[P][M];
      for (const c of comps.filter((x) => (a.layers || []).some((l) => l.name.startsWith(`Input / ${x.id} /`)))) for (const st of c.states) {
        const g = (a.layers || []).find((l) => l.name === `Input / ${c.id} / ${st}`);
        if (!g) { fails.push(`${a.name}: no Input / ${c.id} / ${st}`); continue; }
        icells++; cellOk(g, c, st, T, M, `${a.name} ${c.id}/${st}`);
      }
    }
    // Batch 3: navigation, overlay components and feedback. Every component has a cell for
    // every state core names, in both modes, and each family is checked by value: the R-31
    // tint, the dipped inner shadow or dipped Haze, the hover face or raised Haze, the focus
    // ring, the ring / still segment / bone of a held state, the R-30 colours, the lifted
    // surface. R-9/R-10 framing for every Haze and Stone. Overlays use the record’s default
    // Mirage option, in exactly the states the record names (R-17), and no Frost sits in a
    // cell drawn on the option built from Frost (R-21). Core’s sizes where core gives them.
    const B4CATS = [['Data display', 'data-display'], ['Typography', 'typography'], ['Layout', 'layout'], ['Utility', 'utility'], ['Charts', 'charts'], ['Media', 'media'], ['Commerce', 'commerce'], ['Blocks', 'blocks'], ['Screens', 'screens']]; // batches 4 to 6 (20A)
    const B3 = seed.batch3, G3 = B3.geometry, B3CATS = [['Navigation', 'navigation'], ['Overlay components', 'overlays'], ['Feedback', 'feedback']].concat(B4CATS); // batch 4 (20A) is checked by the same families
    const DEFO = seed.explorations.overlays.find((O) => O.base === seed.overlays.picking.default).name, FROSTO = seed.explorations.overlays.find((O) => O.base === 'frost').name;
    const tint3 = (id, st) => famOf(id, st) === 'dipped' && (seed.selectedTint.states.includes(st) || (B3.tintFor[id] || []).includes(st));
    let b3cells = 0, b3framed = 0, b3mirage = 0;
    const HPL = (((seed.pointerStates || {}).hover || { families: {} }).families.links || { ids: [] }).ids; // HP-1: a link's hover is its 2pt underline
    const cell3 = (g, c, st, T, M, where, P) => {
      const fam = famOf(c.id, st), all = walk(g, 0, 0, []), named = (re) => all.filter((x) => re.test(x.l.name));
      const r0 = seed.dipped.recipe[M][0], r0rgb = expectedRgb(T, r0);
      const dipped = (l) => ((l.style && l.style.shadows) || []).some((s) => s.isEnabled && s.isInnerShadow && near(s.offsetY, r0.y, 0.01) && near(s.blurRadius, r0.blur, 0.01) && sameRgb(s.color, r0rgb) && (near(s.color.alpha, pickMode(r0.alpha, M), 0.01) || near(s.color.alpha, Math.min(1, pickMode(r0.alpha, M) * k9T(T, M)), 0.01))); // 1A: Graphite and Fog dark at 1.6
      if (!all.length) fails.push(`${where}: empty cell`);
      dimOk(g, fam, where);
      if (tint3(c.id, st)) { const t = named(/^Selected tint$/).map((x) => fillsOf(x.l)[0]); if (!t.length || !t.every((f) => f && sameRgb(f.color, T.colours[seed.selectedTint.role].rgb) && near(f.color.alpha, seed.selectedTint.alpha[M], 0.01))) fails.push(`${where}: R-31 tint missing or not ${seed.selectedTint.role} at ${seed.selectedTint.alpha[M]}`); }
      if (fam === 'dipped' && !all.some((x) => dipped(x.l) || /^(Haze|Stone) dipped$/.test(matOf(x.l) || ''))) fails.push(`${where}: not dipped`);
      if (fam === 'convex') { const ok = c.id === 'anchor' || HPL.includes(c.id) ? named(/^Underline$/).some((x) => near(x.r.h, 2, 0.01))
        : all.some((x) => (x.l.name === 'Face' && fillsOf(x.l)[0] && fillsOf(x.l)[0].gradient && fillsOf(x.l)[0].gradient.stops.length === seed.control.states.hover.face[M].stops.length) || matOf(x.l) === 'Haze raised');
        if (!ok) fails.push(`${where}: not convex (no hover face, raised Haze or thicker underline)`); }
      if (c.id === 'stepper') { // R-35: a completed step is raised (hover's face, at rest); no other step is
        const faceIn = (n) => { const sp = (g.layers || []).find((l) => l.name === 'Step / ' + n); return !!sp && walk(sp, 0, 0, []).some((x) => x.l.name === 'Face' && fillsOf(x.l)[0] && fillsOf(x.l)[0].gradient && fillsOf(x.l)[0].gradient.stops.length === seed.control.states.hover.face[M].stops.length); };
        const want = [true, st === 'complete' || st === 'hover', false] /* HP-1: the hovered step takes the same face */, got = [1, 2, 3].map(faceIn);
        if (got.some((v, k) => v !== want[k])) fails.push(`${where}: raised steps ${got.map((v) => (v ? 'up' : 'flat')).join(',')}, want ${want.map((v) => (v ? 'up' : 'flat')).join(',')} (R-35: completed is raised)`);
        if ((fam === 'raised') !== (st === 'complete')) fails.push(`${where}: family ${fam} (R-35: only complete is raised)`); }
      { // R-36: a movement state with a core recipe is drawn again part-way; no other cell is
        const PW = B3.partWay, rid = PW.recipes[c.id + '/' + st], pw = (g.layers || []).filter((l) => l.name === 'Part-way');
        if (!rid && pw.length) fails.push(`${where}: a part-way frame where the record names no recipe`);
        if (rid) { const rc = seed.motion.recipes.find((r) => r.id === rid), n = rc.keyframes.length, leaving = st === 'closing' || st === 'leaving', ka = rc.keyframes[leaving ? n - 2 : 0], kb = rc.keyframes[leaving ? n - 1 : 1], q = PW.fraction, mix = (u, v) => u + (v - u) * q;
          const opA = ka.opacity == null ? 1 : ka.opacity, opB = kb.opacity == null ? 1 : kb.opacity, sc = (k) => { const mt = /scale\(([^,]+),([^)]+)\)/.exec(k.transform || ''); return mt ? [parseFloat(mt[1]), parseFloat(mt[2])] : null; }, cl = (k) => { const mt = /inset\(([\d.]+)% ([\d.]+)% round ([\d.]+)px\)/.exec(k.clipPath || ''); return mt ? mt.slice(1).map(parseFloat) : null; };
          if (pw.length !== 1) fails.push(`${where}: ${pw.length} part-way frames, want one (R-36)`);
          else { const G = pw[0], o = G.style.contextSettings ? G.style.contextSettings.opacity : 1, inner = walk(G, 0, 0, []), fr = inner.find((x) => matOf(x.l) === 'Frost'), set = all.find((x) => matOf(x.l) === 'Frost');
            if (!near(o, mix(opA, opB), 0.005)) fails.push(`${where}: part-way opacity ${o} want ${mix(opA, opB)} (${rid})`);
            if (!fr || !set) fails.push(`${where}: part-way frame has no panel`);
            else { const sa = sc(ka), sb = sc(kb), ca = cl(ka), cb = cl(kb);
              if (sa && sb && (!near(fr.r.w / set.r.w, mix(sa[0], sb[0]), 0.002) || !near(fr.r.h / set.r.h, mix(sa[1], sb[1]), 0.002))) fails.push(`${where}: part-way panel ${(fr.r.w / set.r.w).toFixed(3)}×${(fr.r.h / set.r.h).toFixed(3)} want ${mix(sa[0], sb[0])}×${mix(sa[1], sb[1])} (${rid})`);
              if (ca && cb) { const mk = inner.find((x) => x.l.name === 'Clip' && x.l.hasClippingMask), t = mix(ca[0], cb[0]), r = mix(ca[1], cb[1]);
                if (!mk || !near(mk.r.w / fr.r.w, 1 - 2 * r / 100, 0.002) || !near(mk.r.h / fr.r.h, 1 - 2 * t / 100, 0.002) || !near(mk.l.points[0].cornerRadius, mix(ca[2], cb[2]), 0.01)) fails.push(`${where}: part-way clip is not ${t}% by ${r}% round ${mix(ca[2], cb[2])} (${rid})`); } } }
          if (!named(/^Part-way note$/).some((x) => (x.l.attributedString ? x.l.attributedString.string : '').includes(rid))) fails.push(`${where}: no part-way note naming ${rid}`); } }
      if (fam === 'focus') { const f = named(/^Focus core$/); if (!f.length || !f.every((x) => { const b = bordersOf(x.l)[0]; return b && sameRgb(b.color, T.colours['focus-core'].rgb) && near(b.thickness, seed.focus.coreWidth, 0.01); })) fails.push(`${where}: no focus ring in focus-core at ${seed.focus.coreWidth}pt`); }
      if (fam === 'held') { const seg = named(/^Bar segment$/)[0], well = named(/^Well$/)[0], S = seed.progressBar.stillSegment;
        if (c.id === 'progress') { if (!seg || !well || !near(seg.r.w, Math.round(S.width * well.r.w), 0.5) || !near(seg.r.x + seg.r.w / 2, well.r.x + S.centre * well.r.w, 1)) fails.push(`${where}: held bar is not the still segment (R-13)`); }
        else if (!named(/^(Progress arc|Bone)$/).length) fails.push(`${where}: held without a ring or a bone`); }
      if (fam === 'signal') { const ink = seed.stateFamilies.signalInk[st], rgbs = ink === 'none' ? ['surface-alt', 'muted', 'text'].map((k) => T.colours[k].rgb) : [T.colours[ink + '-ink'].rgb, T.colours[ink + '-surface'].rgb]; // a neutral signal (core: none) is drawn in the neutral pair
        if (!all.some((x) => fillsOf(x.l).concat(bordersOf(x.l)).some((f) => f.color && rgbs.some((rgb) => sameRgb(f.color, rgb))))) fails.push(`${where}: no ${ink} colour (R-30)`); }
      if (fam === 'lift') { const w = all.find((x) => /lifted/.test(x.l.name)), sh = w && w.l.layers && w.l.layers[0], f = sh && fillsOf(sh)[0];
        if (!f || !sameRgb(f.color, T.colours.surface.rgb) || ((sh.style.shadows || []).filter((s) => s.isEnabled && !s.isInnerShadow).length !== T.elevation.float.filter((e) => !e.inner).length)) fails.push(`${where}: lifted part is not the opaque surface with the float shadow`); }
      // R-9, R-10
      const conts = all.map((x, i) => ({ x, i })).filter((q) => q.x.l.name === 'Shell' || ['Resin', 'Frost'].includes(matOf(q.x.l)) || /^Stage \//.test(q.x.l.name)); // a Stage: media under a caption cue (call 49)
      all.forEach((x, i) => { const mt = matOf(x.l); if (!mt || !/^(Haze|Stone)/.test(mt)) return; b3framed++;
        const hold = conts.filter((q) => q.i < i && inside(x.r, q.x.r)).sort((p1, p2) => p1.x.r.w * p1.x.r.h - p2.x.r.w * p2.x.r.h)[0];
        if (!hold) fails.push(`${where}: ${mt} on Plastic (R-10)`);
        else if (matOf(hold.x.l) === 'Frost' && !/^(Haze raised|Stone)$/.test(mt)) fails.push(`${where}: ${mt} directly on Frost (R-9: raised Haze on a Frost frame)`); });
      // Mirage: the default option, where the record says, and nowhere else (R-17); no Frost on the Frost-built option (R-21)
      const ov = all.map((x) => styleName(x.l)).filter((s) => s && /^Overlay\//.test(s)), wantOv = (B3.mirageOn[c.id] || []).includes(st);
      b3mirage += ov.length;
      if (wantOv && (ov.length !== 1 || ov[0] !== `Overlay/${DEFO}/${P}/${cap(M)}`)) fails.push(`${where}: Mirage ${ov.join(', ') || 'none'}, want one Overlay/${DEFO}/${P}/${cap(M)} (R-17)`);
      if (!wantOv && ov.length) fails.push(`${where}: a Mirage layer where the record names none`);
      if (ov.some((s) => s.startsWith(`Overlay/${FROSTO}/`)) && all.some((x) => matOf(x.l) === 'Frost')) fails.push(`${where}: a Frost panel on ${FROSTO} (R-21)`);
      // core’s sizes
      const shells = named(/^Shell$/);
      if (['burger', 'pagination'].includes(c.id) && (!shells.length || !shells.every((x) => near(x.r.w, G3.target, 0.01) && near(x.r.h, G3.target, 0.01)))) fails.push(`${where}: targets are not ${G3.target}pt (core)`);
      if (c.id === 'nav-link' && shells.length && !shells.every((x) => near(x.r.h, G3.target, 0.01))) fails.push(`${where}: entry is not ${G3.target}pt (core)`);
      if (c.id === 'progress' && !named(/^Well$/).every((x) => near(x.r.h, G3.progressTrack, 0.01))) fails.push(`${where}: track is not ${G3.progressTrack}pt (core)`);
      if (c.id === 'stepper' && !named(/^Connector$/).every((x) => near(x.r.h, G3.connector, 0.01))) fails.push(`${where}: connector is not ${G3.connector}pt (core)`);
      if (!named(/^Arrow$/).every((x) => near(x.l.frame.width, G3.overlayArrow.size, 0.01) && near(x.l.frame.height, G3.overlayArrow.size, 0.01))) fails.push(`${where}: overlay arrow is not ${G3.overlayArrow.size}pt (core)`);
      if (c.id === 'tooltip' && st === 'visible') { const fr = all.find((x) => matOf(x.l) === 'Frost'), rad = fr && fr.l.points && fr.l.points[0].cornerRadius; if (!fr || !near(rad, G3.tooltipRadius, 0.01)) fails.push(`${where}: tooltip radius ${rad} want ${G3.tooltipRadius} (core)`); }
    };
    for (const [title, key] of B3CATS) {
      const comps3 = seed.components.filter((x) => x.category === key);
      for (const Mn of ['Light', 'Dark']) {
        const a = pages.flatMap((pg) => pg.layers).find((x) => x.name === `${title} / Prism / ${Mn}`), M = Mn.toLowerCase(), T = seed.palettes.prism[M];
        if (!a) { fails.push(`batch 3: no board ${title} / Prism / ${Mn}`); continue; }
        for (const c of comps3) for (const st of c.states) {
          const g = (a.layers || []).find((l) => l.name === `Comp / ${c.id} / ${st}`);
          if (!g) { fails.push(`${a.name}: no Comp / ${c.id} / ${st}`); continue; }
          b3cells++; cell3(g, c, st, T, M, `${a.name} ${c.id}/${st}`, 'Prism');
        }
      }
    }
    for (const key of Object.keys(B3.partWay.none)) { const [cid, st] = key.split('/'), comp = seed.components.find((x) => x.id === cid), title = B3CATS.find((q) => q[1] === comp.category)[0];
      for (const Mn of ['Light', 'Dark']) { const a = pages.flatMap((pg) => pg.layers).find((x) => x.name === `${title} / Prism / ${Mn}`); if (!a) continue;
        const g = (a.layers || []).find((l) => l.name === `Comp / ${cid} / ${st}`), txt = (l) => (l.attributedString ? l.attributedString.string : '');
        const said = (a.layers || []).some((l) => l.name === `No recipe / ${cid} / ${st}`) || (g && walk(g, 0, 0, []).some((x) => x.l.name === 'Transition note' && /no recipe/.test(txt(x.l))));
        if (!said) fails.push(`${a.name} ${key}: a movement with no core recipe is not named as one (R-36)`); } }
    { const want3 = seed.components.filter((x) => B3CATS.some((q) => q[1] === x.category)).reduce((n, c) => n + c.states.length, 0) * 2;
      if (b3cells !== want3) fails.push(`batch 3: ${b3cells} cells, want ${want3} (every state in both modes)`); }
    console.log(`checked ${b3cells} navigation, overlay, feedback and batch 4 to 6 cells`);
    // 21A: a passive completion is drawn twice: today's drawing (no raised face) and, beside it,
    // a raised drawing named Raised (21A) / id / state carrying hover's face on the completed parts.
    { let n21 = 0; const hoverStops = (M) => seed.control.states.hover.face[M].stops.length;
      for (const [title, cid, st] of [['Data display', 'timeline', 'complete'], ['Typography', 'prose-list', 'checked'], ['Commerce', 'checkout-steps', 'complete'], ['Blocks', 'onboarding-block', 'complete']]) for (const Mn of ['Light', 'Dark']) {
        const a = pages.flatMap((pg) => pg.layers).find((x) => x.name === `${title} / Prism / ${Mn}`); if (!a) continue;
        const faces = (l) => walk(l, 0, 0, []).filter((x) => x.l.name === 'Face' && fillsOf(x.l)[0] && fillsOf(x.l)[0].gradient && fillsOf(x.l)[0].gradient.stops.length === hoverStops(Mn.toLowerCase())).length;
        const R = (a.layers || []).find((l) => l.name === `Raised (21A) / ${cid} / ${st}`), today = (a.layers || []).find((l) => l.name === `Comp / ${cid} / ${st}`);
        if (!R) { fails.push(`${a.name}: no Raised (21A) / ${cid} / ${st}`); continue; }
        if (faces(R) < 2) fails.push(`${a.name}: Raised (21A) / ${cid} / ${st} carries ${faces(R)} raised face(s), want the completed parts raised`);
        if (today && faces(today)) fails.push(`${a.name} ${cid}: today's drawing carries ${faces(today)} raised face(s) (21A keeps it as today)`);
        n21++; }
      console.log(`checked ${n21} passive-raise drawings (21A)`); }
    // Batch 7 (20A): the 23 surfaces. Every surface the record lists and every variant it names is
    // drawn on the Surfaces page in both modes, as a group Surface / id / variant holding something;
    // every Haze and Stone in it is framed (R-9, R-10), a Stage counting for a caption cue (call 49).
    { let ns = 0, nf = 0;
      for (const Mn of ['Light', 'Dark']) { const a = pages.flatMap((pg) => pg.layers).find((x) => x.name === `Surfaces / Prism / ${Mn}`);
        if (!a) { fails.push(`batch 7: no board Surfaces / Prism / ${Mn}`); continue; }
        for (const S of seed.surfaces.list) for (const v of [''].concat(S.also || [])) { const nm = `Surface / ${S.id} / ${v || 'base'}`, g = (a.layers || []).find((l) => l.name === nm);
          if (!g || !walk(g, 0, 0, []).length) { fails.push(`${a.name}: no ${nm}`); continue; } ns++;
          const all = walk(g, 0, 0, []), conts = all.map((x, i) => ({ x, i })).filter((q) => q.x.l.name === 'Shell' || ['Resin', 'Frost'].includes(matOf(q.x.l)) || /^Stage \//.test(q.x.l.name));
          all.forEach((x, i) => { const mt = matOf(x.l); if (!mt || !/^(Haze|Stone)/.test(mt)) return; nf++;
            const hold = conts.filter((q) => q.i < i && inside(x.r, q.x.r)).sort((p1, p2) => p1.x.r.w * p1.x.r.h - p2.x.r.w * p2.x.r.h)[0];
            if (!hold) fails.push(`${a.name} ${nm}: ${mt} on Plastic (R-10)`);
            else if (matOf(hold.x.l) === 'Frost' && !/^(Haze raised|Stone)$/.test(mt)) fails.push(`${a.name} ${nm}: ${mt} directly on Frost (R-9)`); }); } }
      const want = seed.surfaces.list.reduce((n, S) => n + 1 + (S.also || []).length, 0) * 2;
      if (ns !== want) fails.push(`batch 7: ${ns} surface cells, want ${want} (every surface and variant in both modes)`);
      console.log(`checked ${ns} surface cells and ${nf} framed Haze and Stone layers (batch 7)`); }
    // The all-palettes sheets (5A for every category): each palette on its own Plastic, every
    // interactive action and input in the first state of each family it names (rest, convex,
    // dipped, held), each cell checked against that palette's values.
    const FAMS = ['rest', 'convex', 'dipped', 'held']; let pcells = 0;
    const APCATS = ['Actions', 'Inputs'].concat(B3CATS.filter((q) => seed.stateMap.some((x) => x.category === q[1] && FAMS.slice(1).some((f) => Object.values(x.states).includes(f)))).map((q) => q[0]));
    const APB = pages.flatMap((pg) => pg.layers).filter((x) => x.name.startsWith('All palettes / ') && APCATS.includes(x.name.split(' / ')[1]));
    if (APB.length !== APCATS.length * 2) fails.push(`all-palettes sheets: ${APB.length} boards, want ${APCATS.length} categories in two modes (5A: every category)`);
    for (const a of APB) {
      const [, cat, Mn] = a.name.split(' / '), M = Mn.toLowerCase(), b3 = B3CATS.find((q) => q[0] === cat), pre = b3 ? 'Comp' : cat === 'Actions' ? 'Action' : 'Input', catKey = b3 ? b3[1] : cat.toLowerCase();
      const rows = seed.stateMap.filter((x) => x.category === catKey).map((x) => ({ c: seed.components.find((y) => y.id === x.id), picks: FAMS.map((f) => { const all = Object.keys(x.states).filter((k) => x.states[k] === f), add = (seed.components.find((y) => y.id === x.id) || {}).addedStates || []; return all.find((k) => !add.includes(k)) || all[0] || null; }) /* HP-1: an added state only where the catalogue names none of the family */ })).filter((r) => r.picks.slice(1).some(Boolean));
      for (const P of Object.keys(seed.palettes)) {
        const pg = (a.layers || []).find((l) => l.name === 'Palette / ' + P[0].toUpperCase() + P.slice(1)), T = seed.palettes[P][M];
        if (!pg) { fails.push(`${a.name}: no Palette / ${P}`); continue; }
        if (!walk(pg, 0, 0, []).some((x) => matOf(x.l) === 'Plastic' && styleName(x.l) === `Material/Plastic/${P[0].toUpperCase() + P.slice(1)}/${Mn}`)) fails.push(`${a.name} ${P}: not on its own Plastic`);
        for (const r of rows) for (const st of r.picks.filter(Boolean)) {
          const g = (pg.layers || []).find((l) => l.name === `${pre} / ${r.c.id} / ${st}`);
          if (!g) { fails.push(`${a.name} ${P}: no ${pre} / ${r.c.id} / ${st}`); continue; }
          pcells++; if (b3) cell3(g, r.c, st, T, M, `${a.name} ${P} ${r.c.id}/${st}`, P[0].toUpperCase() + P.slice(1)); else cellOk(g, r.c, st, T, M, `${a.name} ${P} ${r.c.id}/${st}`);
        }
      }
    }
    console.log(`checked ${pcells} all-palettes cells, ${b3framed} framed Haze and Stone and ${b3mirage} Mirage layers in batch 3`);
    const want = comps.reduce((n, c) => n + c.states.length, 0) * 2;
    if (icells !== want) fails.push(`inputs: ${icells} cells, want ${want} (every state in both modes)`);
    // contrast: the mark on the tint (non-text, 3:1) and signal ink bare on the ground (text, 4.5:1), every palette
    const lum = (rgb) => { const v = rgb.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    for (const [pn, PP] of Object.entries(seed.palettes)) for (const mo of ['light', 'dark']) { const C = PP[mo].colours;
      const over = (top, al, bot) => top.map((v, i) => Math.round(v * al + bot[i] * (1 - al)));
      const drawn = over(C[seed.selectedTint.role].rgb, seed.selectedTint.alpha[mo], over(C['haze-fill'].rgb, C['haze-fill'].alpha, over(C['resin-fill'].rgb, C['resin-fill'].alpha, C.canvas.rgb)));
      if (cr(C[BP.markInk].rgb, drawn) < 4.5) fails.push(`${pn} ${mo}: ${BP.markInk} on the drawn tint ${cr(C[BP.markInk].rgb, drawn).toFixed(2)}:1, under 4.5:1 (labels use it too)`);
      for (const s of ['success', 'attention', 'danger', 'info']) if (cr(C[s + '-ink'].rgb, C.canvas.rgb) < 4.5) fails.push(`${pn} ${mo}: ${s}-ink on canvas under 4.5:1 (helper text)`); }
    console.log(`checked ${icells} input cells and ${iframed} framed Haze and Stone`);
  }
  // The dark-mode rule for Content (R-29): every outer shade below a reading surface is darker than the surface.
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  for (const [pn, P] of Object.entries(seed.palettes)) { const T = P.dark, sl = lum(T.colours.surface.rgb);
    for (const l of T.elevation.content.filter((x) => !x.inner)) if (lum(l.colour.rgb) >= sl) fails.push(`${pn} dark: content shade ${l.colour.sketch} is lighter than the surface (dark-mode rule, R-29)`); }
}
console.log(`checked ${counts.studies || 0} Study boards for Mirage’s default and no scrapped Mirage recipe`);
// Skeleton (R-8): every bone has the alternate-surface fill; in a glint frame, a second
// fill is the glint, placed so that one band crosses the whole group at the record's time;
// the reduced-motion frame has no glint.
counts.skeleton = 0;
{
  const SK = seed.skeleton, G = SK && SK.glint;
  const boards = pages.flatMap((pg) => pg.layers).filter((a) => /^Skeleton \/ /.test(a.name));
  if (!SK) fails.push('record has no skeleton');
  else if (boards.length !== 2) fails.push(`skeleton boards: ${boards.length} want 2`);
  const pt = (v) => { const m = String(v).match(/\{\s*([-\d.e]+),\s*([-\d.e]+)\s*\}/); return m ? { x: Number(m[1]), y: Number(m[2]) } : null; };
  const kids = (l) => l.layers || [];
  for (const a of SK ? boards : []) {
    const m = a.name.split(' / ')[2].trim().toLowerCase(), T = seed.palettes.prism[m], on = dkOn(m, 'q13', 'prism'), Q13 = on && DKR.q13; // 5A
    const fill = on ? { rgb: T.colours[SK.fill].rgb.map((v, j) => Math.round(v + (T.colours[Q13.bone.role].rgb[j] - v) * Q13.bone.amount)) } : T.colours[SK.fill], STOPS = on ? Q13.sweep : G.stops;
    for (const ms of G.frames.concat([null])) {
      const name = `Skeleton / ${ms == null ? 'Reduced motion' : ms + 'ms'}`, g = kids(a).find((l) => l.name === name), tag = `${a.name} ${name}`;
      const bonesG = g && kids(g).find((l) => l.name === 'Bones');
      if (!bonesG) { fails.push(`${tag}: missing`); continue; }
      const bones = kids(bonesG).filter((l) => l.name === 'Bone');
      if (bones.length !== 7) fails.push(`${tag}: ${bones.length} bones want 7`);
      // the group's extent in the board's coordinates: the widest bone spans it
      const abs = (l) => ({ x: g.frame.x + bonesG.frame.x + l.frame.x, w: l.frame.width });
      const gx = Math.min(...bones.map((b) => abs(b).x)), gw = Math.max(...bones.map((b) => abs(b).x + b.frame.width)) - gx;
      for (const b of bones) {
        counts.skeleton++;
        const fs = (b.style.fills || []).filter((f) => f.isEnabled), base = fs[0];
        if (!base || base.fillType !== 0 || toRgb(base.color).some((v, k) => Math.abs(v - fill.rgb[k]) > 1)) fails.push(`${tag}: bone fill is not ${SK.fill}`);
        if (ms == null) { if (fs.length !== 1) fails.push(`${tag}: reduced motion has a glint`); continue; }
        const gr = fs[1] && fs[1].fillType === 1 && fs[1].gradient;
        if (fs.length !== 2 || !gr) { fails.push(`${tag}: bone has no glint`); continue; }
        if (gr.stops.length !== STOPS.length || STOPS.some((st, k) => { const c = T.colours[st[1]].rgb; return toRgb(gr.stops[k].color).some((v, i) => Math.abs(v - c[i]) > 1) || !near(gr.stops[k].color.alpha, st[2], 0.004) || !near(gr.stops[k].position, st[0], 0.001); })) fails.push(`${tag}: glint stops`);
        const c = -G.width / 2 + (1 + G.width) * ms / SK.motion.period, cx = gx + c * gw, bw = G.width * gw, { x, w } = abs(b);
        const from = pt(gr.from), to = pt(gr.to);
        if (!from || !to || !near(from.x, (cx - bw / 2 - x) / w, 0.002) || !near(to.x, (cx + bw / 2 - x) / w, 0.002)) fails.push(`${tag}: glint at ${from && from.x.toFixed(3)}..${to && to.x.toFixed(3)} want ${((cx - bw / 2 - x) / w).toFixed(3)}..${((cx + bw / 2 - x) / w).toFixed(3)}`);
      }
    }
  }
}
console.log(`checked ${counts.skeleton} skeleton bones`);
// Choosing an overlay (open question 2): each cell's backdrop uses the shared style of the
// overlay the record names for it, covers the whole scene (or only the report card for the
// loading overlay), and its caption names that overlay.
{
  const styleName = new Map(doc.layerStyles.objects.map((st) => [st.do_objectID, st.name]));
  const styles = (l) => [l.sharedStyleID && styleName.get(l.sharedStyleID)].concat(...(l.layers || []).map(styles)).filter(Boolean);
  const textOf = (l) => (l.attributedString && l.attributedString.string) || '';
  const OP = seed.overlayPicking; let cells = 0;
  pages.flatMap((pg) => pg.layers).filter((a) => /^Overlay picking \//.test(a.name)).forEach((a) => {
    const mode = a.name.split(' / ').pop();
    OP.options.forEach((o) => OP.moments.forEach((mo) => {
      const want = o.cells[mo.id].overlay, tag = `${a.name} ${o.id} / ${mo.id}`;
      const cell = (a.layers || []).find((l) => l.name === `Cell / ${o.id} / ${mo.id}`);
      if (!cell) { fails.push(`${tag}: missing`); return; }
      const bgs = (cell.layers || []).filter((l) => /^Backdrop \//.test(l.name));
      if (bgs.length !== 1 || bgs[0].name !== 'Backdrop / ' + want) { fails.push(`${tag}: backdrop ${bgs.map((l) => l.name).join(', ') || 'none'}, want ${want}`); return; }
      const st = styles(bgs[0]), wantStyle = 'Overlay/' + want + '/Prism/' + mode;
      if (!st.includes(wantStyle)) fails.push(`${tag}: backdrop styles ${st.join(', ')}, want ${wantStyle}`);
      const full = bgs[0].frame.width === cell.frame.width && bgs[0].frame.height === cell.frame.height;
      if ((mo.id === 'loading') === full) fails.push(`${tag}: backdrop ${bgs[0].frame.width}×${bgs[0].frame.height} in a ${cell.frame.width}×${cell.frame.height} cell`);
      const cap = (a.layers || []).find((l) => l.name === `Cell caption / ${o.id} / ${mo.id}`);
      if (!cap || !textOf(cap).startsWith(want + ':')) fails.push(`${tag}: caption "${cap ? textOf(cap) : 'none'}" does not name ${want}`);
      cells++;
    }));
  });
  console.log(`checked ${cells} overlay-picking cells`);
}

// Motion Studies (Meridian, 4 December: "make sure all animation panes are there"). Every
// board that shows motion lives on that page, in both modes. Add each new motion family
// here as the full build draws it.
const RETIRED = !pages.some((pg) => pg.name === 'Dark Mode Study'); // step 10: the studies and before-and-after boards left the folder
const RETIRED_MOTION = ['Controls and Forms motion', 'Navigation, Overlays and Feedback motion', 'Neumorphic motion study'];
const MOTION_FAMILIES_ALL = ['Button loading', 'Button loading in and out', 'Skeleton', 'Loading still frame', 'Bar still frame', 'Controls and Forms motion', 'Navigation, Overlays and Feedback motion', 'Neumorphic motion study', ...RULED_FAMILIES.map((f) => 'Ruled motion / ' + f[0])];
const MOTION_FAMILIES = RETIRED ? MOTION_FAMILIES_ALL.filter((f) => !RETIRED_MOTION.includes(f)) : MOTION_FAMILIES_ALL;
if (RETIRED) console.log(`retired (step 10): ${RETIRED_MOTION.join(', ')}, the M-6 timing study, the dark studies (DK-1, DK-2, DK-3) and the spacing before-and-after; the whole-file rules still run`);
{
  const ms = pages.find((pg) => pg.name === 'Motion Studies');
  if (!ms) fails.push('no "Motion Studies" page');
  const isMotion = (a) => MOTION_FAMILIES.some((f) => a.name.startsWith(f + ' / '));
  pages.filter((pg) => pg !== ms).forEach((pg) => pg.layers.filter(isMotion).forEach((a) => fails.push(`${a.name}: animation board on "${pg.name}", not on Motion Studies`)));
  const here = ms ? ms.layers.filter(isMotion) : [];
  MOTION_FAMILIES.forEach((f) => ['Light', 'Dark'].forEach((m) => { if (!here.some((a) => a.name === `${f} / Prism / ${m}`)) fails.push(`Motion Studies: missing ${f} / Prism / ${m}`); }));
  console.log(`checked ${here.length} animation boards on Motion Studies`);
  // The still-frame comparison (open question 2): each partial-arc ring keeps track and
  // arc; each whole-track ring has the track alone. Same ring otherwise.
  let rings = 0;
  here.filter((a) => a.name.startsWith('Loading still frame / ')).forEach((a) => {
    ['Primary', 'Neutral', 'Secondary', 'Enlarged', 'Loader'].forEach((part) => ['Partial arc', 'Whole track'].forEach((side) => {
      const g = (a.layers || []).find((l) => l.name === side + ' / ' + part), ls = (g && g.layers) || [];
      const tr = ls.filter((l) => l.name === 'Progress track').length, ar = ls.filter((l) => l.name === 'Progress arc').length;
      if (!g) fails.push(`${a.name}: missing ${side} / ${part}`);
      else if (tr !== 1 || ar !== (side === 'Partial arc' ? 1 : 0)) fails.push(`${a.name} ${side} / ${part}: ${tr} track, ${ar} arc`);
      else rings++;
    }));
  });
  console.log(`checked ${rings} still-frame rings`);
  // The bar's still frame (open question 2): a partial segment of record.progressBar's
  // proposed width, centred, touching neither end; or the track alone. The ring beside it
  // keeps its arc on both sides (R-12).
  const B = seed.progressBar, SG = B.stillSegment; let bars = 0;
  here.filter((a) => a.name.startsWith('Bar still frame / ')).forEach((a) => {
    ['Bar', 'With ring', 'Card'].forEach((part) => ['Partial segment', 'Whole track'].forEach((side) => {
      const g = (a.layers || []).find((l) => l.name === side + ' / ' + part), ls = (g && g.layers) || [], tag = `${a.name} ${side} / ${part}`;
      if (!g) { fails.push(`${a.name}: missing ${side} / ${part}`); return; }
      const tr = ls.filter((l) => l.name === 'Bar track'), sg = ls.filter((l) => l.name === 'Bar segment');
      if (tr.length !== 1 || sg.length !== (side === 'Partial segment' ? 1 : 0)) { fails.push(`${tag}: ${tr.length} track, ${sg.length} segment`); return; }
      const t = tr[0].frame;
      if (t.height !== B.height) fails.push(`${tag}: track ${t.height}pt high, want ${B.height}`);
      if (sg.length) { const q = sg[0].frame, want = Math.round(SG.width * t.width), mid = q.x + q.width / 2;
        if (Math.abs(q.width - want) > 0.5 || Math.abs(mid - (t.x + SG.centre * t.width)) > 1 || q.x <= t.x || q.x + q.width >= t.x + t.width) fails.push(`${tag}: segment ${q.x - t.x}..${q.x - t.x + q.width} of ${t.width}`); }
      if (part === 'With ring' && ls.filter((l) => l.name === 'Progress arc').length !== 1) fails.push(`${tag}: the ring needs its arc (R-12)`);
      bars++;
    }));
  });
  console.log(`checked ${bars} still-frame bars`);
  // Controls and Forms motion (batch 2): every recipe has a frame at each keyframe time, and
  // each frame's shape is worked out from its keyframe, independently of the builder.
  {
    const RC = seed.motion.recipes.filter((r) => r.category === 'Controls' || r.category === 'Forms'); let mframes = 0;
    const tf = (kf) => { const o = { sx: 1, sy: 1, tx: 0, rot: 0, skew: 0, op: kf.opacity == null ? 1 : kf.opacity, width: kf.width ? parseFloat(kf.width) : null, clip: null };
      for (const mt of (kf.transform || '').matchAll(/(\w+)\(([^)]*)\)/g)) { const a = mt[2].split(',').map(parseFloat);
        if (mt[1] === 'scale') { o.sx = a[0]; o.sy = a.length > 1 ? a[1] : a[0]; } else if (mt[1] === 'translateX') o.tx = a[0]; else if (mt[1] === 'rotate') o.rot = a[0]; else if (mt[1] === 'skewX') o.skew = a[0]; }
      const c = kf.clipPath && /circle\(([\d.]+)% at ([\d.]+)% ([\d.]+)%\)/.exec(kf.clipPath); if (c) o.clip = { r: +c[1], x: +c[2], y: +c[3] }; return o; };
    const walkM = (l, ox, oy, out) => { for (const c of l.layers || []) { const r = { x: ox + c.frame.x, y: oy + c.frame.y, w: c.frame.width, h: c.frame.height }; out.push({ l: c, r }); if (c.layers) walkM(c, r.x, r.y, out); } return out; };
    const cen = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
    for (const a of here.filter((x) => x.name.startsWith('Controls and Forms motion / '))) for (const R of RC) {
      const rg = (a.layers || []).find((l) => l.name === 'Recipe / ' + R.id); if (!rg) { fails.push(`${a.name}: no Recipe / ${R.id}`); continue; }
      const n = R.keyframes.length, offs = R.keyframes.map((k, i) => (k.offset == null ? i / (n - 1) : k.offset)), K = R.keyframes.map(tf), last = K[n - 1];
      const frames = offs.map((o) => (rg.layers || []).find((l) => l.name === `Frame / ${R.id} / ${Math.round(o * R.duration)}ms`));
      if (frames.some((f) => !f)) { fails.push(`${a.name} ${R.id}: frames ${offs.map((o) => Math.round(o * R.duration)).join(', ')}ms not all drawn`); continue; }
      const parts = frames.map((f) => walkM(f, 0, 0, [])), get = (i, re) => parts[i].find((x) => re.test(x.l.name));
      frames.forEach((f, i) => { mframes++; const k = K[i], tag = `${a.name} ${R.id} ${Math.round(offs[i] * R.duration)}ms`;
        if (['press', 'hover', 'copy-confirm', 'selection', 'field-focus', 'field-invalid', 'field-valid'].includes(R.id)) {
          const s = get(i, /^Shell$/), s0 = get(n - 1, /^Shell$/);
          if (!s || !near(s.r.w / s0.r.w, k.sx / last.sx, 0.003) || !near(s.r.h / s0.r.h, k.sy / last.sy, 0.003) || !near((cen(s.r).x - get(i, /^Time$/).r.x) - (cen(s0.r).x - get(n - 1, /^Time$/).r.x), 0, 0.5)) fails.push(`${tag}: shell ${s && s.r.w.toFixed(1)}×${s && s.r.h.toFixed(1)} not scale(${k.sx},${k.sy}) about its centre`);
          if (R.id === 'field-invalid') { const ln = get(i, /^Lean offset$/), want = Math.abs(Math.tan(k.skew * Math.PI / 180) * s.r.h); if (!ln || !near(ln.r.w, want, want < 0.1 ? 0.1 : 0.05)) /* Sketch keeps a 0.1pt minimum */ fails.push(`${tag}: lean ${ln && ln.r.w} want tan(${k.skew}°)·h = ${want.toFixed(2)}`); }
        } else if (R.id === 'switch-on' || R.id === 'switch-off') {
          const t = get(i, /^Mark \/ thumb$/), t0 = get(n - 1, /^Mark \/ thumb$/), tr = get(i, /^Shell$/), tr0 = get(n - 1, /^Shell$/);
          if (!t || !near(t.r.w / t0.r.w, k.sx, 0.003) || !near(t.r.h / t0.r.h, k.sy, 0.003) || !near((cen(t.r).x - cen(tr.r).x) - (cen(t0.r).x - cen(tr0.r).x), k.tx - last.tx, 0.5)) fails.push(`${tag}: thumb not translateX(${k.tx}) scale(${k.sx},${k.sy})`);
          const tint = parts[i].some((x) => x.l.name === 'Selected tint'); if (tint !== (R.id === 'switch-on')) fails.push(`${tag}: the track's tint belongs to on (R-31)`);
        } else if (R.id === 'selection-travel') {
          const pl = get(i, /^Pill$/), pl0 = get(n - 1, /^Pill$/), pn = get(i, /^Shell$/), pn0 = get(n - 1, /^Shell$/);
          if (!pl || !near(pl.r.w, k.width, 0.5) || !near((pl.r.x - pn.r.x) - (pl0.r.x - pn0.r.x), k.tx - last.tx, 0.5)) fails.push(`${tag}: pill ${pl && pl.r.w} wide, want ${k.width} at translateX(${k.tx})`);
        } else if (R.id === 'check' || R.id === 'check-off') {
          const ir = get(i, /^Iris circle$/), w = get(i, /^Well$/), want = 2 * (k.clip.r / 100) * w.r.w;
          if (!ir || !near(ir.r.w, Math.max(want, 0.01), 0.1) || (want > 0.1 && (!near(cen(ir.r).x, w.r.x + (k.clip.x / 100) * w.r.w, 0.5) || !near(cen(ir.r).y, w.r.y + (k.clip.y / 100) * w.r.h, 0.5)))) fails.push(`${tag}: iris ${ir && ir.r.w.toFixed(2)} want circle(${k.clip.r}% at ${k.clip.x}% ${k.clip.y}%)`);
        } else if (R.id === 'slider-step') {
          const sg = get(i, /^Subject$/), fr = sg && walkM(sg.l, 0, 0, []).find((x) => x.l.name === 'Frame / Frost');
          if (!sg || !near((sg.l.style.contextSettings || { opacity: 1 }).opacity, k.op, 0.001) || !fr || !near(fr.r.w, 52 * k.sx, 0.05) || !near(fr.r.h, 34 * k.sy, 0.05)) fails.push(`${tag}: value label not scale(${k.sx},${k.sy}) at opacity ${k.op}`);
        } else if (R.id === 'icon-turn') {
          const sg = get(i, /^Subject$/), bx = get(i, /^Glyph box$/);
          if (!sg || !near(-(sg.l.rotation || 0), k.rot, 0.01) /* the file stores rotation anticlockwise; CSS rotate() is clockwise */ || !bx || !near(bx.r.w, 24 * k.sx, 0.05)) fails.push(`${tag}: chevron not rotate(${k.rot}deg) scale(${k.sx})`);
        } else if (R.id === 'hint-in' || R.id === 'hint-out') {
          const sg = get(i, /^Subject$/); if (!sg || !near((sg.l.style.contextSettings || { opacity: 1 }).opacity, k.op, 0.001)) fails.push(`${tag}: hint not at opacity ${k.op}`);
        } else fails.push(`${tag}: no check for recipe ${R.id}`);
      });
    }
    console.log(`checked ${mframes} Controls and Forms motion frames`);
  }
  // Navigation, Overlays and Feedback motion (batch 3): every recipe has a frame at each of
  // its times, and each frame's geometry is worked out here from core's keyframe. A
  // perspective frame is compared with the corners a browser gave (the record's reference
  // file), not with the builder's own projection.
  {
    const M3 = seed.batch3.motion, RB = seed.motion.recipes.filter((r) => ['Navigation', 'Overlays', 'Feedback'].includes(r.category));
    const REF = JSON.parse(fs.readFileSync(path.join(ROOT, M3.reference), 'utf8')).corners; let frames3 = 0, quads = 0;
    const walk3 = (l, ox, oy, out) => { for (const c of l.layers || []) { const r = { x: ox + c.frame.x, y: oy + c.frame.y, w: c.frame.width, h: c.frame.height }; out.push({ l: c, r }); if (c.layers) walk3(c, r.x, r.y, out); } return out; };
    const kf3 = (kf) => { const o = { sx: 1, sy: 1, tx: 0, pct: false, rot: 0, op: kf.opacity == null ? 1 : kf.opacity, clip: null };
      for (const mt of (kf.transform || '').matchAll(/(\w+)\(([^)]*)\)/g)) { const a = mt[2].split(',').map(parseFloat);
        if (mt[1] === 'scale') { o.sx = a[0]; o.sy = a.length > 1 ? a[1] : a[0]; } else if (mt[1] === 'translateX') { o.tx = a[0]; o.pct = mt[2].includes('%'); } else if (mt[1] === 'rotate') o.rot = a[0]; }
      const c = kf.clipPath && /inset\(([^)]*)\)/.exec(kf.clipPath);
      if (c) { const [vals, round] = c[1].split(' round '), v = vals.trim().split(/\s+/).map(parseFloat), t = v[0], r = v.length > 1 ? v[1] : t; o.clip = { t, r, b: v.length > 2 ? v[2] : t, l: v.length > 3 ? v[3] : r, round: round ? parseFloat(round) : 0 }; }
      return o; };
    const cen3 = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 }), opac3 = (l) => (l.style && l.style.contextSettings ? l.style.contextSettings.opacity : 1);
    for (const a of here.filter((x) => x.name.startsWith(M3.board + ' / '))) for (const R of RB) {
      const rg = (a.layers || []).find((l) => l.name === 'Recipe / ' + R.id); if (!rg) { fails.push(`${a.name}: no Recipe / ${R.id}`); continue; }
      const n = R.keyframes.length, C = M3.continuous[R.id], K0 = R.keyframes.map(kf3), N = M3.nominal[R.id], S = N ? [N.w * N.scale, N.h * N.scale] : M3.subjects[R.id];
      const offs = C || R.keyframes.map((k, i) => (k.offset == null ? (n === 1 ? 0 : i / (n - 1)) : k.offset));
      // the two steady loops: straight interpolation between core's two keyframes
      const K = C ? C.map((o) => Object.assign({}, K0[0], { tx: K0[0].tx + (K0[1].tx - K0[0].tx) * o, rot: K0[0].rot + (K0[1].rot - K0[0].rot) * o })) : K0;
      if (!S) { fails.push(`${a.name} ${R.id}: the record gives no size for it`); continue; }
      const frames = offs.map((o) => (rg.layers || []).find((l) => l.name === `Frame / ${R.id} / ${Math.round(o * R.duration)}ms`));
      if (frames.some((f) => !f)) { fails.push(`${a.name} ${R.id}: frames ${offs.map((o) => Math.round(o * R.duration)).join(', ')}ms not all drawn`); continue; }
      if ((rg.layers || []).filter((l) => /^Frame \//.test(l.name)).length !== offs.length) fails.push(`${a.name} ${R.id}: more frames than the recipe has times`);
      const parts = frames.map((f) => walk3(f, 0, 0, [])), get = (i, nm) => parts[i].find((x) => x.l.name === nm);
      frames.forEach((f, i) => { frames3++; const k = K[i], tag = `${a.name} ${R.id} ${Math.round(offs[i] * R.duration)}ms`, ro = get(i, 'Rest outline'), sg = get(i, 'Subject');
        if (!ro || !near(ro.r.w, S[0], 0.01) || !near(ro.r.h, S[1], 0.01)) { fails.push(`${tag}: rest outline ${ro && ro.r.w}×${ro && ro.r.h}, the record says ${S[0]}×${S[1]}`); return; }
        if (!sg) { fails.push(`${tag}: no Subject`); return; }
        if (!near(opac3(sg.l), k.op, 0.001)) fails.push(`${tag}: opacity ${opac3(sg.l)}, the keyframe says ${k.op}`);
        const c0 = cen3(ro.r), sizedOn = (x, nm) => { if (!x || !near(x.r.w, S[0] * k.sx, 0.05) || !near(x.r.h, S[1] * k.sy, 0.05) || !near(cen3(x.r).x, c0.x, 0.05) || !near(cen3(x.r).y, c0.y, 0.05)) fails.push(`${tag}: ${nm} ${x && x.r.w.toFixed(2)}×${x && x.r.h.toFixed(2)} not scale(${k.sx},${k.sy}) about the centre`); };
        if (N) {
          const q = get(i, 'Subject quad'), want = REF[R.id][i].map((p) => [c0.x + p[0] * N.scale, c0.y + p[1] * N.scale]);
          const got = q ? q.l.points.map((p) => { const m = /\{([-\d.e]+), ([-\d.e]+)\}/.exec(p.point); return [q.r.x + +m[1] * q.r.w, q.r.y + +m[2] * q.r.h]; }) : [];
          const off = want.map((w) => Math.min(...got.map((g) => Math.hypot(g[0] - w[0], g[1] - w[1])), Infinity)), worst = Math.max(...off);
          quads++; if (got.length !== 4 || worst > 0.1) fails.push(`${tag}: the drawn shape is ${worst.toFixed(2)}pt off the corners a browser gives for this keyframe`);
        } else if (R.id === 'breadcrumb') {
          const b = get(i, 'Subject box'); if (!b || !near(b.r.x - ro.r.x, k.tx, 0.05) || !near(b.r.w, S[0], 0.05)) fails.push(`${tag}: crumb ${b && (b.r.x - ro.r.x).toFixed(2)}pt along, want translateX(${k.tx}px)`);
        } else if (/^(menu|popover)-/.test(R.id)) sizedOn(get(i, 'Subject panel'), 'panel');
        else if (R.id === 'success' || R.id === 'attention') sizedOn(get(i, 'Frame / Frost'), 'frame');
        else if (R.id === 'empty-in') sizedOn(get(i, 'Frame / Frost'), 'frame');
        else if (/^(tooltip|toast)-/.test(R.id) || R.id === 'skeleton-resolve') {
          const cl = get(i, 'Clip'), c = k.clip, wx = ro.r.x + c.l / 100 * S[0], wy = ro.r.y + c.t / 100 * S[1], ww = S[0] * (1 - (c.l + c.r) / 100), wh = S[1] * (1 - (c.t + c.b) / 100), wr = Math.min(c.round, ww / 2, wh / 2);
          if (!cl || !cl.l.hasClippingMask || !near(cl.r.x, wx, 0.05) || !near(cl.r.y, wy, 0.05) || !near(cl.r.w, ww, 0.05) || !near(cl.r.h, wh, 0.05)) fails.push(`${tag}: mask is not inset(${c.t}% ${c.r}% ${c.b}% ${c.l}%) of the element`);
          else if (cl.l.points.some((p) => !near(p.cornerRadius || 0, wr, 0.05))) fails.push(`${tag}: mask radius ${cl.l.points[0].cornerRadius}, want ${wr}`);
        } else if (R.id === 'progress-change') {
          const b = get(i, 'Bar fill'), bL = get(offs.length - 1, 'Bar fill'), cL = K[offs.length - 1].clip;
          if (!b || !bL || !near(b.r.x, ro.r.x, 0.05) || !near(b.r.w / bL.r.w, (1 - k.clip.r / 100) / (1 - cL.r / 100), 0.001)) fails.push(`${tag}: the fill is not inset ${k.clip.r}% from its end`);
        } else if (R.id === 'activity-turn') {
          const arc = get(i, 'Progress arc'), turn = arc ? (((-(arc.l.rotation || 0)) % 360) + 360) % 360 : null; /* the file stores rotation anticlockwise */
          if (!arc || !near(turn, ((k.rot % 360) + 360) % 360, 0.01) || !near(arc.r.w, S[0], 0.05)) fails.push(`${tag}: arc turned ${turn}°, want ${k.rot}°`);
        } else if (R.id === 'activity-travel') {
          const sgm = get(i, 'Bar segment'), tr = get(i, 'Bar track'), cl = get(i, 'Clip');
          if (!sgm || !tr || !near(sgm.r.x - tr.r.x, k.tx / 100 * tr.r.w, 0.05) || !near(sgm.r.w, tr.r.w, 0.05)) fails.push(`${tag}: segment ${sgm && tr && (sgm.r.x - tr.r.x).toFixed(1)}pt along, want translateX(${k.tx}%)`);
          if (!cl || !cl.l.hasClippingMask || !near(cl.r.x, ro.r.x, 0.05) || !near(cl.r.w, S[0], 0.05)) fails.push(`${tag}: the segment is not clipped to its track`);
        } else fails.push(`${tag}: no check for recipe ${R.id}`);
      });
    }
    console.log(`checked ${frames3} Navigation, Overlays and Feedback motion frames, ${quads} perspective shapes against the browser's`);
  }
  // Neumorphic motion study (NM-1, a proposal): every frame the record lists is drawn, core's
  // movement in it is unchanged, and each added track holds a value the record already has.
  {
    const NMd = seed.neumorphicMotion, M3 = seed.batch3.motion, REF = JSON.parse(fs.readFileSync(path.join(ROOT, M3.reference), 'utf8')).corners; let nmf = 0;
    const walkN = (l, ox, oy, out) => { for (const c of l.layers || []) { const r = { x: ox + c.frame.x, y: oy + c.frame.y, w: c.frame.width, h: c.frame.height }; out.push({ l: c, r }); if (c.layers) walkN(c, r.x, r.y, out); } return out; };
    const sh = (l) => (l.style.shadows || []).concat(l.style.innerShadows || []).filter((x) => x.isEnabled).map((x) => ({ inner: !!x.isInnerShadow || x._class === 'innerShadow', y: x.offsetY, blur: x.blurRadius, alpha: x.color.alpha }));
    const sc = (kf) => { const m = /scale\(([^)]*)\)/.exec(kf.transform || ''), a = m ? m[1].split(',').map(parseFloat) : [1]; return [a[0], a.length > 1 ? a[1] : a[0]]; };
    const dev = (kf) => Math.max(...sc(kf).map((v) => Math.abs(v - 1))), opOf = (kf) => (kf.opacity == null ? 1 : kf.opacity);
    const press = seed.motion.recipes.find((r) => r.id === 'press'), deepest = Math.max(...press.keyframes.map(dev));
    if (!near(NMd.deepest, deepest, 0.00005)) fails.push(`neumorphic study: the record's deepest movement ${NMd.deepest} is not press's ${deepest}`);
    const K = seed.control.states, opac = (l) => (l.style && l.style.contextSettings ? l.style.contextSettings.opacity : 1);
    for (const a of here.filter((x) => x.name.startsWith(NMd.board + ' / '))) { const M = a.name.split(' / ')[2].toLowerCase(), E = seed.palettes.prism[M].elevation;
      for (const d of NMd.recipes) {
        const R = seed.motion.recipes.find((r) => r.id === d.id), rg = (a.layers || []).find((l) => l.name === 'Study / ' + d.id); if (!rg) { fails.push(`${a.name}: no Study / ${d.id}`); continue; }
        const n = R.keyframes.length, offs = R.keyframes.map((k, i) => (k.offset == null ? i / (n - 1) : k.offset)), C = M3.continuous[d.id], N = M3.nominal[d.id], S0 = M3.subjects[d.id];
        const todayMs = (C || offs).map((o) => Math.round(o * R.duration));
        todayMs.forEach((ms) => { if (!(rg.layers || []).some((l) => l.name === `Frame / ${d.id} / today / ${ms}ms`)) fails.push(`${a.name} ${d.id}: today's frame at ${ms}ms is not drawn`); });
        for (const L of d.rows) L.frames.forEach((F) => {
          const kfA = F.kf != null ? R.keyframes[F.kf] : F.between ? R.keyframes[F.between[0]] : R.keyframes[0], kfB = F.between ? R.keyframes[F.between[1]] : kfA, t = F.between ? F.t : 0;
          const off = F.kf != null ? offs[F.kf] : F.loop != null ? C[F.loop] : offs[F.between[0]] + (offs[F.between[1]] - offs[F.between[0]]) * t, ms = Math.round(off * R.duration), tag = `${a.name} ${d.id} ${L.name} ${ms}ms`;
          const fg = (rg.layers || []).find((l) => l.name === `Frame / ${d.id} / ${L.name} / ${ms}ms`); nmf++;
          if (!fg) { fails.push(`${tag}: not drawn`); return; }
          const parts = walkN(fg, 0, 0, []), get = (nm) => parts.find((x) => x.l.name === nm), all = (nm) => parts.filter((x) => x.l.name === nm), sg = get('Subject'), q = F.amount || 0;
          const sA = sc(kfA), sB = sc(kfB), sx = sA[0] + (sB[0] - sA[0]) * t, sy = sA[1] + (sB[1] - sA[1]) * t, op = opOf(kfA) + (opOf(kfB) - opOf(kfA)) * t;
          if (!sg || !near(opac(sg.l), op, 0.002)) fails.push(`${tag}: opacity ${sg && opac(sg.l)}, core's movement says ${op}`);
          // core's movement, unchanged
          const main = d.subject === 'button' || d.subject === 'chip' ? get('Shell') : d.subject === 'panel' ? get('Frost') : d.subject === 'label' ? get('Frame / Frost') : d.subject === 'quad' ? get('Subject quad') : get('Bar segment');
          if (!main) { fails.push(`${tag}: no ${d.subject}`); return; }
          const base = d.subject === 'button' ? [140, K && seed.control.height] : d.subject === 'chip' ? [88, seed.inputGeometry.chip.h] : S0;
          if (d.subject === 'quad') { const ro = get('Rest outline'), c0 = { x: ro.r.x + ro.r.w / 2, y: ro.r.y + ro.r.h / 2 }, want = REF[d.id][F.kf].map((p) => [c0.x + p[0] * N.scale, c0.y + p[1] * N.scale]);
            const got = main.l.points.map((p) => { const m = /\{([-\d.e]+), ([-\d.e]+)\}/.exec(p.point); return [main.r.x + +m[1] * main.r.w, main.r.y + +m[2] * main.r.h]; });
            if (Math.max(...want.map((w) => Math.min(...got.map((g) => Math.hypot(g[0] - w[0], g[1] - w[1]))))) > 0.1) fails.push(`${tag}: the shape is not core's keyframe as a browser projects it`);
          } else if (d.subject === 'bar') { const tr = get('Well'), tx = (-100 + 200 * C[F.loop]) / 100 * tr.r.w; if (!near(main.r.x - tr.r.x, tx, 0.05)) fails.push(`${tag}: the segment is not where core's movement puts it`); }
          else if (!near(main.r.w, base[0] * sx, 0.05) || !near(main.r.h, base[1] * sy, 0.05)) fails.push(`${tag}: ${main.r.w.toFixed(2)}×${main.r.h.toFixed(2)} is not core's scale(${+sx.toFixed(4)},${+sy.toFixed(4)})`);
          // the bend: the recorded bulge at its amount, or the recorded dip at its amount
          const faces = all('Face'), wantFace = F.bend === 'convex' && q > 0, fa = K.hover.face[M].stops[0].alpha;
          if (faces.length !== (wantFace ? 1 : 0)) fails.push(`${tag}: ${faces.length} bulge layer(s), the record says ${wantFace ? 'bulge ' + q : F.bend}`);
          else if (wantFace && !near(faces[0].l.style.fills[0].gradient.stops[0].color.alpha, fa * q, 0.004)) fails.push(`${tag}: bulge at ${(faces[0].l.style.fills[0].gradient.stops[0].color.alpha / fa).toFixed(2)} of the recorded face, the record says ${q}`);
          const dipSrc = (d.subject === 'quad' ? seed.dipped.recipe : K.pressed.elevation.add)[M][0], dipGot = sh(main.l).filter((x) => x.inner && near(x.y, dipSrc.y, 0.01) && near(x.blur, dipSrc.blur, 0.01)), wantDip = F.bend === 'dipped' && q > 0;
          if (dipGot.length !== (wantDip ? 1 : 0) || (wantDip && !near(dipGot[0].alpha, dipSrc.alpha * q, 0.004))) fails.push(`${tag}: dip ${dipGot.length ? (dipGot[0].alpha / dipSrc.alpha).toFixed(2) : 'absent'}, the record says ${wantDip ? q : 'none'}`);
          // a swing that changes no state bulges in proportion to press, core's deepest movement
          if (wantFace && F.kf != null && d.subject !== 'quad' && !near(q, Math.round(dev(kfA) / deepest * 100) / 100, 0.006)) fails.push(`${tag}: bulge ${q} is not this keyframe's movement over press's (${(dev(kfA) / deepest).toFixed(2)})`);
          // the level: the recorded elevation's outer shadows
          if (F.depth) { const flat = F.depth === 'flat' || F.depth === 'dipped', lv = flat ? [] : F.depth === 'panel' ? E.panel : E[F.depth], got = sh(main.l).filter((x) => !flat || !x.inner), whole = F.depth === 'content' || F.depth === 'float';
            if (lv.some((x) => !got.some((g) => g.inner === !!x.inner && near(g.y, x.y, 0.01) && near(g.alpha, x.colour.alpha, 0.004))) || (flat && got.length) || (whole && got.length !== lv.length)) fails.push(`${tag}: shadows ${got.map((x) => (x.inner ? 'in ' : '') + 'y' + x.y).join(' ') || 'none'} are not the record's ${F.depth} level, edge light included`); }
          else if (d.subject === 'panel' || d.subject === 'label') { const lv = E.panel.filter((x) => !x.inner), got = sh((d.subject === 'label' ? get('Frost') : main).l).filter((x) => !x.inner); if (got.length !== lv.length || lv.some((x, i) => !near(got[i].y, x.y, 0.01))) fails.push(`${tag}: elevation changed in a row that leaves it alone`); }
          const tints = all('Selected tint'); if (tints.length !== (F.tint ? 1 : 0) || (F.tint && !near(opac(tints[0].l), F.tint, 0.002))) fails.push(`${tag}: tint ${tints.length ? opac(tints[0].l) : 'absent'}, the record says ${F.tint || 0}`);
          if (F.groove && !(get('Well') && sh(get('Well').l).some((x) => x.inner))) fails.push(`${tag}: the track is not a dipped groove`);
        });
      }
    }
    console.log(`checked ${nmf} neumorphic motion study frames (a proposal, NM-1)`);
  }
}
// The dark edge (R-34, ruled): the study's top row is core's dark levels (kept in the record
// as panelCore and floatCore), its bottom row the record's own, and no board outside the
// study's core row draws core's glow. Then DK-2 (a proposal): raised Haze and Stone, today
// beside the proposal, and nowhere else.
{
  const DKd = seed.darkEdge, pg = pages.find((x) => x.name === 'Dark Mode Study'); let dkc = 0;
  if (!pg && !RETIRED) fails.push('no "Dark Mode Study" page');
  const shOf = (l) => (l.style.shadows || []).concat(l.style.innerShadows || []).filter((x) => x.isEnabled).map((x) => ({ inner: !!x.isInnerShadow || x._class === 'innerShadow', y: x.offsetY, blur: x.blurRadius, rgb: [x.color.red, x.color.green, x.color.blue].map((v) => Math.round(v * 255)), alpha: x.color.alpha }));
  const findAll = (l, nm, out = []) => { for (const c of l.layers || []) { if (c.name === nm) out.push(c); findAll(c, nm, out); } return out; };
  const ink = (P, s) => { const c = seed.palettes[P].dark.colours[s.role].rgb; if (!s.toward) return c; const t = s.toward === 'white' ? 255 : 0; return c.map((v) => Math.round(v + (t - v) * s.amount)); };
  const has = (got, w) => got.some((g) => g.inner === w.inner && near(g.y, w.y, 0.01) && g.rgb.every((v, i) => Math.abs(v - w.rgb[i]) <= 1) && near(g.alpha, w.alpha, 0.004));
  if (DKd.ruled !== 'R-34' || String(DKd.rows) !== 'core,baseline') fails.push('record.darkEdge is not the ruled R-34 (rows core, baseline)');
  // the record's levels are the ruled ones, for every palette: shade near-black, lit in the palette's light
  for (const P of Object.keys(seed.palettes)) { const E = seed.palettes[P].dark.elevation;
    for (const level of DKd.levels) { const L = E[level], C = E[DKd.keepCoreAs[level]]; let o = 0;
      if (!C || C.length !== L.length) { fails.push(`${P} dark ${level}: core's level is not kept beside it`); continue; }
      L.forEach((l, k) => { const q = !l.inner ? DKd.shade : l.y > 0 ? DKd.lit : DKd.lower, rgb = ink(P, q), a = !l.inner ? DKd.shade.alphas[o++] : q.alpha;
        if (l.y !== C[k].y || l.blur !== C[k].blur || !!l.inner !== !!C[k].inner || !l.colour.rgb.every((v, i) => v === rgb[i]) || !near(l.colour.alpha, a, 0.0001)) fails.push(`${P} dark ${level} layer ${k}: not R-34's (${l.colour.rgb} at ${l.colour.alpha}, want ${rgb} at ${a})`); }); } }
  for (const P of DKd.palettes) {
    const a = pg && pg.layers.find((x) => x.name === `${DKd.board} / ${P[0].toUpperCase() + P.slice(1)} / Dark`); if (!a) { if (!RETIRED) fails.push(`${DKd.board}: no board for ${P}`); continue; }
    const E = seed.palettes[P].dark.elevation, want = (level, core) => E[core ? DKd.keepCoreAs[level] : level].map((l) => ({ inner: !!l.inner, y: l.y, rgb: l.colour.rgb, alpha: l.colour.alpha }));
    for (const row of DKd.rows) { const g = a.layers.find((l) => l.name === 'Row / ' + row), core = row === 'core'; if (!g) { fails.push(`${a.name}: no row ${row}`); continue; }
      for (const [cell, layer, level] of [['Cell / rest / default', 'Shell', 'float'], ['Cell / primary / default', 'Shell', 'float'], ['Cell / resin panel', 'Resin', 'float'], ['Cell / frost panel', 'Frost', 'panel']]) {
        const c = findAll(g, cell)[0], sh = c && findAll(c, layer).filter((x) => x._class !== 'group')[0]; dkc++;
        if (!sh) { fails.push(`${a.name} ${row}: no ${cell}`); continue; }
        const got = shOf(sh), miss = want(level, core).filter((w) => !has(got, w)), other = want(level, !core).filter((w) => has(got, w));
        if (miss.length || other.length) fails.push(`${a.name} ${row} ${cell}: ${miss.length ? 'lacks ' + miss.length + ' of its level’s layers' : ''}${other.length ? ' carries ' + other.length + ' of the other row’s' : ''} (${core ? 'core’s ' + level : 'the baseline’s ' + level})`);
      }
      // the pressed cell's contact shadow is the level's first outer shadow, scaled: it follows its row
      { const c = findAll(g, 'Cell / pressed / pressed')[0], sh = c && findAll(c, 'Shell').filter((x) => x._class !== 'group')[0], w0 = want('float', core).filter((w) => !w.inner)[0];
        if (!sh) fails.push(`${a.name} ${row}: no pressed cell`);
        else if (!shOf(sh).some((x) => !x.inner && x.rgb.every((v, i) => Math.abs(v - w0.rgb[i]) <= 1) && (near(x.alpha, w0.alpha, 0.004) || near(x.alpha, Math.min(1, w0.alpha * (dkOn('dark', 'q9', P) ? DKR.q9.boost : 1)), 0.004)))) fails.push(`${a.name} ${row}: the pressed contact shadow is not its row's (${core ? 'core' : 'baseline'})`); }
    }
  }
  // core's glow stays in the study's core row: nowhere else does a dark shell, Resin or Frost carry core's panel or float shade
  const leak = new Map(); let scanned = 0;
  const scan = (l, pal, where) => { const pm = /^Palette \/ (\w+)$/.exec(l.name || ''); if (pm && seed.palettes[pm[1].toLowerCase()]) pal = pm[1].toLowerCase();
    if (l.name === 'Row / core') return;
    if (l.style && !l.layers) { const E = seed.palettes[pal].dark.elevation, got = shOf(l); if (got.length) { scanned++;
      for (const level of DKd.levels) for (const w of E[DKd.keepCoreAs[level]].filter((q) => !q.inner)) if (got.some((x) => !x.inner && near(x.y, w.y, 0.01) && x.rgb.every((v, i) => Math.abs(v - w.colour.rgb[i]) <= 1) && near(x.alpha, w.colour.alpha, 0.004))) leak.set(where, (leak.get(where) || 0) + 1); } }
    for (const c of l.layers || []) scan(c, pal, where); };
  for (const p2 of pages) for (const a of p2.layers) { if (!/ \/ Dark$/.test(a.name)) continue; const parts = a.name.split(' / ').map((x) => x.toLowerCase()), pal = parts.find((x) => seed.palettes[x]) || 'prism'; scan(a, pal, a.name); }
  if (leak.size) fails.push(`core’s dark glow level (replaced by R-34) is still drawn on ${leak.size} board(s): ${[...leak.keys()].slice(0, 3).join('; ')}`);
  console.log(`checked ${dkc} dark edge study cells and ${scanned} dark shadowed layers against R-34`);
  // DK-2: raised Haze and Stone, today beside the proposal
  const DR = seed.darkRaised; let drc = 0;
  for (const P of DR.palettes) {
    const a = pg && pg.layers.find((x) => x.name === `${DR.board} / ${P[0].toUpperCase() + P.slice(1)} / Dark`); if (!a) { if (!RETIRED) fails.push(`${DR.board}: no board for ${P}`); continue; }
    const T = seed.palettes[P].dark, white = T.colours.rim.rgb, lit = ink(P, DR.rim), topOld = seed.hazeRaised.add.dark.find((l) => l.role === 'rim' && !l.inner), glow = T.elevation[seed.hazeRaised.base].filter((l) => !l.inner).map((l) => l.colour.rgb), dark = T.elevation[DR.base].filter((l) => !l.inner).map((l) => l.colour.rgb);
    for (const row of DR.rows) { const g = a.layers.find((l) => l.name === 'Row / ' + row), prop = row === 'proposed'; if (!g) { fails.push(`${a.name}: no row ${row}`); continue; }
      for (const cell of ['Cell / haze raised', 'Cell / stone raised', 'Cell / row hover']) { const c = findAll(g, cell)[0], rs = c && findAll(c, 'Raised')[0], sh = rs && (rs.layers || [])[0]; drc++;
        if (!sh) { fails.push(`${a.name} ${row}: no ${cell}`); continue; }
        const got = shOf(sh), top = got.find((x) => !x.inner && near(x.y, topOld.y, 0.01) && near(x.alpha, topOld.alpha, 0.004)), wantTop = prop ? lit : white, base = got.filter((x) => !x.inner && x.y > 0 && x.alpha < 0.4), wantBase = prop ? dark : glow;
        if (!top || !top.rgb.every((v, i) => Math.abs(v - wantTop[i]) <= 1)) fails.push(`${a.name} ${row} ${cell}: top light ${top ? top.rgb : 'missing'} want ${wantTop}`);
        if (base.length !== wantBase.length || !base.every((x) => wantBase.some((w) => x.rgb.every((v, i) => Math.abs(v - w[i]) <= 1)))) fails.push(`${a.name} ${row} ${cell}: base shadows ${base.map((x) => x.rgb.join(',')).join(' ')} want ${wantBase.map((w) => w.join(',')).join(' ')}`);
      } } }
  // the proposal stays on its study: no raised Haze or Stone elsewhere has the proposal's top light
  const leak2 = new Set(), rscan = (l, pal, where, inStudy) => { const pm = /^Palette \/ (\w+)$/.exec(l.name || ''); if (pm && seed.palettes[pm[1].toLowerCase()]) pal = pm[1].toLowerCase();
    if (l.style && !l.layers && /^(Haze|Stone) raised$/.test(l.name)) { const white = seed.palettes[pal].dark.colours.rim.rgb, topOld = seed.hazeRaised.add.dark.find((q) => q.role === 'rim' && !q.inner); if (shOf(l).some((x) => !x.inner && near(x.y, topOld.y, 0.01) && near(x.alpha, topOld.alpha, 0.004) && x.rgb.every((v, i) => Math.abs(v - white[i]) <= 1))) leak2.add(where); }
    for (const c of l.layers || []) rscan(c, pal, where); };
  for (const p2 of pages) for (const a of p2.layers) { if (!/ \/ Dark$/.test(a.name) || a.name.startsWith(DR.board + ' / ')) continue; const parts = a.name.split(' / ').map((x) => x.toLowerCase()), pal = parts.find((x) => seed.palettes[x]) || 'prism'; rscan(a, pal, a.name); }
  if (leak2.size) fails.push(`raised Haze or Stone in dark still has the white top light R-38 replaced: ${[...leak2].slice(0, 3).join('; ')}`);
  console.log(`checked ${drc} dark raised study cells (DK-2, ruled R-38)`);
}
{ const n = checkTintOrder(pages, fails); console.log(`checked ${n} selected tints lie under their labels and glyphs (R-31)`); }
{ const r = checkPointer(pages, seed, fails); console.log(`checked ${r.pads} hovered pads and ${r.steps} finished steps at the record's darker fill, ${r.rails} rail entries without a second raised pill (HP-1)`);
  if (!TARGET && !(r.pads && r.steps && r.rails)) fails.push('HP-1: no hovered pad, finished step or rail entry was found to check'); }
{ const n = checkRingCentre(pages, fails); console.log(`checked ${n} loading rings without a label sit in the centre of their shells`); }
{ const set = JSON.parse(fs.readFileSync(path.join(ROOT, seed.icon.set), 'utf8')), r = checkIcons(pages, set, fails); console.log(`checked ${r.icons} icons (${r.ids} of the set's ${set.icons.length}) are drawn from record/icons.json, 2pt, inside their box (IC-1)`); }
{ const n = checkSpacing(pages, seed, fails); console.log(`checked spacing: ${n.cells} cells, ${n.measures} measures at or above the floors (10A, 11A); ${n.rims} field rims at 12pt (R-50)`); }
{ const n = checkSteps(pages, seed, fails); console.log(`checked the spacing steps: ${n.marks} marks on ${n.boards} boards meet their parts and say their length, ${n.named} carry the record's steps and floors, ${n.floors} distances at or above the floors, ${n.lines || 0} requirements on one line (RS-1)`); }
{ const n = checkRuledMotion(pages, seed, fails); console.log(`checked ${n.recipes} ruled recipes, ${n.boards} boards and ${n.frames} frames (R-45 with 6A to 9A, MD-43, NM-2, 18A)`); }
{ const n = checkProposals(pages, seed, fails, RETIRED); console.log(`checked ${n.timing} motion timing rows (M-6, option C ruled by R-42), ${n.spacing} spacing tiles and pairs (SP-1, ruled R-41) and ${n.dark} dark proposal cells (DK-3, a proposal)`); }
// every document of the folder comes from the current builder and record (tools/build-stamp.mjs);
// read only when the check is on the folder itself, not on a copy or with another record
if (!TARGET && !process.env.SEED) { const n = checkStamps(fails); console.log(`checked ${n} documents were built by the current builder from the current record`); }
if (counts.chosen) console.log(`checked ${counts.chosen} palette values against the chosen design (R-33)`);
console.log(`checked ${counts.swatches} swatches, ${counts.styles} material styles, ${counts.text} text styles, ${counts.scenes} Haze over Resin scenes, ${counts.buttons} button states, ${counts.transitions} loading transition frames, ${counts.extra} raised-Haze and overlay styles, ${counts.layers} layers against record (core ${seed.core})`);
if (fails.length) { console.log(`${fails.length} mismatch(es):`); { const cap = process.env.ALL ? fails.length : 40; fails.slice(0, cap).forEach((f) => console.log('  - ' + f)); if (fails.length > cap) console.log(`  … ${fails.length - cap} more (ALL=1 prints every one)`); } process.exit(1); }
console.log('baseline matches the record');
