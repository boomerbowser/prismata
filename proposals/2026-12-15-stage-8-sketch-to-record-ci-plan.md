# Sketch to Record in CI (Realignment, Stage 8) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: started 20 December 2026.** Meridian asked to "make headway into Stage 8" and answered both open questions the same day:

> P-53: "A: Node built-in (Recommended)"
>
> P-54: "A: Commit PNGs + hashes (Recommended)"

P-54 A was asked with the repository at 495 MB, so it also answers the storage check of P-3 A for this set.

**How Task 2 is met.** `baseline/tools/check.mjs` already compares the documents' JSON with the record (swatches, material styles, text, palettes, states, spacing, motion, overlays and the rest). Task 2 therefore makes that check read the documents with Node and adds `--json-only` for a machine with no Sketch, in place of a second comparer. The two checks that read Sketch's exported pixels (R-53's dialog rim, R-52's atmosphere depth) stay on macOS. Core's tests live in `tests/`, so the extractor's test is `tests/extract-record.test.mjs`.

**Tasks 3 and 4 (20 December 2026).** The reference set is 34 pictures at 2x, 22.2 MB:
- the overlays and their accessible forms;
- glass ("Scene / Material hierarchy") and nested glass ("Scene / Frost on Resin");
- the docs hero chip, button loading, and the ring and bar still frames.

The committed documents hold no board called "7-shape glass", so the two scenes above stand in for it. The two all-palettes button boards would add 30 MB at 2x, past the size P-54 A was answered on. Meridian, asked whether to add them at 1x, at 2x or not at all, answered "C: Leave them out"; the site's runner keeps exporting that board on a Mac. Linux CI runs every check that needs only Node, through `npm test`. GitHub's hosted Mac runners have no Sketch, so the checks that need it are a documented step on a Mac (`baseline/handoff/04-verification.md`), not a CI job. Meridian kept that: "A: Documented Mac step (Recommended)".

**Goal:** Deliver **Stage 8 (`M3`)**: make the Sketch baseline self-verifying without opening Sketch.app on Linux CI by implementing a pure-Node `.sketch` ZIP/JSON extractor (`baseline/tools/extract-record.mjs`) that reads all **10** Sketch documents in `baseline/Prismata Baseline/`, verifies `baseline/record/seed.json` and `baseline/record/values.json` against the drawn documents, commits cryptographic SHA-256 reference image hashes for Sketch conformance exports, and wires automated Sketch-to-record integrity checks into `.github/workflows/verify.yml` (with Sketch-only 2× dark rim PNG pixel export runs scoped cleanly to macOS runners where Sketch 2026.3.1 runs).

**Architecture:** Sketch `.sketch` files are standard ZIP archives containing `document.json`, `meta.json`, `user.json`, and `pages/*.json`. Because `core` runs Node 22 with zero extra runtime dependencies required (or standard ZIP central-directory inflation via Node's built-in `node:zlib`), `baseline/tools/extract-record.mjs` reads every layer style, shared swatch, text style, color, shadow list, artboard geometry, and stamp directly out of the committed `.sketch` archives. CI compares extracted values against `record/seed.json` + `record/values.json` on every PR and verifies conformance reference screenshots against a committed `baseline/record/reference-hashes.json`.

**Spec:** `baseline/handoff/04-verification.md` (§1–2), `baseline/handoff/05-sequence.md` (§1 Step 4), `proposals/2026-12-13-realignment-plan.md` (§38), `.github/workflows/verify.yml`, `baseline/tools/{check.mjs,build-stamp.mjs,seed-record.mjs}`.

---

## Global constraints & open questions (ask Meridian before building)

- **No silent regeneration:** CI checks **equality** between the committed `.sketch` documents, `baseline/record/seed.json`, `baseline/record/values.json`, and `baseline/record/reference-hashes.json` — it never silently mutates `seed.json` or ignores Sketch document drift (`04-verification.md §1`).
- **Mac-only Sketch.app steps (`R-53`, `R-57`):** Exporting live `2×` dark dialog rim PNGs (`check.mjs`'s `sketchtool` 36-board export) requires Sketch 2026.3.1 on macOS (`ubuntu-latest` cannot run `sketchtool`). Linux CI verifies all `.sketch` archive geometry/styles/swatches/tokens/hashes via pure Node; macOS/local `verify-sketch` runs full `sketchtool` raster rim checks.

### Open Questions (`P-53` to `P-54`, recommendation A first)
- **P-53. Zero-dependency ZIP parsing for `.sketch` extraction**
  - **A (Recommended):** Implement a compact (~120-line) pure-Node ZIP local-file / central-directory reader using Node 22's built-in `node:zlib.inflateRawSync` in `baseline/tools/extract-record.mjs` — zero new `npm` dependencies and runs identically in offline/sandboxed environments and Linux CI.
  - **B:** Add an external npm dependency (`yauzl` / `adm-zip`) to `baseline/`.
- **P-54. Storage & scope of hashed reference pictures (`M3`)**
  - **A (Recommended):** Commit the small curated conformance PNG set (dark/light 7-shape glass, nested glass, 10 overlay scenes, button all-palettes, button loading, bar/ring still frames — ~15–25 MB total, respecting `R-47` keeping bloated intermediate `vN` exports out of git) under `baseline/record/reference/` alongside a mandatory `baseline/record/reference-hashes.json` SHA-256 manifest verified in CI.
  - **B:** Commit only hashes of local `baseline/exports/review/` files and skip reference PNG verification in remote GitHub Actions CI.

---

### Task 1: Pure-Node `.sketch` archive reader & stamp verification (`extract-record.mjs`)
- [ ] Write failing test in `baseline/tests/extract-record.test.mjs` testing reading `01 Foundations.sketch` and `04 Actions and inputs.sketch` directly via `extract-record.mjs` (swatches, shared layer styles, text styles, build-stamps) without invoking `sketchtool` or Sketch.app.
- [ ] Implement `node:zlib` ZIP reader + Sketch JSON traversal in `baseline/tools/extract-record.mjs` and confirm `extract-record.mjs` passes strictly on all 10 documents in `baseline/Prismata Baseline/`, verifying `baseline/build-stamps.json` integrity on Linux without Sketch.app. Commit.

### Task 2: Sketch-to-Record (`seed.json` & `values.json`) bidirectional diff checker (`--verify`)
- [ ] Write failing planted-fault test (mutate one shared swatch or shadow layer in an extracted Sketch JSON clone in memory -> `extract-record.mjs --verify` must exit `1` and name the drifted board/swatch/shadow).
- [ ] Compare all 8 palettes' 61 roles (`palettes`), 6 elevation levels (`content`, `panel`, `float`, `raised`, `dipped`, `focus`), signal inks, Resin/Frost blur/saturation/brightness, `button` state shadows/gradients/pad-squeeze across `8` palettes × `2` modes, `dialog` rim, `overlays` (Glimmer/Reverie/Oasis/Aura/Sky + accessible variants), and spacing sample cells directly from Sketch JSON against `baseline/record/seed.json` and `baseline/record/values.json`.
- [ ] Verify `node baseline/tools/extract-record.mjs --verify` exits `0` on clean `main`/`next` and catches every planted mismatch. Commit.

### Task 3: Reference image SHA-256 manifest (`reference-hashes.json`, `M3`, `R-47`)
- [ ] Generate `baseline/record/reference-hashes.json` covering every conformance reference PNG (`glass-*.png`, overlays, button states, loading/bar still frames, docs hero chip) with byte size + SHA-256 digest (`P-54 A`).
- [ ] Add `node baseline/tools/verify-hashes.mjs` (fails if any referenced image is missing, unhashed, or hash-mismatched) + planted corrupted-hash test. Commit.

### Task 4: Wire `.github/workflows/verify.yml` & documentation (`rules §5`)
- [ ] Update `.github/workflows/verify.yml`:
  - **Linux CI job (`ubuntu-latest`):** run `extract-record.mjs --verify`, `verify-hashes.mjs`, `npm test`, `check-record.mjs`, `check-spacing.cjs`, `check-atmosphere.cjs`, `validate-motion.cjs`, `validate-stacking.cjs`, `validate-docs.cjs`, `verify-package.cjs`, and Playwright Chromium `tests/fidelity/{glass,states,spacing-atmosphere,a11y}.mjs`.
  - **macOS Sketch job (`macos-latest` or manual workflow_dispatch when `.sketch` files change):** run `node baseline/tools/check.mjs` including `sketchtool` 2× dark rim pixel exports (`R-53`, `R-57`).
- [ ] Document the Sketch-first contributor & CI verification loop in `baseline/handoff/04-verification.md` and `baseline/REVIEW.md`, run an independent `research` review (`P-36 A`), push branch, and open PR for Meridian's merge.

---

## Not in this plan
- Modifying `.sketch` visual designs themselves (the documents remain authority `B-3`, edited via Sketch plugins only when design changes are approved).
