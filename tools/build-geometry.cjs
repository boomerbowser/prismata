/* Build packages/npm/tokens/geometry.json: the geometry the component model names (N-3,
 * proposals/2026-12-21-native-export-request.md).
 *
 * A part in tokens/components/ gives its sizes as paths into the baseline's record, such as
 * `"height": "control.minTarget"`. Most of those paths exist only in baseline/record/seed.json,
 * which no package ships, so a native library could not find a component's own size. This writes
 * every path the model names, with the record's value at that path, so each one resolves in a
 * published file under the same name. The record is read, never written (R-64). Deterministic:
 * same record, same bytes.
 *
 *   node tools/build-geometry.cjs
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MODEL = path.join(ROOT, 'packages/npm/tokens/components');
const SEED = path.join(ROOT, 'baseline/record/seed.json');
const OUT = path.join(ROOT, 'packages/npm/tokens/geometry.json');

/* Numbers in the record are lengths in pt. These paths hold numbers that are not lengths. */
const NOT_LENGTHS = {
  'progressBar.stillSegment.width': 'ratio of the track',
  'progressBar.stillSegment.centre': 'ratio of the track',
  'control.labelWeight': 'font weight',
};

/* Every geometry path the model names, with the components and parts that name it. */
function modelPaths() {
  const used = new Map();
  const visit = (node, where) => {
    if (Array.isArray(node)) { node.forEach((n) => visit(n, where)); return; }
    if (!node || typeof node !== 'object') return;
    const here = node.id ? { ...where, component: node.id } : node.name ? { ...where, part: node.name } : where;
    for (const [key, value] of Object.entries(node)) {
      if (key === 'geometry' && value && typeof value === 'object') {
        for (const [role, p] of Object.entries(value)) {
          if (typeof p !== 'string') continue;
          if (!used.has(p)) used.set(p, new Set());
          used.get(p).add(`${here.component || here.file}${here.part ? ' / ' + here.part : ''}: ${role}`);
        }
      } else if (key === 'grows' && Array.isArray(value)) {
        /* a growth's size and gap are record paths too (CONTRACT 12; Prismata Vue X-9) */
        for (const g of value) for (const role of ['size', 'gap']) if (typeof g[role] === 'string') {
          if (!used.has(g[role])) used.set(g[role], new Set());
          used.get(g[role]).add(`${here.component || here.file}: ${g.state} ${role}`);
        }
      } else if (key === 'variants' && value && typeof value === 'object') {
        /* a pattern's variant names a record path, such as the danger button's rim (Prismata Vue X-9) */
        for (const [variant, v] of Object.entries(value)) for (const [role, p] of Object.entries(v || {})) if (typeof p === 'string' && /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)+$/.test(p)) {
          if (!used.has(p)) used.set(p, new Set());
          used.get(p).add(`${here.file} / ${variant}: ${role}`);
        }
      } else visit(value, here);
    }
  };
  for (const file of fs.readdirSync(MODEL).filter((f) => f.endsWith('.json')).sort()) {
    visit(JSON.parse(fs.readFileSync(path.join(MODEL, file), 'utf8')), { file: file.replace(/\.json$/, '') });
  }
  return used;
}

function build() {
  const seed = JSON.parse(fs.readFileSync(SEED, 'utf8'));
  const get = (p) => p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), seed);
  const used = modelPaths();
  const paths = {};
  const missing = [];
  for (const p of [...used.keys()].sort()) {
    const value = get(p);
    if (value === undefined) { missing.push(p); continue; }
    const entry = { value };
    if (typeof value === 'number') entry.unit = NOT_LENGTHS[p] || 'pt';
    entry.usedBy = [...used.get(p)].sort();
    paths[p] = entry;
  }
  if (missing.length) throw new Error(`build-geometry: the model names paths the record lacks:\n  ${missing.join('\n  ')}`);
  for (const p of Object.keys(NOT_LENGTHS)) if (!paths[p]) throw new Error(`build-geometry: ${p} is listed as not a length but the model no longer names it`);
  return {
    $description: 'The geometry the component model names (tokens/components/), by the same paths, with the baseline record\'s value at each. Generated from baseline/record/seed.json by tools/build-geometry.cjs; do not edit. A number is a length in pt (1pt = 1 CSS px = 1 iOS pt = 1 Android dp) unless its unit says otherwise. A string names a shape, a material or a role in Prismata\'s own terms. N-3 of proposals/2026-12-21-native-export-request.md.',
    paths,
  };
}

if (require.main === module) {
  const out = build();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`Wrote packages/npm/tokens/geometry.json: ${Object.keys(out.paths).length} paths.`);
}

module.exports = { build, modelPaths };
