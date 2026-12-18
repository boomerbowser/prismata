# Plan: Prismata's component model, built one category at a time

**Status: approved 16 December 2026, with CM-1A, CM-2A, CM-3A and CM-4A.**

> Approve, all A

Meridian, 16 December 2026, answering this plan and its four questions.

> All recommended

Meridian, 16 December 2026, answering the six questions in
`proposals/2026-12-16-component-model-design.md` (1A to 6A). The answers are recorded in
`baseline/questions/2026-12-16-component-implementation.md`. The design is approved; this plan
needs its own approval, and its four questions (CM-1 to CM-4) are at the end.

**Goal.** Every one of the 284 components in the record has a platform-neutral model. The Sketch
builder draws from that model, core publishes it, its checks pass, and the design-system site
shows a live web specimen of each component, rendered from the model (5A).

**What stays as it is.** PR #39 (alpha.2) and PR #40 wait until this stage is done, as
Meridian asked. The site PR stays held until all 284 are done (3B). P-51 to P-54 stay open.

## Corrections to the design's numbers

- The design said 10 components have their own class, 175 are drawn only through a shared
  surface class and 103 name no surface. Those overlap: four of the ten (group, progress,
  skeleton, prose) also name no surface. The exact split of the 284 is 10, 175 and 99. The
  design's text is corrected.
- Question 2 spoke of "the 22 fields". The builder's field table has 20 (`FIELDS` in
  `build.js`). The question is left as it was answered; the pattern covers 20.

## What every category PR contains

Each category is one PR into `next` in core (2A). Each one does the following, in order.

1. **The model.** Write `baseline/record/components/<category>.json` from the category's
   drawers in `build.js`: each part named as the drawing names its layer, with its surface id,
   level, geometry reference, state changes and `uses`. Shared patterns go in
   `baseline/record/components/patterns.json` (2A).
2. ~~**The builder draws from it.**~~ *Withdrawn 17 December 2026 (R-64): the boards, the builder and the record that draws them are not touched in this work; see "Direction, 17 December 2026 (the boards are a reference…)" below.* Each of the category's drawers reads its parts, names, levels
   and geometry from the model instead of from its own code. Layout numbers stay in the builder,
   commented as layout.
3. ~~**Rebuild and compare.**~~ *Withdrawn 17 December 2026 (R-64): the boards, the builder and the record that draws them are not touched in this work; see "Direction, 17 December 2026 (the boards are a reference…)" below.* A change to the builder makes all ten documents stale, so all ten are
   rebuilt (`tools/build-folder.sh`, about 15 minutes going by the stamps of 15 December). Each
   rebuild is compared with its previous build, value for value, object ids aside
   (`tools/compare-builds.mjs`, below). A difference that no ruling explains stops the work and
   goes to Meridian.
4. **Core publishes it.** `tools/build-components.cjs` generates
   `packages/npm/tokens/components/<category>.json` and the index (4A). Nothing is typed by hand.
   The catalogue's `anatomy` sentence for each component is generated from the model too, which
   corrects prose that has drifted from the drawings (the alert, for one).
5. **Checks.** The four checks from the design run in core's repository, and one fault is planted
   for each check the PR adds or changes.
6. **Core's stylesheet** gains the recipes the category's specimens need, named by surface id
   and part, with no new materials.
7. **Specimens.** On the site's branch `build/site-redesign`, the category's components get live
   specimens rendered from the model (below). They are committed and pushed there; the site PR
   waits (3B).
8. **Size.** `npm pack --dry-run` before and after; the PR reports packed and unpacked sizes and
   the size of the category's file.

A category is done when its model is published by core, the checks pass and every component in
it has a live specimen (5A).

## PR 1: the foundation, with actions as the pilot

Actions has nine components, so the first PR is small enough to turn the guesses into
measurements: the file size per component, the rebuild time and the comparison's noise. It also
carries what every later PR uses. Putting the foundation in the first category's PR, not in a
PR of its own, is my call, so that each PR is one category as 2A says.

- **`baseline/tools/compare-builds.mjs`.** Opens two `.sketch` documents, drops object ids and
  build times, and lists every value that differs by board and layer path. It is proved before
  anything else: a copy of `04 Actions and inputs` with one changed fill must fail it, and a
  rebuild with no change must pass it.
- **The build stamp covers the model.** `tools/build-stamp.mjs` hashes only `record/seed.json`
  today. It is changed to hash `seed.json` with every file in `record/components/`, so a
  document built before a change to the model fails, as R-53's stale rim would have. This is
  planted three ways: a model file edited, a model file added and a document swapped for its
  older build.
- **The model's shape.** `baseline/record/components/schema.json`, with the closed lists from
  the design: part kinds, layouts, roles and per-part state changes.
- **The builder's loader.** `build.js` reads `record/components/*.json` beside `seed.json`.
- **`baseline/tools/check-model.mjs`.** Every part and state the model names exists in the
  Sketch document, and every part layer the document draws for a modelled component is in the
  model.
- **In core: `tools/build-components.cjs` and `tools/validate-components.cjs`.** The validator
  checks that the model fits the schema, that every surface, level, geometry and `uses` id
  resolves in the record, and that R-9 and R-10 hold. It also keeps a ledger of the categories
  still to be modelled, which shrinks with each PR. The last PR empties the ledger, and from then
  on the check requires all 284, with no extra.
- **In the site: the renderer.** `src/model/ModelSpecimen.vue` walks a component's parts and
  draws each through `src/model/web-map.js`, which maps a role and a part kind to an element and
  its accessibility attributes, and a surface id to core's class. The web's choices sit in that
  map, in the site, never in core's model. This is the groundwork for Prismata Vue. A specimen
  check (`tools/verify-specimens.mjs`) renders each specimen and compares its part tree and
  states with the model. Comparing pixels with the baseline is the B-7 conformance report's job.
- **The site reads the model** from a core tarball packed from the category's branch, installed
  without saving, as it reads alpha.2 now. `package.json` is pinned once alpha.2 is out.

## The order of categories

Components are modelled after the components they use, so every `uses` id resolves when its PR
is reviewed. Blocks and screens use nearly everything, so they come last.

| PR | Category | Components | Document | Why here |
|---|---|---|---|---|
| 1 | actions | 9 | 04 | Pilot; the button is the simplest worked example |
| 2 | overlays | 11 | 05 | Select, menus and pickers use popover and menu |
| 3 | inputs | 52 | 04 | The field pattern (20 fields) and the choice boxes |
| 4 | feedback | 15 | 05 | Alerts, toasts and progress; used by blocks |
| 5 | navigation | 17 | 05 | Tabs, stepper and pagination; used by blocks and screens |
| 6 | layout | 14 | 07 | Stack, grid and app shell; used by blocks and screens |
| 7 | typography | 17 | 06 | Text parts used across data display |
| 8 | data-display | 36 | 06 | Card, table and list; used by commerce and blocks |
| 9 | utility | 25 | 07 | |
| 10 | media | 5 | 09 | |
| 11 | charts | 24 | 08 | The line chart's hover and focus states from the design |
| 12 | commerce | 24 | 09 | Uses data display, inputs and feedback |
| 13 | blocks | 20 | 10 | Made of components |
| 14 | screens | 15 | 10 | Made of blocks and components; empties the ledger |

That is 284. After PR 1 the table's later rows are re-estimated from what the pilot measured,
and the new estimate goes in PR 1's description.

## Costs, stated before approval

- **Rebuilds.** Fourteen PRs, each rebuilding ten documents: about 15 minutes a PR, 3.5 hours
  in all, plus the comparison and the checks.
- **Repository size.** The ten documents are 47 MB and tracked in git. Every rebuilt document is
  a new binary, even when nothing in it changed but object ids. Committing all ten in every PR
  would add up to about 650 MB to the repository's history. CM-2 asks how to handle this.
- **Package size.** The design's working figure is 140 to 430 KB unpacked for all 284, before
  compression, against core's 587 KB packed and 3.3 MB unpacked today. PR 1 measures it.

## Branches and conflicts

Each category branch starts from `next`. PR #39 regenerates `catalogue.json` and the version
fields of the generated files, and these PRs regenerate `catalogue.json` too. Whichever merges
second regenerates it from the merged sources; no hand-merging of generated files.

## Questions for Meridian

Answer as `CM-1A CM-2A CM-3A CM-4A`; any you skip stays open. Each recommendation comes first.

**CM-1. The surface id `mirage`.** The record's surface list still names one id `mirage`, used by
10 components; R-61 says "overlay" is the word for the thing and Mirage is only the family's
name. Renaming it changes `seed.json`, which 1A did not cover, and the builder (15 uses).
A (recommended): rename it to `overlay` in PR 1, with core's `.pr-mirage` class kept as an
aliases as they are today, and the rebuild compared as usual.
B: keep the id `mirage` in the record and the model; rename it in a later stage.
Z: in your own words.

**CM-2. Committing the rebuilt documents.** Every PR rebuilds all ten documents, and committing
all ten each time adds about 47 MB of history per PR.
A (recommended): commit only the documents whose comparison shows a change of value. For the
others, the stamp records that their committed build was compared with a rebuild from the new
builder and record and matched, so the stamp check still fails anything not compared.
B: commit all ten in every PR, as the baseline does now. Z: in your own words.

**CM-3. Pace.** There are 14 PRs.
A (recommended): stacked. I build the next category while earlier PRs wait, each branch based
on the one before, and you review and merge them in order. A change you ask for in an earlier
PR is carried up the stack.
B: one at a time. Each PR waits for your merge before the next starts. Z: in your own words.

**CM-4. Versions.** PR #39 holds alpha.2 and waits until this stage is done.
A (recommended): no version change in these PRs. Once the last one merges, #39 is brought up to
date, and one more PR proposes the next pre-release for you to tag.
B: each category PR bumps the pre-release number. Z: in your own words.

## Answer, 16 December 2026 (PR #42's five calls)

> Approve the calls

Meridian, answering the five calls listed at the top of PR #42 ("Needs your word"):
- a `variants` field on a pattern, the record's own variants;
- the part kinds `sheen`, `divider` and `segment`, added to the closed list;
- the state layers in `patterns.json`, each with the record path it comes from and the
  families or modes it may appear in;
- `focus` and `signal` as held states in core's stylesheet, for the specimens;
- a `roles` map in each platform register, proposed, added as roles are first used.

## Answer, 17 December 2026 (PR #43's six calls)

> Approve the calls

Meridian, answering the six calls listed at the top of PR #43 ("Needs your word"):
- stand-ins for product content: `slot` parts with a `standIn` named in `patterns.json`;
- the baseline's notes and part-way movement copies, set aside by the checks, with the
  part-way copy a run of the cell's own parts;
- material layers: Frost's grain follows a Frost leaf; the menu's row highlight is the
  convex family's layer;
- the `component` and `repeats` fields on a part;
- `.pr-overlay-arrow` in core, drawn as the baseline draws it;
- the roles `overlay`, `display` and `navigation` in every platform register, proposed.

## Direction, 17 December 2026 (during PR 3, inputs)

> A lot of your components have centering issues

> Some components like this Text Editor are missing further details (in this case the top control bar the editor buttons live inside of, and the buttons are at least 4pt too high up)

> Once you're done fixing the Text Editor, make sure that every component family you draw for core has an alignment pass (where you double-check the baseline and make sure the components are drawn correctly and not missing features). Add this pass for any component families you have already covered as well

Meridian, about the live specimens on the design-system site. Each category's PR now ends with
an alignment pass: every state's Sketch cell beside its specimen (the site's
`tools/alignment-sheet.mjs`), read and measured, fixes made before the PR opens. Actions and
overlays get the same pass in this stretch of work.

## Answer, 17 December 2026 (PR #44's ten calls)

> We approve the calls

Meridian, answering the ten calls listed at the top of PR #44 ("Needs your word"):
- glyphs read by name, from the `glyphs` table in `patterns.json`, with `drawnAs` on symbol parts;
- a state's layer tied to the leaves of the part its state names;
- "Flat well" as the well's twin part for a read-only field;
- the segmented control drawn as a plane (`Plane` and `Light`), not a row of buttons;
- the roles `text-entry`, `choice`, `toggle` and `range` in every platform register, proposed;
- core's CSS changes from the alignment pass (field signals, flat read-only well, badge room
  only with an indicator, well corner 21px and shell corner 33px, held field ring, switch
  thumb in the surface colour, native choice focus and invalid ring, segment states in a
  group, round icon-only buttons);
- the dipped well's softness held for the B-7 report, core's values unchanged;
- the rich text editor following the baseline on the site, with core's D-40 recipe unchanged;
- core's six missing icons (minus, eye, eye-off, upload, chevron-right, star) left for a later PR;
- the state-claim corrections in `actions.json` and `overlays.json` carried in this PR.

## Answer, 17 December 2026 (PR #45's three questions)

> F-1A, F-2A, F-3A

Meridian, answering the three questions at the top of PR #45 ("Needs your word"):
- F-1 A: progress rings are 6pt thick, the half ring and the gauge included, and core's token
  follows (it was 8);
- F-2 A: a loading ring stands 16pt from its label everywhere, so a button's slot is 32pt. The
  record and core follow, and the timings stay as they are. This replaces the 9pt gap and the
  25pt slot of R-6 and R-7;
- F-3 A: #44's two stale generated files are regenerated on `model/inputs`, and that commit is
  merged up into `model/feedback`.

The eight calls listed on the same PR were not answered. They stay open.

## Direction, 17 December 2026 (the boards are a reference, not part of this work)

> How exactly would your code changes alter the boards? They're fully built Sketch documents that are accessed by you to check the code you're writing for core, but are not themselves the code in core. Especially considering that core is being updated and realigned to strictly support the baseline, there should be no need to touch the boards nor the code that generates them (unless and only unless we need to alter the baseline itself). This is a standard we established much earlier (we had a feeling when you kept giving us open questions about whether certain details and aspects in core should be updated to support the new values in the baseline, when that was not just a prequisite of the realignment in the first place) and should be in the project memory and agent requirements already, please comprehensively audit yourself and your memory to ensure this mistake isn't made again.

Meridian, after asking why the documents kept being redrawn. What it settles for this plan:
- The ten documents, `build.js` and the record that draws them (`seed.json`,
  `refinements.json`) are the reference this work checks against. Core work does not edit them
  and does not rebuild them. They change only when Meridian is changing the baseline itself.
  This was already the realignment's rule (`proposals/2026-12-13-realignment-plan.md`:
  "`baseline/record/seed.json`, `build.js` and the ten documents do not change").
- Steps 2 and 3 of "What every category PR contains" (the builder draws from the model; rebuild
  and compare) are withdrawn from here on. I proposed them in question 1A of the design, which
  itself said it "departs from the rule that this work leaves the record and the `.sketch` files
  alone". The model is still written from the drawings and checked against them
  (`check-model.mjs` reads the documents; it never writes them).
- Where core differs from the baseline, core follows the baseline. That is the realignment, not a
  question for Meridian. Questions are for the baseline itself: where it is silent, or where
  Meridian may want to change it.


## Answer, 18 December 2026 (the calls on PRs #45 and #46)

> All recommended, please proceed

Meridian, answering the batch of 18 December, which put eight calls from #45 and #46 to them with
a recommendation each. Each takes its recommended option:
1. A: core keeps the six recipe names `.pr-symbol-well`, `.pr-progress-ring` (with `.half`),
   `.pr-loader`, `.pr-meter`, `.pr-unread-mark` and `.pr-target-highlight` (#45);
2. A: one role, `status`, in every platform register, for live messages and for anything that
   reports a value (#45);
3. A: each signal glyph is a part of its own, so a wrong glyph fails the check (#45);
4. A: core takes the baseline's check, cross and search glyphs, drawn 2pt thick at every size,
   in #45, and the site uses core's (#45);
5. A: `patterns.json` keeps `page` as a second stand-in (#46);
6. A: the catalogue lists Resin for the navigation entry, with the reason its resting rule paints
   none (#46);
7. A: the site's one-element rule (`DRAWN_AS`) keeps its element, attributes and states (#46);
8. A: the site's states panel keeps `data-component` (#46).

The same batch listed five changes that only follow the drawing, for Meridian to correct if one
was misread: the banner framed in Frost, the two baseline notes the model reads, the dialog's
flat decision surface and the 16pt Haze inset, the loading ring's quarter turn, and the menus'
triggers in a row. They stand.
