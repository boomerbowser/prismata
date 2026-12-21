// Stage 8, Task 1: the baseline's documents are read with Node alone (P-53 A), without Sketch or
// the system's unzip, so Linux CI can compare them with the record.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { readZip, readSketch, summarise, baselineDocuments, FOLDER } from '../baseline/tools/extract-record.mjs';
import { staleDocuments } from '../baseline/tools/build-stamp.mjs';

const doc = (name) => path.join(FOLDER, name + '.sketch');

test('all ten documents are read, and each is the file its build stamp names', () => {
  const docs = baselineDocuments();
  assert.equal(docs.length, 10);
  for (const { file } of docs) {
    const s = summarise(readSketch(file));
    assert.ok(s.pages > 0 && s.boards > 0, `${file} has pages and boards`);
  }
  assert.deepEqual(staleDocuments().stale, []);
});

test('01 Foundations and 04 Actions and inputs: swatches, layer styles, text styles and pages', () => {
  for (const name of ['01 Foundations', '04 Actions and inputs']) {
    const d = readSketch(doc(name));
    assert.equal(d.meta.appVersion, '2026.3.1');
    assert.ok(d.document.sharedSwatches.objects.length > 0, `${name} has shared swatches`);
    assert.ok(d.document.layerStyles.objects.length > 0, `${name} has shared layer styles`);
    assert.ok(d.document.layerTextStyles.objects.length > 0, `${name} has text styles`);
    assert.equal(d.pages.length, d.document.pages.length);
  }
  const board = readSketch(doc('04 Actions and inputs')).pages.flatMap((p) => p.layers).find((l) => l.name === 'Button / All palettes / Dark');
  assert.ok(board, 'the all-palettes button board is found by name');
});

// unzip is only the witness here: the tool itself never calls it.
test('a page reads byte for byte as unzip reads it', { skip: !hasUnzip() && 'no unzip on this machine' }, () => {
  const file = doc('04 Actions and inputs');
  const zip = readZip(file);
  for (const name of ['document.json', zip.names().find((n) => n.startsWith('pages/'))]) {
    const ours = zip.read(name);
    const theirs = execFileSync('unzip', ['-p', file, name], { maxBuffer: 1 << 30 });
    assert.ok(ours.equals(theirs), `${name} matches unzip -p`);
  }
});

// Planted faults: a damaged archive must fail loudly, never read as something else.
test('a damaged entry fails its CRC, and a truncated archive is refused', () => {
  const name = 'meta.json';
  const good = Buffer.from(JSON.stringify({ appVersion: 'test' }));
  const zip = storedZip(name, good);
  assert.deepEqual(readZip(zip).json(name), { appVersion: 'test' });
  const bad = Buffer.from(zip);
  bad[30 + name.length + 2] ^= 0xff; // one byte of the stored data
  assert.throws(() => readZip(bad).read(name), /CRC-32/);
  assert.throws(() => readZip(zip.subarray(0, zip.length - 10)), /not a ZIP archive/);
});

test('an entry written with a data descriptor (zero sizes in its local header) is read from the central directory', () => {
  const name = 'pages/x.json';
  const body = Buffer.from(JSON.stringify({ layers: [] }));
  const zip = storedZip(name, body, { descriptor: true });
  assert.deepEqual(readZip(zip).json(name), { layers: [] });
});

function hasUnzip() { try { execFileSync('unzip', ['-v'], { stdio: 'ignore' }); return true; } catch { return false; } }

// A one-entry stored ZIP, written by hand so the test needs no archiver.
function storedZip(name, data, { descriptor = false } = {}) {
  const n = Buffer.from(name), crc = zlib.crc32(data) >>> 0;
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(descriptor ? 8 : 0, 6);
  local.writeUInt16LE(0, 8); local.writeUInt32LE(descriptor ? 0 : crc, 14);
  local.writeUInt32LE(descriptor ? 0 : data.length, 18); local.writeUInt32LE(descriptor ? 0 : data.length, 22);
  local.writeUInt16LE(n.length, 26); local.writeUInt16LE(0, 28);
  const dd = Buffer.alloc(descriptor ? 16 : 0);
  if (descriptor) { dd.writeUInt32LE(0x08074b50, 0); dd.writeUInt32LE(crc, 4); dd.writeUInt32LE(data.length, 8); dd.writeUInt32LE(data.length, 12); }
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(descriptor ? 8 : 0, 8);
  central.writeUInt16LE(0, 10); central.writeUInt32LE(crc, 16); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(n.length, 28); central.writeUInt32LE(0, 42);
  const cdStart = local.length + n.length + data.length + dd.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + n.length, 12); end.writeUInt32LE(cdStart, 16);
  return Buffer.concat([local, n, data, dd, central, n, end]);
}

// Stage 8, Task 2: the baseline's own check reads the documents with Node and runs with no
// Sketch (--json-only). Clean, it passes; with one record value planted wrong, it fails and
// names the value.
test('check.mjs --json-only passes on the committed documents, and names a planted fault', () => {
  const check = path.join(FOLDER, '..', 'tools', 'check.mjs');
  const clean = execFileSync(process.execPath, [check, '--json-only'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  assert.match(clean, /baseline matches the record/);
  const seed = JSON.parse(fs.readFileSync(path.join(FOLDER, '..', 'record', 'seed.json'), 'utf8'));
  seed.palettes.ember.light.colours.primary.rgb = [0, 0, 0];
  const planted = path.join(fs.mkdtempSync(path.join((process.env.TMPDIR || '/tmp'), 'seed-')), 'seed.json');
  fs.writeFileSync(planted, JSON.stringify(seed));
  let out = '';
  try { execFileSync(process.execPath, [check, '--json-only'], { encoding: 'utf8', env: { ...process.env, SEED: planted }, stdio: 'pipe', maxBuffer: 1 << 26 }); }
  catch (e) { out = String(e.stdout) + String(e.stderr); }
  assert.match(out, /swatch Ember\/Light\/primary/);
});
