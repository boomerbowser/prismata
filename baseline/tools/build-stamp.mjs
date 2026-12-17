// Which builder and which record each document of the folder was built from.
//
// The folder is ten documents built one at a time, so a change to the builder or the record
// reaches only the documents rebuilt after it. On 8 December a rebuild of "10 Blocks and
// screens" changed twelve dark dialog rims from the old 0.28 to the ruled 0.4 (R-53): the
// document had not been rebuilt since the ruling. The pixel check did read those rims and they
// passed 3:1 at 0.28; the check that compares a rim's alpha with the record reads only the
// "Overlay / …" boards. This stamp makes that state fail: every document must come from the
// current builder and the current record.
//
//   node tools/build-stamp.mjs hashes                    the builder's and the record's hash, before a build
//   node tools/build-stamp.mjs write "<document>" <builder> <record>   after a build that ended "ok"
//                                                        (tools/build-folder.sh does both)
//   node tools/build-stamp.mjs verify "<document>" <builder> <record> <rebuild> <values>
//                                                        after a rebuild that compared equal (CM-2A;
//                                                        tools/rebuild-and-compare.sh does it)
//   node tools/build-stamp.mjs                           list the stamps and what is stale
//
// tools/check.mjs calls checkStamps() when it reads the folder itself (not a copy).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const STAMPS = path.join(ROOT, 'build-stamps.json');
const FOLDER = path.join(ROOT, 'Prismata Baseline');
const BUILDER = path.join(ROOT, 'PrismataBaseline.sketchplugin/Contents/Sketch/build.js');
// the builder runs model.js too (the component model's one reading), so both are the builder
const BUILDER_FILES = [BUILDER, path.join(ROOT, 'PrismataBaseline.sketchplugin/Contents/Sketch/model.js')];
const SEED = path.join(ROOT, 'record/seed.json');
const MODEL = path.join(ROOT, 'record/components');
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

// The record a document is drawn from: seed.json and, since the component model (approved
// 16 December 2026), every file in record/components/. With no model files the hash is
// seed.json's alone, as it was before, so existing stamps stay valid until a model file exists.
export function builderHash() {
  const files = BUILDER_FILES.filter((f) => fs.existsSync(f));
  if (files.length === 1) return sha(BUILDER);
  const h = crypto.createHash('sha256');
  for (const f of files) h.update('\0' + path.basename(f) + '\0').update(fs.readFileSync(f));
  return h.digest('hex');
}

export function recordHash() {
  const files = fs.existsSync(MODEL) ? fs.readdirSync(MODEL).filter((f) => f.endsWith('.json')).sort() : [];
  if (!files.length) return sha(SEED);
  const h = crypto.createHash('sha256').update(fs.readFileSync(SEED));
  for (const f of files) h.update('\0components/' + f + '\0').update(fs.readFileSync(path.join(MODEL, f)));
  return h.digest('hex');
}
const read = () => (fs.existsSync(STAMPS) ? JSON.parse(fs.readFileSync(STAMPS, 'utf8')) : {});

// builder and record are the hashes taken before the build started, so an edit made while
// Sketch was building cannot be stamped as the builder that drew the document.
export function writeStamp(name, builder, record) {
  const file = path.join(FOLDER, name + '.sketch');
  if (!fs.existsSync(file)) throw new Error('no document ' + file);
  const all = read();
  all[name] = { builder: builder || builderHash(), record: record || recordHash(), document: sha(file), built: new Date(fs.statSync(file).mtimeMs).toISOString() };
  fs.writeFileSync(STAMPS, JSON.stringify(Object.fromEntries(Object.keys(all).sort().map((k) => [k, all[k]])), null, 1) + '\n');
  return all[name];
}

// CM-2A (Meridian, 16 December 2026): a rebuild that compares equal, value for value, to the
// committed document is not committed. The committed document keeps its own hash, and its stamp
// takes the new builder and record with a note of the comparison that showed it unchanged.
export function verifyStamp(name, builder, record, rebuilt, compared) {
  const file = path.join(FOLDER, name + '.sketch');
  const all = read(), prev = all[name] || {};
  all[name] = { builder, record, document: sha(file), built: prev.built || new Date(fs.statSync(file).mtimeMs).toISOString(),
    verified: { rebuild: sha(rebuilt), values: compared, at: new Date().toISOString() } };
  fs.writeFileSync(STAMPS, JSON.stringify(Object.fromEntries(Object.keys(all).sort().map((k) => [k, all[k]])), null, 1) + '\n');
  return all[name];
}

// One line per document that is not from the current builder and record. Empty when all are.
export function staleDocuments() {
  const all = read(), b = builderHash(), r = recordHash(), out = [];
  const docs = fs.readdirSync(FOLDER).filter((f) => f.endsWith('.sketch')).sort().map((f) => f.slice(0, -7));
  for (const d of docs) {
    const s = all[d], why = [];
    if (!s) why.push('has no build stamp');
    else {
      if (s.document !== sha(path.join(FOLDER, d + '.sketch'))) why.push('is not the file its last build wrote (changed by hand, or replaced)');
      if (s.builder !== b) why.push('was built by an earlier builder');
      if (s.record !== r) why.push('was built from an earlier record');
    }
    if (why.length) out.push(`${d} ${why.join(' and ')}: rebuild it (zsh tools/build-folder.sh "${d}")`);
  }
  for (const d of Object.keys(all)) if (!docs.includes(d)) out.push(`${d} has a build stamp but is not in the folder`);
  return { stale: out, documents: docs.length };
}

export function checkStamps(fails) {
  const r = staleDocuments();
  for (const s of r.stale) fails.push('build stamp: ' + s);
  return r.documents;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === 'hashes') console.log(builderHash() + ' ' + recordHash());
  else if (process.argv[2] === 'write') { const s = writeStamp(process.argv[3], process.argv[4], process.argv[5]); console.log(`stamped ${process.argv[3]}: builder ${s.builder.slice(0, 8)}, record ${s.record.slice(0, 8)}`); }
  else if (process.argv[2] === 'verify') { const s = verifyStamp(process.argv[3], process.argv[4], process.argv[5], process.argv[6], Number(process.argv[7])); console.log(`verified ${process.argv[3]}: builder ${s.builder.slice(0, 8)}, record ${s.record.slice(0, 8)}, the committed build unchanged`); }
  else { const r = staleDocuments(); console.log(r.stale.length ? r.stale.join('\n') : `all ${r.documents} documents are from the current builder and record`); process.exit(r.stale.length ? 1 : 0); }
}
