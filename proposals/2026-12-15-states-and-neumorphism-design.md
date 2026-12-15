# Design: states and neumorphism (realignment, stage 3)

15 December 2026. **Approved by Meridian on 15 December 2026 (`38A, 39A, 40A, 41A, 42A`).** Plan follows in [2026-12-15-states-and-neumorphism-plan.md](2026-12-15-states-and-neumorphism-plan.md). Drawn directly from `baseline/record/seed.json`, `baseline/record/state-map.md`, `baseline/handoff/01-changes.md` (§172–473), `baseline/handoff/02-mechanisms.md` (§2–10), `baseline/handoff/reference/*.css`, and `proposals/2026-12-13-realignment-plan.md` (§331–338).

Questions for Meridian: [2026-12-15-states-and-neumorphism-questions.md](2026-12-15-states-and-neumorphism-questions.md).

## Non-negotiable rule: zero compromise on neumorphic effects

Stage 3 moves the baseline's interactive states, resting dark control edges, and loading/skeleton treatments into `@prismata/core` on `next`. **Every neumorphic shadow layer, direction, alpha, sRGB colour mix (`toward: 'black' | 'white'`), gradient stop, bulge dome, pad squeeze, dark boost, and indicator behaviour drawn in the Sketch baseline is preserved as data and rendered verbatim.** Nothing is flattened or averaged to simplify CSS.

---

## 1. Complete Sketch neumorphic inventory preserved in core

| Effect | Baseline source & rulings | What ships in Stage 3 |
|---|---|---|
| **Elevation-derived state shadows** | `02-mechanisms.md §2–4`, `seed.control.states.{hover,pressed,loading}.elevation` | All shadow lists derived dynamically from `elevation.float` in `values.json` (`keep`, `yScale`, `blurScale`, `alphaScale`, mode-specific `add`), scaling outer layers with `elevation` (60–150%) while inner layers hold fixed depth. Derived inks resolve in encoded sRGB (`color-mix(in srgb, ...)` / `mixColor`). |
| **Hover (convex) & bulge dome** | `R-3`, `seed.control.states.hover` | Float outer shadows unchanged (`yOffset: -1px`), `-3px -4px 12px` top-left rim/primary outer light, inner alpha ×`1.2`, 4 light / 4 dark inner chromatic shadows, 180° `convex` shell gradient, plus a **bulge face layer** (`face` 3-stop 180° dome gradient + `face-shadow` 2 light / 3 dark inner shadows) sitting **above** the Haze pad and **under** the label (`1px` lift at rest on passive raised parts). |
| **Pressed (concave) & pad squeeze** | `R-3`, `seed.control.states.pressed`, `9A`, `R-48 19A` | `+2px` press, outer shadow reduced to contact only (`keep: [0]`, `yScale: 0.2`, `blurScale: 0.22`), bottom rim kept (`keep: [1]`), 3 light / 4 dark inner concave shadows, `lightOpacity: 0.4`, and **1px pad squeeze** (Haze pad `inset` grows `8px → 9px`). Also covers resting dipped wells (inputs, slider tracks, colour fields, knob grooves, dropzones) and adds dipped `pressed` to `button-group`, `copy-button`, `rating`, `file-input`. |
| **Selected tint (`R-31`, `R-39`, `R-40`)** | `seed.selectedTint`, `R-48 15A–16A` | `primary-soft` overlay at **`0.85` light / `1.0` dark** over the dipped face, **always below label text and glyphs**. Replaces opaque `primary` fill on checked checkbox, selected chip, selected segment, selected day, indeterminate checkbox, and range start day. Swatches dip with selection ring and take no tint (`16A`). |
| **Held / Loading & growing container** | `R-6`, `R-8`, `R-11`, `R-12`, `R-13`, `R-50`, `02-mechanisms.md §6–9` | `aria-busy="true"` keeps float elevation and adds shallow inner dip (`0 3px 6px`, `shadow-contact` 0.24 light / `canvas` 50% black 0.7 dark), `lightOpacity: 0.5`. Opens a **25px slot** (`16px` ring + `9px` gap) before the label via 3-track transitions (width `0+293ms enter`, `80+293ms settle`; shape `0+213ms settle`, `80+213ms settle`; ring `120+120ms enter`, `0+160ms exit`). Icon-only controls (`.icon-only` or empty label / zero text slot) centre the 16px ring with 0 gap (`R-50`). Prismatic comet (`decorative → glow/companion` on `edge` track) turns at `1200ms` (`motion.flow`); tinted primary/secondary pads use `on-primary`/`on-secondary` on a 28% track. Reduced motion shows the static `progress.frames[0]` partial arc (`R-12`) and centred 40% indeterminate progress bar segment (`R-13`). |
| **All five dark-mode neumorphic refinements (`R-44`)** | `seed.darkProposals.ruled` (`1A–5A`) | **1A**: `1.6×` shadow strength (clamped `≤ 1`) on shell & face light/shade layers in **Graphite and Fog dark** for `hover`, `pressed`, `convex`, `dipped`, `selected` (see `P-41` for generated neutral palettes). **2A**: `rgba(255, 255, 255, 0.07)` wash over dark resting `quiet` & `danger` faces. **3A**: `danger` buttons preserve `--pr-danger-ink` rim over hover inner lights in dark mode. **4A**: Resin inner rim lights (`::after`) use palette light (`decorative` 25% toward white) instead of white in dark mode. **5A + R-8**: Skeleton bone mixed `12%` toward `text` in dark; 40%-width **group-spanning** prismatic glint (`--pr-glint-x` from `-20%` to `120%` across `1200ms`, `decorative → glow → companion` light, `decorative → glow → decorative` dark, static fill under reduced motion). |
| **Stage 1 dark resting leftovers** | `realignment-plan.md §331–338`, `prismata.css` | Replace remaining hand-written dark resting `white` edges/shadows in `.pr-button` `::after` light layer (`prismata.css:421`, `4A`), `.pr-field-shell`, `input:is([type=checkbox],[type=radio])` (`prismata.css:965`), `input[type=range]` tracks & thumbs (`prismata.css:1011, 1021, 1041`), `.pr-choice` & `.pr-choice.outline` (`prismata.css:2319, 2329`). |
| **Passive raised parts** | `R-35`, `R-51 2a` | Same convex face bulge + `1px` lift (`translateY(-1px)`) at rest for completed stepper step, timeline item, checked prose list item, completed onboarding block, and completed checkout steps (`data-prismata-state="raised"` / semantic equivalents). |
| **1,008-state family vocabulary** | `R-28`, `seed.stateFamilies`, `state-map.md` | All 10 families (`rest`, `convex`, `dipped`, `held`, `quiet`, `signal`, `focus`, `lift`, `content`, `raised`) plus per-component overrides exported in data and supported in headless `core/state.js`. |

---

## 2. How it is built cleanly into `@prismata/core`

### 2.1 Neutral source & token pipeline (`values.json` → `prismata.js` → exports)
1. **`baseline/record/values.json` (`state`, `control.light`, `darkProposals`, `skeleton`, `progressBar`, `selectedTint`)**: Stores the neutral shadow-derivation inputs (`control.states.{hover,pressed,loading}`, `selectedTint`, `darkProposals.ruled.{q9,q10,q11,q13,q14}`, `light.resinInnerLight`, `skeleton`, `progressBar`), plus every ruling in `baseline/record/changes-from-3.2.2.json`.
2. **Dynamic resolver (`packages/npm/assets/prismata.js`)**: Computes full CSS custom properties per palette, mode, and `elevation` (`60–150%`):
   - `--pr-button-default-shadow`, `--pr-button-hover-shadow`, `--pr-button-hover-convex`, `--pr-button-hover-face`, `--pr-button-hover-face-shadow`, `--pr-button-pressed-shadow`, `--pr-button-loading-shadow`, `--pr-button-pressed-pad-squeeze`, `--pr-button-*-offset`, `--pr-button-*-light-opacity`
   - `--pr-resin-inner-light` (`4A`), `--pr-quiet-dark-wash` (`2A`), `--pr-selected-tint` (`R-31`/`R-39`: 85% light / 100% dark)
   - `--pr-skeleton-bone` (`5A`: 12% toward `text` in dark), `--pr-skeleton-glint` (`R-8` / `5A` 5-stop 40% gradient)
   - Resting checkbox/radio/choice/range inner rim & contact tokens derived cleanly so Stage 1 dark leftovers obey R-34/R-44 across every palette and mode.
   - Apply `R-44 1A` (`1.6×` clamped alpha boost) when dark mode + `graphite` or `fog` (plus neutral generated palettes if `P-41 A` is chosen).
3. **Transition shadow-list alignment (`02-mechanisms.md §7`)**: Shadow lists for `default`, `hover`, `pressed`, and `loading` share layer indices for common layers and pad unmatched indices with `0 alpha` shadows of matching geometry (`inset`, `x`, `y`, `blur`), so CSS `box-shadow` transitions interpolate smoothly without popping or collapsing layers.

### 2.2 Portable multi-platform artifact (`packages/npm/tokens/states.json`)
`tools/build-library.mjs` generates `packages/npm/tokens/states.json` containing:
- The 10 state families (`rest`, `convex`, `dipped`, `held`, `quiet`, `signal`, `focus`, `lift`, `content`, `raised`), exact 24+ name mappings, and per-component overrides from `seed.stateFamilies` + `seed.stateMap` (all 1,008 states / 284 components).
- Neutral shadow derivation recipes (`control.states`, `elevation`, `selectedTint`, `darkProposals`, `skeleton`, `progressBar`), plus default-elevation resolved CSS/RGBA layer arrays across all 8 palettes × 2 modes so SwiftUI, Jetpack Compose, and Rust (`vello`) can either resolve dynamically by elevation or consume resolved layer arrays directly.

### 2.3 Web runtime (`prismata.css`, `core/state.js`, `motion.css`)
- **Bulge layer**: Primary/canonical `<span class="pr-button-face">` holds labels inside `.pr-button` and wears `--pr-button-hover-face` + `--pr-button-hover-face-shadow` above `::before` (the Haze pad) and below labels. If a consumer writes a bare `<button class="pr-button">Save</button>` without `.pr-button-face`, the shell still receives `::after` light + `convex` shell dome + full hover shadows cleanly (see `P-39`).
- **3-track loading container**: Grid/inline-grid track (`grid-template-columns: var(--_slot, 0px) auto`) on `.pr-button` animates `[0 → 25px]` (`spatial` `enter` on `[aria-busy="true"]`, `80ms + spatial settle` on exit) while centering labels at `0` when idle and keeping icon-only controls centred with `0px` gap (`R-50`).
- **Skeleton glint**: `@property --pr-glint-x` animates `-20% → 120%` on `.pr-skeleton` group (`1200ms linear`, `skeleton-sweep`), while child `.pr-skeleton-item` shapes sample `calc(var(--pr-glint-x) - var(--pr-shape-left))` so one single band glides across the group (`02-mechanisms.md §10`).
- **Universal state-family hook (`P-40`)**: Support native states (`:hover`, `:active`, `:disabled`, `:checked`, `[aria-busy="true"]`, `[aria-pressed="true"]`, `[aria-selected="true"]`, `[aria-current]`) alongside `[data-prismata-state="convex|dipped|selected|held|quiet|raised|lift"]` so any catalogue component outside native form elements gets the exact material state cleanly.

### 2.4 Accessibility & fidelity tiers
- **`lite` tier**: Keeps every neumorphic effect (state shadows, convex/concave gradients, bulge dome, 1px pad squeeze, selected tint, dark Graphite/Fog 1.6× boost, loading ring & transitions, skeleton glint). Only live `backdrop-filter` blur drops in `lite`.
- **`prefers-reduced-motion: reduce` / `[data-motion=reduce]`**: All multi-track transitions jump immediately to their settled state; continuous loading rings freeze on their partial arc (`R-12`), indeterminate bars freeze on their centred 40% segment (`R-13`), and skeleton glints hold the static bone fill.
- **`prefers-reduced-transparency: reduce` / `[data-effects=opaque]`**: Preserves opaque contrast floors; selected tint and signal/focus/forced-colours boundaries stay legible cleanly.
- **`forced-colors: active`**: Drops custom box shadows (`box-shadow: none !important`), keeps `ButtonText` / `Highlight` system outlines, and preserves semantic `[aria-pressed]` / `:checked` / focus cues.

---

## 3. Verification plan (zero drift against Sketch)
1. **Exact CSS & token parity (`tools/check-record.mjs`)**: Extend the baseline comparison to verify resolved button `default`/`hover`/`pressed`/`loading` shadow layers, gradients, offsets, opacities, skeleton bone/glint, progress bar still segment, selected tint, and dark R-44 overrides across **all 8 palettes × 2 modes** against `baseline/handoff/reference/*.css`, `loading-motion.json`, and `skeleton.json` (`0` misses).
2. **Neumorphic motion tracks & transition order (`tools/validate-motion.cjs`)**: Verify shadow layer alignment (equal layer lengths + geometry-matched transparent twins for transitions) and reduced-motion still-frame specs.
3. **Pixel comparison in Chromium (`tests/fidelity/states.mjs`)**: Compare rendered states (light & dark, all 8 palettes, `default`/`hover`/`pressed`/`loading`/`selected`/`quiet`, plus Graphite/Fog 1.6× dark depth, skeleton glint, and 12pt-free field/choice/slider dark edges) against the baseline exports (`exports/review/button-all-palettes-{light,dark}.png`).
4. **Tier & a11y parity (`tests/fidelity/a11y.mjs`)**: Extend `a11y.mjs` to `states.html` so `full` and `lite` match `baseline` (`0 differing pixels`) under `reduced transparency`, `opaque effects`, and `forced colours`.
