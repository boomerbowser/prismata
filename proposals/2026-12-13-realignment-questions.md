# Realignment: questions for Meridian (13 December 2026)

For [the plan](2026-12-13-realignment-plan.md). Answer like `15A 16C 17Z: …`. A skipped
question stays open.

## P-15. Is stage 1 approved?

The baseline is too much for one plan, so it is split into eight stages: values, materials and
Mirage, states, motion, spacing and atmosphere, documents, web conformance, and reading the
record out of Sketch. Only stage 1 is planned in detail. It ends in two pull requests for you
to merge.

- **A (recommended).** Approve the split and carry out stage 1. Each later stage comes to you
  on its own.
- B. Plan all eight stages in detail before any is built.
- C. Approve the split, but hold stage 1.
- Z. In your own words.

## P-16. When is the first 4.0.0-alpha?

You approved (P-13 A) that the first alpha already carries the baseline. The baseline is now
five stages of changes to core, so that alpha is further away than it sounded. The handoff also
says not to ship partial looks.

- **A (recommended).** After stage 6, when core carries the whole look and its documents. React
  and the website are then matched against that alpha.
- B. After stage 1, marked as partial: new colours with old states and motion.
- C. After stage 3: colours, materials and states, with the old motion and spacing.
- Z. In your own words.

## P-17. Resin's scrollbar thumb is too faint in three palettes

In light mode the thumb measures 2.95 on Harbor and Ion and 2.96 on Fog. Core's floor for a
control is 3. It is the main colour at 80% strength in every palette.

- **A (recommended).** 84% in every palette. The lowest becomes 3.15. Hard to see by eye.
- B. 84% in those three only, so the thumb's strength varies by palette.
- C. Leave it, and record an exception to the floor.
- Z. In your own words.

## P-18. Graphite's text on selected Haze, in dark mode

The text is `#DEDEDE` on a `#404040` fill at 80%. Over a pure yellow or white backdrop it
measures 4.14 to 4.27, and the floor is 4.5. The other seven palettes pass, at 5.18 or more.

- **A (recommended).** Lighten the text to `#EAEAEA` (4.63). The fill stays as drawn.
- B. Darken the fill to `#373737` (4.60). Selected items look a little deeper.
- C. Leave it, and record an exception to the floor.
- Z. In your own words.

A or B to either P-17 or P-18 changes the record, so all ten Sketch documents are rebuilt once.

## P-19. Palettes made from a customer's own brand colour

Core can build a palette from any brand colour. It uses the old rule: a second colour far round
the colour wheel, where your eight now use a neighbouring one.

- **A (recommended).** Leave it as it is for now, and design the new rule in Sketch as its own
  piece before 4.0.0.
- B. Leave it as it is for good. Brand palettes keep their own rule.
- C. Change it in stage 1, without a design step.
- Z. In your own words.

## P-20. Who carries out stage 1?

- **A (recommended).** I do, in this session, with no other agents, as with the last plan.
- B. I do, and one fresh agent reviews the whole change before you see it.
- C. A fresh agent for each task, with a review after each. Slowest and most costly.
- Z. In your own words.

## Meridian's answer (13 December 2026)

> All recommended, so long as you're not trying to impose rules established by older versions of Prismata on the newer baseline in the Sketch documents. Keep in mind that the new baseline is updating and thus altering many requirements across the entire design system

| # | Result |
|---|---|
| P-15 | A. The split is approved and stage 1 is carried out. Later stages come for approval one by one. |
| P-16 | A. The first `4.0.0-alpha` is cut after stage 6. |
| P-17 | **The condition applies, so A is not carried out.** The baseline's own contrast table measures this thumb on the surface, and it passes. The 2.95 comes from core's sweep of 20 September 2026, which also measures it on `surfaceAlt`. The drawn 80% stays; core's check gives way. |
| P-18 | **The same.** The baseline's table measures this text on its own Haze over Resin, and it passes. The 4.14 comes from the same older sweep, over pure yellow and white. `#DEDEDE` on `#404040` stays; core's check gives way. |
| P-19 | A. The brand palette generator is left as it is, and its new rule is designed in Sketch before 4.0.0. |
| P-20 | A. Claude carries it out in this session, with no other agents. |

How the condition is read, for this stage and the later ones: where a core rule, test or document
from 3.2.2 or earlier disagrees with the approved Sketch baseline, the rule, test or document
changes. The baseline does not. Nothing here approves merging pull requests 24 or 25.

## Asked back after stage 1 was built (13 December 2026)

**P-21. Did we read your condition right?** You answered "All recommended, so long as you're not
trying to impose rules established by older versions". P-17 A and P-18 A would have changed two
approved colours to pass checks that are older than the baseline. So neither change was made.

- **A (recommended).** Yes. Both colours stay as drawn, and core's check names the seven cases as
  exceptions.
- **B.** No. Make both changes: the Resin scrollbar thumb to 84%, and Graphite's dark text on its
  soft fill to `#EAEAEA`. The record and all ten Sketch documents are then rebuilt.
- **Z.** In your own words.

**P-22. May Claude merge the four open pull requests?** In this order: 24 (closing records of the
restructure), 25 (this plan), 26 (3.2.2 frozen for the baseline's tools), all into `main`; then
27 (stage 1) into `next`. Nothing is published.

- **A (recommended, with 21 A).** Yes, all four.
- **B.** Only the ones you name.
- **Z.** In your own words.

Answer as `21A 22A`. A question you skip stays open.

### Meridian's answer (13 December 2026)

> Yes, 21A 22A

- **P-21 A.** The condition was read right. Both colours stay as drawn, and core's check names the
  seven cases as exceptions.
- **P-22 A.** Pull requests 24, 25, 26 and 27 are merged, in that order. Nothing is published.
