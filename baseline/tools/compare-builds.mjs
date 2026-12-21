// Compares two builds of a baseline document, value for value, object ids aside.
//
// The component model (proposals/2026-12-16-component-model-plan.md, approved 16 December
// 2026) moves each component's parts out of the builder's code and into the record. Every
// such change must draw the same document, so each rebuild is compared with the build before it.
// On 8 December this comparison was done by hand; this is that comparison as a tool.
//
//   node tools/compare-builds.mjs <before.sketch> <after.sketch> [--limit N] [--json]
//
// Exit 0 when the two documents are the same value for value, 1 when they differ (each
// difference printed as page / layer path : key, before -> after), 2 on a usage error.
//
// What is set aside: every do_objectID, and any reference to one (a shared style, a swatch, a
// symbol, an override key) is replaced by the name of the object it points to, so two builds
// whose ids differ but whose drawings match compare equal. The document's metadata (meta.json:
// the app version, when it was saved) and user info are set aside too. Pages are matched by
// name, layers by their path of names, with an index where siblings share a name; the order of
// each list of layers is compared as well, so a layer moved above another is a difference.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const UUID = /^[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/i;
const SKIP = new Set(['do_objectID', 'userInfo', 'objectID']);

function unzip(file) {
  const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-compare-'));
  execFileSync('unzip', ['-q', '-o', file, '-d', dir]);
  return dir;
}

// Every object in the document that has an id, by id, so a reference can be read as a name.
function indexIds(v, names) {
  if (Array.isArray(v)) { v.forEach((x) => indexIds(x, names)); return; }
  if (!v || typeof v !== 'object') return;
  if (typeof v.do_objectID === 'string') names.set(v.do_objectID, (v._class || '') + ':' + (v.name || ''));
  if (typeof v.symbolID === 'string' && v._class === 'symbolMaster') names.set(v.symbolID, 'symbol:' + (v.name || ''));
  for (const k of Object.keys(v)) if (v[k] && typeof v[k] === 'object') indexIds(v[k], names);
}

function readDoc(file) {
  const dir = unzip(file);
  try {
    const doc = JSON.parse(fs.readFileSync(path.join(dir, 'document.json'), 'utf8'));
    const pages = fs.readdirSync(path.join(dir, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(dir, 'pages', f), 'utf8')));
    const images = {};
    const im = path.join(dir, 'images');
    if (fs.existsSync(im)) for (const f of fs.readdirSync(im)) images[f] = fs.statSync(path.join(im, f)).size;
    const names = new Map();
    indexIds(doc, names); pages.forEach((p) => indexIds(p, names));
    return { doc, pages, images, names };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

// Flattens a value into "path = value" lines, with ids replaced by the names they point to.
function flatten(v, at, names, out) {
  if (Array.isArray(v)) {
    const seen = new Map(), order = [];
    v.forEach((x, i) => {
      let key = String(i);
      if (x && typeof x === 'object' && typeof x.name === 'string' && x._class) {
        const n = seen.get(x.name) || 0; seen.set(x.name, n + 1);
        key = x._class + ':' + x.name + (n ? '#' + n : '');
      }
      order.push(key);
      flatten(x, at + '/' + key, names, out);
    });
    // the order of named siblings is a value too: a layer drawn above another is a different drawing
    out.set(at + '#order', JSON.stringify(order));
    return;
  }
  if (v && typeof v === 'object') {
    for (const k of Object.keys(v).sort()) { if (SKIP.has(k)) continue; flatten(v[k], at + '.' + idName(k, names), names, out); }
    return;
  }
  out.set(at, typeof v === 'string' ? idName(v, names) : JSON.stringify(v));
}

function idName(s, names) {
  if (!UUID.test(s) && !/^[0-9A-F-]{36}_/.test(s)) return s;
  // override names are "<id>_<property>" or "<id>/<id>_<property>"
  return s.replace(/[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}/gi, (id) => '@' + (names.get(id) || 'unknown'));
}

function lines(d) {
  const out = new Map();
  const doc = { ...d.doc, pages: undefined };
  flatten(doc, 'document', d.names, out);
  for (const p of d.pages) flatten(p, 'page:' + p.name, d.names, out);
  for (const [f, size] of Object.entries(d.images)) out.set('images/' + f, String(size));
  return out;
}

export function compareBuilds(before, after) {
  const a = lines(readDoc(before)), b = lines(readDoc(after));
  const diffs = [];
  for (const [k, v] of a) if (!b.has(k)) diffs.push({ at: k, before: v, after: undefined }); else if (b.get(k) !== v) diffs.push({ at: k, before: v, after: b.get(k) });
  for (const [k, v] of b) if (!a.has(k)) diffs.push({ at: k, before: undefined, after: v });
  return { compared: a.size, diffs };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const args = process.argv.slice(2);
  const files = args.filter((x) => !x.startsWith('--') && !/^\d+$/.test(x));
  const li = args.indexOf('--limit'); const limit = li >= 0 ? Number(args[li + 1]) : 40;
  // process.exitCode, never process.exit(): a pipe is then written to the end before the process ends
  if (files.length !== 2) { console.error('usage: node tools/compare-builds.mjs <before.sketch> <after.sketch> [--limit N] [--json]'); process.exitCode = 2; }
  else {
    const { compared, diffs } = compareBuilds(files[0], files[1]);
    if (args.includes('--json')) console.log(JSON.stringify({ compared, diffs }, null, 1));
    else {
      for (const d of diffs.slice(0, limit)) console.log(`${d.at}: ${d.before === undefined ? '(none)' : d.before} -> ${d.after === undefined ? '(none)' : d.after}`);
      if (diffs.length > limit) console.log(`… and ${diffs.length - limit} more`);
      console.log(diffs.length ? `DIFFERENT: ${diffs.length} of ${compared} values differ` : `SAME: ${compared} values, value for value`);
    }
    process.exitCode = diffs.length ? 1 : 0;
  }
}
