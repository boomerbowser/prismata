// Prismata Sketch baseline builder (v1 seed).
//
// Builds the baseline beside this plugin from record/seed.json: one document of the
// folder "Prismata Baseline" per run when build-doc.txt names it (tools/build-folder.sh),
// otherwise the whole single file prismata-baseline.sketch. The record comes from
// tools/seed-record.mjs, which writes it from @prismata/core's resolver. Every value comes
// from the record; nothing is typed here except layout (positions of specimens)
// and the Sketch-specific conversions measured on 2026-12-03:
//
//   - Sketch blur radius (Background, Gaussian, Glass) = Gaussian sigma, as CSS blur().
//   - Sketch shadow blur b gives sigma ~= 0.435 b. A shadow of sigma s is drawn
//     with b = s / 0.435. The record's shadows carry CSS blur (= 2 sigma).
//
// Provisional, for review (proposal section "Rulings so far"): B-4 (a) Resin uses
// the Glass blur matched to the web look (specular off, distortion/depth 0,
// brightness 1.06 light / 0.96 dark); B-5 swatch groups Palette/Mode/role; B-12
// baseline tier only.
//
// Run:  sketchtool run PrismataBaseline.sketchplugin build --without-activating
// Log:  build-log.json beside the .sketch file.
//
// CocoaScript trap: an array literal whose first element is an identifier
// (`[a, b]`, `[x ? y : z]`) can be read as an Objective-C message send. Use
// Array.of(...) for those.

const sketch = require('sketch');
const { Document, Artboard, ShapePath, Rectangle, Text, Group, SymbolMaster, Swatch } = sketch;

const SHADOW_SIGMA_PER_BLUR = 0.435;
// Glass (Resin, Frost): every setting from the record's materials.<m>.glass, which
// carries Meridian's refinements (record/refinements.json).
function glassBlur(T, mat) {
  const M = T.materials[mat], G = M.glass;
  return { blurType: 'Glass', radius: M.diffusion, saturation: M.saturation, brightness: G.brightness, distortion: G.distortion, depth: G.depth,
    chromaticAberration: G.chromaticAberration, hasSpecularHighlights: !!G.specular, enabled: true };
}
const MODES = Array.of('light', 'dark');
const FONT_FILE = NSHomeDirectory() + '/Library/Fonts/Manrope-Prismata.ttf';
const FONT_FAMILY = 'Manrope ExtraLight'; // the variable font's registered family; weight set on the axis

let ROOT, SEED, LOG = { ok: false, steps: [], warnings: [] };

function write(p, t) { NSString.stringWithString(t).writeToFile_atomically_encoding_error(p, true, NSUTF8StringEncoding, null); }
function read(p) { return String(NSString.stringWithContentsOfFile_encoding_error(p, NSUTF8StringEncoding, null)); }
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ------------------------------------------------------------ conversions
function shadowStyle(layers) {
  const outer = [], inner = [];
  layers.forEach((l) => {
    const sigma = l.blur / 2;
    const s = { color: l.colour.sketch, x: l.x, y: l.y, blur: l.inner ? l.blur : sigma / SHADOW_SIGMA_PER_BLUR, spread: l.spread || 0 };
    (l.inner ? inner : outer).push(s);
  });
  return { shadows: outer, innerShadows: inner };
}
function hexA(rgb, a) {
  const h = (n) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();
  return '#' + h(rgb[0]) + h(rgb[1]) + h(rgb[2]) + h(a * 255);
}
// CSS linear-gradient angle on a w x h box -> Sketch normalised from/to.
function linearPoints(deg, w, h) {
  const a = (deg * Math.PI) / 180, dx = Math.sin(a), dy = -Math.cos(a);
  const len = Math.abs(w * dx) + Math.abs(h * dy), cx = w / 2, cy = h / 2;
  return { from: { x: (cx - (dx * len) / 2) / w, y: (cy - (dy * len) / 2) / h }, to: { x: (cx + (dx * len) / 2) / w, y: (cy + (dy * len) / 2) / h } };
}

// ------------------------------------------------------------ swatches
let SW = {}; // name -> Swatch
function swatchName(palette, mode, role) { return cap(palette) + '/' + cap(mode) + '/' + role; }
function colourRef(palette, mode, role) {
  const key = swatchName(palette, mode, role);
  const s = SW[key];
  return s ? s.referencingColor : SEED.palettes[palette][mode].colours[role].sketch;
}
// A solid fill. A bare colour (or swatch reference) in a fills array is saved as a
// colour, not a fill, and Sketch renders it white: always wrap it.
function solid(c) { return { fillType: 'Color', color: c }; }
function col(palette, mode, role) { return SEED.palettes[palette][mode].colours[role]; }

function buildSwatches(doc) {
  Object.keys(SEED.palettes).forEach((p) => MODES.forEach((m) => {
    const cs = SEED.palettes[p][m].colours;
    Object.keys(cs).forEach((role) => {
      const s = Swatch.from({ name: swatchName(p, m, role), color: cs[role].sketch });
      doc.swatches.push(s);
    });
  }));
  doc.swatches.forEach((s) => { SW[s.name] = s; });
  LOG.steps.push('swatches ' + doc.swatches.length);
}

// ------------------------------------------------------------ type
let TS = {}; // name -> shared text style
function weightOf(step) { return step === 'display' || step === 'title' || step === 'heading' ? 700 : step === 'subheading' ? 600 : 400; }
function buildTextStyles(doc) {
  const scale = SEED.typography.scale.concat(Array.of({ name: 'label', size: 16, leading: 1.3, tracking: 0, weight: SEED.typography.weights.label }));
  // A shared text style only keeps text attributes when it is made from a real
  // text layer's style (a plain object loses them), so style a scratch layer.
  const tmp = new Text({ name: 'scratch', text: 'Prismata', parent: doc.selectedPage });
  Object.keys(SEED.palettes).slice(0, 1).forEach((p) => MODES.forEach((m) => scale.forEach((st) => {
    const name = 'Type/' + cap(m) + '/' + st.name;
    tmp.style.fontFamily = FONT_FAMILY;
    tmp.style.fontSize = st.size;
    tmp.style.lineHeight = Math.round(st.size * st.leading * 100) / 100;
    tmp.style.kerning = Math.round(st.tracking * st.size * 100) / 100;
    tmp.style.textColor = col(p, m, 'text').sketch;
    const ax = tmp.style.fontAxes;
    const w = st.weight || weightOf(st.name);
    if (ax && ax.Weight) tmp.style.fontAxes = { Weight: { value: w, id: ax.Weight.id } };
    const ss = sketch.SharedStyle.fromStyle({ name, style: tmp.style, document: doc });
    TS[name] = ss;
  })));
  tmp.remove();
  LOG.steps.push('text styles ' + doc.sharedTextStyles.length);
}
function text(parent, str, styleName, frame, opts) {
  opts = opts || {};
  const t = new Text({ name: opts.name || str, text: str, parent, frame });
  const ss = TS[styleName];
  if (ss) { t.sharedStyle = ss; t.style.syncWithSharedStyle(ss); }
  else LOG.warnings.push('no text style ' + styleName);
  if (opts.weight) { const ax = t.style.fontAxes; if (ax && ax.Weight) t.style.fontAxes = { Weight: { value: opts.weight, id: ax.Weight.id } }; }
  if (opts.color) t.style.textColor = opts.color;
  if (opts.align) t.style.alignment = opts.align;
  t.fixedWidth = true;
  t.frame = frame;
  return t;
}

// ------------------------------------------------------------ materials
// Sketch's radial-gradient aspectRatio is a ratio of lengths in points, not of
// fractions of the box (found by the 2026-12-03 skill baseline run), so the
// atmosphere depends on the shape's size: restate it per shape (plasticRestate).
const PLASTIC_REF = { w: 1280, h: 800 };
function plasticFills(p, m, w, h) {
  w = w || PLASTIC_REF.w; h = h || PLASTIC_REF.h;
  const fills = [{ fillType: 'Color', color: colourRef(p, m, 'canvas') }];
  // Sketch paints fills bottom-up; CSS paints its first background on top, so reverse.
  const layers = SEED.light.atmosphere.layers.slice().reverse();
  layers.forEach((L) => {
    const c = col(p, m, L.colour);
    let rx, ry;
    if (L.size === 'explicit') { rx = L.ellipse[0]; ry = L.ellipse[1]; }
    else { rx = Math.SQRT2 * Math.max(L.at[0], 1 - L.at[0]); ry = Math.SQRT2 * Math.max(L.at[1], 1 - L.at[1]); }
    fills.push({ fillType: 'Gradient', gradient: { gradientType: 'Radial', from: { x: L.at[0], y: L.at[1] }, to: { x: L.at[0] + rx, y: L.at[1] }, aspectRatio: (ry * h) / (rx * w),
      stops: Array.of({ position: 0, color: c.sketch }, { position: L.stop, color: hexA(c.rgb, 0) }, { position: 1, color: hexA(c.rgb, 0) }) } });
  });
  return fills;
}

// R-44 (seventh batch 1A to 5A): the Dark proposals study's changes, in the base parts. DK_OFF
// draws them as they were before (the study's upper row); each applies in dark only, and 1A
// in its palettes only.
let DK_OFF = false;
const DKR = () => SEED.darkProposals.ruled;
// a palette derived for the colour-atmosphere guide (R-54) answers to its base palette's name
const basePal = (p) => (SEED.palettes[p] && SEED.palettes[p].atmosphere ? SEED.palettes[p].atmosphere.base : p);
function dkOn(m, q, p) { if (DK_OFF || m !== 'dark' || !SEED.darkProposals.ruled) return false; const Q = DKR()[q]; return !!Q && (!Q.palettes || Q.palettes.indexOf(basePal(p)) !== -1); }
function boostLayers(layers, k) { return layers.map((l) => { const a = Math.min(1, l.colour.alpha * k); return Object.assign({}, l, { colour: { rgb: l.colour.rgb, alpha: a, sketch: hexA(l.colour.rgb, a) } }); }); }
function resinLightRgb(p, m, white) { return (!white && dkOn(m, 'q11', p)) ? inkOf(p, m, DKR().q11.lit) : SEED.light.resinSheen.colour; } // 4A
function resinStyle(p, m, w, h, white) {
  const T = SEED.palettes[p][m];
  const sh = shadowStyle(T.elevation.float);
  const L = SEED.light;
  const pts = linearPoints(L.resinSheen.angle, w, h);
  const c = L.resinSheen.colour, li = resinLightRgb(p, m, white);
  sh.innerShadows.push(
    { color: hexA(li, L.resinInnerLight.lit.alpha), x: L.resinInnerLight.lit.x, y: L.resinInnerLight.lit.y, blur: L.resinInnerLight.lit.blur, spread: 0 },
    { color: hexA(li, L.resinInnerLight.shade.alpha), x: L.resinInnerLight.shade.x, y: L.resinInnerLight.shade.y, blur: L.resinInnerLight.shade.blur, spread: 0 });
  return {
    fills: Array.of(
      { fillType: 'Color', color: colourRef(p, m, 'resin-fill') },
      { fillType: 'Gradient', gradient: { gradientType: 'Linear', from: pts.from, to: pts.to, stops: L.resinSheen.stops.map((s) => ({ position: s[0], color: hexA(c, s[1]) })) } }),
    borders: Array.of({ color: colourRef(p, m, 'rim'), thickness: 1, position: 'Inside', fillType: 'Color' }),
    shadows: sh.shadows, innerShadows: sh.innerShadows,
    blurs: Array.of(glassBlur(T, 'resin')),
  };
}
function frostStyle(p, m) {
  const T = SEED.palettes[p][m];
  const sh = shadowStyle(T.elevation.panel);
  return {
    fills: Array.of({ fillType: 'Color', color: colourRef(p, m, 'frost-fill') }),
    borders: Array.of({ color: colourRef(p, m, 'rim'), thickness: 1, position: 'Inside', fillType: 'Color' }),
    shadows: sh.shadows, innerShadows: sh.innerShadows,
    blurs: Array.of(glassBlur(T, 'frost')),
  };
}
function hazeStyle(p, m, role) {
  const T = SEED.palettes[p][m];
  const sh = role === 'haze-fill' ? shadowStyle(T.elevation.content) : { shadows: [], innerShadows: [] };
  const feather = role === 'haze-fill' ? T.materials.haze.feather : T.materials.stone.feather;
  return {
    fills: Array.of({ fillType: 'Color', color: colourRef(p, m, role) }), borders: [],
    shadows: sh.shadows, innerShadows: sh.innerShadows,
    blurs: Array.of({ blurType: 'Gaussian', radius: feather, enabled: true }),
  };
}
// Raised Haze (R-5): Haze on Frost or Plastic, with neumorphic shadowing.
function hazeRaisedStyle(p, m) {
  const st = hazeStyle(p, m, 'haze-fill'), sh = shadowStyle(stateElevation(p, m, raisedSpec(m)));
  st.shadows = sh.shadows; st.innerShadows = sh.innerShadows;
  return st;
}
// Haze and Stone, raised and dipped (R-27). Raised: raised Haze's recipe on either material.
// Dipped: the dipped recipe (R-25), inner layers only, no outer shadow.
function dippedRecipe() { return SEED.dipped.recipe; } // one home for the confirmed recipe (R-25, 5A)
function formStyle(p, m, mat, form) {
  const st = hazeStyle(p, m, mat === 'Haze' ? 'haze-fill' : 'stone-fill');
  const sh = form === 'raised' ? shadowStyle(stateElevation(p, m, raisedSpec(m))) : shadowStyle(addedLayers(p, m, dippedRecipe()).filter((l) => l.inner));
  st.shadows = sh.shadows; st.innerShadows = sh.innerShadows;
  return st;
}
// The overlay family (R-4), each from its material's own record values.
function overlayStyle(p, m, O, w, h) {
  const T = SEED.palettes[p][m], st = { borders: [] };
  if (O.base === 'plastic') st.fills = plasticFills(p, m, w, h);
  else {
    const fills = [];
    if (O.dim) { const mf = col(p, m, 'mirage-fill'); fills.push({ fillType: 'Color', color: hexA(mf.rgb, mf.alpha * O.dim) }); }
    fills.push(solid(colourRef(p, m, O.fill)));
    st.fills = fills;
    if (O.base === 'frost' || O.base === 'resin') st.blurs = Array.of(glassBlur(T, O.base));
  }
  if (O.opacity) st.opacity = O.opacity;
  return st;
}
// Mirage is the overlay family: five overlays, each built from another material (R-17, R-61).
// The default overlay, by the record (Glimmer, built from Resin).
function defaultOverlay() { return SEED.explorations.overlays.find((O) => O.base === SEED.overlays.picking.default); }

let LS = {};
// every layer style one palette and mode need, by name (shared in the document for the record's
// palettes; local for the colour-atmosphere guide's derived palettes, R-54, so no swatch or shared
// style of a derived palette enters the document)
function layerStylesFor(p, m) {
  const base = '/' + cap(p) + '/' + cap(m), out = [];
  out.push({ name: 'Material/Plastic' + base, style: { fills: plasticFills(p, m), borders: [] } });
  out.push({ name: 'Material/Frost' + base, style: frostStyle(p, m) });
  out.push({ name: 'Material/Resin' + base, style: resinStyle(p, m, 260, 200) });
  out.push({ name: 'Material/Haze' + base, style: hazeStyle(p, m, 'haze-fill') });
  out.push({ name: 'Material/Stone' + base, style: hazeStyle(p, m, 'stone-fill') });
  out.push({ name: 'Material/Haze raised' + base, style: hazeRaisedStyle(p, m) });
  out.push({ name: 'Material/Haze dipped' + base, style: formStyle(p, m, 'Haze', 'dipped') });
  out.push({ name: 'Material/Stone raised' + base, style: formStyle(p, m, 'Stone', 'raised') });
  out.push({ name: 'Material/Stone dipped' + base, style: formStyle(p, m, 'Stone', 'dipped') });
  SEED.explorations.overlays.forEach((O) => out.push({ name: 'Overlay/' + O.name + base, style: overlayStyle(p, m, O) }));
  return out;
}
const LSD = {}; // local styles of derived palettes
function buildLayerStyles(doc) {
  Object.keys(SEED.palettes).forEach((p) => MODES.forEach((m) => { layerStylesFor(p, m).forEach((q) => doc.sharedLayerStyles.push(q)); }));
  doc.sharedLayerStyles.forEach((s) => { LS[s.name] = s; });
  LOG.steps.push('layer styles ' + doc.sharedLayerStyles.length);
}
function styled(shape, name) {
  const s = LS[name];
  if (!s && LSD[name]) { shape.style = LSD[name]; return shape; } // a derived palette's (R-54)
  shape.sharedStyle = s; shape.style.syncWithSharedStyle(s);
  return shape;
}
function rounded(shape, r) { shape.style.corners.style = 0; shape.style.corners.radii = Array.of(r); return shape; }

let GRAIN;
function grainLayer(parent, frame, radius, opacity) {
  const g = new ShapePath({ name: 'Grain', parent, frame, style: { borders: [], fills: Array.of({ fillType: 'Pattern', pattern: { patternType: 'Tile', image: GRAIN, tileScale: 1 } }) } });
  rounded(g, radius);
  g.style.opacity = opacity;
  return g;
}

// A material plate: the material on its own shape, built inside `parent`.
function materialPlate(parent, mat, p, m, x, y, w, h) {
  const T = SEED.palettes[p][m];
  const name = 'Material/' + mat + '/' + cap(p) + '/' + cap(m);
  const g = new Group({ name: mat, parent });
  if (mat === 'Frost') {
    rounded(styled(new ShapePath({ name: 'Frost', parent: g, frame: new Rectangle(x, y, w, h) }), name), SEED.shape.frostRadius);
    grainLayer(g, new Rectangle(x, y, w, h), SEED.shape.frostRadius, T.materials.frost.grain);
  } else if (mat === 'Resin') {
    const s = styled(new ShapePath({ name: 'Resin', parent: g, frame: new Rectangle(x, y, w, h) }), name);
    // The sheen's gradient points depend on the box; restate them for this size.
    const st = resinStyle(p, m, w, h); s.style.fills = st.fills;
    rounded(s, SEED.shape.frostRadius);
  } else if (mat === 'Haze raised') {
    rounded(styled(new ShapePath({ name: 'Haze raised', parent: g, frame: new Rectangle(x, y, w, h) }), name), SEED.shape.radius);
  } else if (mat === 'Haze dipped') {
    rounded(styled(new ShapePath({ name: mat, parent: g, frame: new Rectangle(x, y, w, h) }), name), SEED.shape.radius);
  } else if (mat === 'Stone raised' || mat === 'Stone dipped') {
    rounded(styled(new ShapePath({ name: mat, parent: g, frame: new Rectangle(x, y, w, h) }), name), h / 2);
  } else if (mat === 'Haze') {
    rounded(styled(new ShapePath({ name: 'Haze', parent: g, frame: new Rectangle(x, y, w, h) }), name), SEED.shape.radius);
  } else if (mat === 'Stone') {
    rounded(styled(new ShapePath({ name: 'Stone', parent: g, frame: new Rectangle(x, y, w, h) }), name), h / 2);
  } else if (mat === 'Plastic') {
    const ps = rounded(styled(new ShapePath({ name: 'Plastic', parent: g, frame: new Rectangle(x, y, w, h) }), name), SEED.shape.radius);
    ps.style.fills = plasticFills(p, m, w, h);
  }
  g.adjustToFit();
  return g;
}

// Content for diffusion to act on: a 40pt grid in the text colour at 18% and
// three discs in the palette's decorative, companion and glow colours.
function contentScene(parent, p, m, w, h, discs, opts) {
  const grid = !(opts && opts.grid === false);
  const g = new Group({ name: 'Content', parent });
  const t = col(p, m, 'text');
  const line = hexA(t.rgb, 0.18);
  if (grid) for (let x = 40; x < w; x += 40) new ShapePath({ name: 'v', parent: g, frame: new Rectangle(x - 1, 0, 2, h), style: { fills: Array.of(line), borders: [] } });
  if (grid) for (let y = 40; y < h; y += 40) new ShapePath({ name: 'h', parent: g, frame: new Rectangle(0, y - 1, w, 2), style: { fills: Array.of(line), borders: [] } });
  discs.forEach((d) => new ShapePath({ name: 'disc', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(d.cx - d.r, d.cy - d.r, d.r * 2, d.r * 2), style: { fills: Array.of(col(p, m, d.role).sketch), borders: [] } }));
  g.adjustToFit();
  return g;
}
// R-46 (10A): the baseline is drawn at the comfortable density. Small controls (under the
// 44pt touch target) take the smaller value written with each rule.
// 10A: comfortable doubles the floors, compact keeps them; drawn at comfortable except on the density sheet (11A)
let DENS = 'comfortable';
const SPF = () => SEED.spacingProposal.densities[DENS].floors;
function ringGap(PR) { return Math.max(PR.gap, SPF().gap); } // 10A: a loading ring leads its label by the comfortable gap (core: 9)
const SPS = () => SEED.spacingProposal.densities[DENS].small;
// R-50: the rim of the Text fields and Selects components is 4pt narrower than the nest floor; the text keeps its distance from the well.
// a text input as the blocks place it: its label, and its shell at the ruled rim (90pt; 98 before R-50)
const TFH = () => 22 + IG().field.minH + 2 * RIM('text-input');
const RIM = (id) => { const R = SEED.spacingProposal.fieldRim; return R && R.ids.indexOf(id) !== -1 ? SPF().nest - R.drop : SPF().nest; };
const ROWH = {}; // a row's height as drawn (comfortable), shared by the all-palettes sheets
// A row is as tall as its tallest cell and 48pt more (R-46), never shorter than before: each
// cell is drawn once into a throwaway group to measure it (Sketch keeps an artboard's first size).
function measureInputRow(page, c) {
  if (ROWH[c.id]) return ROWH[c.id];
  const tmp = new Group({ name: 'measure', parent: page }); let b = 0;
  c.states.forEach((st) => { const q = inputCell(tmp, c.id, st, 'prism', 'light', 0, 30); b = Math.max(b, q.frame.y + q.frame.height); });
  tmp.remove(); return (ROWH[c.id] = Math.max(inputRowH(c), Math.ceil(b) + 48)); }
function plasticGround(parent, p, m, w, h) {
  const s = styled(new ShapePath({ name: 'Plastic', parent, frame: new Rectangle(0, 0, w, h) }), 'Material/Plastic/' + cap(p) + '/' + cap(m));
  s.style.fills = plasticFills(p, m, w, h);
  return s;
}
function frame(page, name, x, y, w, h) {
  const a = new Artboard({ name, parent: page, frame: new Rectangle(x, y, w, h) });
  a.style.fills = [];
  return a;
}

// ------------------------------------------------------------ pages
function pagePalettes(doc, page) {
  page.name = 'Palettes';
  const roles = Array.of('canvas', 'surface', 'surface-alt', 'text', 'muted', 'outline', 'primary', 'on-primary', 'primary-soft', 'on-primary-soft',
    'secondary', 'on-secondary', 'secondary-soft', 'on-secondary-soft', 'decorative', 'companion', 'glow', 'edge', 'rim');
  const status = Array.of('success-ink', 'success-surface', 'attention-ink', 'attention-surface', 'danger-ink', 'danger-surface', 'info-ink', 'info-surface');
  const CW = 112, CH = 112, GAP = 12, COLS = 10;
  Object.keys(SEED.palettes).forEach((p, pi) => MODES.forEach((m, mi) => {
    const all = roles.concat(status);
    const rows = Math.ceil(all.length / COLS);
    const W = 40 + COLS * (CW + GAP), H = 96 + rows * (CH + 40);
    const f = frame(page, 'Palette / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), pi * (H + 80), W, H);
    new ShapePath({ name: 'Ground', parent: f, frame: new Rectangle(0, 0, W, H), style: { fills: Array.of(solid(colourRef(p, m, 'canvas'))), borders: [] } });
    text(f, cap(p) + ' · ' + m, 'Type/' + cap(m) + '/title', new Rectangle(20, 24, W - 40, 32), { color: col(p, m, 'text').sketch }); // the palette's own ink, not the text style's Prism
    all.forEach((role, i) => {
      const x = 20 + (i % COLS) * (CW + GAP), y = 80 + Math.floor(i / COLS) * (CH + 40);
      const chip = new ShapePath({ name: role, parent: f, frame: new Rectangle(x, y, CW, CH - 24), style: { fills: Array.of(solid(colourRef(p, m, role))), borders: Array.of({ color: colourRef(p, m, 'edge'), thickness: 1, position: 'Inside' }) } });
      rounded(chip, 14);
      text(f, role, 'Type/' + cap(m) + '/caption', new Rectangle(x, y + CH - 20, CW, 18), { name: role + ' label', color: col(p, m, 'text').sketch });
    });
  }));
}

function pageTypography(doc, page) {
  page.name = 'Typography';
  MODES.forEach((m, mi) => {
    const W = 900, H = 560;
    const f = frame(page, 'Type scale / ' + cap(m), mi * (W + 80), 0, W, H);
    new ShapePath({ name: 'Ground', parent: f, frame: new Rectangle(0, 0, W, H), style: { fills: Array.of(solid(colourRef('prism', m, 'canvas'))), borders: [] } });
    let y = 32;
    SEED.typography.scale.concat(Array.of({ name: 'label', size: 16, leading: 1.3 })).forEach((st) => {
      const lh = Math.ceil(st.size * st.leading);
      text(f, st.name, 'Type/' + cap(m) + '/caption', new Rectangle(32, y + 4, 120, 18), { name: st.name + ' name', color: col('prism', m, 'muted').sketch });
      text(f, 'Prismata keeps every surface legible', 'Type/' + cap(m) + '/' + st.name, new Rectangle(170, y, W - 200, lh), { name: st.name });
      y += lh + 36;
    });
  });
}

const MATS = Array.of('Plastic', 'Frost', 'Resin', 'Haze', 'Stone');
function pageMaterials(doc, page) {
  page.name = 'Materials';
  // Symbols: one per material x palette x mode.
  let row = 0;
  Object.keys(SEED.palettes).forEach((p) => MODES.forEach((m) => {
    MATS.forEach((mat, i) => {
      const w = mat === 'Stone' ? 160 : 260, h = mat === 'Stone' ? 44 : 200;
      const f = frame(page, 'Material / ' + mat + ' / ' + cap(p) + ' / ' + cap(m), i * 320, row * 280, w, h);
      materialPlate(f, mat, p, m, 0, 0, w, h);
      const sm = SymbolMaster.fromFrame(f); sm.clipsContents = false;
    });
    row++;
  }));
  LOG.steps.push('material symbols ' + row * MATS.length);
}

// One study per palette x mode: the five materials, then the default overlay, over Plastic and content.
function pageStudies(doc, page) {
  page.name = 'Material studies';
  const W = 1360, H = 460;
  Object.keys(SEED.palettes).forEach((p, pi) => MODES.forEach((m, mi) => {
    const f = frame(page, 'Study / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), pi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    contentScene(f, p, m, W, H, Array.of({ role: 'decorative', cx: 250, cy: 170, r: 90 }, { role: 'companion', cx: 760, cy: 330, r: 80 }, { role: 'glow', cx: 1150, cy: 140, r: 70 }));
    const labels = { Plastic: 'Plastic foundation', Frost: 'Frost', Resin: 'Resin', Haze: 'Haze reading fill', Stone: 'Stone label', Mirage: defaultOverlay().name };
    MATS.concat(Array.of('Mirage')).forEach((mat, i) => {
      const x = 40 + i * 216, y = 110, w = 196, h = 240;
      if (mat === 'Stone') {
        // Stone backs a label, on Resin.
        materialPlate(f, 'Resin', p, m, x, y, w, h);
        materialPlate(f, 'Stone', p, m, x + 24, y + 98, w - 48, 44);
        text(f, labels.Stone, 'Type/' + cap(m) + '/label', new Rectangle(x + 24, y + 109, w - 48, 22), { align: 'center', color: col(p, m, 'text').sketch });
      } else if (mat === 'Haze') {
        // Haze inside a Resin shell, inset by the haze inset (the approved "Haze over Resin").
        materialPlate(f, 'Resin', p, m, x, y, w, h);
        const ins = SEED.palettes[p][m].materials.haze.inset;
        materialPlate(f, 'Haze', p, m, x + ins, y + ins, w - 2 * ins, h - 2 * ins);
        text(f, labels.Haze, 'Type/' + cap(m) + '/label', new Rectangle(x + 16, y + h / 2 - 11, w - 32, 22), { align: 'center', color: col(p, m, 'text').sketch });
      } else if (mat === 'Mirage') {
        overlayPlate(f, p, m, defaultOverlay(), x, y - 70, w, h + 140);
        text(f, labels.Mirage, 'Type/' + cap(m) + '/label', new Rectangle(x + 16, y + h / 2 - 11, w - 32, 22), { align: 'center', color: col(p, m, 'text').sketch });
      } else if (mat === 'Plastic') {
        materialPlate(f, 'Plastic', p, m, x, y, w, h);
        text(f, labels.Plastic, 'Type/' + cap(m) + '/label', new Rectangle(x + 16, y + h / 2 - 11, w - 32, 22), { align: 'center', color: col(p, m, 'text').sketch });
      } else {
        materialPlate(f, mat, p, m, x, y, w, h);
        text(f, labels[mat], 'Type/' + cap(m) + '/label', new Rectangle(x + 16, y + h / 2 - 11, w - 32, 22), { align: 'center', color: col(p, m, 'text').sketch });
      }
    });
    text(f, cap(p) + ' · ' + m + ' — Plastic → Frost → Resin, Haze and Stone on Resin, ' + defaultOverlay().name + ' (the default overlay) over the scene', 'Type/' + cap(m) + '/caption', new Rectangle(40, 40, W - 80, 20), { color: col(p, m, 'text').sketch });
  }));
}

// Conformance scene 1: the material hierarchy. Continuity with the approved
// 17 September study (material-hierarchy.png). Composition from the preview's
// own study (prismata-preview site.css .materials/.material-card/.material-scene/
// .material-sample/.material-info): cards radius 24, scene 205 tall, a 260x130
// band (decorative -> companion at 45deg) rotated -35deg at (-40, 60), a 120
// glow disc at right -18 top -15, a sample 75% wide x 112 at radius 22 holding a
// Stone label (13pt, weight 800, pill, 12/14 padding), info 22 padding, h3 20,
// body 13 muted at 1.7.
function clipGroup(parent, name, frameRect, radius) {
  const g = new Group({ name, parent });
  const mask = new ShapePath({ name: 'Clip', parent: g, frame: frameRect, style: { fills: Array.of('#FFFFFFFF'), borders: [] } });
  rounded(mask, radius);
  mask.sketchObject.setHasClippingMask(true);
  return g;
}
function pageScenes(doc, page) {
  page.name = 'Scenes';
  // Every measurement is record.studies.materialHierarchy (the preview's study CSS).
  // Layout only: the card width CW is the approved capture's card (372px) at the
  // capture's scale (1.25x, measured: scene 256px for CSS 205, sample 140px for CSS 112);
  // the study's grid columns are sized by the viewport, not by CSS. 12pt sheet margin.
  const CAPTURE_SCALE = 1.25;
  const S = SEED.studies.materialHierarchy, CW = Math.round(372 / CAPTURE_SCALE), MX = 12;
  const W = 2 * MX + S.grid.columns * CW + (S.grid.columns - 1) * S.grid.gap;
  const SH = S.scene.height, B = S.card.border, I = S.info;
  const titleLead = Math.round(I.title.size * I.title.leading * 100) / 100;
  const bodyLead = Math.round(I.body.size * I.body.leading * 100) / 100;
  const noteLead = Math.round(S.note.size * S.note.leading * 100) / 100;
  const labelLead = Math.round(S.label.size * S.label.leading * 100) / 100;
  const typed = (parent, str, m, frameRect, o) => {
    const t = text(parent, str, 'Type/' + cap(m) + '/caption', frameRect, { name: o.name, color: o.color, weight: o.weight, align: o.align });
    t.style.fontSize = o.size; t.style.lineHeight = o.lead;
    if (o.tracking) t.style.kerning = Math.round(o.tracking * o.size * 100) / 100;
    t.frame = frameRect; if (o.fit) t.adjustToFit();
    return t;
  };
  let H = 0;
  Object.keys(SEED.palettes).forEach((p, pi) => MODES.forEach((m, mi) => {
    const textW = CW - 2 * B - 2 * I.padding;
    // Measure the copy first: grid rows stretch every card to the tallest.
    const bodyH = Math.max.apply(null, S.cards.map((c) => { const t = typed(page, c.body, m, new Rectangle(0, 0, textW, 10), { name: 'probe', size: I.body.size, lead: bodyLead, fit: true }); const h = t.frame.height; t.remove(); return h; }));
    const ch = 2 * B + SH + 2 * I.padding + titleLead + I.title.gapBelow + bodyH;
    const top = S.note.marginTop + noteLead + S.note.marginBottom;
    H = Math.ceil(top + ch + MX);
    const f = frame(page, 'Scene / Material hierarchy / ' + cap(p) + ' / ' + cap(m), mi * (1196 + 80), pi * (500 + 80), W, H);
    new ShapePath({ name: 'Page', parent: f, frame: new Rectangle(0, 0, W, H), style: { fills: Array.of(solid(colourRef(p, m, 'canvas'))), borders: [] } });
    typed(f, S.note.text, m, new Rectangle(MX + S.note.marginX, S.note.marginTop, W - 2 * MX - 2 * S.note.marginX, noteLead), { name: 'Note', size: S.note.size, lead: noteLead, color: col(p, m, S.note.colour).sketch });
    S.cards.forEach((c, i) => {
      const mat = cap(c.material);
      const cx = MX + i * (CW + S.grid.gap), cy = top;
      const card = clipGroup(f, mat + ' card', new Rectangle(cx, cy, CW, ch), S.card.radius);
      new ShapePath({ name: 'Surface', parent: card, frame: new Rectangle(cx, cy, CW, ch), style: { fills: Array.of(solid(colourRef(p, m, S.card.fill))), borders: [] } });
      const ix = cx + B, iy = cy + B, iw = CW - 2 * B;
      const scene = clipGroup(card, 'Scene', new Rectangle(ix, iy, iw, SH), 0);
      new ShapePath({ name: 'Canvas', parent: scene, frame: new Rectangle(ix, iy, iw, SH), style: { fills: Array.of(solid(colourRef(p, m, S.scene.fill))), borders: [] } });
      const Bd = S.scene.band, bp = linearPoints(Bd.angle, Bd.width, Bd.height);
      const band = new ShapePath({ name: 'Band', parent: scene, frame: new Rectangle(ix + Bd.left, iy + Bd.top, Bd.width, Bd.height), style: { borders: [], fills: Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: bp.from, to: bp.to, stops: Bd.roles.map((r, k) => ({ position: k / (Bd.roles.length - 1), color: col(p, m, r).sketch })) } }) } });
      rounded(band, Math.min(Bd.radius, Bd.height / 2)); band.transform.rotation = Bd.rotate;
      const Gl = S.scene.glow;
      new ShapePath({ name: 'Glow', shapeType: ShapePath.ShapeType.Oval, parent: scene, frame: new Rectangle(ix + iw - Gl.size - Gl.right, iy + Gl.top, Gl.size, Gl.size), style: { fills: Array.of(col(p, m, Gl.role).sketch), borders: [] } });
      const Sm = S.sample, sw = Math.round(iw * Sm.width), sx = ix + (iw - sw) / 2, sy = iy + (SH - Sm.height) / 2;
      if (c.material === 'plastic') {
        const P = Sm.plastic, pts = linearPoints(P.angle, sw, Sm.height), sh = shadowStyle(SEED.palettes[p][m].elevation[P.elevation]);
        const sample = new ShapePath({ name: 'Plastic sample', parent: scene, frame: new Rectangle(sx, sy, sw, Sm.height) });
        sample.style = { fills: Array.of(solid(colourRef(p, m, P.fill)), { fillType: 'Gradient', gradient: { gradientType: 'Linear', from: pts.from, to: pts.to, stops: P.roles.map((r, k) => ({ position: k, color: col(p, m, r).sketch })) } }),
          borders: Array.of({ color: colourRef(p, m, P.border), thickness: 1, position: 'Inside' }), shadows: sh.shadows, innerShadows: sh.innerShadows };
        rounded(sample, Sm.radius);
      } else {
        const g = materialPlate(scene, mat, p, m, sx, sy, sw, Sm.height);
        g.layers.forEach((l) => rounded(l, Sm.radius));
      }
      // Stone label: sized by its padding around the text (CSS), centred in the sample.
      const L = S.label;
      const lt = typed(scene, c.label, m, new Rectangle(0, 0, 400, labelLead), { name: 'Label', size: L.size, lead: labelLead, weight: L.weight, color: col(p, m, L.colour).sketch });
      lt.fixedWidth = false; lt.adjustToFit();
      const lw = Math.ceil(lt.frame.width) + 2 * L.padX, lh = labelLead + 2 * L.padY, lx = sx + (sw - lw) / 2, ly = sy + (Sm.height - lh) / 2;
      const st = new ShapePath({ name: 'Stone', parent: scene, frame: new Rectangle(lx, ly, lw, lh) });
      styled(st, 'Material/Stone/' + cap(p) + '/' + cap(m)); rounded(st, lh / 2);
      lt.index = scene.layers.length - 1;
      lt.frame = new Rectangle(lx + L.padX, ly + L.padY, lt.frame.width, labelLead);
      const tx = ix + I.padding, ty = iy + SH + I.padding;
      typed(card, c.title, m, new Rectangle(tx, ty, textW, titleLead), { name: 'Title', size: I.title.size, lead: titleLead, tracking: I.title.tracking, weight: I.title.weight, color: col(p, m, I.title.colour).sketch });
      typed(card, c.body, m, new Rectangle(tx, ty + titleLead + I.title.gapBelow, textW, bodyH), { name: 'Body', size: I.body.size, lead: bodyLead, color: col(p, m, I.body.colour).sketch, fit: true });
      const edge = new ShapePath({ name: 'Edge', parent: f, frame: new Rectangle(cx, cy, CW, ch), style: { fills: [], borders: Array.of({ color: colourRef(p, m, S.card.borderColour), thickness: B, position: 'Inside' }) } });
      rounded(edge, S.card.radius);
    });
  }));
  LOG.hierarchyHeight = H;
}

// Conformance scene 2: Haze over Resin. Continuity with the approved 17 September
// study (haze-over-resin.png). Every measurement is in record.studies.hazeOverResin,
// transcribed by seed-record.mjs from the preview's own study CSS (site.css
// .content-study*): a 120deg decorative -> glow -> companion ground (radius, 26
// padding), a centred Resin shell (700 wide, 24 padding, frost radius) holding a
// Haze card (24 padding inside a 1pt transparent border). The Haze fill is the
// feathered ::before (Material/Haze: haze-fill at 80%, Gaussian = feather, content
// shadow), 1pt inside the card; beneath it, the card's own Haze-in-Resin inset shadows
// (elevation.hazeInResin) on a fill-less shape in the same padding box; text on top,
// unblurred. The ground is NOT Plastic: the study's section is a plain gradient.
// Layout only: the ground's width keeps the capture's shell : ground proportion
// (873 : 1168 px), since the study's width is set by the viewport, not by CSS; and a
// 40pt page margin so the Resin's float shadow can spill past the ground, as it
// does in the capture.
const HAZE_STUDY_GROUND_PER_SHELL = 1168 / 873;
const HAZE_STUDY_MARGIN = 40;
function sceneHazeOverResin(page, p, x0, y0) {
  const S = SEED.studies.hazeOverResin;
  const out = [];
  MODES.forEach((m, mi) => {
    const T = SEED.palettes[p][m];
    const shellW = S.shell.maxWidth;
    const GW = 2 * Math.round((shellW * HAZE_STUDY_GROUND_PER_SHELL) / 2); // even, so the centred shell sits on whole points
    const cardW = shellW - 2 * (1 + S.shell.padding);           // the Resin's 1pt rim + padding
    const textW = cardW - 2 * (S.card.border + S.card.padding);
    const hLead = Math.round(S.heading.size * S.heading.leading * 100) / 100;
    const bodyStep = SEED.typography.scale.find((st) => st.name === S.body.step);

    // Measure the body copy's wrapped height first, so every box can be sized
    // before it is drawn (the Resin sheen's gradient depends on the box).
    const probe = text(page, S.body.text, 'Type/' + cap(m) + '/' + S.body.step, new Rectangle(0, 0, textW, 10), { name: 'probe' });
    probe.adjustToFit();
    const bodyH = probe.frame.height; probe.remove();

    const cardH = 2 * (S.card.border + S.card.padding) + hLead + S.heading.gap + bodyH;
    const shellH = 2 * (1 + S.shell.padding) + cardH;
    const GH = 2 * S.ground.padding + shellH;
    const M = HAZE_STUDY_MARGIN, FW = GW + 2 * M, FH = GH + 2 * M;
    const f = frame(page, 'Scene / Haze over Resin / ' + cap(p) + ' / ' + cap(m), x0 + mi * (FW + 80), y0, FW, FH);
    new ShapePath({ name: 'Page', parent: f, frame: new Rectangle(0, 0, FW, FH), style: { fills: Array.of(solid(colourRef(p, m, 'canvas'))), borders: [] } });

    // Ground: linear-gradient(120deg, decorative, glow, companion), evenly spaced.
    const gp = linearPoints(S.ground.angle, GW, GH);
    const n = S.ground.roles.length;
    const ground = new ShapePath({ name: 'Ground', parent: f, frame: new Rectangle(M, M, GW, GH), style: { borders: [], fills: Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: gp.from, to: gp.to,
      stops: S.ground.roles.map((role, i) => ({ position: i / (n - 1), color: col(p, m, role).sketch })) } }) } });
    rounded(ground, SEED.shape.radius);

    // Resin shell, centred.
    const sx = M + (GW - shellW) / 2, sy = M + S.ground.padding;
    materialPlate(f, 'Resin', p, m, sx, sy, shellW, shellH);

    // Haze card. CSS paints the card's own inset shadows (its background phase, clipped
    // to the padding box, 1pt inside the transparent border, radius - border) first; the
    // card isolates, so its z-index:-1 ::before (the feathered 80% fill, same padding
    // box) paints above them. So: edge first, then the fill, then the text.
    const cx = sx + 1 + S.shell.padding, cy = sy + 1 + S.shell.padding;
    const b = S.card.border;
    const edgeSh = shadowStyle(T.elevation.hazeInResin);
    const edge = new ShapePath({ name: 'Haze edge', parent: f, frame: new Rectangle(cx + b, cy + b, cardW - 2 * b, cardH - 2 * b), style: { fills: [], borders: [], innerShadows: edgeSh.innerShadows } });
    rounded(edge, SEED.shape.radius - b);
    materialPlate(f, 'Haze', p, m, cx + b, cy + b, cardW - 2 * b, cardH - 2 * b);

    // Crisp text above the feathered fill.
    const tx = cx + b + S.card.padding, ty = cy + b + S.card.padding;
    const h = text(f, S.heading.text, 'Type/' + cap(m) + '/title', new Rectangle(tx, ty, textW, hLead), { name: 'Heading', weight: S.heading.weight, color: col(p, m, S.heading.colour).sketch });
    h.style.fontSize = S.heading.size;
    h.style.lineHeight = hLead;
    h.style.kerning = Math.round(S.heading.tracking * S.heading.size * 100) / 100;
    h.frame = new Rectangle(tx, ty, textW, hLead);
    const body = text(f, S.body.text, 'Type/' + cap(m) + '/' + S.body.step, new Rectangle(tx, ty + hLead + S.heading.gap, textW, bodyH), { name: 'Body', color: col(p, m, S.body.colour).sketch });
    body.adjustToFit();
    out.push({ mode: m, frame: Array.of(FW, FH), ground: Array.of(GW, GH), shell: Array.of(sx, sy, shellW, shellH), card: Array.of(cx, cy, cardW, cardH), bodyH, bodyAfter: body.frame.height, headingH: h.frame.height, bodyStep: bodyStep && bodyStep.size });
  });
  LOG.hazeOverResin = (LOG.hazeOverResin || []).concat(out);
  return Math.max.apply(null, out.map((o) => o.frame[1]));
}

// ------------------------------------------------------------ components
// The button (catalogue "button", surface "control"): a Resin shell, an 8pt-inset
// feathered Haze pad (tinted on primary/secondary, absent on quiet), a light layer
// under the pad (sheen, glow, tint; inset 2, blurred 2), and the label. Values from
// record.control (transcribed from prismata.css, cited there).
function sheenFill(K, w, h, position, opacity) {
  // A linear gradient on a box `size` times the button's width, placed at
  // background-position `position` (CSS: offset = (w - size*w) * position).
  const bw = K.light.sheen.size * w, ox = (w - bw) * position;
  const pts = linearPoints(K.light.sheen.angle, bw, h);
  const toShape = (q) => ({ x: (ox + q.x * bw) / w, y: q.y });
  const c = K.light.sheen.colour;
  return { fillType: 'Gradient', gradient: { gradientType: 'Linear', from: toShape(pts.from), to: toShape(pts.to),
    stops: K.light.sheen.stops.map((st) => ({ position: st[0], color: hexA(c, st[1] * opacity) })) } };
}
function lightFills(p, m, K, w, h, sheenPos) {
  const glow = col(p, m, K.light.glow.colour), cc = col(p, m, 'control-color'), cl = col(p, m, 'control-light');
  const rx = Math.SQRT2 * Math.max(K.light.glow.at[0], 1 - K.light.glow.at[0]), ry = Math.SQRT2 * 1;
  const tint = linearPoints(K.light.tint.angle, w, h);
  // Sketch paints fills bottom-up: tint, glow, then the sheen on top (CSS order reversed).
  return Array.of(
    { fillType: 'Gradient', gradient: { gradientType: 'Linear', from: tint.from, to: tint.to, stops: Array.of({ position: 0, color: cc.sketch }, { position: 0.6, color: hexA(cc.rgb, 0) }, { position: 1, color: cl.sketch }) } },
    { fillType: 'Gradient', gradient: { gradientType: 'Radial', from: { x: K.light.glow.at[0], y: K.light.glow.at[1] }, to: { x: K.light.glow.at[0] + rx, y: K.light.glow.at[1] }, aspectRatio: (ry * h) / (rx * w),
      stops: Array.of({ position: 0, color: glow.sketch }, { position: K.light.glow.stop, color: hexA(glow.rgb, 0) }, { position: 1, color: hexA(glow.rgb, 0) }) } },
    sheenFill(K, w, h, sheenPos, 1));
}
// A state's shadows (record.control.states.<state>.elevation, R-3): start from an
// elevation in the record, keep/scale its outer and inner layers, then add layers in
// palette roles with a per-mode alpha. Returns layers in the record's own form.
const scaleFor = (v, m) => v == null ? 1 : typeof v === 'object' ? v[m] : v; // a number, or {light, dark}
function stateElevation(p, m, spec) {
  const T = SEED.palettes[p][m];
  if (!spec) return T.elevation.float;
  const base = T.elevation[spec.base], out = [];
  const pick = (inner, rule) => base.filter((l) => !!l.inner === inner).filter((l, i) => !rule || !rule.keep || rule.keep.indexOf(i) !== -1);
  pick(false, spec.outer).forEach((l) => { const o = spec.outer || {}, a = Math.min(1, l.colour.alpha * scaleFor(o.alphaScale, m));
    out.push({ inner: false, x: l.x, y: l.y * (o.yScale || 1), blur: l.blur * (o.blurScale || 1), spread: l.spread, colour: { rgb: l.colour.rgb, alpha: a, sketch: hexA(l.colour.rgb, a) } }); });
  pick(true, spec.inner).forEach((l) => { const o = spec.inner || {}, a = Math.min(1, l.colour.alpha * scaleFor(o.alphaScale, m));
    out.push({ inner: true, x: l.x, y: l.y, blur: l.blur, spread: l.spread, colour: { rgb: l.colour.rgb, alpha: a, sketch: hexA(l.colour.rgb, a) } }); });
  addedLayers(p, m, spec.add).forEach((l) => out.push(l));
  return out;
}
// A per-mode value: {light, dark} picks the mode's; anything else is shared.
const forMode = (v, m) => v && typeof v === 'object' && !Array.isArray(v) && ('light' in v || 'dark' in v) ? v[m] : v;
// A colour in a palette role, optionally lifted toward white or sunk toward black
// (R-3 dark: the deep ink is canvas half-way to black; prismatic light is a role a
// quarter toward white). Returns rgb only; alpha comes from the layer.
function inkOf(p, m, s) {
  const c = col(p, m, s.role).rgb;
  if (!s.toward) return c;
  const t = s.toward === 'white' ? 255 : 0;
  return c.map((v) => Math.round(v + (t - v) * s.amount));
}
// Layers a state adds (R-3, R-6): a list shared by both modes (alpha per mode), or
// {light: [...], dark: [...]}, each mode with its own recipe.
function addedLayers(p, m, add) {
  return (forMode(add, m) || []).map((l) => { const rgb = inkOf(p, m, l), a = forMode(l.alpha, m);
    return { inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, spread: 0, colour: { rgb, alpha: a, sketch: hexA(rgb, a) } }; });
}
// The shell's fills: Resin's fill, plus a convex face (R-3 hover) when the state has one.
function shellFills(p, m, K, S, w, h) {
  const fills = Array.of(solid(colourRef(p, m, K.shell.fill)));
  if (S.convex) {
    const C = forMode(S.convex, m), pts = linearPoints(S.convex.angle, w, h);
    fills.push({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: pts.from, to: pts.to,
      stops: Array.of({ position: 0, color: hexA(inkOf(p, m, C.from), forMode(C.from.alpha, m)) }, { position: 1, color: hexA(inkOf(p, m, C.to), forMode(C.to.alpha, m)) }) } });
  }
  return fills;
}
// The bulge across the whole face (R-3 hover): above the pad, under the label, so the
// pad bulges with the shell. A linear face (lit top, shaded bottom) and inner edges.
function faceLayer(parent, p, m, F, X, Y, w, h, r) {
  const M = F[m], pts = linearPoints(F.angle, w, h), L0 = addedLayers(p, m, M.inner);
  const sh = shadowStyle(dkOn(m, 'q9', p) ? boostLayers(L0, DKR().q9.boost) : L0); // 1A: a face is the convex state's
  const face = new ShapePath({ name: 'Face', parent, frame: new Rectangle(X, Y, w, h), style: { borders: [], innerShadows: sh.innerShadows,
    fills: Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: pts.from, to: pts.to,
      stops: M.stops.map((st) => ({ position: st.at, color: hexA(inkOf(p, m, st), st.alpha) })) } }) } });
  rounded(face, r);
  return face;
}
// Motion (R-7): CSS cubic-bezier progress, a track's progress at a time, and an
// in-between state for the loading transitions. Shading layers that both states share
// change alpha; a layer only one state has fades in or out (a storyboard of the shading,
// not a renderer's exact interpolation).
function easeAt(pts, x) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const B = (a, b, t) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 50; i++) { t = (lo + hi) / 2; if (B(pts[0], pts[2], t) < x) lo = t; else hi = t; }
  return B(pts[1], pts[3], t);
}
function trackAt(tr, ms) { return easeAt(SEED.motion.easing[tr.easing], (ms - tr.delay) / SEED.motion[tr.duration]); }
function shellLayers(p, m, name) {
  // CocoaScript trap: `return T.elevation.float` (or `.float` as a ternary branch) came back
  // undefined here; reading ['float'] into a temporary works.
  const S = SEED.control.states[name] || {}, T = SEED.palettes[p][m];
  if (S.elevation) return stateElevation(p, m, S.elevation);
  const resting = T.elevation['float'];
  return resting;
}
function tweenLayers(fromLayers, toLayers, q) {
  const key = (l) => Array.of(!!l.inner, l.x, l.y, l.blur, l.colour.rgb.join('.')).join('|');
  const withA = (l, a) => Object.assign({}, l, { colour: { rgb: l.colour.rgb, alpha: a, sketch: hexA(l.colour.rgb, a) } });
  const used = {}, out = [];
  fromLayers.forEach((a) => { let j = -1; toLayers.forEach((b, i) => { if (j < 0 && !used[i] && key(b) === key(a)) j = i; });
    if (j >= 0) { used[j] = 1; out.push(withA(a, a.colour.alpha * (1 - q) + toLayers[j].colour.alpha * q)); } else out.push(withA(a, a.colour.alpha * (1 - q))); });
  toLayers.forEach((b, i) => { if (!used[i]) out.push(withA(b, b.colour.alpha * q)); });
  return out.filter((l) => l.colour.alpha > 0.0005);
}
function tweenState(p, m, T, ms) {
  const L = SEED.control.states.loading, at = {}, enter = !!T.from;
  T.tracks.forEach((tr) => { at[tr.part] = trackAt(tr, ms); });
  const nameA = enter ? T.from : 'loading', nameB = enter ? 'loading' : T.to, SA = SEED.control.states[nameA] || {}, SB = SEED.control.states[nameB] || {};
  const q = at.shape, lerp = (a, b) => a + (b - a) * q, n = (v, d) => v == null ? d : v, held = (v) => enter ? v : 1 - v;
  const layersA = shellLayers(p, m, nameA), layersB = shellLayers(p, m, nameB);
  const layers = tweenLayers(layersA, layersB, q);
  return { tween: true, name: (enter ? 'Enter ' : 'Exit ') + ms + 'ms', ms: ms, layers: layers,
    translateY: lerp(n(SA.translateY, 0), n(SB.translateY, 0)), lightOpacity: lerp(n(SA.lightOpacity, 1), n(SB.lightOpacity, 1)), padSqueeze: lerp(n(SA.padSqueeze, 0), n(SB.padSqueeze, 0)),
    progress: L.progress, sweep: L.sweep, lead: held(at.width), ringAlpha: held(at.ring), sweepAlpha: at.sweep == null ? null : held(at.sweep) };
}
// The loading ring (R-6): a track and a comet arc. scale draws it larger for close reading
// (size and stroke both scale); arc false draws the track alone.
function progressRing(parent, p, m, PR, rx, ry, ink, rotation, scale, arcOn) {
  const k = scale || 1, size = PR.size * k, stroke = PR.stroke * k;
  const track = new ShapePath({ name: 'Progress track', shapeType: ShapePath.ShapeType.Oval, parent, frame: new Rectangle(rx, ry, size, size), style: { fills: [],
    borders: Array.of({ color: ink ? hexA(ink.rgb, PR.inkTrackAlpha) : colourRef(p, m, PR.track.role), thickness: stroke, position: 'Inside' }) } });
  if (arcOn === false) return { track, arc: null };
  const arc = new ShapePath({ name: 'Progress arc', shapeType: ShapePath.ShapeType.Oval, parent, frame: new Rectangle(rx, ry, size, size), style: { fills: [],
    borders: Array.of({ fillType: 'Gradient', thickness: stroke, position: 'Inside', gradient: { gradientType: 'Angular', from: { x: 0.5, y: 0 }, to: { x: 0.5, y: 1 },
      stops: PR.arc.map((st) => { const c = ink || col(p, m, st[1]); return { position: st[0], color: hexA(c.rgb, st[2]) }; }) } }) } });
  arc.transform.rotation = rotation || 0;
  return { track, arc };
}
// opts (batch 2, for the other actions; absent for the confirmed button): name, h, w, r,
// icon (draws a glyph: fn(g, x, y, size, ink)), iconSize, tint (R-31: selected and its kin),
// signal (R-30 ink pair on the pad and label), noPad, labelInk.
function button(parent, p, m, variant, state, x, y, label, frameNo, opts) {
  const K = SEED.control, T = SEED.palettes[p][m], O = opts || {};
  const tw = typeof state === 'object' ? state : null, stName = tw ? 'tween' : state; // a tween state (R-7) or a state's name
  const g = new Group({ name: O.name ? O.name + ' / ' + (tw ? tw.name : state) : ('Button / ' + cap(variant) + ' / ' + (tw ? tw.name : cap(state))), parent });
  state = stName;
  const inkC = O.signal ? col(p, m, O.signal + '-ink') : col(p, m, O.labelInk || K.labelInk[variant]);
  const lab = label ? text(g, label, 'Type/' + cap(m) + '/label', new Rectangle(0, 0, 400, 21), { name: 'Label', color: inkC.sketch, weight: K.labelWeight }) : null;
  if (lab) { lab.fixedWidth = false; lab.adjustToFit(); }
  const labW = lab ? lab.frame.width : 0, IS = O.icon ? (O.iconSize || 20) : 0, iconLead = O.icon && lab ? IBOX(IS) + SPF().gap : 0; // 10A: the comfortable gap (core: 8)
  const S = tw || K.states[state] || {}, PR = S.progress;
  // loading: the ring and its gap lead the label; with no label or glyph after it the ring has no gap and sits in the centre
  // (it was set 8pt left of centre in every icon-only loading button: the media buffering state, Meridian 2026-12-06)
  const lead = PR ? (PR.size + (lab || O.icon ? ringGap(PR) : 0)) * (S.lead == null ? 1 : S.lead) : 0;
  const h = O.h || K.height, w = O.w || (lab ? Math.round(labW + lead + iconLead + 2 * (O.padX || K.padX) + 2) : h), r = O.r == null ? h / 2 : O.r;
  const dy = S.translateY || 0;
  const X = x, Y = y + dy;
  // focus ring first (below): outline 2 at offset 3, plus the feathered halo
  if (state === 'focus') {
    const halo = shadowStyle(T.elevation.focus);
    const hs = new ShapePath({ name: 'Focus halo', parent: g, frame: new Rectangle(X, Y, w, h), style: { fills: Array.of({ fillType: 'Color', color: '#FFFFFF00' }), borders: [], shadows: halo.shadows } });
    rounded(hs, r);
    const o = SEED.focus.coreOffset + SEED.focus.coreWidth;
    const ring = new ShapePath({ name: 'Focus core', parent: g, frame: new Rectangle(X - o, Y - o, w + 2 * o, h + 2 * o), style: { fills: [], borders: Array.of({ color: colourRef(p, m, 'focus-core'), thickness: SEED.focus.coreWidth, position: 'Inside' }) } });
    rounded(ring, r + o);
  }
  // shell
  const fl0 = T.elevation['float'], L0 = S.layers || (S.elevation ? stateElevation(p, m, S.elevation) : fl0);
  const boost = (dkOn(m, 'q9', p) && DKR().q9.buttonStates.indexOf(state) !== -1) ? DKR().q9.boost : 1; // 1A
  const sh = shadowStyle(boost !== 1 ? boostLayers(L0, boost) : L0);
  const shell = new ShapePath({ name: 'Shell', parent: g, frame: new Rectangle(X, Y, w, h), style: {
    fills: shellFills(p, m, K, S, w, h),
    borders: Array.of({ color: variant === 'danger' ? colourRef(p, m, K.boundary.danger) : colourRef(p, m, K.shell.rim), thickness: 1, position: 'Inside', fillType: 'Color' }),
    shadows: sh.shadows, innerShadows: sh.innerShadows,
    blurs: Array.of(glassBlur(T, 'resin')) } });
  rounded(shell, r);
  if (dkOn(m, 'q10', p) && DKR().q10.variants.indexOf(variant) !== -1) { const Lf = DKR().q10.lift; // 2A
    rounded(new ShapePath({ name: 'Resting face lift', parent: g, frame: new Rectangle(X, Y, w, h), style: { fills: Array.of(solid(hexA(Lf.rgb, Lf.alpha))), borders: [] } }), r); }
  // light (::after, under the pad)
  const li = K.light.inset;
  const light = new ShapePath({ name: 'Light', parent: g, frame: new Rectangle(X + li, Y + li, w - 2 * li, h - 2 * li), style: {
    fills: lightFills(p, m, K, w - 2 * li, h - 2 * li, state === 'hover' ? K.states.hover.sheenPosition : K.light.sheen.restPosition), borders: [],
    blurs: Array.of({ blurType: 'Gaussian', radius: K.light.blur, enabled: true }) } });
  rounded(light, r - li);
  if (S.lightOpacity != null && S.lightOpacity !== 1) light.style.opacity = S.lightOpacity;
  // pad (::before)
  const padRole = O.noPad ? null : K.pad.fills[variant];
  if (padRole) {
    const pi = K.pad.inset + (S.padSqueeze || 0); // pressed squeezes the pad (R-3)
    const pad = new ShapePath({ name: 'Pad', parent: g, frame: new Rectangle(X + pi, Y + pi, w - 2 * pi, h - 2 * pi), style: {
      fills: Array.of(solid(O.padDarken ? darker(p, m, padRole, O.padDarken).sketch : colourRef(p, m, O.signal ? O.signal + '-surface' : padRole))), borders: [],
      blurs: Array.of({ blurType: 'Gaussian', radius: T.materials.haze.feather, enabled: true }) } });
    rounded(pad, r - pi);
  }
  if (S.face) faceLayer(g, p, m, S.face, X, Y, w, h, r);
  if (O.tint) { const pi = K.pad.inset; selectedTint(g, p, m, X + pi, Y + pi, w - 2 * pi, h - 2 * pi, Math.max(0, r - pi)); }
  if (dkOn(m, 'q14', p) && variant === DKR().q14.variant && state === DKR().q14.state) // 3A: the red kept over the hover's lights
    rounded(new ShapePath({ name: 'Danger rim', parent: g, frame: new Rectangle(X, Y, w, h), style: { fills: [], borders: Array.of({ color: colourRef(p, m, DKR().q14.rim), thickness: 1, position: 'Inside', fillType: 'Color' }) } }), r);
  // loading (R-6): the ring before the label (R-8 moved the glint to skeletons; drawn only if the record has one)
  const cx0 = X + (w - (labW + lead + iconLead + (lab ? 0 : IS))) / 2;
  if (O.icon) O.icon(g, cx0 + lead + (lab ? IPAD(IS) : 0), Y + (h - IS) / 2, IS, inkC);
  if (PR && S.sweep) {
    const fn = frameNo == null ? 1 : frameNo, SW = S.sweep, pi = K.pad.inset;
    const pos = frameNo == null ? SW.rest : SW.positions[fn % SW.positions.length];
    const sweep = new ShapePath({ name: 'Sweep', parent: g, frame: new Rectangle(X + pi, Y + pi, w - 2 * pi, h - 2 * pi), style: { borders: [],
      fills: Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: { x: pos - SW.width / 2, y: 0.5 }, to: { x: pos + SW.width / 2, y: 0.5 },
        stops: SW.stops.map((st) => { const c = col(p, m, st[1]); return { position: st[0], color: hexA(c.rgb, st[2]) }; }) } }),
      blurs: Array.of({ blurType: 'Gaussian', radius: T.materials.haze.feather, enabled: true }) } });
    rounded(sweep, r - pi);
    if (S.sweepAlpha != null) sweep.style.opacity = S.sweepAlpha;
  }
  if (PR) {
    const rx = cx0, ry = Y + (h - PR.size) / 2;
    const inkRole = PR.inkOn && PR.inkOn[variant], ink = inkRole && col(p, m, inkRole); // tinted pads: the label's ink
    const ring = progressRing(g, p, m, PR, rx, ry, ink, PR.frames[(frameNo == null ? 0 : frameNo) % PR.frames.length]);
    if (S.ringAlpha != null) { ring.arc.style.opacity = S.ringAlpha; ring.track.style.opacity = S.ringAlpha; }
  }
  // label on top
  if (lab) {
    lab.index = g.layers.length - 1;
    if (O.w && !O.icon && !lead) { lab.fixedWidth = true; lab.style.alignment = 'center'; lab.frame = new Rectangle(X, Y + (h - lab.frame.height) / 2, w, lab.frame.height); } // a fixed-width shell centres its label
    else lab.frame = new Rectangle(cx0 + lead + iconLead, Y + (h - lab.frame.height) / 2, lab.frame.width, lab.frame.height);
  }
  if (state === 'disabled') g.style.opacity = K.states.disabled.opacity;
  LOG.buttons = (LOG.buttons || []).concat(Array.of({ board: String(parent.name), mode: m, variant, state: tw ? tw.name : state, frame: frameNo == null ? null : frameNo, shell: Array.of(X, Y, w, h) }));
  g.adjustToFit();
  return { group: g, w };
}
function pageComponents(doc, page) {
  page.name = 'Components';
  const variants = Array.of('neutral', 'primary', 'secondary', 'quiet', 'danger');
  const states = Array.of('default', 'hover', 'pressed', 'focus', 'disabled', 'loading');
  const label = { neutral: 'Continue', primary: 'Save changes', secondary: 'Share', quiet: 'Cancel', danger: 'Delete' };
  const CW = 220, RH = 96, W = 140 + states.length * CW, H = 120 + variants.length * RH;
  const p = 'prism';
  MODES.forEach((m, mi) => {
    const f = frame(page, 'Button / ' + cap(p) + ' / ' + cap(m), 0, mi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    contentScene(f, p, m, W, H, Array.of({ role: 'decorative', cx: 330, cy: 210, r: 90 }, { role: 'companion', cx: 760, cy: 420, r: 80 }, { role: 'glow', cx: 1000, cy: 150, r: 70 }), { grid: false });
    text(f, 'Button — Resin shell, Haze pad, light, label; hover bulges (convex), pressed bends in (concave), loading is held (see REVIEW.md).', 'Type/' + cap(m) + '/caption', new Rectangle(32, 24, W - 64, 20));
    states.forEach((st, si) => text(f, st, 'Type/' + cap(m) + '/caption', new Rectangle(140 + si * CW, 64, CW - 20, 20), { name: st + ' heading', color: col(p, m, 'muted').sketch }));
    variants.forEach((v, vi) => {
      text(f, v, 'Type/' + cap(m) + '/caption', new Rectangle(32, 120 + vi * RH + 14, 100, 20), { name: v + ' heading', color: col(p, m, 'muted').sketch });
      states.forEach((st, si) => button(f, p, m, v, st, 140 + si * CW, 120 + vi * RH, label[v]));
    });
  });
  LOG.steps.push('buttons ' + variants.length * states.length * 2);
  // Every palette on one sheet per mode (Meridian, 4 December, answer 5A): each palette on its
  // own Plastic ground, the states that bend the material.
  const PS = Array.of('default', 'hover', 'pressed', 'loading'), pal = Object.keys(SEED.palettes);
  const BW = 140 + PS.length * CW, BH = 100 + variants.length * RH, COLS = 2, GX = 40, GY = 40;
  const SW = 64 + COLS * BW + (COLS - 1) * GX, SH = 104 + Math.ceil(pal.length / COLS) * (BH + GY) - GY + 32;
  MODES.forEach((m, mi) => {
    const f = frame(page, 'Button / All palettes / ' + cap(m), mi * (SW + 80), 2 * (H + 80), SW, SH);
    plasticGround(f, 'prism', m, SW, SH);
    const T = 'Type/' + cap(m) + '/';
    text(f, 'Button in every palette, ' + m + ' mode: default, hover (convex), pressed (concave) and loading (held), each palette on its own Plastic. The same recipes as Prism, from the record. The six-palette sheet was approved on 4 December (3A); these eight palettes (R-33) have not been reviewed.', T + 'caption', new Rectangle(32, 24, SW - 64, 40), { name: 'Caption' });
    pal.forEach((p, pi) => {
      const bx = 32 + (pi % COLS) * (BW + GX), by = 88 + Math.floor(pi / COLS) * (BH + GY);
      const g = clipGroup(f, 'Palette / ' + cap(p), new Rectangle(0, 0, BW, BH), SEED.shape.frostRadius);
      plasticGround(g, p, m, BW, BH);
      contentScene(g, p, m, BW, BH, Array.of({ role: 'decorative', cx: 300, cy: 200, r: 80 }, { role: 'companion', cx: 760, cy: 420, r: 70 }), { grid: false });
      const muted = col(p, m, 'muted').sketch;
      text(g, cap(p), T + 'label', new Rectangle(32, 20, 300, 21), { name: 'Palette name', color: col(p, m, 'text').sketch, weight: 600 });
      PS.forEach((st, si) => text(g, st, T + 'caption', new Rectangle(140 + si * CW, 56, CW - 20, 20), { name: st + ' heading', color: muted }));
      variants.forEach((v, vi) => {
        text(g, v, T + 'caption', new Rectangle(32, 100 + vi * RH + 14, 100, 20), { name: v + ' heading', color: muted });
        PS.forEach((st, si) => button(g, p, m, v, st, 140 + si * CW, 100 + vi * RH, label[v]));
      });
      g.adjustToFit(); g.frame = new Rectangle(bx, by, BW, BH);
    });
  });
  LOG.steps.push('buttons all palettes ' + pal.length * variants.length * PS.length * 2);
}

// Motion Studies: every animation board in one place (Meridian, 4 December). Each
// board shows its motion as frames at the record's times, with the timing beside it.
function pageMotionStudies(doc, page) {
  page.name = 'Motion Studies';
  const label = { neutral: 'Continue', primary: 'Save changes', secondary: 'Share', quiet: 'Cancel', danger: 'Delete' };
  const RH = 96, p = 'prism';
  // Loading in motion: frames of the ring, and the motion spec (R-6, R-11)
  const L = SEED.control.states.loading, FW = 4 * 240 + 160, FH = 120 + 3 * RH + 70;
  MODES.forEach((m, mi) => {
    const f = frame(page, 'Button loading / ' + cap(p) + ' / ' + cap(m), mi * (FW + 80), 0, FW, FH);
    plasticGround(f, p, m, FW, FH);
    text(f, 'Loading, four frames. Ring: ' + L.motion.ring + '.' + (L.motion.sweep ? ' Sweep: ' + L.motion.sweep + '.' : '') + ' Reduced motion: ' + L.motion.reducedMotion + '.', 'Type/' + cap(m) + '/caption', new Rectangle(32, 24, FW - 64, 40), { color: col(p, m, 'text').sketch });
    Array.of('primary', 'neutral', 'secondary').forEach((v, vi) => {
      text(f, v, 'Type/' + cap(m) + '/caption', new Rectangle(32, 100 + vi * RH + 14, 100, 20), { name: v + ' heading', color: col(p, m, 'muted').sketch });
      Array.of(0, 1, 2, 3).forEach((k) => button(f, p, m, v, 'loading', 160 + k * 240, 100 + vi * RH, label[v], k));
    });
  });
  LOG.steps.push('loading frames 24');
  // Entering and leaving loading (R-7): frames at the record's times, and a timing chart
  // of each part (delay, duration, easing; durations and easings are core motion tokens).
  const TR = L.transitions, MS = 2.4, TW = 160 + 5 * 240, PH = 68 + 2 * RH + 4 * 26 + 36, TH = 90 + 2 * PH + 40;
  MODES.forEach((m, mi) => {
    const f = frame(page, 'Button loading in and out / ' + cap(p) + ' / ' + cap(m), mi * (TW + 80), FH + 80, TW, TH);
    plasticGround(f, p, m, TW, TH);
    text(f, 'Entering and leaving loading. Loading shows when the work starts and ends when it resolves: no delay, no minimum time. Reduced motion: every part takes its end value at once.', 'Type/' + cap(m) + '/caption', new Rectangle(32, 24, TW - 64, 40), { color: col(p, m, 'text').sketch });
    Array.of('enter', 'exit').forEach((ph, pi) => {
      const T = TR[ph], y0 = 90 + pi * PH;
      text(f, ph === 'enter' ? 'Enter, from pressed' : 'Exit, to default', 'Type/' + cap(m) + '/caption', new Rectangle(32, y0, 300, 20), { name: ph + ' heading', color: col(p, m, 'text').sketch, weight: 600 });
      T.frames.forEach((ms, k) => text(f, ms + 'ms', 'Type/' + cap(m) + '/caption', new Rectangle(160 + k * 240, y0 + 26, 200, 20), { name: ph + ' ' + ms, color: col(p, m, 'muted').sketch }));
      Array.of('primary', 'neutral').forEach((v, vi) => {
        text(f, v, 'Type/' + cap(m) + '/caption', new Rectangle(32, y0 + 60 + vi * RH + 14, 100, 20), { name: v + ' heading', color: col(p, m, 'muted').sketch });
        T.frames.forEach((ms, k) => { // centred on the loading width: the button grows on both sides
          const st = tweenState(p, m, T, ms), PRs = L.progress, b = button(f, p, m, v, st, 160 + k * 240, y0 + 60 + vi * RH, label[v]);
          b.group.frame = new Rectangle(b.group.frame.x + (PRs.size + ringGap(PRs)) * (1 - st.lead) / 2, b.group.frame.y, b.group.frame.width, b.group.frame.height);
        });
      });
      const cy = y0 + 60 + 2 * RH;
      T.frames.forEach((ms) => new ShapePath({ name: 'Tick ' + ms, parent: f, frame: new Rectangle(160 + ms * MS, cy - 4, 1, T.tracks.length * 26 + 4), style: { fills: Array.of({ fillType: 'Color', color: hexA(col(p, m, 'muted').rgb, 0.3) }), borders: [] } }));
      T.tracks.forEach((tr, ti) => {
        const d = SEED.motion[tr.duration], yy = cy + ti * 26;
        text(f, tr.part, 'Type/' + cap(m) + '/caption', new Rectangle(32, yy, 110, 18), { name: 'track ' + tr.part, color: col(p, m, 'muted').sketch });
        const bar = new ShapePath({ name: 'Track / ' + ph + ' / ' + tr.part, parent: f, frame: new Rectangle(160 + tr.delay * MS, yy + 3, d * MS, 12), style: { fills: Array.of(solid(colourRef(p, m, 'decorative'))), borders: [] } });
        rounded(bar, 6); bar.style.opacity = 0.55;
        text(f, (tr.delay ? tr.delay + ' + ' : '') + Math.round(d) + 'ms, ' + tr.easing + ' (' + tr.duration + ')', 'Type/' + cap(m) + '/caption', new Rectangle(160 + (tr.delay + d) * MS + 10, yy, 320, 18), { name: 'track label ' + tr.part, color: col(p, m, 'text').sketch });
      });
    });
  });
  LOG.steps.push('loading transitions 40');
  const sy = FH + 80 + TH + 80, SH = skeletonBoards(page, p, sy);
  const ry = sy + SH + 80, RHt = stillFrameBoards(page, p, ry, label);
  barStillFrameBoards(page, p, ry + RHt + 80);
  if (!RETIRED.on) { motionBoardsControlsForms(page, p, 3200); motionBoardsBatch3(page, p, 5400); motionBoardsNeumorphicStudy(page, p, 7800); motionTimingBoards(page, p, 9760); } // step 10: today's motion and the NM-1 and M-6 studies leave the folder
  // Ruled motion (R-45, 8A): every board that shows motion lives on this page (4 December).
  const right = Math.max.apply(null, page.layers.map((l) => l.frame.x + l.frame.width));
  ruledMotionBoards(page, p, right + 400);
}
// Core’s indeterminate bar (record.progressBar): a pill track and a segment. segment false
// draws the track alone. Drawn only for the still-frame question; not designed yet.
function progressBar(parent, p, m, B, x, y, w, segmentOn) {
  const h = B.height, S = B.stillSegment;
  const track = rounded(new ShapePath({ name: 'Bar track', parent, frame: new Rectangle(x, y, w, h), style: { fills: Array.of(solid(colourRef(p, m, B.track))), borders: [] } }), h / 2);
  if (segmentOn === false) return { track, segment: null };
  const sw = Math.round(S.width * w), sx = x + Math.round(S.centre * w - sw / 2);
  const segment = rounded(new ShapePath({ name: 'Bar segment', parent, frame: new Rectangle(sx, y, sw, h), style: { fills: Array.of(solid(colourRef(p, m, B.fill))), borders: [] } }), h / 2);
  return { track, segment };
}

// The indeterminate bar under reduced motion, two ways (open question 2). Left: a partial
// segment, as R-12 has the rings stop on their arc; its width and place are our proposal
// (record.progressBar.stillSegment). Right: core’s rule for activity-travel, the whole
// track. The middle row puts a ring (ruled, R-12) and a bar in one view.
function barStillFrameBoards(page, p, y0) {
  const B = SEED.progressBar, PR = SEED.control.states.loading.progress, LX = 32, C = Array.of(220, 680), BW = 300, W = 1140, H = 120 + 80 + 110 + 150 + 30;
  const RB = SEED.motion.reduced && SEED.motion.reduced['activity-travel'], ruled = RB && RB.still === 'partial segment';
  const heads = ruled ? Array.of('Partial segment: every bar (R-13)', 'Whole track: core’s rule, replaced') : Array.of('Partial segment: as the rings (proposal)', 'Whole track: core’s rule (activity-travel)');
  MODES.forEach((m, mi) => {
    const f = frame(page, 'Bar still frame / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), y0, W, H);
    plasticGround(f, p, m, W, H);
    const cs = 'Type/' + cap(m) + '/caption', ls = 'Type/' + cap(m) + '/label', ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    text(f, ruled ? 'Reduced motion: where the indeterminate bar stops. Ruled (R-13): every indeterminate bar holds still on a partial segment (left), ' + Math.round(B.stillSegment.width * 100) + '% of the track, centred, touching neither end, as every loader ring stops on its arc (R-12). Right, for comparison, core’s rule it replaces: "the whole track visible. A segment frozen part of the way along reports a measurement nobody took." Core’s bar as its catalogue draws it; not designed in the baseline yet.' : 'Reduced motion: where the indeterminate bar stops. Left, a partial segment, as every loader ring now stops on its arc (R-12): ' + Math.round(B.stillSegment.width * 100) + '% of the track, centred, so it touches neither end and does not read as a percentage (our proposal). Right, core’s rule: "the whole track visible. A segment frozen part of the way along reports a measurement nobody took." Core’s bar as its catalogue draws it; not designed in the baseline yet.', cs, new Rectangle(32, 24, W - 64, 60), { color: ink });
    heads.forEach((hd, ci) => text(f, hd, cs, new Rectangle(C[ci], 96, 420, 20), { name: 'heading ' + (ci ? 'whole track' : 'partial segment'), color: ink, weight: 600 }));
    const side = (ci) => (ci ? 'Whole track' : 'Partial segment');
    // the bar with its label
    const y1 = 136;
    text(f, 'the bar', cs, new Rectangle(LX, y1 + 4, 170, 20), { name: 'bar heading', color: muted });
    C.forEach((cx, ci) => {
      const g = new Group({ name: side(ci) + ' / Bar', parent: f });
      text(g, 'Uploading 3 files', ls, new Rectangle(cx, y1, 300, 21), { name: 'Bar text', color: ink });
      progressBar(g, p, m, B, cx, y1 + 32, BW, !ci);
      g.adjustToFit();
    });
    // a ring and a bar in one view
    const y2 = y1 + 80;
    text(f, 'a ring and a bar in one view', cs, new Rectangle(LX, y2 + 4, 170, 40), { name: 'mixed heading', color: muted });
    C.forEach((cx, ci) => {
      const g = new Group({ name: side(ci) + ' / With ring', parent: f });
      progressRing(g, p, m, PR, cx, y2 + 2, null, PR.frames[0], 1, true);
      text(g, 'Loading results', ls, new Rectangle(cx + PR.size + ringGap(PR), y2, 200, 21), { name: 'Ring text', color: ink });
      progressBar(g, p, m, B, cx, y2 + 40, BW, !ci);
      g.adjustToFit();
    });
    // in a card: Haze on Resin, as the skeleton’s card
    const y3 = y2 + 110;
    text(f, 'in a card', cs, new Rectangle(LX, y3 + 4, 170, 20), { name: 'card heading', color: muted });
    C.forEach((cx, ci) => {
      const g = new Group({ name: side(ci) + ' / Card', parent: f });
      materialPlate(g, 'Resin', p, m, cx, y3, BW + 76, 124);
      materialPlate(g, 'Haze', p, m, cx + 14, y3 + 14, BW + 48, 96);
      text(g, 'Syncing library', ls, new Rectangle(cx + 38, y3 + 34, 260, 21), { name: 'Card title', color: ink });
      progressBar(g, p, m, B, cx + 38, y3 + 70, BW, !ci);
      g.adjustToFit();
    });
  });
  LOG.steps.push('bar still frames 2');
  return H;
}


// The loading ring under reduced motion, two ways, for Meridian to choose (open question 2).
// Left: the baseline today, the ring stops on its arc (R-6). Right: core's rule for
// activity-turn, the whole track and nothing turning. Drawn from the same ring; the
// right-hand column only leaves the arc out. The loader row borrows the button's ring; the
// Loader itself was drawn later, in batch 3 (the Feedback page).
function stillFrameBoards(page, p, y0, label) {
  const PR = SEED.control.states.loading.progress, RH = 96, LX = 32, C = Array.of(220, 680), W = 1140, H = 120 + 3 * RH + 130 + 90;
  const RD = SEED.motion.reduced && SEED.motion.reduced['activity-turn'], ruled = RD && RD.still === 'partial arc';
  const heads = ruled ? Array.of('Partial arc: every loader (R-12)', 'Whole track: core’s rule, replaced') : Array.of('Partial arc: the baseline today', 'Whole track: core’s rule (activity-turn)');
  MODES.forEach((m, mi) => {
    const f = frame(page, 'Loading still frame / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), y0, W, H);
    plasticGround(f, p, m, W, H);
    const cs = 'Type/' + cap(m) + '/caption';
    text(f, ruled ? 'Reduced motion: where the loading ring stops. Ruled (R-12): every loader holds still on its partial arc (left). Right, for comparison, core’s rule it replaces:' + ' "the whole track visible and nothing turning. Never a partial arc, which reports a measurement nobody took."' : 'Reduced motion: where the loading ring stops. Left, the baseline today: the ring holds still on its arc. Right, core’s rule for every loader: "the whole track visible and nothing turning. Never a partial arc, which reports a measurement nobody took." Same ring; the right only leaves the arc out.', cs, new Rectangle(32, 24, W - 64, 40), { color: col(p, m, 'text').sketch });
    heads.forEach((hd, ci) => text(f, hd, cs, new Rectangle(C[ci], 84, 420, 20), { name: 'heading ' + (ci ? 'whole track' : 'partial arc'), color: col(p, m, 'text').sketch, weight: 600 }));
    Array.of('primary', 'neutral', 'secondary').forEach((v, vi) => {
      const y = 120 + vi * RH;
      text(f, v + ' button', cs, new Rectangle(LX, y + 14, 170, 20), { name: v + ' heading', color: col(p, m, 'muted').sketch });
      C.forEach((cx, ci) => {
        const b = button(f, p, m, v, 'loading', cx, y, label[v]);
        b.group.name = (ci ? 'Whole track / ' : 'Partial arc / ') + cap(v);
        if (ci) b.group.layers.filter((l) => String(l.name) === 'Progress arc').forEach((l) => l.remove());
      });
    });
    const ey = 120 + 3 * RH + 10;
    text(f, 'the ring, 4x', cs, new Rectangle(LX, ey + 22, 170, 20), { name: 'enlarged heading', color: col(p, m, 'muted').sketch });
    C.forEach((cx, ci) => { const g = new Group({ name: (ci ? 'Whole track' : 'Partial arc') + ' / Enlarged', parent: f }); progressRing(g, p, m, PR, cx + 20, ey, null, PR.frames[0], 4, !ci); g.adjustToFit(); });
    const ly = ey + 130;
    text(f, 'a loader beside text (the button’s ring; see Feedback)', cs, new Rectangle(LX, ly - 2, 180, 40), { name: 'loader heading', color: col(p, m, 'muted').sketch });
    C.forEach((cx, ci) => {
      const g = new Group({ name: (ci ? 'Whole track' : 'Partial arc') + ' / Loader', parent: f });
      progressRing(g, p, m, PR, cx + 20, ly, null, PR.frames[0], 1, !ci);
      text(g, 'Loading results', 'Type/' + cap(m) + '/label', new Rectangle(cx + 20 + PR.size + ringGap(PR), ly - 2, 200, 21), { name: 'Loader text', color: col(p, m, 'text').sketch });
      g.adjustToFit();
    });
  });
  LOG.steps.push('loading still frames ' + 2);
  return H;
}

// Skeleton (R-8): placeholder shapes on the alternate surface, and the prismatic glint
// that used to cross the loading button's pad. One band crosses the whole group, so the
// shapes light in turn; it enters and leaves beyond the group's edges. Frames at the
// record's times, plus reduced motion (no glint). The card is Haze on Resin.
function glintCentre(SK, ms) { const G = SK.glint; return -G.width / 2 + (1 + G.width) * ms / SK.motion.period; }
function skeletonBone(parent, p, m, x, y, w, h, r, gx, gw, centre) {
  const SK = SEED.skeleton, G = SK.glint, on = dkOn(m, 'q13', p), Q = on ? DKR().q13 : null; // 5A
  const fills = Array.of(on ? solid(hexA(col(p, m, SK.fill).rgb.map((v, j) => Math.round(v + (col(p, m, Q.bone.role).rgb[j] - v) * Q.bone.amount)), 1)) : solid(colourRef(p, m, SK.fill)));
  if (centre != null) {
    const cx = gx + centre * gw, bw = G.width * gw;
    fills.push({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: { x: (cx - bw / 2 - x) / w, y: 0.5 }, to: { x: (cx + bw / 2 - x) / w, y: 0.5 },
      stops: (on ? Q.sweep : G.stops).map((st) => ({ position: st[0], color: hexA(col(p, m, st[1]).rgb, st[2]) })) } });
  }
  return rounded(new ShapePath({ name: 'Bone', parent, frame: new Rectangle(x, y, w, h), style: { fills, borders: [] } }), r);
}
function skeletonBoards(page, p, y0) {
  const SK = SEED.skeleton, cols = SK.glint.frames.concat(Array.of(null)), CW = 340, W = 64 + cols.length * CW, H = 372;
  MODES.forEach((m, mi) => {
    const f = frame(page, 'Skeleton / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), y0, W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Skeleton: shapes on the alternate surface. The prismatic glint crosses the whole group once per ' + SK.motion.period + 'ms (' + SK.motion.easing + ', core skeleton-sweep). Reduced motion: ' + SK.motion.reducedMotion + '. Resolves with ' + SK.motion.resolve + '.', 'Type/' + cap(m) + '/caption', new Rectangle(32, 24, W - 64, 40), { color: col(p, m, 'text').sketch });
    cols.forEach((ms, k) => {
      const x0 = 32 + k * CW, yc = 100;
      text(f, ms == null ? 'Reduced motion' : ms + 'ms', 'Type/' + cap(m) + '/caption', new Rectangle(x0, 72, 300, 20), { name: 'frame ' + (ms == null ? 'reduced' : ms), color: col(p, m, 'muted').sketch });
      const g = new Group({ name: 'Skeleton / ' + (ms == null ? 'Reduced motion' : ms + 'ms'), parent: f });
      materialPlate(g, 'Resin', p, m, x0, yc, 308, 240);
      materialPlate(g, 'Haze', p, m, x0 + 14, yc + 14, 280, 212);
      const gx = x0 + 34, gw = 240, by = yc + 34, c = ms == null ? null : glintCentre(SK, ms);
      const bones = new Group({ name: 'Bones', parent: g });
      skeletonBone(bones, p, m, gx, by, 40, 40, 20, gx, gw, c);
      skeletonBone(bones, p, m, gx + 52, by + 6, 140, 12, 6, gx, gw, c);
      skeletonBone(bones, p, m, gx + 52, by + 26, 90, 10, 5, gx, gw, c);
      skeletonBone(bones, p, m, gx, by + 64, gw, 10, 5, gx, gw, c);
      skeletonBone(bones, p, m, gx, by + 84, Math.round(gw * 0.92), 10, 5, gx, gw, c);
      skeletonBone(bones, p, m, gx, by + 104, Math.round(gw * 0.64), 10, 5, gx, gw, c);
      skeletonBone(bones, p, m, gx, by + 140, 96, 32, 16, gx, gw, c);
      bones.adjustToFit(); g.adjustToFit();
      LOG.skeleton = (LOG.skeleton || []).concat(Array.of({ mode: m, frame: ms, group: Array.of(gx, gw) }));
    });
  });
  LOG.steps.push('skeleton frames ' + cols.length * 2);
  return H;
}

// ------------------------------------------------------------ explorations (E-1)
// Drawn for Meridian to choose from; not part of the baseline until chosen. Every
// material value comes from the record; the layouts are sheet layout.

// Content for the materials to act on: canvas, a 20pt grid and two discs.
function cellContent(parent, p, m, x, y, w, h) {
  const g = new Group({ name: 'Content', parent });
  new ShapePath({ name: 'Canvas', parent: g, frame: new Rectangle(x, y, w, h), style: { fills: Array.of(solid(colourRef(p, m, 'canvas'))), borders: [] } });
  const line = hexA(col(p, m, 'text').rgb, 0.14);
  for (let i = 20; i < w; i += 20) new ShapePath({ name: 'v', parent: g, frame: new Rectangle(x + i - 0.5, y, 1, h), style: { fills: Array.of({ fillType: 'Color', color: line }), borders: [] } });
  for (let j = 20; j < h; j += 20) new ShapePath({ name: 'h', parent: g, frame: new Rectangle(x, y + j - 0.5, w, 1), style: { fills: Array.of({ fillType: 'Color', color: line }), borders: [] } });
  new ShapePath({ name: 'disc', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + w * 0.56, y + h * 0.26, 70, 70), style: { fills: Array.of(col(p, m, 'decorative').sketch), borders: [] } });
  new ShapePath({ name: 'disc', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + w * 0.1, y + h * 0.62, 56, 56), style: { fills: Array.of(col(p, m, 'companion').sketch), borders: [] } });
  return g;
}
function pageCombinations(doc, page) {
  page.name = 'Combinations';
  const C = SEED.explorations.combinations, mats = C.materials, n = mats.length;
  const CW = 236, CH = 196, HX = 96, HY = 96, W = HX + n * CW + 24, H = HY + n * CH + 24;
  const today = (u, l) => C.today.some((t) => t[0] === u && t[1] === l);
  const allowed = (u, l) => SEED.hierarchy.allowed.some((t) => t[0] === u && t[1] === l);
  const conditional = (u, l) => SEED.hierarchy.conditional.find((c) => c.pair[0] === u && c.pair[1] === l);
  const p = 'prism';
  MODES.forEach((m, mi) => {
    const f = frame(page, 'Combinations / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), 0, W, H);
    new ShapePath({ name: 'Page', parent: f, frame: new Rectangle(0, 0, W, H), style: { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: [] } });
    const ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch, accent = col(p, m, 'primary').sketch;
    text(f, 'Every material on every other: columns are the upper material, rows the lower. Today: the original rule. Allowed: added by Meridian (R-5). Conditional (R-9): Haze and Stone on Frost only where the Frost is the frame (Haze then raised). Never (R-10): Haze or Stone on Plastic.', 'Type/' + cap(m) + '/caption', new Rectangle(24, 20, W - 48, 40), { color: muted });
    mats.forEach((u, ci) => text(f, u + ' on…', 'Type/' + cap(m) + '/label', new Rectangle(HX + ci * CW + 12, HY - 30, CW - 24, 21), { name: u + ' column', color: ink }));
    mats.forEach((l, ri) => text(f, '…' + l, 'Type/' + cap(m) + '/label', new Rectangle(16, HY + ri * CH + CH / 2 - 10, HX - 24, 21), { name: l + ' row', color: ink }));
    mats.forEach((l, ri) => mats.forEach((u, ci) => {
      const x = HX + ci * CW + 8, y = HY + ri * CH + 8, w = CW - 16, h = CH - 16;
      const cell = clipGroup(f, u + ' on ' + l, new Rectangle(x, y, w, h), 18);
      cellContent(cell, p, m, x, y, w, h);
      const lw = 150, lh = 116, lx = x + 14, ly = y + 30;
      const stoneLow = l === 'Stone';
      materialPlate(cell, l, p, m, lx, stoneLow ? ly + 24 : ly, lw, stoneLow ? 52 : lh);
      const uw = 124, uh = u === 'Stone' ? 40 : 84, ux = lx + 74, uy = stoneLow ? ly + 52 : ly + 40;
      const cond = conditional(u, l);
      materialPlate(cell, cond ? cond.draw : u, p, m, ux, uy, uw, uh);
      const tag = allowed(u, l), added = tag && !today(u, l), banned = (SEED.hierarchy.banned || []).some((t) => t[0] === u && t[1] === l);
      const cap1 = text(cell, u + ' on ' + l + (added ? '  · allowed' : tag ? '  · today' : cond ? '  · ' + cond.label : banned ? '  · never' : ''), 'Type/' + cap(m) + '/caption', new Rectangle(x + 12, y + 8, w - 24, 18), { name: 'Caption', color: tag || cond ? accent : ink, weight: tag || cond ? 750 : 600 });
      cap1.fixedWidth = false; cap1.adjustToFit();
      const edge = new ShapePath({ name: 'Edge', parent: f, frame: new Rectangle(x, y, w, h), style: { fills: [], borders: Array.of({ color: tag || cond ? colourRef(p, m, 'primary') : colourRef(p, m, 'edge'), thickness: tag ? 2 : cond ? 1.5 : 1, position: 'Inside' }) } });
      rounded(edge, 18);
    }));
  });
  LOG.steps.push('combinations ' + n * n * 2);
}

// An app-like scene: Plastic ground, Frost sidebar, a Haze card on a Resin panel, buttons.
function appScene(f, p, m, W, H) {
  plasticGround(f, p, m, W, H);
  const ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
  materialPlate(f, 'Frost', p, m, 16, 16, 150, H - 32);
  Array.of('Overview', 'Projects', 'Settings').forEach((t, i) => text(f, t, 'Type/' + cap(m) + '/label', new Rectangle(36, 44 + i * 40, 110, 21), { name: t, color: ink }));
  materialPlate(f, 'Resin', p, m, 186, 16, W - 202, 214);
  materialPlate(f, 'Haze', p, m, 206, 36, W - 242, 174);
  text(f, 'Quarterly report', 'Type/' + cap(m) + '/heading', new Rectangle(230, 58, W - 290, 30), { name: 'Title' });
  text(f, 'Revenue grew across every region. The full breakdown, with charts and notes from each team, follows below.', 'Type/' + cap(m) + '/body', new Rectangle(230, 100, W - 290, 80), { name: 'Body', color: muted });
  button(f, p, m, 'primary', 'default', 186, H - 150, 'Publish');
  button(f, p, m, 'neutral', 'default', 330, H - 150, 'Preview');
}
// A dialog over an overlay: Resin, whose rim reaches 3:1 against the overlay in dark mode
// (R-26, answer 1B). Light mode keeps Resin's own rim.
function dialogPlate(parent, p, m, x, y, w, h) {
  const g = materialPlate(parent, 'Resin', p, m, x, y, w, h), R = SEED.overlays.separation && SEED.overlays.separation.darkRim;
  g.name = 'Dialog';
  if (m === 'dark' && R) { const sh = g.layers[0], c = col(p, m, R.role);
    sh.style.borders = Array.of({ color: hexA(c.rgb, R.alpha), thickness: 1, position: 'Inside', fillType: 'Color' }); }
  return g;
}
function overlayLayer(f, p, m, O, W, H) { return overlayPlate(f, p, m, O, 0, 0, W, H); }
// One overlay on its own rectangle, styled from its shared style.
function overlayPlate(parent, p, m, O, x, y, w, h) {
  const T = SEED.palettes[p][m];
  const g = new Group({ name: 'Overlay / ' + O.name, parent });
  const sh = styled(new ShapePath({ name: O.name, parent: g, frame: new Rectangle(x, y, w, h) }), 'Overlay/' + O.name + '/' + cap(p) + '/' + cap(m));
  if (O.base === 'plastic') sh.style.fills = plasticFills(p, m, w, h); // size-dependent: restated per shape
  if (O.grain) grainLayer(g, new Rectangle(x, y, w, h), 0, T.materials.frost.grain);
  return g;
}
// Accessible overlay colour (R-60, 24A): the overlay's dim and fill composited over the palette's canvas.
function ownColour(p, m, O) {
  let c = col(p, m, 'canvas').rgb.slice();
  const over = (r, a) => { c = c.map((v, i) => v * (1 - a) + r[i] * a); };
  if (O.dim) { const d = col(p, m, 'mirage-fill'); over(d.rgb, d.alpha * O.dim); }
  if (O.fill) { const f = col(p, m, O.fill); over(f.rgb, f.alpha); }
  return c;
}
function noBlurDialog(g, p, m, x, y, w, h) {
  const s = new ShapePath({ name: 'Dialog, opaque', parent: g, frame: new Rectangle(x, y, w, h), style: { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: Array.of({ color: colourRef(p, m, 'outline'), thickness: 1, position: 'Inside', fillType: 'Color' }), shadows: shadowStyle(SEED.palettes[p][m].elevation.float.filter((l) => !l.inner)).shadows } });
  rounded(s, SEED.shape.frostRadius); return s;
}
function pageOverlays(doc, page) {
  page.name = 'Overlays';
  const W = 640, H = 420, p = 'prism', list = SEED.explorations.overlays;
  MODES.forEach((m, mi) => list.forEach((O, i) => {
    const f = frame(page, 'Overlay / ' + O.name + ' / ' + cap(p) + ' / ' + cap(m), (i % 3) * (W + 60) + mi * 3 * (W + 60) + mi * 120, Math.floor(i / 3) * (H + 120), W, H);
    appScene(f, p, m, W, H);
    overlayLayer(f, p, m, O, W, H);
    // the modal: a Resin dialog holding Haze, with its actions
    const dw = 330, dh = 190, dx = (W - dw) / 2, dy = (H - dh) / 2;
    dialogPlate(f, p, m, dx, dy, dw, dh);
    materialPlate(f, 'Haze', p, m, dx + 14, dy + 14, dw - 28, dh - 28);
    text(f, 'Discard changes?', 'Type/' + cap(m) + '/heading', new Rectangle(dx + 34, dy + 32, dw - 68, 30), { name: 'Dialog title' });
    text(f, 'Your edits to this report will be lost.', 'Type/' + cap(m) + '/body', new Rectangle(dx + 34, dy + 70, dw - 68, 26), { name: 'Dialog body', color: col(p, m, 'muted').sketch });
    button(f, p, m, 'quiet', 'default', dx + 34, dy + dh - 76, 'Keep editing');
    button(f, p, m, 'primary', 'default', dx + 192, dy + dh - 76, 'Discard');
    // the overlay's name, inside the frame so it exports. A label is static, so it follows
    // R-9 and R-10 (R-23): a Frost frame with the Stone plate inside.
    const BL = SEED.hierarchy.boardLabels, nt = text(f, O.name, 'Type/' + cap(m) + '/label', new Rectangle(0, 0, 300, 21), { name: 'measure' });
    nt.fixedWidth = false; nt.adjustToFit();
    const nw = Math.ceil(nt.frame.width) + 44, nx = W - nw - 16; nt.remove();
    framedElement(f, BL.frame, BL.content, p, m, nx, H - 60, nw, 44, O.name, col(p, m, 'text').sketch, 'Type/' + cap(m) + '/');
  }));
  LOG.steps.push('overlays ' + list.length * 2);
  const pickH = overlayPickingBoards(page, p, Math.ceil(list.length / 3) * (H + 120));
  const yAcc = Math.ceil(list.length / 3) * (H + 120) + pickH + 120;
  const accOp = SEED.overlays.accessible.opacity;
  MODES.forEach((m, mi) => list.forEach((O, i) => {
    const f = frame(page, 'Overlay / ' + O.name + ' / accessible / ' + cap(p) + ' / ' + cap(m), (i % 3) * (W + 60) + mi * 3 * (W + 60) + mi * 120, yAcc + Math.floor(i / 3) * (H + 120), W, H);
    appScene(f, p, m, W, H);
    const sh = new ShapePath({ name: O.name + ' without blur', parent: f, frame: new Rectangle(0, 0, W, H), style: { borders: [] } });
    if (O.base === 'plastic') { sh.style.fills = plasticFills(p, m, W, H); sh.style.opacity = accOp; }
    else sh.style.fills = Array.of(solid(hexA(ownColour(p, m, O), accOp)));
    const dw = 330, dh = 190, dx = (W - dw) / 2, dy = (H - dh) / 2;
    noBlurDialog(f, p, m, dx, dy, dw, dh);
    text(f, 'Discard changes?', 'Type/' + cap(m) + '/heading', new Rectangle(dx + 34, dy + 32, dw - 68, 30), { name: 'Dialog title' });
    text(f, 'Your edits to this report will be lost.', 'Type/' + cap(m) + '/body', new Rectangle(dx + 34, dy + 70, dw - 68, 26), { name: 'Dialog body', color: col(p, m, 'muted').sketch });
    button(f, p, m, 'quiet', 'default', dx + 34, dy + dh - 76, 'Keep editing');
    button(f, p, m, 'primary', 'default', dx + 192, dy + dh - 76, 'Discard');
    const BL = SEED.hierarchy.boardLabels, lbl = O.name + ' · accessible', nt = text(f, lbl, 'Type/' + cap(m) + '/label', new Rectangle(0, 0, 300, 21), { name: 'measure' });
    nt.fixedWidth = false; nt.adjustToFit();
    const nw = Math.ceil(nt.frame.width) + 44, nx = W - nw - 16; nt.remove();
    framedElement(f, BL.frame, BL.content, p, m, nx, H - 60, nw, 44, lbl, col(p, m, 'text').sketch, 'Type/' + cap(m) + '/');
  }));
  LOG.steps.push('overlays accessible ' + list.length * 2);
}
// Choosing an overlay (open question 2; record.overlayPicking, a proposal). Three options
// across, three moments down, each cell the app scene at a smaller size. Each cell is
// drawn in its own group so its backdrop blurs only its own scene. Labels are plain
// captions in the gutters, not material plates, so annotations add no material pairs.
function roundShapes(layer, r) { (layer.layers || []).forEach((l) => { if (l.type === 'ShapePath') rounded(l, r); else roundShapes(l, r); }); }
function pickingCell(parent, p, m, O, moment, x, y, W, H, label) {
  const g = new Group({ name: 'Cell / ' + moment, parent });
  appScene(g, p, m, W, H);
  const ink = col(p, m, 'text').sketch, T = 'Type/' + cap(m) + '/';
  if (moment === 'loading') { // over one region: the report card only
    const rx = 186, ry = 16, rw = W - 202, rh = 214;
    const bg = new Group({ name: 'Backdrop / ' + O.name, parent: g });
    overlayLayer(bg, p, m, O, rw, rh); roundShapes(bg, SEED.shape.frostRadius);
    bg.adjustToFit(); bg.frame = new Rectangle(rx, ry, rw, rh);
    const PR = SEED.control.states.loading.progress, lt = text(g, 'Refreshing report', T + 'label', new Rectangle(0, 0, 300, 21), { name: 'Loading text', color: ink });
    lt.fixedWidth = false; lt.adjustToFit();
    const tw = PR.size + ringGap(PR) + lt.frame.width, lx = rx + (rw - tw) / 2, ly = ry + rh / 2 - 10;
    progressRing(g, p, m, PR, lx, ly + 2, null, PR.frames[0], 1, true);
    lt.frame = new Rectangle(lx + PR.size + ringGap(PR), ly, lt.frame.width, lt.frame.height);
  } else {
    const bg = new Group({ name: 'Backdrop / ' + O.name, parent: g });
    overlayLayer(bg, p, m, O, W, H); bg.adjustToFit();
    if (moment === 'dialog') {
      const dw = 330, dh = 170, dx = (W - dw) / 2, dy = (H - dh) / 2;
      dialogPlate(g, p, m, dx, dy, dw, dh);
      materialPlate(g, 'Haze', p, m, dx + 14, dy + 14, dw - 28, dh - 28);
      text(g, 'Discard changes?', T + 'heading', new Rectangle(dx + 34, dy + 30, dw - 68, 30), { name: 'Dialog title' });
      const b1 = button(g, p, m, 'quiet', 'default', dx + 34, dy + dh - 76, 'Keep editing');
      button(g, p, m, 'primary', 'default', dx + 34 + b1.w + 12, dy + dh - 76, 'Discard');
    } else { // drawer: an edge-anchored Frost panel, as core’s catalogue describes it
      const pw = 196, px = W - pw - 12;
      materialPlate(g, 'Frost', p, m, px, 12, pw, H - 24);
      text(g, 'Filters', T + 'heading', new Rectangle(px + 24, 34, pw - 48, 30), { name: 'Drawer title' });
      Array.of('Status', 'Owner', 'Last updated').forEach((t, i) => text(g, t, T + 'label', new Rectangle(px + 24, 86 + i * 36, pw - 48, 21), { name: t, color: ink }));
    }
  }
  g.adjustToFit(); g.frame = new Rectangle(x, y, W, H);
  text(parent, label, T + 'caption', new Rectangle(x, y - 26, W, 20), { name: 'Cell caption / ' + moment, color: ink });
  return g;
}
function overlayPickingBoards(page, p, y0) {
  const OP = SEED.overlayPicking, list = SEED.explorations.overlays, CW = 520, CH = 400, GX = 40, GY = 76, X0 = 220, Y0 = 200;
  const W = X0 + OP.options.length * (CW + GX), H = Y0 + OP.moments.length * (CH + GY);
  MODES.forEach((m, mi) => {
    const f = frame(page, 'Overlay picking / ' + cap(p) + ' / ' + cap(m), mi * (W + 120), y0, W, H);
    plasticGround(f, p, m, W, H);
    const T = 'Type/' + cap(m) + '/', ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    const chosen = SEED.overlays.picking && SEED.overlays.picking.option;
    const namesConfirmed = !/for confirmation/.test(SEED.overlays.namesStatus || '');
    text(f, (chosen ? 'Ruled (R-14): the product picks a default overlay, and one use may change it. ' : '') + 'Choosing an overlay: ' + OP.question + ' The same three moments under three ways of choosing' + (chosen ? '; the overlays in each cell are proposals.' : ' (our proposal, not ruled).') + ' Mirage is the overlay family, each built from one material; core’s darkened overlay is scrapped (R-17). The default overlay, until a product picks its own, is ' + OP.defaultOverlay.name + ' (R-17).' + (namesConfirmed ? '' : ' The option names are our proposal, for Meridian to confirm.') + (SEED.overlays.picking.frostPanelsOnReverie ? ' A Frost panel, such as this drawer, never sits on ' + SEED.explorations.overlays.find((O) => O.base === 'frost').name + ' (built from Frost); where a product picks it, its Frost panels get ' + OP.defaultOverlay.name + ' (R-21).' : ' Under the first two options a product could pick ' + SEED.explorations.overlays.find((O) => O.base === 'frost').name + ' (built from Frost), which would put the drawer’s Frost panel on Frost: not drawn yet.') + ' How it is spelled in code is settled as overlay (R-61).', T + 'caption', new Rectangle(32, 24, W - 64, 60), { color: ink });
    OP.options.forEach((o, oi) => {
      const x = X0 + oi * (CW + GX);
      const head = !chosen ? o.label : o.id === chosen ? 'Ruled (R-14): ' + o.label : o.label + ' (not chosen)';
      text(f, head, T + 'caption', new Rectangle(x, 104, CW, 20), { name: 'Option / ' + o.id, color: !chosen || o.id === chosen ? ink : muted, weight: 600 });
      text(f, o.chooser, T + 'caption', new Rectangle(x, 128, CW, 40), { name: 'Chooser / ' + o.id, color: muted });
    });
    OP.moments.forEach((mo, ri) => {
      const y = Y0 + ri * (CH + GY);
      text(f, mo.label, T + 'caption', new Rectangle(32, y + 4, X0 - 56, 40), { name: 'Moment / ' + mo.id, color: muted });
      OP.options.forEach((o, oi) => {
        const c = o.cells[mo.id], O = list.find((q) => q.name === c.overlay);
        const g = pickingCell(f, p, m, O, mo.id, X0 + oi * (CW + GX), y, CW, CH, c.overlay + ': ' + c.note);
        g.name = 'Cell / ' + o.id + ' / ' + mo.id;
        f.layers[f.layers.length - 1].name = 'Cell caption / ' + o.id + ' / ' + mo.id;
      });
    });
  });
  LOG.steps.push('overlay picking ' + OP.options.length * OP.moments.length * 2);
  return H;
}


// Nesting (R-5): the two newly allowed directions, in context.
// Haze or Stone with nothing it may sit on gets a frame of its own (R-9, R-10): Resin if it
// is interactive, Frost if it is static. A capsule of the frame material with the content
// material 6pt inside it; the label on top.
function framedElement(parent, frameMat, content, p, m, x, y, w, h, label, ink, T) {
  const g = new Group({ name: (frameMat === 'Resin' ? 'Chip / ' : 'Label / ') + label, parent });
  const fr = materialPlate(g, frameMat, p, m, x, y, w, h);
  fr.name = 'Frame / ' + frameMat; rounded(fr.layers[0], h / 2);
  if (frameMat === 'Frost') { const gr = fr.layers.find((l) => l.name === 'Grain'); if (gr) rounded(gr, h / 2); }
  const st = materialPlate(g, content, p, m, x + 6, y + 6, w - 12, h - 12); st.name = 'Content / ' + content;
  rounded(st.layers[0], (h - 12) / 2);
  text(g, label, T + 'label', new Rectangle(x, y + (h - 21) / 2, w, 21), { name: label, align: 'center', color: ink });
  g.adjustToFit();
  return g;
}
// What sits in a frame of its own: Stone, or Haze where the record says Haze on Frost is raised.
function framedContent(mat, frameMat) { const c = SEED.hierarchy.conditional.find((x) => x.pair[0] === mat && x.pair[1] === frameMat); return c && c.draw ? c.draw : mat; }
function pageNesting(doc, page) {
  page.name = 'Nesting';
  const W = 760, H = 420, p = 'prism';
  MODES.forEach((m, mi) => {
    const ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch, T = 'Type/' + cap(m) + '/';
    // A: Frost on Resin beside Haze on Resin: one Resin presentation surface, nested.
    const a = frame(page, 'Scene / Frost on Resin / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), 0, W, H);
    plasticGround(a, p, m, W, H);
    contentScene(a, p, m, W, H, Array.of({ role: 'decorative', cx: 120, cy: 330, r: 90 }, { role: 'companion', cx: 640, cy: 90, r: 80 }), { grid: false });
    materialPlate(a, 'Resin', p, m, 24, 24, W - 48, H - 48);
    materialPlate(a, 'Haze', p, m, 48, 48, 380, H - 96);
    text(a, 'Haze on Resin', T + 'heading', new Rectangle(72, 72, 330, 30), { name: 'Title' });
    text(a, 'The presentation surface: an 80% reading fill with crisp text, over the Resin it sits in.', T + 'body', new Rectangle(72, 112, 330, 80), { name: 'Body', color: muted });
    materialPlate(a, 'Frost', p, m, 452, 48, W - 500, H - 96);
    text(a, 'Frost on Resin', T + 'label', new Rectangle(476, 72, 220, 21), { name: 'Nested title', color: ink });
    // R-9, R-10: a Frost nested on Resin is not a frame, so what sits on it gets its own:
    // Resin around interactive chips (Stone inside), Frost around a static label (Haze inside).
    Array.of('Filters', 'Recent', 'Shared').forEach((t, i) => framedElement(a, 'Resin', 'Stone', p, m, 476, 104 + i * 50, 136, 44, t, ink, T));
    text(a, 'Interactive: framed in Resin', T + 'caption', new Rectangle(476, 254, 220, 18), { name: 'Interactive note', color: muted });
    framedElement(a, SEED.hierarchy.framing.static, framedContent('Haze', SEED.hierarchy.framing.static), p, m, 476, 282, 136, 44, '3 saved', ink, T);
    text(a, 'Static: Haze framed in ' + SEED.hierarchy.framing.static, T + 'caption', new Rectangle(476, 332, 220, 18), { name: 'Static note', color: muted });
    // B: raised Haze on Frost and on Plastic.
    const b = frame(page, 'Scene / Haze raised / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), H + 80, W, H);
    plasticGround(b, p, m, W, H);
    materialPlate(b, 'Frost', p, m, 24, 24, 360, H - 48);
    materialPlate(b, 'Haze raised', p, m, 56, 72, 296, 190);
    text(b, 'Haze on Frost', T + 'heading', new Rectangle(80, 96, 250, 30), { name: 'Title on Frost' });
    text(b, m === 'dark' ? 'Raised: a rim light and a faint prism split above, a near-black contact shadow below (the dark-mode rule; R-24).' : 'Raised: a rim-coloured light above, a deeper contact shadow and a faint prism split below.', T + 'body', new Rectangle(80, 136, 250, 100), { name: 'Body on Frost', color: muted });
    text(b, 'On Frost, as frame', T + 'caption', new Rectangle(56, 290, 200, 18), { name: 'Where', color: muted });
    // R-10: Haze and Stone never sit on Plastic. Stone on a Frost pane that is the frame.
    materialPlate(b, 'Frost', p, m, 400, 24, 336, H - 48);
    text(b, 'Stone on Frost', T + 'heading', new Rectangle(432, 72, 270, 30), { name: 'Title Stone on Frost' });
    text(b, 'A Stone label directly on a Frost pane that stands where a Resin frame would be.', T + 'body', new Rectangle(432, 112, 270, 100), { name: 'Body Stone on Frost', color: muted });
    materialPlate(b, 'Stone', p, m, 432, 218, 150, 44).name = 'Stone';
    text(b, 'Saved', T + 'label', new Rectangle(432, 229, 150, 21), { name: 'Saved', align: 'center', color: ink });
    text(b, 'On Frost, as frame', T + 'caption', new Rectangle(432, 290, 200, 18), { name: 'Where 2', color: muted });
  });
  LOG.steps.push('nesting 4');
  // The React docs homepage chip, as the baseline draws it (R-10): static, so a Haze content
  // fill in a Frost frame, on the page's Plastic. The docs page itself changes with the
  // realignment, not before.
  // Meridian, 4 December: a static element may mix raised and dipped shadows, e.g. the chip's
  // Alpha tag dipped (R-25, an idea for review): the tag takes the button's pressed recipe.
  const CW2 = 560, CH2 = 160;
  Array.of(false, true).forEach((dipped, di) => MODES.forEach((m, mi) => {
    const ink = col(p, m, 'text').sketch, T = 'Type/' + cap(m) + '/';
    const c = frame(page, 'Example / Docs hero chip' + (dipped ? ', dipped tag' : '') + ' / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), 2 * (H + 80) + di * (CH2 + 60), CW2, CH2);
    plasticGround(c, p, m, CW2, CH2);
    text(c, dipped ? 'R-25, kept: the same chip, its Alpha tag dipped into the Haze (the button’s pressed recipe' + (m === 'light' ? ', with a deeper top shade and a lit lower lip)' : ')') : 'Docs hero chip (static): Haze in a Frost frame, on Plastic', T + 'caption', new Rectangle(32, 20, CW2 - 64, 18), { name: 'Caption', color: col(p, m, 'muted').sketch });
    const x = 32, y = 64, w = 380, h = 52, mat = SEED.hierarchy.framing.static;
    const g = new Group({ name: 'Label / Docs hero chip', parent: c });
    const fr = materialPlate(g, mat, p, m, x, y, w, h); fr.name = 'Frame / ' + mat; rounded(fr.layers[0], h / 2);
    const gr = fr.layers.find((l) => l.name === 'Grain'); if (gr) rounded(gr, h / 2);
    const content = framedContent('Haze', mat), hz = materialPlate(g, content, p, m, x + 6, y + 6, w - 12, h - 12); hz.name = 'Content / ' + content; rounded(hz.layers[0], (h - 12) / 2);
    const tag = new ShapePath({ name: 'Tag', parent: g, frame: new Rectangle(x + 12, y + 12, 72, h - 24), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: [] } }); rounded(tag, (h - 24) / 2);
    if (dipped) tag.style.innerShadows = addedLayers(p, m, SEED.explorations.dipped.recipe).filter((l) => l.inner).map((l) => ({ color: l.colour.sketch, x: l.x, y: l.y, blur: l.blur, spread: 0 }));
    text(g, 'Alpha', T + 'caption', new Rectangle(x + 12, y + 17, 72, 18), { name: 'Alpha', align: 'center', color: col(p, m, 'on-primary').sketch, weight: 800 });
    text(g, '0.2.0-alpha.1 is on npm', T + 'label', new Rectangle(x + 96, y + 15, w - 110, 21), { name: 'Version', color: ink });
    g.adjustToFit();
  }));
  LOG.steps.push('docs hero chip 4');
}

// Haze and Stone, raised and dipped (R-27): each form on the ground it may sit on.
function formsBoards(page, p, y0) {
  const W = 1040, H = 420;
  MODES.forEach((m, mi) => {
    const T = 'Type/' + cap(m) + '/', ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    const f = frame(page, 'Haze and Stone, raised and dipped / ' + cap(p) + ' / ' + cap(m), mi * (W + 80), y0, W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Haze and Stone come raised and dipped (R-27). Raised lifts off the surface; dipped sits into it. On Resin here; raised also stands on a Frost frame (R-9).', T + 'caption', new Rectangle(32, 22, W - 64, 40), { name: 'Caption', color: ink });
    materialPlate(f, 'Resin', p, m, 32, 80, W - 64, H - 112);
    Array.of(['Haze raised', 'Haze, raised'], ['Haze dipped', 'Haze, dipped'], ['Stone raised', 'Stone, raised'], ['Stone dipped', 'Stone, dipped']).forEach(([mat, label], i) => {
      const x = 72 + i * 236, stone = /^Stone/.test(mat), w = 196, h = stone ? 52 : 150, y = stone ? 170 : 120;
      materialPlate(f, mat, p, m, x, y, w, h).name = mat;
      text(f, stone ? 'Saved' : 'Reading surface', T + 'label', new Rectangle(x, y + (stone ? 15 : 60), w, 21), { name: mat + ' text', align: 'center', color: ink });
      text(f, label, T + 'label', new Rectangle(x, 300, w, 21), { name: label, color: ink, weight: 600 });
      text(f, /raised/.test(mat) ? 'Lit above, shade below' : 'Shade at the top, lit lower lip', T + 'caption', new Rectangle(x, 324, w, 36), { name: label + ' note', color: muted });
    });
  });
  LOG.steps.push('haze and stone forms 2');
}
// The elevation guide (Meridian, 4 December: "add an elevation guide"). Every level from
// deepest to highest, each on the ground it sits on, with its layers from the record.
function shadowSummary(layers) {
  return layers.map((l) => (l.inner ? 'in ' : '') + 'y' + (+l.y.toFixed(1)) + ' b' + (+l.blur.toFixed(1)) + ' ' + Math.round(l.colour.alpha * 100) + '%').join(' · ');
}
function elevationLevels(p, m) {
  const E = SEED.palettes[p][m].elevation;
  return Array.of(
    { id: 'dipped', name: 'Dipped', token: 'dipped (R-25, R-27)', use: 'Pressed controls; wells that take input (9A); dipped tags', ground: 'Resin', mat: 'Haze dipped', layers: addedLayers(p, m, dippedRecipe()).filter((l) => l.inner) },
    { id: 'flat', name: 'Flat', token: 'none', use: 'Plastic: the app’s ground', ground: null, mat: null, layers: [] },
    { id: 'content', name: 'Content', token: 'elevation.content (dark: R-29)', use: 'Haze on Resin: reading surfaces, raised to your attention', ground: 'Resin', mat: 'Haze', layers: E.content },
    { id: 'raised', name: 'Raised', token: 'hazeRaised (R-5, R-24)', use: 'Haze or Stone on a Frost frame (R-9); a row’s hover on Resin (R-27)', ground: 'Frost', mat: 'Haze raised', layers: stateElevation(p, m, raisedSpec(m)) },
    { id: 'panel', name: 'Panel', token: 'elevation.panel', use: 'Frost: navigation, drawers, supporting panes', ground: null, mat: 'Frost', layers: E.panel },
    { id: 'float', name: 'Float', token: 'elevation.float', use: 'Resin: controls and dialogs', ground: null, mat: 'Resin', layers: E.float });
}
function pageElevation(doc, page) {
  page.name = 'Elevation';
  const p = 'prism', CW = 220, W = 64 + 6 * CW + 5 * 24, H = 820;
  MODES.forEach((m, mi) => {
    const T = 'Type/' + cap(m) + '/', ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    const f = frame(page, 'Elevation guide / ' + cap(p) + ' / ' + cap(m), 0, mi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Elevation', T + 'heading', new Rectangle(32, 24, 600, 30), { name: 'Title' });
    text(f, 'Every level, deepest to highest, each on the ground it sits on. Shadows from the record (y offset, blur, opacity; in = inner). Elevation carries priority: what should be brought to your attention is raised (a reading surface), what you choose to engage with and enter something into is dipped (a field). States bend the material, and may lift where a component needs it (R-32). In dark mode, colour rides on the lit side and shade is near-black.', T + 'body', new Rectangle(32, 64, W - 64, 52), { name: 'Intro', color: muted });
    elevationLevels(p, m).forEach((L, i) => {
      const x = 32 + i * (CW + 24), y = 150, g = new Group({ name: 'Level / ' + L.name, parent: f });
      if (L.ground) { const gr = materialPlate(g, L.ground, p, m, x, y, CW, 190); gr.name = 'Ground / ' + L.ground; }
      if (L.mat === 'Frost' || L.mat === 'Resin') materialPlate(g, L.mat, p, m, x + 20, y + 30, CW - 40, 130).name = 'Specimen / ' + L.mat;
      else if (L.mat) materialPlate(g, L.mat, p, m, x + 24, y + 34, CW - 48, 122).name = 'Specimen / ' + L.mat;
      text(g, String(i + 1), T + 'heading', new Rectangle(x, y + 210, 40, 30), { name: 'Step', color: muted });
      text(g, L.name, T + 'heading', new Rectangle(x + 32, y + 210, CW - 32, 30), { name: 'Name' });
      text(g, L.token, T + 'caption', new Rectangle(x, y + 248, CW, 18), { name: 'Token', color: ink, weight: 600 });
      text(g, L.use, T + 'caption', new Rectangle(x, y + 272, CW, 40), { name: 'Use', color: ink });
      text(g, L.layers.length ? shadowSummary(L.layers) : 'no shadow', T + 'caption', new Rectangle(x, y + 318, CW, 90), { name: 'Layers', color: muted });
    });
    const sy = 600;
    text(f, 'States bend, and may lift', T + 'label', new Rectangle(32, sy, 400, 21), { name: 'States title', color: ink, weight: 600 });
    Array.of('default', 'hover', 'pressed').forEach((st, i) => {
      button(f, p, m, 'primary', st, 32 + i * 200, sy + 44, 'Save changes');
      text(f, { default: 'Rest: float', hover: 'Hover: convex, float unchanged, up 1pt', pressed: 'Pressed: concave, pushed 2pt into the surface' }[st], T + 'caption', new Rectangle(32 + i * 200, sy + 110, 184, 40), { name: st + ' note', color: muted });
    });
    { // a lifted item (core’s drag handle): the opaque surface with the float shadow
      const lg = new Group({ name: 'Lifted item', parent: f }), fl = shadowStyle(SEED.palettes[p][m].elevation.float);
      rounded(new ShapePath({ name: 'Lifted / surface', parent: lg, frame: new Rectangle(632, sy + 44, 160, 48), style: { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: [], shadows: fl.shadows, innerShadows: fl.innerShadows } }), SEED.shape.radius);
      text(lg, 'Q3 report', T + 'label', new Rectangle(650, sy + 57, 130, 21), { name: 'Label', color: ink });
      text(f, 'Lifted to move: the opaque surface with the float shadow (core’s drag handle)', T + 'caption', new Rectangle(632, sy + 110, 200, 40), { name: 'lift note', color: muted });
    }
    text(f, 'Over an overlay, a dialog keeps float; in dark mode its rim reaches 3:1 against the overlay (R-26).', T + 'caption', new Rectangle(880, sy + 44, W - 912, 60), { name: 'Overlay note', color: muted });
  });
  LOG.steps.push('elevation guide 2');
}

// ------------------------------------------------------------ batch 1: the states sheet
// Every state family (R-28) on four parts: the shell (the confirmed button, unchanged),
// a chip (Resin frame, Stone inside: R-9), a field (Resin shell, Haze well dipped at rest:
// 9A) and a row (Haze on a Resin panel). One function draws a family on any Resin shell.
const FAMILY_STATE = { rest: 'default', convex: 'hover', dipped: 'pressed', held: 'loading', quiet: 'disabled', focus: 'focus' };
// R-31: selected and its kin are dipped, with a soft primary tint over the face.
function selectedTint(g, p, m, X, Y, w, h, r) { const t = SEED.selectedTint; return rounded(new ShapePath({ name: 'Selected tint', parent: g, frame: new Rectangle(X, Y, w, h), style: { fills: Array.of(solid(hexA(col(p, m, t.role).rgb, t.alpha[m]))), borders: [] } }), r); }
const SIGNALS = Array.of('success', 'attention', 'danger', 'info');
function familyOf(col) { return SIGNALS.indexOf(col) !== -1 ? 'signal' : col; }
function focusRing(g, p, m, X, Y, w, h, r) {
  const T = SEED.palettes[p][m], halo = shadowStyle(T.elevation.focus);
  rounded(new ShapePath({ name: 'Focus halo', parent: g, frame: new Rectangle(X, Y, w, h), style: { fills: Array.of({ fillType: 'Color', color: '#FFFFFF00' }), borders: [], shadows: halo.shadows } }), r);
  const o = SEED.focus.coreOffset + SEED.focus.coreWidth;
  rounded(new ShapePath({ name: 'Focus core', parent: g, frame: new Rectangle(X - o, Y - o, w + 2 * o, h + 2 * o), style: { fills: [], borders: Array.of({ color: colourRef(p, m, 'focus-core'), thickness: SEED.focus.coreWidth, position: 'Inside' }) } }), r + o);
}
// A Resin shell in a family's state: the button's recipes (hover, pressed, loading), scaled to the part.
function partShell(g, p, m, fam, X, Y, w, h, r) {
  const K = SEED.control, T = SEED.palettes[p][m], stName = FAMILY_STATE[fam], S = K.states[stName] || {};
  const st = (fam === 'convex' || fam === 'dipped' || fam === 'held') ? S : fam === 'selected' ? (K.states.pressed || {}) : {};
  if (fam === 'focus') focusRing(g, p, m, X, Y + 0, w, h, r);
  const fl = T.elevation['float'], L0 = st.elevation ? stateElevation(p, m, st.elevation) : fl, k = (dkOn(m, 'q9', p) && DKR().q9.families.indexOf(fam) !== -1) ? DKR().q9.boost : 1; // 1A
  const sh = shadowStyle(k !== 1 ? boostLayers(L0, k) : L0);
  const shell = new ShapePath({ name: 'Shell', parent: g, frame: new Rectangle(X, Y + (st.translateY || 0), w, h), style: {
    fills: shellFills(p, m, K, st, w, h), borders: Array.of({ color: colourRef(p, m, K.shell.rim), thickness: 1, position: 'Inside', fillType: 'Color' }),
    shadows: sh.shadows, innerShadows: sh.innerShadows, blurs: Array.of(glassBlur(T, 'resin')) } });
  rounded(shell, r);
  return { shell, S: st, dy: st.translateY || 0 };
}
function stateCell(parent, part, colName, p, m, x, y) {
  const fam = familyOf(colName), K = SEED.control, T = SEED.palettes[p][m], TY = 'Type/' + cap(m) + '/';
  const g = new Group({ name: 'Part / ' + part + ' / ' + colName, parent });
  const ink = col(p, m, 'text').sketch, sig = fam === 'signal' ? colName : null;
  if (part === 'Shell') { // the confirmed button, by its own state names
    if (!FAMILY_STATE[fam] || fam === 'selected') { text(g, '—', TY + 'caption', new Rectangle(x, y + 14, 150, 20), { name: 'Not a button state', color: col(p, m, 'muted').sketch }); return g; }
    button(g, p, m, 'neutral', FAMILY_STATE[fam], x, y, 'Continue'); return g;
  }
  if (part === 'Chip') {
    if (fam === 'lift') { text(g, '—', TY + 'caption', new Rectangle(x, y + 14, 150, 20), { name: 'n/a', color: col(p, m, 'muted').sketch }); return g; }
    // batch 8 (10A, R-46): a small control, so the Stone face sits 3pt inside the rim, as batch 2's chip; it was 6pt
    const PR = K.states.loading.progress, rw = fam === 'held' ? PR.size + ringGap(PR) : 0, w = 128 + rw, h = 40, r = h / 2, k = 3, P = partShell(g, p, m, fam, x, y + 4, w, h, r);
    const inner = rounded(styled(new ShapePath({ name: 'Content / Stone', parent: g, frame: new Rectangle(x + k, y + 4 + k + P.dy, w - 2 * k, h - 2 * k) }), 'Material/Stone/' + cap(p) + '/' + cap(m)), (h - 2 * k) / 2);
    if (sig) inner.style.fills = Array.of(solid(colourRef(p, m, sig + '-surface')));
    if (P.S.face) faceLayer(g, p, m, P.S.face, x, y + 4 + P.dy, w, h, r);
    if (fam === 'selected') selectedTint(g, p, m, x + k, y + 4 + k + P.dy, w - 2 * k, h - 2 * k, (h - 2 * k) / 2);
    if (rw) { const rx = x + (w - rw - 40) / 2; progressRing(g, p, m, PR, rx, y + 4 + P.dy + (h - PR.size) / 2, null, PR.frames[0], 1, true); text(g, 'Filter', TY + 'label', new Rectangle(rx + rw, y + 4 + P.dy + 9, 60, 21), { name: 'Label', color: ink }); }
    else text(g, 'Filter', TY + 'label', new Rectangle(x, y + 4 + P.dy + 9, w, 21), { name: 'Label', align: 'center', color: sig ? col(p, m, sig + '-ink').sketch : ink });
  } else if (part === 'Field') {
    if (fam === 'lift' || fam === 'selected') { text(g, '—', TY + 'caption', new Rectangle(x, y + 14, 150, 20), { name: 'n/a', color: col(p, m, 'muted').sketch }); return g; }
    // batch 8 (10A): batch 2's field, the value 24pt into the well; it was 6 and 12. R-50: the well 12pt inside the shell, as the text input's
    const N = RIM('text-input'), wv = IG().field.minH, w = 168, h = wv + 2 * N, rw0 = SEED.shape.wellRadius, r = rw0 + N, P = partShell(g, p, m, fam, x, y, w, h, r);
    const well = materialPlate(g, colName === 'core inset' ? 'Haze' : 'Haze dipped', p, m, x + N, y + N + P.dy, w - 2 * N, wv); well.name = 'Well';
    if (colName === 'core inset') { const e = shadowStyle(T.elevation.hazeInResin); well.layers[0].style.innerShadows = e.innerShadows; }
    rounded(well.layers[0], rw0);
    if (sig) { well.layers[0].style.borders = Array.of({ color: colourRef(p, m, sig + '-ink'), thickness: 1.5, position: 'Inside', fillType: 'Color' }); }
    const PRf = K.states.loading.progress, fr = fam === 'held' ? PRf.size + ringGap(PRf) : 0;
    if (fr) progressRing(g, p, m, PRf, x + N + SPF().edge, y + P.dy + (h - PRf.size) / 2, null, PRf.frames[0], 1, true);
    const vx = fr ? N + SPF().edge + fr : N + SPF().textEdge;
    text(g, fam === 'held' ? 'Checking…' : 'Email', TY + 'body', new Rectangle(x + vx, y + N + (wv - 22) / 2 + P.dy, w - vx - N - 8, 22), { name: 'Value', color: sig ? col(p, m, sig + '-ink').sketch : col(p, m, 'muted').sketch });
  } else if (part === 'Row') {
    // batch 8 (10A): 48 tall, the label 24pt in; it was 44 and 14
    const w = 168, h = 48, r = SEED.shape.radius;
    if (fam === 'focus') focusRing(g, p, m, x, y + 2, w, h, r);
    const mat = fam === 'convex' ? 'Haze raised' : (fam === 'dipped' || fam === 'selected') ? 'Haze dipped' : 'Haze';
    const row = materialPlate(g, mat, p, m, x, y + 2, w, h); row.name = 'Row / ' + mat;
    if (fam === 'held') { const add = addedLayers(p, m, K.states.loading.elevation.add).filter((l) => l.inner), e = shadowStyle(add); row.layers[0].style.innerShadows = e.innerShadows; }
    if (sig) row.layers[0].style.fills = Array.of(solid(colourRef(p, m, sig + '-surface')));
    if (fam === 'lift') { const fl = shadowStyle(T.elevation.float); row.layers[0].style.fills = Array.of(solid(colourRef(p, m, 'surface'))); row.layers[0].style.shadows = fl.shadows; row.layers[0].style.innerShadows = fl.innerShadows; row.name = 'Row / lifted: opaque surface, float shadow'; }
    if (fam === 'selected') selectedTint(g, p, m, x, y + 2, w, h, r);
    const PRr = K.states.loading.progress, rr = fam === 'held' ? PRr.size + ringGap(PRr) : 0;
    if (rr) progressRing(g, p, m, PRr, x + SPF().edge, y + 2 + (h - PRr.size) / 2, null, PRr.frames[0], 1, true);
    const lx = rr ? SPF().edge + rr : SPF().textEdge;
    text(g, 'Q3 report', TY + 'label', new Rectangle(x + lx, y + 2 + (h - 21) / 2, w - lx - 16, 21), { name: 'Label', color: sig ? col(p, m, sig + '-ink').sketch : ink });
  }
  if (fam === 'quiet') g.style.opacity = K.states.disabled.opacity;
  return g;
}
function pageStates(doc, page) {
  page.name = 'States';
  const p = 'prism', cols = Array.of('rest', 'convex', 'dipped', 'selected', 'held', 'quiet', 'focus', 'lift').concat(SIGNALS), parts = Array.of('Shell', 'Chip', 'Field', 'Row');
  const CW = 184, RH = 120, X0 = 150, Y0 = 150, W = X0 + cols.length * CW + CW + 40, H = Y0 + parts.length * RH + 120;
  MODES.forEach((m, mi) => {
    const TY = 'Type/' + cap(m) + '/', ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    const f = frame(page, 'States sheet / ' + cap(p) + ' / ' + cap(m), 0, mi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'State families (R-28; ruled in the third batch, 5 December). Each family on four parts. The shell is the confirmed button, unchanged. Selected and its kin are dipped with a soft primary tint (R-31). The field’s well is dipped at rest (9A); the last column shows core’s slighter inset for comparison. Held parts show the ring, growing where they need room. Lift is core’s lifted item (“the opaque surface with the float shadow while lifted”); states may lift (R-32). Signal colours are one bolder set for every palette (R-30, approved by R-39). Spaced at the comfortable floors (R-41; batch 8).', TY + 'caption', new Rectangle(32, 22, W - 64, 60), { name: 'Caption', color: ink });
    cols.concat(Array.of('core inset')).forEach((c, ci) => text(f, familyOf(c) === 'signal' ? 'signal: ' + c : c, TY + 'caption', new Rectangle(X0 + ci * CW, Y0 - 40, CW - 16, 20), { name: 'Head / ' + c, color: muted, weight: 600 }));
    parts.forEach((part, pi) => {
      const y = Y0 + pi * RH;
      if (part === 'Row') { const band = materialPlate(f, 'Resin', p, m, X0 - 16, y - 14, cols.length * CW + 16, RH - 30); band.name = 'Row ground / Resin'; }
      text(f, part, TY + 'label', new Rectangle(32, y + 12, 110, 21), { name: 'Part / ' + part, color: ink, weight: 600 });
      cols.forEach((c, ci) => stateCell(f, part, c, p, m, X0 + ci * CW, y));
      if (part === 'Field') stateCell(f, part, 'core inset', p, m, X0 + cols.length * CW, y);
    });
  });
  LOG.steps.push('states sheet 2');
}

// ------------------------------------------------------------ batch 2: actions
// Glyphs: simple strokes in the label's ink (layout, not record values: core names a 24px icon).
function bar(g, name, x, y, w, h, ink, rot) { const b = rounded(new ShapePath({ name, parent: g, frame: new Rectangle(x, y, w, h), style: { fills: Array.of(solid(ink.sketch)), borders: [] } }), h / 2); if (rot) b.transform.rotation = rot; return b; }
const GLYPH = {
  plus: (g, x, y, s, ink) => { const t = 2; bar(g, 'Glyph / plus h', x + s * 0.2, y + (s - t) / 2, s * 0.6, t, ink); bar(g, 'Glyph / plus v', x + s * 0.2, y + (s - t) / 2, s * 0.6, t, ink, 90); },
  close: (g, x, y, s, ink) => { const t = 2; bar(g, 'Glyph / close a', x + s * 0.2, y + (s - t) / 2, s * 0.6, t, ink, 45); bar(g, 'Glyph / close b', x + s * 0.2, y + (s - t) / 2, s * 0.6, t, ink, -45); },
  chevron: (g, x, y, s, ink) => { const t = 2, l = s * 0.36; bar(g, 'Glyph / chevron a', x + s * 0.5 - l + 1, y + s * 0.48, l, t, ink, 40); bar(g, 'Glyph / chevron b', x + s * 0.5 - 1, y + s * 0.48, l, t, ink, -40); },
  check: (g, x, y, s, ink) => { const t = 2; bar(g, 'Glyph / check a', x + s * 0.16, y + s * 0.56, s * 0.3, t, ink, 45); bar(g, 'Glyph / check b', x + s * 0.34, y + s * 0.46, s * 0.5, t, ink, -50); },
  copy: (g, x, y, s, ink) => { [[0.34, 0.14], [0.16, 0.34]].forEach((o, i) => rounded(new ShapePath({ name: 'Glyph / copy ' + i, parent: g, frame: new Rectangle(x + s * o[0], y + s * o[1], s * 0.5, s * 0.52), style: { fills: [], borders: Array.of({ color: ink.sketch, thickness: 2, position: 'Center' }) } }), 3)); },
  alert: (g, x, y, s, ink) => { bar(g, 'Glyph / alert', x + s * 0.45, y + s * 0.18, 2, s * 0.42, ink); bar(g, 'Glyph / alert dot', x + s * 0.45, y + s * 0.7, 2, 2, ink); },
};
const R31 = () => SEED.selectedTint.states;
function famOf(id, st) { const c = SEED.stateMap.filter((x) => x.id === id)[0]; return c ? c.states[st] : 'unmapped'; }
// A cell's button-like state from its family: rest, convex, dipped, held, quiet, focus.
function btnState(fam) { return FAMILY_STATE[fam] || (fam === 'selected' ? 'pressed' : 'default'); }
// The dipped recipe's inner layers on part of a plane (a split button's open disclosure).
function dippedPatch(g, p, m, X, Y, w, h, r) { const sh = shadowStyle(addedLayers(p, m, dippedRecipe()).filter((l) => l.inner)); return rounded(new ShapePath({ name: 'Dipped', parent: g, frame: new Rectangle(X, Y, w, h), style: { fills: Array.of({ fillType: 'Color', color: '#FFFFFF00' }), borders: [], innerShadows: sh.innerShadows } }), r); }
// HP-1 (a proposal, 28 December 2026): the states it adds are marked as proposed, apart from 19A's four.
function addedTag(c, st) { if ((c.addedStates || []).indexOf(st) === -1) return ''; const ruled = SEED.batch2Ruled.seventh.pressed.ids; return st === 'pressed' && ruled.indexOf(c.id) !== -1 ? ' · added (19A)' : ' · proposed (HP-1)'; }
function darker(p, m, role, a) { const rgb = inkOf(p, m, { role: role, toward: 'black', amount: a }); return { rgb: rgb, sketch: hexA(rgb, 1) }; }
let RAIL_ALT = 0, DONE_DARK = 0; // HP-1's contrast proposal: a finished checkout step's words, drawn darker on the proposal board only
function hpHover(id, st) { const H = SEED.pointerProposal; if (!H || st !== 'hover') return false; const fams = H.hover.families; return Object.keys(fams).some((k) => fams[k].ids.indexOf(id) !== -1); }
function hairline(g, p, m, x, y, h) { return new ShapePath({ name: 'Hairline', parent: g, frame: new Rectangle(x, y, 1, h), style: { fills: Array.of(solid(colourRef(p, m, 'edge'))), borders: [] } }); }
function actionCell(parent, id, st, p, m, x, y) {
  const fam = famOf(id, st), bs = btnState(fam), tint = R31().indexOf(st) !== -1, K = SEED.control;
  const sig = fam === 'signal' ? SEED.stateFamilies.signalInk[st] : null;
  const g = new Group({ name: 'Action / ' + id + ' / ' + st, parent }), nm = (n) => ({ name: 'Part / ' + n });
  const O = (o) => Object.assign({ name: 'Part / shell' }, o || {});
  if (id === 'button') button(g, p, m, 'neutral', st, x, y, 'Continue');
  else if (id === 'icon-button') button(g, p, m, 'neutral', bs, x, y, null, null, O({ icon: GLYPH.plus, iconSize: 22, tint }));
  else if (id === 'close-button') button(g, p, m, 'quiet', bs, x, y, null, null, O({ icon: GLYPH.close, iconSize: 20, h: 44 }));
  else if (id === 'floating-action') {
    if (st === 'extended') button(g, p, m, 'primary', 'default', x, y - 4, 'New report', null, O({ icon: GLYPH.plus, h: 56 }));
    else button(g, p, m, 'primary', bs, x, y - 4, null, null, O({ icon: GLYPH.plus, iconSize: 24, h: 56 }));
  } else if (id === 'copy-button') {
    const lab = st === 'copied' ? 'Copied' : st === 'error' ? 'Couldn’t copy' : 'Copy';
    button(g, p, m, 'neutral', sig ? 'default' : bs, x, y, lab, null, O({ icon: st === 'copied' ? GLYPH.check : st === 'error' ? GLYPH.alert : GLYPH.copy, signal: sig }));
  } else if (id === 'button-group' || id === 'split-button' || id === 'action-bar') {
    if (st === 'hidden') { text(g, '— not shown', 'Type/' + cap(m) + '/caption', new Rectangle(x, y + 14, 180, 20), { name: 'Hidden', color: col(p, m, 'muted').sketch }); return g; }
    const W = id === 'split-button' ? 168 : id === 'action-bar' ? 224 : 204, H = K.height, ink = col(p, m, 'text');
    const plane = button(g, p, m, 'neutral', fam === 'convex' && id !== 'button-group' ? 'hover' : 'default', x, y, null, null, O({ w: W, name: 'Part / plane' }));
    const segs = id === 'split-button' ? Array.of(['Export', 120], ['', 48]) : id === 'action-bar' ? Array.of(['3 selected', 112], ['Move', 68], ['', 44]) : Array.of(['Day', 68], ['Week', 68], ['Month', 68]);
    let sx = x; const mid = id === 'button-group' ? 1 : id === 'split-button' ? 1 : 1;
    segs.forEach((sg, i) => {
      if (i) hairline(g, p, m, sx, y + 10, H - 20);
      if (i === mid && fam === 'convex' && id === 'button-group') faceLayer(g, p, m, K.states.hover.face, sx, y, sg[1], H, 0);
      if (i === mid && fam === 'dipped') dippedPatch(g, p, m, sx + 2, y + 2, sg[1] - 4, H - 4, i === segs.length - 1 ? (H - 4) / 2 : 4);
      if (i === mid && fam === 'focus') focusRing(g, p, m, sx + 3, y + 3, sg[1] - 6, H - 6, 8);
      if (sg[0]) text(g, sg[0], 'Type/' + cap(m) + '/label', new Rectangle(sx, y + (H - 21) / 2, sg[1], 21), { name: 'Label', align: 'center', color: ink.sketch, weight: K.labelWeight });
      else (id === 'split-button' ? GLYPH.chevron : GLYPH.close)(g, sx + (sg[1] - 20) / 2, y + (H - 20) / 2, 20, ink);
      sx += sg[1];
    });
    if (fam === 'quiet') g.style.opacity = K.states.disabled.opacity;
  } else if (id === 'speed-dial') {
    const open = st === 'open';
    if (open) Array.of(['Photo', 3], ['File', 2], ['Link', 1]).forEach((a) => button(g, p, m, 'neutral', 'default', x + 2, y - 4 - a[1] * 56, a[0], null, O({ h: 48, name: 'Part / action ' + a[0] })));
    button(g, p, m, 'primary', bs, x, y - 4, null, null, O({ icon: open ? GLYPH.close : GLYPH.plus, iconSize: 24, h: 56 }));
  }
  return g;
}
function pageActions(doc, page) {
  page.name = 'Actions';
  const p = 'prism', comps = SEED.components.filter((c) => c.category === 'actions');
  const CW = 236, X0 = 300, rowH = (c) => (c.id === 'speed-dial' ? 300 : c.material.length > 90 ? 160 : 136), H0 = 140;
  const maxS = Math.max.apply(null, comps.map((c) => c.states.length)), W = X0 + maxS * CW + 40;
  const H = H0 + comps.reduce((a, c) => a + rowH(c), 0) + 40;
  MODES.forEach((m, mi) => {
    const TY = 'Type/' + cap(m) + '/', ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    const f = frame(page, 'Actions / ' + cap(p) + ' / ' + cap(m), 0, mi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Actions (batch 2): every component in every state core names, drawn from its state’s family (R-28). Elevation carries priority; states bend the material and may lift (R-32). Selected and its kin are dipped with the primary tint (R-31); signal states take the R-30 colours. Glyphs are layout stand-ins for core’s 24px icons.', TY + 'caption', new Rectangle(32, 24, W - 64, 40), { name: 'Caption', color: ink });
    let y = H0;
    comps.forEach((c) => {
      const yy = y + (c.id === 'speed-dial' ? 220 : 30);
      text(f, c.name, TY + 'label', new Rectangle(32, yy + 2, 250, 21), { name: 'Component / ' + c.id, color: ink, weight: 600 });
      text(f, c.material, TY + 'caption', new Rectangle(32, yy + 26, 250, 90), { name: 'Material / ' + c.id, color: muted });
      c.states.forEach((st, si) => {
        text(f, st + ' · ' + famOf(c.id, st) + addedTag(c, st), TY + 'caption', new Rectangle(X0 + si * CW, y + 4, CW - 16, 18), { name: 'Head / ' + c.id + ' / ' + st, color: muted });
        actionCell(f, c.id, st, p, m, X0 + si * CW, yy);
      });
      y += rowH(c);
    });
  });
  LOG.steps.push('actions ' + comps.length);
}

// ------------------------------------------------------------ batch 2: inputs and forms
// Every input in every state core names, drawn from its state's family (R-28, with the
// batch 2 proposals B2-1). Elevation carries priority: where an element takes input, that
// part is a dipped well even at rest (9A); what you grab stays raised Resin. Sizes from
// core's geometry lines (record.inputGeometry). Labels and values are layout text.
const IG = () => SEED.inputGeometry;
const BP = () => SEED.stateProposals;
const sigFor = (fam, st) => (fam === 'signal' ? SEED.stateFamilies.signalInk[st] : null);
const TYm = (m) => 'Type/' + cap(m) + '/';
const MSG = { invalid: 'Check this field', 'at-limit': 'Up to 3', duplicate: 'Already added', required: 'Required', error: 'Couldn’t upload', rejecting: 'PDF files only', rejected: 'PDF files only', failed: 'Upload failed', succeeded: 'Uploaded', complete: 'Done', today: 'Today' };
GLYPH.minus = (g, x, y, s, ink) => { bar(g, 'Glyph / minus', x + s * 0.22, y + (s - 2) / 2, s * 0.56, 2, ink); };
GLYPH.search = (g, x, y, s, ink) => { new ShapePath({ name: 'Glyph / search ring', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + s * 0.16, y + s * 0.16, s * 0.5, s * 0.5), style: { fills: [], borders: Array.of({ color: ink.sketch, thickness: 2, position: 'Center' }) } }); bar(g, 'Glyph / search handle', x + s * 0.55, y + s * 0.68, s * 0.3, 2, ink, 45); };
GLYPH.eye = (g, x, y, s, ink) => { new ShapePath({ name: 'Glyph / eye', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + s * 0.1, y + s * 0.3, s * 0.8, s * 0.4), style: { fills: [], borders: Array.of({ color: ink.sketch, thickness: 2, position: 'Center' }) } }); new ShapePath({ name: 'Glyph / pupil', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + s * 0.4, y + s * 0.4, s * 0.2, s * 0.2), style: { fills: Array.of(solid(ink.sketch)), borders: [] } }); };
GLYPH.eyeOff = (g, x, y, s, ink) => { GLYPH.eye(g, x, y, s, ink); bar(g, 'Glyph / eye slash', x + s * 0.1, y + (s - 2) / 2, s * 0.8, 2, ink, -40); };
GLYPH.calendar = (g, x, y, s, ink) => { rounded(new ShapePath({ name: 'Glyph / calendar', parent: g, frame: new Rectangle(x + s * 0.16, y + s * 0.22, s * 0.68, s * 0.6), style: { fills: [], borders: Array.of({ color: ink.sketch, thickness: 2, position: 'Center' }) } }), 3); bar(g, 'Glyph / calendar bar', x + s * 0.16, y + s * 0.4, s * 0.68, 2, ink); };
GLYPH.upload = (g, x, y, s, ink) => { bar(g, 'Glyph / upload stem', x + (s - 2) / 2, y + s * 0.3, 2, s * 0.5, ink); const h = new Group({ name: 'Glyph / upload head', parent: g }); GLYPH.chevron(h, x, y - s * 0.12, s, ink); h.adjustToFit(); h.transform.rotation = 180; };
GLYPH.chevronRight = (g, x, y, s, ink) => { const h = new Group({ name: 'Glyph / chevron right', parent: g }); GLYPH.chevron(h, x, y, s, ink); h.adjustToFit(); h.transform.rotation = -90; };

// A Resin shell in a family's state, with the hover face where the family has one.
function inShell(g, p, m, fam, X, Y, w, h, r) {
  const f = (fam === 'convex' || fam === 'dipped' || fam === 'held' || fam === 'focus') ? fam : 'rest';
  const P = partShell(g, p, m, f, X, Y, w, h, r);
  if (P.S.face) faceLayer(g, p, m, P.S.face, X, Y + P.dy, w, h, r);
  return P;
}
// 9A: the part that takes input is a dipped well at rest; read-only is flat (B2-1).
function inWell(g, p, m, X, Y, w, h, r, o) {
  o = o || {};
  const W = materialPlate(g, o.flat ? 'Haze' : 'Haze dipped', p, m, X, Y, w, h); W.name = o.name || 'Well';
  rounded(W.layers[0], Math.max(0, r));
  if (o.fill) W.layers[0].style.fills = Array.of(solid(colourRef(p, m, o.fill)));
  if (o.sig) W.layers[0].style.borders = Array.of({ color: colourRef(p, m, o.sig + '-ink'), thickness: 1.5, position: 'Inside', fillType: 'Color' });
  else if (o.dashed) W.layers[0].style.borders = Array.of({ color: colourRef(p, m, 'outline'), thickness: 1.5, position: 'Inside', fillType: 'Color' });
  if (o.dashed) W.layers[0].style.borderOptions = { dashPattern: Array.of(6, 4) };
  return W;
}
// Helper text below a part: muted guidance, or the signal ink with its glyph (R-30).
function helperLine(g, p, m, x, y, w, sig, msg) {
  const ink = sig ? col(p, m, sig + '-ink') : col(p, m, 'muted');
  if (sig) GLYPH.alert(g, x, y, 18, ink);
  const tx = x + (sig ? 18 + SPF().gap : 0); text(g, msg, TYm(m) + 'caption', new Rectangle(tx, y, w - (tx - x), 18), { name: 'Helper', color: ink.sketch });
}
// A Frost popover on the ground: options as text; the highlighted one raised Haze (R-9).
function popover(g, p, m, x, y, w, rows, hi, check) {
  const F0 = SPF(), N = F0.nest, rh = 48, H = rows.length * rh + 2 * N;
  const F = materialPlate(g, 'Frost', p, m, x, y, w, H); F.name = 'Popover / Frost';
  rows.forEach((row, i) => {
    const ry = y + N + i * rh;
    if (i === hi) { const hz = materialPlate(g, framedContent('Haze', 'Frost'), p, m, x + N, ry, w - 2 * N, rh); hz.name = 'Option / highlighted'; rounded(hz.layers[0], rh / 2); }
    text(g, row, TYm(m) + 'body', new Rectangle(x + N + F0.textEdge, ry + (rh - 22) / 2, w - 2 * N - 2 * F0.textEdge - 20 - F0.gap, 22), { name: 'Option', color: col(p, m, row === 'No matches' ? 'muted' : 'text').sketch });
    if (i === check) GLYPH.check(g, x + w - N - F0.edge - 20, ry + (rh - 20) / 2, 20, col(p, m, 'primary'));
  });
  return H;
}
// A small primary progress ring (R-6, held), drawn where the part grows to contain it.
function heldRing(g, p, m, x, y) { const PR = SEED.control.states.loading.progress; progressRing(g, p, m, PR, x, y, null, PR.frames[0], 1, true); return PR.size + ringGap(PR); }

// Fields: Resin shell, a dipped Haze well, the value, trailing parts, helper or popover.
const FIELDS = {
  'text-input': { label: 'Email', value: 'ana@meridian.co', ph: 'name@company.com' },
  textarea: { label: 'Notes', value: 'Ships Friday. Check the copy before it goes.', ph: 'Add a note', h: 96 },
  'number-input': { label: 'Quantity', value: '12', ph: '0', trail: 'stepper' },
  'password-input': { label: 'Password', value: '••••••••', ph: 'Password', trail: 'eye' },
  'search-input': { label: 'Search', value: 'Quarterly', ph: 'Search reports', lead: 'search', pill: true, trail: 'close' },
  'mask-input': { label: 'Phone', value: '+351 912 345 678', ph: '+351 ___ ___ ___' },
  'json-input': { label: 'Payload', value: '{ "id": 42, "ok": true }', ph: '{ }', h: 72 },
  'color-input': { label: 'Accent', value: '#6E5BFF', ph: 'Pick a colour', swatch: true, trail: 'chevron', list: Array.of('#6E5BFF', '#00A3A3', '#F25F5C') },
  'date-input': { label: 'Due', value: '12 Dec 2026', ph: 'DD MMM YYYY', trail: 'calendar', list: Array.of('11 Dec', '12 Dec', '13 Dec') },
  'time-input': { label: 'Start', value: '09:30', ph: 'HH:MM' },
  'date-time-picker': { label: 'Meeting', value: '12 Dec, 09:30', ph: 'Pick a time', trail: 'calendar', list: Array.of('09:00', '09:30', '10:00') },
  select: { label: 'Country', value: 'Portugal', ph: 'Choose…', trail: 'chevron', list: Array.of('Norway', 'Portugal', 'Spain') },
  'native-select': { label: 'Country', value: 'Portugal', ph: 'Choose…', trail: 'chevron' },
  combobox: { label: 'Assignee', value: 'Ana Reis', ph: 'Type a name', trail: 'chevron', list: Array.of('Ana Reis', 'Luis Prado', 'Mia Chen') },
  autocomplete: { label: 'City', value: 'Lisbon', ph: 'Start typing', list: Array.of('Lisbon', 'Lima', 'Linz') },
  'multi-select': { label: 'Labels', tags: Array.of('Design', 'Web'), ph: 'Choose…', trail: 'chevron', list: Array.of('Design', 'Web', 'Print') },
  'tags-input': { label: 'Tags', tags: Array.of('urgent', 'q3'), ph: 'Add a tag' },
  'token-field': { label: 'To', tags: Array.of('Ana', 'Luis'), ph: 'Add people' },
  mentions: { label: 'Comment', value: 'Thanks @an', ph: 'Write a comment', list: Array.of('Ana Reis', 'Andre Silva') },
  cascader: { label: 'Region', value: 'Portugal / Lisbon', ph: 'Choose…', trail: 'chevron' },
};
const OPENS = Array.of('open', 'triggered', 'filtering', 'empty');
// A field's well: 44, or taller where its glyphs need it (R-67: to icon.field); FG is the 18pt glyph box of fieldCell. A
// layout that stacks a field measures it with TFHOF, so the layout grows with the well (R-66).
function FWH(g, id) {
  const S = FIELDS[id], E = SPF().edge, FG = 18;
  const fgl = Array.of(); if (S.lead) fgl.push(Array.of(GLYPH[S.lead], S.lead === 'search' ? 16 : FG)); if (S.trail === 'chevron' || S.trail === 'calendar' || S.trail === 'close') fgl.push(Array.of(GLYPH[S.trail], FG)); if (S.trail === 'eye') fgl.push(Array.of(GLYPH.eye, FG), Array.of(GLYPH.eyeOff, FG)); if (S.trail === 'stepper') fgl.push(Array.of(GLYPH.minus, FG), Array.of(GLYPH.plus, FG));
  const need = fgl.reduce((a, q) => IHOLD(g, q[0], q[1], a, E), IG().field.minH);
  return S.h ? S.h - 12 : need > IG().field.minH ? Math.max(SEED.icon.field || need, need) : need;
}
function TFHOF(g, id) { return 22 + FWH(g, id) + 2 * RIM(id); }
function fieldCell(g, id, st, fam, p, m, x, y) {
  // R-46: the well sits 16pt inside its shell (fields grow from 56 to 76pt), text starts 24pt in, glyphs 16pt from the edge, neighbours 16pt apart.
  // R-50: in the Text fields and Selects groups the well sits 12pt inside (68pt); the date-time picker (Pickers) keeps 16.
  const S = FIELDS[id], K = SEED.control, TY = TYm(m), sig = sigFor(fam, st), F0 = SPF(), N = RIM(id), E = F0.edge, GP = F0.gap, FG = 18; // 10A: an 18pt glyph keeps 16 from its 44pt well's edges
  // a tags field grows so its well keeps 16pt either side of its trailing glyph when the tags fill it (at-limit; it was 26pt wide, the chevron off it)
  const tagsW = S.tags ? ((/^(idle|at-rest|empty|default|disabled|focus|focus-visible)$/.test(st) || hpHover(id, st)) ? Array.of() : S.tags.concat(st === 'at-limit' ? Array.of('Print') : Array.of())).reduce((a, t) => a + (t === 'Print' && st === 'at-limit' ? 2 * E + 35 : 2 * E + t.length * 7) + GP, 0) : 0, w = S.tags ? Math.max(300, 2 * N + tagsW + 2 * E + IBOX(FG)) : 264;
  const wh = FWH(g, id), h = wh + 2 * N, /* R-67: a field's well grows to hold its glyph, to icon.field */ wr = S.pill ? wh / 2 : SEED.shape.wellRadius, r = S.pill ? h / 2 : wr + N;
  text(g, S.label, TY + 'caption', new Rectangle(x, y, w, 18), { name: 'Field label', color: col(p, m, 'text').sketch, weight: 600 });
  const Y = y + 22, P = inShell(g, p, m, fam, x, Y, w, h, r), dy = P.dy;
  const empty = (/^(idle|at-rest|empty|default|disabled|focus|focus-visible)$/.test(st) || hpHover(id, st)) && !(id === 'mentions' && st === 'empty');
  let wx = x + N;
  const tag = (t, tw) => { const c = materialPlate(g, 'Haze', p, m, wx, Y + N + dy, tw, wh); c.name = 'Tag'; rounded(c.layers[0], wh / 2);
    text(g, t, TY + 'caption', new Rectangle(wx, Y + N + dy + (wh - 18) / 2, tw, 18), { name: 'Tag label', align: 'center', color: col(p, m, 'text').sketch }); wx += tw + GP; };
  if (S.tags && !empty) S.tags.forEach((t) => tag(t, 2 * E + t.length * 7));
  if (S.tags && st === 'at-limit') tag('Print', 2 * E + 35);
  const ww = x + w - N - wx, wy = Y + N + dy, mid = wy + wh / 2;
  inWell(g, p, m, wx, wy, ww, wh, S.pill ? wh / 2 : Math.min(wr, wh / 2), { flat: st === 'read-only', sig });
  let tx = wx + F0.textEdge; const ink = col(p, m, 'text'), mute = col(p, m, 'muted');
  const lead = (wd) => { const at = wx + E + IPAD(wd); tx = wx + E + IBOX(wd) + GP; return at; }; // a leading glyph 16pt in, the text 16pt after it
  if (fam === 'held') { const sz = SEED.control.states.loading.progress.size; heldRing(g, p, m, lead(sz), mid - sz / 2); }
  else if (S.lead) { const lg = S.lead === 'search' ? 16 : FG; GLYPH[S.lead](g, lead(lg), mid - lg / 2, lg, mute); } // the magnifier's handle reaches its box's corner: 16
  if (fam === 'focus' && !S.tags) { bar(g, 'Caret', tx, mid - 10, 2, 20, ink); tx += 6; }
  if (S.swatch) rounded(new ShapePath({ name: 'Swatch', parent: g, frame: new Rectangle(lead(12), mid - 6, 12, 12), style: { fills: Array.of(solid(empty ? colourRef(p, m, 'edge') : '#6E5BFFFF')), borders: [] } }), 4);
  const trailW = S.trail === 'stepper' ? 20 + GP + 20 + E : S.trail ? 20 + E : 0;
  let val = empty ? S.ph : S.value;
  if (id === 'password-input' && st === 'revealed') val = 'hunter22';
  if (fam === 'held') val = st === 'loading' ? 'Searching…' : 'Loading…';
  if (id === 'cascader' && st === 'partial') val = 'Europe / …';
  if (id === 'combobox' && st === 'filtering') val = 'Lu';
  if (id === 'combobox' && st === 'empty') val = 'Zed';
  if (id === 'mentions' && st === 'filtering') val = 'Thanks @and';
  if (id === 'mentions' && st === 'empty') val = 'Thanks @zz';
  if (S.tags && !empty) val = st === 'at-limit' ? '' : st === 'duplicate' ? 'urgent' : '';
  const wR = wx + ww, textEnd = wR - (trailW ? trailW + GP : F0.textEdge);
  if (val && !(S.tags && !empty && !val)) text(g, val, TY + 'body', new Rectangle(tx, S.h ? wy + F0.textLine - 4 : mid - 11, Math.max(30, textEnd - tx), S.h ? wh - 2 * F0.textLine + 8 : 22), { name: 'Value', color: (sig ? col(p, m, sig + '-ink') : empty ? mute : ink).sketch });
  const tX = wR - E - FG - IPAD(FG), tY = mid - FG / 2;
  if (S.trail === 'chevron' || S.trail === 'calendar') GLYPH[S.trail](g, tX, tY, FG, ink);
  else if (S.trail === 'eye') (st === 'revealed' ? GLYPH.eyeOff : GLYPH.eye)(g, tX, tY, FG, ink);
  else if (S.trail === 'close' && !empty && fam !== 'held') GLYPH.close(g, tX, tY, FG, ink);
  else if (S.trail === 'stepper') {
    hairline(g, p, m, tX - 20 - GP - GP / 2, wy + 12, wh - 24);
    const mn = new Group({ name: 'Stepper / decrease', parent: g }); GLYPH.minus(mn, tX - FG - GP, tY, FG, ink); mn.adjustToFit();
    const pl = new Group({ name: 'Stepper / increase', parent: g }); GLYPH.plus(pl, tX, tY, FG, ink); pl.adjustToFit();
    if (st === 'at-min') mn.style.opacity = K.states.disabled.opacity;
    if (st === 'at-max') pl.style.opacity = K.states.disabled.opacity;
  }
  const below = Y + h + 8 + dy;
  if (sig) helperLine(g, p, m, x + N, below, w, sig, MSG[st] || st);
  else if (st === 'read-only') helperLine(g, p, m, x + N, below, w, null, 'Read only');
  if (S.list && OPENS.indexOf(st) !== -1) {
    let rows = S.list, hi = 1, ck = 1;
    if (st === 'filtering') { rows = id === 'combobox' ? Array.of('Luis Prado') : Array.of('Andre Silva'); hi = 0; ck = -1; }
    if (st === 'empty') { rows = Array.of('No matches'); hi = -1; ck = -1; }
    if (st === 'triggered') { hi = 0; ck = -1; }
    popover(g, p, m, x, below, w, rows, hi, ck);
  }
  if (id === 'cascader' && st === 'open') {
    const PN = F0.nest, rh = 48, ph = 2 * rh + 2 * PN, cw = (w - 2 * PN - GP) / 2; materialPlate(g, 'Frost', p, m, x, below, w, ph).name = 'Popover / Frost'; // the popover keeps the full nest (R-50 narrows the field's rim only)
    Array.of(Array.of('Europe', 'Asia'), Array.of('Portugal', 'Spain')).forEach((colm, ci) => colm.forEach((t, i) => { const cx = x + PN + ci * (cw + GP);
      if (i === 0) { const hz = materialPlate(g, framedContent('Haze', 'Frost'), p, m, cx, below + PN + i * rh, cw, rh); hz.name = 'Option / highlighted'; rounded(hz.layers[0], rh / 2); }
      text(g, t, TY + 'body', new Rectangle(cx + F0.textEdge, below + PN + i * rh + (rh - 22) / 2, cw - 2 * F0.textEdge, 22), { name: 'Option', color: ink.sketch }); }));
    hairline(g, p, m, x + w / 2, below + PN, ph - 2 * PN);
  }
}
// Pin input: four Resin shells with dipped wells; the focused one carries the ring.
function pinCell(g, id, st, fam, p, m, x, y) {
  // R-46: each digit is a field: its well 16pt inside its shell, the shells 16pt apart. R-50: the well 12pt inside.
  const TY = TYm(m), sig = sigFor(fam, st), n = st === 'partial' ? 2 : (st === 'complete' || fam === 'signal') ? 4 : 0, d = Array.of('4', '7', '1', '9'), F0 = SPF(), N = RIM(id), wv = IG().field.minH, s = wv + 2 * N;
  text(g, 'Code', TY + 'caption', new Rectangle(x, y, 200, 18), { name: 'Field label', color: col(p, m, 'text').sketch, weight: 600 });
  for (let i = 0; i < 4; i++) {
    const X = x + i * (s + F0.beside), Y = y + 22, P = inShell(g, p, m, fam === 'focus' && i === 2 ? 'focus' : 'rest', X, Y, s, s, SEED.shape.wellRadius + N);
    inWell(g, p, m, X + N, Y + N + P.dy, wv, wv, SEED.shape.wellRadius, { sig });
    if (i < n) text(g, d[i], TY + 'label', new Rectangle(X + N, Y + N + P.dy + (wv - 21) / 2, wv, 21), { name: 'Digit', align: 'center', color: (sig ? col(p, m, sig + '-ink') : col(p, m, 'text')).sketch });
  }
  if (sig) helperLine(g, p, m, x + N, y + 22 + s + 8, 300, sig, MSG[st] || st);
}
// Rich text: a Resin shell whose band holds the toolbar glyphs, over a dipped Haze well.
function richTextCell(g, id, st, fam, p, m, x, y) {
  // R-46: tools along the top of the shell, the well 16pt inside it, the text 24pt into the well. R-50: the well 12pt inside.
  const TY = TYm(m), F0 = SPF(), N = RIM(id), w = 264, wh = 96, tb = 12 + 21 + N, h = tb + wh + N, ink = col(p, m, 'text'), r = SEED.shape.wellRadius + N, below = st === 'touch-keyboard-open', pop = st === 'selection-toolbar-open' ? 64 : 0;
  const Y = y + 22 + pop, P = inShell(g, p, m, fam, x, Y, w, h, r);
  text(g, 'Description', TY + 'caption', new Rectangle(x, y + pop, w, 18), { name: 'Field label', color: ink.sketch, weight: 600 });
  const tbY = below ? Y + h - 12 - 21 : Y + 12, wY = below ? Y + N : Y + tb;
  Array.of('B', 'I', 'U', '“', '⋯').forEach((t, i) => text(g, t, TY + 'label', new Rectangle(x + F0.textEdge + i * 40, tbY + P.dy, 24, 21), { name: 'Tool / ' + t, align: 'center', color: ink.sketch, weight: 750 }));
  inWell(g, p, m, x + N, wY + P.dy, w - 2 * N, wh, SEED.shape.wellRadius, { flat: st === 'read-only' });
  const tx = x + N + F0.textEdge;
  if (/^selection/.test(st)) rounded(new ShapePath({ name: 'Selection', parent: g, frame: new Rectangle(tx + 42, wY + P.dy + 12, 64, 22), style: { fills: Array.of(solid(colourRef(p, m, 'primary-soft'))), borders: [] } }), 4);
  text(g, 'Ships on Friday after the copy review.', TY + 'body', new Rectangle(tx, wY + P.dy + 12, w - 2 * N - 2 * F0.textEdge, wh - 24), { name: 'Value', color: ink.sketch });
  if (pop) { const pw = F0.textEdge + 24 + F0.gap + 24 + F0.gap + 34 + F0.textEdge; materialPlate(g, 'Frost', p, m, x + 40, y, pw, 48).name = 'Popover / Frost';
    let tx2 = x + 40 + F0.textEdge; Array.of('B', 'I', 'Link').forEach((t) => { const tw = t === 'Link' ? 34 : 24; text(g, t, TY + 'caption', new Rectangle(tx2, y + 15, tw, 18), { name: 'Tool', align: 'center', color: ink.sketch, weight: 700 }); tx2 += tw + F0.gap; }); }
}
// Checkbox and radio (26px box, 9px radius; core) and their groups: the well is dipped at
// rest (9A); the mark carries checked and selected, over R-31's tint.
function choiceBox(g, p, m, fam, st, X, Y, kind, on, half, sig) {
  const B = IG().checkbox.box, r = kind === 'radio' ? B / 2 : IG().checkbox.radius;
  inShell(g, p, m, fam === 'focus' ? 'focus' : fam === 'convex' ? 'convex' : 'rest', X, Y, B, B, r);
  inWell(g, p, m, X + 3, Y + 3, B - 6, B - 6, Math.max(0, r - 3), { sig });
  const mk = col(p, m, BP().markInk);
  if (on || half) { selectedTint(g, p, m, X + 3, Y + 3, B - 6, B - 6, Math.max(0, r - 3)); const mg = new Group({ name: 'Mark', parent: g });
    if (half) bar(mg, 'Mark / dash', X + 8, Y + B / 2 - 1, B - 16, 2, mk);
    else if (kind === 'radio') new ShapePath({ name: 'Mark / dot', shapeType: ShapePath.ShapeType.Oval, parent: mg, frame: new Rectangle(X + B / 2 - 5, Y + B / 2 - 5, 10, 10), style: { fills: Array.of(solid(mk.sketch)), borders: [] } });
    else GLYPH_MARK.check(mg, X + 3, Y + 3, B - 6, mk); mg.adjustToFit(); }
}
function choiceCell(g, id, st, fam, p, m, x, y) {
  const TY = TYm(m), sig = sigFor(fam, st), ink = col(p, m, 'text');
  if (id === 'checkbox' || id === 'radio') {
    choiceBox(g, p, m, fam, st, x, y + 9, id, st === 'checked' || st === 'selected', st === 'indeterminate', sig);
    text(g, id === 'radio' ? 'Weekly' : 'Email me updates', TY + 'body', new Rectangle(x + 38, y + 11, 170, 22), { name: 'Label', color: ink.sketch });
    if (sig) helperLine(g, p, m, x + 38, y + 44, 170, sig, MSG[st] || st);
    return;
  }
  const kind = id === 'radio-group' ? 'radio' : 'checkbox';
  text(g, 'Notify me by', TY + 'caption', new Rectangle(x, y, 200, 18), { name: 'Group label', color: ink.sketch, weight: 600 });
  Array.of('Email', 'Text', 'Post').forEach((t, i) => { choiceBox(g, p, m, i === 1 && fam === 'convex' ? 'convex' : 'rest', st, x, y + 24 + i * 34, kind, i === 0, false, sig); text(g, t, TY + 'body', new Rectangle(x + 38, y + 26 + i * 34, 150, 22), { name: 'Label', color: ink.sketch }); });
  if (sig) helperLine(g, p, m, x, y + 128, 200, sig, 'Choose one');
}
// Switch (44×28 Resin track, opaque thumb; core): the well is dipped at rest, the thumb
// carries the state; on takes R-31's tint.
function switchCell(g, id, st, fam, p, m, x, y) {
  const Gs = IG().switch, TY = TYm(m), on = st === 'on', T = SEED.palettes[p][m], X = x, Y = y + 8;
  const dy = inShell(g, p, m, fam === 'focus' ? 'focus' : fam === 'convex' ? 'convex' : 'rest', X, Y, Gs.w, Gs.h, Gs.h / 2).dy || 0;
  inWell(g, p, m, X + 3, Y + 3 + dy, Gs.w - 6, Gs.h - 6, (Gs.h - 6) / 2);
  if (on) selectedTint(g, p, m, X + 3, Y + 3 + dy, Gs.w - 6, Gs.h - 6, (Gs.h - 6) / 2);
  const ts = Gs.h - 8, tx = on ? X + Gs.w - 4 - ts : X + 4, sh = shadowStyle(T.elevation.content.filter((l) => !l.inner));
  new ShapePath({ name: 'Mark / thumb', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(tx, Y + 4 + dy, ts, ts), style: { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: Array.of({ color: colourRef(p, m, 'rim'), thickness: 1, position: 'Inside', fillType: 'Color' }), shadows: sh.shadows } });
  let lx = X + Gs.w + 12;
  if (fam === 'held') lx += heldRing(g, p, m, lx, Y + (Gs.h - SEED.control.states.loading.progress.size) / 2);
  text(g, 'Wi-Fi', TY + 'body', new Rectangle(lx, Y + 3, 100, 22), { name: 'Label', color: col(p, m, 'text').sketch });
}
// Segmented control: one Resin plane; the selected segment dips with R-31's tint.
function segmentedCell(g, id, st, fam, p, m, x, y) {
  const K = SEED.control, H = K.height, ink = col(p, m, 'text'), segs = Array.of('Day', 'Week', 'Month'), sw = 68, sel = st === 'selected' ? 1 : 0;
  button(g, p, m, 'neutral', 'default', x, y, null, null, { w: sw * 3, name: 'Part / plane', noPad: true }); // quiet dims the cell once, below
  segs.forEach((t, i) => {
    const sx = x + i * sw;
    if (i) hairline(g, p, m, sx, y + 12, H - 24);
    if (i === sel) { dippedPatch(g, p, m, sx + 4, y + 4, sw - 8, H - 8, (H - 8) / 2); selectedTint(g, p, m, sx + 4, y + 4, sw - 8, H - 8, (H - 8) / 2); }
    if (i === 1 && fam === 'convex') faceLayer(g, p, m, K.states.hover.face, sx + 2, y + 2, sw - 4, H - 4, (H - 4) / 2);
    if (i === 1 && fam === 'focus') focusRing(g, p, m, sx + 4, y + 4, sw - 8, H - 8, (H - 8) / 2);
    text(g, t, TYm(m) + 'label', new Rectangle(sx, y + (H - 21) / 2, sw, 21), { name: 'Label', align: 'center', color: (i === sel ? col(p, m, BP().markInk) : ink).sketch, weight: K.labelWeight });
  });
  if (fam === 'quiet') g.style.opacity = K.states.disabled.opacity;
}
// Chip (32px compact; core: Haze fill on a Resin rim, primary when selected).
function chipCell(g, id, st, fam, p, m, x, y) {
  // R-46 (small control): the Haze face 3pt inside the rim, like the checkbox's; the label 16pt from the face's sides, the close glyph 8pt in.
  const h = IG().chip.h, k = 3, Sm = SPS(), fh = h - 2 * k, te = Math.max(Sm.textEdge, Math.ceil(fh / 2)), rem = st === 'removable', w = rem ? k + te + 42 + Sm.gap + 14 + Sm.edge + k : 88, Y = y + 8; // the label clears the face's round end (compact: 13, not 8)
  const P = inShell(g, p, m, fam, x, Y, w, h, h / 2);
  const hz = materialPlate(g, 'Haze', p, m, x + k, Y + k + P.dy, w - 2 * k, fh); hz.name = 'Content / Haze'; rounded(hz.layers[0], fh / 2);
  if (fam === 'dipped') selectedTint(g, p, m, x + k, Y + k + P.dy, w - 2 * k, fh, fh / 2);
  text(g, 'Design', TYm(m) + 'caption', new Rectangle(x + (rem ? k + te : 0), Y + (h - 18) / 2 + P.dy, rem ? 46 : w, 18), { name: 'Label', align: rem ? 'left' : 'center', color: col(p, m, fam === 'dipped' ? BP().markInk : 'text').sketch, weight: 650 });
  if (rem) GLYPH.close(g, x + w - k - Sm.edge - 14, Y + (h - 14) / 2 + P.dy, 14, col(p, m, 'text'));
}
// Rating (24px symbols; primary on the active ones). Hover bulges the symbol under the
// pointer with the hover face; partial is a half-filled symbol.
function ratingCell(g, id, st, fam, p, m, x, y) {
  const s = IG().rating.symbol, gap = 10, n = st === 'empty' ? 0 : st === 'hover' || st === 'pressed' ? 4 : st === 'filled' ? 4 : 3, half = st === 'partial' || st === 'read-only';
  const on = col(p, m, 'primary'), off = hexA(col(p, m, 'muted').rgb, 0.35), Y = y + 12;
  if (fam === 'focus') focusRing(g, p, m, x - 6, Y - 6, 5 * s + 4 * gap + 12, s + 12, 8);
  for (let i = 0; i < 5; i++) {
    const X = x + i * (s + gap);
    if (st === 'hover' && i === 3) faceLayer(g, p, m, SEED.control.states.hover.face, X - 6, Y - 6, s + 12, s + 12, (s + 12) / 2);
    if (st === 'pressed' && i === 3) dippedPatch(g, p, m, X - 6, Y - 6, s + 12, s + 12, (s + 12) / 2); // 19A: the symbol under the finger dips, like the button's pressed
    const star = new ShapePath({ name: 'Mark / star', shapeType: ShapePath.ShapeType.Star || ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(X, Y, s, s), style: { borders: [], fills: Array.of(solid(i < n ? on.sketch : off)) } });
    if (half && i === n) star.style.fills = Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: { x: 0, y: 0.5 }, to: { x: 1, y: 0.5 }, stops: Array.of({ position: 0, color: on.sketch }, { position: 0.5, color: on.sketch }, { position: 0.5, color: off }, { position: 1, color: off }) } });
  }
  if (fam === 'quiet') g.style.opacity = SEED.control.states.disabled.opacity;
}
// Colour swatch (core: a chequerboard beneath, so alpha shows; selection is a ring, never a
// check mark). Selected dips; no tint over the colour it shows (B2-1).
function swatchAt(g, p, m, X, Y, s, hex, sel, focus, hov) {
  const r = Math.min(SEED.shape.radius, s / 2) - 8;
  if (focus) focusRing(g, p, m, X, Y, s, s, r);
  if (sel) rounded(new ShapePath({ name: 'Selection ring', parent: g, frame: new Rectangle(X - 4, Y - 4, s + 8, s + 8), style: { fills: [], borders: Array.of({ color: colourRef(p, m, 'primary'), thickness: 2, position: 'Inside' }) } }), r + 4);
  if (hov) rounded(new ShapePath({ name: 'Raise', parent: g, frame: new Rectangle(X, Y, s, s), style: { fills: Array.of({ fillType: 'Color', color: '#FFFFFF00' }), borders: [], shadows: shadowStyle(stateElevation(p, m, raisedSpec(m))).shadows } }), r);
  const c = clipGroup(g, 'Swatch', new Rectangle(X, Y, s, s), r);
  Array.of([0, 0], [1, 1]).forEach((q) => new ShapePath({ name: 'Chequer', parent: c, frame: new Rectangle(X + q[0] * s / 2, Y + q[1] * s / 2, s / 2, s / 2), style: { fills: Array.of('#C8C8C8FF'), borders: [] } }));
  new ShapePath({ name: 'Colour', parent: c, frame: new Rectangle(X, Y, s, s), style: { fills: Array.of(hex), borders: [] } });
  if (sel) dippedPatch(g, p, m, X, Y, s, s, r);
}
function swatchCell(g, id, st, fam, p, m, x, y) {
  const s = 44, sel = fam === 'dipped', foc = fam === 'focus';
  if (id === 'color-swatch') { swatchAt(g, p, m, x + 4, y + 4, s, '#6E5BFFB3', sel, foc, st === 'hover'); return; }
  Array.of('#6E5BFFFF', '#00A3A3FF', '#F25F5CFF', '#F2C14ECC').forEach((h, i) => swatchAt(g, p, m, x + 4 + i * (s + 10), y + 4, s, h, sel ? i === 1 : i === 0, foc && i === 1, st === 'hover' && i === 1));
}
// Day, month, year and clock cells: Haze cells on Resin (the date picker's Resin surface, or
// a Resin band inside the Frost panel), so a selected cell can dip (R-9).
function cellsCell(g, id, st, fam, p, m, x, y) {
  const TY = TYm(m), ink = col(p, m, 'text'), K = SEED.control, frost = id !== 'date-picker' && id !== 'date-range-picker';
  const labels = id === 'month-picker' ? Array.of('Oct', 'Nov', 'Dec', 'Jan') : id === 'year-picker' ? Array.of('2025', '2026', '2027', '2028') : id === 'digital-clock' ? Array.of('09:00', '09:30', '10:00', '10:30') : Array.of('11', '12', '13', '14');
  const head = id === 'month-picker' ? '2026' : id === 'year-picker' ? '2025–2028' : id === 'digital-clock' ? 'Time' : 'December 2026';
  // R-46: the cells 16pt inside their Resin and 16pt apart (the panel widens), the head 24pt in, the band 16pt inside the Frost.
  const F0 = SPF(), N = F0.nest, cw = id === 'digital-clock' || id === 'year-picker' ? Math.max(...labels.map((t) => textW(g, t, m, 'caption', 650))) + 2 * SPS().textEdge : 40, ch = 40, gap = F0.beside, top = N + 18 + N, W = 4 * cw + 3 * gap + 2 * N, H = top + ch + N;
  if (frost) { materialPlate(g, 'Frost', p, m, x, y, W + 2 * N, H + 2 * N).name = 'Panel / Frost'; }
  const bx = frost ? x + N : x, by = frost ? y + N : y;
  const band = materialPlate(g, 'Resin', p, m, bx, by, W, H); band.name = frost ? 'Band / Resin' : 'Surface / Resin';
  text(g, head, TY + 'caption', new Rectangle(bx + F0.textEdge, by + N, W - 2 * F0.textEdge, 18), { name: 'Head', color: ink.sketch, weight: 650 });
  const sel = new Set(), range = new Set(), pre = new Set(), quiet = new Set(), today = new Set();
  if (st === 'selected') sel.add(1);
  if (st === 'start-selected') sel.add(0);
  if (st === 'complete' || st === 'in-range') { sel.add(0); sel.add(3); range.add(1); range.add(2); }
  if (st === 'in-range') { sel.clear(); range.add(0); range.add(3); }
  if (st === 'hover-preview') { sel.add(0); pre.add(1); pre.add(2); }
  if (st === 'hover') pre.add(1);
  if (st === 'out-of-month') { quiet.add(0); quiet.add(1); }
  if (st === 'disabled' && id === 'date-picker') quiet.add(1);
  if (st === 'today') today.add(1);
  labels.forEach((t, i) => {
    const X = bx + N + i * (cw + gap), Y = by + top, cg = new Group({ name: 'Cell / ' + t, parent: g });
    if (fam === 'focus' && i === 1) focusRing(cg, p, m, X, Y, cw, ch, ch / 2);
    const mat = sel.has(i) || range.has(i) ? 'Haze dipped' : pre.has(i) ? 'Haze raised' : 'Haze';
    const c = materialPlate(cg, mat, p, m, X, Y, cw, ch); c.name = 'Day / ' + mat; rounded(c.layers[0], ch / 2);
    if (today.has(i)) c.layers[0].style.fills = Array.of(solid(colourRef(p, m, 'info-surface')));
    if (sel.has(i)) selectedTint(cg, p, m, X, Y, cw, ch, ch / 2);
    text(cg, t, TY + 'caption', new Rectangle(X, Y + 11, cw, 18), { name: 'Label', align: 'center', color: col(p, m, today.has(i) ? 'info-ink' : sel.has(i) ? BP().markInk : 'text').sketch, weight: 650 });
    cg.adjustToFit();
    if (quiet.has(i)) cg.style.opacity = K.states.disabled.opacity;
  });
  if (st === 'disabled' && id !== 'date-picker') g.style.opacity = K.states.disabled.opacity;
}
// Sliders and dials: the track, groove or field is a dipped well (B2-1); the thumb or knob
// body is raised Resin and dips while dragged (R-28 override).
// A track or field in its own colours (core gives it no Haze), dipped by the confirmed recipe.
function trackWell(g, p, m, X, Y, w, h, r, fills) { const sh = shadowStyle(addedLayers(p, m, dippedRecipe()).filter((l) => l.inner)); return rounded(new ShapePath({ name: 'Well', parent: g, frame: new Rectangle(X, Y, w, h), style: { fills, borders: [], innerShadows: sh.innerShadows } }), r); }
function thumb(g, p, m, fam, cx, cy, s) { const P = inShell(g, p, m, fam === 'dipped' ? 'dipped' : fam === 'convex' ? 'convex' : fam === 'focus' ? 'focus' : 'rest', cx - s / 2, cy - s / 2, s, s, s / 2); if (fam === 'dipped') dippedPatch(g, p, m, cx - s / 2, cy - s / 2 + P.dy, s, s, s / 2); }
function sliderCell(g, id, st, fam, p, m, x, y) {
  const Gs = IG().slider, w = 200, ty = y + 34, colour = id === 'color-slider', th = colour ? 14 : Gs.track, TY = TYm(m);
  const v = id === 'range-slider' ? (st === 'collapsed' ? Array.of(0.5, 0.5) : Array.of(0.3, 0.75)) : Array.of(0.6);
  text(g, colour ? 'Hue' : 'Volume', TY + 'caption', new Rectangle(x, y, 120, 18), { name: 'Field label', color: col(p, m, 'text').sketch, weight: 600 });
  text(g, id === 'range-slider' ? (st === 'collapsed' ? '50–50' : '30–75') : colour ? '216°' : '60', TY + 'caption', new Rectangle(x + w - 60, y, 60, 18), { name: 'Value', align: 'right', color: col(p, m, 'muted').sketch });
  const W = trackWell(g, p, m, x, ty - th / 2, w, th, th / 2, Array.of(solid(colourRef(p, m, 'primary-soft'))));
  if (colour) W.style.fills = Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: { x: 0, y: 0.5 }, to: { x: 1, y: 0.5 }, stops: Array.of('#FF3B3BFF', '#FFD23BFF', '#3BFF6EFF', '#3BC4FFFF', '#6E3BFFFF', '#FF3BC4FFFF').map((c, i) => ({ position: i / 5, color: c })) } });
  else { const a = v.length === 2 ? v[0] : 0, b = v.length === 2 ? v[1] : v[0]; rounded(new ShapePath({ name: 'Value fill', parent: g, frame: new Rectangle(x + a * w, ty - th / 2, Math.max(th, (b - a) * w), th), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: [] } }), th / 2); }
  v.forEach((t, i) => thumb(g, p, m, i === v.length - 1 || fam !== 'dipped' ? fam : 'rest', x + t * w + (st === 'collapsed' ? (i ? 6 : -6) : 0), ty, Gs.thumb));
  if (fam === 'quiet') g.style.opacity = SEED.control.states.disabled.opacity;
}
function dialCell(g, id, st, fam, p, m, x, y) {
  // R-46: the well 16pt inside the dial's shell, a thumb or body 16pt inside its well, the value arc 4pt in (a mark).
  const TY = TYm(m), N = SPF().nest, D = id === 'color-wheel' ? 92 : 124, cx = x + D / 2 + 4, cy = y + D / 2 + 4, ink = col(p, m, 'text');
  if (id === 'color-area') {
    const w = 200, h = 100, W = trackWell(g, p, m, x, y, w, h, 14, Array.of());
    W.style.fills = Array.of(solid('#6E5BFFFF'), { fillType: 'Gradient', gradient: { gradientType: 'Linear', from: { x: 0, y: 0.5 }, to: { x: 1, y: 0.5 }, stops: Array.of({ position: 0, color: '#FFFFFFFF' }, { position: 1, color: '#FFFFFF00' }) } }, { fillType: 'Gradient', gradient: { gradientType: 'Linear', from: { x: 0.5, y: 0 }, to: { x: 0.5, y: 1 }, stops: Array.of({ position: 0, color: '#00000000' }, { position: 1, color: '#000000FF' }) } });
    thumb(g, p, m, fam, x + 0.7 * w, y + 0.3 * h, 22);
  } else if (id === 'color-wheel') {
    const W = trackWell(g, p, m, cx - D / 2, cy - D / 2, D, D, D / 2, Array.of());
    W.style.fills = Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Angular', from: { x: 0.5, y: 0 }, to: { x: 0.5, y: 1 }, stops: Array.of('#FF3B3BFF', '#FFD23BFF', '#3BFF6EFF', '#3BC4FFFF', '#6E3BFFFF', '#FF3B3BFF').map((c, i) => ({ position: i / 5, color: c })) } });
    const rr = D / 2 - N - 11, a = Math.atan2(-0.18, 0.32); thumb(g, p, m, fam, cx + rr * Math.cos(a), cy + rr * Math.sin(a), 22);
  } else {
    // angle slider: a dipped ring with a Resin thumb; knob: a dipped value groove with the
    // primary arc, and a raised Resin body in the middle.
    inShell(g, p, m, fam === 'focus' ? 'focus' : 'rest', cx - D / 2, cy - D / 2, D, D, D / 2);
    const wd = D - 2 * N; inWell(g, p, m, cx - wd / 2, cy - wd / 2, wd, wd, wd / 2);
    if (id === 'knob') {
      const PR = { size: wd - 18 /* the arc's outer edge 4pt inside the well (a mark) */, stroke: 5, track: { role: 'primary-soft' }, arc: Array.of([0, 'primary', 1], [0.62, 'primary', 1], [0.621, 'primary', 0], [1, 'primary', 0]) };
      progressRing(g, p, m, PR, cx - PR.size / 2, cy - PR.size / 2, null, -110, 1, true).arc.name = 'Value arc';
      const b = 46, P = inShell(g, p, m, fam === 'dipped' ? 'dipped' : fam === 'convex' ? 'convex' : 'rest', cx - b / 2, cy - b / 2, b, b, b / 2); if (fam === 'dipped') dippedPatch(g, p, m, cx - b / 2, cy - b / 2 + P.dy, b, b, b / 2);
      bar(g, 'Pointer', cx - 1, cy - b / 2 + 6, 2, 12, ink);
    } else {
      text(g, '45°', TY + 'label', new Rectangle(cx - 30, cy + D / 2 + 8, 60, 21), { name: 'Value', align: 'center', color: ink.sketch });
      const rr = wd / 2 - N - 11; thumb(g, p, m, fam === 'focus' ? 'rest' : fam, cx + rr * Math.cos(-Math.PI / 4), cy + rr * Math.sin(-Math.PI / 4), 22);
    }
  }
  if (fam === 'quiet') g.style.opacity = SEED.control.states.disabled.opacity;
}
// Files: a Resin pill action, and Haze file rows in a Resin frame (R-9, R-10).
function fileRow(g, p, m, x, y, w, name, st, fam, sig) {
  // R-46: the row 16pt inside its Resin frame, the name 24pt in, the glyph 16pt from the row's edges.
  const F0 = SPF(), N = F0.nest, rh = 52, fr = materialPlate(g, 'Resin', p, m, x, y, w, rh + 2 * N); fr.name = 'Frame / Resin'; rounded(fr.layers[0], SEED.shape.wellRadius + N);
  const row = materialPlate(g, 'Haze', p, m, x + N, y + N, w - 2 * N, rh); row.name = 'Row / Haze'; rounded(row.layers[0], SEED.shape.wellRadius);
  if (sig) row.layers[0].style.fills = Array.of(solid(colourRef(p, m, sig + '-surface')));
  let tx = x + N + F0.textEdge; const gx = x + w - N - F0.edge - 20;
  if (fam === 'held') { const sz = SEED.control.states.loading.progress.size; heldRing(g, p, m, x + N + F0.edge, y + N + (rh - sz) / 2); tx = x + N + F0.edge + sz + F0.gap; }
  text(g, fam === 'held' ? name + ' · 40%' : sig ? (MSG[st] || st) : name, TYm(m) + 'caption', new Rectangle(tx, y + N + (rh - 18) / 2, gx - F0.gap - tx, 18), { name: 'File', color: (sig ? col(p, m, sig + '-ink') : col(p, m, 'text')).sketch });
  GLYPH.close(g, gx, y + N + (rh - 20) / 2, 20, sig ? col(p, m, sig + '-ink') : col(p, m, 'text'));
  return rh + 2 * N;
}
function fileCell(g, id, st, fam, p, m, x, y) {
  const sig = sigFor(fam, st), bs = fam === 'dipped' ? 'pressed' : fam === 'convex' ? 'hover' : fam === 'focus' ? 'focus' : 'default'; // quiet: the cell is dimmed once (inputCell)
  button(g, p, m, 'neutral', bs, x, y, id === 'upload' ? 'Upload files' : 'Choose file', null, { name: 'Part / action', icon: GLYPH.upload, iconSize: 20 });
  if (st === 'empty' || st === 'idle' || st === 'focus-visible' || st === 'disabled' || st === 'selecting' || st === 'pressed' || st === 'hover') text(g, 'No file chosen', TYm(m) + 'caption', new Rectangle(x + 4, y + 58, 200, 18), { name: 'Empty', color: col(p, m, 'muted').sketch });
  else fileRow(g, p, m, x, y + 64, 264, 'report.pdf', st, fam, sig);
}
function dropCell(g, id, st, fam, p, m, x, y) {
  // R-46: the well 16pt inside its shell; the glyph and message centred, a held ring 16pt in and 16pt before its message.
  const sig = sigFor(fam, st), F0 = SPF(), N = F0.nest, w = 264, wh = IG().dropzone.minH, h = wh + 2 * N, r = SEED.shape.wellRadius + N, ink = col(p, m, 'text');
  const P = inShell(g, p, m, fam, x, y, w, h, r), wx = x + N, wy = y + N + P.dy;
  const over = fam === 'convex' && st !== 'hover';
  inWell(g, p, m, wx, wy, w - 2 * N, wh, SEED.shape.wellRadius, { sig, dashed: true, fill: over ? 'primary-soft' : sig ? sig + '-surface' : null });
  let lx = wx + F0.textEdge;
  if (fam === 'held') { const sz = SEED.control.states.loading.progress.size; heldRing(g, p, m, wx + F0.edge, wy + wh / 2 - sz / 2); lx = wx + F0.edge + sz + F0.gap; }
  else GLYPH.upload(g, x + w / 2 - 12, wy + 28, 24, sig ? col(p, m, sig + '-ink') : ink);
  const msg = fam === 'held' ? 'Uploading 2 files' : sig ? (MSG[st] || st) : over ? 'Drop to upload' : 'Drop files or browse';
  text(g, msg, TYm(m) + 'caption', new Rectangle(fam === 'held' ? lx : wx + F0.textEdge, fam === 'held' ? wy + wh / 2 - 9 : wy + 28 + 24 + 16, fam === 'held' ? wx + w - 2 * N - F0.textEdge - lx : w - 2 * N - 2 * F0.textEdge, 18), { name: 'Message', align: fam === 'held' ? 'left' : 'center', color: (sig ? col(p, m, sig + '-ink') : ink).sketch, weight: 600 });
}
// Forms: form field (label, field, helper), fieldset (a Frost panel: B2-1), helper text,
// transfer (two Haze lists in Resin frames, a Resin move action).
function formCell(g, id, st, fam, p, m, x, y) {
  const TY = TYm(m), sig = sigFor(fam, st), ink = col(p, m, 'text'), K = SEED.control, w = 210;
  if (id === 'helper-text') {
    if (st === 'hidden') { text(g, '— not shown', TY + 'caption', new Rectangle(x, y + 6, 180, 18), { name: 'Hidden', color: col(p, m, 'muted').sketch }); return; }
    helperLine(g, p, m, x + 2, y + 6, w, sig, sig ? 'Enter a valid email' : 'We’ll never share it'); return;
  }
  if (id === 'transfer') {
    // R-46: rows 16pt inside their Resin frame and 16pt apart, the names 24pt in; the move action between. R-50: rows 12pt inside the frame.
    const F0 = SPF(), Sm = F0, N = RIM(id), rw0 = 100, rh = 44, fw = rw0 + 2 * N, fh = 3 * rh + 2 * F0.beside + 2 * N, bw = 52;
    Array.of(0, 1).forEach((side) => {
      const X = x + side * (fw + F0.beside + bw + F0.beside), fr = materialPlate(g, 'Resin', p, m, X, y, fw, fh); fr.name = 'Frame / Resin'; rounded(fr.layers[0], rh / 2 + N);
      const items = side ? Array.of('Mia') : st === 'empty' ? Array.of() : st === 'filtering' ? Array.of('Ana') : Array.of('Ana', 'Luis', 'Zoe');
      if (!items.length) text(g, 'Empty', TY + 'caption', new Rectangle(X + F0.textEdge, y + fh / 2 - 9, fw - 2 * F0.textEdge, 18), { name: 'Empty', align: 'center', color: col(p, m, 'muted').sketch });
      items.forEach((t, i) => { const sel = !side && i === 0 && fam === 'dipped', hov = !side && i === 1 && fam === 'convex', rmat = sel ? 'Haze dipped' : hov ? 'Haze raised' : 'Haze', ry = y + N + i * (rh + F0.beside); const rw = materialPlate(g, rmat, p, m, X + N, ry, rw0, rh); rw.name = 'Row / ' + rmat; rounded(rw.layers[0], rh / 2);
        if (sel) selectedTint(g, p, m, X + N, ry, rw0, rh, rh / 2);
        text(g, t, TY + 'caption', new Rectangle(X + N + Sm.textEdge, ry + (rh - 18) / 2, rw0 - 2 * Sm.textEdge, 18), { name: 'Item', color: col(p, m, sel ? BP().markInk : 'text').sketch }); });
    });
    button(g, p, m, 'neutral', 'default', x + fw + F0.beside, y + (fh - bw) / 2, null, null, { name: 'Part / move', icon: GLYPH.chevronRight, iconSize: 18, h: bw, w: bw });
    if (fam === 'quiet') g.style.opacity = K.states.disabled.opacity;
    return;
  }
  if (id === 'fieldset') {
    // R-46: the legend 24pt in, the field 16pt inside the Frost (its well 16pt inside it), the helper 16pt below.
    const F0 = SPF(), N = F0.nest, fw = 300, wv = IG().field.minH, sh = wv + 2 * N, sy = y + N + 21 + N, fh = sy - y + sh + N + (sig ? 18 + N : 0);
    const F = materialPlate(g, 'Frost', p, m, x, y, fw, fh); F.name = 'Panel / Frost';
    text(g, 'Shipping', TY + 'label', new Rectangle(x + F0.textEdge, y + N, 150, 21), { name: 'Legend', color: ink.sketch, weight: 650 });
    inShell(g, p, m, 'rest', x + N, sy, fw - 2 * N, sh, SEED.shape.wellRadius + N);
    inWell(g, p, m, x + 2 * N, sy + N, fw - 4 * N, wv, SEED.shape.wellRadius, { sig });
    text(g, sig ? 'Rua Augusta' : 'Street', TY + 'body', new Rectangle(x + 2 * N + F0.textEdge, sy + N + (wv - 22) / 2, 160, 22), { name: 'Value', color: (sig ? col(p, m, sig + '-ink') : col(p, m, 'muted')).sketch });
    if (sig) helperLine(g, p, m, x + F0.edge, sy + sh + N, fw - 2 * F0.edge, sig, 'Add a postcode');
    if (fam === 'quiet') g.style.opacity = K.states.disabled.opacity;
    return;
  }
  // form field
  text(g, 'Company' + (st === 'required' ? ' *' : ''), TY + 'caption', new Rectangle(x, y, w, 18), { name: 'Field label', color: (st === 'required' ? col(p, m, 'attention-ink') : ink).sketch, weight: 600 });
  { const N = SPF().nest, wv = IG().field.minH, sh = wv + 2 * N, fw = 264;
  inShell(g, p, m, 'rest', x, y + 22, fw, sh, SEED.shape.wellRadius + N);
  inWell(g, p, m, x + N, y + 22 + N, fw - 2 * N, wv, SEED.shape.wellRadius, { sig: st === 'invalid' ? sig : null });
  text(g, st === 'invalid' ? 'Meridian' : 'Company name', TY + 'body', new Rectangle(x + N + SPF().textEdge, y + 22 + N + (wv - 22) / 2, 180, 22), { name: 'Value', color: (st === 'invalid' ? col(p, m, 'danger-ink') : col(p, m, 'muted')).sketch });
  helperLine(g, p, m, x + N, y + 22 + sh + 8, fw, sig, sig ? (st === 'required' ? 'Required' : 'Already registered') : 'As it appears on invoices'); }
  if (fam === 'quiet') g.style.opacity = K.states.disabled.opacity;
}

const INPUT_GROUPS = Array.of(
  Array.of('Text fields', Array.of('text-input', 'textarea', 'number-input', 'password-input', 'search-input', 'mask-input', 'json-input', 'pin-input', 'tags-input', 'token-field', 'color-input', 'date-input', 'time-input', 'rich-text-surface', 'mentions')),
  Array.of('Selects', Array.of('select', 'native-select', 'combobox', 'autocomplete', 'multi-select', 'cascader', 'transfer')),
  Array.of('Choices', Array.of('checkbox', 'checkbox-group', 'radio', 'radio-group', 'switch', 'segmented-control', 'chip', 'rating', 'color-swatch', 'color-swatch-picker')),
  Array.of('Pickers', Array.of('date-picker', 'date-range-picker', 'month-picker', 'year-picker', 'digital-clock', 'date-time-picker')),
  Array.of('Sliders and dials', Array.of('slider', 'range-slider', 'color-slider', 'angle-slider', 'knob', 'color-area', 'color-wheel')),
  Array.of('Files and forms', Array.of('file-input', 'upload', 'dropzone', 'upload-zone', 'form-field', 'fieldset', 'helper-text')));
function inputDraw(id) {
  if (FIELDS[id]) return fieldCell;
  if (id === 'pin-input') return pinCell;
  if (id === 'rich-text-surface') return richTextCell;
  if (/^(checkbox|radio)/.test(id)) return choiceCell;
  if (id === 'switch') return switchCell;
  if (id === 'segmented-control') return segmentedCell;
  if (id === 'chip') return chipCell;
  if (id === 'rating') return ratingCell;
  if (/^color-swatch/.test(id)) return swatchCell;
  if (/picker$|clock$/.test(id)) return cellsCell;
  if (id === 'angle-slider') return dialCell;
  if (/slider$/.test(id)) return sliderCell;
  if (id === 'knob' || id === 'color-area' || id === 'color-wheel') return dialCell;
  if (id === 'file-input' || id === 'upload') return fileCell;
  if (id === 'dropzone' || id === 'upload-zone') return dropCell;
  return formCell;
}
function inputRowH(c) {
  const id = c.id, pop = c.states.some((s) => OPENS.indexOf(s) !== -1) && (FIELDS[id] || {}).list;
  if (id === 'cascader') return 230;
  if (pop) return 260;
  if (id === 'rich-text-surface') return 230;
  if (id === 'textarea') return 190;
  if (/^(checkbox-group|radio-group)$/.test(id) || id === 'transfer' || id === 'fieldset') return 190;
  if (id === 'dropzone' || id === 'upload-zone' || /picker$|clock$/.test(id) || id === 'color-area' || id === 'color-wheel' || id === 'knob' || id === 'angle-slider' || id === 'file-input' || id === 'upload' || id === 'json-input') return 170;
  return 140;
}
const INPUT_CW = 412; // the widest input part (the digital clock, 392pt since d138v6) and 20pt between columns (R-46)
function inputCell(parent, id, st, p, m, x, y) {
  const fam = famOf(id, st), g = new Group({ name: 'Input / ' + id + ' / ' + st, parent });
  inputDraw(id)(g, id, st, fam, p, m, x, y);
  if (fam === 'quiet' && st !== 'out-of-month' && !(id === 'date-picker') && !(g.style.opacity < 1)) g.style.opacity = SEED.control.states.disabled.opacity;
  g.adjustToFit();
  return g;
}
function pageInputs(doc, page) {
  page.name = 'Inputs';
  const p = 'prism', CW = INPUT_CW, X0 = 300, H0 = 150;
  let oy = 0;
  INPUT_GROUPS.forEach((grp) => {
    const comps = grp[1].map((id) => SEED.components.filter((c) => c.id === id)[0]);
    const maxS = Math.max.apply(null, comps.map((c) => c.states.length)), W = X0 + maxS * CW + 40, H = H0 + comps.reduce((a, c) => a + measureInputRow(page, c), 0) + 40;
    MODES.forEach((m, mi) => {
      const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
      const f = frame(page, 'Inputs / ' + grp[0] + ' / ' + cap(p) + ' / ' + cap(m), mi * (W + 120), oy, W, H);
      plasticGround(f, p, m, W, H);
      text(f, 'Inputs and forms (batch 2): ' + grp[0].toLowerCase() + '. Every state core names, drawn from its family (R-28; batch 2 calls B2-1 marked ⚑). Where an element takes input, that part is a dipped well even at rest (9A); what you grab stays raised and dips while dragged. Selected and its kin dip with the primary tint (R-31); signal states take the R-30 colours.', TY + 'caption', new Rectangle(32, 24, W - 64, 60), { name: 'Caption', color: ink });
      let y = H0;
      comps.forEach((c) => {
        const sm = SEED.stateMap.filter((x) => x.id === c.id)[0], prop = (sm && sm.proposed) || Array.of(), top = 0;
        text(f, c.name, TY + 'label', new Rectangle(32, y + 30, 250, 21), { name: 'Component / ' + c.id, color: ink, weight: 600 });
        text(f, c.material, TY + 'caption', new Rectangle(32, y + 54, 250, 100), { name: 'Material / ' + c.id, color: muted });
        c.states.forEach((st, si) => {
          text(f, (prop.indexOf(st) !== -1 ? '⚑ ' : '') + st + ' · ' + famOf(c.id, st) + addedTag(c, st), TY + 'caption', new Rectangle(X0 + si * CW, y + 4, CW - 16, 18), { name: 'Head / ' + c.id + ' / ' + st, color: muted });
          inputCell(f, c.id, st, p, m, X0 + si * CW, y + 30 + top);
        });
        y += measureInputRow(page, c);
      });
    });
    oy += H + 120;
  });
  LOG.steps.push('inputs ' + INPUT_GROUPS.reduce((a, g) => a + g[1].length, 0));
}

// Every palette on one sheet per mode (5A, for every category): each palette on its own
// Plastic, every interactive action and input in the first state of each family it names
// (rest, convex, dipped, held).
function pageAllPalettes(doc, page, only) {
  page.name = 'All palettes';
  const FAMS = Array.of('rest', 'convex', 'dipped', 'held'), PALS = Object.keys(SEED.palettes), LW = 220, GX = 30;
  let oy = 0, n = 0;
  Array.of(Array.of('Actions', 'actions'), Array.of('Inputs', 'inputs')).concat(BATCH_CATS().map((C) => Array.of(C.title, C.key, C))).forEach((cat) => { /* 5A: every category, batches 4 and 5 included (20A) */
    if (only && only.indexOf(cat[1]) === -1) return; // step 11: each document holds its own categories' sheets
    if (!only && ONLY && !cat[2]) return;
    const C3 = cat[2] || null, CW = C3 ? (C3.cw || B3_CW) : cat[1] === 'inputs' ? INPUT_CW : 248, BW = FAMS.length * CW + 40;
    const rows = SEED.stateMap.filter((c) => c.category === cat[1]).map((c) => ({ c: SEED.components.filter((x) => x.id === c.id)[0], picks: FAMS.map((f) => Object.keys(c.states).filter((s) => c.states[s] === f)[0] || null) })).filter((r) => r.picks.slice(1).some((s) => s));
    const rowH = (c) => (C3 ? b3H(C3, c.id, page) : cat[1] === 'actions' ? (c.id === 'speed-dial' ? 300 : 136) : measureInputRow(page, c));
    const BH = 90 + rows.reduce((a, r) => a + rowH(r.c), 0), W = LW + PALS.length * (BW + GX) + 40, H = 110 + BH + 40;
    MODES.forEach((m, mi) => {
      const TY = TYm(m), f = frame(page, 'All palettes / ' + cat[0] + ' / ' + cap(m), mi * (W + 120), oy, W, H);
      plasticGround(f, 'prism', m, W, H);
      text(f, cat[0] + ' in every palette, ' + m + ' mode: each interactive component in the first state of each family it names (rest, convex, dipped, held), each palette on its own Plastic. Drawn from the same record as Prism.', TY + 'caption', new Rectangle(32, 24, W - 64, 40), { name: 'Caption', color: col('prism', m, 'text').sketch });
      let ry = 110 + 90;
      rows.forEach((r) => { text(f, r.c.name, TY + 'label', new Rectangle(32, ry + 30, LW - 40, 21), { name: 'Component / ' + r.c.id, color: col('prism', m, 'text').sketch, weight: 600 }); ry += rowH(r.c); });
      PALS.forEach((p, pi) => {
        const g = clipGroup(f, 'Palette / ' + cap(p), new Rectangle(0, 0, BW, BH), SEED.shape.frostRadius);
        plasticGround(g, p, m, BW, BH);
        text(g, cap(p), TY + 'label', new Rectangle(24, 20, 300, 21), { name: 'Palette name', color: col(p, m, 'text').sketch, weight: 600 });
        FAMS.forEach((fm, fi) => text(g, fm, TY + 'caption', new Rectangle(24 + fi * CW, 56, CW - 20, 18), { name: 'Head / ' + fm, color: col(p, m, 'muted').sketch }));
        let y = 90;
        rows.forEach((r) => {
          r.picks.forEach((st, fi) => { if (!st) return; n++;
            const x = 24 + fi * CW;
            text(g, st, TY + 'caption', new Rectangle(x, y + 4, CW - 20, 18), { name: 'State / ' + r.c.id + ' / ' + st, color: col(p, m, 'muted').sketch });
            if (C3) b3Cell(g, r.c.id, st, p, m, x, y + 30);
            else if (cat[1] === 'actions') actionCell(g, r.c.id, st, p, m, x, y + (r.c.id === 'speed-dial' ? 220 : 30));
            else inputCell(g, r.c.id, st, p, m, x, y + 30);
          });
          y += rowH(r.c);
        });
        g.adjustToFit(); g.frame = new Rectangle(LW + pi * (BW + GX), 110, BW, BH);
      });
    });
    oy += H + 120;
  });
  LOG.steps.push('all palettes ' + n);
}

// Controls and Forms motion (batch 2): each of core's 16 recipes as frames at its keyframe
// times (offset × duration). The subject's shape takes each keyframe's transform, worked out
// from the recipe: scale sizes the shell about its centre, translateX moves it, rotate turns
// it, opacity fades it, the iris clip-path grows from its centre, skewX leans the field
// (drawn as a lean guide: Sketch has no skew).
function parseTf(kf) {
  const o = { sx: 1, sy: 1, tx: 0, rot: 0, skew: 0, op: kf.opacity == null ? 1 : kf.opacity, width: kf.width ? parseFloat(kf.width) : null, clip: null };
  const re = /(\w+)\((.*?)\)/g; let mt; // no [...] classes: CocoaScript's bracket preprocessor mangles them
  const s = kf.transform || '';
  while ((mt = re.exec(s))) {
    const a = mt[2].split(',').map((v) => parseFloat(v));
    if (mt[1] === 'scale') { o.sx = a[0]; o.sy = a.length > 1 ? a[1] : a[0]; }
    else if (mt[1] === 'translateX') o.tx = a[0];
    else if (mt[1] === 'rotate') o.rot = a[0];
    else if (mt[1] === 'skewX') o.skew = a[0];
  }
  const c = kf.clipPath && /circle\((\d*\.?\d+)% at (\d*\.?\d+)% (\d*\.?\d+)%\)/.exec(kf.clipPath);
  if (c) o.clip = { r: parseFloat(c[1]), x: parseFloat(c[2]), y: parseFloat(c[3]) };
  return o;
}
function kfOffsets(R) { const n = R.keyframes.length; return R.keyframes.map((k, i) => (k.offset == null ? (n === 1 ? 0 : i / (n - 1)) : k.offset)); }
function ovalMask(g, name, X, Y, w, h) { const mk = new ShapePath({ name, shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(X, Y, w, h), style: { fills: Array.of('#FFFFFF00'), borders: [] } }); mk.sketchObject.setHasClippingMask(true); return mk; } // an outline mask: clips by shape, shows nothing
// One frame of a recipe, centred on (cx, cy).
function motionSubject(g, p, m, R, k, cx, cy) {
  const K = SEED.control, TY = TYm(m), ink = col(p, m, 'text');
  const sized = (w0, h0) => ({ w: w0 * k.sx, h: h0 * k.sy, x: cx - (w0 * k.sx) / 2 + k.tx, y: cy - (h0 * k.sy) / 2 });
  if (R.id === 'press' || R.id === 'hover' || R.id === 'copy-confirm') {
    const z = sized(140, K.height), cp = R.id === 'copy-confirm';
    button(g, p, m, 'neutral', R.id === 'press' ? 'pressed' : R.id === 'hover' ? 'hover' : 'default', z.x, z.y, cp ? 'Copied' : 'Continue', null, { name: 'Subject', w: z.w, h: z.h, icon: cp ? GLYPH.check : null, signal: cp ? 'success' : null });
  } else if (R.id === 'selection') {
    const z = sized(88, IG().chip.h), P = inShell(g, p, m, 'dipped', z.x, z.y, z.w, z.h, z.h / 2);
    const hz = materialPlate(g, 'Haze', p, m, z.x + 4, z.y + 4 + P.dy, z.w - 8, z.h - 8); hz.name = 'Content / Haze'; rounded(hz.layers[0], (z.h - 8) / 2);
    selectedTint(g, p, m, z.x + 4, z.y + 4 + P.dy, z.w - 8, z.h - 8, (z.h - 8) / 2);
    text(g, 'Design', TY + 'caption', new Rectangle(z.x, z.y + (z.h - 18) / 2 + P.dy, z.w, 18), { name: 'Label', align: 'center', color: col(p, m, BP().markInk).sketch, weight: 650 });
  } else if (R.id === 'selection-travel') {
    const H = K.height, x0 = cx - 110;
    button(g, p, m, 'neutral', 'default', x0, cy - H / 2, null, null, { w: 220, name: 'Part / plane', noPad: true });
    const end = x0 + 100, w = k.width, px = end + k.tx;
    dippedPatch(g, p, m, px, cy - H / 2 + 4, w, H - 8, (H - 8) / 2);
    selectedTint(g, p, m, px, cy - H / 2 + 4, w, H - 8, (H - 8) / 2).name = 'Pill';
    Array.of(['Day', x0 + 4, 92], ['Week', x0 + 100, 112]).forEach((s) => text(g, s[0], TY + 'label', new Rectangle(s[1], cy - 10, s[2], 21), { name: 'Label', align: 'center', color: ink.sketch, weight: K.labelWeight }));
  } else if (R.id === 'switch-on' || R.id === 'switch-off') {
    const Gs = IG().switch, on = R.id === 'switch-on', X = cx - Gs.w / 2, Y = cy - Gs.h / 2, T = SEED.palettes[p][m];
    inShell(g, p, m, 'rest', X, Y, Gs.w, Gs.h, Gs.h / 2);
    inWell(g, p, m, X + 3, Y + 3, Gs.w - 6, Gs.h - 6, (Gs.h - 6) / 2);
    if (on) selectedTint(g, p, m, X + 3, Y + 3, Gs.w - 6, Gs.h - 6, (Gs.h - 6) / 2);
    const ts = Gs.h - 8, rx = on ? X + Gs.w - 4 - ts : X + 4, tw = ts * k.sx, th = ts * k.sy, sh = shadowStyle(T.elevation.content.filter((l) => !l.inner));
    new ShapePath({ name: 'Mark / thumb', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(rx + ts / 2 - tw / 2 + k.tx, Y + 4 + ts / 2 - th / 2, tw, th), style: { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: Array.of({ color: colourRef(p, m, 'rim'), thickness: 1, position: 'Inside', fillType: 'Color' }), shadows: sh.shadows } });
  } else if (R.id === 'check' || R.id === 'check-off') {
    const B = IG().checkbox.box, X = cx - B / 2, Y = cy - B / 2, wv = B - 6;
    inShell(g, p, m, 'rest', X, Y, B, B, IG().checkbox.radius);
    inWell(g, p, m, X + 3, Y + 3, wv, wv, IG().checkbox.radius - 3);
    const ir = new Group({ name: 'Iris', parent: g }), C = k.clip, rr = (C.r / 100) * Math.sqrt((wv * wv + wv * wv) / 2);
    ovalMask(ir, 'Iris circle', X + 3 + (C.x / 100) * wv - rr, Y + 3 + (C.y / 100) * wv - rr, Math.max(0.01, 2 * rr), Math.max(0.01, 2 * rr));
    selectedTint(ir, p, m, X + 3, Y + 3, wv, wv, IG().checkbox.radius - 3);
    GLYPH_MARK.check(ir, X + 3, Y + 3, wv, col(p, m, BP().markInk));
    ir.adjustToFit();
  } else if (R.id === 'slider-step') {
    const w = 200, x0 = cx - w / 2, ty = cy + 26;
    trackWell(g, p, m, x0, ty - 4, w, 8, 4, Array.of(solid(colourRef(p, m, 'primary-soft'))));
    rounded(new ShapePath({ name: 'Value fill', parent: g, frame: new Rectangle(x0, ty - 4, 0.6 * w, 8), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: [] } }), 4);
    thumb(g, p, m, 'rest', x0 + 0.6 * w, ty, IG().slider.thumb);
    const lw = 52 * k.sx, lh = 34 * k.sy, lab = framedElement(g, 'Frost', 'Stone', p, m, x0 + 0.6 * w - lw / 2, cy - 30 - lh / 2, lw, lh, '60', ink.sketch, TY);
    lab.name = 'Subject'; lab.style.opacity = k.op;
  } else if (R.id === 'icon-turn') {
    const s = 24 * k.sx, sg = new Group({ name: 'Subject', parent: g });
    new ShapePath({ name: 'Glyph box', parent: sg, frame: new Rectangle(cx - s / 2, cy - s / 2, s, s), style: { fills: Array.of('#FFFFFF00'), borders: [] } });
    GLYPH.chevron(sg, cx - s / 2, cy - s / 2, s, ink); sg.adjustToFit(); sg.transform.rotation = k.rot; // the API's rotation is clockwise, as CSS rotate() is (the file stores it anticlockwise)
  } else if (/^field-/.test(R.id)) {
    const z = sized(210, K.height), fam = R.id === 'field-focus' ? 'focus' : 'rest', sig = R.id === 'field-invalid' ? 'danger' : null;
    inShell(g, p, m, fam, z.x, z.y, z.w, z.h, SEED.shape.radius);
    inWell(g, p, m, z.x + 6, z.y + 6, z.w - 12, z.h - 12, SEED.shape.radius - 6, { sig });
    text(g, R.id === 'field-invalid' ? 'ana@meridian' : 'ana@meridian.co', TY + 'body', new Rectangle(z.x + 20, z.y + (z.h - 22) / 2, z.w - 40, 22), { name: 'Value', color: (sig ? col(p, m, 'danger-ink') : ink).sketch });
    if (R.id === 'field-invalid') { const dx = Math.tan((k.skew * Math.PI) / 180) * z.h; // the lean: CSS skewX tips the top edge by tan(θ)·h
      new ShapePath({ name: 'Lean / ' + k.skew + 'deg', parent: g, frame: new Rectangle(z.x - 14, z.y, 1, z.h), style: { fills: Array.of(solid(colourRef(p, m, 'muted'))), borders: [] } });
      new ShapePath({ name: 'Lean offset', parent: g, frame: new Rectangle(z.x - 14 + Math.min(0, -dx), z.y - 4, Math.max(0.01, Math.abs(dx)), 2), style: { fills: Array.of(solid(colourRef(p, m, 'danger-ink'))), borders: [] } });
      helperLine(g, p, m, z.x + 6, z.y + z.h + 8, 210, 'danger', 'Check this field'); }
  } else if (R.id === 'hint-in' || R.id === 'hint-out') {
    const sg = new Group({ name: 'Subject', parent: g }); helperLine(sg, p, m, cx - 100, cy - 9, 200, null, 'Use 8 or more characters'); sg.adjustToFit(); sg.style.opacity = k.op;
  }
}
function motionBoardsControlsForms(page, p, x0) {
  const recipes = SEED.motion.recipes.filter((r) => r.category === 'Controls' || r.category === 'Forms');
  const FWc = 250, RHm = 150, X0 = 320, maxK = Math.max.apply(null, recipes.map((r) => r.keyframes.length)), W = X0 + maxK * FWc + 40, H = 110 + recipes.length * RHm + 30;
  MODES.forEach((m, mi) => {
    const TY = TYm(m), f = frame(page, 'Controls and Forms motion / ' + cap(p) + ' / ' + cap(m), x0, mi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Controls and Forms motion: core’s 16 recipes, each as frames at its keyframe times. Each frame’s shape is worked out from the recipe (scale about the centre, travel, turn, fade, the check’s iris). Skew is drawn as a lean guide. Reduced motion: the state applies at once, no movement.', TY + 'caption', new Rectangle(32, 24, W - 64, 40), { name: 'Caption', color: col(p, m, 'text').sketch });
    recipes.forEach((R, ri) => {
      const y = 110 + ri * RHm, offs = kfOffsets(R), rg = new Group({ name: 'Recipe / ' + R.id, parent: f });
      text(rg, R.label + ' (' + R.id + ')', TY + 'label', new Rectangle(32, y + 10, X0 - 50, 21), { name: 'Recipe name', color: col(p, m, 'text').sketch, weight: 600 });
      text(rg, R.category + ' · ' + R.duration + 'ms · ' + R.material + '. ' + R.use.split('. ')[0].replace(/\.$/, '') + '.', TY + 'caption', new Rectangle(32, y + 36, X0 - 50, 100), { name: 'Recipe use', color: col(p, m, 'muted').sketch });
      R.keyframes.forEach((kf, ki) => {
        const ms = Math.round(offs[ki] * R.duration), fg = new Group({ name: 'Frame / ' + R.id + ' / ' + ms + 'ms', parent: rg }), cx = X0 + ki * FWc + FWc / 2 - 10, cy = y + 64;
        text(fg, ms + 'ms', TY + 'caption', new Rectangle(cx - FWc / 2 + 10, y + 8, FWc - 20, 18), { name: 'Time', color: col(p, m, 'muted').sketch, weight: 600 });
        text(fg, kf.transform || kf.clipPath || ('opacity ' + kf.opacity), TY + 'caption', new Rectangle(cx - FWc / 2 + 10, y + 118, FWc - 20, 18), { name: 'Keyframe', color: col(p, m, 'muted').sketch });
        motionSubject(fg, p, m, R, parseTf(kf), cx, cy);
        fg.adjustToFit();
      });
      rg.adjustToFit();
    });
  });
  LOG.steps.push('controls and forms motion ' + recipes.length);
}

// ------------------------------------------------------------ batch 3: navigation, overlays, feedback
// Every component in every state core names, drawn from its state's family (R-28, with the
// batch 3 calls B3-1). Overlays use the record's default overlay (R-17); a Frost panel
// never sits on Reverie (R-21). Haze and Stone are framed (R-9, R-10): a Frost panel's
// reading fill is raised Haze, and controls sit on the Frost or Resin, never on Haze.
// Sizes from core's tokens and geometry lines (record.batch3.geometry). Labels are layout text.
const B3 = () => SEED.batch3;
// 10A: a Haze plate, a dialog's decision surface and the palette's results sit the comfortable nest (16) inside their
// Frost or Resin (core: 8, 12 and 8); departures named in handoff 01.
const G3 = () => { const F = SPF(); return Object.assign({}, SEED.batch3.geometry, { hazeInset: F.nest, dialogPad: F.nest, resultsInset: F.nest }); };
function lbl(g, s, m, x, y, w, o) { return text(g, s, TYm(m) + 'label', new Rectangle(x, y, w, 21), o || {}); }
function cpt(g, s, m, x, y, w, o, h) { return text(g, s, TYm(m) + 'caption', new Rectangle(x, y, w, h || 18), o || {}); }
// A text's drawn width, measured in Sketch (d138v6): a guess from its letters let it cross its floor. Measured on the
// page, never in the group being drawn: taking the only layer out of a group removes the group.
const TEXTW = {};
function textW(g, s, m, style, weight) {
  const k = [s, style, weight].join('|'); if (TEXTW[k]) return TEXTW[k];
  const t = text(g.getParentPage(), s, TYm(m) + style, new Rectangle(0, 0, 400, 24), { name: 'measure', weight }); t.fixedWidth = false; t.adjustToFit();
  const w = t.frame.width; t.remove(); return (TEXTW[k] = Math.ceil(w));
}
function bdy(g, s, m, x, y, w, h, o) { return text(g, s, TYm(m) + 'body', new Rectangle(x, y, w, h || 24), o || {}); }
function notShown(g, p, m, x, y, note) { return cpt(g, '— ' + (note || 'not shown'), m, x, y + 14, 290, { name: 'Not shown', color: col(p, m, 'muted').sketch }, 36); }
function settledNote(g, p, m, x, y) { return cpt(g, 'A movement: drawn settled', m, x, y, 290, { name: 'Transition note', color: col(p, m, 'muted').sketch }); }
function isGone(st) { return B3().notShown.indexOf(st) !== -1; }
function isMove(st) { return B3().transitions.indexOf(st) !== -1; }
function tint3(id, st, fam) { const tf = B3().tintFor, mine = tf[id] || Array.of(); return fam === 'dipped' && (R31().indexOf(st) !== -1 || mine.indexOf(st) !== -1); }
GLYPH.bars = (g, x, y, s, ink) => { Array.of(0.28, 0.48, 0.68).forEach((f, i) => bar(g, 'Glyph / bar ' + i, x + s * 0.18, y + s * f, s * 0.64, 2, ink)); };
GLYPH.square = (g, x, y, s, ink) => { rounded(new ShapePath({ name: 'Glyph / square', parent: g, frame: new Rectangle(x + s * 0.2, y + s * 0.2, s * 0.6, s * 0.6), style: { fills: [], borders: Array.of({ color: ink.sketch, thickness: 2, position: 'Center' }) } }), 4); };
GLYPH.ring = (g, x, y, s, ink) => { new ShapePath({ name: 'Glyph / ring', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + s * 0.18, y + s * 0.18, s * 0.64, s * 0.64), style: { fills: [], borders: Array.of({ color: ink.sketch, thickness: 2, position: 'Center' }) } }); };
GLYPH.info = (g, x, y, s, ink) => { bar(g, 'Glyph / info stem', x + s * 0.45, y + s * 0.42, 2, s * 0.38, ink); bar(g, 'Glyph / info dot', x + s * 0.45, y + s * 0.22, 2, 2, ink); };
GLYPH.chevronLeft = (g, x, y, s, ink) => { const h = new Group({ name: 'Glyph / chevron left', parent: g }); GLYPH.chevron(h, x, y, s, ink); h.adjustToFit(); h.transform.rotation = 90; };
const SIG_GLYPH = { success: 'check', attention: 'alert', danger: 'close', info: 'info' };
function sigGlyph(sig) { const k = SIG_GLYPH[sig]; return GLYPH[k]; }
// IC-1 (Meridian, 19 December 2026: "All recommended", then "1A 2A"): Prismata draws its own icons, from the record's
// icons.json (SEED.icon.set), into the box its caller gives (x, y, s): the 24-unit drawing scaled to s, its stroke 2pt at
// every size, its 16pt drawing at 16pt and under. The drawings carry R-65's 1.5x, so nothing here scales them; five keep
// R-65's extent and pass their box (IC-2.1 A). Each icon is a group 'Icon / <id>' holding a hidden 'Icon box' (its box,
// which the spacing check reads) and its strokes and dots, named 'Glyph / <id>'. A control's own mark is not an icon:
// GLYPH_MARK keeps the drawn marks (a checkbox's check).
const GLYPH_MARK = Object.assign({}, GLYPH);
let ICONSET = null; const ICON_BY_ID = {}, ICON_FN = {};
const IC_OB = String.fromCharCode(91), RE_CC = new RegExp('currentColor', 'g');
function iconOf(id) {
  if (!ICON_BY_ID.__ready) { ICONSET.icons.forEach((i) => { ICON_BY_ID[i.id] = i; }); ICON_BY_ID.__ready = true; }
  const ic = ICON_BY_ID[id]; if (!ic) throw new Error('no icon ' + id + ' in ' + SEED.icon.set); return ic;
}
// The importer clips to the SVG's viewport and makes a clipping graphic frame: the viewport is padded by a quarter on
// each side, the group is made plain, and a pin (#FF00FF at 1%) marks the 24-unit box; the pin becomes the hidden box.
function iconSvg(inner, s) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (s * 1.5) + '" height="' + (s * 1.5) + '" viewBox="-6 -6 36 36" fill="none" stroke="#000000" stroke-width="' + (48 / s) + '" stroke-linecap="round" stroke-linejoin="round"><rect x="0" y="0" width="24" height="24" fill="#FF00FF" fill-opacity="0.01" stroke="none"/>' + inner.replace(RE_CC, '#000000') + '</svg>';
}
function iconLeaves(g, out) { (g.layers || Array.of()).forEach((l) => { if (l.type === 'Group') iconLeaves(l, out); else out.push(l); }); return out; }
function drawIcon(g, id, x, y, s, ink) {
  const ic = iconOf(id), inner = s <= 16 && ic.s ? ic.s : ic.d;
  const G = sketch.createLayerFromData(iconSvg(inner, s), 'svg'); G.name = 'Icon / ' + id; G.parent = g;
  if (G.sketchObject.setGroupBehavior) G.sketchObject.setGroupBehavior(0);
  const leaves = iconLeaves(G, Array.of()), pin = leaves.filter((l) => l.style && l.style.fills && l.style.fills.length && String(l.style.fills[0].color).toUpperCase().indexOf('#FF00FF') === 0)[0];
  if (!pin) throw new Error('icon ' + id + ': the importer lost its box');
  // the importer sometimes nests the drawing in a group of its own: every part comes up to the icon's group
  leaves.forEach((l) => { if (l.parent.id !== G.id) { const f = l.frame.changeBasis({ from: l.parent, to: G }); l.parent = G; l.frame = f; } });
  G.layers.filter((l) => l.type === 'Group').forEach((l) => l.remove());
  const pf = pin.frame.changeBasis({ from: G, to: G.parent });
  G.frame = new Rectangle(G.frame.x + x - pf.x, G.frame.y + y - pf.y, G.frame.width, G.frame.height);
  pin.name = 'Icon box'; pin.style.fills = Array.of(); pin.style.borders = Array.of(); pin.hidden = true;
  leaves.forEach((l) => { if (l === pin || !l.style) return; l.name = 'Glyph / ' + id; (l.layers || Array.of()).forEach((q) => { q.name = 'Glyph / ' + id; }); // a compound shape's paths too
    l.style.borders = (l.style.borders || Array.of()).filter((b) => b.enabled !== false).map(() => ({ color: ink.sketch, thickness: 2, position: 'Center', fillType: 'Color' }));
    l.style.fills = (l.style.fills || Array.of()).filter((f) => f.enabled !== false).map(() => solid(ink.sketch));
    l.style.borderOptions = { lineEnd: 'Round', lineJoin: 'Round' }; });
  G.adjustToFit(); return G;
}
// One function per icon, so a caller can pass it where a glyph function goes (GINK reads each once).
function ICONFN(id) { return ICON_FN[id] || (ICON_FN[id] = (g, x, y, s, ink) => drawIcon(g, id, x, y, s, ink)); }
const GLYPH_ID = { plus: 'plus', close: 'close', chevron: 'chevron', check: 'check', copy: 'copy', alert: 'alert', minus: 'minus', search: 'search', eye: 'eye', eyeOff: 'eye-off', calendar: 'calendar', upload: 'upload', chevronRight: 'chevron-right', bars: 'bars', square: 'square', ring: 'ring', info: 'info', chevronLeft: 'chevron-left' };
Object.keys(GLYPH).forEach((k) => { if (!GLYPH_ID[k]) throw new Error('GLYPH.' + k + ' has no icon'); GLYPH[k] = ICONFN(GLYPH_ID[k]); });
// Meridian's answer on #47 (18 December 2026): "Keep 1.5x and grow the layouts so the floors hold".
// A layout measures a glyph by the box it is now drawn in (its box x icon.scale) and makes room:
// IPAD is how far a scaled glyph reaches past its old box on each side; an icon-only control whose
// glyph would cross the edge floor grows to icon.control; a symbol well or small badge grows by
// icon.well.
function IBOX(s) { return s * ((SEED.icon && SEED.icon.scale) || 1); }
function IPAD(s) { return (IBOX(s) - s) / 2; }
function ICTL() { return (SEED.icon && SEED.icon.control) || 44; }
function IWELL(s) { return s + ((SEED.icon && SEED.icon.well) || 0); }
// R-67 (Meridian, 19 December 2026, 2A): controls keep 44pt and their glyphs are measured to their box. Outside a
// control a holder (a field's well, a bar, a step, a symbol well) still grows to its glyph: GINK reads what a glyph's
// drawing takes, its layers' frames as the spacing check reads them, relative to the box it is given; IHOLD is the
// smallest even size, at least base, that keeps the floor above and below the glyph centred in it.
// The probe is drawn beside the cell, never inside it: Sketch deletes a group left empty, so removing a probe that was a
// new cell's only layer would take the cell with it. A glyph's drawing does not depend on where it sits: each is read once.
const GINK_MEMO = new Map();
function GINK(g, fn, s) {
  const memo = GINK_MEMO.get(fn) || GINK_MEMO.set(fn, {}).get(fn); if (memo[s]) return memo[s];
  const t = new Group({ name: 'Probe', parent: g.parent || g }); fn(t, 0, 0, s, { sketch: '#000000FF' });
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const walk = (L, ox, oy) => L.forEach((l) => { const f = l.frame; if (l.hidden) return; if (l.layers && l.layers.length) walk(l.layers, ox + f.x, oy + f.y); else { x0 = Math.min(x0, ox + f.x); y0 = Math.min(y0, oy + f.y); x1 = Math.max(x1, ox + f.x + f.width); y1 = Math.max(y1, oy + f.y + f.height); } });
  walk(t.layers, 0, 0); t.remove(); return (memo[s] = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
}
function IHOLD(g, fn, s, base, floor) { const k = GINK(g, fn, s), half = Math.max(s / 2 - k.y, k.y + k.h - s / 2); /* above and below: a holder's ends are laid out by its lead and trail */ return Math.max(base, Math.ceil((2 * half + 2 * floor) / 2) * 2); }
// The semantic pair on a symbol well (core: “the semantic ink pair on the symbol well”).
function symbolWell(g, p, m, sig, x, y, s) {
  new ShapePath({ name: 'Symbol well', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x, y, s, s), style: { fills: Array.of(solid(colourRef(p, m, sig + '-surface'))), borders: [] } });
  const sg = sigGlyph(sig); sg(g, x + (s - 20) / 2, y + (s - 20) / 2, 20, col(p, m, sig + '-ink'));
}
function frostPanel(g, p, m, x, y, w, h, name, r) {
  if (r == null) { const F0 = materialPlate(g, 'Frost', p, m, x, y, w, h); F0.name = name || 'Panel / Frost'; return F0; }
  const T = SEED.palettes[p][m], F = new Group({ name: name || 'Panel / Frost', parent: g });
  rounded(styled(new ShapePath({ name: 'Frost', parent: F, frame: new Rectangle(x, y, w, h) }), 'Material/Frost/' + cap(p) + '/' + cap(m)), r);
  grainLayer(F, new Rectangle(x, y, w, h), r, T.materials.frost.grain);
  F.adjustToFit();
  return F;
}
function resinPanel(g, p, m, x, y, w, h, name, r) { const R = materialPlate(g, 'Resin', p, m, x, y, w, h); R.name = name || 'Panel / Resin'; if (r != null) rounded(R.layers[0], r); return R; }
function hazePlate(g, p, m, mat, x, y, w, h, name, r) { const Hz = materialPlate(g, mat, p, m, x, y, w, h); Hz.name = name || 'Reading fill'; if (r != null) rounded(Hz.layers[0], r); return Hz; }
// A small button that is not the confirmed button's specimen (its own name keeps it out of that check).
function ctl(g, p, m, variant, state, x, y, label, o) { const O = Object.assign({ h: 40, name: 'Control' }, o || {}); return button(g, p, m, variant, state, x, y, label, null, O); }
// The pointer that ties an overlay to its trigger (core: 14pt, radius 3).
function overlayArrow(g, p, m, cx, cy) {
  const A = G3().overlayArrow, a = rounded(new ShapePath({ name: 'Arrow', parent: g, frame: new Rectangle(cx - A.size / 2, cy - A.size / 2, A.size, A.size), style: { fills: Array.of(solid(colourRef(p, m, 'frost-fill'))), borders: Array.of({ color: colourRef(p, m, 'rim'), thickness: 1, position: 'Inside', fillType: 'Color' }) } }), A.radius);
  a.transform.rotation = 45; return a;
}
// A small scene for an overlay to act on: its own Plastic, a Resin card holding Haze, a button.
const SW3 = 320, SH3 = 248, SCARD = 112, SBTN = 12 + 112 + 16; // the scene card holds its Haze at the comfortable floors (10A)
function sceneBox(g, p, m, x, y, draw, o) {
  o = o || {}; const w = o.w || SW3, h = o.h || SH3;
  const sc = clipGroup(g, o.name || 'Scene', new Rectangle(0, 0, w, h), SEED.shape.radius);
  plasticGround(sc, p, m, w, h);
  const ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
  const cy = o.cardY == null ? 12 : o.cardY, F = SPF(), N = F.nest, hx = 12 + N, tx = hx + F.textEdge; // 10A: Haze 16 inside the Resin, text 24 in
  resinPanel(sc, p, m, 12, cy, w - 24, SCARD, 'Scene card / Resin');
  hazePlate(sc, p, m, 'Haze', hx, cy + N, w - 2 * hx, SCARD - 2 * N, 'Scene card / Haze');
  lbl(sc, 'Quarterly report', m, tx, cy + N + 14, w - 2 * tx, { name: 'Scene title', color: ink, weight: 700 });
  cpt(sc, 'Revenue grew across every region.', m, tx, cy + N + 40, w - 2 * tx, { name: 'Scene body', color: muted });
  if (o.button !== false) ctl(sc, p, m, 'primary', 'default', 12, SBTN, 'Publish', { name: 'Scene button', h: 44 });
  if (draw) draw(sc, w, h);
  sc.adjustToFit(); sc.frame = new Rectangle(x + sc.frame.x, y + sc.frame.y, sc.frame.width, sc.frame.height);
  return sc;
}
function mirage(sc, p, m, x, y, w, h) { return overlayPlate(sc, p, m, defaultOverlay(), x, y, w, h); }

// ---- navigation
// A navigation entry: no material at rest; a Resin pill on hover (convex) and when current
// (dipped, with the R-31 tint). Core's label weight for the current entry is kept.
function navEntry(g, p, m, fam, x, y, w, label, o) {
  o = o || {}; const h = G3().target, r = h / 2, cur = !!o.tint, stacked = !!o.stacked, H = stacked ? 72 : h, F = SPF(), IS = 18; // 10A: a 18pt glyph 16 from the edges, the label 16 after it
  let dy = 0;
  if (fam === 'convex' || fam === 'dipped' || fam === 'held') { const P = inShell(g, p, m, fam, x, y, w, H, stacked ? 18 : r); dy = P.dy; if (cur) selectedTint(g, p, m, x + 4, y + 4 + dy, w - 8, H - 8, stacked ? 14 : (h - 8) / 2); }
  if (fam === 'focus') focusRing(g, p, m, x, y, w, H, stacked ? 18 : r);
  const ink = cur ? col(p, m, BP().markInk) : col(p, m, o.muted ? 'muted' : 'text');
  if (stacked) { if (o.icon) o.icon(g, x + (w - IS) / 2, y + dy + F.edge, IS, ink); if (label) cpt(g, label, m, x, y + dy + 40, w, { name: 'Label', align: 'center', color: ink.sketch, weight: cur ? 800 : 600 }); return dy; }
  if (o.icon) o.icon(g, x + (label ? F.edge + IPAD(IS) : (w - IS) / 2), y + dy + (h - IS) / 2, IS, ink);
  const lx = o.icon ? F.edge + IBOX(IS) + F.gap : F.textEdge;
  if (label) lbl(g, label, m, x + lx, y + dy + (h - 21) / 2, w - lx - F.textEdge, { name: 'Label', color: ink.sketch, weight: cur ? 800 : 600, align: o.align });
  if (cur && label && o.dot !== false) new ShapePath({ name: 'Location dot', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + w - F.edge - 6, y + dy + h / 2 - 3, 6, 6), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: [] } });
  return dy;
}
function anchorText(g, p, m, s, x, y, o) {
  o = o || {}; const ink = col(p, m, o.role || 'primary');
  const t = lbl(g, s, m, x, y, 300, { name: 'Link', color: ink.sketch, weight: 600 }); t.fixedWidth = false; t.adjustToFit();
  const w = t.frame.width, th = o.thick || 1;
  new ShapePath({ name: 'Underline', parent: g, frame: new Rectangle(x, y + 21 + G3().underlineOffset - 2, w, th), style: { fills: Array.of(solid(ink.sketch)), borders: [] } });
  return w;
}
function anchorCell(g, id, st, fam, p, m, x, y) {
  const w = anchorText(g, p, m, 'Release notes', x, y + 10, { thick: fam === 'convex' ? 2 : 1 });
  if (fam === 'focus') focusRing(g, p, m, x - 4, y + 6, w + 8, 34, 8);
  if (st === 'external') drawIcon(g, 'external', x + w + 4, y + 12, 16, col(p, m, 'primary')); // IC-1: the arrow was a text glyph
  if (st === 'visited') cpt(g, 'Core styles no visited colour', m, x, y + 44, 280, { name: 'Note', color: col(p, m, 'muted').sketch });
}
function navLinkCell(g, id, st, fam, p, m, x, y) {
  navEntry(g, p, m, fam, x, y, G3().layout.entryWidth, 'Projects', { icon: ICONFN('folder'), tint: tint3(id, st, fam) });
}
const RAIL = Array.of(Array.of('Overview', 'dashboard'), Array.of('Projects', 'folder'), Array.of('Reports', 'chart-bar'), Array.of('Settings', 'settings')); // IC-1.1: the icons the labels name
function navRailCell(g, id, st, fam, p, m, x, y) {
  const N = SPF().nest, wide = st === 'expanded' || st === 'hover' || st === 'pressed', stacked = st === 'narrow', ew = wide ? 180 : stacked ? 76 : G3().target, w = ew + 2 * N, rh = stacked ? 76 : 48, H = 2 * N + RAIL.length * rh - 4;
  frostPanel(g, p, m, x, y, w, H, 'Rail / Frost');
  RAIL.forEach((e, i) => { const ik = e[1], subj = i === 1 && (fam === 'convex' || (fam === 'dipped' && st === 'pressed')), eh = G3().target;
    if (subj && RAIL_ALT) { if (fam === 'convex') faceLayer(g, p, m, SEED.control.states.hover.face, x + N + 4, y + N + i * rh + 4, ew - 8, eh - 8, (eh - 8) / 2); else dippedPatch(g, p, m, x + N + 4, y + N + i * rh + 4, ew - 8, eh - 8, (eh - 8) / 2); }
    navEntry(g, p, m, i === 0 ? 'dipped' : subj && !RAIL_ALT ? fam : 'rest', x + N, y + N + i * rh, ew, wide || stacked ? e[0] : null, { icon: ICONFN(ik), tint: i === 0, stacked, dot: wide }); });
}
// A strip of destinations on one Resin plane: dock (Stone label backing), tabs, bottom
// navigation (Haze label fills). The state's subject is the middle destination; one
// destination is always selected. Selected dips with the R-31 tint (core: the primary pill).
function stripCell(g, id, st, fam, p, m, x, y) {
  // 10A: the dock's Stone and the bottom navigation's Haze fills sit the comfortable nest inside the plane, the fills 16 apart
  const K = SEED.control, F = SPF(), dock = id === 'dock', bottom = id === 'bottom-navigation', sw = bottom ? 92 : 84, n = 3, pad = dock || bottom ? F.nest : 6, gb = bottom ? F.beside : 0;
  const H = dock ? G3().dockDestination + 2 * pad : bottom ? 70 + 2 * Math.ceil(IPAD(18)) + 2 * pad : G3().target + 8;
  const labels = dock ? Array.of('Home', 'Search', 'Library') : bottom ? Array.of('Home', 'Search', 'Profile') : Array.of('Day', 'Week', 'Month');
  const NAV_ICON = Array.of(Array.of('Home', 'home'), Array.of('Search', 'search'), Array.of('Profile', 'user'), Array.of('Library', 'library')), icons = labels.map((t) => (NAV_ICON.filter((e) => e[0] === t)[0] || Array.of(t, 'square'))[1]), // IC-1.1 (a list, not an object: tools/build-folder.sh reads document names from this file)
    W = sw * n + gb * (n - 1) + 2 * pad, tinted = tint3(id, st, fam), sel = tinted ? 1 : 0, ink = col(p, m, 'text');
  ctl(g, p, m, 'neutral', 'default', x, y, null, { w: W, h: H, name: 'Part / plane', noPad: true });
  if (dock) hazePlate(g, p, m, 'Stone', x + pad, y + pad, W - 2 * pad, H - 2 * pad, 'Label backing / Stone', (H - 2 * pad) / 2);
  labels.forEach((t, i) => {
    const ins = bottom ? 0 : 3, sx = x + pad + i * (sw + gb), cy = y + pad, ch = H - 2 * pad, r = bottom ? 24 : ch / 2, on = i === sel;
    const dip = on || (i === 1 && fam === 'dipped' && !tinted), ik = icons[i];
    if (bottom) hazePlate(g, p, m, dip ? 'Haze dipped' : 'Haze', sx, cy, sw, ch, 'Label fill / Haze', r);
    else if (dip) dippedPatch(g, p, m, sx + ins, cy, sw - 2 * ins, ch, r);
    if (on) selectedTint(g, p, m, sx + ins, cy, sw - 2 * ins, ch, r);
    if (i === 1 && fam === 'convex') faceLayer(g, p, m, K.states.hover.face, sx + ins, cy, sw - 2 * ins, ch, r);
    if (i === 1 && fam === 'focus') focusRing(g, p, m, sx + ins + 2, cy + 2, sw - 2 * ins - 4, ch - 4, r - 2);
    const c = on ? col(p, m, BP().markInk) : ink, dim = fam === 'quiet' && i === 1;
    const part = dim ? new Group({ name: 'Part / disabled destination', parent: g }) : g;
    if (bottom) { ICONFN(ik)(part, sx + (sw - 18) / 2, cy + F.edge + Math.ceil(IPAD(18)), 18, c); cpt(part, t, m, sx, cy + 40 + 2 * Math.ceil(IPAD(18)), sw, { name: 'Label', align: 'center', color: c.sketch, weight: on ? 800 : 600 }); }
    else lbl(part, t, m, sx, cy + (ch - 21) / 2, sw, { name: 'Label', align: 'center', color: c.sketch, weight: on ? 800 : K.labelWeight });
    if (dim) { part.adjustToFit(); part.style.opacity = K.states.disabled.opacity; }
  });
  if (id === 'tabs') { frostPanel(g, p, m, x, y + H + 12, W, 92, 'Tab panel / Frost'); cpt(g, (sel ? 'Week' : 'Day') + ' view', m, x + 24, y + H + 34, W - 48, { name: 'Panel text', color: col(p, m, 'muted').sketch }); }
}
function breadcrumbsCell(g, id, st, fam, p, m, x, y) {
  const crumbs = st === 'collapsed' ? Array.of('Home', '…', 'Atlas') : Array.of('Home', 'Projects', 'Atlas');
  let cx = x;
  crumbs.forEach((c, i) => {
    const last = i === crumbs.length - 1;
    if (last) { const t = lbl(g, c, m, cx, y + 10, 200, { name: 'Current page', color: col(p, m, 'text').sketch, weight: 800 }); t.fixedWidth = false; t.adjustToFit(); cx += t.frame.width; }
    else if (c === '…') { const t = lbl(g, c, m, cx, y + 10, 40, { name: 'Collapsed crumbs', color: col(p, m, 'muted').sketch }); t.fixedWidth = false; t.adjustToFit(); cx += t.frame.width; }
    else cx += anchorText(g, p, m, c, cx, y + 10, { thick: i === 1 && fam === 'convex' ? 2 : 1 });
    if (!last) { GLYPH.chevronRight(g, cx + 4, y + 11, 20, col(p, m, 'muted')); cx += 28; }
  });
}
function paginationCell(g, id, st, fam, p, m, x, y) {
  const h = G3().target, K = SEED.control, items = Array.of('<', '1', '2', '3', '…', '>'), subj = 2, gp = SPS().gap; // 10A: pages the small gap apart
  let cx = x;
  items.forEach((it, i) => {
    const isSubj = i === subj, cur = fam === 'dipped' ? isSubj : i === 1;
    if (it === '…') { lbl(g, it, m, cx, y + (h - 21) / 2, 28, { name: 'Elided', align: 'center', color: col(p, m, 'muted').sketch }); cx += 28 + gp; return; }
    const stt = cur ? 'pressed' : isSubj && fam === 'convex' ? 'hover' : isSubj && fam === 'focus' ? 'focus' : i === 0 && fam === 'quiet' ? 'disabled' : 'default';
    if (it === '<' || it === '>') ctl(g, p, m, 'neutral', stt, cx, y, null, { h, w: h, icon: it === '<' ? GLYPH.chevronLeft : GLYPH.chevronRight, iconSize: 18, name: 'Page control' });
    else ctl(g, p, m, 'neutral', stt, cx, y, it, { h, w: h, tint: cur, labelInk: cur ? BP().markInk : null, name: cur ? 'Page / current' : 'Page' });
    cx += h + gp;
  });
}
function stepperCell(g, id, st, fam, p, m, x, y) {
  const S = G3().layout.stepMarker, gap = 64, steps = Array.of('Details', 'Review', 'Send'), sig = fam === 'signal' ? SEED.stateFamilies.signalInk[st] : null, done = st === 'complete';
  steps.forEach((t, i) => {
    const sx = x + i * (S + gap), subj = i === 1, part = new Group({ name: 'Step / ' + (i + 1), parent: g });
    if (i) new ShapePath({ name: 'Connector', parent: g, frame: new Rectangle(sx - gap + 4, y + S / 2 - 1, gap - 8, G3().connector), style: { fills: Array.of(solid(colourRef(p, m, i === 1 || (i === 2 && done) ? 'primary' : 'edge'))), borders: [] } });
    const up = i === 0 || (subj && done), f = subj && fam === 'dipped' ? 'dipped' : up || (subj && fam === 'convex') ? 'convex' : 'rest', P = inShell(part, p, m, f, sx, y, S, S, S / 2); // R-35: a completed step is raised (hover’s bulge, at rest)
    if (subj && fam === 'dipped') selectedTint(part, p, m, sx + 3, y + 3 + P.dy, S - 6, S - 6, (S - 6) / 2);
    if (subj && sig) P.shell.style.borders = Array.of({ color: colourRef(p, m, sig + '-ink'), thickness: 1.5, position: 'Inside', fillType: 'Color' });
    const before = i === 0 || (subj && done), ink = subj && sig ? col(p, m, sig + '-ink') : subj && fam === 'dipped' ? col(p, m, BP().markInk) : col(p, m, before ? 'primary' : 'text');
    if (before) GLYPH.check(part, sx + (S - 20) / 2, y + P.dy + (S - 20) / 2, 20, ink);
    else if (subj && sig) GLYPH.alert(part, sx + (S - 20) / 2, y + P.dy + (S - 20) / 2, 20, ink);
    else lbl(part, String(i + 1), m, sx, y + P.dy + (S - 21) / 2, S, { name: 'Number', align: 'center', color: (subj && (st === 'upcoming' || st === 'hover') ? col(p, m, 'muted') : ink).sketch, weight: 700 });
    cpt(part, t, m, sx - 24, y + S + 8, S + 48, { name: 'Step label', align: 'center', color: (subj && sig ? col(p, m, sig + '-ink') : col(p, m, subj && (st === 'upcoming' || st === 'hover') ? 'muted' : 'text')).sketch, weight: subj && fam === 'dipped' ? 800 : 600 });
    part.adjustToFit();
    if (subj && fam === 'quiet') part.style.opacity = SEED.control.states.disabled.opacity;
  });
}
function burgerCell(g, id, st, fam, p, m, x, y) { ctl(g, p, m, 'neutral', btnState(fam), x, y, null, { h: G3().target, w: G3().target, icon: st === 'open' ? GLYPH.close : GLYPH.bars, iconSize: 18, name: 'Part / shell' }); }
// Command palette: a Resin dialog over the product's overlay, a dipped search well,
// result rows on the Resin (the highlighted one raised Haze).
function paletteCell(g, id, st, fam, p, m, x, y) {
  if (st === 'closed') { sceneBox(g, p, m, x, y, null, {}); return; }
  sceneBox(g, p, m, x, y, (sc, w, h) => {
    mirage(sc, p, m, 0, 0, w, h);
    const F = SPF(), N = F.nest, T = F.textEdge, dw = 288, dh = 224, dx = (w - dw) / 2, dy = 12, ink = col(p, m, 'text'), muted = col(p, m, 'muted'), ins = G3().resultsInset, wy = dy + N, wh = IHOLD(sc, GLYPH.search, 16, 44, F.edge), dW = wh - 44; // R-67: the query well holds its 1.5x magnifier
    dialogPlate(sc, p, m, dx, dy, dw, dh).name = 'Palette / Resin';
    inWell(sc, p, m, dx + N, wy, dw - 2 * N, wh, wh / 2);
    let lead = 0;
    if (fam === 'held') lead = heldRing(sc, p, m, dx + N + F.edge, wy + (wh - 16) / 2); else { GLYPH.search(sc, dx + N + F.edge + IPAD(16), wy + (wh - 16) / 2, 16, muted); lead = IBOX(16) + F.gap; }
    bdy(sc, st === 'open' ? 'Search or jump to…' : st === 'empty' ? 'zzz' : 'rep', m, dx + N + F.edge + lead, wy + (wh - 24) / 2, dw - 2 * N - F.edge - lead - T, 24, { name: 'Query', color: (st === 'open' ? muted : ink).sketch });
    if (st === 'empty') cpt(sc, 'No results for “zzz”', m, dx + T, wy + wh + 20, dw - 2 * T, { name: 'Empty', color: muted.sketch });
    else if (fam === 'held') cpt(sc, st === 'loading' ? 'Loading…' : 'Searching…', m, dx + T, wy + wh + 20, dw - 2 * T, { name: 'Held note', color: muted.sketch });
    else {
      cpt(sc, 'Reports', m, dx + T, dy + 76 + dW, 120, { name: 'Group', color: muted.sketch, weight: 600 });
      hazePlate(sc, p, m, 'Haze raised', dx + ins, dy + 100 + dW, dw - 2 * ins, 44, 'Result / highlighted', 22);
      Array.of('Quarterly report', 'Reports by region').forEach((t, i) => lbl(sc, t, m, dx + ins + T, dy + 100 + dW + 11.5 + i * 44, dw - 2 * ins - 2 * T, { name: 'Result', color: ink.sketch, weight: 600 }));
    }
    cpt(sc, '↵ open     esc close', m, dx + T, dy + dh - 34, dw - 2 * T, { name: 'Keyboard hints', color: muted.sketch });
  }, { button: false });
}
// Tree view: Haze rows in a Resin panel of their own (R-9, R-10).
function treeCell(g, id, st, fam, p, m, x, y) {
  const open = st !== 'collapsed' && st !== 'hover', rows = open ? Array.of(Array.of('Reports', 0, true), Array.of(st === 'loading' ? 'Loading…' : 'Q3 summary', 1), Array.of('Q4 plan', 1), Array.of('Settings', 0)) : Array.of(Array.of('Reports', 0, true), Array.of('Settings', 0));
  if (st === 'loading') rows.splice(2, 1);
  const F = SPF(), Sm = SPS(), N = F.nest, gr = F.beside, rh = 36, w = 240, H = 2 * N + rows.length * (rh + gr) - gr, ind = G3().treeIndent, ink = col(p, m, 'text'), K = SEED.control;
  resinPanel(g, p, m, x, y, w, H, 'Tree / Resin', SEED.shape.radius);
  rows.forEach((r, i) => {
    const ry = y + N + i * (rh + gr), rx = x + N + r[1] * ind, rw = w - 2 * N - r[1] * ind, subj = i === 1 || (!open && i === 0), part = new Group({ name: 'Row / ' + r[0], parent: g });
    const sel = subj && st === 'selected';
    hazePlate(part, p, m, sel ? 'Haze dipped' : i === 0 && fam === 'convex' ? 'Haze raised' : 'Haze', rx, ry, rw, rh, 'Row / Haze', rh / 2);
    if (sel) selectedTint(part, p, m, rx, ry, rw, rh, rh / 2);
    if (subj && fam === 'focus') focusRing(part, p, m, rx, ry, rw, rh, rh / 2);
    if (r[1]) new ShapePath({ name: 'Indent guide', parent: g, frame: new Rectangle(x + N + ind / 2, ry - gr / 2, 1, rh + gr), style: { fills: Array.of(solid(colourRef(p, m, 'edge'))), borders: [] } });
    let lead = 20;
    if (r[2]) { if (open && st === 'expanded') dippedPatch(part, p, m, rx + 6, ry + 4, 28, 28, 14); /* R-66: 24 grew to 28 so the chevron icon keeps clear of its rim */ const tw = open ? GLYPH.chevron : GLYPH.chevronRight; tw(part, rx + 10, ry + 8, 20, ink); lead = 10 + 20 + Sm.gap; }
    if (subj && st === 'loading') lead += heldRing(part, p, m, rx + lead, ry + (rh - 16) / 2);
    lbl(part, r[0], m, rx + lead, ry + (rh - 21) / 2, rw - lead - Sm.textEdge, { name: 'Label', color: (sel ? col(p, m, BP().markInk) : ink).sketch, weight: sel ? 800 : 600 });
    part.adjustToFit();
    if (subj && fam === 'quiet') part.style.opacity = K.states.disabled.opacity;
  });
}
function affixCell(g, id, st, fam, p, m, x, y) {
  sceneBox(g, p, m, x, y, (sc, w, h) => {
    const ink = col(p, m, 'text').sketch, T = SPF().textEdge;
    if (st === 'pinned') { resinPanel(sc, p, m, 12, 6, w - 24, 44, 'Affix / Resin', 22); lbl(sc, 'Filters:  All · Open · Done', m, 12 + T, 6 + 11.5, w - 24 - 2 * T, { name: 'Affix label', color: ink, weight: 600 }); }
    else lbl(sc, 'Filters:  All · Open · Done', m, 16, SCARD + 28, w - 32, { name: 'Affix label', color: ink, weight: 600 });
  }, { button: false, cardY: st === 'pinned' ? 34 : 12 });
}
function triggersRow(g, p, m, names, x, y, state, chevrons) {
  const F = SPF(); let cx = x; const out = [];
  names.forEach((t, i) => {
    const w = Math.round(F.textEdge + t.length * 9.6 + 6 + (chevrons ? F.gap + 18 + F.edge : F.textEdge)), f = i === 1 ? state : 'rest';
    const dy = navEntry(g, p, m, f, cx, y, w, t, { dot: false });
    if (chevrons) GLYPH.chevron(g, cx + w - F.edge - 18, y + dy + 13, 18, col(p, m, 'text'));
    out.push(Array.of(cx, w)); cx += w + SPS().gap;
  });
  return out;
}
const menuRh = () => (DENS === 'compact' ? 40 : 48); // a menu row: 48 comfortable, 40 compact
function menuRows(g, p, m, x, y, w, rows, o) {
  o = o || {}; const F = SPF(), N = F.nest, rh = menuRh(), lead = o.check != null ? N + F.edge + IBOX(18) + F.gap : N + F.textEdge, tail = o.sub != null ? F.gap + IBOX(18) + F.edge : F.textEdge;
  rows.forEach((t, i) => {
    const ry = y + N + i * rh, part = o.quiet === i ? new Group({ name: 'Row / disabled', parent: g }) : g;
    if (o.hi === i) hazePlate(g, p, m, framedContent('Haze', 'Frost'), x + N, ry, w - 2 * N, rh, 'Row / highlighted', rh / 2);
    if (o.focus === i) focusRing(g, p, m, x + N, ry, w - 2 * N, rh, rh / 2);
    if (o.check === i) GLYPH.check(part, x + N + F.edge + IPAD(18), ry + (rh - 18) / 2, 18, col(p, m, 'primary'));
    lbl(part, t, m, x + lead, ry + (rh - 21) / 2, w - lead - N - tail, { name: 'Row', color: col(p, m, 'text').sketch, weight: 600 });
    if (o.sub === i) GLYPH.chevronRight(part, x + w - N - F.edge - 18 - IPAD(18), ry + (rh - 18) / 2, 18, col(p, m, 'muted'));
    if (o.quiet === i) { part.adjustToFit(); part.style.opacity = SEED.control.states.disabled.opacity; }
  });
  return rows.length * rh + 2 * N;
}
function menuPanel(g, p, m, x, y, w, rows, o) { frostPanel(g, p, m, x, y, w, rows.length * menuRh() + 2 * SPF().nest, (o && o.name) || 'Menu / Frost', SEED.shape.radius); return menuRows(g, p, m, x, y, w, rows, o); }
function navMenuCell(g, id, st, fam, p, m, x, y) {
  const bar3 = id === 'menubar', names = bar3 ? Array.of('File', 'Edit', 'View') : Array.of('Products', 'Docs', 'Pricing'), T = SPF().textEdge;
  const tr = triggersRow(g, p, m, names, x, y, fam === 'dipped' ? 'dipped' : fam === 'focus' ? 'focus' : fam === 'convex' ? 'convex' : 'rest', !bar3), t1 = tr[1], py = y + G3().target + 16;
  if (st !== 'open') return;
  if (bar3) menuPanel(g, p, m, t1[0], py, 200, Array.of('Undo', 'Redo', 'Find…'), {});
  else { frostPanel(g, p, m, x, py, 336, 96, 'Menu panel / Frost'); Array.of(Array.of('Analytics', 'See what moved'), Array.of('Automation', 'Rules that run')).forEach((c, i) => { lbl(g, c[0], m, x + T + i * 152, py + T, 128, { name: 'Panel link', color: col(p, m, 'text').sketch, weight: 700 }); cpt(g, c[1], m, x + T + i * 152, py + T + 26, 128, { name: 'Panel note', color: col(p, m, 'muted').sketch }); }); }
}
function tocCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, rows = Array.of(Array.of('Overview', 0), Array.of('Install', 0), Array.of('With npm', 1), Array.of('Usage', 0)), rh = 36, w = 232, H = 2 * N + 16 + rows.length * rh, ink = col(p, m, 'text');
  resinPanel(g, p, m, x, y, w, H, 'Contents / Resin', SEED.shape.radius);
  hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, H - 2 * N, 'Contents / Haze', Math.max(8, SEED.shape.radius - N));
  rows.forEach((r, i) => {
    const ry = y + N + 8 + i * rh, rx = x + N + F.textEdge + r[1] * 16, subj = i === 1, on = subj && fam === 'dipped';
    if (on) { dippedPatch(g, p, m, x + N + 4, ry, w - 2 * N - 8, rh, rh / 2); selectedTint(g, p, m, x + N + 4, ry, w - 2 * N - 8, rh, rh / 2); }
    if (subj && fam === 'convex') faceLayer(g, p, m, SEED.control.states.hover.face, x + N + 4, ry, w - 2 * N - 8, rh, rh / 2);
    if (subj && fam === 'focus') focusRing(g, p, m, x + N + 4, ry, w - 2 * N - 8, rh, rh / 2);
    lbl(g, r[0], m, rx, ry + (rh - 21) / 2, x + w - N - 8 - rx, { name: 'Entry', color: (on ? col(p, m, BP().markInk) : r[1] ? col(p, m, 'muted') : ink).sketch, weight: on ? 800 : 600 });
  });
}
function submenuCell(g, id, st, fam, p, m, x, y) {
  const open = st !== 'closed' && st !== 'hover', w = 192;
  menuPanel(g, p, m, x, y, w, Array.of('Rename', 'Move to', 'Archive'), { sub: 1, hi: open || st === 'hover' ? 1 : null });
  if (open) menuPanel(g, p, m, x + w + 8, y + menuRh(), w, Array.of('Drafts', 'Shared'), { name: 'Submenu / Frost', focus: fam === 'focus' ? 0 : null });
}
const NAV_DRAW = { anchor: anchorCell, 'nav-link': navLinkCell, 'nav-rail': navRailCell, dock: stripCell, breadcrumbs: breadcrumbsCell, tabs: stripCell, pagination: paginationCell, stepper: stepperCell, burger: burgerCell,
  'command-palette': paletteCell, 'tree-view': treeCell, affix: affixCell, 'bottom-navigation': stripCell, 'navigation-menu': navMenuCell, 'table-of-contents': tocCell, menubar: navMenuCell, submenu: submenuCell };
const NAV_H = { anchor: 110, 'nav-link': 120, 'nav-rail': 300, dock: 140, breadcrumbs: 110, tabs: 220, pagination: 120, stepper: 140, burger: 120, 'command-palette': 270, 'tree-view': 250, affix: 270, 'bottom-navigation': 140, 'navigation-menu': 240, 'table-of-contents': 230, menubar: 240, submenu: 190 };

// ---- overlays
// A state that is a movement is drawn in the form it settles to or leaves from, with a note
// (never faded: a part at half strength would read as disabled).
function moveNote(g, p, m, st, x, y, id) { const leaving = st === 'closing' || st === 'leaving', none = id && B3().partWay.none[id + '/' + st]; return cpt(g, (leaving ? 'Leaves from this form' : 'Settles to this form') + (none ? ' · core gives this movement no recipe' : ' · frames on Motion Studies'), m, x, y, 300, { name: 'Transition note', color: col(p, m, 'muted').sketch }); }
function rectMask(g, name, X, Y, w, h, r) { const mk = new ShapePath({ name, parent: g, frame: new Rectangle(X, Y, w, h), style: { fills: Array.of('#FFFFFF00'), borders: [] } }); if (r) rounded(mk, r); mk.sketchObject.setHasClippingMask(true); return mk; }
function dashedBox(g, p, m, name, x, y, w, h, r) { const d = rounded(new ShapePath({ name, parent: g, frame: new Rectangle(x, y, w, h), style: { fills: [], borders: Array.of({ color: colourRef(p, m, 'outline'), thickness: 1.5, position: 'Inside', fillType: 'Color' }) } }), r); d.style.borderOptions = { dashPattern: Array.of(6, 4) }; return d; }
function readingFill(g, p, m, x, y, w, h, r) { return hazePlate(g, p, m, framedContent('Haze', 'Frost'), x, y, w, h, 'Reading fill', r == null ? SEED.shape.frostRadius - G3().hazeInset : r); }
function dialogCell(g, id, st, fam, p, m, x, y) {
  sceneBox(g, p, m, x, y, st === 'closed' ? null : (sc, w, h) => {
    mirage(sc, p, m, 0, 0, w, h);
    const F = SPF(), T = F.textEdge, dw = 288, pad = G3().dialogPad, hh = 80, dh = pad + hh + 16 + 40 + pad, dx = (w - dw) / 2, dy = 12;
    dialogPlate(sc, p, m, dx, dy, dw, dh);
    hazePlate(sc, p, m, 'Haze', dx + pad, dy + pad, dw - 2 * pad, hh, 'Decision surface / Haze', SEED.shape.frostRadius - pad);
    lbl(sc, 'Publish this report?', m, dx + pad + T, dy + pad + 14, dw - 2 * pad - 2 * T, { name: 'Dialog title', color: col(p, m, 'text').sketch, weight: 700 });
    cpt(sc, 'Everyone in Atlas will see it.', m, dx + pad + T, dy + pad + 40, dw - 2 * pad - 2 * T, { name: 'Dialog body', color: col(p, m, 'muted').sketch });
    const a = ctl(sc, p, m, 'neutral', 'default', dx + pad, dy + dh - pad - 40, 'Cancel', { name: 'Dialog action' });
    ctl(sc, p, m, 'primary', 'default', dx + pad + a.w + F.beside, dy + dh - pad - 40, 'Publish', { name: 'Dialog action' });
  });
  if (isMove(st)) moveNote(g, p, m, st, x, y + SH3 + 8, id);
}
function drawerCell(g, id, st, fam, p, m, x, y) {
  sceneBox(g, p, m, x, y, st === 'closed' ? null : (sc, w, h) => {
    mirage(sc, p, m, 0, 0, w, h);
    const F = SPF(), T = F.textEdge, N = F.nest, pw = 176, px = w - pw + (st === 'dragging' ? 48 : 0), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted');
    frostPanel(sc, p, m, px, 0, pw + 60, h, 'Drawer / Frost'); // runs past the edge: panel radius on the inner edges only
    lbl(sc, 'Filters', m, px + T, N + 9.5, 80, { name: 'Drawer label', color: ink, weight: 700 });
    ctl(sc, p, m, 'quiet', 'default', px + pw - N - 40, N, null, { w: 40, icon: GLYPH.close, iconSize: 18, name: 'Drawer close' });
    Array.of('Status', 'Owner', 'Date').forEach((t, i) => lbl(sc, t, m, px + T, 80 + i * 40, pw - 2 * T, { name: 'Drawer row', color: ink, weight: 600 }));
    if (st === 'dragging') bar(sc, 'Drag handle', px + 7, h / 2 - 18, 4, 36, muted);
  });
  if (st === 'dragging') cpt(g, 'Follows the finger; lets go to open or closed', m, x, y + SH3 + 8, 300, { name: 'Note', color: col(p, m, 'muted').sketch });
}
function menuCell(g, id, st, fam, p, m, x, y) {
  const open = st !== 'closed';
  ctl(g, p, m, 'neutral', open ? 'pressed' : 'default', x, y, 'Actions', { h: G3().target, name: 'Trigger' });
  if (!open) return;
  menuPanel(g, p, m, x, y + G3().target + 16, 240, Array.of('Rename', 'Duplicate', 'Archive'), { hi: st === 'highlighted' ? 1 : null, quiet: st === 'disabled-item' ? 2 : null, check: st === 'checked-item' ? 0 : null });
}
function contextCell(g, id, st, fam, p, m, x, y) {
  sceneBox(g, p, m, x, y, st === 'closed' ? null : (sc, w, h) => { menuPanel(sc, p, m, w - 220 - 12, 36, 220, Array.of('Open', 'Copy link', 'Rename'), {}); });
}
function popoverCell(g, id, st, fam, p, m, x, y) {
  const T = SPF().textEdge, open = st !== 'closed', up = st === 'repositioned', pw = 260, ph = 108, ty = up ? y + ph + 16 : y;
  ctl(g, p, m, 'neutral', open ? 'pressed' : 'default', x, ty, 'Share', { h: G3().target, name: 'Trigger' });
  if (!open) return;
  const py = up ? y : y + G3().target + 16, ins = G3().hazeInset;
  overlayArrow(g, p, m, x + 40, up ? py + ph : py);
  frostPanel(g, p, m, x, py, pw, ph, 'Popover / Frost');
  readingFill(g, p, m, x + ins, py + ins, pw - 2 * ins, ph - 2 * ins);
  lbl(g, 'Share this report', m, x + ins + T, py + ins + 14, pw - 2 * ins - 2 * T, { name: 'Popover title', color: col(p, m, 'text').sketch, weight: 700 });
  cpt(g, 'Anyone with the link can view.', m, x + ins + T, py + ins + 40, pw - 2 * ins - 2 * T, { name: 'Popover body', color: col(p, m, 'muted').sketch });
  if (up) cpt(g, 'Flipped to stay in view', m, x + 124, ty + 13, 200, { name: 'Note', color: col(p, m, 'muted').sketch });
}
const HOVER_W = 300, HOVER_H = 104;
function hoverCardBody(g, p, m, x, py, pw, ph) {
  const F = SPF(), ins = G3().hazeInset, ax = x + ins + F.edge, tx = ax + 40 + F.gap;
  frostPanel(g, p, m, x, py, pw, ph, 'Hover card / Frost');
  readingFill(g, p, m, x + ins, py + ins, pw - 2 * ins, ph - 2 * ins);
  new ShapePath({ name: 'Avatar', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(ax, py + ins + F.edge, 40, 40), style: { fills: Array.of(solid(colourRef(p, m, 'primary-soft'))), borders: [] } });
  const t0 = py + ins + F.textLine - 4; // the title's capitals the text floor from the fill's top
  lbl(g, 'Meridian Digital', m, tx, t0, x + pw - ins - F.textEdge - tx, { name: 'Card title', color: col(p, m, 'text').sketch, weight: 700 });
  cpt(g, 'Design studio · 12 members', m, tx, t0 + 26, x + pw - ins - F.textEdge - tx, { name: 'Card body', color: col(p, m, 'muted').sketch });
}
function hoverCardCell(g, id, st, fam, p, m, x, y) {
  anchorText(g, p, m, 'Meridian Digital', x, y + 6);
  if (st === 'closed') return;
  const py = y + 50, pw = HOVER_W, ph = HOVER_H;
  hoverCardBody(g, p, m, x, py, pw, ph);
  if (isMove(st)) moveNote(g, p, m, st, x, py + ph + 10, id);
  const W = partWayOf(id, st);
  if (W) { // the panel is drawn at the recipe’s scale about its centre; its text is not scaled
    const y2 = py + ph + 38, w2 = pw * W.sx, h2 = ph * W.sy, part = new Group({ name: 'Part-way', parent: g });
    hoverCardBody(part, p, m, x + (pw - w2) / 2, y2 + (ph - h2) / 2, w2, h2);
    part.adjustToFit(); part.style.opacity = W.op;
    partWayNote(g, p, m, W, x, y2 + ph + 8);
  }
}
function tooltipCell(g, id, st, fam, p, m, x, y) {
  ctl(g, p, m, 'neutral', 'default', x, y + 52, null, { h: G3().target, w: G3().target, icon: GLYPH.info, name: 'Trigger' });
  if (st === 'hidden') return;
  const w = 196;
  overlayArrow(g, p, m, x + 22, y + 36);
  frostPanel(g, p, m, x, y, w, 36, 'Tooltip / Frost', G3().tooltipRadius);
  cpt(g, 'More about this setting', m, x + 16, y + 9, w - 32, { name: 'Tooltip text', color: col(p, m, 'text').sketch });
}
function scrimCell(g, id, st, fam, p, m, x, y) { sceneBox(g, p, m, x, y, st === 'hidden' ? null : (sc, w, h) => { mirage(sc, p, m, 0, 0, w, h); }); }
function portalCell(g, id, st, fam, p, m, x, y) { cpt(g, st === 'unmounted' ? '— nothing is drawn' : '— no look of its own: it only says where an overlay is drawn', m, x, y + 14, 290, { name: 'No appearance', color: col(p, m, 'muted').sketch }, 36); }
function floatingCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, T = F.textEdge, big = st === 'resizing', lifted = fam === 'lift', w0 = 240, h0 = 124, w = big ? 270 : w0, h = big ? 148 : h0, ox = lifted ? 22 : 0, oy = lifted ? 12 : 0, Tk = SEED.palettes[p][m], ink = col(p, m, 'text'), muted = col(p, m, 'muted');
  if (lifted) dashedBox(g, p, m, 'Where it was', x, y, w0, h0, SEED.shape.frostRadius);
  if (fam === 'focus') focusRing(g, p, m, x, y, w, h, SEED.shape.frostRadius);
  const R = resinPanel(g, p, m, x + ox, y + oy, w, h, 'Window / Resin');
  if (lifted) { const fl = shadowStyle(Tk.elevation.float), sh = R.layers[0]; sh.style.fills = Array.of(solid(colourRef(p, m, 'surface'))); sh.style.shadows = fl.shadows; sh.style.innerShadows = fl.innerShadows; R.name = 'Window / lifted: opaque surface, float shadow'; }
  lbl(g, 'Inspector', m, x + ox + T, y + oy + N, 120, { name: 'Window title', color: ink.sketch, weight: 700 });
  GLYPH.close(g, x + ox + w - N - 20, y + oy + N, 20, muted);
  hazePlate(g, p, m, 'Haze', x + ox + N, y + oy + 52, w - 2 * N, h - 52 - N, 'Window content / Haze', Math.max(8, SEED.shape.frostRadius - N));
  cpt(g, big ? 'Width 270 · Height 148' : 'Width 240 · Height 124', m, x + ox + N + T, y + oy + 52 + 16, w - 2 * N - 2 * T, { name: 'Window body', color: muted.sketch });
  if (big) dashedBox(g, p, m, 'Size before', x, y, w0, h0, SEED.shape.frostRadius);
  const hd = new Group({ name: 'Resize handle', parent: g });
  bar(hd, 'Handle a', x + ox + w - 24, y + oy + h - 14, 12, 2, muted, -45); bar(hd, 'Handle b', x + ox + w - 18, y + oy + h - 11, 6, 2, muted, -45);
  hd.adjustToFit();
}
function arrowCell(g, id, st, fam, p, m, x, y) {
  overlayArrow(g, p, m, x + 40, y + 48);
  frostPanel(g, p, m, x, y, 230, 48, 'Overlay / Frost', G3().tooltipRadius);
  cpt(g, 'Takes its overlay’s material', m, x + 18, y + 15, 200, { name: 'Note', color: col(p, m, 'text').sketch });
}
const OVL_DRAW = { dialog: dialogCell, drawer: drawerCell, menu: menuCell, 'context-menu': contextCell, popover: popoverCell, 'hover-card': hoverCardCell, tooltip: tooltipCell, scrim: scrimCell, portal: portalCell, 'floating-window': floatingCell, 'overlay-arrow': arrowCell };
const OVL_H = { dialog: 280, drawer: 280, menu: 230, 'context-menu': 260, popover: 220, 'hover-card': 220, tooltip: 150, scrim: 260, portal: 100, 'floating-window': 220, 'overlay-arrow': 120 };

// ---- feedback
function alertCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), T = F.textEdge, sig = fam === 'signal' ? SEED.stateFamilies.signalInk[st] : 'info', w = 336, h = 104, dis = st === 'dismissible', ins = G3().hazeInset, cut = dis ? 40 + F.beside : 0;
  const T1 = { success: 'Changes saved', attention: 'Storage almost full', danger: 'Couldn’t save', info: 'New version ready' }, T2 = { success: 'Your edits are live.', attention: '2 GB of 20 GB left.', danger: 'Check your connection.', info: 'Restart to update.' };
  const hx = x + ins, hw = w - 2 * ins - cut, sx = hx + F.edge, SW = IWELL(32), tx = sx + SW + F.gap; // R-67: the well holds its 1.5x glyph
  frostPanel(g, p, m, x, y, w, h, 'Frame / Frost');
  readingFill(g, p, m, hx, y + ins, hw, h - 2 * ins);
  symbolWell(g, p, m, sig, sx, y + ins + F.edge, SW);
  lbl(g, T1[sig], m, tx, y + ins + 14, hx + hw - T - tx, { name: 'Alert title', color: col(p, m, 'text').sketch, weight: 700 });
  cpt(g, T2[sig], m, tx, y + ins + 40, hx + hw - T - tx, { name: 'Alert body', color: col(p, m, 'muted').sketch });
  if (dis) ctl(g, p, m, 'quiet', 'default', x + w - ins - 40, y + ins, null, { w: 40, icon: GLYPH.close, iconSize: 18, name: 'Dismiss' });
}
// R-36 (17 A and B): a movement state is drawn again part-way through core’s recipe: at
// record.batch3.partWay.fraction of the stretch in which it appears (first keyframe to
// second) or disappears (second-to-last to last). Values are read from the recipe.
function partWayOf(id, st) {
  const W = B3().partWay, rid = W.recipes[id + '/' + st]; if (!rid) return null;
  const rc = SEED.motion.recipes.filter((r) => r.id === rid)[0], n = rc.keyframes.length, leaving = st === 'closing' || st === 'leaving';
  const ia = leaving ? n - 2 : 0, ib = leaving ? n - 1 : 1, ka = rc.keyframes[ia], kb = rc.keyframes[ib];
  const a = parseOps(ka), b = parseOps(kb), q = W.fraction, mix = (u, v) => u + (v - u) * q;
  const sa = opOf(a, 'scale'), sb = opOf(b, 'scale'), out = { id: rid, op: mix(a.op, b.op), sx: 1, sy: 1, clip: null };
  if (sa && sb) { out.sx = mix(sa.a[0], sb.a[0]); out.sy = mix(sa.a[1], sb.a[1]); }
  if (a.clip && b.clip) out.clip = { t: mix(a.clip.t, b.clip.t), r: mix(a.clip.r, b.clip.r), round: mix(a.clip.round, b.clip.round) };
  return out;
}
function partWayNote(g, p, m, W, x, y) {
  const n2 = (v) => String(Math.round(v * 100) / 100), bits = Array.of(Math.round(W.op * 100) + '% opacity');
  if (W.clip) bits.push('clipped ' + n2(W.clip.t) + '% top and bottom, ' + n2(W.clip.r) + '% at the sides');
  if (W.sx !== 1 || W.sy !== 1) bits.push(n2(W.sx) + ' wide by ' + n2(W.sy) + ' tall');
  return cpt(g, 'Part-way through ' + W.id + ': ' + bits.join(', '), m, x, y, 300, { name: 'Part-way note', color: col(p, m, 'muted').sketch }, 34);
}
function toastBody(g, p, m, x, y, w, h, keep) {
  const F = SPF(), ins = G3().hazeInset, aw = keep ? 40 : 68, hw = w - 2 * ins - aw - F.beside;
  frostPanel(g, p, m, x, y, w, h, 'Toast / Frost');
  readingFill(g, p, m, x + ins, y + ins, hw, h - 2 * ins, (h - 2 * ins) / 2);
  lbl(g, 'Report published', m, x + ins + F.textEdge, y + (h - 21) / 2, hw - 2 * F.textEdge, { name: 'Toast message', color: col(p, m, 'text').sketch, weight: 600 });
  if (keep) ctl(g, p, m, 'quiet', 'default', x + w - ins - aw, y + (h - 40) / 2, null, { w: 40, icon: GLYPH.close, iconSize: 18, name: 'Dismiss' });
  else ctl(g, p, m, 'quiet', 'default', x + w - ins - aw, y + (h - 40) / 2, 'Undo', { w: aw, name: 'Toast action' });
}
const TOAST_W = 340, TOAST_H = 76;
function toastCell(g, id, st, fam, p, m, x, y) {
  const w = TOAST_W, h = TOAST_H, n = st === 'stacked' ? 2 : 0, off = G3().toastStack, keep = st === 'persistent';
  for (let i = n; i > 0; i--) frostPanel(g, p, m, x + i * 8, y + i * off, w - i * 16, h, 'Toast behind / Frost');
  toastBody(g, p, m, x, y, w, h, keep);
  if (isMove(st)) moveNote(g, p, m, st, x, y + h + 10, id);
  if (keep) cpt(g, 'Stays until dismissed', m, x, y + h + 10, 300, { name: 'Note', color: col(p, m, 'muted').sketch });
  const W = partWayOf(id, st);
  if (W) {
    const y2 = y + h + 38, pw = new Group({ name: 'Part-way', parent: g });
    if (W.clip) rectMask(pw, 'Clip', x + W.clip.r / 100 * w, y2 + W.clip.t / 100 * h, w * (1 - 2 * W.clip.r / 100), h * (1 - 2 * W.clip.t / 100), W.clip.round);
    toastBody(pw, p, m, x, y2, w, h, keep);
    pw.adjustToFit(); pw.style.opacity = W.op;
    partWayNote(g, p, m, W, x, y2 + h + 8);
  }
}
function notificationCell(g, id, st, fam, p, m, x, y) {
  if (isGone(st)) { notShown(g, p, m, x, y, 'dismissed: not shown'); return; }
  const F = SPF(), T = F.textEdge, w = 340, h = 124, ins = G3().hazeInset, unread = st === 'unread', hx = x + ins, hw = w - 2 * ins - 40 - F.beside, tx = hx + T, lead = unread ? 10 + F.gap - (T - F.edge) : 0;
  frostPanel(g, p, m, x, y, w, h, 'Notification / Frost');
  readingFill(g, p, m, hx, y + ins, hw, h - 2 * ins);
  if (unread) new ShapePath({ name: 'Unread mark', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(hx + F.edge, y + ins + 20, 10, 10), style: { fills: Array.of(solid(colourRef(p, m, 'info-ink'))), borders: [] } });
  lbl(g, 'Ada commented', m, tx + lead, y + ins + 14, hw - 2 * T - lead, { name: 'Notification title', color: col(p, m, 'text').sketch, weight: unread ? 800 : 600 });
  cpt(g, '“Looks good to ship.”', m, tx, y + ins + 40, hw - 2 * T, { name: 'Notification body', color: col(p, m, 'muted').sketch });
  cpt(g, '2 min ago', m, tx, y + ins + 62, hw - 2 * T, { name: 'Timestamp', color: col(p, m, 'muted').sketch });
  ctl(g, p, m, 'quiet', 'default', x + w - ins - 40, y + ins, null, { w: 40, icon: GLYPH.close, iconSize: 18, name: 'Dismiss' });
}
// Progress: a dipped groove in core’s colours, like the slider’s track. Indeterminate, still:
// the centred segment (R-13).
function progressCell(g, id, st, fam, p, m, x, y) {
  const B = SEED.progressBar, w = 240, h = G3().progressTrack, sig = fam === 'signal' ? SEED.stateFamilies.signalInk[st] : null, by = y + 14;
  const part = fam === 'quiet' ? new Group({ name: 'Part / paused', parent: g }) : g, role = sig ? sig + '-ink' : B.fill;
  trackWell(part, p, m, x, by, w, h, h / 2, Array.of(solid(colourRef(p, m, B.track))));
  if (st === 'indeterminate') { const S = B.stillSegment, sw = Math.round(S.width * w); rounded(new ShapePath({ name: 'Bar segment', parent: part, frame: new Rectangle(x + Math.round(S.centre * w - sw / 2), by, sw, h), style: { fills: Array.of(solid(colourRef(p, m, B.fill))), borders: [] } }), h / 2); }
  else { const v = st === 'complete' ? 1 : st === 'error' ? 0.45 : 0.62; rounded(new ShapePath({ name: 'Bar fill', parent: part, frame: new Rectangle(x, by, Math.round(w * v), h), style: { fills: Array.of(solid(colourRef(p, m, role))), borders: [] } }), h / 2); }
  const note = { determinate: '62%', indeterminate: 'Working…', complete: 'Done', error: 'Couldn’t finish', paused: 'Paused at 62%' }, ink = sig ? col(p, m, sig + '-ink') : col(p, m, 'muted');
  if (sig) { const sg = sigGlyph(sig); sg(part, x - 2, by + 15, 18, ink); }
  cpt(part, note[st], m, x + (sig ? 20 : 0), by + 16, 200, { name: 'Progress note', color: ink.sketch });
  if (fam === 'quiet') { part.adjustToFit(); part.style.opacity = SEED.control.states.disabled.opacity; }
}
// A ring with a measured arc: a hard stop on an angular gradient, started at twelve o’clock.
function ringArc(g, p, m, x, y, size, stroke, trackRole, role, v, rot) {
  const c = col(p, m, role), oval = ShapePath.ShapeType.Oval;
  new ShapePath({ name: 'Ring track', shapeType: oval, parent: g, frame: new Rectangle(x, y, size, size), style: { fills: [], borders: Array.of({ color: colourRef(p, m, trackRole), thickness: stroke, position: 'Inside' }) } });
  if (v >= 1) { new ShapePath({ name: 'Value arc', shapeType: oval, parent: g, frame: new Rectangle(x, y, size, size), style: { fills: [], borders: Array.of({ color: colourRef(p, m, role), thickness: stroke, position: 'Inside' }) } }); return; }
  const arc = new ShapePath({ name: 'Value arc', shapeType: oval, parent: g, frame: new Rectangle(x, y, size, size), style: { fills: [], borders: Array.of({ fillType: 'Gradient', thickness: stroke, position: 'Inside', gradient: { gradientType: 'Angular', from: { x: 0.5, y: 0 }, to: { x: 0.5, y: 1 },
    stops: Array.of({ position: 0, color: hexA(c.rgb, 1) }, { position: v, color: hexA(c.rgb, 1) }, { position: v + 0.001, color: hexA(c.rgb, 0) }, { position: 1, color: hexA(c.rgb, 0) }) } }) } });
  arc.transform.rotation = rot;
}
function bigRing(g, p, m, x, y, size, stroke, trackRole, rot) { const PR = Object.assign({}, SEED.control.states.loading.progress, { size, stroke, track: { role: trackRole } }); return progressRing(g, p, m, PR, x, y, null, rot, 1, true); }
function ringCell(g, id, st, fam, p, m, x, y) {
  const L = G3().layout, s = L.ring, k = L.ringStroke, sig = fam === 'signal' ? SEED.stateFamilies.signalInk[st] : null;
  if (st === 'indeterminate') { bigRing(g, p, m, x, y, s, k, 'primary-soft', 0); return; }
  ringArc(g, p, m, x, y, s, k, 'primary-soft', sig ? sig + '-ink' : 'primary', st === 'complete' ? 1 : st === 'error' ? 0.45 : 0.62, -90);
  if (sig) { const sg = sigGlyph(sig); sg(g, x + (s - 20) / 2, y + (s - 20) / 2, 20, col(p, m, sig + '-ink')); }
  else cpt(g, '62%', m, x, y + (s - 18) / 2, s, { name: 'Ring label', align: 'center', color: col(p, m, 'text').sketch, weight: 700 });
}
function semiCell(g, id, st, fam, p, m, x, y) {
  const s = 104, k = G3().layout.ringStroke, cg = new Group({ name: 'Half ring', parent: g });
  rectMask(cg, 'Clip', x, y, s, s / 2);
  if (st === 'indeterminate') bigRing(cg, p, m, x, y, s, k, 'haze-fill', 180);
  else ringArc(cg, p, m, x, y, s, k, 'haze-fill', 'primary', 0.62 * 0.5, 180);
  if (st !== 'indeterminate') cpt(g, '62%', m, x, y + s / 2 - 22, s, { name: 'Ring label', align: 'center', color: col(p, m, 'text').sketch, weight: 700 });
}
function meterCell(g, id, st, fam, p, m, x, y) {
  const w = 240, h = 12, parts = Array.of(0.45, 0.3, 0.15), cg = new Group({ name: 'Meter', parent: g });
  if (fam === 'focus') focusRing(g, p, m, x, y + 10, w, h, h / 2);
  rectMask(cg, 'Clip', x, y + 10, w, h, h / 2);
  new ShapePath({ name: 'Meter track', parent: cg, frame: new Rectangle(x, y + 10, w, h), style: { fills: Array.of(solid(colourRef(p, m, 'haze-fill'))), borders: [] } });
  let sx = x;
  parts.forEach((v, i) => { new ShapePath({ name: 'Segment ' + (i + 1), parent: cg, frame: new Rectangle(sx, y + 10, Math.round(w * v), h), style: { fills: Array.of(solid(colourRef(p, m, 'chart-series-' + (i + 1)))), borders: [] } }); sx += Math.round(w * v); });
  cpt(g, 'Docs 45% · Media 30% · Other 15%', m, x, y + 32, 280, { name: 'Legend', color: col(p, m, 'muted').sketch });
}
function loaderCell(g, id, st, fam, p, m, x, y) { if (isGone(st)) { notShown(g, p, m, x, y); return; } bigRing(g, p, m, x, y + 8, 24, 3, 'edge', 0); }
function skeletonCell(g, id, st, fam, p, m, x, y) {
  const SK = SEED.skeleton, c = st === 'loading' ? glintCentre(SK, SK.glint.frames[1]) : null, gw = 240;
  skeletonBone(g, p, m, x, y + 4, 40, 40, 20, x, gw, c);
  if (st === 'loading') skeletonBone(g, p, m, x + 54, y + 8, 180, 14, 7, x, gw, c);
  else lbl(g, 'Quarterly report', m, x + 54, y + 4, 180, { name: 'Arrived content', color: col(p, m, 'text').sketch, weight: 700 });
  skeletonBone(g, p, m, x + 54, y + 30, 130, 12, 6, x, gw, c);
  if (st !== 'loading') cpt(g, 'Content arrives in place', m, x, y + 56, 280, { name: 'Note', color: col(p, m, 'muted').sketch });
}
function loadingOverlayCell(g, id, st, fam, p, m, x, y) {
  sceneBox(g, p, m, x, y, st === 'hidden' ? null : (sc, w, h) => {
    const bg = new Group({ name: 'Region scrim', parent: sc }), PR = SEED.control.states.loading.progress, cy = 12 + SCARD / 2;
    mirage(bg, p, m, 12, 12, w - 24, SCARD); roundShapes(bg, SEED.shape.frostRadius); bg.adjustToFit();
    progressRing(sc, p, m, PR, 96, cy - PR.size / 2, null, PR.frames[0], 1, true);
    lbl(sc, 'Refreshing', m, 96 + PR.size + ringGap(PR), cy - 10.5, 140, { name: 'Loading text', color: col(p, m, 'text').sketch, weight: 600 });
  });
}
const OUTCOME = {
  empty: Array.of('No projects yet', 'Create one to get started.', 'New project', 'folder'), 'no-results': Array.of('No results', 'Try a different search.', 'Clear search', 'search'),
  error: Array.of('Couldn’t load', 'Check your connection.', 'Try again'), unauthorised: Array.of('No access', 'Ask an owner for access.', 'Request access'),
  success: Array.of('Payment sent', 'A receipt is on its way.', 'Done'), warning: Array.of('Check your details', 'Some fields need a look.', 'Review'),
  info: Array.of('Update ready', 'Restart to finish.', 'Restart'), 'not-found': Array.of('Page not found', 'It may have moved.', 'Go home') };
const OUTCOME_RESULT = { error: Array.of('Payment failed', 'Nothing was charged.', 'Try again') };
function outcomeCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), sig = fam === 'signal' ? SEED.stateFamilies.signalInk[st] : null, w = 320, ins = G3().hazeInset, hh = 120, h = ins + hh + F.beside + 40 + ins, cx = x + w / 2;
  const own = id === 'result' ? OUTCOME_RESULT[st] : null, T = own || OUTCOME[st];
  frostPanel(g, p, m, x, y, w, h, 'Frame / Frost');
  readingFill(g, p, m, x + ins, y + ins, w - 2 * ins, hh);
  if (sig) symbolWell(g, p, m, sig, cx - 18, y + ins + F.edge, 36);
  else { const gk = T[3], gl = ICONFN(gk); gl(g, cx - 12, y + ins + F.edge + 6, 24, col(p, m, 'muted')); }
  lbl(g, T[0], m, x + ins + F.textEdge, y + ins + 62, w - 2 * ins - 2 * F.textEdge, { name: 'Outcome title', align: 'center', color: col(p, m, 'text').sketch, weight: 700 });
  cpt(g, T[1], m, x + ins + F.textEdge, y + ins + 86, w - 2 * ins - 2 * F.textEdge, { name: 'Outcome body', align: 'center', color: col(p, m, 'muted').sketch });
  const b = ctl(g, p, m, 'neutral', 'default', x, y + ins + hh + F.beside, T[2], { name: 'Outcome action' }), bf = b.group.frame;
  b.group.frame = new Rectangle(bf.x + (w - b.w) / 2, bf.y, bf.width, bf.height);
}
function popconfirmCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), open = st !== 'closed';
  ctl(g, p, m, 'danger', open ? 'pressed' : 'default', x, y, 'Delete', { h: G3().target, name: 'Trigger' });
  if (!open) return;
  const ins = G3().hazeInset, py = y + G3().target + 16, pw = 300, ph = ins + 44 + F.beside + 40 + ins;
  overlayArrow(g, p, m, x + 40, py);
  frostPanel(g, p, m, x, py, pw, ph, 'Confirm / Frost');
  readingFill(g, p, m, x + ins, py + ins, pw - 2 * ins, 44, 22);
  lbl(g, 'Delete this file?', m, x + ins + F.textEdge, py + ins + 11.5, pw - 2 * ins - 2 * F.textEdge, { name: 'Confirm text', color: col(p, m, 'text').sketch, weight: 600 });
  const by = py + ins + 44 + F.beside, a = ctl(g, p, m, 'neutral', 'default', x + ins, by, 'Cancel', { name: 'Confirm action' });
  ctl(g, p, m, 'danger', fam === 'held' ? 'loading' : 'default', x + ins + a.w + F.beside, by, 'Delete', { name: 'Confirm action' });
}
function tourCell(g, id, st, fam, p, m, x, y) {
  sceneBox(g, p, m, x, y, st === 'hidden' ? null : (sc, w, h) => {
    mirage(sc, p, m, 0, 0, w, h);
    const F = SPF(), T = F.textEdge, tb = ctl(sc, p, m, 'primary', 'default', 12, SBTN, 'Publish', { name: 'Tour target', h: 44 });
    rounded(new ShapePath({ name: 'Target highlight', parent: sc, frame: new Rectangle(7, SBTN - 5, tb.w + 10, 54), style: { fills: [], borders: Array.of({ color: colourRef(p, m, 'primary'), thickness: 2, position: 'Inside', fillType: 'Color' }) } }), 27);
    const px = 12 + tb.w + 24, py = 100, pw = w - px - 12;
    frostPanel(sc, p, m, px, py, pw, 128, 'Tour step / Frost');
    cpt(sc, 'Step 2 of 4', m, px + T, py + 18, pw - 2 * T, { name: 'Step count', color: col(p, m, 'muted').sketch });
    lbl(sc, 'Publish here', m, px + T, py + 40, pw - 2 * T, { name: 'Step text', color: col(p, m, 'text').sketch, weight: 700 });
    ctl(sc, p, m, 'primary', fam === 'focus' ? 'focus' : 'default', px + F.nest, py + 128 - F.nest - 40, 'Next', { name: 'Tour next', h: 40 });
  });
}
function bannerCell(g, id, st, fam, p, m, x, y) {
  if (isGone(st)) { notShown(g, p, m, x, y, st + ': not shown'); return; }
  const F = SPF(), w = 376, ins = G3().hazeInset, T = G3().target, SW = IWELL(32), hh = SW + 2 * F.edge, h = hh + 2 * ins, hw = w - 2 * ins - T - F.beside;
  frostPanel(g, p, m, x, y, w, h, 'Banner / Frost');
  readingFill(g, p, m, x + ins, y + ins, hw, hh, hh / 2);
  symbolWell(g, p, m, 'info', x + ins + F.edge, y + ins + F.edge, SW);
  lbl(g, 'Maintenance at 22:00', m, x + ins + F.edge + SW + F.gap, y + ins + (hh - 21) / 2, hw - F.edge - SW - F.gap - F.textEdge, { name: 'Banner message', color: col(p, m, 'text').sketch, weight: 600 });
  ctl(g, p, m, 'quiet', fam === 'focus' ? 'focus' : 'default', x + w - T - ins, y + (h - T) / 2, null, { h: T, w: T, icon: GLYPH.close, iconSize: 18, name: 'Dismiss' });
}
const FBK_DRAW = { alert: alertCell, toast: toastCell, notification: notificationCell, progress: progressCell, 'ring-progress': ringCell, loader: loaderCell, skeleton: skeletonCell, 'loading-overlay': loadingOverlayCell, 'empty-state': outcomeCell, result: outcomeCell, popconfirm: popconfirmCell, tour: tourCell, 'semi-circle-progress': semiCell, 'meter-group': meterCell, banner: bannerCell };
const FBK_H = { alert: 140, toast: 140, notification: 160, progress: 100, 'ring-progress': 120, loader: 90, skeleton: 120, 'loading-overlay': 260, 'empty-state': 230, result: 230, popconfirm: 240, tour: 260, 'semi-circle-progress': 110, 'meter-group': 100, banner: 120 };

// ---- batch 4: data display, typography, layout, utility (20A: drawn straight through; Claude's calls in the ledger)
// Shared parts. Layout and utility parts with no material of their own are drawn as the layout they make:
// dashed outlines that are not surfaces, with a note saying so.
const TX = (p, m) => col(p, m, 'text'), MU = (p, m) => col(p, m, 'muted');
function hline(g, p, m, x, y, w, name) { return new ShapePath({ name: name || 'Hairline', parent: g, frame: new Rectangle(x, y, w, 1), style: { fills: Array.of(solid(colourRef(p, m, 'edge'))), borders: [] } }); }
function region(g, p, m, name, x, y, w, h, label, r) {
  dashedBox(g, p, m, 'Region / ' + name, x, y, w, h, r == null ? 12 : r);
  if (label) cpt(g, label, m, x, y + (h - 18) / 2, w, { name: 'Region label', align: 'center', color: MU(p, m).sketch });
}
function layoutNote(g, p, m, x, y, s) { return cpt(g, s || 'No material: the outline shows the layout it makes', m, x, y, 360, { name: 'Note', color: MU(p, m).sketch }); }
function liftPlate(g, p, m, x, y, w, h, name, r) {
  const Tk = SEED.palettes[p][m], R = resinPanel(g, p, m, x, y, w, h, name, r), fl = shadowStyle(Tk.elevation.float), sh = R.layers[0];
  sh.style.fills = Array.of(solid(colourRef(p, m, 'surface'))); sh.style.shadows = fl.shadows; sh.style.innerShadows = fl.innerShadows;
  R.name = name + ' / lifted: opaque surface, float shadow'; return R;
}
function dot(g, p, m, name, x, y, d, role) { return new ShapePath({ name, shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x, y, d, d), style: { fills: Array.of(solid(colourRef(p, m, role || 'primary'))), borders: [] } }); }
// A text block of a given style; returns its height.
function tstyle(g, s, m, style, x, y, w, h, o) { return text(g, s, TYm(m) + style, new Rectangle(x, y, w, h), o || {}); }
// A movement state is drawn settled, its note under the cell.
function b4Move(g, p, m, x, y, s) { return cpt(g, s || 'A movement: drawn settled', m, x, y, 360, { name: 'Transition note', color: MU(p, m).sketch }); }

// Layout. The app shell and app bar are Frost frames on the page's Plastic; the dock is the batch 3 dock;
// every other part has no material and is drawn as the layout it makes.
const SHELL_NAV = Array.of(Array.of('Home', 'home'), Array.of('Files', 'folder'), Array.of('Team', 'users')); // IC-1.1
function appShellCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, narrow = st === 'narrow', wide = st === 'expanded', VW = narrow ? 300 : 384, VH = narrow ? 264 : 212, sw = wide ? 168 : 76, ew = sw - 2 * N;
  dashedBox(g, p, m, 'Viewport', x, y, VW, VH, SEED.shape.radius);
  let cx = x + 8;
  if (!narrow) {
    frostPanel(g, p, m, x + 8, y + 8, sw, VH - 16, 'Sidebar / Frost', SEED.shape.frostRadius);
    SHELL_NAV.forEach((e, i) => { const ik = e[1]; navEntry(g, p, m, i === 0 ? 'dipped' : 'rest', x + 8 + N, y + 8 + N + i * 52, ew, wide ? e[0] : null, { icon: ICONFN(ik), tint: i === 0, dot: false }); });
    cx = x + 8 + sw + 8;
  }
  const bw = x + VW - 8 - cx;
  frostPanel(g, p, m, cx, y + 8, bw, 64, 'App bar / Frost', SEED.shape.frostRadius);
  lbl(g, 'Reports', m, cx + F.textEdge, y + 8 + (64 - 21) / 2, bw - 2 * F.textEdge - 18 - F.gap, { name: 'App bar title', color: TX(p, m).sketch, weight: 700 });
  GLYPH.search(g, cx + bw - F.edge - 18 - IPAD(18), y + 8 + 23, 18, MU(p, m));
  lbl(g, 'Q4 report', m, cx + F.textEdge, y + 8 + 64 + 24, bw - 2 * F.textEdge, { name: 'Content title', color: TX(p, m).sketch, weight: 700 });
  cpt(g, 'On the Plastic', m, cx + F.textEdge, y + 8 + 64 + 50, bw - 2 * F.textEdge, { name: 'Content body', color: MU(p, m).sketch });
  if (narrow) stripCell(g, 'dock', 'default', 'rest', p, m, x + 8, y + VH - 8 - (G3().dockDestination + 2 * N));
}
function containerCell(g, id, st, fam, p, m, x, y) {
  dashedBox(g, p, m, 'Viewport', x, y, 360, 132, SEED.shape.radius);
  region(g, p, m, 'Container', x + 60, y + 16, 240, 100, null);
  lbl(g, 'A readable width', m, x + 60 + 24, y + 16 + 24, 192, { name: 'Content title', color: TX(p, m).sketch, weight: 700 });
  cpt(g, 'Centred, at most 240 here, 24 in', m, x + 60 + 24, y + 16 + 50, 192, { name: 'Content body', color: MU(p, m).sketch });
  layoutNote(g, p, m, x, y + 144);
}
function gridCell(g, id, st, fam, p, m, x, y) {
  const simple = id === 'simple-grid', gp = SPF().beside, cw = simple ? 108 : 0;
  if (simple) Array.of(0, 1, 2, 3, 4).forEach((i) => region(g, p, m, 'Item', x + (i % 3) * (cw + gp), y + Math.floor(i / 3) * (64 + gp), cw, 64, 'Item ' + (i + 1)));
  else { const spans = Array.of(Array.of(0, 0, 2), Array.of(2, 0, 1), Array.of(0, 1, 1), Array.of(1, 1, 2)), c = 108; spans.forEach((s, i) => region(g, p, m, 'Cell', x + s[0] * (c + gp), y + s[1] * (64 + gp), s[2] * c + (s[2] - 1) * gp, 64, s[2] + ' of 3')); }
  layoutNote(g, p, m, x, y + 2 * 64 + gp + 12, simple ? 'Equal columns, 16 apart; no material' : 'Three columns, items span them, 16 apart; no material');
}
function stackCell(g, id, st, fam, p, m, x, y) {
  Array.of('Title', 'Body', 'Actions').forEach((t, i) => region(g, p, m, 'Item', x, y + i * (48 + 16), 280, 48, t));
  layoutNote(g, p, m, x, y + 3 * 64 + 4, 'One column, 16 apart; no material');
}
function groupCell(g, id, st, fam, p, m, x, y) {
  const wrap = st === 'wrapped', bw = wrap ? 232 : 372, F = SPF(); let cx = x + 16, cy = y + 16;
  Array.of('Edit', 'Share', 'Publish').forEach((t) => {
    const b = ctl(g, p, m, t === 'Publish' ? 'primary' : 'neutral', 'default', cx, cy, t, { h: 44, name: 'Grouped control' });
    if (cx + b.w > x + bw - 16) { cx = x + 16; cy += 44 + F.beside; const f = b.group.frame; b.group.frame = new Rectangle(cx, cy, f.width, f.height); }
    cx += b.w + F.beside;
  });
  const bh = cy + 44 + 16 - y;
  dashedBox(g, p, m, 'Region / Bound', x, y, bw, bh, 12);
  layoutNote(g, p, m, x, y + bh + 12, wrap ? 'Wraps to a new line, 16 apart; no material' : 'One line, 16 apart; no material');
}
function dividerCell(g, id, st, fam, p, m, x, y) {
  const ink = TX(p, m).sketch;
  if (st === 'vertical') {
    lbl(g, 'Edit', m, x, y + 12, 60, { name: 'Item', color: ink, weight: 600 });
    hairline(g, p, m, x + 60, y, 44);
    lbl(g, 'Share', m, x + 77, y + 12, 70, { name: 'Item', color: ink, weight: 600 });
    return;
  }
  lbl(g, 'Sign in with email', m, x, y, 300, { name: 'Above', color: ink, weight: 600 });
  if (st === 'labelled') { hline(g, p, m, x, y + 46, 128); cpt(g, 'or', m, x + 128, y + 37, 44, { name: 'Divider label', align: 'center', color: MU(p, m).sketch }); hline(g, p, m, x + 172, y + 46, 128); }
  else hline(g, p, m, x, y + 46, 300);
  lbl(g, 'Continue with a passkey', m, x, y + 72, 300, { name: 'Below', color: ink, weight: 600 });
}
function aspectCell(g, id, st, fam, p, m, x, y) {
  region(g, p, m, 'Ratio box', x, y, 256, 144, '16 : 9', SEED.shape.radius);
  layoutNote(g, p, m, x, y + 156, 'Reserves its ratio before media arrives; no material');
}
function scrollAreaCell(g, id, st, fam, p, m, x, y) {
  const W = 280, H = 168, rh = 40, first = st === 'at-start' ? 0 : st === 'scrolling' ? 3 : 6, rows = 4, total = 10;
  dashedBox(g, p, m, 'Viewport', x, y, W, H, 12);
  for (let i = 0; i < rows; i++) lbl(g, 'Report ' + (first + i + 1), m, x + 24, y + 16 + i * rh, W - 80, { name: 'Row', color: TX(p, m).sketch, weight: 600 });
  const th = Math.round((H - 16) * rows / total), ty = y + 8 + Math.round((H - 16 - th) * first / (total - rows));
  rounded(new ShapePath({ name: 'Scroll track', parent: g, frame: new Rectangle(x + W - 14, y + 8, 6, H - 16), style: { fills: Array.of(solid(hexA(col(p, m, 'muted').rgb, 0.16))), borders: [] } }), 3);
  rounded(new ShapePath({ name: 'Scroll thumb', parent: g, frame: new Rectangle(x + W - 14, ty, 6, th), style: { fills: Array.of(solid(hexA(col(p, m, 'muted').rgb, 0.6))), borders: [] } }), 3);
  layoutNote(g, p, m, x, y + H + 12, 'Rows ' + (first + 1) + '–' + (first + rows) + ' of ' + total + '; the thumb is core’s; no material');
}
function centerCell(g, id, st, fam, p, m, x, y) {
  dashedBox(g, p, m, 'Region / Bound', x, y, 280, 132, 12);
  const probe = Math.round(8 * 9.6 + 2 * SEED.control.padX + 2);
  ctl(g, p, m, 'primary', 'default', x + (280 - probe) / 2, y + (132 - 44) / 2, 'Continue', { h: 44, name: 'Centred control' });
  layoutNote(g, p, m, x, y + 144, 'Centred both ways; no material');
}
function spaceCell(g, id, st, fam, p, m, x, y) {
  region(g, p, m, 'Item', x, y, 240, 48, 'Above');
  dimMark(g, p, m, x + 120, y + 48, x + 120, y + 72, 24, x + 132, y + 51);
  region(g, p, m, 'Item', x, y + 72, 240, 48, 'Below');
  layoutNote(g, p, m, x, y + 132, 'A fixed space on the 4pt rhythm; no material');
}
function appBarCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), small = st === 'condensed', H = small ? 56 : 72, W = 340;
  if (st === 'scrolled') { lbl(g, 'Revenue grew in every region', m, x + F.textEdge, y + H - 12, W - 48, { name: 'Content under', color: MU(p, m).sketch, weight: 600 }); }
  frostPanel(g, p, m, x, y, W, H, 'App bar / Frost', SEED.shape.frostRadius);
  tstyle(g, 'Reports', m, small ? 'label' : 'heading', x + F.textEdge, y + (H - (small ? 21 : 26)) / 2, 180, small ? 21 : 26, { name: 'App bar title', color: TX(p, m).sketch, weight: 700 });
  ICONFN('user')(g, x + W - F.edge - 18 - IPAD(18), y + (H - 18) / 2, 18, MU(p, m)); // IC-1.1: the account, drawn as a ring before
  GLYPH.search(g, x + W - F.edge - IBOX(18) - F.gap - 18 - IPAD(18), y + (H - 18) / 2, 18, MU(p, m));
  if (st === 'scrolled') cpt(g, 'Content passes under the Frost', m, x, y + H + 24, 300, { name: 'Note', color: MU(p, m).sketch });
  if (small) cpt(g, '56 tall: the title steps down to the label size', m, x, y + H + 14, 340, { name: 'Note', color: MU(p, m).sketch });
}
function masonryCell(g, id, st, fam, p, m, x, y) {
  const hs = Array.of(Array.of(72, 120), Array.of(104, 56), Array.of(56, 88)), cw = 108, gp = SPF().beside;
  hs.forEach((c, i) => { let cy = y; c.forEach((h, j) => { region(g, p, m, 'Tile', x + i * (cw + gp), cy, cw, h, null); cy += h + gp; }); });
  layoutNote(g, p, m, x, y + 212, st === 'reflowing' ? 'A movement: drawn settled; tiles keep their column' : 'Columns fill top-down, 16 apart; no material');
}
function overflowListCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), all = st === 'all-visible', items = all ? Array.of('Design', 'Build', 'Ship') : Array.of('Design', 'Build');
  let cx = x;
  items.forEach((t) => { const b = ctl(g, p, m, 'neutral', 'default', cx, y, t, { h: 44, name: 'Item' }); cx += b.w + F.beside; });
  if (!all) {
    const open = st === 'menu-open', tw = 64;
    if (open) { const P = inShell(g, p, m, 'dipped', cx, y, tw, 44, 22); lbl(g, '+1', m, cx, y + P.dy + 11.5, tw, { name: 'Overflow label', align: 'center', color: TX(p, m).sketch, weight: 700 }); }
    else ctl(g, p, m, 'neutral', 'default', cx, y, '+1', { h: 44, w: tw, name: 'Overflow trigger' });
    if (open) menuPanel(g, p, m, cx + tw - 200, y + 44 + 12, 200, Array.of('Ship'), {});
  }
  dashedBox(g, p, m, 'Region / Bound', x - 8, y - 8, (all ? cx - F.beside : cx + 64) - x + 16, 60, 12);
}
const LAY_DRAW = { 'app-shell': appShellCell, container: containerCell, grid: gridCell, 'simple-grid': gridCell, stack: stackCell, group: groupCell, divider: dividerCell, 'aspect-ratio': aspectCell, 'scroll-area': scrollAreaCell, center: centerCell, space: spaceCell, 'app-bar': appBarCell, masonry: masonryCell, 'overflow-list': overflowListCell };

// Data display. Haze sits in a frame (R-9, R-10): Resin where the part is interactive, Frost where it is
// static (raised Haze on Frost). Rows inside one Haze take hover's face, or the dipped recipe with the
// R-31 tint, rather than a plate of their own.
const FR = () => SEED.shape.frostRadius, IR = () => SEED.shape.frostRadius - SPF().nest, DIM = () => SEED.control.states.disabled.opacity;
function frame4(g, p, m, live, x, y, w, h, name) { return live ? resinPanel(g, p, m, x, y, w, h, name + ' / Resin', FR()) : frostPanel(g, p, m, x, y, w, h, name + ' / Frost', FR()); }
function fill4(g, p, m, live, mat, x, y, w, h, name, r) { return hazePlate(g, p, m, live ? mat : framedContent('Haze', 'Frost'), x, y, w, h, name, r == null ? IR() : r); }
function famMat(fam) { return fam === 'convex' ? 'Haze raised' : fam === 'dipped' ? 'Haze dipped' : 'Haze'; }
function dimPart(part, on) { part.adjustToFit(); if (on) part.style.opacity = DIM(); return part; }
function rowState(g, p, m, id, st, fam, x, y, w, h) {
  if (fam === 'convex') faceLayer(g, p, m, SEED.control.states.hover.face, x, y, w, h, h / 2);
  if (fam === 'dipped') { dippedPatch(g, p, m, x, y, w, h, h / 2); if (tint3(id, st, fam)) selectedTint(g, p, m, x, y, w, h, h / 2); }
  if (fam === 'focus') focusRing(g, p, m, x, y, w, h, h / 2);
}
function perCorner(shape, rs) { shape.points.forEach((pt, i) => { pt.cornerRadius = rs[i]; }); return shape; }
function imageRect(g, p, m, name, x, y, w, h, r, grey) {
  const a = col(p, m, grey ? 'surface-alt' : 'chart-series-1').rgb, b = col(p, m, grey ? 'muted' : 'chart-series-3').rgb;
  const s = new ShapePath({ name, parent: g, frame: new Rectangle(x, y, w, h), style: { borders: [], fills: Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: { x: 0, y: 0 }, to: { x: 1, y: 1 }, stops: Array.of({ position: 0, color: hexA(a, 1) }, { position: 1, color: hexA(b, 1) }) } }) } });
  return typeof r === 'number' ? rounded(s, r) : perCorner(s, r);
}
function avatarDisc(g, p, m, x, y, d, kind, k) {
  const ring = Array.of({ color: colourRef(p, m, 'surface'), thickness: 2, position: 'Outside', fillType: 'Color' });
  if (kind === 'image') { const s = imageRect(g, p, m, 'Avatar', x, y, d, d, d / 2); s.style.borders = ring; if (k) s.style.fills = Array.of(solid(colourRef(p, m, 'chart-series-' + k))); return s; }
  new ShapePath({ name: 'Avatar', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x, y, d, d), style: { fills: Array.of(solid(colourRef(p, m, 'surface-alt'))), borders: ring } });
  if (kind === 'icon') ICONFN('user')(g, x + (d - 18) / 2, y + (d - 18) / 2, 18, MU(p, m)); // IC-1.1: an avatar's fallback
  if (kind === 'initials' || typeof kind === 'string' && kind.length <= 3 && kind !== 'icon') cpt(g, kind === 'initials' ? 'AS' : kind, m, x, y + (d - 18) / 2, d, { name: 'Initials', align: 'center', color: TX(p, m).sketch, weight: 800 });
}
function trendGlyph(g, p, m, dir, x, y, s, ink) {
  if (dir === 'flat') return GLYPH.minus(g, x, y, s, ink);
  const h = new Group({ name: 'Trend ' + dir, parent: g }); GLYPH.upload(h, x, y, s, ink); h.adjustToFit(); if (dir === 'down') h.transform.rotation = 180; return h;
}
// Card: Haze in a frame. A static card's frame is Frost (raised Haze); an interactive card's is Resin.
function cardCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, live = st !== 'default', W = 320, hh = 116, hx = x + N, hy = y + N, hw = W - 2 * N, T = F.textEdge;
  frame4(g, p, m, live, x, y, W, hh + 2 * N, 'Card frame');
  const part = new Group({ name: 'Card', parent: g });
  fill4(part, p, m, live, famMat(fam), hx, hy, hw, hh, 'Card / Haze');
  if (tint3(id, st, fam)) selectedTint(part, p, m, hx, hy, hw, hh, IR());
  if (fam === 'focus') focusRing(part, p, m, hx, hy, hw, hh, IR());
  lbl(part, 'Quarterly report', m, hx + T, hy + 16, hw - 2 * T, { name: 'Card title', color: (tint3(id, st, fam) ? col(p, m, BP().markInk) : TX(p, m)).sketch, weight: tint3(id, st, fam) ? 800 : 700 });
  cpt(part, 'Revenue grew across every region.', m, hx + T, hy + 42, hw - 2 * T, { name: 'Card body', color: MU(p, m).sketch });
  lbl(part, live ? 'Open report' : 'Read more', m, hx + T, hy + hh - 16 - 21, hw - 2 * T, { name: 'Card action', color: col(p, m, 'primary').sketch, weight: 700 });
  dimPart(part, fam === 'quiet');
}
// Tables: a Resin shell, a Haze fill 16 in, a primary-soft header band 8 inside the Haze, hairline rows.
const TBL_COLS = Array.of(24, 136, 248), TBL_W = Array.of(96, 96, 56);
const TBL_ROWS = Array.of(Array.of('Summary', 'Ana', 'Live'), Array.of('Plan', 'Rui', 'Draft'), Array.of('Budget', 'Joana', 'Live'));
function tableCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 360, hw = W - 2 * N, rh = 44, hx = x + N, hy = y + N, ink = TX(p, m), muted = MU(p, m);
  const none = st === 'empty' || st === 'error', rows = none ? Array.of() : st === 'filtered' ? TBL_ROWS.filter((r) => r[2] === 'Live') : TBL_ROWS;
  const body = none ? 104 : rows.length * rh, hh = 56 + body + 8;
  resinPanel(g, p, m, x, y, W, hh + 2 * N, 'Table / Resin', FR());
  hazePlate(g, p, m, 'Haze', hx, hy, hw, hh, 'Table / Haze', IR());
  rounded(new ShapePath({ name: 'Header band', parent: g, frame: new Rectangle(hx + 8, hy + 8, hw - 16, 40), style: { fills: Array.of(solid(colourRef(p, m, 'primary-soft'))), borders: [] } }), IR() - 8);
  Array.of('Report', 'Owner', 'Status').forEach((t, c) => {
    cpt(g, t, m, hx + TBL_COLS[c], hy + 8 + 11, TBL_W[c] - (st === 'sorted' && c === 0 ? 30 : 0), { name: 'Header', color: col(p, m, 'on-primary-soft').sketch, weight: st === 'sorted' && c === 0 ? 800 : 700 });
  });
  if (st === 'sorted') GLYPH.chevron(g, hx + TBL_COLS[0] + 52, hy + 8 + 12, 16, col(p, m, 'on-primary-soft'));
  if (st === 'filtered') GLYPH.bars(g, hx + TBL_COLS[1] + 52, hy + 8 + 12, 16, col(p, m, 'on-primary-soft'));
  if (id === 'resizable-table') {
    const bx = hx + TBL_COLS[1] - 8;
    rounded(new ShapePath({ name: 'Resizer grip', parent: g, frame: new Rectangle(bx - 1, hy + 18, 2, 20), style: { fills: Array.of(solid(colourRef(p, m, st === 'resizing' ? 'primary' : 'outline'))), borders: [] } }), 1);
    if (st === 'resizing') new ShapePath({ name: 'Resize line', parent: g, frame: new Rectangle(bx - 1, hy + 48, 2, body), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: [] } });
    if (fam === 'focus') focusRing(g, p, m, bx - 8, hy + 6, 16, 44, 8);
  }
  if (st === 'empty') { lbl(g, 'No reports yet', m, hx, hy + 56 + 28, hw, { name: 'Empty title', align: 'center', color: ink.sketch, weight: 700 }); cpt(g, 'New reports appear here.', m, hx, hy + 56 + 54, hw, { name: 'Empty body', align: 'center', color: muted.sketch }); }
  if (st === 'error') { symbolWell(g, p, m, 'danger', hx + F.edge, hy + 56 + 52 - IWELL(32) / 2, IWELL(32)); lbl(g, 'Couldn’t load reports', m, hx + F.edge + IWELL(32) + F.gap, hy + 56 + 41.5, hw - 80 - F.textEdge, { name: 'Error message', color: col(p, m, 'danger-ink').sketch, weight: 700 }); }
  const SK = SEED.skeleton, c0 = SK.glint.frames ? glintCentre(SK, SK.glint.frames[1]) : null;
  rows.forEach((r, i) => {
    const ry = hy + 56 + i * rh;
    if (i) hline(g, p, m, hx + 16, ry, hw - 32, 'Row separator');
    const subj = i === 1, sel = subj && fam === 'dipped';
    if (subj && fam !== 'focus') rowState(g, p, m, id, st, fam, hx + 4, ry + 2, hw - 8, rh - 4);
    if (st === 'loading') { TBL_COLS.forEach((cx, c) => skeletonBone(g, p, m, hx + cx, ry + 15, TBL_W[c] - 16, 14, 7, hx, hw, c0)); return; }
    r.forEach((t, c) => lbl(g, t, m, hx + TBL_COLS[c], ry + (rh - 21) / 2, TBL_W[c], { name: 'Cell', color: (sel ? col(p, m, BP().markInk) : c ? muted : ink).sketch, weight: sel ? 800 : c ? 500 : 600 }));
  });
}
// List: one Haze of rows in a Resin frame; avatar, label, chevron; hairlines between rows.
function listCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 320, hw = W - 2 * N, rh = 64, hx = x + N, hy = y + N, empty = st === 'empty', names = Array.of('Ana Silva', 'Rui Costa', 'Joana Reis');
  const hh = empty ? 104 : names.length * rh;
  resinPanel(g, p, m, x, y, W, hh + 2 * N, 'List / Resin', FR());
  hazePlate(g, p, m, 'Haze', hx, hy, hw, hh, 'List / Haze', IR());
  if (empty) { lbl(g, 'No people yet', m, hx, hy + 28, hw, { name: 'Empty title', align: 'center', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Invite someone to start.', m, hx, hy + 54, hw, { name: 'Empty body', align: 'center', color: MU(p, m).sketch }); return; }
  names.forEach((n, i) => {
    const ry = hy + i * rh, subj = i === 1, sel = subj && tint3(id, st, fam);
    if (i) hline(g, p, m, hx + 64, ry, hw - 80, 'Row separator');
    if (subj) rowState(g, p, m, id, st, fam, hx + 4, ry + 4, hw - 8, rh - 8);
    avatarDisc(g, p, m, hx + 16, ry + 16, 32, n.split(' ').map((w) => w[0]).join(''));
    lbl(g, n, m, hx + 64, ry + (rh - 21) / 2, hw - 64 - 50, { name: 'Row label', color: (sel ? col(p, m, BP().markInk) : TX(p, m)).sketch, weight: sel ? 800 : 600 });
    GLYPH.chevronRight(g, hx + hw - 16 - 18, ry + (rh - 18) / 2, 18, MU(p, m));
  });
}
function descriptionCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 320, hw = W - 2 * N, hh = 120, hx = x + N, hy = y + N, empty = st === 'empty';
  frostPanel(g, p, m, x, y, W, hh + 2 * N, 'Description list / Frost', FR());
  readingFill(g, p, m, hx, hy, hw, hh);
  Array.of(Array.of('Owner', 'Ana Silva'), Array.of('Due', '12 Dec'), Array.of('Status', 'In review')).forEach((r, i) => {
    cpt(g, r[0], m, hx + F.textEdge, hy + 16 + i * 32 + 2, 80, { name: 'Term', color: MU(p, m).sketch, weight: 600 });
    lbl(g, empty ? '—' : r[1], m, hx + 120, hy + 16 + i * 32, hw - 120 - F.textEdge, { name: 'Value', color: TX(p, m).sketch, weight: 600 });
  });
}
function avatarCell(g, id, st, fam, p, m, x, y) {
  const d = 48, ink = TX(p, m);
  if (st === 'loading') { skeletonBone(g, p, m, x, y, d, d, d / 2, x, 200, glintCentre(SEED.skeleton, SEED.skeleton.glint.frames[1])); skeletonBone(g, p, m, x + d + 16, y + 17, 96, 14, 7, x, 200, glintCentre(SEED.skeleton, SEED.skeleton.glint.frames[1])); return; }
  avatarDisc(g, p, m, x, y, d, st === 'image' ? 'image' : st === 'icon' ? 'icon' : 'initials');
  if (st === 'error') { new ShapePath({ name: 'Symbol well', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + d - 18 - (IWELL(24) - 24) / 2, y + d - 18 - (IWELL(24) - 24) / 2, IWELL(24), IWELL(24)), style: { fills: Array.of(solid(colourRef(p, m, 'danger-surface'))), borders: Array.of({ color: colourRef(p, m, 'surface'), thickness: 2, position: 'Outside', fillType: 'Color' }) } }); GLYPH.alert(g, x + d - 10, y + d - 10, 8, col(p, m, 'danger-ink')); }
  lbl(g, 'Ana Silva', m, x + d + 16, y + 4, 160, { name: 'Name', color: ink.sketch, weight: 700 });
  cpt(g, st === 'error' ? 'Photo didn’t load: initials shown' : 'Design lead', m, x + d + 16, y + 26, 220, { name: 'Role', color: (st === 'error' ? col(p, m, 'danger-ink') : MU(p, m)).sketch });
  if (st === 'initials') Array.of(32, 24).forEach((s, i) => avatarDisc(g, p, m, x + 240 + i * 48, y + (d - s) / 2, s, 'initials'));
}
function avatarGroupCell(g, id, st, fam, p, m, x, y) {
  const d = 40, step = d - 7, n = st === 'overflowing' ? 3 : 4;
  for (let i = 0; i < n; i++) avatarDisc(g, p, m, x + i * step, y, d, 'image', 1 + (i % 4));
  if (n === 3) { avatarDisc(g, p, m, x + 3 * step, y, d, '+5'); }
  cpt(g, n === 3 ? '8 people: three shown, the chip counts the rest' : 'Four people, 7 overlap (core)', m, x, y + d + 14, 320, { name: 'Note', color: MU(p, m).sketch });
}
// Badge: a Resin pill with a Haze fill 2 in, on a host.
// Meridian, 23 December 2026: a static compact element is framed in Frost (the key cap, and the Badge, Delta,
// Status and Discount badges). A badge's fill is raised, as R-9 asks of Haze on Frost, and sits 2pt inside its frame
// (Meridian, 24 December 2026: "Raise the fill, keep 2pt").
function badgePill(g, p, m, bx, by, s, sig, edge) {
  const w = edge ? textW(g, s, m, 'caption', 800) + 2 * edge : Math.max(32, Math.round(s.length * 7.6 + 16)), h = 32;
  frostPanel(g, p, m, bx, by, w, h, 'Badge / Frost', h / 2);
  hazePlate(g, p, m, 'Haze raised', bx + 2, by + 2, w - 4, h - 4, 'Badge / Haze', (h - 4) / 2);
  cpt(g, s, m, bx, by + 7, w, { name: 'Badge count', align: 'center', color: (sig ? col(p, m, sig + '-ink') : TX(p, m)).sketch, weight: 800 });
  return w;
}
function badgeCell(g, id, st, fam, p, m, x, y) {
  const hx = x, hy = y + 12, hs = Math.max(48, ICTL()); // R-65: the host grows so its ring keeps the edge floor
  ctl(g, p, m, 'neutral', 'default', hx, hy, null, { h: hs, w: hs, icon: GLYPH.ring, iconSize: 18, name: 'Host' });
  lbl(g, 'Inbox', m, hx + hs + 24, hy + 13.5, 120, { name: 'Host label', color: TX(p, m).sketch, weight: 600 });
  if (st === 'dot') { new ShapePath({ name: 'Mark', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(hx + hs - 12, hy - 2, 12, 12), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: Array.of({ color: colourRef(p, m, 'surface'), thickness: 2, position: 'Outside', fillType: 'Color' }) } }); return; }
  if (st === 'hidden') { dashedBox(g, p, m, 'Where it would be', hx + hs - 14, hy - 12, 28, 28, 14); cpt(g, 'Hidden: the host shows alone', m, x, y + 76, 300, { name: 'Note', color: MU(p, m).sketch }); return; }
  const s = st === 'overflow' ? '99+' : st === 'zero' ? '0' : '3', w = Math.max(32, Math.round(s.length * 7.6 + 16));
  badgePill(g, p, m, hx + hs - w / 2 - 2, hy - 14, s);
}
function statusBadgeCell(g, id, st, fam, p, m, x, y) {
  const sig = SEED.stateFamilies.signalInk[st], word = { success: 'Live', attention: 'Review', danger: 'Failed', info: 'New', neutral: 'Draft' }[st], k = IWELL(24) - 1, h = 16 + k, /* R-67: 27, the 1.5x close keeps 8pt in its well and the badge stays under 44pt */ tw = Math.round(word.length * 9.6), w = 8 + k + 8 + tw + 16;
  frostPanel(g, p, m, x, y, w, h, 'Status / Frost', h / 2);
  const none = sig === 'none', ink = none ? MU(p, m) : col(p, m, sig + '-ink');
  new ShapePath({ name: 'Symbol well', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + 8, y + 8, k, k), style: { fills: Array.of(solid(colourRef(p, m, none ? 'surface-alt' : sig + '-surface'))), borders: [] } });
  const gl = none ? GLYPH.minus : sigGlyph(sig), gs = 12; gl(g, x + 8 + k / 2 - gs / 2, y + 8 + k / 2 - gs / 2, gs, ink);
  lbl(g, word, m, x + 16 + k, y + (h - 21) / 2, tw + 8, { name: 'Status word', color: TX(p, m).sketch, weight: 700 });
}
// Indicator: a 20pt Haze circle on its host (24 on a field), never a target. Hosts are Resin.
function indicatorCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), field = /^field|required|invalid/.test(st), W = 300, sig = fam === 'signal' ? SEED.stateFamilies.signalInk[st] : null, d = IWELL(field ? 24 : 20);
  let ix, iy;
  if (field) {
    inShell(g, p, m, 'rest', x, y, W, 76, 38);
    inWell(g, p, m, x + 16, y + 16, W - 32 - d - 16, 44, 22, { name: 'Well' });
    lbl(g, 'ana@meridian.co', m, x + 16 + F.textEdge, y + 16 + 11.5, W - 32 - d - 16 - 2 * F.textEdge, { name: 'Value', color: TX(p, m).sketch, weight: 500 });
    ix = x + W - 16 - d; iy = y + (76 - d) / 2;
  } else {
    resinPanel(g, p, m, x, y, W, 64, 'Host / Resin', 32);
    lbl(g, 'Messages', m, x + F.textEdge, y + 21.5, 160, { name: 'Host label', color: TX(p, m).sketch, weight: 600 });
    ix = x + W - 16 - d - 8; iy = y + (64 - d) / 2;
  }
  hazePlate(g, p, m, fam === 'dipped' ? 'Haze dipped' : 'Haze', ix, iy, d, d, 'Indicator / Haze', d / 2);
  if (tint3(id, st, fam)) selectedTint(g, p, m, ix, iy, d, d, d / 2);
  const c = (d - 12) / 2;
  if (st === 'selection') GLYPH.check(g, ix + c, iy + c, 12, col(p, m, 'primary'));
  if (st === 'busy') { const PR = SEED.control.states.loading.progress, k = 12 / PR.size; progressRing(g, p, m, PR, ix + c, iy + c, null, PR.frames[0], k, true); }
  if (sig) GLYPH.alert(g, ix + (d - 12) / 2, iy + (d - 12) / 2, 12, col(p, m, sig + '-ink'));
}
function imageCell(g, id, st, fam, p, m, x, y) {
  const N = SPF().nest, W = 320, ih = 180;
  frostPanel(g, p, m, x, y, W, ih + 2 * N, 'Media frame / Frost', FR());
  if (st === 'loaded') { imageRect(g, p, m, 'Image', x + N, y + N, W - 2 * N, ih, IR()); return; }
  readingFill(g, p, m, x + N, y + N, W - 2 * N, ih);
  if (st === 'loading') { const PR = SEED.control.states.loading.progress, k = 2; progressRing(g, p, m, PR, x + W / 2 - PR.size, y + N + ih / 2 - PR.size, null, PR.frames[0], k, true); return; }
  symbolWell(g, p, m, 'danger', x + W / 2 - 18, y + N + 48, 36);
  cpt(g, 'Image unavailable', m, x + N, y + N + 100, W - 2 * N, { name: 'Fallback text', align: 'center', color: MU(p, m).sketch });
}
// Timeline: flat Resin markers on a 2pt connector in the Haze fill colour.
function timelineItems(g, p, m, id, st, fam, x, y, raised) {
  const F = SPF(), items = Array.of(Array.of('Brief approved', '2 Dec'), Array.of('Design review', '6 Dec'), Array.of('Launch', '12 Dec')), d = IWELL(24), pitch = 64;
  new ShapePath({ name: 'Connector', parent: g, frame: new Rectangle(x + d / 2 - 1, y + d, 2, 2 * pitch - d), style: { fills: Array.of(solid(colourRef(p, m, 'haze-fill'))), borders: [] } });
  items.forEach((it, i) => {
    const s = i === 0 ? 'complete' : i === 2 ? 'upcoming' : st, f = i === 1 ? fam : s === 'complete' ? 'signal' : 'content', my = y + i * pitch, sig = f === 'signal' ? SEED.stateFamilies.signalInk[s] : null;
    if (f === 'dipped') { const P = inShell(g, p, m, 'dipped', x, my, d, d, d / 2); if (tint3(id, s, f)) selectedTint(g, p, m, x, my + P.dy, d, d, d / 2); new ShapePath({ name: 'Mark', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + d / 2 - 4, my + d / 2 - 4 + P.dy, 8, 8), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: [] } }); }
    else { const R = materialPlate(g, 'Resin', p, m, x, my, d, d); R.name = 'Marker / Resin'; rounded(R.layers[0], d / 2); if (raised && s === 'complete') faceLayer(g, p, m, SEED.control.states.hover.face, x, my, d, d, d / 2); }
    if (sig) { const gl = s === 'complete' ? GLYPH.check : GLYPH.alert, gs = 12; gl(g, x + d / 2 - gs / 2, my + d / 2 - gs / 2, gs, col(p, m, sig + '-ink')); }
    if (s === 'upcoming') new ShapePath({ name: 'Mark', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + d / 2 - 4, my + d / 2 - 4, 8, 8), style: { fills: [], borders: Array.of({ color: colourRef(p, m, 'outline'), thickness: 1.5, position: 'Inside', fillType: 'Color' }) } });
    lbl(g, it[0], m, x + d + F.gap, my + 1, 150, { name: 'Event', color: (s === 'upcoming' ? MU(p, m) : TX(p, m)).sketch, weight: f === 'dipped' ? 800 : 600 });
    cpt(g, s === 'error' ? 'Blocked: assets missing' : it[1], m, x + d + F.gap, my + 24, 160, { name: 'When', color: (sig === 'danger' ? col(p, m, 'danger-ink') : MU(p, m)).sketch });
  });
}
function timelineCell(g, id, st, fam, p, m, x, y) {
  timelineItems(g, p, m, id, st, fam, x, y, false);
  if (st === 'complete' && g.parent && g.parent.name !== 'measure') { // 21A: the completed items raised, beside today's, for Meridian's word at batch 8
    const R = new Group({ name: 'Raised (21A) / timeline / complete', parent: g.parent });
    cpt(R, 'Raised (21A)', m, x + 200, y - 22, 160, { name: 'Head', color: MU(p, m).sketch, weight: 700 });
    timelineItems(R, p, m, id, st, fam, x + 200, y, true); R.adjustToFit();
  }
}
function accordionCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 320, hw = W - 2 * N, open = st === 'expanded', h1 = open ? 116 : 56;
  resinPanel(g, p, m, x, y, W, 2 * N + h1 + F.beside + 56, 'Accordion / Resin', FR());
  Array.of('Shipping', 'Returns').forEach((t, i) => {
    const ry = y + N + (i ? h1 + F.beside : 0), rh = i ? 56 : h1, subj = i === 0, part = new Group({ name: 'Item / ' + t, parent: g });
    hazePlate(part, p, m, subj ? famMat(fam) : 'Haze', x + N, ry, hw, rh, 'Item / Haze', IR());
    if (subj && fam === 'focus') focusRing(part, p, m, x + N, ry, hw, rh, IR());
    lbl(part, t, m, x + N + F.textEdge, ry + 17.5, hw - 2 * F.textEdge - 34, { name: 'Header', color: TX(p, m).sketch, weight: 700 });
    const ch = subj && open ? GLYPH.chevron : GLYPH.chevronRight; ch(part, x + N + hw - F.edge - 18, ry + 19, 18, MU(p, m));
    if (subj && open) cpt(part, 'Orders ship within two working days, tracked to your door.', m, x + N + F.textEdge, ry + 56, hw - 2 * F.textEdge, { name: 'Panel', color: MU(p, m).sketch }, 40);
    dimPart(part, subj && fam === 'quiet');
  });
}
function collapseCell(g, id, st, fam, p, m, x, y) {
  const open = st !== 'collapsed';
  ctl(g, p, m, 'neutral', 'default', x, y, open ? 'Hide details' : 'Show details', { h: 44, name: 'Trigger' });
  if (!open) return;
  const half = st === 'transitioning', cg = half ? clipGroup(g, 'Reveal', new Rectangle(x, y + 60, 300, 30), 0) : g;
  if (half) cg.layers[0].style.fills = Array.of(solid('#FFFFFF00'));
  bdy(cg, 'Delivered on 12 December.', m, x, y + 60, 300, 24, { name: 'Content', color: TX(p, m).sketch });
  bdy(cg, 'Signed for by reception.', m, x, y + 86, 300, 24, { name: 'Content', color: MU(p, m).sketch });
  if (half) b4Move(g, p, m, x, y + 100, 'A movement: drawn part-way open, then settled');
}
function spoilerCell(g, id, st, fam, p, m, x, y) {
  const open = st === 'expanded', lines = Array.of('The launch moved to Friday so the', 'copy can be checked once more and', 'the assets exported at every size.', 'Ana signs it off on Thursday.');
  const n = open ? 4 : 3;
  for (let i = 0; i < n; i++) { const t = bdy(g, lines[i], m, x, y + i * 26, 300, 24, { name: 'Line', color: TX(p, m).sketch }); if (!open && i === 2) t.style.opacity = 0.18; if (!open && i === 1) t.style.opacity = 0.6; }
  lbl(g, open ? 'Show less' : 'Show more', m, x, y + n * 26 + 8, 120, { name: 'Toggle', color: col(p, m, 'primary').sketch, weight: 700 });
  if (!open) cpt(g, 'The fade is 24 deep, drawn from the ground it sits on', m, x, y + n * 26 + 40, 340, { name: 'Note', color: MU(p, m).sketch });
}
function carouselCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 352, sh = 176, sx = x + N, sy = y + N, sw = W - 2 * N, single = st === 'single-slide';
  frostPanel(g, p, m, x, y, W, sh + 2 * N, 'Carousel / Frost', FR());
  if (st === 'scrolling') { readingFill(g, p, m, sx, sy, 208, sh); readingFill(g, p, m, sx + 208 + F.beside, sy, sw - 208 - F.beside, sh);
    lbl(g, 'Atlas launch', m, sx + F.textEdge, sy + 60, 160, { name: 'Slide title', color: TX(p, m).sketch, weight: 700 }); lbl(g, 'Orbit', m, sx + 224 + F.textEdge, sy + 60, 60, { name: 'Slide title', color: TX(p, m).sketch, weight: 700 });
    cpt(g, 'Between slides 1 and 2', m, x, y + sh + 2 * N + 10, 300, { name: 'Note', color: MU(p, m).sketch }); return; }
  readingFill(g, p, m, sx, sy, sw, sh);
  const k = st === 'at-end' ? 2 : 0;
  lbl(g, single ? 'Atlas launch' : Array.of('Atlas launch', 'Orbit', 'Nova')[k], m, sx, sy + 56, sw, { name: 'Slide title', align: 'center', color: TX(p, m).sketch, weight: 700 });
  cpt(g, single ? 'One slide: no controls' : 'Slide ' + (k + 1) + ' of 3', m, sx, sy + 82, sw, { name: 'Slide body', align: 'center', color: MU(p, m).sketch });
  if (single) return;
  Array.of(0, 1).forEach((side) => { const off = (side === 0 && k === 0) || (side === 1 && k === 2), part = new Group({ name: side ? 'Next' : 'Previous', parent: g });
    ctl(part, p, m, 'neutral', 'default', side ? sx + sw - N - ICTL() : sx + N, sy + (sh - ICTL()) / 2, null, { h: ICTL(), w: ICTL(), icon: side ? GLYPH.chevronRight : GLYPH.chevronLeft, iconSize: 18, name: 'Control' }); dimPart(part, off); });
  for (let i = 0; i < 3; i++) new ShapePath({ name: 'Mark', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(sx + sw / 2 - 28 + i * 24, sy + sh - 16 - 8, 8, 8), style: { fills: Array.of(solid(i === k ? colourRef(p, m, 'primary') : hexA(col(p, m, 'muted').rgb, 0.4))), borders: [] } });
}
function statCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 280, hh = 112, hx = x + N, hy = y + N, T = F.textEdge, kpi = id === 'kpi-tile', card = id === 'stat-card';
  const sig = fam === 'signal' ? SEED.stateFamilies.signalInk[st] : null, c0 = glintCentre(SEED.skeleton, SEED.skeleton.glint.frames[1]);
  if (kpi) { resinPanel(g, p, m, x, y, W, hh + 2 * N, 'KPI tile / Resin', FR()); hazePlate(g, p, m, famMat(fam), hx, hy, W - 2 * N, hh, 'KPI tile / Haze', IR()); }
  else { frostPanel(g, p, m, x, y, W, hh + 2 * N, (card ? 'Stat card' : 'Statistic') + ' / Frost', FR()); readingFill(g, p, m, hx, hy, W - 2 * N, hh); }
  cpt(g, kpi ? 'Conversion' : card ? 'Active users' : 'Revenue', m, hx + T, hy + 16, 160, { name: 'Label', color: MU(p, m).sketch, weight: 600 });
  if (st === 'loading') { skeletonBone(g, p, m, hx + T, hy + 44, 120, 22, 11, hx, W, c0); skeletonBone(g, p, m, hx + T, hy + 78, 160, 12, 6, hx, W, c0); return; }
  tstyle(g, st === 'empty' ? '—' : kpi ? '3.8%' : card ? '2,418' : '€48.2k', m, 'title', hx + T, hy + 40, 200, 29, { name: 'Figure', color: TX(p, m).sketch, weight: 700 });
  if (sig) { const ink = col(p, m, sig + '-ink'); trendGlyph(g, p, m, sig === 'success' ? 'up' : 'down', hx + T + IPAD(16), hy + 78, 16, ink); cpt(g, (sig === 'success' ? '+12%' : '−8%') + ' this quarter', m, hx + T + IBOX(16) + SPF().gap, hy + 77, 180, { name: 'Change', color: ink.sketch, weight: 700 }); return; }
  if (kpi) { if (fam === 'convex') GLYPH.check(g, hx + T + IPAD(16), hy + 78, 16, col(p, m, 'success-ink')); cpt(g, 'Target 3.5%', m, hx + T + (fam === 'convex' ? IBOX(16) + SPF().gap : 0), hy + 77, 180, { name: 'Target', color: MU(p, m).sketch }); return; }
  cpt(g, st === 'empty' ? 'No data yet' : card ? '+4.2% on last week' : 'This quarter', m, hx + T, hy + 77, 200, { name: 'Note line', color: MU(p, m).sketch });
}
function mono(t) { t.style.fontFamily = 'Menlo'; return t; }
function codeCell(g, id, st, fam, p, m, x, y) {
  const ink = TX(p, m);
  if (st === 'inline') {
    bdy(g, 'Run', m, x, y + 2, 40, 24, { name: 'Prose', color: ink.sketch });
    rounded(new ShapePath({ name: 'Code', parent: g, frame: new Rectangle(x + 40, y, 100, 28), style: { fills: Array.of(solid(colourRef(p, m, 'canvas'))), borders: Array.of({ color: colourRef(p, m, 'edge'), thickness: 1, position: 'Inside', fillType: 'Color' }) } }), 14);
    mono(cpt(g, 'pnpm build', m, x + 40, y + 5, 100, { name: 'Code text', align: 'center', color: ink.sketch }));
    bdy(g, 'to ship it.', m, x + 148, y + 2, 120, 24, { name: 'Prose', color: ink.sketch });
    return;
  }
  const W = 336, H = 112, copy = st === 'with-copy';
  rounded(new ShapePath({ name: 'Code block', parent: g, frame: new Rectangle(x, y, W, H), style: { fills: Array.of(solid(colourRef(p, m, 'canvas'))), borders: Array.of({ color: colourRef(p, m, 'edge'), thickness: 1, position: 'Inside', fillType: 'Color' }) } }), SEED.shape.radius);
  Array.of('import { Button }', '  from "@prismata/react";', '<Button>Ship</Button>').forEach((l, i) => mono(cpt(g, l, m, x + 24, y + 20 + i * 24, W - 48 - (copy ? ICTL() + 12 : 0), { name: 'Code line', color: (i === 1 ? MU(p, m) : ink).sketch })));
  if (copy) ctl(g, p, m, 'quiet', 'default', x + W - 16 - ICTL(), y + 16, null, { h: ICTL(), w: ICTL(), icon: GLYPH.copy, iconSize: 16, name: 'Copy' });
  cpt(g, 'Canvas fill, edge rim, never feathered', m, x, y + H + 10, 300, { name: 'Note', color: MU(p, m).sketch });
}
function kbdCap(g, p, m, x, y, s, w) {
  rounded(new ShapePath({ name: 'Lower rim', parent: g, frame: new Rectangle(x, y + 2, w, 36), style: { fills: Array.of(solid(colourRef(p, m, 'rim'))), borders: [] } }), 8);
  frostPanel(g, p, m, x, y, w, 36, 'Key cap / Frost', 8);
  cpt(g, s, m, x, y + 9, w, { name: 'Key', align: 'center', color: TX(p, m).sketch, weight: 800 });
}
function kbdCell(g, id, st, fam, p, m, x, y) {
  bdy(g, 'Press', m, x, y + 6, 50, 24, { name: 'Prose', color: TX(p, m).sketch });
  kbdCap(g, p, m, x + 52, y, '⌘', 36); kbdCap(g, p, m, x + 96, y, 'K', 36);
  bdy(g, 'to search', m, x + 142, y + 6, 100, 24, { name: 'Prose', color: TX(p, m).sketch });
}
function themeIconCell(g, id, st, fam, p, m, x, y) {
  rounded(new ShapePath({ name: 'Theme icon', parent: g, frame: new Rectangle(x, y, 48, 48), style: { fills: Array.of(solid(colourRef(p, m, 'primary-soft'))), borders: [] } }), 14);
  GLYPH.square(g, x + 12, y + 12, 24, col(p, m, 'on-primary-soft'));
  new ShapePath({ name: 'Theme icon', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + 72, y, 48, 48), style: { fills: Array.of(solid(colourRef(p, m, 'surface-alt'))), borders: [] } });
  GLYPH.ring(g, x + 84, y + 12, 24, TX(p, m));
  cpt(g, 'A 24pt glyph on primary-soft or surface-alt', m, x, y + 60, 300, { name: 'Note', color: MU(p, m).sketch });
}
// Bubbles: incoming Haze, own in the primary-soft pair; 6pt on the speaker's top corner.
function bubble(g, p, m, own, x, y, w, s, rs) {
  const h = 56, sh = own ? new ShapePath({ name: 'Bubble / own', parent: g, frame: new Rectangle(x, y, w, h), style: { fills: Array.of(solid(colourRef(p, m, 'primary-soft'))), borders: [] } }) : hazePlate(g, p, m, 'Haze', x, y, w, h, 'Bubble / Haze').layers[0];
  perCorner(sh, rs || (own ? Array.of(22, 6, 22, 22) : Array.of(6, 22, 22, 22)));
  bdy(g, s, m, x + 24, y + 16, w - 48, 24, { name: 'Message', color: (own ? col(p, m, 'on-primary-soft') : TX(p, m)).sketch });
}
function bubbleCell(g, id, st, fam, p, m, x, y) {
  const N = SPF().nest, W = 320, own = st !== 'incoming' && st !== 'grouped', grouped = st === 'grouped', foot = st === 'pending' || st === 'failed';
  const H = 2 * N + 56 + (grouped ? SPF().beside + 56 : 0) + (foot ? 26 : 0);
  resinPanel(g, p, m, x, y, W, H, 'Thread / Resin', FR());
  if (own) bubble(g, p, m, true, x + W - N - 176, y + N, 176, 'On my way now');
  else bubble(g, p, m, false, x + N, y + N, 176, 'See you at 3?', grouped ? Array.of(6, 22, 22, 6) : null);
  if (grouped) bubble(g, p, m, false, x + N, y + N + 56 + SPF().beside, 176, 'Room 2, by the lift', Array.of(6, 22, 22, 22));
  if (st === 'pending') { const PR = SEED.control.states.loading.progress, k = 12 / PR.size; progressRing(g, p, m, PR, x + W - N - 92, y + N + 64, null, PR.frames[0], k, true); cpt(g, 'Sending…', m, x + W - N - 64, y + N + 62, 64, { name: 'Delivery', color: MU(p, m).sketch }); }
  if (st === 'failed') { GLYPH.alert(g, x + W - N - 170, y + N + 62, 14, col(p, m, 'danger-ink')); cpt(g, 'Not sent · Tap to retry', m, x + W - N - 140, y + N + 62, 140, { name: 'Delivery', color: col(p, m, 'danger-ink').sketch, weight: 700 }); }
}
function captionCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 320, ih = 168, below = st === 'visible', H = 2 * N + ih + (below ? 34 : 0);
  frostPanel(g, p, m, x, y, W, H, 'Media frame / Frost', FR());
  imageRect(g, p, m, 'Image', x + N, y + N, W - 2 * N, ih, IR());
  if (below) cpt(g, 'Lisbon at dusk, from the Graça viewpoint', m, x + F.textEdge, y + N + ih + 8, W - 2 * F.textEdge, { name: 'Caption', color: MU(p, m).sketch });
  if (st === 'overlaid') { hazePlate(g, p, m, 'Stone', x + N + 12, y + N + ih - 12 - 56, W - 2 * N - 24, 56, 'Caption backing / Stone', IR() - 6); lbl(g, 'Lisbon at dusk', m, x + N + 12 + F.textEdge, y + N + ih - 12 - 56 + 17.5, W - 2 * N - 24 - 2 * F.textEdge, { name: 'Caption', color: TX(p, m).sketch, weight: 700 }); }
}
function calendarCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 372, c = 44, fx = x + N, fy = y + N + ICTL() + N, fw = W - 2 * N, fh = 148, ink = TX(p, m);
  frostPanel(g, p, m, x, y, W, fy - y + fh + N, 'Calendar / Frost', FR());
  lbl(g, 'December 2026', m, x + F.textEdge, y + N + 11.5, 160, { name: 'Month', color: ink.sketch, weight: 700 });
  ctl(g, p, m, 'quiet', 'default', x + W - N - ICTL() - F.beside - ICTL(), y + N, null, { h: ICTL(), w: ICTL(), icon: GLYPH.chevronLeft, iconSize: 18, name: 'Previous month' });
  ctl(g, p, m, 'quiet', 'default', x + W - N - ICTL(), y + N, null, { h: ICTL(), w: ICTL(), icon: GLYPH.chevronRight, iconSize: 18, name: 'Next month' });
  readingFill(g, p, m, fx, fy, fw, fh);
  const cx = (k) => fx + 16 + k * c, ry = (r) => fy + 42 + r * 44;
  Array.of('M', 'T', 'W', 'T', 'F', 'S', 'S').forEach((d, k) => cpt(g, d, m, cx(k), fy + 16, c, { name: 'Weekday', align: 'center', color: MU(p, m).sketch, weight: 700 }));
  if (st === 'in-range') { dippedPatch(g, p, m, cx(0), ry(1), 5 * c, c, c / 2); selectedTint(g, p, m, cx(0), ry(1), 5 * c, c, c / 2); }
  if (st === 'selected') { dippedPatch(g, p, m, cx(2), ry(1), c, c, c / 2); selectedTint(g, p, m, cx(2), ry(1), c, c, c / 2); }
  if (st === 'today') rounded(new ShapePath({ name: 'Today ring', parent: g, frame: new Rectangle(cx(2), ry(0), c, c), style: { fills: [], borders: Array.of({ color: colourRef(p, m, 'info-ink'), thickness: 1.5, position: 'Inside', fillType: 'Color' }) } }), c / 2);
  if (fam === 'focus') focusRing(g, p, m, cx(2), ry(1), c, c, c / 2);
  const past = new Group({ name: 'Part / past days', parent: g });
  for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) {
    const day = 7 + r * 7 + k, on = (st === 'selected' && day === 16) || (st === 'in-range' && day >= 14 && day <= 18), host = st === 'disabled' && day < 9 ? past : g;
    lbl(host, String(day), m, cx(k), ry(r) + 11.5, c, { name: 'Day', align: 'center', color: (on ? col(p, m, BP().markInk) : ink).sketch, weight: on ? 800 : 600 });
  }
  dimPart(past, st === 'disabled');
}
function dataViewCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 336, iw = (W - 2 * N - F.beside) / 2, ih = 88, empty = st === 'empty', c0 = glintCentre(SEED.skeleton, SEED.skeleton.glint.frames[1]);
  const H = 2 * N + (empty ? ih : 2 * ih + F.beside);
  resinPanel(g, p, m, x, y, W, H, 'Data view / Resin', FR());
  if (empty) { hazePlate(g, p, m, 'Haze', x + N, y + N, W - 2 * N, ih, 'Item / Haze', IR()); lbl(g, 'Nothing to show', m, x + N, y + N + 17, W - 2 * N, { name: 'Empty title', align: 'center', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Try another filter', m, x + N, y + N + 43, W - 2 * N, { name: 'Empty body', align: 'center', color: MU(p, m).sketch }); return; }
  Array.of('Atlas', 'Orbit', 'Nova', 'Pulse').forEach((t, i) => {
    const ix = x + N + (i % 2) * (iw + F.beside), iy = y + N + Math.floor(i / 2) * (ih + F.beside);
    hazePlate(g, p, m, 'Haze', ix, iy, iw, ih, 'Item / Haze', IR());
    if (i === 0 && fam === 'focus') focusRing(g, p, m, ix, iy, iw, ih, IR());
    if (st === 'loading') { skeletonBone(g, p, m, ix + 24, iy + 20, 80, 14, 7, x, W, c0); skeletonBone(g, p, m, ix + 24, iy + 48, 64, 12, 6, x, W, c0); return; }
    lbl(g, t, m, ix + F.textEdge, iy + 16, iw - 2 * F.textEdge, { name: 'Item title', color: TX(p, m).sketch, weight: 700 });
    cpt(g, 'Updated today', m, ix + F.textEdge, iy + 42, iw - 2 * F.textEdge, { name: 'Item body', color: MU(p, m).sketch });
  });
}
function imageListCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, iw = 152, ih = 128, W = 2 * N + 2 * iw + F.beside;
  frostPanel(g, p, m, x, y, W, ih + 2 * N, 'Image list / Frost', FR());
  Array.of('Lisbon', 'Porto').forEach((t, i) => {
    const ix = x + N + i * (iw + F.beside), iy = y + N;
    imageRect(g, p, m, 'Image', ix, iy, iw, ih, IR());
    const bar0 = readingFill(g, p, m, ix, iy + ih - 56, iw, 56); perCorner(bar0.layers[0], Array.of(0, 0, IR(), IR()));
    lbl(g, t, m, ix + F.textEdge, iy + ih - 56 + 17.5, iw - 2 * F.textEdge, { name: 'Image caption', color: TX(p, m).sketch, weight: 700 });
    if (i === 0 && fam === 'focus') focusRing(g, p, m, ix, iy, iw, ih, IR());
  });
}
function orgChartCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 320, nw = 136, nh = 56, folded = st === 'collapsed', rimC = colourRef(p, m, 'rim');
  const H = folded ? 2 * N + nh : 2 * N + 2 * nh + 32;
  resinPanel(g, p, m, x, y, W, H, 'Organisation chart / Resin', FR());
  const node = (t, nx, ny, subj) => { const sel = subj && tint3(id, st, fam); hazePlate(g, p, m, subj && fam === 'dipped' ? 'Haze dipped' : 'Haze', nx, ny, nw, nh, 'Node / Haze', IR()); if (sel) selectedTint(g, p, m, nx, ny, nw, nh, IR());
    lbl(g, t, m, nx, ny + 17.5, nw, { name: 'Node name', align: 'center', color: (sel ? col(p, m, BP().markInk) : TX(p, m)).sketch, weight: sel ? 800 : 700 }); };
  const rx = x + (W - nw) / 2;
  node(folded ? 'Ana  · +2' : 'Ana', rx, y + N, false);
  if (fam === 'focus') focusRing(g, p, m, rx, y + N, nw, nh, IR());
  if (folded) return;
  const c1 = x + N + nw / 2, c2 = x + W - N - nw / 2, my = y + N + nh + 16, cy = y + N + nh + 32;
  const ln = (lx, ly, lw, lh) => new ShapePath({ name: 'Connector', parent: g, frame: new Rectangle(lx, ly, lw, lh), style: { fills: Array.of(solid(rimC)), borders: [] } });
  ln(x + W / 2 - 0.75, y + N + nh, 1.5, 16.75); ln(c1 - 0.75, my, c2 - c1 + 1.5, 1.5); ln(c1 - 0.75, my, 1.5, 16); ln(c2 - 0.75, my, 1.5, 16);
  node('Rui', x + N, cy, true); node('Joana', x + W - N - nw, cy, false);
}
function rollingCell(g, id, st, fam, p, m, x, y) {
  tstyle(g, st === 'changing' ? '1,285' : '1,284', m, 'display', x, y, 200, 36, { name: 'Figure', color: TX(p, m).sketch, weight: 700 });
  cpt(g, 'Orders today', m, x, y + 42, 200, { name: 'Label', color: MU(p, m).sketch });
  if (st === 'changing') b4Move(g, p, m, x, y + 70, 'A movement: drawn settled; tabular figures keep the width');
}
function imageCompareCell(g, id, st, fam, p, m, x, y) {
  const W = 320, H = 180, half = W / 2, hw = 76;
  imageRect(g, p, m, 'Image / before', x, y, half, H, Array.of(FR(), 0, 0, FR()));
  imageRect(g, p, m, 'Image / after', x + half, y, half, H, Array.of(0, FR(), FR(), 0), true);
  new ShapePath({ name: 'Divider', parent: g, frame: new Rectangle(x + half - 1, y, 2, H), style: { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: [] } });
  const hx = x + half - hw / 2, hy = y + (H - 44) / 2, P = inShell(g, p, m, fam === 'dipped' ? 'dipped' : 'rest', hx, hy, hw, 44, 22);
  if (fam === 'focus') focusRing(g, p, m, hx, hy, hw, 44, 22);
  GLYPH.chevronLeft(g, hx + 16, hy + 16 + P.dy, 12, TX(p, m)); GLYPH.chevronRight(g, hx + hw - 16 - 12, hy + 16 + P.dy, 12, TX(p, m));
  cpt(g, 'Before', m, x, y + H + 8, 120, { name: 'Side', color: MU(p, m).sketch, weight: 600 }); cpt(g, 'After', m, x + W - 120, y + H + 8, 120, { name: 'Side', align: 'right', color: MU(p, m).sketch, weight: 600 });
}
function marqueeCell(g, id, st, fam, p, m, x, y) {
  const names = Array.of('Atlas', 'Orbit', 'Nova', 'Pulse', 'Vega'), op = Array.of(0.25, 1, 1, 1, 0.25);
  names.forEach((t, i) => { const l = lbl(g, t, m, x + i * 64, y + 11.5, 56, { name: 'Item', color: TX(p, m).sketch, weight: 700 }); l.style.opacity = op[i]; });
  const bx = x + 5 * 64 + 8;
  const pc = ICTL(), po = (pc - 44) / 2;
  if (fam === 'dipped') { const P = inShell(g, p, m, 'dipped', bx, y - po, pc, pc, pc / 2); pauseGlyph(g, bx + po + 13, y + 13 + P.dy, 18, TX(p, m)); } // IC-1: the pause icon, about the old bars' centre
  else ctl(g, p, m, 'neutral', 'default', bx, y - po, null, { h: pc, w: pc, icon: playGlyph, iconSize: 18, name: 'Play' }); // IC-1.1: play, where a chevron stood in
  cpt(g, st === 'playing' ? 'Playing: the pause control is held down' : 'Paused', m, x, y + 58, 300, { name: 'Note', color: MU(p, m).sketch });
}
function overlayBadgeCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), W = 288, H = 88 + (IWELL(20) - 20) / 2; // R-67: the grown badge keeps 16pt to the row's edge
  resinPanel(g, p, m, x, y, W, H, 'Host row / Resin', FR());
  avatarDisc(g, p, m, x + 16, y + 20, 48, 'initials');
  lbl(g, 'Ana Silva', m, x + 16 + 48 + F.gap, y + 33.5, 160, { name: 'Name', color: TX(p, m).sketch, weight: 700 });
  const bx = x + 16 + 48 - 14, by = y + 20 + 48 - 16;
  const ob = IWELL(20), oo = (ob - 20) / 2;
  if (st === 'hidden') { dashedBox(g, p, m, 'Where it would be', bx - oo, by - oo, ob, ob, ob / 2); return; }
  hazePlate(g, p, m, 'Haze', bx - oo, by - oo, ob, ob, 'Overlay badge / Haze', ob / 2);
  GLYPH.check(g, bx + 4, by + 4, 12, col(p, m, 'primary'));
}
function navTreeCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 280, rh = 44, ind = G3().treeIndent, rows = Array.of(Array.of('Docs', 0, true), Array.of('Guides', 1), Array.of('API', 1), Array.of('Blog', 0)), H = 2 * N + rows.length * (rh + F.beside) - F.beside;
  resinPanel(g, p, m, x, y, W, H, 'Navigation tree / Resin', FR());
  rows.forEach((r, i) => {
    const rx = x + N + r[1] * ind, ry = y + N + i * (rh + F.beside), rw = W - 2 * N - r[1] * ind, subj = i === 1, cur = subj && st === 'current';
    hazePlate(g, p, m, cur ? 'Haze dipped' : subj && fam === 'convex' ? 'Haze raised' : 'Haze', rx, ry, rw, rh, 'Row / Haze', rh / 2);
    if (cur) selectedTint(g, p, m, rx, ry, rw, rh, rh / 2);
    if (subj && fam === 'focus') focusRing(g, p, m, rx, ry, rw, rh, rh / 2);
    let lead = F.textEdge;
    if (r[2]) { if (st === 'expanded') dippedPatch(g, p, m, rx + 8, ry + 8, 28, 28, 14); GLYPH.chevron(g, rx + 16, ry + 16, 12, TX(p, m)); lead = 16 + 12 + F.gap; }
    lbl(g, r[0], m, rx + lead, ry + 11.5, rw - lead - F.textEdge, { name: 'Label', color: (cur ? col(p, m, BP().markInk) : TX(p, m)).sketch, weight: cur ? 800 : 600 });
  });
}
function trendCell(g, id, st, fam, p, m, x, y) {
  const sig = SEED.stateFamilies.signalInk[st], ink = sig === 'none' ? MU(p, m) : col(p, m, sig + '-ink');
  tstyle(g, '€48.2k', m, 'title', x, y, 110, 29, { name: 'Figure', color: TX(p, m).sketch, weight: 700 });
  trendGlyph(g, p, m, st, x + 112, y + 6, 18, ink);
  lbl(g, st === 'up' ? '+12%' : st === 'down' ? '−8%' : '0%', m, x + 136, y + 4, 80, { name: 'Change', color: ink.sketch, weight: 700 });
}
function deltaBadgeCell(g, id, st, fam, p, m, x, y) {
  const sig = SEED.stateFamilies.signalInk[st], none = sig === 'none', ink = none ? MU(p, m) : col(p, m, sig + '-ink'), s = st === 'positive' ? '+4.2%' : st === 'negative' ? '−3.1%' : '0.0%', h = 36, w = 2 + 8 + 12 + 8 + Math.round(s.length * 7.6) + 12;
  frostPanel(g, p, m, x, y, w, h, 'Delta / Frost', h / 2);
  hazePlate(g, p, m, 'Haze raised', x + 2, y + 2, w - 4, h - 4, 'Delta / Haze', (h - 4) / 2);
  trendGlyph(g, p, m, none ? 'flat' : sig === 'success' ? 'up' : 'down', x + 10, y + 12, 12, ink);
  cpt(g, s, m, x + 30, y + 9, w - 30, { name: 'Delta', color: ink.sketch, weight: 800 });
}
const DATA_DRAW = { card: cardCell, table: tableCell, 'data-table': tableCell, list: listCell, 'description-list': descriptionCell, avatar: avatarCell, 'avatar-group': avatarGroupCell, badge: badgeCell, 'status-badge': statusBadgeCell, indicator: indicatorCell, image: imageCell, timeline: timelineCell, accordion: accordionCell, collapse: collapseCell, spoiler: spoilerCell, carousel: carouselCell, statistic: statCell, code: codeCell, kbd: kbdCell, 'theme-icon': themeIconCell, 'authored-bubble': bubbleCell, caption: captionCell, calendar: calendarCell, 'data-view': dataViewCell, 'image-list': imageListCell, 'organization-chart': orgChartCell, 'rolling-number': rollingCell, 'image-compare': imageCompareCell, marquee: marqueeCell, 'overlay-badge': overlayBadgeCell, 'navigation-tree': navTreeCell, 'resizable-table': tableCell, 'stat-card': statCell, 'kpi-tile': statCell, 'trend-indicator': trendCell, 'delta-badge': deltaBadgeCell };

// Typography: no material of its own except the blockquote's and code block's Haze and the highlight's fill.
function typeNote(g, p, m, x, y, s) { return cpt(g, s, m, x, y, 360, { name: 'Note', color: MU(p, m).sketch }); }
function titleCell(g, id, st, fam, p, m, x, y) { tstyle(g, 'Quarterly report', m, 'title', x, y, 320, 29, { name: 'Title', color: TX(p, m).sketch, weight: 700 }); typeNote(g, p, m, x, y + 40, 'Title: 24, leading 1.2, tracking −0.04em'); }
function textCell(g, id, st, fam, p, m, x, y) {
  const ink = (st === 'muted' ? MU(p, m) : TX(p, m)).sketch, s1 = 'Revenue grew across every region,', s2 = 'led by the new Lisbon studio.';
  if (st === 'truncated') { bdy(g, 'Revenue grew across every region, led…', m, x, y, 320, 24, { name: 'Text', color: ink }); return typeNote(g, p, m, x, y + 34, 'One line, cut with an ellipsis'); }
  bdy(g, s1, m, x, y, 320, 24, { name: 'Text', color: ink });
  bdy(g, st === 'clamped' ? 'led by the new Lisbon studio, which…' : s2, m, x, y + 24, 320, 24, { name: 'Text', color: ink });
  if (st === 'underlined') new ShapePath({ name: 'Underline', parent: g, frame: new Rectangle(x, y + 44, 214, 1.5), style: { fills: Array.of(solid(TX(p, m).sketch)), borders: [] } });
  if (st === 'struck-through') new ShapePath({ name: 'Strike', parent: g, frame: new Rectangle(x, y + 36, 214, 1.5), style: { fills: Array.of(solid(TX(p, m).sketch)), borders: [] } });
  if (st === 'clamped') typeNote(g, p, m, x, y + 58, 'Clamped at two lines');
}
function blockquoteCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 336, hh = st === 'attributed' ? 112 : 88;
  frostPanel(g, p, m, x, y, W, hh + 2 * N, 'Blockquote / Frost', FR());
  readingFill(g, p, m, x + N, y + N, W - 2 * N, hh);
  rounded(new ShapePath({ name: 'Mark / leading rule', parent: g, frame: new Rectangle(x + N + 16, y + N + 16, 3, hh - 32), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: [] } }), 1.5);
  bdy(g, '“Ship it when the copy', m, x + N + 35, y + N + 16, W - 2 * N - 59, 24, { name: 'Quote', color: TX(p, m).sketch });
  bdy(g, 'reads well out loud.”', m, x + N + 35, y + N + 40, W - 2 * N - 59, 24, { name: 'Quote', color: TX(p, m).sketch });
  if (st === 'attributed') cpt(g, '— Ana Silva, design lead', m, x + N + 35, y + N + 74, W - 2 * N - 59, { name: 'Cite', color: MU(p, m).sketch, weight: 600 });
}
function markCell(g, id, st, fam, p, m, x, y) {
  rounded(new ShapePath({ name: 'Mark fill', parent: g, frame: new Rectangle(x + 70, y + 1, 112, 22), style: { fills: Array.of(solid(colourRef(p, m, 'primary-soft'))), borders: [] } }), 4);
  bdy(g, 'Ship the', m, x, y, 70, 24, { name: 'Text', color: TX(p, m).sketch });
  bdy(g, 'release notes', m, x + 73, y, 110, 24, { name: 'Marked', color: col(p, m, 'on-primary-soft').sketch });
  bdy(g, 'today.', m, x + 186, y, 80, 24, { name: 'Text', color: TX(p, m).sketch });
}
function proseCell(g, id, st, fam, p, m, x, y) {
  tstyle(g, 'Release notes', m, 'heading', x, y, 320, 26, { name: 'Heading', color: TX(p, m).sketch, weight: 700 });
  Array.of('This release brings the new card and', 'table materials to every palette.').forEach((l, i) => bdy(g, l, m, x, y + 40 + i * 29, 320, 24, { name: 'Paragraph', color: TX(p, m).sketch }));
  Array.of('Cards keep their Haze in a frame', 'Tables gain a header band').forEach((l, i) => { dot(g, p, m, 'Bullet', x + 4, y + 108 + i * 29 + 9, 6, 'muted'); bdy(g, l, m, x + 22, y + 108 + i * 29, 300, 24, { name: 'Item', color: TX(p, m).sketch }); });
  typeNote(g, p, m, x, y + 172, 'Leading 1.8 in prose; spacing on the 4pt rhythm');
}
function highlightCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 320;
  resinPanel(g, p, m, x, y, W, 88, 'Results / Resin', FR());
  const H = hazePlate(g, p, m, 'Haze', x + N + 24 + 74, y + 33, 56, 22, 'Highlight', 4); H.layers[0].name = 'Highlight fill';
  bdy(g, 'Quarterly', m, x + N + 24, y + 32, 74, 24, { name: 'Result', color: TX(p, m).sketch });
  bdy(g, 'report', m, x + N + 24 + 76, y + 32, 56, 24, { name: 'Match', color: TX(p, m).sketch });
  bdy(g, 'for Q3', m, x + N + 24 + 136, y + 32, 80, 24, { name: 'Result', color: TX(p, m).sketch });
  typeNote(g, p, m, x, y + 100, 'The Haze hugs the matched run');
}
function numberCell(g, id, st, fam, p, m, x, y) { tstyle(g, '€1,284,500.00', m, 'heading', x, y, 300, 26, { name: 'Figure', color: TX(p, m).sketch, weight: 700 }); typeNote(g, p, m, x, y + 36, 'Tabular figures; pt-PT gives 1 284 500,00 €'); }
function displayCell(g, id, st, fam, p, m, x, y) { tstyle(g, 'Ship it Friday', m, 'display', x, y, 340, 36, { name: 'Display', color: TX(p, m).sketch, weight: 700 }); typeNote(g, p, m, x, y + 46, 'Display: 32, the tightest tracking'); }
function headingCell(g, id, st, fam, p, m, x, y) {
  tstyle(g, 'Heading 1', m, 'title', x, y, 300, 29, { name: 'H1', color: TX(p, m).sketch, weight: 700 });
  tstyle(g, 'Heading 2', m, 'heading', x, y + 40, 300, 26, { name: 'H2', color: TX(p, m).sketch, weight: 700 });
  tstyle(g, 'Heading 3', m, 'subheading', x, y + 76, 300, 25, { name: 'H3', color: TX(p, m).sketch, weight: 700 });
}
function leadCell(g, id, st, fam, p, m, x, y) { Array.of('Prismata gives every surface a material', 'and every state a family.').forEach((l, i) => tstyle(g, l, m, 'subheading', x, y + i * 25, 340, 25, { name: 'Lead', color: TX(p, m).sketch })); }
function checkBox(g, p, m, id, st, x, y, on, raised) {
  if (on && !raised) { dippedPatch(g, p, m, x, y, 24, 24, 8); if (tint3(id, st, 'dipped')) selectedTint(g, p, m, x, y, 24, 24, 8); }
  else if (on) { inShell(g, p, m, 'rest', x, y, 24, 24, 8); faceLayer(g, p, m, SEED.control.states.hover.face, x, y, 24, 24, 8); }
  else rounded(new ShapePath({ name: 'Box', parent: g, frame: new Rectangle(x, y, 24, 24), style: { fills: [], borders: Array.of({ color: colourRef(p, m, 'outline'), thickness: 1.5, position: 'Inside', fillType: 'Color' }) } }), 8);
  if (on) GLYPH_MARK.check(g, x + 5, y + 5, 14, col(p, m, 'primary'));
}
function proseListItems(g, p, m, id, st, x, y, raised) {
  Array.of('Draft the brief', 'Review the copy', 'Export assets').forEach((t, i) => {
    const iy = y + i * 40;
    if (st === 'at-rest') { dot(g, p, m, 'Bullet', x + 9, iy + 9, 6, 'muted'); }
    else checkBox(g, p, m, id, st, x, iy, i === 0 || (i === 1 && st === 'checked'), raised);
    bdy(g, t, m, x + 40, iy, 200, 24, { name: 'Item', color: TX(p, m).sketch });
  });
}
function proseListCell(g, id, st, fam, p, m, x, y) {
  proseListItems(g, p, m, id, st, x, y, false);
  if (st === 'checked' && g.parent && g.parent.name !== 'measure') { // 21A
    const R = new Group({ name: 'Raised (21A) / prose-list / checked', parent: g.parent });
    cpt(R, 'Raised (21A)', m, x + 200, y - 22, 160, { name: 'Head', color: MU(p, m).sketch, weight: 700 });
    proseListItems(R, p, m, id, st, x + 200, y, true); R.adjustToFit();
  }
}
function codeBlockCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 352, hw = W - 2 * N, hh = 120, hx = x + N, hy = y + N, ok = st === 'copied';
  resinPanel(g, p, m, x, y, W, hh + 2 * N, 'Code block / Resin', FR());
  hazePlate(g, p, m, 'Haze', hx, hy, hw, hh, 'Code block / Haze', IR());
  const cw = (ok ? 128 : 104) + 2 * IPAD(12), cx = hx + hw - 16 - cw; // R-65: the label's button grows with its glyph
  Array.of('pnpm add', '  @prismata/core', 'pnpm build').forEach((l, i) => mono(cpt(g, l, m, hx + 24, hy + 18 + i * 28, cx - hx - 24 - 16, { name: 'Code line', color: TX(p, m).sketch })));
  ctl(g, p, m, 'neutral', 'default', cx, hy + 16, ok ? 'Copied' : 'Copy', { h: 44, w: cw, icon: ok ? GLYPH.check : GLYPH.copy, iconSize: 12, signal: ok ? 'success' : null, name: 'Copy' });
  if (fam === 'focus') focusRing(g, p, m, cx, hy + 16, cw, 44, 22);
}
function truncateCell(g, id, st, fam, p, m, x, y) {
  const open = st === 'expanded', L = Array.of('The launch moved to Friday so the copy', 'can be checked once more, and the', 'assets exported at every size we ship.'), n = open ? 3 : 2;
  for (let i = 0; i < n; i++) bdy(g, !open && i === 1 ? 'can be checked once more, and…' : L[i], m, x, y + i * 26, 320, 24, { name: 'Line', color: TX(p, m).sketch });
  lbl(g, open ? 'Show less' : 'Show more', m, x, y + n * 26 + 8, 120, { name: 'Toggle', color: col(p, m, 'primary').sketch, weight: 700 });
  typeNote(g, p, m, x, y + n * 26 + 40, open ? 'All three lines' : 'Clamped by line count: two');
}
function citeCell(g, id, st, fam, p, m, x, y) { bdy(g, '“Reads well out loud.”', m, x, y, 300, 24, { name: 'Quote', color: TX(p, m).sketch }); cpt(g, '— Ana Silva, Design notes', m, x, y + 30, 300, { name: 'Cite', color: MU(p, m).sketch, weight: 600 }); }
function abbrCell(g, id, st, fam, p, m, x, y) {
  bdy(g, 'Targets meet', m, x, y, 100, 24, { name: 'Text', color: TX(p, m).sketch });
  bdy(g, 'WCAG', m, x + 102, y, 52, 24, { name: 'Abbreviation', color: TX(p, m).sketch });
  bdy(g, '2.2 at 44pt.', m, x + 156, y, 120, 24, { name: 'Text', color: TX(p, m).sketch });
  if (fam === 'focus') { focusRing(g, p, m, x + 100, y - 2, 54, 28, 6); cpt(g, 'Web Content Accessibility Guidelines', m, x, y + 40, 320, { name: 'Expansion', color: MU(p, m).sketch }); }
}
function balanceCell(g, id, st, fam, p, m, x, y) {
  tstyle(g, 'Every surface gets', m, 'heading', x, y, 260, 26, { name: 'Line', color: TX(p, m).sketch, weight: 700 });
  tstyle(g, 'its own material', m, 'heading', x, y + 26, 260, 26, { name: 'Line', color: TX(p, m).sketch, weight: 700 });
  typeNote(g, p, m, x, y + 64, 'Lines balanced; the step is unchanged');
}
function gradientTextCell(g, id, st, fam, p, m, x, y) {
  const G = new Group({ name: 'Gradient text', parent: g });
  const t = tstyle(G, 'Prismata', m, 'display', x, y, 160, 36, { name: 'Glyphs (mask)', weight: 800 }); t.sketchObject.setHasClippingMask(true);
  new ShapePath({ name: 'Palette gradient', parent: G, frame: new Rectangle(x, y, 160, 36), style: { borders: [], fills: Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: { x: 0, y: 0.5 }, to: { x: 1, y: 0.5 }, stops: Array.of({ position: 0, color: col(p, m, 'primary').sketch }, { position: 1, color: col(p, m, 'secondary').sketch }) } }) } });
  G.adjustToFit();
  typeNote(g, p, m, x, y + 46, 'The palette’s gradient clipped to the glyphs');
}
const TYPE_DRAW = { title: titleCell, text: textCell, blockquote: blockquoteCell, mark: markCell, prose: proseCell, highlight: highlightCell, 'number-formatter': numberCell, display: displayCell, heading: headingCell, lead: leadCell, 'prose-list': proseListCell, 'code-block': codeBlockCell, truncate: truncateCell, cite: citeCell, abbreviation: abbrCell, 'text-balance': balanceCell, 'gradient-text': gradientTextCell };

// Utility. Behaviour parts are drawn as what they do to the parts they wrap; a provider with no
// look and no state of its own carries a note instead.
function noLook(g, p, m, x, y, s) { return cpt(g, '— no look of its own: ' + s, m, x, y + 14, 330, { name: 'No appearance', color: MU(p, m).sketch }, 36); }
function tile(g, p, m, fam, x, y, w, label) {
  const P = inShell(g, p, m, fam === 'convex' || fam === 'dipped' ? fam : 'rest', x, y, w, 64, 32);
  if (fam === 'focus') focusRing(g, p, m, x, y, w, 64, 32);
  lbl(g, label, m, x + SPF().textEdge, y + P.dy + 21.5, w - 2 * SPF().textEdge - 34, { name: 'Tile label', color: TX(p, m).sketch, weight: 700 });
  GLYPH.chevronRight(g, x + w - 16 - 18, y + P.dy + 23, 18, MU(p, m));
}
function visuallyHiddenCell(g, id, st, fam, p, m, x, y) {
  const vc = ICTL(), vo = (vc - 44) / 2;
  ctl(g, p, m, 'neutral', 'default', x, y - vo, null, { h: vc, w: vc, icon: GLYPH.close, iconSize: 18, name: 'Icon button' });
  if (st === 'hidden') { dashedBox(g, p, m, 'Not drawn', x + vc + 16, y + 4, 140, 36, 8); cpt(g, '“Close dialog”', m, x + vc + 16, y + 13, 140, { name: 'Read aloud', align: 'center', color: MU(p, m).sketch }); cpt(g, 'Read aloud, never drawn', m, x, y + 56, 300, { name: 'Note', color: MU(p, m).sketch }); return; }
  frostPanel(g, p, m, x + 60, y - 8, 176, 60, 'Shown on focus / Frost', 30); lbl(g, 'Close dialog', m, x + 60 + 24, y + 11.5, 128, { name: 'Shown label', color: TX(p, m).sketch, weight: 700 });
  focusRing(g, p, m, x, y, 44, 44, 22);
}
function skipLinkCell(g, id, st, fam, p, m, x, y) {
  dashedBox(g, p, m, 'Viewport', x, y, 340, 140, SEED.shape.radius);
  if (st === 'hidden') { cpt(g, 'Off screen until focused', m, x + 24, y + 24, 260, { name: 'Note', color: MU(p, m).sketch }); return; }
  rounded(new ShapePath({ name: 'Skip link / surface', parent: g, frame: new Rectangle(x + 16, y + 16, 188, 48), style: { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: [], shadows: shadowStyle(SEED.palettes[p][m].elevation.float).shadows } }), 24);
  lbl(g, 'Skip to content', m, x + 16 + 24, y + 16 + 13.5, 140, { name: 'Skip link label', color: TX(p, m).sketch, weight: 700 });
  focusRing(g, p, m, x + 16, y + 16, 188, 48, 24);
  cpt(g, 'Opaque surface at the top-left inset', m, x + 24, y + 96, 300, { name: 'Note', color: MU(p, m).sketch });
}
function focusTrapCell(g, id, st, fam, p, m, x, y) {
  const on = fam === 'dipped';
  if (on) dippedPatch(g, p, m, x, y, 300, 92, 24);
  dashedBox(g, p, m, 'Trap boundary', x, y, 300, 92, 24);
  const a = ctl(g, p, m, 'neutral', 'default', x + 24, y + 24, 'Cancel', { h: 44, name: 'Inside' }); ctl(g, p, m, 'primary', 'default', x + 24 + a.w + 16, y + 24, 'Save', { h: 44, name: 'Inside' });
  cpt(g, on ? 'Active: Tab cycles inside, the region sits pressed in' : 'Inactive', m, x, y + 104, 330, { name: 'Note', color: MU(p, m).sketch });
}
function transitionCell(g, id, st, fam, p, m, x, y) {
  const off = st === 'entering' ? 24 : st === 'exiting' ? -24 : 0, op = st === 'entering' || st === 'exiting' ? SEED.control.states.disabled.opacity : 1; /* faint, never below the disabled opacity */
  dashedBox(g, p, m, 'Resting place', x, y + 24, 220, 72, 24);
  if (st !== 'exited') { const s = new Group({ name: 'Subject', parent: g }); resinPanel(s, p, m, x, y + 24 + off, 220, 72, 'Subject / Resin', 24); lbl(s, 'Saved', m, x + 24, y + 24 + off + 25.5, 160, { name: 'Subject label', color: TX(p, m).sketch, weight: 700 }); s.adjustToFit(); s.style.opacity = op; }
  cpt(g, st === 'entering' ? 'Part-way in: 24 of travel, faint' : st === 'exiting' ? 'Part-way out' : st === 'exited' ? 'Gone: the place is free' : 'At rest', m, x, y + 132, 320, { name: 'Note', color: MU(p, m).sketch });
}
function directionCell(g, id, st, fam, p, m, x, y) {
  const N = SPF().nest, W = 320, rtl = st === 'rtl';
  resinPanel(g, p, m, x, y, W, 88, 'Thread / Resin', FR());
  bubble(g, p, m, false, rtl ? x + W - N - 176 : x + N, y + N, 176, rtl ? 'مرحبًا بك' : 'Welcome', rtl ? Array.of(22, 6, 22, 22) : null);
  cpt(g, rtl ? 'Right to left: the speaker’s corner and the start edge mirror' : 'Left to right', m, x, y + 100, 330, { name: 'Note', color: MU(p, m).sketch });
}
function themeProviderCell(g, id, st, fam, p, m, x, y) {
  const one = (mm, px, w) => { rounded(new ShapePath({ name: 'Ground / ' + mm, parent: g, frame: new Rectangle(px, y, w, 96), style: { fills: Array.of(solid(colourRef(p, mm, 'canvas'))), borders: Array.of({ color: colourRef(p, mm, 'edge'), thickness: 1, position: 'Inside', fillType: 'Color' }) } }), 24);
    resinPanel(g, p, mm, px + 16, y + 16, w - 32, 64, 'Sample / Resin', 32); lbl(g, cap(mm), m, px + 40, y + 37.5, w - 80, { name: 'Sample label', color: col(p, mm, 'text').sketch, weight: 700 }); };
  if (st === 'system') { one('light', x, 150); one('dark', x + 166, 150); cpt(g, 'Follows the device', m, x, y + 108, 300, { name: 'Note', color: MU(p, m).sketch }); }
  else { one(st, x, 220); cpt(g, 'Supplies every material’s ' + st + ' values', m, x, y + 108, 300, { name: 'Note', color: MU(p, m).sketch }); }
}
function reducedCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 300, hh = 72;
  if (st === 'full') { frostPanel(g, p, m, x, y, W, hh + 2 * N, 'Panel / Frost', FR()); readingFill(g, p, m, x + N, y + N, W - 2 * N, hh); }
  else { const fc = st === 'forced-colors', bc = fc ? (m === 'dark' ? '#FFFFFFFF' : '#000000FF') : colourRef(p, m, 'edge');
    rounded(new ShapePath({ name: 'Panel / solid', parent: g, frame: new Rectangle(x, y, W, hh + 2 * N), style: { fills: Array.of(solid(fc ? (m === 'dark' ? '#000000FF' : '#FFFFFFFF') : colourRef(p, m, 'surface'))), borders: Array.of({ color: bc, thickness: 1.5, position: 'Inside', fillType: 'Color' }) } }), FR());
    rounded(new ShapePath({ name: 'Fill / solid', parent: g, frame: new Rectangle(x + N, y + N, W - 2 * N, hh), style: { fills: Array.of(solid(fc ? (m === 'dark' ? '#000000FF' : '#FFFFFFFF') : colourRef(p, m, 'surface-alt'))), borders: Array.of({ color: bc, thickness: 1, position: 'Inside', fillType: 'Color' }) } }), IR()); }
  lbl(g, 'Quarterly report', m, x + N + F.textEdge, y + N + 25.5, W - 2 * N - 2 * F.textEdge, { name: 'Panel text', color: (st === 'forced-colors' ? (m === 'dark' ? col(p, 'dark', 'text') : col(p, 'light', 'text')) : TX(p, m)).sketch, weight: 700 });
  cpt(g, st === 'full' ? 'Frost and Haze' : st === 'reduced' ? 'Solid surfaces; tone and contour keep the hierarchy' : 'System colours; shape and spacing unchanged', m, x, y + hh + 2 * N + 10, 330, { name: 'Note', color: MU(p, m).sketch });
}
function resizableCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 352, H = 136, hw = 20 /* R-66: 16 grew to keep the grip icon 8 from its edge */, lw = st === 'at-min' ? 96 : st === 'at-max' ? W - 2 * N - 2 * F.beside - hw - 96 : 140, ph = H - 2 * N;
  resinPanel(g, p, m, x, y, W, H, 'Region / Resin', FR());
  hazePlate(g, p, m, 'Haze', x + N, y + N, lw, ph, 'Pane / Haze', IR());
  const hx = x + N + lw + F.beside, rx = hx + hw + F.beside;
  hazePlate(g, p, m, 'Haze', rx, y + N, x + W - N - rx, ph, 'Pane / Haze', IR());
  const part = new Group({ name: 'Handle', parent: g }), hy = y + (H - 44) / 2, P = inShell(part, p, m, fam === 'convex' || fam === 'dipped' ? fam : 'rest', hx, hy, hw, 44, 8);
  if (fam === 'focus') focusRing(part, p, m, hx, hy, hw, 44, 8);
  drawIcon(part, 'grip', hx + 2, hy + 14 + P.dy, 16, MU(p, m)); // IC-1: the grip, centred in the 20pt handle
  dimPart(part, fam === 'quiet');
  cpt(g, st === 'at-min' ? 'At its minimum: 96' : st === 'at-max' ? 'At its maximum' : 'The grip is 20 wide; its target reaches 44', m, x, y + H + 10, 330, { name: 'Note', color: MU(p, m).sketch });
}
function watermarkCell(g, id, st, fam, p, m, x, y) {
  const N = SPF().nest, W = 300, hh = 96;
  frostPanel(g, p, m, x, y, W, hh + 2 * N, 'Document / Frost', FR()); readingFill(g, p, m, x + N, y + N, W - 2 * N, hh);
  lbl(g, 'Budget 2027', m, x + N + 24, y + N + 16, 200, { name: 'Document title', color: TX(p, m).sketch, weight: 700 });
  const w = tstyle(g, 'DRAFT', m, 'display', x + 90, y + 50, 160, 36, { name: 'Watermark', color: TX(p, m).sketch, weight: 800, align: 'center' }); w.style.opacity = 0.1; w.transform.rotation = -18;
}
function qrCell(g, id, st, fam, p, m, x, y) {
  const N = SPF().nest, S = 168, W = S + 2 * N, z = 16, mod = 8, n = 17, q = x + N + z, qy = y + N + z;
  frostPanel(g, p, m, x, y, W, W, 'QR / Frost', FR()); readingFill(g, p, m, x + N, y + N, S, S);
  if (st === 'loading') { skeletonBone(g, p, m, q, qy, n * mod, n * mod, 8, q, n * mod, glintCentre(SEED.skeleton, SEED.skeleton.glint.frames[1])); return; }
  rounded(new ShapePath({ name: 'Quiet zone', parent: g, frame: new Rectangle(q - 8, qy - 8, n * mod + 16, n * mod + 16), style: { fills: Array.of(solid('#FFFFFFFF')), borders: [] } }), 8);
  const M = new Group({ name: 'Modules', parent: g });
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const fin = (a, b) => a < 7 && b < 7 && (a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5));
    const inF = (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const on = inF ? fin(r < 7 ? r : r - (n - 7), c < 7 ? c : c - (n - 7)) : ((r * 7 + c * 13 + r * c) % 5 < 2);
    if (on) new ShapePath({ name: 'Module', parent: M, frame: new Rectangle(q + c * mod, qy + r * mod, mod, mod), style: { fills: Array.of(solid('#000000FF')), borders: [] } });
  }
  M.adjustToFit();
  if (st === 'expired') cpt(g, 'Expired: refresh for a new code', m, x, y + W + 10, 300, { name: 'Note', color: MU(p, m).sketch });
}
function clickAwayCell(g, id, st, fam, p, m, x, y) {
  ctl(g, p, m, 'neutral', 'default', x, y, 'Sort', { h: 44, name: 'Trigger' });
  if (st === 'idle') return cpt(g, 'Nothing open: nothing listens', m, x, y + 58, 300, { name: 'Note', color: MU(p, m).sketch });
  menuPanel(g, p, m, x, y + 56, 200, Array.of('Newest', 'Oldest'), {});
  dashedBox(g, p, m, 'Outside', x + 220, y + 56, 140, 120, 12); cpt(g, 'Press here: it closes', m, x + 220, y + 106, 140, { name: 'Note', align: 'center', color: MU(p, m).sketch });
}
function scrollInCell(g, id, st, fam, p, m, x, y) {
  dashedBox(g, p, m, 'Resting place', x, y + 24, 260, 72, 24);
  const s = new Group({ name: 'Subject', parent: g }), off = st === 'pending' ? 24 : 0;
  resinPanel(s, p, m, x, y + 24 + off, 260, 72, 'Subject / Resin', 24); lbl(s, 'Case study', m, x + 24, y + 24 + off + 25.5, 200, { name: 'Subject label', color: TX(p, m).sketch, weight: 700 }); s.adjustToFit(); if (st === 'pending') s.style.opacity = SEED.control.states.disabled.opacity;
  cpt(g, st === 'pending' ? 'Below the fold: waits, 24 low and faint' : 'Played once on entering view', m, x, y + 132, 320, { name: 'Note', color: MU(p, m).sketch });
}
function noSsrCell(g, id, st, fam, p, m, x, y) {
  if (st === 'server') { dashedBox(g, p, m, 'Reserved', x, y, 280, 88, FR()); cpt(g, 'Reserved 280 × 88 on the server', m, x, y + 35, 280, { name: 'Note', align: 'center', color: MU(p, m).sketch }); return; }
  resinPanel(g, p, m, x, y, 280, 88, 'Widget / Resin', FR()); lbl(g, 'Live chart', m, x + 24, y + 33.5, 200, { name: 'Widget label', color: TX(p, m).sketch, weight: 700 });
  cpt(g, 'Mounted in the same box: nothing shifts', m, x, y + 100, 300, { name: 'Note', color: MU(p, m).sketch });
}
function globalStylesCell(g, id, st, fam, p, m, x, y) {
  const sc = clipGroup(g, 'Document', new Rectangle(0, 0, 320, 132), SEED.shape.radius); plasticGround(sc, p, m, 320, 132);
  Array.of('--pr-radius: 28px', '--pr-space: 4px rhythm', '--pr-leading: 1.6').forEach((l, i) => mono(cpt(sc, l, m, 24, 24 + i * 28, 272, { name: 'Property', color: TX(p, m).sketch })));
  sc.adjustToFit(); sc.frame = new Rectangle(x, y, sc.frame.width, sc.frame.height);
  cpt(g, 'The Plastic foundation and the custom properties', m, x, y + 144, 330, { name: 'Note', color: MU(p, m).sketch });
}
function terminalCell(g, id, st, fam, p, m, x, y) {
  rounded(new ShapePath({ name: 'Terminal', parent: g, frame: new Rectangle(x, y, 336, 112), style: { fills: Array.of(solid(colourRef(p, 'dark', 'canvas'))), borders: Array.of({ color: colourRef(p, m, 'edge'), thickness: 1, position: 'Inside', fillType: 'Color' }) } }), SEED.shape.radius);
  Array.of('$ pnpm build', '✓ built in 2.1s', '$ ▍').forEach((l, i) => mono(cpt(g, l, m, x + 24, y + 20 + i * 24, 288, { name: 'Terminal line', color: (i === 1 ? col(p, 'dark', 'success-ink') : col(p, 'dark', 'text')).sketch })));
  cpt(g, 'Core gives it no material: a dark canvas, an edge rim', m, x, y + 124, 330, { name: 'Note', color: MU(p, m).sketch });
}
function borderBeamCell(g, id, st, fam, p, m, x, y) {
  const N = SPF().nest; resinPanel(g, p, m, x, y, 300, 96, 'Card / Resin', FR());
  rounded(new ShapePath({ name: 'Beam', parent: g, frame: new Rectangle(x, y, 300, 96), style: { fills: [], borders: Array.of({ fillType: 'Gradient', thickness: 2, position: 'Inside', gradient: { gradientType: 'Angular', from: { x: 0.5, y: 0 }, to: { x: 0.5, y: 1 }, stops: Array.of({ position: 0, color: hexA(col(p, m, 'primary').rgb, 0) }, { position: 0.12, color: hexA(col(p, m, 'primary').rgb, 1) }, { position: 0.24, color: hexA(col(p, m, 'primary').rgb, 0) }, { position: 1, color: hexA(col(p, m, 'primary').rgb, 0) }) } }) } }), FR());
  lbl(g, 'New: palettes', m, x + 24, y + 37.5, 200, { name: 'Card label', color: TX(p, m).sketch, weight: 700 });
  cpt(g, 'A still frame of the beam travelling the rim', m, x, y + 108, 330, { name: 'Note', color: MU(p, m).sketch });
}
function pressableCell(g, id, st, fam, p, m, x, y) { const part = new Group({ name: 'Wrapped', parent: g }); tile(part, p, m, fam, x, y, 280, id === 'pressable' ? 'Open report' : 'Ana Silva'); dimPart(part, fam === 'quiet'); }
function dragHandleCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, up = fam === 'lift', W = up ? 336 : 320, rw = 320 - 2 * N, rh = 56, pitch = rh + (up ? 32 : F.beside), H = 2 * N + rh + pitch;
  resinPanel(g, p, m, x, y, W, H, 'List / Resin', FR());
  const grip = (gg, gx, gy) => drawIcon(gg, 'grip', gx + 4.5 - 10, gy + 7.5 - 10, 20, MU(p, m)); // IC-1: the grip icon about the old dots' centre
  Array.of('Draft the brief', 'Review the copy').forEach((t, i) => {
    const ry = y + N + i * pitch, lift = i === 0 && up;
    if (lift) dashedBox(g, p, m, 'Where it was', x + N, ry, rw, rh, IR());
    else hazePlate(g, p, m, i === 1 && fam === 'convex' && st !== 'hover' ? 'Haze raised' : 'Haze', x + N, ry, rw, rh, 'Row / Haze', IR());
    if (lift) { liftPlate(g, p, m, x + N + 14, ry + 10, rw, rh, 'Row', IR()); grip(g, x + N + 14 + 20, ry + 10 + 19); lbl(g, t, m, x + N + 14 + 56, ry + 10 + 17.5, 200, { name: 'Row label', color: TX(p, m).sketch, weight: 600 }); return; }
    if (i === 0 && st === 'hover') faceLayer(g, p, m, SEED.control.states.hover.face, x + N + 10, ry + 10, 36, 36, 18);
    grip(g, x + N + 20, ry + 19);
    if (i === 0 && fam === 'focus') focusRing(g, p, m, x + N + 6, ry + 6, 44, 44, 22);
    lbl(g, t, m, x + N + 56, ry + 17.5, 200, { name: 'Row label', color: TX(p, m).sketch, weight: 600 });
  });
  if (fam === 'convex' && st !== 'hover') cpt(g, 'Drop target: raised to receive it', m, x, y + H + 10, 300, { name: 'Note', color: MU(p, m).sketch });
}
function dropIndicatorCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 320, rh = 56;
  resinPanel(g, p, m, x, y, W, 2 * N + 2 * rh + F.beside, 'List / Resin', FR());
  Array.of('Draft the brief', 'Review the copy').forEach((t, i) => { const ry = y + N + i * (rh + F.beside); hazePlate(g, p, m, 'Haze', x + N, ry, W - 2 * N, rh, 'Row / Haze', IR()); lbl(g, t, m, x + N + 24, ry + 17.5, 220, { name: 'Row label', color: TX(p, m).sketch, weight: 600 }); });
  if (st === 'hidden') return;
  const role = st === 'invalid-target' ? 'danger-ink' : 'primary', ly = y + N + rh + F.beside / 2 - 1;
  rounded(new ShapePath({ name: 'Drop line', parent: g, frame: new Rectangle(x + N + 8, ly, W - 2 * N - 16, 2), style: { fills: Array.of(solid(colourRef(p, m, role))), borders: [] } }), 1);
  new ShapePath({ name: 'Drop end', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + N + 4, ly - 3, 8, 8), style: { fills: Array.of(solid(colourRef(p, m, role))), borders: [] } });
}
function virtualizerCell(g, id, st, fam, p, m, x, y) {
  const W = 280, H = 168, first = st === 'scrolling' ? 120 : 0, c0 = glintCentre(SEED.skeleton, SEED.skeleton.glint.frames[1]);
  dashedBox(g, p, m, 'Viewport', x, y, W, H, 12);
  for (let i = 0; i < 4; i++) { if (st === 'loading' && i === 3) { skeletonBone(g, p, m, x + 24, y + 20 + i * 40, 140, 14, 7, x, W, c0); continue; } lbl(g, 'Order ' + (first + i + 1), m, x + 24, y + 16 + i * 40, W - 80, { name: 'Row', color: TX(p, m).sketch, weight: 600 }); }
  cpt(g, (st === 'loading' ? 'The next rows load in place' : 'Rows ' + (first + 1) + '–' + (first + 4) + ' of 10,000 drawn'), m, x, y + H + 12, 320, { name: 'Note', color: MU(p, m).sketch });
}
function sharedElementCell(g, id, st, fam, p, m, x, y) {
  imageRect(g, p, m, 'Image', x, y, 72, 72, 16);
  if (st === 'idle') return cpt(g, 'The thumbnail before it travels', m, x, y + 84, 300, { name: 'Note', color: MU(p, m).sketch });
  dashedBox(g, p, m, 'Destination', x + 120, y, 200, 120, FR());
  const s = imageRect(g, p, m, 'Image / part-way', x + 60, y + 4, 136, 100, 24); s.style.opacity = 0.7;
  b4Move(g, p, m, x, y + 132, 'A movement: part-way to its destination, keeping its own shape');
}
function toolbarCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest; let cx = x + N; const labels = Array.of('Bold', 'Italic', 'Link'), ws = Array.of();
  labels.forEach((t) => ws.push(Math.round(t.length * 9.6 + 2 * SEED.control.padX + 2)));
  const W = ws.reduce((a, b) => a + b, 0) + 2 * F.beside + 2 * N;
  ctl(g, p, m, 'neutral', 'default', x, y, null, { w: W, h: 44 + 2 * N, name: 'Part / plane', noPad: true });
  labels.forEach((t, i) => { const b = ctl(g, p, m, 'quiet', 'default', cx, y + N, t, { h: 44, name: 'Tool' }); if (i === 1 && fam === 'focus') focusRing(g, p, m, cx, y + N, b.w, 44, 22); cx += b.w + F.beside; });
}
const UTIL_DRAW = {
  'visually-hidden': visuallyHiddenCell, 'skip-link': skipLinkCell, 'focus-trap': focusTrapCell, transition: transitionCell, 'direction-provider': directionCell, 'theme-provider': themeProviderCell, 'reduced-effects': reducedCell, resizable: resizableCell, watermark: watermarkCell, 'qr-code': qrCell, 'click-away': clickAwayCell, 'animate-on-scroll': scrollInCell, 'no-ssr': noSsrCell, 'global-styles': globalStylesCell, terminal: terminalCell, 'border-beam': borderBeamCell, pressable: pressableCell, focusable: pressableCell, 'drag-handle': dragHandleCell, 'drop-indicator': dropIndicatorCell, virtualizer: virtualizerCell, 'shared-element-transition': sharedElementCell, toolbar: toolbarCell,
  'router-provider': (g, id, st, fam, p, m, x, y) => noLook(g, p, m, x, y, 'it supplies routing to what it wraps'),
  'ssr-provider': (g, id, st, fam, p, m, x, y) => noLook(g, p, m, x, y, 'it keeps server and client ids in step')
};

// ---- pages
const B3_CATS = Array.of(
  { key: 'navigation', title: 'Navigation', draw: NAV_DRAW, h: NAV_H, caption: 'Navigation (batch 3). An entry has no material at rest; hover is a raised Resin pill and the current entry dips with the primary tint (R-31). Strips keep one Resin plane. Tree view and table of contents hold their Haze in a Resin panel (R-9, R-10).' },
  { key: 'overlays', title: 'Overlay components', draw: OVL_DRAW, h: OVL_H, caption: 'Overlays (batch 3). Each acts on a small scene. Dialogs are Resin over the product’s overlay (Glimmer by default, R-17, R-26); transient panels are Frost with a raised Haze reading fill (R-9); controls sit on the Frost or Resin, never on Haze.' },
  { key: 'feedback', title: 'Feedback', draw: FBK_DRAW, h: FBK_H, caption: 'Feedback and status (batch 3). Static messages are a Frost frame holding raised Haze, with the signal pair (R-30) on the symbol well only. Progress tracks are dipped grooves in core’s colours; an indeterminate bar or ring is drawn as its still frame (R-12, R-13).' });
// Batch 4 (20A): drawn straight through on the seventh batch's answer; nothing here is approved until batch 8.
// ---- batch 5: charts, media, commerce (20A)
// Charts draw into the chart surface: a Resin frame (charts answer hover and focus) holding the Haze
// plot area. A hovered datum takes hover's face; a focused one the focus ring; empty says so in the plot.
function poly(g, name, pts, style, closed) {
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), w = Math.max(0.5, Math.max.apply(null, xs) - x0), h = Math.max(0.5, Math.max.apply(null, ys) - y0);
  return new ShapePath({ name, parent: g, frame: new Rectangle(x0, y0, w, h), shapeType: ShapePath.ShapeType.Custom, closed: closed !== false, style,
    points: pts.map((q) => { const pt = { x: (q[0] - x0) / w, y: (q[1] - y0) / h }; return { point: pt, curveFrom: pt, curveTo: pt, pointType: 'Straight' }; }) });
}
function strokeS(p, m, role, t, a) { return { fills: [], borders: Array.of({ color: a == null ? colourRef(p, m, role) : hexA(col(p, m, role).rgb, a), thickness: t, position: 'Center', fillType: 'Color' }) }; }
function fillS(p, m, role, a) { return { borders: [], fills: Array.of(solid(a == null ? colourRef(p, m, role) : hexA(col(p, m, role).rgb, a))) }; }
function rect(g, name, x, y, w, h, style, r) { const s = new ShapePath({ name, parent: g, frame: new Rectangle(x, y, w, h), style }); if (r != null) { if (typeof r === 'number') rounded(s, r); else perCorner(s, r); } return s; }
function ovalS(g, name, x, y, w, h, style) { return new ShapePath({ name, shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x, y, w, h), style }); }
const CH_W = 352, CH_PH = 184, FILL_A = 0.24;
// The chart surface; returns the plot's inner box { x, y, w, h } (24 in from the Haze's sides, 16 from top and bottom).
function chartFrame(g, p, m, x, y, title, o) {
  o = o || {}; const F = SPF(), N = F.nest, W = o.w || CH_W, ph = o.ph || CH_PH, py = y + N + 21 + F.textLine;
  resinPanel(g, p, m, x, y, W, py - y + ph + N, 'Chart / Resin', FR());
  lbl(g, title, m, x + F.textEdge, y + N, W - 2 * F.textEdge, { name: 'Chart title', color: TX(p, m).sketch, weight: 700 });
  hazePlate(g, p, m, 'Haze', x + N, py, W - 2 * N, ph, 'Plot / Haze', IR());
  return { x: x + N + F.textEdge, y: py + F.textLine, w: W - 2 * N - 2 * F.textEdge, h: ph - 2 * F.textLine, hx: x + N, hy: py, hw: W - 2 * N, hh: ph };
}
function chartEmpty(g, p, m, P) { lbl(g, 'No data for this range', m, P.hx, P.hy + P.hh / 2 - 22, P.hw, { name: 'Empty title', align: 'center', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Pick another period', m, P.hx, P.hy + P.hh / 2 + 4, P.hw, { name: 'Empty body', align: 'center', color: MU(p, m).sketch }); }
function datumState(g, p, m, fam, x, y, w, h, r) { if (fam === 'convex') faceLayer(g, p, m, SEED.control.states.hover.face, x, y, w, h, r); if (fam === 'focus') focusRing(g, p, m, x, y, w, h, r); }
function chartGrid(g, p, m, P, n, labels) {
  for (let i = 0; i <= n; i++) { const gy = P.y + 6 + (P.h - 32) * i / n; rect(g, 'Gridline', P.x + 36, gy, P.w - 36, 1, fillS(p, m, 'chart-grid')); if (labels) cpt(g, labels[n - i], m, P.x, gy - 9, 28, { name: 'Axis label', color: MU(p, m).sketch }); }
}
function xLabels(g, p, m, P, labels, x0, step) { labels.forEach((t, i) => cpt(g, t, m, x0 + i * step - 14, P.y + P.h - 18, 28 + step - 28, { name: 'Axis label', align: 'center', color: MU(p, m).sketch })); }
const DAYS5 = Array.of('Mon', 'Tue', 'Wed', 'Thu', 'Fri'), RADAR_AX = Array.of('Craft', 'Speed', 'Care', 'Reach', 'Range');
const SERIES = Array.of(0.42, 0.68, 0.55, 0.86, 0.74), MONTHS = Array.of('Jan', 'Feb', 'Mar', 'Apr', 'May');
function chartSurfaceCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Revenue');
  if (fam === 'focus') focusRing(g, p, m, P.hx, P.hy, P.hw, P.hh, IR());
  if (st === 'empty') return chartEmpty(g, p, m, P);
  if (st === 'loading') { const c0 = glintCentre(SEED.skeleton, SEED.skeleton.glint.frames[1]); Array.of(0.5, 0.8, 0.35).forEach((v, i) => skeletonBone(g, p, m, P.x + 48 + i * 72, P.y + (P.h - 26) * (1 - v), 40, (P.h - 26) * v, 8, P.x, P.w, c0)); return; }
  chartGrid(g, p, m, P, 3, Array.of('0', '20k', '40k', '60k')); xLabels(g, p, m, P, MONTHS, P.x + 56, 52);
}
function barCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Orders by month'); if (st === 'empty') return chartEmpty(g, p, m, P);
  chartGrid(g, p, m, P, 3, Array.of('0', '1k', '2k', '3k')); const bh = P.h - 26, step = 52, bw = 28;
  SERIES.forEach((v, i) => { const bx = P.x + 42 + i * step, h = bh * v; rect(g, 'Bar', bx, P.y + bh - h, bw, h, fillS(p, m, 'chart-series-1'), Array.of(4, 4, 0, 0)); if (i === 2) datumState(g, p, m, fam, bx - 4, P.y + bh - h - 4, bw + 8, h + 8, 8); });
  xLabels(g, p, m, P, MONTHS, P.x + 42 + bw / 2, step);
}
function linePts(P, vals, x0, step) { const bh = P.h - 26; return vals.map((v, i) => Array.of(x0 + i * step, P.y + bh * (1 - v))); }
function lineCell(g, id, st, fam, p, m, x, y) {
  const area = id === 'area-chart', P = chartFrame(g, p, m, x, y, area ? 'Active users' : 'Sessions'); if (st === 'empty') return chartEmpty(g, p, m, P);
  chartGrid(g, p, m, P, 3, Array.of('0', '2k', '4k', '6k')); const pts = linePts(P, SERIES, P.x + 52, 52), base = P.y + P.h - 26;
  if (area) poly(g, 'Area', pts.concat(Array.of(Array.of(pts[4][0], base), Array.of(pts[0][0], base))), fillS(p, m, 'chart-series-1', FILL_A));
  poly(g, 'Line', pts, strokeS(p, m, 'chart-series-1', 2.5), false);
  pts.forEach((q, i) => ovalS(g, 'Point', q[0] - 4, q[1] - 4, 8, 8, { fills: Array.of(solid(colourRef(p, m, 'chart-series-1'))), borders: Array.of({ color: colourRef(p, m, 'surface'), thickness: 2, position: 'Outside', fillType: 'Color' }) }));
  datumState(g, p, m, fam, pts[3][0] - 10, pts[3][1] - 10, 20, 20, 10);
  if (fam === 'convex') { rect(g, 'Crosshair', pts[3][0] - 0.5, pts[3][1] + 12, 1, base - pts[3][1] - 12, fillS(p, m, 'chart-axis')); }
  xLabels(g, p, m, P, MONTHS, P.x + 52, 52);
}
function arcPts(cx, cy, r, a0, a1, inner) {
  const n = Math.max(6, Math.ceil((a1 - a0) / 6)), out = Array.of();
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n - 90) * Math.PI / 180; out.push(Array.of(cx + r * Math.cos(a), cy + r * Math.sin(a))); }
  if (inner) for (let i = n; i >= 0; i--) { const a = (a0 + (a1 - a0) * i / n - 90) * Math.PI / 180; out.push(Array.of(cx + inner * Math.cos(a), cy + inner * Math.sin(a))); }
  else out.push(Array.of(cx, cy));
  return out;
}
const PIE = Array.of(Array.of('Direct', 0.4, 1), Array.of('Search', 0.3, 2), Array.of('Social', 0.18, 3), Array.of('Email', 0.12, 4));
function pieCell(g, id, st, fam, p, m, x, y) {
  const donut = id === 'donut-chart', P = chartFrame(g, p, m, x, y, donut ? 'Traffic' : 'Sources'); if (st === 'empty') return chartEmpty(g, p, m, P);
  const r = 64, cx = P.x + r, cy = P.y + P.h / 2; let a = 0;
  PIE.forEach((s, i) => { const a1 = a + 360 * s[1], mid = (a + a1) / 2 - 90, off = i === 0 && fam === 'convex' ? 6 : 0, ox = off * Math.cos(mid * Math.PI / 180), oy = off * Math.sin(mid * Math.PI / 180);
    poly(g, 'Segment', arcPts(cx + ox, cy + oy, r, a, a1, donut ? r * 0.6 : 0), { fills: Array.of(solid(colourRef(p, m, 'chart-series-' + s[2]))), borders: Array.of({ color: colourRef(p, m, 'surface'), thickness: 1.5, position: 'Center', fillType: 'Color' }) }); a = a1; });
  if (donut) { ovalS(g, 'Centre', cx - r * 0.6 + 2, cy - r * 0.6 + 2, r * 1.2 - 4, r * 1.2 - 4, fillS(p, m, 'haze-fill')); lbl(g, '18.4k', m, cx - 40, cy - 11, 80, { name: 'Summary', align: 'center', color: TX(p, m).sketch, weight: 800 }); }
  if (fam === 'focus') focusRing(g, p, m, cx - r - 4, cy - r - 4, 2 * r + 8, 2 * r + 8, r + 4);
  const lx = P.x + 2 * r + 24; PIE.forEach((s, i) => { const ly = P.y + 8 + i * 36;
    if (i === 0 && fam === 'convex') { hazePlate(g, p, m, 'Haze raised', lx - 12, ly - 8, 140, 36, 'Legend entry / Haze raised', 18); }
    ovalS(g, 'Mark', lx, ly + 6, 8, 8, fillS(p, m, 'chart-series-' + s[2])); cpt(g, s[0] + ' ' + Math.round(s[1] * 100) + '%', m, lx + 24, ly + 1, 100, { name: 'Legend', color: TX(p, m).sketch, weight: 600 }); });
}
function scatterCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Spend and return'); if (st === 'empty') return chartEmpty(g, p, m, P);
  chartGrid(g, p, m, P, 3, Array.of('0', '5', '10', '15')); const bh = P.h - 26;
  const D = Array.of(Array.of(0.1, 0.2, 1), Array.of(0.2, 0.35, 1), Array.of(0.32, 0.3, 1), Array.of(0.45, 0.55, 1), Array.of(0.6, 0.5, 1), Array.of(0.7, 0.78, 1), Array.of(0.85, 0.7, 1), Array.of(0.25, 0.6, 2), Array.of(0.5, 0.82, 2), Array.of(0.78, 0.9, 2), Array.of(0.4, 0.15, 2), Array.of(0.9, 0.42, 2));
  D.forEach((d, i) => { const px = P.x + 44 + d[0] * (P.w - 56), py = P.y + bh * (1 - d[1]), s = d[2] === 1 ? 10 : 8; ovalS(g, 'Point', px - s / 2, py - s / 2, s, s, fillS(p, m, 'chart-series-' + d[2], 0.85)); if (i === 5) datumState(g, p, m, fam, px - 11, py - 11, 22, 22, 11); });
}
function radarCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Team skills'); if (st === 'empty') return chartEmpty(g, p, m, P);
  const cx = P.x + P.w / 2, cy = P.y + P.h / 2 + 4, R = 52, n = 5, at = (i, r) => { const a = (i * 360 / n - 90) * Math.PI / 180; return Array.of(cx + r * Math.cos(a), cy + r * Math.sin(a)); };
  Array.of(1, 0.66, 0.33).forEach((k) => { const ring = Array.of(); for (let i = 0; i < n; i++) ring.push(at(i, R * k)); poly(g, 'Grid ring', ring, strokeS(p, m, 'chart-grid', 1)); });
  for (let i = 0; i < n; i++) { const e = at(i, R); poly(g, 'Spoke', Array.of(Array.of(cx, cy), e), strokeS(p, m, 'chart-grid', 1), false); const lb = at(i, R + 18); cpt(g, RADAR_AX[i], m, lb[0] - 24, lb[1] - 9, 48, { name: 'Axis label', align: 'center', color: MU(p, m).sketch }); }
  const v = Array.of(0.9, 0.6, 0.8, 0.5, 0.7), sp = v.map((k, i) => at(i, R * k));
  poly(g, 'Series', sp, { fills: Array.of(solid(hexA(col(p, m, 'chart-series-1').rgb, FILL_A))), borders: Array.of({ color: colourRef(p, m, 'chart-series-1'), thickness: 2, position: 'Center', fillType: 'Color' }) });
  sp.forEach((q) => ovalS(g, 'Point', q[0] - 3, q[1] - 3, 6, 6, fillS(p, m, 'chart-series-1')));
  datumState(g, p, m, fam, sp[0][0] - 10, sp[0][1] - 10, 20, 20, 10);
}
function sparkCell(g, id, st, fam, p, m, x, y) {
  tstyle(g, '€48.2k', m, 'heading', x, y, 90, 26, { name: 'Figure', color: TX(p, m).sketch, weight: 700 });
  if (st === 'empty') { const d = rect(g, 'No trend', x + 100, y + 13, 80, 1.5, fillS(p, m, 'outline')); cpt(g, 'No trend yet', m, x, y + 36, 200, { name: 'Note', color: MU(p, m).sketch }); return; }
  const vals = Array.of(0.3, 0.5, 0.4, 0.7, 0.55, 0.8, 0.9); poly(g, 'Spark line', vals.map((v, i) => Array.of(x + 100 + i * 13, y + 24 - 20 * v)), strokeS(p, m, 'chart-series-1', 2), false);
  cpt(g, 'A fixed 80 × 24, no axes', m, x, y + 36, 200, { name: 'Note', color: MU(p, m).sketch });
}
function gaugeCell(g, id, st, fam, p, m, x, y) {
  const s = 160, k = G3().layout.ringStroke, cg = new Group({ name: 'Gauge', parent: g });
  rectMask(cg, 'Clip', x, y, s, s / 2);
  ringArc(cg, p, m, x, y, s, k, 'haze-fill', 'primary', st === 'empty' ? 0 : 0.72 * 0.5, 180);
  tstyle(g, st === 'empty' ? '—' : '72%', m, 'title', x, y + s / 2 - 34, s, 29, { name: 'Gauge value', align: 'center', color: TX(p, m).sketch, weight: 700 });
  cpt(g, '0', m, x, y + s / 2 + 6, 40, { name: 'Range', color: MU(p, m).sketch }); cpt(g, '100', m, x + s - 40, y + s / 2 + 6, 40, { name: 'Range', align: 'right', color: MU(p, m).sketch });
}
function heatmapCell(g, id, st, fam, p, m, x, y) {
  const cal = id === 'calendar-heatmap', P = chartFrame(g, p, m, x, y, cal ? 'Commits' : 'Busy hours'); if (st === 'empty') return chartEmpty(g, p, m, P);
  const rows = 5, cols = cal ? 14 : 8, c = cal ? 14 : 22, gp = cal ? 2 : 2, x0 = P.x + (cal ? 24 : 40), y0 = P.y + 4;
  for (let r = 0; r < rows; r++) { if (!cal) cpt(g, DAYS5[r], m, P.x, y0 + r * (c + gp) + 2, 32, { name: 'Axis label', color: MU(p, m).sketch });
    for (let k = 0; k < cols; k++) { const v = ((r * 5 + k * 7 + r * k) % 9) / 8; rect(g, 'Cell', x0 + k * (c + gp), y0 + r * (c + gp), c, c, fillS(p, m, 'chart-series-1', 0.12 + 0.8 * v), cal ? 3 : 4); } }
  if (cal) Array.of('Nov', 'Dec').forEach((t, i) => cpt(g, t, m, x0 + i * 7 * (c + gp), y0 + rows * (c + gp) + 6, 40, { name: 'Axis label', color: MU(p, m).sketch }));
  datumState(g, p, m, fam, x0 + 3 * (c + gp) - 3, y0 + 2 * (c + gp) - 3, c + 6, c + 6, 6);
}
function funnelCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Checkout funnel'); if (st === 'empty') return chartEmpty(g, p, m, P);
  const st4 = Array.of(Array.of('Visits', 1), Array.of('Basket', 0.62), Array.of('Checkout', 0.4), Array.of('Paid', 0.28)), mw = 140, sh = 36, cx = P.x + mw / 2;
  st4.forEach((s, i) => { const w0 = mw * s[1], w1 = mw * (i < 3 ? st4[i + 1][1] : s[1] * 0.9), sy = P.y + i * sh;
    poly(g, 'Stage', Array.of(Array.of(cx - w0 / 2, sy), Array.of(cx + w0 / 2, sy), Array.of(cx + w1 / 2, sy + sh), Array.of(cx - w1 / 2, sy + sh)), fillS(p, m, 'chart-series-' + (i + 1), 0.85));
    cpt(g, s[0] + ' ' + Math.round(s[1] * 100) + '%', m, P.x + mw + 16, sy + 9, P.w - mw - 16, { name: 'Stage label', color: TX(p, m).sketch, weight: 600 });
    if (i === 1) datumState(g, p, m, fam, cx - w0 / 2 - 4, sy - 2, w0 + 8, sh + 4, 8); });
}
function legendCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 336, ents = Array.of(Array.of('Revenue', 1), Array.of('Costs', 2), Array.of('Margin', 3)), H = 2 * N + 2 * 44 + F.beside;
  resinPanel(g, p, m, x, y, W, H, 'Legend / Resin', FR());
  let ex = x + N, ey = y + N;
  ents.forEach((e, i) => { const w = 40 + Math.round(e[0].length * 9.6) + 8 + 24, off = i === 1 && st === 'toggled-off';
    if (ex + w > x + W - N) { ex = x + N; ey += 44 + F.beside; }
    hazePlate(g, p, m, 'Haze', ex, ey, w, 44, 'Entry / Haze', 22);
    if (i === 0 && fam === 'focus') focusRing(g, p, m, ex, ey, w, 44, 22);
    ovalS(g, 'Mark', ex + 16, ey + 18, 8, 8, off ? strokeS(p, m, 'chart-series-' + e[1], 1.5) : fillS(p, m, 'chart-series-' + e[1]));
    lbl(g, e[0], m, ex + 40, ey + 11.5, w - 56, { name: 'Entry label', color: (off ? MU(p, m) : TX(p, m)).sketch, weight: 600 });
    if (off) rect(g, 'Strike', ex + 40, ey + 22, Math.round(e[0].length * 9), 1.5, fillS(p, m, 'muted'));
    ex += w + F.beside; });
}
function chartTooltipCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Sessions'), pts = linePts(P, SERIES, P.x + 52, 52);
  poly(g, 'Line', pts, strokeS(p, m, 'chart-series-1', 2.5), false);
  if (st === 'hidden') return;
  const q = pts[1]; ovalS(g, 'Point', q[0] - 5, q[1] - 5, 10, 10, fillS(p, m, 'chart-series-1'));
  const tx = q[0] + 16, ty = P.hy + 16; frostPanel(g, p, m, tx, ty, 160, 76, 'Tooltip / Frost', 24);
  cpt(g, 'February', m, tx + 24, ty + 16, 112, { name: 'Tooltip title', color: MU(p, m).sketch, weight: 600 });
  ovalS(g, 'Mark', tx + 24, ty + 46, 8, 8, fillS(p, m, 'chart-series-1')); lbl(g, '4,120', m, tx + 48, ty + 39, 88, { name: 'Tooltip value', color: TX(p, m).sketch, weight: 800 });
}
function treemapCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Storage'); if (st === 'empty') return chartEmpty(g, p, m, P);
  const X = P.x - 8, Y = P.y - 4, W = P.w + 16, H = P.h + 8, t = Array.of(Array.of(0, 0, 0.55, 1, 'Video', 1), Array.of(0.55, 0, 0.45, 0.55, 'Photos', 2), Array.of(0.55, 0.55, 0.25, 0.45, 'Docs', 3), Array.of(0.8, 0.55, 0.2, 0.45, '', 4));
  t.forEach((r, i) => { const rx = X + W * r[0], ry = Y + H * r[1], rw = W * r[2] - 2, rh = H * r[3] - 2; rect(g, 'Tile', rx, ry, rw, rh, fillS(p, m, 'chart-series-' + r[5], 0.8), 6);
    if (r[4]) cpt(g, r[4], m, rx + 12, ry + 10, rw - 24, { name: 'Tile label', color: col(p, m, 'surface').sketch, weight: 700 }); if (i === 1) datumState(g, p, m, fam, rx - 2, ry - 2, rw + 4, rh + 4, 8); });
}
function sankeyCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Where visits go'); if (st === 'empty') return chartEmpty(g, p, m, P);
  const lx = P.x + 48, rx = P.x + P.w - 64, src = Array.of(Array.of('Ads', 0, 56, 1), Array.of('Search', 64, 48, 2)), dst = Array.of(Array.of('Buy', 0, 64), Array.of('Leave', 72, 40));
  const band = (y0, h0, y1, h1, role, a) => { const pts = Array.of(); for (let i = 0; i <= 12; i++) { const t = i / 12, s = t * t * (3 - 2 * t); pts.push(Array.of(lx + 8 + (rx - lx - 8) * t, P.y + y0 + (y1 - y0) * s)); } for (let i = 12; i >= 0; i--) { const t = i / 12, s = t * t * (3 - 2 * t); pts.push(Array.of(lx + 8 + (rx - lx - 8) * t, P.y + y0 + h0 + (y1 + h1 - y0 - h0) * s)); } return poly(g, 'Link', pts, fillS(p, m, role, a)); };
  band(0, 36, 0, 36, 'chart-series-1', 0.35); band(36, 20, 72, 20, 'chart-series-1', 0.35); band(64, 28, 36, 28, 'chart-series-2', 0.35); band(92, 20, 92, 20, 'chart-series-2', 0.35);
  src.forEach((s) => { rect(g, 'Node', lx, P.y + s[1], 8, s[2], fillS(p, m, 'chart-series-' + s[3]), 2); cpt(g, s[0], m, P.x, P.y + s[1] + s[2] / 2 - 9, 44, { name: 'Node label', color: TX(p, m).sketch, weight: 600 }); });
  dst.forEach((s) => { rect(g, 'Node', rx, P.y + s[1], 8, s[2], fillS(p, m, 'chart-axis'), 2); cpt(g, s[0], m, rx + 14, P.y + s[1] + s[2] / 2 - 9, 50, { name: 'Node label', color: TX(p, m).sketch, weight: 600 }); });
  datumState(g, p, m, fam, lx - 4, P.y - 4, 16, 64, 6);
}
function candleCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'ATLS'); if (st === 'empty') return chartEmpty(g, p, m, P);
  chartGrid(g, p, m, P, 3, Array.of('10', '12', '14', '16')); const bh = P.h - 26, C = Array.of(Array.of(0.3, 0.5, 0.2, 0.6), Array.of(0.5, 0.45, 0.35, 0.62), Array.of(0.45, 0.7, 0.4, 0.78), Array.of(0.7, 0.62, 0.55, 0.8), Array.of(0.62, 0.82, 0.58, 0.9), Array.of(0.82, 0.75, 0.68, 0.88));
  const Y = (v) => P.y + bh * (1 - v);
  C.forEach((c, i) => { const cx = P.x + 52 + i * 40, up = c[1] >= c[0], role = up ? 'success-ink' : 'danger-ink';
    // Rising hollow, falling filled (Meridian, 27 December 2026): the catalogue never lets green and red alone say which.
    // A rising body is an outline at the wick's weight, inside its 16, and the wick stops at the body so nothing shows through.
    const top = Y(Math.max(c[0], c[1])), bh2 = Math.max(2, Math.abs(Y(c[0]) - Y(c[1])));
    if (up) { rect(g, 'Wick', cx - 0.75, Y(c[3]), 1.5, top - Y(c[3]), fillS(p, m, role)); rect(g, 'Wick', cx - 0.75, top + bh2, 1.5, Y(c[2]) - top - bh2, fillS(p, m, role)); rect(g, 'Body', cx - 8, top, 16, bh2, { fills: [], borders: Array.of({ color: colourRef(p, m, role), thickness: 1.5, position: 'Inside', fillType: 'Color' }) }); }
    else { rect(g, 'Wick', cx - 0.75, Y(c[3]), 1.5, Y(c[2]) - Y(c[3]), fillS(p, m, role)); rect(g, 'Body', cx - 8, top, 16, bh2, fillS(p, m, role)); }
    if (i === 2) datumState(g, p, m, fam, cx - 12, Y(c[3]) - 4, 24, Y(c[2]) - Y(c[3]) + 8, 6); });
}
function waterfallCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Profit bridge'); if (st === 'empty') return chartEmpty(g, p, m, P);
  const bh = P.h - 26, Y = (v) => P.y + bh * (1 - v), steps = Array.of(Array.of(0, 0.5, 'chart-series-1', 'Start'), Array.of(0.5, 0.75, 'success-ink', 'Sales'), Array.of(0.75, 0.6, 'danger-ink', 'Costs'), Array.of(0.6, 0.68, 'success-ink', 'Other'), Array.of(0, 0.68, 'chart-series-1', 'End'));
  steps.forEach((s, i) => { const bx = P.x + 24 + i * 52, top = Math.max(s[0], s[1]), bot = Math.min(s[0], s[1]);
    rect(g, 'Bar', bx, Y(top), 32, Y(bot) - Y(top), fillS(p, m, s[2]), 3);
    if (i < 4) rect(g, 'Connector', bx + 32, Y(s[1]) - 0.5, 20, 1, fillS(p, m, 'chart-axis'));
    cpt(g, s[3], m, bx - 10, P.y + P.h - 18, 52, { name: 'Axis label', align: 'center', color: MU(p, m).sketch });
    if (i === 2) datumState(g, p, m, fam, bx - 4, Y(top) - 4, 40, Y(bot) - Y(top) + 8, 6); });
}
function bulletCell(g, id, st, fam, p, m, x, y) {
  const W = 320, F = SPF();
  lbl(g, 'Revenue', m, x, y, 120, { name: 'Measure', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Target €50k', m, x + W - 120, y + 2, 120, { name: 'Target label', align: 'right', color: MU(p, m).sketch });
  Array.of(1, 0.75, 0.5).forEach((k, i) => rect(g, 'Range band', x, y + 32, W * k, 24, fillS(p, m, 'haze-fill', 0.5 + 0.25 * i), i === 0 ? 6 : Array.of(6, 0, 0, 6)));
  if (st !== 'empty') rect(g, 'Measure bar', x, y + 40, W * 0.68, 8, fillS(p, m, 'primary'), Array.of(0, 4, 4, 0));
  rect(g, 'Target', x + W * 0.82 - 1, y + 28, 2, 32, fillS(p, m, 'text'));
  if (fam === 'focus') focusRing(g, p, m, x, y + 32, W, 24, 6);
  if (st === 'empty') cpt(g, 'No measure yet: ranges and target only', m, x, y + 66, 300, { name: 'Note', color: MU(p, m).sketch });
}
function boxPlotCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Response time'); if (st === 'empty') return chartEmpty(g, p, m, P);
  chartGrid(g, p, m, P, 3, Array.of('0', '200', '400', '600')); const bh = P.h - 26, Y = (v) => P.y + bh * (1 - v), B = Array.of(Array.of(0.1, 0.3, 0.42, 0.55, 0.8), Array.of(0.2, 0.4, 0.5, 0.62, 0.9), Array.of(0.05, 0.2, 0.28, 0.4, 0.6));
  B.forEach((b, i) => { const cx = P.x + 76 + i * 72, w = 32;
    rect(g, 'Whisker', cx - 0.75, Y(b[4]), 1.5, Y(b[3]) - Y(b[4]), fillS(p, m, 'chart-axis')); rect(g, 'Whisker', cx - 0.75, Y(b[1]), 1.5, Y(b[0]) - Y(b[1]), fillS(p, m, 'chart-axis'));
    rect(g, 'Cap', cx - w / 2, Y(b[4]), w, 1.5, fillS(p, m, 'chart-axis')); rect(g, 'Cap', cx - w / 2, Y(b[0]), w, 1.5, fillS(p, m, 'chart-axis'));
    rect(g, 'Box', cx - w / 2, Y(b[3]), w, Y(b[1]) - Y(b[3]), { fills: Array.of(solid(hexA(col(p, m, 'chart-series-' + (i + 1)).rgb, 0.3))), borders: Array.of({ color: colourRef(p, m, 'chart-series-' + (i + 1)), thickness: 1.5, position: 'Inside', fillType: 'Color' }) });
    rect(g, 'Median', cx - w / 2, Y(b[2]), w, 2, fillS(p, m, 'chart-series-' + (i + 1)));
    if (i === 1) datumState(g, p, m, fam, cx - w / 2 - 4, Y(b[4]) - 4, w + 8, Y(b[0]) - Y(b[4]) + 8, 6); });
  ovalS(g, 'Outlier', P.x + 148 - 3, Y(0.97) - 3, 6, 6, strokeS(p, m, 'chart-series-2', 1.5));
}
function histogramCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Order sizes'); if (st === 'empty') return chartEmpty(g, p, m, P);
  chartGrid(g, p, m, P, 3, Array.of('0', '20', '40', '60')); const bh = P.h - 26, v = Array.of(0.2, 0.45, 0.7, 0.9, 0.75, 0.5, 0.3, 0.15), bw = (P.w - 48) / v.length;
  v.forEach((k, i) => { const bx = P.x + 44 + i * bw, h = bh * k; rect(g, 'Bin', bx, P.y + bh - h, bw, h, { fills: Array.of(solid(colourRef(p, m, 'chart-series-1'))), borders: Array.of({ color: colourRef(p, m, 'surface'), thickness: 0.5, position: 'Inside', fillType: 'Color' }) }, i === 0 ? Array.of(4, 0, 0, 0) : i === v.length - 1 ? Array.of(0, 4, 0, 0) : 0); if (i === 3) datumState(g, p, m, fam, bx - 3, P.y + bh - h - 3, bw + 6, h + 6, 6); });
}
function geoCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Sales by region'); if (st === 'empty') return chartEmpty(g, p, m, P);
  const hex = (cx, cy, r) => { const o = Array.of(); for (let i = 0; i < 6; i++) { const a = (60 * i + 30) * Math.PI / 180; o.push(Array.of(cx + r * Math.cos(a), cy + r * Math.sin(a))); } return o; };
  const R = 24, cells = Array.of(Array.of(0, 0, 0.3), Array.of(1, 0, 0.7), Array.of(2, 0, 0.5), Array.of(0.5, 1, 0.9), Array.of(1.5, 1, 0.4), Array.of(2.5, 1, 0.6), Array.of(1, 2, 0.2), Array.of(2, 2, 0.8));
  cells.forEach((c, i) => { const cx = P.x + 60 + c[0] * R * 1.74, cy = P.y + 26 + c[1] * R * 1.5;
    poly(g, 'Region', hex(cx, cy, R), { fills: Array.of(solid(hexA(col(p, m, 'chart-series-1').rgb, 0.15 + 0.8 * c[2]))), borders: Array.of({ color: colourRef(p, m, 'rim'), thickness: 1, position: 'Inside', fillType: 'Color' }) });
    if (i === 3) datumState(g, p, m, fam, cx - R, cy - R, 2 * R, 2 * R, R); });
  cpt(g, 'Low', m, P.x + P.w - 110, P.y + P.h - 18, 40, { name: 'Scale', color: MU(p, m).sketch }); rect(g, 'Scale ramp', P.x + P.w - 80, P.y + P.h - 13, 48, 8, { borders: [], fills: Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: { x: 0, y: 0.5 }, to: { x: 1, y: 0.5 }, stops: Array.of({ position: 0, color: hexA(col(p, m, 'chart-series-1').rgb, 0.15) }, { position: 1, color: hexA(col(p, m, 'chart-series-1').rgb, 0.95) }) } }) }, 4);
}
function networkCell(g, id, st, fam, p, m, x, y) {
  const P = chartFrame(g, p, m, x, y, 'Who works with whom'); if (st === 'empty') return chartEmpty(g, p, m, P);
  const N6 = Array.of(Array.of(0.15, 0.3, 28), Array.of(0.45, 0.15, 36), Array.of(0.8, 0.3, 24), Array.of(0.3, 0.8, 24), Array.of(0.6, 0.7, 32), Array.of(0.9, 0.85, 20)), E = Array.of(Array.of(0, 1), Array.of(1, 2), Array.of(1, 4), Array.of(0, 3), Array.of(3, 4), Array.of(4, 5), Array.of(2, 4));
  const at = (n) => Array.of(P.x + n[0] * P.w, P.y + n[1] * P.h);
  E.forEach((e) => { const i0 = e[0], i1 = e[1], n0 = N6[i0], n1 = N6[i1]; poly(g, 'Edge', Array.of(at(n0), at(n1)), strokeS(p, m, 'chart-axis', 1), false); });
  N6.forEach((n, i) => { const c = at(n), s = n[2]; ovalS(g, 'Node', c[0] - s / 2, c[1] - s / 2, s, s, { fills: Array.of(solid(colourRef(p, m, 'haze-fill'))), borders: Array.of({ color: colourRef(p, m, 'chart-series-1'), thickness: 1.5, position: 'Inside', fillType: 'Color' }) }); if (i === 1) datumState(g, p, m, fam, c[0] - s / 2 - 4, c[1] - s / 2 - 4, s + 8, s + 8, s / 2 + 4); });
}
const CHART_DRAW = { 'chart-surface': chartSurfaceCell, 'bar-chart': barCell, 'line-chart': lineCell, 'area-chart': lineCell, 'pie-chart': pieCell, 'donut-chart': pieCell, 'scatter-chart': scatterCell, 'radar-chart': radarCell, 'spark-line': sparkCell, gauge: gaugeCell, heatmap: heatmapCell, 'funnel-chart': funnelCell, 'chart-legend': legendCell, 'chart-tooltip': chartTooltipCell, 'calendar-heatmap': heatmapCell, treemap: treemapCell, sankey: sankeyCell, 'candlestick-chart': candleCell, 'waterfall-chart': waterfallCell, 'bullet-chart': bulletCell, 'box-plot': boxPlotCell, histogram: histogramCell, 'geo-map': geoCell, 'network-graph': networkCell };
// ---- batch 5: media. The stage keeps the content radius; the transport is a Resin pill over it with
// Haze behind the time readouts; caption cues sit on Stone; the settings menu is Frost; gallery and
// lightbox viewers sit on the overlay scrim.
function playGlyph(g, x, y, s, ink) { return drawIcon(g, 'play', x, y, s, ink); } // IC-1.1
function pauseGlyph(g, x, y, s, ink) { return drawIcon(g, 'pause', x, y, s, ink); } // IC-1.1
function replayGlyph(g, p, m, x, y, s, ink) { return drawIcon(g, 'refresh', x + 2, y + 2, s - 4, ink); } // IC-1.1: the replay arc was drawn 2pt inside its box
// The transport: a Resin pill around 44 controls, 16 in (10A grows core's 58 to 76, as fields grew
// under R-46), a scrub track, the time on a compact Haze pill; neighbours 16 apart.
function settingsGlyph(g, x, y, s, ink) { return drawIcon(g, 'settings', x, y, s, ink); } // IC-1.1
function transport(g, p, m, fam, st, x, y, w, o) {
  o = o || {}; const F = SPF(), N = F.nest, C = 44, H = C + 2 * N + 4, ink = TX(p, m), tw = 88, /* 2 more each side: a pressed control drops 2 */ ex = o.extra || Array.of();
  resinPanel(g, p, m, x, y, w, H, 'Transport / Resin', H / 2);
  const bx = x + N + 2, by = y + N + 2, playing = st === 'playing' || st === 'captions-on' || st === 'settings-open';
  const icon = st === 'ended' ? ((gg, ix, iy, sz, ik) => replayGlyph(gg, p, m, ix, iy, sz, ik)) : playing ? pauseGlyph : playGlyph;
  const bs = fam === 'held' ? 'loading' : fam === 'focus' ? 'focus' : fam === 'dipped' && st === 'playing' ? 'pressed' : 'default';
  ctl(g, p, m, 'neutral', bs, bx, by, null, { h: C, w: C, icon: bs === 'loading' ? null : icon, iconSize: 16, name: 'Play' }); /* held: the ring takes the glyph's place */
  const tx = x + w - N - 2 - ex.length * (C + F.beside) - tw, trX = bx + C + F.beside, trW = tx - F.beside - trX, v = st === 'idle' ? 0 : st === 'ended' ? 1 : 0.38, ty = y + H / 2 - 3;
  trackWell(g, p, m, trX, ty, trW, 6, 3, Array.of(solid(colourRef(p, m, 'primary-soft'))));
  if (v) rounded(new ShapePath({ name: 'Value fill', parent: g, frame: new Rectangle(trX, ty, Math.max(6, trW * v), 6), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: [] } }), 3);
  if (st === 'buffering') rounded(new ShapePath({ name: 'Buffered', parent: g, frame: new Rectangle(trX + trW * v, ty, trW * 0.2, 6), style: { fills: Array.of(solid(hexA(col(p, m, 'primary').rgb, 0.4))), borders: [] } }), 3);
  hazePlate(g, p, m, 'Haze', tx, y + (H - 40) / 2, tw, 40, 'Time / Haze', 20);
  cpt(g, st === 'idle' ? '0:00 / 3:24' : st === 'ended' ? '3:24 / 3:24' : '1:18 / 3:24', m, tx, y + (H - 18) / 2, tw, { name: 'Time readout', align: 'center', color: ink.sketch, weight: 600 });
  ex.forEach((k, i) => { const ox = tx + tw + F.beside + i * (C + F.beside), on = (k === 'cc' && st === 'captions-on') || (k === 'gear' && st === 'settings-open');
    ctl(g, p, m, 'neutral', on ? 'pressed' : 'default', ox, by, k === 'cc' ? 'CC' : null, { h: C, w: C, icon: k === 'cc' ? null : settingsGlyph, iconSize: 16, name: k === 'cc' ? 'Captions' : 'Settings', tint: on, labelInk: on ? BP().markInk : null }); });
  return H;
}
function videoCell(g, id, st, fam, p, m, x, y) {
  const big = st === 'full-screen', pip = st === 'picture-in-picture', W = 384, Hs = 288, F = SPF(); /* 4:3, an aspect the product may set */
  if (pip) { dashedBox(g, p, m, 'Region / page', x, y, W, Hs, SEED.shape.radius); cpt(g, 'The page keeps scrolling', m, x + F.textEdge, y + F.textLine, 240, { name: 'Note', color: MU(p, m).sketch });
    const pw = 208, ph = 156, px = x + W - pw - 12, py = y + Hs - ph - 12; imageRect(g, p, m, 'Stage / picture in picture', px, py, pw, ph, 18); pauseGlyph(g, px + pw / 2 - 12, py + ph / 2 - 12, 24, col(p, m, 'surface')); return; }
  const stage = new Group({ name: 'Stage', parent: g }); imageRect(stage, p, m, 'Stage / video', x, y, W, Hs, big ? 0 : SEED.shape.radius); dimPart(stage, fam === 'quiet');
  if (st === 'idle') { const c = 64; ctl(g, p, m, 'neutral', 'default', x + (W - c) / 2, y + (Hs - 88 - c) / 2, null, { h: c, w: c, icon: playGlyph, iconSize: 24, name: 'Big play' }); }
  if (st === 'captions-on') { const cw = 248, cy = y + Hs - 80 - 12 - 16 - 40; materialPlate(g, 'Stone', p, m, x + (W - cw) / 2, cy, cw, 40).name = 'Caption cue / Stone'; cpt(g, 'We shipped it on Friday.', m, x + (W - cw) / 2, cy + 11, cw, { name: 'Caption', align: 'center', color: TX(p, m).sketch, weight: 700 }); }
  transport(g, p, m, fam, st, x + 12, y + Hs - 80 - 12, W - 24, { extra: Array.of('cc', 'gear') });
  if (st === 'settings-open') menuPanel(g, p, m, x + W - 12 - 200, y + Hs - 80 - 12 - 12 - (3 * 48 + 32), 200, Array.of('Quality', 'Speed', 'Captions'), {});
  if (big) cpt(g, 'Full screen: the stage drops its radius; the transport keeps its pill', m, x, y + Hs + 12, W, { name: 'Note', color: MU(p, m).sketch });
}
function audioCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 384, art = 64, H = F.textLine + art + F.gap + 80 + N, hx = x + N, hy = y + N, hw = W - 2 * N; // R-10: the card's Haze in a Resin frame
  resinPanel(g, p, m, x, y, W, H + 2 * N, 'Card frame / Resin', FR()); hazePlate(g, p, m, 'Haze', hx, hy, hw, H, 'Audio card / Haze', IR());
  const ag = new Group({ name: 'Cover', parent: g }); imageRect(ag, p, m, 'Cover art', hx + F.textEdge, hy + F.textLine, art, art, 14); dimPart(ag, fam === 'quiet');
  lbl(g, 'Field notes, ep. 12', m, hx + F.textEdge + art + F.gap, hy + F.textLine + 8, hw - 2 * F.textEdge - art - F.gap, { name: 'Track title', color: TX(p, m).sketch, weight: 700 });
  cpt(g, st === 'ended' ? 'Finished · play again' : 'Meridian Radio', m, hx + F.textEdge + art + F.gap, hy + F.textLine + 34, 200, { name: 'Track artist', color: MU(p, m).sketch });
  transport(g, p, m, fam, st, hx + N, hy + F.textLine + art + F.gap, hw - 2 * N, { extra: Array.of('gear') });
  if (st === 'settings-open') menuPanel(g, p, m, x + W - 200, y + H + 2 * N + 12, 200, Array.of('Speed 1×', 'Sleep timer'), {});
}
function mediaControlsCell(g, id, st, fam, p, m, x, y) { transport(g, p, m, fam, st, x, y, 336, {}); }
const THUMBS = 6;
function galleryCell(g, id, st, fam, p, m, x, y) {
  if (st === 'open') { sceneBox(g, p, m, x, y, (sc, w, h) => { mirage(sc, p, m, 0, 0, w, h); imageRect(sc, p, m, 'Viewer / image', 24, 32, w - 48, h - 96, 0); cpt(sc, '3 of 6', m, 0, h - 44, w, { name: 'Counter', align: 'center', color: TX(p, m).sketch, weight: 700 }); }, { button: false }); return; }
  const t = 96, gp = SPF().beside, N = SPF().nest; resinPanel(g, p, m, x, y, 2 * N + 3 * t + 2 * gp, 2 * N + 2 * t + gp, 'Gallery frame / Resin', FR()); /* R-10 */
  for (let i = 0; i < THUMBS; i++) { const tx = x + N + (i % 3) * (t + gp), ty = y + N + Math.floor(i / 3) * (t + gp);
    hazePlate(g, p, m, 'Haze', tx, ty, t, t, 'Thumbnail / Haze', 18); imageRect(g, p, m, 'Thumbnail image', tx + 4, ty + 4, t - 8, t - 8, 14);
    if (i === 2 && fam === 'focus') focusRing(g, p, m, tx, ty, t, t, 18); }
}
function lightboxCell(g, id, st, fam, p, m, x, y) {
  sceneBox(g, p, m, x, y, st === 'hidden' ? null : (sc, w, h) => { mirage(sc, p, m, 0, 0, w, h); const iw = 168, ih = 210; imageRect(sc, p, m, 'Item / own aspect', (w - iw) / 2, 16, iw, ih, 18);
    const cx = w - 12 - 44; const P = inShell(sc, p, m, fam === 'focus' ? 'focus' : 'rest', cx, 12, 44, 44, 22); GLYPH.close(sc, cx + 13, 12 + 13 + P.dy, 18, TX(p, m)); }, { button: st === 'hidden' });
}
const MEDIA_DRAW = { 'video-player': videoCell, 'audio-player': audioCell, 'media-controls': mediaControlsCell, gallery: galleryCell, lightbox: lightboxCell };
// ---- batch 5: commerce. Content fills are Haze in a frame (Resin when it answers, Frost when it only
// shows, R-9/R-10); option fills are Haze pills that dip when chosen (9A, R-31 tint); wells dip.
const FILTER_OPTS = Array.of(Array.of('S', 'M', 'L'), Array.of('Navy', 'Sand')), RECENT_N = Array.of('Overshirt', 'Tote bag', 'Cap'), RECENT_P = Array.of('€38.40', '€44.00', '€19.00');
function starPts(cx, cy, R) { const o = Array.of(); for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * Math.PI / 180, r = i % 2 ? R * 0.45 : R; o.push(Array.of(cx + r * Math.cos(a), cy + r * Math.sin(a))); } return o; }
function stars(g, p, m, x, y, s, v) { const S = new Group({ name: 'Icon set / rating', parent: g }); for (let i = 0; i < 5; i++) drawIcon(S, 'star-filled', x + i * (s + 4), y, s, col(p, m, i < Math.round(v) ? 'primary' : 'edge')); S.adjustToFit(); return 5 * s + 16; } // IC-1: a shown rating (a rating control's stars are its marks and keep their drawing)
function heart(g, p, m, x, y, s, ink, on) { const S = s * 1.16; return drawIcon(g, on ? 'heart-filled' : 'heart', x + (s - S) / 2, y + (s - S) / 2, S, ink); } // IC-1.1: grows in place
function strike(g, p, m, x, y, w) { return rect(g, 'Strike', x, y, w, 1.5, fillS(p, m, 'muted')); }
// A Haze option pill or card that takes the family: dipped (with the R-31 tint), convex, focus, quiet.
function option(g, p, m, id, st, fam, x, y, w, h, r, on) {
  const part = new Group({ name: 'Option', parent: g });
  hazePlate(part, p, m, on && fam === 'dipped' ? 'Haze dipped' : on && fam === 'convex' ? 'Haze raised' : 'Haze', x, y, w, h, 'Option / Haze', r);
  if (on && fam === 'dipped' && tint3(id, st, fam)) selectedTint(part, p, m, x, y, w, h, r);
  if (on && fam === 'focus') focusRing(part, p, m, x, y, w, h, r);
  return part;
}
function priceCell(g, id, st, fam, p, m, x, y) {
  if (id === 'price-range') { tstyle(g, '€24.00 – €48.00', m, 'heading', x, y, 240, 26, { name: 'Price range', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Matches price: tabular figures', m, x, y + 36, 260, { name: 'Note', color: MU(p, m).sketch }); return; }
  tstyle(g, '€38.40', m, 'heading', x, y, 90, 26, { name: 'Price', color: TX(p, m).sketch, weight: 700 });
  cpt(g, '€48.00', m, x + 98, y + 5, 60, { name: 'Was price', color: MU(p, m).sketch }); strike(g, p, m, x + 98, y + 14, 46);
  Array.of('€38.40', '€124.00', '€9.90').forEach((t, i) => cpt(g, t, m, x, y + 44 + i * 22, 72, { name: 'Column price', align: 'right', color: TX(p, m).sketch, weight: 600 }));
  cpt(g, 'Tabular figures align a column', m, x + 88, y + 66, 220, { name: 'Note', color: MU(p, m).sketch });
}
function discountCell(g, id, st, fam, p, m, x, y) { badgePill(g, p, m, x, y, '−20%', 'success', SPS().textEdge); cpt(g, 'Haze pill, the success accent on its figure', m, x, y + 44, 300, { name: 'Note', color: MU(p, m).sketch }); }
function qtyStepper(g, p, m, fam, st, x, y) {
  const W = 168, H = 76, N = SPF().nest, wh = 44, P = inShell(g, p, m, fam === 'focus' ? 'focus' : 'rest', x, y, W, H, H / 2), dy = P.dy, ink = TX(p, m), K = SEED.control;
  inWell(g, p, m, x + N + wh + 4, y + N + dy, W - 2 * N - 2 * wh - 8, wh, wh / 2);
  lbl(g, '2', m, x + N + wh + 4, y + N + dy + 11.5, W - 2 * N - 2 * wh - 8, { name: 'Quantity', align: 'center', color: ink.sketch, weight: 700 });
  if (fam === 'convex') faceLayer(g, p, m, K.states.hover.face, x + W - N - wh, y + N + dy, wh, wh, wh / 2);
  const mn = new Group({ name: 'Stepper / decrease', parent: g }), pl = new Group({ name: 'Stepper / increase', parent: g });
  GLYPH.minus(mn, x + N + 13, y + N + dy + 13, 18, ink); GLYPH.plus(pl, x + W - N - wh + 13, y + N + dy + 13, 18, ink); mn.adjustToFit(); pl.adjustToFit();
  if (st === 'at-min') mn.style.opacity = K.states.disabled.opacity; if (st === 'at-max') pl.style.opacity = K.states.disabled.opacity;
  return W;
}
function qtyCell(g, id, st, fam, p, m, x, y) {
  const part = new Group({ name: 'Part', parent: g }); qtyStepper(part, p, m, fam, st, x, y); dimPart(part, fam === 'quiet');
  if (st === 'at-min' || st === 'at-max') cpt(g, st === 'at-min' ? 'At 1: decrease rests at the disabled opacity' : 'At stock: increase rests at the disabled opacity', m, x, y + 88, 320, { name: 'Note', color: MU(p, m).sketch });
}
function variantCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 336, H = 2 * N + 44 + F.beside + 44;
  resinPanel(g, p, m, x, y, W, H, 'Variants / Resin', FR());
  let ox = x + N;
  Array.of('S', 'M', 'L', 'XL').forEach((t, i) => { const w = t.length > 1 ? 60 : 52, on = i === 1, gone = i === 3 && st === 'unavailable';
    const part = option(g, p, m, id, st, on ? fam : 'rest', ox, y + N, w, 44, 22, on);
    lbl(part, t, m, ox, y + N + 11.5, w, { name: 'Option label', align: 'center', color: (on && fam === 'dipped' ? col(p, m, BP().markInk) : TX(p, m)).sketch, weight: on && fam === 'dipped' ? 800 : 600 });
    if (gone) { strike(part, p, m, ox + 14, y + N + 22, w - 28); dimPart(part, true); }
    ox += w + F.beside; });
  ox = x + N; Array.of('#2F3A56FF', '#C8A27AFF', '#7A9E87FF').forEach((c, i) => { const s = 44, sy = y + N + 44 + F.beside; swatchAt(g, p, m, ox, sy, s, c, i === 0 && fam === 'dipped', false); ox += s + F.beside; });
}
function stockCell(g, id, st, fam, p, m, x, y) {
  const sig = sigFor(fam, st), ink = sig ? col(p, m, sig + '-ink') : MU(p, m), part = new Group({ name: 'Part', parent: g });
  tstyle(part, '€38.40', m, 'heading', x, y, 90, 26, { name: 'Price', color: TX(p, m).sketch, weight: 700 });
  const t = st === 'in-stock' ? 'In stock' : st === 'low' ? 'Only 3 left' : st === 'backorder' ? 'Ships in 3 weeks' : 'Out of stock';
  if (sig) { sigDot(part, p, m, sig, x + 106, y - 1); cpt(part, t, m, x + 106 + IWELL(28) + 8, y + 4, 180, { name: 'Stock', color: ink.sketch, weight: 700 }); }
  else cpt(part, t, m, x + 106, y + 4, 180, { name: 'Stock', color: ink.sketch, weight: 700 });
  dimPart(part, fam === 'quiet');
}
function productCardBody(g, p, m, id, st, fam, x, y, w, live) {
  const F = SPF(), N = F.nest, ih = 128, hh = ih + 2 * F.textLine + 21 + 8 + 26 + 8;
  const part = new Group({ name: 'Card', parent: g });
  fill4(part, p, m, live, famMat(fam), x, y, w, hh, 'Card / Haze');
  if (fam === 'focus') focusRing(part, p, m, x, y, w, hh, IR());
  imageRect(part, p, m, 'Product image', x + 8, y + 8, w - 16, ih - 8, IR() - 8);
  lbl(part, 'Linen overshirt', m, x + F.textEdge, y + ih + F.textLine, w - 2 * F.textEdge, { name: 'Product name', color: TX(p, m).sketch, weight: 700 });
  tstyle(part, st === 'unavailable' ? 'Sold out' : '€38.40', m, 'subheading', x + F.textEdge, y + ih + F.textLine + 29, 120, 22, { name: 'Price', color: (st === 'unavailable' ? MU(p, m) : TX(p, m)).sketch, weight: 700 });
  dimPart(part, fam === 'quiet');
  return hh;
}
function productCardCell(g, id, st, fam, p, m, x, y) {
  const N = SPF().nest, W = 232, live = st !== 'unavailable', hh = 128 + 48 + 21 + 8 + 26 + 8;
  frame4(g, p, m, live, x, y, W, hh + 2 * N, 'Card frame');
  productCardBody(g, p, m, id, st, fam, x + N, y + N, W - 2 * N, live);
}
function productGalleryCell(g, id, st, fam, p, m, x, y) {
  if (st === 'zoomed') { sceneBox(g, p, m, x, y, (sc, w, h) => { mirage(sc, p, m, 0, 0, w, h); imageRect(sc, p, m, 'Viewer / zoomed', 12, 12, w - 24, h - 24, 0); }, { button: false }); return; }
  const F = SPF(), N = F.nest, W = 320, mh = 200, t = 60;
  resinPanel(g, p, m, x, y, W, mh + t + 3 * N, 'Gallery / Resin', FR());
  imageRect(g, p, m, 'Main image', x + N, y + N, W - 2 * N, mh, IR());
  for (let i = 0; i < 4; i++) { const tx = x + N + i * (t + F.beside), ty = y + 2 * N + mh, on = i === 0;
    hazePlate(g, p, m, on ? 'Haze dipped' : 'Haze', tx, ty, t, t, 'Thumbnail / Haze', 18); imageRect(g, p, m, 'Thumbnail image', tx + 6, ty + 6, t - 12, t - 12, 12);
    if (on && fam === 'focus') focusRing(g, p, m, tx, ty, t, t, 18); }
}
function cartRow(g, p, m, id, st, fam, x, y, w, live) {
  const F = SPF(), H = 104, part = new Group({ name: 'Row', parent: g });
  fill4(part, p, m, live, 'Haze', x, y, w, H, 'Cart item / Haze');
  if (fam === 'focus') focusRing(part, p, m, x, y, w, H, IR());
  imageRect(part, p, m, 'Thumbnail', x + 16, y + 16, 72, 72, 14);
  lbl(part, 'Linen overshirt', m, x + 16 + 72 + F.gap, y + F.textLine, 150, { name: 'Item name', color: TX(p, m).sketch, weight: 700 });
  cpt(part, st === 'removed' ? 'Removed · Undo' : 'Size M · Qty 2', m, x + 16 + 72 + F.gap, y + F.textLine + 28, 150, { name: 'Item detail', color: (st === 'removed' ? col(p, m, 'primary') : MU(p, m)).sketch, weight: st === 'removed' ? 700 : 400 });
  if (fam === 'held') heldRing(part, p, m, x + w - F.textEdge - SEED.control.states.loading.progress.size, y + F.textLine + 2);
  else tstyle(part, '€76.80', m, 'subheading', x + w - F.textEdge - 80, y + F.textLine, 80, 22, { name: 'Line total', align: 'right', color: TX(p, m).sketch, weight: 700 });
  dimPart(part, fam === 'quiet');
  return H;
}
function cartItemCell(g, id, st, fam, p, m, x, y) { const N = SPF().nest, W = 352; frame4(g, p, m, true, x, y, W, 104 + 2 * N, 'Cart frame'); cartRow(g, p, m, id, st, fam, x + N, y + N, W - 2 * N, true); }
function sumRows(g, p, m, rows, x, y, w) { rows.forEach((r, i) => { const last = i === rows.length - 1; if (last) hline(g, p, m, x, y + i * 32 - 8, w); cpt(g, r[0], m, x, y + i * 32, 140, { name: 'Summary label', color: (last ? TX(p, m) : MU(p, m)).sketch, weight: last ? 700 : 400 }); cpt(g, r[1], m, x + w - 100, y + i * 32, 100, { name: 'Summary value', align: 'right', color: TX(p, m).sketch, weight: last ? 800 : 600 }); }); }
function cartSummaryCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 336, hh = st === 'empty' ? 132 : 3 * 32 + 16 + 44 + 2 * F.textLine + 8;
  resinPanel(g, p, m, x, y, W, hh + 2 * N, 'Summary frame / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, W - 2 * N, hh, 'Summary / Haze', IR());
  const ix = x + N + F.textEdge, iw = W - 2 * N - 2 * F.textEdge;
  if (st === 'empty') { lbl(g, 'Your basket is empty', m, ix, y + N + F.textLine + 8, iw, { name: 'Empty title', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Saved items wait in your wishlist', m, ix, y + N + F.textLine + 36, iw, { name: 'Empty body', color: MU(p, m).sketch }); return; }
  sumRows(g, p, m, Array.of(Array.of('Subtotal', '€76.80'), Array.of('Delivery', '€4.00'), Array.of('Total', '€80.80')), ix, y + N + F.textLine, iw);
  const by = y + N + F.textLine + 3 * 32 + 16;
  if (fam === 'held') { ctl(g, p, m, 'primary', 'loading', ix, by, 'Updating', { h: 44, w: iw, name: 'Checkout' }); }
  else ctl(g, p, m, 'primary', 'default', ix, by, 'Checkout', { h: 44, w: iw, name: 'Checkout' });
}
function couponCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = RIM(id), W = 336, H = 44 + 2 * N, sig = sigFor(fam, st), bw = 96; y += 22; /* R-50: the well and Apply sit 12pt inside the shell */ const P = inShell(g, p, m, fam === 'focus' ? 'focus' : 'rest', x, y, W, H, H / 2), dy = P.dy;
  text(g, 'Discount code', TYm(m) + 'caption', new Rectangle(x, y - 22, 200, 18), { name: 'Field label', color: TX(p, m).sketch, weight: 600 });
  const ww = W - 2 * N - bw - F.beside; inWell(g, p, m, x + N, y + N + dy, ww, 44, 22, { sig });
  if (fam === 'focus') bar(g, 'Caret', x + N + F.textEdge, y + N + dy + 12, 2, 20, TX(p, m));
  bdy(g, st === 'at-rest' || st === 'focus-visible' ? 'Enter a code' : 'SPRING20', m, x + N + F.textEdge + (fam === 'focus' ? 6 : 0), y + N + dy + 11, ww - 2 * F.textEdge, 22, { name: 'Value', color: (st === 'at-rest' || st === 'focus-visible' ? MU(p, m) : sig ? col(p, m, sig + '-ink') : TX(p, m)).sketch });
  ctl(g, p, m, 'neutral', fam === 'held' ? 'loading' : 'default', x + W - N - bw, y + N + dy, fam === 'held' ? null : 'Apply', { h: 44, w: bw, name: 'Apply' });
  if (sig) helperLine(g, p, m, x + N, y + H + 8 + dy, W, sig, st === 'applied' ? '20% off applied' : 'This code has expired');
}
function checkoutSteps(g, p, m, id, st, fam, x0, y0, raised) {
  const F = SPF(), N = F.nest, sig = sigFor(fam, st), steps = Array.of('Basket', 'Delivery', 'Payment'), gap = 16, x = x0 + N, y = y0 + N, SH = IHOLD(g, GLYPH.check, 16, IHOLD(g, GLYPH.alert, 16, 44, F.edge), F.edge); let sx = x; // R-67: a step grows to hold its 1.5x glyph
  const widthOf = (t, i) => { const subj = i === 1, glyph = i === 0 || (subj && (st === 'complete' || !!sig)); return (glyph ? F.edge + IBOX(16) + F.gap : F.textEdge) + textW(g, t, m, 'caption', 800) + F.textEdge; };
  let W = 2 * N + 2 * gap; steps.forEach((t, i) => { W += widthOf(t, i); }); resinPanel(g, p, m, x0, y0, W, SH + 2 * N, 'Steps frame / Resin', (SH + 2 * N) / 2); /* R-10 */
  steps.forEach((t, i) => { const subj = i === 1, done = i === 0 || (subj && st === 'complete'), glyph = done || (subj && !!sig), tw = textW(g, t, m, 'caption', 800), w = (glyph ? F.edge + IBOX(16) + F.gap : F.textEdge) + tw + F.textEdge, part = new Group({ name: 'Step / ' + (i + 1), parent: g });
    if (i) rect(g, 'Connector', sx - gap + 4, y + SH / 2 - 0.75, gap - 8, 1.5, fillS(p, m, done || subj ? 'primary' : 'edge'));
    const mat = subj && fam === 'dipped' ? 'Haze dipped' : subj && fam === 'convex' ? 'Haze raised' : 'Haze'; hazePlate(part, p, m, mat, sx, y, w, SH, 'Step / Haze', SH / 2);
    if (raised && done) faceLayer(part, p, m, SEED.control.states.hover.face, sx, y, w, SH, SH / 2);
    if (subj && fam === 'dipped') selectedTint(part, p, m, sx, y, w, SH, SH / 2);
    if (subj && sig) part.layers[0].layers[0].style.borders = Array.of({ color: colourRef(p, m, sig + '-ink'), thickness: 1.5, position: 'Inside', fillType: 'Color' });
    if (subj && fam === 'focus') focusRing(part, p, m, sx, y, w, SH, SH / 2);
    const ink = subj && sig ? col(p, m, sig + '-ink') : subj && fam === 'dipped' ? col(p, m, BP().markInk) : done ? (DONE_DARK ? darker(p, m, 'primary', DONE_DARK) : col(p, m, 'primary')) : TX(p, m);
    let tx = sx + F.textEdge; if (glyph) { (subj && st === 'error' ? GLYPH.alert : GLYPH.check)(part, sx + F.edge + IPAD(16), y + (SH - 16) / 2, 16, ink); tx = sx + F.edge + IBOX(16) + F.gap; }
    cpt(part, t, m, tx, y + (SH - 18) / 2, tw, { name: 'Step label', color: ink.sketch, weight: subj && fam === 'dipped' ? 800 : 700 });
    part.adjustToFit(); sx += w + gap; });
}
function checkoutStepsCell(g, id, st, fam, p, m, x, y) {
  checkoutSteps(g, p, m, id, st, fam, x, y, false);
  if (st === 'complete') rect(g, 'Room for the 21A drawing', x, y, 10, 190, { fills: [], borders: [] });
  if (st === 'complete' && g.parent && g.parent.name !== 'measure') { const R = new Group({ name: 'Raised (21A) / checkout-steps / complete', parent: g.parent }); cpt(R, 'Raised (21A)', m, x, y + 88, 200, { name: 'Caption', color: MU(p, m).sketch, weight: 700 }); checkoutSteps(R, p, m, id, st, fam, x, y + 112, true); R.adjustToFit(); }
}
function choiceList(g, p, m, id, st, fam, x, y, rows, o) {
  const F = SPF(), N = F.nest, W = 336, rh = 68, H = 2 * N + rows.length * rh + (rows.length - 1) * F.beside, sig = sigFor(fam, st);
  resinPanel(g, p, m, x, y, W, H, 'Options / Resin', FR());
  rows.forEach((r, i) => { const ry = y + N + i * (rh + F.beside), on = i === 0, gone = st === 'unavailable' && i === rows.length - 1;
    const part = option(g, p, m, id, st, on ? fam : 'rest', x + N, ry, W - 2 * N, rh, IR(), on);
    if (on && sig) part.layers[0].layers[0].style.borders = Array.of({ color: colourRef(p, m, sig + '-ink'), thickness: 1.5, position: 'Inside', fillType: 'Color' });
    choiceBox(part, p, m, on && fam === 'dipped' ? 'dipped' : 'rest', on ? st : 'at-rest', x + N + F.edge, ry + (rh - 24) / 2, 'radio', on && (fam === 'dipped' || st === 'invalid'), false, null);
    lbl(part, r[0], m, x + N + F.edge + 24 + F.gap, ry + 14, 170, { name: 'Option title', color: (on && fam === 'dipped' ? col(p, m, BP().markInk) : TX(p, m)).sketch, weight: on && fam === 'dipped' ? 800 : 700 });
    cpt(part, r[1], m, x + N + F.edge + 24 + F.gap, ry + 37, 170, { name: 'Option detail', color: MU(p, m).sketch });
    if (r[2]) cpt(part, r[2], m, x + W - N - F.textEdge - 80, ry + 25, 80, { name: 'Option price', align: 'right', color: TX(p, m).sketch, weight: 700 });
    dimPart(part, gone); });
  if (sig) helperLine(g, p, m, x + N, y + H + 8, W, sig, o && o.msg ? o.msg : 'Choose a way to pay');
}
function paymentCell(g, id, st, fam, p, m, x, y) { choiceList(g, p, m, id, st, fam, x, y, Array.of(Array.of('Card', 'Ending 4242'), Array.of('Bank transfer', 'Two working days')), { msg: 'Check the card number' }); }
function shippingCell(g, id, st, fam, p, m, x, y) { choiceList(g, p, m, id, st, fam, x, y, Array.of(Array.of('Standard', '3–5 working days', '€4.00'), Array.of('Express', 'Next working day', '€12.00'))); }
function addressCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = RIM(id), W = 336, H = 44 + 2 * N, sig = sigFor(fam, st); // R-50 ("Yes", 6 December): the commerce fields take the 12pt rim
  Array.of(Array.of('Street', '12 Rua Augusta'), Array.of('Postcode', st === 'invalid' ? '11OO' : '1100-048')).forEach((f, i) => { const fy = y + 22 + i * (22 + H + 16), bad = sig && i === 1;
    text(g, f[0], TYm(m) + 'caption', new Rectangle(x, fy - 22, 200, 18), { name: 'Field label', color: TX(p, m).sketch, weight: 600 });
    const P = inShell(g, p, m, 'rest', x, fy, W, H, H / 2); inWell(g, p, m, x + N, fy + N + P.dy, W - 2 * N, 44, 22, { sig: bad ? sig : null });
    if (fam === 'held' && st === 'validating' && i === 1) heldRing(g, p, m, x + W - N - F.edge - SEED.control.states.loading.progress.size, fy + N + 14);
    bdy(g, f[1], m, x + N + F.textEdge, fy + N + P.dy + 11, W - 2 * N - 2 * F.textEdge - 24, 22, { name: 'Value', color: (bad ? col(p, m, sig + '-ink') : TX(p, m)).sketch });
    if (bad) helperLine(g, p, m, x + N, fy + H + 8, W, sig, 'Use the form 1234-567'); });
  const by = y + 2 * (22 + H) + 16 + (sig ? 42 : 16);
  ctl(g, p, m, 'primary', st === 'submitting' ? 'loading' : 'default', x, by, st === 'submitting' ? 'Saving' : 'Save address', { h: 44, name: 'Submit' });
}
function sigDot(g, p, m, sig, x, y) { const W = IWELL(28), d = (W - 28) / 2; ovalS(g, 'Symbol well', x, y - d, W, W, fillS(p, m, sig + '-surface')); const gl = sigGlyph(sig), gs = 12; gl(g, x + W / 2 - gs / 2, y + 14 - gs / 2, gs, col(p, m, sig + '-ink')); }
function orderCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 336, DD = (IWELL(28) - 28) / 2, hh = 2 * F.textLine + 28 + 2 * DD + 8 + 2 * 32, sig = sigFor(fam, st);
  resinPanel(g, p, m, x, y, W, hh + 2 * N, 'Order frame / Resin', FR());
  const part = new Group({ name: 'Part', parent: g }); hazePlate(part, p, m, 'Haze', x + N, y + N, W - 2 * N, hh, 'Order / Haze', IR());
  const ix = x + N + F.textEdge, iw = W - 2 * N - 2 * F.textEdge, ty = y + N + F.textLine, sx = ix + iw - 120, PS = SEED.control.states.loading.progress.size;
  lbl(part, 'Order 10482', m, ix, ty + DD + 3.5, 140, { name: 'Order title', color: TX(p, m).sketch, weight: 700 });
  if (fam === 'held') { heldRing(part, p, m, sx, ty + DD + (28 - PS) / 2); cpt(part, 'Pending', m, sx + PS + F.gap, ty + DD + 5, 120 - PS - F.gap, { name: 'Status', color: MU(p, m).sketch, weight: 700 }); }
  else if (sig) { sigDot(part, p, m, sig, sx, ty + DD); cpt(part, 'Shipped', m, sx + IWELL(28) + 8, ty + DD + 5, 84, { name: 'Status', color: col(p, m, sig + '-ink').sketch, weight: 700 }); }
  else cpt(part, st === 'cancelled' ? 'Cancelled' : 'Paid', m, sx + 36, ty + DD + 5, 84, { name: 'Status', color: MU(p, m).sketch, weight: 700 });
  sumRows(part, p, m, Array.of(Array.of('2 items', '€76.80'), Array.of('Total', '€80.80')), ix, ty + 28 + 2 * DD + 8 + 8, iw);
  dimPart(part, fam === 'quiet');
}
function deliveryCell(g, id, st, fam, p, m, x, y) {
  const part = new Group({ name: 'Part', parent: g });
  if (fam === 'held') { heldRing(part, p, m, x, y + 1); cpt(part, 'Checking delivery…', m, x + 24, y, 240, { name: 'Estimate', color: MU(p, m).sketch }); return; }
  GLYPH.calendar(part, x, y, 18, TX(p, m)); cpt(part, st === 'unavailable' ? 'Does not deliver to 1100' : 'Arrives Tue 9 Dec', m, x + 18 + 8, y, 240, { name: 'Estimate', color: TX(p, m).sketch, weight: 600 });
  dimPart(part, fam === 'quiet');
}
function wishlistCell(g, id, st, fam, p, m, x, y) {
  const s = 44, on = st === 'saved' || st === 'pressed';
  ctl(g, p, m, 'neutral', btnState(fam), x, y, null, { h: s, w: s, icon: (gg, ix, iy, sz, ik) => heart(gg, p, m, ix, iy, sz, on ? col(p, m, 'primary') : ik, st === 'saved'), iconSize: 12, name: 'Wishlist', tint: fam === 'dipped' && !!tint3(id, st, fam) });
  cpt(g, st === 'saved' ? 'Saved' : st === 'pressed' ? 'Pressed: dips' : 'Save for later', m, x + s + 16, y + 13, 200, { name: 'Note', color: MU(p, m).sketch });
}
function reviewCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 352, open = st === 'expanded', body = open ? 'Soft, holds its shape after washing, and the sleeves are long enough. Runs a little large; I took a size down.' : 'Soft, holds its shape after washing, and the sleeves…', bh = open ? 88 : 44, hh = 2 * F.textLine + 16 + 8 + 21 + 8 + bh + 8 + 21;
  frostPanel(g, p, m, x, y, W, hh + 2 * N, 'Review frame / Frost', FR()); hazePlate(g, p, m, framedContent('Haze', 'Frost'), x + N, y + N, W - 2 * N, hh, 'Review / Haze', IR());
  const ix = x + N + F.textEdge, iw = W - 2 * N - 2 * F.textEdge; let ry = y + N + F.textLine;
  stars(g, p, m, ix, ry, 16, 4); ry += 16 + 8;
  lbl(g, 'Wears well', m, ix, ry, iw, { name: 'Review title', color: TX(p, m).sketch, weight: 700 }); ry += 21 + 8;
  bdy(g, body, m, ix, ry, iw, bh, { name: 'Review body', color: TX(p, m).sketch }); ry += bh + 8;
  cpt(g, 'Mia C. · 2 Dec', m, ix, ry, 160, { name: 'Author', color: MU(p, m).sketch }); if (!open) cpt(g, 'Read more', m, ix + iw - 100, ry, 100, { name: 'Expand', align: 'right', color: col(p, m, 'primary').sketch, weight: 700 });
}
function ratingSummaryCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 336, hh = st === 'empty' ? 96 : 2 * F.textLine + 5 * 20 + 4 * 6;
  frostPanel(g, p, m, x, y, W, hh + 2 * N, 'Rating frame / Frost', FR()); hazePlate(g, p, m, framedContent('Haze', 'Frost'), x + N, y + N, W - 2 * N, hh, 'Rating / Haze', IR());
  const ix = x + N + F.textEdge, iw = W - 2 * N - 2 * F.textEdge;
  if (st === 'empty') { lbl(g, 'No reviews yet', m, ix, y + N + F.textLine, iw, { name: 'Empty title', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Be the first to review it', m, ix, y + N + F.textLine + 26, iw, { name: 'Empty body', color: MU(p, m).sketch }); return; }
  tstyle(g, '4.6', m, 'display', ix, y + N + F.textLine, 70, 38, { name: 'Average', color: TX(p, m).sketch, weight: 800 }); cpt(g, '128 reviews', m, ix, y + N + F.textLine + 46, 90, { name: 'Count', color: MU(p, m).sketch });
  const bx = ix + 100, bw = iw - 100 - 40, v = Array.of(0.72, 0.18, 0.06, 0.02, 0.02);
  v.forEach((k, i) => { const by = y + N + F.textLine + i * 26; cpt(g, String(5 - i), m, bx, by, 12, { name: 'Stars', color: MU(p, m).sketch }); const W2 = bw - 20;
    trackWell(g, p, m, bx + 20, by + 6, W2, 8, 4, Array.of(solid(colourRef(p, m, 'haze-fill')))); rect(g, 'Value fill', bx + 20, by + 6, Math.max(8, W2 * k), 8, fillS(p, m, 'primary'), 4); cpt(g, Math.round(k * 100) + '%', m, bx + bw + 4, by, 36, { name: 'Share', align: 'right', color: MU(p, m).sketch }); });
}
function filterCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 320, gh = 2 * F.textLine + 18 + 8 + 44, H = 2 * N + 2 * gh + F.beside;
  frostPanel(g, p, m, x, y, W, H, 'Filters / Frost', FR());
  Array.of('Size', 'Colour').forEach((t, gi) => { const gy = y + N + gi * (gh + F.beside); hazePlate(g, p, m, 'Haze raised', x + N, gy, W - 2 * N, gh, 'Group / Haze raised', IR());
    cpt(g, t, m, x + N + F.textEdge, gy + F.textLine, 120, { name: 'Group title', color: TX(p, m).sketch, weight: 700 });
    let cx = x + N + F.textEdge; FILTER_OPTS[gi].forEach((c, ci) => { const w = 2 * 16 + Math.round(c.length * 9.6), on = st === 'applied' && ci === 1, cyy = gy + F.textLine + 26;
      ctl(g, p, m, 'neutral', gi === 0 && ci === 1 && fam === 'convex' ? 'hover' : 'default', cx, cyy, c, { h: 44, w: w, name: on ? 'Chip / applied' : 'Chip', tint: on, labelInk: on ? BP().markInk : null });
      if (gi === 0 && ci === 0 && fam === 'focus') focusRing(g, p, m, cx, cyy, w, 44, 22); cx += w + F.beside; });
    if (gi === 0 && fam === 'held') heldRing(g, p, m, x + W - N - F.textEdge - SEED.control.states.loading.progress.size, gy + F.textLine + 1); });
  if (st === 'applied') cpt(g, '2 filters applied · Clear', m, x, y + H + 12, 300, { name: 'Applied note', color: col(p, m, 'primary').sketch, weight: 700 });
}
function sortCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = RIM(id), W = 240, H = 44 + 2 * N, open = st === 'open', /* R-50 */ P = inShell(g, p, m, open ? 'dipped' : fam === 'focus' ? 'focus' : fam === 'convex' ? 'convex' : 'rest', x, y, W, H, H / 2);
  if (open) dippedPatch(g, p, m, x, y + P.dy, W, H, H / 2);
  inWell(g, p, m, x + N, y + N + P.dy, W - 2 * N, 44, 22);
  bdy(g, 'Sort: Popular', m, x + N + F.textEdge, y + N + P.dy + 11, W - 2 * N - 2 * F.textEdge - 26, 22, { name: 'Value', color: TX(p, m).sketch });
  GLYPH.chevron(g, x + W - N - F.edge - 18, y + N + P.dy + 13, 18, TX(p, m));
  if (open) popover(g, p, m, x, y + H + 12, W, Array.of('Popular', 'Price: low first', 'Newest'), 1, 0);
}
function compareCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, cols = Array.of(120, 104, 128), W = 2 * N + 352, rows = Array.of(Array.of('Fabric', 'Linen', 'Linen', false), Array.of('Fit', 'Relaxed', 'Slim', true), Array.of('Price', '€38.40', '€44.00', true)), rh = 44, hh = (rows.length + 1) * rh + 16;
  resinPanel(g, p, m, x, y, W, hh + 2 * N, 'Table / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, W - 2 * N, hh, 'Table / Haze', IR());
  rect(g, 'Header band', x + N + 8, y + N + 8, W - 2 * N - 16, rh, fillS(p, m, 'primary-soft'), 18);
  rect(g, 'Sticky column', x + N + 8, y + N + 8 + rh, cols[0], rows.length * rh, fillS(p, m, 'haze-fill', 0.6), Array.of(0, 0, 0, 14));
  const cx = Array.of(x + N + 24, x + N + 24 + cols[0], x + N + 24 + cols[0] + cols[1]);
  Array.of('', 'Overshirt', 'Field shirt').forEach((t, i) => cpt(g, t, m, cx[i], y + N + 8 + 13, cols[i] - 16, { name: 'Header', color: col(p, m, 'on-primary-soft').sketch, weight: 700 }));
  rows.forEach((r, i) => { const ry = y + N + 8 + (i + 1) * rh; if (i) hline(g, p, m, x + N + 8, ry, W - 2 * N - 16);
    cpt(g, r[0], m, cx[0], ry + 13, cols[0] - 24, { name: 'Row label', color: TX(p, m).sketch, weight: 700 });
    Array.of(r[1], r[2]).forEach((v, j) => { cpt(g, v, m, cx[j + 1], ry + 13, cols[j + 1] - 32, { name: 'Cell', color: TX(p, m).sketch, weight: r[3] ? 800 : 400 }); });
    if (r[3]) { dot(g, p, m, 'Difference mark', x + W - N - 8 - F.edge - 8, ry + 18, 8, 'primary'); } });
  if (fam === 'focus') focusRing(g, p, m, cx[1] - 8, y + N + 8 + 2 * rh + 4, cols[1] - 4, rh - 8, 12);
  cpt(g, 'Differences: bold, and a mark', m, x, y + hh + 2 * N + 12, 300, { name: 'Note', color: MU(p, m).sketch });
}
function recentCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, cw = 136, ch = 160, W = 2 * N + 2 * cw + 2 * F.beside + 40, H = 2 * N + ch;
  resinPanel(g, p, m, x, y, W, H, 'Scroll container / Resin', FR());
  if (st === 'empty') { cpt(g, 'Items you view appear here', m, x, y + H / 2 - 9, W, { name: 'Empty', align: 'center', color: MU(p, m).sketch }); return; }
  for (let i = 0; i < 2; i++) { const cx = x + N + i * (cw + F.beside), cy = y + N;
    hazePlate(g, p, m, i === 0 && fam === 'focus' ? 'Haze raised' : 'Haze', cx, cy, cw, ch, 'Card / Haze', IR());
    imageRect(g, p, m, 'Product image', cx + 8, cy + 8, cw - 16, 72, IR() - 8);
    lbl(g, RECENT_N[i], m, cx + F.textEdge, cy + 8 + 72 + 16, cw - 2 * F.textEdge, { name: 'Product name', color: TX(p, m).sketch, weight: 700 });
    cpt(g, RECENT_P[i], m, cx + F.textEdge, cy + 8 + 72 + 16 + 27, cw - 2 * F.textEdge, { name: 'Price', color: MU(p, m).sketch });
    if (i === 0 && fam === 'focus') focusRing(g, p, m, cx, cy, cw, ch, IR()); }
  const nx = x + N + 2 * (cw + F.beside); hazePlate(g, p, m, 'Haze', nx, y + N, 40, ch, 'Next card, cut by the container / Haze', 18);
  GLYPH.chevronRight(g, nx + 11, y + N + ch / 2 - 9, 18, MU(p, m));
  cpt(g, 'Scrolls inside its own container', m, x, y + H + 12, 300, { name: 'Note', color: MU(p, m).sketch });
}
const COMMERCE_DRAW = { price: priceCell, 'price-range': priceCell, 'discount-badge': discountCell, 'quantity-stepper': qtyCell, 'variant-selector': variantCell, 'stock-indicator': stockCell, 'product-card': productCardCell, 'product-gallery': productGalleryCell, 'cart-item': cartItemCell, 'cart-summary': cartSummaryCell, 'coupon-input': couponCell, 'checkout-steps': checkoutStepsCell, 'payment-method': paymentCell, 'address-form': addressCell, 'order-summary': orderCell, 'shipping-selector': shippingCell, 'delivery-estimate': deliveryCell, 'wishlist-button': wishlistCell, review: reviewCell, 'rating-summary': ratingSummaryCell, 'filter-panel': filterCell, 'sort-select': sortCell, 'compare-table': compareCell, 'recently-viewed': recentCell };

const B4_TAIL = 'Every state core names, drawn from its family (R-28). Batch 4 is drawn straight through on the seventh batch’s answer (20A): the calls no ruling settles are listed in the ledger for your word at batch 8. A movement is drawn settled.';
const B4_CATS = Array.of(
  { key: 'data-display', title: 'Data display', draw: DATA_DRAW, h: {}, tail: B4_TAIL, caption: 'Data display (batch 4). Haze sits in a frame (R-9, R-10): Resin where the part is interactive, Frost (raised Haze) where it is static. Rows inside one Haze take hover’s face, or the dipped recipe with the R-31 tint. The timeline’s completed items are drawn raised beside today’s (21A).' },
  { key: 'typography', title: 'Typography', draw: TYPE_DRAW, h: {}, tail: B4_TAIL, caption: 'Typography (batch 4). Type has no material of its own: the blockquote and code block hold Haze in a frame, the highlight’s Haze hugs its run inside the results’ Resin, and the mark is the primary-soft pair. The checklist’s checked items are drawn raised beside today’s (21A).' },
  { key: 'layout', title: 'Layout', draw: LAY_DRAW, h: {}, tail: B4_TAIL, caption: 'Layout (batch 4). The app shell and app bar are Frost frames on the Plastic, with the batch 3 entries and dock; the other parts have no material, so each is drawn as the layout it makes, in dashed outlines that are not surfaces.' },
  { key: 'utility', title: 'Utility', draw: UTIL_DRAW, h: {}, tail: B4_TAIL, caption: 'Utility (batch 4). Behaviour parts are drawn as what they do to the parts they wrap: the pressed tile dips, the lifted row is the opaque surface with the float shadow, the drop line is primary or danger. A provider with no look and no state carries a note.' });
// ---- batch 6: blocks. A block is a composition of drawn parts; each part keeps its own drawing,
// and the block adds only its frame and the states it names. Haze always sits in a frame (R-9, R-10).
function sub(g, id, st, p, m, x, y) { const C = SEED.components.filter((c) => c.id === id)[0], s = C.states.indexOf(st) !== -1 ? st : C.states[0], G = new Group({ name: 'Part / ' + id, parent: g });
  const d = C.category === 'inputs' ? inputDraw(id) : b3Draw(id); d(G, id, s, famOf(id, s), p, m, x, y); G.adjustToFit(); return G.frame; }
function blockFrame(g, p, m, live, x, y, w, h, name) { return live ? resinPanel(g, p, m, x, y, w, h, name + ' / Resin', FR()) : frostPanel(g, p, m, x, y, w, h, name + ' / Frost', FR()); }
function blockTitle(g, p, m, s, x, y, w) { lbl(g, s, m, x, y, w, { name: 'Block title', color: TX(p, m).sketch, weight: 700 }); }
function boneRows(g, p, m, x, y, rows, w) { const c0 = glintCentre(SEED.skeleton, SEED.skeleton.glint.frames[1]); rows.forEach((r, i) => skeletonBone(g, p, m, x, y + r[0], r[1] * w, r[2], r[2] / 2, x, w, c0)); }
const BW6 = 448;
function dashboardShellCell(g, id, st, fam, p, m, x, y) {
  const map = { 'at-rest': 'expanded', collapsed: 'collapsed', narrow: 'narrow' }; sub(g, 'app-shell', map[st], p, m, x, y);
  if (st !== 'narrow') { const cx = x + 8 + (st === 'at-rest' ? 184 : 76) + 8 + SPF().textEdge; ctl(g, p, m, 'primary', 'default', cx, y + 8 + 64 + 84, 'New report', { h: 44, name: 'Resin action' }); }
}
function metricsRowCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, tw = (BW6 - 2 * N - 2 * F.beside) / 3, th = 2 * F.textLine + 18 + 8 + 26; resinPanel(g, p, m, x, y, BW6, th + 2 * N, 'Metrics / Resin', FR());
  Array.of(Array.of('Revenue', '€48.2k'), Array.of('Orders', '1,204'), Array.of('Returns', '2.1%')).forEach((t, i) => { const tx = x + N + i * (tw + F.beside), ty = y + N;
    hazePlate(g, p, m, 'Haze', tx, ty, tw, th, 'Tile / Haze', IR());
    if (fam === 'held') { boneRows(g, p, m, tx + F.textEdge, ty + F.textLine, Array.of(Array.of(0, 0.6, 14), Array.of(28, 0.9, 24)), tw - 2 * F.textEdge); return; }
    cpt(g, t[0], m, tx + F.textEdge, ty + F.textLine, tw - 2 * F.textEdge, { name: 'Tile label', color: MU(p, m).sketch, weight: 600 });
    tstyle(g, st === 'empty' ? '—' : t[1], m, 'heading', tx + F.textEdge, ty + F.textLine + 26, tw - 2 * F.textEdge, 26, { name: 'Tile value', color: TX(p, m).sketch, weight: 800 }); });
  if (st === 'empty') cpt(g, 'No data for this period yet', m, x, y + th + 2 * N + 12, 300, { name: 'Note', color: MU(p, m).sketch });
}
function analyticsCell(g, id, st, fam, p, m, x, y) {
  if (st === 'loading') return chartSurfaceCell(g, 'chart-surface', 'loading', 'held', p, m, x, y);
  if (st !== 'error') return lineCell(g, 'line-chart', st === 'empty' ? 'empty' : 'at-rest', st === 'empty' ? 'content' : 'rest', p, m, x, y);
  const P = chartFrame(g, p, m, x, y, 'Sessions'); sigDot(g, p, m, 'danger', P.hx + P.hw / 2 - IWELL(28) / 2, P.hy + 24);
  lbl(g, 'Couldn’t load sessions', m, P.hx, P.hy + 64, P.hw, { name: 'Error title', align: 'center', color: TX(p, m).sketch, weight: 700 });
  ctl(g, p, m, 'neutral', 'default', P.hx + (P.hw - 112) / 2, P.hy + 100, 'Try again', { h: 44, w: 112, name: 'Retry' });
}
function dataTableBlockCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(); let bx = x;
  if (st === 'selecting') { cpt(g, '2 selected', m, x, y + 13, 90, { name: 'Selection count', color: TX(p, m).sketch, weight: 700 }); bx = x + 90 + F.beside; ctl(g, p, m, 'neutral', 'loading', bx, y, 'Archiving', { h: 44, name: 'Bulk action' }); }
  else Array.of('Filter', 'Columns').forEach((t) => { const b = ctl(g, p, m, 'neutral', 'default', bx, y, t, { h: 44, name: 'Toolbar control' }); bx += b.w + F.beside; });
  if (st !== 'selecting') ctl(g, p, m, 'primary', 'default', bx, y, 'New', { h: 44, name: 'Toolbar control' });
  const map = { 'at-rest': 'default', loading: 'loading', empty: 'empty', selecting: 'selected', error: 'error' }; sub(g, 'data-table', map[st], p, m, x, y + 44 + F.beside);
}
function crudFormCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, sh = F.textLine + 2 * TFH() + F.beside + F.textLine + (st === 'error' ? 26 : 0), H = N + 21 + F.textLine + sh + N + 44 + N;
  frostPanel(g, p, m, x, y, BW6, H, 'Form / Frost', FR()); blockTitle(g, p, m, 'Edit customer', x + F.textEdge, y + N, 300);
  const sy = y + N + 21 + F.textLine; hazePlate(g, p, m, 'Haze raised', x + N, sy, BW6 - 2 * N, sh, 'Section / Haze raised', IR());
  sub(g, 'text-input', 'filled', p, m, x + N + F.textEdge, sy + F.textLine);
  const f2 = sy + F.textLine + TFH() + F.beside; sub(g, 'text-input', st === 'error' ? 'invalid' : 'filled', p, m, x + N + F.textEdge, f2);
  if (st === 'validating') heldRing(g, p, m, x + N + F.textEdge + 264 + F.gap, f2 + 22 + 30);
  const by = sy + sh + N, sig = sigFor(fam, st);
  ctl(g, p, m, 'neutral', 'default', x + N, by, 'Cancel', { h: 44, name: 'Cancel' });
  ctl(g, p, m, 'primary', st === 'submitting' ? 'loading' : 'default', x + BW6 - N - 120, by, st === 'submitting' ? 'Saving' : 'Save', { h: 44, w: 120, name: 'Save' });
  if (st === 'saved') { sigDot(g, p, m, sig, x + N + 136, by + 8); cpt(g, 'Saved', m, x + N + 136 + IWELL(28) + 8, by + 13, 80, { name: 'Saved', color: col(p, m, sig + '-ink').sketch, weight: 700 }); }
}
function settingsBlockCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, rh = 64, hh = 2 * rh + F.beside, sig = sigFor(fam, st), H = N + 21 + F.textLine + hh + N + 44 + N;
  resinPanel(g, p, m, x, y, BW6, H, 'Settings / Resin', FR()); blockTitle(g, p, m, 'Notifications', x + F.textEdge, y + N, 300);
  Array.of(Array.of('Email updates', 'on'), Array.of('Weekly digest', st === 'at-rest' ? 'off' : 'on')).forEach((r, i) => { const ry = y + N + 21 + F.textLine + i * (rh + F.beside);
    hazePlate(g, p, m, 'Haze', x + N, ry, BW6 - 2 * N, rh, 'Group / Haze', IR());
    lbl(g, r[0], m, x + N + F.textEdge, ry + (rh - 21) / 2, 200, { name: 'Setting', color: TX(p, m).sketch, weight: 600 });
    sub(g, 'switch', r[1], p, m, x + BW6 - N - F.textEdge - IG().switch.w, ry + (rh - IG().switch.h) / 2 - 8); const pg = g.layers[g.layers.length - 1]; pg.layers.filter((l) => l.name === 'Label').forEach((l) => l.remove()); pg.adjustToFit(); }); // the row's own label names the switch
  const by = y + H - N - 44;
  if (st === 'dirty') { sigDot(g, p, m, sig, x + N, by + 8); cpt(g, 'Unsaved changes', m, x + N + IWELL(28) + 8, by + 13, 160, { name: 'Status', color: col(p, m, sig + '-ink').sketch, weight: 700 }); }
  if (st === 'saved') { sigDot(g, p, m, sig, x + N, by + 8); cpt(g, 'Saved', m, x + N + IWELL(28) + 8, by + 13, 160, { name: 'Status', color: col(p, m, sig + '-ink').sketch, weight: 700 }); }
  ctl(g, p, m, 'primary', st === 'saving' ? 'loading' : 'default', x + BW6 - N - 120, by, st === 'saving' ? 'Saving' : 'Save', { h: 44, w: 120, name: 'Save' });
}
// R-10: core puts the auth card's Haze on the Plastic; it is framed in Resin here (Claude's call).
function authCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 360, iw = W - 2 * N - 2 * F.textEdge, PWH = TFHOF(g, 'password-input'), hh = F.textLine + 26 + F.beside + TFH() + PWH + F.beside + (st === 'error' ? 26 : 0) + F.beside + 44 + F.textLine; // R-66: the password field's well grows to its eye
  resinPanel(g, p, m, x, y, W, hh + 2 * N, 'Card frame / Resin', FR());
  const part = new Group({ name: 'Part', parent: g }); hazePlate(part, p, m, 'Haze', x + N, y + N, W - 2 * N, hh, 'Card / Haze', IR());
  const ix = x + N + F.textEdge; let cy = y + N + F.textLine;
  tstyle(part, 'Sign in', m, 'title', ix, cy, iw, 26, { name: 'Card title', color: TX(p, m).sketch, weight: 800 }); cy += 26 + F.beside;
  sub(part, 'text-input', st === 'error' ? 'invalid' : 'filled', p, m, ix, cy); cy += TFH() + F.beside + (st === 'error' ? 26 : 0);
  sub(part, 'password-input', 'filled', p, m, ix, cy); cy += PWH + F.beside;
  ctl(part, p, m, 'primary', st === 'submitting' ? 'loading' : 'default', ix, cy, st === 'submitting' ? 'Signing in' : 'Sign in', { h: 44, w: 264, name: 'Submit' });
  dimPart(part, fam === 'quiet');
  if (st === 'locked') cpt(g, 'Locked for 15 minutes after five tries', m, x, y + hh + 2 * N + 12, 340, { name: 'Note', color: MU(p, m).sketch });
}
function profileCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, edit = st !== 'at-rest', hh = edit ? F.textLine + 64 + F.beside + TFH() + F.beside + 44 + F.textLine : F.textLine + 64 + F.textLine;
  resinPanel(g, p, m, x, y, BW6, hh + 2 * N, 'Profile frame / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, BW6 - 2 * N, hh, 'Profile / Haze', IR());
  const ix = x + N + F.textEdge, iy = y + N + F.textLine; avatarDisc(g, p, m, ix, iy, 64, 'image', 2);
  lbl(g, 'Ana Reis', m, ix + 64 + F.gap, iy + 10, 200, { name: 'Name', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Design lead · Lisbon', m, ix + 64 + F.gap, iy + 36, 200, { name: 'Role', color: MU(p, m).sketch });
  if (!edit) { ctl(g, p, m, 'neutral', 'default', x + BW6 - N - F.edge - 80, iy + 10, 'Edit', { h: 44, w: 80, name: 'Edit' }); return; }
  sub(g, 'text-input', 'focus', p, m, ix, iy + 64 + F.beside);
  ctl(g, p, m, 'primary', st === 'saving' ? 'loading' : 'default', ix, iy + 64 + F.beside + TFH() + F.beside, st === 'saving' ? 'Saving' : 'Save', { h: 44, w: 120, name: 'Save' });
  if (st === 'editing') ctl(g, p, m, 'neutral', 'pressed', x + BW6 - N - F.edge - 80, iy + 10, 'Edit', { h: 44, w: 80, name: 'Edit / pressed' });
}
const FEED = Array.of(Array.of('LP', 'Luis published Q4 report', '2m'), Array.of('MC', 'Mia commented on Pricing', '1h'), Array.of('AR', 'Ana shared Roadmap', '3h'));
function feedRows(g, p, m, x, y, w, fresh, mat, bold) {
  const F = SPF(), rh = 64; FEED.forEach((r, i) => { const ry = y + i * (rh + F.beside); hazePlate(g, p, m, mat, x, ry, w, rh, 'Row / ' + mat, IR());
    if (i === 0 && fresh) selectedTint(g, p, m, x, ry, w, rh, IR());
    avatarDisc(g, p, m, x + F.edge, ry + 16, 32, r[0]); lbl(g, r[1], m, x + F.edge + 32 + F.gap, ry + 21.5, w - 2 * F.edge - 32 - F.gap - 40, { name: 'Row text', color: TX(p, m).sketch, weight: i === 0 && bold ? 800 : 600 });
    cpt(g, r[2], m, x + w - F.textEdge - 30, ry + 23, 30, { name: 'Row time', align: 'right', color: MU(p, m).sketch }); });
  return FEED.length * (rh + F.beside) - F.beside;
}
function activityCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, hh = 3 * 64 + 2 * F.beside, sig = sigFor(fam, st), DW = IWELL(28), DD = (DW - 28) / 2, H = N + DW + F.textLine + hh + N; // a 28 header band: the Live well clears the frame and the rows by 16 (10A)
  resinPanel(g, p, m, x, y, BW6, H, 'Feed / Resin', FR()); blockTitle(g, p, m, 'Activity', x + F.textEdge, y + N + DD + 3.5, 200);
  if (st === 'live') { sigDot(g, p, m, sig, x + BW6 - F.textEdge - 40 - 8 - DW, y + N + DD); cpt(g, 'Live', m, x + BW6 - F.textEdge - 40, y + N + DD + 5, 40, { name: 'Live', color: col(p, m, sig + '-ink').sketch, weight: 700 }); }
  const ry = y + N + DW + F.textLine, rw = BW6 - 2 * N;
  if (st === 'empty') { hazePlate(g, p, m, 'Haze', x + N, ry, rw, hh, 'Empty / Haze', IR()); lbl(g, 'Nothing yet', m, x + N, ry + hh / 2 - 22, rw, { name: 'Empty title', align: 'center', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Activity shows here as your team works', m, x + N, ry + hh / 2 + 4, rw, { name: 'Empty body', align: 'center', color: MU(p, m).sketch }); return; }
  if (fam === 'held') { hazePlate(g, p, m, 'Haze', x + N, ry, rw, hh, 'Loading / Haze', IR()); boneRows(g, p, m, x + N + F.textEdge, ry + F.textLine, Array.of(Array.of(0, 0.8, 16), Array.of(40, 0.6, 16), Array.of(80, 0.7, 16), Array.of(120, 0.5, 16)), rw - 2 * F.textEdge); return; }
  feedRows(g, p, m, x + N, ry, rw, st === 'live', 'Haze', st === 'live');
}
function notificationCentreCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, hh = 3 * 64 + 2 * F.beside, sig = sigFor(fam, st), H = N + 21 + F.textLine + hh + N, rw = BW6 - 2 * N, ry = y + N + 21 + F.textLine;
  frostPanel(g, p, m, x, y, BW6, H, 'Notifications / Frost', FR()); blockTitle(g, p, m, 'Notifications', x + F.textEdge, y + N, 200);
  cpt(g, 'Mark all read', m, x + BW6 - F.textEdge - 120, y + N + 2, 120, { name: 'Action', align: 'right', color: col(p, m, 'primary').sketch, weight: 700 });
  if (st === 'empty') { hazePlate(g, p, m, 'Haze raised', x + N, ry, rw, hh, 'Empty / Haze raised', IR()); lbl(g, 'You’re all caught up', m, x + N, ry + hh / 2 - 11, rw, { name: 'Empty title', align: 'center', color: TX(p, m).sketch, weight: 700 }); return; }
  feedRows(g, p, m, x + N, ry, rw, false, 'Haze raised', st === 'unread');
  if (st === 'unread') Array.of(0, 1).forEach((i) => dot(g, p, m, 'Unread', x + N + rw - 12, ry + i * (64 + F.beside) + 28, 8, sig + '-ink'));
  if (fam === 'focus') focusRing(g, p, m, x + N, ry, rw, 64, IR());
}
function playerShellCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest; sub(g, 'video-player', st, p, m, x, y);
  if (st === 'full-screen') return;
  const my = y + 288 + F.beside; resinPanel(g, p, m, x, my, 384, 2 * N + 72, 'Metadata frame / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, my + N, 384 - 2 * N, 72, 'Metadata / Haze', IR());
  lbl(g, 'Launch film', m, x + N + F.textEdge, my + N + 14, 300, { name: 'Title', color: TX(p, m).sketch, weight: 700 }); cpt(g, 'Meridian · 3:24', m, x + N + F.textEdge, my + N + 40, 300, { name: 'Meta', color: MU(p, m).sketch });
}
function playlistCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, rh = 64, n = 3, hh = n * rh + (n - 1) * F.beside, H = N + 21 + F.textLine + hh + N, rw = BW6 - 2 * N, ry = y + N + 21 + F.textLine;
  resinPanel(g, p, m, x, y, BW6, H, 'Playlist / Resin', FR()); blockTitle(g, p, m, 'Up next', x + F.textEdge, y + N, 200);
  Array.of('Field notes, ep. 12', 'Field notes, ep. 13', 'Field notes, ep. 14').forEach((t, i) => { const yy = ry + i * (rh + F.beside), cur = i === 0 && st === 'playing', lifted = i === 1 && st === 'dragging';
    if (lifted) { liftPlate(g, p, m, x + N, yy, rw, rh, 'Row', IR()); lbl(g, t, m, x + N + F.textEdge, yy + 21.5, rw - 120, { name: 'Row title', color: TX(p, m).sketch, weight: 700 }); return; }
    hazePlate(g, p, m, cur ? 'Haze dipped' : i === 1 && fam === 'convex' ? 'Haze raised' : 'Haze', x + N, yy, rw, rh, 'Row / Haze', IR());
    if (cur) selectedTint(g, p, m, x + N, yy, rw, rh, IR());
    if (i === 0 && fam === 'focus') focusRing(g, p, m, x + N, yy, rw, rh, IR());
    lbl(g, t, m, x + N + F.textEdge, yy + 21.5, rw - 120, { name: 'Row title', color: (cur ? col(p, m, BP().markInk) : TX(p, m)).sketch, weight: cur ? 800 : 600 });
    cpt(g, cur ? 'Playing' : '24:10', m, x + N + rw - F.textEdge - 70, yy + 23, 70, { name: 'Row meta', align: 'right', color: MU(p, m).sketch }); });
}
function storefrontCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, cw = 200;
  if (st === 'filtering') { cpt(g, 'Filtering…', m, x, y + 13, 120, { name: 'Status', color: MU(p, m).sketch }); heldRing(g, p, m, x + 90, y + 14); }
  else cpt(g, st === 'empty' ? 'No products match' : '24 products', m, x, y + 13, 200, { name: 'Count', color: MU(p, m).sketch, weight: 600 });
  const gy = y + 44 + F.beside;
  if (st === 'empty') { sub(g, 'empty-state', 'no-results', p, m, x, gy); return; }
  for (let i = 0; i < 2; i++) { const cx = x + i * (cw + 2 * N + F.beside);
    if (st === 'loading') { resinPanel(g, p, m, cx, gy, cw + 2 * N, 280, 'Card frame / Resin', FR()); hazePlate(g, p, m, 'Haze', cx + N, gy + N, cw, 248, 'Card / Haze', IR()); boneRows(g, p, m, cx + N + F.textEdge, gy + N + F.textLine, Array.of(Array.of(0, 1, 96), Array.of(112, 0.7, 16), Array.of(140, 0.4, 16)), cw - 2 * F.textEdge); }
    else { const f = sub(g, 'product-card', 'at-rest', p, m, cx, gy); } }
}
function productDetailCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, part = new Group({ name: 'Part', parent: g }); sub(part, 'product-gallery', 'at-rest', p, m, x, y);
  const dy = y + 200 + 60 + 3 * N + F.beside; tstyle(part, 'Linen overshirt', m, 'title', x, dy, 320, 26, { name: 'Product name', color: TX(p, m).sketch, weight: 800 });
  sub(part, 'price', 'at-rest', p, m, x, dy + 26 + 8);
  ctl(g, p, m, 'primary', st === 'adding' ? 'loading' : 'default', x, dy + 26 + 8 + 26 + F.beside + 72, st === 'adding' ? 'Adding' : st === 'unavailable' ? 'Sold out' : 'Add to basket', { h: 44, w: 200, name: 'Add' });
  dimPart(part, fam === 'quiet');
}
function checkoutBlockCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, map = { 'at-rest': 'at-rest', validating: 'validating', submitting: 'submitting', error: 'invalid' }, H = N + 21 + F.textLine + 2 * (22 + 44 + 2 * RIM('address-form')) + 16 + 44 + (st === 'error' ? 42 : 16) + N;
  frostPanel(g, p, m, x, y, BW6, H, 'Checkout / Frost', FR()); blockTitle(g, p, m, 'Delivery address', x + F.textEdge, y + N, 300);
  sub(g, 'address-form', map[st], p, m, x + N + F.textEdge, y + N + 21 + F.textLine);
}
function cartDrawerCell(g, id, st, fam, p, m, x, y) {
  if (st === 'closed') { sceneBox(g, p, m, x, y, null, { w: 384, h: 360 }); return; }
  sceneBox(g, p, m, x, y, (sc, w, h) => { mirage(sc, p, m, 0, 0, w, h); const F = SPF(), N = F.nest, dw = 300, dx = w - dw;
    frostPanel(sc, p, m, dx, 0, dw, h, 'Drawer / Frost', FR()); lbl(sc, 'Basket', m, dx + F.textEdge, N, 200, { name: 'Drawer title', color: TX(p, m).sketch, weight: 700 });
    if (st === 'empty') { hazePlate(sc, p, m, 'Haze raised', dx + N, 56, dw - 2 * N, 120, 'Empty / Haze raised', IR()); lbl(sc, 'Your basket is empty', m, dx + N, 56 + 49, dw - 2 * N, { name: 'Empty', align: 'center', color: TX(p, m).sketch, weight: 700 }); return; }
    hazePlate(sc, p, m, 'Haze raised', dx + N, 56, dw - 2 * N, 104, 'Item / Haze raised', IR()); imageRect(sc, p, m, 'Thumbnail', dx + N + 16, 72, 72, 72, 14);
    lbl(sc, 'Overshirt', m, dx + N + 16 + 72 + F.gap, 72 + 8, 120, { name: 'Item', color: TX(p, m).sketch, weight: 700 });
    if (st === 'updating') heldRing(sc, p, m, dx + dw - N - F.textEdge - 16, 72 + 10); else cpt(sc, '€38.40', m, dx + N + 16 + 72 + F.gap, 72 + 34, 100, { name: 'Price', color: MU(p, m).sketch });
    ctl(sc, p, m, 'primary', 'default', dx + N, h - N - 44, 'Checkout', { h: 44, w: dw - 2 * N, name: 'Checkout' }); }, { w: 384, h: 360, button: false });
}
function pricingCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, cw = (BW6 - 2 * N - F.beside) / 2, hh = F.textLine + 21 + 8 + 32 + F.beside + 44 + F.textLine, sig = sigFor(fam, st);
  resinPanel(g, p, m, x, y, BW6, hh + 2 * N + (st === 'recommended' ? 0 : 0), 'Pricing / Resin', FR());
  Array.of(Array.of('Starter', '€9'), Array.of('Team', '€29')).forEach((t, i) => { const cx = x + N + i * (cw + F.beside), rec = i === 1 && st === 'recommended';
    const hz = hazePlate(g, p, m, rec ? 'Haze raised' : 'Haze', cx, y + N, cw, hh, 'Plan / Haze', IR()); if (rec) hz.layers[0].style.borders = Array.of({ color: colourRef(p, m, sig + '-ink'), thickness: 1.5, position: 'Inside', fillType: 'Color' });
    lbl(g, t[0], m, cx + F.textEdge, y + N + F.textLine, cw - 2 * F.textEdge, { name: 'Plan', color: TX(p, m).sketch, weight: 700 });
    tstyle(g, t[1] + ' / mo', m, 'title', cx + F.textEdge, y + N + F.textLine + 29, cw - 2 * F.textEdge, 32, { name: 'Plan price', color: TX(p, m).sketch, weight: 800 });
    ctl(g, p, m, i === 1 ? 'primary' : 'neutral', i === 0 && fam === 'focus' ? 'focus' : i === 0 && fam === 'convex' ? 'hover' : 'default', cx + F.edge, y + N + hh - F.textLine - 44, 'Choose', { h: 44, w: cw - 2 * F.edge, name: 'Choose' }); });
  if (st === 'recommended') cpt(g, 'Recommended: the info ink rims the plan and it rises', m, x, y + hh + 2 * N + 12, 400, { name: 'Note', color: MU(p, m).sketch });
}
function onboardingSteps(g, p, m, st, x, y, raised) {
  const F = SPF(), S = 40; Array.of('Profile', 'Team', 'Invite').forEach((t, i) => { const sx = x + i * (S + 72), done = st === 'complete' || i === 0, cur = i === 1 && st === 'active';
    if (i) rect(g, 'Connector', sx - 72 + 8, y + S / 2 - 0.75, 56, 1.5, fillS(p, m, done ? 'primary' : 'edge'));
    const part = new Group({ name: 'Step / ' + (i + 1), parent: g }); hazePlate(part, p, m, cur ? 'Haze dipped' : 'Haze raised', sx, y, S, S, 'Step / Haze', S / 2);
    if (raised && done) faceLayer(part, p, m, SEED.control.states.hover.face, sx, y, S, S, S / 2);
    if (cur) selectedTint(part, p, m, sx, y, S, S, S / 2);
    if (done) GLYPH.check(part, sx + 12, y + 12, 16, st === 'complete' ? col(p, m, 'success-ink') : col(p, m, 'primary')); else cpt(part, String(i + 1), m, sx, y + 11, S, { name: 'Number', align: 'center', color: TX(p, m).sketch, weight: 700 });
    cpt(part, t, m, sx - 16, y + S + 8, S + 32, { name: 'Step label', align: 'center', color: TX(p, m).sketch, weight: 600 }); part.adjustToFit(); });
}
function onboardingCell(g, id, st, fam, p, m, x, y) {
  sceneBox(g, p, m, x, y, (sc, w, h) => { mirage(sc, p, m, 0, 0, w, h); const F = SPF(), N = F.nest, pw = w - 32, ph = 200, px = 16, py = 24, part = new Group({ name: 'Panel', parent: sc });
    frostPanel(part, p, m, px, py, pw, ph, 'Onboarding / Frost', FR()); lbl(part, st === 'complete' ? 'You’re set up' : st === 'skipped' ? 'Set up later' : 'Set up your workspace', m, px + F.textEdge, py + N, pw - 2 * F.textEdge, { name: 'Panel title', color: TX(p, m).sketch, weight: 700 });
    onboardingSteps(part, p, m, st, px + F.textEdge + 8, py + N + 21 + F.textLine, false);
    ctl(part, p, m, 'primary', 'default', px + pw - N - 120, py + ph - N - 44, st === 'complete' ? 'Done' : 'Next', { h: 44, w: 120, name: 'Next' });
    dimPart(part, fam === 'quiet'); }, { w: 400, h: 248, button: false });
  if (st === 'complete' && g.parent && g.parent.name !== 'measure') { const R = new Group({ name: 'Raised (21A) / onboarding-block / complete', parent: g.parent }); cpt(R, 'Raised (21A)', m, x, y + 260, 200, { name: 'Caption', color: MU(p, m).sketch, weight: 700 });
    resinPanel(R, p, m, x, y + 284, 400, 2 * 16 + 40 + 8 + 18 + 16, 'Steps frame / Resin', FR()); onboardingSteps(R, p, m, st, x + 32, y + 284 + 16, true); R.adjustToFit(); }
  if (st === 'complete') rect(g, 'Room for the 21A drawing', x, y, 10, 400, { fills: [], borders: [] });
}
function searchBlockCell(g, id, st, fam, p, m, x, y) {
  const map = { 'at-rest': 'closed', open: 'open', loading: 'loading', empty: 'empty', 'focus-visible': 'open' }; sub(g, 'command-palette', map[st], p, m, x, y);
  if (fam === 'focus') { const F = SPF(), wh = IHOLD(g, GLYPH.search, 16, 44, F.edge); focusRing(g, p, m, x + (320 - 288) / 2 + F.nest, 12 + F.nest + y, 288 - 2 * F.nest, wh, wh / 2); }
}
function editorCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, sig = sigFor(fam, st), sh = 160, H = N + 44 + F.beside + sh + N;
  frostPanel(g, p, m, x, y, BW6, H, 'Editor / Frost', FR());
  let bx = x + N; Array.of('B', 'I', 'Link').forEach((t) => { const b = ctl(g, p, m, 'neutral', 'default', bx, y + N, t, { h: 44, w: t.length > 1 ? 72 : 44, name: 'Toolbar control' }); bx += (t.length > 1 ? 72 : 44) + F.beside; });
  const status = st === 'dirty' ? 'Unsaved' : st === 'saving' ? 'Saving' : st === 'saved' ? 'Saved' : '';
  if (fam === 'held') { heldRing(g, p, m, x + BW6 - N - 76 - ringGap(SEED.control.states.loading.progress) - SEED.control.states.loading.progress.size, y + N + 14); cpt(g, status, m, x + BW6 - N - 76, y + N + 13, 76, { name: 'Status', color: MU(p, m).sketch }); }
  else if (sig) { sigDot(g, p, m, sig, x + BW6 - N - 110, y + N + 8); cpt(g, status, m, x + BW6 - N - 110 + IWELL(28) + 8, y + N + 13, 110 - IWELL(28) - 8, { name: 'Status', color: col(p, m, sig + '-ink').sketch, weight: 700 }); }
  const sy = y + N + 44 + F.beside; hazePlate(g, p, m, 'Haze raised', x + N, sy, BW6 - 2 * N, sh, 'Surface / Haze raised', IR());
  if (fam === 'focus') focusRing(g, p, m, x + N, sy, BW6 - 2 * N, sh, IR());
  bdy(g, 'Q4 went better than planned. Revenue grew across every region, led by the Nordics.', m, x + N + F.textEdge, sy + F.textLine, BW6 - 2 * N - 2 * F.textEdge, 96, { name: 'Text', color: TX(p, m).sketch });
}
const BLOCK_DRAW = { 'dashboard-shell': dashboardShellCell, 'metrics-row': metricsRowCell, 'analytics-panel': analyticsCell, 'data-table-block': dataTableBlockCell, 'crud-form-block': crudFormCell, 'settings-block': settingsBlockCell, 'auth-block': authCell, 'profile-block': profileCell, 'activity-feed': activityCell, 'notification-centre': notificationCentreCell, 'player-shell': playerShellCell, 'playlist-block': playlistCell, 'storefront-block': storefrontCell, 'product-detail-block': productDetailCell, 'checkout-block': checkoutBlockCell, 'cart-drawer': cartDrawerCell, 'pricing-block': pricingCell, 'onboarding-block': onboardingCell, 'search-block': searchBlockCell, 'editor-block': editorCell };
// ---- batch 6: screens. A screen is its own Plastic, full-bleed, with Frost chrome; its content keeps
// the frames the parts need (R-9, R-10). A movement is drawn settled, with a note.
const SW6 = 400, SH6 = 300;
function screenBox(g, p, m, x, y, draw, o) {
  o = o || {}; const w = o.w || SW6, h = o.h || SH6, sc = clipGroup(g, o.name || 'Screen', new Rectangle(0, 0, w, h), SEED.shape.radius);
  plasticGround(sc, p, m, w, h); if (draw) draw(sc, w, h);
  sc.adjustToFit(); sc.frame = new Rectangle(x + sc.frame.x, y + sc.frame.y, sc.frame.width, sc.frame.height); return sc;
}
function topBar(sc, p, m, w, title, o) {
  o = o || {}; const F = SPF(), H = o.h || 76; frostPanel(sc, p, m, 8, 8, w - 16, H, 'Top bar / Frost', SEED.shape.frostRadius);
  tstyle(sc, title, m, H < 64 ? 'label' : 'heading', 8 + F.textEdge, 8 + (H - (H < 64 ? 21 : 26)) / 2, w - 200, H < 64 ? 21 : 26, { name: 'Screen title', color: TX(p, m).sketch, weight: 700 });
  return 8 + H;
}
function screenCell(g, id, st, fam, p, m, x, y) {
  screenBox(g, p, m, x, y, (sc, w, h) => { const F = SPF(), N = F.nest, top = topBar(sc, p, m, w, 'Reports'), cy = top + 16, cw = w - 32, ch = h - cy - 16;
    resinPanel(sc, p, m, 16, cy, cw, ch, 'Content / Resin', FR()); hazePlate(sc, p, m, 'Haze', 16 + N, cy + N, cw - 2 * N, ch - 2 * N, 'Content / Haze', IR());
    const ix = 16 + N + F.textEdge, iw = cw - 2 * N - 2 * F.textEdge;
    if (fam === 'held') { boneRows(sc, p, m, ix, cy + N + F.textLine, Array.of(Array.of(0, 0.6, 18), Array.of(34, 1, 14), Array.of(58, 0.8, 14), Array.of(82, 0.9, 14)), iw); return; }
    if (st === 'error') { const DD = (IWELL(28) - 28) / 2; sigDot(sc, p, m, 'danger', ix, cy + N + F.textLine + DD); lbl(sc, 'Couldn’t load reports', m, ix + IWELL(28) + 8, cy + N + F.textLine + DD + 3.5, iw - IWELL(28) - 8, { name: 'Error', color: TX(p, m).sketch, weight: 700 }); ctl(sc, p, m, 'neutral', 'default', ix, cy + N + F.textLine + IWELL(28) + F.beside, 'Try again', { h: 44, name: 'Retry' }); return; }
    lbl(sc, 'Quarterly report', m, ix, cy + N + F.textLine, iw, { name: 'Content title', color: TX(p, m).sketch, weight: 700 }); cpt(sc, 'Revenue grew across every region.', m, ix, cy + N + F.textLine + 26, iw, { name: 'Content body', color: MU(p, m).sketch }); });
}
function pageHeaderCell(g, id, st, fam, p, m, x, y) {
  // core: 72 and 56; a 44 control keeps 16 above and below (10A)
  const F = SPF(), small = st === 'condensed', H = small ? 76 : 88, W = 400; frostPanel(g, p, m, x, y, W, H, 'Page header / Frost', SEED.shape.frostRadius);
  tstyle(g, 'Reports', m, small ? 'label' : 'heading', x + F.textEdge, y + (H - (small ? 21 : 26)) / 2, 160, small ? 21 : 26, { name: 'Page title', color: TX(p, m).sketch, weight: 700 });
  const b1 = 96, b2 = 80; ctl(g, p, m, 'primary', 'default', x + W - F.edge - b1, y + (H - 44) / 2, 'New', { h: 44, w: b1, name: 'Action' }); ctl(g, p, m, 'neutral', 'default', x + W - F.edge - b1 - F.beside - b2, y + (H - 44) / 2, 'Share', { h: 44, w: b2, name: 'Action' });
  if (small) cpt(g, 'Condensed: the title steps down to the label size (76 tall; core 56)', m, x, y + H + 14, 360, { name: 'Note', color: MU(p, m).sketch });
}
function viewStackCell(g, id, st, fam, p, m, x, y) {
  screenBox(g, p, m, x, y, (sc, w, h) => { const F = SPF(), N = F.nest, top = topBar(sc, p, m, w, st === 'popping' ? 'Reports' : st === 'pushing' ? 'Q4 report' : 'Reports');
    ctl(sc, p, m, 'neutral', 'default', w - 8 - F.edge - 44, 8 + F.edge, null, { h: 44, w: 44, icon: GLYPH.chevronLeft, iconSize: 18, name: 'Back' });
    resinPanel(sc, p, m, 16, top + 16, w - 32, h - top - 32, 'View / Resin', FR()); hazePlate(sc, p, m, 'Haze', 16 + N, top + 16 + N, w - 32 - 2 * N, 96, 'View / Haze', IR());
    lbl(sc, st === 'pushing' ? 'Q4 report, the pushed view' : 'Reports, the view below', m, 16 + N + F.textEdge, top + 16 + N + F.textLine, w - 32 - 2 * N - 2 * F.textEdge, { name: 'View title', color: TX(p, m).sketch, weight: 700 }); });
  if (st !== 'at-rest') b4Move(g, p, m, x, y + SH6 + 12, st === 'pushing' ? 'Pushing: the new view enters from the end edge (view-push-in); drawn settled' : 'Popping: the view leaves to the end edge (view-push-out); drawn settled');
}
function masterDetailCell(g, id, st, fam, p, m, x, y) {
  screenBox(g, p, m, x, y, (sc, w, h) => { const F = SPF(), N = F.nest, narrow = st === 'narrow', lw = narrow ? w - 16 : 168, rows = Array.of('Inbox', 'Drafts', 'Sent');
    frostPanel(sc, p, m, 8, 8, lw, h - 16, 'List pane / Frost', FR());
    rows.forEach((t, i) => { const ry = 8 + N + i * (48 + F.beside), sel = i === 0 && st === 'at-rest'; hazePlate(sc, p, m, 'Haze raised', 8 + N, ry, lw - 2 * N, 48, 'Row / Haze', 24); if (sel) { dippedPatch(sc, p, m, 8 + N, ry, lw - 2 * N, 48, 24); selectedTint(sc, p, m, 8 + N, ry, lw - 2 * N, 48, 24); } // R-9: on Frost the row stays raised Haze; selection dips it with the inset patch
      lbl(sc, t, m, 8 + N + F.textEdge, ry + 13.5, lw - 2 * N - 2 * F.textEdge, { name: 'Row', color: (sel ? col(p, m, BP().markInk) : TX(p, m)).sketch, weight: sel ? 800 : 600 }); });
    if (narrow) return;
    const dx = 8 + lw + 8, dw = w - dx - 8; resinPanel(sc, p, m, dx, 8, dw, h - 16, 'Detail frame / Resin', FR());
    const part = new Group({ name: 'Detail', parent: sc }); hazePlate(part, p, m, 'Haze', dx + N, 8 + N, dw - 2 * N, h - 16 - 2 * N, 'Detail / Haze', IR());
    lbl(part, st === 'empty-selection' ? 'No selection' : 'Inbox', m, dx + N + F.textEdge, 8 + N + F.textLine, dw - 2 * N - 2 * F.textEdge, { name: 'Detail title', color: TX(p, m).sketch, weight: 700 });
    cpt(part, st === 'empty-selection' ? 'Pick a mailbox' : '12 unread', m, dx + N + F.textEdge, 8 + N + F.textLine + 26, dw - 2 * N - 2 * F.textEdge, { name: 'Detail body', color: MU(p, m).sketch });
    dimPart(part, fam === 'quiet'); });
}
function splitViewCell(g, id, st, fam, p, m, x, y) {
  screenBox(g, p, m, x, y, (sc, w, h) => { const F = SPF(), N = F.nest, lw = st === 'collapsed' ? 0 : st === 'resizing' ? 200 : 160, dvx = 8 + (lw ? lw : 0);
    if (lw) { resinPanel(sc, p, m, 8, 8, lw - 8, h - 16, 'Pane / Resin', FR()); hazePlate(sc, p, m, 'Haze', 8 + N, 8 + N, lw - 8 - 2 * N, 96, 'Pane / Haze', IR()); lbl(sc, 'Files', m, 8 + N + F.textEdge, 8 + N + F.textLine, lw - 8 - 2 * N - 2 * F.textEdge, { name: 'Pane title', color: TX(p, m).sketch, weight: 700 }); }
    const hx = dvx - 4, hy = h / 2 - 22; if (st === 'resizing') { inShell(sc, p, m, 'dipped', hx - 16, hy, 44, 44, 22); dippedPatch(sc, p, m, hx - 16, hy + 2, 44, 44, 22); }
    rect(sc, 'Divider handle', dvx - 2, h / 2 - 16, 4, 32, fillS(p, m, 'muted'), 2);
    if (fam === 'focus') focusRing(sc, p, m, hx - 16, hy, 44, 44, 22);
    const rx = dvx + 12, rw = w - rx - 8; resinPanel(sc, p, m, rx, 8, rw, h - 16, 'Pane / Resin', FR()); hazePlate(sc, p, m, 'Haze', rx + N, 8 + N, rw - 2 * N, 96, 'Pane / Haze', IR());
    lbl(sc, 'Q4 report', m, rx + N + F.textEdge, 8 + N + F.textLine, rw - 2 * N - 2 * F.textEdge, { name: 'Pane title', color: TX(p, m).sketch, weight: 700 }); });
  cpt(g, st === 'collapsed' ? 'The first pane folds away; the handle stays a 44 target' : 'The divider is a 44 target', m, x, y + SH6 + 12, 380, { name: 'Note', color: MU(p, m).sketch });
}
function commandBarCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, items = st === 'overflowing' ? Array.of('Bold', 'Italic') : Array.of('Bold', 'Italic', 'Link'); let cx = x + N;
  const ws = items.map((t) => textW(g, t, m, 'label', SEED.control.labelWeight) + 2 * SEED.control.padX + 2), W = 2 * N + ws.reduce((a, b) => a + b, 0) + (items.length - 1) * F.beside + (st === 'overflowing' ? F.beside + 64 : 0);
  resinPanel(g, p, m, x, y, W, 44 + 2 * N, 'Command bar / Resin', (44 + 2 * N) / 2);
  items.forEach((t, i) => { ctl(g, p, m, 'neutral', i === 0 && fam === 'focus' ? 'focus' : 'default', cx, y + N, t, { h: 44, name: 'Command' }); cx += ws[i] + F.beside; });
  if (st === 'overflowing') ctl(g, p, m, 'neutral', 'default', cx, y + N, '+1', { h: 44, w: 64, name: 'Overflow' });
}
function statusBarCell(g, id, st, fam, p, m, x, y) {
  const F = SPF(), N = F.nest, W = 400, sig = sigFor(fam, st), SH = IHOLD(g, GLYPH.alert, 18, 44, F.edge), Y = (SH - 18) / 2; /* R-67: the bar grows to hold its 1.5x alert */ frostPanel(g, p, m, x, y, W, SH + 2 * N, 'Window chrome / Frost', FR());
  const sb = materialPlate(g, 'Stone', p, m, x + N, y + N, W - 2 * N, SH); sb.name = 'Status bar / Stone'; rounded(sb.layers[0], SH / 2);
  let tx = x + N + F.textEdge;
  if (fam === 'held') { heldRing(g, p, m, x + N + F.edge, y + N + (SH - 16) / 2); tx = x + N + F.edge + 16 + F.gap; }
  if (sig) { GLYPH.alert(g, x + N + F.edge + IPAD(18), y + N + Y, 18, col(p, m, sig + '-ink')); tx = x + N + F.edge + IBOX(18) + F.gap; }
  cpt(g, st === 'busy' ? 'Syncing 3 files' : st === 'error' ? 'Sync failed · Retry' : 'All changes saved', m, tx, y + N + Y, 220, { name: 'Status', color: (sig ? col(p, m, sig + '-ink') : TX(p, m)).sketch, weight: 600 });
  cpt(g, 'Ln 12, Col 4', m, x + W - N - F.textEdge - 100, y + N + Y, 100, { name: 'Position', align: 'right', color: TX(p, m).sketch });
}
function workspaceCell(g, id, st, fam, p, m, x, y) {
  screenBox(g, p, m, x, y, (sc, w, h) => { const F = SPF(), N = F.nest, focus = st === 'focus-mode', sw = focus ? 0 : 104, iw = focus ? 0 : 124, mx = 8 + (sw ? sw + 8 : 0), mw = w - mx - 8 - (iw ? iw + 8 : 0);
    if (!focus) { frostPanel(sc, p, m, 8, 8, sw, h - 16, 'Sidebar / Frost', FR()); frostPanel(sc, p, m, w - 8 - iw, 8, iw, h - 16, 'Inspector / Frost', FR()); cpt(sc, 'Layers', m, 8 + F.textEdge, 8 + F.textLine, sw - 2 * F.textEdge, { name: 'Panel label', color: TX(p, m).sketch, weight: 700 }); cpt(sc, 'Inspector', m, w - 8 - iw + F.textEdge, 8 + F.textLine, iw - 2 * F.textEdge, { name: 'Panel label', color: TX(p, m).sketch, weight: 700 }); }
    frostPanel(sc, p, m, mx, 8, mw, h - 16, 'Canvas / Frost', FR()); hazePlate(sc, p, m, 'Haze raised', mx + N, 8 + N, mw - 2 * N, h - 16 - 2 * N, 'Document / Haze raised', IR());
    lbl(sc, focus ? 'Launch plan' : 'Plan', m, mx + N + F.textEdge, 8 + N + F.textLine, mw - 2 * N - 2 * F.textEdge, { name: 'Document title', color: TX(p, m).sketch, weight: 700 }); });
  if (st === 'focus-mode') cpt(g, 'Focus mode: the side panels leave along their own edges', m, x, y + SH6 + 12, 380, { name: 'Note', color: MU(p, m).sketch });
}
function focusModeCell(g, id, st, fam, p, m, x, y) {
  screenBox(g, p, m, x, y, (sc, w, h) => { const F = SPF(), N = F.nest, on = st !== 'off', top = on ? 8 : topBar(sc, p, m, w, 'Launch plan');
    const fy = top + (on ? 0 : 8); frostPanel(sc, p, m, 8, fy, w - 16, h - fy - 8, 'Canvas / Frost', FR()); hazePlate(sc, p, m, 'Haze raised', 8 + N, fy + N, w - 16 - 2 * N, h - fy - 8 - 2 * N, 'Document / Haze raised', IR());
    lbl(sc, 'Launch plan', m, 8 + N + F.textEdge, fy + N + F.textLine, 200, { name: 'Document title', color: TX(p, m).sketch, weight: 700 });
    const bx = w - 8 - N - F.edge - 44, by = fy + N + F.edge; ctl(sc, p, m, 'neutral', st === 'on' ? 'pressed' : 'default', bx, by, null, { h: 44, w: 44, icon: GLYPH.square, iconSize: 18, name: 'Focus toggle', tint: st === 'on', labelInk: st === 'on' ? BP().markInk : null }); });
  if (st === 'transitioning') b4Move(g, p, m, x, y + SH6 + 12, 'Transitioning: the chrome leaves along its own edge; drawn settled');
}
function outcomeScreen(g, p, m, x, y, id, st, o) {
  o = o || {}; screenBox(g, p, m, x, y, (sc, w, h) => { const part = new Group({ name: 'Part', parent: sc }); sub(part, id, st, p, m, (w - 320) / 2, 24); if (o.held) heldRing(part, p, m, w / 2 - 8, h - 40); if (o.dim) dimPart(part, true); });
}
function emptyScreenCell(g, id, st, fam, p, m, x, y) { outcomeScreen(g, p, m, x, y, 'empty-state', 'empty'); }
function errorScreenCell(g, id, st, fam, p, m, x, y) { outcomeScreen(g, p, m, x, y, 'result', 'error'); }
function notFoundScreenCell(g, id, st, fam, p, m, x, y) { outcomeScreen(g, p, m, x, y, 'result', 'not-found'); }
function offlineScreenCell(g, id, st, fam, p, m, x, y) { outcomeScreen(g, p, m, x, y, 'empty-state', 'error', { held: st === 'reconnecting' }); }
function permissionScreenCell(g, id, st, fam, p, m, x, y) { outcomeScreen(g, p, m, x, y, 'result', 'unauthorised', { held: st === 'requesting', dim: st === 'denied' }); }
function loadingScreenCell(g, id, st, fam, p, m, x, y) {
  screenBox(g, p, m, x, y, (sc, w, h) => { const F = SPF(), N = F.nest; resinPanel(sc, p, m, 16, 16, w - 32, h - 32, 'Content / Resin', FR()); hazePlate(sc, p, m, 'Haze', 16 + N, 16 + N, w - 32 - 2 * N, h - 32 - 2 * N, 'Content / Haze', IR());
    boneRows(sc, p, m, 16 + N + F.textEdge, 16 + N + F.textLine, Array.of(Array.of(0, 0.5, 20), Array.of(40, 1, 14), Array.of(64, 0.9, 14), Array.of(88, 0.7, 14), Array.of(128, 1, 64)), w - 32 - 2 * N - 2 * F.textEdge); });
}
const SCREEN_DRAW = { screen: screenCell, 'page-header': pageHeaderCell, 'view-stack': viewStackCell, 'master-detail': masterDetailCell, 'split-view': splitViewCell, 'command-bar': commandBarCell, 'status-bar': statusBarCell, workspace: workspaceCell, 'focus-mode': focusModeCell, 'empty-screen': emptyScreenCell, 'error-screen': errorScreenCell, 'loading-screen': loadingScreenCell, 'offline-screen': offlineScreenCell, 'not-found-screen': notFoundScreenCell, 'permission-screen': permissionScreenCell };

// ---- batch 7: the 23 surfaces. Every surface the record names, and every variant it lists, drawn as the
// composition its use line describes, holding a part that uses it, from the same parts as the component pages.
function surfWindow(g, p, m, x, y, w, h, draw, nm) { return screenBox(g, p, m, x, y, draw, { w: w, h: h, name: nm || 'Window' }); }
function surfNote(g, p, m, s, x, y, w) { return cpt(g, s, m, x, y, w || 380, { name: 'Note', color: MU(p, m).sketch }, 40); }
function noShadow(R) { const s = R.layers[0]; s.style.shadows = Array.of(); s.style.innerShadows = Array.of(); return R; }
function hLine(g, p, m, x, y, w) { return new ShapePath({ name: 'Hairline', parent: g, frame: new Rectangle(x, y, w, 1), style: { fills: Array.of(solid(colourRef(p, m, 'edge'))), borders: [] } }); }
function frostVariant(g, p, m, v, x, y) {
  const F = SPF(), N = F.nest, T = SEED.palettes[p][m];
  if (v === '.pr-frost.bar') { const c = ICTL(), H = c + 2 * N, W = 2 * N + 3 * c + 2 * F.beside, gl = Array.of(GLYPH.copy, GLYPH.search, GLYPH.close);
    frostPanel(g, p, m, x, y, W, H, 'Selection bar / Frost', H / 2);
    gl.forEach((fn, i) => { const bx = x + N + i * (c + F.beside), P = inShell(g, p, m, 'rest', bx, y + N, c, c, c / 2); fn(g, bx + (c - 12) / 2, y + N + (c - 12) / 2 + P.dy, 12, TX(p, m)); }); // a 12pt glyph centred in its shell, which grows to icon.control at R-65's 1.5x (10A)
    return surfNote(g, p, m, 'The selection toolbar: a pill of controls (core pads it 4; 16 here, 10A)', x, y + H + 12); }
  if (v === '.pr-frost.docked') return surfWindow(g, p, m, x, y, 380, 200, (sc, w, h) => {
    const D = materialPlate(sc, 'Frost', p, m, 0, 0, w, 64); D.name = 'App bar / Frost docked'; D.layers.forEach((l) => { if (l.style) { rounded(l, 0); l.style.shadows = Array.of(); l.style.borders = Array.of(); } });
    lbl(sc, 'Docked app bar: no rim, radius or shadow', m, F.textEdge, 21.5, w - 48, { name: 'Bar title', color: TX(p, m).sketch, weight: 700 }); });
  if (v === '.pr-frost.sheet') return surfWindow(g, p, m, x, y, 380, 220, (sc, w, h) => {
    const sw = 236, S = frostPanel(sc, p, m, w - sw - 8, 8, sw, h - 16, 'Drawer / Frost sheet', SEED.shape.radius), sh = shadowStyle(T.elevation.float);
    S.layers[0].style.shadows = sh.shadows; S.layers[0].style.borders = Array.of({ color: colourRef(p, m, 'edge'), thickness: 1, position: 'Inside', fillType: 'Color' });
    lbl(sc, 'Drawer', m, w - sw - 8 + F.textEdge, 8 + F.textLine, sw - 48, { name: 'Sheet title', color: TX(p, m).sketch, weight: 700 });
    readingFill(sc, p, m, w - sw - 8 + N, 8 + F.textLine + 21 + F.textLine - 8, sw - 2 * N, 96); }, 'Window / content under the drawer');
  const W = 300, H = 140, pane = v === '.pr-frost.pane', flat = v === '.pr-frost.flat';
  const P = frostPanel(g, p, m, x, y, W, H, pane ? 'Pane / Frost' : flat ? 'Panel / Frost flat' : 'Panel / Frost', pane ? SEED.shape.radius : FR());
  if (flat) P.layers.filter((l) => /grain/i.test(l.name)).forEach((l) => l.remove());
  if (v === '.pr-frost.reading') { readingFill(g, p, m, x + N, y + N, W - 2 * N, H - 2 * N); lbl(g, 'Saved to Reports', m, x + N + F.textEdge, y + N + F.textLine, W - 2 * N - 48, { name: 'Toast', color: TX(p, m).sketch, weight: 700 }); return cpt(g, 'A toast: the Haze reading fill inset 16', m, x + N + F.textEdge, y + N + F.textLine + 26, W - 2 * N - 48, { name: 'Toast body', color: MU(p, m).sketch }); }
  lbl(g, pane ? 'Filters: the content radius' : flat ? 'Flat: the grain dropped' : 'Side panel', m, x + F.textEdge, y + F.textLine, W - 48, { name: 'Panel title', color: TX(p, m).sketch, weight: 700 });
  const top = F.textLine + 21 + F.textLine - 8;
  hazePlate(g, p, m, 'Haze raised', x + N, y + top, W - 2 * N, H - top - N, 'Reading / Haze raised', IR());
}
function hazeVariant(g, p, m, v, x, y) {
  const F = SPF(), N = F.nest, W = 300, H = 132, hw = W - 2 * N, hh = H - 2 * N, ink = TX(p, m).sketch, T = SEED.palettes[p][m];
  if (v === '.pr-haze.overlay' || v === '.pr-haze.raised') {
    frostPanel(g, p, m, x, y, W, H + 40, v === '.pr-haze.raised' ? 'Frame / Frost' : 'Lifted pane / Frost', FR());
    if (v === '.pr-haze.raised') { hazePlate(g, p, m, 'Haze raised', x + N, y + N, hw, H + 40 - 2 * N, 'Command palette / Haze raised', IR()); GLYPH.search(g, x + N + F.edge + IPAD(18), y + N + F.textLine + 1.5, 18, TX(p, m)); return lbl(g, 'Search commands', m, x + N + F.edge + IBOX(18) + F.gap, y + N + F.textLine, hw - 80, { name: 'Text', color: MU(p, m).sketch, weight: 600 }); }
    lbl(g, 'Pane', m, x + F.textEdge, y + F.textLine, 200, { name: 'Pane title', color: MU(p, m).sketch, weight: 600 });
    const oy = y + F.textLine + 21 + F.gap, o = hazePlate(g, p, m, 'Haze raised', x + 40, oy, W - 80, 76, 'Recessed overlay / Haze', 20), cs = shadowStyle(T.elevation.content || T.elevation.float);
    o.layers[0].style.borders = Array.of({ color: colourRef(p, m, 'edge'), thickness: 1, position: 'Inside', fillType: 'Color' }); o.layers[0].style.shadows = cs.shadows;
    return lbl(g, 'Recessed overlay', m, x + 40 + F.textEdge, oy + 27.5, W - 80 - 48, { name: 'Text', color: ink, weight: 700 }); }
  resinPanel(g, p, m, x, y, W, H, 'Frame / Resin', FR());
  if (v === '.pr-haze.flush') { hazePlate(g, p, m, 'Haze', x + N, y + N, hw, hh, 'Thumbnail / Haze flush', IR()); imageRect(g, p, m, 'Thumbnail image', x + N, y + N, hw, hh, IR()); return; }
  if (v === '.pr-haze.flat') { const rh = (hh - F.beside) / 2; Array.of('Inbox', 'Drafts').forEach((t, i) => { const ry = y + N + i * (rh + F.beside), r = hazePlate(g, p, m, 'Haze', x + N, ry, hw, rh, 'Row / Haze flat', 14); noShadow(r); r.layers[0].style.blur = { enabled: false }; lbl(g, t, m, x + N + F.textEdge, ry + (rh - 21) / 2, hw - 48, { name: 'Row label', color: ink, weight: 600 }); }); return; }
  const sunk = v === '.pr-haze.flat.sunken', hz = hazePlate(g, p, m, 'Haze', x + N, y + N, hw, hh, sunk ? 'Placeholder / Haze flat sunken' : v === '.pr-haze.inset' ? 'Result / Haze inset' : 'Card / Haze', IR());
  if (v === '.pr-haze.inset') noShadow(hz);
  if (sunk) { noShadow(hz); hz.layers[0].style.fills = Array.of(solid(colourRef(p, m, 'surface-alt'))); hz.layers[0].style.blur = { enabled: false }; return cpt(g, 'Placeholder: the alternate surface', m, x + N + F.textEdge, y + N + (hh - 18) / 2, hw - 48, { name: 'Placeholder', align: 'center', color: MU(p, m).sketch }); }
  lbl(g, v === '.pr-haze.inset' ? 'Result: no box, no shadow' : 'Quarterly report', m, x + N + F.textEdge, y + N + F.textLine, hw - 48, { name: 'Text', color: ink, weight: 700 });
  cpt(g, v === '.pr-haze.inset' ? 'Its fill inset 16 from the frame' : 'Anything read sits on Haze.', m, x + N + F.textEdge, y + N + F.textLine + 26, hw - 48, { name: 'Body', color: MU(p, m).sketch });
}
function resinVariant(g, p, m, v, x, y) {
  const F = SPF(), N = F.nest;
  if (v === '.pr-resin.transport') return transport(g, p, m, 'rest', 'paused', x, y, 380, {});
  if (v === '.pr-resin.flat') { hLine(g, p, m, x + 16, y + 16, 2 * 104);
    Array.of('1', '2', '3').forEach((t, i) => { const R = resinPanel(g, p, m, x + i * 104, y, 32, 32, 'Step marker / Resin flat', 16), s = R.layers[0], f0 = s.style.fills[0]; s.style.fills = Array.of(f0); s.style.innerShadows = Array.of(); cpt(g, t, m, x + i * 104, y + 7, 32, { name: 'Step', align: 'center', color: TX(p, m).sketch, weight: 700 }); });
    return surfNote(g, p, m, 'A mark, not a control: the sheen dropped', x, y + 32 + 12); }
  if (v === '.pr-resin.divider') { region(g, p, m, 'left', x, y, 160, 120, 'Editor'); region(g, p, m, 'right', x + 160 + 24, y, 160, 120, 'Preview');
    const R = resinPanel(g, p, m, x + 160 + 6, y + 24, 12, 72, 'Divider handle / Resin', 6), s = R.layers[0]; s.style.fills = Array.of(solid(colourRef(p, m, 'resin-fill')), solid(hexA(col(p, m, 'outline').rgb, 0.35))); s.style.shadows = Array.of(); s.style.innerShadows = Array.of(); s.style.borders = Array.of(); return; }
  const H = 44 + 2 * N; resinPanel(g, p, m, x, y, 2 * N + 100 + F.beside + 120, H, 'Pinned plane / Resin', H / 2);
  ctl(g, p, m, 'neutral', 'default', x + N, y + N, 'Undo', { h: 44, w: 100, name: 'Control' }); ctl(g, p, m, 'primary', 'default', x + N + 100 + F.beside, y + N, 'Publish', { h: 44, w: 120, name: 'Control' });
}
function stoneVariant(g, p, m, v, x, y) {
  const W = 360, H = 202, stage = new Group({ name: 'Stage', parent: g }); imageRect(stage, p, m, 'Stage / media', x, y, W, H, SEED.shape.radius); stage.adjustToFit();
  if (!v) { const S = materialPlate(g, 'Stone', p, m, x + 16, y + 16, 200, 40); S.name = 'Status bar / Stone'; dot(g, p, m, 'Live dot', x + 16 + 16, y + 16 + 15, 10, 'danger-ink'); return cpt(g, 'Recording · 02:14', m, x + 16 + 34, y + 16 + 11, 150, { name: 'Status', color: TX(p, m).sketch, weight: 700 }); }
  const size = v === '.pr-media-caption.larger' ? 'heading' : v === '.pr-media-caption.large' ? 'subheading' : 'body', th = size === 'heading' ? 26 : 22, ch = th + 24, cw = 300;
  const S = materialPlate(g, 'Stone', p, m, x + (W - cw) / 2, y + H - ch - 16, cw, ch); S.name = 'Caption cue / Stone'; rounded(S.layers[0], ch / 2);
  if (v === '.pr-media-caption.solid') { S.layers[0].style.fills = Array.of(solid(colourRef(p, m, 'surface'))); S.name = 'Caption cue / Stone solid'; }
  tstyle(g, 'We shipped it on Friday.', m, size, x + (W - cw) / 2, y + H - ch - 16 + 12, cw, th, { name: 'Caption', align: 'center', color: TX(p, m).sketch, weight: 700 });
}
function choiceOutline(g, p, m, x, y) {
  const R = resinPanel(g, p, m, x, y, 24, 24, 'Choice box / Resin outline', 6), s = R.layers[0], f0 = s.style.fills[0], ins = s.style.innerShadows;
  s.style.fills = Array.of(f0); s.style.borders = Array.of({ color: colourRef(p, m, 'outline'), thickness: 1.5, position: 'Inside', fillType: 'Color' }); s.style.shadows = Array.of(); s.style.innerShadows = ins.length ? Array.of(ins[0]) : Array.of();
  lbl(g, 'Remember me', m, x + 24 + SPF().beside, y + 1.5, 200, { name: 'Label', color: TX(p, m).sketch, weight: 600 });
}
function groupVertical(g, p, m, x, y) {
  const w = 180, rh = 48, labels = Array.of('Bold', 'Italic', 'Underline'), H = labels.length * rh;
  resinPanel(g, p, m, x, y, w, H, 'Group / Resin vertical', 24);
  labels.forEach((t, i) => { if (i) hLine(g, p, m, x + 16, y + i * rh, w - 32); lbl(g, t, m, x + SPF().textEdge, y + i * rh + 13.5, w - 48, { name: 'Segment', color: TX(p, m).sketch, weight: 600 }); });
}
function surfaceCell(g, id, v, p, m, x, y) {
  const F = SPF(), N = F.nest;
  if (id === 'plastic') return surfWindow(g, p, m, x, y, 360, 180, (sc, w, h) => { lbl(sc, 'The root of one view', m, F.textEdge, F.textLine, w - 48, { name: 'Title', color: TX(p, m).sketch, weight: 700 }); cpt(sc, 'Opaque and contextual; never a component', m, F.textEdge, F.textLine + 26, w - 48, { name: 'Body', color: MU(p, m).sketch }); });
  if (id === 'frost') return frostVariant(g, p, m, v, x, y);
  if (id === 'haze') return hazeVariant(g, p, m, v, x, y);
  if (id === 'resin') return resinVariant(g, p, m, v, x, y);
  if (id === 'resin-panel') { const W = 280; resinPanel(g, p, m, x, y, W, 2 * N + 2 * 44 + F.beside, 'Floating window / Resin panel', FR()); Array.of('Zoom in', 'Zoom out').forEach((t, i) => ctl(g, p, m, 'neutral', 'default', x + N, y + N + i * (44 + F.beside), t, { h: 44, w: W - 2 * N, name: 'Control' })); return; }
  if (id === 'control') return ctl(g, p, m, v ? 'neutral' : 'primary', 'default', x, y, v === 'a.pr-button' ? 'A link, coated' : v === '.pr-control' ? 'Any element' : v === 'button' ? 'Cancel' : 'Continue', { h: 44, name: 'Control' });
  if (id === 'field') return sub(g, v === '.pr-editor' ? 'textarea' : 'text-input', 'filled', p, m, x, y);
  if (id === 'compact') { if (v === '.pr-resin-haze.count') return sub(g, 'badge', 'count', p, m, x, y); if (v === '.pr-tag') return sub(g, 'chip', 'default', p, m, x, y); kbdCap(g, p, m, x, y, '⌘', 44); return kbdCap(g, p, m, x + 44 + F.beside, y, 'K', 44); }
  if (id === 'stone') return stoneVariant(g, p, m, v, x, y);
  if (id === 'overlay') return sub(g, 'scrim', 'visible', p, m, x, y); // CM-1A: the surface id was `mirage`
  if (id === 'dialog') return sub(g, 'dialog', 'open', p, m, x, y);
  if (id === 'indicator') return sub(g, 'indicator', 'busy', p, m, x, y);
  if (id === 'status') return sub(g, 'status-badge', 'success', p, m, x, y);
  if (id === 'bubble') return sub(g, 'authored-bubble', 'incoming', p, m, x, y);
  if (id === 'table') return sub(g, 'table', 'default', p, m, x, y);
  if (id === 'dock') return sub(g, 'dock', 'selected', p, m, x, y);
  if (id === 'group') { if (v) return groupVertical(g, p, m, x, y); return actionCell(g, 'button-group', 'default', p, m, x, y); }
  if (id === 'nav-item') { const w = 260; frostPanel(g, p, m, x, y, w, 2 * N + 2 * 44 + F.beside, 'Rail / Frost pane', SEED.shape.radius); navEntry(g, p, m, 'dipped', x + N, y + N, w - 2 * N, 'Reports', { tint: true }); return navEntry(g, p, m, 'rest', x + N, y + N + 44 + F.beside, w - 2 * N, 'Settings', {}); }
  if (id === 'bare') return sub(g, 'accordion', 'collapsed', p, m, x, y);
  if (id === 'drag-handle') return sub(g, 'drag-handle', 'at-rest', p, m, x, y);
  if (id === 'choice') { if (v === '.pr-choice.outline') return choiceOutline(g, p, m, x, y); const k = v === 'input[type=checkbox][role=switch]' ? 'switch' : v === 'input[type=range]' ? 'slider' : v === '.pr-choice.radio' ? 'radio' : 'checkbox'; return sub(g, k, k === 'switch' ? 'on' : k === 'radio' ? 'selected' : k === 'slider' ? 'default' : 'checked', p, m, x, y); }
  if (id === 'native') { if (v) return ctl(g, p, m, 'neutral', 'default', x, y, 'Choose file', { h: 44, name: 'File button' }); return popover(g, p, m, x, y, 240, Array.of('Norway', 'Portugal', 'Spain'), 1, 1); }
  if (id === 'none') { region(g, p, m, 'layout', x, y, 280, 72, 'Layout: inherits its ground'); hLine(g, p, m, x, y + 72 + 24, 280); return surfNote(g, p, m, 'A divider: a hairline, no surface either', x, y + 72 + 36, 280); }
}
const SURF_CW = 440, SURF_X0 = 320;
function pageSurfaces(doc, page) {
  page.name = 'Surfaces';
  const L = SEED.surfaces.list, p = 'prism', rowsOf = (s) => Array.of('').concat(s['also'] || Array.of()), maxV = Math.max.apply(null, L.map((s) => rowsOf(s).length));
  const tmp = new Group({ name: 'measure', parent: page }), RH = {};
  L.forEach((s) => { let b = 0; rowsOf(s).forEach((v) => { const q = new Group({ name: 'q', parent: tmp }); surfaceCell(q, s.id, v, p, 'light', 0, 30); q.adjustToFit(); b = Math.max(b, q.frame.y + q.frame.height); }); const first = s.use.split('. ')[0], useH = 28 + Math.ceil(((s.materials.length ? s.materials.join(' + ') : 'No material').length + first.length + 4) / 36) * 18; RH[s.id] = Math.max(160, Math.ceil(b) + 64, useH + 48); });
  tmp.remove();
  const H0 = 132, W = SURF_X0 + maxV * SURF_CW + 40, H = H0 + L.reduce((a, s) => a + RH[s.id], 0) + 40;
  MODES.forEach((m, mi) => {
    const TY = TYm(m), f = frame(page, 'Surfaces / Prism / ' + cap(m), mi * (W + 120), 0, W, H); plasticGround(f, p, m, W, H);
    text(f, 'The 23 surfaces (batch 7): every surface the record names and every variant it lists, drawn as the composition its use line describes and holding a part that uses it. Parts come from the component pages; spacing is at the comfortable floors (10A), and where core’s own number is smaller a note says so.', TY + 'caption', new Rectangle(32, 24, W - 64, 40), { name: 'Caption', color: col(p, m, 'text').sketch });
    text(f, SEED.surfaces.rule, TY + 'caption', new Rectangle(32, 68, W - 64, 40), { name: 'Rule', color: col(p, m, 'muted').sketch });
    let ry = H0;
    L.forEach((s) => {
      text(f, s.name, TY + 'label', new Rectangle(32, ry, SURF_X0 - 64, 21), { name: 'Surface / ' + s.id, color: col(p, m, 'text').sketch, weight: 700 });
      const first = s.use.split('. ')[0].replace(/\.$/, '');
      text(f, (s.materials.length ? s.materials.join(' + ') : 'No material') + '. ' + first + '.', TY + 'caption', new Rectangle(32, ry + 28, SURF_X0 - 64, RH[s.id] - 76), { name: 'Use', color: col(p, m, 'muted').sketch });
      rowsOf(s).forEach((v, k) => { const x = SURF_X0 + k * SURF_CW;
        text(f, v || s['class'] || 'no class', TY + 'caption', new Rectangle(x, ry, SURF_CW - 24, 18), { name: 'Variant', color: col(p, m, 'muted').sketch, weight: 600 });
        const g = new Group({ name: 'Surface / ' + s.id + ' / ' + (v || 'base'), parent: f }); surfaceCell(g, s.id, v, p, m, x, ry + 30); g.adjustToFit(); });
      ry += RH[s.id]; });
  });
}

const B5_TAIL = 'Every state core names, drawn from its family (R-28). Batch 5 is drawn straight through on the seventh batch’s answer (20A): the calls no ruling settles are listed in the ledger for your word at batch 8. A movement is drawn settled.';
const B5_CATS = Array.of(
  { key: 'charts', title: 'Charts', draw: CHART_DRAW, h: {}, tail: B5_TAIL, caption: 'Charts (batch 5). Every chart draws into the chart surface: a Resin frame (charts answer hover and focus) holding the Haze plot 16 in, labels 24 and 16 from its edges. Data marks take the chart series colours; a hovered datum takes hover’s face (convex), a focused one the focus ring; empty says so inside the plot; loading draws bones. The legend is Haze pills in a Resin frame; the tooltip is Frost.' },
  { key: 'media', title: 'Media', draw: MEDIA_DRAW, h: {}, tail: B5_TAIL, caption: 'Media (batch 5). The stage keeps the content radius; the transport is a Resin pill holding 44 controls 18 in (core: 58 tall around 48; grown to the floors, 10A), with a compact Haze pill behind the time. Playing dips the play control; paused and ended dim the stage (quiet); buffering holds a ring. Captions sit on Stone; settings open a Frost menu; the gallery and lightbox viewers sit on the overlay scrim.' },
  { key: 'commerce', title: 'Commerce', draw: COMMERCE_DRAW, h: {}, cw: 460, tail: B5_TAIL, caption: 'Commerce (batch 5). Content fills are Haze in a frame: Resin where the part answers, Frost where it only shows (R-9, R-10). Options are Haze pills or cards that dip when chosen, with the R-31 tint; wells dip at rest (9A); signals carry their ink with a glyph (R-30). Checkout steps complete is drawn twice (21A): today’s, and the raised drawing beside it.' });
const B6_TAIL = 'Every state core names, drawn from its family (R-28). Batch 6 is drawn straight through on the seventh batch’s answer (20A): the calls no ruling settles are listed in the ledger for your word at batch 8. A movement is drawn settled.';
const B6_CATS = Array.of(
  { key: 'blocks', title: 'Blocks', draw: BLOCK_DRAW, h: {}, cw: 500, tail: B6_TAIL, caption: 'Blocks (batch 6). A block is a composition of the parts drawn on the other pages; each part keeps its own drawing and the block adds its frame and the states it names. Every Haze sits in a frame: Resin where the block answers, Frost (raised Haze) where it shows (R-9, R-10); core’s auth card and analytics panel put Haze on the Plastic, framed here in Resin. Onboarding complete is drawn twice (21A).' },
  { key: 'screens', title: 'Screens', draw: SCREEN_DRAW, h: {}, cw: 440, tail: B6_TAIL, caption: 'Screens (batch 6). Each screen is its own Plastic, full-bleed, with Frost chrome; content keeps the frames its parts need. The outcome screens hold the feedback outcomes. Movements (pushing, popping, transitioning) are drawn settled with a note.' });
const BATCH_CATS = () => B3_CATS.concat(B4_CATS).concat(B5_CATS).concat(B6_CATS);
// A row's height is measured first (Sketch keeps a board's first size): every state drawn into a throwaway group,
// the lowest edge plus room for the next row's heading. Without a page (before any drawing) the record's height is used.
const B3H = {}, B3_CW = 400;
function b3H(C, id, page) {
  if (B3H[id]) return B3H[id];
  if (!page) { const e = B3().partWay.extra[id]; return (C.h[id] || 160) + (e || 0); }
  const c = SEED.components.filter((q) => q.id === id)[0], tmp = new Group({ name: 'measure', parent: page }); let b = 0;
  c.states.forEach((st) => { const q = b3Cell(tmp, id, st, 'prism', 'light', 0, 30); b = Math.max(b, q.frame.y + q.frame.height); });
  tmp.remove(); return (B3H[id] = Math.max(100, Math.ceil(b) + 56));
}
function hasDim(l) { const D = SEED.control.states.disabled.opacity; if (!l.layers) return false; if (Math.abs(l.style.opacity - D) < 0.001) return true; return l.layers.some((c) => hasDim(c)); }
function b3Draw(id) { const L = BATCH_CATS(); for (let i = 0; i < L.length; i++) { const d = L[i].draw[id]; if (d) return d; } throw new Error('no drawer for ' + id); }
function b3Cell(parent, id, st, p, m, x, y) {
  const fam = famOf(id, st), g = new Group({ name: 'Comp / ' + id + ' / ' + st, parent }), draw = b3Draw(id);
  draw(g, id, st, fam, p, m, x, y);
  if (fam === 'quiet' && !hasDim(g)) g.style.opacity = SEED.control.states.disabled.opacity;
  g.adjustToFit();
  return g;
}
function pageBatch3(doc, page, C) {
  page.name = C.title;
  const p = 'prism', CW = C.cw || B3_CW, X0 = 300, H0 = 150, comps = SEED.components.filter((c) => c.category === C.key);
  const maxS = Math.max.apply(null, comps.map((c) => c.states.length)), W = X0 + maxS * CW + 40, H = H0 + comps.reduce((a, c) => a + b3H(C, c.id, page), 0) + 40;
  MODES.forEach((m, mi) => {
    const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    const f = frame(page, C.title + ' / ' + cap(p) + ' / ' + cap(m), mi * (W + 120), 0, W, H);
    plasticGround(f, p, m, W, H);
    text(f, C.caption + ' ' + (C.tail || 'Every state core names, drawn from its family (R-28). Batch 3’s own calls were approved on 5 December (R-37); a movement is drawn settled and part-way (R-36). These cells still follow the fourth batch’s open answers (16A).'), TY + 'caption', new Rectangle(32, 24, W - 64, 60), { name: 'Caption', color: ink });
    let y = H0;
    comps.forEach((c) => {
      const sm = SEED.stateMap.filter((q) => q.id === c.id)[0], prop = (sm && sm.proposedBy === 'B3-1' && sm.proposed) || Array.of();
      text(f, c.name, TY + 'label', new Rectangle(32, y + 30, 250, 21), { name: 'Component / ' + c.id, color: ink, weight: 600 });
      text(f, c.material, TY + 'caption', new Rectangle(32, y + 54, 250, 100), { name: 'Material / ' + c.id, color: muted });
      c.states.forEach((st, si) => {
        text(f, (prop.indexOf(st) !== -1 ? '⚑ ' : '') + st + ' · ' + famOf(c.id, st) + addedTag(c, st), TY + 'caption', new Rectangle(X0 + si * CW, y + 4, CW - 16, 18), { name: 'Head / ' + c.id + ' / ' + st, color: muted });
        b3Cell(f, c.id, st, p, m, X0 + si * CW, y + 30);
        if (c.id !== 'dialog' && SEED.batch3.partWay.none[c.id + '/' + st]) text(f, 'A movement: core gives it no recipe', TY + 'caption', new Rectangle(X0 + si * CW, y + b3H(C, c.id, page) - 26, CW - 16, 18), { name: 'No recipe / ' + c.id + ' / ' + st, color: muted });
      });
      y += b3H(C, c.id, page);
    });
  });
  LOG.steps.push(C.key + ' ' + comps.length);
}

// ---- batch 3 motion: Navigation, Overlays and Feedback (core’s 23 recipes)
// Each recipe as frames at its keyframe times. Sketch has no 3D, so a recipe with
// perspective is drawn as the quadrilateral its corners project to: the transform list
// applied right to left about the centre, then the perspective divide. Perspective depends
// on the element’s size, so those are worked out at a nominal real size and drawn scaled
// (record.batch3.motion.nominal). A clip-path inset is a mask; a steady loop is drawn at
// quarter times. Opacity is the frame’s own (these are frames of a movement, not states).
const M3 = () => SEED.batch3.motion;
function parseOps(kf) {
  const ops = [], s = kf.transform || '', re = /(\w+)\((.*?)\)/g; let mt;
  while ((mt = re.exec(s))) { const body = mt[2]; ops.push({ fn: mt[1], a: body.split(',').map((v) => parseFloat(v)), pct: body.indexOf('%') !== -1 }); }
  let clip = null;
  if (kf.clipPath) {
    const halves = kf.clipPath.replace('inset(', '').replace(')', '').split(' round '), v = halves[0].split(' ').map((q) => parseFloat(q));
    const t = v[0], r = v.length > 1 ? v[1] : t, b = v.length > 2 ? v[2] : t, l = v.length > 3 ? v[3] : r;
    clip = { t, r, b, l, round: halves.length > 1 ? parseFloat(halves[1]) : 0 };
  }
  return { ops, clip, op: kf.opacity == null ? 1 : kf.opacity };
}
function projectPt(ops, x, y, w, h) {
  let z = 0;
  for (let i = ops.length - 1; i >= 0; i--) {
    const o = ops[i], a = o.a, v = a[0], t = v * Math.PI / 180;
    if (o.fn === 'scale') { x *= v; y *= (a.length > 1 ? a[1] : v); }
    else if (o.fn === 'rotateX') { const y2 = y * Math.cos(t) - z * Math.sin(t), z2 = y * Math.sin(t) + z * Math.cos(t); y = y2; z = z2; }
    else if (o.fn === 'rotateY') { const x2 = x * Math.cos(t) + z * Math.sin(t), z2 = z * Math.cos(t) - x * Math.sin(t); x = x2; z = z2; }
    else if (o.fn === 'translateX') x += o.pct ? v / 100 * w : v;
    else if (o.fn === 'translateY') y += o.pct ? v / 100 * h : v;
    else if (o.fn === 'translateZ') z += v;
    else if (o.fn === 'perspective') { const d = 1 - z / v; x /= d; y /= d; }
    else if (o.fn === 'rotate') { const x2 = x * Math.cos(t) - y * Math.sin(t), y2 = x * Math.sin(t) + y * Math.cos(t); x = x2; y = y2; }
    else if (o.fn === 'skewX') x += y * Math.tan(t);
  }
  return Array.of(x, y);
}
function opOf(k, fn) { const o = k.ops.filter((q) => q.fn === fn)[0]; return o || null; }
function quadShape(parent, name, pts, style) {
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), w = Math.max.apply(null, xs) - x0, h = Math.max.apply(null, ys) - y0;
  return new ShapePath({ name, parent, frame: new Rectangle(x0, y0, w, h), shapeType: ShapePath.ShapeType.Custom, closed: true, style,
    points: pts.map((q) => ({ point: { x: (q[0] - x0) / w, y: (q[1] - y0) / h }, curveFrom: { x: (q[0] - x0) / w, y: (q[1] - y0) / h }, curveTo: { x: (q[0] - x0) / w, y: (q[1] - y0) / h }, pointType: 'Straight' })) });
}
function motionSubject3(g, p, m, R, k, B) {
  const TY = TYm(m), ink = col(p, m, 'text'), muted = col(p, m, 'muted'), id = R.id, N = M3().nominal[id], sg = new Group({ name: 'Subject', parent: g });
  const cx = B.x + B.w / 2, cy = B.y + B.h / 2, sc = opOf(k, 'scale'), sx = sc ? sc.a[0] : 1, sy = sc ? (sc.a.length > 1 ? sc.a[1] : sc.a[0]) : 1;
  if (N) {
    const hw = N.w / 2, hh = N.h / 2, pts = Array.of(Array.of(-hw, -hh), Array.of(hw, -hh), Array.of(hw, hh), Array.of(-hw, hh)).map((q) => { const r = projectPt(k.ops, q[0], q[1], N.w, N.h); return Array.of(cx + r[0] * N.scale, cy + r[1] * N.scale); });
    if (R.material === 'frost') styled(quadShape(sg, 'Subject quad', pts, {}), 'Material/Frost/' + cap(p) + '/' + cap(m));
    else quadShape(sg, 'Subject quad', pts, { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: Array.of({ color: colourRef(p, m, 'rim'), thickness: 1, position: 'Inside', fillType: 'Color' }) });
  } else if (id === 'breadcrumb') {
    const tx = opOf(k, 'translateX').a[0];
    new ShapePath({ name: 'Subject box', parent: sg, frame: new Rectangle(B.x + tx, B.y, B.w, B.h), style: { fills: Array.of('#FFFFFF00'), borders: [] } });
    lbl(sg, 'Atlas', m, B.x + tx, B.y + (B.h - 21) / 2, B.w, { name: 'Crumb', align: 'center', color: ink.sketch, weight: 800 });
  } else if (/^(menu|popover)-/.test(id)) {
    const w = B.w * sx, h = B.h * sy;
    frostPanel(sg, p, m, cx - w / 2, cy - h / 2, w, h, 'Subject panel');
    lbl(sg, /^menu/.test(id) ? 'Rename' : 'Share this report', m, cx - w / 2 + 22, cy - 10, w - 44, { name: 'Panel text', color: ink.sketch, weight: 600 });
  } else if (/^(tooltip|toast)-/.test(id) || id === 'skeleton-resolve') {
    const C = k.clip, mx = B.x + C.l / 100 * B.w, my = B.y + C.t / 100 * B.h, mw = B.w * (1 - (C.l + C.r) / 100), mh = B.h * (1 - (C.t + C.b) / 100);
    rectMask(sg, 'Clip', mx, my, mw, mh, Math.min(C.round, mw / 2, mh / 2));
    if (/^tooltip/.test(id)) { frostPanel(sg, p, m, B.x, B.y, B.w, B.h, 'Tooltip / Frost', G3().tooltipRadius); cpt(sg, 'More about this setting', m, B.x + 16, B.y + 9, B.w - 32, { name: 'Tooltip text', color: ink.sketch }); }
    else if (/^toast/.test(id)) { frostPanel(sg, p, m, B.x, B.y, B.w, B.h, 'Toast / Frost'); readingFill(sg, p, m, B.x + 8, B.y + 8, B.w - 16, B.h - 16, (B.h - 16) / 2); lbl(sg, 'Report published', m, B.x + 26, B.y + (B.h - 21) / 2, B.w - 52, { name: 'Toast message', color: ink.sketch, weight: 600 }); }
    else { resinPanel(sg, p, m, B.x, B.y, B.w, B.h, 'Arrived card / Resin'); hazePlate(sg, p, m, 'Haze', B.x + 10, B.y + 10, B.w - 20, B.h - 20, 'Arrived card / Haze', SEED.shape.frostRadius - 10); lbl(sg, 'Quarterly report', m, B.x + 28, B.y + (B.h - 21) / 2, B.w - 56, { name: 'Arrived content', color: ink.sketch, weight: 700 }); }
  } else if (id === 'success' || id === 'attention') {
    const w = B.w * sx, h = B.h * sy;
    framedElement(sg, 'Frost', 'Stone', p, m, cx - w / 2, cy - h / 2, w, h, id === 'success' ? 'Saved' : 'Storage almost full', ink.sketch, TY);
  } else if (id === 'empty-in') {
    frostPanel(sg, p, m, B.x, B.y, B.w, B.h, 'Frame / Frost'); readingFill(sg, p, m, B.x + 8, B.y + 8, B.w - 16, B.h - 16);
    lbl(sg, 'No projects yet', m, B.x + 16, cy - 10, B.w - 32, { name: 'Outcome title', align: 'center', color: ink.sketch, weight: 700 });
  } else if (id === 'progress-change') {
    const Bp = SEED.progressBar, full = Math.round(0.62 * B.w);
    trackWell(sg, p, m, B.x, B.y, B.w, B.h, B.h / 2, Array.of(solid(colourRef(p, m, Bp.track))));
    rounded(new ShapePath({ name: 'Bar fill', parent: sg, frame: new Rectangle(B.x, B.y, full * (1 - k.clip.r / 100), B.h), style: { fills: Array.of(solid(colourRef(p, m, Bp.fill))), borders: [] } }), B.h / 2);
  } else if (id === 'activity-turn') {
    bigRing(sg, p, m, B.x, B.y, B.w, 4, 'edge', opOf(k, 'rotate').a[0]);
  } else if (id === 'activity-travel') {
    const Bp = SEED.progressBar, tx = opOf(k, 'translateX').a[0] / 100 * B.w;
    rectMask(sg, 'Clip', B.x, B.y, B.w, B.h, B.h / 2);
    new ShapePath({ name: 'Bar track', parent: sg, frame: new Rectangle(B.x, B.y, B.w, B.h), style: { fills: Array.of(solid(colourRef(p, m, Bp.track))), borders: [] } });
    rounded(new ShapePath({ name: 'Bar segment', parent: sg, frame: new Rectangle(B.x + tx, B.y, B.w, B.h), style: { fills: Array.of(solid(colourRef(p, m, Bp.fill))), borders: [] } }), B.h / 2);
  }
  sg.adjustToFit();
  if (k.op !== 1) sg.style.opacity = k.op;
}
function motionFrames3(R) {
  const C = M3().continuous[R.id];
  if (!C) { const offs = kfOffsets(R); return R.keyframes.map((kf, i) => ({ kf, off: offs[i] })); }
  return C.map((o) => ({ off: o, kf: { transform: R.id === 'activity-turn' ? 'rotate(' + (o * 360) + 'deg)' : 'translateX(' + (-100 + 200 * o) + '%)' } }));
}
function motionBoardsBatch3(page, p, x0) {
  const cats = Array.of('Navigation', 'Overlays', 'Feedback'), recipes = SEED.motion.recipes.filter((r) => cats.indexOf(r.category) !== -1);
  const FWc = 460, RHm = 240, X0 = 320, W = X0 + 4 * FWc + 40, H = 130 + recipes.length * RHm + 30, SUB = M3().subjects;
  MODES.forEach((m, mi) => {
    const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch, f = frame(page, M3().board + ' / ' + cap(p) + ' / ' + cap(m), x0, mi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Navigation, Overlays and Feedback motion: core’s 23 recipes, each as frames at its keyframe times, worked out from the recipe. The dashed box is where the element rests. Perspective is drawn as the shape its corners project to, at a nominal real size scaled down (the sizes are ours). A clip-path is a mask. The two steady loops are drawn at quarter times; their reduced-motion stills are the Loading still frame and Bar still frame boards (R-12, R-13). Menus, popovers, tooltips and toasts are Frost, as the catalogue says; core’s recipes name Resin for them. This board shows the movement only. It was drawn before Meridian asked, on 5 December, for the neumorphic part of the design to be in the animations; that is under design on the Neumorphic motion study board.', TY + 'caption', new Rectangle(32, 24, W - 64, 60), { name: 'Caption', color: ink });
    recipes.forEach((R, ri) => {
      const y = 130 + ri * RHm, rg = new Group({ name: 'Recipe / ' + R.id, parent: f }), S = SUB[R.id], N = M3().nominal[R.id], bw = N ? N.w * N.scale : S[0], bh = N ? N.h * N.scale : S[1];
      text(rg, R.label, TY + 'label', new Rectangle(32, y + 10, X0 - 50, 21), { name: 'Recipe name', color: ink, weight: 600 });
      text(rg, R.id + ' · ' + R.category + ' · ' + R.duration + 'ms · ' + R.material + (N ? ' · nominal ' + N.w + '×' + N.h + ' at ' + N.scale : '') + '. ' + R.use.split('. ')[0].replace(/\.$/, '') + '.', TY + 'caption', new Rectangle(32, y + 36, X0 - 50, 120), { name: 'Recipe use', color: muted });
      motionFrames3(R).forEach((F, ki) => {
        const ms = Math.round(F.off * R.duration), fg = new Group({ name: 'Frame / ' + R.id + ' / ' + ms + 'ms', parent: rg }), fx = X0 + ki * FWc, kf = F.kf;
        const B = { x: fx + 24, y: y + 40 + (150 - bh) / 2, w: bw, h: bh };
        text(fg, ms + 'ms', TY + 'caption', new Rectangle(fx, y + 6, FWc - 20, 18), { name: 'Time', color: muted, weight: 600 });
        text(fg, (kf.transform || kf.clipPath || '') + (kf.transform && kf.clipPath ? ' · ' + kf.clipPath : '') + (kf.opacity != null ? (kf.transform || kf.clipPath ? ' · ' : '') + 'opacity ' + kf.opacity : ''), TY + 'caption', new Rectangle(fx, y + 208, FWc - 20, 18), { name: 'Keyframe', color: muted });
        dashedBox(fg, p, m, 'Rest outline', B.x, B.y, B.w, B.h, Math.min(12, B.h / 2));
        motionSubject3(fg, p, m, R, parseOps(kf), B);
        fg.adjustToFit();
      });
      rg.adjustToFit();
    });
  });
  LOG.steps.push('navigation, overlays and feedback motion ' + recipes.length);
}
// HP-1 (a proposal, 28 December 2026): each proposed hover beside the state before it, and each proposed pressed
// entry between its hover and its chosen state, on one board. Drawn by the same cell functions as the pages.
function pagePointer(doc, page) {
  page.name = 'Pointer proposal';
  const p = 'prism', HP = SEED.pointerProposal, X0 = 300, H0 = 150, HH = 76, rows = [];
  const compOf = (id) => SEED.components.filter((q) => q.id === id)[0];
  const add = (id, states) => { const c = compOf(id), k = c.category === 'inputs' ? 'input' : c.category === 'actions' ? 'action' : 'batch', C = k === 'batch' ? BATCH_CATS().filter((Q) => Q.draw[id])[0] : null;
    rows.push({ c: c, k: k, states: states, cw: k === 'input' ? INPUT_CW : k === 'action' ? 248 : (C.cw || B3_CW), h: k === 'input' ? measureInputRow(page, c) : k === 'action' ? 136 : b3H(C, id, page) }); };
  Object.keys(HP.hover.families).forEach((k) => { const F = HP.hover.families[k]; rows.push({ head: k, note: F.as }); F.ids.forEach((id) => add(id, Array.of(compOf(id).states[0], 'hover'))); });
  rows.push({ head: 'pressed', note: HP.pressed.rule });
  HP.pressed.ids.forEach((id) => { const chosen = compOf(id).states.filter((s) => s === 'current' || s === 'selected')[0]; add(id, Array.of('hover', 'pressed').concat(chosen ? Array.of(chosen) : Array.of())); if (id === 'nav-rail') { add(id, Array.of('hover', 'pressed')); rows[rows.length - 1].alt = true; } });
  const CW = Math.max.apply(null, rows.filter((r) => r.c).map((r) => r.cw)), W = X0 + 3 * CW + 40, H = H0 + rows.reduce((a, r) => a + (r.c ? r.h : HH), 0) + 40;
  MODES.forEach((m, mi) => {
    const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    const f = frame(page, 'Pointer proposal / ' + cap(p) + ' / ' + cap(m), mi * (W + 120), 0, W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'A proposal (HP-1, 28 December 2026), not ruled. Left: the state the baseline draws today. Right: a hover for each pressed or chosen component the baseline draws none for, in the look its family already uses for hover. Last: a pressed state for the navigation link, the rail entry and the dock destination, between hover and the chosen state.', TY + 'caption', new Rectangle(32, 24, W - 64, 60), { name: 'Caption', color: muted });
    let y = H0;
    rows.forEach((r) => {
      if (!r.c) { text(f, cap(r.head), TY + 'label', new Rectangle(32, y + 28, 250, 21), { name: 'Family / ' + r.head, color: ink, weight: 700 }); text(f, r.note, TY + 'caption', new Rectangle(X0, y + 30, W - X0 - 40, 36), { name: 'Family note / ' + r.head, color: muted }); y += HH; return; }
      text(f, r.c.name + (r.alt ? ', alternative' : ''), TY + 'label', new Rectangle(32, y + 30, 250, 21), { name: 'Component / ' + r.c.id + (r.alt ? ' / alternative' : ''), color: ink, weight: 600 });
      RAIL_ALT = r.alt ? 1 : 0;
      r.states.forEach((st, si) => {
        text(f, st + ' · ' + famOf(r.c.id, st) + addedTag(r.c, st) + (r.alt ? ' · no raised pill' : ''), TY + 'caption', new Rectangle(X0 + si * CW, y + 4, CW - 16, 18), { name: 'Head / ' + r.c.id + ' / ' + st + (r.alt ? ' / alternative' : ''), color: muted });
        if (r.k === 'input') inputCell(f, r.c.id, st, p, m, X0 + si * CW, y + 30); else if (r.k === 'action') actionCell(f, r.c.id, st, p, m, X0 + si * CW, y + 30); else b3Cell(f, r.c.id, st, p, m, X0 + si * CW, y + 30);
      });
      RAIL_ALT = 0; y += r.h;
    });
  });
  LOG.steps.push('pointer ' + rows.filter((r) => r.c).length);
}
// HP-1's contrast proposal: the hovered primary and secondary buttons and a finished checkout step in every palette,
// today and with the fill (or the step's words) a little darker, so the smallest amount that reads at 4.5:1 can be measured and seen.
function pageHoverContrast(doc, page) {
  page.name = 'Hover contrast proposal';
  const C = SEED.pointerProposal.contrast, all = Array.of(0).concat(C.amounts), pals = Object.keys(SEED.palettes), variants = Array.of('primary', 'secondary'), label = { primary: 'Save changes', secondary: 'Share' };
  const X0 = 150, BC = 190, SC = 440, RH = 196, SW = X0 + Math.max(variants.length * all.length * BC, all.length * SC), W = SW + 64, H = 150 + pals.length * (RH + 16) + 24;
  const head = (a) => (a ? Math.round(a * 100) + '% darker' : 'today');
  MODES.forEach((m, mi) => {
    const TY = TYm(m), muted = col('prism', m, 'muted').sketch, f = frame(page, 'Hover contrast / ' + cap(m), mi * (W + 120), 0, W, H), amounts = m === 'dark' ? Array.of(0) : all;
    plasticGround(f, 'prism', m, W, H);
    text(f, 'A proposal (HP-1, 28 December 2026), not ruled. Top row of each palette: the hovered primary and secondary buttons, today and with the pad a little darker. Bottom row: a finished checkout step (Basket), today and with its words a little darker. Light mode only: in dark mode the pads are light and their labels dark, so darkening would lower the contrast, and dark mode is drawn as it is.', TY + 'caption', new Rectangle(32, 24, W - 64, 60), { name: 'Caption', color: muted });
    variants.forEach((v, vi) => amounts.forEach((a, ai) => text(f, v + ' · ' + head(a), TY + 'caption', new Rectangle(32 + X0 + (vi * amounts.length + ai) * BC, 112, BC - 10, 18), { name: 'Head / ' + v + ' / ' + a, color: muted })));
    pals.forEach((p, pi) => {
      const g = clipGroup(f, 'Palette / ' + cap(p), new Rectangle(0, 0, SW, RH), SEED.shape.frostRadius);
      plasticGround(g, p, m, SW, RH);
      text(g, cap(p), TY + 'label', new Rectangle(24, 27, X0 - 30, 21), { name: 'Palette name', color: col(p, m, 'text').sketch, weight: 600 });
      variants.forEach((v, vi) => amounts.forEach((a, ai) => button(g, p, m, v, 'hover', X0 + (vi * amounts.length + ai) * BC, 14, label[v], null, { name: 'Contrast / ' + p + ' / ' + v + ' / ' + a, padDarken: a })));
      amounts.forEach((a, ai) => { const sg = new Group({ name: 'Contrast / ' + p + ' / step / ' + a, parent: g }); DONE_DARK = a; checkoutSteps(sg, p, m, 'checkout-steps', 'at-rest', 'rest', X0 + ai * SC, 100, false); DONE_DARK = 0; sg.adjustToFit();
        text(g, 'finished step · ' + head(a), TY + 'caption', new Rectangle(X0 + ai * SC, 72, SC - 20, 18), { name: 'Step head / ' + a, color: col(p, m, 'muted').sketch }); });
      g.adjustToFit(); g.frame = new Rectangle(32, 150 + pi * (RH + 16), SW, RH);
    });
  });
  LOG.steps.push('hover contrast ' + pals.length);
}
function pageMotionBatch3(doc, page) { page.name = 'Motion Studies'; motionBoardsBatch3(page, 'prism', 0); }

// ------------------------------------------------------------ neumorphic motion study (NM-1)
// Meridian, 5 December: the neumorphic part of the design is lost in the animations. A study,
// not a rollout: six recipes, each as it is drawn today and with material tracks beside
// core's movement. Every added value is one the record already holds
// (record.neumorphicMotion); core's transforms, clips, opacity and timings are untouched.
const NM = () => SEED.neumorphicMotion;
function scaleAlphas(node, q) { // a copy of a face or convex spec with every alpha times q
  if (Array.isArray(node)) return node.map((v) => scaleAlphas(v, q));
  if (node && typeof node === 'object') { const o = {}; Object.keys(node).forEach((k) => { const v = node[k]; o[k] = (k === 'alpha' && typeof v === 'number') ? v * q : scaleAlphas(v, q); }); return o; }
  return node;
}
// An in-between state: rest mixed with the recorded dip or bulge, by the R-7 storyboard.
function bendSpec(p, m, bend, q) {
  const K = SEED.control.states, rest = shellLayers(p, m, 'default');
  if (bend === 'rest' || !q) return { tween: true, name: 'Rest', layers: rest, translateY: 0, lightOpacity: 1, padSqueeze: 0 };
  const dip = bend === 'dipped', to = dip ? K.pressed : K.hover, lo = to.lightOpacity == null ? 1 : to.lightOpacity;
  const S = { tween: true, name: (dip ? 'Dipped ' : 'Bulge ') + Math.round(q * 100), layers: tweenLayers(rest, shellLayers(p, m, dip ? 'pressed' : 'hover'), q),
    translateY: (to.translateY || 0) * q, lightOpacity: 1 + (lo - 1) * q, padSqueeze: (to.padSqueeze || 0) * q };
  if (!dip) { S.face = scaleAlphas(to.face, q); S.convex = scaleAlphas(to.convex, q); }
  return S;
}
// The recorded elevation level's shadows in place of the material's own. Frost rests at panel.
function nmDepth(shape, p, m, depth) {
  if (!depth || depth === 'panel') return;
  const E = SEED.palettes[p][m].elevation;
  if (depth === 'flat') { shape.style.shadows = []; return; }
  if (depth === 'dipped') { const d = shadowStyle(addedLayers(p, m, dippedRecipe()).filter((l) => l.inner)); shape.style.shadows = []; shape.style.innerShadows = d.innerShadows; return; }
  const lv = depth === 'content' ? E.content : E['float'], s = shadowStyle(lv);
  shape.style.shadows = s.shadows; shape.style.innerShadows = s.innerShadows;
}
function nmFaceQuad(parent, p, m, F, pts) {
  const M = F[m], xs = pts.map((c) => c[0]), ys = pts.map((c) => c[1]), w = Math.max.apply(null, xs) - Math.min.apply(null, xs), h = Math.max.apply(null, ys) - Math.min.apply(null, ys);
  const lp = linearPoints(F.angle, w, h), sh = shadowStyle(addedLayers(p, m, M.inner));
  return quadShape(parent, 'Face', pts, { borders: [], innerShadows: sh.innerShadows, fills: Array.of({ fillType: 'Gradient', gradient: { gradientType: 'Linear', from: lp.from, to: lp.to, stops: M.stops.map((st) => ({ position: st.at, color: hexA(inkOf(p, m, st), st.alpha) })) } }) });
}
// Core's movement for a study frame: a keyframe, a quarter of a loop, or a point straight between two keyframes.
function nmKeyframe(R, F) {
  const offs = kfOffsets(R);
  if (F.kf != null) return { kf: R.keyframes[F.kf], off: offs[F.kf], added: false };
  if (F.loop != null) { const fr = motionFrames3(R)[F.loop]; return { kf: fr.kf, off: fr.off, added: false }; }
  const i = F.between[0], j = F.between[1], a = parseOps(R.keyframes[i]), b = parseOps(R.keyframes[j]), sa = opOf(a, 'scale'), sb = opOf(b, 'scale'), mix = (x, y) => x + (y - x) * F.t;
  const ax = sa ? sa.a[0] : 1, ay = sa ? (sa.a.length > 1 ? sa.a[1] : sa.a[0]) : 1, bx = sb ? sb.a[0] : 1, by = sb ? (sb.a.length > 1 ? sb.a[1] : sb.a[0]) : 1;
  const kf = { transform: 'scale(' + (+mix(ax, bx).toFixed(4)) + ',' + (+mix(ay, by).toFixed(4)) + ')' };
  if (a.op !== 1 || b.op !== 1) kf.opacity = +mix(a.op, b.op).toFixed(3);
  return { kf, off: mix(offs[i], offs[j]), added: true };
}
function nmSay(F) {
  const pct = (v) => Math.round(v * 100) + '%';
  return (F.bend === 'rest' || !F.amount ? 'flat' : (F.bend === 'dipped' ? 'dipped ' : 'bulge ') + pct(F.amount)) + (F.depth ? ' · level: ' + F.depth : '') + (F.tint != null ? ' · tint ' + pct(F.tint) : '') + (F.groove ? ' fill · in a dipped groove' : '');
}
function nmSubject(g, p, m, R, D, F, k, cx, cy) {
  const TY = TYm(m), ink = col(p, m, 'text'), Kc = SEED.control, sg = new Group({ name: 'Subject', parent: g });
  const sc = opOf(k, 'scale'), sx = sc ? sc.a[0] : 1, sy = sc ? (sc.a.length > 1 ? sc.a[1] : sc.a[0]) : 1, q = F.amount || 0, S = bendSpec(p, m, F.bend, q);
  const face = (F.bend === 'convex' && q) ? scaleAlphas(Kc.states.hover.face, q) : null, S0 = M3().subjects[R.id], FR = SEED.shape.frostRadius;
  if (D.subject === 'button') {
    const w = 140 * sx, h = Kc.height * sy;
    button(sg, p, m, 'neutral', S, cx - w / 2, cy - h / 2, D.label || 'Continue', null, { name: 'Study button', w, h, signal: D.signal, icon: D.icon });
  } else if (D.subject === 'chip') {
    const w = 88 * sx, h = IG().chip.h * sy, X = cx - w / 2, Y = cy - h / 2 + S.translateY, sh = shadowStyle(S.layers), T = SEED.palettes[p][m];
    rounded(new ShapePath({ name: 'Shell', parent: sg, frame: new Rectangle(X, Y, w, h), style: { fills: shellFills(p, m, Kc, S, w, h), borders: Array.of({ color: colourRef(p, m, Kc.shell.rim), thickness: 1, position: 'Inside', fillType: 'Color' }), shadows: sh.shadows, innerShadows: sh.innerShadows, blurs: Array.of(glassBlur(T, 'resin')) } }), h / 2);
    const hz = materialPlate(sg, 'Haze', p, m, X + 4, Y + 4, w - 8, h - 8); hz.name = 'Content / Haze'; rounded(hz.layers[0], (h - 8) / 2);
    if (F.tint) { const t = selectedTint(sg, p, m, X + 4, Y + 4, w - 8, h - 8, (h - 8) / 2); if (F.tint !== 1) t.style.opacity = F.tint; }
    text(sg, 'Design', TY + 'caption', new Rectangle(X, Y + (h - 18) / 2, w, 18), { name: 'Label', align: 'center', color: col(p, m, F.tint >= 0.5 ? BP().markInk : 'text').sketch, weight: 650 });
  } else if (D.subject === 'panel') {
    const w = S0[0] * sx, h = S0[1] * sy, X = cx - w / 2, Y = cy - h / 2, P = frostPanel(sg, p, m, X, Y, w, h, 'Subject panel', FR);
    nmDepth(P.layers[0], p, m, F.depth);
    if (face) faceLayer(sg, p, m, face, X, Y, w, h, FR);
    lbl(sg, 'Rename', m, X + 22, cy - 10, w - 44, { name: 'Panel text', color: ink.sketch, weight: 600 });
  } else if (D.subject === 'quad') {
    const N = M3().nominal[R.id], hw = N.w / 2, hh = N.h / 2, pts = Array.of(Array.of(-hw, -hh), Array.of(hw, -hh), Array.of(hw, hh), Array.of(-hw, hh)).map((c) => { const r = projectPt(k.ops, c[0], c[1], N.w, N.h); return Array.of(cx + r[0] * N.scale, cy + r[1] * N.scale); });
    const Q = styled(quadShape(sg, 'Subject quad', pts, {}), 'Material/Frost/' + cap(p) + '/' + cap(m));
    nmDepth(Q, p, m, F.depth);
    if (face) nmFaceQuad(sg, p, m, face, pts);
  } else if (D.subject === 'label') {
    const w = S0[0] * sx, h = S0[1] * sy, fe = framedElement(sg, 'Frost', 'Stone', p, m, cx - w / 2, cy - h / 2, w, h, 'Storage almost full', ink.sketch, TY);
    if (face) { faceLayer(fe, p, m, face, 0, 0, w, h, h / 2); const tl = fe.layers.filter((l) => l.type === 'Text')[0]; tl.index = fe.layers.length - 1; }
  } else if (D.subject === 'bar') {
    const w = S0[0], h = S0[1], X = cx - w / 2, Y = cy - h / 2, Bp = SEED.progressBar, tx = opOf(k, 'translateX').a[0] / 100 * w;
    trackWell(sg, p, m, X, Y, w, h, h / 2, Array.of(solid(colourRef(p, m, Bp.track))));
    rectMask(sg, 'Clip', X, Y, w, h, h / 2);
    rounded(new ShapePath({ name: 'Bar segment', parent: sg, frame: new Rectangle(X + tx, Y, w, h), style: { fills: Array.of(solid(colourRef(p, m, Bp.fill))), borders: [] } }), h / 2);
    if (face) faceLayer(sg, p, m, face, X + tx, Y, w, h, h / 2);
  }
  sg.adjustToFit();
  if (k.op !== 1) sg.style.opacity = k.op;
}
function motionBoardsNeumorphicStudy(page, p, x0) {
  const D = NM(), FW = 360, RH = 204, X0 = 330, Y0 = 200, rowsN = D.recipes.reduce((n, d) => n + 1 + d.rows.length, 0), W = X0 + 4 * FW + 40, H = Y0 + rowsN * RH + 30;
  MODES.forEach((m, mi) => {
    const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch, f = frame(page, D.board + ' / ' + cap(p) + ' / ' + cap(m), x0, mi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Neumorphic motion: a study', TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'A proposal for Meridian’s review (NM-1); nothing here is rolled out. Today a recipe moves, scales, tilts, reveals or fades an element, and every frame is drawn in the same material. Here the material moves too, and the movement drawn is today’s in every row: its length and depth are a separate proposal (M-6, the Motion timing study). Bend: the face goes between flat, the recorded bulge (hover) and the recorded dip (pressed). A state change reaches its state’s full value; a swing that changes no state bulges in proportion to press, core’s deepest movement. Level: an arriving element steps up through the recorded elevation levels to the one it rests at; the menu is drawn with and without it, because whether elevation may animate is Meridian’s to rule. Groove: a loader’s track is dipped; what travels in it keeps its flat fill. Each recipe is shown as it is today, then with the material. With reduced motion the end state is applied at once, an arriving element appears at its resting level, and loaders keep their still frames (R-12, R-13).', TY + 'caption', new Rectangle(32, 66, W - 64, 110), { name: 'Caption', color: ink });
    let row = 0;
    D.recipes.forEach((d) => {
      const R = SEED.motion.recipes.filter((r) => r.id === d.id)[0], rg = new Group({ name: 'Study / ' + d.id, parent: f }), first = d.rows[0].frames, offs = kfOffsets(R);
      const N = M3().nominal[d.id], S0 = M3().subjects[d.id], bw = N ? N.w * N.scale : (S0 ? S0[0] : 0), bh = N ? N.h * N.scale : (S0 ? S0[1] : 0);
      Array.of({ name: 'today', frames: null }).concat(d.rows).forEach((L) => {
        const y = Y0 + row * RH, today = !L.frames; row++;
        let list;
        if (!today) list = L.frames.map((F, fi) => Object.assign(nmKeyframe(R, F), { col: fi, F }));
        else if (M3().continuous[d.id]) list = motionFrames3(R).map((fr, i) => ({ kf: fr.kf, off: fr.off, added: false, col: i }));
        else list = R.keyframes.map((kf, i) => { let c = i; first.forEach((F, fi) => { if (F.kf === i) c = fi; }); return { kf, off: offs[i], added: false, col: c }; });
        text(rg, today ? R.label : (L.name === 'material' ? 'With the material' : 'With the material and its level'), TY + 'label', new Rectangle(32, y + 10, X0 - 50, 21), { name: 'Row name / ' + L.name, color: ink, weight: 600 });
        text(rg, today ? d.id + ' · ' + R.duration + 'ms · today: the movement only. ' + d.today : (L.why || (L.name === 'material' ? 'The same movement; the face bends with it.' : 'The same movement; the face bends and the element climbs to its level.')), TY + 'caption', new Rectangle(32, y + 36, X0 - 50, 120), { name: 'Row note / ' + L.name, color: muted });
        list.forEach((fr) => {
          const ms = Math.round(fr.off * R.duration), fx = X0 + fr.col * FW, cx = fx + 124, cy = y + 88, kf = fr.kf, fg = new Group({ name: 'Frame / ' + d.id + ' / ' + L.name + ' / ' + ms + 'ms', parent: rg });
          text(fg, ms + 'ms' + (fr.added ? ' (in between)' : ''), TY + 'caption', new Rectangle(fx, y + 6, FW - 20, 18), { name: 'Time', color: muted, weight: 600 });
          text(fg, (kf.transform || '') + (kf.opacity != null ? (kf.transform ? ' · ' : '') + 'opacity ' + kf.opacity : ''), TY + 'caption', new Rectangle(fx, y + 154, FW - 20, 18), { name: 'Keyframe', color: muted });
          text(fg, today ? 'the same material at every frame' : nmSay(fr.F), TY + 'caption', new Rectangle(fx, y + 172, FW - 20, 18), { name: 'Material', color: today ? muted : ink, weight: today ? 400 : 600 });
          if (bw) dashedBox(fg, p, m, 'Rest outline', cx - bw / 2, cy - bh / 2, bw, bh, Math.min(12, bh / 2));
          if (!today) nmSubject(fg, p, m, R, d, fr.F, parseOps(kf), cx, cy);
          else if (d.subject === 'button' || d.subject === 'chip') motionSubject(fg, p, m, R, parseTf(kf), cx, cy);
          else motionSubject3(fg, p, m, R, parseOps(kf), { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh });
          fg.adjustToFit();
        });
      });
      rg.adjustToFit();
    });
  });
  LOG.steps.push('neumorphic motion study ' + rowsN + ' rows');
}
function pageMotionStudyOnly(doc, page) { page.name = 'Motion Studies'; motionBoardsNeumorphicStudy(page, 'prism', 0); }

// ------------------------------------------------------------ dark edge study (DK-1)
// Meridian, 5 December: close attention to the coloured shadowing and lighting that shape
// the neumorphic edge in dark mode, across the baseline. The audit (tools/audit-dark.mjs)
// found the resting edge drawn with a glow below and white light. A study, not a change:
// each row draws the same things on core's dark panel and float levels and on the proposed
// ones (R-29's three moves, record.darkEdge). Nothing outside this page uses the proposal.
const DK = () => SEED.darkEdge;
function dkPlate(g, mat, p, x, y, w, h, level, layers) { // a Resin or Frost plate; with layers, the level's own layers are replaced and the material's others kept
  const P = materialPlate(g, mat, p, 'dark', x, y, w, h);
  if (layers) {
    const core = SEED.palettes[p].dark.elevation[level].filter((l) => l.inner), sh = P.layers[0], s = shadowStyle(layers);
    const same = (q, l) => q.y === l.y && q.blur === l.blur && String(q.color).toLowerCase() === String(l.colour.sketch).toLowerCase();
    const keep = sh.style.innerShadows.filter((q) => !core.some((l) => same(q, l))).map((q) => ({ color: String(q.color), x: q.x, y: q.y, blur: q.blur, spread: q.spread }));
    sh.style.shadows = s.shadows; sh.style.innerShadows = s.innerShadows.concat(keep);
  }
  return P;
}
function pageDarkEdge(doc, page) {
  page.name = 'Dark Mode Study';
  const D = DK(), m = 'dark', CW = 250, RH = 230, X0 = 250, W = X0 + 6 * CW + 30, H = 190 + 2 * RH + 20, heads = Array.of('Button, at rest', 'Primary button, at rest', 'Button, hover', 'Button, pressed', 'Resin panel, Haze inside', 'Frost panel, raised Haze inside');
  const kf = D.keepCoreAs['float'], kp = D.keepCoreAs.panel;
  D.palettes.forEach((p, pi) => {
    const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch, E = SEED.palettes[p].dark.elevation, f = frame(page, D.board + ' / ' + cap(p) + ' / Dark', 0, pi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'The resting edge in dark mode: what changed (' + cap(p) + ')', TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'Ruled by Meridian on 5 December (R-34) for every palette; these boards are kept as the record of the change. Top row: core’s dark panel and float levels. Their shadows are the palette’s shade colour, which is lighter than the dark ground, so they glow beneath a shape, and the edge light is white. Bottom row: the baseline’s levels, as every board now draws them: the same layers in near-black, the upper edge line in the palette’s light at 30%, and float’s lower edge line in its second light. Hover and pressed are the confirmed recipes on each base; the pressed contact shadow is the level’s first shadow, so it changed with it. Drawn at full colour atmosphere (9A).', TY + 'caption', new Rectangle(32, 62, W - 64, 80), { name: 'Caption', color: ink });
    heads.forEach((h, i) => text(f, h, TY + 'caption', new Rectangle(X0 + i * CW, 150, CW - 20, 18), { name: 'Head / ' + h, color: muted, weight: 600 }));
    const baseFloat = E['float'], basePanel = E.panel, coreFloat = E[kf], corePanel = E[kp];
    D.rows.forEach((rowName, ri) => {
      const y = 190 + ri * RH, g = new Group({ name: 'Row / ' + rowName, parent: f }), isCore = rowName === 'core';
      text(g, isCore ? 'Core' : 'Baseline (R-34)', TY + 'label', new Rectangle(32, y + 10, X0 - 50, 21), { name: 'Row name', color: ink, weight: 600 });
      text(g, isCore ? 'Core’s dark levels: a glow below; white edge lines.' : 'Near-black shade below; the palette’s light on the edges.', TY + 'caption', new Rectangle(32, y + 36, X0 - 60, 60), { name: 'Row note', color: muted });
      if (isCore) { E['float'] = coreFloat; E.panel = corePanel; } // hover and pressed build on the level in the record; restored below
      const cy = y + 70;
      button(g, p, m, 'neutral', 'default', X0 + 20, cy, 'Continue', null, { name: 'Cell / rest' });
      button(g, p, m, 'primary', 'default', X0 + CW + 20, cy, 'Save changes', null, { name: 'Cell / primary' });
      button(g, p, m, 'neutral', 'hover', X0 + 2 * CW + 20, cy, 'Continue', null, { name: 'Cell / hover' });
      button(g, p, m, 'neutral', 'pressed', X0 + 3 * CW + 20, cy, 'Continue', null, { name: 'Cell / pressed' });
      E['float'] = baseFloat; E.panel = basePanel;
      const rp = new Group({ name: 'Cell / resin panel', parent: g }), rx = X0 + 4 * CW, py = y + 24;
      dkPlate(rp, 'Resin', p, rx, py, 200, 130, 'float', isCore ? coreFloat : null);
      const hz = materialPlate(rp, 'Haze', p, m, rx + 12, py + 12, 176, 106); hz.name = 'Reading fill';
      text(rp, 'Quarterly report', TY + 'label', new Rectangle(rx + 28, py + 54, 150, 21), { name: 'Text', color: ink, weight: 600 });
      rp.adjustToFit();
      const fp = new Group({ name: 'Cell / frost panel', parent: g }), fx = X0 + 5 * CW;
      dkPlate(fp, 'Frost', p, fx, py, 200, 130, 'panel', isCore ? corePanel : null);
      const hr = materialPlate(fp, 'Haze raised', p, m, fx + 12, py + 12, 176, 106); hr.name = 'Reading fill';
      text(fp, 'Quarterly report', TY + 'label', new Rectangle(fx + 28, py + 54, 150, 21), { name: 'Text', color: ink, weight: 600 });
      fp.adjustToFit();
      g.adjustToFit();
    });
  });
  LOG.steps.push('dark edge study ' + D.palettes.length);
  darkRaisedBoards(page, W + 120);
  darkProposalsBoards(page, W + 120 + 1090 + 120);
}
// DK-2 (10A): raised Haze and raised Stone in dark mode, today beside the proposal. A
// proposal: only these boards draw it.
// R-38 (sixth batch 6A): raised Haze and Stone in dark take DK-2 everywhere. Light keeps R-24's.
function raisedSpec(m) { return m === 'dark' ? darkRaisedSpec() : SEED.hazeRaised; }
function darkRaisedSpec() {
  const R = SEED.darkRaised, H = SEED.hazeRaised;
  const add = H.add.dark.map((l) => (l.role === 'rim' && !l.inner) ? { role: R.rim.role, toward: R.rim.toward, amount: R.rim.amount, x: l.x, y: l.y, blur: l.blur, alpha: l.alpha } : l);
  return { base: R.base, outer: H.outer, inner: R.inner, add: { light: H.add.light, dark: add } };
}
function darkRaisedBoards(page, X) {
  const R = SEED.darkRaised, m = 'dark', CW = 270, RH = 220, X0 = 250, W = X0 + 3 * CW + 30, H = 190 + 2 * RH + 20, heads = Array.of('Raised Haze on a Frost frame', 'Raised Stone on a Frost frame', 'A raised Haze row on Resin (R-27)');
  R.palettes.forEach((p, pi) => {
    const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch, f = frame(page, R.board + ' / ' + cap(p) + ' / Dark', X, pi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Raised Haze and Stone in dark mode: a study (' + cap(p) + ')', TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'Ruled (R-38, sixth batch 6A): every raised Haze and Stone in dark now takes the lower row. Kept as the record of what changed. Top row: before (R-24, R-27). The light along the top edge is plain white, and two faint base shadows are the palette’s shade colour, lighter than the ground. Bottom row: the top light in the palette’s light, and the base shadows near-black. The main shade and the two coloured lights are unchanged.', TY + 'caption', new Rectangle(32, 62, W - 64, 80), { name: 'Caption', color: ink });
    heads.forEach((h, i) => text(f, h, TY + 'caption', new Rectangle(X0 + i * CW, 150, CW - 20, 18), { name: 'Head / ' + h, color: muted, weight: 600 }));
    const prop = shadowStyle(stateElevation(p, m, darkRaisedSpec())), before = shadowStyle(stateElevation(p, m, SEED.hazeRaised));
    R.rows.forEach((rowName, ri) => {
      const y = 190 + ri * RH, g = new Group({ name: 'Row / ' + rowName, parent: f }), isProp = rowName === 'proposed', py = y + 24;
      const restyle = (P) => { const st = isProp ? prop : before, sh = P.layers[0]; sh.style.shadows = st.shadows; sh.style.innerShadows = st.innerShadows; return P; };
      text(g, isProp ? 'Ruled (6A)' : 'Before', TY + 'label', new Rectangle(32, y + 10, X0 - 50, 21), { name: 'Row name', color: ink, weight: 600 });
      text(g, isProp ? 'The palette’s light above; near-black beneath.' : 'White light above; two faint glows beneath.', TY + 'caption', new Rectangle(32, y + 36, X0 - 60, 60), { name: 'Row note', color: muted });
      const a = new Group({ name: 'Cell / haze raised', parent: g });
      materialPlate(a, 'Frost', p, m, X0, py, 220, 140);
      const ra = restyle(materialPlate(a, 'Haze raised', p, m, X0 + 24, py + 28, 172, 84)); ra.name = 'Raised';
      text(a, 'Quarterly report', TY + 'label', new Rectangle(X0 + 44, py + 60, 140, 21), { name: 'Text', color: ink, weight: 600 });
      a.adjustToFit();
      const b = new Group({ name: 'Cell / stone raised', parent: g });
      materialPlate(b, 'Frost', p, m, X0 + CW, py, 220, 140);
      const rb = restyle(materialPlate(b, 'Stone raised', p, m, X0 + CW + 30, py + 48, 160, 44)); rb.name = 'Raised';
      text(b, 'Draft', TY + 'label', new Rectangle(X0 + CW + 30, py + 60, 160, 21), { name: 'Text', color: ink, weight: 600, align: 'center' });
      b.adjustToFit();
      const c = new Group({ name: 'Cell / row hover', parent: g }), cx = X0 + 2 * CW;
      materialPlate(c, 'Resin', p, m, cx, py, 220, 140);
      text(c, 'Overview', TY + 'label', new Rectangle(cx + 28, py + 20, 160, 21), { name: 'Text', color: ink });
      const rc = restyle(materialPlate(c, 'Haze raised', p, m, cx + 12, py + 50, 196, 40)); rc.name = 'Raised';
      text(c, 'Reports', TY + 'label', new Rectangle(cx + 28, py + 60, 160, 21), { name: 'Text', color: ink, weight: 600 });
      text(c, 'Settings', TY + 'label', new Rectangle(cx + 28, py + 102, 160, 21), { name: 'Text', color: ink });
      c.adjustToFit();
      g.adjustToFit();
    });
  });
  LOG.steps.push('dark raised study ' + R.palettes.length);
}
// DK-3 (sixth batch 9A, 10A, 11A, 13A, 14A): five dark-mode changes, today beside the
// proposal. A proposal: only these boards draw them. Each board is one question.
function shapesNamed(l, re, out) { out = out || Array.of(); if (re.test(String(l.name)) && !l.layers) out.push(l); (l.layers || []).forEach((c) => shapesNamed(c, re, out)); return out; }
function scaleShadows(shape, k) { const st = shape.style;
  const f = (x) => { const c = String(x.color), a = parseInt(c.slice(7, 9) || 'ff', 16) / 255, na = Math.min(1, a * k); return { color: c.slice(0, 7) + ('0' + Math.round(na * 255).toString(16)).slice(-2), x: x.x, y: x.y, blur: x.blur, spread: x.spread, enabled: true }; };
  st.shadows = st.shadows.filter((x) => x.enabled).map(f); st.innerShadows = st.innerShadows.filter((x) => x.enabled).map(f); }
function darkProposalsBoards(page, X0b) {
  const D = SEED.darkProposals, m = 'dark', TY = TYm(m);
  DK_OFF = true; // R-44: this board draws before (upper row) and the change (lower row) itself
  const qs = Array.of(['q9', 'Question 9'], ['q10', 'Question 10'], ['q14', 'Question 14'], ['q10and14', 'Questions 10 and 14 together'], ['q11', 'Question 11'], ['q13', 'Question 13']);
  let y0 = 0;
  qs.forEach(([q, qn]) => {
    const Q = q === 'q10and14' ? Object.assign({}, D.q10, { title: 'room for shade, and the red kept on hover' }) : D[q], pals = Q.palettes, CW = q === 'q13' ? 240 : 330, X0 = 220, W = X0 + pals.length * CW + 30, RH = q === 'q9' ? 200 : q === 'q11' ? 210 : q === 'q13' ? 170 : 150, H = 170 + 2 * RH + 20;
    const p0 = pals[0], f = frame(page, D.board + ' / ' + qn + ' / Dark', X0b, y0, W, H), ink0 = col(p0, m, 'text').sketch, mut0 = col(p0, m, 'muted').sketch;
    plasticGround(f, p0, m, W, H);
    text(f, qn + ': ' + Q.title, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink0 });
    text(f, 'Ruled (R-44, seventh batch ' + (q === 'q10and14' ? '2A and 3A' : D.ruled[q].answer) + '): ' + (q === 'q9' ? 'in Graphite and Fog only (Prism is drawn for comparison, unchanged). ' : 'in every palette, in dark. ') + 'Kept as the record of what changed. Top row: before. Bottom row: ' + (q === 'q10and14' ? D.q10.what + '; and ' + D.q14.what : Q.what) + '.', TY + 'caption', new Rectangle(32, 62, W - 64, 60), { name: 'Caption', color: ink0 });
    pals.forEach((p, i) => text(f, cap(p), TY + 'caption', new Rectangle(X0 + i * CW, 136, CW - 20, 18), { name: 'Head / ' + p, color: mut0, weight: 600 }));
    Array.of('today', 'proposed').forEach((row, ri) => {
      const y = 170 + ri * RH, g = new Group({ name: 'Row / ' + row, parent: f }), prop = row === 'proposed';
      text(g, prop ? 'Ruled' : 'Before', TY + 'label', new Rectangle(32, y + 10, X0 - 50, 21), { name: 'Row name', color: ink0, weight: 600 });
      pals.forEach((p, i) => {
        const c = new Group({ name: 'Cell / ' + p, parent: g }), cx = X0 + i * CW, ink = col(p, m, 'text').sketch;
        const gr = materialPlate(c, 'Plastic', p, m, cx - 12, y - 12, CW - 6, RH - 6); gr.name = 'Ground / ' + p; // each cell on its own palette's ground
        if (q === 'q9') {
          const pl = materialPlate(c, 'Resin', p, m, cx, y, CW - 30, RH - 30); pl.name = 'Resin';
          const h1 = new Group({ name: 'Hover', parent: c }); navEntry(h1, p, m, 'convex', cx + 16, y + 20, CW - 62, 'Reports');
          const s1 = new Group({ name: 'Selected', parent: c }); navEntry(s1, p, m, 'dipped', cx + 16, y + 90, CW - 62, 'Overview', { tint: true });
          if (prop) Array.of(h1, s1).forEach((gg) => shapesNamed(gg, /^(Shell|Face)$/).forEach((sh) => scaleShadows(sh, Q.boost)));
        } else if (q === 'q10' || q === 'q14' || q === 'q10and14') {
          const lift = prop && q !== 'q14', rim = prop && q !== 'q10';
          Array.of(['quiet', 'default', 'Cancel'], ['quiet', 'hover', 'Cancel'], ['danger', 'default', 'Delete'], ['danger', 'hover', 'Delete']).forEach(([v, st, lab], k) => {
            const b = button(c, p, m, v, st, cx + (k % 2) * 150, y + Math.floor(k / 2) * 60, lab, null, { name: 'Button / ' + cap(v) }), bg = b.group, sh = shapesNamed(bg, /^Shell$/)[0];
            if (lift) { const L = D.q10.lift, fl = rounded(new ShapePath({ name: 'Resting face lift', parent: bg, frame: sh.frame, style: { fills: Array.of(solid(hexA(L.rgb, L.alpha))), borders: [] } }), sh.frame.height / 2); fl.index = sh.index + 1; }
            if (rim && v === 'danger' && st === 'hover') { const lb = shapesNamed(bg, /^Label$/)[0], dr = rounded(new ShapePath({ name: 'Danger rim', parent: bg, frame: sh.frame, style: { fills: [], borders: Array.of({ color: colourRef(p, m, D.q14.rim), thickness: 1, position: 'Inside', fillType: 'Color' }) } }), sh.frame.height / 2); if (lb) dr.index = lb.index; }
          });
        } else if (q === 'q11') {
          const pl = materialPlate(c, 'Resin', p, m, cx, y, CW - 30, RH - 40), s0 = pl.layers[0];
          text(c, 'Resin panel', TY + 'label', new Rectangle(cx + 24, y + 24, CW - 80, 21), { name: 'Text', color: ink, weight: 600 });
          text(c, 'Its two inner lights run along the top and bottom edges.', TY + 'caption', new Rectangle(cx + 24, y + 54, CW - 90, 60), { name: 'Note', color: col(p, m, 'muted').sketch });
          if (!prop) s0.style.innerShadows = resinStyle(p, m, 10, 10, true).innerShadows; // before 4A: white
          if (prop) { const lit = inkOf(p, m, Q.lit), st = s0.style; st.innerShadows = st.innerShadows.filter((x) => x.enabled).map((x) => { const cc = String(x.color); return cc.slice(1, 7).toLowerCase() === 'ffffff' ? { color: hexA(lit, parseInt(cc.slice(7, 9) || 'ff', 16) / 255), x: x.x, y: x.y, blur: x.blur, spread: x.spread, enabled: true } : { color: cc, x: x.x, y: x.y, blur: x.blur, spread: x.spread, enabled: true }; }); }
        } else if (q === 'q13') {
          const pl = materialPlate(c, 'Resin', p, m, cx, y, CW - 30, RH - 30); pl.name = 'Resin';
          const hz = materialPlate(c, 'Haze', p, m, cx + 14, y + 14, CW - 58, RH - 58); hz.name = 'Haze';
          const SK = SEED.skeleton, keep = SK.glint.stops; if (prop) SK.glint.stops = Q.sweep;
          const bx = cx + 28, bw = CW - 86, bones = Array.of([y + 30, bw * 0.55, 14], [y + 56, bw, 12], [y + 78, bw * 0.8, 12]);
          bones.forEach(([by, w, hh], k) => { const bn = skeletonBone(c, p, m, bx, by, w, hh, hh / 2, bx, bw, 0.5); if (prop) { const base = Q.bone, tc = col(p, m, base.role).rgb, sc = col(p, m, SK.fill).rgb, mix = sc.map((v, j) => Math.round(v + (tc[j] - v) * base.amount)); const fs = bn.style.fills; fs[0] = solid(hexA(mix, 1)); bn.style.fills = fs; } });
          SK.glint.stops = keep;
        }
        c.adjustToFit();
      });
      g.adjustToFit();
    });
    y0 += H + 80;
  });
  DK_OFF = false;
  LOG.steps.push('dark proposals study ' + qs.length);
}

// ------------------------------------------------------------ ruled motion (R-45, NM-2, 8A, 18A)
// Every recipe (core's 60 and the 7 added, MA-1), today beside the ruled timing: ×2 with 6A's
// departure rule and the 12% ceiling, the eleven D-43 recipes as redesigned (MD-43), and the
// material tracks (NM-2) on every ruled frame, plus one part-way frame (18A). One board per
// family, both modes, all from record.motionProposal (worked out once in seed-record).
const MPR = () => SEED.motionProposal;
function ruledList() { return MPR().computed.concat(MPR().added || Array.of()); }
const RM_FAMILIES = Array.of(
  { key: 'Controls and Forms', cats: Array.of('Controls', 'Forms') },
  { key: 'Navigation, Overlays and Feedback', cats: Array.of('Navigation', 'Overlays', 'Feedback') },
  { key: 'Content and Manipulation', cats: Array.of('Content', 'Manipulation') },
  { key: 'Media', cats: Array.of('Media') },
  { key: 'Material compositions', cats: Array.of('Material compositions') });
const RM_SUB = { 'accordion-in': [220, 100], 'accordion-out': [220, 100], 'list-in': [220, 56], 'list-out': [220, 56], reorder: [220, 56], highlight: [160, 30], 'message-in': [200, 56], 'skeleton-sweep': [230, 84], 'mark-in': [130, 90], 'caption-in': [220, 40], 'drag-pickup': [220, 56], 'drag-settle': [220, 56], 'resize-settle': [220, 110], 'window-resize': [220, 110], 'stone-contour': [160, 44], 'haze-tide': [200, 100], 'resin-confluence': [180, 100], 'dialog-in': [240, 120], 'dialog-out': [240, 120], 'popover-reposition': [200, 110], 'raise-complete': [150, 44], release: [140, 44], 'hover-out': [140, 44], press: [140, 44], hover: [140, 44], 'copy-confirm': [140, 44], selection: [88, 36] };
const RM_NOM = { 'media-in': { w: 400, h: 260, scale: 0.5 }, 'carousel-next': { w: 400, h: 260, scale: 0.5 }, 'carousel-previous': { w: 400, h: 260, scale: 0.5 }, 'frost-unfold': { w: 400, h: 300, scale: 0.42 }, 'plastic-settle': { w: 400, h: 300, scale: 0.42 } };
const RM_BUTTON = { press: 1, hover: 1, release: 1, 'hover-out': 1, 'copy-confirm': 1 };
const RM_LEVEL = Array.of('dipped', 'flat', 'content', 'panel', 'float');
function rmDrawn(c) { const N = SEED.neumorphicMotion.ruled; return (N.drawnAs && N.drawnAs[c.id]) || c.material; }
function rmRest(c) { const d = rmDrawn(c), L = SEED.neumorphicMotion.ruled.restLevel; return L[d] || 'panel'; }
function rmBox(id) { const N = M3().nominal[id] || RM_NOM[id], S = M3().subjects[id] || RM_SUB[id]; return N ? Array.of(N.w * N.scale, N.h * N.scale) : (S || Array.of(200, 100)); }
function rmKfText(kf) { const a = Array.of(); if (kf.transform) a.push(kf.transform); if (kf.clipPath) a.push(kf.clipPath); if (kf.opacity != null) a.push('opacity ' + kf.opacity); if (kf.backgroundPosition) a.push('background ' + kf.backgroundPosition); return a.join(' · ') || 'rest'; }
function rmSay(F) { if (!F) return 'the same material at every frame'; return nmSay(F); }
// The material on a drawn subject's main shape: its level (when not its resting one), and the bend.
function rmMaterial(sg, p, m, c, main, pts, F) {
  if (!F || !main) return;
  if (F.depth && F.depth !== rmRest(c)) nmDepth(main, p, m, F.depth);
  if (F.bend === 'convex' && F.amount) nmFaceQuad(sg, p, m, scaleAlphas(SEED.control.states.hover.face, F.amount), pts);
  else if (F.bend === 'dipped' && F.amount) { const d = shadowStyle(boostLayers(addedLayers(p, m, dippedRecipe()).filter((l) => l.inner), F.amount)); quadShape(sg, 'Dip', pts, { fills: Array.of(solid('#FFFFFF00')), borders: [], innerShadows: d.innerShadows }); }
}
function rectPts(x, y, w, h) { return Array.of(Array.of(x, y), Array.of(x + w, y), Array.of(x + w, y + h), Array.of(x, y + h)); }
function leafNamed(l, re) { if (!l.layers) return re.test(String(l.name)) ? l : null; for (let i = 0; i < l.layers.length; i++) { const r = leafNamed(l.layers[i], re); if (r) return r; } return null; }
// A plate of the recipe's material, its rest box moved by the keyframe (projected corners).
function rmPlate(g, p, m, c, kf, F, B) {
  const k = parseOps(kf), N = RM_NOM[c.id] || M3().nominal[c.id] || { w: B.w, h: B.h, scale: 1 }, cx = B.x + B.w / 2, cy = B.y + B.h / 2, hw = N.w / 2, hh = N.h / 2, mat = rmDrawn(c);
  const pts = Array.of(Array.of(-hw, -hh), Array.of(hw, -hh), Array.of(hw, hh), Array.of(-hw, hh)).map((q) => { const r = projectPt(k.ops, q[0], q[1], N.w, N.h); return Array.of(cx + r[0] * N.scale, cy + r[1] * N.scale); });
  if (mat === 'haze' || mat === 'stone') frostPanel(g, p, m, B.x - 14, B.y - 14, B.w + 28, B.h + 28, 'Frame / Frost'); // R-10: Haze and Stone are framed, never on Plastic
  const sg = new Group({ name: 'Subject', parent: g });
  if (k.clip) { const C = k.clip; rectMask(sg, 'Clip', B.x + C.l / 100 * B.w, B.y + C.t / 100 * B.h, Math.max(0.01, B.w * (1 - (C.l + C.r) / 100)), Math.max(0.01, B.h * (1 - (C.t + C.b) / 100)), C.round); }
  let main;
  if (mat === 'plastic') main = quadShape(sg, 'Subject quad', pts, { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: Array.of({ color: colourRef(p, m, 'rim'), thickness: 1, position: 'Inside', fillType: 'Color' }) });
  else main = styled(quadShape(sg, 'Subject quad', pts, {}), 'Material/' + (mat === 'haze' ? 'Haze raised' : mat === 'stone' ? 'Stone raised' : cap(mat)) + '/' + cap(p) + '/' + cap(m));
  rmMaterial(sg, p, m, c, main, pts, F);
  sg.adjustToFit(); if (k.op !== 1) sg.style.opacity = k.op;
}
function rmSkeleton(g, p, m, B, centre) { const sg = new Group({ name: 'Subject', parent: g }); resinPanel(sg, p, m, B.x - 14, B.y - 14, B.w + 28, B.h + 28, 'Frame / Resin');
  Array.of(Array.of(0, 0.55, 16), Array.of(30, 1, 12), Array.of(54, 0.8, 12)).forEach((b) => skeletonBone(sg, p, m, B.x + 10, B.y + 10 + b[0], (B.w - 20) * b[1], b[2], b[2] / 2, B.x + 10, B.w - 20, centre)); sg.adjustToFit(); }
function rmMarks(g, p, m, kf, B) { const k = parseOps(kf), sy = (opOf(k, 'scaleY') || { a: Array.of(1) }).a[0], sg = new Group({ name: 'Subject', parent: g }), C = k.clip;
  frostPanel(g, p, m, B.x - 14, B.y - 14, B.w + 28, B.h + 28, 'Frame / Frost'); sg.index = g.layers.length - 1;
  if (C) rectMask(sg, 'Clip', B.x, B.y + C.t / 100 * B.h, B.w, Math.max(0.01, B.h * (1 - (C.t + C.b) / 100)), 0);
  Array.of(0.55, 0.9, 0.7, 0.4).forEach((v, i) => { const h = B.h * v * sy; rounded(new ShapePath({ name: 'Mark', parent: sg, frame: new Rectangle(B.x + 8 + i * 30, B.y + B.h - h, 22, Math.max(0.01, h)), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: [] } }), 4); });
  sg.adjustToFit(); if (k.op !== 1) sg.style.opacity = k.op; }
function rmHighlight(g, p, m, kf, B) { const k = parseOps(kf); lbl(g, 'Quarterly results', m, B.x, B.y + 4, B.w, { name: 'Text', color: col(p, m, 'text').sketch });
  const sg = new Group({ name: 'Subject', parent: g }); rounded(new ShapePath({ name: 'Highlight', parent: sg, frame: new Rectangle(B.x - 4, B.y, B.w + 8, B.h), style: { fills: Array.of(solid(colourRef(p, m, 'primary-soft'))), borders: [] } }), 6); sg.index = 0; sg.adjustToFit(); sg.style.opacity = k.op; }
function rmSubject(g, p, m, c, R, kf, F, B) {
  const id = c.id, cx = B.x + B.w / 2, cy = B.y + B.h / 2, core = !c.added, M3S = M3().subjects[id] || M3().nominal[id];
  if (RM_BUTTON[id] || id === 'selection') {
    if (!F && core) { motionSubject(g, p, m, R, parseTf(kf), cx, cy); return; }
    const D = id === 'selection' ? { subject: 'chip' } : { subject: 'button', label: id === 'copy-confirm' ? 'Copied' : 'Continue', signal: id === 'copy-confirm' ? 'success' : null, icon: id === 'copy-confirm' ? GLYPH.check : null };
    nmSubject(g, p, m, R, D, F || { bend: 'rest', amount: 0 }, parseOps(kf), cx, cy); return;
  }
  if (c.category === 'Controls' || c.category === 'Forms') { motionSubject(g, p, m, R, parseTf(kf), cx, cy); return; }
  if (id === 'skeleton-sweep') { rmSkeleton(g, p, m, B, kf.centre); return; }
  if (id === 'mark-in') { rmMarks(g, p, m, kf, B); return; }
  if (id === 'highlight') { rmHighlight(g, p, m, kf, B); return; }
  if (core && M3S && !(c.redesigned)) {
    if (F && M3().nominal[id]) { rmPlate(g, p, m, c, kf, F, B); return; } // a plate in its own material (plastic views stay plastic)
    if (F && (/^(menu|popover)-(in|out)$/.test(id) || id === 'success' || id === 'attention' || id === 'activity-travel')) { nmSubject(g, p, m, R, { subject: /^(menu|popover)/.test(id) ? 'panel' : id === 'activity-travel' ? 'bar' : 'label' }, F, parseOps(kf), cx, cy); return; }
    motionSubject3(g, p, m, R, parseOps(kf), B);
    if (F) { const sg = g.layers[g.layers.length - 1], main = leafNamed(sg, /^(Frost|Resin)$/); if (main) { const fr = main.frame, par = main.parent, ax = par && par.frame ? par.frame.x : 0, ay = par && par.frame ? par.frame.y : 0; rmMaterial(sg, p, m, c, main, rectPts(fr.x + ax, fr.y + ay, fr.width, fr.height), F); } }
    return;
  }
  rmPlate(g, p, m, c, kf, F, B);
}
// The frames a row draws: keyframes at their times, a loop at quarter times, and (ruled) the part-way frame.
function rmFrames(c, which) {
  const V = c[which], ruled = which === 'R', loop = M3().continuous[c.id] || (c.id === 'skeleton-sweep' ? Array.of(0, 0.25, 0.5, 0.75) : null), out = Array.of();
  if (loop) { loop.forEach((o) => out.push({ off: o, kf: c.id === 'skeleton-sweep' ? { backgroundPosition: Math.round(200 - 400 * o) + '% 0', centre: o } : (c.id === 'activity-turn' ? { transform: 'rotate(' + (o * 360) + 'deg)' } : { transform: 'translateX(' + (-100 + 200 * o) + '%)' }), F: ruled ? { bend: 'rest', amount: 0 } : null, ms: Math.round(o * V.duration) })); return out; }
  V.keyframes.forEach((kf, i) => out.push({ off: c.offsets[i], kf, F: ruled ? V.material[i] : null, ms: Math.round(c.offsets[i] * V.duration) }));
  if (ruled && V.partWay) { const P = V.partWay; out.splice(P.between[1], 0, { off: P.off, kf: P.keyframe, F: P.material, ms: Math.round(P.off * V.duration), partWay: true }); }
  return out;
}
function rmRowNote(c, which) {
  const V = c[which];
  if (which === 'today') return (c.added ? 'Not in core: written at core’s scale (MA-1, 9A). ' : 'Core today. ') + V.duration + 'ms' + (V.deepest ? ', deepest ' + pct(V.deepest) : '') + (c.redesigned ? '. Its scale is one the 4 December ruling counts against (D-43).' : '.');
  const bits = Array.of(V.duration + 'ms (×' + (Math.round(V.duration / c.today.duration * 100) / 100) + ')');
  if (V.deepest) bits.push('deepest ' + pct(V.deepest));
  if (V.ofArrival) bits.push(pct(V.ofArrival) + ' of its arrival (6A)');
  if (c.class === 'held') bits.push('a composition or loop keeps its length (7A)');
  if (c.redesigned) bits.push('redesigned so every scale keeps its volume (MD-43)');
  if (c.id === 'copy-confirm') bits.push('stopped at the 12% ceiling (6A)');
  return 'Ruled (R-45): ' + bits.join(' · ') + '. The material moves with it (NM-2).';
}
function ruledMotionBoards(page, p, x0) {
  let X = x0;
  RM_FAMILIES.forEach((Fm) => {
    const list = ruledList().filter((c) => Fm.cats.indexOf(c.category) !== -1);
    const FW = 300, RH = 296, X0 = 330, maxF = Math.max.apply(null, list.map((c) => Math.max(rmFrames(c, 'today').length, rmFrames(c, 'R').length))), W = X0 + maxF * FW + 40, BH = 2 * RH + 56, H = 150 + list.length * BH + 30;
    MODES.forEach((m, mi) => {
      const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch, f = frame(page, 'Ruled motion / ' + Fm.key + ' / ' + cap(p) + ' / ' + cap(m), X, mi * (H + 120), W, H);
      plasticGround(f, p, m, W, H);
      text(f, Fm.key + ' motion: today and ruled', TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
      text(f, 'Each recipe twice: core today (the movement only, the same material at every frame), then as ruled (R-45: twice as long and twice as deep, a departure between two thirds and all of its arrival, no squash past 12%; compositions and loops keep their length) with the material moving (NM-2: bend, level, groove, tint) and one part-way frame (18A). Frames sit at their times; the dashed box is where the element rests. Reduced motion applies the end state at once.', TY + 'caption', new Rectangle(32, 62, W - 64, 70), { name: 'Caption', color: ink });
      list.forEach((c, ci) => {
        const y0 = 150 + ci * BH, rg = new Group({ name: 'Recipe / ' + c.id, parent: f }), bx = rmBox(c.id), bw = bx[0], bh = bx[1];
        const R0 = SEED.motion.recipes.filter((r) => r.id === c.id)[0] || {}, base = { id: c.id, label: c.label, category: c.category, material: c.material, use: R0.use || c.use || '' };
        Array.of('today', 'R').forEach((which, wi) => {
          const y = y0 + wi * RH, V = c[which], row = new Group({ name: 'Row / ' + (which === 'R' ? 'ruled' : 'today'), parent: rg }), R = Object.assign({}, base, { duration: V.duration, keyframes: V.keyframes });
          text(row, wi ? 'Ruled' : c.label, TY + 'label', new Rectangle(32, y + 10, X0 - 50, 21), { name: 'Row name', color: ink, weight: 600 });
          text(row, (wi ? '' : c.id + ' · ' + c.category + ' · ' + rmDrawn(c) + ' · ' + c.class + '. ') + rmRowNote(c, which), TY + 'caption', new Rectangle(32, y + 36, X0 - 50, 150), { name: 'Row note', color: muted });
          rmFrames(c, which).forEach((F, fi) => {
            const fx = X0 + fi * FW, fg = new Group({ name: 'Frame / ' + F.ms + 'ms' + (F.partWay ? ' / part-way' : ''), parent: row }), B = { x: fx + (FW - 20 - bw) / 2, y: y + 40 + (140 - bh) / 2, w: bw, h: bh };
            text(fg, F.ms + 'ms' + (F.partWay ? ' · part-way' : ''), TY + 'caption', new Rectangle(fx, y + 6, FW - 20, 18), { name: 'Time', color: muted, weight: 600 });
            text(fg, rmKfText(F.kf), TY + 'caption', new Rectangle(fx, y + 202, FW - 20, 36), { name: 'Keyframe', color: muted });
            text(fg, rmSay(F.F), TY + 'caption', new Rectangle(fx, y + 242, FW - 20, 18), { name: 'Material', color: F.F ? ink : muted, weight: F.F ? 600 : 400 });
            dashedBox(fg, p, m, 'Rest outline', B.x, B.y, B.w, B.h, Math.min(12, B.h / 2));
            rmSubject(fg, p, m, c, R, F.kf, F.F, B);
            fg.adjustToFit();
          });
          row.adjustToFit();
        });
        rg.adjustToFit();
      });
    });
    X += W + 200;
  });
  LOG.steps.push('ruled motion ' + ruledList().length + ' recipes');
}
function pageRuledMotion(doc, page) { page.name = 'Motion Studies'; ruledMotionBoards(page, 'prism', 0); }

// ------------------------------------------------------------ main
// ---- Spacing guide (SP-1, a proposal): each floor as a diagram at its value, and today
// beside the floor at the values measured from the file (tools/audit-spacing.mjs). The
// diagrams are schematic. Ruled R-41: pages are re-spaced when their batch is next redrawn (5B).
const SPG = () => SEED.spacingProposal;
function ptLabel(v) { return (Math.round(v * 10) / 10) + 'pt'; }
function dimMark(g, p, m, x1, y1, x2, y2, v, lx, ly) {
  const c = col(p, m, 'danger-ink'), horiz = Math.abs(y2 - y1) < 0.01, len = Math.max(1, horiz ? Math.abs(x2 - x1) : Math.abs(y2 - y1));
  const fr = horiz ? new Rectangle(Math.min(x1, x2), y1 - 1, len, 2) : new Rectangle(x1 - 1, Math.min(y1, y2), 2, len);
  new ShapePath({ name: 'Dimension', parent: g, frame: fr, style: { fills: Array.of(solid(colourRef(p, m, 'danger-ink'))), borders: [] } });
  cpt(g, ptLabel(v), m, lx, ly, 70, { name: 'Dimension value', color: c.sketch, weight: 700 });
}
function spaceDot(g, p, m, name, x, y, d, role) { return new ShapePath({ name, shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x, y, d, d), style: { fills: Array.of(solid(colourRef(p, m, role))), borders: [] } }); }
function spaceDiagram(g, p, m, key, v, x, y) {
  const ink = col(p, m, 'text').sketch, W = 230, vv = Math.max(v, 0), cap = 16 * 0.72, T = { name: 'Sample text', color: ink, weight: 600 };
  if (key === 'textEdge') { resinPanel(g, p, m, x, y + 16, W, 56, 'Surface', 20); lbl(g, 'Reports', m, x + vv, y + 33.5, 120, T); dimMark(g, p, m, x, y + 64, x + vv, y + 64, v, x, y + 78); }
  else if (key === 'textLine') { const h = cap + 2 * vv; resinPanel(g, p, m, x, y + 16, W, h, 'Surface', Math.min(20, h / 2)); lbl(g, 'Reports', m, x + 20, y + 16 + vv - (21 - cap) / 2, 120, T); dimMark(g, p, m, x + 130, y + 16, x + 130, y + 16 + vv, v, x + 138, y + 14 + vv / 2 - 6); }
  else if (key === 'edge') { resinPanel(g, p, m, x, y + 16, W, 56, 'Surface', 20); spaceDot(g, p, m, 'Indicator', x + vv, y + 34, 20, 'primary'); dimMark(g, p, m, x, y + 44, x + vv, y + 44, v, x, y + 78); }
  else if (key === 'corner') { const R = 34, c = R - (R - v) / Math.SQRT2, d = Math.max(3, 2 * Math.abs(v)); resinPanel(g, p, m, x, y, W, 100, 'Surface', R); lbl(g, 'December', m, x + c, y + c, 120, T);
    new ShapePath({ name: 'Corner zone', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(x + c - d / 2, y + c - d / 2, d, d), style: { fills: [], borders: Array.of({ color: colourRef(p, m, 'danger-ink'), thickness: 1.5, position: 'Center', fillType: 'Color' }) } });
    cpt(g, ptLabel(v) + ' to the curve', m, x + 120, y + 8, 110, { name: 'Dimension value', color: col(p, m, 'danger-ink').sketch, weight: 700 }); }
  else if (key === 'gap') { resinPanel(g, p, m, x, y + 16, W, 56, 'Surface', 20); spaceDot(g, p, m, 'Indicator', x + 16, y + 34, 20, 'primary'); lbl(g, 'Reports', m, x + 36 + vv, y + 33.5, 120, T); dimMark(g, p, m, x + 36, y + 62, x + 36 + vv, y + 62, v, x + 36, y + 78); }
  else if (key === 'nest') { resinPanel(g, p, m, x, y + 4, W, 88, 'Surface', 24); hazePlate(g, p, m, 'Haze', x + vv, y + 4 + vv, W - 2 * vv, 88 - 2 * vv, 'Inner surface', Math.max(4, 24 - vv)); lbl(g, 'Reports', m, x + 70, y + 37.5, 120, T); dimMark(g, p, m, x, y + 48, x + vv, y + 48, v, x + vv + 6, y + 28); }
  else if (key === 'beside') { const rh = 34; resinPanel(g, p, m, x, y, W, 16 + 2 * rh + vv, 'Surface', 24); hazePlate(g, p, m, 'Haze', x + 8, y + 8, W - 16, rh, 'Inner surface', 16); hazePlate(g, p, m, 'Haze', x + 8, y + 8 + rh + vv, W - 16, rh, 'Inner surface', 16);
    lbl(g, 'Reports', m, x + 24, y + 14.5, 120, T); lbl(g, 'Settings', m, x + 24, y + 14.5 + rh + vv, 120, T); dimMark(g, p, m, x + 150, y + 8 + rh, x + 150, y + 8 + rh + vv, v, x + 158, y + 8 + rh + vv / 2 - 9); }
  else if (key === 'mark') { resinPanel(g, p, m, x, y + 16, W, 56, 'Surface', 20); const Wl = materialPlate(g, 'Haze dipped', p, m, x + 16, y + 30, 52, 28); Wl.name = 'Well'; rounded(Wl.layers[0], 14); spaceDot(g, p, m, 'Mark / thumb', x + 16 + vv, y + 30 + vv, 28 - 2 * vv, 'primary'); dimMark(g, p, m, x + 16, y + 26, x + 16 + vv, y + 26, v, x + 76, y + 35); }
}
// M-6 (a proposal): how long and how deep each movement is, today above the proposal, to scale.
function MT() { return SEED.motionProposal; }
function pct(v) { return (Math.round(v * 1000) / 10) + '%'; }
function mtBar(g, p, m, name, c, o, x, y) {
  const S = MT().ptPerMs, V = c[o], w = V.duration * S, bg = new Group({ name: 'Bar / ' + name, parent: g }), today = name === 'today';
  rounded(new ShapePath({ name: 'Length', parent: bg, frame: new Rectangle(x, y, w, 14), style: { fills: Array.of(solid(colourRef(p, m, today ? 'outline' : 'primary'))), borders: [] } }), 7);
  c.offsets.forEach((off) => { new ShapePath({ name: 'Tick', parent: bg, frame: new Rectangle(x + off * w - 1, y - 4, 2, 22), style: { fills: Array.of(solid(colourRef(p, m, 'text'))), borders: [] } }); });
  const deep = V.pose ? ' · deepest ' + pct(V.deepest) + ' at ' + V.deepestAt + 'ms' : '';
  cpt(bg, (today ? 'Today · ' : 'Proposed · ') + V.duration + 'ms' + deep + (V.ofArrival ? ' · ' + pct(V.ofArrival) + ' of its arrival' : ''), m, x, y + 22, 520, { name: 'Bar note', color: col(p, m, today ? 'muted' : 'text').sketch, weight: today ? 400 : 600 });
  bg.adjustToFit();
}
function mtPose(g, p, m, name, V, x, y) {
  const pg = new Group({ name: 'Pose / ' + name, parent: g }), bw = 120, bh = 40, cx = x + 75, cy = y + 34, sx = V.pose[0], sy = V.pose[1];
  cpt(pg, name === 'today' ? 'Today' : 'Proposed', m, x, y - 16, 150, { name: 'Side', color: col(p, m, 'muted').sketch });
  rounded(new ShapePath({ name: 'Deepest', parent: pg, frame: new Rectangle(cx - bw * sx / 2, cy - bh * sy / 2, bw * sx, bh * sy), style: { fills: Array.of(solid(colourRef(p, m, name === 'today' ? 'outline' : 'primary'))), borders: [] } }), 12);
  dashedBox(pg, p, m, 'Rest outline', cx - bw / 2, cy - bh / 2, bw, bh, 12);
  pg.adjustToFit();
}
function motionTimingBoards(page, p, x0) {
  const D = MT(), RH = 150, X0 = 350, PX = X0 + 560, W = PX + 2 * 180 + 30, Y0 = 170 + D.rules.length * 40 + 70, H = Y0 + D.samples.length * RH + 150;
  MODES.forEach((m, mi) => {
    const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch, f = frame(page, D.board + ' / ' + cap(p) + ' / ' + cap(m), x0, mi * (H + 80), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Motion timing: longer and more pronounced', TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'A proposal for Meridian’s review (M-6); no recipe is changed. ' + D.finding + ' Each bar is a movement’s length to scale, with a tick at every keyframe; the outline beside it is the control at rest and the filled shape its deepest pose. The same movements run in the moving preview.', TY + 'caption', new Rectangle(32, 62, W - 64, 96), { name: 'Caption', color: ink });
    D.rules.forEach((r, i) => text(f, r.id + ' · ' + r.title + '. ' + r.rule, TY + 'caption', new Rectangle(32, 170 + i * 40, W - 64, 38), { name: 'Rule / ' + r.id, color: ink }));
    const T = D.tokens;
    text(f, 'Core’s four small timings would follow: press ' + T.press[0] + ' to ' + T.press[1] + 'ms, state ' + Math.round(T.state[0]) + ' to ' + T.state[1] + 'ms, spatial ' + Math.round(T.spatial[0]) + ' to ' + T.spatial[1] + 'ms, exit ' + T.exit[0] + ' to ' + T.exit[1] + 'ms.', TY + 'caption', new Rectangle(32, 170 + D.rules.length * 40 + 8, W - 64, 20), { name: 'Tokens', color: muted });
    D.samples.forEach((id, i) => {
      const c = D.computed.filter((q) => q.id === id)[0], C = D.classes[c.class], y = Y0 + i * RH, g = new Group({ name: 'Timing / ' + id, parent: f });
      text(g, c.label, TY + 'label', new Rectangle(32, y, X0 - 50, 21), { name: 'Recipe name', color: ink, weight: 600 });
      text(g, id + ' · ' + C.name + ': ' + C.why + '.', TY + 'caption', new Rectangle(32, y + 26, X0 - 50, 60), { name: 'Recipe note', color: muted });
      mtBar(g, p, m, 'today', c, 'today', X0, y + 8);
      mtBar(g, p, m, 'proposed', c, 'A', X0, y + 70);
      if (c.today.pose && c.A.pose) { mtPose(g, p, m, 'today', c.today, PX, y + 10); mtPose(g, p, m, 'proposed', c.A, PX + 180, y + 10); }
      else { const moves = c.today.keyframes.filter((q) => q.transform).length > 0; cpt(g, moves ? 'No squash to deepen: this one gains length, and its tilt and overshoot grow by ' + c.A.amount + ' times.' : 'A reveal with no squash, tilt or overshoot: this one gains length only.', m, PX, y + 30, 330, { name: 'No pose', color: muted }, 40); }
      g.adjustToFit();
    });
    const fy = Y0 + D.samples.length * RH;
    text(f, 'All ' + D.count + ' recipes are worked out the same way in the record. Today ' + D.short.today + ' of them fall short of T-2, T-3 or T-4; as proposed, ' + (D.short.A ? D.short.A : 'none') + '. Compositions and loops keep their length. ' + D.amountApplies + ' ' + D.awaitingRedesign.why + ' The number of recipes is left open: the material tracks (fifth batch 5A) may add some.', TY + 'caption', new Rectangle(32, fy, W - 64, 110), { name: 'Footer', color: ink });
  });
  LOG.steps.push('motion timing study ' + D.samples.length + ' rows');
}
function pageMotionTimingOnly(doc, page) { page.name = 'Motion Studies'; motionTimingBoards(page, 'prism', 0); }
function pageSpacing(doc, page) {
  page.name = 'Spacing Guide';
  const S = SPG(), p = 'prism', TW = 310, TH = 250, W1 = 64 + 4 * TW, H1 = 150 + 2 * TH + 70 + 36 * S.requirements.length, PW = 560, PH = 220, rowsB = Math.ceil(S.examples.length / 2), W2 = 64 + 2 * PW, H2 = 150 + rowsB * PH + 20;
  MODES.forEach((m, mi) => {
    const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    const f = frame(page, S.board + ' / Floors / ' + cap(m), mi * (W1 + 120), 0, W1, H1);
    plasticGround(f, p, m, W1, H1);
    text(f, 'Spacing: the floors', TY + 'heading', new Rectangle(32, 24, W1 - 64, 30), { name: 'Title', color: ink });
    text(f, 'Ruled (R-41, sixth batch 3 and 4A). Drawn at the comfortable density, core’s default: each diagram at its floor, the smallest distance allowed; a component may give more. The compact density’s floors are half of these. ' + S.scale + ' ' + S.compact.rule, TY + 'caption', new Rectangle(32, 62, W1 - 64, 60), { name: 'Caption', color: ink });
    S.rules.forEach((r, i) => {
      const x = 32 + (i % 4) * TW, y = 140 + Math.floor(i / 4) * TH, g = new Group({ name: 'Tile / ' + r.id, parent: f }), v = S.floors[r.key];
      text(g, r.id + ' · ' + r.title, TY + 'label', new Rectangle(x, y, TW - 30, 21), { name: 'Rule name', color: ink, weight: 600 });
      spaceDiagram(g, p, m, r.key, v, x, y + 34);
      text(g, r.rule + ' Small controls: ' + ptLabel(S.compact.floors[r.key]) + '. Compact density: ' + ptLabel(S.densities.compact.floors[r.key]) + ' (small ' + ptLabel(S.densities.compact.small[r.key]) + ').', TY + 'caption', new Rectangle(x, y + 150, TW - 40, 80), { name: 'Rule', color: muted });
      g.adjustToFit();
    });
    let ry = 140 + 2 * TH + 10;
    text(f, 'And for every component and every library', TY + 'label', new Rectangle(32, ry, W1 - 64, 21), { name: 'Requirements title', color: ink, weight: 600 });
    S.requirements.forEach((r, i) => text(f, r.id + ' · ' + r.rule, TY + 'caption', new Rectangle(32, ry + 32 + i * 36, W1 - 64, 34), { name: 'Requirement / ' + r.id, color: ink }));
    if (RETIRED.on) return; // step 10: the before-and-after board leaves the folder (its record: REVIEW.md, v47)
    const b = frame(page, S.board + ' / Today and the floor / ' + cap(m), mi * (W1 + 120), H1 + 80, W2, H2);
    plasticGround(b, p, m, W2, H2);
    text(b, 'Spacing: today beside the floor', TY + 'heading', new Rectangle(32, 24, W2 - 64, 30), { name: 'Title', color: ink });
    text(b, 'Where the drawings fell under the comfortable floors (R-41) when they were measured on 5 December, beside the floor. Every page has since been redrawn at or above the floors (10A); tools/check.mjs fails a file that falls under them.', TY + 'caption', new Rectangle(32, 62, W2 - 64, 60), { name: 'Caption', color: ink });
    S.examples.forEach((e, i) => {
      const x = 32 + (i % 2) * PW, y = 140 + Math.floor(i / 2) * PH, g = new Group({ name: 'Pair / ' + e.component, parent: b });
      text(g, e.component + ': ' + e.what, TY + 'label', new Rectangle(x, y, PW - 30, 21), { name: 'Pair name', color: ink, weight: 600 });
      const a = new Group({ name: 'Today', parent: g }); cpt(a, 'Today', m, x, y + 28, 100, { name: 'Side', color: muted }); spaceDiagram(a, p, m, e.key, e.today, x, y + 50); a.adjustToFit();
      const c = new Group({ name: 'Floor', parent: g }); cpt(c, 'At the floor', m, x + 260, y + 28, 120, { name: 'Side', color: muted }); spaceDiagram(c, p, m, e.key, S.floors[e.key], x + 260, y + 50); c.adjustToFit();
      if (e.also) cpt(g, 'Also: ' + e.also, m, x, y + 180, PW - 40, { name: 'Also', color: muted });
      g.adjustToFit();
    });
  });
  pageDensities(page, RETIRED.on ? H1 + 80 : H1 + 80 + H2 + 80);
  LOG.steps.push('spacing guide ' + S.rules.length + ' floors, ' + S.examples.length + ' pairs, densities sheet');
}
// 11A: one compact sheet beside the floors: six parts at the comfortable and the compact density, side by side.
// Each part is drawn by the same drawer as its page, with DENS set for its column; tools/audit-spacing.mjs
// measures each column against its own density's floors.
const DENSITY_PARTS = Array.of(
  Array.of('button', 'Button', 100, (g, p, m, x, y) => button(g, p, m, 'primary', 'default', x, y, 'New report', null, { name: 'Button', h: DENS === 'compact' ? 40 : 48, padX: SPF().textEdge, icon: GLYPH.plus, iconSize: 16 })),
  Array.of('text-input', 'Field', 150, (g, p, m, x, y) => inputCell(g, 'text-input', 'filled', p, m, x, y)),
  Array.of('chip', 'Chip', 90, (g, p, m, x, y) => inputCell(g, 'chip', 'removable', p, m, x, y)),
  Array.of('menu', 'Row', 170, (g, p, m, x, y) => menuPanel(g, p, m, x, y, 240, Array.of('Rename', 'Duplicate', 'Archive'), { hi: 1 })),
  Array.of('nav-link', 'Navigation entry', 90, (g, p, m, x, y) => navEntry(g, p, m, 'dipped', x, y, G3().layout.entryWidth, 'Projects', { icon: GLYPH.square, tint: true })),
  Array.of('hover-card', 'Card', 150, (g, p, m, x, y) => { const F = SPF(), ins = G3().hazeInset; hoverCardBody(g, p, m, x, y, HOVER_W, 2 * ins + 2 * F.edge + 40); }));
function pageDensities(page, top) {
  const S = SPG(), p = 'prism', DW = 440, X0 = 300, W = X0 + 2 * DW + 40, H = 170 + DENSITY_PARTS.reduce((a, d) => a + d[2], 0) + 40, DS = Array.of('comfortable', 'compact');
  MODES.forEach((m, mi) => {
    const TY = TYm(m), ink = col(p, m, 'text').sketch, muted = col(p, m, 'muted').sketch;
    const f = frame(page, S.board + ' / Densities / ' + cap(m), mi * (W + 120), top, W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Spacing: comfortable and compact', TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'The same six parts at both densities (11A). Comfortable, the default, doubles the floors; compact keeps them; a control under 44pt takes the smaller value (10A). The touch target stays 44pt at both densities.', TY + 'caption', new Rectangle(32, 62, W - 64, 40), { name: 'Caption', color: ink });
    DS.forEach((d, di) => { const F = SEED.spacingProposal.densities[d].floors; text(f, cap(d) + ' · text ' + F.textEdge + ' in, ' + F.nest + ' between surfaces', TY + 'label', new Rectangle(X0 + di * DW, 120, DW - 40, 21), { name: 'Head / ' + d, color: ink, weight: 600 }); });
    let y = 170;
    DENSITY_PARTS.forEach((d) => {
      text(f, d[1], TY + 'label', new Rectangle(32, y + 10, 240, 21), { name: 'Part / ' + d[0], color: ink, weight: 600 });
      DS.forEach((dn, di) => {
        DENS = dn;
        const g = new Group({ name: 'Density / ' + dn + ' / ' + d[0], parent: f }), fn = d[3];
        fn(g, p, m, X0 + di * DW, y);
        g.adjustToFit();
        DENS = 'comfortable';
      });
      y += d[2];
    });
  });
}

// Steps 10 and 11 (Meridian, 6 December): the baseline is a folder of Sketch documents, one per area,
// each opening on its own (its own swatches and styles), with the superseded studies retired. The folder
// build runs once per document: tools/build-folder.sh writes build-doc.txt and runs sketchtool.
const RETIRED = { on: false };
const BASELINE_FOLDER = 'Prismata Baseline';

// ---- colour atmosphere (R-52, R-54): the scene each guide cell draws. It was pass 1's (CA-1,
// retired R-55), so pass 1's measures carry over.
function atmCell(g, p, m, x, y) {
  const W = 460, H = 300, F = SPF(), N = F.nest, sc = clipGroup(g, 'Scene', new Rectangle(0, 0, W, H), SEED.shape.radius);
  plasticGround(sc, p, m, W, H);
  resinPanel(sc, p, m, 16, 16, W - 32, 120, 'Card / Resin', FR());
  hazePlate(sc, p, m, 'Haze', 16 + N, 16 + N, W - 32 - 2 * N, 120 - 2 * N, 'Card / Haze', IR());
  lbl(sc, 'Quarterly report', m, 16 + N + F.textEdge, 16 + N + 22, 300, { name: 'Title', color: TX(p, m).sketch, weight: 700 });
  cpt(sc, 'Revenue grew across every region.', m, 16 + N + F.textEdge, 16 + N + 50, 320, { name: 'Body', color: MU(p, m).sketch });
  const by = 156;
  ctl(sc, p, m, 'neutral', 'default', 16, by, 'Rest', { h: 44, w: 96, name: 'Button / rest' });
  ctl(sc, p, m, 'neutral', 'hover', 128, by, 'Hover', { h: 44, w: 96, name: 'Button / hover' });
  ctl(sc, p, m, 'neutral', 'pressed', 240, by, 'Pressed', { h: 44, w: 96, name: 'Button / pressed' });
  ctl(sc, p, m, 'neutral', 'pressed', 352, by, 'On', { h: 44, w: 92, name: 'Chip / selected', tint: true, labelInk: BP().markInk });
  const fy = 216, rimN = RIM('text-input'), wv = IG().field.minH, fw = 300, P = inShell(sc, p, m, 'rest', 16, fy, fw, wv + 2 * rimN, SEED.shape.wellRadius + rimN);
  inWell(sc, p, m, 16 + rimN, fy + rimN + P.dy, fw - 2 * rimN, wv, SEED.shape.wellRadius);
  text(sc, 'name@company.com', TYm(m) + 'body', new Rectangle(16 + rimN + F.textEdge, fy + rimN + P.dy + (wv - 22) / 2, 200, 22), { name: 'Value', color: MU(p, m).sketch });
  ctl(sc, p, m, 'primary', 'default', 332, fy + 12, 'Save', { h: 44, w: 112, name: 'Button / primary' });
  sc.adjustToFit(); sc.frame = new Rectangle(x, y, sc.frame.width, sc.frame.height);
  return sc;
}
// ---- colour atmosphere below 100 (R-52, planned in R-54): the guide page in 02 Guides. The
// baseline is drawn at 100 (9A); this page shows the rule at lower levels, from palettes derived
// by tools/atmosphere.mjs (atmosphere-derived.json, written by tools/build-folder.sh on every
// build). The derived palettes join SEED.palettes only while this page is drawn, so no other
// page, swatch or style sees them. Cells are atmCell's scene.
let ATMD = null;
const atmLevelHead = (L) => (L === 100 ? '100 · as drawn (core’s 90)' : L + ' · core’s ' + Math.round(L * 9) / 10);
function atmLevelNote(L) { const R = SEED.colourAtmosphere, k = Math.max(L / 100, R.floor);
  return L === 100 ? 'The record, as approved (9A).' : 'Plastic’s glows at ' + L + '% of their alpha. Light and shade keep their strength and ' + Math.round(k * 100) + '% of their hue' + (L / 100 < R.floor ? ' (the floor).' : '.'); }
function atmBoard(page, name, bp, m, levels, x, y, title) {
  const R = SEED.colourAtmosphere, CW = 500, RC = 360, W = 32 + levels.length * CW + RC, H = 600, p100 = bp, TY = TYm(m), ink = col(p100, m, 'text').sketch, mu = col(p100, m, 'muted').sketch;
  const f = frame(page, name, x, y, W, H);
  new ShapePath({ name: 'Ground', parent: f, frame: new Rectangle(0, 0, W, H), style: { fills: Array.of(solid(colourRef(p100, m, 'canvas'))), borders: [] } }); // plain canvas: each cell carries its own Plastic at its level
  text(f, title || ('Colour atmosphere: ' + SEED.palettes[bp].name + ', ' + m), TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
  text(f, 'Ruled (R-52, plan R-54). Developers set the colour atmosphere per app, from ' + R.setting.min + ' to ' + R.setting.max + '; the baseline is drawn at ' + R.setting.drawnAt + ', the default. Every other page stays at 100.', TY + 'caption', new Rectangle(32, 62, W - RC - 64, 44), { name: 'Caption', color: mu });
  levels.forEach((L, li) => {
    const cx = 32 + li * CW;
    text(f, atmLevelHead(L), TY + 'label', new Rectangle(cx, 130, CW - 40, 21), { name: 'Head / ' + L, color: ink, weight: 700 });
    const g = new Group({ name: 'Cell / ' + L, parent: f }); atmCell(g, atmKey(bp, L), m, cx, 166); g.adjustToFit();
    text(f, atmLevelNote(L), TY + 'caption', new Rectangle(cx, 482, CW - 40, 60), { name: 'Note / ' + L, color: mu });
  });
  const rx = 32 + levels.length * CW, rules = Array.of(
    'The setting: ' + R.setting.min + ' to ' + R.setting.max + ', default ' + R.setting.default + '. Core’s value is the level × 0.9 (core runs ' + R.setting.core.min + ' to ' + R.setting.core.max + ').',
    'Plastic’s three glows, and the Sky overlay painted from them: alpha × level, as core.',
    'The light and shade on the controls: alpha and lightness kept; hue (OKLab chroma) × level, never under ' + Math.round(R.floor * 100) + '%. The edge keeps its depth.',
    'Fixed at every level: text, inks, primary, the selected tint, signals, focus, outline and edge, charts, material fills and the dialog’s rim.',
    'Departures from core: ' + R.departures.join('; ') + '.');
  text(f, 'The rule', TY + 'label', new Rectangle(rx, 130, RC - 40, 21), { name: 'Rule title', color: ink, weight: 700 });
  rules.forEach((r, i) => text(f, r, TY + 'caption', new Rectangle(rx, 166 + i * 78, RC - 40, 72), { name: 'Rule / ' + (i + 1), color: ink }));
  return { W, H };
}
function atmSky(page, bp, m, L, x, y) {
  const pp = atmKey(bp, L), sky = SEED.explorations.overlays.filter((O) => O.name === 'Sky')[0], SWd = 640, SHd = 420, TY = TYm(m);
  const sf = frame(page, 'Sky / ' + L + ' / ' + SEED.palettes[bp].name + ' / ' + cap(m), x, y, SWd, SHd);
  appScene(sf, pp, m, SWd, SHd); overlayLayer(sf, pp, m, sky, SWd, SHd);
  const dw = 330, dh = 190, dx = (SWd - dw) / 2, dy = (SHd - dh) / 2; // pass 1's dialog, so its rim measure reads the same points
  dialogPlate(sf, pp, m, dx, dy, dw, dh); materialPlate(sf, 'Haze', pp, m, dx + 14, dy + 14, dw - 28, dh - 28);
  text(sf, 'Discard changes?', TY + 'heading', new Rectangle(dx + 34, dy + 32, dw - 68, 30), { name: 'Dialog title', color: col(pp, m, 'text').sketch });
  text(sf, 'Sky at colour atmosphere ' + L, TY + 'caption', new Rectangle(16, SHd - 34, 300, 18), { name: 'Note', color: col(pp, m, 'text').sketch, weight: 700 });
  button(sf, pp, m, 'quiet', 'default', dx + 34, dy + dh - 76, 'Keep editing'); button(sf, pp, m, 'primary', 'default', dx + 192, dy + dh - 76, 'Discard');
}
function pageAtmosphereGuide(doc, page) {
  page.name = 'Colour atmosphere';
  if (!ATMD) throw new Error('atmosphere-derived.json not loaded: run node tools/atmosphere.mjs --write');
  const R = SEED.colourAtmosphere, G = R.guide, bases = Object.keys(SEED.palettes), added = Object.keys(ATMD.derived);
  added.forEach((k) => { SEED.palettes[k] = ATMD.derived[k]; });
  added.forEach((k) => MODES.forEach((m) => layerStylesFor(k, m).forEach((q) => { LSD[q.name] = q.style; })));
  try {
    let y = 0, n = 0;
    bases.forEach((bp) => {
      let x = 0, h = 0;
      MODES.forEach((m) => { const b = atmBoard(page, 'Colour atmosphere / ' + SEED.palettes[bp].name + ' / ' + cap(m), bp, m, G.levels, x, y); x += b.W + 80; h = b.H; n++; });
      y += h + 60;
      G.levels.forEach((L, li) => { atmSky(page, bp, 'dark', L, li * (640 + 40), y); n++; });
      y += 420 + 160;
    });
    MODES.forEach((m, mi) => { atmBoard(page, 'Colour atmosphere strip / ' + SEED.palettes[G.strip.palette].name + ' / ' + cap(m), G.strip.palette, m, G.strip.levels, 0, y + mi * (600 + 60), 'Colour atmosphere through five levels: ' + SEED.palettes[G.strip.palette].name + ', ' + m); n++; });
    LOG.steps.push('colour atmosphere guide ' + n + ' boards');
  } finally { added.forEach((k) => { delete SEED.palettes[k]; }); }
}
const atmKey = (p, L) => p + '~' + L;

// ---- Spacing by relationship, room, arrangements and text growth (RS-1, Meridian, 26 December 2026;
// REVIEW.md "Spacing by relationship, room, and text growth"). Five pages of the Guides document. Every
// material, control and floor is the builder's own; the steps and the rooms are record/spacing.json
// (tools/build-spacing.mjs, from the record). The other numbers are layout: where a specimen sits.
let RS = null;
const inkR = (p, m) => col(p, m, 'text').sketch, mutR = (p, m) => col(p, m, 'muted').sketch, accR = (p, m) => col(p, m, 'primary').sketch;
const REL = () => RS.relations[DENS], BH = () => (DENS === 'compact' ? 40 : SEED.control.height);
const DENSITIES = Array.of('comfortable', 'compact');

// A measure: a thin line between two edges, with its name and number beside it. Layout, not a part.
function measureV(f, p, m, x, y, h, label) {
  if (h < 1) return;
  rect(f, 'Measure', x, y, 1, h, fillS(p, m, 'primary')); rect(f, 'Measure', x - 3, y, 7, 1, fillS(p, m, 'primary')); rect(f, 'Measure', x - 3, y + h - 1, 7, 1, fillS(p, m, 'primary'));
  cpt(f, label, m, x + 10, y + h / 2 - 9, 120, { name: 'Measure label', color: accR(p, m), weight: 700 });
}
function measureH(f, p, m, x, y, w, label) {
  if (w < 1) return;
  rect(f, 'Measure', x, y, w, 1, fillS(p, m, 'primary')); rect(f, 'Measure', x, y - 3, 1, 7, fillS(p, m, 'primary')); rect(f, 'Measure', x + w - 1, y - 3, 1, 7, fillS(p, m, 'primary'));
  cpt(f, label, m, x + w / 2 - 60, y + 6, 120, { name: 'Measure label', align: 'center', color: accR(p, m), weight: 700 });
}
// The space a specimen is given: a dashed box, so the width is what is being shown.
function givenR(g, p, m, x, y, w, h) { const d = dashedBox(g, p, m, 'Space given', x - 8, y - 8, w + 16, h + 16, 12); d.style.opacity = 0.7; return d; }

// ------------------------------------------------------------------ parts, at any width
// A field from the baseline's parts (R-46, R-50): the shell, its well inside, text at the text edge.
// The label sits a bound step above its field; a helper sits the wider bound step below.
function rField(g, p, m, x, y, w, label, value, helper) {
  const N = RIM('text-input'), F = SPF(), B = REL().bound, wh = IG().field.minH, h = wh + 2 * N, r = SEED.shape.wellRadius + N, fy = y + 18 + B[0];
  cpt(g, label, m, x, y, w, { name: 'Field label', color: inkR(p, m), weight: 600 });
  const P = inShell(g, p, m, 'rest', x, fy, w, h, r);
  inWell(g, p, m, x + N, fy + N + P.dy, w - 2 * N, wh, SEED.shape.wellRadius, {});
  cpt(g, value, m, x + N + F.textEdge, fy + N + P.dy + (wh - 18) / 2, Math.max(20, w - 2 * N - 2 * F.textEdge), { name: 'Value', color: inkR(p, m) });
  if (helper) cpt(g, helper, m, x, fy + h + B[1], w, { name: 'Helper', color: mutR(p, m) });
  return 18 + B[0] + h + (helper ? B[1] + 18 : 0);
}
const rFieldH = (helper) => 18 + REL().bound[0] + IG().field.minH + 2 * RIM('text-input') + (helper ? REL().bound[1] + 18 : 0);
function rButtons(g, p, m, x, y, w, stacked) {
  const B = REL().item[0], H = BH(), o = { h: H, padX: SPF().textEdge };
  if (stacked) { button(g, p, m, 'primary', 'default', x, y, 'Save changes', null, Object.assign({ w, name: 'Primary' }, o)); button(g, p, m, 'neutral', 'default', x, y + H + B, 'Cancel', null, Object.assign({ w, name: 'Cancel' }, o)); return 2 * H + B; }
  /* A button's width comes from its label, so each is measured first and then drawn in its place. */
  const wide = (v, t) => { const b = button(g, p, m, v, 'default', 0, y, t, null, o), bw = b.w; b.group.remove(); return bw; }, w1 = wide('primary', 'Save changes'), w2 = wide('neutral', 'Cancel');
  button(g, p, m, 'primary', 'default', x + w - w1, y, 'Save changes', null, Object.assign({ name: 'Primary' }, o));
  button(g, p, m, 'neutral', 'default', x + w - w1 - B - w2, y, 'Cancel', null, Object.assign({ name: 'Cancel' }, o)); return H;
}

// ------------------------------------------------------------------ board: spacing by relationship
// One form, laid out twice: with every distance at the item step, and with each distance set by what the
// two things are to each other. `S` gives the steps; the marks it returns are where each one falls.
function rForm(g, p, m, x, y, w, S) {
  const F = SPF(), N = F.nest, T = F.textEdge, X = x + N + T, iw = w - 2 * N - 2 * T, B = REL().bound, rows = [];
  const add = (step, gap, h, draw) => rows.push({ step, gap, h, draw });
  add(null, 0, 21, (cy) => lbl(g, 'Account', m, X, cy, iw, { name: 'Block title', color: inkR(p, m), weight: 700 }));
  add('item', S.item, 18, (cy) => cpt(g, 'Profile', m, X, cy, iw, { name: 'Group title', color: mutR(p, m), weight: 700 }));
  add('bound', B[1], rFieldH(true), (cy) => rField(g, p, m, X, cy, iw, 'Name', 'Ada Okafor', 'Shown on your invoices.'));
  add('item', S.item, rFieldH(false), (cy) => rField(g, p, m, X, cy, iw, 'Email', 'ada@atlas.example'));
  add('group', S.group, 18, (cy) => cpt(g, 'Address', m, X, cy, iw, { name: 'Group title', color: mutR(p, m), weight: 700 }));
  add('bound', B[1], rFieldH(false), (cy) => rField(g, p, m, X, cy, iw, 'Street', '14 Harbour Row'));
  add('item', S.item, rFieldH(false), (cy) => rField(g, p, m, X, cy, iw, 'City', 'Bristol'));
  add('section', S.section, 21, (cy) => lbl(g, 'Security', m, X, cy, iw, { name: 'Section title', color: inkR(p, m), weight: 700 }));
  add('item', S.item, rFieldH(false), (cy) => rField(g, p, m, X, cy, iw, 'Password', '••••••••••'));
  add('section', S.section, BH(), (cy) => rButtons(g, p, m, X, cy, iw, false));
  const inner = 2 * T - 8 + rows.reduce((a, r) => a + r.gap + r.h, 0), h = inner + 2 * N;
  resinPanel(g, p, m, x, y, w, h, 'Form / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, inner, 'Form / Haze', IR());
  let cy = y + N + T - 4; const marks = [];
  rows.forEach((r) => { if (r.gap) marks.push({ step: r.step, y: cy, h: r.gap }); cy += r.gap; r.draw(cy); cy += r.h; });
  return { h, marks };
}
function relationPage(page) {
  const p = 'prism', FW = 400, LX = 32, LW = 400, X1 = LX + LW + 72, X2 = X1 + FW + 190, W = X2 + FW + 190, HEAD = 150;
  /* The tallest form, measured from a dry drawing, sizes every board. */
  const scratch = new Group({ name: 'Measure', parent: page }); let tall = 0;
  DENSITIES.forEach((d) => { DENS = d; const R = REL(); tall = Math.max(tall, rForm(new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, FW, { item: R.item[0], group: R.group[0], section: R.section[0] }).h); });
  DENS = 'comfortable'; scratch.remove();
  const H = HEAD + 40 + tall + 72;
  DENSITIES.forEach((d, di) => MODES.forEach((m, mi) => {
    DENS = d; const R = REL(), TY = TYm(m), ink = inkR(p, m), mu = mutR(p, m), f = frame(page, 'Spacing by relationship / ' + cap(d) + ' / ' + cap(m), mi * (W + 120), di * (H + 120), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Spacing by relationship · ' + d, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'The floors say how close two things may come. They do not say how far apart things should sit; with nothing more, everything ends up a floor apart and a long form reads as one list. Five steps say it: each is the gap floor times a plain number, and each belongs to a relationship (RS-1, 26 December 2026).', TY + 'caption', new Rectangle(32, 62, W - 64, 60), { name: 'Caption', color: ink });
    /* The ladder: each step drawn to its own length. */
    let ly = HEAD + 40;
    text(f, 'The five steps', TY + 'label', new Rectangle(LX, HEAD, LW, 21), { name: 'Head / ladder', color: ink, weight: 700 });
    RS.steps.forEach((s) => { const v = R[s.id], len = v[v.length - 1];
      text(f, cap(s.id) + ' · ' + v.join(' to '), TY + 'label', new Rectangle(LX, ly, LW, 21), { name: 'Step / ' + s.id, color: ink, weight: 700 });
      rect(f, 'Step length / ' + s.id, LX, ly + 30, len, 8, fillS(p, m, 'primary'), 2);
      text(f, s.says, TY + 'caption', new Rectangle(LX, ly + 46, LW - 20, 40), { name: 'Step says / ' + s.id, color: mu });
      ly += 104; });
    text(f, (d === 'comfortable' ? 'Inside bound the boards draw 4 under a field’s label, 6 between most titles and their text, and 8 above a note. No board moves: bound is the range they already draw, and these drawings use 4 and 8. ' : '') + 'Every step is the gap floor (' + R.item[0] + ') times ¼, ½, 1, 1½, 2 or 3, so both densities keep the same proportions and no step sits under a floor. ' + (d === 'compact' ? 'The compact density’s 2 is its mark floor, the one value off the scale, as it was before the steps.' : 'The steps’ six values are on the scale: nothing was added to it.'), TY + 'caption', new Rectangle(LX, ly, LW - 20, 100), { name: 'Ladder note', color: mu });
    /* The form, twice. */
    Array.of(Array.of(X1, 'Every distance at the floor', { item: R.item[0], group: R.item[0], section: R.item[0] }, false), Array.of(X2, 'Each distance by relationship', { item: R.item[0], group: R.group[0], section: R.section[0] }, true)).forEach((c) => {
      text(f, c[1], TY + 'label', new Rectangle(c[0], HEAD, FW, 21), { name: 'Head / ' + (c[3] ? 'proposed' : 'floors'), color: ink, weight: 700 });
      const g = new Group({ name: 'Comp / form / ' + (c[3] ? 'by relationship' : 'at the floor'), parent: f }), out = rForm(g, p, m, c[0], HEAD + 40, FW, c[2]); g.adjustToFit();
      out.marks.forEach((k) => measureV(f, p, m, c[0] + FW + 16, k.y, k.h, c[3] ? k.step + ' ' + k.h : String(k.h)));
    });
  }));
  DENS = 'comfortable'; LOG.steps.push('relation');
}

// ------------------------------------------------------------------ board: room
// A panel from the baseline's parts: Resin, with a Haze reading fill a nest step inside.
function rPanel(g, p, m, x, y, w, inner, name) { const N = SPF().nest; resinPanel(g, p, m, x, y, w, inner + 2 * N, name + ' / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, inner, name + ' / Haze', IR()); return inner + 2 * N; }
function rTile(g, p, m, x, y, w, title, value) {
  const F = SPF(), N = F.nest, T = F.textEdge, B = REL().bound, inner = 2 * T - 8 + 18 + B[1] + 30, h = rPanel(g, p, m, x, y, w, inner, 'Tile');
  cpt(g, title, m, x + N + T, y + N + T - 4, w - 2 * N - 2 * T, { name: 'Tile title', color: mutR(p, m), weight: 650 });
  text(g, value, TYm(m) + 'heading', new Rectangle(x + N + T, y + N + T - 4 + 18 + B[1], w - 2 * N - 2 * T, 30), { name: 'Tile value', color: inkR(p, m) });
  return h;
}
function rList(g, p, m, x, y, w, title, rows) {
  const F = SPF(), N = F.nest, T = F.textEdge, pad = F.textLine * 0.75, rh = 18 + 2 * pad, inner = 2 * T - 8 + 21 + F.gap + (rows.length - 1) * rh + 18, h = rPanel(g, p, m, x, y, w, inner, 'List'), X = x + N + T, iw = w - 2 * N - 2 * T;
  lbl(g, title, m, X, y + N + T - 4, iw, { name: 'Block title', color: inkR(p, m), weight: 700 });
  rows.forEach((r, i) => { const ry = y + N + T - 4 + 21 + F.gap + i * rh; if (i) hline(g, p, m, X, ry - pad, iw, 'Row separator');
    cpt(g, r[0], m, X, ry, iw - 80, { name: 'Row', color: inkR(p, m), weight: 600 }); cpt(g, r[1], m, X + iw - 80, ry, 80, { name: 'Row value', align: 'right', color: mutR(p, m) }); });
  return h;
}
// A view in a container of width w. Its room is how many of the smallest column fit; the margin and the
// distance between regions step with it, and the regions go side by side when there is room.
function rView(f, g, p, m, x, y, w, room, mark) {
  const F = SPF(), R = REL(), I = R.item[0], M = room.margin === 'textEdge' ? F.textEdge : R[room.margin][0], BT = R[room.between][0], n = RS.rooms.indexOf(room) + 1, cw = w - 2 * M, X = x + M, MX = x + w + 16;
  /* Three columns: a main region two columns wide and a side region of one, a region step apart. */
  const side = n === 3 ? Math.floor((cw - BT - I) / 3) : 0, mw = n === 3 ? cw - BT - side : cw, tn = Math.min(2, n), tw = Math.floor((mw - (tn - 1) * I) / tn);
  let cy = y + M;
  text(g, 'Overview', TYm(m) + 'heading', new Rectangle(X, cy, cw, 30), { name: 'View title', color: inkR(p, m) }); cpt(g, 'This week', m, X, cy + 30 + R.bound[0], cw, { name: 'View note', color: mutR(p, m) });
  cy += 30 + R.bound[0] + 18;
  if (mark) measureV(f, p, m, MX, cy, BT, room.between + ' ' + BT); cy += BT;
  const top = cy, tiles = Array.of(Array.of('Revenue', '£48.2k'), Array.of('Orders', '1,284')); let th = 0;
  tiles.forEach((t, i) => { const tx = tn === 1 ? X : (i ? X + mw - tw : X), ty = cy + (tn === 1 ? i * (th + I) : 0); th = rTile(g, p, m, tx, ty, tw, t[0], t[1]); });
  if (mark && tn === 1) measureV(f, p, m, MX, cy + th, I, 'item ' + I);
  if (mark && tn > 1) measureH(f, p, m, X + tw, cy + th + 6, mw - 2 * tw, 'item ' + (mw - 2 * tw));
  cy += tn === 1 ? 2 * th + I : th;
  if (mark) measureV(f, p, m, MX, cy, BT, room.between + ' ' + BT); cy += BT;
  const orders = Array.of(Array.of('Northwind', '£1,240'), Array.of('Harbour & Co', '£86'), Array.of('Atlas', '£4,900')), team = Array.of(Array.of('Ada Okafor', 'Owner'), Array.of('Sam Reyes', 'Editor'), Array.of('Lin Chao', 'Viewer'));
  if (n === 3) { const h1 = rList(g, p, m, X, cy, mw, 'Recent orders', orders); rList(g, p, m, X + mw + BT, top, side, 'Team', team);
    if (mark) measureH(f, p, m, X + mw, cy + h1 + 6, BT, room.between + ' ' + BT); cy += h1; }
  else { cy += rList(g, p, m, X, cy, cw, 'Recent orders', orders); if (mark) measureV(f, p, m, MX, cy, BT, room.between + ' ' + BT); cy += BT; cy += rList(g, p, m, X, cy, cw, 'Team', team); }
  if (mark) measureV(f, p, m, MX, cy, M, 'margin ' + M);
  return cy + M - y;
}
function roomPage(page) {
  const p = 'prism', GAP = 190, widths = RS.rooms.map((r) => r.from), X0 = 48, W = X0 + widths.reduce((a, w) => a + w + GAP, 0) + 20, HEAD = 190;
  const scratch = new Group({ name: 'Measure', parent: page }), hs = {};
  DENSITIES.forEach((d) => { DENS = d; hs[d] = RS.rooms.map((r, i) => rView(scratch, new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, widths[i], r, false)); });
  DENS = 'comfortable'; scratch.remove();
  const H = HEAD + Math.max.apply(null, hs.comfortable.concat(hs.compact)) + 80;
  DENSITIES.forEach((d, di) => MODES.forEach((m, mi) => {
    DENS = d; const TY = TYm(m), ink = inkR(p, m), mu = mutR(p, m), f = frame(page, 'Room / ' + cap(d) + ' / ' + cap(m), mi * (W + 120), di * (H + 120), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Room · ' + d, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'A container’s room is how many of the smallest column (' + RS.column + ') fit across it. Each room starts where its columns fit inside its own margin: ' + RS.rooms.map((r) => r.from + ' (' + r.sum + ')').join(', ') + ', at comfortable density. It is measured on the container, never the window, so a view in a side panel behaves as it does on a phone. Inside a component nothing changes with room. Between the blocks of a view, the distance and the margin step up as room grows.', TY + 'caption', new Rectangle(32, 62, W - 64, 60), { name: 'Caption', color: ink });
    let x = X0;
    RS.rooms.forEach((r, i) => { const w = widths[i], g = new Group({ name: 'Comp / view / ' + r.id, parent: f });
      text(f, r.name + ' · ' + w + 'pt', TY + 'label', new Rectangle(x, HEAD - 62, w + 100, 21), { name: 'Head / ' + r.id, color: ink, weight: 700 });
      text(f, r.says, TY + 'caption', new Rectangle(x, HEAD - 38, Math.max(w, 420), 20), { name: 'Says / ' + r.id, color: mu });
      const h = rView(f, g, p, m, x, HEAD, w, r, true); givenR(f, p, m, x, HEAD, w, h); g.adjustToFit(); x += w + GAP; });
  }));
  DENS = 'comfortable'; LOG.steps.push('room');
}

// ------------------------------------------------------------------ board: arrangements
// A view's header: its title and its actions. Beside each other while both fit; then the actions go under
// the title a group step below; then they stack full width, an item step apart.
function rHeader(g, p, m, x, y, w, form, f) {
  const R = REL(), H = BH(), o = { h: H, padX: SPF().textEdge }, th = 30 + R.bound[0] + 18, ty = y + (form === 0 ? (H - th) / 2 : 0);
  /* The title goes in first: Sketch removes a group once its last layer is taken away, and the buttons are measured by drawing them. */
  text(g, 'Orders', TYm(m) + 'heading', new Rectangle(x, ty, 200, 30), { name: 'View title', color: inkR(p, m) }); cpt(g, '128 this week', m, x, ty + 30 + R.bound[0], 200, { name: 'View note', color: mutR(p, m) });
  const wide = (v, t) => { const b = button(g, p, m, v, 'default', 0, y, t, null, o), bw = b.w; b.group.remove(); return bw; }, w1 = wide('primary', 'New order'), w2 = wide('neutral', 'Export');
  if (form === 0) { button(g, p, m, 'primary', 'default', x + w - w1, y, 'New order', null, Object.assign({ name: 'Primary' }, o)); button(g, p, m, 'neutral', 'default', x + w - w1 - R.item[0] - w2, y, 'Export', null, Object.assign({ name: 'Secondary' }, o));
    if (f) measureH(f, p, m, x + w - w1 - R.item[0], y + H + 16, R.item[0], 'item ' + R.item[0]); return Math.max(H, th); }
  const ay = y + th + R.group[0]; if (f) measureV(f, p, m, x + w + 18, y + th, R.group[0], 'group ' + R.group[0]);
  if (form === 1) { button(g, p, m, 'primary', 'default', x, ay, 'New order', null, Object.assign({ name: 'Primary' }, o)); button(g, p, m, 'neutral', 'default', x + w1 + R.item[0], ay, 'Export', null, Object.assign({ name: 'Secondary' }, o)); return th + R.group[0] + H; }
  button(g, p, m, 'primary', 'default', x, ay, 'New order', null, Object.assign({ w, name: 'Primary' }, o)); button(g, p, m, 'neutral', 'default', x, ay + H + R.item[0], 'Export', null, Object.assign({ w, name: 'Secondary' }, o));
  if (f) measureV(f, p, m, x + w + 18, ay + H, R.item[0], 'item ' + R.item[0]); return th + R.group[0] + 2 * H + R.item[0];
}
// A cart line, with the parts and the numbers of the baseline's own cart row (cartRow in the builder): a
// Haze row in a Resin frame, the thumbnail 72 with 16 around it, the name, the detail and the line total.
// The total sits on the name's line while both fit; then it goes under the detail, a bound step below.
function rCartLine(g, p, m, x, y, w, form, f) {
  const F = SPF(), N = F.nest, B = REL().bound[0], H = 104, hx = x + N, hy = y + N, hw = w - 2 * N, tx = hx + 16 + 72 + F.gap;
  frame4(g, p, m, true, x, y, w, H + 2 * N, 'Cart frame'); fill4(g, p, m, true, 'Haze', hx, hy, hw, H, 'Cart item / Haze');
  imageRect(g, p, m, 'Thumbnail', hx + 16, hy + 16, 72, 72, 14);
  lbl(g, 'Linen overshirt', m, tx, hy + F.textLine, 150, { name: 'Item name', color: inkR(p, m), weight: 700 });
  cpt(g, 'Size M · Qty 2', m, tx, hy + F.textLine + 28, 150, { name: 'Item detail', color: mutR(p, m) });
  if (form < 2) tstyle(g, '€76.80', m, 'subheading', hx + hw - F.textEdge - 80, hy + F.textLine, 80, 22, { name: 'Line total', align: 'right', color: inkR(p, m), weight: 700 });
  else { tstyle(g, '€76.80', m, 'subheading', tx, hy + F.textLine + 28 + 18 + B, 80, 22, { name: 'Line total', color: inkR(p, m), weight: 700 }); if (f) measureV(f, p, m, x + w + 18, hy + F.textLine + 28 + 18, B, 'bound ' + B); }
  return H + 2 * N;
}
// A chart with its legend. The legend sits beside the plot while the plot keeps its minimum; then under
// it, an item step below; the plot then shows fewer ticks and labels, and its bars never thin.
function rChart(g, p, m, x, y, w, form, f) {
  /* The baseline's chart frame, grid, line and points (lineCell in the builder), with a second series and
     the legend marks its pie chart draws. */
  const F = SPF(), R = REL(), I = R.item[0], LW = 104, under = form ? I + 18 : 0, P0 = chartFrame(g, p, m, x, y, 'Sessions', { w, ph: CH_PH + under }), pw = P0.w - (form === 0 ? LW + I : 0), P = Object.assign({}, P0, { w: pw, h: P0.h - under });
  chartGrid(g, p, m, P, form === 2 ? 1 : 3, form === 2 ? Array.of('0', '6k') : Array.of('0', '2k', '4k', '6k'));
  const x0 = P.x + 52, step = (pw - 52 - 16) / 4, bh = P.h - 26, series = Array.of(Array.of('This week', 'chart-series-1', SERIES), Array.of('Last week', 'chart-series-2', Array.of(0.3, 0.46, 0.5, 0.58, 0.62)));
  series.slice().reverse().forEach((sr) => { const pts = sr[2].map((v, i) => Array.of(Math.round(x0 + i * step), P.y + bh * (1 - v)));
    poly(g, 'Line', pts, strokeS(p, m, sr[1], 2.5), false);
    pts.forEach((q) => ovalS(g, 'Point', q[0] - 4, q[1] - 4, 8, 8, { fills: Array.of(solid(colourRef(p, m, sr[1]))), borders: Array.of({ color: colourRef(p, m, 'surface'), thickness: 2, position: 'Outside', fillType: 'Color' }) })); });
  MONTHS.forEach((t, i) => { if (form !== 2 || i % 2 === 0) cpt(g, t, m, Math.round(x0 + i * step) - 20, P.y + P.h - 18, 40, { name: 'Axis label', align: 'center', color: mutR(p, m) }); });
  const lx = form === 0 ? P.x + pw + I : P.x, ly = form === 0 ? P.y : P.y + P.h + I;
  if (f && form) measureV(f, p, m, x + w + 18, P.y + P.h, I, 'item ' + I);
  if (f && !form) measureH(f, p, m, P.x + pw, P.y + P.h + 30, I, 'item ' + I);
  series.forEach((sr, i) => { const ex = form === 0 ? lx : lx + i * 112, ey = form === 0 ? ly + i * (18 + R.bound[1]) : ly; ovalS(g, 'Mark', ex, ey + 5, 8, 8, fillS(p, m, sr[1])); cpt(g, sr[0], m, ex + 8 + F.gap, ey, 80, { name: 'Legend', color: inkR(p, m), weight: 600 }); });
  return P0.hy - y + P0.hh + F.nest;
}
function arrangeRows() {
  return Array.of(
    { id: 'page-header', name: 'A view’s header', rule: 'fill · stacks', note: 'The actions sit beside the title while both fit. Then they go under it, a group step below, because they are a group of their own. Then they stack full width, an item step apart, the primary first.', w: Array.of(560, 380, RS.column), cap: Array.of('beside', 'under, a group step', 'stacked, an item step'), draw: (g, p, m, x, y, w, i, f) => rHeader(g, p, m, x, y, w, i, f) },
    { id: 'cart-item', name: 'A cart line', rule: 'fill · stacks', note: 'The baseline’s cart row. The line total sits on the name’s line while both fit. In less room it goes under the detail, a bound step below, and the row keeps its height. The thumbnail stays beside the name at every width.', w: Array.of(480, 352, RS.column), cap: Array.of('total beside', 'total beside, as the board draws it', 'total under the detail'), draw: (g, p, m, x, y, w, i, f) => rCartLine(g, p, m, x, y, w, i, f) },
    { id: 'line-chart', name: 'A chart and its legend', rule: 'ratio · simplifies', note: 'The legend sits beside the plot, an item step away. Then it goes under the plot, an item step below. Then the plot shows fewer ticks and every other label. The line and its points keep their size at every width.', w: Array.of(600, 420, RS.column), cap: Array.of('legend beside', 'legend below', 'fewer ticks and labels'), draw: (g, p, m, x, y, w, i, f) => rChart(g, p, m, x, y, w, i, f) },
  );
}
// A row may give its widths, captions and note per density (wBy, capBy, noteBy), where they differ.
const perD = (r, k) => (r[k + 'By'] ? r[k + 'By'][DENS] : r[k]);
function rowsBoard(page, title, caption, rows, step) {
  const p = 'prism', X0 = 380, COLS = Array.of(0, 1, 2).map((i) => Math.max.apply(null, rows.map((r) => (r.wBy ? Math.max(r.wBy.comfortable[i], r.wBy.compact[i]) : r.w[i])))), GAP = 130, W = X0 + COLS.reduce((a, c) => a + c + GAP, 0) + 20;
  const scratch = new Group({ name: 'Measure', parent: page }), rowH = {};
  DENSITIES.forEach((d) => { DENS = d; rowH[d] = rows.map((r) => { let t = 0; perD(r, 'w').forEach((w, i) => { t = Math.max(t, r.draw(new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, w, i)); }); return Math.max(190, t + 34 + 64); }); });
  DENS = 'comfortable'; scratch.remove();
  const H = 150 + Math.max(rowH.comfortable.reduce((a, b) => a + b, 0), rowH.compact.reduce((a, b) => a + b, 0)) + 20;
  DENSITIES.forEach((d, di) => MODES.forEach((m, mi) => {
    DENS = d; const TY = TYm(m), ink = inkR(p, m), mu = mutR(p, m), f = frame(page, title + ' / ' + cap(d) + ' / ' + cap(m), mi * (W + 120), di * (H + 120), W, H);
    plasticGround(f, p, m, W, H);
    text(f, title + ' · ' + d, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, caption, TY + 'caption', new Rectangle(32, 62, W - 64, 60), { name: 'Caption', color: ink });
    let y = 150;
    rows.forEach((r, ri) => {
      text(f, r.name, TY + 'label', new Rectangle(32, y + 4, X0 - 72, 21), { name: 'Component / ' + r.id, color: ink, weight: 700 });
      text(f, r.rule, TY + 'caption', new Rectangle(32, y + 28, X0 - 72, 18), { name: 'Rule / ' + r.id, color: ink, weight: 600 });
      text(f, perD(r, 'note'), TY + 'caption', new Rectangle(32, y + 50, X0 - 72, 120), { name: 'Note / ' + r.id, color: mu });
      let x = X0;
      perD(r, 'w').forEach((w, i) => { const g = new Group({ name: 'Comp / ' + r.id + ' / ' + w, parent: f });
        cpt(f, w + 'pt · ' + perD(r, 'cap')[i], m, x - 8, y - 2, COLS[i], { name: 'Width / ' + r.id + ' / ' + w, color: mu, weight: 600 });
        const h = r.draw(g, p, m, x, y + 34, w, i, f); givenR(f, p, m, x, y + 34, w, h); g.adjustToFit(); x += COLS[i] + GAP; });
      y += rowH[d][ri];
    });
  }));
  DENS = 'comfortable'; LOG.steps.push(step);
}
function arrangePage(page) { rowsBoard(page, 'Arrangements', 'The sizing contract says in words what a component does with less room. These are three things the boards draw at one width, drawn at three, with the step that sits between the parts once they move. The dashed box is the space given. The cart row and the chart are the baseline’s own parts; the view’s header is its heading, caption and buttons.', arrangeRows(), 'arrange'); }


// ------------------------------------------------------------------ board: more arrangements
// Wrap, scroll and collapse as Meridian approved them on 22 December 2026 (the sizing contract), with
// chips an item step apart (RS-1), and the pin input, whose boxes narrow.
const inkZ = inkR, mutZ = mutR;
// A clip with nothing painted behind what scrolls in it (the baseline's clip paints white).
function zClip(g, r, radius) { const c = clipGroup(g, 'Scrolls', r, radius); c.layers[0].style.fills = Array.of({ fillType: 'Color', color: '#00000000' }); return c; }
function zChip(g, p, m, x, y, label) {
  const h = IG().chip.h, k = 3, Sm = SPS(), te = Math.max(Sm.textEdge, Math.ceil((h - 2 * k) / 2)), w = Math.round(2 * k + 2 * te + label.length * 7.2);
  const P = inShell(g, p, m, 'rest', x, y, w, h, h / 2); const hz = materialPlate(g, 'Haze', p, m, x + k, y + k + P.dy, w - 2 * k, h - 2 * k); hz.name = 'Content / Haze'; rounded(hz.layers[0], (h - 2 * k) / 2);
  cpt(g, label, m, x, y + (h - 18) / 2 + P.dy, w, { name: 'Label', align: 'center', color: inkZ(p, m), weight: 650 });
  return w;
}
function zCrumbs(g, p, m, x, y, w, items) {
  const F = SPF(); let cx = x; const mid = y + 11;
  items.forEach((t, i) => { const last = i === items.length - 1, tw = t === '…' ? 36 : textW(g, t, m, 'caption', last ? 700 : 600) + 2;
    if (t === '…') { const P = inShell(g, p, m, 'rest', cx, mid - 14, 36, 28, 14); cpt(g, '…', m, cx, mid - 9 + P.dy, 36, { name: 'More', align: 'center', color: inkZ(p, m), weight: 700 }); }
    else cpt(g, t, m, cx, mid - 9, tw, { name: last ? 'Current' : 'Crumb', color: last ? inkZ(p, m) : col(p, m, 'primary').sketch, weight: last ? 700 : 600 });
    cx += tw; if (!last) { GLYPH.chevronRight(g, cx + 6, mid - 7, 14, MU(p, m)); cx += 26; } });
  return 22;
}
function zSegmented(g, p, m, x, y, segs, sw, sel) {
  const K = SEED.control, H = K.height;
  button(g, p, m, 'neutral', 'default', x, y, null, null, { w: sw * segs.length, name: 'Part / plane', noPad: true });
  segs.forEach((t, i) => { const sx = x + i * sw; if (i) hairline(g, p, m, sx, y + 12, H - 24);
    if (i === sel) { dippedPatch(g, p, m, sx + 4, y + 4, sw - 8, H - 8, (H - 8) / 2); selectedTint(g, p, m, sx + 4, y + 4, sw - 8, H - 8, (H - 8) / 2); }
    text(g, t, TYm(m) + 'label', new Rectangle(sx, y + (H - 21) / 2, sw, 21), { name: 'Label', align: 'center', color: (i === sel ? col(p, m, BP().markInk) : col(p, m, 'text')).sketch, weight: K.labelWeight }); });
  return H;
}
function zTabs(g, p, m, x, y, w, tabs, sel) {
  const tw = 104, H = SEED.control.height, need = tabs.length * tw, clip = need > w, c = clip ? zClip(g, new Rectangle(x - 6, y - 6, w + 12, H + 12), H / 2 + 6) : g;
  const off = clip ? Math.min(0, w - (sel + 1) * tw - 24) : 0; // the selected tab is kept in view
  zSegmented(c, p, m, x + off, y, tabs, tw, sel);
  if (clip) cpt(g, 'scrolls; the selected tab stays in view', m, x, y + H + 10, w, { name: 'Note', color: mutZ(p, m) });
  return H + (clip ? 28 : 0);
}
function zTable(g, p, m, x, y, w) {
  const N = SPF().nest, T = SPF().textEdge, cols = Array.of(Array.of('Invoice', 110), Array.of('Customer', 150), Array.of('Due', 96), Array.of('Amount', 96)), rows = Array.of(Array.of('INV-204', 'Northwind', '3 Jan', '£1,240'), Array.of('INV-205', 'Harbour & Co', '9 Jan', '£86'), Array.of('INV-206', 'Atlas', '14 Jan', '£4,900')), rh = 44, need = 2 * N + 2 * T + cols.reduce((a, c) => a + c[1], 0), h = 2 * N + 44 + rows.length * rh + 4;
  resinPanel(g, p, m, x, y, w, h, 'Table / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, h - 2 * N, 'Table / Haze', IR());
  const scroll = need > w, first = cols[0][1], body = scroll ? zClip(g, new Rectangle(x + N + T + first, y + N, w - 2 * N - 2 * T - first + T, h - 2 * N), 0) : g;
  let cx = x + N + T; cols.forEach((c, j) => { const host = j === 0 ? g : body; cpt(host, c[0], m, cx, y + N + 16, c[1] - 12, { name: 'Column', color: mutZ(p, m), weight: 700 }); rows.forEach((r, i) => { const ry = y + N + 44 + i * rh; if (j === 0) hline(g, p, m, x + N + T, ry, w - 2 * N - 2 * T, 'Row separator'); cpt(host, r[j], m, cx, ry + 13, c[1] - 12, { name: 'Cell', color: inkZ(p, m), weight: j === 0 ? 650 : 500 }); }); cx += c[1]; });
  if (scroll) { cpt(g, 'the first column holds; the rest scroll', m, x, y + h + 10, w, { name: 'Note', color: mutZ(p, m) }); return h + 28; }
  return h;
}
function zChips(g, p, m, x, y, w, labels, f) {
  const gap = REL().item[0], h = IG().chip.h; let cx = x, cy = y, marked = false;
  labels.forEach((t) => { const est = Math.round(6 + 2 * 13 + t.length * 7.2);
    if (cx > x && cx + est > x + w) { if (f && !marked) { measureV(f, p, m, x + w + 18, cy + h, gap, 'item ' + gap); marked = true; } cx = x; cy += h + gap; }
    cx += zChip(g, p, m, cx, cy, t) + gap; });
  return cy - y + h;
}
// The pin input, with pinCell's parts: each digit a well in its shell, the shells a beside floor apart.
// In less room each box narrows and its height stays. 'tight': the boxes also take the compact density's
// rim and gap, which six digits need at comfortable density and the sizing contract's 268 counts
// (six 38pt cells, 8 apart; Meridian, 26 December 2026: "One row, compact rim and gap").
function rPin(g, p, m, x, y, w, f, n, tight) {
  const D0 = DENS; DENS = 'compact'; const Nc = RIM('pin-input'), bc = SPF().beside; DENS = D0;
  const F = SPF(), N = tight ? Nc : RIM('pin-input'), gap = tight ? bc : F.beside, wv = IG().field.minH, s = wv + 2 * N, bw = Math.min(s, Math.floor((w - (n - 1) * gap) / n)), d = Array.of('4', '7', '1', '9', '0', '2');
  cpt(g, 'Code', m, x, y, 200, { name: 'Field label', color: inkR(p, m), weight: 600 });
  for (let i = 0; i < n; i++) { const X = x + i * (bw + gap), Y = y + 22, P = inShell(g, p, m, 'rest', X, Y, bw, s, SEED.shape.wellRadius + N);
    inWell(g, p, m, X + N, Y + N + P.dy, bw - 2 * N, wv, SEED.shape.wellRadius);
    if (i < n / 2) lbl(g, d[i], m, X + N - 6, Y + N + P.dy + (wv - 21) / 2, bw - 2 * N + 12, { name: 'Digit', align: 'center', color: inkR(p, m) }); }
  if (f) { measureH(f, p, m, x, y + 22 + s + 10, bw, 'box ' + bw); if (bw >= 48) measureH(f, p, m, x + bw, y + 22 + s + 10, gap, String(gap)); }
  return 22 + s + 30;
}
const pinFull = (n) => n * (IG().field.minH + 2 * RIM('pin-input')) + (n - 1) * SPF().beside;
function moreRows() {
  const D0 = DENS; DENS = 'compact'; const fullK = pinFull(4), sixK = pinFull(6); DENS = 'comfortable'; const full = pinFull(4), six = pinFull(6); DENS = D0;
  const colW = RS.column, kBox = Math.floor((colW - 5 * 8) / 6);
  return Array.of(
    { id: 'chip', name: 'Chips and tags', rule: 'hug · wraps', note: 'Each chip is as wide as its label. A row of them flows onto more rows, and a chip is never cut short. Chips sit an item step apart, and so do their rows, as the tags input already draws them.', w: Array.of(440, RS.column, 176), cap: Array.of('one row', 'two rows', 'three rows'), draw: (g, p, m, x, y, w, i, f) => zChips(g, p, m, x, y, w, Array.of('Design', 'Research', 'Ops', 'Finance', 'Legal'), f) },
    { id: 'breadcrumbs', name: 'Breadcrumbs', rule: 'fill · collapses', note: 'The crumbs between the first and the current one fold into a More menu, the parent last to go.', w: Array.of(440, 300, 216), cap: Array.of('every crumb', 'middle folded', 'parent and current'), draw: (g, p, m, x, y, w, i) => zCrumbs(g, p, m, x, y, w, i === 0 ? Array.of('Home', 'Library', 'Albums', 'Field notes') : i === 1 ? Array.of('Home', '…', 'Albums', 'Field notes') : Array.of('…', 'Albums', 'Field notes')) },
    { id: 'tabs', name: 'Tabs', rule: 'fill · scrolls', note: 'Tabs that do not fit scroll sideways inside their plane, with the selected tab kept in view.', w: Array.of(440, 312, RS.column), cap: Array.of('all fit', 'scrolls', 'scrolls'), draw: (g, p, m, x, y, w) => zTabs(g, p, m, x, y, w, Array.of('Overview', 'Activity', 'Billing', 'Settings'), 2) },
    { id: 'table', name: 'Table', rule: 'fill · scrolls', note: 'A table never squeezes its columns. Below its width the first column holds and the rest scroll inside the panel.', w: Array.of(560, 400, RS.column), cap: Array.of('every column', 'scrolls', 'scrolls'), draw: (g, p, m, x, y, w) => zTable(g, p, m, x, y, w) },
    { id: 'pin-input', name: 'Pin input, four digits', rule: 'fixed · boxes shrink',
      noteBy: { comfortable: 'Four digits are ' + full + 'pt across, as the board draws them. In less room each box narrows so the four fit, the shells still a floor apart. A box may go under the 44pt target in width, as a calendar day may; its height stays.', compact: 'Four digits are ' + fullK + 'pt across at compact density, so they fit the smallest column (' + colW + ') as the board draws them. In less room than that each box narrows, the shells still a floor apart, and its height stays.' },
      wBy: { comfortable: Array.of(full, colW, 240), compact: Array.of(fullK, 200, 176) }, capBy: { comfortable: Array.of('as the board draws it', 'the smallest column', 'narrower still'), compact: Array.of('as the board draws it', 'narrower', 'narrower still') },
      draw: (g, p, m, x, y, w, i, f) => rPin(g, p, m, x, y, w, f, 4, false) },
    { id: 'pin-input-six', name: 'Pin input, six digits', rule: 'fixed · boxes shrink',
      noteBy: { comfortable: 'Six digits are ' + six + 'pt across. Narrowing alone cannot fit them in ' + colW + ': at this density’s rim and gap each well would be 8pt wide. So the boxes also take the compact rim and gap, which is what the sizing contract’s minimum of 268 counts (six ' + kBox + 'pt cells, 8 apart). The code stays on one row.', compact: 'Six digits are ' + sixK + 'pt across at compact density. Narrowing fits them in ' + colW + ' with each box ' + kBox + 'pt wide and 8 apart, which is the sizing contract’s minimum of 268.' },
      wBy: { comfortable: Array.of(six, colW, 240), compact: Array.of(sixK, colW, 240) }, capBy: { comfortable: Array.of('as the board draws a digit', 'boxes shrink, compact rim and gap', 'narrower still'), compact: Array.of('as the board draws a digit', 'boxes shrink', 'narrower still') },
      draw: (g, p, m, x, y, w, i, f) => rPin(g, p, m, x, y, w, f, 6, i > 0) },
  );
}
function morePage(page) { rowsBoard(page, 'More arrangements', 'Wrap, collapse and scroll at three widths each (the sizing contract, approved 22 December 2026), with chips an item step apart, and the pin input, whose boxes narrow to fit (RS-1, 26 December 2026). The dashed box is the space given.', moreRows(), 'more'); }

// ------------------------------------------------------------------ board: when text grows
// Text at k times its size: the same style, larger, in a line box as much taller. Layout for the board;
// a library takes the person's text size from the system.
function grown(t, k) { const fr = t.frame; if (t.style.lineHeight) t.style.lineHeight = t.style.lineHeight * k; t.style.fontSize = t.style.fontSize * k; t.frame = new Rectangle(fr.x, fr.y, fr.width, fr.height * k); return t; }
function grownButton(g, p, m, v, x, y, w, label, k, name) {
  const H = BH() + 21 * (k - 1), b = button(g, p, m, v, 'default', x, y, label, null, { w, h: H, name, padX: SPF().textEdge }), lab = b.group.layers.find((l) => l.type === 'Text');
  if (lab && k !== 1) { const fr = lab.frame, nw = fr.width * k + 8; if (lab.style.lineHeight) lab.style.lineHeight = lab.style.lineHeight * k; lab.style.fontSize = lab.style.fontSize * k; lab.style.alignment = 'center'; lab.fixedWidth = true; lab.frame = new Rectangle(fr.x - (nw - fr.width) / 2, fr.y - fr.height * (k - 1) / 2, nw, fr.height * k); }
  return H;
}
// k is how much the text has grown; fk is how much the floors and steps have grown with it. The rule is 1
// (S-11 as ruled on 26 December 2026); k is drawn beside it to show why.
function rHeaderGrown(g, p, m, x, y, w, k, fk, f) {
  const R = REL(), G = R.group[0] * fk, I = R.item[0] * fk, B = R.bound[0] * fk;
  grown(text(g, 'Orders', TYm(m) + 'heading', new Rectangle(x, y, w, 30), { name: 'View title', color: inkR(p, m) }), k);
  grown(cpt(g, '128 this week', m, x, y + 30 * k + B, w, { name: 'View note', color: mutR(p, m) }), k);
  const th = 30 * k + B + 18 * k, ay = y + th + G; if (f) measureV(f, p, m, x + w + 18, y + th, G, 'group ' + G);
  if (k === 1) { const wide = (v, t) => { const b = button(g, p, m, v, 'default', 0, y, t, null, { h: BH(), padX: SPF().textEdge }), bw = b.w; b.group.remove(); return bw; }, w1 = wide('primary', 'New order');
    grownButton(g, p, m, 'primary', x, ay, null, 'New order', 1, 'Primary'); grownButton(g, p, m, 'neutral', x + w1 + I, ay, null, 'Export', 1, 'Secondary'); return th + G + BH(); }
  const H = grownButton(g, p, m, 'primary', x, ay, w, 'New order', k, 'Primary'); grownButton(g, p, m, 'neutral', x, ay + H + I, w, 'Export', k, 'Secondary');
  if (f) measureV(f, p, m, x + w + 18, ay + H, I, 'item ' + I); return th + G + 2 * H + I;
}
function rTileGrown(g, p, m, x, y, w, k, fk, f) {
  const F = SPF(), N = F.nest * fk, T = F.textEdge * fk, B = REL().bound[1] * fk, inner = 2 * T - 8 * fk + 18 * k + B + 30 * k, h = inner + 2 * N;
  resinPanel(g, p, m, x, y, w, h, 'Tile / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, inner, 'Tile / Haze', IR());
  grown(cpt(g, 'Revenue', m, x + N + T, y + N + T - 4 * fk, w - 2 * N - 2 * T, { name: 'Tile title', color: mutR(p, m), weight: 650 }), k);
  grown(text(g, '£48.2k', TYm(m) + 'heading', new Rectangle(x + N + T, y + N + T - 4 * fk + 18 * k + B, w - 2 * N - 2 * T, 30), { name: 'Tile value', color: inkR(p, m) }), k);
  if (f) { measureV(f, p, m, x + w + 18, y + N + T - 4 * fk + 18 * k, B, 'bound ' + B); measureH(f, p, m, x + N, y + h + 14, T, 'text edge ' + T); }
  return h;
}
function grownPage(page) {
  const p = 'prism', CW = 380, TW = RS.column, X0 = 380, GAP = 150, K = 2, W = X0 + 3 * (CW + GAP) + 20;
  const kinds = Array.of(Array.of(1, 1, 'text at its own size'), Array.of(K, K, 'twice · not the rule: the floors and the steps growing with the text'), Array.of(K, 1, 'twice · the rule: the floors and the steps stay'));
  const scratch = new Group({ name: 'Measure', parent: page }); let h1 = 0, h2 = 0;
  DENSITIES.forEach((d) => { DENS = d; h1 = Math.max(h1, rHeaderGrown(new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, CW, K, K)); h2 = Math.max(h2, rTileGrown(new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, TW, K, K)); });
  DENS = 'comfortable'; scratch.remove();
  const Y1 = 200, Y2 = Y1 + h1 + 110, H = Y2 + h2 + 90;
  DENSITIES.forEach((d, di) => MODES.forEach((m, mi) => {
    DENS = d; const TY = TYm(m), ink = inkR(p, m), mu = mutR(p, m), f = frame(page, 'When text grows / ' + cap(d) + ' / ' + cap(m), mi * (W + 120), di * (H + 120), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'When text grows · ' + d, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'Text grows with the person’s setting: headings stop at twice their size and the rest grows as far as they set (ruled 23 December 2026). The floors and the steps stay as they are (S-11, as ruled on 26 December 2026). Space is not text, and in the smallest column doubled spacing leaves the text too little room. The middle drawing shows the floors and the steps growing with the text, which is not the rule, to compare. A component’s minimum is counted with its text, so it takes its narrower arrangement sooner and grows taller instead of being cut.', TY + 'caption', new Rectangle(32, 62, W - 64, 80), { name: 'Caption', color: ink });
    Array.of(Array.of('A view’s header', 'In ' + CW + 'pt. At its own size the actions sit side by side under the title. At twice the size they no longer fit side by side, so they stack, as they would in half the room. In the middle drawing the group step and the item step double with the floors; by the rule they stay.', Y1, (g, x, k, fk) => rHeaderGrown(g, p, m, x, Y1, CW, k, fk, f), CW),
      Array.of('A tile', 'In ' + TW + 'pt, the smallest column. The panel grows taller with its text. With the floors growing, its text edge and its nest floor double' + (d === 'comfortable' ? ', and the figure no longer fits on one line.' : '; the figure still fits, with ' + (TW - 4 * SPF().nest - 4 * SPF().textEdge) + 'pt left for it.') + ' By the rule they stay.', Y2, (g, x, k, fk) => rTileGrown(g, p, m, x, Y2, TW, k, fk, f), TW)).forEach((r) => {
      text(f, r[0], TY + 'label', new Rectangle(32, r[2] + 4, X0 - 72, 21), { name: 'Component', color: ink, weight: 700 });
      text(f, r[1], TY + 'caption', new Rectangle(32, r[2] + 30, X0 - 72, 140), { name: 'Note', color: mu });
      kinds.forEach((kd, i) => { const x = X0 + i * (CW + GAP), g = new Group({ name: 'Comp / ' + r[0] + ' / ' + kd[0] + 'x / floors ' + kd[1] + 'x', parent: f });
        cpt(f, kd[2], m, x - 8, r[2] - 36, CW + 100, { name: 'Width', color: mu, weight: 600 });
        const h = r[3](g, x, kd[0], kd[1]); givenR(f, p, m, x, r[2], r[4], h); g.adjustToFit(); });
    });
  }));
  DENS = 'comfortable'; LOG.steps.push('grown');
}

// ------------------------------------------------------------------ the run
function pageRelation(doc, page) { page.name = 'Spacing by relationship'; relationPage(page); }
function pageRoom(doc, page) { page.name = 'Room'; roomPage(page); }
function pageArrange(doc, page) { page.name = 'Arrangements'; arrangePage(page); }
function pageMoreArrange(doc, page) { page.name = 'More arrangements'; morePage(page); }
function pageTextGrows(doc, page) { page.name = 'When text grows'; grownPage(page); }
const RESPONSIVE = { relation: pageRelation, room: pageRoom, arrange: pageArrange, more: pageMoreArrange, grown: pageTextGrows };

const DOCS = Array.of(
  { file: '01 Foundations', pages: Array.of('palettes', 'type', 'materials', 'studies', 'scenes', 'elevation', 'nesting', 'combinations', 'overlays') },
  { file: '02 Guides', pages: Array.of('spacing', 'relation', 'room', 'arrange', 'more', 'grown', 'states', 'surfaces', 'atmosphere') },
  { file: '03 Motion', pages: Array.of('motion') },
  { file: '04 Actions and inputs', pages: Array.of('components', 'actions', 'inputs', 'ap:actions,inputs') },
  { file: '05 Navigation, overlays and feedback', pages: Array.of('cat:navigation', 'cat:overlays', 'cat:feedback', 'ap:navigation,overlays,feedback') },
  { file: '06 Data display and typography', pages: Array.of('cat:data-display', 'cat:typography', 'ap:data-display,typography') },
  { file: '07 Layout and utility', pages: Array.of('cat:layout', 'cat:utility', 'ap:layout,utility') },
  { file: '08 Charts', pages: Array.of('cat:charts', 'ap:charts') },
  { file: '09 Media and commerce', pages: Array.of('cat:media', 'cat:commerce', 'ap:media,commerce') },
  { file: '10 Blocks and screens', pages: Array.of('cat:blocks', 'cat:screens', 'ap:blocks,screens') });
function buildDocPages(doc, D) {
  let first = true; const next = () => { if (first) { first = false; return doc.selectedPage; } return new sketch.Page({ parent: doc }); };
  D.pages.forEach((k) => {
    if (k.indexOf('cat:') === 0) { const key = k.slice(4), C = BATCH_CATS().filter((c) => c.key === key)[0]; if (!C) throw new Error('no category ' + key); pageBatch3(doc, next(), C); LOG.steps.push(key); return; }
    if (k.indexOf('ap:') === 0) { const keys = k.slice(3).split(','), pg = next(); pageAllPalettes(doc, pg, keys); pg.name = 'All palettes / ' + keys.map((q) => (q === 'actions' ? 'Actions' : q === 'inputs' ? 'Inputs' : BATCH_CATS().filter((c) => c.key === q)[0].title)).join(', '); LOG.steps.push('all palettes ' + keys.join(',')); return; }
    if (k === 'palettes') pagePalettes(doc, next());
    else if (k === 'type') pageTypography(doc, next());
    else if (k === 'materials') pageMaterials(doc, next());
    else if (k === 'studies') pageStudies(doc, next());
    else if (k === 'scenes') { const sc = next(); pageScenes(doc, sc); let hy = Object.keys(SEED.palettes).length * (500 + 80); Object.keys(SEED.palettes).forEach((p) => { hy += sceneHazeOverResin(sc, p, 0, hy) + 80; }); }
    else if (k === 'elevation') pageElevation(doc, next());
    else if (k === 'nesting') { const nest = next(); pageNesting(doc, nest); formsBoards(nest, 'prism', 3 * (420 + 80) + 2 * (160 + 60)); }
    else if (k === 'combinations') pageCombinations(doc, next());
    else if (k === 'overlays') pageOverlays(doc, next());
    else if (k === 'spacing') pageSpacing(doc, next());
    else if (RESPONSIVE[k]) RESPONSIVE[k](doc, next());
    else if (k === 'states') pageStates(doc, next());
    else if (k === 'surfaces') pageSurfaces(doc, next());
    else if (k === 'atmosphere') pageAtmosphereGuide(doc, next());
    else if (k === 'motion') pageMotionStudies(doc, next());
    else if (k === 'components') pageComponents(doc, next());
    else if (k === 'actions') pageActions(doc, next());
    else if (k === 'inputs') pageInputs(doc, next());
    else throw new Error('no page ' + k);
    LOG.steps.push(k);
  });
}
let ONLY = '';
function onRun(context) {
  try {
    const script = String(context.scriptPath);
    ROOT = script.replace(/\/PrismataBaseline\.sketchplugin\/.*$/, '');
    const ONLYP = ROOT + '/build-only.txt';
    ONLY = NSFileManager.defaultManager().fileExistsAtPath(ONLYP) ? String(read(ONLYP)).trim() : ''; // a quick build of named parts into a scratch file, for looking at work in progress
    const DOCP = ROOT + '/build-doc.txt', DOCID = NSFileManager.defaultManager().fileExistsAtPath(DOCP) ? String(read(DOCP)).trim() : '', DOC = DOCID ? DOCS.filter((d) => d.file === DOCID)[0] : null;
    if (DOCID && !DOC) throw new Error('no document ' + DOCID);
    if (DOC) { RETIRED.on = true; ONLY = ''; LOG.doc = DOC.file; }
    const OUT = DOC ? ROOT + '/' + BASELINE_FOLDER + '/' + DOC.file + '.sketch' : ROOT + (ONLY ? '/quick-build.sketch' : '/prismata-baseline.sketch');
    const LOGP = ROOT + '/build-log.json';
    SEED = JSON.parse(read(ROOT + '/record/seed.json'));
    RS = JSON.parse(read(ROOT + '/record/spacing.json')); // RS-1: the steps and the rooms
    ICONSET = JSON.parse(read(ROOT + '/' + SEED.icon.set)); // IC-1: the icons
    if ((DOC && DOC.pages.indexOf('atmosphere') !== -1) || ONLY.split(',').indexOf('atmosphere') !== -1) ATMD = JSON.parse(read(ROOT + '/atmosphere-derived.json')); // R-54: the guide page's palettes
    LOG.core = SEED.core;
    framework('CoreText');
    LOG.font = String(CTFontManagerRegisterFontsForURL(NSURL.fileURLWithPath(FONT_FILE), 1, null));
    GRAIN = NSImage.alloc().initWithContentsOfFile(ROOT + '/assets/grain.png');
    if (!GRAIN) LOG.warnings.push('grain.png missing: run tools/raster-grain.cjs');

    Document.getDocuments().forEach((d) => { if (d.path && String(d.path) === OUT) { d.close(); LOG.steps.push('closed earlier copy'); } });
    const doc = new Document();
    buildSwatches(doc);
    buildTextStyles(doc);
    buildLayerStyles(doc);
    if (DOC) buildDocPages(doc, DOC);
    else if (ONLY) {
      LOG.only = ONLY; const keys = ONLY.split(',');
      B3_CATS.forEach((C) => { if (keys.indexOf(C.key) !== -1) pageBatch3(doc, new sketch.Page({ parent: doc }), C); });
      if (keys.indexOf('palettes') !== -1) pageAllPalettes(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('motion') !== -1) pageMotionBatch3(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('study') !== -1) pageMotionStudyOnly(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('darkedge') !== -1) pageDarkEdge(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('spacing') !== -1) pageSpacing(doc, new sketch.Page({ parent: doc }));
      Object.keys(RESPONSIVE).forEach((k) => { if (keys.indexOf(k) !== -1 || keys.indexOf('responsive') !== -1) RESPONSIVE[k](doc, new sketch.Page({ parent: doc })); });
      if (keys.indexOf('timing') !== -1) pageMotionTimingOnly(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('ruledmotion') !== -1) pageRuledMotion(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('inputs') !== -1) pageInputs(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('actions') !== -1) pageActions(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('pointer') !== -1) pagePointer(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('hovercontrast') !== -1) pageHoverContrast(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('batch3') !== -1) B3_CATS.forEach((C) => pageBatch3(doc, new sketch.Page({ parent: doc }), C));
      B4_CATS.forEach((C) => { if (keys.indexOf(C.key) !== -1 || keys.indexOf('batch4') !== -1) pageBatch3(doc, new sketch.Page({ parent: doc }), C); });
      B5_CATS.forEach((C) => { if (keys.indexOf(C.key) !== -1 || keys.indexOf('batch5') !== -1) pageBatch3(doc, new sketch.Page({ parent: doc }), C); });
      B6_CATS.forEach((C) => { if (keys.indexOf(C.key) !== -1 || keys.indexOf('batch6') !== -1) pageBatch3(doc, new sketch.Page({ parent: doc }), C); });
      if (keys.indexOf('surfaces') !== -1 || keys.indexOf('batch7') !== -1) pageSurfaces(doc, new sketch.Page({ parent: doc }));
      if (keys.indexOf('atmosphere') !== -1) pageAtmosphereGuide(doc, new sketch.Page({ parent: doc }));
    } else {
    const p1 = doc.selectedPage; pagePalettes(doc, p1); LOG.steps.push('palettes');
    pageTypography(doc, new sketch.Page({ parent: doc })); LOG.steps.push('typography');
    pageStudies(doc, new sketch.Page({ parent: doc })); LOG.steps.push('studies');
    const scenes = new sketch.Page({ parent: doc });
    pageScenes(doc, scenes); LOG.steps.push('scenes');
    // Haze over Resin for every palette, one row each, below the hierarchy scenes.
    let hy = Object.keys(SEED.palettes).length * (500 + 80);
    Object.keys(SEED.palettes).forEach((p) => { hy += sceneHazeOverResin(scenes, p, 0, hy) + 80; });
    LOG.steps.push('scene haze over resin ' + Object.keys(SEED.palettes).length * 2);
    pageComponents(doc, new sketch.Page({ parent: doc })); LOG.steps.push('components');
    pageMotionStudies(doc, new sketch.Page({ parent: doc })); LOG.steps.push('motion studies');
    pageCombinations(doc, new sketch.Page({ parent: doc }));
    pageOverlays(doc, new sketch.Page({ parent: doc }));
    const nest = new sketch.Page({ parent: doc }); pageNesting(doc, nest);
    formsBoards(nest, 'prism', 3 * (420 + 80) + 2 * (160 + 60));
    pageElevation(doc, new sketch.Page({ parent: doc }));
    pageDarkEdge(doc, new sketch.Page({ parent: doc }));
    pageSpacing(doc, new sketch.Page({ parent: doc }));
    pageStates(doc, new sketch.Page({ parent: doc }));
    pageActions(doc, new sketch.Page({ parent: doc }));
    pageInputs(doc, new sketch.Page({ parent: doc }));
    B3_CATS.forEach((C) => pageBatch3(doc, new sketch.Page({ parent: doc }), C));
    B4_CATS.forEach((C) => pageBatch3(doc, new sketch.Page({ parent: doc }), C));
    B5_CATS.forEach((C) => pageBatch3(doc, new sketch.Page({ parent: doc }), C));
    B6_CATS.forEach((C) => pageBatch3(doc, new sketch.Page({ parent: doc }), C));
    pageSurfaces(doc, new sketch.Page({ parent: doc })); LOG.steps.push('surfaces 23');
    pageAllPalettes(doc, new sketch.Page({ parent: doc }));
    pageMaterials(doc, new sketch.Page({ parent: doc })); LOG.steps.push('materials');
    }

    doc.save(OUT, {}, (err) => { LOG.saved = err ? String(err) : OUT; LOG.ok = !err; write(LOGP, JSON.stringify(LOG, null, 1)); });
    write(LOGP, JSON.stringify(LOG, null, 1));
  } catch (e) {
    LOG.error = String(e) + '\n' + (e.stack || '');
    write((ROOT || '/tmp') + '/build-log.json', JSON.stringify(LOG, null, 1));
  }
}
