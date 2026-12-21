# 4. How to prove a change is done

A change is done when the platform's output matches **the record** and **the baseline's
images**, not when it looks right in one browser. This page lists the tools that exist
today, what each proves, and the acceptance test for each change in
[changes](01-changes.md).

## 1. The order of authority

1. **The Sketch documents** (the `Prismata Baseline/` folder, ten documents): what Meridian
   reviews and rules on. `tools/check.mjs` reads the whole folder as one baseline.
2. **The record** (`record/seed.json`): every value, written by
   `tools/seed-record.mjs` from core's values plus Meridian's rulings in
   `record/refinements.json`. Never edit `seed.json` by hand: add or change a refinement
   and re-run the script.
3. **The review images** (`exports/review/`): what each sheet looked like when ruled.

If the code disagrees with the record, the code is wrong. If the record disagrees with
the Sketch file, `tools/check.mjs` fails, and the file is rebuilt from the record before
anything else happens.

## 2. The tools

| Tool | What it proves | Run |
|---|---|---|
| `tools/check.mjs` | The Sketch file matches the record: swatches, material styles, type, and every button state (shadows per mode, the convex fill, the bulge layer, sheen opacity, offset and pad). It checks the skeleton's 70 shapes (fill, and the glint's colours and position in every frame), and works out all 40 loading-transition frames from the record and checks them. It checks that every animation board is on the **Motion Studies** page, in light and dark, and that the still-frame comparisons draw an arc only on the partial-arc side and a centred segment only on the partial-segment side. On the Overlays page it checks each overlay-picking cell's backdrop against the overlay the record names. It fails if any style or layer carries the scrapped darkened Mirage recipe, and checks that every Study board ends on the default overlay. It checks the button in every palette on the all-palettes sheets (240 buttons), and that each overlay board names its overlay in a Frost frame with the Stone plate inside (R-23), plus the 10 accessible overlay boards at 0.88 opacity (R-60). It checks each dialog's rim over an overlay against `darkRim` (R-26), the raised and dipped Haze and Stone styles (R-27), and the elevation guide's six levels, each specimen and ground in its material's style. For batch 1 it checks that every catalogue state (1,008 in core 3.2.2) maps to a family and every signal state to an ink (R-28), and every cell of the states sheet: the shell's button state, Stone in the chip's Resin frame, the field's dipped well, the row's material per family, lift level with the record's opaque surface colour and float shadow, held with its ring, focus with its ring, quiet at the disabled opacity. For batch 2 it checks every cell of the Actions page (every action component in every state core names): R-31's tint on selected-kin, the R-30 pair on signal states, the focus ring, the pressed recipe on dipped, the disabled opacity on quiet. Every cell of the Inputs page (52 components, 258 states, both modes) and of the All palettes page (1,224 cells, each against its own palette) is checked by value: R-31's tint (role and alpha, on dipped selected-kin), the confirmed dipped recipe's inner shadow, the hover face, the focus ring's colour and width, the disabled opacity, the ring's size, the R-30 inks; the dipped well at rest on fields and choices (9A; flat for read-only, B2-1); every Haze and Stone inside Resin or raised on a Frost frame, never on Plastic (R-9, R-10); core's sizes (`record.inputGeometry`); the mark on the tint at 3:1 and signal ink on the ground at 4.5:1 in every palette. Every Controls and Forms motion frame (16 recipes) is worked out from its keyframe: scale about the centre, travel, turn, fade, the iris, the lean. It checks that every dark Content shade is darker than the surface (R-29). `SEED=<path>` checks against another seed, for planted tests. It exits non-zero on any mismatch. | `node tools/check.mjs` |
| `tools/measure-overlay-contrast.cjs` | The dialog edge's luminance contrast against each overlay (`glimmer`, `reverie`, `oasis`, `aura`, `sky`), per side, from an export (R-22). Luminance only. | `node tools/measure-overlay-contrast.cjs exports/vN [out.json] --min-dark 3` (exits 1 if a dark rim is under 3:1, R-26) |
| `tools/read-depth.mjs` | Dark mode reads like light mode: for every variant, hover lifts the top against the bottom and pressed sinks it, in both modes, with comparable strength (L\* on the ring and pad, C\* for the tint). `--bands` reports absolute darkening at the shaded edge. | `node tools/read-depth.mjs exports/<dir> 2 --bands` |
| `tools/export-css-reference.mjs` | Writes the resolved button states per palette and mode as CSS, plus the loading motion as JSON. Use them as expected values in web tests. | `node tools/export-css-reference.mjs` |
| `tools/seed-record.mjs` | Regenerates the record from the refinements and core 3.2.2, which is frozen in `record/core-3.2.2/` because core's own values follow the record from 4.0. Re-run it after any refinement changes, then run `check.mjs`. | `node tools/seed-record.mjs` |
| `tools/build-stamp.mjs` | Every document of the folder was built by the current builder from the current record, and is the file that build wrote. The folder is built one document at a time, so a change reaches only the documents rebuilt after it; `check.mjs` fails any other (8 December: a document not rebuilt since R-53 still had the old rim; it passed the pixel check at 3:1, and no check compared its value with the record). | `node tools/build-stamp.mjs` (`build-folder.sh` writes the stamps) |
| `tools/state-map.mjs` | Writes `record/state-map.md` from the seed: every catalogue state by family, with its components; contested states marked ⚑. Re-run after `seed-record.mjs`. | `node tools/state-map.mjs` |
| `tools/extract-record.mjs` | Reads the ten documents with Node alone (P-53 A), through each archive's central directory, checking every entry's size and CRC-32, and confirms each document is the file its build stamp names. `check.mjs` reads the documents through it. | `node tools/extract-record.mjs` |
| `tools/check.mjs --json-only` | Every comparison `check.mjs` makes between the documents' JSON and the record, on a machine without Sketch. It leaves out only the two checks that read Sketch's exported pixels (R-53's dialog rim, R-52's atmosphere depth) and names them in its output. Linux CI runs it through `npm test`. | `node tools/check.mjs --json-only` |
| `tools/export-reference.mjs` | Exports the conformance reference pictures (`record/reference/`, P-54 A; the set is `tools/reference-set.mjs`) from copies of the documents and writes their SHA-256 manifest (`record/reference-hashes.json`). Sketch's export is deterministic, so `--check` re-exports and fails if a picture no longer matches. Needs Sketch. | `node tools/export-reference.mjs [--check]` |
| `tools/verify-hashes.mjs` | The committed reference pictures match their manifest: none missing, damaged or unlisted. The documents they came from are unchanged since the export (the manifest records each one's SHA-256), and the set read from the documents gives exactly the manifest's pictures. Node alone; Linux CI runs it through `npm test`. | `node tools/verify-hashes.mjs` |

Every check in `check.mjs` was tested by planting errors and confirming it catches them.
Keep that habit: a new check is not trusted until it has failed on purpose.

**How long they take.** `check.mjs` on the folder takes about four minutes on a 16 GB Mac.
Node's own work is a few seconds; the rest is Sketch exporting every dark board that holds a
dialog, whole and at 2x (36 boards, about 930 megapixels, up to 10 GB of memory), for the
rim's pixel check. Meridian kept that method as ruled (R-53; R-57, 5B). Six planted-fault
tools (`plant-batch3`, `plant-batch3-motion`, `plant-batch4`, `plant-dark-edge`,
`plant-neumorphic-study`, `plant-r44`) run the whole check once per planted fault (up to 26
times), so one of them takes from half an hour to more than an hour: run them one at a time,
each to its own output file, and never queued in front of a result someone is waiting for.
`plant-atmosphere` (about three minutes), `plant-ruled-motion` and `plant-spacing` (under a
minute each) run their own check inside the tool. `plant-batch3-motion` and
`plant-proposals` stop with an error since their study boards were retired;
`plant-neumorphic-study` and `plant-dark-edge` have not been run since.

**With Sketch and without it (Stage 8).** Linux CI has no Sketch. Through `npm test` it reads
the documents with Node, compares them with the record (`check.mjs --json-only`) and checks the
reference pictures against their manifest. What only Sketch can do stays on a Mac: the two pixel
checks inside `check.mjs` (run it without `--json-only`) and `export-reference.mjs --check`. When
Meridian changes the baseline and the documents are rebuilt, run both on a Mac, then re-export the
reference pictures and commit them with the documents.

## 3. Acceptance per change

| Change | Done when |
|---|---|
| Resin blur σ6 | Core's token and CSS give 6, and the record's `--pr-resin-blur` equals core's value when the record is regenerated. |
| Refraction, brightness, specular | The platform renders Resin and Frost over the conformance scenes, and a side-by-side with the baseline export is within the ruled tolerance (§4). Until a tolerance is ruled, Meridian reviews the side-by-side. |
| Material hierarchy and raised Haze | Each allowed pair renders as in `exports/review/combinations-*` and `hierarchy-*`. Raised Haze's shadow list equals `record.hazeRaised` resolved for each palette and mode. |
| Framing (R-9) | No Haze or Stone sits directly on a Frost pane that is nested on Resin. Each interactive element there is framed in Resin (Stone inside) and each static one in Frost (Haze inside), as on `exports/review/nesting/frost-on-resin-*`. No Haze or Stone sits on Plastic anywhere. The docs hero chip matches `exports/review/examples/docs-hero-chip-*`. `check.mjs` checks the baseline's boards. |
| Overlays (Mirage family) | Each of the five overlays renders over the same scene as `exports/review/overlays/mirage-<overlay>-*` (`glimmer`, `reverie`, `oasis`, `aura`, `sky`), and its values equal the record's; without blur or with reduced transparency each matches its `Overlay / <name> / accessible / Prism / <Mode>` board at 0.88 over canvas (R-60). Nothing renders core's darkened recipe (R-17). A product that sets nothing gets Glimmer on every overlay. A product can set its default overlay once and every overlay uses it; a single dialog, drawer or region can pick another without changing the rest (R-14). The Study boards end on Glimmer, as on `exports/review/study-mirage-default-prism-*`. |
| Button hover, pressed, loading | For every palette and mode, the computed `box-shadow`, offset, sheen opacity, pad inset, convex fill and bulge layer equal `handoff/reference/<palette>.css`. Then `read-depth.mjs` on the platform's own screenshots reports the same signs as on the baseline's. |
| Entering and leaving loading | Sampled at the storyboard's frame times (enter 0, 80, 160, 240, 340ms; exit 0, 80, 160, 240, 380ms), ring opacity, width, offset and sheen equal the record's values. Shadows are compared at 0ms and at the end. |
| Loading motion | The ring's period is 1200ms (`motion.flow`) and linear. Under reduced motion it is still and shows its partial arc at the rest rotation, and so does every other loader ring (R-12). An indeterminate bar under reduced motion shows one segment, 40% of the track wide, centred, touching neither end, as on `exports/review/bar-still-frame-prism-*` (R-13), as on `exports/review/loading-still-frame-prism-*`. There is no glint on the button. |
| Skeleton | Each shape's fill is `surface-alt`. At 150, 450, 750 and 1050ms into a cycle, the glint's band sits where `record.skeleton` puts it across the whole group (one band, not one per shape). Under reduced motion there is no glint. |
| Rules and documents ([rules](03-rules-and-documents.md)) | `validate-motion.cjs` passes with the loading recipes. The documents say what the page lists, and each changelog entry names its ruling. |

**Screenshots on the web:** use the browser's computed style for values. Use screenshots
only for `read-depth.mjs` and side-by-sides. Values are exact; images are judged within
tolerance.

## 4. Tolerances (B-7)

Meridian ruled that we propose tolerances from measurements and Meridian rules on them.
None has been ruled yet. What is known so far:

- `read-depth.mjs` noise between two exports of the same file is under 1 L\* in light
  mode and under 1.5 L\* in dark. A difference smaller than that is not a difference.
- On the baseline itself, 24 of 30 depth readings agree within the 0.5–2× band. The six
  that do not are logged in `exports/review/depth-reading.txt`. Meridian judged the
  result by eye ("Yes, that's it"). A platform should reproduce the baseline's readings,
  not beat them.
- Across all eight palettes (`tools/read-depth-palettes.mjs`), 133 of 160 readings fall within
  the band; the 27 that do not are ruled as drawn (R-51, 1a) and listed in
  `exports/review/depth-reading-palettes.txt`. The tool exits 1 on the baseline itself: compare a
  platform's readings with that file, not with the tool's exit code.
- Refraction was measured on 13 December 2026 (`record/measurements/2026-12-13-glass-refraction.json`); see [mechanisms §1](02-mechanisms.md#1-refraction).

The first platform to reach conformance (M5 for the web) proposes per-quality numbers
from its own side-by-sides, and Meridian rules on them. They then apply to every library.
