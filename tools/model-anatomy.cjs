/* A component's anatomy, in words, from Prismata's component model.
 *
 * The catalogue's anatomy sentence is generated from the model for every modelled component
 * (the component model plan, approved by Meridian 16 December 2026), so the prose cannot
 * drift from what the baseline draws, as the alert's once did ("a Haze surface", where the
 * baseline draws a Frost frame holding raised Haze). Parts are named in drawing order, back to
 * front; a state that changes a part says how.
 */
const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const list = (xs, and = 'and') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const states = (ss, and) => list(ss.map((s) => s.replace(/-/g, ' ')), and);

function patternPhrase(inst, patterns, opts) {
  const pat = patterns[inst.pattern], v = (pat.variants || {})[inst.variant || pat.defaultVariant] || {}, hidden = v.hidden || [];
  const out = [];
  for (const p of pat.parts) {
    if (hidden.includes(p.name)) continue;
    const w = (inst.with || {})[p.name];
    if (p.optional && !w) continue;
    const when = Array.isArray(w) ? ` when ${states(w, 'or')}` : '';
    if (p.kind === 'shell') out.push('a Resin shell');
    else if (p.kind === 'sheen') out.push('its light');
    else if (p.kind === 'pad') out.push(`a Haze pad${inst.variant === 'primary' ? ' in the primary colour' : inst.variant === 'secondary' ? ' in the secondary colour' : ''}`);
    else if (p.kind === 'symbol') out.push(`a glyph${when}`);
    else if (p.kind === 'label') out.push(`a label${when}`);
  }
  if (opts && opts.withoutLabel) return out.filter((x) => !x.startsWith('a label'));
  return out;
}

function segmentPhrase(p) {
  const inner = (p.parts || [])[0];
  return inner && inner.kind === 'symbol' ? 'an action with a glyph' : 'an action with a label';
}

function changes(c) {
  const out = [];
  const by = {};
  for (const [s, v] of Object.entries(c.states || {})) for (const [part, ch] of Object.entries(v.parts || {})) {
    if (ch.tint) (by[`takes the selected tint`] = by[`takes the selected tint`] || []).push(s);
    if (ch.signal) (by[`paints the pad with the ${ch.signal} pair`] = by[`paints the pad with the ${ch.signal} pair`] || []).push(s);
  }
  for (const [what, ss] of Object.entries(by)) out.push(`${cap(states(ss))} ${what}.`);
  return out;
}

function anatomy(c, patterns) {
  const parts = c.parts;
  const plane = parts.find((p) => p.name === 'Plane' && p.pattern);
  let sentence;
  if (parts.length === 1 && parts[0].pattern) sentence = `${cap(list(patternPhrase(parts[0], patterns)))}.`;
  else if (plane) {
    const inside = parts.filter((p) => p !== plane && p.kind !== 'divider');
    const segs = inside.filter((p) => p.kind === 'segment');
    const phrases = inside.map((p) => (p.kind === 'segment' ? segmentPhrase(p) : 'a label'));
    const same = phrases.every((x) => x === phrases[0]) && segs.length === inside.length;
    const holding = same ? `${NUMBER[segs.length]} actions, each with ${phrases[0].replace(/^an action with /, '')}` : list(phrases);
    const lines = parts.filter((p) => p.kind === 'divider').length;
    sentence = `One Resin plane, its light and a Haze pad, holding ${holding}, with ${lines === 1 ? 'a hairline' : 'hairlines'} between.`;
    if (plane.when) sentence += ` It is drawn only when ${states(plane.when, 'or')}.`;
  } else {
    const always = parts.filter((p) => p.pattern && !p.when), sometimes = parts.filter((p) => p.pattern && p.when);
    const lead = always.map((p) => list(patternPhrase(p, patterns)));
    sentence = `${cap(lead.join('; '))}.`;
    if (sometimes.length) {
      const when = sometimes[0].when, n = sometimes.length;
      sentence += ` When ${states(when, 'or')}, ${NUMBER[n]} actions above it, each ${list(patternPhrase(sometimes[0], patterns))}.`;
    }
  }
  if (c.uses && c.uses.length) sentence += ` It opens a ${list(c.uses.map((u) => u.replace(/-/g, ' ')))}.`;
  return [sentence, ...changes(c)].join(' ');
}

module.exports = { anatomy };
