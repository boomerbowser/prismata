# Handoff: the component model, after PR 3 (17 December 2026)

For the next agent picking up Prismata's component model. Read this beside the plan,
`proposals/2026-12-16-component-model-plan.md`. The plan says what each category PR holds and
records Meridian's words, and this file says where the work stands and how it is done day to day.

Start every session with Continuity's `resume_context` for project `prismata`, then read
`AGENTS.md` and the baseline's `REVIEW.md` as the workspace's `CLAUDE.md` asks.

## Where it stands

Core models its components category by category, one PR per category, each stacked on the one
before (CM-3A). Three of the 14 are done:

| PR | Branch | Base | Category | State |
|---|---|---|---|---|
| #42 | `model/actions` | `next` | groundwork and the 9 actions | open, calls approved 16 Dec |
| #43 | `model/overlays` | `model/actions` | the 11 overlays | open, calls approved 17 Dec |
| #44 | `model/inputs` | `model/overlays` | the 52 inputs, and the alignment pass | open, calls approved 17 Dec |

Meridian approved each PR's "Needs your word" calls. Approving the calls is not approval to
merge: none of the three is merged, and only Meridian merges. When #42 merges, retarget #43 to
`next`, and so on down the stack.

Other open PRs, outside this work:
- core #39 (4.0.0-alpha.2: preferences 15–100 and the overlay preference) and core #40
  (responsive design as a core tenet). Both wait until after this realignment ("PR #39 and #40
  are for after we have addressed this current realignment issue").
- core #41 (registry: Prismata Rust in development).
- prismata-react #30, a draft, with failing checks. Stage 7 work, not touched in this stretch.

The design-system site's work is on `build/site-redesign` in prismata-preview
(`sites/design-system`), last commit 9998c90, pushed. It gets no PR until all 284 components
have live specimens (3B).

## Next: category 4, feedback

Fifteen components drawn in `05 Navigation, overlays and feedback`. Follow the plan's
"What every category PR contains" in order. Then add the alignment pass, which Meridian asked
for on 17 December for every family:

> Once you're done fixing the Text Editor, make sure that every component family you draw for core has an alignment pass (where you double-check the baseline and make sure the components are drawn correctly and not missing features). Add this pass for any component families you have already covered as well

Branch `model/feedback` from `model/inputs`, and open the PR against `model/inputs`.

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

### 2. The builder

The category's drawers in `baseline/PrismataBaseline.sketchplugin/Contents/Sketch/build.js`
take their part names from the model (`PN(id, part)`) and call `checkCell` on Prism boards.
Add the category to `DRAWN` in `baseline/tools/check-model.mjs`, with its board pattern.
Some pages split a category over several boards, and the check already handles that.

### 3. Rebuild and compare, once per PR that changes the builder, `model.js` or the record

```bash
cd baseline && RUN_DIR=<scratch folder> zsh tools/rebuild-and-compare.sh
```

It takes about 25 minutes for all ten documents, so run it in the background. It compares each
rebuild with the committed build value for value and keeps the committed build when they are
the same. Every difference needs a named reason. Commit `build-stamps.json` after it, because
stamps go stale whenever the record changes.

Meridian, 17 December, asked why the documents keep being rebuilt. The answer they accepted
("Yes, as you say") was: rebuild only to test a builder or record change, and look at the
drawings and compare from the v49 exports, `core/baseline/exports/v49/`. Those match
today's documents. Don't run sketchtool exports while a rebuild holds Sketch, because they
fail.

### 4. Core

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

### 5. Specimens on the site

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

### 6. The alignment pass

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

Fix the site, core's CSS (with a test in `tests/states.test.mjs`) or the record, whichever
is wrong. A gap you can't close goes in the PR as a named difference.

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

### 7. The PR

Stage by explicit path only. Never stage `.impeccable/`, `DESIGN.md`, `PRODUCT.md` or
`baseline/build-doc.txt`. The body follows #44's layout: what this is, Needs your word,
what changed, verified, not done. Run it through the humanizer engine until it passes.
Record Meridian's answer verbatim in the plan file and in Continuity before building on it.

## Standing rules that bite in this work

- Never merge, tag or publish. Open the PR and stop for Meridian.
- Never `rm`. Move files to `~/.Trash/`. (I broke this once, on an empty scratch folder, and
  reported it on #44.)
- Don't modify the `.sketch` files except by the builder, and never edit
  `baseline/record/seed.json` by hand.
- P-51 to P-54 stay open. Don't assume their answers.
- Questions go to Meridian in one batch, recommendation first, with a Z "in your own words"
  option.
- The baseline outranks older checks: a check that fails on a baseline value changes, not the
  value.

## Open findings to carry forward

- **B-7 conformance report:** the dipped well. Sketch draws its inner shade as a crisper line
  than a CSS inset shadow at the same values. Measure it and put the options to Meridian there.
- **Core's editor recipe (D-40)** differs from the baseline's rich text drawing. It is unchanged,
  and which wins is Meridian's call.
- **Core lacks six icons** the inputs draw: minus, eye, eye-off, upload, chevron-right, star.
  The site draws them as path glyphs for now. Adding them is a later PR.
- **Small differences noted on the inputs, not yet closed:** the button group's segment widths,
  translucent thumbs, the collapsed range's thumb offsets, the helper's hidden wording, and
  the resize handle's second stroke.
- **After the 14 categories:** #39 and #40, pin alpha.2, one pre-release PR (CM-4A), the B-7
  report, and the Stage 7 web items.
