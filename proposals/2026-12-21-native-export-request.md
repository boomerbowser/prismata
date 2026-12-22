# What core must publish for the native libraries

21 December 2026. Meridian agreed to this request the same day, for Prismata SwiftUI and
Prismata Rust together. It asks for exports. It changes no value, no board and no record,
and nothing here is built yet.

Core was read at 5.0.2. The evidence is in each library's `docs/export-needs.md` and, for
SwiftUI, in its `docs/spikes/`. Row numbers in brackets are those files' own. Rust's rows are
taken from its file as it stood on 21 December. Its plan confirms them against its spikes in
entry S-13, and may still drop one.

## 1. Needed before a native component can be drawn

| # | Asked for | Why it cannot be done without | SwiftUI | Rust |
|---|---|---|---|---|
| N-1 | A typed export for Swift and for Rust: colours, lengths, durations and ratios, with palette roles, elevation layers, floors and states | CONTRACT §1 requires a generated export. The Swift one carries strings such as `"40px"`, and there is none for Rust. Swift needs it as a package released by tag, `packages/swift` (Q-2 A, Q-3 A) | X-1 | X-1 |
| N-2 | Test vectors for the logic that exists only in JavaScript: preferences, durations, shadows, palettes, state families, springs, fidelity | A port with nothing to be checked against drifts | X-2 | X-2 |
| N-3 | A `geometry.json` with the paths the component model names | 40 of its 42 geometry paths are only in `baseline/record/seed.json`, which no package ships | X-3 | - |
| N-4 | The bend of each glass material in `prismata.json` | It is published in `surface-recipes.json`, which is written in CSS terms | X-5 | Read from there today |
| N-5 | Keyframes as numbers, by property and offset | They are CSS strings, and two parsers will disagree | X-8 | X-10 |
| N-6 | Recipes for `overlay`, `overlay-out` and `dismiss` | The model names them. They exist only as code in `core/presets.js` | X-9 | X-9 |

For N-5, one stretch for each deformation is better than two scale factors. When a motion
was interrupted, two factors animated apart left a switch's thumb at 0.91 of its area,
against CONTRACT §6. With one stretch and its reciprocal, area holds at every instant.

## 2. Needed later

| # | Asked for | SwiftUI | Rust |
|---|---|---|---|
| N-7 | Fidelity signals a native app can give: device class, memory, power saving, thermal state, adapter | X-6 | X-12 |
| N-8 | The component model, states, surfaces, shaders, icons, font and record in the specification bundle | Not needed once N-1 exists | X-11 |
| N-9 | Which surfaces are Resin planes, as data | - | X-16 |
| N-10 | Contract, guide and registry text for the rulings on names, techniques, roles and availability. `tv.json` serves four makers' televisions, so its rows need a system named | X-13 | X-13 |
| N-11 | What increased contrast changes, drawn in the baseline first | X-7 | Asked under X-13, as `forcedColors` |
| N-12 | Manrope as a TTF, and the icons as shapes. The published WOFF2 loads on current Apple systems, though Apple does not document it | X-12 | - |

Additions to the baseline are not in this request: the native entries and blocks, their
motion, the room scale, sound and haptics. They are drawn and approved first (R-28).

## 3. One ruling to carry: the button's light

`control.light.sheen` records its stops at 0.2, 0.43, 0.55 and 0.72. The boards show them at
0.304, 0.424, 0.486 and 0.574, a band about half as wide. Sketch trims a gradient to its first
and last stops and then places the stops along what is left, so a stop at `p` is drawn at
`first + p × (last - first)`. Test gradients exported from a scratch copy confirmed it. It is the only
gradient in the record that does not run from 0 to 1.

Meridian ruled on 21 December that the narrow band, as drawn, is Prismata's.

- The exports should publish the drawn positions.
- `seed.json` should not simply take them. The builder would hand them to Sketch, which
  would narrow them again.
- The web needs the same correction. `prismata.css` draws the light at 20%, 43%, 55% and
  72% (line 466 at 5.0.2), which is the wide band. On SwiftUI this one change brought a hovered dark
  button from 2.9 levels off its board to 1.4. The web's glass is the item its conformance
  report left unmet (`2026-12-20-web-conformance-report.md`).

## 4. Withdrawn

SwiftUI asked for state layers in the order they are painted (its X-4). `states.json`
already serves. Reversed, with half the blur as sigma for every layer and 1 added to an
inset layer's spread, its layers equal the record's in all eight cases checked. A sentence
in that file's description saying so would save the next library the search.

## 5. Questions

| # | Question | Asked by |
|---|---|---|
| 1 | `ambientPolicy` in `motion-recipes.json` or CONTRACT §8: which governs? Rust records the contract as the answer. Can the field go? | Both |
| 2 | Should the catalogue say which device classes an entry suits? | Both |
| 3 | `select` draws a check on its current option, and CONTRACT §4 says a check never marks a selected control. Which text is out of date? | SwiftUI |

## 6. Order

N-1 to N-6 unblock both libraries. N-3 and N-5 are the smallest and could be released
first. Each row can be its own pull request.

## 7. Built

Meridian asked on 21 December 2026 for this request to be fulfilled. Each row is marked here as it lands.

| # | Built as |
|---|---|
| N-3 | `tokens/geometry.json` (export `@prismata/core/geometry`): the 42 paths the model names, each with the record's value, its unit and the parts that use it. Written by `tools/build-geometry.cjs` from `seed.json`, which it only reads |
| N-5 | `frames` beside `keyframes` on every recipe in `motion-recipes.json`: each keyframe as numbers by property and offset, lengths in pt and angles in degrees. A deformation that keeps its area is one `stretch` (y is 1 / stretch), 45 of them; `resin-confluence`'s 1.16 × 0.86 changes the area and stays two factors. Read once by `tools/motion-numbers.cjs` in `sync-motion.cjs`, and held to the CSS by a test |
| N-6 | `tokens/presets.json` (export `@prismata/core/presets`): `overlay`, `overlay-out` and `dismiss`, each with its duration and easing as the tokens resolve them, a spring fitted as every recipe's is, and its keyframes in CSS and as numbers for every choice `presetKeyframes()` reads (18 variants). `tools/build-presets.cjs` runs `presets.js` to write it, so the code stays the one source. They are a sibling of `motion-recipes.json` because the record does not draw them |
| N-4 | `material.bend` in `prismata.json`: for Resin and Frost, the distortion and depth, the seven-row table by short side, and a description of interpolation, magnitude, direction and the corner rule. The token build writes it from `BEND` in `fidelity.js`, the table the web draws with, and a test checks that following the description reproduces `bendAt()` on straight runs |
| N-2 | `tokens/conformance/*.json` (export `@prismata/core/conformance/*`), 28 files: preferences, the resolver's normaliser and its resolved tokens, palette generation, action roles and contrast, state, modality, presets and shadows, material frames and part-way frames, springs per recipe and for hostile inputs, fidelity resolution and the glass bend. Written by running the package's modules with seeded, hostile inputs (`tools/build-conformance.mjs` and `-springs.mjs`, brought in from Prismata Rust's generator so both libraries read one format); a test regenerates them and compares byte for byte |
| N-1 | Typed exports, generated by `tools/build-typed-exports.cjs`: the Swift package `PrismataCore` in `packages/swift` (attached to each release as `PrismataCore-<version>.zip`, with `Package.swift` at its root) and `exports/prismata-tokens.rs` (export `@prismata/core/rust`). 1,197 values: every DTCG token with aliases resolved (palette roles per palette and mode, materials, motion, elevation layers by ink role, typography, spacing, feedback), the spacing floors, and the resolved states per palette and mode with their shadows in layers. Colours, lengths in pt, em, durations in ms, curves and shadows are types. A test compiles each with a program that reads back every value. The release-only repository Swift fetches by tag (Q-3 A) is Meridian's to create |
| §3 | The button's light as drawn. `prismata.json` publishes `control.light`, whose sheen stops are where Sketch draws the record's (0.304, 0.4236, 0.486, 0.5744). The token build computes them as `first + p × (last − first)` from `seed.json`, which keeps its own. The typed Swift and Rust exports carry them as `buttonLight`. `prismata.css` draws the narrow band. Measured with the B-7 runner against Sketch's export of the all-palettes button board, the glass went from 1.85 / 0.93 to 1.65 / 0.84 levels in light and from 2.26 / 1.54 to 1.39 / 0.74 in dark (shells within tolerance: 14 to 16 light, 5 to 30 dark). Values, motion and overlays are unchanged. The hover rings read about 0.4 L* stronger, and 8 of 160 depth readings now fall just outside tolerance (D-44) |
| §4 | `states.json`'s description now says how to read its layers as the baseline draws them: in reverse, half of each blur as sigma, and 1 added to an inset layer's spread |
| §5 | Q1: CONTRACT §8 governs and `ambientPolicy` is gone from `motion-recipes.json` (Meridian, 22 December 2026). Q2: the catalogue gains a `classes` field (Meridian, 22 December 2026; its own pull request). Q3: the baseline draws a check on the selected option of every option list, so CONTRACT §4 and `components.md` now say so (c1y4) |
| §5 Q2 | `classes` on every catalogue entry (phone, tablet, desktop, tv), asserted by `build-catalogue.cjs` and shown in the chapter. tv is left out of the 39 entries Prismata SwiftUI's D-6 ruled not offered on Apple TV |
