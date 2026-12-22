/* Build packages/npm/tokens/presets.json: the motion presets the component model names, as data
 * (N-6, proposals/2026-12-21-native-export-request.md).
 *
 * The dialog and its scrim name `overlay`, `overlay-out` and `dismiss` as their motion, and no
 * recipe in motion-recipes.json has those ids: they are computed by `presetKeyframes()` in
 * assets/core/presets.js from the resolved travel and a few choices (where an overlay flows from,
 * whether the host can soften its edge, whether a dismissal is anchored). A native library would
 * have had to port that code to read them. This runs presets.js itself for every choice, with
 * core's resolved tokens, so the data and the code cannot disagree: presets.js stays the one
 * source, and this is its output.
 *
 * motion-recipes.json holds only what the baseline record rules (sync-motion.cjs), and the record
 * does not draw these, so they are a sibling file. Each preset carries its duration and easing as
 * the tokens resolve them, a spring fitted to that duration as tools/fit-springs.cjs fits every
 * recipe, and its keyframes in CSS and as numbers (tools/motion-numbers.cjs, N-5).
 * Deterministic: same inputs, same bytes.
 *
 *   node tools/build-presets.cjs
 */
const fs = require('node:fs');
const path = require('node:path');
const presets = require('../packages/npm/assets/core/presets.js');
const spring = require('../packages/npm/assets/core/spring.js');
const { fit, DAMPING } = require('./fit-springs.cjs');
const { framesOf } = require('./motion-numbers.cjs');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'packages/npm/tokens/presets.json');
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/npm/tokens/prismata.json'), 'utf8'));
const M = tokens.motion;

/* What each preset is, beside what presets.js computes. A signature chooses the spring's damping
   as it does for every recipe: an overlay is a wash with a soft edge, which must not bounce
   (feather); a dismissal is a surface letting go, as dialog-out and popover-out do (meniscus). */
const ABOUT = {
  overlay: { label: 'Overlay arriving', signature: 'feather', use: 'The overlay behind a dialog or a sheet washes in from one side. The dialog\'s scrim names it.' },
  'overlay-out': { label: 'Overlay leaving', signature: 'feather', use: 'The overlay washes out as its dialog or sheet closes.' },
  dismiss: { label: 'Dismissal', signature: 'meniscus', use: 'A dialog, card or notice being dismissed. One anchored to the page fades; one that is not drops away by the exit travel.' },
};

/* The choices presetKeyframes() reads, and their values. The first of each is the default. */
const CHOICES = {
  overlay: { from: ['left', 'right', 'top', 'bottom'], softFlow: [false, true] },
  'overlay-out': { from: ['left', 'right', 'top', 'bottom'], softFlow: [false, true] },
  dismiss: { anchored: [false, true] },
};

/* Offsets as the Web Animations API computes them: the first keyframe at 0 and the last at 1 when
   unset, and keyframes without an offset spread evenly between the nearest ones that have one. */
function spaced(keyframes) {
  const at = keyframes.map((k) => (k.offset == null ? null : k.offset));
  if (at.length === 1 && at[0] == null) at[0] = 1;
  if (at[0] == null) at[0] = 0;
  if (at[at.length - 1] == null) at[at.length - 1] = 1;
  for (let i = 1; i < at.length; i += 1) {
    if (at[i] != null) continue;
    let j = i; while (at[j] == null) j += 1;
    for (let k = i; k < j; k += 1) at[k] = at[i - 1] + (at[j] - at[i - 1]) * (k - i + 1) / (j - i + 1);
  }
  return keyframes.map((k, i) => ({ offset: at[i], ...k, ...(k.offset == null ? { offset: at[i] } : {}) }));
}

function combinations(choices) {
  return Object.entries(choices).reduce((all, [key, values]) => all.flatMap((c) => values.map((v) => ({ ...c, [key]: v }))), [{}]);
}

function build() {
  const measured = { travel: M.distance.exit, depth: M.distance.depth };
  const out = {};
  for (const id of Object.keys(ABOUT)) {
    const variants = combinations(CHOICES[id]).map((when) => {
      const r = presets.presetKeyframes(id, { ...measured, ...when });
      return { when, keyframes: r.keyframes, frames: framesOf(spaced(r.keyframes)) };
    });
    const first = presets.presetKeyframes(id, measured);
    const duration = M[first.duration];
    const zeta = DAMPING[ABOUT[id].signature];
    const fitted = fit(duration, zeta);
    out[id] = {
      id,
      label: ABOUT[id].label,
      use: ABOUT[id].use,
      duration,
      durationToken: first.duration,
      easing: { token: first.easing, curve: M.easing[first.easing] },
      signature: ABOUT[id].signature,
      spring: { ...fitted, dampingRatio: zeta, platform: spring.toPlatform(fitted) },
      travel: id === 'dismiss' ? { token: 'exit', value: M.distance.exit, unit: 'pt' } : undefined,
      choices: CHOICES[id],
      variants,
    };
    if (!out[id].travel) delete out[id].travel;
  }
  return {
    $description: 'The motion presets the component model names and motion-recipes.json does not hold: overlay, overlay-out and dismiss. Generated by tools/build-presets.cjs, which runs presetKeyframes() in assets/core/presets.js for every choice it reads, with core\'s resolved tokens; do not edit. `variants` lists each combination of `choices` with its keyframes in CSS and the same keyframes as numbers (`frames`, read as motion-recipes.json\'s are: lengths in pt, angles in degrees). The first value of each choice is the default. A keyframe written without an offset is spread evenly, as the Web Animations API spreads it. N-6 of proposals/2026-12-21-native-export-request.md.',
    presets: out,
  };
}

if (require.main === module) {
  const data = build();
  fs.writeFileSync(OUT, JSON.stringify(data, null, 1) + '\n');
  console.log(`Wrote packages/npm/tokens/presets.json: ${Object.keys(data.presets).length} presets, ${Object.values(data.presets).reduce((n, p) => n + p.variants.length, 0)} variants.`);
}

module.exports = { build, CHOICES, spaced };
