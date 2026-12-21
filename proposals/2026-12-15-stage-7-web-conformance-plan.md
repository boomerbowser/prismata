# Web Conformance and Library Integration (Realignment, Stage 7) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status: P-51 A and P-52 A answered (d14c9). Revised 20 December 2026: Prismata React leaves this stage.** Meridian: "Prismata React will be handled by a different session altogether, please remove everything related to Prismata React aside from a handoff from Stage 7 and proceed from there." The handoff is `proposals/2026-12-20-stage-7-react-handoff.md`. Stage 7 here is the design-system site, the conformance runner over the site's specimens, and the B-7 report.

**Goal:** Deliver **Stage 7 (`M5`)** without Prismata React: bring the documentation and preview hub (`/Users/princess/Development/prismata/sites/design-system`) onto `@prismata/core` `4.0` (the overlay switcher, the `15–100` colour atmosphere, the eight palettes, the state families, the skeleton group glint), run automated Chromium conformance of its specimens across all **8 palettes × 2 modes** against the Sketch boards and `baseline/exports/review/` + `read-depth-palettes.mjs`, and report against the **`B-7` web tolerances** Meridian chose (P-51 A).

**Architecture:** `sites/design-system` consumes `@prismata/core` `4.0` (`./css`, `./theme`, `./components`, `./core/*`). Its specimens draw every component's every state from the component model with core's classes. A conformance runner (`tools/conformance.mjs` in the site) renders those specimens in Chromium (`--use-angle=metal`, `2×`), measures them against their board cells (computed values, pixel and perceptual deltas, `ΔL*`), executes `baseline/tools/read-depth-palettes.mjs` against `baseline/exports/review/depth-reading-palettes.txt`, and writes the report for `B-7`.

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
  - **A (Recommended):** Upgrade `@prismata/react` (`web/`) first (including docs hero chip `.pr-frost-haze` framing fix `7B`, `.pr-button-face`, `[data-prismata-state]`, overlay props, `states.json` integration, `S-13` spacing check in React tests), then upgrade `sites/design-system` (`prismata-preview`) with interactive overlay switcher, `15–100` atmosphere slider, and live state-family specimens. *(Answered A on 15 December; Prismata React has since moved to its own session, 20 December 2026.)*
  - **B:** Upgrade `sites/design-system` before `@prismata/react`.

---

### Task 1: Workspace audit & `@prismata/core` 4.0 linking in `web/` & `sites/design-system`
- [ ] Audit `sites/design-system` for deprecated `mirage*` symbols, `3.x` `.pr-dialog` markup and `15–90` atmosphere controls.
- [ ] Point the site at `@prismata/core` `4.0` cleanly and capture its test status before editing.

### Task 2: Prismata React: handed off
Moved to its own session (Meridian, 20 December 2026). What it covered, and where React stands, is in `proposals/2026-12-20-stage-7-react-handoff.md`.

### Task 3: Upgrade `sites/design-system` (`prismata-preview`) showcase & docs pages
- [ ] Update interactive controls for `overlay` (`glimmer`, `reverie`, `oasis`, `aura`, `sky`), `atmosphere` (`15–100`, default `100`), all `8` palettes (removing `amethyst`, adding `ember`, `graphite`, `fog`), state-family matrices, loading/skeleton interactive demos, and updated rendered specification docs synced from `@prismata/core`.
- [ ] Verify `sites/design-system` build + Playwright smoke/a11y suite pass with zero console errors.

### Task 4: Automated Sketch conformance suite & `B-7` tolerance proposal
- [ ] Render the design-system site's specimens (core's classes, every component and state from the component model) in Chromium (`--use-angle=metal`, `2×` DPR) across **all 8 palettes × 2 modes**: button states (`default`, `hover`, `pressed`, `loading`, `selected`, `quiet`), dark R-44 (`Graphite`/`Fog` `1.6×` boost, dark quiet/danger `7%` wash, dark danger hover rim), loading/bar reduced-motion still frames (`R-12`, `R-13`), overlays + R-21 + R-60, dialog rim contrast, and the component model's specimens beside their board cells.
- [ ] Run `read-depth-palettes.mjs` on the site's screenshots and diff signs & magnitudes against `baseline/exports/review/depth-reading-palettes.txt`.
- [ ] Write the `B-7` Web Conformance Report + side-by-side diffs (`proposals/2026-12-XX-web-conformance-report.md`) for Meridian's `B-7` sign-off, run `research` reviewer (`P-36 A`), open PRs cleanly, and hand off to Meridian for sibling library rollouts (`rust/`, `swiftui/`, `compose/`, `native/`).

### Task 5: Foundations pages on the site (added 20 December 2026)
Meridian: "Add to the end of Stage 7 that there should be examples in the Foundations pages (A Studies section for the Principles, Materials, Colour, Typography & Icons, Elevation, Spacing, and Motion pages respectively that shows what's described), and that the Foundations Overview page and in-page navigation bar both need to be updated to support the other's contents (i.e. Atmosphere and Overlays should be replaced with Principles (which should be the first box on the Overview page) and Tokens respectively. Atmosphere itself should be within the contents of Colour, and Overlays should be within the contents of Materials. Typography and Icons should be grouped together as one page, and Accessibility should be within the contents of Principles.)"

- [ ] A **Studies** section on each of Principles, Materials, Colour, Typography & Icons, Elevation, Spacing and Motion, with live examples of what the page describes, drawn with core's classes.
- [ ] The Overview grid and the in-page navigation list the same pages: Principles (first box), Materials, Colour, Typography & Icons, Elevation, Spacing, Motion, Tokens. Atmosphere and Overlays leave the Overview.
- [ ] Atmosphere moves into Colour, Overlays into Materials, Accessibility into Principles; Typography and Icons become one page.
- [ ] The site's checks pass, every page loads without console errors, and the spacing measure finds nothing.

---

## Not in this plan
- Rewriting `rust/`, `swiftui/`, `compose/`, or `native/` (those follow in their own library plans once `core` 4.0 and `B-7` web tolerances are approved); Stage 8 CI `.sketch` extractor.
