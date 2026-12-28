/* Build the typed exports for Swift and Rust (N-1, proposals/2026-12-21-native-export-request.md).
 *
 * exports/prismata-tokens.{ts,swift,kt} carry every value as a string such as "40px", so a native
 * library parses CSS to use them. This writes the same values typed, with their units:
 *
 *   packages/swift/                       the Swift package PrismataCore (Q-2 A): Package.swift and
 *                                         Sources/PrismataCore/, released by tag to the release-only
 *                                         repository Meridian creates (Q-3 A)
 *   packages/kotlin/                      the Kotlin package prismata-core (Maven group
 *                                         io.github.boomerbowser): Prismata.kt and PrismataTypes.kt,
 *                                         plain Kotlin with no Android or Compose dependency
 *   packages/npm/exports/prismata-tokens.rs  one Rust module, for Prismata Rust's adapter
 *   packages/npm/exports/prismata-typed.ts   the same in TypeScript, as numbers (@prismata/core/typed),
 *                                         for Prismata React Native (X-1) and any library that draws
 *                                         without CSS
 *
 * What is typed: every token of tokens/prismata.tokens.json (palette roles per palette and mode,
 * materials, motion, elevation, typography, spacing, feedback, breakpoints, ranges), with aliases
 * resolved; the spacing floors and the button's light (its sheen as drawn) of tokens/prismata.json;
 * and the resolved states of
 * tokens/states.json, per palette, mode and state, with each shadow split into layers. A colour is
 * sRGB, encoded, each channel 0 to 1; a length is in pt (1pt = 1 CSS px); a duration is in ms; a
 * letter-spacing is in em, a multiple of the type size; a
 * shadow is its layers in paint order, an elevation layer naming the palette role it is inked with.
 * The CSS gradients in states.json (a convex face, a skeleton glint, a ring's arc) are not values
 * and stay in that file. Deterministic: same tokens, same bytes.
 *
 *   node tools/build-typed-exports.cjs
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const NPM = path.join(ROOT, 'packages/npm');
const SWIFT = path.join(ROOT, 'packages/swift');
const RUST_OUT = path.join(NPM, 'exports/prismata-tokens.rs');
const TS_OUT = path.join(NPM, 'exports/prismata-typed.ts');
const KOTLIN = path.join(ROOT, 'packages/kotlin/src/main/kotlin/prismata/core');

/* ---------- reading values ---------- */

function colour(text) {
  const s = String(text).trim();
  if (s === 'transparent') return { t: 'color', r: 0, g: 0, b: 0, a: 0 };
  let m = /^#([0-9a-f]{3,8})$/i.exec(s);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) throw new Error(`typed-exports: cannot read the colour ${s}`);
    const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
    return { t: 'color', r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 };
  }
  m = /^rgba?\(([^)]+)\)$/.exec(s);
  if (m) {
    const c = m[1].split(',').map((v) => Number(v.trim()));
    return { t: 'color', r: c[0] / 255, g: c[1] / 255, b: c[2] / 255, a: c.length > 3 ? c[3] : 1 };
  }
  return null;
}
const isColour = (v) => typeof v === 'string' && colour(v) !== null;

function length(v) {
  if (typeof v === 'number') return { t: 'length', pt: v };
  const m = /^(-?[\d.]+)(px)?$/.exec(String(v).trim());
  if (!m) throw new Error(`typed-exports: cannot read the length ${v}`);
  return { t: 'length', pt: Number(m[1]) };
}

/* Letter-spacing is relative to the type size: em, where a bare 0 is 0em. */
function em(v) {
  const m = /^(-?[\d.]+)(em)?$/.exec(String(v).trim());
  if (!m) throw new Error(`typed-exports: cannot read the em value ${v}`);
  return { t: 'em', em: Number(m[1]) };
}

function duration(v) {
  if (typeof v === 'number') return { t: 'duration', ms: v };
  const m = /^(-?[\d.]+)(ms|s)$/.exec(String(v).trim());
  if (!m) throw new Error(`typed-exports: cannot read the duration ${v}`);
  return { t: 'duration', ms: m[2] === 's' ? Number(m[1]) * 1000 : Number(m[1]) };
}

function bezier(v) {
  const n = Array.isArray(v) ? v : (/cubic-bezier\(([^)]+)\)/.exec(v) || [, ''])[1].split(',').map(Number);
  if (n.length !== 4 || n.some((x) => !Number.isFinite(x))) throw new Error(`typed-exports: cannot read the curve ${v}`);
  return { t: 'bezier', x1: n[0], y1: n[1], x2: n[2], y2: n[3] };
}

/* A DTCG shadow: [{inner, x, y, blur, spread, ink: {role} | colour}]. */
function dtcgShadow(v) {
  const list = Array.isArray(v) ? v : [v];
  return {
    t: 'shadow',
    layers: list.map((l) => ({
      inset: Boolean(l.inner ?? l.inset),
      x: Number(l.x ?? l.offsetX ?? 0), y: Number(l.y ?? l.offsetY ?? 0),
      blur: Number(typeof l.blur === 'string' ? parseFloat(l.blur) : l.blur ?? 0),
      spread: Number(typeof l.spread === 'string' ? parseFloat(l.spread) : l.spread ?? 0),
      ink: l.ink && l.ink.role ? { role: l.ink.role, alpha: l.ink.alpha } : { color: colour(l.color ?? l.ink) },
    })),
  };
}

/* states.json's split layers: {inset, x, y, blur, spread, rgba: [r, g, b, a]}. */
const stateShadow = (layers) => ({
  t: 'shadow',
  layers: layers.map((l) => ({ inset: l.inset, x: l.x, y: l.y, blur: l.blur, spread: l.spread, ink: { color: { t: 'color', r: l.rgba[0] / 255, g: l.rgba[1] / 255, b: l.rgba[2] / 255, a: l.rgba[3] } } })),
});

/* ---------- the typed tree ---------- */

function dtcgTree() {
  const dtcg = JSON.parse(fs.readFileSync(path.join(NPM, 'tokens/prismata.tokens.json'), 'utf8'));
  const lookup = (p) => p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), dtcg);
  const resolve = (value, seen = new Set()) => {
    if (typeof value === 'string' && /^\{[^}]+\}$/.test(value)) {
      const p = value.slice(1, -1);
      if (seen.has(p)) throw new Error(`typed-exports: alias loop at ${p}`);
      const target = lookup(p);
      if (!target || !('$value' in target)) throw new Error(`typed-exports: ${value} names no token`);
      return { value: resolve(target.$value, new Set([...seen, p])).value, type: target.$type };
    }
    return { value };
  };
  const typed = (node, where) => {
    const { value, type } = resolve(node.$value);
    const $type = node.$type || type;
    switch ($type) {
      case 'color': { const c = colour(value); if (!c) throw new Error(`typed-exports: ${where} is not a colour`); return c; }
      case 'dimension': return /\.tracking$/.test(where) || /em$/.test(String(value)) ? em(value) : length(value);
      case 'duration': return duration(value);
      case 'number': return { t: 'number', v: Number(value) };
      case 'cubicBezier': return bezier(value);
      case 'shadow': return dtcgShadow(value);
      case 'boolean': return { t: 'bool', v: Boolean(value) };
      case 'string': case 'fontFamily': case 'fontWeight': return typeof value === 'number' ? { t: 'number', v: value } : { t: 'string', v: String(value) };
      default: throw new Error(`typed-exports: ${where} has the type ${$type}, which has no reading`);
    }
  };
  const walk = (node, where) => {
    if ('$value' in node) return typed(node, where.join('.'));
    const out = {};
    for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') out[k] = walk(v, [...where, k]);
    return out;
  };
  const out = {};
  for (const tier of ['primitive', 'semantic', 'component']) if (dtcg[tier]) out[tier] = walk(dtcg[tier], [tier]);
  return out;
}

/* The sizing contract's numbers (tokens/prismata.json sizing): minimums and maximums in pt, a pair by
   density; the bubble's maximum is a fraction of its thread. */
function sizingTree() {
  const { sizing } = JSON.parse(fs.readFileSync(path.join(NPM, 'tokens/prismata.json'), 'utf8'));
  const side = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'bubble' ? { t: 'number', v } : typeof v === 'number' ? length(v) : { comfortable: length(v.comfortable), compact: length(v.compact) }]));
  return { smallestScreen: length(sizing.smallestScreen), min: side(sizing.min), max: side(sizing.max) };
}
/* The spacing steps by density, and the rooms: the smallest column and where each room starts
   (tokens/prismata.json steps, rooms; RS-1). */
function stepsTree() {
  const { steps } = JSON.parse(fs.readFileSync(path.join(NPM, 'tokens/prismata.json'), 'utf8'));
  const one = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? length(v) : { min: length(v.min), max: length(v.max) }]));
  return { comfortable: one(steps.comfortable), compact: one(steps.compact) };
}
function roomsTree() {
  const { rooms } = JSON.parse(fs.readFileSync(path.join(NPM, 'tokens/prismata.json'), 'utf8'));
  return { column: length(rooms.column), ...Object.fromEntries(Object.entries(rooms).filter(([, v]) => v && typeof v === 'object').map(([k, v]) => [k, { columns: { t: 'number', v: v.columns }, from: length(v.from) }])) };
}
/* The room: Prismata at television distance (tokens/prismata.json room). Lengths in pt on the room's grid;
   type is each role's size at the desk and in the room. */
function roomTree() {
  const { room } = JSON.parse(fs.readFileSync(path.join(NPM, 'tokens/prismata.json'), 'utf8'));
  return {
    factor: { t: 'number', v: room.factor },
    grid: { width: length(room.grid.width), height: length(room.grid.height) },
    safe: { x: length(room.safe.x), y: length(room.safe.y) },
    minTarget: length(room.minTarget), rise: length(room.rise), riseInPanel: length(room.riseInPanel), riseInBar: length(room.riseInBar), shelfGap: length(room.shelfGap),
    type: Object.fromEntries(Object.entries(room.type).map(([k, v]) => [k, { desk: length(v.desk), room: length(v.room) }])),
  };
}
function floorsTree() {
  const { floors } = JSON.parse(fs.readFileSync(path.join(NPM, 'tokens/prismata.json'), 'utf8'));
  const lengths = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? length(v) : lengths(v)]));
  return {
    comfortable: lengths(floors.comfortable), compact: lengths(floors.compact),
    smallUnder: length(floors.smallUnder),
    fieldRim: { comfortable: length(floors.fieldRim.comfortable), compact: length(floors.fieldRim.compact) },
  };
}

function statesTree() {
  const { resolved } = JSON.parse(fs.readFileSync(path.join(NPM, 'tokens/states.json'), 'utf8'));
  const out = {};
  for (const [palette, modes] of Object.entries(resolved)) {
    out[palette] = {};
    for (const [mode, s] of Object.entries(modes)) {
      const m = {};
      for (const name of ['default', 'hover', 'pressed', 'loading']) {
        const st = s[name];
        const e = { shadow: stateShadow(st.layers), offset: length(st.offset), lightOpacity: { t: 'number', v: st.lightOpacity } };
        if (st.padSqueeze != null) e.padSqueeze = length(st.padSqueeze);
        if (st.pads) e.pads = Object.fromEntries(Object.entries(st.pads).map(([role, v]) => [role, colour(v)])); // HP-1: the hovered primary and secondary pads
        m[name] = e;
      }
      m.selectedTint = colour(s.selectedTint);
      m.skeleton = { bone: colour(s.skeleton.bone) };
      m.stepDoneInk = colour(s.stepDoneInk); // HP-1: a finished checkout step's words
      m.quietDarkWash = colour(s.quietDarkWash);
      m.loadingRing = { size: length(s.loadingRing.size), stroke: length(s.loadingRing.stroke), gap: length(s.loadingRing.gap), trackInk: colour(s.loadingRing.trackInk) };
      out[palette][mode] = m;
    }
  }
  return out;
}

/* The light on an action control, as the baseline draws it: the sheen's stops at the positions
   Sketch draws (Meridian, 21 December 2026). Each stop is a position along the gradient (a
   ratio of its length) and a white alpha. */
function lightTree() {
  const { control } = JSON.parse(fs.readFileSync(path.join(NPM, 'tokens/prismata.json'), 'utf8'));
  const L = control.light;
  const [r, g, b] = L.sheen.colour;
  return {
    inset: length(L.inset), blur: length(L.blur),
    sheen: {
      angle: { t: 'number', v: L.sheen.angle }, size: { t: 'number', v: L.sheen.size }, restPosition: { t: 'number', v: L.sheen.restPosition },
      colour: { t: 'color', r: r / 255, g: g / 255, b: b / 255, a: 1 },
      stops: Object.fromEntries(L.sheen.stops.map(([position, alpha], i) => [`stop${i + 1}`, { position: { t: 'number', v: position }, alpha: { t: 'number', v: alpha } }])),
    },
  };
}

function tree() {
  return { tokens: dtcgTree(), floors: floorsTree(), states: statesTree(), buttonLight: lightTree(), sizing: sizingTree(), room: roomTree(), steps: stepsTree(), rooms: roomsTree() };
}

/* Every leaf, by path, for the tests. */
function leaves(node, where = [], out = []) {
  if (node && node.t) out.push([where.join('.'), node]);
  else for (const [k, v] of Object.entries(node)) leaves(v, [...where, k], out);
  return out;
}

/* ---------- writing ---------- */

const f64 = (n) => {
  if (!Number.isFinite(n)) throw new Error(`typed-exports: ${n} is not a finite number`);
  const s = String(n);
  return /[.eE]/.test(s) ? s : `${s}.0`;
};
const str = (s) => JSON.stringify(s);

const SWIFT_KEYWORDS = new Set(['default', 'case', 'class', 'enum', 'extension', 'func', 'import', 'init', 'let', 'protocol', 'static', 'struct', 'subscript', 'typealias', 'var', 'break', 'continue', 'do', 'else', 'for', 'if', 'in', 'repeat', 'return', 'switch', 'where', 'while', 'as', 'is', 'nil', 'self', 'super', 'true', 'false', 'try', 'throw', 'throws', 'public', 'private', 'internal', 'operator', 'inout', 'any', 'some', 'Type', 'Self']);
const swiftName = (k) => {
  let s = k.replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''));
  if (/^\d/.test(s)) s = '_' + s;
  return SWIFT_KEYWORDS.has(s) ? '`' + s + '`' : s;
};
const RUST_KEYWORDS = new Set(['as', 'break', 'const', 'continue', 'crate', 'else', 'enum', 'extern', 'false', 'fn', 'for', 'if', 'impl', 'in', 'let', 'loop', 'match', 'mod', 'move', 'mut', 'pub', 'ref', 'return', 'self', 'static', 'struct', 'super', 'trait', 'true', 'type', 'unsafe', 'use', 'where', 'while', 'async', 'await', 'dyn', 'abstract', 'become', 'box', 'do', 'final', 'macro', 'override', 'priv', 'typeof', 'unsized', 'virtual', 'yield', 'try']);
const snake = (k) => k.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase();
const rustMod = (k) => { let s = snake(k); if (/^\d/.test(s)) s = '_' + s; return RUST_KEYWORDS.has(s) ? 'r#' + s : s; };
const rustConst = (k) => { let s = snake(k).toUpperCase(); if (/^\d/.test(s)) s = '_' + s; return s; };

function swiftValue(v) {
  switch (v.t) {
    case 'color': return `PrismataColor(red: ${f64(v.r)}, green: ${f64(v.g)}, blue: ${f64(v.b)}, alpha: ${f64(v.a)})`;
    case 'length': return `PrismataLength(pt: ${f64(v.pt)})`;
    case 'em': return `PrismataEm(em: ${f64(v.em)})`;
    case 'duration': return `PrismataDuration(ms: ${f64(v.ms)})`;
    case 'number': return f64(v.v);
    case 'bezier': return `PrismataCurve(x1: ${f64(v.x1)}, y1: ${f64(v.y1)}, x2: ${f64(v.x2)}, y2: ${f64(v.y2)})`;
    case 'bool': return String(v.v);
    case 'string': return str(v.v);
    case 'shadow': return '[' + v.layers.map((l) => `PrismataShadowLayer(inset: ${l.inset}, x: ${f64(l.x)}, y: ${f64(l.y)}, blur: ${f64(l.blur)}, spread: ${f64(l.spread)}, ink: ${l.ink.role ? `.role(${str(l.ink.role)}, alpha: ${l.ink.alpha == null ? 'nil' : f64(l.ink.alpha)})` : `.color(${swiftValue(l.ink.color)})`})`).join(', ') + ']';
    default: throw new Error(v.t);
  }
}
const swiftType = (v) => ({ color: 'PrismataColor', length: 'PrismataLength', em: 'PrismataEm', duration: 'PrismataDuration', number: 'Double', bezier: 'PrismataCurve', bool: 'Bool', string: 'String', shadow: '[PrismataShadowLayer]' }[v.t]);

function swiftNode(name, node, depth) {
  const pad = '    '.repeat(depth);
  if (node.t) return `${pad}public static let ${swiftName(name)}: ${swiftType(node)} = ${swiftValue(node)}\n`;
  let s = `${pad}public enum ${swiftName(name)} {\n`;
  for (const [k, v] of Object.entries(node)) s += swiftNode(k, v, depth + 1);
  return s + `${pad}}\n`;
}

const BANNER = (c, version) => `${c} Prismata ${version}, typed. Generated by tools/build-typed-exports.cjs from tokens/prismata.tokens.json,\n${c} tokens/prismata.json (floors) and tokens/states.json. Do not edit.\n`;

function swiftFiles(t, version) {
  const types = `${BANNER('//', version)}
/// An sRGB colour, encoded (not linear), each channel 0 to 1.
public struct PrismataColor: Equatable, Hashable, Sendable {
    public let red: Double, green: Double, blue: Double, alpha: Double
    public init(red: Double, green: Double, blue: Double, alpha: Double) { self.red = red; self.green = green; self.blue = blue; self.alpha = alpha }
}

/// A length in points: 1pt is 1 iOS point, 1 CSS px and 1 Android dp.
public struct PrismataLength: Equatable, Hashable, Sendable {
    public let pt: Double
    public init(pt: Double) { self.pt = pt }
}

/// A length relative to the type size, as letter-spacing is: multiply by the size in pt.
public struct PrismataEm: Equatable, Hashable, Sendable {
    public let em: Double
    public init(em: Double) { self.em = em }
}

/// A duration in milliseconds.
public struct PrismataDuration: Equatable, Hashable, Sendable {
    public let ms: Double
    public init(ms: Double) { self.ms = ms }
    public var seconds: Double { ms / 1000 }
}

/// A cubic Bézier timing curve.
public struct PrismataCurve: Equatable, Hashable, Sendable {
    public let x1: Double, y1: Double, x2: Double, y2: Double
    public init(x1: Double, y1: Double, x2: Double, y2: Double) { self.x1 = x1; self.y1 = y1; self.x2 = x2; self.y2 = y2 }
}

/// What a shadow layer is inked with: a palette role (resolved against the palette and mode in use,
/// at the given alpha when there is one) or a colour.
public enum PrismataInk: Equatable, Hashable, Sendable {
    case role(String, alpha: Double?)
    case color(PrismataColor)
}

/// One layer of a shadow, in paint order. Lengths in pt; blur is the CSS blur radius.
public struct PrismataShadowLayer: Equatable, Hashable, Sendable {
    public let inset: Bool, x: Double, y: Double, blur: Double, spread: Double, ink: PrismataInk
    public init(inset: Bool, x: Double, y: Double, blur: Double, spread: Double, ink: PrismataInk) { self.inset = inset; self.x = x; self.y = y; self.blur = blur; self.spread = spread; self.ink = ink }
}
`;
  let values = `${BANNER('//', version)}\n/// Every Prismata value, typed. \`tokens\` follows the DTCG source's tiers; \`floors\` are the spacing\n/// floors by density; \`states\` are the resolved control states by palette and mode.\npublic enum Prismata {\n    public static let version = ${str(version)}\n`;
  for (const [k, v] of Object.entries(t)) values += swiftNode(k, v, 1);
  values += '}\n';
  const manifest = `// swift-tools-version:5.9
${BANNER('//', version)}
import PackageDescription

let package = Package(
    name: "PrismataCore",
    platforms: [.iOS(.v16), .macOS(.v13), .tvOS(.v16), .watchOS(.v9), .visionOS(.v1)],
    products: [
        .library(name: "PrismataCore", targets: ["PrismataCore"]),
        // The icon set as SwiftUI shapes (tools/build-icon-exports.cjs). A product of its own, so an app
        // that draws its own icons does not compile 1,065 of them.
        .library(name: "PrismataIcons", targets: ["PrismataIcons"]),
        // The two sound libraries as recordings (tools/build-sounds.mjs). Optional, so a product of its own.
        .library(name: "PrismataSounds", targets: ["PrismataSounds"]),
        // The haptic patterns, typed (tools/build-haptics-swift.cjs).
        .library(name: "PrismataHaptics", targets: ["PrismataHaptics"]),
    ],
    targets: [
        .target(name: "PrismataCore", path: "Sources/PrismataCore"),
        .target(name: "PrismataIcons", path: "Sources/PrismataIcons"),
        .target(name: "PrismataSounds", path: "Sources/PrismataSounds", resources: [.copy("Sounds")]),
        .target(name: "PrismataHaptics", path: "Sources/PrismataHaptics"),
    ]
)
`;
  return { 'Package.swift': manifest, 'Sources/PrismataCore/PrismataTypes.swift': types, 'Sources/PrismataCore/Prismata.swift': values };
}

function rustValue(v) {
  switch (v.t) {
    case 'color': return `Color { r: ${f64(v.r)}, g: ${f64(v.g)}, b: ${f64(v.b)}, a: ${f64(v.a)} }`;
    case 'length': return `Length { pt: ${f64(v.pt)} }`;
    case 'em': return `Em { em: ${f64(v.em)} }`;
    case 'duration': return `Duration { ms: ${f64(v.ms)} }`;
    case 'number': return f64(v.v);
    case 'bezier': return `Curve { x1: ${f64(v.x1)}, y1: ${f64(v.y1)}, x2: ${f64(v.x2)}, y2: ${f64(v.y2)} }`;
    case 'bool': return String(v.v);
    case 'string': return str(v.v);
    case 'shadow': return '&[' + v.layers.map((l) => `ShadowLayer { inset: ${l.inset}, x: ${f64(l.x)}, y: ${f64(l.y)}, blur: ${f64(l.blur)}, spread: ${f64(l.spread)}, ink: ${l.ink.role ? `Ink::Role { role: ${str(l.ink.role)}, alpha: ${l.ink.alpha == null ? 'None' : `Some(${f64(l.ink.alpha)})`} }` : `Ink::Color(${rustValue(l.ink.color)})`} }`).join(', ') + ']';
    default: throw new Error(v.t);
  }
}
const rustType = (v) => ({ color: 'Color', length: 'Length', em: 'Em', duration: 'Duration', number: 'f64', bezier: 'Curve', bool: 'bool', string: '&str', shadow: '&[ShadowLayer]' }[v.t]);

function rustNode(name, node, depth) {
  const pad = '    '.repeat(depth);
  if (node.t) return `${pad}pub const ${rustConst(name)}: ${rustType(node)} = ${rustValue(node)};\n`;
  let s = `${pad}pub mod ${rustMod(name)} {\n${pad}    #[allow(unused_imports)]\n${pad}    use super::*;\n`;
  for (const [k, v] of Object.entries(node)) s += rustNode(k, v, depth + 1);
  return s + `${pad}}\n`;
}

function rustFile(t, version) {
  let s = `${BANNER('//', version)}
//! Every Prismata value, typed. \`tokens\` follows the DTCG source's tiers; \`floors\` are the
//! spacing floors by density; \`states\` are the resolved control states by palette and mode.
#![allow(clippy::all, non_upper_case_globals, dead_code)]

pub const VERSION: &str = ${str(version)};

/// An sRGB colour, encoded (not linear), each channel 0 to 1.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Color { pub r: f64, pub g: f64, pub b: f64, pub a: f64 }

/// A length in points: 1pt is 1 CSS px, 1 iOS point and 1 Android dp.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Length { pub pt: f64 }

/// A length relative to the type size, as letter-spacing is: multiply by the size in pt.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Em { pub em: f64 }

/// A duration in milliseconds.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Duration { pub ms: f64 }

/// A cubic Bézier timing curve.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Curve { pub x1: f64, pub y1: f64, pub x2: f64, pub y2: f64 }

/// What a shadow layer is inked with: a palette role (resolved against the palette and mode in
/// use, at the given alpha when there is one) or a colour.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Ink { Role { role: &'static str, alpha: Option<f64> }, Color(Color) }

/// One layer of a shadow, in paint order. Lengths in pt; blur is the CSS blur radius.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct ShadowLayer { pub inset: bool, pub x: f64, pub y: f64, pub blur: f64, pub spread: f64, pub ink: Ink }

`;
  for (const [k, v] of Object.entries(t)) s += rustNode(k, v, 0);
  return s;
}

function tsValue(v) {
  switch (v.t) {
    case 'color': return `{ r: ${f64(v.r)}, g: ${f64(v.g)}, b: ${f64(v.b)}, a: ${f64(v.a)} }`;
    case 'length': return `{ pt: ${f64(v.pt)} }`;
    case 'em': return `{ em: ${f64(v.em)} }`;
    case 'duration': return `{ ms: ${f64(v.ms)} }`;
    case 'number': return f64(v.v);
    case 'bezier': return `{ x1: ${f64(v.x1)}, y1: ${f64(v.y1)}, x2: ${f64(v.x2)}, y2: ${f64(v.y2)} }`;
    case 'bool': return String(v.v);
    case 'string': return str(v.v);
    case 'shadow': return '[' + v.layers.map((l) => `{ inset: ${l.inset}, x: ${f64(l.x)}, y: ${f64(l.y)}, blur: ${f64(l.blur)}, spread: ${f64(l.spread)}, ink: ${l.ink.role ? `{ role: ${str(l.ink.role)}, alpha: ${l.ink.alpha == null ? 'null' : f64(l.ink.alpha)} }` : `{ color: ${tsValue(l.ink.color)} }`} }`).join(', ') + ']';
    default: throw new Error(v.t);
  }
}
const tsType = (v) => ({ color: 'PrismataColor', length: 'PrismataLength', em: 'PrismataEm', duration: 'PrismataDuration', number: 'number', bezier: 'PrismataCurve', bool: 'boolean', string: 'string', shadow: 'readonly PrismataShadowLayer[]' }[v.t]);
const tsKey = (k) => (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : str(k));

function tsNode(node, depth) {
  const pad = '  '.repeat(depth);
  let s = '{\n';
  for (const [k, v] of Object.entries(node)) s += `${pad}  ${tsKey(k)}: ${v.t ? `${tsValue(v)} as ${tsType(v)}` : tsNode(v, depth + 1)},\n`;
  return s + `${pad}}`;
}

function tsFile(t, version) {
  let s = `${BANNER('//', version)}
// Every Prismata value, typed, as numbers: the values of the Swift package and the Rust module, in the
// same shapes. \`tokens\` follows the DTCG source's tiers; \`floors\` are the spacing floors by density;
// \`states\` are the resolved control states by palette and mode; \`sizing\` and \`room\` are the sizing
// contract and the television distance.

export const version = ${str(version)};

/** An sRGB colour, encoded (not linear), each channel 0 to 1. */
export interface PrismataColor { readonly r: number; readonly g: number; readonly b: number; readonly a: number }
/** A length in points: 1pt is 1 CSS px, 1 iOS point and 1 Android dp. */
export interface PrismataLength { readonly pt: number }
/** A length relative to the type size, as letter-spacing is: multiply by the size in pt. */
export interface PrismataEm { readonly em: number }
/** A duration in milliseconds. */
export interface PrismataDuration { readonly ms: number }
/** A cubic Bézier timing curve. */
export interface PrismataCurve { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number }
/** What a shadow layer is inked with: a palette role (resolved against the palette and mode in use, at
 *  \`alpha\` when it is not null) or a colour. */
export type PrismataInk = { readonly role: string; readonly alpha: number | null } | { readonly color: PrismataColor };
/** One layer of a shadow, in paint order. Lengths in pt; blur is the CSS blur radius. */
export interface PrismataShadowLayer { readonly inset: boolean; readonly x: number; readonly y: number; readonly blur: number; readonly spread: number; readonly ink: PrismataInk }

`;
  for (const [k, v] of Object.entries(t)) s += `export const ${k} = ${tsNode(v, 0)} as const;\n\n`;
  return s;
}

/* ---------- Kotlin ---------- */

const KOTLIN_KEYWORDS = new Set(['as', 'break', 'class', 'continue', 'do', 'else', 'false', 'for', 'fun', 'if', 'in', 'interface', 'is', 'null', 'object', 'package', 'return', 'super', 'this', 'throw', 'true', 'try', 'typealias', 'typeof', 'val', 'var', 'when', 'while']);
const kotlinName = (k) => {
  let s = k.replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''));
  if (/^\d/.test(s)) s = '_' + s;
  return KOTLIN_KEYWORDS.has(s) ? '`' + s + '`' : s;
};

function kotlinValue(v) {
  switch (v.t) {
    case 'color': return `PrismataColor(${f64(v.r)}, ${f64(v.g)}, ${f64(v.b)}, ${f64(v.a)})`;
    case 'length': return `PrismataLength(${f64(v.pt)})`;
    case 'em': return `PrismataEm(${f64(v.em)})`;
    case 'duration': return `PrismataDuration(${f64(v.ms)})`;
    case 'number': return f64(v.v);
    case 'bezier': return `PrismataCurve(${f64(v.x1)}, ${f64(v.y1)}, ${f64(v.x2)}, ${f64(v.y2)})`;
    case 'bool': return String(v.v);
    case 'string': return str(v.v).replace(/\$/g, () => '\\$');
    case 'shadow': return 'listOf(' + v.layers.map((l) => `PrismataShadowLayer(${l.inset}, ${f64(l.x)}, ${f64(l.y)}, ${f64(l.blur)}, ${f64(l.spread)}, ${l.ink.role ? `PrismataInk.Role(${str(l.ink.role)}, ${l.ink.alpha == null ? 'null' : f64(l.ink.alpha)})` : `PrismataInk.Color(${kotlinValue(l.ink.color)})`})`).join(', ') + ')';
    default: throw new Error(v.t);
  }
}
const kotlinType = (v) => ({ color: 'PrismataColor', length: 'PrismataLength', em: 'PrismataEm', duration: 'PrismataDuration', number: 'Double', bezier: 'PrismataCurve', bool: 'Boolean', string: 'String', shadow: 'List<PrismataShadowLayer>' }[v.t]);
/* A number, a truth value and a string are compile-time constants on the JVM; the rest are objects. */
const kotlinConst = (v) => ['number', 'bool', 'string'].includes(v.t);

function kotlinNode(name, node, depth, where) {
  const pad = '    '.repeat(depth);
  if (node.t) return `${pad}public ${kotlinConst(node) ? 'const val' : 'val'} ${kotlinName(name)}: ${kotlinType(node)} = ${kotlinValue(node)}\n`;
  // Each nested object is a class file of its own, and a Mac's file system does not tell case apart.
  const seen = new Map();
  for (const k of Object.keys(node)) {
    const lower = kotlinName(k).toLowerCase();
    if (seen.has(lower)) throw new Error(`typed-exports: ${[...where, name].join('.')} holds ${seen.get(lower)} and ${k}, one name to a file system that ignores case`);
    seen.set(lower, k);
  }
  let s = `${pad}public object ${kotlinName(name)} {\n`;
  for (const [k, v] of Object.entries(node)) s += kotlinNode(k, v, depth + 1, [...where, name]);
  return s + `${pad}}\n`;
}

function kotlinFiles(t, version) {
  const types = `${BANNER('//', version)}
package prismata.core

/** An sRGB colour, encoded (not linear), each channel 0 to 1. */
public data class PrismataColor(val red: Double, val green: Double, val blue: Double, val alpha: Double)

/** A length in points: 1pt is 1 Android dp, 1 iOS point and 1 CSS px. */
public data class PrismataLength(val pt: Double)

/** A length relative to the type size, as letter-spacing is: multiply by the size in pt. */
public data class PrismataEm(val em: Double)

/** A duration in milliseconds. */
public data class PrismataDuration(val ms: Double) {
    /** The same duration in seconds. */
    public val seconds: Double get() = ms / 1000
}

/** A cubic Bézier timing curve. */
public data class PrismataCurve(val x1: Double, val y1: Double, val x2: Double, val y2: Double)

/**
 * What a shadow layer is inked with: a palette role (resolved against the palette and mode in use,
 * at the given alpha when there is one) or a colour.
 */
public sealed interface PrismataInk {
    /** A palette role by name, at [alpha] when it is not null. */
    public data class Role(val role: String, val alpha: Double?) : PrismataInk

    /** A colour. */
    public data class Color(val color: PrismataColor) : PrismataInk
}

/** One layer of a shadow, in paint order. Lengths in pt; [blur] is the CSS blur radius. */
public data class PrismataShadowLayer(
    val inset: Boolean,
    val x: Double,
    val y: Double,
    val blur: Double,
    val spread: Double,
    val ink: PrismataInk,
)
`;
  let values = `${BANNER('//', version)}
@file:Suppress("ClassName", "ObjectPropertyName", "unused", "RedundantVisibilityModifier")

package prismata.core

/**
 * Every Prismata value, typed. \`tokens\` follows the DTCG source's tiers; \`floors\` are the spacing
 * floors by density; \`states\` are the resolved control states by palette and mode; \`sizing\` and
 * \`room\` are the sizing contract and the television distance. The names are core's own, as the Swift
 * package and the Rust crate spell them.
 */
public object Prismata {
    /** The core release these values are from. */
    public const val version: String = ${str(version)}
`;
  for (const [k, v] of Object.entries(t)) values += kotlinNode(k, v, 1, ['Prismata']);
  values += '}\n';
  return { 'PrismataTypes.kt': types, 'Prismata.kt': values };
}

function build() {
  const version = JSON.parse(fs.readFileSync(path.join(NPM, 'package.json'), 'utf8')).version;
  const t = tree();
  return { swift: swiftFiles(t, version), rust: rustFile(t, version), ts: tsFile(t, version), kotlin: kotlinFiles(t, version), tree: t };
}

if (require.main === module) {
  const { swift, rust, ts, kotlin, tree: t } = build();
  fs.mkdirSync(KOTLIN, { recursive: true });
  for (const [name, text] of Object.entries(kotlin)) fs.writeFileSync(path.join(KOTLIN, name), text);
  for (const [rel, text] of Object.entries(swift)) {
    fs.mkdirSync(path.dirname(path.join(SWIFT, rel)), { recursive: true });
    fs.writeFileSync(path.join(SWIFT, rel), text);
  }
  fs.writeFileSync(RUST_OUT, rust);
  fs.writeFileSync(TS_OUT, ts);
  console.log(`Wrote packages/swift/, exports/prismata-tokens.rs and exports/prismata-typed.ts: ${leaves(t).length} typed values.`);
}

module.exports = { build, tree, leaves, swiftName, kotlinName, rustMod, rustConst, colour };
