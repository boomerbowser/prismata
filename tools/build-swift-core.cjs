/* Build the parts of the Swift package PrismataCore that tools/build-typed-exports.cjs does not:
 * the palettes as a table, the materials' paint, the motion recipes and presets, the geometry
 * and the component model. Everything is read from the published token files, so the package says
 * what they say. The types and the resolver are hand-written beside the output, in
 * packages/swift/Sources/PrismataCore/PrismataModel.swift and PrismataResolver.swift, and
 * tests/swift-core.test.mjs holds the resolver to tokens/conformance/.
 *
 *   node tools/build-swift-core.cjs
 */
const fs = require('node:fs');
const path = require('node:path');
const { swiftName, colour } = require('./build-typed-exports.cjs');

const ROOT = path.resolve(__dirname, '..');
const NPM = path.join(ROOT, 'packages/npm');
const OUT = path.join(ROOT, 'packages/swift/Sources/PrismataCore');
const read = (p) => JSON.parse(fs.readFileSync(path.join(NPM, 'tokens', p), 'utf8'));

/* ---------- Swift literals ---------- */
const num = (n) => { if (!Number.isFinite(n)) throw new Error(`swift-core: ${n} is not a number`); return Number.isInteger(n) ? `${n}` : String(n); };
const str = (s) => (s == null ? 'nil' : JSON.stringify(s));
const opt = (v, f = num) => (v == null ? 'nil' : f(v));
const list = (a, f = (x) => x) => `[${a.map(f).join(', ')}]`;
const dot = (s) => `.${swiftName(s)}`;
const rgb = (c) => { const v = typeof c === 'string' ? colour(c) : { r: c[0] / 255, g: c[1] / 255, b: c[2] / 255, a: c[3] ?? 1 }; return `PrismataColor(red: ${num(v.r)}, green: ${num(v.g)}, blue: ${num(v.b)}, alpha: ${num(v.a)})`; };
const args = (pairs) => pairs.filter(([, v]) => v !== undefined && v !== 'nil').map(([k, v]) => `${k}: ${v}`).join(', ');
/* One declaration a line, with its type written out: the compiler then infers nothing. */
const constant = (name, type, value, pad = '    ') => `${pad}public static let ${swiftName(name)}: ${type} = ${value}\n`;

/* ---------- palettes ---------- */
function palettes(flat) {
  const ids = Object.keys(flat.palettes), roles = Object.keys(flat.palettes[ids[0]].modes.light);
  for (const id of ids) for (const m of ['light', 'dark']) if (Object.keys(flat.palettes[id].modes[m]).join() !== roles.join()) throw new Error(`swift-core: ${id} ${m} has other roles`);
  let s = `/// The palettes.\npublic enum PrismataPalette: String, CaseIterable, Codable, Sendable {\n    case ${ids.map(swiftName).join(', ')}\n    public var name: String { switch self { ${ids.map((i) => `case ${dot(i)}: ${str(flat.palettes[i].name)}`).join('; ')} } }\n    public func roles(_ mode: PrismataMode) -> PrismataRoles { switch (self, mode) {\n`;
  for (const id of ids) for (const m of ['light', 'dark']) s += `        case (${dot(id)}, ${dot(m)}): PrismataPaletteTable.${id}${m[0].toUpperCase()}${m.slice(1)}\n`;
  s += `    } }\n}\n\n/// Every colour role of one palette in one mode.\npublic struct PrismataRoles: Hashable, Sendable {\n    public var ${roles.map(swiftName).join(', ')}: PrismataColor\n    public init(${roles.map((r) => `${swiftName(r)}: PrismataColor`).join(', ')}) {\n${roles.map((r) => `        self.${r} = ${swiftName(r)}`).join('\n')}\n    }\n}\n\nenum PrismataPaletteTable {\n`;
  for (const id of ids) for (const m of ['light', 'dark']) s += `    static let ${id}${m[0].toUpperCase()}${m.slice(1)}: PrismataRoles = PrismataRoles(${roles.map((r) => `${swiftName(r)}: ${rgb(flat.palettes[id].modes[m][r])}`).join(', ')})\n`;
  s += '}\n\n/// A signal\'s ink, surface, symbol and wording.\npublic enum PrismataSignal: String, CaseIterable, Sendable {\n';
  const signals = Object.keys(flat.status.light);
  s += `    case ${signals.map(swiftName).join(', ')}\n    public func pair(_ mode: PrismataMode) -> PrismataSignalPair { switch (self, mode) {\n`;
  for (const n of signals) for (const m of ['light', 'dark']) { const v = flat.status[m][n]; s += `        case (${dot(n)}, ${dot(m)}): PrismataSignalPair(ink: ${rgb(v.ink)}, surface: ${rgb(v.surface)}, symbol: ${str(v.symbol)}, label: ${str(v.label)})\n`; }
  return s + '    } }\n}\n';
}

/* ---------- materials ---------- */
const ink = (i) => `PrismataInkRecipe(${args([['role', str(i.role)], ['toward', str(i.toward)], ['amount', opt(i.amount)], ['alpha', opt(i.alpha)], ['strength', opt(i.strength)]])})`;
const layer = (l) => `PrismataLayerRecipe(${args([['inset', String(!!l.inner)], ['x', num(l.x || 0)], ['y', num(l.y || 0)], ['blur', num(l.blur || 0)], ['ink', ink(l.ink || l)]])})`;
const byMode = (v, type, f) => `PrismataByMode<${type}>(light: ${f(v.light)}, dark: ${f(v.dark)})`;
const layers = (v) => list(v || [], layer);
function materials(flat) {
  const bendRow = (r) => `PrismataBend(shortSide: ${num(r.shortSide)}, strength: ${num(r.strength)}, band: ${num(r.band)}, falloff: ${num(r.falloff)}, softness: ${num(r.softness)})`;
  const stop = (s) => `PrismataStop(at: ${num(Array.isArray(s) ? s[0] : s.at)}, alpha: ${num(Array.isArray(s) ? s[1] : s.alpha)})`;
  const inkStop = (s, at) => `PrismataInkStop(at: ${num(at ?? s.at)}, ink: ${ink(s)})`;
  const L = flat.light, C = flat.control, K = C.states, G = C.light;
  const grain = fs.readFileSync(path.join(ROOT, 'baseline/assets/grain.png')).toString('base64');
  const rule = (r) => (r ? `PrismataLayerRule(${args([['keep', r.keep ? list(r.keep, num) : undefined], ['yScale', opt(r.yScale)], ['blurScale', opt(r.blurScale)], ['alphaScale', r.alphaScale == null ? undefined : byMode(typeof r.alphaScale === 'object' ? r.alphaScale : { light: r.alphaScale, dark: r.alphaScale }, 'Double', num)]])})` : 'PrismataLayerRule()');
  const state = (S) => {
    const e = S.elevation || { base: 'float' }, add = e.add || [];
    const both = Array.isArray(add) ? { light: add, dark: add } : add;
    return `PrismataStateRecipe(${args([['base', dot(e.base)], ['outer', rule(e.outer)], ['inner', rule(e.inner)], ['add', byMode(both, '[PrismataLayerRecipe]', layers)], ['offset', num(S.translateY || 0)], ['lightOpacity', num(S.lightOpacity ?? 1)], ['padSqueeze', num(S.padSqueeze || 0)]])})`;
  };
  const P = K.loading.progress, R = C.darkProposals.ruled, H = K.hover;
  let s = '/// The paint of each material and of a control\'s states, in the record\'s own terms: palette\n/// roles, layers and mixes, resolved by `PrismataResolver`.\npublic enum PrismataPaint {\n';
  for (const m of ['resin', 'frost']) s += `    /// ${m === 'resin' ? 'Resin' : 'Frost'}'s edge bend by short side. Read it with \`PrismataBend.at(_:in:)\`.\n` + constant(`${m}Bend`, '[PrismataBend]', list(flat.material.bend[m].table, bendRow));
  s += '    /// Plastic\'s three lights, topmost first, over the canvas.\n' + constant('plasticLights', '[PrismataGroundLight]', list(L.plastic.lights, (l) => `PrismataGroundLight(role: ${dot(l.role.replace('atmosphere-', ''))}, x: ${num(l.at[0])}, y: ${num(l.at[1])}, reachX: ${num(l.reach[0])}, reachY: ${num(l.reach[1])}, stop: ${num(l.stop)})`));
  s += '    /// The atmosphere\'s scale, and the least share of its chroma a light keeps.\n' + constant('atmosphereFactor', 'Double', num(flat.atmosphere.coreFactor)) + constant('atmosphereFloor', 'Double', num(flat.atmosphere.floor));
  s += constant('resinSheenAngle', 'Double', num(L.resinSheen.angle)) + constant('resinSheenColour', 'PrismataColor', rgb(L.resinSheen.colour)) + constant('resinSheen', '[PrismataStop]', list(L.resinSheen.stops, stop));
  s += '    /// Resin\'s two inner lights: the lit edge at (x, y), the shaded one at (-x, -y).\n' + constant('resinInnerLight', 'PrismataInnerLight', `PrismataInnerLight(x: ${num(L.resinInnerLight.x)}, y: ${num(L.resinInnerLight.y)}, blur: ${num(L.resinInnerLight.blur)}, lit: ${num(L.resinInnerLight.lit)}, shade: ${num(L.resinInnerLight.shade)})`);
  const rim = /--pr-rim-width:(\d+)px/.exec(fs.readFileSync(path.join(NPM, 'assets/prismata.css'), 'utf8'));
  if (!rim) throw new Error('swift-core: prismata.css has no --pr-rim-width');
  const sigma = /const INNER_BLUR=2\*([\d.]+);/.exec(fs.readFileSync(path.join(NPM, 'assets/prismata.js'), 'utf8'));
  if (!sigma) throw new Error('swift-core: prismata.js has no INNER_BLUR');
  s += '    /// Sketch draws an inner layer\'s blur of 1 as this sigma. An outer layer\'s sigma is half its blur.\n' + constant('innerSigma', 'Double', sigma[1]);
  s += '    /// The rim is stroked inside the shape, over the inner layers.\n' + constant('rimWidth', 'Double', rim[1]);
  s += constant('elevation', '[PrismataElevation: PrismataByMode<[PrismataLayerRecipe]>]', `[${Object.entries(flat.elevation).map(([k, v]) => `${dot(k)}: ${byMode(v, '[PrismataLayerRecipe]', layers)}`).join(', ')}]`);
  for (const [n, S] of [['rest', {}], ['hover', H], ['pressed', K.pressed], ['loading', K.loading]]) s += constant(n, 'PrismataStateRecipe', state(S));
  s += constant('convexAngle', 'Double', num(H.convex.angle)) + constant('faceAngle', 'Double', num(H.face.angle));
  s += constant('convex', 'PrismataByMode<[PrismataInkStop]>', byMode(H.convex, '[PrismataInkStop]', (v) => list([inkStop(v.from, 0), inkStop(v.to, 1)])));
  s += constant('face', 'PrismataByMode<[PrismataInkStop]>', byMode(H.face, '[PrismataInkStop]', (v) => list(v.stops, (x) => inkStop(x))));
  s += constant('faceInner', 'PrismataByMode<[PrismataLayerRecipe]>', byMode(H.face, '[PrismataLayerRecipe]', (v) => layers(v.inner.map((l) => ({ ...l, inner: true })))));
  s += constant('disabledOpacity', 'Double', num(K.disabled.opacity)) + constant('selectedTint', 'PrismataByMode<PrismataInkRecipe>', byMode(C.selectedTint.alpha, 'PrismataInkRecipe', (a) => ink({ role: C.selectedTint.role, alpha: a })));
  s += '    /// The control\'s light: its sheen lies on a box `sheenSize` times the control\'s width.\n';
  s += constant('sheenAngle', 'Double', num(G.sheen.angle)) + constant('sheenSize', 'Double', num(G.sheen.size)) + constant('sheenRest', 'Double', num(G.sheen.restPosition)) + constant('sheenHover', 'Double', num(H.sheenPosition)) + constant('sheenColour', 'PrismataColor', rgb(G.sheen.colour)) + constant('sheen', '[PrismataStop]', list(G.sheen.stops, stop));
  s += constant('glowX', 'Double', num(G.glow.at[0])) + constant('glowY', 'Double', num(G.glow.at[1])) + constant('glowStop', 'Double', num(G.glow.stop)) + constant('tintAngle', 'Double', num(G.tint.angle)) + constant('tintClear', 'Double', num(G.tint.stops.find((x) => !x[1])[0]));
  s += '    /// The dark mode\'s rulings (R-44): neutral palettes\' boost, the lift under quiet and danger, the red rim.\n';
  s += constant('neutralPalettes', '[PrismataPalette]', list(R.q9.palettes, dot)) + constant('neutralStates', '[String]', list(R.q9.buttonStates, str)) + constant('neutralBoost', 'Double', num(R.q9.boost)) + constant('neutralChroma', 'Double', num(C.darkProposals.q9.neutralRule.chromaMax));
  s += constant('darkLift', 'PrismataColor', rgb([...R.q10.lift.rgb, R.q10.lift.alpha])) + constant('darkLiftVariants', '[String]', list(R.q10.variants, str)) + constant('darkInnerLight', 'PrismataInkRecipe', ink(R.q11.lit));
  { // HP-1: a hovered primary or secondary pad, mixed toward black in the modes the record names
    const HC = flat.pointerStates.contrast, hoverInk = (role) => byMode(Object.fromEntries(['light', 'dark'].map((m) => [m, HC.modes.includes(m) ? { role, toward: 'black', amount: HC.amount } : { role }])), 'PrismataInkRecipe', ink);
    s += '    /// A hovered primary or secondary pad (HP-1): its role mixed toward black in light mode, so the label over hover\'s lights reads at 4.5:1. A finished checkout step\'s words take `hoverPrimary`.\n';
    s += HC.pads.map((role) => constant('hover' + role[0].toUpperCase() + role.slice(1), 'PrismataByMode<PrismataInkRecipe>', hoverInk(role))).join('') + constant('railEntryInset', 'Double', num(flat.pointerStates.rail.inset));
  }
  s += constant('skeletonBone', 'PrismataByMode<PrismataInkRecipe>', byMode(C.skeleton.bone, 'PrismataInkRecipe', ink)) + constant('skeletonGlint', 'PrismataByMode<[PrismataInkStop]>', byMode(C.skeleton.glint, '[PrismataInkStop]', (v) => list(v.stops, ([at, role, alpha]) => inkStop({ role, alpha }, at)))) + constant('skeletonGlintWidth', 'Double', num(C.skeleton.glint.width));
  s += '    /// The loading ring: its arc starts at three o\'clock.\n' + constant('ringSize', 'Double', num(P.size)) + constant('ringStroke', 'Double', num(P.stroke)) + constant('ringGap', 'Double', num(P.gap)) + constant('ringArc', '[PrismataInkStop]', list(P.arc, ([at, role, alpha]) => inkStop({ role, alpha }, at))) + constant('ringTrack', 'PrismataInkRecipe', ink({ role: P.track.role })) + constant('ringInkOn', '[String: String]', `[${Object.entries(P.inkOn).map(([k, v]) => `${str(k)}: ${str(v)}`).join(', ')}]`) + constant('ringInkTrackAlpha', 'Double', num(P.inkTrackAlpha)) + constant('ringStillDegrees', 'Double', num(P.frames[0]));
  const { weights } = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/seed.json'), 'utf8')).typography;
  s += '    /// Manrope\'s weights: running text, labels and headings.\n' + constant('bodyWeight', 'Double', num(weights.body)) + constant('labelWeight', 'Double', num(weights.label)) + constant('headingWeight', 'Double', num(weights.heading));
  s += '    /// Frost\'s grain: a PNG tile that repeats every `grainTile` points.\n' + constant('grainTile', 'Double', num(L.frostGrain.tile)) + constant('grainPNG', 'String', str(grain));
  return s + '}\n';
}

/* ---------- motion ---------- */
const measure = (m) => (m.unit === '%' ? `.fraction(${num(m.value / 100)})` : m.unit === 'pt' ? `.pt(${num(m.value)})` : (() => { throw new Error(`swift-core: unit ${m.unit}`); })());
function transform(t) {
  switch (t.fn) {
    case 'translate': return `.translate(${dot(t.axis)}, ${measure(t.distance)})`;
    case 'scale': return t.by == null ? `.stretch(x: ${num(t.x)}, y: ${num(t.y)})` : `.scale(${num(t.by)})`;
    case 'stretch': return `.stretch(x: ${num(t.x)}, y: ${num(t.y ?? 1 / t.x)})`;
    case 'rotate': return `.rotate(${dot(t.axis ?? 'z')}, degrees: ${num(t.deg)})`;
    case 'skew': return `.skew(${dot(t.axis ?? 'x')}, degrees: ${num(t.deg)})`;
    case 'perspective': return `.perspective(${measure(t.distance)})`;
    default: throw new Error(`swift-core: transform ${JSON.stringify(t)}`);
  }
}
function clip(c) {
  const at = c.at && `x: ${measure(c.at.x)}, y: ${measure(c.at.y)}`, zero = { value: 0, unit: 'pt' };
  if (c.shape === 'circle') return `.circle(radius: ${measure(c.radius)}, ${at})`;
  if (c.shape === 'ellipse') return `.ellipse(radiusX: ${measure(c.rx)}, radiusY: ${measure(c.ry)}, ${at})`;
  if (c.shape === 'inset') return `.inset(top: ${measure(c.top)}, right: ${measure(c.right)}, bottom: ${measure(c.bottom)}, left: ${measure(c.left)}, corner: ${measure(c.round ?? zero)})`;
  throw new Error(`swift-core: clip ${c.shape}`);
}
const KNOWN = new Set(['offset', 'transform', 'clip', 'opacity', 'width', 'backgroundPosition', '--pr-loading-slot', '--pr-flow-reach', 'reveal', 'grow']);
function frame(f) {
  for (const k of Object.keys(f)) if (!KNOWN.has(k)) throw new Error(`swift-core: frame property ${k}`);
  const reach = f['--pr-flow-reach'];
  return `PrismataFrame(${args([['offset', num(f.offset)], ['transform', f.transform ? list(f.transform, transform) : undefined], ['clip', f.clip ? clip(f.clip) : undefined], ['opacity', opt(f.opacity)], ['width', f.width ? measure(f.width) : undefined], ['sweep', f.backgroundPosition ? measure(f.backgroundPosition.x) : undefined], ['slot', f['--pr-loading-slot'] ? measure(f['--pr-loading-slot']) : undefined], ['flowReach', reach ? num(reach.value / 100) : undefined], ['reveal', f.reveal == null ? undefined : num(f.reveal)], ['grow', f.grow == null ? undefined : num(f.grow)]])})`;
}
const spring = (s) => `PrismataSpring(response: ${num(s.platform.swiftUI.response)}, dampingFraction: ${num(s.platform.swiftUI.dampingFraction)}, stiffness: ${num(s.stiffness)}, damping: ${num(s.damping)}, mass: ${num(s.mass)})`;
function motion() {
  const { recipes } = read('motion-recipes.json'), { presets } = read('presets.json');
  const recipe = (r) => {
    const T = r.tracks || {};
    return `PrismataRecipe(${args([['id', str(r.id)], ['category', str(r.category)], ['duration', num(r.duration)], ['frames', list(r.frames, frame)], ['spring', r.spring ? spring(r.spring) : undefined], ['reduced', str(r.reduced)], ['material', str(r.material)], ['signature', str(r.signature)], ['timing', dot(r.timing)],
      ['bend', T.bend ? list(T.bend, (b) => `PrismataBendTrack(${dot(b.state)}, ${num(b.amount)})`) : undefined], ['tint', T.tint ? list(T.tint, num) : undefined], ['depth', T.depth ? list(T.depth, (d) => str(d ?? 'rest')) : undefined], ['groove', str(T.groove)],
      ['loops', r.loop ? 'true' : undefined], ['neverOvershoots', r.overshoot === 'never' ? 'true' : undefined], ['stagger', r.stagger ? `PrismataStagger(step: ${num(r.stagger.step)}, maxMarks: ${num(r.stagger.maxMarks)})` : undefined], ['arrival', r.arrival ? str(r.arrival) : undefined],
      ['leavingDurationRatio', r.leaving ? num(r.leaving.durationRatio) : undefined], ['criticalSpring', r.springCritical ? spring(r.springCritical) : undefined],
      ['parts', r.parts ? list(r.parts, (p) => `PrismataMotionPart(part: ${str(p.part)}, delay: ${num(p.delay)}, duration: ${num(p.duration)}, easing: ${dot(p.easing)})`) : undefined]])})`;
  };
  let s = '/// Every motion recipe, by name, with its keyframes as numbers.\npublic enum PrismataMotion {\n';
  for (const r of recipes) s += constant(r.id, 'PrismataRecipe', recipe(r));
  s += constant('all', '[PrismataRecipe]', list(recipes, (r) => swiftName(r.id)));
  /* The native recipes (R-71, tokens/native-recipes.json): the ones with frames. keyboard-track follows the
     system's keyboard and has nothing to play. */
  const native = read('native-recipes.json').recipes.filter((r) => r.frames.length);
  s += '    /// The native recipes (R-71): sheets, swipes, a pull to refresh, focus at room distance, a preview, a strip growing to full view.\n';
  for (const r of native) s += constant(r.id, 'PrismataRecipe', recipe(r));
  s += constant('native', '[PrismataRecipe]', list(native, (r) => swiftName(r.id)));
  s += '    /// The arrival and departure of an overlay, and a dismissal.\n';
  for (const [id, p] of Object.entries(presets)) s += constant(`${id}-preset`, 'PrismataPreset', `PrismataPreset(id: ${str(id)}, duration: ${num(p.duration)}, easing: ${dot(p.easing.token)}, spring: ${spring(p.spring)}, variants: ${list(p.variants, (v) => `PrismataPresetVariant(${args([['from', v.when.from ? dot(v.when.from) : undefined], ['softFlow', v.when.softFlow == null ? undefined : String(v.when.softFlow)], ['anchored', v.when.anchored == null ? undefined : String(v.when.anchored)], ['frames', list(v.frames, frame)]])})`)})`);
  return { text: s + '}\n', ids: new Set(recipes.map((r) => r.id)), presets: new Set(Object.keys(presets)) };
}

/* ---------- the component model ---------- */
function geometry() {
  const { paths } = read('geometry.json');
  let s = '/// The sizes the component model names, each documented with its path in the model.\npublic enum PrismataGeometry {\n';
  const names = {};
  for (const [p, g] of Object.entries(paths)) {
    const name = names[p] = swiftName(p.replace(/^batch3\.geometry\.|^spacingProposal\.densities\./, ''));
    const v = g.value, doc = `    /// \`${p}\`${g.unit ? `, ${g.unit}` : ''}.\n`;
    if (typeof v === 'number') s += doc + constant(name, 'Double', num(v));
    else if (typeof v === 'string') s += doc + constant(name, 'String', str(v));
    else if (Object.values(v).every((x) => x === null || typeof x === 'string')) s += doc + constant(name, '[String: String]', `[${Object.entries(v).filter(([, x]) => x).map(([k, x]) => `${str(k)}: ${str(x)}`).join(', ')}]`);
    // the field rim's own values are Prismata.floors.fieldRim; here, which entries take it
    else if (Array.isArray(v.ids)) s += doc + constant(`${name}Entries`, 'Set<String>', list(v.ids, str));
    else throw new Error(`swift-core: geometry ${p}`);
  }
  return s + '}\n';
}
function model(motionIds, presetIds) {
  const index = read('components/index.json');
  let s = '/// Prismata\'s component model: each component\'s parts, states and motion. A part, state or recipe\n/// that core renames stops compiling where a library uses it.\npublic enum PrismataModel {\n';
  const all = [];
  for (const { file } of index.categories) {
    const comps = read(`components/${file}`).components;
    for (const c of Array.isArray(comps) ? comps : Object.values(comps)) {
      all.push(c.id);
      const flat = [], walk = (parts, where) => parts.forEach((p) => { flat.push({ p, path: [...where, p.name] }); if (p.parts) walk(p.parts, [...where, p.name]); });
      walk(c.parts, []);
      const cases = new Map(); // two parts may share a path (a list's rows): they are one case
      for (const { path: w } of flat) { const raw = w.join('/'); if (!cases.has(raw)) { let n = swiftName(w.join(' ').replace(/^[A-Z]+(?![a-z])|^[A-Z]/, (m) => m.toLowerCase())); while ([...cases.values()].includes(n)) n = n.replace(/`/g, '') + '_'; cases.set(raw, n); } }
      const pad = '        ';
      s += `    /// ${c.name}.\n    public enum ${swiftName(c.id)}: PrismataComponent {\n${constant('id', 'String', str(c.id), pad)}${constant('name', 'String', str(c.name), pad)}${constant('category', 'String', str(c.category), pad)}${constant('role', 'PrismataRole', dot(c.role), pad)}${constant('direction', 'PrismataDirection', dot(c.layout.direction), pad)}${constant('sizing', 'PrismataSizing', `PrismataSizing(${args([['kind', dot(c.sizing.kind)], ['below', c.sizing.below ? dot(c.sizing.below) : undefined], ['between', c.sizing.between ? dot(c.sizing.between) : undefined], ['min', str(c.sizing.min)], ['max', str(c.sizing.max)], ['exception', str(c.sizing.exception)], ['placement', str(c.sizing.placement)]])})`, pad)}${constant('grows', '[PrismataGrowth]', list(c.grows || [], (g) => `PrismataGrowth(${args([['state', str(g.state)], ['pattern', str(g.pattern)], ['subElement', str(g.subElement)], ['axis', str(g.axis)], ['side', str(g.side)], ['size', str(g.size)], ['gap', str(g.gap)], ['enter', str(g.enter)], ['exit', str(g.exit)], ['holdMs', g.hold === undefined ? undefined : String(g.hold)], ['label', str(g.label)]])})`), pad)}`;
      if (c.follows) s += constant('follows', 'PrismataFollow?', `PrismataFollow(${args([['input', str(c.follows.input)], ['from', str(c.follows.from)], ['to', str(c.follows.to)], ['fromHeight', String(c.follows.fromHeight)], ['toHeight', String(c.follows.toHeight)], ['distance', String(c.follows.distance)], ['fromTitle', c.follows.fromTitle ? str(c.follows.fromTitle) : 'nil'], ['toTitle', c.follows.toTitle ? str(c.follows.toTitle) : 'nil'], ['says', str(c.follows.says)], ['reduced', str(c.follows.reduced)], ['title', str(c.follows.title)]])})`, pad);
      s += `${pad}public enum Part: ${cases.size ? 'String, ' : ''}CaseIterable, Sendable { ${[...cases].map(([raw, n]) => `case ${n} = ${str(raw)}`).join('; ')} }\n`;
      const states = Object.entries(c.states);
      s += `${pad}public enum State: String, CaseIterable, Sendable { ${states.map(([k]) => `case ${swiftName(k)} = ${str(k)}`).join('; ')} }\n`;
      s += constant('parts', '[PrismataPart]', list(flat, ({ p, path: w }) => `PrismataPart(${args([['path', str(w.join('/'))], ['kind', str(p.kind)], ['pattern', str(p.pattern)], ['variant', str(p.variant)], ['component', str(p.component)], ['type', str(p.type)], ['surface', str(p.surface)], ['level', str(p.level)], ['form', str(p.form)], ['role', p.role ? dot(p.role) : undefined], ['repeats', opt(p.repeats)], ['when', p.when ? list(p.when, str) : undefined], ['geometry', p.geometry && Object.keys(p.geometry).length ? `[${Object.entries(p.geometry).map(([k, v]) => `${str(k)}: ${str(v)}`).join(', ')}]` : undefined], ['layout', p.layout && Object.keys(p.layout).length ? `[${Object.entries(p.layout).map(([k, v]) => { if (typeof v !== 'number') throw new Error(`swift-core: ${c.id} ${w.join('/')} layout ${k} is not a number`); return `${str(k)}: ${v}`; }).join(', ')}]` : undefined]])})`), pad);
      s += constant('states', '[PrismataState]', list(states, ([k, v]) => `PrismataState(${args([['name', str(k)], ['family', dot(v.family)], ['changes', v.parts ? list(Object.entries(v.parts), ([n, x]) => `PrismataPartChange(${args([['part', str(n)], ['family', x.family ? dot(x.family) : undefined], ['signal', x.signal ? dot(x.signal) : undefined], ['selected', x.tint === 'selected' ? 'true' : undefined], ['hidden', x.hidden ? 'true' : undefined], ['appears', x.appears ? 'true' : undefined], ['at', str(x.at)]])})`) : undefined]])})`), pad);
      for (const m of c.motion) if (!motionIds.has(m) && !presetIds.has(m)) throw new Error(`swift-core: ${c.id} names the motion ${m}, which core does not publish`);
      s += constant('motion', '[PrismataRecipe]', list(c.motion.filter((m) => motionIds.has(m)), (m) => `PrismataMotion.${swiftName(m)}`), pad);
      s += constant('presets', '[PrismataPreset]', list(c.motion.filter((m) => !motionIds.has(m)), (m) => `PrismataMotion.${swiftName(`${m}-preset`)}`), pad) + '    }\n';
    }
  }
  s += constant('all', '[any PrismataComponent.Type]', list(all, (id) => `${swiftName(id)}.self`));
  return s + '}\n';
}

function build() {
  const version = JSON.parse(fs.readFileSync(path.join(NPM, 'package.json'), 'utf8')).version;
  const flat = read('prismata.json'), m = motion();
  const banner = (from) => `// Prismata ${version}. Generated by tools/build-swift-core.cjs from ${from}. Do not edit.\n\n`;
  return {
    'PrismataPalettes.swift': banner('tokens/prismata.json') + palettes(flat),
    'PrismataPaint.swift': banner('tokens/prismata.json, assets/prismata.css (the rim), baseline/record/seed.json (the type weights) and assets/grain.svg') + materials(flat),
    'PrismataMotion.swift': banner('tokens/motion-recipes.json and tokens/presets.json') + m.text,
    'PrismataComponents.swift': banner('tokens/components/ and tokens/geometry.json') + geometry() + '\n' + model(m.ids, m.presets),
  };
}

if (require.main === module) {
  const files = build();
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), text);
  console.log(`Wrote packages/swift/Sources/PrismataCore: ${Object.keys(files).join(', ')}.`);
}
module.exports = { build };
