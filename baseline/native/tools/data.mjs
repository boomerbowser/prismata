// The numbers behind the native, television, sound and haptic boards (Prismata Rust, plan entry U-8).
// One source: the Sketch builder, the check and the moving preview all read record/native.json, which this
// writes. Material values are never here: those come from record/seed.json. What is here is what the
// ten documents do not hold. `status` in the file says what Meridian has confirmed.
//   node tools/data.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { render, landed, measure } from './synth.mjs'; import { at, tapMs, raw } from './haptic-forms.mjs';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), CORE = path.resolve(HERE, '../..');
const require = createRequire(import.meta.url), spring = require(path.join(CORE, 'packages/npm/assets/core/spring.js'));
const seed = JSON.parse(fs.readFileSync(path.join(CORE, 'baseline/record/seed.json'), 'utf8'));
const DAMP = { pressure: 0.66, inertia: 0.55, coalesce: 0.62, meniscus: 0.7, tension: 0.7, refraction: 0.85, feather: 0.92 };
// the same fit as tools/fit-springs.cjs: the settle time equals the authored duration
function fit(ms, z) { let lo = 1, hi = 400, b; for (let i = 0; i < 60; i++) { const w = (lo + hi) / 2; b = { stiffness: +(w * w).toFixed(4), damping: z >= 1 ? Math.ceil(2 * z * w * 1e4) / 1e4 : +(2 * z * w).toFixed(4), mass: 1 }; if (spring.settleTime(b) > ms) lo = w; else hi = w; } return { ...b, dampingRatio: z, settles: spring.settleTime(b) }; }

// ---------------------------------------------------------------- motion (X-4)
// Keyframe: tx, ty in points (or '105%'), sx sy (their product is 1), op; m: bend, amount, depth, tint (NM-2).
const K = (offset, o, m) => ({ offset, tx: 0, ty: 0, sx: 1, sy: 1, op: 1, ...o, m: { bend: 'rest', amount: 0, ...m } });
const vol = (sx) => ({ sx, sy: +(1 / sx).toFixed(4) });
const recipes = [
  { id: 'sheet-in', label: 'Sheet arrival', signature: 'refraction', material: 'frost', timing: 'arrival', duration: 2000, like: 'drawer-in, turned to the bottom edge',
    use: 'A sheet arrives from the bottom edge at the detent it opens to. It carries no tilt, because a finger may take it at any moment.',
    keyframes: [K(0, { ty: '105%' }, { depth: 'flat' }), K(0.5, { ty: -16 }, { depth: 'float' }), K(1, {}, { depth: 'panel' })] },
  { id: 'sheet-out', label: 'Sheet departure', signature: 'refraction', material: 'frost', timing: 'departure', arrival: 'sheet-in', duration: 1334, like: 'drawer-out',
    use: 'Swiped or sent away. Modality ends at once; only the picture lingers.',
    keyframes: [K(0, {}, { depth: 'panel' }), K(1, { ty: '105%' }, { depth: 'flat' })] },
  { id: 'sheet-detent', label: 'Sheet settling at a detent', signature: 'refraction', material: 'frost', timing: 'touch', duration: 1000, critical: 'at the full detent, so a full sheet never passes the top edge',
    use: 'Let go between detents. The sheet floats while it is held and settles back to panel height.',
    keyframes: [K(0, { ty: 96 }, { depth: 'float' }), K(0.5, { ty: -8 }, { depth: 'float' }), K(1, {}, { depth: 'panel' })] },
  { id: 'swipe-reveal', label: 'Row actions uncovered', signature: 'tension', material: 'resin', timing: 'touch', duration: 1000, like: 'drag-pickup',
    use: 'The row follows the finger one to one; each action it uncovers opens out of a dip.',
    keyframes: [K(0, { ...vol(0.9) }, { bend: 'dipped', amount: 1 }), K(0.5, { ...vol(1.06) }, { bend: 'convex', amount: 0.5 }), K(1, {})] },
  { id: 'swipe-commit', label: 'A full swipe performs its action', signature: 'coalesce', material: 'resin', timing: 'departure', arrival: 'list-in', duration: 880, like: 'list-out',
    use: 'Past the commit point the first action takes the row’s whole width and dips; then the row leaves.',
    keyframes: [K(0, { w: 0.16 }, { bend: 'convex', amount: 0.5 }), K(0.5, { w: 1 }, { bend: 'dipped', amount: 1 }), K(1, { w: 1, op: 0 }, { bend: 'dipped', amount: 1 })] },
  { id: 'refresh-pull', label: 'Refresh arming', signature: 'tension', material: 'stone', timing: 'touch', duration: 1000,
    use: 'The ring fills with the pull. At the arming point the pill swells once and stays; let go and activity-turn takes over while the work is pending.',
    keyframes: [K(0, { ...vol(0.92), op: 0.4 }, { depth: 'flat' }), K(0.5, { ...vol(1.06) }, { bend: 'convex', amount: 0.5, depth: 'content' }), K(1, {}, { depth: 'content' })] },
  { id: 'focus-move', label: 'Focus arriving, at room distance', signature: 'meniscus', damping: 1, material: 'resin', timing: 'touch', duration: 920, like: 'selection-travel',
    use: 'The ring is there in the first frame. The element then rises 8 and its face swells. It never overshoots, as selection-travel never does. The element that loses focus plays it backwards in two thirds of the time. In a panel it rises 4; inside a bar it only swells.',
    keyframes: [K(0, {}, { depth: 'panel' }), K(1, { ty: -8 }, { bend: 'convex', amount: 1, depth: 'float' })] },
  { id: 'preview-lift', label: 'A preview rising from a long press', signature: 'tension', material: 'resin', timing: 'touch', duration: 1000, like: 'drag-pickup',
    use: 'The item gives under the finger, then comes up off its surface with its menu.',
    keyframes: [K(0, {}), K(0.4, { ...vol(1.08), ty: 2 }, { bend: 'dipped', amount: 1 }), K(1, { ty: -8 }, { bend: 'convex', amount: 0.36, depth: 'float' })] },
  { id: 'detail-expand', label: 'A strip growing to full view', signature: 'inertia', material: 'plastic', timing: 'arrival', duration: 2100, like: 'page-in',
    use: 'One shared element. Its box grows from the strip to the screen; its contents are laid out again at each size, never stretched.',
    keyframes: [K(0, { grow: 0 }, { depth: 'float' }), K(0.5, { grow: 1, ty: -8 }, { depth: 'float' }), K(1, { grow: 1 }, { depth: 'flat' })] },
  { id: 'detail-collapse', label: 'Full view returning to a strip', signature: 'inertia', material: 'plastic', timing: 'departure', arrival: 'detail-expand', duration: 1520, like: 'page-out',
    use: 'Pulled down or sent back. The strip is where it was.',
    keyframes: [K(0, { grow: 1 }, { depth: 'flat' }), K(1, { grow: 0 }, { depth: 'float' })] },
  { id: 'keyboard-track', label: 'Following the keyboard', signature: null, material: null, timing: 'held', duration: null,
    use: 'No curve of its own: the composer sits on the keyboard’s own edge in every frame the system reports. A Prismata curve beside the system’s would open a gap.', keyframes: [] },
];
const pt = (a, b, t) => (typeof a === 'string' || typeof b === 'string') ? `${+(((parseFloat(a) || 0) + ((parseFloat(b) || 0) - (parseFloat(a) || 0)) * t)).toFixed(1)}%` : +(a + (b - a) * t).toFixed(2);
for (const r of recipes) { if (!r.duration) continue;
  r.spring = fit(r.duration, r.damping || DAMP[r.signature]);
  if (r.critical) r.springCritical = fit(r.duration, 1);
  const [a, b] = r.keyframes, t = 0.5, sx = Math.sqrt(a.sx * b.sx / 1);
  const sameBend = a.m.bend === b.m.bend || !a.m.amount || !b.m.amount, sgn = (m) => (m.bend === 'dipped' ? -m.amount : m.amount), q = (sgn(a.m) + sgn(b.m)) / 2, lv = ['dipped', 'flat', 'content', 'panel', 'float'];
  r.partWay = { offset: +((a.offset + b.offset) / 2).toFixed(3), tx: pt(a.tx, b.tx, t), ty: pt(a.ty, b.ty, t), sx: +sx.toFixed(4), sy: +(1 / sx).toFixed(4), op: pt(a.op, b.op, t), m: { bend: q < 0 ? 'dipped' : q > 0 ? 'convex' : 'rest', amount: +Math.abs(q).toFixed(3), depth: a.m.depth && b.m.depth ? lv[Math.round((lv.indexOf(a.m.depth) + lv.indexOf(b.m.depth)) / 2)] : undefined } };
  for (const k of ['w', 'grow']) if (a[k] != null) r.partWay[k] = pt(a[k], b[k], t); }

// ---------------------------------------------------------------- tiers and profiles (X-5; design 03 §3 to §5)
const profiles = {
  channels: ['state', 'transform', 'opacity', 'paint', 'layout', 'optical'],
  tiers: [
    { id: 'still', plays: ['state'], sees: 'States change at once. This is reduced motion.' },
    { id: 'essential', plays: ['state', 'transform', 'opacity'], sees: 'Every movement and squash, with its true spring. The material holds still.' },
    { id: 'standard', plays: ['state', 'transform', 'opacity', 'paint', 'layout'], sees: 'The whole recipe as the baseline draws it, the material moving with it.' },
    { id: 'expressive', plays: ['state', 'transform', 'opacity', 'paint', 'layout', 'optical'], sees: 'Standard, with the glass lit for the length of each movement.' }],
  classes: [
    { id: 'phone', name: 'Phone', tier: 'standard', note: 'Sheets, back and carousels are held by the finger. No hover.', sound: 'Status cues and present', haptic: 'Follows the system' },
    { id: 'tablet', name: 'Tablet', tier: 'standard', note: 'As a phone, and hover when a pointer is attached.', sound: 'Status cues and present', haptic: 'Follows the system' },
    { id: 'desktop', name: 'Desktop', tier: 'standard', note: 'Expressive at full fidelity. Windows move as the system moves them.', sound: 'Status cues', haptic: 'Trackpad: detent and limit' },
    { id: 'tv', name: 'Television', tier: 'essential', note: 'Focus carries the motion. A rule may admit a stronger box to standard.', sound: 'Focus, select and status cues', haptic: 'None' }],
  budgets: 'How many surfaces may move at once is measured per class in spike S-07, not drawn.',
};

// ---------------------------------------------------------------- room distance (X-6)
// Drawn on a 960 by 540 grid; a 1080-line television shows it at two pixels a point.
const type = seed.typography.scale.concat([{ name: 'label', size: 16, leading: 1.3 }]);
const room = { factor: 2, grid: [960, 540], shown: [1920, 1080], safe: { x: 48, y: 30 }, minTarget: 44, rise: 8, riseInPanel: 4, riseInBar: 0, shelfGap: 24,
  distances: [{ id: 'hand', name: 'Hand', at: 0.35, mmPerPt: 0.156, factor: 1, what: 'a phone at 35cm' }, { id: 'desk', name: 'Desk', at: 0.6, mmPerPt: 0.233, factor: 1, what: 'a 109-pixel-an-inch monitor at 60cm' }, { id: 'room', name: 'Room', at: 3, mmPerPt: 0.634, factor: 2, what: 'a 55-inch television at 3m' }],
  type: type.map((t) => ({ name: t.name, desk: t.size, room: t.size * 2 })) };
for (const d of room.distances) d.bodyDegrees = +(2 * Math.atan(16 * d.factor * d.mmPerPt / 1000 / 2 / d.at) * 180 / Math.PI).toFixed(2);

// ---------------------------------------------------------------- select (I-2)
const select = { nativeMax: 7, sheetMax: 12, labelMax: 24, rowH: 48 };

// ---------------------------------------------------------------- sound (X-7; design 07 §4)
const STATE = Math.round(seed.motion.state), SPATIAL = Math.round(seed.motion.spatial), EXIT = seed.motion.exit;
// Meridian, 22 December 2026: "Entirely redo the sounds to imitate the real sounds emitted by our materials in
// real life", then: "need to be softer and MUST communicate in an auditory manner the intent of any given action
// to the user as if it was an action they were performing in real life". So a cue is a performance, in passes, on
// props. E in GPa, rho in kg/m3, nu, and eta, the share of its vibration a material swallows each cycle.
const materials = { resin: { E: 3.2, rho: 1150, nu: 0.35, eta: 0.03 }, stone: { E: 50, rho: 2700, nu: 0.25, eta: 0.006 }, glass: { E: 70, rho: 2500, nu: 0.22, eta: 0.012 }, ice: { E: 9, rho: 917, nu: 0.33, eta: 0.03 }, plastic: { E: 2.3, rho: 1050, nu: 0.35, eta: 0.05 }, wood: { E: 11, rho: 620, nu: 0.3, eta: 0.03 } };
// props: L across and h thick in millimetres; hold is the felt or the hand on it, per second. The prop is chosen for how it
// sounds in the action, as Foley does, and need not be the thing it stands for.
const props = { key: { of: 'resin', L: 88, h: 4, hold: 75 }, chip: { of: 'resin', L: 70, h: 4, hold: 90 }, catch: { of: 'resin', L: 50, h: 3.4, hold: 130 }, bead: { of: 'stone', L: 118, h: 8, hold: 170 }, slab: { of: 'stone', L: 260, h: 14, hold: 110 }, pane: { of: 'glass', L: 240, h: 5, hold: 90 }, grain: { of: 'ice', L: 46, h: 2.6, hold: 420 }, lid: { of: 'plastic', L: 84, h: 3.2, hold: 80 }, box: { of: 'plastic', L: 104, h: 3.4, hold: 65 }, table: { of: 'wood', L: 520, h: 21, hold: 60 }, drawer: { of: 'wood', L: 330, h: 14, hold: 55 } };
const voices = { resin: { name: 'Resin', is: 'A cast key, bedded on felt', says: 'What a finger works: pressed, pushed, picked up, put down.' }, stone: { name: 'Stone', is: 'A smooth dial with worn notches', says: 'What a hand turns and feels its way along.' }, frost: { name: 'Frost', is: 'A rimed pane on soft runners', says: 'What slides in front of you and away.' }, haze: { name: 'Haze', is: 'A sleeve, a breath, a page', says: 'What passes close without being touched.' }, plastic: { name: 'Plastic', is: 'A box, its lid, a drawer', says: 'What opens, closes, or will not.' } };
const strike = (prop, at, gain, tc, hold) => ({ kind: 'strike', prop, at, gain, tc, ...(hold ? { hold } : {}) }), slide = (how, at, ms, gain, from, to, o) => ({ kind: 'slide', how, at, ms, gain, from, to, ...o }), crush = (at, ms, gain, every, lean) => ({ kind: 'crush', at, ms, gain, every, lean }), peel = (prop, at, ms, gain, every) => ({ kind: 'peel', prop, at, ms, gain, every });
const cue = (id, fires, voice, does, passes, ms, events, o) => ({ id, fires, voice, does, passes, ms, events, level: 'cue', ...o });
const cues = [
  cue('tap', 'A control is pressed: the finger goes down', 'resin', 'You press a key and it gives', 'finger, give, bed', 110, [slide('across', 0, 22, 0.5, 260, 620), strike('key', 8, 0.8, 2.2), strike('table', 13, 0.9, 5)]),
  cue('release', 'The finger comes up, only after a press', 'resin', 'The key comes back up under your finger', 'lift, return', 80, [strike('chip', 4, 0.5, 1.7), slide('across', 0, 30, 0.25, 420, 900)], { level: 'light' }),
  // Meridian, 22 December 2026 (d129qa): two keys. The last one comes up (release's own sound), then 90ms later this one goes down and seats (tap's own).
  cue('select', 'A choice changes', 'resin', 'The last one comes up, then this one goes down and seats', 'up, down, seat', 200, [strike('chip', 4, 0.55, 1.7), slide('across', 0, 30, 0.28, 420, 900), slide('across', 90, 22, 0.5, 260, 620), strike('key', 98, 0.8, 2.2), strike('table', 103, 0.9, 5)]),
  cue('toggle-on', 'A switch or checkbox turns on', 'resin', 'You push it across and it catches', 'push, travel, catch', 205, [strike('key', 0, 0.14, 3), slide('gather', 6, 104, 0.8, 240, 900), strike('catch', 110, 0.34, 1), strike('key', 121, 1, 2), strike('table', 124, 0.8, 4.5)]),
  cue('toggle-off', 'It turns off', 'resin', 'The catch lets go and it slides back, loose', 'unlatch, travel, rest', 205, [strike('catch', 0, 0.8, 1), strike('key', 5, 0.75, 2.2), slide('arrive', 22, 116, 0.42, 200, 800), strike('table', 134, 0.5, 6)]),
  cue('detent', 'A value crosses a step', 'stone', 'You turn a dial over one notch', 'ride up, drop in', 60, [slide('gather', 0, 14, 0.3, 500, 1100), strike('bead', 13, 1, 1), strike('slab', 14, 0.5, 2.6)], { level: 'light' }),
  cue('limit', 'A value or a scroll reaches its end', 'stone', 'The dial meets its stop and leans on it', 'stop, lean', 140, [strike('slab', 0, 1, 3.6), strike('table', 2, 1, 6), slide('arrive', 8, 80, 0.4, 160, 420)]),
  cue('present', 'A sheet, dialog or menu arrives', 'frost', 'You draw a panel up and it comes to rest', 'draw, rime, cushion', 420, [slide('arrive', 0, 340, 1, 260, 1500, { rough: 0.7, grain: 60 }), crush(20, 230, 0.5, 9, 0.6), strike('pane', 326, 0.45, 4.5), strike('drawer', 328, 1.1, 5.5), strike('table', 330, 4.3, 6.4)]),
  cue('dismiss', 'It leaves', 'frost', 'You push it away and it goes', 'push, travel, gone', 300, [strike('table', 0, 0.3, 7), slide('leave', 6, 285, 1, 260, 1500, { rough: 0.7, grain: 60 }), crush(90, 170, 0.35, 12, 1.4)]),
  cue('focus', 'Focus moves, at room distance', 'haze', 'Your hand passes on to the next thing', 'brush', 120, [slide('across', 0, 115, 1, 380, 1050, { rough: 0.3 })], { level: 'breath' }),
  cue('arrive', 'A message or list item arrives in view', 'haze', 'Someone lays a page down beside you', 'fall, lie flat', 300, [slide('across', 0, 190, 0.8, 420, 1300, { rough: 0.6, grain: 45 }), slide('arrive', 176, 110, 0.7, 220, 620), strike('table', 184, 0.16, 8)], { level: 'breath' }),
  cue('success', 'What the person started has succeeded', 'plastic', 'You close a well-made box', 'lid falls, air, seat', 400, [slide('gather', 0, 150, 0.6, 180, 520, { rough: 0.15 }), strike('lid', 148, 0.4, 1.6), strike('box', 160, 1, 3), strike('table', 163, 1, 5), slide('arrive', 164, 160, 0.3, 150, 380, { rough: 0.15 })]),
  cue('attention', 'Something needs review', 'plastic', 'Someone knocks gently at the door', 'knock, knock', 420, [strike('drawer', 0, 1, 3.4), strike('box', 1, 0.3, 3), strike('drawer', 190, 0.72, 3.8), strike('box', 191, 0.2, 3.4)]),
  cue('danger', 'An action was refused', 'plastic', 'You pull a drawer and it is locked', 'pull, stopped, pull, stopped', 400, [slide('gather', 0, 62, 0.34, 170, 460), strike('drawer', 62, 1.5, 3.2, 95), strike('table', 62, 1, 4.6), strike('lid', 68, 0.2, 2, 140), slide('gather', 178, 46, 0.26, 170, 420), strike('drawer', 224, 1.15, 3.6, 110), strike('table', 224, 0.7, 5), strike('lid', 230, 0.14, 2.2, 150)]),
  cue('lift', 'A dragged item is picked up', 'resin', 'You take hold of it and its weight leaves the table', 'fingers close, weight comes up, last corner leaves', 180, [strike('key', 0, 0.3, 2.8), strike('table', 30, 0.95, 7.5), strike('drawer', 34, 0.3, 5), strike('chip', 78, 0.5, 1.9), strike('chip', 96, 0.16, 1.7), slide('across', 24, 110, 0.02, 200, 480, { rough: 0.2 })]),
  cue('drop', 'It is set down', 'resin', 'You set it down and it settles', 'meet, weight, settle', 230, [slide('arrive', 0, 34, 0.4, 300, 700), strike('key', 26, 0.8, 2.4), strike('table', 30, 1, 5.5), strike('key', 96, 0.24, 2.8), strike('key', 138, 0.1, 3)])];
// while a finger holds something and moves it: the travel sounds, as loud and bright as the finger is fast, and stops when it stops
// Meridian, 22 December 2026: "Make the wind-like sounds for dragging and transition states about 25% quieter without affecting
// any of the other sounds (exclude the 'Pick it up and put it down' and 'A sheet' examples from this entirely)"
const travel = { at: 0.75, cues: ['select', 'toggle-on', 'toggle-off', 'detent', 'limit', 'focus', 'arrive', 'success', 'danger'], not: { sheet: ['select'] } };
const held = [{ id: 'swipe', when: 'A slider, a swiped row', from: 220, to: 850, level: +(-46 + 20 * Math.log10(travel.at)).toFixed(1) }, { id: 'slide', when: 'A carried item', from: 220, to: 850, level: -46 }, { id: 'draw', when: 'A sheet or a pull to refresh', from: 200, to: 1200, level: -46 }];
// Meridian, 22 December 2026: "make it's overall volume and the volume of all of it's elements configurable, make a second sound
// library of much softer, gentler sounds that are quieter and more pleasant to the ear for people with misophonia or people who
// are uneased by the realism of our main sound library". Misophonia is a reaction to particular, patterned, mostly people-made
// sounds whatever their loudness, so this library has no taps, clicks, rustle or breath, nothing a listener can name, no pairs,
// and it fades when repeated. Every tone is one of five steps above D, so any two that overlap agree.
const STEP = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3], hz = (d, o) => +(293.66 * STEP[d - 1] * Math.pow(2, o || 0)).toFixed(1), tone = (at, ms, from, to, o) => ({ kind: 'tone', at, ms, from, to, gain: 1, rise: Math.min(120, Math.round(ms * 0.42)), ...o });
const G = (id, does, ms, events, o) => { const m = cues.find((c) => c.id === id); return { id, fires: m.fires, voice: m.voice, does, passes: events.length ? 'one swell' : 'silent', ms, events, level: 'cue', ...o }; };
const gentle = { name: 'Gentle', voices: { resin: { name: 'Resin', is: 'A warm middle tone', says: 'Things a finger does.' }, stone: { name: 'Stone', is: 'A low, round tone', says: 'The end of a range.' }, frost: { name: 'Frost', is: 'A long rise or fall', says: 'Things that come and go.' }, haze: { name: 'Haze', is: 'The faintest swell', says: 'Things nearby.' }, plastic: { name: 'Plastic', is: 'Tones that lean on each other', says: 'How it turned out.' } },
  cues: [
    G('tap', 'A soft swell, once', 180, [tone(0, 180, hz(1), hz(1))], { level: 'light' }),
    G('release', 'Nothing: a press is one sound here, never a pair', 80, []),
    G('select', 'A small lift', 200, [tone(0, 200, hz(1), hz(2))], { level: 'light' }),
    G('toggle-on', 'It rises', 210, [tone(0, 210, hz(1), hz(3))]),
    G('toggle-off', 'It falls', 210, [tone(0, 210, hz(3), hz(1))]),
    G('detent', 'Nothing: steps repeat, and repeating is the trouble', 60, []),
    G('limit', 'A low, round swell', 210, [tone(0, 210, hz(1), hz(5, -1))], { level: 'light' }),
    G('present', 'A long, slow rise', 440, [tone(0, 440, hz(1), hz(4))]),
    G('dismiss', 'A slow fall', 360, [tone(0, 360, hz(4), hz(1))]),
    G('focus', 'Barely there', 170, [tone(0, 170, hz(2), hz(2))], { level: 'breath' }),
    G('arrive', 'Two tones open together', 440, [tone(0, 400, hz(3), hz(3)), tone(40, 400, hz(5), hz(5), { gain: 0.5 })], { level: 'breath' }),
    G('success', 'Three tones settle into one', 450, [tone(0, 300, hz(1), hz(1)), tone(80, 320, hz(3), hz(3), { gain: 0.8 }), tone(150, 300, hz(4), hz(4), { gain: 0.7 })]),
    G('attention', 'One tone that waits', 450, [tone(0, 450, hz(4), hz(4)), tone(0, 450, hz(1), hz(1), { gain: 0.5 })]),
    G('danger', 'A low, slow fall', 450, [tone(0, 450, hz(2), hz(5, -1)), tone(60, 390, hz(4, -1), hz(3, -1), { gain: 0.4 })]),
    G('lift', 'A quick, small rise', 190, [tone(0, 190, hz(2), hz(4))], { level: 'light' }),
    G('drop', 'It comes back down', 210, [tone(0, 210, hz(3), hz(1))], { level: 'light' })],
  held: [], levels: { cue: -47, light: -50, breath: -53, peak: -29, unit: 'LUFS', duck: -6 }, soft: { above: 2400, attack: 25, sharp: 0.1 }, again: { within: 1500, quieter: 4, silentAfter: 5, rested: 3000 } };
// every volume a product or a person may set, 0 to 1.5, all 1 as delivered. They multiply; the peak ceiling still holds.
const volume = { range: [0, 1.5], overall: 1, voices: { resin: 1, stone: 1, frost: 1, haze: 1, plastic: 1 }, elements: { contact: 1, weight: 1, travel: 1, texture: 1, tone: 1 }, held: { swipe: 1, slide: 1, draw: 1 }, cues: Object.fromEntries(cues.map((c) => [c.id, 1])) };
const everywhere = [
  { name: 'Web', through: 'Web Audio, after the first touch', so: 'Never starts before the person does something', ask: 'Importing the sounds part of core' },
  { name: 'iPhone, iPad, Apple TV', through: 'An ambient, mixing audio session', so: 'Obeys the silent switch and leaves music alone', ask: 'The sound product of the Swift package' },
  { name: 'Mac', through: 'The audio engine, at interface level', so: 'Follows the alert volume and Play user interface sounds', ask: 'The sound product of the Swift package' },
  { name: 'Android', through: 'The sonification usage', so: 'Obeys Do Not Disturb and the ringer', ask: 'A separate sound artifact' },
  { name: 'Android TV, Fire TV', through: 'The sonification usage', so: 'Stays quiet where the system has its own focus sound', ask: 'A separate sound artifact' },
  { name: 'React Native', through: 'The two above, by one module', so: 'Behaves as each system does', ask: 'An optional peer module' },
  { name: 'Windows', through: 'The shared-mode render endpoint', so: 'Shows as its own slider in the volume mixer', ask: 'The sound feature of the crate' },
  { name: 'Linux', through: 'PipeWire or PulseAudio, event role', so: 'Follows the desktop’s sound-effects setting', ask: 'The sound feature of the crate' }];
const levels = { cue: -36, light: -40, breath: -42, peak: -17, unit: 'LUFS', duck: -6 }, soft = { above: 3600, attack: 2, sharp: 6 }, longest = { touch: STATE, whole: 450 };

// ---------------------------------------------------------------- haptics (X-8; design 07 §3)
// Meridian, 22 December 2026: "The haptics need more range, depth and variety to them, try to apply the same philosophy to
// haptics that you applied to the main sound library, but make the haptics much more pronounced and distinct where they
// need to be, and also much more gentle (yet also distinct) where they need to be." So each is built in the sound
// library's passes, and lands with its sound's own contacts:
//   contact  T, a tap [at ms, strength, crispness]          texture  rub, small slips [from, to, times apart, strength at each end, crispness]
//   weight   B, the mass behind a contact, dying away        travel   C, a hum [from, to, strength at each end, crispness]
// A hum stops short of the contact it leads to: the moment of nothing is what makes the contact land.
// on: played by default; the rest are there for a product to turn on.
const T = (at, i, s) => ({ k: 't', at, i, s }), C = (at, to, i, j, s) => ({ k: 'c', at, to, i, j, s }), B = (at, to, i) => C(at, to, i, 0, 0.05);
const rub = (ats, i, j, s) => ats.map((at, n) => T(at, +(i + (j - i) * n / Math.max(1, ats.length - 1)).toFixed(2), s));
const hap = (id, on, p, m) => ({ id, on, feel: m.feel, pattern: p.flat(), ...m });
const HAPTIC = [
  hap('tap', false, [T(0, 0.2, 0.7), T(14, 0.5, 0.15)], { feel: 'A light touch, then it gives', ios: '*', pencil: 'Impact, soft 60', mac: null, a34: 'VIRTUAL_KEY', a30: '*', win: 'Press' }),
  hap('release', false, [C(0, 30, 0.04, 0.22, 0.3), T(38, 0.14, 0.95)], { feel: 'It pushes back up, with a small flick', ios: '*', pencil: 'Impact, light 30', mac: null, a34: 'VIRTUAL_KEY_RELEASE', a30: '*', win: 'Release' }),
  hap('select', true, [C(0, 30, 0.04, 0.22, 0.3), T(38, 0.14, 0.95), T(84, 0.2, 0.7), T(98, 0.5, 0.15)], { feel: 'The last one pushes back up, then this one goes down and gives', ios: '*', pencil: 'Alignment', mac: 'Alignment', a34: 'SEGMENT_TICK', a30: '*', win: 'Click' }),
  hap('toggle-on', true, [C(6, 98, 0.06, 0.55, 0.3), T(110, 1, 0.9), B(122, 180, 0.8)], { feel: 'It resists more and more, then snaps home', ios: '*', pencil: 'Impact, heavy', mac: 'Alignment, Level change', a34: 'TOGGLE_ON', a30: '*', win: 'Click' }),
  hap('toggle-off', true, [T(0, 0.65, 1), rub([34, 62, 98], 0.3, 0.12, 0.45), B(134, 180, 0.28)], { feel: 'A clean snap, then it falls loose', ios: '*', pencil: 'Impact, light', mac: 'Generic', a34: 'TOGGLE_OFF', a30: '*', win: 'Release' }),
  hap('detent', true, [T(13, 0.36, 1)], { feel: 'One dry tick', ios: 'Selection changed', pencil: 'Selection changed', mac: 'Alignment', a34: 'SEGMENT_FREQUENT_TICK', a30: 'TICK 70', win: 'Step' }),
  hap('limit', true, [T(0, 1, 0.1), B(22, 138, 0.9)], { feel: 'A dull wall, and you lean on it', ios: '*', pencil: 'Impact, rigid', mac: 'Level change', a34: '*', a30: '*', win: 'Collide' }),
  hap('present', false, [rub([0, 24, 52, 86, 128, 180, 244], 0.32, 0.08, 0.6), T(328, 0.7, 0.1), B(346, 412, 0.45)], { feel: 'It runs, slows, and comes to rest', ios: '*', pencil: 'Impact, soft 70', mac: 'Generic', a34: 'GESTURE_START', a30: '*', win: 'Grow' }),
  hap('dismiss', false, [C(0, 56, 0.42, 0.18, 0.1), rub([84, 128, 164, 194, 218, 238], 0.22, 0.05, 0.6)], { feel: 'A push, then it runs away to nothing', ios: '*', pencil: 'Impact, soft 30', mac: null, a34: 'GESTURE_END', a30: '*', win: 'Grow' }),
  hap('focus', false, [C(0, 44, 0, 0.14, 0.2), C(44, 104, 0.14, 0, 0.2)], { feel: 'A brush, with no edge at all', ios: '*', pencil: 'Impact, soft 15', mac: null, a34: 'SEGMENT_FREQUENT_TICK', a30: '*', win: 'Hover' }),
  hap('arrive', false, [C(20, 176, 0, 0.12, 0.35), C(184, 214, 0.1, 0.32, 0.05), B(214, 290, 0.32)], { feel: 'A page drifts in and settles softly', ios: '*', pencil: null, mac: null, a34: '*', a30: '*', win: null }),
  hap('success', true, [C(0, 136, 0.05, 0.24, 0.15), T(148, 0.4, 1), T(162, 0.95, 0.35), C(184, 330, 0.6, 0, 0.12)], { feel: 'The lid comes down, latches, and rings warm', ios: '*', pencil: 'Path completed', mac: 'Alignment, Level change', a34: 'CONFIRM', a30: '*', win: 'Success' }),
  hap('attention', true, [T(0, 0.8, 0.4), B(18, 58, 0.4), T(190, 0.55, 0.4), B(206, 238, 0.24)], { feel: 'Two round knocks, the second softer', ios: '*', pencil: 'Notification, warning', mac: 'Generic, Generic', a34: '*', a30: '*', win: 'Click' }),
  hap('danger', true, [C(0, 52, 0.15, 0.75, 0.1), T(62, 1, 0.75), rub([86, 104, 120], 0.55, 0.25, 0.95), C(178, 214, 0.15, 0.55, 0.1), T(224, 0.85, 0.75), rub([248, 266], 0.4, 0.2, 0.95)], { feel: 'You pull, it stops dead, and the lock rattles', ios: '*', pencil: 'Notification, error', mac: 'Level change, Level change', a34: 'REJECT', a30: '*', win: 'Error' }),
  hap('lift', true, [T(0, 0.22, 0.6), C(18, 68, 0.1, 0.6, 0.05), T(78, 0.3, 0.95), T(96, 0.12, 0.95)], { feel: 'You grip, the weight comes to you, the corner slips free', ios: '*', pencil: 'Impact, medium', mac: 'Alignment', a34: 'DRAG_START', a30: '*', win: 'Press' }),
  hap('drop', true, [T(26, 1, 0.2), B(46, 84, 0.7), T(96, 0.42, 0.3), T(138, 0.16, 0.4)], { feel: 'Its whole weight lands, then two small bounces', ios: '*', pencil: 'Impact, heavy 80', mac: 'Level change', a34: 'GESTURE_END', a30: '*', win: 'Align' })];
// What a moving finger feels, one small slip for every so many points travelled, as the sounds have a travel under it.
// A swiped row pulls harder the nearer it is to letting go. A carried item has none: in the air, nothing rubs.
const heldHaptic = [
  { id: 'swipe', on: true, when: 'A swiped row, up to its commit point', every: 14, i: 0.1, j: 0.42, s: 0.7 },
  { id: 'draw', on: false, when: 'A sheet or a pull to refresh', every: 22, i: 0.14, j: 0.14, s: 0.45 }];
// ---------------------------------------------------------------- one event: the hand, the ear and the eye
// Meridian, 22 December 2026: "please refine them some more so they feel fully integrated with the sounds and animations".
// An animation arrives when its spring first comes within a twentieth of its rest. The contact waits for that.
const reach = (s, p = 0.95) => { const w = Math.sqrt(s.stiffness), z = Math.min(0.9999, s.dampingRatio), wd = w * Math.sqrt(1 - z * z); for (let t = 0; t < 4000; t++) { const q = t / 1000; if (1 - Math.exp(-z * w * q) * (Math.cos(wd * q) + z * w / wd * Math.sin(wd * q)) >= p) return t; } return null; };
const coreMotion = JSON.parse(fs.readFileSync(path.join(CORE, 'packages/npm/tokens/motion-recipes.json'), 'utf8')).recipes, arrivals = {}; for (const r of coreMotion.concat(recipes)) if (r.spring && !r.loop) arrivals[r.id] = reach(r.spring);
// the refusal has no rest to reach: it leans to one side, then the other, and each lean is nine tenths there well before its keyframe
const lean = (() => { let lo = 0, hi = 1; const X = (t) => 3 * (1 - t) ** 2 * t * 0.22 + 3 * (1 - t) * t * t * 0.22 + t ** 3, Y = (t) => 3 * (1 - t) ** 2 * t * 0.65 + 3 * (1 - t) * t * t + t ** 3; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (Y(m) < 0.9) lo = m; else hi = m; } return X(lo); })(), refusal = coreMotion.find((r) => r.id === 'field-invalid'), leans = [0, 1].map((k) => Math.round((refusal.keyframes[k].offset + (refusal.keyframes[k + 1].offset - refusal.keyframes[k].offset) * lean) * refusal.duration));
const LANDS = { select: ['selection-travel', [98]], 'toggle-on': ['switch-on', [110]], 'toggle-off': ['switch-off', [134]], present: ['sheet-in', [328]], arrive: ['toast-in', [184]], success: ['check', [148]], danger: ['field-invalid', [62, 224], leans] };
for (const h of HAPTIC) { const l = LANDS[h.id], c = cues.find((q) => q.id === h.id); if (l) { h.lands = c.lands = { with: l[0], from: l[1], at: l[2] || [arrivals[l[0]]] }; } Object.assign(h, raw(h.pattern)); if (l) { const p = landed(h, true).pattern; h.landed = { pattern: p, ...raw(p) }; } }
const hapticPlatforms = [
  { id: 'iphone', name: 'iPhone', from: 'iOS 17', through: 'Core Haptics, then feedback generators', plays: 'Strength and crispness over time', key: 'ios' },
  { id: 'ipad', name: 'iPad: Pencil Pro, trackpad', from: 'iPadOS 17.5', through: 'Feedback generators at a point, canvas feedback', plays: 'The system’s patterns only, some at a set strength', key: 'pencil' },
  { id: 'mac', name: 'Mac trackpad', from: 'macOS 14', through: 'Haptic feedback performer', plays: 'Three patterns, while a finger rests on it', key: 'mac' },
  { id: 'android36', name: 'Android 16', from: 'API 36', through: 'Vibration envelopes', plays: 'Strength and crispness over time', key: 'own' },
  { id: 'android30', name: 'Android 8 to 15', from: 'API 26, ticks from 30', through: 'A waveform with strengths, or composed primitives', plays: 'Strength over time; crispness is how short a tap is', key: 'a30' },
  { id: 'android', name: 'Android constants', from: 'API 26', through: 'The view’s haptic constants', plays: 'The system’s pattern, tuned by the maker', key: 'a34' },
  { id: 'windows', name: 'Windows 11', from: 'SDK 28000', through: 'Input haptics manager', plays: 'Named waveforms, on a pen, touchpad or mouse', key: 'win' },
  { id: 'web', name: 'Web', from: 'Where vibrate() exists', through: 'navigator.vibrate', plays: 'On and off, no strength: a stronger tap is a longer one', key: 'web' },
  { id: 'controller', name: 'Game controllers', from: 'Every system, television too', through: 'Two motors: low and high', plays: 'Strength in each motor', key: 'pad' }];
const haptics = { cues: HAPTIC, arrivals, held: heldHaptic, platforms: hapticPlatforms, order: 'Prismata’s own pattern first: the envelope, then the waveform or primitives, sent as touch feedback so the person’s setting rules it. The system’s constant is what plays where strength cannot be set', repeatGap: 50, commitPoint: { cue: 'detent', android: 'GESTURE_THRESHOLD_ACTIVATE', from: 34 }, strength: { range: [0, 1.5], overall: 1, gentle: 0.6, cues: Object.fromEntries(HAPTIC.map((h) => [h.id, 1])) }, linux: 'Haptic touchpads reach an application only where the desktop passes them through (kernel 6.18 and later); controllers work today', without: ['Televisions themselves', 'Most mice, trackpads and tablets', 'Safari on iPhone'] };

const out = { $what: 'The native, television, motion, sound and haptic additions to the baseline (R-68 to R-75). Written by baseline/native/tools/data.mjs.', status: { entries: 'confirmed', blocks: 'confirmed', recipes: 'confirmed', profiles: 'confirmed', room: 'confirmed', select: 'confirmed', sound: 'confirmed', haptics: 'confirmed' }, core: seed.core, recipes, profiles, room, select, sound: { name: 'Main', materials, props, voices, cues, held, travel, levels, soft, longest, gentle, volume, arrivals, everywhere }, haptics };

for (const c of cues) c.heard = measure(render(out.sound, c.id, 48000), 48000);
const soft2 = { ...out.sound, ...gentle, travel: null }; for (const c of gentle.cues) if (c.events.length) c.heard = measure(render(soft2, c.id, 48000), 48000);
// ---------------------------------------------------------------- the rules the numbers must meet
const bad = [];
for (const r of recipes) { if (!r.duration) continue; const ks = r.keyframes;
  for (let i = 1; i < ks.length; i++) if ((ks[i].offset - ks[i - 1].offset) * r.duration < 160) bad.push(`T-2 ${r.id}`);
  for (const k of ks.concat([r.partWay])) { if (Math.abs(k.sx * k.sy - 1) > 0.005) bad.push(`volume ${r.id}`); const d = Math.max(Math.abs(k.sx - 1), Math.abs(k.sy - 1)); if (d > 0.12) bad.push(`T-3 ceiling ${r.id} ${d}`); if (d && k !== r.partWay && d < 0.04) bad.push(`T-3 floor ${r.id} ${d}`); }
  if (r.timing === 'departure') { const A = recipes.find((q) => q.id === r.arrival) || { duration: seed.motionProposal.computed.find((q) => q.id === r.arrival).R.duration }, q = r.duration / A.duration; if (q < 0.6667 || q > 1) bad.push(`T-4 ${r.id} ${q}`); }
  if (Math.abs(r.spring.settles - r.duration) / r.duration > 0.15) bad.push(`spring ${r.id}`); }
for (const c of cues) { const max = ['present', 'dismiss', 'arrive', 'success', 'attention', 'danger', 'drop'].includes(c.id) ? longest.whole : STATE; if (c.ms > max) bad.push(`sound ${c.id} ${c.ms} > ${max}`); const hp = HAPTIC.find((h) => h.id === c.id); if (!hp) bad.push('no haptic ' + c.id); else for (const e of hp.pattern) { if ((e.to || e.at) > c.ms) bad.push('haptic outlasts its sound ' + c.id); if (e.i > 1 || e.s > 1) bad.push('haptic range ' + c.id); } }
// softer, and each one the shape of what the hand did
const h = (id) => cues.find((q) => q.id === id).heard, half = (id, a, b) => { const e = h(id).env, n = e.length; let s = 0, t = 0; e.forEach((v, i) => { t += v * v; if (i / n >= a && i / n < b) s += v * v; }); return s / t; };
for (const c of cues) { if (c.heard.attack < soft.attack) bad.push('hard attack ' + c.id + ' ' + c.heard.attack + 'ms'); if (c.heard.sharp > soft.sharp) bad.push('sharp ' + c.id + ' ' + c.heard.sharp + '% above 4 kHz'); if (c.heard.centre > 1500) bad.push('bright ' + c.id + ' ' + c.heard.centre); if (c.heard.centre < 170) bad.push('too low for a phone ' + c.id + ' ' + c.heard.centre); }
if (h('toggle-on').peakAt < 0.45) bad.push('on does not end on its catch'); if (h('toggle-off').peakAt > 0.3) bad.push('off does not begin with letting go');
if (half('present', 0.7, 1) < 0.08) bad.push('present never comes to rest'); if (half('dismiss', 0, 0.3) > half('dismiss', 0.4, 0.8)) bad.push('dismiss does not go away from you'); if (h('success').peakAt < 0.3) bad.push('the box is shut before the lid falls'); // the contact that carries the meaning stands above the travel before it
for (const [id, ms] of [['select', 98], ['toggle-on', 110], ['danger', 62], ['success', 148]]) { const c = cues.find((q) => q.id === id), e = c.heard.env, k = Math.floor(ms / (c.ms + 30) * e.length), before = Math.max(...e.slice(0, Math.max(1, k))), after = Math.max(...e.slice(k, k + 14)); if (after < before * 1.4) bad.push(id + ' loses its contact under the travel ' + (after / before).toFixed(2)); }
if (half('lift', 0.35, 1) < 0.12) bad.push('the last corner never leaves'); if (h('drop').centre >= h('lift').centre) bad.push('down is not heavier than up');
for (const c of cues) if (c.heard.peak > 0.15) bad.push('peaks ' + c.id + ' ' + c.heard.peak);
for (const c of cues) console.log(c.id.padEnd(11), c.ms + 'ms', 'centre', c.heard.centre, 'attack', c.heard.attack, 'sharp', c.heard.sharp + '%', 'peak', c.heard.peak, 'at', c.heard.peakAt);
for (const P of hapticPlatforms) if (!['own', 'web', 'pad'].includes(P.key)) for (const h of HAPTIC) if (!(P.key in h)) bad.push(P.id + ' has no answer for ' + h.id);
for (const c of gentle.cues) { if (!c.events.length) continue; const q = c.heard, main = cues.find((z) => z.id === c.id).heard; if (c.events.some((e) => e.kind !== 'tone')) bad.push('gentle ' + c.id + ' has something other than a tone'); if (q.attack < gentle.soft.attack) bad.push('gentle ' + c.id + ' starts in ' + q.attack + 'ms'); if (q.sharp > gentle.soft.sharp || q.centre > 700) bad.push('gentle ' + c.id + ' is bright ' + q.centre); if (q.peak > main.peak * 0.5) bad.push('gentle ' + c.id + ' is not much quieter'); if (c.ms > longest.whole) bad.push('gentle ' + c.id + ' is long'); console.log('gentle', c.id.padEnd(11), c.ms + 'ms', 'centre', q.centre, 'attack', q.attack, 'peak', q.peak); }
// range and variety: the wall and the brush are far apart, and no two cues feel alike
const N = 100, env = (p) => { const n = N, lo = new Array(n).fill(0), hi = new Array(n).fill(0); for (const e of p) for (let t = e.at; t < (e.k === 't' ? e.at + tapMs(e) : e.to); t++) { const v = e.k === 't' ? e.i : at(e, t), b = Math.min(n - 1, 4 + Math.floor(t / 10)); lo[b] += v * (1 - e.s) / 10; hi[b] += v * e.s / 10; } return lo.concat(hi); }, size = (x) => Math.sqrt(x.reduce((q, v) => q + v * v, 0));
const apart = (a, b) => { let m = 9; for (let k = -3; k <= 3; k++) { const c = a.map((_, i) => { const h = i < N ? 0 : N, j = i - h + k; return j < 0 || j > N - 1 ? 0 : b[h + j]; }); m = Math.min(m, size(a.map((v, i) => v - c[i])) / Math.max(size(a), size(b))); } return m; };
const E = Object.fromEntries(HAPTIC.map((h) => [h.id, env(h.pattern)])), top = (id) => Math.max(...HAPTIC.find((h) => h.id === id).pattern.map((e) => Math.max(e.i, e.j || 0))), sizes = HAPTIC.map((h) => [h.id, size(E[h.id])]).sort((a, b) => a[1] - b[1]);
for (const id of ['toggle-on', 'limit', 'danger', 'success', 'drop']) if (top(id) < 0.9) bad.push(id + ' is not pronounced'); for (const id of ['focus', 'release', 'arrive', 'detent']) if (top(id) > 0.4) bad.push(id + ' is not gentle');
if (sizes[15][1] / sizes[0][1] < 8) bad.push('haptics have no range ' + (sizes[15][1] / sizes[0][1]).toFixed(1)); let near = [9]; HAPTIC.forEach((a, i) => HAPTIC.slice(i + 1).forEach((b) => { const d = apart(E[a.id], E[b.id]); if (d < near[0]) near = [d, a.id, b.id]; if (d < 0.5) bad.push('haptics feel alike: ' + a.id + ', ' + b.id + ' ' + d.toFixed(2)); }));
for (const c of cues) if (c.lands) { const q = landed(c, true), trav = (x) => x.events.reduce((n, e) => n + (e.kind === 'slide' ? e.gain ** 2 * e.ms : 0), 0); if (trav(q) > trav(c) * 1.02) bad.push(c.id + ' gains wind when it lands later'); console.log('lands', c.id.padEnd(11), c.lands.with.padEnd(17), c.lands.from.join('/'), '->', c.lands.at.join('/'), 'ms, whole', q.ms); }
const EL = HAPTIC.map((h) => [h.id, env(h.landed ? landed(h, true).pattern : h.pattern)]); EL.forEach(([a, x], i) => EL.slice(i + 1).forEach(([b, y]) => { const d = apart(x, y); if (d < 0.5) bad.push('landed, haptics feel alike: ' + a + ', ' + b + ' ' + d.toFixed(2)); }));
console.log('haptics, gentlest to strongest:', sizes.map(([id, v]) => id + ' ' + v.toFixed(2)).join(', ')); console.log('nearest two:', near[1], near[2], near[0].toFixed(2), ' range', (sizes[15][1] / sizes[0][1]).toFixed(1) + 'x');
if (bad.length) { console.error('fails:', bad); process.exit(1); }
fs.writeFileSync(path.join(CORE, 'baseline/record/native.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`record/native.json: ${recipes.length} recipes, ${cues.length} cues; body text subtends ${room.distances.map((d) => d.name + ' ' + d.bodyDegrees + '°').join(', ')}`);

if (process.argv[2]) for (const r of recipes) if (r.spring) console.log(r.id.padEnd(16), r.duration + 'ms', 'k', r.spring.stiffness, 'c', r.spring.damping, 'ζ', r.spring.dampingRatio, 'settles', r.spring.settles);
