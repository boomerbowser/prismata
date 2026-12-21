# Materials and Overlays (Realignment, Stage 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: approved 14 December 2026 (P-33 A to P-37 A).** Task 3 is included (P-33 A), Task 14 runs before Task 13 (P-34 A), controls keep their glass on Resin (P-35 A), a separate review agent checks finished work before each pull request (P-36 A), and pull request 28 plus stage 2's pull requests merge once checks pass (P-37 A).

**Goal:** core on `next` draws the baseline's glass, its five overlays, its raised and dipped Haze and
Stone, and its dialog, and a check holds core to each.

**Architecture:** new values go into `baseline/record/values.json` and reach every platform through the
existing generators. Colour and shape are plain CSS. The bend cannot be CSS, so core's fidelity script
draws it as an SVG filter built from one pure function. An overlay is chosen by one inherited setting and
put together where it is drawn.

**Tech stack:** Node 22, CSS, SVG filters. No new dependency. Sketch 2026.3.1 for Task 1. Browser
checks borrow Prismata React's Playwright, as today.

**Spec:** [the design](2026-12-13-materials-and-overlays-design.md), approved as P-32 A;
`baseline/record/measurements/2026-12-13-glass-refraction.json`; `baseline/handoff/` 01, 02 and 03.

## Global constraints

- **As few compromises as possible** (R-60). Draw the baseline. A difference that remains is written in
  the design's first table with its measured size.
- **Words** (R-61). Glimmer, Reverie, Oasis, Aura and Sky are *overlays*. *Mirage* is the family's name
  and nothing else, in documents, captions, comments, names and replies. Kept as they are, because they
  are code people already use: the class `.pr-mirage`, the token `mirage-fill` (10A), and the motion
  names `mirage` and `mirage-out`, which stage 4 looks at.
- **The Sketch baseline outranks every older rule** (R-59). An older check that disagrees with a baseline
  value changes, for the cases that disagree and no others.
- The record, the Sketch documents and their tools change on `main`; core 4.0 changes on `next`. Both
  through pull requests that Meridian merges. No push to either branch, no `v*` tag, no release.
- No value is typed into `prismata.js`, `prismata.css` or a generated file when `values.json` can hold
  it. Each changed token is in `changes-from-3.2.2.json` with its ruling, or the build refuses it.
- Lengths in pt, times in ms. 1 pt = 1 CSS px.
- 3.2.x on `main`, Rust, React and the website are not touched.
- Reduced transparency, the opaque setting and forced colours outrank every effect here.
- Stage files by name. `DESIGN.md`, `PRODUCT.md` and `.impeccable/` stay untracked. Nothing is deleted
  with `rm`. Every changelog entry names its ruling.

## Review focus

- An unknown overlay name in a product's saved settings: Glimmer, and nothing throws.
- A dark palette set on part of a light page, with the overlay chosen above it: the overlay takes the
  inner palette's colours.
- A dialog opened, then the window resized: the bend follows the new edge.
- The person turns on reduced transparency while a dialog is open: no blur and no bend remain.
- A page with hundreds of glass surfaces, scrolled quickly: none shows a bend made for another size.

## Files

| File | Role |
|---|---|
| `baseline/record/refinements.json`, `seed.json`, `build.js`, the ten documents (`main`) | The accessible variants, and the wording |
| `baseline/record/values.json`, `changes-from-3.2.2.json` | Every new value, and its ruling |
| `packages/npm/assets/prismata.js` | Resolves the values; `normalize` accepts `overlay` |
| `packages/npm/assets/prismata.css` | The glass colour, overlays, raised, dipped, frames, dialog |
| `packages/npm/assets/core/fidelity.js`, `.d.ts`, `prismata-fidelity.css` | The bend, and what `full` and `lite` change |
| `packages/npm/assets/core/state.js`, `.d.ts` | `overlayFor`, the one answer for every library |
| `packages/npm/assets/grain-overlay.svg` (new) | Frost's grain at its own strength, for a layer that has other paint |
| `packages/npm/tokens/surfaces.json`, `catalogue/*.json` | The surfaces, and which component wears which |
| `tools/check-record.mjs`, `tools/validate-stacking.cjs` (new), `tools/unframed.json` (new) | Core held to the record; what may sit on what |
| `tests/bend.test.mjs`, `tests/overlays.test.mjs`, `tests/words.test.mjs` (new) | Join `npm test` |
| `tests/fidelity/glass.mjs`, `glass.html`, `overlays.html` (new) | Browser checks, run by hand as the tier checks are |

---

### Task 1: The record and the Sketch documents (on `main`)

Branch `baseline/overlays` from `main`. This is a pull request of its own.

**Produces:** `seed.overlays.accessible = { opacity: 0.88, rule }`, read by Task 7.

- [ ] Add R-60 and R-61 to `refinements.json`: key `overlays.accessible`, value
  `{ "opacity": 0.88, "rule": "Without blur, or with less transparency, an overlay is its own colour over the canvas at this opacity. Sky is its atmosphere. Oasis and Aura change only for less transparency." }`.
- [ ] In `seed-record.mjs` and `build.js`, every caption and rule that calls an overlay "Mirage" says
  "overlay". `defaultRule` becomes "Until a product picks its own default, every overlay is Glimmer".
  Regenerate `seed.json`. Expected: its diff holds the new key and changed wording, and no changed value.
- [ ] In `build.js`, add to the Overlays page the boards `Overlay / <name> / accessible / Prism / <Mode>`
  (5 overlays, 2 modes), with the drawing functions of MF-1's `draw.mjs`. `check.mjs` checks each board's
  fill, opacity, and opaque dialog. Plant a wrong opacity once. Expected: caught.
- [ ] Rebuild all ten documents (`zsh tools/build-folder.sh`, about 16 minutes). Compare each with its
  previous build, value for value. Expected: the ten new boards and changed captions, nothing else.
- [ ] `node tools/check.mjs` (about 4 minutes) and `node tools/build-stamp.mjs`. Expected: exit 0, all ten
  current.
- [ ] Correct the wording in `handoff/01`, `03`, `04`, `05`, `06`, and add the accessible variants to `01`.
  `handoff/02` §1 gets the measured bend in place of "Not yet measured", and loses the shader route.
- [ ] **Stop: show Meridian the new boards.** The documents are committed only after that look (P-3 A).
- [ ] Retire MF-1: its folder goes to `~/.Trash/prismata-proposal-overlays-without-blur-R60-<date>`. Ask
  Meridian, in the same message as the boards, whether to delete its companion page (recommended: yes).
- [ ] Open the pull request into `main`. Stop for Meridian's merge.

### Task 2: Carry `main` into `next`

Branch `realign/materials` from `next`, in `core-next/`. Starts once this plan is merged into `main`.

- [ ] `git -c merge.directoryRenames=true merge origin/main`, then `npm test`. Expected: PASS, and
  `Core matches 1184 of 1184`.
- [ ] Merge `main` again after Task 1 is merged. Tasks 3 to 6 do not wait for it; Task 7 does.

### Task 3: Glass beside its content, not around it

**Found while planning, after the design was approved.** In the Sketch documents a control keeps its own
glass when it sits on a Frost or Resin panel. A browser cannot draw that the way core is built: an
element with a backdrop filter hides the page from everything inside it, so glass inside glass sees
nothing. Measured against Sketch, on a button, in levels of 255:

| How the panel's glass is drawn | On Resin | On Frost |
|---|---|---|
| Core today (the button loses its glass on Resin) | 5.4 to 13.9 | 0 to 3.7 |
| On a layer beside the content | 0.3 to 0.8 | 0 to 0.2 |

**Files:** `prismata.css`, `prismata-fidelity.css`, `grain-overlay.svg`, `tools/build-surface-recipes.cjs`.
Test: `tests/core-contracts.cjs`, `tests/fidelity/glass.html`.

**Produces:** Frost's and Resin's fill, filter, grain and sheen on the panel's `::before`; the rim, shadow
and radius stay on the panel. Controls keep their glass on themselves, because nothing with glass sits in
them.

- [ ] **Failing contract test:** `.pr-frost` and `.pr-resin` have no `backdrop-filter` of their own and
  their `::before` has it, in the base recipe and in each variant (`.bar`, `.pane`, `.flat`, `.docked`,
  `.sheet`, `.reading`, `.panel`, `.transport`, `.divider`, `.pr-dock`, `.pr-table-scroll`).
- [ ] Move them. `::before` paints, top first: the grain (pre-faded to 0.045, since a pseudo-element has
  one opacity) or the sheen, then the fill. `.flat` removes the grain or sheen and keeps the rest.
- [ ] `surface-recipes.json` goes on publishing `fill`, `blur` and `saturation` for the surface, read from
  its layer. Expected: those three are unchanged for every surface.
- [ ] If P-35 is A: the rule that strips a control's glass on Resin goes. A Resin *plane* on a Resin plane
  still loses its own. `materials.md` and its audit say so.
- [ ] What a page could notice: a `position: fixed` child of a panel is now placed by the window, not the
  panel. Search core's own pages for one, and write it in the upgrade note.
- [ ] `glass.html` gets the scene of a button on Resin and on Frost. Expected after Task 6: at most 1.2
  levels on average in every part of the button, in both modes.
- [ ] Look at `showcase.html` and `secondary.html` before and after. Expected: no visible change but the
  controls on Resin. `npm test`, then commit.

### Task 4: The glass's colour

**Files:** `values.json`, `changes-from-3.2.2.json`, `tools/build-tokens.cjs`, `prismata.js`,
`prismata.css`, `tools/check-record.mjs`. Test: `tests/record.test.mjs`.

**Produces:** flat `material.glassBrightness = { light: 1.06, dark: 0.96 }`; the property
`--pr-glass-brightness`.

- [ ] **Failing test:** `resolve({}, 'light')['--pr-glass-brightness'] === '1.06'`, dark `'0.96'`;
  with `reduced: true`, `'1'` in both.
- [ ] Run `node --test tests/record.test.mjs`. Expected: FAIL, undefined.
- [ ] Add `primitive.material.glassBrightness.light` and `.dark`, with a description that says what Sketch
  means by it: *adds (value − 1) / 2 to each channel*. List the change under B-4.
- [ ] In `prismata.css`, each of the nine rules that blurs Frost or Resin, with its `-webkit-` twin, ends
  its filter with `contrast(calc(1 / var(--pr-glass-brightness))) brightness(var(--pr-glass-brightness))`.
  Order matters: contrast first, or white turns grey. The two that leave out saturation (the native
  checkbox and radio, and `.pr-choice`) gain it: the record has one Resin.
- [ ] `check-record.mjs` compares brightness for Frost and Resin, and drops it from `NOT_CARRIED`.
- [ ] `validate-tokens.cjs`: each RGB-corner composite behind Resin is also measured with the added light.
  A trial of 864 cases found none lower than without it. Expected: PASS, seven named exceptions as before.
- [ ] `npm test`, then commit.

### Task 5: The bend, as one pure function

**Files:** `packages/npm/assets/core/fidelity.js`, `fidelity.d.ts`, `values.json`. Test: `tests/bend.test.mjs`.

**Produces:**

```ts
type Glass = 'resin' | 'frost';
interface Shape { width: number; height: number; radius: number; material: Glass }
const BEND: Readonly<Record<Glass, readonly { shortSide: number; strength: number; band: number; falloff: number; softness: number }[]>>;
function bendAt(x: number, y: number, shape: Shape): { dx: number; dy: number };        // points; where the pixel is taken from, minus where it is drawn
function bendMap(shape: Shape): { width: number; height: number; reach: number; data: Uint8ClampedArray }; // red and green, 128 is no move
```

The field, as measured: **direction** toward the centre in shape units, `(0.5 − x/w, 0.5 − y/h)`
normalised. **Size** `strength · (1 − depth/band)^falloff`, zero past the band. **Depth** is read from
the shape blurred by `softness`, which makes corners stronger, about 1.3 times at most. Each row is a fit
at one short side, with straight lines between rows:

| Short side | Resin: strength, band, falloff, softness | Frost: the same |
|---|---|---|
| 24 | 27, 3.25, 2.5, 0 | to measure |
| 32 | 26, 3.75, 2.5, 0 | to measure |
| 44 | 23, 4.75, 2.25, 0 | 35.5, 7.75, 2.5, 4 |
| 56 | 22.5, 6.25, 2.5, 0 | to measure |
| 72 | 21, 7.5, 2.25, 4 | to measure |
| 96 | 21, 8.25, 2.25, 4 | 32.5, 13.25, 2.25, 7 |
| 300 | 21, 8.5, 2.25, 6 | 33, 13.75, 2.25, 8 |

- [ ] Measure Frost at 24, 32, 56 and 72 in Sketch with the archived calibration plugin, add the profiles
  to the measurement file, and fill the table. Fit every softness to half a point with the archived
  `soft.cjs`.
- [ ] **Failing tests**, each read from the measurement file so that no number is typed twice:
  - at the middle of a side, for every size and both materials, `bendAt` is within 0.7pt of each sample;
  - 300 × 300, radius 26, Resin: on the corner's diagonal at 2.5pt deep the size is 14.7 ± 1; where the
    corner meets the left side, 0.6pt deep, the direction is 40° ± 2° from horizontal;
  - over the corner of each measured shape, both materials, the mean error is at most 1pt;
  - the centre does not move; a point deeper than 30pt does not move;
  - a 1 × 1 shape and a radius larger than half the short side do not throw;
  - `values.json` still gives Resin 0.3 and 0.3, Frost 0.5 and 0.5, the settings `BEND` was measured at.
- [ ] Run `node --test tests/bend.test.mjs`. Expected: FAIL, `bendAt` is not a function.
- [ ] Implement both. `bendMap` fills everything with 128 and works out only the band. Budget: the 23
  surfaces of `bench.html` in under 40ms on the M2 Pro.
- [ ] Add `primitive.material.resinDistortion`, `resinDepth`, `frostDistortion`, `frostDepth` under R-1 and
  R-2. `check-record.mjs` compares them and drops refraction from `NOT_CARRIED`.
- [ ] Remove `LENS` and `lensMap`. `surface-recipes.json` publishes `BEND` and the field's words as
  `bend`, for Metal, AGSL and WGSL. The two contract tests that named the old lens test the new one.
- [ ] `npm test`, then commit.

### Task 6: Drawing the bend

**Files:** `fidelity.js`, `prismata.css`, `prismata-fidelity.css`. Tests: `tests/core-contracts.cjs`,
`tests/fidelity/glass.html` and `glass.mjs`.

**Consumes:** `bendMap`, `--pr-glass-brightness`. **Produces:** `enhance(scope)` draws the bend in every
tier but `lite`; `bendSupported(): boolean`; the attribute `data-pr-bend` and the property `--pr-bend`.

- [ ] The filter, in order: the material's own blur; an opaque copy (Chromium hands over a partly clear
  edge, and without this the sharp page shows through); `feDisplacementMap` with `scale = 2 · reach`; one
  `feColorMatrix` that saturates with the weights 0.299, 0.587, 0.114 and adds `(brightness − 1) / 2`.
- [ ] `prismata.css` gets the one rule that uses it, so a product needs no extra stylesheet:
  `backdrop-filter: var(--pr-bend)`, on a control itself and on a panel's `::before`. The opaque setting,
  reduced transparency and forced colours come after it.
- [ ] Surfaces: today's Resin list, and `.pr-frost, .pr-acrylic`. Only a surface that has a backdrop
  filter as rendered, so Resin inside Resin never bends twice.
- [ ] Only surfaces on screen, plus 200px around it (`IntersectionObserver`). One filter is shared by
  every surface of the same size, radius, material and mode. A size change makes the new one before it
  replaces the old.
- [ ] `full` adds its two extras and nothing else: red, green and blue moved by 1, 1.06 and 1.12 times the
  bend, and the highlight that follows the pointer. `lite` never bends.
- [ ] Contract tests: the filter's stages and their order; no `data-pr-bend` under each of the three
  accessibility settings; `full` without the extras equals `baseline`.
- [ ] `glass.mjs` draws the seven shapes of the measurement over its two scenes and compares them with
  Sketch's export, which is added beside it as two PNGs. The first button sits 7pt lower than in the
  measurement, so that no line of the scene runs along its edge. Expected in Chromium: at most 1.3 levels
  of 255 on average in the outer 10pt, and 0.7 inside.
- [ ] `node tools/bench-fidelity.mjs --tiers baseline,full,lite --gpu metal` and `--gpu swiftshader`, and a
  page of 400 surfaces. Expected: 60 frames a second on Metal; on SwiftShader at most 15% slower than
  without the bend. If either misses, make it cheaper before making it less, and report.
- [ ] `npm test`, then commit.

### Task 7: The five overlays and their setting

**Files:** `values.json`, `prismata.js`, `prismata.css`, `core/state.js`, `state.d.ts`, and everything that
names the retired values: `build-tokens.cjs` (`MATERIAL_ROLES`), `validate-tokens.cjs` (28px, 165%, 88%
and the fallback), `validate-docs.cjs`, `build-reference.cjs`, `core-contracts.cjs` (the opaque overlay),
`prismata-fidelity.css` (the `lite` rule), `check-record.mjs`. Test: `tests/overlays.test.mjs`.

**Consumes:** Task 1's `seed.overlays`, Task 3's layers. **Produces:**

```ts
type Overlay = 'glimmer' | 'reverie' | 'oasis' | 'aura' | 'sky';
function overlayFor(overlay: string | undefined, panel?: 'frost' | string): Overlay; // unknown → glimmer; reverie with a frost panel → glimmer
```

Attribute `data-prismata-overlay`. The layer's class stays `.pr-mirage`. Properties
`--pr-overlay-<name>` and `--pr-overlay-<name>-accessible`. The existing `--pr-overlay-max-width`,
`-arrow-*` and `-tooltip-*` belong to popovers and tooltips, and keep their names.

| Overlay | Glass | Paint, top first | Opacity |
|---|---|---|---|
| Glimmer | Resin's | `resin-fill`; half of `mirage-fill` | 1 |
| Reverie | Frost's | Frost's grain; `frost-fill` | 1 |
| Oasis | none | `haze-fill` | 0.85 |
| Aura | none | `stone-fill` | 1 |
| Sky | none | Plastic's atmosphere over `canvas` | 0.88 |

- [ ] **Failing tests:** `overlayFor` for all five, `undefined`, `'nonsense'`, and `('reverie', 'frost')`;
  `normalize({ overlay: 'nonsense' }).overlay === 'glimmer'`; for every palette and mode, the resolved
  paints equal what `seed.json` gives; each accessible paint is the overlay's fills over the canvas at
  0.88, and `reduced: true` resolves every overlay to it.
- [ ] Run `node --test tests/overlays.test.mjs`. Expected: FAIL, `overlayFor` is not a function.
- [ ] `values.json`: `semantic.overlay.<name>` with `base`, `fill`, `dim` and `opacity`,
  `semantic.overlay.accessible.opacity`, and `semantic.default.overlay = "glimmer"` (R-17, R-20, R-60).
  Remove `mirageBlur`, `mirageSaturation`, `mirageBrightness` and `mirageFallbackOpacity` (R-17).
  `mirageColor` and `mirageOpacity` stay, for `mirage-fill`. `seed.json` still holds
  `mirage-fallback-fill`, because it records core 3.2.2: `check-record.mjs` names that one role as
  retired, with R-60, and 16 fewer values are compared.
- [ ] The setting is inherited and the paint is put together at the overlay, so an inner palette recolours
  it. Each name has a switch, `--pr-overlay-is-<name>`: empty is on, `initial` is off. `:root` and any
  unknown word switch Glimmer on. The overlay reads them in one chain:
  `background: var(--_reverie, var(--_oasis, var(--_aura, var(--_sky, var(--_glimmer)))))`, where
  `--_oasis: var(--pr-overlay-is-oasis) var(--pr-overlay-oasis)`, and the same for its filter. A trial
  passed in Chromium and WebKit for all seven cases, native dialogs included.
- [ ] An overlay that holds a Frost panel (`.pr-mirage:has(> .pr-frost)`, `dialog.pr-frost::backdrop`)
  reads the chain without Reverie, so it falls to Glimmer (R-21).
- [ ] Oasis's 0.85 goes into its fill's alpha (0.8 × 0.85 = 0.68), which is the same pixels.
- [ ] Sky: the rule that makes Plastic's atmosphere picture also names `.pr-mirage` and
  `.pr-dialog::backdrop`, for each atmosphere style. Its 0.88 is `filter: opacity(.88)` on `::backdrop`
  and the opacity of `.pr-mirage::before`, never the overlay's own `opacity`, which would fade what it
  holds and which motion animates.
- [ ] Accessible variants: reduced transparency and the opaque setting use every `-accessible` paint with
  no filter. No backdrop filter, and `lite`, use Glimmer's and Reverie's. Forced colours use `Canvas` at
  0.88.
- [ ] `exportCSS({ overlay })` switches the chosen overlay on at `:root`.
- [ ] `check-record.mjs` compares all five, per palette and mode. `NOT_CARRIED` is now empty, and a test
  says so.
- [ ] `npm test`, then commit.

### Task 8: Overlays that bend

**Files:** `fidelity.js`, `prismata.css`, `tests/fidelity/overlays.html`, `glass.mjs`.

- [ ] Glimmer bends as Resin and Reverie as Frost. The script reads the chosen name from
  `--pr-overlay-name`, which each scope sets beside its switches.
- [ ] `.pr-mirage` over a region bends at its own edge and radius.
- [ ] An open native dialog's `::backdrop` bends at the window's edge (27B): the script sets
  `--pr-overlay-bend` on the dialog, sized to the window, and the backdrop uses it. It is made when the
  dialog opens, made again when the window is resized, and removed when it closes.
- [ ] Measure with something moving behind it, at double resolution, in windows of 1440 × 900 and 2560 ×
  1440. Today's figures are 60 and about 50 frames a second. Try limiting each filter stage to the four
  edge strips (`x`, `y`, `width`, `height` on the primitives). Keep it only if the pixels are the same.
  Expected: 60 in both, or the measured figure written into the design's first table.
- [ ] `overlays.html` shows the five overlays over the app scene, in both modes, as drawn and as their
  accessible variants. Compare with `baseline/exports/review/overlays/` and Task 1's boards: mean
  difference outside text at most 2 levels.
- [ ] `npm test`, then commit.

### Task 9: Raised and dipped Haze and Stone

**Files:** `values.json`, `prismata.js`, `prismata.css`, `check-record.mjs`. Test: `tests/record.test.mjs`.

**Produces:** flat `elevation.raised` and `elevation.dipped`; `--pr-shadow-raised`, `--pr-shadow-dipped`;
the classes `.raised` and `.dipped` on `.pr-haze` and `.pr-stone`.

- [ ] A resting layer gains an optional `x`, and the inks `contact` and `cast` an optional `strength`
  that multiplies their alpha. **Failing test:** the four existing levels resolve exactly as before, and
  raised and dipped equal the record in every palette and mode.
- [ ] Raised, light: content's two shadows with y × 1.25, blur × 1.15, alpha × 1.9, then
  `hazeRaised.add.light`. Dark: the same from dark Content without its inner line, alpha × 0.5, then
  `hazeRaised.add.dark` with the rim from `darkRaised.rim` (R-38). Dipped: `dipped.recipe`, inner layers
  only. `values.json` states outer layers at 100% elevation, so the record's are divided by 1.25.
- [ ] `.pr-haze.raised` no longer borrows the float shadow. `.dipped` has no outer shadow. Under the
  opaque setting both keep their shadows; in forced colours both have a border and no shadow.
- [ ] `npm test`, then commit.

### Task 10: Frames, the dialog and the command palette

**Files:** `prismata.css`, `surfaces.json`, `catalogue/02-navigation.json`, `catalogue/07-overlays.json`,
`prismata.js`. Test: `tests/core-contracts.cjs`.

- [ ] `.pr-frost-haze`: a Frost frame with raised Haze 8pt inside (R-9, R-10), with the paddings of
  `.pr-resin-haze`, and `.count` for its small form. `.pr-resin-haze` is for interactive elements, and
  `components.md` says which to use.
- [ ] `--pr-dialog-rim`: Resin's rim in light mode, white at 0.4 in dark (R-53). `check-record.mjs`
  compares it.
- [ ] `.pr-dialog` becomes Resin: fill, glass, float shadow, radius 34, padding 16. A new part,
  `.pr-dialog-reading`, is its Haze surface (radius 18), and what follows it, the actions, sits on the
  Resin 16pt below. A dialog without that part gets one Haze pad 16pt inside, so a dialog written for
  3.x stays readable. `.pr-dialog-body` scrolls inside the reading part.
- [ ] **Contract tests:** the dialog's recipe in all four fallbacks is an opaque surface with the outline;
  its Haze has no outer shadow; a dialog with and without the reading part both keep their text on Haze.
- [ ] The catalogue's Dialog and Command palette say Resin frame, Haze reading surface, over the
  product's overlay; the palette's highlighted row is raised Haze and its search is a dipped well.
- [ ] Compare a dialog over each overlay, in dark mode and all eight palettes, with
  `baseline/tools/check-dialog-rim.mjs`'s method on a browser screenshot. Expected: 3:1 at every point.
- [ ] `npm test`, then commit.

### Task 11: What may sit on what

**Files:** `surfaces.json`, `tools/validate-stacking.cjs`, `tools/unframed.json`. Test:
`tests/overlays.test.mjs`.

- [ ] `surfaces.json` gains `stacking`: `allowed`, `conditional`, `never` and `framing`. A test holds it
  equal to `seed.hierarchy`.
- [ ] `validate-stacking.cjs` fails on a catalogue entry that wears Haze or Stone with no Resin or Frost,
  unless `unframed.json` names it with its stage (6), or with why it is only a fill or a track. A name
  that is no longer needed fails too. Start from the 67 entries counted on 13 December.
- [ ] The surface `mirage` keeps its id and is named "Overlay". It has no material of its own.
- [ ] Plant one unframed entry and one stale name. Expected: both refused. `npm test`, then commit.

### Task 12: Documents and words

- [ ] `tests/words.test.mjs`: in `packages/npm/docs`, the READMEs, `surfaces.json`, the catalogue and
  `libraries/*.md`, the word "Mirage" appears only in a sentence that also says "family", or inside a
  code span. **Failing first:** about 100 lines.
- [ ] `materials.md`: "Mirage: modal separation" becomes "Overlays", with the five, the setting, the
  accessible variants and the rule for Frost panels; the glass, with what the bend is and where it is
  drawn; raised, dipped and the elevation guide; which material may sit on which; framing. Remove "does
  not claim physical refraction".
- [ ] `components.md`, `accessibility.md`, `adoption.md`, `catalogue.md`, `libraries/CONTRACT.md` and
  `CHANGELOG.md` follow. `full` is described as outside the approved look (26B). An upgrade note says what
  a 3.x dialog, `.pr-haze.raised` and `data-pr-lens` become.
- [ ] `npm test`, then commit.

### Task 13: Check it where it ships, and stop

- [ ] Safari: Meridian opens `archive/2026-12-materials-measurement/can-it-bend.html`, or allows the
  check. Firefox: run it outside Playwright. If either draws the test, add it to `bendSupported()` and
  repeat Task 6's comparison there.
- [ ] A phone, with Meridian's Pixel attached: the comparison, and the bench over the cable. If the bend
  holds less than 90% of the speed without it, report before choosing.
- [ ] `tests/fidelity/a11y.mjs`: reduced transparency, the opaque setting and forced colours are the same
  pixels in every tier.
- [ ] Look at `showcase.html`, `secondary.html`, `glass.html` and `overlays.html`, light and dark, all
  eight palettes, beside the Sketch exports. Update the design's first table with the final sizes.
- [ ] `npm pack` before and after: name every file that changed, and why.
- [ ] Open the pull request into `next`. Stop for Meridian's merge.

### Task 14: Code names (only if P-34 is A; done before Task 13)

- [ ] New names, with the old ones still working and marked as old in the type files: the class
  `.pr-overlay`, the token `overlay-dim`, the motion names `overlay` and `overlay-out`, the surface id
  `overlay`, and the shader `overlay-flow`.
- [ ] A contract test proves that each old name still gives the same result. `npm test`, then commit.

## Claude's calls: override any

1. Task 1 is its own pull request into `main`, because the record and the documents live there.
2. Tasks 3 to 6 go on while Meridian looks at Task 1's boards.
3. The limits in Tasks 3, 6 and 8 (1.3, 1.2, 0.7 and 2 levels) are for this work only. The tolerance for web
   conformance stays Meridian's ruling at stage 7 (6A).
4. A dialog without the new reading part gets one Haze pad, so that a 3.x product does not lose its text.
5. The native checkbox and radio, and `.pr-choice`, gain Resin's saturation, which core left out.
6. Task 3 was not in the approved design. It is here because the baseline cannot be matched without it.

## Not in this plan

States and the old resting shadows of fields, checkboxes, radios, sliders and choices (stage 3); the
movement of overlays (4); the field rim and spacing (5); the 67 unframed entries (6); React, the website,
and Rust's own overlay names (7, and their plans).
