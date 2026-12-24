---
name: prismata-sketch-baseline
description: Use when building, extending, refining, checking or exporting Prismata's Sketch baseline (the folder baseline/Prismata Baseline/ in core's repository: ten documents), when Meridian reviews or comments on the baseline, when a Prismata material, palette, type style, surface or component must be drawn in Sketch by script, or when anything in Sketch is to be compared with Prismata's specification.
---

# Prismata's Sketch baseline

Meridian ruled (3 December 2026, approach A) that **Prismata's baseline is designed in
Sketch and every library — the web included — matches it**. Meridian approved the
baseline on 8 December 2026 (R-58), and it has been the authority since. The 17 September
browser screenshots and every Prismata 3 picture are history: never use one as a
reference. The proposal is `proposals/2026-12-03-baseline-outside-the-web.md` in core's
repository.

## What a value is checked against

| You want to know | Compare with | Never with |
|---|---|---|
| Is a colour, blur, saturation, size, leading or tracking right? | `record/seed.json`, using `node tools/check.mjs` | A Chromium screenshot of the CSS |
| Is a composition right (layout, layering, what sits on what)? | Every board at 0.5× in `record/boards/<document>/` (hashed in `record/boards-hashes.json`), the 2× conformance pictures in `record/reference/` (hashed in `record/reference-hashes.json`), and the ten committed documents in `Prismata Baseline/` | A Prismata 3 screenshot, or your memory of the web page |
| Does it look right? | Meridian's review, recorded in `baseline/REVIEW.md` | Your own approval |

Reference pictures come only from the baseline. The conformance set is committed; the boards are in a GitHub
release, so fetch them first with `node baseline/tools/boards-archive.mjs fetch`. `record/boards/`
holds every board of the ten documents at 0.5× (`tools/export-boards.mjs`); `record/reference/`
holds the conformance set (overlays, the material scenes, the docs hero chip and the motion
still frames) at 2× (`tools/export-reference.mjs`). Both export from a copy of each document,
never by rebuilding it (R-64), and `tools/verify-hashes.mjs` holds them to their manifests.

**Chromium's render of `prismata.css` is the web *implementation*.** It is one library
that must match this baseline. Using it as the target re-creates the inverted
relationship this work exists to remove. When you are tempted to measure Sketch against
Chromium, measure it against the record instead.

## Files

All paths are under `~/Development/prismata/core/baseline/`:

| Path | What it is |
|---|---|
| `record/refinements.json` | **Hand-edited.** Meridian's refinements: values that depart from core (R-1: Resin σ 6 and refraction on Resin and Frost), each with Meridian's words, the date and the core value replaced. `seed-record.mjs` layers it over core's values. Add an entry here when Meridian directs a change, never in `build.js`. An entry with `"scope": "record"` sets a record-wide value (e.g. `control.states.hover`); otherwise it applies to every palette and mode, and `{light, dark}` values split by mode. When Meridian confirms an entry, set `status` to `confirmed` with their words. Spec'd elevations (button states, `hazeRaised`) start from a record elevation, keep/scale its layers (`alphaScale` may be `{light, dark}`) and add layers in palette roles. `add`, `convex` and `face` may be one list with per-mode alphas or `{light: …, dark: …}`, each mode its own recipe; a layer's colour may be a role with `toward` (`black`/`white`) and `amount`. The builder's `stateElevation()`/`addedLayers()` and the check's `expectedElevation()`/`expectedAdded()` derive them independently. |
| `record/seed.json` | Values from core's own resolver, for every palette × mode, in neutral units. **Generated** by `node tools/seed-record.mjs`; never edit it. CSS-only values (Resin sheen, inner light, atmosphere geometry, grain) are transcribed in the tool, with their source cited. |
| `PrismataBaseline.sketchplugin/Contents/Sketch/build.js` | The builder. Every value comes from the record. It adds only layout and the conversions below. |
| `Prismata Baseline/` | The output: ten documents, one per area (the manifest is `DOCS` in `build.js`), each with its own swatches and styles, and a README for the design team. Built one document per run by `zsh tools/build-folder.sh [names…]`; never edited by hand while script-built. The settled studies are not drawn in it (`RETIRED`); the last single file that had them was removed on Meridian's word (R-57, 8 December); their record is `REVIEW.md`. |
| `tools/baseline-file.mjs` | `resolveBaseline()`: every tool reads the folder through it, merged into one document in TMPDIR, or a single `.sketch` if given one. |
| `tools/check.mjs` | Reads the `.sketch` file's JSON (no Sketch needed) and checks swatches, material styles (Glass included), text styles, the **Haze over Resin** scenes and the **button states** against the record, plus fill lint. It also checks the loading transitions, the skeleton, the nesting and framing boards, the docs hero chip, and that every animation board is on the Motion Studies page. **Anything else** is checked only by the exports and Meridian, unless you add a check. When you add a scene or component, add a function to `check.mjs` modelled on `sceneHazeOverResin()`: find the frames by name, then assert each layer's fills, blurs, shadows, geometry and type against the record. Plant a wrong value once to see it fail. |
| `tools/raster-grain.cjs` | Rasterises core's `grain.svg` to `assets/grain.png` for Frost. |
| `exports/` | PNG exports for review. |
| `REVIEW.md` | Meridian's feedback, verbatim and dated, and what changed in response. |

## Workflow

```bash
cd ~/Development/prismata/core/baseline
node tools/seed-record.mjs                       # after any core change; from a copy elsewhere: node tools/seed-record.mjs <path to core's repository>
zsh tools/build-folder.sh                        # every document (or name some: "02 Guides"); prints "<doc>: ok" per document
node tools/check.mjs                             # reads the folder; must say "baseline matches the record"; if temp writes are refused, run with TMPDIR=<your scratchpad>
for f in "Prismata Baseline"/*.sketch; do /Applications/Sketch.app/Contents/MacOS/sketchtool export artboards "$f" --output=exports/vN --formats=png --scales=0.5; done
```

Then **look at the exports** (Read the PNGs), in light **and** dark, before you report
anything. A passing check does not show composition defects. One white-fill defect only
appeared in dark mode.

To add something, add a function to `build.js` that reads the record. If the value is
not in the record, add it to `tools/seed-record.mjs` with its source cited, regenerate,
then use it.

| Kind of value | Where it lives |
|---|---|
| Colours, materials, shadows, type, radii, spacing | `record/seed.json`, from core's resolver |
| A component's design (the button's height, padding, light layers, states) | The record (`control`, …), transcribed in `seed-record.mjs` with its CSS source cited |
| A study's composition (widths, padding, gaps, copy) | The record (`studies.<name>`), measured from the preview's study CSS, source cited |
| How the review sheet is laid out (where frames sit, column widths, sheet captions, margins) | `build.js`, named as layout in a comment |

If a number changes what the design looks like, it belongs in the record. The preview's study
CSS and `prismata.css` are sources **for `seed-record.mjs` only**, cited there; `build.js`
reads the record and nothing else.

## Conversions (measured in Sketch 2026.3.1)

| Quantity | Record | Sketch |
|---|---|---|
| Layer, Background or Glass blur | Gaussian σ (pt) | `radius = σ` (measured: radius 20 gives σ 19–20.4) |
| Drop shadow | CSS blur `b` (= 2σ) | `blur = (b/2) / 0.435` (Sketch's σ ≈ 0.435 × blur, measured at blur 4–60). `shadowStyle()` does this. |
| Inner shadow | CSS blur `b` | **Passed through unchanged** by `shadowStyle()`. Not measured yet; the inner shadows in use are 1–2pt, where the difference is invisible. Measure before using a large one. |
| Radial gradient ellipse | radii as fractions of the box | `aspectRatio = (ry·h)/(rx·w)`, so it depends on size: restate the fills for each shape size (`plasticFills(p, m, w, h)`) |
| Linear gradient angle | CSS degrees | `linearPoints(deg, w, h)`, also size-dependent (the Resin sheen) |
| Saturation, brightness | multipliers | same numbers |
| Tracking | em | `kerning = em × size` |
| Manrope weight | 400…800 | the variable `Weight` axis; family `Manrope ExtraLight` (core's woff2 decompressed into `~/Library/Fonts/Manrope-Prismata.ttf`, registered in Sketch's process by the builder) |

## Sketch traps (each one cost a build)

- **A failed build leaves the old log.** When the script does not parse, `sketchtool run`
  prints the error and `build-log.json` keeps the previous build's `ok: true`. Read the
  command's own output, and check the log's time is now, before trusting it.
- **No backslash-escaped quotes in strings.** Sketch's script preprocessor rejects
  `'core\'s'` ("Unexpected token") although Node accepts it. In captions, use a
  typographic apostrophe (’).

- **Bare colour in `fills`.** A swatch reference or colour object put straight into
  `fills` is saved as a colour, not a fill, and renders **white**. Always use
  `solid(colourRef(...))`. `check.mjs` lints for this.
- **Shared text styles from plain objects are saved empty.** Style a real `Text` layer,
  then use `SharedStyle.fromStyle({ name, style, document })`.
- **CocoaScript reads `[identifier …` as an Objective-C message.** `SW[swatchName(x)]`
  and `= [a ? b : c]` are SyntaxErrors. Put the key in a variable; use `Array.of(...)`.
- **New frames get a white fill.** Set `frame.style.fills = []`.
- **Rebuilding while the file is open** opens a second window. The builder closes its own
  earlier copy; never close a document you did not create. Close any scratch document
  you opened yourself before you report.
- **Clipping** is a first child shape with `sketchObject.setHasClippingMask(true)`.
- **Symbol masters are not exported** by `export artboards` unless you pass
  `--include-symbols=YES`. Names with ` / ` export into folders **that keep the spaces**:
  `Button / Prism / Light` lands at `Button ` → ` Prism ` → ` Light.png`. Find exports
  with `find exports -path '*Button*Light*'`, never by typing the path.
- **Layer order follows CSS paint order.** Sketch's layer list is bottom-up, so create
  layers in this order, bottom first: (1) the element's background and inset
  `box-shadow`, (2) its `z-index:-1` `::before` (a feathered pad or fill), (3) its text and
  children, (4) its `::after`. Example: the Haze card's inset edge shadow is (1) and its
  feathered 80% fill is (2), so the fill sits above the edge; drawn the other way round,
  the edge showed as a hard line.
- **Fill order inside one layer is reversed.** CSS lists `background` images top first;
  Sketch's `fills` array is bottom first. Reverse them.
- **`.float` can vanish in CocoaScript.** `return T.elevation.float`, or `.float` as a ternary branch, came back undefined while the same expression in a string read fine. Read it as `T.elevation['float']` into a temporary.
- **Scenes, studies and component sheets are artboards** (`export artboards` gets them).
  Only the Materials page holds symbol masters.
- **A build-log warning is a defect.** It names what is missing (usually a text style or
  a record key). Fix the cause and rebuild; never report with warnings.
- **Console output is not returned.** Write JSON to a file (`build-log.json`).
- **Glass settings come from the record** (`materials.<resin|frost>.glass`, via
  `refinements.json`): `glassBlur(T, mat)` in the builder. Specular highlights swamp
  Prismata's authored light, so specular is off. Refraction (distortion, depth) shows
  clearly at low blur (σ 6) and only as edge colour at σ 40; it is invisible at
  value 0. Change Glass values only by a `refinements.json` entry with Meridian's words.

## Review with Meridian

1. Send the relevant exports (both modes) with `SendUserFile`, and say what changed and
   what you are unsure of.
2. Record Meridian's words **verbatim and dated** in `REVIEW.md` before acting on them,
   with what you changed in response.
3. Never call the baseline approved. Only Meridian approves it. The day they do, B-3 takes
   effect (AGENTS.md's visual authority changes), and that change is its own step.

## Common mistakes

| Mistake | Instead |
|---|---|
| Measuring Sketch against Chromium "to verify" | `tools/check.mjs` for values; approved studies for composition |
| Copying values out of `prismata.css` or the theme CSS into the builder | Read `record/seed.json`; add missing values to `seed-record.mjs` |
| Storing shadow blur unchanged "because the token says 30" | The token is CSS blur (2σ); convert with `shadowStyle()` |
| One gradient for every size | Restate size-dependent gradients per shape |
| Reporting after the check passes, without opening the exports | Look at light and dark exports first |
| Fixing what looks off by tuning numbers away from the record | If the record's value looks wrong, tell Meridian: that is a design question, not calibration |
| Proposing a duration, easing, loop or reduced-motion frame from taste | First read `core/docs/motion.md` and `tools/validate-motion.cjs` in core's repository. Name every rule it departs from (period, easing, reduced-motion frame) when you ask Meridian, not after they confirm. |
| Drawing a motion board (frames over time, a storyboard, a timing chart) on the page of its component | Every animation board goes on the **Motion Studies** page (`pageMotionStudies()` in `build.js`), light and dark. Add its name to `MOTION_FAMILIES` in `check.mjs`, or the check will not look for it |
| Writing a ruled change only into the record | Add it to `handoff/` the same day (01 changes, and 02, 03 or 05 where it applies), and re-run `tools/export-css-reference.mjs` if a button state changed |

## Does dark read like light?

`check.mjs` proves the file matches the record, not that a state *looks* the same in both
modes. After changing any state's shading, export at 2x and run
`node tools/read-depth.mjs exports/<dir> 2`. It reads each button's top-minus-bottom
lightness (L*) on the ring and across the pad, and the colour (C*) a state brings to the
ring, against default, and fails when dark and light disagree in sign or differ by more
than 2×. In dark, every palette colour is lighter than the surface: a role used as shade
*lightens* it. Dark shade must be near-black (`canvas` or `decorative` with
`toward: "black"`, `amount` ≥ 0.7) and the colour must ride on the lit side. Run with
`--bands` to see whether the shaded side actually darkens; a good slope can come from the
lit side alone.
