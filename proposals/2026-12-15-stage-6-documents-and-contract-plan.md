# Documents, Framing Completion, and Contract (Realignment, Stage 6) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: open questions answered 15 December 2026 (`P-49 A`, `P-50 A`); built under the brief's go-ahead to proceed once Stage 5 merged and these were answered.**

> 1A, 2A, 3A

— Meridian, 15 December 2026, answering: 1 (merge PR #35 once its check passes: A), 2 (`P-49`), 3 (`P-50`).

**Goal:** Complete **Stage 6 (M6)**: resolve all remaining unframed Haze/Stone entries in `tools/unframed.json` (`59 -> 0` unexpected unframed components per `R-9`, `R-10`), update every specification chapter and `catalogue/*.json` to `@prismata/core` v4.0 authority, rewrite `libraries/CONTRACT.md` & `libraries/parity.json` with the `B-8` availability vocabulary and `B-11` native platform systems (`HIG`, `Material 3`, `Fluent`), create the `platforms/` register (`B-9`), flip visual authority from historical screenshots to the Sketch baseline (`B-3`), and prepare the first `4.0.0-alpha.1` pre-release tag (`P-16`).

**Architecture:** All remaining CSS & catalogue material rules for the 59 entries in `tools/unframed.json` are completed cleanly (distinguishing standalone surfaces framed in Resin/Frost vs true inline/child fills, rows, tracks, and marks inside framed parents). `tools/validate-stacking.cjs` enforces zero `stage: 6` waivers remaining. `libraries/parity.json` and `platforms/*.json` establish one auditable contract across Web, React Native, SwiftUI, Compose, and Rust.

**Spec:** `baseline/handoff/03-rules-and-documents.md` (§2–6), `baseline/handoff/05-sequence.md` (§1 Step 8), `proposals/2026-12-03-baseline-outside-the-web.md` (`B-3`, `B-8`, `B-9`, `B-10`, `B-11`), `proposals/2026-12-08-organisation-and-distribution-design.md` (§3), `tools/unframed.json`.

---

## Global constraints & open questions (ask Meridian before building)

- **Authority flip (`B-3`, `B-10`):** `AGENTS.md`, `DESIGN.md`, `PRODUCT.md`, `libraries/CONTRACT.md`, and `packages/npm/docs/*.md` state the Sketch baseline and `baseline/record/seed.json` as the visual and numeric authority ("upstream means into the baseline first", recipes read from the record), keeping `approved-crystal` as historical record.
- **Availability vocabulary (`B-8`):** Every parity entry across platforms uses one of `prismata`, `native-styled`, `native-substitute`, `platform-only`, `not-applicable` in `libraries/parity.json` & `platforms/`.
- **Benchmarks (`B-11`):** `packages/npm/docs/catalogue.md` & `tools/build-catalogue.cjs` keep `Mantine`, `MUI`, and `Ant Design` while adding `HIG`, `Material 3`, and `Fluent` parity benchmarks.

### Open Questions (`P-49` to `P-50`, recommendation A first)
- **P-49. Final classification of the 59 entries currently in `tools/unframed.json`**
  - **A (Recommended):** Frame standalone cards, banners, alerts, inline confirms, accordion containers, and standalone tiles/blocks in Resin or Frost per `R-9`/`R-10` and `surfaces.stacking`, while keeping only proven sub-parts (`indicator`, `text`, `progress`, list rows, table cells, chart primitives strictly rendered inside an outer framed parent) explicitly marked `partOf` in `surfaces.json` + `validate-stacking.cjs` (removing the transitional `stage: 6` waiver list `unframed.json`).
  - **B:** Wrap even child/sub-part primitives individually unless explicitly tagged in HTML.
- **P-50. Cutting `4.0.0-alpha.1` pre-release (`P-16`)**
  - **A (Recommended):** Bump `packages/npm/package.json` version to `4.0.0-alpha.1` (matching `prismata.tokens.json`, `prismata.js`, `prismata-theme.css`, and `CHANGELOG.md` `[4.0.0-alpha.1]`) in the final task of Stage 6 so Stage 7 web/library conformance consumes an explicit `4.0.0-alpha.1` package without publishing to npm prematurely (`Meridian` publishes/tags).
  - **B:** Keep version `3.2.2` through Stage 7 and only bump to `4.0.0-alpha.1` after Stage 7 web conformance passes.

---

### Task 1: Branch & Stage 5 prerequisite
- [ ] Sync `core-next/` on `next` (after Stage 5 merges), `git switch -c realign/docs-and-contract origin/next`, and merge `origin/main`.

### Task 2: Resolve all `tools/unframed.json` Stage 6 framing items (`R-9`, `R-10`)
- [ ] Audit every `stage: 6` component in `tools/unframed.json` against Sketch (`06 Data display`, `07 Layout`, `08 Charts`, `09 Media`, `10 Blocks`):
  - Add CSS Resin/Frost frame recipes & surface arrays (`["frost", "haze"]`, `["resin", "haze"]`, `["resin", "stone"]`) in `packages/npm/assets/prismata.css` and `packages/npm/tokens/catalogue/*.json`.
  - Update `tools/validate-stacking.cjs` to refuse any unframed standalone component without `partOf` in `surfaces.json`, bringing transitional Stage 6 waivers to `0`.
- [ ] Run `HOME=/tmp npm test` (including `validate-stacking.cjs` & `build-surface-recipes.cjs`) -> PASS and commit.

### Task 3: Platform register (`platforms/`), `B-8` availability, & `B-11` catalogue benchmarks
- [ ] Create `platforms/{web,react-native,swiftui,compose,rust}.json` matching `baseline/record/seed.json` exports & `B-8` availability vocabulary (`prismata`, `native-styled`, `native-substitute`, `platform-only`, `not-applicable`).
- [ ] Update `packages/npm/tokens/catalogue/*.json` & `tools/build-catalogue.cjs` with `HIG`, `Material 3`, and `Fluent` parity fields (`B-11`) alongside `Mantine`/`MUI`/`Ant Design`, regenerating `libraries/parity.json` & `packages/npm/docs/catalogue.md`.
- [ ] Add schema/coverage checks in `tools/validate-docs.cjs` and `tests/core-contracts.cjs`, verify `npm test` -> PASS, and commit.

### Task 4: Authority flip & full 4.0 documentation rewrite (`B-3`, `B-10`)
- [ ] Rewrite `libraries/CONTRACT.md` ("Measure against the Sketch baseline", record authority, `B-8` availability), `packages/npm/docs/{principles,materials,components,colors,accessibility,motion,motion-components,adoption,tokens}.md` (adding "Components grow to contain their indicators", "Elevation carries priority", `states.json`, `S-1`–`S-13`, `12pt` field rim, Colour Atmosphere `15–100`, deprecated `mirage*` migration notes), and update untracked template / repo docs where versioned (`AGENTS.md`, `README.md`, `libraries/README.md`).
- [ ] Verify `tools/validate-docs.cjs` & `tests/words.test.mjs` pass cleanly and commit.

### Task 5: Pre-release version alignment (`4.0.0-alpha.1` if P-50 A), verification, review, & PR
- [ ] Align `packages/npm/package.json` version (if `P-50 A`), re-run `npm run build:tokens && HOME=/tmp npm test`, `tests/fidelity/{glass,states,spacing-atmosphere,a11y}.mjs`, verify `npm pack --dry-run --json` matches clean Stage 6 diff, run `research` PR review (`P-36 A`), push `realign/docs-and-contract`, and open PR into `next` for Meridian's merge (stopping before any npm publish or git tag).

---

## Not in this plan
- Updating React (`web/`), `sites/design-system`, `rust/`, `swiftui/`, `compose/`, or `native/` implementations & running web conformance pixel tolerances (Stage 7); CI `.sketch` extractor (Stage 8).
