# Motion (Realignment, Stage 4) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: approved 15 December 2026.** Open questions answered (`P-43 A`, `P-44 A`, `P-45 A`), and the plan approved:

> Merge and start

— Meridian, 15 December 2026, asked whether to merge PR #32 and start building Stage 4.

> All A

— Meridian, 15 December 2026, answering the batch of four sent with the Stage 3 report: 1 (merge PR #33, then #32: A, Meridian reviews and merges), 2 (`P-43`), 3 (`P-44`), 4 (`P-45`).

**Goal:** `@prismata/core` on `next` adopts the Sketch baseline's doubled motion timings & distances (`R-42`, `R-45`), all **67** motion recipes (`60` redesigned + `7` added `MA-1`), the **11** volume-preserving `MD-43` recipe redraws, **4** neumorphic material tracks (`bend`, `depth`, `groove`, `tint` — `NM-2`), multi-track loading enter/exit transitions (`R-7`), `Frost` correction for `menu`/`popover`/`tooltip`/`toast` (fifth batch `19A`), settled + part-way movement frames (`R-36`), and timing rules **`T-1` to `T-5`** enforced in `tools/validate-motion.cjs`.

**Architecture:** `values.json` carries the doubled base durations (`material`, `liquid`, `flow`, `departure`, `press`, `state`, `spatial`, `exit`) and distances (`panel`, `floating`, `content`, `exit`, `depth`, `feather`) plus `T-1`–`T-5` validator bounds. `packages/npm/tokens/motion-recipes.json` gains explicit optional `tracks` (`bend`, `depth`, `groove`, `tint`) and multi-track loading definitions alongside existing `keyframes` + fitted springs (`tools/fit-springs.cjs`). `packages/npm/assets/core/presets.js` and `motion.js` execute both transform motion and neumorphic track interpolation without losing volume conservation (`AREA_TOLERANCE = 0.005`) or hardware compositing fallbacks.

**Spec:** `baseline/handoff/01-changes.md` (§323–385), `baseline/handoff/02-mechanisms.md` (§7–9), `baseline/handoff/03-rules-and-documents.md` (§1), `baseline/handoff/05-sequence.md` (§3.5, §3.7), `baseline/record/seed.json` (`motionProposal`, `motionRedesign`, `motionAdded`, `neumorphicMotion`, `materialForms.partWay`).

---

## Global constraints & open questions (ask Meridian before building)

- **Continuous indicators stay at 1200ms (`R-11`, `R-42`):** compositions and loops (`activity-turn`, `activity-travel`, `skeleton-sweep`) keep their 1200ms period and linear timing.
- **Departure rule (`T-4`, `R-45`):** a departure runs `0.6667×` to `0.80×` of its arrival (e.g. `menu-out` & `popover-out` become `827ms`), never longer than arrival and never under two-thirds.
- **Scale ceiling (`T-3`, `R-45`):** touch squash/bulge reaches at least `4%`, press reaches at least `8%`, and none exceeds `12%` unless already deeper in the approved baseline.

### Questions (`P-43` to `P-45`), answered `P-43 A`, `P-44 A`, `P-45 A` (15 December 2026)
- **P-43. Track format in `motion-recipes.json` for `NM-2` material tracks (`bend`, `depth`, `groove`, `tint`)**
  - **A (Recommended):** Add an optional `tracks` object (`{ bend, depth, groove, tint }`) and multi-track `parts` array (for loading enter/exit `width`/`shape`/`ring`) on each recipe in `motion-recipes.json`, while keeping `keyframes` intact for non-neumorphic callers and `presets.js`.
  - **B:** Represent each material track as separate standalone recipes grouped only by naming prefix (`button-loading-width-in`, etc.).
- **P-44. How `motion.js` drives `bend` (`hover`/`pressed` shadow ratios) mid-keyframe on the web**
  - **A (Recommended):** Animate CSS custom-property weights / opacity on layered pseudo-elements or computed `Prismata.resolve()` keyframes between Stage 3's geometry-aligned `default`, `hover`, and `pressed` shadows (`02-mechanisms.md §7`), disabling shadow animation on low-power / `prefers-reduced-motion` while preserving full motion in `baseline`/`full`.
  - **B:** Swap discrete resting/bent classes only at keyframe boundaries (`0%`, `50%`, `100%`) instead of continuous interpolation.
- **P-45. Validator enforcement strictness for `T-1`–`T-5` in `tools/validate-motion.cjs`**
  - **A (Recommended):** Enforce all five rules (`T-1` immediate zero delay on touch/interaction starts except staged sub-tracks like loading ring `120ms`; `T-2` `>= 160ms` inter-keyframe span on active presses/touches; `T-3` `0.04`/`0.08`/`0.12` deformation bounds; `T-4` `0.6667–0.80` arrival/departure ratio; `T-5` touch < arrival <= material composition ordering) with an explicit allowlist only for baseline exceptions (`loading` ring fade delay `120ms`, continuous loops).
  - **B:** Emit warnings instead of build failures on `T-3` and `T-4`.

---

### Task 1: Branch & Stage 3 prerequisite
- [ ] Sync `core-next/` on `next` (after Stage 3 merges) and branch `git switch -c realign/motion origin/next`, merging `origin/main` so approved Stage 4 docs/plan are local.

### Task 2: Double durations & distances in `values.json` (`R-42`, `R-45`)
- [ ] Write failing test in `tests/motion.test.mjs` asserting baseline tokens in `values.json` (`motion` & `motion.distance`), `T-1`–`T-5` bounds in tokens, and `changes-from-3.2.2.json` entries for `R-42` / `R-45`.
- [ ] Update `values.json`, rebuild tokens (`npm run build:tokens`), verify `check-record.mjs` and `validate-tokens.cjs` pass, and commit.

### Task 3: Redesign `11` `MD-43` recipes + correct `menu`/`popover`/`tooltip`/`toast` material to `Frost`
- [ ] Write failing test checking volume conservation (`sx * sy ≈ 1`) on all 11 `MD-43` recipes (`icon-turn`, `page-in`, `page-out`, `media-in`, `carousel-next`, `carousel-previous`, `drag-pickup`, `frost-unfold`, `haze-tide`, `stone-contour`, `mark-in`), Frost material on `menu`, `popover`, `tooltip`, `toast` (`fifth batch 19A`), and updated doubled durations/distances across all existing 60 recipes.
- [ ] Update `packages/npm/tokens/motion-recipes.json`, re-fit every recipe's spring via `node tools/fit-springs.cjs --write`, verify zero stale/mismatched springs, and commit.

### Task 4: Add the `7` `MA-1` recipes & loading multi-track recipes (`R-7`, `R-51 3a`)
- [ ] Add `release` (`260ms`), `hover-out` (`560ms`), `raise-complete` (`480ms`), `dialog-in` (`720ms`), `dialog-out` (`480ms`), `popover-reposition` (`520ms`), `window-resize` (`600ms`), plus loading enter (`340ms` total / 3 tracks) and exit (`380ms` total / 3 tracks) recipes to `motion-recipes.json` and catalogue mappings (`07-overlays.json`, `03-actions.json`, `10-layout.json`).
- [ ] Re-run `fit-springs.cjs --write`, ensure `build-catalogue.cjs` finds `0` orphaned recipes and `0` unclaimed `MA-1` recipes, and commit.

### Task 5: Upgrade `tools/validate-motion.cjs` with `T-1`–`T-5` & spring/volume checks
- [ ] Write planted-fault tests verifying `validate-motion.cjs` rejects violations of `T-1` (non-zero interaction start delay), `T-2` (press peak < 160ms), `T-3` (deformation < 4% or > 12% without recorded baseline exception), `T-4` (departure outside `[0.6667, 0.80]` of paired arrival), and `T-5` (wrong category duration ordering).
- [ ] Implement `T-1`–`T-5` in `tools/validate-motion.cjs`, run `npm test`, restore date-only `validation/token-checks.json`, and commit.

### Task 6: Implement `NM-2` 4-track material choreography (`bend`, `depth`, `groove`, `tint`) in `presets.js` & `motion.js`
- [ ] Encode `seed.neumorphicMotion` rules (`swing` ratio `distanceFromRest / pressDeepestDistance`, arrival/departure depth progression across `flat -> content -> panel -> float` per resting material, `groove` dipped loader tracks, `tint` fade-in with dip, and the 19 `faceless` recipes where only depth/tint apply) in `packages/npm/assets/core/presets.js` + `presets.d.ts` and `packages/npm/assets/motion.js`.
- [ ] Add part-way settled frame snapshot helpers (`materialForms.partWay`, `fraction: 0.5`) for static testing & previews, verify reduced motion jumps to settled end values immediately, and commit.

### Task 7: Documentation, verification (`tests/fidelity/motion.mjs`), review, & PR
- [ ] Update `packages/npm/docs/{motion,motion-components,catalogue}.md` (`67` recipes, `R-42`/`R-45`, `NM-2` tracks, `T-1`–`T-5`, R-12/R-13 continuous policies, `Frost` overlay recipes) and `CHANGELOG.md`.
- [ ] Verify in Chromium (`tests/fidelity/motion.mjs`) at storyboard frame times (`loading` enter `0, 80, 160, 240, 340ms`; exit `0, 80, 160, 240, 380ms`; arrival depth steps; volume conservation), run `HOME=/tmp npm test`, run independent `research` reviewer (`P-36 A`), push `realign/motion`, and open PR into `next`.

---

## Not in this plan
- Spacing floors & `12pt` field rim (Stage 5); colour atmosphere 15–100 (Stage 5); resolving remaining unframed catalogue entries & 4.0 doc/authority flip (Stage 6); React/preview/Rust conformance (Stage 7); `.sketch` CI extractor (Stage 8).
