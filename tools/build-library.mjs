/* Build everything @prismata/core ships that is generated rather than written.
 *
 * This builds the library only. The website is `prismata-preview` and renders
 * the library it installs. Nothing here needs Python, so this repository does
 * not either.
 *
 * The order is dependency order. The baseline's record produces the DTCG source;
 * the DTCG source produces the flat token file;
 * the flat file produces `tokens.js`; `tokens.js` and `prismata.js` together
 * produce the exported theme; and the reference sections in `packages/npm/docs/` quote
 * values from all of them, so they are generated last.
 *
 *   node tools/build-library.mjs
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const run = (script) =>
  execFileSync('node', [script], { cwd: ROOT, encoding: 'utf8', stdio: 'inherit' });

run('generators/values.mjs');
run('tools/build-tokens.cjs');
run('tools/build-components.cjs'); // the component model, and the catalogue's anatomy from it
run('tools/build-geometry.cjs'); // the geometry the model names, from the record (N-3)
run('tools/build-catalogue.cjs');
/* The surface recipes read the vocabulary the catalogue build has just
   validated and the stylesheet, and write them as token references for the
   platform libraries. */
run('tools/build-surface-recipes.cjs');
/* The portable state data: families, per-component state map, neutral recipes and resolved layers. */
run('tools/build-states.cjs');
/* The presets the model names that the record does not draw, run from presets.js (N-6). */
run('tools/build-presets.cjs');

/* The browser reads the tokens as a script rather than fetching JSON, so the
   flat file is wrapped. It is generated rather than committed by hand because
   it is the flat file with eleven characters in front of it. */
const flat = readFileSync(resolve(ROOT, 'packages/npm/tokens/prismata.json'), 'utf8');
writeFileSync(
  resolve(ROOT, 'packages/npm/assets/tokens.js'),
  `window.PRISMATA_TOKENS = ${JSON.stringify(JSON.parse(flat))};\n`,
);

/* The exported theme is the resolver's own output, produced by running the
   resolver. Writing it by any other means would be a second implementation of
   alias resolution, which is the divergence the token pipeline exists to
   prevent. */
const context = createContext({ window: {} });
for (const asset of ['packages/npm/assets/tokens.js', 'packages/npm/assets/prismata.js']) {
  runInContext(readFileSync(resolve(ROOT, asset), 'utf8'), context);
}
writeFileSync(resolve(ROOT, 'packages/npm/assets/prismata-theme.css'), context.window.Prismata.exportCSS());

/* Conformance vectors: what the modules return for seeded, hostile inputs (N-2). Last, because
   they run the finished package. */
run('tools/build-conformance.mjs');
run('tools/build-conformance-springs.mjs');
/* The typed exports: packages/swift (the Swift core package) and exports/prismata-tokens.rs (N-1).
   After the states, which they read. */
run('tools/build-typed-exports.cjs');
/* The rest of the Swift package: palettes, paint, motion and the component model. */
/* The native motion recipes (R-71), from the baseline's record, before the Swift package reads them. */
run('tools/build-native-recipes.cjs');
run('tools/build-swift-core.cjs');
/* The icon set as path data, and its Rust, Kotlin and Swift forms (PrismataIcons). */
run('tools/build-icon-exports.cjs');
/* The web's reading of the model, for every Prismata Web library (d106io): web/map.json and web/layout.css. */
run('tools/build-web-map.cjs');
/* The haptic patterns, typed for Swift (PrismataHaptics). */
run('tools/build-haptics-swift.cjs');
run('tools/build-reference.cjs');

console.log('Built the token data, the exported theme and the reference sections.');
