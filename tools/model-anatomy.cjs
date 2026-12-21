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

const MATERIAL = { frost: 'Frost', resin: 'Resin', 'resin-panel': 'Resin', dialog: 'Resin', control: 'Resin', haze: 'Haze', stone: 'Stone', field: 'Resin' };
const FILL = { reading: 'reading fill', content: 'content fill' };
/* Items drawn one after another under one name (Item 1, Item 2 …) are counted. */
function merge(parts) {
  const out = [];
  for (const p of parts) {
    const last = out[out.length - 1];
    if (last && p.kind === 'segment' && last.kind === 'segment' && !p.when && !last.when && p.name.replace(/ \d+$/, '') === last.name.replace(/ \d+$/, '')) { last.repeats = (last.repeats || 1) + 1; continue; }
    out.push(Object.assign({}, p));
  }
  return out;
}
const STAND_IN = { scene: 'the product\u2019s view', anchor: 'a link' };
const a = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const lower = (s) => s.toLowerCase();

/* Any part, in words: what it is, then what it holds. */
function phrase(p, patterns) {
  if (p.standIn) return STAND_IN[p.standIn] || lower(p.name);
  const n = typeof p.repeats === 'number' ? p.repeats : 1, many = (w) => (n > 1 ? `${NUMBER[n]} ${w}s` : a(w));
  const inside = merge((p.parts || []).filter((q) => !q.when)).map((q) => phrase(q, patterns));
  const holding = inside.length ? ` holding ${list(inside)}` : '', withIt = inside.length ? ` with ${list(inside)}` : '';
  if (p.pattern) {
    const v = p.variant === 'primary' ? ' in the primary colour' : '', q = p.variant === 'quiet' ? 'quiet ' : '';
    return `${a(q + (p.name === 'Trigger' ? 'trigger' : lower(p.name)) + ' button')}${v}`;
  }
  switch (p.kind) {
    case 'scrim': return 'the overlay';
    case 'frame': return p.content ? 'the overlay it belongs to, which gives it its material' : `${a(`${MATERIAL[p.surface] || ''} panel`.trim())}${holding}`;
    case 'pad': return `${a(`${p.form === 'raised' ? 'raised ' : ''}${MATERIAL[p.surface] || ''} ${FILL[lower(p.name)] || lower(p.name)}`.replace(/\s+/g, ' ').trim())}${withIt}`;
    case 'label': return p.name === 'Text' ? (n > 1 ? `${NUMBER[n]} lines of text` : 'a line of text') : many(lower(p.name));
    case 'symbol': return a(['Icon', 'Glyph'].includes(p.name) ? 'glyph' : `${lower(p.name)} glyph`);
    case 'segment': return many(lower(p.name.replace(/ \d+$/, '')));
    case 'region': return (p.parts || []).every((q) => q.kind === 'mark') ? a(lower(p.name)) : list(inside);
    default: return many(lower(p.name));
  }
}

/* A component that is not a button, a plane or a column of buttons: its parts in order, then
   the parts some states add. Items that repeat are counted. */
function general(parts, patterns) {
  const always = [], when = new Map();
  for (const p of merge(parts)) {
    if (p.when) { const k = p.when.join(','); if (!when.has(k)) when.set(k, []); when.get(k).push(phrase(p, patterns)); } else always.push(phrase(p, patterns));
  }
  let s = always.length ? `${cap(list(always))}.` : '';
  for (const [k, ph] of when) s += `${s ? ' ' : ''}When ${states(k.split(','), 'or')}, ${list(ph)}.`;
  return s;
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
  } else if (!parts.length) {
    sentence = 'Nothing of its own is drawn.';
  } else if (!parts.every((p) => p.pattern)) {
    sentence = general(parts, patterns);
  } else {
    const always = parts.filter((p) => p.pattern && !p.when), sometimes = parts.filter((p) => p.pattern && p.when);
    const lead = always.map((p) => list(patternPhrase(p, patterns)));
    sentence = `${cap(lead.join('; '))}.`;
    if (sometimes.length) {
      const when = sometimes[0].when, n = sometimes.length;
      sentence += ` When ${states(when, 'or')}, ${NUMBER[n]} actions above it, each ${list(patternPhrase(sometimes[0], patterns))}.`;
    }
  }
  if (c.uses && c.uses.length) sentence += ` It uses ${list(c.uses.map((u) => 'the ' + u.replace(/-/g, ' ')))}.`;
  return [sentence, ...changes(c)].join(' ');
}

/* The surfaces a component's own frames and fills are made of, in drawing order: the
   catalogue's surface list must name them (C-S4). A frame that is another overlay's (content)
   and the parts of a pattern are not counted. */
function surfaces(c) {
  const out = [];
  (function walk(ps) { for (const p of ps || []) { if (!p.pattern && !p.content && p.surface && ['frame', 'pad', 'scrim', 'well'].includes(p.kind) && !out.includes(p.surface)) out.push(p.surface); walk(p.parts); } })(c.parts);
  return out;
}

module.exports = { anatomy, surfaces };
