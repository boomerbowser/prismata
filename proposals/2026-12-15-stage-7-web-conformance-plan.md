# Web Conformance and Library Integration (Realignment, Stage 7) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: proposed 15 December 2026 (awaiting Meridian's approval & answers to P-51 to P-52).**

**Goal:** Deliver **Stage 7 (`M5`)**: upgrade Prismata React (`/Users/princess/Development/prismata/web`) and the documentation/preview hub (`/Users/princess/Development/prismata/sites/design-system`) to consume `@prismata/core` `4.0` (`next`), wire every 4.0 surface and state primitive (`.pr-overlay`, `.pr-dialog-reading`, `.pr-frost-haze`, `.pr-button-face`, `[data-prismata-state]`, `S-1`–`S-13` spacing check, `R-50` 12pt field rim, `15–100` colour atmosphere, skeleton group glint), fix the React docs homepage hero chip framing break (`baseline/handoff/03-rules-and-documents.md §4`, `7B`), run full automated Chromium conformance across all **8 palettes × 2 modes** against `baseline/exports/review/` + `read-depth-palettes.mjs`, and propose concrete **`B-7` web tolerances** for Meridian's ruling.

**Architecture:** `web/` (`@prismata/react`) and `sites/design-system` consume `@prismata/core` `4.0` via workspace/package imports (`./core`, `./states`, `./surfaces`, `./css`, `./fidelity`, `./motion`). A dedicated conformance runner (`tests/conformance/run.mjs`) renders Sketch conformance scenes in `@prismata/react` and `sites/design-system` in Chromium (`--use-angle=metal`), executes `baseline/tools/read-depth-palettes.mjs` against `baseline/exports/review/depth-reading-palettes.txt`, measures pixel & perceptual delta (`ΔL*`, `ΔC*`, `RGB mean diff`), and outputs a clean conformance report for Meridian's `B-7` ruling before React Native, SwiftUI, Compose, and Rust ports execute their own Stage 7 library plans.

**Spec:** `baseline/handoff/04-verification.md` (§2–4), `baseline/handoff/05-sequence.md` (§1 Step 7 & Step 9), `baseline/exports/review/depth-reading-palettes.txt`, `proposals/2026-12-03-baseline-outside-the-web.md` (`B-7`), `proposals/2026-12-13-realignment-plan.md` (§92).

---

## Global constraints & open questions (ask Meridian before building)

- **Separate repositories/packages:** `@prismata/core` (`core-next/` -> `next`) is already complete at Stage 6 before Stage 7 modifies `web/` (`@prismata/react`) or `sites/design-system`. Native repos (`rust/`, `swiftui/`, `compose/`, `native/`) each execute their own parity plans against `core` `4.0` after web tolerances (`B-7`) are settled.
- **`depth-reading-palettes.txt` rule (`R-51 1a`):** `read-depth-palettes.mjs` exits `1` on the baseline itself because `27` readings are ruled as drawn (`19` stronger dark depth, `8` near-zero light depth, `0` reversed). Web conformance compares rendered dark/light depth deltas **against `depth-reading-palettes.txt`** rather than demanding `read-depth-palettes.mjs` exit `0`.

### Open Questions (`P-51` to `P-52`, recommendation A first)
- **P-51. Proposed `B-7` web conformance tolerances to present for Meridian's ruling**
  - **A (Recommended):** Propose empirically measured tolerances grounded in `04-verification.md §4` & Stage 2 Chromium results:
    1. Exact computed values (tokens, shadow layer counts/offsets, ink hex, focus rings, layout sizes): **`0` tolerance beyond `0.01px` / `1/255`**.
    2. Glass & overlay pixel diff in Chromium (`2×` DPR): **outer `10pt ≤ 1.3` levels, inside `≤ 0.7` levels, nested controls `≤ 1.2` levels, overlays `≤ 2.0` levels** (non-Chromium browsers verified on unbent blur + colour parity).
    3. Perceptual depth (`read-depth-palettes.mjs`): **every sign agrees with baseline, light `|ΔL*| ≤ 1.0`, dark `|ΔL*| ≤ 1.5`, matching the 27 exceptions in `depth-reading-palettes.txt`**.
  - **B:** Require strict screenshot pixel equivalence even on non-Chromium browsers without edge bending.
- **P-52. Docs website & React package migration order within Stage 7**
  - **A (Recommended):** Upgrade `@prismata/react` (`web/`) first (including docs hero chip `.pr-frost-haze` framing fix `7B`, `.pr-button-face`, `[data-prismata-state]`, overlay props, `states.json` integration, `S-13` spacing check in React tests), then upgrade `sites/design-system` (`prismata-preview`) with interactive overlay switcher, `15–100` atmosphere slider, and live state-family specimens.
  - **B:** Upgrade `sites/design-system` before `@prismata/react`.

---

### Task 1: Workspace audit & `@prismata/core` 4.0 linking in `web/` & `sites/design-system`
- [ ] Audit `web/` (`@prismata/react`) and `sites/design-system` for deprecated `mirage*` symbols, `3.x` `.pr-dialog` markup, `15–90` atmosphere controls, and the React docs homepage hero chip (`7B` framing break).
- [ ] Point both packages at `@prismata/core` `4.0` (`core-next/packages/npm` or `4.0.0-alpha.1`) cleanly and capture baseline test status before editing components.

### Task 2: Upgrade `@prismata/react` (`web/`) components, states, spacing check & framing (`7B`)
- [ ] Add `.pr-button-face` inside `Button`, `aria-busy` 3-track loading slot + icon-only centering (`R-50`), `.pr-frost-haze` for static chips (fixing the homepage hero chip framing break `7B`), `Dialog` Resin frame + `DialogReading` Haze surface, `Overlay` / `overlay` preference prop (`glimmer` default + deprecated `mirage*` alias warnings), `data-prismata-state` support using `stateFamilyFor()`, `Skeleton` group width / `--pr-shape-left` glint metrics, and `S-13` spacing test failure gate in React's Vitest/Playwright suite.
- [ ] Verify every React unit, integration, and Storybook/Playwright component test passes across all 8 palettes × 2 modes.

### Task 3: Upgrade `sites/design-system` (`prismata-preview`) showcase & docs pages
- [ ] Update interactive controls for `overlay` (`glimmer`, `reverie`, `oasis`, `aura`, `sky`), `atmosphere` (`15–100`, default `100`), all `8` palettes (removing `amethyst`, adding `ember`, `graphite`, `fog`), state-family matrices, loading/skeleton interactive demos, and updated rendered specification docs synced from `@prismata/core`.
- [ ] Verify `sites/design-system` build + Playwright smoke/a11y suite pass with zero console errors.

### Task 4: Automated Sketch conformance suite & `B-7` tolerance proposal
- [ ] Render `@prismata/react` conformance scenes in Chromium (`--use-angle=metal`, `2×` DPR) across **all 8 palettes × 2 modes**: button states (`default`, `hover`, `pressed`, `loading`, `selected`, `quiet`), dark R-44 (`Graphite`/`Fog` `1.6×` boost, dark quiet/danger `7%` wash, dark danger hover rim), loading/bar reduced-motion still frames (`R-12`, `R-13`), overlays + R-21 + R-60, dialog rim contrast, and docs hero chip.
- [ ] Run `read-depth-palettes.mjs` on React's screenshots and diff signs & magnitudes against `baseline/exports/review/depth-reading-palettes.txt`.
- [ ] Write the `B-7` Web Conformance Report + side-by-side diffs (`proposals/2026-12-XX-web-conformance-report.md`) for Meridian's `B-7` sign-off, run `research` reviewer (`P-36 A`), open PRs cleanly, and hand off to Meridian for sibling library rollouts (`rust/`, `swiftui/`, `compose/`, `native/`).

---

## Not in this plan
- Rewriting `rust/`, `swiftui/`, `compose/`, or `native/` (those follow in their own library plans once `core` 4.0 and `B-7` web tolerances are approved); Stage 8 CI `.sketch` extractor.
