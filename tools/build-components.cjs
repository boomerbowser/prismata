/* Build packages/npm/tokens/components/: Prismata's component model, published (4A).
 *
 * The model is written in the baseline's record (baseline/record/components/, 1A) and the
 * Sketch builder draws from it. Core publishes it as data, generated from the record with
 * nothing typed by hand: one file per category, the shared patterns, and an index. Each
 * component adds what the rest of core already holds: its name and motion from the catalogue,
 * each state's family from the record's state map, and its availability on each platform
 * from the platform registers (B-8). Surfaces are named by id only, never by a CSS class.
 * Deterministic: same record, same bytes, no timestamp.
 *
 *   node tools/build-components.cjs
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const RECORD = path.join(ROOT, 'baseline/record');
const MODEL = process.env.PRISMATA_MODEL_DIR || path.join(RECORD, 'components');
const OUT = path.join(ROOT, 'packages/npm/tokens/components');
const CATALOGUE = path.join(ROOT, 'packages/npm/tokens/catalogue');
const PLATFORMS = path.join(ROOT, 'platforms');

const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 1) + '\n');

function readModel() {
  if (!fs.existsSync(MODEL)) return { patterns: { patterns: {} }, categories: [] };
  const files = fs.readdirSync(MODEL).filter((f) => f.endsWith('.json') && !['patterns.json', 'schema.json'].includes(f)).sort();
  return { patterns: json(path.join(MODEL, 'patterns.json')), categories: files.map((f) => json(path.join(MODEL, f))) };
}

// does a catalogue entry's surface list name a surface the model draws
const names = (c, s) => (c.surface || []).includes(s) || (['frost', 'haze'].includes(s) && (c.surface || []).includes('frost-haze'));

function build() {
  const seed = json(path.join(RECORD, 'seed.json'));
  const { patterns, categories } = readModel();
  const behaviour = json(path.join(RECORD, 'behaviour.json'));
  const catalogue = {};
  for (const f of fs.readdirSync(CATALOGUE).filter((x) => x.endsWith('.json')).sort()) {
    const cat = json(path.join(CATALOGUE, f));
    for (const c of cat.components) catalogue[c.id] = { name: c.name, category: cat.id, motion: c.motion || [] };
  }
  const families = Object.fromEntries(seed.stateMap.map((m) => [m.id, m.states]));
  const registers = fs.readdirSync(PLATFORMS).filter((f) => f.endsWith('.json')).sort().map((f) => json(path.join(PLATFORMS, f)));
  const availability = (id) => Object.fromEntries(registers.map((r) => [r.platform, ((r.components || {})[id] || {}).availability || 'prismata']));

  fs.mkdirSync(OUT, { recursive: true });
  const index = { $description: 'Prismata’s component model (approved by Meridian, 16 December 2026): each component’s parts, layout and per-part state changes, in Prismata’s own terms and for every platform. Generated from the baseline record (baseline/record/components/) by tools/build-components.cjs; do not edit. One file per category; patterns.json holds the parts that several components share. A state’s family is drawn as tokens/states.json says; surfaces are the ids in tokens/surfaces.json; geometry names values in the record by path; sizing names its kind, its rule below its minimum, and its minimum and maximum in tokens/prismata.json sizing; keyboard, where a component has one, is how it answers the keyboard in every web library.', disabledItems: behaviour.disabledItems, floating: behaviour.floating, patterns: 'patterns.json', categories: [], pending: [] };
  const modelled = new Set(categories.map((c) => c.category));
  for (const cat of categories) {
    const out = {
      $description: `The component model for ${cat.category}. Generated from baseline/record/components/${cat.category}.json; do not edit.`,
      category: cat.category,
      components: cat.components.map((c) => {
        const k = catalogue[c.id] || {}, fam = families[c.id] || {};
        const states = Object.fromEntries(Object.keys(fam).map((s) => [s, Object.assign({ family: fam[s] }, ((c.states || {})[s] || {}))]));
        const o = { id: c.id, name: k.name, category: cat.category, role: c.role, layout: c.layout, sizing: c.sizing, grows: c.grows || [], parts: c.parts, states, motion: k.motion };
        if (c.uses) o.uses = c.uses;
        if (behaviour.components[c.id]) o.keyboard = behaviour.components[c.id];
        /* What follows an input with no timing of its own (Meridian, 25 December 2026): the distance is the
           difference between the two drawn heights, never typed. The two heights travel with it, and the
           title's type step at each end, so a library builds the bar from data and not from the sentence.
           A part's own `type` is the step at the end of the distance. */
        const f = (behaviour.follows || {})[c.id];
        if (f) {
          o.follows = { input: f.input, from: f.from, to: f.to, fromHeight: f.fromHeight, toHeight: f.toHeight, distance: f.fromHeight - f.toHeight, says: f.says, reduced: f.reduced, title: f.title };
          if (f.fromTitle) Object.assign(o.follows, { fromTitle: f.fromTitle, toTitle: f.toTitle });
        }
        o.availability = availability(c.id);
        return o;
      }),
    };
    write(path.join(OUT, cat.category + '.json'), out);
    index.categories.push({ category: cat.category, file: cat.category + '.json', components: out.components.map((c) => c.id) });
  }
  // the categories the catalogue has and the model does not cover yet (the plan's ledger)
  index.pending = [...new Set(Object.values(catalogue).map((c) => c.category))].filter((c) => !modelled.has(c)).sort();
  const pub = { $description: 'Parts shared by several components (2A). Generated from baseline/record/components/patterns.json; do not edit.', patterns: patterns.patterns };
  write(path.join(OUT, 'patterns.json'), pub);
  write(path.join(OUT, 'index.json'), index);
  // the catalogue's anatomy, for every modelled component, is the model's in words
  const { anatomy, surfaces } = require('./model-anatomy.cjs');
  for (const f of fs.readdirSync(CATALOGUE).filter((x) => x.endsWith('.json')).sort()) {
    const file = path.join(CATALOGUE, f), raw = fs.readFileSync(file, 'utf8'), cat = JSON.parse(raw);
    const mine = categories.find((c) => c.category === cat.id);
    if (!mine) continue;
    let changed = false;
    for (const c of cat.components) {
      const m = mine.components.find((x) => x.id === c.id); if (!m) continue;
      const a = anatomy(m, patterns.patterns);
      // a surface the drawing uses and the catalogue does not name is added (the baseline outranks the older list)
      // (frost-haze is the Static frame: Frost holding raised Haze, so it names both)
      for (const s of surfaces(m)) if (!names(c, s)) { c.surface = (c.surface || []).filter((x) => x !== 'none').concat([s]); changed = true; }
      // its sizing is the model's (the sizing contract, record/sizing.json)
      if (m.sizing && JSON.stringify(c.sizing) !== JSON.stringify(m.sizing)) { c.sizing = m.sizing; changed = true; }
      if (c.anatomy === a) continue;
      // the first time: the authored sentence says what the component is for, which the
      // model does not; it is kept as the summary, and the anatomy becomes the model's
      if (!c.summary) c.summary = c.anatomy;
      c.anatomy = a; changed = true;
    }
    if (changed) fs.writeFileSync(file, JSON.stringify(cat, null, raw.startsWith('{\n  "') ? 2 : 1) + '\n');
  }
  // a category file left from a removed category would otherwise stay published
  for (const f of fs.readdirSync(OUT)) if (f.endsWith('.json') && !['index.json', 'patterns.json'].includes(f) && !modelled.has(f.slice(0, -5))) throw new Error(`tokens/components/${f} has no model in the record`);
  return index;
}

if (require.main === module) {
  const i = build();
  console.log(`components: ${i.categories.reduce((n, c) => n + c.components.length, 0)} modelled in ${i.categories.length} categories; pending: ${i.pending.join(', ') || 'none'}`);
}
module.exports = { build, names };
