// N-1 (proposals/2026-12-21-native-export-request.md): the typed Swift and Rust exports are the
// committed files, cover what the request names, and say what the token files say. Where swiftc
// or rustc is installed, a generated program reads back every one of the values and the test
// compares each with its source.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { build, leaves, swiftName, rustMod, rustConst } = require('../tools/build-typed-exports.cjs');
const root = path.resolve(import.meta.dirname, '..');
const built = build();
const all = leaves(built.tree);
const scratch = () => fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'typed-'));
const has = (cmd) => { try { execFileSync(cmd, ['--version'], { stdio: 'ignore', env: { ...process.env, PATH: `${process.env.HOME}/.cargo/bin:${process.env.PATH}` } }); return true; } catch { return false; } };

test('the committed typed exports are what a fresh build writes', () => {
  for (const [rel, text] of Object.entries(built.swift)) assert.equal(fs.readFileSync(path.join(root, 'packages/swift', rel), 'utf8'), text, `packages/swift/${rel}`);
  assert.equal(fs.readFileSync(path.join(root, 'packages/npm/exports/prismata-tokens.rs'), 'utf8'), built.rust);
});

test('they hold palette roles per palette and mode, elevation layers, floors and states', () => {
  const paths = new Set(all.map(([p]) => p));
  const flat = JSON.parse(fs.readFileSync(path.join(root, 'packages/npm/tokens/prismata.json'), 'utf8'));
  for (const palette of Object.keys(flat.palettes)) for (const mode of ['light', 'dark']) {
    assert.ok(paths.has(`tokens.primitive.palette.${palette}.${mode}.primary`), `${palette} ${mode} primary`);
    assert.ok(paths.has(`states.${palette}.${mode}.hover.shadow`), `${palette} ${mode} hover`);
  }
  assert.ok(all.some(([p, v]) => p.startsWith('tokens.primitive.elevation.') && v.t === 'shadow' && v.layers.length > 0));
  assert.ok(paths.has('floors.comfortable.textEdge') && paths.has('floors.compact.small.mark'));
  assert.ok(all.every(([, v]) => v.t !== 'string' || !/^-?[\d.]+(px|ms|em)$/.test(v.v)), 'a value with a unit was left as a string');
});

/* What a program prints for a value, one line each; compared numerically. */
const expected = (v) => {
  switch (v.t) {
    case 'color': return [v.r, v.g, v.b, v.a].join(' ');
    case 'length': return String(v.pt);
    case 'em': return String(v.em);
    case 'duration': return String(v.ms);
    case 'number': return String(v.v);
    case 'bezier': return [v.x1, v.y1, v.x2, v.y2].join(' ');
    case 'bool': return String(v.v);
    case 'string': return v.v;
    case 'shadow': return [v.layers.length, ...v.layers.flatMap((l) => [l.x, l.y, l.blur, l.spread])].join(' ');
    default: throw new Error(v.t);
  }
};
const same = (got, want, where) => {
  const [g, w] = [got.split(' '), want.split(' ')];
  assert.equal(g.length, w.length, `${where}: ${got} against ${want}`);
  g.forEach((x, i) => {
    if (Number.isFinite(Number(w[i])) && w[i] !== '') assert.equal(Number(x), Number(w[i]), `${where}: ${got} against ${want}`);
    else assert.equal(x, w[i], `${where}: ${got} against ${want}`);
  });
};

test('Rust reads back every value', { skip: !has('rustc') && 'rustc is not installed' }, () => {
  const dir = scratch();
  const line = ([p, v]) => {
    const parts = p.split('.');
    const id = [...parts.slice(0, -1).map(rustMod), rustConst(parts.at(-1))].join('::');
    const x = `prismata::${id}`;
    const f = { color: `format!("{} {} {} {}", ${x}.r, ${x}.g, ${x}.b, ${x}.a)`, length: `format!("{}", ${x}.pt)`, em: `format!("{}", ${x}.em)`, duration: `format!("{}", ${x}.ms)`,
      number: `format!("{}", ${x})`, bezier: `format!("{} {} {} {}", ${x}.x1, ${x}.y1, ${x}.x2, ${x}.y2)`, bool: `format!("{}", ${x})`, string: `format!("{}", ${x})`,
      shadow: `{ let s = ${x}; let mut o = format!("{}", s.len()); for l in s { o += &format!(" {} {} {} {}", l.x, l.y, l.blur, l.spread); } o }` }[v.t];
    return `    println!("{}", ${f});`;
  };
  fs.writeFileSync(path.join(dir, 'main.rs'), `#[path = ${JSON.stringify(path.join(root, 'packages/npm/exports/prismata-tokens.rs'))}]\n#[allow(dead_code)]\nmod prismata;\nfn main() {\n${all.map(line).join('\n')}\n}\n`);
  const env = { ...process.env, PATH: `${process.env.HOME}/.cargo/bin:${process.env.PATH}` };
  execFileSync('rustc', ['--edition', '2021', '-O', '-o', path.join(dir, 'read'), path.join(dir, 'main.rs')], { env, stdio: 'pipe' });
  const out = execFileSync(path.join(dir, 'read'), { encoding: 'utf8', maxBuffer: 1 << 26 }).trimEnd().split('\n');
  assert.equal(out.length, all.length);
  all.forEach((leaf, i) => same(out[i], expected(leaf[1]), leaf[0]));
});

test('Swift reads back every value', { skip: !has('swiftc') && 'swiftc is not installed' }, () => {
  const dir = scratch();
  const line = ([p, v]) => {
    const x = ['Prismata', ...p.split('.').map(swiftName)].join('.');
    const f = { color: `"\\(${x}.red) \\(${x}.green) \\(${x}.blue) \\(${x}.alpha)"`, length: `"\\(${x}.pt)"`, em: `"\\(${x}.em)"`, duration: `"\\(${x}.ms)"`,
      number: `"\\(${x})"`, bezier: `"\\(${x}.x1) \\(${x}.y1) \\(${x}.x2) \\(${x}.y2)"`, bool: `"\\(${x})"`, string: x,
      shadow: `([String(${x}.count)] + ${x}.flatMap { ["\\($0.x)", "\\($0.y)", "\\($0.blur)", "\\($0.spread)"] }).joined(separator: " ")` }[v.t];
    return `print(${f})`;
  };
  const sources = path.join(root, 'packages/swift/Sources/PrismataCore');
  fs.writeFileSync(path.join(dir, 'main.swift'), all.map(line).join('\n') + '\n');
  execFileSync('swiftc', ['-O', '-o', path.join(dir, 'read'), path.join(sources, 'PrismataTypes.swift'), path.join(sources, 'Prismata.swift'), path.join(dir, 'main.swift')], { stdio: 'pipe' });
  const out = execFileSync(path.join(dir, 'read'), { encoding: 'utf8', maxBuffer: 1 << 26 }).trimEnd().split('\n');
  assert.equal(out.length, all.length);
  all.forEach((leaf, i) => same(out[i], expected(leaf[1]), leaf[0]));
});

test('the room (R-70) is the record\'s, in prismata.json and in the typed exports', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const R = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/native.json'), 'utf8')).room;
  const { room } = JSON.parse(fs.readFileSync(path.join(root, 'packages/npm/tokens/prismata.json'), 'utf8'));
  assert.equal(room.factor, R.factor);
  assert.deepEqual([room.grid.width, room.grid.height], R.grid);
  assert.deepEqual(room.safe, R.safe);
  for (const k of ['minTarget', 'rise', 'riseInPanel', 'riseInBar', 'shelfGap']) assert.equal(room[k], R[k], k);
  for (const t of R.type) assert.deepEqual(room.type[t.name], { desk: t.desk, room: t.room }, t.name);
  const swift = fs.readFileSync(path.join(root, 'packages/swift/Sources/PrismataCore/Prismata.swift'), 'utf8');
  const block = swift.slice(swift.indexOf('public enum room {'));
  assert.ok(block.length > 0 && block.includes(`public static let factor: Double = ${R.factor.toFixed(1)}`), 'Swift has the room');
  assert.ok(block.includes(`public static let room: PrismataLength = PrismataLength(pt: ${R.type[0].room.toFixed(1)})`), 'Swift has the room\'s type');
  assert.match(fs.readFileSync(path.join(root, 'packages/npm/exports/prismata-tokens.rs'), 'utf8'), /pub mod room \{[\s\S]*pub mod r#type \{/, 'Rust has the room, its type escaped');
});

test('@prismata/core/typed is the same typed tree, in TypeScript, as numbers (X-1)', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const { build } = require('../tools/build-typed-exports.cjs');
  const ts = fs.readFileSync(path.join(root, 'packages/npm/exports/prismata-typed.ts'), 'utf8');
  assert.equal(ts, build().ts, 'prismata-typed.ts is what the generator writes');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'packages/npm/package.json'), 'utf8'));
  assert.equal(pkg.exports['./typed'], './exports/prismata-typed.ts');
  const room = JSON.parse(fs.readFileSync(path.join(root, 'packages/npm/tokens/prismata.json'), 'utf8')).room;
  assert.match(ts, new RegExp(`export const room = \\{\\n  factor: ${room.factor}(\\.0)? as number,`), 'the room, as numbers');
  for (const k of ['tokens', 'floors', 'states', 'buttonLight', 'sizing', 'room']) assert.match(ts, new RegExp(`^export const ${k} = \\{`, 'm'), k);
});
