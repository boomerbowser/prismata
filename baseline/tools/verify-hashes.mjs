// Check the committed reference pictures against their manifest (Stage 8, Task 3; P-54 A), with
// Node alone, so it runs in Linux CI. Fails when a picture in the manifest is missing, has another
// size or another SHA-256, or when record/reference/ holds a picture the manifest does not list.
//
//   node baseline/tools/verify-hashes.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { REFERENCE, MANIFEST } from './reference-set.mjs';

export function verifyHashes(dir = REFERENCE, manifest = MANIFEST) {
  const fails = [];
  const pictures = JSON.parse(fs.readFileSync(manifest, 'utf8')).pictures || {};
  if (!Object.keys(pictures).length) fails.push('the manifest lists no pictures');
  for (const [name, want] of Object.entries(pictures)) {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) { fails.push(`${name}: missing`); continue; }
    const bytes = fs.readFileSync(file);
    if (bytes.length !== want.bytes) fails.push(`${name}: ${bytes.length} bytes, the manifest says ${want.bytes}`);
    else if (crypto.createHash('sha256').update(bytes).digest('hex') !== want.sha256) fails.push(`${name}: its SHA-256 differs from the manifest`);
  }
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (f.endsWith('.png') && !pictures[f]) fails.push(`${f}: not in the manifest`);
  return { fails, checked: Object.keys(pictures).length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { fails, checked } = verifyHashes();
  if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
  console.log(`all ${checked} reference pictures match their manifest`);
}
