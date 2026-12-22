/* The motion recipes, as the record rules them (Stage 4: R-42, R-45, MD-43, MA-1, NM-2, R-7, 19A).
 *
 *   node tools/sync-motion.cjs           check: exits 1 if a recipe differs from the record
 *   node tools/sync-motion.cjs --write   write the record's values into motion-recipes.json
 *
 * baseline/record/seed.json holds every recipe at its ruled values: motionProposal.computed[].R
 * for core's sixty (the eleven MD-43 recipes already redrawn), motionProposal.added[].R for the
 * seven MA-1 recipes, each with its keyframes, its material at every keyframe (NM-2) and its
 * part-way frame (R-36, 18A). This copies them, so motion-recipes.json cannot drift from the
 * Sketch boards. It owns only what the record states; a recipe's use, its reduced-motion
 * behaviour, its engine and its fitted spring stay where they are (tools/fit-springs.cjs refits
 * the springs to the new durations).
 *
 * The material tracks are written in P-43 A's form: an optional `tracks` object beside the
 * keyframes, one entry per keyframe for `bend` (the face's state and how far towards it),
 * `depth` (the elevation level an arriving element has reached) and `tint`, and `groove` for a
 * loader, whose track is the dipped recipe. A recipe the record calls faceless (NM-2) has no
 * face to bend, so it carries no bend track. Loading's three tracks are `parts` (R-7). */
const fs = require('node:fs');
const path = require('node:path');
const { framesOf } = require('./motion-numbers.cjs');

const ROOT = path.resolve(__dirname, '..');
const FILE = path.join(ROOT, 'packages/npm/tokens/motion-recipes.json');
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/seed.json'), 'utf8'));
const values = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/values.json'), 'utf8'));
const MP = seed.motionProposal;
const NM = seed.neumorphicMotion.ruled;

/* A keyframe the record writes without an offset sits at the recipe's own offsets. */
const keyframesOf = (entry) => entry.R.keyframes.map((frame, i) => (frame.offset == null ? { ...frame, offset: entry.offsets[i] } : frame));

function tracksOf(id, material) {
  if (!material || !material.length) return undefined;
  const tracks = {};
  if (!NM.faceless.includes(id)) tracks.bend = material.map((f) => ({ state: f.bend, amount: f.amount }));
  if (material.some((f) => f.depth != null)) tracks.depth = material.map((f) => f.depth ?? null);
  if (material.some((f) => f.tint != null)) tracks.tint = material.map((f) => f.tint ?? 0);
  if (['activity-turn', 'activity-travel', 'skeleton-sweep'].includes(id)) tracks.groove = 'dipped';
  if (tracks.bend && tracks.bend.every((b) => b.state === 'rest') && !tracks.depth && !tracks.tint) delete tracks.bend;
  return Object.keys(tracks).length ? tracks : undefined;
}

const partWayOf = (R) => (R.partWay ? { between: R.partWay.between, t: R.partWay.t, keyframe: R.partWay.keyframe, material: R.partWay.material } : undefined);

/* A departure is checked against the arrival it undoes (T-4). */
const ARRIVAL_BY_NAME = (id) => (id === 'check-off' ? 'check' : id.endsWith('-out') ? id.replace(/-out$/, '-in') : undefined);

/* Mirage is only ever the family's name (R-61); the thing is an overlay. The record's
   wording of dialog-in predates that ruling. */
const wording = (text) => text.replace(/its Mirage scrim/g, 'its overlay');

/* The MA-1 recipes' signature and reduced behaviour come from the core recipe each extends. */
const AKIN = { release: 'press', 'hover-out': 'hover', 'raise-complete': 'hover', 'dialog-in': 'popover-in', 'dialog-out': 'popover-out', 'popover-reposition': 'popover-in', 'window-resize': 'resize-settle' };

function ruled(current) {
  const byId = new Map(current.recipes.map((r) => [r.id, r]));
  const out = [];
  const computed = new Map(MP.computed.map((c) => [c.id, c]));
  for (const id of computed.keys()) if (!byId.has(id)) throw new Error(`motion-recipes.json has no ${id}, which the record rules`);
  /* In the file's own order; the added recipes follow. */
  for (const r of current.recipes) {
    const entry = computed.get(r.id);
    if (!entry) continue;
    const next = { ...r, duration: entry.R.duration, keyframes: keyframesOf(entry) };
    if (NM.drawnAs[entry.id]) next.material = NM.drawnAs[entry.id];
    const tracks = tracksOf(entry.id, entry.R.material);
    if (tracks) next.tracks = tracks; else delete next.tracks;
    const partWay = partWayOf(entry.R);
    if (partWay) next.partWay = partWay; else delete next.partWay;
    if (entry.class === 'departure' && ARRIVAL_BY_NAME(entry.id) && MP.computed.some((c) => c.id === ARRIVAL_BY_NAME(entry.id))) next.arrival = ARRIVAL_BY_NAME(entry.id);
    next.timing = entry.class;
    out.push(next);
  }
  for (const entry of MP.added) {
    const akin = byId.get(AKIN[entry.id]);
    if (!akin) throw new Error(`${entry.id} extends ${AKIN[entry.id]}, which is not a recipe`);
    const prior = byId.get(entry.id) || {};
    const next = {
      id: entry.id, category: entry.category, label: entry.label, duration: entry.R.duration, engine: 'Motion',
      keyframes: keyframesOf(entry), use: wording(entry.use), reduced: akin.reduced,
      material: NM.drawnAs[entry.id] || entry.material, signature: akin.signature,
      added: entry.added, timing: entry.class,
    };
    if (entry.arrival) next.arrival = entry.arrival;
    const tracks = tracksOf(entry.id, entry.R.material);
    if (tracks) next.tracks = tracks;
    const partWay = partWayOf(entry.R);
    if (partWay) next.partWay = partWay;
    if (prior.spring) next.spring = prior.spring;
    out.push(next);
  }
  /* Entering and leaving loading (R-7): three parts, each with the record's delay, its own
     confirmed length and easing; the keyframes are the slot that opens before the label. */
  const L = values.control.states.loading.transitions, ring = values.control.states.loading.progress;
  const slot = `${ring.size + ring.gap}px`; // the ring and its gap (R-63)
  for (const [id, way, label, from, to] of [['loading-in', 'enter', 'Entering loading', '0px', slot], ['loading-out', 'exit', 'Leaving loading', slot, '0px']]) {
    const prior = byId.get(id) || {};
    const parts = L[way].tracks.map((t) => ({ part: t.part, delay: t.delay, duration: t.ms, easing: t.easing }));
    const next = {
      id, category: 'Controls', label, duration: Math.max(...parts.map((p) => p.delay + p.duration)), engine: 'Motion',
      keyframes: [{ '--pr-loading-slot': from, offset: 0 }, { '--pr-loading-slot': to, offset: 1 }],
      use: way === 'enter'
        ? 'A button taking aria-busy: the slot for the ring opens before the label, the press settles into the held dip, and the ring fades in.'
        : 'A button leaving aria-busy: the ring fades first, then the slot closes and the button rises back to rest.',
      reduced: 'Every part takes its end value at once (core: present the final semantic state immediately).',
      /* A state change answering a touch, not an arrival and its departure: R-7 confirms
         leaving (380ms) longer than entering (340ms), which T-4 would refuse a departure. */
      material: 'resin', signature: byId.get('press').signature, timing: 'touch', parts,
    };
    if (prior.spring) next.spring = prior.spring;
    out.push(next);
  }
  /* Each keyframe also as numbers, beside the CSS it was read from (N-5). */
  const withFrames = out.map((r) => {
    const next = {};
    for (const [k, v] of Object.entries(r)) {
      if (k === 'frames') continue;
      next[k] = v;
      if (k === 'keyframes') next.frames = framesOf(v);
    }
    return next;
  });
  return { ...current, recipes: withFrames };
}

/* What the record decides, compared field by field; springs are tools/fit-springs.cjs's. */
const OWNED = ['duration', 'keyframes', 'frames', 'material', 'tracks', 'partWay', 'arrival', 'timing', 'parts', 'category', 'label', 'use'];
function differences(current, expected) {
  const found = [];
  const byId = new Map(current.recipes.map((r) => [r.id, r]));
  for (const want of expected.recipes) {
    const have = byId.get(want.id);
    if (!have) { found.push(`${want.id}: missing`); continue; }
    for (const key of OWNED) if (JSON.stringify(have[key]) !== JSON.stringify(want[key])) found.push(`${want.id}.${key}: ${JSON.stringify(have[key])?.slice(0, 60)} -> ${JSON.stringify(want[key])?.slice(0, 60)}`);
  }
  for (const have of current.recipes) if (!expected.recipes.some((r) => r.id === have.id)) found.push(`${have.id}: not in the record`);
  return found;
}

if (require.main === module) {
const current = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const expected = ruled(current);
if (process.argv.includes('--write')) {
  fs.writeFileSync(FILE, JSON.stringify(expected, null, 2) + '\n');
  console.log(`Wrote ${expected.recipes.length} recipes from the record (${MP.computed.length} ruled, ${MP.added.length} added, 2 loading).`);
} else {
  const found = differences(current, expected);
  if (found.length) {
    console.error(`motion-recipes.json differs from the record in ${found.length} places (run node tools/sync-motion.cjs --write):`);
    for (const f of found.slice(0, 40)) console.error('  ' + f);
    process.exit(1);
  }
  console.log(`All ${expected.recipes.length} motion recipes match the record.`);
}
}
module.exports = { ruled, differences };
