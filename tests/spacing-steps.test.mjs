/* The spacing steps and the rooms (RS-1, Meridian, 26 December 2026), from the record.
 *
 * Every expected value is read from baseline/record/spacing.json, which the baseline's own tool writes
 * from the record that draws the boards. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const ROOT = resolve(import.meta.dirname, '..');
const text = (file) => readFileSync(resolve(ROOT, file), 'utf8');
const json = (file) => JSON.parse(text(file));
const RS = json('baseline/record/spacing.json');
const SZ = json('baseline/record/sizing.json');
const values = json('baseline/record/values.json');
const flat = json('packages/npm/tokens/prismata.json');
const core = createRequire(import.meta.url)('../packages/npm/assets/prismata.js');
const DENSITIES = ['comfortable', 'compact'];
const STEPS = ['item', 'group', 'section', 'region'];

test('RS-1: the five steps per density are the record\'s, in the token source and in prismata.json', () => {
  for (const d of DENSITIES) {
    const r = RS.relations[d];
    assert.deepEqual([values.steps[d].bound.min.value, values.steps[d].bound.max.value], r.bound, `${d} bound`);
    assert.deepEqual(flat.steps[d].bound, { min: r.bound[0], max: r.bound[1] }, `${d} bound, flat`);
    for (const s of STEPS) {
      assert.equal(values.steps[d][s].value, r[s][0], `${d} ${s}`);
      assert.equal(flat.steps[d][s], r[s][0], `${d} ${s}, flat`);
    }
    assert.deepEqual(Object.keys(values.steps[d]), ['bound', ...STEPS], `${d}: the five steps and no other`);
  }
});

test('RS-1: no step is under the gap floor it multiplies, and compact is half of comfortable', () => {
  for (const d of DENSITIES) for (const s of STEPS) assert.ok(flat.steps[d][s] >= flat.floors[d].gap, `${d} ${s}`);
  for (const s of STEPS) assert.equal(flat.steps.compact[s] * 2, flat.steps.comfortable[s], s);
});

test('RS-1: the rooms start where the record says, and each sum is its columns inside its margin', () => {
  assert.equal(values.rooms.column.value, RS.column);
  assert.equal(RS.column, SZ.min.column.value.comfortable, 'the smallest column is the sizing contract\'s, at comfortable density');
  for (const room of RS.rooms) {
    const v = values.rooms[room.id];
    assert.equal(v.from.value, room.from, `${room.id} from`);
    assert.equal(v.columns.value, room.columns, `${room.id} columns`);
    assert.equal(flat.rooms[room.id].from, room.from, `${room.id}, flat`);
    assert.equal(flat.rooms[room.id].margin, room.margin); assert.equal(flat.rooms[room.id].between, room.between);
    /* worked again here from the comfortable steps and floors, so a typed number cannot pass */
    const C = RS.relations.comfortable, m = room.margin === 'textEdge' ? flat.floors.comfortable.textEdge : C[room.margin][0];
    const inner = room.columns * RS.column + (room.columns > 1 ? C.item[0] : 0) + (room.columns > 2 ? C.region[0] : 0);
    assert.equal(room.from, inner + 2 * m, `${room.id}: ${room.sum}`);
  }
});

test('RS-1: the theme carries the steps for its density, in px so they do not grow with text', () => {
  for (const d of DENSITIES) {
    const t = core.resolve({ density: d }, 'light');
    for (const s of STEPS) assert.equal(t[`--pr-step-${s}`], `${flat.steps[d][s]}px`, `${d} ${s}`);
    assert.equal(t['--pr-step-bound-min'], `${flat.steps[d].bound.min}px`); assert.equal(t['--pr-step-bound-max'], `${flat.steps[d].bound.max}px`);
  }
});

test('RS-1: every export carries the steps and where each room starts', () => {
  for (const ext of ['ts', 'swift', 'kt']) {
    const out = text(`packages/npm/exports/prismata-tokens.${ext}`);
    for (const d of DENSITIES) for (const st of STEPS) {
      const key = `steps.${d}.${st}`, name = ext === 'ts' ? `"${key}"` : key.replace(/\.(\w)/g, (_, c) => c.toUpperCase());
      assert.ok(out.includes(`${name}${ext === 'ts' ? ': ' : ' = '}"${flat.steps[d][st]}px"`), `${ext} ${key}`);
    }
    for (const room of RS.rooms) assert.ok(out.includes(`${room.from}px`), `${ext} ${room.id}`);
  }
  const rust = text('packages/npm/exports/prismata-tokens.rs');
  assert.match(rust, /^pub mod steps \{/m); assert.match(rust, /^pub mod rooms \{/m);
  assert.match(rust, /pub mod three \{[^}]*?FROM: Length = Length \{ pt: 976\.0 \}/s);
  const typed = text('packages/npm/exports/prismata-typed.ts');
  assert.match(typed, /^export const steps = \{/m); assert.match(typed, /^export const rooms = \{/m);
});

test('RS-1: a component whose rule rearranges its parts names the step between them', () => {
  const dir = resolve(ROOT, 'packages/npm/tokens/components');
  const n = {};
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && x !== 'index.json')) for (const c of json(`packages/npm/tokens/components/${f}`).components || []) {
    const z = c.sizing; if (!z) continue;
    if (SZ.between[z.below]) { assert.ok(z.between, `${c.id} names a step`); n[z.below] = (n[z.below] || 0) + 1; }
    else assert.equal(z.between, undefined, `${c.id} rearranges nothing and names no step`);
  }
  assert.deepEqual(n, { stack: 38, wrap: 41, reflow: 39, simplify: 21 });
  assert.equal(flat.sizing.between.wrap.step, 'item');
});
