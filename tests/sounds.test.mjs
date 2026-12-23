// The sound libraries: the recordings are what the renderer makes of the recipes, the volumes do what they
// say, the gentle library stays gentle, and nothing else in core loads any of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tokens, recordings, wav, TAKES } from '../tools/build-sounds.mjs';

const root = path.resolve(import.meta.dirname, '..'), npm = path.join(root, 'packages/npm'), swift = path.join(root, 'packages/swift/Sources/PrismataSounds');
const { RATE, render, landed, library, gainOf, ceilingOf, createPlayer } = createRequire(import.meta.url)('../packages/npm/assets/core/sound.js');
const sounds = JSON.parse(fs.readFileSync(path.join(npm, 'tokens/sounds.json'), 'utf8')), haptics = JSON.parse(fs.readFileSync(path.join(npm, 'tokens/haptics.json'), 'utf8'));
const peak = (s) => s.reduce((m, v) => Math.max(m, Math.abs(v)), 0), has = (cmd) => { try { execFileSync(cmd, ['--version'], { stdio: 'ignore' }); return true; } catch { return false; } };

test('the published recipes and patterns are the record\'s', () => assert.deepEqual({ sounds, haptics }, JSON.parse(JSON.stringify(tokens()))));

test('every recording is its recipe rendered, on npm and in the Swift package, and nothing else is there', () => {
  const want = new Set();
  for (const { file, samples } of recordings(sounds)) { want.add(file); const a = fs.readFileSync(path.join(npm, 'assets/sounds', file)), b = wav(samples); assert.equal(a.length, b.length, file); for (let i = 44; i < a.length; i += 2) assert.ok(Math.abs(a.readInt16LE(i) - b.readInt16LE(i)) <= 1, `${file} at ${i}`); assert.ok(a.equals(fs.readFileSync(path.join(swift, 'Sounds', file))), `Swift ${file}`); }
  for (const k of Object.keys(TAKES)) for (const f of fs.readdirSync(path.join(npm, 'assets/sounds', k))) assert.ok(want.has(`${k}/${f}`), `${k}/${f} has no recipe`);
  assert.equal(fs.readFileSync(path.join(swift, 'Sounds/sounds.json'), 'utf8'), fs.readFileSync(path.join(npm, 'tokens/sounds.json'), 'utf8'));
});

test('each element has a volume of its own: at zero together they are silence, and one changes nothing in the others', () => {
  const off = { contact: 0, weight: 0, travel: 0, texture: 0, tone: 0 };
  for (const name of ['main', 'gentle']) for (const c of library(sounds, name).cues) { if (!c.events.length) continue; const L = library(sounds, name), all = render(L, c.id, RATE, 0); assert.ok(peak(render(L, c.id, RATE, 0, '', { elements: off })) < 1e-6, `${name} ${c.id}`);
    const sum = new Float64Array(all.length); for (const e of Object.keys(off)) render(L, c.id, RATE, 0, '', { elements: { ...off, [e]: 1 } }).forEach((v, i) => { sum[i] += v; }); assert.ok(peak(all.map((v, i) => v - sum[i])) < 1e-6, `${name} ${c.id} is not the sum of its elements`); }
});

test('volumes multiply, and default to one', () => {
  assert.equal(gainOf(sounds, 'main', 'tap'), 1); assert.equal(gainOf(sounds, 'main', 'tap', { overall: 0.5, voices: { resin: 0.5 }, cues: { tap: 1.5 } }), 0.375); assert.equal(gainOf(sounds, 'main', 'limit', { voices: { resin: 0 } }), 1); assert.throws(() => gainOf(sounds, 'main', 'nope'));
});

test('the gentle library is tones only, swells slowly, and is well under half the main one\'s peak', () => {
  const L = library(sounds, 'gentle'); assert.deepEqual(L.cues.map((c) => c.id), sounds.cues.map((c) => c.id)); assert.deepEqual(L.held, []);
  for (const c of L.cues) { assert.ok(c.events.every((e) => e.kind === 'tone' && e.rise >= 25), c.id); if (c.events.length) assert.ok(peak(render(L, c.id, RATE)) < 0.4 * peak(render(sounds, c.id, RATE)), c.id); }
});

function fakeContext() { const made = []; const param = () => ({ value: 0, setTargetAtTime() {} }); return { made, sampleRate: RATE, currentTime: 0, state: 'running', destination: {}, resume() {}, close() {}, createBuffer: (c, n) => ({ data: new Float32Array(n), copyToChannel(s) { this.data = s; }, getChannelData() { return this.data; } }), createBufferSource: () => ({ connect() {}, start() {}, stop() {} }), createBiquadFilter: () => ({ connect() {}, Q: param(), frequency: param() }), createGain() { const g = { connect() {}, gain: param() }; made.push(g); return g; } }; }
test('the player opens nothing until it is turned on, holds the ceiling, and rests a repeated gentle cue', () => {
  let opened = 0, t = 0; const ctx = fakeContext(), p = createPlayer({ sounds, context: () => { opened += 1; return ctx; }, now: () => t });
  assert.equal(p.play('tap'), false); p.hold('swipe').move(1); assert.equal(opened, 0);
  p.set({ enabled: true, volume: { overall: 1.5, voices: { resin: 1.5 }, cues: { tap: 1.5 } } }); assert.equal(p.play('tap'), true); assert.equal(opened, 1); assert.ok(ctx.made.at(-1).gain.value * 0.15 <= ceilingOf(sounds, 'main') * 1.1);
  p.set({ library: 'gentle', volume: {} }); assert.equal(p.play('detent'), false); const got = []; for (let i = 0; i < 6; i++) got.push(p.play('toggle-on')); assert.deepEqual(got, [true, true, true, true, true, false]); t += 4000; assert.equal(p.play('toggle-on'), true);
  assert.throws(() => p.play('nope'));
});

test('every haptic cue has a pattern no longer than its sound, and an answer for every platform', () => {
  assert.deepEqual(haptics.cues.map((c) => c.id), sounds.cues.map((c) => c.id));
  for (const h of haptics.cues) { const c = sounds.cues.find((q) => q.id === h.id); assert.ok(h.pattern.length); for (const e of h.pattern) assert.ok((e.to ?? e.at) <= c.ms && e.i <= 1 && e.s <= 1, h.id); for (const P of haptics.platforms) assert.ok(P.key === 'own' || P.key in h, `${h.id} on ${P.id}`); assert.ok(h.feel && h.wave.every(([ms, a]) => ms > 0 && a >= 0 && a <= 255), `${h.id} waveform`); assert.ok(h.wave.reduce((n, w) => n + w[0], 0) <= c.ms + 20, `${h.id} waveform length`); }
  const top = (id) => Math.max(...haptics.cues.find((h) => h.id === id).wave.map((w) => w[1]));
  assert.ok(Math.min(...['toggle-on', 'limit', 'success', 'danger', 'drop'].map(top)) > 230, 'the pronounced are pronounced'); assert.ok(Math.max(...['focus', 'release', 'arrive', 'detent'].map(top)) < 120, 'the gentle are gentle');
});

test('a contact lands when its animation arrives, in the sound and in the hand, with no more travel than before', () => {
  const motion = JSON.parse(fs.readFileSync(path.join(npm, 'tokens/motion-recipes.json'), 'utf8')).recipes, seven = sounds.cues.filter((c) => c.lands); assert.equal(seven.length, 7);
  for (const c of seven) { const h = haptics.cues.find((q) => q.id === c.id), q = landed(c, true); assert.deepEqual(h.lands, c.lands); assert.deepEqual(landed(h, true).pattern, h.landed.pattern);
    if (c.lands.with !== 'sheet-in') assert.ok(motion.some((r) => r.id === c.lands.with), c.lands.with); if (c.id !== 'danger') assert.equal(c.lands.at[0], sounds.arrivals[c.lands.with]);
    c.lands.at.forEach((at, i) => { assert.ok(at >= c.lands.from[i], c.id); assert.ok(q.events.some((e) => e.kind === 'strike' && Math.abs(e.at - at) <= 12), `${c.id} sounds at ${at}`); assert.ok(h.landed.pattern.some((e) => Math.abs(e.at - at) <= 2), `${c.id} is felt at ${at}`); });
    const travel = (x) => x.events.reduce((n, e) => n + (e.kind === 'slide' ? e.gain ** 2 * e.ms : 0), 0); assert.ok(travel(q) <= travel(c) * 1.02, c.id); assert.equal(landed(c, 0), c); assert.equal(landed(c), c); }
  const g = library(sounds, 'gentle').cues.find((c) => c.id === 'toggle-on'); assert.deepEqual(landed({ ...g, lands: seven[0].lands }, true).events, g.events);
});

test('nothing else in core loads the sounds', () => {
  for (const f of ['assets/prismata.js', 'assets/prismata.css', 'assets/motion.js', 'assets/tokens.js', 'engines.js', 'exports/prismata-tokens.ts', 'exports/prismata-tokens.swift', 'exports/prismata-tokens.kt', 'exports/prismata-tokens.rs']) assert.doesNotMatch(fs.readFileSync(path.join(npm, f), 'utf8'), /core\/sound|sounds\.json|assets\/sounds/, f);
});

test('the Swift product finds every recording and gives the same gains', { skip: !has('swift') || process.platform !== 'darwin' }, () => {
  const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'sounds-swift-')); fs.mkdirSync(path.join(dir, 'Sources/Run'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'Package.swift'), `// swift-tools-version:5.9\nimport PackageDescription\nlet package = Package(name: "Run", platforms: [.macOS(.v13)], targets: [.target(name: "PrismataSounds", path: "Sounds", resources: [.copy("Sounds")]), .executableTarget(name: "Run", dependencies: ["PrismataSounds"])])\n`);
  fs.cpSync(swift, path.join(dir, 'Sounds'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'Sources/Run/main.swift'), `import Foundation\nimport PrismataSounds\nfor l in PrismataSoundLibrary.allCases { for c in PrismataSoundCue.allCases { for t in 1...PrismataSounds.takes(in: l) { print(l.rawValue, c.rawValue, c.voice.rawValue, t, PrismataSounds.url(for: c, in: l, take: t) != nil, PrismataSounds.url(for: c, in: l, take: t, landed: true) != nil, c.lands) } } }\nprint("gain", PrismataSoundVolume(overall: 0.5, voices: [.resin: 0.5], cues: [.tap: 1.5]).gain(for: .tap), PrismataSounds.recipes != nil)\n`);
  const out = execFileSync('swift', ['run', '--package-path', dir, 'Run'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n');
  assert.equal(out.pop(), 'gain 0.375 true');
  for (const line of out) { const [l, id, voice, , found, late, lands] = line.split(' '), c = library(sounds, l).cues.find((q) => q.id === id); assert.equal(voice, c.voice, line); assert.equal(found, String(c.events.length > 0), line); assert.equal(late, found, line); assert.equal(lands, String(!!sounds.cues.find((q) => q.id === id).lands), line); }
  fs.rmSync(dir, { recursive: true, force: true });
});

test('PrismataHaptics is the haptic record, typed for Swift: every cue, its default and its pattern', async () => {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const H = JSON.parse(fs.readFileSync(new URL('../packages/npm/tokens/haptics.json', import.meta.url), 'utf8'));
  const swift = fs.readFileSync(new URL('../packages/swift/Sources/PrismataHaptics/PrismataHaptics.swift', import.meta.url), 'utf8');
  assert.equal(swift, require('../tools/build-haptics-swift.cjs').build(), 'PrismataHaptics.swift is what the generator writes from haptics.json');
  const pkg = fs.readFileSync(new URL('../packages/swift/Package.swift', import.meta.url), 'utf8');
  assert.match(pkg, /\.library\(name: "PrismataHaptics"/, 'a product of its own');
  for (const c of H.cues) {
    const name = c.id.replace(/-([a-z])/g, (_, x) => x.toUpperCase());
    const row = swift.split('\n').find((l) => l.includes(`case .${name}: PrismataHaptic(`));
    assert.ok(row, `${c.id} has a row`);
    assert.ok(row.includes(`on: ${!!c.on},`), `${c.id} plays by default only where the record says`);
    assert.equal((row.split('landed:')[0].match(/\.(transient|continuous)\(/g) || []).length, c.pattern.length, `${c.id} carries every event`);
  }
});

/* A folder named Resources at the top of an iOS or tvOS bundle is refused by codesign, and a Mac build does
   not show it (Prismata SwiftUI, 23 December 2026). */
test('no Swift product copies a folder named Resources, and the sounds build for iOS where Xcode is installed', { timeout: 600000 }, (t) => {
  const pkg = path.join(root, 'packages/swift');
  assert.doesNotMatch(fs.readFileSync(path.join(pkg, 'Package.swift'), 'utf8'), /copy\("Resources"\)/);
  if (process.platform !== 'darwin') return t.diagnostic('not a Mac: the iOS build is skipped');
  try { execFileSync('xcrun', ['--sdk', 'iphonesimulator', '--show-sdk-path'], { stdio: 'ignore' }); } catch { return t.diagnostic('no iOS SDK: the iOS build is skipped'); }
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-ios-'));
  execFileSync('xcodebuild', ['-scheme', 'PrismataSounds', '-destination', 'generic/platform=iOS Simulator', '-derivedDataPath', out, 'build'], { cwd: pkg, stdio: 'pipe' });
  const bundle = path.join(out, 'Build/Products/Debug-iphonesimulator/PrismataCore_PrismataSounds.bundle');
  execFileSync('codesign', ['--force', '--sign', '-', bundle], { stdio: 'pipe' });
  fs.rmSync(out, { recursive: true, force: true });
});
