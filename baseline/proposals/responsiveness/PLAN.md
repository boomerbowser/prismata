# Responsiveness and spacing: the plan

Written 26 December 2026, after Meridian approved the proposal the same day (`REVIEW.md`, "Spacing by
relationship, room, and text growth"). Nothing in this plan is started. It waits for Meridian's go-ahead, which is asked for only after board 4 and
the six-digit pin input are ruled, because stage 1 depends on both.

The order is the one every change follows: the baseline, then core, then the libraries.

## What was approved

- Five steps named by relationship: bound 4 to 8, item 16, group 24, section 32, region 48. Compact is half.
- Three rooms measured on the container: one column from 320, two from 624, three from 976.
- Rearranged parts keep the step of their relationship.
- Floors and steps stay when a person enlarges text. This changes S-11.
- The pin input's boxes narrow to fit the column.
- A board draws wrap, collapse and scroll (board 4). Meridian has not yet seen it or the pin input drawn.

Still to be ruled: six digits at comfortable density, which narrowing alone cannot fit in 272.

## Stage 1: the baseline

This stage changes the baseline itself, so the builder, the record and the documents are edited and rebuilt
here (R-64 allows it when Meridian changes the baseline).

1. **A spacing record.** `baseline/record/spacing.json` holds the steps, the pairs each applies to, the rooms
   and their sums. `baseline/tools/build-spacing.mjs` writes it from the floors and the sizing contract. It
   is the proposal's `tools/data.mjs`, moved.
2. **S-11 reworded** in `seed.json`, in the three places it is written. The new wording says the floors and
   steps do not grow with enlarged text. The Spacing Guide page is redrawn to say so.
3. **The five boards join the baseline** as a page each in `02 Guides.sketch`, drawn by the baseline's own
   builder. The proposal's `src/responsiveness.js` moves into `build.js`.
4. **The sizing contract names the step.** Each rule in `record/sizing.json` that rearranges parts (stack,
   wrap, reflow, simplify) gains the step that then sits between them. The pin input already has a minimum (`min.pin`, 268: six 38pt
   cells, 8 apart), which is what compact density draws once its boxes narrow. Its entry gains the rule that
   boxes narrow, what six digits do at comfortable density as Meridian rules it, and its place beside the
   calendar day among parts that may go under the 44pt target.
5. **A check.** `tools/measure-floors.mjs` moves to `baseline/tools/` and runs inside `check.mjs` on the
   new pages. It is extended to measure buttons and field wells, which it skips today. One fault is planted
   for each thing it measures.
6. **All ten documents are rebuilt** and compared with the build before, value for value. Every difference
   must trace to a ruling above. The board pictures go to the release, as today.
7. **The proposal retires.** Its folder goes to the Trash once every item above is in the baseline. The
   diagnosis and the research notes move to `baseline/handoff/`. I ask then whether to delete its page.

One pull request. Gates: `check.mjs`, `check-model.mjs`, `verify-hashes.mjs`, `npm test`.

## Stage 2: core

Core carries what stage 1 recorded, for every platform, with a check that fails when it is missing.

1. **Tokens.** The five steps per density and the three room thresholds go into the token source, and from
   there into the JSON, CSS, TypeScript, Swift and Kotlin exports. Names follow the relationship
   (`space.bound`, `space.item`, and so on), with no platform's vocabulary in them.
2. **The component model.** Each component whose rule rearranges its parts carries the step between them.
   That is 139 components: 38 that stack, 41 that wrap, 39 that reflow and 21 that simplify.
   `tools/validate-components.cjs` fails a component that has such a rule and no step.
3. **The web layer.** `web/layout.css` today scrolls 13 components and wraps 16. It gains stack, reflow and
   the other 25 that wrap, and it lays out a component's parts, where today it lays out only the root.
   Rooms are container queries at 624 and 976. Spacing is set in points that do not scale with text.
4. **The contract.** Section 10 of `libraries/CONTRACT.md` grows to cover the steps, the rooms and text
   growth. `packages/npm/docs/components.md` gets the same, drawn from the record.
5. **Swift.** `PrismataModel.swift` and the generated Swift carry the steps and the rooms.
6. **Release** as 5.12.0, which also carries the two changes merged since 5.11.0. Then every library session
   is told once, with what changed for it.

One pull request, then the tag. Gates run on this Mac before the merge.

## Stage 3: the libraries and the site

Not this session's work. Each library builds from core's release in its own session. The design-system
site removes its `zoom` under 600px once core carries the narrow layouts, because removing it sooner would
only show the spills.

## What this plan does not cover

- The 18 components that spill for reasons in the site's renderer (pinned inner sizes, labels that do not
  wrap in the specimen, layout primitives shown with demonstration content). They go to the site's list.
- Measuring on a phone and right to left. Both come after core's release, on the libraries.
- Collapse, select and simplify need script on the web and stay each library's to build, as today. They now
  have a drawing to build to.

## Size

Stage 1 is the larger part: a full rebuild of the ten documents takes about half an hour each time, and the
comparison follows it. Stage 2 is mostly generated files once the token source and the model change.
