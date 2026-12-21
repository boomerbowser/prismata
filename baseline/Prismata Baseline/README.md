# Prismata Baseline

The Sketch baseline as a folder of documents, one per area, so that each one opens quickly.
Every document is built by the same builder from the same record, and each opens on its own:
it carries its own copy of the colour swatches, text styles and layer styles. To change a
style, change the builder or the record, not one document.

## Before you open a document

- **Sketch.** The documents are written by Sketch 2026.3.1. Open them in that version or a
  later one.
- **The font.** All text is set in Manrope, from the one file `Fonts/Manrope-Prismata.ttf`
  (core's own Manrope; its licence is beside it). Install it first: double-click the file and
  choose Install. In Sketch it shows as the family "Manrope ExtraLight", with the weight set
  on the font's weight axis, not by a named style. Without the file Sketch reports a missing
  font and swaps in another, and every measure of text is then wrong.
- **Arrows and key symbols** (↵, ⌘, ↗ and the like) are not in Manrope. macOS draws them
  from its own fonts (Lucida Grande, Hiragino Sans GB, PingFang SC, Geeza Pro), and code
  samples are in Menlo. These come with macOS; nothing to install.
- **Start with** `01 Foundations` (palettes, type, materials, elevation, nesting, overlays),
  then `02 Guides` (spacing, states, surfaces, colour atmosphere). The other documents draw
  components from those parts.

## The documents

| Document | Pages |
|---|---|
| 01 Foundations | Palettes · Typography (the type scale) · Materials (symbols) · Material studies · Scenes · Elevation · Nesting · Combinations · Overlays |
| 02 Guides | Spacing Guide (the floors and the densities) · States · Surfaces (the 23 surfaces) · Colour atmosphere (every palette at 100, 50 and 15; R-52, R-54) |
| 03 Motion | Motion Studies: loading, skeletons, still frames and the ruled motion boards |
| 04 Actions and inputs | Components (the button sheet) · Actions · Inputs · All palettes: Actions, Inputs |
| 05 Navigation, overlays and feedback | Navigation · Overlay components · Feedback · their all-palettes sheets |
| 06 Data display and typography | Data display · Typography (content components) · their all-palettes sheets |
| 07 Layout and utility | Layout · Utility · their all-palettes sheets |
| 08 Charts | Charts · its all-palettes sheet |
| 09 Media and commerce | Media · Commerce · their all-palettes sheets |
| 10 Blocks and screens | Blocks · Screens · their all-palettes sheets |

Each category's "All palettes" sheet sits in the same document as the category: every
interactive part in each of the eight palettes, at the first state of each family.

Pages are drawn in light and in dark. The eight palettes are Prism, Fuchsia, Ember, Ion,
Harbor, Cobalt, Graphite and Fog; a category's own pages are drawn in Prism, and its "All
palettes" sheet shows all eight.

## What is settled

Every page here was reviewed by Meridian batch by batch, and every batch is approved (the
last on 6 December, R-51). Colour atmosphere and the dark dialog rim were ruled and built
after that (R-52 to R-54). The studies that a ruling settled are not drawn here.

Three boards still show more than the ruled answer, on purpose:
- **Overlays, "Choosing an overlay"** (`01 Foundations`) keeps the three ways of choosing
  that were put to Meridian. The ruled one is marked (R-14). Which overlay sits in which cell
  is an example, not a ruling, and the pairings in the third way are stand-ins.
- **Loading still frame** (`03 Motion`) keeps core's rule beside the ruled one (R-12, R-13),
  for comparison.
- **Glyphs** are layout stand-ins for core's 24px icons (noted on the Actions page).

**The baseline as a whole is approved** (Meridian, 8 December, R-58: "we are specifically
telling you that the baseline is approved"). It is the authority over the website from that
day. Meridian has also given the go-ahead to move it into core; the move itself is a step
of the organisation plan and has not been made yet.

## Not in the folder

- **Movement.** Motion is drawn as frames, which cannot show speed. The ruled motion can be
  seen moving in `../artifact/motion-preview/index.html` (open it in a browser).
- **The studies and before-and-after boards that the rulings have settled.** These are
  today's motion boards (replaced by the ruled ones), the neumorphic motion study (NM-1),
  the motion timing study (M-6), the dark edge, dark raised and dark proposals studies (DK-1
  to DK-3), and the spacing "today and the floor" board. Their record is in `../REVIEW.md`:
  what each study showed, Meridian's words and the ruling. The single file that still drew
  them, and the exports that pictured them, were removed on Meridian's word on 8 December
  (R-57).

## Around the folder

The folder sits in `baseline/` in core's repository, and the paths below start there.

| What | Where |
|---|---|
| Meridian's words and every ruling, dated | `REVIEW.md` |
| Every value, for every palette and mode | `record/seed.json` (generated; never edit it) |
| The rulings that depart from core | `record/refinements.json` |
| How each palette is built | `handoff/07-palettes.md` |
| Colour atmosphere below 100 | `handoff/06-colour-atmosphere.md` |
| Pictures of every board, from these documents | `exports/v49/` (8 December, at 1x, one folder per document) |
| Smaller review pictures | `exports/review/` (made on 6 December, before R-50 and R-52 to R-54) |
| How to realign core and the libraries (reference) | `handoff/` |

Build: `zsh tools/build-folder.sh` (every document) or `zsh tools/build-folder.sh "02 Guides"`.
Check: `node tools/check.mjs`. It reads the folder and takes about four minutes, most of it
Sketch drawing pictures for the dark dialog rim (R-53).

**The documents are script-built: a change made by hand is lost at the next build.** To
propose a change, draw it in a copy or describe it; comments and rulings go to `REVIEW.md`,
and a ruled change is built into the record and the builder.
