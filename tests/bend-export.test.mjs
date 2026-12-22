// N-4 (proposals/2026-12-21-native-export-request.md): the glass bend is published in
// prismata.json, and a library that follows its description gets what the web draws.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fidelity = require('../packages/npm/assets/core/fidelity.js');
const { material } = JSON.parse(fs.readFileSync(new URL('../packages/npm/tokens/prismata.json', import.meta.url), 'utf8'));

test('the published tables are the ones the web draws with', () => {
  for (const m of ['resin', 'frost']) assert.deepEqual(material.bend[m].table, fidelity.BEND[m].map((r) => ({ ...r })));
  assert.equal(material.bend.resin.distortion, material.resinDistortion);
  assert.equal(material.bend.frost.depth, material.frostDepth);
});

/* The description, followed literally, for a point on a straight run (no corner rule). */
function described(m, x, y, w, h, r) {
  const table = material.bend[m].table, s = Math.min(w, h);
  let p = table[0];
  if (s >= table.at(-1).shortSide) p = table.at(-1);
  else for (let i = 0; i < table.length - 1; i += 1) {
    const [a, b] = [table[i], table[i + 1]];
    if (s > a.shortSide && s <= b.shortSide) { const t = (s - a.shortSide) / (b.shortSide - a.shortSide); p = Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * t])); break; }
  }
  const qx = Math.abs(x - w / 2) - (w / 2 - r), qy = Math.abs(y - h / 2) - (h / 2 - r);
  const d = -(qx > 0 && qy > 0 ? Math.hypot(qx, qy) - r : Math.max(qx, qy) - r);
  if (d <= 0 || d >= p.band) return { dx: 0, dy: 0 };
  const mag = p.strength * Math.pow(1 - d / p.band, p.falloff);
  const ax = 0.5 - x / w, ay = 0.5 - y / h, len = Math.hypot(ax, ay);
  return { dx: mag * ax / len, dy: mag * ay / len };
}

test('on a straight run, the description gives what bendAt draws, between and beyond the rows', () => {
  let checked = 0;
  for (const m of ['resin', 'frost']) for (const short of [50, 80, 150, 400]) {
    const w = short * 3, h = short, r = Math.min(12, short / 4);
    const p = fidelity.BEND[m].at(-1);
    if (h <= 2 * (r + p.band + Math.ceil(3 * p.softness) + 2)) continue; // a short shape takes the corner rule everywhere
    checked += 1;
    for (const y of [0.5, 1.5, 2.5, 4, 6]) {
      const x = w / 2;
      const want = fidelity.bendAt(x, y, { width: w, height: h, radius: r, material: m });
      const got = described(m, x, y, w, h, r);
      assert.ok(Math.abs(got.dx - want.dx) < 1e-6 && Math.abs(got.dy - want.dy) < 1e-6, `${m} ${w}x${h} y=${y}: ${JSON.stringify(got)} against ${JSON.stringify(want)}`);
    }
  }
  assert.ok(checked >= 4, `only ${checked} shapes checked`);
});
