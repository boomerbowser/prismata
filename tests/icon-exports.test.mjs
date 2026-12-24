// The icon set for every platform: every icon is a file the package exports, and the same drawings
// are path data (tokens/icon-geometry.json) with Rust, Kotlin and Swift forms. The reader of SVG
// path data is held to named cases; where rustc or swiftc is installed, a program reads every icon
// back through the generated code and the test compares it with the JSON.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parsePath, readDrawing, serialise, arcToCubics, LUCIDE, IDENTITY } = require('../tools/icon-geometry.cjs');
const { build, OUT } = require('../tools/build-icon-exports.cjs');
const root = path.resolve(import.meta.dirname, '..');
const npm = path.join(root, 'packages/npm');
const manifest = JSON.parse(fs.readFileSync(path.join(npm, 'assets/icons/manifest.json'), 'utf8'));
const built = build();
const geometry = JSON.parse(built.files[OUT.json]);
const env = { ...process.env, PATH: `${process.env.HOME}/.cargo/bin:${process.env.PATH}` };
const has = (cmd) => { try { execFileSync(cmd, ['--version'], { stdio: 'ignore', env }); return true; } catch { return false; } };
const scratch = () => fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'icons-'));
const d = (s) => serialise(parsePath(s));

test('the committed icon exports are what a fresh build writes', () => {
  for (const [file, text] of Object.entries(built.files)) assert.equal(fs.readFileSync(file, 'utf8'), text, path.relative(root, file));
});

test('every icon in the manifest is a file and has geometry, and nothing else does', () => {
  const ids = manifest.icons.map((i) => i.id).sort();
  assert.equal(ids.length, 1066);
  assert.deepEqual(Object.keys(geometry.icons).sort(), ids);
  for (const id of ids) assert.ok(fs.existsSync(path.join(npm, 'assets/icons', `${id}.svg`)), `${id}.svg`);
  const files = fs.readdirSync(path.join(npm, 'assets/icons')).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort();
  assert.deepEqual(files, ids);
  assert.equal(Object.values(geometry.icons).filter((i) => i.source === 'prismata').length, 123);
  for (const [id, i] of Object.entries(geometry.icons)) {
    assert.ok(i.stroke || i.fill, `${id} draws nothing`);
    if (i.small) assert.equal(geometry.icons[i.small].smallOf, id);
    assert.match(`${i.stroke} ${i.fill}`.trim(), /^([MLCZ]( -?\d+(\.\d+)?)* ?)*$/, `${id}: only M, L, C and Z`);
  }
  assert.equal(Object.values(geometry.icons).filter((i) => i.small).length, 6);
});

test("Prismata's own files draw what the sprite's symbols draw", () => {
  const sprite = fs.readFileSync(path.join(npm, 'assets/icons.svg'), 'utf8');
  for (const [, id, inner] of sprite.matchAll(/<symbol id="([^"]+)"[^>]*>([\s\S]*?)<\/symbol>/g)) {
    const file = fs.readFileSync(path.join(npm, 'assets/icons', `${id}.svg`), 'utf8');
    assert.ok(file.includes(`>${inner}</svg>`), id);
    assert.match(file, /viewBox="0 0 24 24"/);
  }
});

test('the package exports the sprite, every file, the geometry and the native forms', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(npm, 'package.json'), 'utf8'));
  assert.equal(pkg.exports['./icons.svg'], './assets/icons.svg');
  assert.equal(pkg.exports['./icons/*'], './assets/icons/*');
  assert.equal(pkg.exports['./icons/geometry'], './tokens/icon-geometry.json');
  assert.equal(pkg.exports['./rust/icons'], './exports/prismata-icons.rs');
  assert.equal(pkg.exports['./kotlin/icons'], './exports/prismata-icons.kt');
  /* Through Node's own resolution, as a bundler or a build script would. */
  const req = createRequire(path.join(npm, 'probe.js'));
  assert.equal(req.resolve('@prismata/core/icons/close.svg'), path.join(npm, 'assets/icons/close.svg'));
  assert.equal(req.resolve('@prismata/core/icons/a-arrow-down.svg'), path.join(npm, 'assets/icons/a-arrow-down.svg'));
  assert.equal(req.resolve('@prismata/core/icons.svg'), path.join(npm, 'assets/icons.svg'));
  assert.equal(req.resolve('@prismata/core/icons/geometry'), path.join(npm, 'tokens/icon-geometry.json'));
  assert.equal(req.resolve('@prismata/core/icons'), path.join(npm, 'assets/icons/manifest.json'));
  const swift = fs.readFileSync(path.join(root, 'packages/swift/Package.swift'), 'utf8');
  assert.match(swift, /\.library\(name: "PrismataIcons", targets: \["PrismataIcons"\]\)/);
  assert.ok(fs.existsSync(path.join(root, 'packages/swift/LICENSES/lucide-LICENSE.txt')));
});

test('the path reader: implicit linetos, H and V, relative moves after Z', () => {
  assert.equal(d('M1 2 3 4h2v-1'), 'M 1 2 L 3 4 L 5 4 L 5 3');
  assert.equal(d('m1 1 2 0z m1 1 l1 0'), 'M 1 1 L 3 1 Z M 2 2 L 3 2');
});

test('the path reader: compact numbers and arc flags written together', () => {
  const a = parsePath('M2 16a.5.5 0 0 1 .923 0');
  const b = parsePath('M2 16a0.5 0.5 0 0 1 0.923 0');
  assert.deepEqual(a, b);
  assert.deepEqual(parsePath('M0 0a1 1 0 011 1'), parsePath('M0 0a1 1 0 0 1 1 1'));
  assert.deepEqual(parsePath('M.5-.5L-1e1 2E-1'), [['M', 0.5, -0.5], ['L', -10, 0.2]]);
});

test('the path reader: Q and T become exact cubics, S reflects its control', () => {
  const [, c] = parsePath('M0 0Q3 3 6 0');
  assert.deepEqual(c, ['C', 2, 2, 4, 2, 6, 0]);
  const [, , t] = parsePath('M0 0Q3 3 6 0T12 0');
  assert.deepEqual(t.map((v) => (typeof v === 'number' ? Math.round(v * 1e9) / 1e9 : v)), ['C', 8, -2, 10, -2, 12, 0]);
  const [, , s] = parsePath('M0 0C1 1 2 1 3 0S5 -1 6 0');
  assert.deepEqual(s.slice(1, 3), [4, -1]);
});

test('arcs become cubics within 5e-4 of the radius', () => {
  for (const [x1, y1, r, large, sweep, x2, y2, cx, cy] of [
    [22, 12, 10, true, false, 17, 20.66, 12, 12],
    [3, 12, 9, false, true, 21, 12, 12, 12],
    [12, 3, 9, true, false, 12.001, 3, 12, 12],
  ]) {
    let x = x1, y = y1, worst = 0;
    for (const [a, b, c, e, fx, fy] of arcToCubics(x1, y1, r, r, 0, large, sweep, x2, y2)) {
      for (let t = 0; t <= 1; t += 0.02) {
        const u = 1 - t;
        const px = u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * fx;
        const py = u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * fy;
        worst = Math.max(worst, Math.abs(Math.hypot(px - cx, py - cy) - r));
      }
      x = fx; y = fy;
    }
    assert.ok(worst / r < 5e-4, `arc from ${x1},${y1}: ${worst}`);
    assert.deepEqual([x, y], [x2, y2]);
  }
});

test('shapes, fills and transforms', () => {
  const r = readDrawing('<rect x="2" y="2" width="20" height="10" rx="3"/>', IDENTITY);
  assert.match(serialise(r.stroke), /^M 5 2 L 19 2 C /);
  const dot = readDrawing('<path d="M0 0h1"/><circle cx="12" cy="20" r="1.5" fill="currentColor" stroke="none"/>', IDENTITY);
  assert.equal(serialise(dot.stroke), 'M 0 0 L 1 0');
  assert.match(serialise(dot.fill), /^M 13.5 20 C /);
  const both = readDrawing('<path d="M12 1a11 11 0 0 1 0 22Z" fill="currentColor"/>', IDENTITY);
  assert.ok(both.fill.length && both.stroke.length, 'a part that fills and strokes is in both');
  const turned = readDrawing('<g transform="rotate(90 12 12)"><path d="M12 2v4"/></g><path d="M0 0h1"/>', IDENTITY);
  assert.equal(serialise(turned.stroke), 'M 22 12 L 18 12 M 0 0 L 1 0');
  assert.equal(serialise(readDrawing('<path d="M1 1 23 23"/>', LUCIDE).stroke), 'M 0 0 L 24 24');
  assert.equal(serialise(readDrawing('<polygon points="1,1 3,1 2,2"/>', IDENTITY).stroke), 'M 1 1 L 3 1 L 2 2 Z');
});

test('Rust reads back every icon', { skip: !has('rustc') && 'rustc is not installed' }, () => {
  const dir = scratch();
  fs.writeFileSync(path.join(dir, 'main.rs'), `#[path = ${JSON.stringify(OUT.rust)}] mod icons;
fn main() {
    let mut segs = 0;
    for i in icons::ICONS { segs += icons::segments(i.stroke).len() + icons::segments(i.fill).len(); }
    assert!(icons::icon("close").is_some() && icons::icon("not-an-icon").is_none());
    assert!(icons::ICONS.windows(2).all(|w| w[0].id < w[1].id));
    println!("{} {}", icons::ICONS.len(), segs);
}
`);
  execFileSync('rustc', ['--edition', '2021', '-O', '-o', path.join(dir, 'main'), path.join(dir, 'main.rs')], { env, stdio: 'pipe' });
  const [count, segs] = execFileSync(path.join(dir, 'main'), { encoding: 'utf8' }).trim().split(' ').map(Number);
  const want = Object.values(geometry.icons).reduce((n, i) => n + `${i.stroke} ${i.fill}`.split(' ').filter((t) => /^[MLCZ]$/.test(t)).length, 0);
  assert.equal(count, 1066);
  assert.equal(segs, want);
});

test('Swift draws every icon', { skip: (process.platform !== 'darwin' || !has('swiftc')) && 'swiftc is not installed' }, () => {
  const dir = scratch();
  fs.writeFileSync(path.join(dir, 'main.swift'), `import SwiftUI
var drawn = 0, empty = 0
for id in PrismataIcon.ids {
    guard let icon = PrismataIcon.named(id) else { fatalError(id) }
    let rect = CGRect(x: 0, y: 0, width: 48, height: 48)
    let p = PrismataIconShape(icon.stroke).path(in: rect), f = PrismataIconShape(icon.fill).path(in: rect)
    if p.isEmpty && f.isEmpty { empty += 1 } else { drawn += 1 }
}
let close = PrismataIconShape(PrismataIcon.named("close")!.stroke).path(in: CGRect(x: 0, y: 0, width: 48, height: 48)).boundingRect
print(PrismataIcon.count, drawn, empty, PrismataIcon.named("nope") == nil, Int(close.minX), Int(close.maxX))
`);
  execFileSync('swiftc', ['-O', '-o', path.join(dir, 'main'), OUT.swift, path.join(dir, 'main.swift')], { env, stdio: 'pipe' });
  /* close is drawn from 5 to 19 on the 24 grid: 10 to 38 at 48pt. */
  assert.equal(execFileSync(path.join(dir, 'main'), { encoding: 'utf8' }).trim(), '1066 1066 0 true 10 38');
});
