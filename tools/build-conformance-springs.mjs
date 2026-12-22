// Conformance vectors: what core's JavaScript returns for seeded, deliberately hostile inputs
// (N-2, proposals/2026-12-21-native-export-request.md). A port of the resolver, the preferences,
// the palette, state, modality, presets, springs or fidelity to another language is checked
// against these, case by case. Written into packages/npm/tokens/conformance/ by running the
// package's own modules, never by hand; tests/conformance.test.mjs fails when a fresh run differs.
// Brought in from Prismata Rust's generator (crates/prismata-core/vectors/), so the two libraries
// read one format.
//
//   node tools/build-conformance-springs.mjs
//
// Encoding. JSON cannot carry every JavaScript value, and the hostile inputs are exactly the ones
// it cannot carry, so four values are tagged:
//   {"$undefined": true}      undefined (a missing key is simply absent)
//   {"$f64": "NaN" | "Infinity" | "-Infinity" | "-0"}
// Every other number is written by JSON.stringify, which emits the shortest decimal that
// round-trips to the same double. A call that throws is {"$throws": "<ErrorName>", "message": "..."}.

import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeVectors } from './conformance-write.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const corePackageDir = resolve(here, '../packages/npm');
const outDir = resolve(process.env.PRISMATA_CONFORMANCE_OUT || resolve(corePackageDir, 'tokens/conformance'));
const require = createRequire(join(corePackageDir, 'package.json'));
const spring = require('./assets/core/spring.js');
const recipes = require('./tokens/motion-recipes.json');
const corePackage = JSON.parse(readFileSync(join(corePackageDir, 'package.json'), 'utf8'));

let seedState = 0x5eed0007;
function rand() {
  seedState |= 0; seedState = (seedState + 0x6d2b79f5) | 0;
  let t = Math.imul(seedState ^ (seedState >>> 15), 1 | seedState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (xs) => xs[Math.floor(rand() * xs.length)];

function enc(v) {
  if (v === undefined) return { $undefined: true };
  if (typeof v === 'number') {
    if (Number.isNaN(v)) return { $f64: 'NaN' };
    if (v === Infinity) return { $f64: 'Infinity' };
    if (v === -Infinity) return { $f64: '-Infinity' };
    if (Object.is(v, -0)) return { $f64: '-0' };
    return v;
  }
  if (Array.isArray(v)) return v.map(enc);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]));
  return v;
}

const files = {};

// Every recipe: its spring through every function, and the displacement at
// 41 evenly spaced times across its settle time and beyond it.
// The three continuous indicators loop on an easing and carry no spring (S-07 finding).
files['spring.recipes'] = recipes.recipes.filter((r) => r.spring).map((r) => {
  const s = r.spring;
  const settle = spring.settleTime(s);
  const times = Array.from({ length: 41 }, (_, k) => (k * settle * 1.25) / 40 / 1000);
  return {
    input: enc({ id: r.id, spring: { stiffness: s.stiffness, damping: s.damping, mass: s.mass }, duration: r.duration, times }),
    output: enc({
      normalised: spring.normaliseSpring(s),
      dampingRatio: spring.dampingRatio(s),
      settleTime: settle,
      overshoots: spring.overshoots(s),
      peakOvershoot: spring.peakOvershoot(s),
      toPlatform: spring.toPlatform(s),
      samples: times.map((t) => spring.sampleSpring(s, t)),
      authored: { dampingRatio: s.dampingRatio, platform: s.platform },
    }),
  };
});

// Hostile springs and times.
const junk = [undefined, null, NaN, Infinity, -Infinity, 0, -0, -1, '', '180', true, [], {}];
const springCase = (i) => {
  if (i < 6) {
    return [
      { stiffness: 100, damping: 20, mass: 1 },   // zeta exactly 1
      { stiffness: 400, damping: 40, mass: 1 },   // zeta exactly 1
      { stiffness: 64, damping: 32, mass: 4 },    // zeta exactly 1, mass not 1
      { stiffness: 180, damping: 0, mass: 1 },    // undamped: never settles
      { stiffness: 180, damping: 200, mass: 1 },  // strongly over-damped
      null,
    ][i];
  }
  const s = {};
  for (const k of ['stiffness', 'damping', 'mass']) if (rand() < 0.85) s[k] = rand() < 0.6 ? rand() * 2000 * (k === 'mass' ? 0.005 : 1) : pick(junk);
  return s;
};
files['spring.hostile'] = Array.from({ length: 60 }, (_, i) => {
  const s = springCase(i);
  const t = i < 6 ? 0.25 : pick([0, -1, NaN, Infinity, null, undefined, '0.1', 0.016, 0.5, 2, 1e-9]);
  return {
    input: enc({ spring: s, t }),
    output: enc({
      normalised: spring.normaliseSpring(s),
      dampingRatio: spring.dampingRatio(s),
      sample: spring.sampleSpring(s, t),
      settleTime: spring.settleTime(s),
      peakOvershoot: spring.peakOvershoot(s),
      toPlatform: spring.toPlatform(s),
    }),
  };
});

mkdirSync(outDir, { recursive: true });
for (const [name, cases] of Object.entries(files)) {
  writeVectors(join(outDir, `${name}.json`), {
    function: name,
    core: { package: corePackage.name },
    generator: 'tools/build-conformance-springs.mjs',
    seed: '0x5eed0007',
    encoding: 'As S-06: JSON; undefined, NaN, Infinity and -0 tagged; throws as {"$throws":...}',
    cases,
  });
}
