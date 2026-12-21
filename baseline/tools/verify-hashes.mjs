// Check the committed reference pictures against their manifest (Stage 8, Task 3; P-54 A), with
// Node alone, so it runs in Linux CI. Fails when a picture in the manifest is missing, has another
// size or another SHA-256, or when record/reference/ holds a picture the manifest does not list.
// It also fails when a source document changed since the pictures were exported (they are stale:
// re-export them on a Mac), and when the set read from the documents no longer gives exactly the
// manifest's pictures (one was dropped or added without the other).
//
//   node baseline/tools/verify-hashes.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { REFERENCE, MANIFEST, SET, slug } from './reference-set.mjs';
import { readSketch, FOLDER } from './extract-record.mjs';

export function verifyHashes(dir = REFERENCE, manifest = MANIFEST, folder = FOLDER) {
  const fails = [];
  const record = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  const pictures = record.pictures || {};
  const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
  // The documents the pictures came from, unchanged since the export.
  for (const doc of Object.keys(SET)) {
    const file = path.join(folder, doc + '.sketch');
    if (!record.documents || !record.documents[doc]) fails.push(`${doc}: the manifest records no hash for it`);
    else if (sha(fs.readFileSync(file)) !== record.documents[doc]) fails.push(`${doc}: changed since the pictures were exported; re-export them (export-reference.mjs, on a Mac)`);
  }
  // The set, read from the documents, names exactly the manifest's pictures.
  const want = new Set();
  for (const [doc, patterns] of Object.entries(SET)) {
    let boards;
    try { boards = readSketch(path.join(folder, doc + '.sketch')).pages.flatMap((p) => p.layers); } catch (e) { fails.push(`${doc}: ${e.message}`); continue; }
    for (const b of boards) if (patterns.some((r) => r.test(b.name))) want.add(slug(b.name));
  }
  for (const n of want) if (!pictures[n]) fails.push(`${n}: in the reference set, not in the manifest`);
  for (const n of Object.keys(pictures)) if (want.size && !want.has(n)) fails.push(`${n}: in the manifest, not in the reference set`);
  if (!Object.keys(pictures).length) fails.push('the manifest lists no pictures');
  for (const [name, want] of Object.entries(pictures)) {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) { fails.push(`${name}: missing`); continue; }
    const bytes = fs.readFileSync(file);
    if (bytes.length !== want.bytes) fails.push(`${name}: ${bytes.length} bytes, the manifest says ${want.bytes}`);
    else if (sha(bytes) !== want.sha256) fails.push(`${name}: its SHA-256 differs from the manifest`);
  }
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (!pictures[f]) fails.push(`${f}: not in the manifest`);
  return { fails, checked: Object.keys(pictures).length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { fails, checked } = verifyHashes();
  if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
  console.log(`all ${checked} reference pictures match their manifest`);
}
