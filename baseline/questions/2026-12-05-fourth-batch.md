# Fourth batch of questions for Meridian, 5 December 2026

Batch 2 of the full build (actions, inputs and forms) is drawn: 9 actions and 52 inputs in
every state core names, an all-palettes sheet for each, and the 16 Controls and Forms
motion recipes. These questions end batch 2's review. Each has our recommendation first.
Every question also has **Z: in your own words**.

**Updated later on 5 December:** you chose the new palettes ("A: pass 5") and told us to
build them in and carry on with the build. Every board is now drawn in the eight new
palettes (export v44), and the notes below are brought up to date. Question 12 is settled
by your words, and question 14 is new.

**How to answer:** a letter per question, e.g. `1A 2A 3A 4A 5A 6A 7A 8A 9A 10A 11A 13A 14A`.
Add words after any letter, or use Z, e.g. `6Z: core's fill on the checkbox only`.
Questions you skip stay open.

**Boards** (all in `exports/review/`):
- `actions/actions-{light,dark}.png`;
- `inputs/inputs-{text-fields,selects,choices,pickers,sliders-and-dials,files-and-forms}-{light,dark}.png`;
- `inputs/all-palettes-{actions,inputs}-{light,dark}.png` (whole sheets), and phone-sized
  crops of the choice rows:
  `inputs/all-palettes-inputs-{light,dark}-{prism-fuchsia-ember,ion-harbor-cobalt,graphite-fog}.png`;
- `button-all-palettes-{light,dark}.png` and `palettes-2/palette-<name>-{light,dark}.png`:
  the button and the palette boards in the eight new palettes;
- `inputs/controls-and-forms-motion-{light,dark}.png`.

Every state, by family: `record/state-map.md`. On the boards, ⚑ marks a state we moved
(question 3).

---

## 1. The values from the third batch

Drawn to your answers on 5 December; the values themselves are ours:
- **dark Content (R-29):** slightly raised, as in light mode. Near-black shade below, a faint
  light edge on top.
- **signal colours (R-30):** green, yellow, red and blue, one set for every palette, each ink
  at least 5:1 on its surface.
- **the selected tint (R-31):** primary-soft at 85% in light mode and 60% in dark.

In the old palettes the tint barely showed in Ion and Amethyst. In the new palettes it
shows clearly in light mode in all eight. Dark mode is question 14.

- **A (recommended):** approve all three as drawn.
- **B:** approve, with changes to the ones you name.
- **Z:** in your own words.

## 2. The Actions page

All 9 action components, 42 states. Our calls: the icons are simple stand-ins for core's
24px icons; a button group and split button show each state on one segment; a split
button's open dips its arrow half; the action bar is one Resin plane; the speed dial opens
three pills above an × trigger; the close button is the quiet button (no pad).

- **A (recommended):** approve as drawn.
- **B:** approve, with changes to the cells you name.
- **C:** not yet; revise and resend.
- **Z:** in your own words.

## 3. Fifteen states we moved

By its name alone, each of these would take another family. We moved them because in
these components the name means something else:

| State | Components | By name | Drawn as | Why |
|---|---|---|---|---|
| accepting | dropzone | held | convex | a file dragged over the zone is a hover, as upload-zone's drag-over is; core says "primary-soft while accepting" |
| selecting | upload | held | dipped | the file picker it opened is showing (5A) |
| filtering | combobox, transfer, mentions | held | content | the list narrows as you type; nothing is waited on |
| partial | rating, pin-input, cascader | dipped | content | a part-filled score, code or path changes only content |
| complete | pin-input, date-range-picker, cascader | success | content | a finished entry isn't a confirmed success; green would claim a check nobody made |
| selected | file-input | dipped | content | a chosen file shows as a row; it isn't a toggle |
| hidden | helper-text | quiet | content | not shown, as the action bar's hidden |
| selection-active, selection-toolbar-open | rich-text-surface | dipped | content | highlighted text is content; the toolbar is an overlay showing |

`read-only` is question 4.

- **A (recommended):** approve all fifteen moves.
- **B:** approve, except the ones you name, which go back to their name's family.
- **C:** none: every state takes its name's family.
- **Z:** in your own words.

## 4. Read-only

A read-only field (text input, textarea, rich text, rating) takes no input. By your
principle that elevation carries priority, we drew its well **flat** and its value at
full ink, with "Read only" beneath. By its name it would be quiet, at 55%, which is hard
to read.

- **A (recommended):** flat well, full ink, as drawn.
- **B:** quiet, like disabled (55%).
- **C:** keep the dipped well, with the value in full ink.
- **Z:** in your own words.

## 5. The tint, beyond R-31's list

R-31 tints selected, current, checked, on and toggled. We also tinted an **indeterminate**
checkbox (it's partly checked) and a range's **start day** (a selected day). Days *between*
the two ends dip without the tint, so the ends stand out.

- **A (recommended):** as drawn: indeterminate and a range's start take the tint.
- **B:** only R-31's list; indeterminate and the start dip without it.
- **Z:** in your own words.

## 6. Core's primary fill, against the tint

Core fills these with primary: the checked checkbox ("primary fill when checked"), the
selected chip, the segmented control's selected segment ("the primary pill") and the
selected day. Following R-31, we drew them dipped with the primary-soft tint, and the mark
(check, dot, label) in the ink made for primary-soft. On the tint as drawn (over the
dipped well), that ink reads at least 9.4:1 in every palette and mode, enough for text;
`check.mjs` holds it to 4.5:1. **This departs from core's material lines.**

- **A (recommended):** R-31's tint everywhere, as drawn.
- **B:** core's full primary fill for these four; the tint elsewhere.
- **Z:** in your own words.

## 7. Colour swatches

A tint over a swatch would change the colour it shows. So a selected swatch dips and takes
core's selection ring ("selection is a ring, never a check mark"), with no tint.

- **A (recommended):** as drawn: dip and ring, no tint.
- **B:** the tint as a ring around the swatch instead of core's ring.
- **Z:** in your own words.

## 8. How far the resting well reaches

Your 9A: where an element takes input, that part is a dipped well even at rest. You ruled
it for fields, and for the wells of the checkbox, radio and switch. We also drew these as
dipped wells: slider and range tracks, colour sliders, the angle slider's ring, the knob's
value groove, the colour area and wheel, and the drop zone. A track keeps core's colours
(primary to the value, primary-soft beyond), with the dip added; it doesn't become Haze.
What you grab (a thumb, the knob's body) stays raised Resin and dips while dragged.

- **A (recommended):** as drawn.
- **B:** fields and the three choice wells only. Tracks and colour fields stay flat, as in
  core.
- **Z:** in your own words.

## 9. Where core's materials meet the nesting rules

The nesting rules say what may sit on what (Resin may not sit on Haze; Haze on Frost must
be raised, R-9; nothing Haze on Plastic, R-10). Four places in core break them, so we drew
them this way:
- **fieldset:** a Frost panel, not core's optional Haze panel (its fields are Resin);
- **tags** in tags-input, multi-select and token-field: on the Resin shell beside the typing
  well, not inside it;
- **month, year and clock cells:** on a Resin band inside the Frost panel, so a selected
  cell can dip;
- **the rich-text toolbar:** glyphs on the shell's band, not Resin pills on the Haze well.

`check.mjs` now checks every Haze and Stone on these pages against the rules (1,976 of them).

- **A (recommended):** approve all four.
- **B:** allow Resin on Haze in controls, so core's Haze panel and toolbar pills stand.
- **Z:** in your own words.

## 10. Open, drawn with what it opened

An open select, combobox, date input and the like shows its Frost list beneath the dipped
trigger, with the highlighted option as raised Haze (on a Frost frame, R-9) and the chosen
one checked.

- **A (recommended):** as drawn.
- **B:** show only the trigger; the overlays are drawn in batch 3.
- **Z:** in your own words.

## 11. Controls and Forms motion

Core's 16 recipes, each drawn as frames at its keyframe times (press, hover, selection,
switch, check, the field's focus, invalid and valid cues, hints and the rest). Each frame's
shape comes from the recipe and is checked. Sketch can't skew, so the invalid field's lean
is shown as a guide beside it, with its size worked out from the angle.

- **A (recommended):** approve as drawn.
- **B:** also draw frames between the keyframes (we'd work them out from each recipe's
  spring).
- **Z:** in your own words.

## 12. Batch 3 (settled by your words, no letter needed)

This asked when batch 3 starts. Since then you chose the new palettes and said:

> "Great, once you've done that please proceed with either writing, finishing, or implementing the greater Prismata baseline build plan, depending on wherever you're already at with that task."

So batch 3 (navigation, overlays, feedback and their motion) is being built now, in the
new palettes. It rests on our recommendations in questions 3, 6, 8, 9 and 10 until you
answer them; whatever you answer differently is redrawn from the record.

## 13. Components with no dipped state

The plan says every interactive component gets a dipped state as well as its raised one.
We drew only the states core names. Four interactive parts name no pressed or other
dipped state: the **button group**, the **copy button**, the **rating** and the **file
input's** action. (Fields and drop zones are covered by their well, which is dipped at
rest.)

- **A (recommended):** add a pressed (dipped) state to these four, drawn like the
  button's pressed, and add it to core's states in the catalogue rewrite (M6).
- **B:** leave them as core names them.
- **Z:** in your own words.

## 14. The tint in dark mode

In dark mode the tint is faint in every palette with a hue: a switch that's on, or a
selected segment, is hard to tell from one that's off, except by the thumb or the label's
place. (Measured: the tinted well differs from the plain one by 0.056 to 0.068, where
light mode's differs by 0.11 to 0.14. About 0.02 is barely visible and 0.10 is plainly
another colour.) It was the same in the old palettes. At full strength (100%, where it is
60% now) dark mode reaches 0.09 to 0.11, about level with light, and the mark on it still
reads above 10:1.

- **A (recommended):** raise the dark-mode tint to 100%.
- **B:** keep 60%.
- **C:** in dark mode, use a different colour for the tint (we'd draw two candidates).
- **Z:** in your own words.

