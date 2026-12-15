# States and Neumorphism (Realignment, Stage 3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: awaiting Meridian's approval.** Design and choices approved 15 December 2026 (`38A, 39A, 40A, 41A, 42A` -> `P-38 A` to `P-42 A`).

**Goal:** `@prismata/core` on `next` carries the Sketch baseline's complete neumorphic state library — dynamic elevation-derived state shadows, hover convex bulge (`.pr-button-face` + bare fallback), pressed concave dip + 1px pad squeeze, selected tint (`85%` light / `100%` dark), held/loading growing container + 3-track transitions + R-12/R-13 still frames, skeleton bone + 40% group-spanning glint, all five R-44 dark refinements (`1A–5A`), passive `raised` parts (`R-35`, `R-51 2a`), dipped pressed (`R-48 19A`), Stage 1 dark resting leftovers, and the 1,008-state family map (`R-28`) — without flattening or compromising a single layer, gradient stop, or alpha.

**Architecture:** Neutral state recipes and R-44 rules live in `baseline/record/values.json`, flow through `generators/values.mjs` and `tools/build-tokens.cjs` into the exported tokens, and resolve dynamically across `elevation` (`60–150`) and palettes in `packages/npm/assets/prismata.js`. A multi-platform artifact `packages/npm/tokens/states.json` publishes the 10-family 1,008-state map, neutral recipes, and default-elevation resolved layers for SwiftUI, Compose, and Rust (`P-38 A`), while `packages/npm/assets/core/state.js` exposes `STATE_FAMILIES` and `stateFamilyFor()` (`P-40 A`).

**Tech stack:** Node 22, CSS, vanilla JS/TS. No new dependency. Browser/pixel checks borrow Prismata React's Playwright (`tools/playwright-from.mjs`).

**Spec:** [the approved design](2026-12-15-states-and-neumorphism-design.md); [questions & answers](2026-12-15-states-and-neumorphism-questions.md); `baseline/record/seed.json`; `baseline/record/state-map.md`; `baseline/handoff/01-changes.md` (§172–473); `baseline/handoff/02-mechanisms.md` (§2–10); `baseline/handoff/reference/*.css`; `proposals/2026-12-13-realignment-plan.md` (§331–338).

---

## Global constraints & codebase pitfalls discovered in inspection

1. **Zero compromise on Sketch neumorphic recipes.** Every shadow layer, offset, blur, sRGB color mix (`toward: 'black' | 'white'`), gradient stop, bulge dome, 1px pad squeeze, 85%/100% selected tint, 1.6× Graphite/Fog dark boost, 7% dark wash, 25px loading slot, and 40% group glint renders verbatim from data.
2. **Pitfall — `packages/npm/assets/motion.css:15–18` overrides hover/active transforms.** Today `motion.css` sets `.pr-button:hover:not(:disabled){transform:none}` and `.pr-button:active:not(:disabled),.pr-dock button:active:not(:disabled){transform:none}`. When Task 5 lands hover (`-1px` lift) and pressed (`+2px` travel), those rules in `motion.css` must be removed (preserving `transform: none !important` strictly under `html[data-motion=reduce]` and `@media (prefers-reduced-motion: reduce)`), otherwise products loading `motion.css` lose vertical button travel.
3. **Pitfall — `packages/npm/assets/prismata.css:15` hardcodes `1px` active translate.** `button:active:not(:disabled){transform:translateY(1px)}` must read `var(--pr-button-pressed-offset)` (`2px`).
4. **Pitfall — `baseline/handoff/reference/{graphite,fog}.css` predate R-44 `1A`.** Inspection of `baseline/PrismataBaseline.sketchplugin/Contents/Sketch/build.js` (`lines 160, 681, 771–772, 1462–1463`) confirms the Sketch plugin multiplies `hover`, `pressed`, `convex`, `dipped`, `selected` light/shade layers by `1.6×` (clamped `≤ 1`) directly from `seed.darkProposals.ruled.q9`, whereas `handoff/reference/{graphite,fog}.css` did not apply `q9.boost`. For all checks (`tools/check-record.mjs` and `prismata.js`), `seed.json` + `R-44` rules (`1A` `1.6×` boost) are the authority — matching `handoff/reference/*.css` for the 6 hue palettes and `build.js` across all 8.
5. **Pitfall — Stage 1 dark resting leftovers (`realignment-plan.md §331–338`).** `prismata.css:102` (`.pr-resin::after`), `421` (control `::after`), `965` (checkbox/radio), `1011, 1021, 1041` (range track/thumb), `2319, 2329` (`.pr-choice` / `.pr-choice.outline`), and `.pr-field-shell` still paint `white`-based edges or resting shadows in dark mode. Task 7 replaces every one using record-derived tokens.
6. **Repository discipline:** `baseline/record/seed.json` and Sketch documents change on `main` (and only when needed); implementation changes go on `next` via `realign/states`. Every token added/changed in `values.json` requires an entry with ruling in `baseline/record/changes-from-3.2.2.json`. An independent `research` review subagent audits `origin/next..HEAD` before opening the PR into `next` (`P-36 A`). Do not stage `DESIGN.md`, `PRODUCT.md`, or `.impeccable/`. Never use `rm`; restore date-only diffs on `validation/token-checks.json` before committing.

---

### Task 1: Land approved Stage 3 docs on `main` and branch `realign/states` on `core-next`

**Repositories:** `/Users/princess/Development/prismata/core` (`main`), `/Users/princess/Development/prismata/core-next` (`next` -> `realign/states`).

- [ ] After Meridian approves this plan on PR #31, merge PR #31 (`design/states` -> `main`).
- [ ] In `core-next/`, fetch `origin`, switch to `origin/next`, create `git switch -c realign/states origin/next`, and merge `origin/main` (`git merge --no-edit origin/main`) so Stage 3 docs/rulings are present on `realign/states`.
- [ ] Run `HOME=/tmp npm --prefix /Users/princess/Development/prismata/core-next test`. Expected: clean baseline pass (44 node tests, 81 contracts, 1472/1472 record values).

---

### Task 2: Neutral state inputs in `values.json` and token generation

**Files:** Modify `baseline/record/values.json`, `baseline/record/changes-from-3.2.2.json`, `tools/build-tokens.cjs`, `tools/validate-tokens.cjs`, `CHANGELOG.md`. Create `tests/states.test.mjs` and add it to `package.json` `test`.

**Interfaces:** `values.json` carries:
- `control.states` (`hover`, `pressed`, `loading` elevation specs, offsets, `lightOpacity`, `padSqueeze`, `convex`, `face.{angle,light,dark}`, `loading.progress`)
- `control.selectedTint` (`role: 'primarySoft'`, `alpha: { light: 0.85, dark: 1 }`)
- `control.darkProposals` (`q9` boost `1.6` on `graphite`/`fog` + neutral rule, `q10` quiet/danger dark white wash `0.07`, `q11` Resin dark inner light `decorative` 25% toward white, `q13` skeleton bone `text` 12% + light/glow sweep, `q14` dark danger hover rim)
- `control.skeleton` (width `0.4`, light/dark 5-stop glint, period `1200ms`)
- `component.progressBar.stillSegment` (`width: 0.4`, `centre: 0.5`)
- Restructured or preserved `light.resinInnerLight` (`x: 1, y: 1, blur: 1, lit: 0.72, shade: 0.28`).

- [ ] Write failing test in `tests/states.test.mjs` asserting that `values.json` carries all neutral state, dark-proposal, selected-tint, skeleton, and still-segment sections, that `toTokenSource(values)` round-trips cleanly to `packages/npm/tokens/prismata.tokens.json`, and that `packages/npm/tokens/prismata.json` publishes them. Run `node --test tests/states.test.mjs` -> FAIL.
- [ ] Populate `values.json` from `seed.json`, document each addition with its ruling (`R-3`, `R-6`, `R-8`, `R-11`–`R-13`, `R-31`, `R-39`, `R-44`, `R-50`) in `changes-from-3.2.2.json`, and update `tools/build-tokens.cjs` / `tools/validate-tokens.cjs` so `prismata.tokens.json` and `prismata.json` expose all neutral inputs cleanly (`npm run build:tokens`).
- [ ] Verify `HOME=/tmp npm --prefix /Users/princess/Development/prismata/core-next test` passes, restore date-only `validation/token-checks.json`, and commit.

---

### Task 3: Dynamic state elevation resolver & aligned CSS variables (`prismata.js` + `check-record.mjs`)

**Files:** Modify `packages/npm/assets/prismata.js`, `packages/npm/assets/prismata.d.ts`, `tools/check-record.mjs`, `tests/states.test.mjs`.

**Interfaces:** `Prismata.resolve(config, mode)` emits (scaling outer shadow layers with `elevation` `60–150` while keeping inner layers fixed):
- `--pr-button-default-shadow`, `--pr-button-default-offset`, `--pr-button-default-light-opacity`
- `--pr-button-hover-shadow`, `--pr-button-hover-offset`, `--pr-button-hover-light-opacity`, `--pr-button-hover-convex`, `--pr-button-hover-face`, `--pr-button-hover-face-shadow`
- `--pr-button-pressed-shadow`, `--pr-button-pressed-offset`, `--pr-button-pressed-light-opacity`, `--pr-button-pressed-pad-squeeze`
- `--pr-button-loading-shadow`, `--pr-button-loading-offset`, `--pr-button-loading-light-opacity`
- `--pr-resin-inner-light` (`R-44 4A`: white in light, `decorative` 25% toward white in dark)
- `--pr-quiet-dark-wash` (`R-44 2A`: `rgba(255, 255, 255, 0.07)` in dark, `transparent` in light)
- `--pr-selected-tint` (`R-31`/`R-39`: `rgba(primarySoft, 0.85)` light / `1.0` dark)
- `--pr-skeleton-bone` (`R-44 5A`: `surfaceAlt` mixed `12%` toward `text` in dark, `surfaceAlt` in light), `--pr-skeleton-glint`
- `--pr-loading-ring-arc-ink`, `--pr-loading-ring-track-ink`, `--pr-loading-ring-tinted-track` (`28%` white/onPrimary/onSecondary).
- Aligned shadow lists (`02-mechanisms.md §7`): `default`, `hover`, `pressed`, and `loading` shadow strings share matching geometry slots padded with zero-alpha twins so CSS `box-shadow` transitions never jump layers.
- `R-44 1A` boost (`P-41 A`): `1.6×` clamped alpha boost applies to shell & face light/shade layers in dark mode when palette is `'graphite'`, `'fog'`, or a generated brand palette whose light `primary` has `oklch` chroma `≤ 0.03` (using `core/palette.js` conversion or inline OKLCH helper cleanly without breaking standalone `prismata.js` loading in browsers).

- [ ] Extend `tools/check-record.mjs` and `tests/states.test.mjs` FIRST to verify every resolved button state shadow list (outer `e`-scaled vs fixed inner), gradient (`convex`, `face`), `face-shadow`, `padSqueeze`, `selectedTint`, `skeleton` bone & glint, `loading` progress/stillSegment, `R-44` `1A`–`5A` across **all 8 palettes × 2 modes**, plus `elevation` `60` vs `150` scaling and shadow-list index alignment for transitions. Run -> FAIL.
- [ ] Implement `mixColor`, `stateElevation`, `boostDarkNeutral`, aligned shadow formatting, and gradient/token emitters in `packages/npm/assets/prismata.js` (keeping standalone browser `<script>` execution free of Node-only `require()`), and update `packages/npm/assets/prismata.d.ts` with the new token documentation.
- [ ] Run `tools/check-record.mjs` (`0` misses across all 8 palettes × 2 modes), `node --test tests/states.test.mjs`, and `HOME=/tmp npm --prefix /Users/princess/Development/prismata/core-next test`. Restore date-only `validation/token-checks.json` and commit.

---

### Task 4: Portable state artifact (`tokens/states.json`) and 1,008-state family lookup (`core/state.js`)

**Files:** Create `tools/build-states.cjs`, generated `packages/npm/tokens/states.json`. Modify `tools/build-library.mjs`, `packages/npm/package.json` (`"./states": "./tokens/states.json"` + `files` already ships `tokens/`), `tools/verify-package.cjs`, `packages/npm/assets/core/state.js`, `packages/npm/assets/core/state.d.ts`, `tests/states.test.mjs`, `tests/core-contracts.cjs`.

- [ ] Write failing tests first:
  - `state.STATE_FAMILIES` lists all 10 families (`rest`, `convex`, `dipped`, `held`, `quiet`, `signal`, `focus`, `lift`, `content`, `raised`).
  - `state.stateFamilyFor(componentId, stateName)` reproduces all 1,008 `(component, state)` pairs from `baseline/record/state-map.md` / `seed.stateMap`, including component overrides (e.g. `tour` `active -> rest` vs `onboarding-block` `active -> dipped`, `dialog` `open -> rest` vs `select` `open -> dipped`, `stepper` `complete -> raised`) and fallback for unknown/general state names (`hover -> convex`, `pressed -> dipped`, `loading -> held`, `disabled -> quiet`, etc.).
  - `packages/npm/tokens/states.json` matches `seed.stateFamilies`, carries all 284 components' 1,008 state mappings + neutral recipes (`control.states`, `selectedTint`, `darkProposals`, `skeleton`, `progressBar`) + default-elevation resolved RGBA/CSS layer arrays for all 8 palettes × 2 modes (`P-38 A`).
  - Run -> FAIL.
- [ ] Implement `tools/build-states.cjs`, wire into `tools/build-library.mjs`, add `./states` export in `packages/npm/package.json` (`exports` + verify in `tools/verify-package.cjs`), and implement `STATE_FAMILIES`, `STATE_NAME_DEFAULTS`, `COMPONENT_STATE_OVERRIDES`, and `stateFamilyFor` in `packages/npm/assets/core/state.js` & `state.d.ts` (compactly keyed from the same deterministic rules + overrides verified 100% against `seed.json`).
- [ ] Run `HOME=/tmp npm test` (including `verify-package.cjs`) -> PASS. Restore date-only `validation/token-checks.json` and commit.

---

### Task 5: Button convex hover, `.pr-button-face` bulge, concave press, and R-44 `2A`/`3A` (`prismata.css` + `motion.css`)

**Files:** Modify `packages/npm/assets/prismata.css`, `packages/npm/assets/motion.css`, `packages/npm/assets/prismata-fidelity.css`, `tests/core-contracts.cjs`, `tests/states.test.mjs`.

- [ ] Write failing contract tests checking:
  - `.pr-button` hover (`transform: translateY(var(--pr-button-hover-offset, -1px))`), `box-shadow: var(--pr-button-hover-shadow)`, `::after` light sheen (`background-position` shifted to `40% 0`), shell `convex` gradient.
  - `.pr-button-face` sits at `z-index: 0` above `::before` pad (`z-index: -1`) and paints `--pr-button-hover-face` + `--pr-button-hover-face-shadow` on hover/raised, while bare `.pr-button` without `.pr-button-face` still gets shell `convex` dome + hover shadows cleanly (`P-39 A`).
  - `.pr-button:active:not(:disabled)` (and `.pr-control:active` / `data-prismata-state="dipped"`) sets `transform: translateY(var(--pr-button-pressed-offset, 2px))`, `box-shadow: var(--pr-button-pressed-shadow)`, `::after { opacity: var(--pr-button-pressed-light-opacity, 0.4) }`, and `::before { inset: calc(var(--pr-haze-inset) + var(--pr-button-pressed-pad-squeeze, 1px)) }`.
  - Dark `quiet` & `danger` buttons carry `--pr-quiet-dark-wash` (`7%` white wash, `R-44 2A`), and `.pr-button.danger:hover` keeps `border-color: var(--pr-danger-ink)` above inner lights (`R-44 3A`).
  - `motion.css` no longer strips `:hover` / `:active` transform outside reduced motion; `prismata.css:15` reads `var(--pr-button-pressed-offset)` instead of `1px`.
  - `lite` tier retains all neumorphic shadows, bulge, and squeeze; `forced-colors` clears shadows (`box-shadow: none !important`).
  - Run -> FAIL.
- [ ] Implement CSS rules carefully inside `@layer prismata.component` in `prismata.css` (and remove conflicting `transform: none` in `motion.css:16, 18`), preserving all existing selectors required by `tests/core-contracts.cjs` and `tools/build-surface-recipes.cjs`.
- [ ] Run `HOME=/tmp npm test` -> PASS. Restore date-only `validation/token-checks.json` and commit.

---

### Task 6: Held / Loading state, 3-track transitions, leading/centred ring, R-12 & R-13 still frames

**Files:** Modify `packages/npm/assets/prismata.css`, `packages/npm/assets/prismata-fidelity.css`, `packages/npm/assets/motion.css`, `tests/core-contracts.cjs`, `tests/states.test.mjs`.

- [ ] Write failing contract tests asserting:
  - `[aria-busy="true"]` on buttons/controls (and `data-prismata-state="held"`) applies `--pr-button-loading-shadow`, `--pr-button-loading-offset` (`0px`), `lightOpacity` (`0.5`), and stays interactive-looking (no `0.55` disabled opacity!).
  - Growing container (`grid-template-columns` / inline-grid slot) opens `25px` (`16px` ring + `9px` gap) before the label when busy (`1200ms linear` turn `R-11`), with 3-track enter/exit transitions matching `seed.control.states.loading.transitions` (`0ms+293ms` width / `0ms+213ms` shape / `120ms+120ms` ring on enter; `0ms+160ms` ring / `80ms+293ms` width / `80ms+213ms` shape on exit).
  - Icon-only loading controls (`:has(> .pr-indicator:only-child)`, `.icon-only[aria-busy="true"]`, or empty label slot) keep `gap: 0` and centre the `16px` ring (`R-50`).
  - Tinted pads (`.primary`, `.secondary`) switch ring ink to `--pr-on-primary` / `--pr-on-secondary` over `28%` track; neutral/quiet/danger pads use the prismatic `decorative → companion` comet over `edge`.
  - Reduced motion freezes the 3 tracks immediately, shows the static partial arc at rest rotation (`progress.frames[0]`, `R-12`), and holds indeterminate `.pr-progress` / `[role=progressbar]` on a centred 40% segment (`left: 30%; width: 40%`, `R-13`).
  - Run -> FAIL.
- [ ] Implement held/loading rules, `@keyframes` spin, icon-only centering, tinted-pad ink overrides, 3-track transitions, and reduced-motion still frames (`R-12`/`R-13`) in `prismata.css` (and `motion.css` reduced-motion overrides).
- [ ] Run `HOME=/tmp npm test` -> PASS. Restore date-only `validation/token-checks.json` and commit.

---

### Task 7: Selected tint (`R-31`/`R-39`/`R-40`), Stage 1 dark leftovers, universal `data-prismata-state`, and passive `raised`

**Files:** Modify `packages/npm/assets/prismata.css`, `packages/npm/assets/prismata-fidelity.css`, `packages/npm/tokens/catalogue/02-navigation.json`, `04-selection.json` / `03-actions.json` / `05-inputs.json` (adding dipped `pressed` state to `button-group`, `copy-button`, `rating`, `file-input` per `R-48 19A` where missing), `tests/core-contracts.cjs`, `tests/states.test.mjs`.

- [ ] First check which of `button-group`, `copy-button`, `rating`, `file-input` lack `"pressed"` in `packages/npm/tokens/catalogue/*.json` and inspect lines `102, 421, 965, 1011, 1021, 1041, 2319, 2329` in `prismata.css`.
- [ ] Write failing contract tests asserting:
  - Selected tint (`--pr-selected-tint`: `85%` light / `100%` dark `primary-soft` under labels & glyphs) on dipped selected controls (`.pr-chip[aria-selected="true"]`, `.pr-choice[aria-checked="true"]`, `input[type=checkbox]:checked`, selected segment/day, indeterminate checkbox) while swatches (`[data-swatch]` / `.pr-swatch`) dip + ring with no tint (`16A`).
  - Stage 1 dark resting leftovers fixed across all 8 palettes (`R-34`, `R-44 4A`): `.pr-resin::after` (`--pr-resin-inner-light`), control `::after` (`--pr-resin-inner-light`), `.pr-field-shell` + resting dipped wells (`--pr-shadow-dipped` at rest `9A`), `input:is([type=checkbox],[type=radio])` (`prismata.css:965`), `input[type=range]` tracks & thumbs (`prismata.css:1011, 1021, 1041`), and `.pr-choice` / `.pr-choice.outline` (`prismata.css:2319, 2329`) use record-derived dark edge/contact tokens instead of plain white or lighter dark plum.
  - `[data-prismata-state="rest|convex|dipped|selected|held|quiet|raised|lift"]` (`P-40 A`) works consistently across surfaces/controls, including passive `raised` bulge (`R-35`, `R-51 2a`).
  - `button-group`, `copy-button`, `rating`, `file-input` include `"pressed"` in their catalogue states (`R-48 19A`).
  - Run -> FAIL.
- [ ] Implement CSS updates and catalogue additions, rebuild with `npm run build`, and run `HOME=/tmp npm test` -> PASS. Restore date-only `validation/token-checks.json` and commit.

---

### Task 8: Skeleton bone & 40% group-spanning prismatic glint (`R-8`, `R-44 5A`)

**Files:** Modify `packages/npm/assets/prismata.css`, `packages/npm/assets/motion.css`, `tests/core-contracts.cjs`, `tests/states.test.mjs`.

- [ ] Write failing contract tests verifying:
  - Skeleton fill uses `var(--pr-skeleton-bone)` (`surfaceAlt` in light, mixed `12%` toward `text` in dark `R-44 5A`).
  - `@property --pr-glint-x` (`syntax: '<length>'`, `inherits: true`, `initial-value: 0px`) sweeps linearly over `1200ms` (`var(--pr-flow)`) across `.pr-skeleton` / `[data-prismata-skeleton]` container from `-0.2 * width` to `1.2 * width`, and each bone shape positions `background-position-x: calc(var(--pr-glint-x) - var(--pr-shape-left, 0px))` over `--pr-skeleton-width` (`02-mechanisms.md §10`), using `var(--pr-skeleton-glint)`.
  - Reduced motion stops `--pr-glint-x` animation and removes the glint background image, keeping `--pr-skeleton-bone`.
  - Run -> FAIL.
- [ ] Implement `.pr-skeleton` / `.pr-skeleton-item` rules and reduced-motion guards in `prismata.css` / `motion.css`.
- [ ] Run `HOME=/tmp npm test` -> PASS. Restore date-only `validation/token-checks.json` and commit.

---

### Task 9: Documentation, contracts, and changelog updates

**Files:** Modify `packages/npm/docs/{components,materials,motion,motion-components,accessibility,adoption}.md`, `libraries/CONTRACT.md`, `CHANGELOG.md`, `tools/build-reference.cjs`, `tests/words.test.mjs`, `tools/validate-docs.cjs`.

- [ ] Document Stage 3 states & neumorphic architecture:
  - 10 state families (`rest`, `convex`, `dipped`, `held`, `quiet`, `signal`, `focus`, `lift`, `content`, `raised`), `stateFamilyFor()`, and `data-prismata-state` (`P-40 A`)
  - `packages/npm/tokens/states.json` (`./states`) contract for SwiftUI, Compose, and Rust (`P-38 A`)
  - `.pr-button-face` bulge markup + bare-button fallback (`P-39 A`), `1px` pressed pad squeeze, selected tint (`85%`/`100%`), held growing container & R-12/R-13 still frames, skeleton group-spanning glint, R-44 `1A–5A` (`P-41 A` neutral palette boost), passive `raised` 5 parts, and dipped `pressed` 4 catalogue entries
  - `CHANGELOG.md` `[Unreleased]` entries citing every ruling (`R-3`, `R-6`, `R-8`, `R-11`–`R-13`, `R-28`, `R-31`, `R-34`, `R-35`, `R-39`, `R-40`, `R-44`, `R-48`, `R-50`, `R-51`, `P-38 A`–`P-41 A`).
- [ ] Verify `HOME=/tmp npm --prefix /Users/princess/Development/prismata/core-next test` (`validate-docs`, `words.test.mjs`, `verify-package`, all 45+ node tests & 80+ contracts) -> PASS. Restore date-only `validation/token-checks.json` and commit.

---

### Task 10: Visual & pixel verification against Sketch, `a11y.mjs`, PR review (`P-36 A`), and PR into `next`

**Files:** Create `tests/fidelity/states.html`, `tests/fidelity/states.mjs`. Modify `tests/fidelity/a11y.mjs`.

- [ ] Create `tests/fidelity/states.html` rendering all button states (`default`, `hover` with `.pr-button-face` + bare fallback, `pressed`, `loading` with label & icon-only, `selected` tinted chip/checkbox, `disabled` quiet, `raised` passive, skeleton group glint, progress indeterminate, and dark field/range/choice controls) across all 8 palettes × 2 modes (`?palette=...&mode=...&tier=...`).
- [ ] Write `tests/fidelity/states.mjs` verifying in Chromium (`--use-angle=metal`, `deviceScaleFactor: 2`):
  - Zero console/page errors across all 8 palettes × 2 modes (and `lite` / `baseline` / `full`)
  - Exact computed shadow, gradient, offset (`-1px` / `+2px`), pad inset (`8px` / `9px`), `25px` loading slot vs centred `0px`-gap icon-only slot, skeleton glint position across shapes, R-44 dark boost in Graphite & Fog, R-44 dark danger hover red rim, R-12/R-13 frozen frames under `prefers-reduced-motion: reduce`, and visual inspection of captured PNGs against Sketch's `exports/review/button-all-palettes-{light,dark}.png`, `button-loading-prism-*.png`, and `bar-still-frame-prism-*.png`.
- [ ] Extend `tests/fidelity/a11y.mjs` to include `'states.html'` and run `node tests/fidelity/a11y.mjs` -> **0 differing pixels** across every tier & accessibility mode (`reduced transparency`, `opaque effects`, `forced colours`).
- [ ] Run `HOME=/tmp npm --prefix /Users/princess/Development/prismata/core-next test`, `node tests/fidelity/glass.mjs`, `node tests/fidelity/a11y.mjs`, and `node tests/fidelity/states.mjs`. Compare `npm pack --dry-run --json` against `origin/next`.
- [ ] Invoke a separate `research` PR review subagent (`P-36 A`) to audit `origin/next..HEAD` on `realign/states`, fix any valid findings, re-run all verification suites, push `realign/states`, and open the Stage 3 PR into `next` for Meridian's merge.

---

## Claude's calls & Not in this plan

- **In Stage 3 (called out cleanly):** Extending `core/state.js` with `stateFamilyFor()` alongside `[data-prismata-state]` (`P-40 A`), applying `1.6×` dark neutral boost to low-chroma generated palettes (`chroma ≤ 0.03`, `P-41 A`), and publishing default-elevation resolved RGBA arrays inside `tokens/states.json` (`P-38 A`).
- **Not in Stage 3 (left for Stages 4–7):**
  - Stage 4: The 67 ×2 motion recipes, 4-track (`bend`, `depth`, `groove`, `tint`) animations on component entrances/exits, part-way frames (`R-36`, `R-45`), and `MD-43` / `MA-1` validators.
  - Stage 5: 8 spacing floors (`R-41`, `R-46`), `12pt` field rim (`R-50`), and colour atmosphere `15–100` (`R-52`, `R-54`).
  - Stage 6: Framing the remaining unframed catalogue entries (`tools/unframed.json` -> `0`) and platform register updates (`platforms/`).
  - Stage 7: Conformance ports in React, `prismata-preview`, and Rust.
