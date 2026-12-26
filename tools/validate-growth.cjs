/* Components grow and shrink to fit the sub-elements their states bring (Meridian, 22 December
 * 2026, c67pj), and every recipe moves the material as well as the place (c66uh).
 *
 * Fails when:
 *   - a component's state in record/growth.json's vocabulary (loading, copied, error and the like)
 *     is neither modelled (the component's `grows` in record/components) nor listed to draw;
 *   - a state is both modelled and still listed to draw;
 *   - a growth names a seed path, a recipe or a side that does not exist;
 *   - a recipe has no material tracks and is not listed, or is listed and has them.
 *
 * So a new state, component or recipe can no longer reach a library without its growth and its
 * material: it is drawn and modelled, or it is on the list of what is still to draw.
 *
 *   node tools/validate-growth.cjs
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const seed = json('baseline/record/seed.json');
const ledger = json('baseline/record/growth.json');
const states = json('packages/npm/tokens/states.json');
const recipesFile = json('packages/npm/tokens/motion-recipes.json');
const recipes = Array.isArray(recipesFile.recipes) ? recipesFile.recipes : Object.values(recipesFile.recipes || recipesFile);
const recipeIds = new Set(recipes.map((r) => r.id));
const at = (p) => p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), seed);

const grows = new Map();
const dir = path.join(ROOT, 'baseline/record/components');
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && !['patterns.json', 'schema.json'].includes(x))) {
  for (const c of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).components) for (const g of c.grows || []) grows.set(`${c.id}/${g.state}`, g);
}

const fails = [];
const listed = new Set(ledger.toDraw.map((e) => `${e.component}/${e.state}`));
const seen = new Set();
for (const c of states.components) for (const st of Object.keys(c.states || {})) {
  if (!ledger.vocabulary.includes(st)) continue;
  const k = `${c.id}/${st}`; seen.add(k);
  if (grows.has(k) && listed.has(k)) fail(`${k}: modelled in record/components and still listed to draw in record/growth.json; take it off the list`);
  if (!grows.has(k) && !listed.has(k)) fail(`${k}: a state that may bring a sub-element, with no growth modelled and not listed to draw (record/growth.json); draw it in the baseline first (c67pj)`);
}
for (const k of listed) if (!seen.has(k)) fail(`${k}: listed to draw in record/growth.json, but no component has that state`);
for (const [k, g] of grows) {
  for (const p of ['size', 'gap']) if (g[p] && at(g[p]) === undefined) fail(`${k}: growth ${p} ${g[p]} is not in record/seed.json`);
  for (const p of ['enter', 'exit']) if (g[p] && !recipeIds.has(g[p])) fail(`${k}: growth ${p} recipe ${g[p]} is not in motion-recipes.json`);
  /* A confirmation that leaves by itself says how long it stays (Meridian, 25 December 2026: 2 seconds). */
  if (g.hold !== undefined && !(Number.isInteger(g.hold) && g.hold > 0 && g.exit)) fail(`${k}: hold is whole milliseconds, with the recipe that plays after it`);
  if (g.state === 'copied' && !(g.hold && g.label)) fail(`${k}: a copied confirmation needs how long it stays and how its label changes; ask Meridian, never type it in a library`);
  if (g.side === 'replaces' && (g.size || g.gap)) fail(`${k}: a sub-element that takes another's place opens no slot, so it has no size or gap`);
  if (g.subElement && g.axis !== 'none' && !(g.enter && g.exit)) fail(`${k}: a sub-element that makes room needs the recipes that open and close it`);
}
function fail(s) { fails.push(s); }

/* A recipe without its material: no tracks, or tracks that hold one value from start to end (page-out's
   rest to rest), which bend nothing. */
const same = (arr) => new Set(arr.map((k) => JSON.stringify(typeof k === 'object' && k ? { ...k, offset: undefined } : k))).size <= 1;
/* A track that is not a list (activity-turn's groove: "dipped") holds its material on purpose: the
   indicator sits in a dipped groove throughout. That is a material, not its absence. */
const still = (r) => !r.tracks || Object.values(r.tracks).every((t) => Array.isArray(t) && same(t));
const untracked = new Set(recipes.filter(still).map((r) => r.id));
const allowed = new Set(ledger.recipesWithoutTracks.map((e) => e.recipe));
for (const id of untracked) if (!allowed.has(id)) fail(`recipe ${id} has no material tracks (or tracks that never change) and is not listed in record/growth.json; every movement bends its material (c66uh)`);
for (const id of allowed) if (!untracked.has(id)) fail(`recipe ${id} has material tracks now; take it off record/growth.json's list`);

if (fails.length) { console.error(fails.map((s) => '  ' + s).join('\n')); console.error(`growth: ${fails.length} problems`); process.exitCode = 1; }
else console.log(`growth: ${grows.size} modelled, ${listed.size} states and ${allowed.size} recipes still to draw (record/growth.json)`);
module.exports = { fails };
