// Build core's package for Rust, the crate `prismata-core` in packages/cargo/.
//
// A Rust library takes core from this crate and from no other core package (Meridian, 27 December
// 2026). Its values are written here, in core's build, from the token data that build writes from
// baseline/record/. Nothing is downloaded, and each generated file names the record it came from.
//
//   node tools/build-cargo.mjs           write the version, src/generated/, assets/ and the conformance vectors
//   node tools/build-cargo.mjs --check   fail when any of them is not what a fresh build writes
//
// It needs cargo (the toolchain of packages/cargo/rust-toolchain.toml). Without one, --check says so
// and passes on a developer's machine, and fails where CI is set, so the gate cannot go quiet there.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const cargoDir = path.join(root, 'packages/cargo');
const crate = path.join(cargoDir, 'prismata-core');
const npm = path.join(root, 'packages/npm');
const check = process.argv.includes('--check');

export const version = JSON.parse(fs.readFileSync(path.join(npm, 'package.json'), 'utf8')).version;
export const record = 'sha256-' + crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'baseline/record/values.json'))).digest('hex');

function findCargo() {
  for (const candidate of ['cargo', path.join(os.homedir(), '.cargo/bin/cargo')]) {
    if (spawnSync(candidate, ['--version'], { stdio: 'ignore' }).status === 0) return candidate;
  }
  return null;
}

function fail(message) {
  console.error(`build-cargo: ${message}`);
  process.exit(1);
}

/** The workspace manifest with core's version in it. */
function manifest() {
  const file = path.join(cargoDir, 'Cargo.toml');
  const text = fs.readFileSync(file, 'utf8');
  const next = text.replace(/(\[workspace\.package\]\nversion = ")[^"]+(")/, `$1${version}$2`);
  if (next === text && !text.includes(`version = "${version}"`)) fail('packages/cargo/Cargo.toml has no [workspace.package] version to set');
  return { file, text, next };
}

function vectors(out) {
  for (const script of ['gen-core-vectors.mjs', 'gen-spring-vectors.mjs']) {
    execFileSync(process.execPath, [path.join(crate, 'vectors', script), npm, out, record], { stdio: ['ignore', 'ignore', 'inherit'] });
  }
}

/** Core's files the crate carries behind its features: each one's place in the crate and its bytes. */
function assets() {
  const files = new Map();
  const take = (to, from) => files.set(to, fs.readFileSync(path.join(npm, from)));
  take('assets/fonts/Manrope-LICENSE.txt', 'assets/fonts/Manrope-LICENSE.txt');
  take('assets/grain.svg', 'assets/grain.svg');
  take('assets/surface-recipes.json', 'tokens/surface-recipes.json');
  take('assets/icon-geometry.json', 'tokens/icon-geometry.json');
  take('assets/licenses/lucide-LICENSE.txt', 'licenses/lucide-LICENSE.txt');
  take('assets/sounds.json', 'tokens/sounds.json');
  const sounds = ['main', 'gentle'].flatMap((set) => fs.readdirSync(path.join(npm, 'assets/sounds', set)).filter((f) => f.endsWith('.wav')).sort().map((f) => `${set}/${f}`));
  for (const f of sounds) take(`assets/sounds/${f}`, `assets/sounds/${f}`);
  const registers = fs.readdirSync(path.join(root, 'platforms')).filter((f) => f.endsWith('.json')).sort();
  for (const f of registers) files.set(`assets/registers/${f}`, fs.readFileSync(path.join(root, 'platforms', f)));
  // The icons, as core's icon build writes them for Rust. The crate is `no_std`, so `Vec` is named; the
  // lints the file was not written under are allowed where lib.rs declares the module.
  const icons = fs.readFileSync(path.join(npm, 'exports/prismata-icons.rs'), 'utf8');
  if (!icons.includes('#![allow(clippy::all, dead_code)]\n')) fail('exports/prismata-icons.rs no longer opens with the attribute build-cargo replaces');
  files.set('src/icons.rs', Buffer.from(icons.replace('#![allow(clippy::all, dead_code)]\n', 'use alloc::vec::Vec;\n')));
  const listed = (dir) => fs.readdirSync(path.join(npm, 'tokens', dir)).filter((f) => f.endsWith('.json')).sort();
  const catalogue = listed('catalogue');
  const components = listed('components');
  for (const f of catalogue) take(`assets/catalogue/${f}`, `tokens/catalogue/${f}`);
  for (const f of components) take(`assets/components/${f}`, `tokens/components/${f}`);
  const table = (dir, names, macro = 'include_str') => names.map((f) => `    (\n        "${f}",\n        ${macro}!("../assets/${dir}/${f}"),\n    ),\n`).join('');
  files.set('src/assets.rs', Buffer.from(`//! Core's files that a library bundles, each behind a feature that is off by
//! default. Written by core's build (\`tools/build-cargo.mjs\`) from the same
//! release as the rest of the crate; do not edit.

/// Manrope, Prismata's typeface, as the TrueType file an application loads. It
/// is the face inside the WOFF2 that core publishes for the web, byte for byte.
#[cfg(feature = "font")]
pub const MANROPE_TTF: &[u8] = include_bytes!("../assets/fonts/Manrope.ttf");

/// Manrope's licence (the SIL Open Font License), which travels with the file.
#[cfg(feature = "font")]
pub const MANROPE_LICENCE: &str = include_str!("../assets/fonts/Manrope-LICENSE.txt");

/// Frost's grain, as core describes it: an SVG turbulence filter.
#[cfg(feature = "grain")]
pub const GRAIN_SVG: &str = include_str!("../assets/grain.svg");

/// The surface recipes as JSON. The typed form is [\`crate::generated::surfaces\`];
/// this is what core's build wrote it from.
#[cfg(feature = "recipes")]
pub const SURFACE_RECIPES_JSON: &str = include_str!("../assets/surface-recipes.json");

/// Every icon as path data on the 24-unit grid, as JSON. The typed form is
/// [\`crate::icons\`].
#[cfg(feature = "icons")]
pub const ICON_GEOMETRY_JSON: &str = include_str!("../assets/icon-geometry.json");

/// Lucide's licence (ISC, with Feather's MIT notice), which travels with the
/// icons drawn from Lucide.
#[cfg(feature = "icons")]
pub const LUCIDE_LICENCE: &str = include_str!("../assets/licenses/lucide-LICENSE.txt");

/// The sound libraries' description as JSON: each sound's recipe, its takes
/// and the role it plays.
#[cfg(feature = "sounds")]
pub const SOUNDS_JSON: &str = include_str!("../assets/sounds.json");

/// Every sound as a WAV file: its path under the library (\`main/…\` or
/// \`gentle/…\`) and its bytes.
#[cfg(feature = "sounds")]
pub const SOUNDS: &[(&str, &[u8])] = &[
${table('sounds', sounds, 'include_bytes')}];

/// The platform registers as JSON: each system's file name and its text.
#[cfg(feature = "registers")]
pub const REGISTERS: &[(&str, &str)] = &[
${table('registers', registers)}];

/// The component catalogue: each category's file name and its JSON, in core's
/// order.
#[cfg(feature = "catalogue")]
pub const CATALOGUE: &[(&str, &str)] = &[
${table('catalogue', catalogue)}];

/// The component model as JSON: each file's name and its text. The typed form
/// is [\`crate::generated::model\`]; this is what core's build wrote it from.
#[cfg(feature = "catalogue")]
pub const COMPONENT_MODEL: &[(&str, &str)] = &[
${table('components', components)}];
`));
  return files;
}

/** The crate's files that differ from what `want` holds, and any under assets/ that it does not name. */
function staleAssets(want) {
  const stale = [...want].filter(([to, bytes]) => !fs.existsSync(path.join(crate, to)) || !fs.readFileSync(path.join(crate, to)).equals(bytes)).map(([to]) => to);
  const walk = (dir) => fs.readdirSync(path.join(crate, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const extra = fs.existsSync(path.join(crate, 'assets')) ? walk('assets').filter((f) => !want.has(f) && f !== FACE) : [];
  return [...stale, ...extra.map((f) => `${f} (not core's)`)];
}

const FACE = 'assets/fonts/Manrope.ttf';
const GENERATED = ['mod.rs', 'tokens.rs', 'flat.rs', 'data.rs', 'states.rs', 'model.rs', 'surfaces.rs', 'motion.rs', 'geometry.rs', 'haptics.rs', 'stacking.rs'];

/** A copy of the token data with one edit, generated into a scratch folder: the lines that differ from the committed ones. */
function mutated(cargo, env, edit) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prismata-mutation-'));
  try {
    fs.cpSync(path.join(npm, 'tokens'), path.join(dir, 'data/tokens'), { recursive: true });
    fs.copyFileSync(path.join(npm, 'package.json'), path.join(dir, 'data/package.json'));
    edit(path.join(dir, 'data/tokens'));
    const out = path.join(dir, 'generated');
    execFileSync(cargo, ['run', '--quiet', '--locked', '--package', 'prismata-codegen', '--', '--core', path.join(dir, 'data'), '--record', record, '--out', out], { cwd: cargoDir, env, stdio: ['ignore', 'ignore', 'inherit'] });
    const changed = [];
    for (const name of GENERATED) {
      const a = fs.readFileSync(path.join(crate, 'src/generated', name), 'utf8').split('\n');
      const b = fs.readFileSync(path.join(out, name), 'utf8').split('\n');
      if (a.length !== b.length) changed.push({ name, line: `${a.length} lines became ${b.length}` });
      else b.forEach((line, i) => { if (line !== a[i]) changed.push({ name, line: line.trim() }); });
    }
    return changed;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** The generator's mutation checks: one changed colour changes only the lines that carry it, and one changed model entry only the model. */
function mutations(cargo, env) {
  const flat = JSON.parse(fs.readFileSync(path.join(npm, 'tokens/prismata.json'), 'utf8'));
  const old = flat.palettes.prism.modes.dark.primary;
  const colour = old.slice(0, -1) + (old.endsWith('0') ? '1' : '0');
  const hex = colour.replace('#', '').toUpperCase();
  const spellings = [`0x${hex.slice(0, 2)}, 0x${hex.slice(2, 4)}, 0x${hex.slice(4, 6)}`, colour];
  const byColour = mutated(cargo, env, (tokens) => {
    for (const f of ['prismata.json', 'prismata.tokens.json']) fs.writeFileSync(path.join(tokens, f), fs.readFileSync(path.join(tokens, f), 'utf8').replaceAll(old, colour));
  });
  const strays = byColour.filter((c) => !spellings.some((s) => c.line.includes(s)));
  if (!byColour.length || strays.length) fail(`one changed colour (${old} to ${colour}) changed ${byColour.length} lines, these without it:\n${strays.map((c) => `${c.name}: ${c.line}`).join('\n')}`);

  const byEntry = mutated(cargo, env, (tokens) => {
    const file = path.join(tokens, 'components/actions.json');
    const text = fs.readFileSync(file, 'utf8');
    const next = text.replace('"hold": 2000', '"hold": 2001');
    if (next === text) fail('the model-entry mutation found no "hold": 2000 in components/actions.json');
    fs.writeFileSync(file, next);
  });
  const outside = byEntry.filter((c) => c.name !== 'model.rs' || !c.line.includes('2001'));
  if (!byEntry.length || outside.length) fail(`one changed model entry changed ${byEntry.length} lines, these outside it:\n${outside.map((c) => `${c.name}: ${c.line}`).join('\n')}`);
  console.log(`build-cargo: one changed colour changes only its ${byColour.length} lines, and one changed model entry only its ${byEntry.length}`);
}

/** The crate builds on the oldest compiler it declares. */
function oldest(env) {
  const msrv = fs.readFileSync(path.join(cargoDir, 'Cargo.toml'), 'utf8').match(/rust-version = "([^"]+)"/)[1];
  const rustup = (args, stdio = 'ignore') => spawnSync('rustup', args, { cwd: cargoDir, env, stdio });
  if (rustup(['run', msrv, 'cargo', '--version']).status !== 0) {
    if (!process.env.CI) return console.log(`build-cargo: Rust ${msrv} is not installed here, so the crate's oldest compiler is not checked`);
    if (rustup(['toolchain', 'install', msrv, '--profile', 'minimal'], 'inherit').status !== 0) fail(`Rust ${msrv} could not be installed`);
  }
  if (rustup(['run', msrv, 'cargo', 'check', '--locked', '--quiet', '--package', 'prismata-core', '--all-features'], 'inherit').status !== 0) fail(`prismata-core does not build on Rust ${msrv}, the oldest it declares`);
  console.log(`build-cargo: prismata-core builds on Rust ${msrv}`);
}

function run() {
  const m = manifest();
  const cargo = findCargo();
  const env = { ...process.env, PATH: `${path.join(os.homedir(), '.cargo/bin')}${path.delimiter}${process.env.PATH}` };
  const codegen = ['run', '--quiet', '--package', 'prismata-codegen', '--', '--core', npm, '--record', record, '--out', path.join(crate, 'src/generated')];

  if (!check) {
    if (!cargo) fail('cargo is not installed, so the crate cannot be generated');
    fs.writeFileSync(m.file, m.next);
    execFileSync(cargo, codegen, { cwd: cargoDir, env, stdio: 'inherit' });
    const want = assets();
    fs.rmSync(path.join(crate, 'assets'), { recursive: true, force: true });
    for (const [to, bytes] of want) {
      fs.mkdirSync(path.dirname(path.join(crate, to)), { recursive: true });
      fs.writeFileSync(path.join(crate, to), bytes);
    }
    execFileSync(cargo, ['run', '--quiet', '--package', 'prismata-codegen', '--', 'font', path.join(npm, 'assets/fonts/manrope.woff2'), path.join(crate, FACE)], { cwd: cargoDir, env, stdio: 'inherit' });
    vectors(path.join(crate, 'tests/vectors'));
    console.log(`build-cargo: prismata-core ${version} from ${record}`);
    return;
  }

  const stale = staleAssets(assets());
  if (stale.length) fail(`the crate's assets are not core's: ${stale.join(', ')}; run node tools/build-cargo.mjs`);
  if (m.next !== m.text) fail(`packages/cargo/Cargo.toml is not at ${version}; run node tools/build-cargo.mjs`);
  if (!cargo) {
    if (process.env.CI) fail('cargo is not installed, so the crate cannot be checked');
    console.log('build-cargo: no cargo on this machine, so the generated Rust is not checked here');
    return;
  }
  // --locked: a lockfile that is not at this version fails here, not later at `cargo publish --locked`.
  const generated = spawnSync(cargo, [codegen[0], '--locked', ...codegen.slice(1), '--check'], { cwd: cargoDir, env, stdio: 'inherit' });
  if (generated.status !== 0) fail('src/generated/ is not what a fresh build writes; run node tools/build-cargo.mjs');

  const face = spawnSync(cargo, ['run', '--quiet', '--locked', '--package', 'prismata-codegen', '--', 'font', path.join(npm, 'assets/fonts/manrope.woff2'), path.join(crate, FACE), '--check'], { cwd: cargoDir, env, stdio: 'inherit' });
  if (face.status !== 0) fail('assets/fonts/Manrope.ttf is not the face inside core\'s manrope.woff2; run node tools/build-cargo.mjs');
  mutations(cargo, env);

  // V8's transcendental results depend on the platform, so the vectors are compared only under the
  // engine that wrote them. Everywhere else the ports are still tested against the committed ones.
  const committed = path.join(crate, 'tests/vectors');
  const recorded = JSON.parse(fs.readFileSync(path.join(committed, 'state.rangeProgress.json'), 'utf8')).engine;
  const local = `node ${process.version} ${process.platform}-${process.arch}`;
  if (recorded === local) {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'prismata-vectors-'));
    vectors(out);
    const stale = fs.readdirSync(committed).filter((name) => !fs.existsSync(path.join(out, name)) || !fs.readFileSync(path.join(out, name)).equals(fs.readFileSync(path.join(committed, name))));
    fs.rmSync(out, { recursive: true, force: true });
    if (stale.length) fail(`stale conformance vectors: ${stale.join(', ')}; run node tools/build-cargo.mjs`);
  } else {
    console.log(`build-cargo: the vectors were written by ${recorded}; this is ${local}, so their freshness is not checked here`);
  }
  const tests = spawnSync(cargo, ['test', '--locked', '--quiet', '--package', 'prismata-core', '--all-features'], { cwd: cargoDir, env, stdio: 'inherit' });
  if (tests.status !== 0) fail('prismata-core\'s tests fail');
  oldest(env);
  console.log(`build-cargo: prismata-core ${version} is current with ${record}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run();
