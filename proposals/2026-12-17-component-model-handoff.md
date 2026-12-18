# Handoff: the component model, after PR 4 (17 December 2026)

For the next agent picking up Prismata's component model. Read this beside the plan,
`proposals/2026-12-16-component-model-plan.md`. The plan says what each category PR holds and
records Meridian's words, and this file says where the work stands and how it is done day to day.

Start every session with Continuity's `resume_context` for project `prismata`, then read
`AGENTS.md` and the baseline's `REVIEW.md` as the workspace's `CLAUDE.md` asks.

## Where it stands

Core models its components category by category, one PR per category, each stacked on the one
before (CM-3A). Five of the 14 are done:

| PR | Branch | Base | Category | State |
|---|---|---|---|---|
| #42 | `model/actions` | `next` | groundwork and the 9 actions | open, calls approved 16 Dec |
| #43 | `model/overlays` | `model/actions` | the 11 overlays | open, calls approved 17 Dec |
| #44 | `model/inputs` | `model/overlays` | the 52 inputs, and the alignment pass | open, calls approved 17 Dec |
| #45 | `model/feedback` | `model/inputs` | the 15 feedback components, and R-63 | open, F-1 to F-3 answered 17 Dec; its eight calls not yet answered |
| #46 | `model/navigation` | `model/feedback` | the 17 navigation components | open, five calls not yet answered |

Meridian approved the calls of #42 to #44. #45's three questions were answered ("F-1A, F-2A,
F-3A") and built; its eight calls were not answered and stay open. Approving calls is not
approval to merge: none of the four is merged, and only Meridian merges. When #42 merges, retarget #43 to
`next`, and so on down the stack.

Other open PRs, outside this work:
- core #39 (4.0.0-alpha.2: preferences 15–100 and the overlay preference) and core #40
  (responsive design as a core tenet). Both wait until after this realignment ("PR #39 and #40
  are for after we have addressed this current realignment issue").
- core #41 (registry: Prismata Rust in development).
- prismata-react #30, a draft, with failing checks. Stage 7 work, not touched in this stretch.

The design-system site's work is on `build/site-redesign` in prismata-preview
(`sites/design-system`), pushed. Read its head with `git log -1`. It gets no PR until all 284 components
have live specimens (3B).

## The boards are a reference (R-64, read this first)

> How exactly would your code changes alter the boards? They're fully built Sketch documents that are accessed by you to check the code you're writing for core, but are not themselves the code in core. Especially considering that core is being updated and realigned to strictly support the baseline, there should be no need to touch the boards nor the code that generates them (unless and only unless we need to alter the baseline itself).

Meridian, 17 December 2026. In this work:
- **Never edit** the ten `.sketch` documents, `build.js`, `seed.json` or `refinements.json`'s
  values, and **never rebuild** the documents. Read them: the committed documents, the v49
  exports, `check-model.mjs` and the alignment sheets.
- **Core follows the baseline without asking.** Where core's value differs from what the board
  draws, change core and name the change in the PR. Where the record's number and the drawing
  disagree, core follows the drawing. Ask Meridian only about the baseline itself.
- The only exception is Meridian changing the baseline. Then the baseline's own process applies
  (its handoff and the meridian-sketch-design skill), not this one.

## Next

1. **Waiting on Meridian:** the eight calls on #45. Ask once, in one batch, if they are still open.
   The builder edits are out of all four PRs (Meridian, 17 December: "Take them out"). Each branch's
   builder, documents and stamps are those of the CM-1A commit (`1989f84`), the one baseline change
   Meridian ruled on its own; the component model is read by `baseline/tools/component-model.cjs`,
   and a part's `drawnWithin` records drawing order the anatomy doesn't show (the rich-text label,
   drawn after the shell).
2. **Finish #46's dark pass:** read the 13 dark sheets not yet read (`PRISMATA_MODE=dark node
   tools/alignment-sheet.mjs navigation`). Then decide whether the dock's Haze fill inside its Resin
   plane goes, since the baseline doesn't draw it and it darkens the plane in dark.
3. **Category 6:** the next in the catalogue's order. Branch from `model/navigation` and open the PR
   against it. Follow "How a category is done" below, alignment pass included.

**What #45 taught, for the next category:**
- Read the alignment sheets in dark too (`PRISMATA_MODE=dark`). The sheets hold movement still.
- After a change to anything shared (a glyph, the scene, a recipe), remake and read the other
  families' sheets. #45 found faults in the overlays this way.
- The site's legacy `controls.css` can hide core: it was hiding the danger rim.
- A generated file must be committed after the last build. #44 failed CI on two that weren't.
- Questions F-1 and F-2 on #45 asked whether core should take a value the board draws. They
  should not have been asked (R-64): core takes it. Two holds Meridian approved on #44 under the
  old habit stay as approved until they say otherwise: the dipped well's shadow order and core's
  D-40 editor recipe. Both are realignment work under R-64; name them in the next batch.

## How a category is done

### 1. The record

Write `baseline/record/components/<category>.json` from the drawings. The schema is
`schema.json` and the shared pieces are in `patterns.json` (stand-ins, notes, state layers,
glyphs). `inputs.json` is the largest worked example and `actions.json` the simplest.

- Read part names and order from the drawn cells. The model compares a cell's drawn leaves
  in order, so the record's part order is the drawing's layer order.
- A symbol part names its glyph with `drawnAs` (`chevron`, `close`, `check` …). Any new
  glyph goes in `patterns.json` `glyphs` with its stroke names.
- A state that bends one part names it (`{ "Thumb": "dipped" }`). Its layer must then sit
  within that part's leaves.
- Haze never sits directly on Plastic, and Haze and Stone on Frost need a Resin frame
  (R-9, R-10). The validator catches the first.

### 2. Check the record against the drawings

Add the category to `DRAWN` in `baseline/tools/check-model.mjs`, with its board pattern, and run
`node baseline/tools/check-model.mjs <category>`. It reads the committed documents and changes
nothing. Some pages split a category over several boards, and the check already handles that.
Do not touch `build.js`, and do not rebuild (R-64). #42 to #45 did both; those edits are out again
(Meridian, 17 December: "Take them out").

### 3. Core

From `core-next`, with `HOME=/tmp`:

```bash
HOME=/tmp npm test
```

This regenerates `packages/npm/tokens/components/<category>.json`, the catalogue anatomy
(`tools/model-anatomy.cjs` writes the sentences; extend its phrases for new part kinds), the
parity file and the surface recipes. It always rewrites the date in
`validation/token-checks.json`: restore that file with `git checkout --` before committing.
Then validate:

```bash
node tools/validate-components.cjs
```

`npm test` does not open a browser. After a change to core's CSS, also run the fidelity tests,
which do (they find Playwright in the folders beside this one):

```bash
node tests/fidelity/states.mjs
node tests/fidelity/motion.mjs
```

Map any new role in all seven `platforms/*.json` registers (2-space indent), marked proposed.

### 4. Specimens on the site

In `sites/design-system`:
- `src/model/web-map.mjs` maps roles, native controls (`NATIVE`: which native element draws
  several model parts, carrying `data-part="A + B"`), glyphs, content words and placement.
- `src/model/ModelSpecimen.vue` renders a specimen from the model.
- Layout for the specimens goes in `website/assets/hub.css`, in a commented section per
  category. Look for overrides of core in the site's legacy `website/assets/controls.css`
  first: that file was overriding core's fields until this PR.

To test against unreleased core, pack it and install without saving:

```bash
cd core-next/packages/npm && HOME=/tmp npm pack --pack-destination <scratch>
cd sites/design-system && npm install --no-save <scratch>/prismata-core-*.tgz
```

### 5. The alignment pass

Build and serve the site (`npm run build`, then `npm run serve`, which serves `dist/` on port
4321), then:

```bash
node tools/alignment-sheet.mjs <category> [component …]
```

It writes `validation/alignment/<category>/<id>.png` (gitignored): each state's Sketch cell
from the v49 export on the left and the live specimen on the right, in Prism light. Read every
sheet. Look for:
- parts missing or in the wrong order;
- centring and vertical position (Meridian noticed the editor's tools sitting 4pt high);
- corners, padding and widths against the drawing;
- the state's bend on the right part.

Fix the site, core's CSS (with a test in `tests/states.test.mjs`) or the component model's own
file (`record/components/`), whichever is wrong. The drawings and the drawing record are never
what gets fixed (R-64). A gap you can't close goes in the PR as a named difference.

Then run the site's checks:

```bash
npm test                                   # its last step needs bs4: run it with the venv
.venv/bin/python tools/validate.py
node tools/verify-specimens.mjs
npm run verify:hydration
npm run verify:interactions
npm run verify:forced-colours
npm run verify:behaviour
node tools/check-overflow.mjs <category>   # 375px by default
```

`npm test`'s plain `python3` has no `bs4`, so that step fails there. The same script passes under
`.venv`. Breakpoints in the site's CSS must be one of its existing values (600, 850, 1150px)
or `tests/site-contracts.cjs` fails.

### 6. The PR

Stage by explicit path only. Never stage `.impeccable/`, `DESIGN.md`, `PRODUCT.md` or
`baseline/build-doc.txt`. The body follows #44's layout: what this is, Needs your word,
what changed, verified, not done. Run it through the humanizer engine until it passes.
Record Meridian's answer verbatim in the plan file and in Continuity before building on it.

## Standing rules that bite in this work

- Never merge, tag or publish. Open the PR and stop for Meridian.
- Never `rm`. Move files to `~/.Trash/`. (I broke this once, on an empty scratch folder, and
  reported it on #44.)
- Don't modify the `.sketch` files, `build.js` or `seed.json`, and don't rebuild (R-64). Core
  follows the baseline without asking.
- P-51 to P-54 stay open. Don't assume their answers.
- Questions go to Meridian in one batch, recommendation first, with a Z "in your own words"
  option.
- The baseline outranks older checks: a check that fails on a baseline value changes, not the
  value.

## Open findings to carry forward

- **B-7 conformance report:** the dipped well. Sketch draws its inner shade as a crisper line
  than a CSS inset shadow at the same values. Likely cause, found on #45: Sketch paints the last
  inner shadow on top and CSS the first, so the light at the well's lower edge is buried.
  Reversing core's five layers in a test page came close to the board. Core is unchanged.
- **Core's editor recipe (D-40)** differs from the baseline's rich text drawing. It is unchanged,
  and which wins is Meridian's call.
- **Core lacks six icons** the inputs draw: minus, eye, eye-off, upload, chevron-right, star.
  The site draws them as path glyphs for now. Adding them is a later PR.
- **Small differences noted on the inputs, not yet closed:** the button group's segment widths,
  translucent thumbs, the collapsed range's thumb offsets and the helper's hidden wording.
  From #45: the split button's hover, the light on the action bar's segments, the copy glyph,
  the fill of a file row in error, and the danger button's dark lift (on the pad in core, under
  it on the board).
- **After the 14 categories:** #39 and #40, pin alpha.2, one pre-release PR (CM-4A), the B-7
  report, and the Stage 7 web items.
