# B-7: web conformance report (Stage 7)

**For Meridian's B-7 sign-off.** Measured on 20 December 2026 in Chromium (Metal, 2x), against the Sketch baseline as committed (`baseline/Prismata Baseline/`, read from copies and never rebuilt, R-64). The measurements were taken by `tools/conformance.mjs` in `prismata-preview`, which renders core's own stylesheet, theme and resolver and nothing else. The tolerances are the ones Meridian chose in P-51 A.

## Result

| Quality | P-51 A tolerance | Result |
|---|---|---|
| Exact values: the button's state shadows, offsets, light, pad squeeze, convex fill and bulge, 8 palettes x 2 modes | 0.01px, 1/255 | **304 of 304** exact, in the resolver and in the box-shadow the browser computes |
| Perceptual depth: the all-palettes button board read as `read-depth-palettes.mjs` reads it | every sign agrees; light within 1.0 L\*, dark within 1.5 L\* of `depth-reading-palettes.txt` | **160 of 160**: every sign agrees and every reading is within tolerance, the 27 readings ruled as drawn (R-51 1a) included |
| Loading motion and skeleton | exact | **5 of 5**: the timing tokens as ruled, the ring's 1200ms linear turn, one glint per skeleton group, and both still under reduced motion (R-12) |
| Overlays | exact values; the accessible form without blur (R-60) | **20 of 20**: each of the five paints its token in both modes, and its accessible form, unblurred, when transparency is reduced |
| Glass as pixels: the button board with core's full fidelity tier (the measured bend) against Sketch's export | outer 10pt within 1.3 levels, inside within 0.7 | **Not met.** Light: outer 2.17, inside 0.93. Dark: outer 3.98, inside 1.54. 9 of 120 light shells and none of 120 dark are within both (see below) |

## What the measurements found in core, and the fixes

When the runner first ran, 57 of 160 depth readings were within tolerance and every sign agreed. Each cause was a place where CSS drew the boards' record differently from how Sketch draws it. Core now follows the drawing:

1. **The button was 52.8px tall.** It used 3.2's 15px padding, so the 48px floor never applied, while every board draws a 48pt shell. `component.action.paddingBlock` is now 12 (`5abe45c`). The site's own stylesheet padded buttons 15px too; that rule is gone.
2. **Paint order.** Sketch paints a layer list last on top and CSS paints it first on top. The button's shadow lists and the bulge's are now written in reverse (`15e0694`). This confirms what risk rk4jj suspected.
3. **The rim.** Sketch strokes the 1px rim inside the shell, over its inner shadows. CSS draws it as a border, which started every inset shadow, the light and the pad 1px further in. Inner layers now carry a -1px spread, and the pad, the selected tint and the light subtract `--pr-rim-width` (`15e0694`).
4. **Inner blur.** `build.js` converts an outer shadow's blur for Sketch (Sketch draws a radius R as sigma 0.435R, while CSS draws it as R/2) but hands inner blur over as written. Inner layers are now written at 0.87 of their blur (`7e2f6c3`).
5. **Gradients.** Sketch mixes a gradient's colour and alpha separately; CSS mixes them premultiplied. The convex fill, the bulge and the skeleton glint are now written as straight steps (`7e2f6c3`).
6. **R-44 2A's dark lift.** The boards draw it as a layer of its own over the whole shell of quiet and danger buttons in every state. Core had it under the shell's inner shadows, and on danger's pad (`15e0694`, `28f8c84`).
7. **Planes.** Button group and split button draw a 48pt plane with a 44pt round action 2pt in. Core's segments made a 50pt plane, and the split button's a 58pt one (`dc8e07e`).

The record check still matches 1968 of 1968 values; it now reads them as the boards draw them. Core's gate passes 127 of 127.

## The reference files

`baseline/handoff/reference/` is generated from the record, and the runner reads it as the record. Two of its values are out of date, and the runner corrects both from the record:

- `<palette>.css` leaves out R-44's 1.6x dark boost for Graphite and Fog. The boards draw the boost, and so does core.
- `loading-motion.json` gives 3.2.2's timing tokens. R-42 with R-45 doubled the four small ones.

Its shadow lists are in the record's order, measured from the shell's inner edge. To draw them in CSS, use Sketch's order, a -1px spread under the rim, and 0.87 of the inner blur, as above.

## Glass as pixels (P-51 A, item 2)

The runner's glass section renders the all-palettes button board with core's full fidelity tier, so every shell carries the measured bend. It compares the result with Sketch's own export of the board, exported from a copy of the document. Each shell is held to the board's width: Sketch rounds a label's frame up to whole points, and that moved a button's far end by up to a point. The label is left out, because it is type, not glass. Levels are out of 255.

| | Outer 10pt | Of which the 2pt rim band | Inside |
|---|---|---|---|
| Light | 2.17 | 2.82 | 0.93 |
| Dark | 3.98 | 10.7 | 1.54 |

Default buttons come closest (light 1.42 outer, 0.67 inside). Two causes stand out:

- **The rim, in dark.** Sketch strokes the rim over the shell's inner shadows, so their light shows through it. CSS draws the rim as a border, and an inset shadow never paints under a border. Drawing the rim as an inset layer instead brought the dark rim band from 10.7 to 5.2. That change needs the shell's padding to absorb the border, and in a trial it broke the depth readings, so it is the next work, not part of this branch.
- **Hover and quiet, inside.** Hover reads 1.34 light and 2.71 dark inside, quiet 1.71 and 4.01. Both carry the bulge and the dark lift; the next step is a difference map of these alone.

The bend itself barely moves these numbers (light outer 3.05 without it, 2.95 with it, before the widths were held). What lies behind the buttons is mostly smooth Plastic. Measuring the bend on its own needs a scene with detail behind the glass, as on 13 December, and the runner does not draw one yet. The overlays were checked by value (20 of 20); as pixels over the boards' overlay scenes they are not measured yet.

## The action sheets

The alignment pass on the split button and button group found four differences, all now fixed (`dc8e07e` and the commit after it):

- the planes were 50pt and 58pt tall;
- the focus ring sat 3px inside at radius 8, where the board draws it 2pt outside at radius 13 over a halo;
- the split button's whole plane did not swell on hover;
- the open action's dip was not round.

## Not covered yet

- The glass tolerances above, and the overlays as pixels.
- **Other platforms.** Nothing here measures Rust, SwiftUI, Compose or Native. They take these tolerances once Meridian signs B-7 off.

## Proposed for sign-off

1. The P-51 A tolerances, as met above for values, depth, motion and overlays.
2. The rendering rules in "What the measurements found", as how every platform draws the record: Sketch's paint order; the rim inside the shell; inner blur at 0.87 where a platform's blur is CSS's; straight gradient mixing. A native platform whose renderer already works like Sketch takes the record as written.
