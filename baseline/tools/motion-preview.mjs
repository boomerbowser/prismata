// The moving preview of the ruled motion (R-45, NM-2; M-6 before it): every number comes from record/seed.json.
//   node tools/motion-preview.mjs   → artifact/motion-preview/index.html (the companion page's local copy;
//   it was written to proposals/motion-timing/ until that folder was retired, R-56)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8')), MP = seed.motionProposal, P = seed.palettes.prism;
const css = (m, r) => `rgb(${P[m].colours[r].rgb.join(' ')})`, bez = (a) => `cubic-bezier(${a.join(',')})`;
const SUBJECT = { 'switch-on': 'thumb', 'switch-off': 'thumb', check: 'check', 'check-off': 'check', 'icon-turn': 'icon', 'field-focus': 'field', 'field-invalid': 'field', 'field-valid': 'field',
  'hint-in': 'line', 'hint-out': 'line', 'caption-in': 'line', 'empty-in': 'line', success: 'line', highlight: 'line', breadcrumb: 'line', 'mark-in': 'line',
  'tab-in': 'page', 'page-in': 'page', 'page-out': 'page', 'view-push-in': 'page', 'view-push-out': 'page', 'media-in': 'page', 'carousel-next': 'page', 'carousel-previous': 'page',
  'drawer-in': 'drawer', 'drawer-out': 'drawer', 'menu-in': 'menu', 'menu-out': 'menu', 'popover-in': 'menu', 'popover-out': 'menu', 'tooltip-in': 'tip', 'tooltip-out': 'tip',
  'accordion-in': 'card', 'accordion-out': 'card', 'list-in': 'card', 'list-out': 'card', 'message-in': 'card', 'toast-in': 'card', 'toast-out': 'card', 'skeleton-resolve': 'card', 'progress-change': 'bar' };
// Ruled 6 December (R-45, seventh batch 6A to 9A): every recipe today beside its ruled timing,
// with the material moving on the ruled side (NM-2) and the part-way frame (18A). Loops are left out.
const ADDED_SUBJECT = { release: 'pill', 'hover-out': 'pill', 'raise-complete': 'chip', 'dialog-in': 'menu', 'dialog-out': 'menu', 'popover-reposition': 'menu', 'window-resize': 'card',
  'frost-unfold': 'page', 'plastic-settle': 'page', 'resin-confluence': 'card', 'haze-tide': 'card', 'stone-contour': 'line', selection: 'chip', 'selection-travel': 'travel' };
const LOOPS = new Set(Object.keys(seed.batch3.motion.continuous).concat(['skeleton-sweep']));
const shown = MP.computed.concat(MP.added).filter((c) => !LOOPS.has(c.id));
const SIG = {}; for (const r of seed.motion.recipes) SIG[r.id] = r.signature;
const easeOf = (id) => (SIG[id] === 'inertia' ? 'cubic-bezier(0.16, 0.7, 0.2, 1)' : SIG[id] === 'coalesce' ? 'cubic-bezier(0.34, 0.08, 0.24, 1)' : bez(seed.motion.easing.enter));
const keep = (q) => { const o = {}; for (const key of ['transform', 'opacity', 'clipPath']) if (q[key] != null) o[key] = q[key]; return o; };
const LIFT = { dipped: 0, flat: 0, content: 0.35, panel: 0.65, float: 1 };
const mat = (F) => ({ dip: F.bend === 'dipped' ? F.amount : 0, bulge: F.bend === 'convex' ? F.amount : 0, lift: LIFT[F.depth] == null ? 0.65 : LIFT[F.depth], tint: F.tint || 0 });
const data = { classes: MP.classes, samples: MP.samples, recipes: shown.map((c) => {
  const R = c.R, P = R.partWay, offR = c.offsets.slice(), kR = R.keyframes.map(keep), mR = R.material.map(mat);
  if (P) { offR.splice(P.between[1], 0, P.off); kR.splice(P.between[1], 0, keep(P.keyframe)); mR.splice(P.between[1], 0, mat(P.material)); }
  return { id: c.id, label: c.label, cls: c.class, held: c.class === 'held', added: !!c.added, redesigned: !!c.redesigned, ease: c.class === 'held' ? 'linear' : easeOf(c.id),
    subject: ADDED_SUBJECT[c.id] || SUBJECT[c.id] || 'pill', today: { d: c.today.duration, deep: c.today.deepest, off: c.offsets, k: c.today.keyframes.map(keep) },
    ruled: { d: R.duration, deep: R.deepest, of: R.ofArrival, off: offR, k: kR, m: mR } }; }) };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Prismata motion, ruled</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&display=swap" rel="stylesheet">
<style>
/* Prismata's Prism palette, from the baseline record. Layout: a playback bar, then cards of two stages (today | ruled). */
:root {
  --canvas: ${css('light', 'canvas')}; --surface: ${css('light', 'surface')}; --well: ${css('light', 'surface-alt')}; --text: ${css('light', 'text')}; --muted: ${css('light', 'muted')};
  --primary: ${css('light', 'primary')}; --on-primary: ${css('light', 'on-primary')}; --soft: ${css('light', 'primary-soft')}; --outline: ${css('light', 'outline')};
  --shade: rgb(${P.light.colours.text.rgb.join(' ')} / 0.14); --dip-shade: rgb(${P.light.colours.text.rgb.join(' ')} / 0.34); --dip-light: rgb(255 255 255 / 0.7); --bulge-light: rgb(255 255 255 / 0.42); --bulge-shade: rgb(${P.light.colours.text.rgb.join(' ')} / 0.16); --lit: rgb(255 255 255 / 0.9); --tint: ${css('light', 'primary-soft')}; --well2: ${css('light', 'surface')}; --font: "Manrope", ui-sans-serif, system-ui, sans-serif; color-scheme: light;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --canvas: ${css('dark', 'canvas')}; --surface: ${css('dark', 'surface')}; --well: ${css('dark', 'surface-alt')}; --text: ${css('dark', 'text')}; --muted: ${css('dark', 'muted')};
  --primary: ${css('dark', 'primary')}; --on-primary: ${css('dark', 'on-primary')}; --soft: ${css('dark', 'primary-soft')}; --outline: ${css('dark', 'outline')}; --shade: rgb(0 0 0 / 0.5); --dip-shade: rgb(0 0 0 / 0.7); --dip-light: rgb(${P.dark.colours.decorative.rgb.map((v) => Math.round(v + (255 - v) * 0.25)).join(' ')} / 0.3); --bulge-light: rgb(${P.dark.colours.decorative.rgb.map((v) => Math.round(v + (255 - v) * 0.25)).join(' ')} / 0.3); --bulge-shade: rgb(0 0 0 / 0.3); --lit: rgb(${P.dark.colours.decorative.rgb.map((v) => Math.round(v + (255 - v) * 0.25)).join(' ')} / 0.8); --tint: ${css('dark', 'primary-soft')}; --well2: ${css('dark', 'canvas')}; color-scheme: dark; } }
:root[data-theme="dark"] {
  --canvas: ${css('dark', 'canvas')}; --surface: ${css('dark', 'surface')}; --well: ${css('dark', 'surface-alt')}; --text: ${css('dark', 'text')}; --muted: ${css('dark', 'muted')};
  --primary: ${css('dark', 'primary')}; --on-primary: ${css('dark', 'on-primary')}; --soft: ${css('dark', 'primary-soft')}; --outline: ${css('dark', 'outline')}; --shade: rgb(0 0 0 / 0.5); --dip-shade: rgb(0 0 0 / 0.7); --dip-light: rgb(${P.dark.colours.decorative.rgb.map((v) => Math.round(v + (255 - v) * 0.25)).join(' ')} / 0.3); --bulge-light: rgb(${P.dark.colours.decorative.rgb.map((v) => Math.round(v + (255 - v) * 0.25)).join(' ')} / 0.3); --bulge-shade: rgb(0 0 0 / 0.3); --lit: rgb(${P.dark.colours.decorative.rgb.map((v) => Math.round(v + (255 - v) * 0.25)).join(' ')} / 0.8); --tint: ${css('dark', 'primary-soft')}; --well2: ${css('dark', 'canvas')}; color-scheme: dark; }
* { box-sizing: border-box; }
html, body { margin: 0; }
body { background: var(--canvas); color: var(--text); font: 400 16px/1.5 var(--font); padding: 32px 20px 64px; }
main { max-width: 1120px; margin: 0 auto; display: grid; gap: 28px; }
h1 { font-size: 28px; line-height: 1.2; margin: 0; text-wrap: balance; }
h2 { font-size: 19px; margin: 0; }
p { margin: 0; max-width: 68ch; }
.muted { color: var(--muted); }
.intro { display: grid; gap: 12px; }
.bar { background: var(--surface); border: 1px solid var(--soft); border-radius: 20px; padding: 16px 20px; display: grid; gap: 14px; box-shadow: 0 8px 24px var(--shade); }
.row { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; }
.opts { display: flex; flex-wrap: wrap; gap: 8px; border: 0; padding: 0; margin: 0; }
.opts label { display: inline-flex; align-items: center; min-height: 44px; padding: 8px 16px; border-radius: 14px; background: var(--well); cursor: pointer; font-weight: 600; }
.opts input { position: absolute; opacity: 0; }
.opts input:checked + span { color: var(--on-primary); }
.opts label:has(input:checked) { background: var(--primary); color: var(--on-primary); }
.opts label:has(input:focus-visible), button:focus-visible, input[type=range]:focus-visible, input[type=checkbox]:focus-visible { outline: 3px solid var(--primary); outline-offset: 3px; }
.slider { display: grid; gap: 4px; min-width: 220px; flex: 1 1 220px; }
.slider span { font-weight: 600; font-variant-numeric: tabular-nums; }
input[type=range] { width: 100%; accent-color: var(--primary); min-height: 28px; }
button { font: 600 15px/1 var(--font); min-height: 44px; padding: 12px 18px; border-radius: 14px; border: 0; background: var(--primary); color: var(--on-primary); cursor: pointer; }
button.quiet { background: var(--well); color: var(--text); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 16px; }
.card { background: var(--surface); border: 1px solid var(--soft); border-radius: 20px; padding: 18px; display: grid; gap: 12px; align-content: start; }
.card header { display: flex; justify-content: space-between; gap: 12px; align-items: start; }
.card h3 { font-size: 16px; margin: 0; }
.card small { color: var(--muted); font-size: 13px; }
.stages { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.stage { background: var(--well); border-radius: 14px; height: 150px; display: grid; place-items: center; overflow: hidden; position: relative; }
.cap { font-size: 13px; font-variant-numeric: tabular-nums; margin-top: 6px; }
.cap b { font-weight: 700; }
.pill { background: var(--primary); color: var(--on-primary); font-weight: 600; font-size: 14px; width: 124px; height: 42px; border-radius: 13px; display: grid; place-items: center; }
.track { width: 56px; height: 32px; border-radius: 16px; background: var(--primary); position: relative; }
.thumb { position: absolute; right: 4px; top: 4px; width: 24px; height: 24px; border-radius: 12px; background: var(--on-primary); }
.box { width: 30px; height: 30px; border-radius: 9px; background: var(--primary); display: grid; place-items: center; }
.box svg, .icon svg { display: block; }
.icon { color: var(--primary); }
.field { width: 128px; height: 42px; border-radius: 13px; border: 2px solid var(--outline); background: var(--surface); display: flex; align-items: center; padding: 0 12px; font-size: 14px; color: var(--muted); }
.line { font-size: 14px; font-weight: 600; padding: 4px 10px; border-radius: 8px; background: var(--soft); }
.panel { background: var(--surface); border-radius: 14px; box-shadow: 0 6px 18px var(--shade); padding: 10px; display: grid; gap: 8px; }
.panel i { display: block; height: 8px; border-radius: 4px; background: var(--soft); }
.menu { width: 118px; } .page { width: 124px; height: 96px; align-content: start; } .cardx { width: 130px; } .tip { width: 84px; padding: 8px 10px; }
.drawer { position: absolute; right: 0; top: 0; bottom: 0; width: 60%; border-radius: 14px 0 0 14px; align-content: start; }
.meter { width: 120px; height: 10px; border-radius: 5px; background: var(--soft); overflow: hidden; } .meter i { display: block; width: 100%; height: 100%; background: var(--primary); }
.note { font-size: 14px; }
/* Stand-ins for the material: a dip (shade inside), a bulge (light above, shade below), a lift (shadow under) and the selected tint. */
.m { position: relative; isolation: isolate; }
.m > b { position: absolute; inset: 0; border-radius: inherit; opacity: 0; pointer-events: none; display: block; }
.m > .dip { box-shadow: inset 3px 4px 9px var(--dip-shade), inset -2px -3px 6px var(--dip-light); }
.m > .bulge { background: linear-gradient(180deg, var(--bulge-light), transparent 46%, var(--bulge-shade)); box-shadow: 0 -1.5px 0 var(--lit), 0 9px 16px var(--shade); }
.m > .lift { box-shadow: 0 16px 32px var(--shade), 0 3px 8px var(--shade); z-index: -1; }
.m > .tint { background: var(--tint); z-index: -1; }
.chip { background: var(--surface); border: 1px solid var(--soft); font-weight: 600; font-size: 14px; width: 104px; height: 38px; border-radius: 19px; display: grid; place-items: center; }
.groove { width: 124px; height: 12px; border-radius: 6px; background: var(--well2); overflow: hidden; }
.groove > .dip { opacity: 1; z-index: 2; } .groove > i { display: block; width: 40%; height: 100%; border-radius: 6px; background: var(--primary); }
.stages3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; } .stages3 .stage { height: 140px; }
@media (max-width: 560px) { .stages3 { grid-template-columns: 1fr; } }
@media (min-width: 900px) and (min-height: 700px) { .bar { position: sticky; top: 8px; z-index: 5; } }
@media (max-width: 420px) { .grid { grid-template-columns: 1fr; } body { padding: 20px 16px 48px; } }
</style>
</head>
<body>
<main>
  <section class="intro">
    <h1>Prismata motion, ruled</h1>
    <p>Ruled on 6 December (R-45, the seventh batch’s 6A to 9A). Each card plays a movement as core has it today on the left and as ruled on the right, at the same moment: twice as long and twice as deep, a departure between two thirds and all of its arrival, no squash past 12%, compositions keeping their length, the eleven recipes of the 4 December ruling redesigned so every scale keeps its volume, and the seven recipes core lacks. On the right the material moves with it (NM-2): the surface bends, dips, lifts and tints. Core itself is unchanged until the move into core.</p>
  </section>
  <section class="bar" aria-label="Playback">
    <div class="row">
      <label class="row" for="slow" style="gap:8px"><input type="checkbox" id="slow"> Half speed</label>
      <button type="button" id="play-all">Play the nine</button>
    </div>
  </section>
  <section style="display:grid;gap:14px">
    <h2>The nine on the Sketch board</h2>
    <div class="grid" id="featured"></div>
  </section>
  <section style="display:grid;gap:14px">
    <h2>Added: the recipes core lacks (9A)</h2>
    <p class="muted">Written at core’s scale on the left, so the ruled side compares with them as it does with core’s own. Any can be dropped at batch 8.</p>
    <div class="grid" id="added"></div>
  </section>
  <section style="display:grid;gap:14px">
    <h2>Every other movement</h2>
    <div class="grid" id="rest"></div>
  </section>
  <section style="display:grid;gap:14px">
    <h2>Compositions (7A: they keep their length)</h2>
    <div class="grid" id="held"></div>
  </section>
  <p class="muted note">Each movement is eased with the curve core’s web runtime gives that recipe, applied across the whole movement; core’s own engine may spread it a little differently, so read the feel here as close, not exact. The shapes are stand-ins, and the bend, dip, lift and tint are drawn with shadows and gradients in their place; the Sketch boards (Motion Studies, “Ruled motion”) are the reference. Loops (the activity ring and bar, the skeleton sweep) keep their length and are not shown.</p>
</main>
<script>
const D = ${JSON.stringify(data)};
const OV = '<b class="lift"></b><b class="tint"></b><b class="bulge"></b><b class="dip"></b>';
const SUBJ = {
  pill: '<div class="pill subj m">Save' + OV + '</div>',
  chip: '<div class="chip subj m">Design' + OV + '</div>',
  thumb: '<div class="track"><div class="thumb subj m">' + OV + '</div></div>',
  check: '<div class="box"><svg class="subj" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="var(--on-primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5l3.6 3.6 7.4-8"/></svg></div>',
  icon: '<div class="icon"><svg class="subj" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5l8 7-8 7"/></svg></div>',
  field: '<div class="field subj m">Email' + OV + '</div>',
  line: '<div class="line subj m">Saved just now' + OV + '</div>',
  page: '<div class="panel page subj m"><i style="width:60%"></i><i></i><i></i><i style="width:80%"></i>' + OV + '</div>',
  drawer: '<div class="panel drawer subj m"><i style="width:70%"></i><i></i><i></i>' + OV + '</div>',
  menu: '<div class="panel menu subj m"><i></i><i style="width:75%"></i><i style="width:85%"></i>' + OV + '</div>',
  tip: '<div class="panel tip subj m"><i></i>' + OV + '</div>',
  card: '<div class="panel cardx subj m"><i style="width:55%"></i><i></i>' + OV + '</div>',
  bar: '<div class="meter"><i class="subj"></i></div>',
  travel: '<div class="groove m"><i class="subj"></i><b class="dip"></b></div>'
};
const $ = (id) => document.getElementById(id), pct = (v) => (Math.round(v * 1000) / 10) + '%';
function capToday(r) { return '<b>' + (r.added ? 'At core’s scale' : 'Today') + '</b> · ' + r.today.d + 'ms' + (r.today.deep > 0 ? ' · deepest ' + pct(r.today.deep) : ''); }
function capRuled(r) { const V = r.ruled; return '<b>Ruled</b> · ' + V.d + 'ms' + (V.deep > 0 ? ' · deepest ' + pct(V.deep) : '') + (V.of ? ' · ' + pct(V.of) + ' of its arrival' : '') + (r.redesigned ? ' · redesigned' : ''); }
function build(r) {
  const el = document.createElement('article'); el.className = 'card'; el.id = 'card-' + r.id;
  el.innerHTML = '<header><div><h3>' + r.label + '</h3><small>' + r.id + ' · ' + (D.classes[r.cls] ? D.classes[r.cls].name : r.cls) + '</small></div><button type="button" class="quiet" aria-label="Play ' + r.label + '">Play</button></header>' +
    '<div class="stages"><div><div class="stage">' + SUBJ[r.subject] + '</div><div class="cap">' + capToday(r) + '</div></div><div><div class="stage">' + SUBJ[r.subject] + '</div><div class="cap">' + capRuled(r) + '</div></div></div>';
  el.querySelector('button').addEventListener('click', () => play(r, el));
  return el; }
function play(r, el) {
  const stages = el.querySelectorAll('.stage'), rate = $('slow').checked ? 0.5 : 1;
  [r.today, r.ruled].forEach((V, i) => { const st = stages[i], s = st.querySelector('.subj'), all = [];
    st.querySelectorAll('.subj, .m > b').forEach((x) => x.getAnimations().forEach((a) => a.cancel()));
    all.push(s.animate(V.k.map((k, j) => Object.assign({ offset: V.off[j] }, k)), { duration: V.d, easing: r.ease, fill: 'both' }));
    if (i === 1) for (const part of ['dip', 'bulge', 'lift', 'tint']) { const b = st.querySelector('.m > .' + part); if (b) all.push(b.animate(V.m.map((F, j) => ({ offset: V.off[j], opacity: F[part] })), { duration: V.d, easing: r.ease, fill: 'both' })); }
    all.forEach((a) => { a.playbackRate = rate; a.finished.then(() => setTimeout(() => a.cancel(), 500)).catch(() => {}); }); }); }
const cards = new Map();
D.recipes.forEach((r) => { const el = build(r); cards.set(r.id, el); $(r.held ? 'held' : r.added ? 'added' : D.samples.includes(r.id) ? 'featured' : 'rest').appendChild(el); });
$('play-all').addEventListener('click', () => D.samples.forEach((id, i) => { const r = D.recipes.find((q) => q.id === id); setTimeout(() => play(r, cards.get(id)), i * 120); }));
</script>
</body>
</html>
`;
const out = path.join(ROOT, 'artifact/motion-preview/index.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('wrote ' + path.relative(ROOT, out) + ' · ' + shown.length + ' movements · ' + Math.round(html.length / 1024) + ' KB');
