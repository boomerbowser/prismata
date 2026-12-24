// The native additions' pictures and documents match their manifest, light and dark come in pairs, and the
// record says which parts Meridian has confirmed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const base = path.resolve(import.meta.dirname, '../baseline'), sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const M = JSON.parse(fs.readFileSync(path.join(base, 'record/native-boards-hashes.json'), 'utf8'));
// The pictures come from a release (baseline/tools/boards-archive.mjs fetch); without them their manifest is still checked.
const here = fs.existsSync(path.join(base, 'record/native-boards'));
test('every native document and picture is the one in the manifest, and no other is there', () => {
  assert.deepEqual(fs.readdirSync(path.join(base, 'Prismata Native')).filter((f) => f.endsWith('.sketch')).map((f) => f.slice(0, -7)).sort(), Object.keys(M.documents).sort());
  for (const [d, h] of Object.entries(M.documents)) { assert.equal(sha(path.join(base, 'Prismata Native', d + '.sketch')), h, d); if (here) for (const f of fs.readdirSync(path.join(base, 'record/native-boards', d))) assert.ok(M.pictures[`${d}/${f}`], `${d}/${f}`); }
  for (const [p, h] of Object.entries(M.pictures)) { if (here) assert.equal(sha(path.join(base, 'record/native-boards', p)), h, p); assert.ok(M.pictures[/-dark\.png$/.test(p) ? p.replace(/-dark\.png$/, '-light.png') : p.replace(/-light\.png$/, '-dark.png')], `${p} has no twin`); }
});
test('the record says what is confirmed', () => { const { status } = JSON.parse(fs.readFileSync(path.join(base, 'record/native.json'), 'utf8')); for (const k of ['entries', 'blocks', 'recipes', 'profiles', 'room', 'select']) assert.equal(status[k], 'confirmed', k); });
