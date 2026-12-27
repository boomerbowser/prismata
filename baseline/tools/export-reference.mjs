// Export the conformance reference pictures from the committed documents and hash them (Stage 8,
// Task 3; P-54 A). Needs Sketch (sketchtool), so it runs on a Mac. It exports from a copy of each
// document: the documents are a reference and are never opened for writing (R-64).
//
//   node baseline/tools/export-reference.mjs           export into record/reference/ and write
//                                                      record/reference-hashes.json
//   node baseline/tools/export-reference.mjs --check   export into a scratch folder and fail if any
//                                                      picture differs from the manifest (the
//                                                      committed pictures still match the documents)
//
// Sketch's export is deterministic: two exports of the same document give the same bytes.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readSketch, FOLDER } from './extract-record.mjs';
import { SET, SCALE, REFERENCE, MANIFEST, slug } from './reference-set.mjs';

const SKETCHTOOL = process.env.SKETCHTOOL || '/Applications/Sketch.app/Contents/MacOS/sketchtool';

export function exportReference(out) {
  fs.mkdirSync(out, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-ref-'));
  const entries = {};
  for (const [doc, patterns] of Object.entries(SET)) {
    const copy = path.join(tmp, 'copy.sketch');
    fs.copyFileSync(path.join(FOLDER, doc + '.sketch'), copy);
    const boards = readSketch(copy).pages.flatMap((p) => p.layers).filter((b) => patterns.some((r) => r.test(b.name)));
    if (!boards.length) throw new Error(`${doc}: no board matches the reference set`);
    const png = path.join(tmp, 'png-' + doc.slice(0, 2));
    execFileSync(SKETCHTOOL, ['export', 'artboards', copy, `--items=${boards.map((b) => b.do_objectID).join(',')}`, '--formats=png', `--scales=${SCALE}`, '--use-id-for-name', `--output=${png}`], { stdio: 'ignore' });
    for (const b of boards) {
      const name = slug(b.name), bytes = fs.readFileSync(path.join(png, `${b.do_objectID}@${SCALE}x.png`));
      fs.writeFileSync(path.join(out, name), bytes);
      entries[name] = { board: b.name, document: doc, scale: SCALE, bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex') };
    }
  }
  // The scratch copies are hundreds of megabytes a run; nothing reads them after this.
  fs.rmSync(tmp, { recursive: true, force: true });
  return Object.fromEntries(Object.keys(entries).sort().map((k) => [k, entries[k]]));
}

// Each source document's SHA-256, so a check without Sketch can tell when the pictures are stale.
export function documentHashes() {
  return Object.fromEntries(Object.keys(SET).map((doc) => [doc, crypto.createHash('sha256').update(fs.readFileSync(path.join(FOLDER, doc + '.sketch'))).digest('hex')]));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const want = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).pictures;
    const scratch = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-ref-check-'));
    const got = exportReference(scratch);
    fs.rmSync(scratch, { recursive: true, force: true });
    const fails = [];
    for (const k of new Set([...Object.keys(want), ...Object.keys(got)])) {
      if (!want[k]) fails.push(`${k}: exported, not in the manifest`);
      else if (!got[k]) fails.push(`${k}: in the manifest, no longer exported`);
      else if (want[k].sha256 !== got[k].sha256) fails.push(`${k}: the documents now export it differently`);
    }
    if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
    console.log(`all ${Object.keys(got).length} reference pictures still export as committed`);
  } else {
    const pictures = exportReference(REFERENCE);
    for (const f of fs.readdirSync(REFERENCE)) if (f.endsWith('.png') && !pictures[f]) throw new Error(`${f} is in record/reference/ but not in the set: move it out first`);
    fs.writeFileSync(MANIFEST, JSON.stringify({ about: 'Conformance reference pictures (Stage 8, P-54 A), exported by baseline/tools/export-reference.mjs from the committed documents and checked by baseline/tools/verify-hashes.mjs.', documents: documentHashes(), pictures }, null, 1) + '\n');
    console.log(`exported ${Object.keys(pictures).length} pictures, ${(Object.values(pictures).reduce((a, p) => a + p.bytes, 0) / 1048576).toFixed(1)} MB`);
  }
}
