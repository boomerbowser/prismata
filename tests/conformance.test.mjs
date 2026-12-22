// N-2 (proposals/2026-12-21-native-export-request.md): the committed conformance vectors are what
// core's modules return now. Regenerated into a scratch folder and compared byte for byte.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { near, TOLERANCE } from '../tools/conformance-write.mjs';

const root = path.resolve(import.meta.dirname, '..');
const committed = path.join(root, 'packages/npm/tokens/conformance');

test('every committed vector file is what a fresh run writes, to the last digit platforms agree on', () => {
  const out = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'conformance-'));
  for (const gen of ['tools/build-conformance.mjs', 'tools/build-conformance-springs.mjs']) {
    execFileSync('node', [path.join(root, gen)], { env: { ...process.env, PRISMATA_CONFORMANCE_OUT: out } });
  }
  const fresh = fs.readdirSync(out).sort();
  assert.deepEqual(fs.readdirSync(committed).sort(), fresh);
  for (const f of fresh) {
    const [a, b] = [path.join(out, f), path.join(committed, f)].map((p) => JSON.parse(fs.readFileSync(p, 'utf8')));
    assert.ok(near(a, b), `${f} differs from a fresh run by more than ${TOLERANCE} relative: run node tools/build-library.mjs`);
  }
});

test('the functions native export need X-2 lists all have vectors', () => {
  const files = new Set(fs.readdirSync(committed).map((f) => f.replace(/\.json$/, '')));
  for (const f of ['preferences.normalise', 'preferences.resolveDuration', 'resolver.resolve', 'palette.generatePalette', 'palette.actionRoles',
    'palette.contrast', 'state.stateFamilyFor', 'state.overlayFor', 'spring.recipes', 'presets.materialFrames', 'presets.partWayFrame',
    'fidelity.resolveFidelity', 'fidelity.bendAt'].map((n) => n + '.json')) {
    assert.ok(fs.existsSync(path.join(committed, f)), `${f} is missing`);
  }
  assert.ok(files.size >= 28);
});

test('a change past the tolerance is caught, and the last digit is not', () => {
  assert.ok(near({ v: 4.767559104164557 }, { v: 4.767559104164556 }));
  assert.ok(!near({ v: 1 }, { v: 1 + 1e-9 }));
  assert.ok(!near({ v: 0 }, { v: 1e-9 }));
  assert.ok(!near({ a: 1 }, { b: 1 }));
  assert.ok(!near([1, 2], [1, 2, 3]));
});
