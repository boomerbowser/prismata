/* Hold core to the Sketch baseline.
 *
 * `baseline/record/seed.json` is the look the Sketch documents are drawn from. This resolves
 * every palette and mode with core's own resolver, at the default settings, and compares each
 * colour, resting shadow and material value with it. When the two differ, core is wrong.
 *
 * Derived colours come from the same arithmetic on both sides, so a match proves core's
 * inputs, not the arithmetic. What core does not carry yet is listed, with the stage of the
 * realignment that brings it.
 *
 *   node tools/check-record.mjs     exit 1 if anything differs
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');

const NOT_CARRIED = [];
const RETIRED_ROLES = {
  'mirage-fallback-fill': 'R-60 (replaced by --pr-overlay-<name>-accessible)',
};
const ownOverlayColour = (want, spec) => {
  let c = want.colours.canvas.rgb.slice();
  const over = (rgb, a) => { c = c.map((v, i) => v * (1 - a) + rgb[i] * a); };
  if (spec.dim) { const d = want.colours['mirage-fill']; over(d.rgb, d.alpha * spec.dim); }
  if (spec.fill) { const f = want.colours[spec.fill]; over(f.rgb, f.alpha); }
  return c.map((v) => Math.round(v));
};
const MATERIALS = {
  frost: { diffusion: 'frost-blur', saturation: 'frost-saturation', grain: 'grain-opacity' },
  resin: { diffusion: 'resin-blur', saturation: 'resin-saturation' },
  haze: { feather: 'haze-feather', inset: 'haze-inset' },
  stone: { feather: 'stone-feather' },
};

/** `[r, g, b, alpha]` of a resolved CSS colour. */
function colour(css, env) {
  const value = css.trim();
  let m;
  if ((m = /^var\((--[\w-]+)\)$/.exec(value))) return colour(env[m[1]], env);
  if (/^#[0-9a-f]{6}$/i.test(value)) return [...[1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)), 1];
  if ((m = /^rgba?\(([^)]+)\)$/.exec(value))) { const p = m[1].split(',').map(Number); return [...p.slice(0, 3), p[3] ?? 1]; }
  if ((m = /^color-mix\(in srgb,\s*(.+?)\s+([\d.]+)%,\s*transparent\)$/.exec(value))) {
    const c = colour(m[1], env);
    return [...c.slice(0, 3), (c[3] * m[2]) / 100];
  }
  throw new Error(`Cannot read the colour "${css}".`);
}

function layers(css, env) {
  return css.split(/,(?![^(]*\))/).map((part) => {
    const inner = /^\s*inset\b/.test(part);
    const m = /^(.*?)((?:rgba?|var)\(.*\)|#[0-9a-f]+)\s*$/i.exec(part.replace(/^\s*inset\s+/, '').trim());
    const [x, y, blur = 0, spread = 0] = m[1].trim().split(/\s+/).map(parseFloat);
    return { inner, x, y, blur, spread, colour: colour(m[2], env) };
  });
}

const near = (a, b, by) => Math.abs(a - b) <= by;
const sameColour = (a, b) => a.slice(0, 3).every((v, i) => near(v, b[i], 1)) && near(a[3], b[3], 0.002);
const sameLayers = (a, b) => a.length === b.length && a.every((l, i) => l.inner === b[i].inner
  && ['x', 'y', 'blur', 'spread'].every((k) => near(l[k], b[i][k], 0.01))
  && sameColour(l.colour, [...b[i].colour.rgb, b[i].colour.alpha]));

/** Haze's own edge inside Resin is written in the stylesheet, from two resolved inks. */
function hazeInResin() {
  const found = /:is\(\.pr-resin,[^{]*\.pr-haze[^{]*\{\s*box-shadow:\s*(inset 0 1px 2px[^;]+);/.exec(read('packages/npm/assets/prismata.css'));
  if (!found) throw new Error("Haze's edge inside Resin was not found in prismata.css.");
  return found[1];
}


/** `[r, g, b, alpha]` of a gradient's stops, and its angle (a conic gradient's starting angle; null when it names none). */
function gradient(css, env) {
  const m = /^(linear|conic)-gradient\((.*)\)$/.exec(css.trim());
  if (!m) throw new Error(`Cannot read the gradient "${css}".`);
  const parts = m[2].split(/,(?![^(]*\))/).map((x) => x.trim());
  let angle = null;
  if (/^(from )?-?[\d.]+deg$/.test(parts[0])) angle = parseFloat(parts.shift().replace('from ', ''));
  const stops = parts.map((part) => {
    const g = /^(.*\))\s+([\d.]+)%$/.exec(part);
    if (!g) throw new Error(`Cannot read the gradient stop "${part}".`);
    return { colour: colour(g[1], env), at: parseFloat(g[2]) / 100 };
  });
  return { kind: m[1], angle, stops };
}

/** The record's own ink for a layer or stop: a role, moved toward black or white by `amount`, in encoded sRGB. */
const inkOf = (want, s) => {
  const base = want.colours[s.role].rgb;
  if (!s.toward) return base;
  const target = s.toward === 'white' ? 255 : 0;
  return base.map((v) => Math.round(v + (target - v) * s.amount));
};
const modeValue = (v, mode) => (v && typeof v === 'object' && !Array.isArray(v) && ('light' in v || 'dark' in v) ? v[mode] : v);

/** A state's shadows worked out from the record alone (`stateElevation()` in the Sketch builder). */
export function expectedState(want, mode, spec, boost) {
  const norm = (l, a) => ({ inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, spread: 0, colour: { rgb: l.colour.rgb, alpha: Math.min(1, a) } });
  const out = [];
  if (!spec) want.elevation.float.forEach((l) => out.push(norm(l, l.colour.alpha)));
  else {
    const base = want.elevation[spec.base];
    for (const inner of [false, true]) {
      const rule = (inner ? spec.inner : spec.outer) || {};
      base.filter((l) => !!l.inner === inner).forEach((l, i) => {
        if (rule.keep && !rule.keep.includes(i)) return;
        const a = l.colour.alpha * (modeValue(rule.alphaScale, mode) ?? 1);
        out.push({ ...norm(l, a), y: inner ? l.y : l.y * (rule.yScale || 1), blur: inner ? l.blur : l.blur * (rule.blurScale || 1) });
      });
    }
    for (const l of (modeValue(spec.add, mode) || [])) out.push({ inner: !!l.inner, x: l.x, y: l.y, blur: l.blur, spread: 0, colour: { rgb: inkOf(want, l), alpha: modeValue(l.alpha, mode) } });
  }
  return out.map((l) => ({ ...l, colour: { rgb: l.colour.rgb, alpha: Math.min(1, l.colour.alpha * boost) } }));
}

/** Layers a resolved shadow list draws, without the transparent twins that only align it for a transition. */
const drawn = (list) => list.filter((l) => l.colour[3] > 0.0005);
const byGeometry = (a, b) => (JSON.stringify([a.inner, a.x, a.y, a.blur, a.colour]) < JSON.stringify([b.inner, b.x, b.y, b.blur, b.colour]) ? -1 : 1);
const sameShadows = (got, want) => {
  const g = drawn(got).sort(byGeometry), w = want.map((l) => ({ ...l, colour: { rgb: l.colour.rgb, alpha: l.colour.alpha } })).sort((a, b) => byGeometry(
    { ...a, colour: [...a.colour.rgb, a.colour.alpha] }, { ...b, colour: [...b.colour.rgb, b.colour.alpha] }));
  return sameLayers(g, w);
};
/* A gradient as the boards draw it: Sketch mixes colour and alpha apart, CSS premultiplied, so core
   writes the boards' gradient as straight steps (prismata.js, straightStops). Sampled down its
   length and compared premultiplied, within 1/255. */
const mixAt = (stops, t, straight) => {
  let i = stops.findIndex((s) => s.at >= t); if (i <= 0) i = Math.max(1, i < 0 ? stops.length - 1 : 1);
  const A = stops[i - 1], B = stops[i], u = B.at === A.at ? 0 : Math.min(1, Math.max(0, (t - A.at) / (B.at - A.at)));
  const a = A.colour[3] + (B.colour[3] - A.colour[3]) * u;
  return [...(straight ? A.colour.slice(0, 3).map((v, k) => (v + (B.colour[k] - v) * u) * a)
    : A.colour.slice(0, 3).map((v, k) => v * A.colour[3] + (B.colour[k] * B.colour[3] - v * A.colour[3]) * u)), a];
};
const sameStops = (got, want) => Array.from({ length: 201 }, (_, k) => k / 200).every((t) => {
  const x = mixAt(got, t, false), y = mixAt(want, t, true);
  return [0, 1, 2].every((j) => Math.abs(x[j] - y[j]) <= 1) && Math.abs(x[3] - y[3]) <= 1 / 255 + 1e-9;
});
/* Sketch draws a blur radius R as sigma 0.435R and CSS as R/2; build.js hands inner blur over
   unconverted, so core writes an inner layer at 0.87 of its blur. */
const INNER_BLUR = 2 * 0.435;

/** The stage 3 state values, held to the record for one palette and mode. */
function checkStates({ record, want, env, mode, palette, compare }) {
  const ruled = record.darkProposals.ruled;
  const neutral = mode === 'dark' && ruled.q9.palettes.includes(palette);
  const K = record.control.states;
  const rgbaOf = (rgb, alpha) => [...rgb, alpha];
  const stopOf = (s, alpha) => ({ colour: rgbaOf(inkOf(want, s), alpha ?? modeValue(s.alpha, mode)), at: s.at });
  for (const st of ['default', 'hover', 'pressed', 'loading']) {
    const S = K[st] || {};
    const boost = neutral && ruled.q9.buttonStates.includes(st) ? ruled.q9.boost : 1;
    /* The shell's inner layers start at its outer edge, under the 1px rim, as Sketch strokes it
       inside the shape; in CSS the rim is a border, so they carry a -1px spread (prismata.js). */
    const exp = expectedState(want, mode, S.elevation, boost).map((l) => (l.inner ? { ...l, blur: l.blur * INNER_BLUR, spread: -1 } : l));
    compare(`button ${st} shadow`, `${exp.length} layers`, () => {
      const css = env[`--pr-button-${st}-shadow`];
      return { value: css, same: sameShadows(layers(css, env), exp) };
    });
    compare(`button ${st} offset`, `${S.translateY || 0}px`, () => ({ value: env[`--pr-button-${st}-offset`], same: near(parseFloat(env[`--pr-button-${st}-offset`]), S.translateY || 0, 0.001) }));
    compare(`button ${st} light opacity`, S.lightOpacity ?? 1, () => ({ value: env[`--pr-button-${st}-light-opacity`], same: near(parseFloat(env[`--pr-button-${st}-light-opacity`]), S.lightOpacity ?? 1, 0.001) }));
  }
  compare('button pressed pad squeeze', `${K.pressed.padSqueeze}px`, () => ({ value: env['--pr-button-pressed-pad-squeeze'], same: near(parseFloat(env['--pr-button-pressed-pad-squeeze']), K.pressed.padSqueeze, 0.001) }));
  const H = K.hover, C = modeValue(H.convex, mode), F = H.face[mode];
  compare('button hover convex', `${C.from.role} to ${C.to.role}`, () => {
    const css = env['--pr-button-hover-convex'], g = gradient(css, env);
    return { value: css, same: g.angle === H.convex.angle && sameStops(g.stops, [stopOf({ ...C.from, at: 0 }), stopOf({ ...C.to, at: 1 })]) };
  });
  compare('button hover face', `${F.stops.length} stops`, () => {
    const css = env['--pr-button-hover-face'], g = gradient(css, env);
    return { value: css, same: g.angle === H.face.angle && sameStops(g.stops, F.stops.map((s) => stopOf(s))) };
  });
  compare('button hover face shadow', `${F.inner.length} layers`, () => {
    const css = env['--pr-button-hover-face-shadow'];
    const exp = F.inner.map((l) => ({ inner: true, x: l.x, y: l.y, blur: l.blur * INNER_BLUR, spread: 0, colour: { rgb: inkOf(want, l), alpha: Math.min(1, l.alpha * (neutral ? ruled.q9.boost : 1)) } }));
    return { value: css, same: sameShadows(layers(css, env), exp) };
  });
  // R-44 2A, 3A and 4A
  const wash = mode === 'dark' ? rgbaOf(ruled.q10.lift.rgb, ruled.q10.lift.alpha) : [0, 0, 0, 0];
  compare('quiet dark wash (R-44 2A)', JSON.stringify(wash), () => ({ value: env['--pr-quiet-dark-wash'], same: sameColour(env['--pr-quiet-dark-wash'] === 'transparent' ? [0, 0, 0, 0] : colour(env['--pr-quiet-dark-wash'], env), wash) }));
  compare('danger hover rim (R-44 3A)', mode === 'dark' ? ruled.q14.rim : 'unchanged', () => {
    const css = env['--pr-button-danger-hover-rim'];
    return { value: css, same: mode === 'dark' ? sameColour(colour(css, env), rgbaOf(want.colours[ruled.q14.rim].rgb, want.colours[ruled.q14.rim].alpha)) : css === 'initial' };
  });
  const lit = mode === 'dark' ? inkOf(want, ruled.q11.lit) : [255, 255, 255];
  compare('resin inner light (R-44 4A)', `rgb(${lit.join(', ')})`, () => ({ value: env['--pr-resin-inner-light'], same: sameColour(colour(env['--pr-resin-inner-light'], env), rgbaOf(lit, 1)) }));
  // selected tint (R-31, R-39)
  const T = record.selectedTint, tint = want.colours[T.role];
  compare('selected tint', `${T.role} at ${T.alpha[mode]}`, () => ({ value: env['--pr-selected-tint'], same: sameColour(colour(env['--pr-selected-tint'], env), rgbaOf(tint.rgb, T.alpha[mode])) }));
  // HP-1: a hovered primary or secondary pad and a finished step's words, mixed toward black in the modes the record names
  { const HC = record.pointerStates.contrast, on = HC.modes.includes(mode), mixed = (role) => want.colours[role].rgb.map((v) => (on ? Math.round(v * (1 - HC.amount)) : v));
    for (const role of HC.pads) compare(`hovered ${role} pad (HP-1)`, `rgb(${mixed(role).join(', ')})`, () => ({ value: env[`--pr-button-hover-${role}`], same: sameColour(colour(env[`--pr-button-hover-${role}`], env), rgbaOf(mixed(role), 1)) }));
    compare('finished step ink (HP-1)', `rgb(${mixed('primary').join(', ')})`, () => ({ value: env['--pr-step-done-ink'], same: sameColour(colour(env['--pr-step-done-ink'], env), rgbaOf(mixed('primary'), 1)) })); }
  // skeleton (R-8, R-44 5A)
  const sk = record.skeleton, fill = want.colours[sk.fill].rgb, toward = want.colours[ruled.q13.bone.role].rgb;
  const boneWant = mode === 'dark' ? fill.map((v, i) => Math.round(v + (toward[i] - v) * ruled.q13.bone.amount)) : fill;
  compare('skeleton bone (R-44 5A)', `rgb(${boneWant.join(', ')})`, () => ({ value: env['--pr-skeleton-bone'], same: sameColour(colour(env['--pr-skeleton-bone'], env), rgbaOf(boneWant, 1)) }));
  const glint = (mode === 'dark' ? ruled.q13.sweep : sk.glint.stops).map(([at, role, a]) => ({ at, colour: rgbaOf(want.colours[role].rgb, a) }));
  compare('skeleton glint', `${glint.length} stops, ${sk.glint.width * 100}% wide`, () => {
    const css = env['--pr-skeleton-glint'], g = gradient(css, env);
    return { value: css, same: g.angle === 90 && sameStops(g.stops, glint) && near(parseFloat(env['--pr-skeleton-glint-width']), sk.glint.width * 100, 0.001) };
  });
  // loading ring (R-6, R-12) and the indeterminate bar's still segment (R-13)
  const P = K.loading.progress;
  const RING_START = 90; // an arc starts at three o'clock on the board (Sketch's angular gradient); CSS counts from twelve
  const arc = (rgbOf) => P.arc.map(([at, role, a]) => ({ at, colour: rgbaOf(rgbOf(role), a) }));
  compare('loading ring arc', 'decorative to companion', () => {
    const g = gradient(env['--pr-loading-ring-arc-ink'], env);
    return { value: env['--pr-loading-ring-arc-ink'], same: g.kind === 'conic' && g.angle === RING_START && sameStops(g.stops, arc((r) => want.colours[r].rgb)) };
  });
  compare('loading ring track', 'edge', () => ({ value: env['--pr-loading-ring-track-ink'], same: sameColour(colour(env['--pr-loading-ring-track-ink'], env), rgbaOf(want.colours[P.track.role].rgb, want.colours[P.track.role].alpha)) }));
  for (const [variant, ink] of Object.entries(P.inkOn)) {
    compare(`loading ring ${variant} arc`, ink, () => {
      const g = gradient(env[`--pr-loading-ring-${variant}-arc-ink`], env);
      return { value: env[`--pr-loading-ring-${variant}-arc-ink`], same: g.kind === 'conic' && g.angle === RING_START && sameStops(g.stops, arc(() => want.colours[ink].rgb)) };
    });
    compare(`loading ring ${variant} track`, `${ink} at ${P.inkTrackAlpha}`, () => ({
      value: env[`--pr-loading-ring-${variant}-track-ink`],
      same: sameColour(colour(env[`--pr-loading-ring-${variant}-track-ink`], env), rgbaOf(want.colours[ink].rgb, P.inkTrackAlpha)),
    }));
  }
  compare('loading ring tinted track', `on-primary at ${P.inkTrackAlpha}`, () => ({ value: env['--pr-loading-ring-tinted-track'], same: sameColour(colour(env['--pr-loading-ring-tinted-track'], env), rgbaOf(want.colours['on-primary'].rgb, P.inkTrackAlpha)) }));
  compare('loading ring geometry', `${P.size}px, ${P.stroke}px, ${P.gap}px`, () => {
    const got = ['size', 'stroke', 'gap', 'still-rotation'].map((k) => parseFloat(env[`--pr-loading-ring-${k}`]));
    return { value: got.join(', '), same: got[0] === P.size && got[1] === P.stroke && got[2] === P.gap && got[3] === P.frames[0] && parseFloat(env['--pr-loading-ring-slot']) === P.size + P.gap };
  });
  const still = record.progressBar.stillSegment;
  compare('progress still segment', `${still.width * 100}% centred`, () => {
    const w = parseFloat(env['--pr-progress-still-width']), l = parseFloat(env['--pr-progress-still-left']);
    return { value: `${w}%, ${l}%`, same: near(w, still.width * 100, 0.001) && near(l, (still.centre - still.width / 2) * 100, 0.001) };
  });
}

/** `scope` 'record' is the colours, shadows, materials and overlays; 'states' is the stage 3 state values. */
export function distance(scope = 'record') {
  const require = createRequire(import.meta.url);
  const core = require('../packages/npm/assets/prismata.js');
  const known = JSON.parse(read('packages/npm/tokens/prismata.json')).palettes;
  const record = JSON.parse(read('baseline/record/seed.json'));
  const haze = hazeInResin();
  const misses = [];
  let total = 0;
  for (const [palette, modes] of Object.entries(record.palettes)) {
    for (const mode of ['light', 'dark']) {
      const want = modes[mode];
      const env = known[palette] ? core.resolve({ palette }, mode) : null;
      const compare = (what, expected, actual, kind = 'record') => {
        if (kind !== scope) return;
        total += 1;
        if (!env) { misses.push({ where: `${palette} ${mode} ${what}`, core: 'no such palette', record: expected }); return; }
        let got;
        try { got = actual(); } catch (error) { got = { value: `unreadable: ${error.message}`, same: false }; }
        if (!got.same) misses.push({ where: `${palette} ${mode} ${what}`, core: got.value, record: expected });
      };
      for (const [role, c] of Object.entries(want.colours)) {
        if (role in RETIRED_ROLES) continue;
        compare(role, c.sketch, () => ({ value: env[`--pr-${role}`], same: sameColour(colour(env[`--pr-${role}`], env), [...c.rgb, c.alpha]) }));
      }
      for (const level of ['content', 'panel', 'float', 'focus', 'hazeInResin']) {
        compare(`elevation ${level}`, `${want.elevation[level].length} layers`, () => {
          const css = level === 'hazeInResin' ? haze : env[level === 'focus' ? '--pr-focus-ring' : `--pr-shadow-${level}`];
          return { value: css, same: sameLayers(layers(css, env), want.elevation[level]) };
        });
      }
      const inkRgb = (s) => {
        const base = want.colours[s.role].rgb;
        if (!s.toward) return base;
        const target = s.toward === 'white' ? [255, 255, 255] : [0, 0, 0];
        return base.map((v, i) => Math.round(v + (target[i] - v) * s.amount));
      };
      const raisedSpec = record.hazeRaised;
      const darkSpec = record.darkRaised;
      const raisedExp = want.elevation[mode === 'dark' ? darkSpec.base : raisedSpec.base]
        .filter((l) => !l.inner)
        .map((l) => ({
          inner: false,
          x: l.x,
          y: l.y * raisedSpec.outer.yScale,
          blur: l.blur * raisedSpec.outer.blurScale,
          spread: l.spread,
          colour: { rgb: l.colour.rgb, alpha: l.colour.alpha * raisedSpec.outer.alphaScale[mode] },
        }));
      for (const l of raisedSpec.add[mode]) {
        const spec = (mode === 'dark' && l.role === 'rim' && !l.inner)
          ? { ...darkSpec.rim, x: l.x, y: l.y, blur: l.blur, alpha: l.alpha }
          : l;
        raisedExp.push({ inner: !!l.inner, x: spec.x, y: spec.y, blur: spec.blur, spread: 0, colour: { rgb: inkRgb(spec), alpha: spec.alpha } });
      }
      compare('elevation raised', `${raisedExp.length} layers`, () => {
        const css = env['--pr-shadow-raised'];
        return { value: css, same: sameLayers(layers(css, env), raisedExp) };
      });
      const dippedExp = record.dipped.recipe[mode].map((l) => ({
        inner: !!l.inner,
        x: l.x,
        y: l.y,
        blur: l.blur,
        spread: 0,
        colour: { rgb: inkRgb(l), alpha: l.alpha },
      }));
      compare('elevation dipped', `${dippedExp.length} layers`, () => {
        const css = env['--pr-shadow-dipped'];
        return { value: css, same: sameLayers(layers(css, env), dippedExp) };
      });
      for (const [material, values] of Object.entries(MATERIALS)) {
        for (const [key, property] of Object.entries(values)) {
          const expected = want.materials[material][key];
          compare(`${material} ${key}`, expected, () => {
            const css = env[`--pr-${property}`];
            const value = css.endsWith('%') ? parseFloat(css) / 100 : parseFloat(css);
            return { value, same: near(value, expected, 0.001) };
          });
        }
      }
      for (const material of ['frost', 'resin']) {
        for (const prop of ['brightness', 'distortion', 'depth']) {
          const expected = want.materials[material].glass[prop];
          const cssName = prop === 'brightness' ? '--pr-glass-brightness' : `--pr-${material}-${prop}`;
          compare(`${material} glass ${prop}`, expected, () => {
            const value = parseFloat(env[cssName]);
            return { value, same: near(value, expected, 0.001) };
          });
        }
      }
      const overlaySpecs = Object.fromEntries(record.explorations.overlays.map((o) => [o.name.toLowerCase(), o]));
      const accAlpha = record.overlays.accessible.opacity;
      compare('overlay glimmer', want.colours['resin-fill'].sketch, () => {
        const css = env['--pr-overlay-glimmer'];
        const m = /^linear-gradient\((rgba?\([^)]+\)),\s*(rgba?\([^)]+\))\),\s*(rgba?\([^)]+\))$/.exec(css);
        if (!m || m[1] !== m[2]) return { value: css, same: false };
        const top = want.colours['resin-fill'], bot = want.colours['mirage-fill'];
        return {
          value: css,
          same: sameColour(colour(m[1], env), [...top.rgb, top.alpha])
            && sameColour(colour(m[3], env), [...bot.rgb, bot.alpha * overlaySpecs.glimmer.dim]),
        };
      });
      compare('overlay reverie', want.colours['frost-fill'].sketch, () => ({
        value: env['--pr-overlay-reverie'],
        same: sameColour(colour(env['--pr-overlay-reverie'], env), [...want.colours['frost-fill'].rgb, want.colours['frost-fill'].alpha]),
      }));
      compare('overlay oasis', want.colours['haze-fill'].sketch, () => ({
        value: env['--pr-overlay-oasis'],
        same: sameColour(colour(env['--pr-overlay-oasis'], env), [...want.colours['haze-fill'].rgb, want.colours['haze-fill'].alpha * overlaySpecs.oasis.opacity]),
      }));
      compare('overlay aura', want.colours['stone-fill'].sketch, () => ({
        value: env['--pr-overlay-aura'],
        same: sameColour(colour(env['--pr-overlay-aura'], env), [...want.colours['stone-fill'].rgb, want.colours['stone-fill'].alpha]),
      }));
      compare('overlay sky', `var(--pr-atmosphere-image) ${want.colours.canvas.sketch}`, () => {
        const css = env['--pr-overlay-sky'];
        const prefix = 'var(--pr-atmosphere-image) ';
        return {
          value: css,
          same: css.startsWith(prefix) && sameColour(colour(css.slice(prefix.length), env), [...want.colours.canvas.rgb, want.colours.canvas.alpha]),
        };
      });
      for (const name of ['glimmer', 'reverie', 'oasis', 'aura']) {
        const wantRgb = ownOverlayColour(want, overlaySpecs[name]);
        compare(`overlay ${name} accessible`, `rgba(${wantRgb.join(', ')}, ${accAlpha})`, () => ({
          value: env[`--pr-overlay-${name}-accessible`],
          same: sameColour(colour(env[`--pr-overlay-${name}-accessible`], env), [...wantRgb, accAlpha]),
        }));
      }
      compare('overlay sky accessible', `var(--pr-atmosphere-image) ${want.colours.canvas.sketch}`, () => {
        const css = env['--pr-overlay-sky-accessible'];
        const prefix = 'var(--pr-atmosphere-image) ';
        return {
          value: css,
          same: css.startsWith(prefix) && sameColour(colour(css.slice(prefix.length), env), [...want.colours.canvas.rgb, want.colours.canvas.alpha]),
        };
      });
      const darkRim = record.overlays.separation.darkRim;
      const wantRim = mode === 'dark'
        ? [...want.colours[darkRim.role].rgb, darkRim.alpha]
        : [...want.colours.rim.rgb, want.colours.rim.alpha];
      compare('dialog rim', `rgba(${wantRim.slice(0, 3).join(', ')}, ${wantRim[3]})`, () => ({
        value: env['--pr-dialog-rim'],
        same: sameColour(colour(env['--pr-dialog-rim'], env), wantRim),
      }));
      if (env) checkStates({ record, want, env, mode, palette, compare: (what, expected, actual) => compare(what, expected, actual, 'states') });
    }
  }
  return { total, matched: total - misses.length, misses, notCarried: NOT_CARRIED };
}

/** The record's stage 3 state values, held to core's resolver the same way. */
export const stateDistance = () => distance('states');

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const record = distance(), states = stateDistance();
  const total = record.total + states.total, matched = record.matched + states.matched;
  const misses = [...record.misses, ...states.misses], notCarried = record.notCarried;
  console.log(`Core matches ${matched} of ${total} values in the baseline's record (${record.matched} of ${record.total} colours, shadows, materials and overlays; ${states.matched} of ${states.total} state values).`);
  for (const m of misses.slice(0, 40)) console.error(`  ${m.where}: core ${m.core}, record ${m.record}`);
  if (misses.length > 40) console.error(`  ...and ${misses.length - 40} more`);
  console.log(`Not carried yet: ${notCarried.map((n) => `${n.what} (stage ${n.stage})`).join('; ')}.`);
  if (misses.length) process.exitCode = 1;
}
