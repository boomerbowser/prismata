// Stage 8, Task 3 (P-54 A): the committed reference pictures match their SHA-256 manifest, and a
// damaged, missing or unlisted picture fails.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { verifyHashes } from '../baseline/tools/verify-hashes.mjs';
import { REFERENCE, MANIFEST } from '../baseline/tools/reference-set.mjs';

test('the committed reference pictures match their manifest', () => {
  const { fails, checked } = verifyHashes();
  assert.deepEqual(fails, []);
  assert.ok(checked > 0);
});

test('a damaged, a missing and an unlisted picture each fail, by name', () => {
  const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'ref-plant-'));
  const names = Object.keys(JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).pictures);
  for (const n of names) fs.copyFileSync(path.join(REFERENCE, n), path.join(dir, n));
  const [damaged, missing] = names;
  const bytes = fs.readFileSync(path.join(dir, damaged)); bytes[bytes.length >> 1] ^= 0xff; fs.writeFileSync(path.join(dir, damaged), bytes);
  fs.renameSync(path.join(dir, missing), path.join(dir, 'unlisted.png'));
  const { fails } = verifyHashes(dir, MANIFEST);
  assert.ok(fails.includes(`${damaged}: its SHA-256 differs from the manifest`), fails.join('\n'));
  assert.ok(fails.includes(`${missing}: missing`));
  assert.ok(fails.includes('unlisted.png: not in the manifest'));
});
