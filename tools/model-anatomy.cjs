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

// a part that is a button pattern's instance: its signal paints the button's pad
function buttonPart(c, name) { let hit = false; (function walk(ps) { for (const p of ps || []) { if (p.name === name && p.pattern) hit = true; walk(p.parts); } })(c.parts); return hit; }
const kindOf = (c, name) => { let k = null; (function walk(ps) { for (const p of ps || []) { if (p.name === name) k = p.kind; walk(p.parts); } })(c.parts); return k; };
function changes(c) {
  const out = [];
  const by = {};
  const add = (k, s) => (by[k] = by[k] || []).push(s);
  for (const [s, v] of Object.entries(c.states || {})) {
    const signalled = {};
    for (const [part, ch] of Object.entries(v.parts || {})) {
      if (ch.tint) add('takes the selected tint', s);
      if (ch.signal) (signalled[ch.signal] = signalled[ch.signal] || []).push(part);
    }
    for (const [sig, parts] of Object.entries(signalled)) {
      if (parts.some((x) => buttonPart(c, x))) add(`paints the pad with the ${sig} pair`, s);
      else add(`${parts.every((x) => ['mark', 'label'].includes(kindOf(c, x))) ? 'paints' : 'marks'} ${list(parts.map((x) => 'the ' + lower(x)))} with the ${sig} pair`, s);
    }
  }
  // "Checked and indeterminate take", "Today marks cell 2"
  for (const [what, ss] of Object.entries(by)) out.push(`${cap(states(ss))} ${ss.length > 1 ? what.replace(/^(\w+)s /, '$1 ') : what}.`.replace(/the (\w+ \d+) /, '$1 '));
  return out;
}

const MATERIAL = { plastic: 'Plastic', frost: 'Frost', resin: 'Resin', 'resin-panel': 'Resin', dialog: 'Resin', control: 'Resin', haze: 'Haze', stone: 'Stone', field: 'Resin' };
const FILL = { reading: 'reading fill', content: 'content fill' };
/* Items drawn one after another under one name (Item 1, Item 2 …) are counted. */
/* So are labels drawn alike (a toolbar's tools), and items drawn in the same states. */
const sameWhen = (p, q) => String(p.when || '') === String(q.when || '');
function merge(parts) {
  const out = [];
  for (const p of parts) {
    const last = out[out.length - 1];
    if (last && p.kind === 'segment' && last.kind === 'segment' && sameWhen(p, last) && p.name.replace(/ \d+$/, '') === last.name.replace(/ \d+$/, '')) { last.repeats = (last.repeats || 1) + 1; continue; }
    if (last && p.kind === 'mark' && last.kind === 'mark' && / \d+$/.test(p.name) && sameWhen(p, last) && p.name.replace(/ \d+$/, '') === last.name.replace(/ \d+$/, '')) { last.repeats = (last.repeats || 1) + 1; last.name = p.name.replace(/ \d+$/, ''); continue; }
    // outlined regions drawn alike (a grid's cells), and buttons of one pattern named alike (Control 1, Control 2 …)
    if (last && ((p.kind === 'frame' && last.kind === 'frame' && /^Region \//.test(p.drawnAs || '') && p.drawnAs === last.drawnAs) || (p.pattern && p.pattern === last.pattern && p.variant === last.variant)) && / \d+$/.test(p.name) && sameWhen(p, last) && p.name.replace(/ \d+$/, '') === last.name.replace(/ \d+$/, '')) { last.repeats = (last.repeats || 1) + 1; last.name = p.name.replace(/ \d+$/, ''); continue; }
    const base = (q) => (q.drawnAs || '').replace(/ \/.*$/, '');
    if (last && p.kind === 'label' && last.kind === 'label' && p.drawnAs && base(p) === base(last) && sameWhen(p, last) && !['Field label', 'Helper', 'Value'].includes(p.drawnAs)) { last.repeats = (last.repeats || 1) + 1; last.name = base(p); continue; }
    out.push(Object.assign({}, p));
  }
  return out;
}
const plural = (w) => (/(s|x|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's');
const STAND_IN = { scene: 'the product\u2019s view', page: 'the product\u2019s page', anchor: 'a link' };
const a = (w) => (/^[aeiou]/i.test(w) && !/^(us|uni|eu|one)/i.test(w) ? 'an ' : 'a ') + w; // a user, a unit
const lower = (s) => s.toLowerCase();

/* Any part, in words: what it is, then what it holds. */
function phrase(p, patterns, parentWhen) {
  if (p.standIn) return STAND_IN[p.standIn] || lower(p.name);
  const n = typeof p.repeats === 'number' ? p.repeats : 1, many = (w) => (n > 1 ? `${NUMBER[n] || n} ${plural(w)}` : a(w));
  // a part drawn only in some states is named with them, when they are few; a well drawn flat
  // in one state (its "Flat well" twin) is named once
  const kids = p.parts || [], twin = kids.find((q) => q.name === 'Flat well');
  const own = p.when || parentWhen;
  const inside = merge(kids.filter((q) => q !== twin)).map((q) => {
    if (twin && q.name === 'Well') return `${phrase(Object.assign({}, q, { when: undefined }), patterns)}, flat when ${states(twin.when, 'or')}`;
    const said = q.when && !(own && String(q.when) === String(own)); // a part drawn whenever its holder is says nothing more
    return said ? `${phrase(q, patterns, q.when)} when ${states(q.when, 'or')}` : phrase(q, patterns, q.when || own);
  });
  // when a thing it holds has a list of its own, commas alone would run the two together
  const nested = inside.length > 1 && inside.some((x, i) => i < inside.length - 1 && / (holding|with) /.test(x)), items = nested ? `${inside.slice(0, -1).join('; ')}; and ${inside[inside.length - 1]}` : list(inside);
  const holding = inside.length ? ` holding ${items}` : '', withIt = inside.length ? ` with ${items}` : '';
  if (p.pattern) {
    const v = p.variant === 'primary' ? ' in the primary colour' : '', q = p.variant === 'quiet' ? 'quiet ' : '';
    const bn = q + (p.name === 'Trigger' ? 'trigger' : lower(p.name.replace(/ \d+$/, ''))) + ' button';
    return `${n > 1 ? `${NUMBER[n]} ${plural(bn)}` : a(bn)}${v}`;
  }
  switch (p.kind) {
    case 'scrim': return 'the overlay';
    case 'frame':
      if (p.drawnAs === 'Clip' && p.name !== 'Clip') return `${a(lower(p.name))}${holding}`; // a shape that clips what it holds (a half ring, a meter)
      if (/^Region \//.test(p.drawnAs || '')) return `${many(`${lower(p.name.replace(/ \d+$/, ''))} region`)}${holding}`; // a layout component's outline: it has no material
      if (p.name === 'Viewport') return p.surface === 'plastic' ? 'a Plastic viewport' : 'the viewport, with no material of its own';
      if (p.name === 'Behind') return `${NUMBER[n]} more ${MATERIAL[p.surface]} panels behind it`;
      return p.content ? 'the overlay it belongs to, which gives it its material' : `${a(`${MATERIAL[p.surface] || ''} panel`.trim())}${holding}`;
    case 'pad': return `${a(`${p.form === 'raised' ? 'raised ' : ''}${MATERIAL[p.surface] || ''} ${FILL[lower(p.name)] || lower(p.name)}`.replace(/\s+/g, ' ').trim())}${withIt}`;
    case 'label': return p.name === 'Arrived content' ? 'the content that has arrived' : p.name === 'Text' ? (n > 1 ? `${NUMBER[n]} lines of text` : 'a line of text') : p.name === 'Value' ? 'the value' : p.name === 'Empty' ? 'a note that nothing is there yet' : many(lower(p.name));
    case 'symbol': return many(['Icon', 'Glyph'].includes(p.name) ? 'glyph' : `${(p.drawnAs || lower(p.name)).replace(/-/g, ' ')} glyph`);
    case 'shell': return `${a(`${MATERIAL[p.surface] || ''} shell`.trim())}${holding}`;
    case 'well':
      // a well that only shows a glyph: which one it shows, in brackets
      if (kids.length && kids.every((q) => q.kind === 'symbol')) return `${a(`${p.level === 'flat' ? 'flat ' : ''}${lower(p.name)}`)} (${list(inside, 'or')})`;
      return `${a(`${p.level === 'dipped' ? 'dipped ' : p.level === 'flat' ? 'flat ' : ''}${MATERIAL[p.surface] || ''} ${p.name === 'Well' || p.name === 'Flat well' ? 'well' : lower(p.name)}`.replace(/\s+/g, ' ').trim())}${holding}`;
    case 'face': return p.drawnAs === 'Selected tint' ? 'the selected tint' : p.drawnAs === 'Haze raised' ? 'raised Haze' : p.level === 'dipped' ? 'dipped Haze' : a(`${MATERIAL[p.surface] || ''} ${p.name === 'Face' ? 'face' : lower(p.name)}`.replace(/\s+/g, ' ').trim());
    case 'track': return `${a(`${p.level === 'dipped' ? 'dipped ' : MATERIAL[p.surface] ? MATERIAL[p.surface] + ' ' : ''}${lower(p.name)}`)}${holding}`;
    case 'thumb': return a(`${MATERIAL[p.surface] ? MATERIAL[p.surface] + ' ' : ''}${lower(p.name)}${p.name === 'Body' || /thumb$/i.test(p.name) ? '' : ' thumb'}`);
    case 'divider': return 'a hairline';
    case 'sheen': return 'its light';
    // a segment that is a control of its own (a checkbox's box) says what it is made of
    case 'segment': return many(lower(p.name.replace(/ \d+$/, ''))) + (n === 1 && kids.some((q) => ['shell', 'well', 'track'].includes(q.kind)) ? `: ${list(inside)}` : '');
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
  (function walk(ps) { for (const p of ps || []) { if (!p.pattern && !p.content && p.surface && ['frame', 'pad', 'scrim', 'well', 'shell'].includes(p.kind) && !out.includes(p.surface)) out.push(p.surface); walk(p.parts); } })(c.parts);
  return out;
}

module.exports = { anatomy, surfaces };
