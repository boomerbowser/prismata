# Spacing Floors and Colour Atmosphere (Realignment, Stage 5) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: open questions answered 15 December 2026 (`P-46 A`, `P-47 A`, `P-48 A`); built under the brief's go-ahead to proceed once Stage 4 merged and these were answered.**

> 1A, 2A, 3A, 4A

— Meridian, 15 December 2026, answering: 1 (merge PR #34 once its check passes: A), 2 (`P-46`), 3 (`P-47`), 4 (`P-48`).

**Goal:** `@prismata/core` on `next` enforces the **8 spacing floors (`S-1`–`S-8`) and 5 rules (`S-9`–`S-13`)** across `comfortable` and `compact` densities plus small controls `< 44pt` (`R-41`, `R-46`), applies the **12pt comfortable / 4pt compact field rim (`R-50`)** across the 22 Text fields & Selects + 3 commerce fields while keeping 16pt on Files/Sliders/Pickers/Choices/Popovers, and moves **Colour Atmosphere `15–100` (default `100`, replacing core `90`)** with OKLab/OKLCH half-chroma clamping into tokens, `prismata.js`, `prismata.css`, and build checks (`R-52`, `R-54`).

**Architecture:** `values.json` gains `spacing.floors.{comfortable,compact,small}`, `spacing.fieldRim`, `atmosphere.range` (`[15, 100]`, default `100`), and `colourAtmosphere.kinds` (`backdrop`, `light`, `shade`, `fixed`). `prismata.js` resolves palette colours dynamically by atmosphere level `L` (`t = L / 100`, OKLCH chroma scaled by `max(t, 0.5)` for `light` & `shade` roles while `fixed` and `focus` stay invariant), emits `--pr-atmosphere-level` / `--pr-atmosphere-hue`, and clamps density padding tokens against `S-1`–`S-11`. `tools/check-spacing.cjs` (`S-13`) fails builds under any floor, and `tools/check-atmosphere.cjs` verifies `100` / `50` / `15` parity against `baseline/tools/atmosphere.mjs`.

**Spec:** `baseline/handoff/01-changes.md` (§344–411), `baseline/handoff/06-colour-atmosphere.md`, `baseline/record/seed.json` (`spacingProposal`, `colourAtmosphere`, `colourAtmosphereRuled`), `baseline/tools/{atmosphere,audit-spacing,check-atmosphere,check-spacing}.mjs`.

---

## Global constraints & open questions (ask Meridian before building)

- **Atmosphere scale change (`R-52 3A`):** Core's `15–90` (default `90`) becomes `15–100` (default `100`), so a stored atmosphere setting of `90` reads as `100` (`coreValue = level * 0.9`, clamped `[15, 100]`).
- **Fixed roles invariant (`R-52 5A`):** `primary`, `onPrimary`, `primarySoft` (`selectedTint`), `text`, `muted`, signals, `focus` halo, `rim`, and `--pr-dialog-rim` **never** lose chroma or luminance when atmosphere drops (`3.30–3.94:1` dark dialog rim over Sky preserved at `15`, `50`, `100`).
- **Two-decimal precision exception (`06-colour-atmosphere.md §"One difference, named"`):** Computing `canvas 70% toward black` from fixed `canvas` vs draining resolved dark `elevation` shades differs by at most `2/255`; both are explicitly permitted by `check-atmosphere`.

### Open Questions (`P-46` to `P-48`, recommendation A first)
- **P-46. CSS runtime evaluation of Colour Atmosphere below 100 (`--pr-atmosphere-level`)**
  - **A (Recommended):** Compute exact derived hex/rgba values in `Prismata.resolve({ atmosphere })` (for JS/Swift/Kotlin/Rust) AND emit modern CSS relative-color expressions (`oklch(from var(--pr-decorative) l calc(c * var(--pr-atmosphere-hue)) h / alpha)` and `rgb(from var(--pr-atmosphere-one) ...)`) gated on `@supports (color: oklch(from red l c h))` in `prismata.css` for pure-CSS dynamic scoping.
  - **B:** Require `Prismata.resolve({ atmosphere })` for dynamic atmosphere levels, keeping static `--pr-*` properties at `100` in pure CSS.
- **P-47. Development-mode warning when a component clamps a value up to a spacing floor (`S-10`)**
  - **A (Recommended):** Clamp in CSS (`max(var(--pr-floor-*), ...)`) automatically so no rendered element drops below a floor, AND fail Node/CI builds in `tools/check-spacing.cjs` (`S-13`) whenever any token, surface recipe, or fixture violates `S-1`–`S-12` across `comfortable`, `compact`, `small`, and `fieldRim`.
  - **B:** Only emit build-time errors in `tools/check-spacing.cjs`, without CSS `max()` defensive clamping.
- **P-48. Backwards compatibility for callers passing `atmosphere <= 90` expecting 3.x normalization**
  - **A (Recommended):** Normalize `[15, 100]` with default `100` (per `R-52 3A` baseline authority) and log a deprecation note in `CHANGELOG.md` + `adoption.md` noting the `15–90` -> `15–100` scale change.
  - **B:** Provide an opt-in legacy `atmosphereScale: '3.x'` flag in `Prismata.normalize()`.

---

### Task 1: Branch & prerequisite
- [ ] Sync `core-next/` on `next` (after Stage 4 merges) and branch `git switch -c realign/spacing-atmosphere origin/next`, merging `origin/main`.

### Task 2: Spacing floors, `fieldRim`, & Atmosphere `15–100` in `values.json`
- [ ] Add `spacing.floors` (`comfortable`: `textEdge: 24, textLine: 16, edge: 16, corner: 8, gap: 16, nest: 16, beside: 16, mark: 4`; `compact`: half; `small`: `< 44px` target rules), `spacing.fieldRim` (`comfortable: 12`, `compact: 4`, 25 component IDs), `default.atmosphere: 100`, `atmosphere.range: [15, 100]`, and `colourAtmosphere.kinds` to `values.json` with `changes-from-3.2.2.json` entries (`R-41`, `R-46`, `R-50`, `R-52`).
- [ ] TDD in `tests/spacing-atmosphere.test.mjs` -> FAIL, implement in `tools/build-tokens.cjs` / `values.mjs`, run `npm test` -> PASS, commit.

### Task 3: Field rim (`R-50`) & Spacing floors (`S-1`–`S-12`) in CSS & tokens
- [ ] Update `packages/npm/assets/prismata.css` (`--pr-field-rim: 12px` / `4px` compact, preserving `24px` textEdge inside wells, `44px` well height -> `68px` total single-line field, keeping `16px` on pickers/files/sliders/choices/popovers, and applying `12px` to commerce `address-form`, `coupon-input`, `sort-select`) and surface padding tokens (`--pr-floor-*`).
- [ ] Create `tools/check-spacing.cjs` (`S-13`) + planted-fault test (drop one surface padding/rim below floor -> fail) and add to `package.json` `test`. Commit.

### Task 4: Colour Atmosphere `15–100` OKLab/OKLCH resolution in `prismata.js` & CSS
- [ ] Write failing tests comparing `Prismata.resolve({ palette, atmosphere: L }, mode)` (`L ∈ {15, 30, 50, 75, 100}` across all 8 palettes × 2 modes) directly against `baseline/tools/atmosphere.mjs` `derive()`, verifying fixed roles (`primary`, `primarySoft`, `focus`, signals, `rim`), dark pressed edge depth (`>= 85%` at `15`), dark Sky dialog rim contrast (`>= 3.0:1`, `3.30–3.94:1`), and `oklch` CSS rules (`P-46 A`).
- [ ] Implement OKLab/OKLCH chroma transform in `packages/npm/assets/prismata.js` + `prismata.d.ts`, `prismata.css`, `tools/check-record.mjs`, and `tools/check-atmosphere.cjs`. Verify `npm test` -> PASS and commit.

### Task 5: Docs, Chromium verification (`tests/fidelity/spacing-atmosphere.mjs`), review, & PR
- [ ] Document `S-1`–`S-13`, `12pt` field rim, and Colour Atmosphere `15–100` in `packages/npm/docs/{components,colors,accessibility,adoption,tokens}.md` and `CHANGELOG.md`.
- [ ] Verify rendered fields (`68px`), spacing across comfortable/compact/small densities, and atmosphere `15`/`50`/`100` scenes (light & dark, 8 palettes, Sky dialog rim `>= 3:1`) in Chromium + `a11y.mjs` + `states.mjs` + `glass.mjs`, run `research` PR review (`P-36 A`), push `realign/spacing-atmosphere`, and open PR into `next`.

---

## Not in this plan
- Framing the 59 remaining unframed catalogue entries & flipping authority / 4.0 doc rewrite (Stage 6); React / preview / Rust ports & `B-7` tolerances (Stage 7); CI `.sketch` extractor (Stage 8).
