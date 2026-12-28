// Core's package for Kotlin carries the baseline record's own values, at core's version, and reads no
// other core package. `node tools/build-kotlin.mjs --check` (in `npm test`) holds its files to a fresh
// build and compiles and tests it; this holds the typed values to the record directly.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { version } from '../tools/build-kotlin.mjs';

const require = createRequire(import.meta.url);
const { build } = require('../tools/build-typed-exports.cjs');
const root = path.resolve(import.meta.dirname, '..');
const kotlin = path.join(root, 'packages/kotlin');
const read = (...parts) => fs.readFileSync(path.join(kotlin, ...parts), 'utf8');
const norm = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Every `val` of the typed file, by its object path, as its Kotlin text. */
function vals(text) {
  const found = new Map();
  const stack = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (trimmed === '}') { stack.pop(); continue; }
    const object = /^public object `?(\w+)`? \{$/.exec(trimmed);
    if (object) { stack.push(norm(object[1])); continue; }
    const item = /^public (?:const )?val `?(\w+)`?: [^=]+ = (.*)$/.exec(trimmed);
    if (item) found.set([...stack, norm(item[1])].join('.'), item[2]);
  }
  return found;
}

/** The record's literal colours and lengths, by path. */
function leaves(node, at = [], out = []) {
  if (node === null || typeof node !== 'object') return out;
  if (typeof node.$type === 'string') {
    if (node.$type === 'color' && /^#[0-9a-f]{6}$/i.test(node.value)) out.push([at, 'color', node.value]);
    if (node.$type === 'dimension' && typeof node.value === 'number' && node.unit === 'pt') out.push([at, 'length', node.value]);
    return out;
  }
  for (const [key, value] of Object.entries(node)) if (!key.startsWith('$')) leaves(value, [...at, key], out);
  return out;
}

const f64 = (n) => (/[.eE]/.test(String(n)) ? String(n) : `${n}.0`);
const kotlinColour = (hex) => `PrismataColor(${[1, 3, 5].map((i) => f64(parseInt(hex.slice(i, i + 2), 16) / 255)).join(', ')}, 1.0)`;

test('the typed Kotlin files are what the typed build writes, at core\'s version', () => {
  const built = build().kotlin;
  for (const [name, text] of Object.entries(built)) assert.equal(read('src/main/kotlin/prismata/core', name), text, name);
  assert.ok(read('src/main/kotlin/prismata/core/Prismata.kt').includes(`public const val version: String = "${version}"`));
  assert.match(read('build.gradle.kts'), new RegExp(`^version = "${version.replace(/\./g, '\\.')}"$`, 'm'));
  assert.match(read('build.gradle.kts'), /^group = "io\.github\.boomerbowser"$/m);
});

test('every literal colour and length of the record is in the package with the record\'s value', () => {
  const values = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/values.json'), 'utf8'));
  const typed = vals(read('src/main/kotlin/prismata/core/Prismata.kt'));
  const wanted = leaves(values);
  const missing = [];
  const wrong = [];
  for (const [at, kind, value] of wanted) {
    const key = at.map(norm).join('.');
    const got = typed.get(`prismata.tokens.${key}`) ?? typed.get(`prismata.${key}`);
    const want = kind === 'color' ? kotlinColour(value) : `PrismataLength(${f64(value)})`;
    if (got === undefined) missing.push(at.join('.'));
    else if (got !== want) wrong.push(`${at.join('.')}: the record has ${want}, the package ${got}`);
  }
  assert.ok(wanted.length > 500, `only ${wanted.length} values were compared`);
  assert.deepEqual(wrong, []);
  assert.deepEqual(missing, []);
});

test('the package is plain Kotlin and comes from no other core package', () => {
  const gradle = read('build.gradle.kts') + read('settings.gradle.kts');
  assert.ok(!/android|compose/i.test(gradle.replace(/\/\/.*$/gm, '')), 'the build names Android or Compose');
  assert.ok(!/registry\.npmjs\.org|\.tgz|@prismata\/core/.test(gradle), 'the build downloads a package');
  assert.ok(read('src/main/kotlin/prismata/core/PrismataIcons.kt').includes('\npackage prismata.core\n'));
});
