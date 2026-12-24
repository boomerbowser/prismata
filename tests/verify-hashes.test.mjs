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

// The review of 20 December: stale pictures and a silently shrunk set are caught without Sketch.
test('a changed source document, and a picture dropped with its manifest row, each fail', () => {
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'ref-stale-'));
  const docs = path.join(tmp, 'docs'); fs.mkdirSync(docs);
  const src = path.join(path.dirname(REFERENCE), '..', 'Prismata Baseline');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.sketch')) fs.symlinkSync(path.join(src, f), path.join(docs, f));
  // A changed document that still reads: the same archive with a one-byte ZIP comment.
  fs.unlinkSync(path.join(docs, '03 Motion.sketch'));
  const changed = Buffer.concat([fs.readFileSync(path.join(src, '03 Motion.sketch')), Buffer.from([0x21])]);
  changed.writeUInt16LE(1, changed.length - 1 - 22 + 20);
  fs.writeFileSync(path.join(docs, '03 Motion.sketch'), changed);
  // A picture and its row removed together.
  const record = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const dropped = Object.keys(record.pictures)[0];
  delete record.pictures[dropped];
  const manifest = path.join(tmp, 'manifest.json'); fs.writeFileSync(manifest, JSON.stringify(record));
  const dir = path.join(tmp, 'png'); fs.mkdirSync(dir);
  for (const n of Object.keys(record.pictures)) fs.symlinkSync(path.join(REFERENCE, n), path.join(dir, n));
  const { fails } = verifyHashes(dir, manifest, docs);
  assert.ok(fails.some((f) => f.startsWith('03 Motion: changed since the pictures were exported')), fails.join('\n'));
  assert.ok(fails.includes(`${dropped}: in the reference set, not in the manifest`), fails.join('\n'));
});

// Every board at 0.5x (Meridian, 21 December 2026): the committed boards match their manifest,
// and a damaged or unlisted board fails, by name.
test('every board matches its manifest, and a damaged or unlisted board fails where the pictures are fetched', async () => {
  const { verifyBoards } = await import('../baseline/tools/verify-hashes.mjs');
  const { BOARDS, BOARDS_MANIFEST } = await import('../baseline/tools/reference-set.mjs');
  const ok = verifyBoards();
  assert.deepEqual(ok.fails, []);
  assert.ok(ok.checked > 200, `only ${ok.checked} boards`);
  // The pictures are in a release, not in git (boards-archive.mjs fetch): where they are absent, the documents' hashes above are the check.
  if (!fs.existsSync(BOARDS)) return;
  const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'boards-plant-'));
  fs.cpSync(BOARDS, dir, { recursive: true });
  const [damaged] = Object.keys(JSON.parse(fs.readFileSync(BOARDS_MANIFEST, 'utf8')).pictures);
  const bytes = fs.readFileSync(path.join(dir, damaged)); bytes[bytes.length >> 1] ^= 0xff; fs.writeFileSync(path.join(dir, damaged), bytes);
  const sub = damaged.split('/')[0];
  fs.writeFileSync(path.join(dir, sub, 'unlisted.png'), 'x');
  const { fails } = verifyBoards(dir, BOARDS_MANIFEST);
  assert.ok(fails.includes(`${damaged}: its SHA-256 differs from the manifest`), fails.join('\n'));
  assert.ok(fails.includes(`${sub}/unlisted.png: not in the boards manifest`), fails.join('\n'));
});
