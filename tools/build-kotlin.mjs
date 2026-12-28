// Build core's package for Kotlin, `io.github.boomerbowser:prismata-core`, in packages/kotlin/.
//
// A Kotlin library (Prismata Compose) takes core from this package and from no other core package
// (Meridian, 27 December 2026). It is plain Kotlin with no Android or Compose dependency. Its typed
// values (Prismata.kt, PrismataTypes.kt) are written by tools/build-typed-exports.cjs in core's build;
// this writes the rest: the version, the icons and the files a library bundles, as resources.
//
//   node tools/build-kotlin.mjs           write the version, PrismataIcons.kt, PrismataAssets.kt and the resources
//   node tools/build-kotlin.mjs --check   fail when any of them is not what a fresh build writes, then build and test it
//
// It needs Gradle. Without one, --check says so and passes on a developer's machine, and fails where
// CI is set, so the gate cannot go quiet there. The package is not published yet: Meridian sets up
// Maven Central first ("Build it now, publish later").
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const kotlin = path.join(root, 'packages/kotlin');
const npm = path.join(root, 'packages/npm');
const check = process.argv.includes('--check');
const SOURCES = 'src/main/kotlin/prismata/core';
const RESOURCES = 'src/main/resources/prismata/core';

export const version = JSON.parse(fs.readFileSync(path.join(npm, 'package.json'), 'utf8')).version;

function fail(message) {
  console.error(`build-kotlin: ${message}`);
  process.exit(1);
}

/** The Gradle build file with core's version in it. */
function manifest() {
  const file = path.join(kotlin, 'build.gradle.kts');
  const text = fs.readFileSync(file, 'utf8');
  const next = text.replace(/^version = "[^"]+"$/m, `version = "${version}"`);
  if (!/^version = "[^"]+"$/m.test(text)) fail('packages/kotlin/build.gradle.kts has no version to set');
  return { file, text, next };
}

/** Every file this build writes: its place in the package and its bytes. */
function files() {
  const out = new Map();
  const take = (to, from) => out.set(`${RESOURCES}/${to}`, fs.readFileSync(path.join(root, from)));
  const listed = (dir) => fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.json')).sort();
  // Manrope as TrueType is unpacked from core's WOFF2 by the crate's generator; the two packages carry the same bytes.
  take('fonts/Manrope.ttf', 'packages/cargo/prismata-core/assets/fonts/Manrope.ttf');
  take('fonts/Manrope-LICENSE.txt', 'packages/npm/assets/fonts/Manrope-LICENSE.txt');
  take('licenses/lucide-LICENSE.txt', 'packages/npm/licenses/lucide-LICENSE.txt');
  take('grain.svg', 'packages/npm/assets/grain.svg');
  const tokens = ['states.json', 'surfaces.json', 'surface-recipes.json', 'motion-recipes.json', 'native-recipes.json', 'haptics.json', 'presets.json', 'geometry.json', 'sounds.json'];
  for (const f of tokens) take(f, `packages/npm/tokens/${f}`);
  const catalogue = listed('packages/npm/tokens/catalogue');
  const components = listed('packages/npm/tokens/components');
  const registers = listed('platforms');
  for (const f of catalogue) take(`catalogue/${f}`, `packages/npm/tokens/catalogue/${f}`);
  for (const f of components) take(`components/${f}`, `packages/npm/tokens/components/${f}`);
  for (const f of registers) take(`registers/${f}`, `platforms/${f}`);

  // The icons, as core's icon build writes them for Kotlin, in this package's namespace.
  const icons = fs.readFileSync(path.join(npm, 'exports/prismata-icons.kt'), 'utf8');
  const suppress = '@file:Suppress("unused")\n';
  if (!icons.includes(suppress)) fail('exports/prismata-icons.kt no longer has the line build-kotlin puts the package after');
  out.set(`${SOURCES}/PrismataIcons.kt`, Buffer.from(icons.replace(suppress, `${suppress}\npackage prismata.core\n`)));

  const list = (name, doc, names) => `    /** ${doc} */\n    public val ${name}: List<String> = listOf(\n${names.map((f) => `        "${f}",\n`).join('')}    )\n`;
  out.set(`${SOURCES}/PrismataAssets.kt`, Buffer.from(`// Prismata ${version}. Written by tools/build-kotlin.mjs. Do not edit.

package prismata.core

import java.io.InputStream

/**
 * Core's files that a library bundles, as resources of this package. Each path is relative to the
 * package's resource folder (/prismata/core/); [open] reads one. They are the same files core's other packages carry.
 */
public object PrismataAssets {
    /** Manrope, Prismata's typeface, as the TrueType file an application loads. */
    public const val MANROPE: String = "fonts/Manrope.ttf"

    /** Manrope's licence (the SIL Open Font License), which travels with the file. */
    public const val MANROPE_LICENCE: String = "fonts/Manrope-LICENSE.txt"

    /** Lucide's licence (ISC), which travels with the icons drawn from Lucide. */
    public const val LUCIDE_LICENCE: String = "licenses/lucide-LICENSE.txt"

    /** Frost's grain, as core describes it: an SVG turbulence filter. */
    public const val GRAIN: String = "grain.svg"

    /** The resolved control states, per palette, mode and state, as JSON. */
    public const val STATES: String = "states.json"

    /** The surfaces and what each is for, as JSON. */
    public const val SURFACES: String = "surfaces.json"

    /** The surface recipes, as JSON. */
    public const val SURFACE_RECIPES: String = "surface-recipes.json"

    /** The motion recipes, as JSON. */
    public const val MOTION_RECIPES: String = "motion-recipes.json"

    /** The motion recipes for platforms that do not run CSS, as JSON. */
    public const val NATIVE_RECIPES: String = "native-recipes.json"

    /** The haptic patterns, as JSON. */
    public const val HAPTICS: String = "haptics.json"

    /** The presets, as JSON. */
    public const val PRESETS: String = "presets.json"

    /** The geometry tokens, as JSON. */
    public const val GEOMETRY: String = "geometry.json"

    /** The sound libraries' description, as JSON. The recordings are not in this package. */
    public const val SOUNDS: String = "sounds.json"

${list('CATALOGUE', 'The component catalogue: one JSON file per category, in core\'s order, under `catalogue/`.', catalogue.map((f) => `catalogue/${f}`))}
${list('COMPONENT_MODEL', 'The component model: its JSON files, under `components/`.', components.map((f) => `components/${f}`))}
${list('REGISTERS', 'The platform registers: one JSON file per system, under `registers/`.', registers.map((f) => `registers/${f}`))}
    /** Opens one of the files above. The caller closes it. */
    public fun open(path: String): InputStream =
        // An absolute path: a minified application may move this class, and its files stay where they are.
        requireNotNull(PrismataAssets::class.java.getResourceAsStream("/prismata/core/$path")) { "prismata-core has no file $path" }

    /** Reads one of the files above as text. */
    public fun text(path: String): String = open(path).use { it.readBytes().toString(Charsets.UTF_8) }
}
`));
  return out;
}

/** The package's files that differ from `want`, and any resource it holds that `want` does not name. */
function stale(want) {
  const differs = [...want].filter(([to, bytes]) => !fs.existsSync(path.join(kotlin, to)) || !fs.readFileSync(path.join(kotlin, to)).equals(bytes)).map(([to]) => to);
  const walk = (dir) => (fs.existsSync(path.join(kotlin, dir)) ? fs.readdirSync(path.join(kotlin, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`])) : []);
  return [...differs, ...walk(RESOURCES).filter((f) => !want.has(f)).map((f) => `${f} (not core's)`)];
}

function run() {
  const m = manifest();
  const want = files();
  if (!check) {
    fs.writeFileSync(m.file, m.next);
    fs.rmSync(path.join(kotlin, RESOURCES), { recursive: true, force: true });
    for (const [to, bytes] of want) {
      fs.mkdirSync(path.dirname(path.join(kotlin, to)), { recursive: true });
      fs.writeFileSync(path.join(kotlin, to), bytes);
    }
    console.log(`build-kotlin: prismata-core ${version}, ${want.size} files`);
    return;
  }
  if (m.next !== m.text) fail(`packages/kotlin/build.gradle.kts is not at ${version}; run node tools/build-kotlin.mjs`);
  const differs = stale(want);
  if (differs.length) fail(`the package's files are not core's: ${differs.join(', ')}; run node tools/build-kotlin.mjs`);
  if (spawnSync('gradle', ['--version'], { stdio: 'ignore' }).status !== 0) {
    if (process.env.CI) fail('Gradle is not installed, so the Kotlin package cannot be built');
    console.log('build-kotlin: no Gradle on this machine, so the Kotlin package is not built here');
    return;
  }
  const built = spawnSync('gradle', ['--console=plain', '--quiet', '--no-daemon', 'build'], { cwd: kotlin, stdio: 'inherit' });
  if (built.status !== 0) fail('the Kotlin package does not build, or its tests fail');
  // Build output is hundreds of megabytes of nothing anyone reads again.
  for (const dir of ['build', '.gradle', '.kotlin']) fs.rmSync(path.join(kotlin, dir), { recursive: true, force: true });
  console.log(`build-kotlin: prismata-core ${version} builds and its tests pass`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run();
