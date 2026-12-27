// Build core's package for Rust, the crate `prismata-core` in packages/cargo/.
//
// A Rust library takes core from this crate and from no other core package (Meridian, 27 December
// 2026). Its values are written here, in core's build, from the token data that build writes from
// baseline/record/. Nothing is downloaded, and each generated file names the record it came from.
//
//   node tools/build-cargo.mjs           write the version, src/generated/ and the conformance vectors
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

function run() {
  const m = manifest();
  const cargo = findCargo();
  const env = { ...process.env, PATH: `${path.join(os.homedir(), '.cargo/bin')}${path.delimiter}${process.env.PATH}` };
  const codegen = ['run', '--quiet', '--package', 'prismata-codegen', '--', '--core', npm, '--record', record, '--out', path.join(crate, 'src/generated')];

  if (!check) {
    if (!cargo) fail('cargo is not installed, so the crate cannot be generated');
    fs.writeFileSync(m.file, m.next);
    execFileSync(cargo, codegen, { cwd: cargoDir, env, stdio: 'inherit' });
    vectors(path.join(crate, 'tests/vectors'));
    console.log(`build-cargo: prismata-core ${version} from ${record}`);
    return;
  }

  if (m.next !== m.text) fail(`packages/cargo/Cargo.toml is not at ${version}; run node tools/build-cargo.mjs`);
  if (!cargo) {
    if (process.env.CI) fail('cargo is not installed, so the crate cannot be checked');
    console.log('build-cargo: no cargo on this machine, so the generated Rust is not checked here');
    return;
  }
  // --locked: a lockfile that is not at this version fails here, not later at `cargo publish --locked`.
  const generated = spawnSync(cargo, [codegen[0], '--locked', ...codegen.slice(1), '--check'], { cwd: cargoDir, env, stdio: 'inherit' });
  if (generated.status !== 0) fail('src/generated/ is not what a fresh build writes; run node tools/build-cargo.mjs');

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
  const tests = spawnSync(cargo, ['test', '--locked', '--quiet', '--package', 'prismata-core'], { cwd: cargoDir, env, stdio: 'inherit' });
  if (tests.status !== 0) fail('prismata-core\'s tests fail');
  console.log(`build-cargo: prismata-core ${version} is current with ${record}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run();
