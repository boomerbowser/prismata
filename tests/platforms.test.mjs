/* Stage 6: the platform register (B-9), its vocabularies (B-8) and the native benchmarks (B-11). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const ROOT = resolve(import.meta.dirname, '..');
const json = (file) => JSON.parse(readFileSync(resolve(ROOT, file), 'utf8'));
const PLATFORMS = ['web', 'ios', 'macos', 'android', 'windows', 'linux', 'tv'];
const check = createRequire(import.meta.url)('../tools/validate-platforms.cjs');

test('B-9: one register per platform, each with materials, components and technologies', () => {
  for (const p of PLATFORMS) {
    assert.ok(existsSync(resolve(ROOT, `platforms/${p}.json`)), `platforms/${p}.json`);
    const r = json(`platforms/${p}.json`);
    for (const key of ['materials', 'components', 'technologies']) assert.ok(r[key] && typeof r[key] === 'object', `${p}.${key}`);
    for (const m of ['plastic', 'frost', 'resin', 'haze', 'stone']) assert.ok(r.materials[m], `${p} records ${m}`);
  }
  assert.ok(json('platforms/web.json').materials.resin.implementation, 'the web records its CSS technique');
  assert.deepEqual(check.validatePlatforms(ROOT), [], 'every register is valid');
});

test('B-8: a non-default entry is refused without its availability, ruling, evidence and OS review', () => {
  const plant = (edit) => { const regs = check.load(ROOT); edit(regs); return check.validateRegisters(regs, check.catalogueIds(ROOT)); };
  assert.ok(plant((r) => { r.ios.components['date-picker'] = { availability: 'native-substitute' }; }).length, 'a substitute with no ruling');
  assert.ok(plant((r) => { r.ios.components['date-picker'] = { availability: 'native-ish', ruling: 'x' }; }).length, 'a word outside the vocabulary');
  assert.ok(plant((r) => { r.tv.components['no-such-thing'] = { availability: 'platform-only', ruling: 'x', evidence: ['a'], reviewedFor: 'tvOS 26' }; }).length, 'a component the catalogue does not have');
  assert.ok(plant((r) => { r.ios.materials.resin = { technique: 'native' }; }).length, 'a native material with no ruling, evidence or OS');
  assert.deepEqual(plant((r) => { r.ios.components['date-picker'] = { availability: 'native-substitute', ruling: 'R-0 (planted)', evidence: ['conformance/ios/date-picker.png'], reviewedFor: 'iOS 26' }; }), [], 'a ruled entry passes');
});

test('B-11: the catalogue benchmarks keep Mantine, MUI and Ant Design and add HIG, Material 3 and Fluent', () => {
  const parity = json('libraries/parity.json');
  assert.deepEqual(parity.benchmarks, ['mantine', 'mui', 'antd', 'hig', 'material3', 'fluent']);
  const comps = json('packages/npm/tokens/catalogue.json').categories.flatMap((c) => c.components);
  const button = comps.find((c) => c.id === 'button');
  for (const sys of ['hig', 'material3', 'fluent']) assert.ok(button.parity.some((x) => x.startsWith(sys + ':')), `button has a ${sys} equivalent`);
  assert.ok(readFileSync(resolve(ROOT, 'package.json'), 'utf8').includes('node tools/validate-platforms.cjs'), 'npm test runs the register check');
});
