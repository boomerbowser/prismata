/* The timing rules T-1 to T-5 (R-45), as checks.
 *
 * The bounds are the published ones (prismata.json motion.timingRules), so a platform
 * library checks its own recipes against the same numbers. tools/validate-motion.cjs fails
 * the build on any finding (P-45 A); tests/motion.test.mjs plants a fault for each rule.
 *
 * Each recipe names its timing class (`timing`: touch, passive, arrival, departure, held),
 * as the record classes it, and a departure names the arrival it undoes. */

/* The deepest squash or bulge of a recipe: the largest distance of a scale's sides from 1. */
function deepest(recipe) {
  let d = 0;
  for (const frame of recipe.keyframes) {
    for (const m of (frame.transform || '').matchAll(/scale\(\s*([\d.]+)\s*(?:,\s*([\d.]+))?\s*\)/g)) {
      d = Math.max(d, Math.abs(Number(m[1]) - 1), Math.abs(Number(m[2] ?? m[1]) - 1));
    }
  }
  return d;
}

const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

function checkTimingRules(recipes, rules) {
  /* A bound that is not a number would pass every comparison silently. */
  for (const [rule, key] of [['T-2', 'floorMs'], ['T-3', 'floor'], ['T-3', 'pressFloor'], ['T-3', 'ceiling'], ['T-4', 'from'], ['T-4', 'to']]) {
    if (!Number.isFinite(rules[rule]?.[key])) throw new Error(`motion.timingRules ${rule}.${key} is not a number: ${JSON.stringify(rules[rule]?.[key])}`);
  }
  const found = [];
  const fail = (rule, id, message) => found.push({ rule, id, message: `${id}: ${message} (${rule}, ${rules[rule].title})` });
  const byId = new Map(recipes.map((r) => [r.id, r]));
  for (const r of recipes) {
    if (r.loop) continue; /* a continuous indicator runs while work is pending; it has no start, peak or arrival */
    /* T-1: nothing waits. A staged part may start later (loading's ring fades in at 120ms) so long
       as the movement itself starts at once. */
    const starts = r.parts ? Math.min(...r.parts.map((p) => p.delay)) : (r.delay || 0);
    if (starts !== 0) fail('T-1', r.id, `starts ${starts}ms after the touch`);
    /* T-2: no stretch between two keyframes is shorter than the floor. */
    const offsets = r.keyframes.map((k, i) => (k.offset ?? i / (r.keyframes.length - 1)));
    for (let i = 1; i < offsets.length; i += 1) {
      const span = (offsets[i] - offsets[i - 1]) * r.duration;
      if (span < rules['T-2'].floorMs - 0.5) fail('T-2', r.id, `keyframes ${i - 1} to ${i} are ${span.toFixed(0)}ms apart, under ${rules['T-2'].floorMs}ms`);
    }
    /* T-3: a squash or bulge answering a touch, or swelling under a pointer, reaches the
       floor (a press, the press floor) and none passes the ceiling. */
    const d = deepest(r);
    if (d > 0 && ['touch', 'passive'].includes(r.timing)) {
      const floor = r.id === 'press' ? rules['T-3'].pressFloor : rules['T-3'].floor;
      if (d < floor - 1e-4) fail('T-3', r.id, `squashes ${(d * 100).toFixed(1)}%, under ${(floor * 100).toFixed(0)}%`);
    }
    /* 6A: past the ceiling only where core 3.2.2 was already deeper, and no deeper than it was. */
    const allowed = (rules['T-3'].deeperIn322 || {})[r.id] ?? rules['T-3'].ceiling;
    if (d > allowed + 1e-4) fail('T-3', r.id, `squashes ${(d * 100).toFixed(1)}%, past ${(allowed * 100).toFixed(1)}%`);
    /* T-4: a departure lasts between two thirds of its arrival and its full length. */
    if (r.timing === 'departure') {
      const a = byId.get(r.arrival);
      if (!a) fail('T-4', r.id, `names no arrival it undoes (${r.arrival})`);
      else {
        const ratio = r.duration / a.duration;
        if (ratio < rules['T-4'].from - 1e-4 || ratio > rules['T-4'].to + 1e-4) fail('T-4', r.id, `lasts ${(ratio * 100).toFixed(1)}% of ${a.id}`);
      }
    }
  }
  /* T-5: length follows intention, class against class: a touch is answered soonest, an
     arrival takes longer, a composition the longest. A passive swell may be slow. */
  const of = (cls) => recipes.filter((r) => r.timing === cls && !r.loop).map((r) => r.duration);
  const [touch, arrival, held] = ['touch', 'arrival', 'held'].map((c) => median(of(c)));
  if (!(touch < arrival)) fail('T-5', 'touch', `the median touch (${touch}ms) is not answered sooner than the median arrival (${arrival}ms)`);
  if (!(arrival < held)) fail('T-5', 'arrival', `the median arrival (${arrival}ms) is not shorter than the median composition (${held}ms)`);
  return found;
}

module.exports = { checkTimingRules, deepest };
