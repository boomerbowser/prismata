// Core's package for Rust carries the baseline record's own values, at core's version, and reads
// no other core package. `node tools/build-cargo.mjs --check` (in `npm test`) holds the generated
// files to a fresh build; this holds them to the record directly, without the token files between.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { version, record } from '../tools/build-cargo.mjs';

const root = path.resolve(import.meta.dirname, '..');
const cargo = path.join(root, 'packages/cargo');
const read = (...parts) => fs.readFileSync(path.join(cargo, ...parts), 'utf8');
const norm = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Every `pub const` of a generated file, by its module path, as its Rust text. */
function consts(text) {
  const found = new Map();
  const stack = [];
  for (const line of text.split('\n')) {
    const indent = line.length - line.trimStart().length;
    while (stack.length && stack[stack.length - 1].indent >= indent && line.trim() === '}') stack.pop();
    const mod = /^pub mod (\w+) \{$/.exec(line.trim());
    if (mod) { stack.push({ name: norm(mod[1].replace(/^r#/, '')), indent }); continue; }
    const item = /^pub const (\w+): [^=]+ = (.*);$/.exec(line.trim());
    if (item) found.set([...stack.map((s) => s.name), norm(item[1])].join('.'), item[2]);
  }
  return found;
}

/** The record's literal colours and lengths, by path. */
function leaves(node, at = [], out = []) {
  if (node === null || typeof node !== 'object') return out;
  if (typeof node.$type === 'string') {
    if (node.$type === 'color' && /^#[0-9a-f]{6}$/i.test(node.value)) out.push([at, 'color', node.value.toUpperCase()]);
    if (node.$type === 'dimension' && typeof node.value === 'number' && node.unit === 'pt') out.push([at, 'length', node.value]);
    return out;
  }
  for (const [key, value] of Object.entries(node)) if (!key.startsWith('$')) leaves(value, [...at, key], out);
  return out;
}

const rustColour = (hex) => `Color::rgb(0x${hex.slice(1, 3)}, 0x${hex.slice(3, 5)}, 0x${hex.slice(5, 7)})`;
const rustLength = (n) => `Length::Px(${Number.isInteger(n) ? n.toFixed(1) : String(n)})`;

test('the crate is at core\'s version and names the record it was written from', () => {
  assert.match(read('Cargo.toml'), new RegExp(`\\[workspace\\.package\\]\\nversion = "${version.replace(/\./g, '\\.')}"`));
  const mod = read('prismata-core/src/generated/mod.rs');
  assert.match(mod, new RegExp(`pub const CORE_VERSION: &str =\\s+"${version.replace(/\./g, "\\.")}";`));
  assert.match(mod, new RegExp(`pub const CORE_RECORD: &str =\\s+"${record}";`));
});

test('every literal colour and length of the record is in the crate with the record\'s value', () => {
  const values = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/values.json'), 'utf8'));
  const rust = consts(read('prismata-core/src/generated/tokens.rs'));
  const wanted = leaves(values);
  const missing = [];
  const wrong = [];
  for (const [at, kind, value] of wanted) {
    const got = rust.get(at.map(norm).join('.'));
    const want = kind === 'color' ? rustColour(value) : rustLength(value);
    if (got === undefined) missing.push(at.join('.'));
    else if (got !== want) wrong.push(`${at.join('.')}: the record has ${want}, the crate ${got}`);
  }
  assert.ok(wanted.length > 500, `only ${wanted.length} values were compared`);
  assert.deepEqual(wrong, []);
  assert.deepEqual(missing, []);
});

test('the crate does not come from another core package', () => {
  for (const file of fs.readdirSync(path.join(cargo, 'prismata-core/src/generated'))) {
    const head = read('prismata-core/src/generated', file).split('\n').slice(0, 3).join('\n');
    assert.ok(head.includes(`baseline record ${record}`), `${file} does not name the record`);
    assert.ok(!/@prismata\/core|sha512-/.test(head), `${file} names an npm package`);
  }
  for (const file of ['codegen/src/main.rs', 'Cargo.toml', 'prismata-core/Cargo.toml']) {
    assert.ok(!/registry\.npmjs\.org|\.tgz/.test(read(file)), `${file} downloads a package`);
  }
});

test('the window-edge floor (S-14) is the nest floor, in the record, the token file, the theme and the crate', () => {
  const floors = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/values.json'), 'utf8')).floors;
  const flat = JSON.parse(fs.readFileSync(path.join(root, 'packages/npm/tokens/prismata.json'), 'utf8')).floors;
  const rust = consts(read('prismata-core/src/generated/tokens.rs'));
  for (const [density, want] of [['comfortable', 16], ['compact', 8]]) {
    assert.equal(floors[density].window.value, want);
    assert.equal(floors[density].window.value, floors[density].nest.value, 'S-14 is the same number as S-6');
    assert.equal(flat[density].window, want);
    assert.equal(flat[density].small.window, undefined, 'S-14 has no small value');
    assert.equal(rust.get(`floors.${density}.window`), `Length::Px(${want}.0)`);
  }
  const theme = fs.readFileSync(path.join(root, 'packages/npm/assets/prismata-theme.css'), 'utf8');
  assert.ok(theme.includes('--pr-floor-window: 16px;'));
  assert.ok(!/--pr-floor-small-window|--pr-floor-window: undefined/.test(theme));
  const requirements = JSON.parse(fs.readFileSync(path.join(root, 'baseline/record/seed.json'), 'utf8')).spacingProposal.requirements;
  assert.ok(requirements.some((r) => r.id === 'S-14' && /16pt from the window/.test(r.rule)), 'the Spacing Guide states S-14');
});
