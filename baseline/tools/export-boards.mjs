// Export every board of the ten committed documents at 0.5x, as Prismata's reference pictures
// (Meridian, 21 December 2026: "export every board at 0.5"; Continuity c60vq). Prismata 3 pictures
// are never a reference: an agent that needs to see a board looks here, or in record/reference/
// for the 2x conformance set. Needs Sketch (sketchtool), so it runs on a Mac. It exports from a
// copy of each document: the documents are a reference and are never opened for writing (R-64).
//
//   node baseline/tools/export-boards.mjs          export into record/boards/ and write
//                                                  record/boards-hashes.json
//   node baseline/tools/export-boards.mjs --check  export into a scratch folder and fail if any
//                                                  picture differs from the manifest
//
// verify-hashes.mjs checks the pictures against the manifest anywhere, without Sketch.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readSketch, FOLDER } from './extract-record.mjs';
import { BOARDS, BOARDS_MANIFEST, BOARDS_SCALE, documents, boardName } from './reference-set.mjs';

const SKETCHTOOL = process.env.SKETCHTOOL || '/Applications/Sketch.app/Contents/MacOS/sketchtool';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

export function exportBoards(out) {
  fs.mkdirSync(out, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-boards-'));
  const entries = {};
  for (const doc of documents()) {
    const copy = path.join(tmp, 'copy.sketch');
    fs.copyFileSync(path.join(FOLDER, doc + '.sketch'), copy);
    const byId = new Map();
    for (const page of readSketch(copy).pages) for (const b of page.layers) byId.set(b.do_objectID, { page: page.name, board: b.name });
    const png = path.join(tmp, 'png-' + doc.slice(0, 2));
    fs.rmSync(png, { recursive: true, force: true });
    execFileSync(SKETCHTOOL, ['export', 'artboards', copy, '--formats=png', `--scales=${BOARDS_SCALE}`, '--use-id-for-name', `--output=${png}`], { stdio: 'ignore' });
    const dir = path.join(out, doc);
    fs.mkdirSync(dir, { recursive: true });
    for (const file of fs.readdirSync(png).filter((f) => f.endsWith('.png')).sort()) {
      const id = file.replace(/@[\d.]+x\.png$|\.png$/, '');
      const where = byId.get(id);
      if (!where) throw new Error(`${doc}: exported ${file}, which is not a board on any page`);
      let name = boardName(where.page, where.board);
      for (let n = 2; entries[`${doc}/${name}`]; n++) name = boardName(where.page, `${where.board} ${n}`);
      const bytes = fs.readFileSync(path.join(png, file));
      fs.writeFileSync(path.join(dir, name), bytes);
      entries[`${doc}/${name}`] = { page: where.page, board: where.board, scale: BOARDS_SCALE, bytes: bytes.length, sha256: sha(bytes) };
    }
  }
  // The scratch copies are hundreds of megabytes a run; nothing reads them after this.
  fs.rmSync(tmp, { recursive: true, force: true });
  return Object.fromEntries(Object.keys(entries).sort().map((k) => [k, entries[k]]));
}

export function documentHashes() {
  return Object.fromEntries(documents().map((doc) => [doc, sha(fs.readFileSync(path.join(FOLDER, doc + '.sketch')))]));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const want = JSON.parse(fs.readFileSync(BOARDS_MANIFEST, 'utf8')).pictures;
    const scratch = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-boards-check-'));
    const got = exportBoards(scratch);
    fs.rmSync(scratch, { recursive: true, force: true });
    const fails = [];
    for (const k of new Set([...Object.keys(want), ...Object.keys(got)])) {
      if (!want[k]) fails.push(`${k}: exported, not in the manifest`);
      else if (!got[k]) fails.push(`${k}: in the manifest, no longer exported`);
      else if (want[k].sha256 !== got[k].sha256) fails.push(`${k}: the documents now export it differently`);
    }
    if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
    console.log(`all ${Object.keys(got).length} boards still export as committed`);
  } else {
    fs.rmSync(BOARDS, { recursive: true, force: true });
    const pictures = exportBoards(BOARDS);
    fs.writeFileSync(BOARDS_MANIFEST, JSON.stringify({
      about: 'Every board of the ten committed documents at 0.5x (Meridian, 21 December 2026), exported by baseline/tools/export-boards.mjs and checked by baseline/tools/verify-hashes.mjs. Prismata 3 pictures are never a reference.',
      documents: documentHashes(), pictures,
    }, null, 1) + '\n');
    console.log(`exported ${Object.keys(pictures).length} boards, ${(Object.values(pictures).reduce((a, p) => a + p.bytes, 0) / 1048576).toFixed(1)} MB`);
  }
}
