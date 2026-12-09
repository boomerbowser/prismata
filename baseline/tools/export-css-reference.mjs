// Export the baseline's button states as reference CSS, one file per palette, from
// record/seed.json. For the development team (handoff/): exact box-shadow lists, face
// gradients and offsets for every palette and mode, so nothing is copied by hand.
//
//   node tools/export-css-reference.mjs            writes handoff/reference/<palette>.css
//
// The record's shadow values are CSS values (seeded from core's CSS): outer blur is the
// CSS blur radius; inner shadows become `inset`. A derived colour ("toward black,
// amount a") is written resolved, with its color-mix() form in a comment.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));
const OUT = path.join(ROOT, 'handoff/reference');
fs.mkdirSync(OUT, { recursive: true });

const pick = (v, m) => (v && typeof v === 'object' && !Array.isArray(v) && ('light' in v || 'dark' in v)) ? v[m] : v;
const scale = (v, m) => v == null ? 1 : typeof v === 'object' ? v[m] : v;
const r3 = (n) => Math.round(n * 1000) / 1000;
function ink(T, s) {
  const c = T.colours[s.role].rgb;
  if (!s.toward) return { rgb: c, css: `var(--pr-${s.role})` };
  const t = s.toward === 'white' ? 255 : 0, rgb = c.map((v) => Math.round(v + (t - v) * s.amount));
  return { rgb, css: `color-mix(in srgb, var(--pr-${s.role}) ${Math.round((1 - s.amount) * 100)}%, ${s.toward})` };
}
function elevation(T, m, spec) {
  const out = [];
  if (!spec) { T.elevation.float.forEach((l) => out.push({ inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, rgb: l.colour.rgb, a: l.colour.alpha })); return out; }
  const base = T.elevation[spec.base];
  for (const inner of [false, true]) {
    const rule = (inner ? spec.inner : spec.outer) || {};
    base.filter((l) => !!l.inner === inner).forEach((l, i) => { if (rule.keep && !rule.keep.includes(i)) return;
      out.push({ inner, x: l.x, y: inner ? l.y : l.y * (rule.yScale || 1), blur: inner ? l.blur : l.blur * (rule.blurScale || 1), rgb: l.colour.rgb, a: Math.min(1, l.colour.alpha * scale(rule.alphaScale, m)) }); });
  }
  (pick(spec.add, m) || []).forEach((l) => { const c = ink(T, l); out.push({ inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, rgb: c.rgb, a: pick(l.alpha, m), note: c.css }); });
  return out;
}
const shadow = (ls) => ls.map((l) => `${l.inner ? 'inset ' : ''}${r3(l.x)}px ${r3(l.y)}px ${r3(l.blur)}px rgb(${l.rgb.join(' ')} / ${r3(l.a)})`).join(',\n      ');
const derivedNotes = (ls) => ls.filter((l) => l.note && l.note.startsWith('color-mix')).map((l) => `rgb(${l.rgb.join(' ')}) = ${l.note}`);
function gradient(T, angle, stops) { return `linear-gradient(${angle}deg, ${stops.map((s) => { const c = ink(T, s); return `rgb(${c.rgb.join(' ')} / ${r3(s.alpha)}) ${Math.round(s.at * 100)}%`; }).join(', ')})`; }

const K = seed.control, states = ['default', 'hover', 'pressed', 'loading'];
for (const [p, P] of Object.entries(seed.palettes)) {
  let css = `/* Prismata baseline: button states, palette "${p}". Generated from record/seed.json\n   (core ${seed.core}) by tools/export-css-reference.mjs. Reference values: build them\n   through core's token pipeline; do not paste this file into core. */\n`;
  for (const m of ['light', 'dark']) {
    const T = P[m], lines = [], notes = new Set();
    for (const st of states) {
      const S = K.states[st] || {}, ls = elevation(T, m, S.elevation);
      derivedNotes(ls).forEach((n) => notes.add(n));
      lines.push(`  --pr-button-${st}-shadow:\n      ${shadow(ls)};`);
      lines.push(`  --pr-button-${st}-offset: ${S.translateY || 0}px;`);
      lines.push(`  --pr-button-${st}-light-opacity: ${S.lightOpacity == null ? 1 : S.lightOpacity};`);
      if (S.padSqueeze) lines.push(`  --pr-button-${st}-pad-squeeze: ${S.padSqueeze}px;`);
      if (S.convex) { const C = pick(S.convex, m); lines.push(`  --pr-button-${st}-convex: ${gradient(T, S.convex.angle, [Object.assign({ at: 0 }, C.from), Object.assign({ at: 1 }, C.to)])};`); }
      if (S.face) { const F = S.face[m], fl = (F.inner || []).map((l) => { const c = ink(T, l); return { inner: true, x: l.x, y: l.y, blur: l.blur, rgb: c.rgb, a: l.alpha, note: c.css }; });
        derivedNotes(fl).forEach((n) => notes.add(n));
        lines.push(`  /* the bulge, above the pad and under the label */\n  --pr-button-${st}-face: ${gradient(T, S.face.angle, F.stops)};`);
        lines.push(`  --pr-button-${st}-face-shadow:\n      ${shadow(fl)};`); }
    }
    css += `\n/* ${p} ${m}${notes.size ? '\n   derived colours: ' + [...notes].join('\n                    ') : ''} */\n:root[data-prismata-mode="${m}"] {\n${lines.join('\n')}\n}\n`;
  }
  fs.writeFileSync(path.join(OUT, `${p}.css`), css);
}
const L = K.states.loading;
const loading = { source: `record/seed.json (core ${seed.core})`, tokens: seed.motion, progress: L.progress, motion: L.motion, transitions: L.transitions };
if (L.sweep) loading.sweep = L.sweep; // R-8 moved the glint to skeletons
fs.writeFileSync(path.join(OUT, 'loading-motion.json'), JSON.stringify(loading, null, 1) + '\n');
// The skeleton (R-8): fill, glint and motion, with each palette's resolved glint colours.
const SK = seed.skeleton;
if (SK) fs.writeFileSync(path.join(OUT, 'skeleton.json'), JSON.stringify({ source: `record/seed.json (core ${seed.core})`, ...SK,
  resolved: Object.fromEntries(Object.entries(seed.palettes).map(([p, P]) => [p, Object.fromEntries(['light', 'dark'].map((m) => [m, {
    fill: `rgb(${P[m].colours[SK.fill].rgb.join(' ')})`,
    glint: `linear-gradient(90deg, ${SK.glint.stops.map(([at, role, a]) => `rgb(${P[m].colours[role].rgb.join(' ')} / ${a}) ${Math.round(at * 100)}%`).join(', ')})` }]))])) }, null, 1) + '\n');
console.log('wrote', Object.keys(seed.palettes).map((p) => `handoff/reference/${p}.css`).join(', '), 'and handoff/reference/loading-motion.json, skeleton.json');
