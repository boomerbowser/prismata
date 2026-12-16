/* Stage 6: every Haze or Stone component is framed or part of a framed parent (R-9, R-10, P-49 A). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const json = (file) => JSON.parse(readFileSync(resolve(ROOT, file), 'utf8'));
const seed = json('baseline/record/seed.json');
const surfaces = Object.fromEntries(json('packages/npm/tokens/surfaces.json').surfaces.map((s) => [s.id, s]));
const components = () => json('packages/npm/tokens/catalogue.json').categories.flatMap((c) => c.components);
const mats = (c) => new Set((Array.isArray(c.surface) ? c.surface : [c.surface]).flatMap((id) => surfaces[id]?.materials || []));
const framed = (c) => mats(c).has('Resin') || mats(c).has('Frost');
const needs = (c) => (mats(c).has('Haze') || mats(c).has('Stone')) && !framed(c);
const INTERACTIVE = ['convex', 'dipped', 'focus'];
const interactive = (id) => { const m = seed.stateMap.find((x) => x.id === id); return !!m && Object.values(m.states).some((f) => INTERACTIVE.includes(f)); };

test('P-49 A: no waiver list; every Haze or Stone component is framed or names the framed parent it sits in', () => {
  assert.ok(!existsSync(resolve(ROOT, 'tools/unframed.json')), 'tools/unframed.json is gone');
  const byId = new Map(components().map((c) => [c.id, c]));
  for (const c of components()) {
    if (!needs(c)) continue;
    assert.ok(c.partOf, `${c.id} (${c.surface}) is neither framed nor part of a framed parent`);
    let parent = byId.get(c.partOf), hops = 0;
    while (parent && needs(parent) && parent.partOf && hops < 5) { parent = byId.get(parent.partOf); hops += 1; }
    assert.ok(parent && framed(parent), `${c.id} is part of ${c.partOf}, which is not framed`);
  }
});

test('R-9, R-10: a component framed for Stage 6 takes Resin if it is interactive and Frost if it is static (seed.hierarchy.framing)', () => {
  const waived = ['accordion', 'alert', 'banner', 'card', 'empty-state', 'fieldset', 'kpi-tile', 'list', 'pricing-block', 'skip-link', 'stat-card', 'upload-zone'];
  for (const id of waived) {
    const c = components().find((x) => x.id === id);
    const m = mats(c);
    const frame = interactive(id) ? seed.hierarchy.framing.interactive : seed.hierarchy.framing.static;
    assert.ok(m.has(frame), `${id} is ${interactive(id) ? 'interactive' : 'static'} and framed in ${frame}: ${c.surface}`);
    assert.ok(!(m.has('Plastic') && !m.has('Resin') && !m.has('Frost') && (m.has('Haze') || m.has('Stone'))), `${id}: Haze and Stone never sit on Plastic`);
  }
});
