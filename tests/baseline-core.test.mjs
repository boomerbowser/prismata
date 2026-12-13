/* The baseline's record is made from core 3.2.2 and Meridian's refinements. Core's own values
   now follow that record, so the tools must not read the working package as "core": the
   record would then be made from itself, and lose its notes of what core used to be. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { coreRepo, corePackage } = require('../baseline/tools/core-path.cjs');
const ROOT = resolve(import.meta.dirname, '..');

test("the baseline's tools read the frozen core 3.2.2", () => {
  const repo = coreRepo();
  assert.equal(repo, join(ROOT, 'baseline/record/core-3.2.2'));
  assert.equal(JSON.parse(readFileSync(join(corePackage(repo), 'package.json'), 'utf8')).version, '3.2.2');
});

test('a path given by hand still wins over the frozen copy', () => {
  assert.equal(coreRepo(ROOT), ROOT);
});

test('without the frozen copy the tools stop, and never fall back to the working core', () => {
  const dir = mkdtempSync(join(tmpdir(), 'baseline-core-'));
  mkdirSync(join(dir, 'core/baseline/tools'), { recursive: true });
  mkdirSync(join(dir, 'core/packages/npm'), { recursive: true });
  cpSync(join(ROOT, 'baseline/tools/core-path.cjs'), join(dir, 'core/baseline/tools/core-path.cjs'));
  writeFileSync(join(dir, 'core/packages/npm/package.json'), '{"name":"@prismata/core","version":"4.0.0"}');
  assert.throws(() => require(join(dir, 'core/baseline/tools/core-path.cjs')).coreRepo(), /core-3\.2\.2/);
});
