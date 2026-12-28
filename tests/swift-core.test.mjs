// The Swift package's generated data is what a fresh build writes, and its hand-written resolver
// gives what core's own does for every case of tokens/conformance/resolver.resolve.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const sources = path.join(root, 'packages/swift/Sources/PrismataCore');
const { build } = require('../tools/build-swift-core.cjs');
const { isPaletteEntry } = require('../packages/npm/assets/core/preferences.js');
const presets = require('../packages/npm/assets/core/presets.js');
const flat = require('../packages/npm/tokens/prismata.json');
const hasSwift = (() => { try { execFileSync('swiftc', ['--version'], { stdio: 'ignore' }); return true; } catch { return false; } })();

test('the committed Swift data is what a fresh build writes', () => {
  for (const [name, text] of Object.entries(build())) assert.equal(fs.readFileSync(path.join(sources, name), 'utf8'), text, name);
});

test('Plastic\'s lights are the web\'s ellipses', () => {
  const css = fs.readFileSync(path.join(root, 'packages/npm/assets/prismata.css'), 'utf8');
  const image = /--pr-atmosphere-image:(radial-gradient\(ellipse 58%.*?63%\))\}/.exec(css)[1];
  const web = [...image.matchAll(/ellipse ([\d.]+)% ([\d.]+)% at ([\d.]+)% ([\d.]+)%,var\(--pr-([a-z-]+)\),transparent ([\d.]+)%/g)].map((m) => [m[5], ...[m[1], m[2], m[3], m[4], m[6]].map((v) => Number(v))]);
  assert.equal(web.length, 3);
  flat.light.plastic.lights.forEach((l, i) => {
    const mine = [l.reach[0], l.reach[1], l.at[0], l.at[1], l.stop];
    assert.equal(l.role, web[i][0]);
    mine.forEach((v, k) => assert.ok(Math.abs(v * 100 - web[i][k + 1]) < 0.006, `${l.role}: ${v * 100} against ${web[i][k + 1]}`));
  });
});

const PROGRAM = `
import Foundation
func n(_ c: PrismataColor) -> [Double] { [c.red * 255, c.green * 255, c.blue * 255, c.alpha] }
func n(_ l: [PrismataPaintLayer]) -> [Double] { l.flatMap { [$0.inset ? 1 : 0, $0.x, $0.y, $0.sigma, $0.spread] + n($0.colour) } }
func n(_ s: [PrismataColourStop]) -> [Double] { s.flatMap { [$0.at] + n($0.colour) } }
func colour(_ v: [Double]) -> PrismataColor { PrismataColor(red: v[0] / 255, green: v[1] / 255, blue: v[2] / 255, alpha: v[3]) }
func roles(_ j: [String: [Double]]) -> PrismataRoles { PrismataRoles(ROLES) }
let cases = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))) as! [[String: Any]]
var out: [[String: [Double]]] = []
for c in cases {
    var p = PrismataPreferences(); func d(_ k: String) -> Double? { (c[k] as? NSNumber)?.doubleValue }
    if let v = c["palette"] as? String { p.palette = PrismataPalette(rawValue: v)! }
    if let v = c["custom"] as? [String: [String: [Double]]] { p.customPalette = PrismataCustomPalette(light: roles(v["light"]!), dark: roles(v["dark"]!)) }
    if let v = c["overlay"] as? String { p.overlay = PrismataOverlay(rawValue: v)! }
    if let v = c["density"] as? String { p.density = PrismataDensity(rawValue: v)! }
    if let v = d("atmosphere") { p.atmosphere = v }; if let v = d("translucency") { p.translucency = v }; if let v = d("elevation") { p.elevation = v }
    if let v = d("radius") { p.radius = v }; if let v = d("motionSpeed") { p.motionSpeed = v }
    if let v = c["reduced"] as? Bool { p.reduced = v }; if let v = c["reduceMotion"] as? Bool { p.reduceMotion = v }
    let r = PrismataResolver.resolve(p, mode: c["mode"] as! String == "dark" ? .dark : .light), D = Prismata.tokens.primitive.duration.self
    var o: [String: [Double]] = [
        "decorative": n(r.roles.decorative), "companion": n(r.roles.companion), "glow": n(r.roles.glow), "primary": n(r.roles.primary), "chart-grid": n(r.roles.chartGrid),
        "frost-fill": n(r.frostFill), "resin-fill": n(r.resinFill), "haze-fill": n(r.hazeFill), "haze-own-fill": n(r.hazeOwnFill), "stone-fill": n(r.stoneFill), "plastic-inactive": n(r.plasticInactive),
        "atmosphere-one": n(r.groundOne), "atmosphere-two": n(r.groundTwo), "atmosphere-glow": n(r.groundGlow), "edge": n(r.edge), "rim": n(r.rim), "dialog-rim": n(r.dialogRim), "shell-rim-light": n(r.shellRimLight), "resin-inner-light": n(r.resinInnerLight),
        "control-edge": n(r.controlEdge), "control-color": n(r.controlColour), "control-light": n(r.controlLight), "selected-tint": n(r.selectedTint), "skeleton-bone": n(r.skeletonBone), "button-hover-primary": n(r.hoverPrimary), "button-hover-secondary": n(r.hoverSecondary), "step-done-ink": n(r.stepDoneInk),
        "frost-blur": [r.frostSigma], "glass-blur": [r.resinSigma], "frost-saturation": [r.frostSaturation * 100], "glass-saturation": [r.resinSaturation * 100], "glass-brightness": [r.brightness], "haze-feather": [r.hazeFeather], "stone-feather": [r.stoneFeather],
        "radius": [r.preferences.radius], "field-rim": [r.fieldRim], "floor-text-edge": [r.floors.textEdge], "floor-mark": [r.floors.mark], "floor-small-nest": [r.smallFloors.nest],
        "scrollbar-frost-thumb": n(r.frostThumb), "scrollbar-resin-thumb": n(r.resinThumb), "scrollbar-track": n(r.scrollTrack), "scroll-area-thumb": n(r.areaThumb), "scroll-area-track": n(r.areaTrack),
        "focus-ring": n(r.focus), "button-hover-convex": n(r.convex), "button-hover-face": n(r.face), "button-hover-face-shadow": n(r.faceInner), "skeleton-glint": n(r.skeletonGlint),
        "loading-ring-arc-ink": n(r.ringArc()), "loading-ring-track-ink": n(r.ringTrack()), "loading-ring-primary-arc-ink": n(r.ringArc(on: "primary")), "loading-ring-primary-track-ink": n(r.ringTrack(on: "primary")),
        "press": [r.preferences.duration(D.press.ms)], "state": [r.preferences.duration(D.state.ms)], "liquid": [r.preferences.duration(D.liquid.ms)],
        "overlay": r.overlay.fills.flatMap(n),
    ]
    if let v = r.darkLift { o["quiet-dark-wash"] = n(v) }; if let v = r.dangerHoverRim { o["button-danger-hover-rim"] = n(v) }
    for (k, v) in r.shadows { o["shadow-\\(k.rawValue)"] = n(v) }
    for (k, v) in [("default", r.rest), ("hover", r.hover), ("pressed", r.pressed), ("loading", r.loading)] { o["button-\\(k)-glass"] = n(v.layers); o["button-\\(k)-offset"] = [v.offset]; o["button-\\(k)-light-opacity"] = [v.lightOpacity] }
    for t in PrismataTextStep.allCases { let v = r.type(t); o["text-\\(t.rawValue)-size"] = [v.size]; o["text-\\(t.rawValue)-leading"] = [v.leading]; o["text-\\(t.rawValue)-tracking"] = [v.tracking] }
    out.append(o)
}
print(String(data: try! JSONSerialization.data(withJSONObject: out), encoding: .utf8)!)
`;

/* A colour as [r, g, b, a], channels 0 to 255. */
function colour(text, tokens) {
  const mix = /^color-mix\(in srgb,var\((--pr-[a-z]+)\) ([\d.]+)%,transparent\)$/.exec(text);
  if (mix) return [...colour(tokens[mix[1]]).slice(0, 3), Number(mix[2]) / 100];
  if (text[0] === '#') return [1, 3, 5].map((i) => parseInt(text.slice(i, i + 2), 16)).concat(1);
  const v = /^rgba?\(([^)]+)\)$/.exec(text)[1].split(',').map(Number);
  return v.length > 3 ? v : [...v, 1];
}
/* A state's list (`state`) is written top layer first with Sketch's scale on its inner blur. The
   resting levels and the focus halo are written in the record's order, unscaled. */
const layers = (css, tokens, state) => {
  const list = presets.parseShadow(css.replace(/var\((--pr-[a-z0-9-]+)\)/g, (_, k) => tokens[k]));
  return (state ? list.reverse() : list).flatMap((l) => [l.inset ? 1 : 0, l.x, l.y, l.blur * (l.inset && !state ? 0.435 : 0.5), l.spread, ...l.rgba]);
};
const stops = (css) => [...css.matchAll(/(rgba?\([^)]+\)) ([\d.]+)%/g)].map((m) => [Number(m[2]) / 100, ...colour(m[1])]);

test('the Swift resolver matches every vector', { skip: !hasSwift && 'swiftc is not installed', timeout: 600000 }, () => {
  const { cases } = require('../packages/npm/tokens/conformance/resolver.resolve.json');
  const camel = Object.keys(flat.palettes.prism.modes.light);
  const inputs = cases.map(({ input }) => {
    const p = (Array.isArray(input) ? input[0] : input) ?? {}, mode = Array.isArray(input) && input[1] === 'dark' ? 'dark' : 'light', o = { mode };
    if (isPaletteEntry(p.palette)) o.custom = Object.fromEntries(['light', 'dark'].map((m) => [m, Object.fromEntries(camel.map((k) => [k, colour(p.palette.modes[m][k] ?? flat.palettes.prism.modes[m][k])]))]));
    else if (typeof p.palette === 'string' && Object.hasOwn(flat.palettes, p.palette)) o.palette = p.palette;
    if (['glimmer', 'reverie', 'oasis', 'aura', 'sky'].includes(p.overlay)) o.overlay = p.overlay;
    if (['comfortable', 'compact'].includes(p.density)) o.density = p.density;
    for (const k of ['atmosphere', 'translucency', 'elevation', 'radius', 'motionSpeed']) if (Number.isFinite(p[k])) o[k] = p[k];
    for (const k of ['reduced', 'reduceMotion']) if (typeof p[k] === 'boolean') o[k] = p[k];
    return o;
  });
  const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'swift-core-'));
  fs.writeFileSync(path.join(dir, 'cases.json'), JSON.stringify(inputs));
  fs.writeFileSync(path.join(dir, 'main.swift'), PROGRAM.replace('ROLES', camel.map((k) => `${k}: colour(j["${k}"]!)`).join(', ')));
  execFileSync('swiftc', ['-o', path.join(dir, 'run'), ...fs.readdirSync(sources).map((f) => path.join(sources, f)), path.join(dir, 'main.swift')], { stdio: 'pipe' });
  const got = JSON.parse(execFileSync(path.join(dir, 'run'), [path.join(dir, 'cases.json')], { encoding: 'utf8', maxBuffer: 1 << 28 }));
  let compared = 0;
  cases.forEach(({ output: t }, i) => {
    if (t.$throws) return; // a palette core itself refuses; Swift's type cannot hold one
    const same = (name, mine, want, step = 1) => {
      assert.equal(mine.length, want.length, `case ${i} ${name}: ${mine.length} numbers against ${want.length}`);
      mine.forEach((v, k) => assert.ok(Math.abs(v - want[k]) <= 0.0011 * step, `case ${i} ${name}[${k}]: ${v} against ${want[k]} (${JSON.stringify(inputs[i]).slice(0, 160)})`));
      compared++;
    };
    for (const [name, mine] of Object.entries(got[i])) {
      if (name === 'overlay') {
        const paint = t[`--pr-overlay-${inputs[i].overlay ?? 'glimmer'}`];
        if (!paint.startsWith('var(')) { const c = [...new Set([...paint.matchAll(/rgba\([^)]+\)/g)].map((m) => m[0]))].reverse(); same(name, mine, c.flatMap((x) => colour(x))); }
        continue;
      }
      const css = t[`--pr-${name}`];
      if (/^button-.*-glass$/.test(name) || name === 'button-hover-face-shadow') same(name, mine, layers(css, t, true));
      else if (/^shadow-|^focus-ring/.test(name)) same(name, mine, layers(css, t, false));
      else if (/convex|face$|glint$/.test(name)) { // the web writes eight straight steps a segment
        const web = stops(css), own = []; for (let k = 0; k < mine.length; k += 5) own.push(mine.slice(k, k + 5));
        same(name, own.flat(), web.filter((_, k) => k % 8 === 0).flat());
      } else if (/arc-ink$/.test(name)) same(name, mine, stops(css).flat());
      else if (mine.length === 1) same(name, mine, [parseFloat(css)], name.startsWith('text') ? 0.1 : 5);
      else same(name, mine, colour(css, t));
    }
  });
  assert.ok(compared > cases.length * 60, `${compared} values compared`);
});

test('every part\'s drawn layout numbers are in the Swift model', () => {
  const base = path.resolve(import.meta.dirname, '..');
  const dir = path.join(base, 'packages/npm/tokens/components');
  const swift = fs.readFileSync(path.join(base, 'packages/swift/Sources/PrismataCore/PrismataComponents.swift'), 'utf8');
  const want = [];
  const walk = (parts) => { for (const p of parts || []) { if (p.layout && Object.keys(p.layout).length) want.push(`layout: [${Object.entries(p.layout).map(([k, v]) => `"${k}": ${v}`).join(', ')}]`); walk(p.parts); } };
  for (const { file } of JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')).categories) for (const c of JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).components) walk(c.parts);
  assert.ok(want.includes('layout: ["iconSize": 22]'), 'the icon button\'s 22 is in the model');
  assert.deepEqual(swift.match(/layout: \[[^\]]+\]/g), want, 'in the model\'s order');
});
