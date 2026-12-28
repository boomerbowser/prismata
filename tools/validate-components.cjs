/* Check Prismata's component model (the design's four checks, as far as core's repository can
 * make them; the fourth, model against drawing, is baseline/tools/check-model.mjs).
 *
 *   1. The model is valid: closed lists for kinds, roles, levels, layouts and state changes,
 *      and every reference resolves in the record (geometry paths, surfaces, patterns, variants,
 *      uses, states).
 *   2. Framing (R-9, R-10): no Haze or Stone part sits directly on Plastic.
 *   3. Coverage: every component of a modelled category is modelled, with no extra; the
 *      categories still to come are the ledger in tokens/components/index.json, and once it is
 *      empty all 284 must be there.
 *   4. Every role a model uses is mapped by every platform register (3A).
 *   And the published files are what tools/build-components.cjs makes from the record.
 *
 *   node tools/validate-components.cjs
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');

const ROOT = path.resolve(__dirname, '..');
const MODEL_DIR = process.env.PRISMATA_MODEL_DIR || path.join(ROOT, 'baseline/record/components');
const M = require(path.join(ROOT, 'baseline/tools/component-model.cjs'));
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const seed = json(path.join(ROOT, 'baseline/record/seed.json'));
const fails = [];
const fail = (s) => fails.push(s);

const files = fs.existsSync(MODEL_DIR) ? fs.readdirSync(MODEL_DIR).filter((f) => f.endsWith('.json') && !['patterns.json', 'schema.json'].includes(f)).sort() : [];
const patterns = files.length ? json(path.join(MODEL_DIR, 'patterns.json')) : { patterns: {}, stateLayers: [] };
const categories = files.map((f) => json(path.join(MODEL_DIR, f)));
/* The keyboard rulings (Meridian, 23 December 2026): each names a modelled component, and the published
   model carries every one of them, with the two rules that hold for all. */
const behaviour = json(path.join(ROOT, 'baseline/record/behaviour.json'));
{
  const OUT = path.join(ROOT, 'packages/npm/tokens/components'), index = json(path.join(OUT, 'index.json')), published = {};
  for (const { file } of index.categories) for (const c of json(path.join(OUT, file)).components) published[c.id] = c;
  for (const [id, k] of Object.entries(behaviour.components)) {
    if (!published[id]) fail(`behaviour.json: ${id} is not a component`);
    else if (JSON.stringify(published[id].keyboard) !== JSON.stringify(k)) fail(`${id}: the published model does not carry its keyboard ruling`);
    if (!k.pattern || !k.says) fail(`behaviour.json: ${id} needs a pattern and says`);
  }
  for (const c of Object.values(published)) if (c.keyboard && !behaviour.components[c.id]) fail(`${c.id}: a keyboard rule Meridian has not given`);
  /* What follows an input (25 December 2026): on the component, between two of its own states, over the
     distance the board draws. */
  const builder = fs.readFileSync(path.join(ROOT, 'baseline/PrismataBaseline.sketchplugin/Contents/Sketch/build.js'), 'utf8');
  for (const [id, f] of Object.entries(behaviour.follows || {})) {
    const c = published[id];
    if (!c) { fail(`behaviour.json follows: ${id} is not a component`); continue; }
    if (!c.follows || c.follows.distance !== f.fromHeight - f.toHeight || c.follows.says !== f.says) fail(`${id}: the published model does not carry what it follows`);
    for (const s of [f.from, f.to]) if (!c.states[s]) fail(`${id}: follows names ${s}, which is not one of its states`);
    if (!f.input || !f.says || !f.reduced) fail(`behaviour.json follows: ${id} needs an input, says and reduced`);
    if (!(f.fromHeight > f.toHeight)) fail(`behaviour.json follows: ${id} needs two heights, the first the larger`);
    if (id === 'app-bar' && !builder.includes(`? ${f.toHeight} : ${f.fromHeight}`)) fail(`app-bar: the board no longer draws ${f.fromHeight} and ${f.toHeight}; read the heights again`);
  }
  for (const c of Object.values(published)) if (c.follows && !(behaviour.follows || {})[c.id]) fail(`${c.id}: follows an input Meridian has not ruled`);
  for (const k of ['disabledItems', 'floating']) if (!behaviour[k] || index[k] !== behaviour[k]) fail(`index.json does not carry behaviour.json ${k}`);
}
const surfaces = new Set(seed.surfaces.list.map((s) => s.id));
const familiesOf = Object.fromEntries(seed.stateMap.map((m) => [m.id, m.states]));
const byCat = {};
for (const c of seed.components) (byCat[c.category] = byCat[c.category] || []).push(c.id);
const allIds = new Set(seed.components.map((c) => c.id));
const FAMILIES = Object.keys(seed.stateFamilies.families);

const SCHEMA = fs.existsSync(path.join(MODEL_DIR, 'schema.json')) ? json(path.join(MODEL_DIR, 'schema.json')) : null;
const keysOf = (def) => new Set(Object.keys(SCHEMA.$defs[def].properties));
function checkKeys(where, o, def) { if (!SCHEMA) return; const k = keysOf(def); for (const x of Object.keys(o)) if (!k.has(x)) fail(`${where}: "${x}" is not a field of a ${def} (schema.json)`); }
function checkRef(where, p) { if (!M.has(seed, p)) fail(`${where}: geometry ${p} is not in the record`); }
function checkPart(where, p, owner, inPattern) {
  const at = `${where} / ${p.name}`;
  if (!p.name) fail(`${where}: a part has no name`);
  checkKeys(at, p, 'part');
  if (p.pattern) {
    const pat = patterns.patterns[p.pattern];
    if (!pat) fail(`${at}: no pattern ${p.pattern}`);
    else {
      if (p.variant && !(pat.variants || {})[p.variant]) fail(`${at}: pattern ${p.pattern} has no variant ${p.variant}`);
      for (const k of Object.keys(p.with || {})) if (!pat.parts.some((q) => q.name === k && q.optional)) fail(`${at}: "with" names ${k}, which is not an optional part of ${p.pattern}`);
    }
  } else if (!M.KINDS.includes(p.kind)) fail(`${at}: kind ${p.kind} is not one of ${M.KINDS.join(', ')}`);
  if (p.surface && !surfaces.has(p.surface)) fail(`${at}: surface ${p.surface} is not in the record's surface list`);
  if (p.level && !M.LEVELS.includes(p.level)) fail(`${at}: level ${p.level}`);
  if (p.role && !M.ROLES.includes(p.role)) fail(`${at}: role ${p.role}`);
  if (p.form && !['raised', 'dipped'].includes(p.form)) fail(`${at}: form ${p.form}`);
  // a Haze fill is drawn as "Haze raised" or as flat "Haze" (R-25): its form must say which
  if (p.kind === 'pad' && p.surface === 'haze' && p.drawnAs && (p.form === 'raised') !== (p.drawnAs === 'Haze raised')) fail(`${at}: form ${p.form || 'flat'}, but the board draws "${p.drawnAs}"`);
  if (p.type && !M.has(seed, 'typography') ) fail(`${at}: no typography in the record`);
  for (const v of Object.values(p.geometry || {})) checkRef(at, v);
  for (const [k, v] of Object.entries(p.layout || {})) if (typeof v !== 'number') fail(`${at}: layout ${k} must be a number (a layout number, marked as layout)`);
  if (owner && p.when) for (const s of p.when) if (!(s in (familiesOf[owner] || {}))) fail(`${at}: "when" names ${s}, which is not a state of ${owner}`);
  if (inPattern && p.when) fail(`${at}: a pattern's part cannot depend on a component's state; use "with" on the instance`);
  for (const q of p.parts || []) checkPart(at, q, owner, inPattern);
}
function framing(where, parts, under) {
  for (const p of parts || []) {
    const s = p.surface || (p.pattern && 'control');
    if ((s === 'haze' || s === 'stone') && (!under || under === 'plastic')) fail(`${where} / ${p.name}: ${s} sits directly on ${under || 'Plastic'} (R-9, R-10)`);
    framing(where, p.parts, s || under);
  }
}

// 1. patterns
for (const [name, pat] of Object.entries(patterns.patterns || {})) {
  if (pat.variantsFrom) { const v = M.at(seed, pat.variantsFrom); if (!v) fail(`pattern ${name}: variantsFrom ${pat.variantsFrom} is not in the record`); else for (const k of Object.keys(pat.variants || {})) if (!(k in v)) fail(`pattern ${name}: variant ${k} is not in ${pat.variantsFrom}`); }
  for (const v of Object.values(pat.variants || {})) { for (const h of v.hidden || []) if (!pat.parts.some((q) => q.name === h)) fail(`pattern ${name}: a variant hides ${h}, which it does not have`); if (v.rim) checkRef(`pattern ${name}`, v.rim); }
  for (const p of pat.parts) checkPart(`pattern ${name}`, p, null, true);
}
for (const s of patterns.stateLayers || []) {
  if (!M.has(seed, s.from)) fail(`state layer ${s.name}: ${s.from} is not in the record`);
  for (const f of s.families || []) if (!FAMILIES.includes(f)) fail(`state layer ${s.name}: ${f} is not a state family`);
}
// 1, 2, 3 per component
const seen = new Set();
for (const cat of categories) {
  if (!byCat[cat.category]) { fail(`${cat.category}: not a category of the record`); continue; }
  for (const c of cat.components) {
    const w = `${cat.category}/${c.id}`;
    if (seen.has(c.id)) fail(`${w}: modelled twice`); seen.add(c.id);
    checkKeys(w, c, 'component');
    if (!byCat[cat.category].includes(c.id)) fail(`${w}: not a ${cat.category} component in the record`);
    if (!M.ROLES.includes(c.role)) fail(`${w}: role ${c.role} is not one of ${M.ROLES.join(', ')}`);
    if (!c.layout || !M.DIRECTIONS.includes(c.layout.direction)) fail(`${w}: layout direction ${(c.layout || {}).direction}`);
    for (const u of c.uses || []) if (!allIds.has(u)) fail(`${w}: uses ${u}, which is not a component`);
    for (const p of c.parts || []) checkPart(w, p, c.id, false);
    framing(w, c.parts, null);
    const names = new Set(); (function walk(ps) { for (const p of ps || []) { names.add(p.name); if (p.pattern) for (const q of (patterns.patterns[p.pattern] || { parts: [] }).parts) names.add(q.name); walk(p.parts); } })(c.parts);
    for (const [s, v] of Object.entries(c.states || {})) {
      if (!(s in (familiesOf[c.id] || {}))) fail(`${w}: state ${s} is not in the record's state map`);
      for (const k of Object.keys(v)) if (k !== 'parts') fail(`${w} ${s}: ${k}: a state here says only what it changes in a part; its family comes from the state map`);
      for (const [pn, ch] of Object.entries(v.parts || {})) {
        if (!names.has(pn)) fail(`${w} ${s}: no part ${pn}`);
        for (const [k, x] of Object.entries(ch)) {
          if (!M.CHANGES.includes(k)) fail(`${w} ${s} ${pn}: "${k}" is not one of ${M.CHANGES.join(', ')}`);
          if (k === 'family' && !FAMILIES.includes(x)) fail(`${w} ${s} ${pn}: family ${x}`);
          if (k === 'signal' && !['success', 'attention', 'danger', 'info'].includes(x)) fail(`${w} ${s} ${pn}: signal ${x}`);
          if (k === 'tint' && x !== 'selected') fail(`${w} ${s} ${pn}: tint ${x}`);
          if (k === 'at' && !['start', 'end'].includes(x)) fail(`${w} ${s} ${pn}: at ${x}`);
        }
      }
    }
  }
  for (const id of byCat[cat.category]) if (!seen.has(id)) fail(`${cat.category}: ${id} is in the record but not in the model`);
}
// 3. the ledger
const pending = Object.keys(byCat).filter((k) => !categories.some((c) => c.category === k)).sort();
if (!pending.length && seen.size !== allIds.size) fail(`the model covers ${seen.size} components; the record has ${allIds.size}`);
// 4. roles in every register
const used = new Set();
for (const cat of categories) for (const c of cat.components) { used.add(c.role); (function walk(ps) { for (const p of ps || []) { if (p.role) used.add(p.role); walk(p.parts); } })(c.parts); }
for (const f of fs.readdirSync(path.join(ROOT, 'platforms')).filter((x) => x.endsWith('.json'))) {
  const r = json(path.join(ROOT, 'platforms', f));
  for (const role of used) if (!(r.roles || {})[role]) fail(`platforms/${f}: no mapping for role ${role} (3A: each register maps the model's roles)`);
}
// the published files are the record's
if (!process.env.PRISMATA_MODEL_DIR && files.length) {
  const out = path.join(ROOT, 'packages/npm/tokens/components');
  const before = fs.existsSync(out) ? Object.fromEntries(fs.readdirSync(out).map((f) => [f, fs.readFileSync(path.join(out, f), 'utf8')])) : {};
  require('./build-components.cjs').build();
  for (const f of fs.readdirSync(out)) if (before[f] !== fs.readFileSync(path.join(out, f), 'utf8')) fail(`tokens/components/${f} was not generated from the current record (run node tools/build-components.cjs)`);
  // and the catalogue's anatomy for each modelled component is the model's, in words
  const { anatomy } = require('./model-anatomy.cjs');
  const CAT = path.join(ROOT, 'packages/npm/tokens/catalogue');
  for (const f of fs.readdirSync(CAT).filter((x) => x.endsWith('.json'))) { const cat = json(path.join(CAT, f)), mine = categories.find((c) => c.category === cat.id); if (!mine) continue;
    for (const c of cat.components) { const m = mine.components.find((x) => x.id === c.id); if (m && c.anatomy !== anatomy(m, patterns.patterns)) fail(`catalogue ${c.id}: its anatomy is not the model's (run node tools/build-components.cjs)`);
      if (m) for (const s of require('./model-anatomy.cjs').surfaces(m)) if (!require('./build-components.cjs').names(c, s)) fail(`catalogue ${c.id}: its surfaces do not name ${s}, which the model draws (run node tools/build-components.cjs)`); } }
}

// the sizing contract (Meridian, 22 December 2026): every component has a kind, names only minimums and
// maximums that exist, and no minimum is wider than the column the smallest screen leaves
{
  const SZ = json(path.join(ROOT, 'baseline/record/sizing.json'));
  const STEPS = json(path.join(ROOT, 'baseline/record/spacing.json')).relations.comfortable;
  const col = SZ.min.column.value, fits = (v, d) => (typeof v === 'object' ? v[d] : v) <= col[d];
  for (const cat of categories) for (const c of cat.components) {
    const z = c.sizing, w = `${cat.category} ${c.id}`;
    if (!z || !SZ.kinds[z.kind]) { fail(`${w}: no sizing kind (record/sizing.json)`); continue; }
    if (z.below && !SZ.below[z.below]) fail(`${w}: sizing below "${z.below}" is not a rule in record/sizing.json`);
    if (z.min && !SZ.min[z.min]) fail(`${w}: sizing min "${z.min}" is not in record/sizing.json`);
    if (z.max && !SZ.max[z.max]) fail(`${w}: sizing max "${z.max}" is not in record/sizing.json`);
    if (z.exception && !SZ.exceptions[z.exception]) fail(`${w}: sizing exception "${z.exception}" is not in record/sizing.json`);
    if (z.placement && !(SZ.placement || {})[z.placement]) fail(`${w}: sizing placement "${z.placement}" is not in record/sizing.json`);
    // RS-1 (26 December 2026): a rule that rearranges a component's parts names the step between them
    if (z.below && SZ.between[z.below] && !z.between) fail(`${w}: its rule "${z.below}" rearranges its parts, and it names no step between them (record/sizing.json between)`);
    if (z.between && !STEPS[z.between] && !(z.between === 'relationship' && z.below === 'stack')) fail(`${w}: sizing between "${z.between}" is not a spacing step (record/spacing.json)`);
    if (z.between && !(z.below && SZ.between[z.below])) fail(`${w}: it names the step "${z.between}" and has no rule that rearranges its parts`);
    if (z.min && SZ.min[z.min]) for (const d of ['comfortable', 'compact']) if (!fits(SZ.min[z.min].value, d)) fail(`${w}: its minimum ${z.min} is wider than the ${SZ.screen.smallest}pt screen's ${d} column`);
  }
}

if (fails.length) { console.error(fails.map((s) => '  ' + s).join('\n')); console.error(`component model: ${fails.length} problems`); process.exitCode = 1; }
else console.log(`component model: ${seen.size} components in ${categories.length} categories valid; still to model: ${pending.join(', ') || 'none'}`);
module.exports = { fails };
