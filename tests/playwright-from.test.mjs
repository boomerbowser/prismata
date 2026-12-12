// Tests for tools/playwright-from.mjs: where the fidelity tools borrow Playwright from.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { playwrightFrom } from '../tools/playwright-from.mjs';

const ws = () => mkdtempSync(join(tmpdir(), 'playwright-from-'));
const pkg = (dir) => { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'package.json'), '{}'); };

test('PLAYWRIGHT_FROM wins', () => {
  const w = ws(); pkg(join(w, 'web'));
  assert.equal(playwrightFrom(join(w, 'core'), { PLAYWRIGHT_FROM: '/somewhere/package.json' }), '/somewhere/package.json');
});

test('the first candidate that exists is returned', () => {
  const w = ws(); pkg(join(w, 'web', 'react')); pkg(join(w, 'prismata-react'));
  assert.equal(playwrightFrom(join(w, 'core'), {}), join(w, 'web', 'react', 'package.json'));
});

test('no candidate throws, naming all three', () => {
  const w = ws();
  assert.throws(() => playwrightFrom(join(w, 'core'), {}), (e) =>
    ['web/package.json', 'web/react/package.json', 'prismata-react/package.json'].every((p) => e.message.includes(join(w, p))));
});
