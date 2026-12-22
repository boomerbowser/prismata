// Every board of the five native documents at 0.5x, into record/native-boards/, with a SHA-256 manifest
// (record/native-boards-hashes.json). Needs Sketch; tests/native-boards.test.mjs checks them anywhere.
//   node baseline/native/tools/export-boards.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';
import { readSketch } from '../../tools/extract-record.mjs'; import { boardName } from '../../tools/reference-set.mjs';
const BASE = path.resolve(import.meta.dirname, '../..'), DOCS = path.join(BASE, 'Prismata Native'), OUT = path.join(BASE, 'record/native-boards'), TOOL = process.env.SKETCHTOOL || '/Applications/Sketch.app/Contents/MacOS/sketchtool', sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'native-')), pictures = {}, documents = {}; fs.rmSync(OUT, { recursive: true, force: true });
for (const doc of fs.readdirSync(DOCS).filter((f) => f.endsWith('.sketch')).sort()) { const copy = path.join(tmp, 'copy.sketch'), png = path.join(tmp, doc), dir = doc.slice(0, -7); fs.copyFileSync(path.join(DOCS, doc), copy); documents[dir] = sha(fs.readFileSync(copy));
  const by = new Map(); for (const page of readSketch(copy).pages) for (const b of page.layers) by.set(b.do_objectID, boardName(page.name, b.name));
  execFileSync(TOOL, ['export', 'artboards', copy, '--formats=png', '--scales=0.5', '--use-id-for-name', `--output=${png}`], { stdio: 'ignore' }); fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  for (const f of fs.readdirSync(png).sort()) { const name = by.get(f.replace(/@[\d.]+x\.png$|\.png$/, '')); if (!name) throw new Error(`${doc}: ${f} is no board`); const b = fs.readFileSync(path.join(png, f)); fs.writeFileSync(path.join(OUT, dir, name), b); pictures[`${dir}/${name}`] = sha(b); } }
fs.writeFileSync(path.join(BASE, 'record/native-boards-hashes.json'), JSON.stringify({ scale: 0.5, documents, pictures: Object.fromEntries(Object.entries(pictures).sort()) }, null, 1) + '\n'); fs.rmSync(tmp, { recursive: true, force: true }); console.log(`${Object.keys(pictures).length} boards of ${Object.keys(documents).length} documents`);
