// Reads the baseline's ten Sketch documents with Node alone (Stage 8, M3; P-53 A).
//
// A .sketch document is a ZIP archive of JSON: document.json, meta.json, user.json and one
// pages/<id>.json per page. Linux CI has no Sketch, so the checks that compare the drawn
// documents with the record read them here, with node:zlib, and with no npm dependency.
// Nothing here writes to a document: the documents are a reference (R-64).
//
//   node baseline/tools/extract-record.mjs            read every document; list what each holds
//                                                     and whether its build stamp is current
//
// Entries are found through the central directory, never by walking local headers: an entry
// written with a data descriptor carries zero sizes in its local header, and only the central
// directory has the real ones.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { staleDocuments } from './build-stamp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FOLDER = path.join(ROOT, 'Prismata Baseline');

const EOCD = 0x06054b50, CENTRAL = 0x02014b50, LOCAL = 0x04034b50;

// The archive's entries, by name, read from its central directory.
export function readZip(file) {
  const buf = Buffer.isBuffer(file) ? file : fs.readFileSync(file);
  const where = typeof file === 'string' ? file : 'archive';
  // The end-of-central-directory record is the last 22 bytes, unless a comment of up to 65535
  // bytes follows it.
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    // The record ends the archive, after its own comment: a signature inside a comment is not it.
    if (buf.readUInt32LE(i) === EOCD && i + 22 + buf.readUInt16LE(i + 20) === buf.length) { end = i; break; }
  }
  if (end < 0) throw new Error(`${where}: not a ZIP archive (no end of central directory)`);
  const count = buf.readUInt16LE(end + 10), size = buf.readUInt32LE(end + 12), start = buf.readUInt32LE(end + 16);
  if (count === 0xffff || size === 0xffffffff || start === 0xffffffff) throw new Error(`${where}: ZIP64 archives are not read here`);
  const entries = new Map();
  let at = start;
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(at) !== CENTRAL) throw new Error(`${where}: central directory entry ${n} is damaged`);
    const method = buf.readUInt16LE(at + 10), crc = buf.readUInt32LE(at + 16);
    const packed = buf.readUInt32LE(at + 20), unpacked = buf.readUInt32LE(at + 24);
    const nameLen = buf.readUInt16LE(at + 28), extraLen = buf.readUInt16LE(at + 30), commentLen = buf.readUInt16LE(at + 32);
    const local = buf.readUInt32LE(at + 42);
    const name = buf.toString('utf8', at + 46, at + 46 + nameLen);
    if (entries.has(name)) throw new Error(`${where}: ${name} appears twice in the central directory`);
    entries.set(name, { method, crc, packed, unpacked, local });
    at += 46 + nameLen + extraLen + commentLen;
  }
  if (at !== start + size) throw new Error(`${where}: the central directory is ${at - start} bytes, its record says ${size}`);
  const read = (name) => {
    const e = entries.get(name);
    if (!e) throw new Error(`${where}: no entry ${name}`);
    if (buf.readUInt32LE(e.local) !== LOCAL) throw new Error(`${where}: ${name}'s local header is damaged`);
    // The local header's own name and extra lengths place the data; its sizes are not used.
    const data = e.local + 30 + buf.readUInt16LE(e.local + 26) + buf.readUInt16LE(e.local + 28);
    const raw = buf.subarray(data, data + e.packed);
    let out;
    if (e.method === 0) out = Buffer.from(raw);
    else if (e.method === 8) out = zlib.inflateRawSync(raw);
    else throw new Error(`${where}: ${name} uses compression method ${e.method}, which is not read here`);
    if (out.length !== e.unpacked) throw new Error(`${where}: ${name} inflates to ${out.length} bytes, its record says ${e.unpacked}`);
    if ((zlib.crc32(out) >>> 0) !== e.crc) throw new Error(`${where}: ${name} fails its CRC-32`);
    return out;
  };
  return { names: () => [...entries.keys()], read, json: (name) => JSON.parse(read(name).toString('utf8')) };
}

// A Sketch document as JSON: document, meta and user, and its pages in the document's order.
export function readSketch(file) {
  const zip = readZip(file);
  const document = zip.json('document.json');
  const pages = document.pages.map((ref) => zip.json(ref._ref + '.json'));
  return { document, meta: zip.json('meta.json'), user: zip.json('user.json'), pages, zip };
}

// The baseline folder's documents, by name ("01 Foundations" …), in order.
export function baselineDocuments(folder = FOLDER) {
  return fs.readdirSync(folder).filter((f) => f.endsWith('.sketch')).sort().map((f) => ({ name: f.slice(0, -7), file: path.join(folder, f) }));
}

// The folder as one document, in memory: what tools/baseline-file.mjs merges into a scratch
// .sketch with zip and unzip. The first document's swatches and styles are kept, every other
// document's layers are pointed at the first document's swatch and style of the same name, and
// the pages follow in the folder's order.
export function mergedBaseline(folder = FOLDER) {
  const docs = baselineDocuments(folder).map(({ file }) => readSketch(file));
  if (!docs.length) throw new Error('no .sketch documents in ' + folder);
  const [first, ...rest] = docs;
  const document = structuredClone(first.document), pages = [...first.pages];
  const byName = (list) => new Map((list || []).map((o) => [o.name, o.do_objectID]));
  const ls = byName(document.layerStyles?.objects), ts = byName(document.layerTextStyles?.objects), sw = byName(document.sharedSwatches?.objects);
  for (const d of rest) {
    const remap = new Map();
    const add = (list, main) => (list || []).forEach((o) => { const id = main.get(o.name); if (id) remap.set(o.do_objectID, id); });
    add(d.document.layerStyles?.objects, ls); add(d.document.layerTextStyles?.objects, ts); add(d.document.sharedSwatches?.objects, sw);
    const fix = (v) => {
      if (Array.isArray(v)) return v.forEach(fix);
      if (!v || typeof v !== 'object') return;
      for (const k of Object.keys(v)) { const x = v[k]; if ((k === 'sharedStyleID' || k === 'swatchID') && typeof x === 'string' && remap.has(x)) v[k] = remap.get(x); else if (x && typeof x === 'object') fix(x); }
    };
    for (const page of d.pages) { fix(page); pages.push(page); document.pages.push({ _class: 'MSJSONFileReference', _ref_class: 'MSImmutablePage', _ref: 'pages/' + page.do_objectID }); }
  }
  return { document, pages, documents: docs.length };
}

// What a document holds: the shared swatches, layer styles and text styles, and its boards.
export function summarise(doc) {
  // Sketch 2026 draws a board as a frame: a group whose groupBehavior is 1.
  const isBoard = (l) => l._class === 'artboard' || l._class === 'symbolMaster' || (l._class === 'group' && l.groupBehavior === 1);
  const boards = doc.pages.flatMap((p) => p.layers.filter(isBoard));
  return {
    sketch: doc.meta.appVersion,
    pages: doc.pages.length,
    boards: boards.length,
    swatches: (doc.document.sharedSwatches?.objects || []).length,
    layerStyles: (doc.document.layerStyles?.objects || []).length,
    textStyles: (doc.document.layerTextStyles?.objects || []).length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fails = [];
  for (const { name, file } of baselineDocuments()) {
    try {
      const s = summarise(readSketch(file));
      console.log(`${name}: Sketch ${s.sketch}, ${s.pages} pages, ${s.boards} boards, ${s.swatches} swatches, ${s.layerStyles} layer styles, ${s.textStyles} text styles`);
    } catch (e) { fails.push(e.message); }
  }
  const { stale, documents } = staleDocuments();
  for (const s of stale) fails.push('build stamp: ' + s);
  if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
  console.log(`all ${documents} documents read without Sketch, and each is the file its build stamp names`);
}
