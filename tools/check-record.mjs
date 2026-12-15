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

export function distance() {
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
      const compare = (what, expected, actual) => {
        total += 1;
        if (!env) { misses.push({ where: `${palette} ${mode} ${what}`, core: 'no such palette', record: expected }); return; }
        const got = actual();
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
    }
  }
  return { total, matched: total - misses.length, misses, notCarried: NOT_CARRIED };
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const { total, matched, misses, notCarried } = distance();
  console.log(`Core matches ${matched} of ${total} values in the baseline's record.`);
  for (const m of misses.slice(0, 40)) console.error(`  ${m.where}: core ${m.core}, record ${m.record}`);
  if (misses.length > 40) console.error(`  ...and ${misses.length - 40} more`);
  console.log(`Not carried yet: ${notCarried.map((n) => `${n.what} (stage ${n.stage})`).join('; ')}.`);
  if (misses.length) process.exitCode = 1;
}
