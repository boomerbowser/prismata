// The method that makes Prismata's palettes (R-33): each palette's spec (hue, kindred second
// colour, Fog's quiet chroma, Graphite's greys) turned into a core palette entry, then every
// role resolved by core's own resolver, with the contrast table and the measures between
// palettes. It drew the design Meridian chose ("A: pass 5", 5 December 2026), which is kept
// value for value in record/palettes-chosen.json. This was the palettes-2 proposal's
// tools/generate.mjs; it moved here when that proposal was retired (R-56), because it is the
// only place the spec-to-entry rule is written down. handoff/07-palettes.md describes it.
//
// What it reads, all read-only:
//   - @prismata/core's palette primitives (core/assets/core/palette.js: oklch, contrast,
//     over, checkPalette) and its resolver (core/assets/tokens.js + prismata.js), loaded as
//     tools/seed-record.mjs loads them;
//   - the baseline record, record/seed.json, once: the palettes as they stand (its "today",
//     which since R-33 is the chosen design itself), the R-30 signal colours and the
//     role-based dark Content recipe (R-29).
//
// It never writes the record and never runs tools/seed-record.mjs.
//
//   node tools/palette-design.mjs --verify            exit 1 unless it still makes the chosen design
//   OUT_FILE=<scratch>.json node tools/palette-design.mjs   the full output, for a sweep or a new palette
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VERIFY = process.argv.includes('--verify'), OUT = process.env.OUT_FILE || ''; // nothing is written unless OUT_FILE names a file: never over the record
if (!OUT && !VERIFY) { console.error('usage: node tools/palette-design.mjs --verify   or   OUT_FILE=<file> node tools/palette-design.mjs'); process.exit(2); }
const require = createRequire(import.meta.url);
const { coreRepo, corePackage } = require('./core-path.cjs');
const CORE_REPO = coreRepo(process.env.PRISMATA_CORE_REPO);
const CORE = corePackage(CORE_REPO);
console.error(`core: ${CORE_REPO}`);
const SEED_PATH = path.join(HERE, '..', 'record', 'seed.json');
const P = require(path.join(CORE, 'assets/core/palette.js'));
const SEED = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(CORE, 'package.json'), 'utf8'));

const ctx = { window: {} };
vm.createContext(ctx);
for (const n of ['tokens.js', 'prismata.js']) vm.runInContext(fs.readFileSync(path.join(CORE, 'assets', n), 'utf8'), ctx);
const C = ctx.window.Prismata;

const MODES = ['light', 'dark'];
const SIGNAL_ROLES = ['success-ink', 'success-surface', 'attention-ink', 'attention-surface', 'danger-ink', 'danger-surface', 'info-ink', 'info-surface'];

// ------------------------------------------------------------ colour helpers
const lch = (hex) => P.rgbToOklch(hex);
const toLab = (hex) => { const [L, c, h] = lch(hex); const r = (h * Math.PI) / 180; return [L, c * Math.cos(r), c * Math.sin(r)]; };
const dE = (a, b) => { const x = toLab(a), y = toLab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const r2 = (n) => Math.round(n * 100) / 100;
const r3 = (n) => Math.round(n * 1000) / 1000;
// The most chroma hue H can hold at lightness L inside sRGB.
function gamutC(L, H) {
  let lo = 0, hi = 0.4;
  for (let i = 0; i < 28; i++) { const mid = (lo + hi) / 2; const [, c] = lch(P.oklch(L, mid, H)); if (c >= mid - 0.002) lo = mid; else hi = mid; }
  return lo;
}
// The nearest lightness to L0 (searching in `dir`) at which hue H, chroma Cc
// clears `ratio` against every colour in `against`. Core's palette.js does the
// same search (`tone`), which it does not export.
function tone(H, Cc, L0, against, ratio, dir) {
  const passes = (L) => [].concat(against).every((x) => P.contrast(P.oklch(L, Cc, H), x) >= ratio);
  for (let L = L0; L >= 0 && L <= 1; L += dir * 0.0025) if (passes(L)) return P.oklch(L, Cc, H);
  return dir < 0 ? '#000000' : '#FFFFFF';
}
const vivid = (L, H, share, cap) => Math.min(cap, share * gamutC(L, H));

// ------------------------------------------------------------ the ladder
// One lightness ladder per mode for every palette: each role sits at the same
// OKLCH lightness in all six (moved only as far as its contrast floor needs),
// on the palette's own hue, at a fixed share of what that hue can hold. Inside a
// palette every tinted role shares one hue; between palettes only the hue (and,
// for a quiet palette, the chroma) changes. That is the "internal chromatic
// consistency" the proposal describes.
const LADDER = {
  light: { canvas: [0.977, 0.014], surface: [0.997, 0.004], surfaceAlt: [0.952, 0.024], text: [0.22, 0.05], muted: [0.4, 0.085], outline: [0.53, 0.1],
    fill: 0.55, soft: 0.87, onSoft: 0.3, deco: 0.58, glow: 0.8 },
  dark: { canvas: [0.17, 0.034], surface: [0.215, 0.038], surfaceAlt: [0.275, 0.05], text: [0.965, 0.014], muted: [0.84, 0.05], outline: [0.68, 0.085],
    fill: 0.77, soft: 0.3, onSoft: 0.9, deco: 0.6, glow: 0.8 },
};
const FL = { text: 4.5, nonText: 3, reading: 7 };
if (process.env.SOFT_L) { const [a, b] = process.env.SOFT_L.split(',').map(Number); LADDER.light.soft = a; LADDER.dark.soft = b; }
const SOFT = { share: Number(process.env.SOFT_SHARE || 0.8), capL: Number(process.env.SOFT_CAPL || 0.11), capD: Number(process.env.SOFT_CAPD || 0.1) };

// spec: { key, name, H (primary hue), S (secondary hue), G (glow hue), quiet?: chroma cap for every role }
function buildMode(spec, mode) {
  const Lr = LADDER[mode], dark = mode === 'dark';
  // A quiet palette caps every role's chroma; the monochrome palette has none at
  // all (chart series excepted: a chart needs hue to work).
  const q = spec.mono ? 0 : spec.quiet;
  const cc = (c) => (q != null ? Math.min(c, q) : c);
  const H = spec.H, S = spec.S, G = spec.G;
  // A quiet palette's grounds and inks carry half the tint again, so it reads as
  // greyscale with a hint of hue rather than as a pale colour (Claude's call).
  const gc = (c) => cc(spec.quiet ? c * 0.5 : c);
  const canvas = P.oklch(Lr.canvas[0], gc(Lr.canvas[1]), H);
  const surface = P.oklch(Lr.surface[0], gc(Lr.surface[1]), H);
  const surfaceAlt = P.oklch(Lr.surfaceAlt[0], gc(Lr.surfaceAlt[1]), H);
  const grounds = [canvas, surface, surfaceAlt];
  const text = tone(H, gc(Lr.text[1]), Lr.text[0], grounds, FL.reading, dark ? 1 : -1);
  const muted = tone(H, gc(Lr.muted[1]), Lr.muted[0], grounds, FL.text + 0.2, dark ? 1 : -1);
  const outline = tone(H, gc(Lr.outline[1]), Lr.outline[0], grounds, FL.nonText + 0.1, dark ? 1 : -1);
  // An action pair on hue h: a vivid fill at the ladder's lightness, its ink
  // (white in light mode, a near-black of the same hue in dark), the soft
  // container and its ink. Secondary uses the same rule on its own hue and is not
  // capped at the primary's chroma: rank comes from placement (colors.md), and
  // the cap is what made today's dark secondaries grey.
  // Pass 3 (Meridian's answer 10): the secondary is toned, not a second headline
  // colour. `t` gives it its own step: a deeper fill at a share `k` of the vivid
  // chroma, and a soft form a step off the primary's, so the two never merge and
  // the secondary never equals another palette's primary (answer 11).
  const pair = (h, t) => {
    const L0 = t ? t.L[mode] : Lr.fill, sL = t ? t.softL[mode] : Lr.soft;
    const fc = cc(vivid(L0, h, dark ? 0.9 : 0.92, 0.2) * (t ? t.k[mode] : 1));
    let fill, onFill;
    if (!dark && t && t.lightInk === 'dark') { onFill = P.oklch(0.2, cc(0.05), h); fill = tone(h, fc, L0, [onFill], FL.text + 0.1, -1); }
    else if (!dark) { onFill = '#FFFFFF'; fill = tone(h, fc, L0, [onFill], FL.text + 0.1, -1); }
    else { onFill = P.oklch(0.18, cc(0.04), h); fill = tone(h, fc, L0, [onFill, ...grounds], FL.text + 0.1, 1); }
    const soft = P.oklch(sL, cc(vivid(sL, h, SOFT.share, dark ? SOFT.capD : SOFT.capL) * (t ? t.softK : 1)), h);
    // the fill must also read as a control on every ground (3:1); a toned secondary also on its own soft form
    const edges = t ? [...grounds, soft] : grounds;
    if (!edges.every((g) => P.contrast(fill, g) >= FL.nonText + 0.05)) fill = tone(h, fc, lch(fill)[0], [...edges, onFill], FL.nonText + 0.1, dark ? 1 : -1);
    const onSoft = tone(h, cc(dark ? 0.06 : 0.13), Lr.onSoft, [soft], FL.text + 0.4, dark ? 1 : -1);
    return { fill, onFill, soft, onSoft };
  };
  let pr = pair(H), se = pair(S, spec.sec);
  if (spec.mono) {
    // Monochrome: with no hue, the two actions and their soft forms can differ only
    // by lightness. The primary is ink (near-black in light, near-white in dark),
    // the iconic monochrome button; a mid-grey fill would read as disabled. The
    // secondary is a grey one step lighter (light) or darker (dark) than the
    // ladder's fill, so it never matches the muted palette's tinted fill. Soft
    // forms sit a step apart. Layout numbers: none; each is a lightness (Claude's call).
    const M = spec.mono[mode], g = (L) => P.oklch(L, 0, 0);
    const monoPair = (fillL, inkL, softL) => {
      const onFill = g(inkL), fill = g(fillL), soft = g(softL);
      return { fill, onFill, soft, onSoft: tone(0, 0, Lr.onSoft, [soft], FL.text + 0.4, dark ? 1 : -1) };
    };
    pr = monoPair(M.primary, M.onPrimary, M.primarySoft);
    se = monoPair(M.secondary, M.onSecondary, M.secondarySoft);
  }
  const roles = {
    canvas, surface, surfaceAlt, text, muted,
    primary: pr.fill, onPrimary: pr.onFill, primarySoft: pr.soft, onPrimarySoft: pr.onSoft,
    secondary: se.fill, onSecondary: se.onFill, secondarySoft: se.soft, onSecondarySoft: se.onSoft,
    outline,
    // Expressive: the brand pair at full strength and the glow, all on the chord.
    decorative: P.oklch(Lr.deco, cc(vivid(Lr.deco, H, 0.95, 0.24)), H),
    companion: P.oklch(Lr.deco, cc(vivid(Lr.deco, S, 0.95, 0.24)), S),
    glow: P.oklch(Lr.glow, cc(vivid(Lr.glow, G, 0.85, 0.15)), G),
  };
  // Monochrome: decorative and companion would be one grey; the companion takes
  // the secondary's side of the ladder instead (Claude's call).
  if (spec.mono) roles.companion = P.oklch(dark ? 0.76 : 0.42, 0, 0);
  // Chart series: core's authored construction (tools/build-tokens.cjs, colors.md):
  // six hues from the palette hue + 30, 60 apart, one lightness (0.55 / 0.72),
  // chroma 0.18 where the hue holds it, each clearing 3:1 on surface and canvas.
  for (let i = 0; i < 6; i++) {
    // chartH pins the series to the ring's shared set when a palette's own hue is off the ring (Ion)
    const h = ((spec.chartH != null ? spec.chartH : H) + 30 + i * 60) % 360, L0 = dark ? 0.72 : 0.55;
    roles[`chartSeries${i + 1}`] = tone(h, Math.min(0.18, gamutC(L0, h)), L0, [surface, canvas], FL.nonText + 0.05, dark ? 1 : -1);
  }
  // Heat ramp (core's generator rule); not one of the 61 record roles, kept so the
  // resolver receives a complete palette.
  for (let i = 0; i < 5; i++) {
    const L = dark ? 0.3 + i * 0.1 : 0.95 - i * 0.075;
    const heat = P.oklch(L, cc(Math.min(0.03 + i * 0.03, 0.16)), H);
    roles[`chartHeat${i + 1}`] = heat;
    roles[`chartOnHeat${i + 1}`] = [text, dark ? P.oklch(0.15, 0.02, H) : '#FFFFFF', '#000000', '#FFFFFF'].sort((a, b) => P.contrast(b, heat) - P.contrast(a, heat))[0];
  }
  roles.chartAxis = outline;
  const t = text.slice(1).match(/../g).map((x) => parseInt(x, 16));
  roles.chartGrid = `rgba(${t[0]}, ${t[1]}, ${t[2]}, ${dark ? 0.16 : 0.12})`;
  return roles;
}
function buildPalette(spec) {
  return { name: spec.name, description: spec.description || '', seed: null, companion: null, glow: null,
    modes: { light: buildMode(spec, 'light'), dark: buildMode(spec, 'dark') } };
}

// ------------------------------------------------------------ resolve (as seed-record.mjs)
const COLOUR_KEYS = Object.keys(SEED.palettes.prism.light.colours);
const splitTop = (s) => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
const h2 = (n) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();
function mk(rgb, alpha) { alpha = Math.round(alpha * 10000) / 10000; return { rgb, alpha, sketch: '#' + rgb.map(h2).join('') + h2(alpha * 255) }; }
function colour(v, env) {
  v = String(v).trim(); let m;
  if ((m = /^var\((--[\w-]+)\)$/.exec(v))) return colour(env[m[1]], env);
  if ((m = /^#([0-9a-f]{3})$/i.exec(v))) v = '#' + [...m[1]].map((c) => c + c).join('');
  if ((m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(v))) { const n = parseInt(m[1], 16); return mk([(n >> 16) & 255, (n >> 8) & 255, n & 255], m[2] ? parseInt(m[2], 16) / 255 : 1); }
  if ((m = /^rgba?\(([^)]+)\)$/.exec(v))) { const p = m[1].split(',').map((x) => Number(x.trim())); return mk(p.slice(0, 3), p[3] ?? 1); }
  if ((m = /^color-mix\(in srgb,\s*(.+?)\s+([\d.]+)%,\s*transparent\)$/.exec(v))) { const c = colour(m[1], env); return mk(c.rgb, (c.alpha * Number(m[2])) / 100); }
  if (v === 'transparent') return mk([0, 0, 0], 0);
  return null;
}
const len = (v) => { const m = /^(-?[\d.]+)(px)?$/.exec(String(v).trim()); return m ? Number(m[1]) : null; };
function shadows(v, env) {
  return splitTop(v).map((s) => {
    const inner = /^inset\s/.test(s); s = s.replace(/^inset\s+/, '');
    const cm = /(rgba?\([^)]*\)|#[0-9a-f]{3,8}|var\([^)]*\))\s*$/i.exec(s);
    const [x, y, blur = 0, spread = 0] = s.slice(0, cm.index).trim().split(/\s+/).map(len);
    return { inner, x, y, blur, spread, colour: colour(cm[1], env) };
  });
}
const HAZE_IN_RESIN = 'inset 0 1px 2px var(--pr-shadow-contact),inset 0 -1px 0 var(--pr-rim)';
function resolveTheme(entry, mode) {
  const env = C.resolve({ palette: entry, mode }, mode);
  const colours = {}, missing = [];
  for (const k of COLOUR_KEYS) { const c = env['--pr-' + k] != null ? colour(env['--pr-' + k], env) : null; if (c) colours[k] = c; else missing.push(k); }
  // R-30: the signal set is one for every palette and is not regenerated here.
  for (const k of SIGNAL_ROLES) colours[k] = SEED.palettes.prism[mode].colours[k];
  const elevation = {};
  for (const k of ['content', 'panel', 'float']) elevation[k] = shadows(env['--pr-shadow-' + k], env);
  elevation.focus = shadows(env['--pr-focus-ring'], env);
  elevation.hazeInResin = shadows(HAZE_IN_RESIN, env);
  // R-29: dark Content from the record's role-based recipe, with this palette's colours.
  const CE = SEED.contentElevation;
  elevation.contentCore = JSON.parse(JSON.stringify(elevation.content));
  if (CE && CE[mode]) elevation.content = CE[mode].map((l) => {
    const base = colours[l.role].rgb, t = l.toward === 'white' ? 255 : l.toward === 'black' ? 0 : null;
    const rgb = t == null ? base.slice() : base.map((v) => Math.round(v + (t - v) * l.amount));
    return { inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, spread: 0, colour: mk(rgb, l.alpha) };
  });
  return { colours, elevation, missing, materials: SEED.palettes.prism[mode].materials };
}

// ------------------------------------------------------------ measures
const hx = (c) => c.sketch.slice(0, 7);
const alphaOf = (c) => c.alpha;
function contrastTable(T) {
  const c = T.colours, H = (k) => hx(c[k]);
  const resin = P.over(H('resin-fill'), alphaOf(c['resin-fill']), H('canvas'));
  const haze = P.over(H('haze-fill'), alphaOf(c['haze-fill']), resin); // a Haze card, a field's well, a neutral button pad
  const hazeOwn = P.over(H('haze-own-fill'), alphaOf(c['haze-own-fill']), resin);
  const surf = H('surface');
  const rows = [];
  const add = (group, label, fg, bg, floor) => rows.push({ group, pair: label, fg, bg, floor, ratio: r2(P.contrast(fg, bg)) });
  for (const [g, bg] of [['canvas', H('canvas')], ['surface', surf], ['surface-alt', H('surface-alt')], ['Haze card on Resin', haze]]) {
    add('Text', `text on ${g}`, H('text'), bg, FL.text);
    add('Text', `muted on ${g}`, H('muted'), bg, FL.text);
  }
  add('Text', 'text on Haze over black (core check)', H('text'), P.over(surf, 0.79, '#000000'), FL.text);
  add('Text', 'text on Haze over white (core check)', H('text'), P.over(surf, 0.79, '#FFFFFF'), FL.text);
  add('Text', 'content-muted on Haze card', H('content-muted'), haze, FL.text);
  add('Text', 'field value (text) on its Haze well', H('text'), haze, FL.text);
  add('Text', 'field placeholder (muted) on its Haze well', H('muted'), haze, FL.text);
  add('Actions', 'on-primary on primary', H('on-primary'), H('primary'), FL.text);
  add('Actions', 'on-secondary on secondary', H('on-secondary'), H('secondary'), FL.text);
  add('Actions', 'on-primary-soft on primary-soft', H('on-primary-soft'), H('primary-soft'), FL.text);
  add('Actions', 'on-secondary-soft on secondary-soft', H('on-secondary-soft'), H('secondary-soft'), FL.text);
  add('Actions', 'on-primary-soft on own Haze (haze-own-fill)', H('on-primary-soft'), hazeOwn, FL.text);
  add('Actions', 'neutral button label (text) on Haze pad', H('text'), haze, FL.text);
  for (const [g, bg] of [['canvas', H('canvas')], ['surface', surf], ['surface-alt', H('surface-alt')]]) {
    add('Controls (3:1)', `primary on ${g}`, H('primary'), bg, FL.nonText);
    add('Controls (3:1)', `secondary on ${g}`, H('secondary'), bg, FL.nonText);
    add('Controls (3:1)', `outline on ${g}`, H('outline'), bg, FL.nonText);
  }
  add('Controls (3:1)', 'primary on primary-soft (control marker)', H('primary'), H('primary-soft'), FL.nonText);
  add('Controls (3:1)', 'secondary on secondary-soft', H('secondary'), H('secondary-soft'), FL.nonText);
  add('Controls (3:1)', 'focus-core on canvas', H('focus-core'), H('canvas'), FL.nonText);
  add('Controls (3:1)', 'focus-core on Haze card', H('focus-core'), haze, FL.nonText);
  add('Controls (3:1)', 'Frost scrollbar thumb on surface', P.over(H('scrollbar-frost-thumb'), alphaOf(c['scrollbar-frost-thumb']), surf), surf, FL.nonText);
  add('Controls (3:1)', 'Resin scrollbar thumb on surface', P.over(H('scrollbar-resin-thumb'), alphaOf(c['scrollbar-resin-thumb']), surf), surf, FL.nonText);
  for (let i = 1; i <= 6; i++) add('Charts (3:1)', `chart-series-${i} on surface`, H('chart-series-' + i), surf, FL.nonText);
  return rows.map((r) => ({ ...r, pass: r.ratio >= r.floor }));
}
function paletteMeasures(T, H) {
  const c = T.colours, x = (k) => hx(c[k]);
  const signalNear = [];
  for (const role of ['primary', 'secondary', 'primary-soft', 'secondary-soft', 'decorative', 'companion'])
    for (const s of SIGNAL_ROLES) signalNear.push({ role, signal: s, dE: r3(dE(x(role), x(s))) });
  signalNear.sort((a, b) => a.dE - b.dE);
  const isSoft = (r) => /soft/.test(r.role);
  return {
    nearestSignalFill: signalNear.filter((r) => !isSoft(r))[0],
    nearestSignalSoft: signalNear.filter(isSoft)[0],
    primaryVsSecondary: r3(dE(x('primary'), x('secondary'))),
    softVsSoft: r3(dE(x('primary-soft'), x('secondary-soft'))),
    hues: Object.fromEntries(['canvas', 'surface-alt', 'text', 'muted', 'outline', 'primary', 'primary-soft', 'secondary', 'secondary-soft', 'decorative', 'companion', 'glow'].map((k) => [k, Math.round(lch(x(k))[2])])),
    chroma: Object.fromEntries(['canvas', 'text', 'muted', 'outline', 'primary', 'secondary'].map((k) => [k, r3(lch(x(k))[1])])),
    lightness: Object.fromEntries(['canvas', 'surface', 'surface-alt', 'text', 'muted', 'outline', 'primary', 'on-primary', 'primary-soft', 'on-primary-soft', 'secondary', 'on-secondary', 'secondary-soft', 'on-secondary-soft', 'decorative', 'companion', 'glow'].map((k) => [k, r3(lch(x(k))[0])])),
    nearestSignal: signalNear[0],
    chartMinSeparation: r3(Math.min(...[1, 2, 3, 4, 5, 6].flatMap((i) => [1, 2, 3, 4, 5, 6].filter((j) => j > i).map((j) => dE(x('chart-series-' + i), x('chart-series-' + j)))))),
  };
}
function setMeasures(pals) {
  const out = {};
  for (const m of MODES) {
    const keys = Object.keys(pals);
    let minP = { dE: 9 }, minS = { dE: 9 };
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      const a = pals[keys[i]][m].colours, b = pals[keys[j]][m].colours;
      const dp = dE(hx(a.primary), hx(b.primary)), ds = dE(hx(a.secondary), hx(b.secondary));
      if (dp < minP.dE) minP = { dE: r3(dp), between: [keys[i], keys[j]] };
      if (ds < minS.dE) minS = { dE: r3(ds), between: [keys[i], keys[j]] };
    }
    // Action colours shared between palettes: any of one palette's primary/secondary (and their
    // soft forms) against any of another's.
    let minX = { dE: 9 };
    for (let i = 0; i < keys.length; i++) for (let j = 0; j < keys.length; j++) if (i !== j) {
      const a = pals[keys[i]][m].colours, b = pals[keys[j]][m].colours;
      for (const ra of ['primary', 'secondary']) for (const rb of ['primary', 'secondary']) {
        if (ra === 'primary' && rb === 'primary') continue; // primaries vs primaries is closestPrimaries
        const d = dE(hx(a[ra]), hx(b[rb]));
        if (d < minX.dE) minX = { dE: r3(d), between: [keys[i] + ' ' + ra, keys[j] + ' ' + rb] };
      }
    }
    const sharedPairs = [];
    for (let i = 0; i < keys.length; i++) for (let j = 0; j < keys.length; j++) if (i !== j && dE(hx(pals[keys[i]][m].colours.secondary), hx(pals[keys[j]][m].colours.primary)) < 0.02) sharedPairs.push(keys[i] + ' secondary = ' + keys[j] + ' primary');
    const own = keys.map((k) => pals[k][m].measures);
    const ladderSpread = {};
    for (const role of ['canvas', 'text', 'muted', 'primary', 'secondary', 'primary-soft', 'secondary-soft']) {
      const Ls = own.map((o) => o.lightness[role]); ladderSpread[role] = r3(Math.max(...Ls) - Math.min(...Ls));
    }
    // how far a palette's tinted roles wander from its primary hue (chroma above 0.02 only)
    let hueWander = 0;
    for (const k of keys) {
      const T = pals[k][m].colours, hp = lch(hx(T.primary))[2];
      for (const role of ['canvas', 'surface-alt', 'text', 'muted', 'outline', 'primary-soft', 'decorative']) { const [, cc, hh] = lch(hx(T[role])); if (cc > 0.02) hueWander = Math.max(hueWander, hueGap(hh, hp)); }
    }
    out[m] = {
      closestPrimaries: minP, closestSecondaries: minS, closestAcross: minX, sharedPairs,
      weakestSecondary: own.map((o, i) => ({ palette: keys[i], dE: o.primaryVsSecondary })).sort((a, b) => a.dE - b.dE)[0],
      weakestSoftPair: own.map((o, i) => ({ palette: keys[i], dE: o.softVsSoft })).sort((a, b) => a.dE - b.dE)[0],
      nearestSignal: own.map((o, i) => ({ palette: keys[i], ...o.nearestSignal })).sort((a, b) => a.dE - b.dE)[0],
      nearestSignalFill: own.map((o, i) => ({ palette: keys[i], ...o.nearestSignalFill })).sort((a, b) => a.dE - b.dE)[0],
      nearestSignalSoft: own.map((o, i) => ({ palette: keys[i], ...o.nearestSignalSoft })).sort((a, b) => a.dE - b.dE)[0],
      ladderSpread, hueWander: Math.round(hueWander),
      contrastFailures: keys.flatMap((k) => pals[k][m].contrast.filter((r) => !r.pass).map((r) => ({ palette: k, ...r }))),
      contrastPairs: keys.reduce((n, k) => n + pals[k][m].contrast.length, 0),
    };
  }
  return out;
}

// ------------------------------------------------------------ the options
// Hues are OKLCH degrees. The R-30 signals sit at about 20 (danger), 75-93
// (attention: ink 75, surface 93), 153 (success) and 258 (info).
// Pass 5 (Meridian's answers of 5 December 2026, REVIEW.md). Settled: eight
// palettes; names Ember, Graphite, Fog; Fog a cool slate with a warm second
// colour; Graphite's ink button; bright dark-mode fills; Ion at 130 degrees; the
// second colour is Kindred (a neighbour of the main hue, leaning away from the
// nearest signal). Meridian then asked for "Pass 3's lighter button but with a
// light label instead of a dark label". Option O (Opposite) is in v3/; the
// deeper white-label button of pass 4 is in v4/.
const E = (k, d) => (process.env[k] != null ? Number(process.env[k]) : d);
// Light mode: pass 3's second colour (same hue, same starting lightness 0.66, same 0.7
// strength) with a white label. A white label measures only 3.63 to 3.77 on pass 3's fill,
// under the 4.5 floor for control text (core accessibility.md; the label is 16px), so the
// fill is darkened just until white reaches 4.6. That lands at about the main colour's own
// lightness (PROPOSAL.md, section 2).
// Dark mode is pass 3's, untouched: deeper than the main colour, dark ink, 0.7 of its chroma.
// The soft form sits a step off the main colour's in both modes, as in pass 3.
const SEC = { k: { light: E('SEC_KL', 0.7), dark: E('SEC_KD', 0.7) }, L: { light: E('SEC_LL', 0.66), dark: E('SEC_LD', 0.63) }, softL: { light: E('SEC_SL', 0.94), dark: E('SEC_SD', 0.36) }, softK: E('SEC_SK', 0.8), lightInk: process.env.SEC_INK || 'white' };
const ION = E('ION_H', 130), LEAN = E('LEAN', 18);
const SIGNAL_HUES = [20, 75, 93, 153, 258];
// Kindred hue: lean LEAN degrees away from the nearest signal hue, but never within 21 of any.
function kin(H) {
  const near = SIGNAL_HUES.slice().sort((a, b) => hueGap(a, H) - hueGap(b, H))[0];
  const dir = ((H - near + 540) % 360) - 180 >= 0 ? 1 : -1;
  for (let d = LEAN; d >= 0; d--) { const h = (H + dir * d + 360) % 360; if (SIGNAL_HUES.every((s) => hueGap(s, h) >= 21)) return h; }
  return H;
}
const RING = [
  { key: 'prism', name: 'Prism', H: 294, G: 234, hue: 'violet' },
  { key: 'fuchsia', name: 'Fuchsia', H: 354, G: 294, hue: 'rose-fuchsia' },
  { key: 'ember', name: 'Ember', H: 54, G: 354, hue: 'copper' },
  { key: 'ion', name: 'Ion', H: ION, G: 54, chartH: 114, hue: 'lime green' },
  { key: 'harbor', name: 'Harbor', H: 174, G: ION, hue: 'sea-glass jade' },
  { key: 'cobalt', name: 'Cobalt', H: 234, G: 174, hue: 'cerulean' },
];
const GRAPHITE = { key: 'graphite', name: 'Graphite', H: 264, S: 264, G: 264, note: 'no hue; ink primary, grey secondary; charts keep hue',
  mono: {
    light: { primary: 0.25, onPrimary: 1, secondary: 0.47, onSecondary: 1, primarySoft: 0.86, secondarySoft: 0.92 },
    dark: { primary: 0.94, onPrimary: 0.18, secondary: 0.68, onSecondary: 0.18, primarySoft: 0.37, secondarySoft: 0.3 },
  } };
// Fog: answer 2B, a cool slate at 204 with a warm second colour (24), in both options.
const FOG = { key: 'fog', name: 'Fog', H: 204, S: 24, G: 144, quiet: 0.03, sec: SEC, note: 'cool slate; warm second colour (answer 2B); at most 0.03 chroma' };
const ring = (secHue, word) => RING.map((p) => { const S = secHue(p.H); return { ...p, S, sec: SEC, note: `${p.hue}; ${word} second colour at ${Math.round(S)} degrees` }; });
const OPTIONS = [
  {
    id: 'K', name: 'Kindred second colour', chosen: true,
    summary: 'The Kindred second colour Meridian chose on 5 December. In light mode it is pass 3\'s second colour with a white label, darkened only as far as that label needs (4.5 to 1). Dark mode, the main colours, the soft forms and Graphite are pass 3\'s, unchanged.',
    palettes: [...ring(kin, 'kindred'), GRAPHITE, FOG],
  },
];

// ------------------------------------------------------------ run
const today = {};
for (const [k, p] of Object.entries(SEED.palettes)) {
  today[k] = { name: p.name };
  for (const m of MODES) { const T = { colours: p[m].colours, elevation: p[m].elevation, materials: p[m].materials }; T.contrast = contrastTable(T); T.measures = paletteMeasures(T); today[k][m] = T; }
}
const options = OPTIONS.map((o) => {
  const pals = {};
  for (const s of o.palettes) {
    const entry = buildPalette(s);
    const checks = P.checkPalette(entry).filter((c) => !c.pass);
    pals[s.key] = { name: s.name, spec: s, entry, coreCheckFailures: checks };
    for (const m of MODES) {
      const T = resolveTheme(entry, m); T.contrast = contrastTable(T); T.measures = paletteMeasures(T);
      const audit = C.audit({ palette: entry }, m);
      T.coreAudit = { pairs: audit.length, failures: audit.filter((x) => x.ratio < x.minimum).map((x) => ({ label: x.label, ratio: r2(x.ratio), minimum: x.minimum })) };
      pals[s.key][m] = T;
    }
  }
  return { ...o, palettes: pals, measures: setMeasures(pals) };
});
const out = {
  $generated: `tools/palette-design.mjs, ${new Date().toISOString()}. Worked out for a look; not the record.`,
  record: SEED.$generated, core: pkg.version,
  signals: Object.fromEntries(MODES.map((m) => [m, Object.fromEntries(SIGNAL_ROLES.map((k) => [k, SEED.palettes.prism[m].colours[k]]))])),
  roles: COLOUR_KEYS,
  // The hue wheel the proposal draws: 72 steps at one lightness per mode (layout aid).
  wheel: Object.fromEntries(MODES.map((m) => [m, Array.from({ length: 72 }, (_, i) => ({ h: i * 5, hex: P.oklch(m === 'light' ? 0.68 : 0.72, 0.11, i * 5) }))])),
  today: { palettes: today, measures: setMeasures(today) },
  options,
};
if (OUT) fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
const say = (label, M) => MODES.forEach((m) => { const s = M[m]; console.log(label.padEnd(22), m.padEnd(5), 'prim', s.closestPrimaries.dE, s.closestPrimaries.between.join('/'), '| p/s', s.weakestSecondary.dE, s.weakestSecondary.palette, '| softs', s.weakestSoftPair.dE, s.weakestSoftPair.palette, '| sig fill', s.nearestSignalFill.dE, s.nearestSignalFill.palette, s.nearestSignalFill.role, s.nearestSignalFill.signal, '| sig soft', s.nearestSignalSoft.dE, s.nearestSignalSoft.palette, s.nearestSignalSoft.role, s.nearestSignalSoft.signal, '| wander', s.hueWander, '| fails', s.contrastFailures.length, '/', s.contrastPairs); });
say('today', out.today.measures);
MODES.forEach((m) => console.log('  ', m, 'closest across palettes', out.today.measures[m].closestAcross.dE, out.today.measures[m].closestAcross.between.join(' ~ ')));
for (const o of options) {
  say(o.id + ' ' + o.name, o.measures);
  MODES.forEach((m) => console.log('  ', m, 'closest across palettes', o.measures[m].closestAcross.dE, o.measures[m].closestAcross.between.join(' ~ '), '| shared', o.measures[m].sharedPairs.length));
  const aud = Object.values(o.palettes).flatMap((p) => MODES.map((m) => p[m].coreAudit));
  console.log('   core audit:', aud.length, 'palette-modes,', aud.reduce((n, a) => n + a.pairs, 0), 'pairs,', aud.reduce((n, a) => n + a.failures.length, 0), 'failing; checkPalette failing:', Object.values(o.palettes).reduce((n, p) => n + p.coreCheckFailures.length, 0)); for (const [k, p] of Object.entries(o.palettes)) if (p.coreCheckFailures.length) console.log('  core checkPalette fails', k, p.coreCheckFailures.map((c) => c.mode + ' ' + c.role + ' ' + c.ratio).join('; ')); }
if (OUT) console.log('wrote', OUT);
if (VERIFY) {
  // the method against the design Meridian chose: every palette whole (spec, entry, all roles, elevation, contrast, measures)
  const CH = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'record', 'palettes-chosen.json'), 'utf8')), mine = options.filter((o) => o.chosen), bad = [];
  if (mine.length !== 1 || mine[0].id !== CH.id) bad.push('the chosen option here is ' + mine.map((o) => o.id) + ', the record’s is ' + CH.id);
  else { const M = mine[0].palettes;
    if (Object.keys(M).join() !== Object.keys(CH.palettes).join()) bad.push('palettes ' + Object.keys(M) + ' want ' + Object.keys(CH.palettes));
    for (const k of Object.keys(CH.palettes)) if (JSON.stringify(M[k]) !== JSON.stringify(CH.palettes[k])) bad.push(k + ' differs from the chosen design');
    if (JSON.stringify(mine[0].measures) !== JSON.stringify(CH.measures)) bad.push('the measures between palettes differ'); }
  if (pkg.version !== CH.core) console.log('note: core is ' + pkg.version + ', the design was made on ' + CH.core);
  if (bad.length) { bad.forEach((b) => console.log('MISMATCH ' + b)); process.exit(1); }
  console.log('the method still makes the chosen design: ' + Object.keys(CH.palettes).length + ' palettes, whole');
}
