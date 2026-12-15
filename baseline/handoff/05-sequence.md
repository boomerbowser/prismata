# 5. Order of work, release shape, and what is open

## 1. Order of work

The order follows the milestones in
`proposals/2026-12-03-baseline-outside-the-web.md` (§4.8), as
Meridian accepted them on 4 December. Nothing here is started until the team's plan
for it is approved.

| Step | What | Depends on | Release |
|---|---|---|---|
| **1. Move the baseline into core** (B-14) | **Done 9 December 2026** (organisation plan 1, Phase B). `sketch/baseline/` in the workspace moved to `baseline/` in core's repository: the Sketch file, the plugin, the record, the tools, the review images, `REVIEW.md` and this handoff. Paths in the tools are relative to the folder, so they keep working; `seed-record.mjs` (through `tools/core-path.cjs`) then finds core at `../..` instead of `../../../core`. | Meridian's go-ahead on the move | none |
| **2. The record in core** (M1) | Core gains the neutral record schema. A check proves that the record regenerates today's theme CSS and recipes unchanged. | Step 1 | core 3.3 |
| **2a. The eight palettes in core** (R-33) | Core's palette data becomes the eight palettes in `record/palettes.json` (Amethyst leaves; Ember, Graphite and Fog arrive). The documents and gates that count six palettes change (`colors.md`, `accessibility.md`, `materials.md`, `components.md`, the README, `palette.js`), `derive-secondary.cjs` learns the kindred rule, and the resolver's Harbor special cases go. The full list is R-33's `departures`. Not started: it needs the team's plan and Meridian's approval, and whether it ships opt-in with step 6 or at 4.0.0 is the team's to propose. | Step 2 | with step 6 or 8 |
| **3. Finish baseline v1** (M2) | This stage of design, then the full Sketch build of every component, surface, transition and animation. **Meridian approves the baseline; authority flips that day** (B-3), and `AGENTS.md`, `DESIGN.md` and `PRODUCT.md` change with it. | Meridian's reviews | none |
| **4. Extractor and CI check** (M3) | The record is now read *out of* the Sketch file, and `check.mjs` runs in core's CI. Reference images are committed with hashes. | Step 3 | core 3.4 |
| **5. Generators read the record** (M4) | Typed exports for Swift, Kotlin, TypeScript and Rust; the web theme generated from the record. Outputs equal today's until the baseline look is switched on. | Step 4 | core 3.5 |
| **6. The baseline look, opt-in** (B-15) | Every change in [changes](01-changes.md) ships behind an opt-in switch. Today's look stays the default. The new mechanisms ([mechanisms](02-mechanisms.md)) and the motion rule changes ([rules §1](03-rules-and-documents.md#1-motion-rules)) land here. | Step 5 | core 3.x minors |
| **7. Web conformance** (M5) | The preview hub and React render the conformance scenes against the baseline images. Each difference is fixed, or recorded as a web deviation for Meridian to rule on. Tolerances are proposed here (B-7). | Step 6 | React and preview minors |
| **8. Contract and default** (M6) | CONTRACT, `materials.md`, the catalogue, `adoption.md`, the registers and `parity.json` are rewritten ([rules §5](03-rules-and-documents.md#5-where-the-authority-is-written)). The baseline look becomes the default. | Steps 3 and 7 | **core 4.0.0** |
| **9. Sister libraries** (M7) | Rust switches its codegen to the record (it continues meanwhile through an adapter, B-13). React Native and Compose are rewritten; SwiftUI is designed on the new basis. | Step 5 | per library |

Steps 1 to 5 change no one's look. Step 6 changes the look only for products that opt
in. Step 8 is the breaking release.

**Releases are Meridian's.** Merging, tagging and publishing are done by Meridian.

## 2. Release shape (B-15, as revised)

- **3.x:** the baseline look is opt-in. A product switches it on and gets every
  confirmed change at once. Do not ship partial looks: hover from the baseline with
  pressed from today would match neither.
- **4.0.0:** the baseline look is the default, and today's look is removed. It is a major
  release because it changes the default look of existing components.

The name and form of the opt-in switch (an attribute such as the existing
`data-prismata-fidelity`, a theme option, or both) is the team's to propose in its plan.

## 3. Open questions

These are settled with Meridian in batches of multiple-choice questions (4 December: "in
one big batch"). The first batch (`questions/2026-12-04-open-questions.md`) is answered
(R-21 to R-24 and the rulings in `REVIEW.md`). The second is
`questions/2026-12-04-second-batch.md`. When a question is ruled, it moves into
[changes](01-changes.md) or [rules](03-rules-and-documents.md), with Meridian's words in
`REVIEW.md`.

Every batch is answered: the third (R-27 to R-32), the fourth (through the sixth and
seventh), the fifth (R-34 to R-37), the sixth (R-38 to R-43) and the seventh (R-44 to R-49),
then the batch 8 review (R-50, R-51). What each item below was, and where it stands on
8 December:

1. **R-29 dark Content, R-30 signal colours and R-31's tint**: ruled. The values drawn are
   approved, and the tint in dark is raised to 100% (R-39).
2. **The core palettes**: settled for the baseline (R-33, pass 5), built in, and described
   in [07-palettes.md](07-palettes.md). Core's side is step 2a above, not started.
3. **Batch 2** (actions, inputs and forms): ruled. Its review was the fourth batch, answered
   in the sixth and seventh (R-39, R-40, R-48), Claude's calls (B2-1) included.
4. **Batch 3** (navigation, overlays and feedback): ruled. Its calls (B3-1) are approved as
   drawn, with the stepper's complete changed by R-35 (R-37).
5. **The animations**: ruled. Every movement is twice as long and twice as deep, with the
   rule for departures and the 12% ceiling (R-42, R-45); the four material tracks and their
   rules are NM-2. The ruled motion is drawn in `03 Motion`. The redesigned recipes (MD-43)
   and the added ones (MA-1) were shown at batch 8, which is approved; every MA-1 recipe is
   kept (R-51).
6. **The resting edge in dark mode**: ruled (R-34), and raised Haze and Stone in dark
   (R-38): see [changes](01-changes.md).
7. **Found in core, to settle at the realignment:** core's motion recipes name Resin for
   menu, popover, tooltip and toast, where its catalogue says Frost. Meridian ruled the
   catalogue right (fifth batch 19A): core's recipes are corrected at the realignment.
8. **Spacing**: ruled. Floors by density, built as measured (R-41, R-46); the field rim is
   R-50. Each library will need the check (S-13).
9. **Dark mode, all of it**: ruled. The five changes are in the base parts (R-44).
10. **Colour atmosphere** is a per-app setting in every library (fifth batch 9A); the baseline
    is drawn at 100%. How it scales lower is ruled and built (R-52, R-54, 6 December):
    see [06-colour-atmosphere.md](06-colour-atmosphere.md).
11. **Batches 4 to 8**: built and approved (R-50, R-51, 6 December).
12. **The dark dialog rim over an overlay**: ruled and built, white at 40% (R-53).

**Given on 8 December 2026 (R-58):**

- **The approval of the baseline as a whole** (B-3). The baseline is the authority; the
  website's screenshots are a historical record.
- **The go-ahead to move it into core** (B-14, step 1 above). The move is a step of the
  organisation plan (`proposals/2026-12-08-organisation-and-distribution-plan.md`)
  and is not made yet.

**Changed the same day, by Meridian's answers on Prismata's organisation** (recorded in
`proposals/2026-12-08-organisation-and-distribution.md`):

- **No opt-in stage.** The baseline look goes straight to core 4.0.0 through pre-releases
  (answer 8A), so step 6 above and section 2's "3.x" bullet no longer apply. B-15 is
  replaced in that respect.
- **No core 3.3 to 3.5.** Steps 2, 4 and 5 keep their work, which lands in the 4.0
  pre-releases on one `next` branch; `main` stays on 3.2.x for fixes (answer Q-6 A).

**Still open:**

- **The team's plan** for the realignment, which nothing in section 1 starts without.

Settled in the first batch and not open: refraction was measured on 13 December 2026 (`record/measurements/2026-12-13-glass-refraction.json`), with tolerances ruled at web conformance (M5,
answer 6A); framing breaks are checked per platform during its realignment, with no
separate audit now (answer 7B); the Scenes page keeps copying the site's note (8A); the
twelve Haze over Resin scenes stay (9A); `mirage-fill` keeps its name (10A).

## 4. Not yet designed

Nothing in the full-build plan is left undrawn. The full Sketch build
(`plan/2026-12-04-full-build-plan.md`, approved 4 December, answer 6A) ran as batches 1 to
8, and every batch is approved. What is drawn, and where, is the table in
`Prismata Baseline/README.md`: the foundations, the guides, the ruled motion, and every
category of component, block and screen with its all-palettes sheet. The studies that the
rulings settled are not in the folder; that README says where their record is.

A component, surface or recipe that core gains later is a baseline need: it is drawn in
Sketch first, from a plan Meridian approves.
