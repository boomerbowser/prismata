# 2. New mechanisms

What the code must be able to do for the baseline's changes, and how each maps to CSS
(the web). Native libraries map the same ideas to their own renderers; the record is
written in neutral units for that reason.

**Reference values:** `handoff/reference/<palette>.css` holds the resolved button states
for every palette and mode, generated from the record by
`node tools/export-css-reference.mjs`. `handoff/reference/loading-motion.json` holds the
loading ring and transitions, and `skeleton.json` the skeleton's fill and glint. Build these through core's token pipeline
(`core/tokens/prismata.tokens.json` → `tools/build-tokens.cjs`). The reference files are
for comparison, not for pasting.

## 1. Refraction

Resin and Frost bend what is behind them:
- Resin: distortion 0.3, depth 0.3;
- Frost: distortion 0.5, depth 0.5;
- brightness 1.06 in light mode and 0.96 in dark;
- no chromatic aberration, no specular highlight.

These are the parameters of Sketch's Glass effect, which the baseline is drawn with.

- **Measured (13 December 2026):** `record/measurements/2026-12-13-glass-refraction.json`
  measures Sketch 2026.3.1's Glass at 2× over position-encoded images:
  - **Direction:** toward the shape's centre `(0.5 - x/w, 0.5 - y/h)`, within 0.7°.
  - **Profile:** `A * (1 - t)^2.25`, `t = depth / band`, narrowing below short side ~80pt:
    Resin `A = 21`, `band = min(8.5, 0.107 * shortSide)` (softness 0..6pt); Frost
    `A = 33`, `band = min(13.75, 0.175 * shortSide)` (softness 4..8pt). Corners pull up
    to ~1.3× by reading depth from a blurred copy of the shape.
  - **Brightness & saturation:** Sketch adds `(b - 1) / 2` to each channel; CSS
    `contrast(1/b) brightness(b)` reproduces that sum.
- **The web:** CSS `backdrop-filter` blurs (`blur()`) and adjusts brightness/saturation,
  using the fitted SVG displacement filter (`backdrop-filter: var(--pr-bend)` via
  `feDisplacementMap` + `feColorMatrix`) in Chromium on every tier except `lite`
  (`baseline` and `full`; `full` adds chromatic dispersion `[1, 1.06, 1.12]` and the
  pointer-tracking specular highlight). Safari, Firefox, and `lite` (or pages without
  `enhance()`) keep blur and colour (or frozen atmosphere in `lite`) and stay legible.
  (No separate backdrop shader route: the web uses the SVG filter and CSS filters.)
- **Native:**
  - SwiftUI and AppKit: the system glass material, or a Metal shader built from `BEND`
    (`surface-recipes.json`).
  - Compose: a `RenderEffect` with an AGSL shader built from `BEND`.
  - Rust: Vello (chosen in the Rust library's S-05).
- **Tolerance:** under B-7, web conformance compares Chromium renders against Sketch's
  conformance scenes (`record/measurements/2026-12-13-glass-refraction.json`).

## 2. State recipes (spec'd elevations)

A control state's shadows are **derived from an elevation in the record**, not written
out by hand:

```json
{ "base": "float",
  "outer": { "keep": [0], "yScale": 0.2, "blurScale": 0.22 },
  "inner": { "keep": [1], "alphaScale": 1.2 },
  "add": { "light": [ …layers… ], "dark": [ …layers… ] } }
```

To resolve a state:
1. Start from the `base` elevation's layers.
2. Outer layers: keep only those listed in `keep` (by index, all if absent), then scale
   their y, blur and alpha.
3. Inner layers: the same.
4. Append the `add` layers. Each names a palette role, an offset, a blur and an alpha.
5. `alphaScale` and an added layer's `alpha` may be one number or `{light, dark}`. `add`
   may be one list for both modes, or `{light: […], dark: […]}`: two separate recipes.

In CSS this becomes one `box-shadow` list per state, palette and mode. Inner layers are
`inset`. The record's blur values are CSS blur radii. Two implementations already resolve
this independently and agree: `stateElevation()` in the Sketch builder and
`expectedElevation()` in `tools/check.mjs`. Copy either.

## 3. Derived colours

A layer's colour may be a role **moved toward black or white**:

```json
{ "role": "canvas", "toward": "black", "amount": 0.7 }
```

The colour is the role's colour mixed with black (or white) by `amount`, in encoded sRGB
(B-6). In CSS: `color-mix(in srgb, var(--pr-canvas) 30%, black)`. The reference files
write the resolved colour and this expression side by side.

## 4. The dark-mode rule

Light mode puts the prism's colour in the **shade**: violet and pink tints darken a white
face. In dark mode every palette colour is *lighter* than the surface, so a colour used
as shade **adds** light. That is why the earlier dark states read as glows. So dark
mode has its own recipe:

- **Colour rides on the lit side:** pure `decorative` violet on the lit edge, `companion`
  pink beside it, and `decorative` lifted toward white where light catches a lower wall.
- **Shade is near-black:** `canvas` 70% toward black, or `decorative` 80% toward black
  where the shade should keep a hue. Anything lighter still lightens the surface.

Meridian confirmed that this gives dark mode "the same effect" as light. Apply it to
every component that bends or bulges, not only the button.

## 5. Convex and concave faces

- **Hover (convex)** adds:
  - a vertical gradient to the shell (lit top, shaded bottom);
  - **a bulge layer above the pad and under the label**, the same size as the shell: a
    face gradient plus inset edges, so the pad domes with the shell.

  The button already uses `::before` (the pad) and `::after` (the light), so the bulge
  needs its own box. A wrapper around the label content works:
  `<span class="pr-button-face">`, with the label inside it.
- **Pressed (concave)** changes only the shell's shadows. It dims the light layer to 40%,
  moves the button 2pt down, and squeezes the pad 1pt (its inset grows from 8 to 9).

## 6. Growing to contain an indicator

When a control gains an indicator, it makes room: loading adds a 16pt ring and a 16pt gap
(32pt, R-63) **before the label**, and the button stays centred on its own centre. In CSS, give
the ring a slot whose width animates between `0` and `32px` (for example an inline grid
column), and never overlay the ring on the label. Neighbouring layout moves with it; that
is intended.

## 7. Transitions as tracks

A transition is a set of **tracks**, each animating one part of the control. A track
names its delay, its duration token and its easing token from core's motion tokens:

| Track | Enter (from pressed) | Exit (to rest) |
|---|---|---|
| width (the ring's slot) | 0 + `spatial` 293ms, `enter` | 80 + `spatial`, `settle` |
| shape (shadows, offset, light, pad) | 0 + `state` 213ms, `settle` | 80 + `state`, `settle` |
| ring (opacity) | 120 + `press` 120ms, `enter` | 0 + `exit` 160ms, `exit` |

Enter and exit differ. In CSS, write the enter `transition` list on the loading state
(`[aria-busy="true"]`) and the exit list on the resting button, so each direction uses
its own timings.

**Interpolating shadows:** CSS animates two `box-shadow` lists layer by layer, padding
the shorter list with transparent shadows. Order and pad both lists so that layers both
states share sit at the same index, and layers only one state has face a transparent
twin of the same geometry. The result then matches the storyboard: shared layers change
alpha, the others fade. `check.mjs` (`loadingTransitions`) holds the matching rule.

## 8. Loading's own motion

- The ring turns once per 1200ms (`motion.flow`), linear, only while the work is pending (R-11).
- With reduced motion, it holds still and shows its partial arc, at the rest rotation
  (`progress.frames[0]`). Every loader ring does the same (R-12), and every indeterminate bar holds still on a
  segment 40% of its track wide, centred, touching neither end (R-13); see
  `record.motion.reduced` and `record.progressBar.stillSegment`.
- The button has **no glint** (R-8). The glint belongs to skeletons (§10).
- On primary and secondary pads the ring is drawn in the label's ink (`on-primary`,
  `on-secondary`) on a 28% track of it, because the prismatic comet disappears against
  those pads.

Values: `reference/loading-motion.json`.

## 9. Reduced motion

Every transition takes its end value at once. Core's global rule in `prismata.css`
already removes transitions under `prefers-reduced-motion`, so keep it. Continuous
indicators follow §8.

## 10. The skeleton's glint

The glint crosses **the whole skeleton as one band**, so it must be placed relative to
the skeleton group, not to each shape:
- the band is 40% of the group's width;
- its centre runs linearly from −20% to 120% of the group's width once per 1200ms
  (`skeleton-sweep`), so it enters and leaves beyond the edges;
- each shape shows the part of the band that is over it.

On the web, one way: register a custom property for the band's position on the group
(`@property --pr-glint-x { syntax: '<length>'; inherits: true; initial-value: 0px }`) and
animate it there. Each shape paints the same gradient with
`background-size: var(--pr-skeleton-width) 100%` and
`background-position-x: calc(var(--pr-glint-x) - var(--pr-shape-left))`, over its
`surface-alt` fill. Do not give each shape its own sweep: separate bands read as many
small lights, not one passing light. Reduced motion: remove the gradient, keep the fill.
Native libraries draw one gradient across the group and clip it to the shapes.

