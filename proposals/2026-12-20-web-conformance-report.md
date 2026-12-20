# B-7: web conformance report (Stage 7)

**For Meridian's B-7 sign-off.** Measured on 20 December 2026 in Chromium (Metal, 2x), against the Sketch baseline as committed (`baseline/Prismata Baseline/`, read from copies and never rebuilt, R-64). The measurements were taken by `tools/conformance.mjs` in `prismata-preview`, which renders core's own stylesheet, theme and resolver and nothing else. The tolerances are the ones Meridian chose in P-51 A.

## Result

| Quality | P-51 A tolerance | Result |
|---|---|---|
| Exact values: the button's state shadows, offsets, light, pad squeeze, convex fill and bulge, 8 palettes x 2 modes | 0.01px, 1/255 | **304 of 304** exact, in the resolver and in the box-shadow the browser computes |
| Perceptual depth: the all-palettes button board read as `read-depth-palettes.mjs` reads it | every sign agrees; light within 1.0 L\*, dark within 1.5 L\* of `depth-reading-palettes.txt` | **160 of 160**: every sign agrees and every reading is within tolerance, the 27 readings ruled as drawn (R-51 1a) included |
| Loading motion and skeleton | exact | **5 of 5**: the timing tokens as ruled, the ring's 1200ms linear turn, one glint per skeleton group, and both still under reduced motion (R-12) |
| Overlays | exact values; the accessible form without blur (R-60) | **20 of 20**: each of the five paints its token in both modes, and its accessible form, unblurred, when transparency is reduced |
| Glass refraction and overlays as pixels | outer 1.3, inside 0.7, nested 1.2, overlays 2.0 levels | **Not measured yet** (see below) |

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

## Not covered yet

- **Glass and overlay pixel differences** (P-51 A, item 2). This needs Resin, Frost and the overlays rendered over the boards' own scenes and compared in levels. The runner does not draw those scenes yet. This is the next work for B-7.
- **Alignment pass on the action sheets.** It found differences that are not fixed yet. The split button's whole plane does not swell on hover. Its focus ring lacks the board's halo around the round action, and the open state's dip is a different shape. Button group's focus ring is thinner than the board's. These are core's next fixes, in the same branch.
- **Other platforms.** Nothing here measures Rust, SwiftUI, Compose or Native. They take these tolerances once Meridian signs B-7 off.

## Proposed for sign-off

1. The P-51 A tolerances, as met above for values, depth, motion and overlays.
2. The rendering rules in "What the measurements found", as how every platform draws the record: Sketch's paint order; the rim inside the shell; inner blur at 0.87 where a platform's blur is CSS's; straight gradient mixing. A native platform whose renderer already works like Sketch takes the record as written.
