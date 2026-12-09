# The full Sketch build: plan for Meridian's approval

4 December 2026. Written on Meridian's answer 11A ("All of your recommendations…"). **Nothing in
this plan is built until Meridian approves it.** Its open decisions are in
`questions/2026-12-04-second-batch.md`, with our recommendation first in each.

## 1. What it builds

Everything in Prismata that the baseline doesn't draw yet. Counts come from core 3.2.2
(`core/tokens/`):

| What | Count | Source |
|---|---|---|
| Catalogue components | **284** in 14 categories | `catalogue/01-layout.json` … `14-blocks.json` |
| States named across them | **1,008** (component × state) | each entry's `states` |
| Surfaces | **23** | `surfaces.json` (plastic, frost, haze, resin, resin-panel, control, field, compact, stone, mirage, dialog, indicator, status, bubble, table, dock, group, nav-item, bare, drag-handle, choice, native, none) |
| Motion recipes | **60** in 9 families | `motion-recipes.json` |

| Category | Components | With an interactive state* |
|---|---|---|
| Layout | 14 | 1 |
| Navigation | 17 | 13 |
| Actions | 9 | 8 |
| Inputs and forms | 52 | 33 |
| Data display | 36 | 8 |
| Feedback and status | 15 | 2 |
| Overlays | 11 | 7 |
| Typography | 17 | 1 |
| Utility and behaviour | 25 | 4 |
| Charts | 24 | 18 |
| Media | 5 | 4 |
| Commerce | 24 | 6 |
| Screens | 15 | 0 |
| Blocks | 20 | 4 |

\* Our count: entries that list a hover, pressed, active, selected, checked, open or drag
state (109 in all). Section 3 says how the build decides it for each component.

Every component is drawn in Prism, light and dark, in every state its entry names, on
the baseline's materials, with:
- **the neumorphic flair** (Meridian, 4 December): hover convex, pressed concave,
  prismatic tints; states may lift where a component needs it (R-32);
- **elevation carries priority** (Meridian, 5 December): what should be brought to your
  attention is raised, what you engage with and enter something into is dipped;
- **raised and dipped** (Meridian, 4 December): every interactive element has a dipped
  (concave) treatment as well as its raised one;
- **the dark-mode rule**: in dark mode, colour on the lit side and near-black shade;
- **framing** (R-9, R-10): Haze or Stone with nothing it may sit on gets a Resin frame if
  interactive, a Frost frame if static, never Plastic;
- **Mirage as a set** (R-14, R-17, R-21): overlays use the product's option (Glimmer by
  default); a Frost panel never sits on Reverie;
- **components grow to contain their indicators**.

## 2. How it is built

The same way as this stage: the record drives the builder, and `check.mjs` proves the
file against the record. Nothing is drawn by hand.

1. **The catalogue goes into the record.** `tools/seed-record.mjs` reads the 14 catalogue
   files, `surfaces.json` and `motion-recipes.json` into `record.components`,
   `record.surfaces` and `record.motion.recipes`: anatomy, states, material, surface and
   geometry as core states them. This adds no new values.
2. **States are sorted by what they do to the material.** Each of the 1,008 states maps to
   a *state family* in the record (`record.stateFamilies`). The proposed families are:
   - **rest**: raised, as drawn;
   - **convex**: hover and its kin, such as highlighted and drag-over;
   - **dipped**: pressed and its kin, such as active, toggled, checked, on and current;
   - **held**: loading and its kin, such as busy, submitting and saving;
   - **quiet**: disabled, read-only, unavailable;
   - **signal**: error, invalid, success, attention, using the semantic ink pairs;
   - **content**: states that change only content or layout, such as expanded,
     truncated or rtl.

   Convex, dipped and held reuse the button's recipes, scaled to the component's size.
   Signal is new, and is drawn on the first batch's states sheet for review.
3. **Shared drawing parts.** The builder gains parts that the categories reuse: shell
   (Resin), well (Haze inside a shell), panel (Frost), row, chip and tag (framed, R-9),
   field, track and thumb, badge, and indicator. Each part takes a state family, so the
   flair comes from one place. Charts, media, screens and blocks get their own drawing
   functions, built from these parts.
4. **Pages.** One Sketch page per category (14), a **Surfaces** page (23 boards), and the
   existing **Motion Studies** page extended to all 60 recipes, each as frames at the
   recipe's times, as the loading transitions are drawn today.
5. **Palettes.** Every component is drawn in Prism, light and dark. Each category also
   gets an all-palettes sheet per mode, like the button's (answer 5A), with its
   interactive components in rest, convex, dipped and held.
6. **Checks.** `check.mjs` gains, for every category:
   - every catalogue id has its board, with every state its entry names;
   - every interactive component has a raised and a dipped state;
   - no Haze or Stone sits where R-9 or R-10 forbid it;
   - in dark mode, no shade below an element uses a palette colour lighter than the
     surface (the dark-mode rule);
   - overlays use the record's Mirage option, and no Frost panel sits on Reverie;
   - every motion board's frames are worked out from its recipe.

   Each new check is proved with a planted error, as today. `tools/read-depth.mjs`,
   which compares how dark and light read, learns to read each palette on the
   all-palettes sheets; today it reads the Prism boards only.
7. **Exports and review images.** One export folder per build (`exports/vN`), compared
   with the previous one so only the expected boards change. Review images go under
   `exports/review/<category>/`.

## 3. Order and reviews

Built in batches. Each batch ends with Meridian's review, asked as one multiple-choice
batch with our recommendation first and a "your own words" option. The next batch
starts after that review.

| Batch | What | Why here |
|---|---|---|
| **1. Foundations** | The catalogue in the record; the state families; the shared parts; one states sheet showing every family on a shell, a chip, a field and a row, in Prism light and dark | Every later batch draws from these, so they are reviewed first |
| **2. Actions and inputs** | Actions (9), inputs and forms (52); Controls and Forms motion (16 recipes) | Closest to the button; most interactive states |
| **3. Navigation, overlays, feedback** | Navigation (17), overlays (11), feedback (15); Navigation, Overlays and Feedback motion (23) | Overlays bring the Mirage options and R-21 into real components |
| **4. Content** | Data display (36), typography (17), layout (14), utility (25); Content and Manipulation motion (12) | Mostly static: where mixing raised and dipped matters |
| **5. Charts, media, commerce** | Charts (24), media (5), commerce (24); Media motion (4) | Built from parts already reviewed |
| **6. Blocks and screens** | Blocks (20), screens (15); the five Material composition recipes | Compositions of everything before |
| **7. Surfaces** | The 23 surfaces, each on its own board with where it is used | Checked against what the batches drew |
| **8. The whole file** | A last review of the complete baseline | Meridian approves the baseline; authority flips that day (B-3) |

**Batch 1 as built (4 December), for review.** The record, the families and the states
sheet are drawn. Two departures from this plan, put to Meridian in the third batch:
- the sheet draws the shell, chip, well, field and row; the **panel, tag, track, thumb,
  badge and indicator** are not drawn yet (proposed: each with its first category in
  batch 2 or 3);
- **lift** joined the families for core's drag-pickup (named on the drag handle; playlist
  rows and the floating window are our proposal), and **focus** for core's ring.

What is ruled along the way goes into `REVIEW.md` and the record, and its changes join
handoff 01 as Meridian confirms them.

### Added 5 December (fifth batch)

- **Motion:** every batch's motion board is redrawn with the material moving and the timings
  Meridian chooses, under its own plan (`plan/2026-12-05-neumorphic-motion-plan.md`, awaiting
  approval). Batches 4 to 8 draw their recipes that way from the start.
- **Spacing:** once the floors are ruled (sixth batch, question 3), batches 1 to 3 are
  re-spaced and `tools/audit-spacing.mjs` joins the checks; later batches are drawn to the floors.
- **Dark mode:** every batch's dark boards get the close look (measured, then at 2x across the
  palettes) before they are sent.
- **Review pictures:** made only from the current file by `tools/review-images.mjs` (20B).

## 4. Where the plan departs from core

Named so that Meridian rules on them knowingly:
- **Catalogue material lines change** wherever framing applies. For example, a Haze
  element "on the surrounding surface" is framed when that surface is Plastic (R-10), and
  "Mirage scrim" becomes the product's Mirage option (R-17). The catalogue is rewritten
  in M6 (handoff 05, step 8). Until then the baseline is the authority only once
  approved.
- **Dipped states for every interactive component** are new. Core names a pressed state
  only for some controls.
- **State families** are new vocabulary. Core lists states per component, but doesn't
  say what each does to the material.
- **The signal family** puts the semantic ink pairs on materials in a way core doesn't
  draw today.

## 5. What is not in this plan

- The move of `sketch/baseline/` into core (B-14, handoff 05 step 1) stays a separate
  go-ahead. The build runs here until then.
- The platforms. Nothing in Prismata's libraries or docs changes; framing breaks are
  checked per platform during its realignment (answer 7B).
- Refraction tolerances (answer 6A, at M5). (The overlay contrast minimum was ruled on
  4 December: R-26, 3:1 on the dialog's rim in dark mode.)

## 6. Claude's calls (override any)

- The batch order above.
- Prism as the palette every component is drawn in. The all-palettes sheets cover the
  other five for interactive components only.
- One Sketch file for the whole baseline, so that one record and one `check.mjs` cover
  it all.
- Reading the catalogue as core 3.2.2 states it. A later core release would be read again
  before the batch it affects.

**Batch 2 as built (5 December), for review.** Actions (9), inputs and forms (52, on six
boards), the all-palettes sheets for both, and the 16 Controls and Forms motion recipes,
all checked (v43). Its review is the fourth batch. The departures from this plan:
- some states mean something else in one component, so they were moved from their name's
  family (B2-1);
- the plan's track and thumb parts became the slider's dipped track and raised Resin thumb;
- the indicator is the segmented control's pill (and selection-travel's). No action or
  input uses a badge, so under 12A ("with the first category that uses it") it comes in
  batch 3.
- the four interactive parts that core gives no pressed state (button group, copy button,
  rating, the file input's action) have no dipped cell yet (fourth batch, §13);
- `tools/read-depth.mjs` doesn't read the all-palettes sheets yet (§2.6).

**Batch 3 as built (5 December), for review.** Navigation (17), overlays (11) and
feedback (15), their all-palettes sheets, and the 23 Navigation, Overlays and Feedback
motion recipes, all checked (v45). Its review is the fifth batch. It was built before
batch 2's review was answered, on Meridian's words of 5 December, and rests on our
recommendations there. The departures from this plan:
- seventeen states were moved from their name's family, and a few framing calls were made
  where core's materials meet the nesting rules (B3-1);
- **a correction to batch 2's note:** no navigation, overlay or feedback component uses a
  badge either. It first appears in data display, so it comes in batch 4;
- two studies were added that this plan did not foresee, both on Meridian's words of
  5 December and both proposals: the **Neumorphic motion study** (NM-1) and the **Dark
  edge study** (DK-1). If the first is ruled in, the motion recipes of every batch gain
  material tracks, and the 39 already drawn are redrawn; if the second is, every dark
  board changes at rest (it is drawn from the record, so that is a rebuild, not a redraw
  by hand);
- `tools/read-depth.mjs` still doesn't read the all-palettes sheets.

### Added 6 December (sixth batch)

Built into v47: R-38 (raised Haze and Stone in dark), R-39 (the tint in dark at 100%; the
third batch's values), R-40 (the fourth batch's 3, 6, 8 and 9: **batch 4 may start**), R-41
(spacing floors by density; pages re-spaced when their batch is next redrawn), R-42 (motion
option C and the motion plan). Drawn for a pick: DK-3, the Dark proposals study. Meridian
asked that the seventh batch (`questions/2026-12-06-seventh-batch.md`) be the last; its
question 20 asks whether batches 4 to 8 run straight through with one review at batch 8.
