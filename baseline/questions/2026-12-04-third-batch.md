# Third batch of questions for Meridian, 4 December 2026

Batch 1 of the full build (foundations) is drawn: the catalogue is in the record, every
state has a family, and the states sheet shows each family on four parts. These questions
end batch 1's review. Each has our recommendation first. Every question also has
**Z: in your own words**.

**How to answer:** a letter per question, e.g. `1A 2A 3A 4A 5A 6A 7A 8A 9A 10A 11A 12A 13A`.
Add words after any letter, or use Z, e.g. `6Z: lift, but without the tilt`. Questions you
skip stay open.

**Sheets:** `exports/review/states/states-sheet-{light,dark}.png`. **Every state, by
family:** `record/state-map.md` (1,008 states; ⚑ marks the contested ones).

---

## 1. Haze and Stone, raised and dipped (R-27)

Your addition to 2A: "keep raised and dipped Haze and Stone in light mode". We read it as:
Haze and Stone each come in two forms, raised and dipped, and light mode keeps both. We
drew light and dark; the dark forms follow the dark-mode rule and are our extension. In
core, Haze and Stone are flat.

The states sheet's row uses these forms (convex is raised Haze, dipped is dipped Haze), so
your answer here also changes the row. One more thing rides on it: the row sits on Resin,
but so far the record draws raised Haze only on a Frost frame (the elevation guide in 2
says so). Approving A also allows raised Haze on Resin, for a row's hover.

- **A (recommended):** approve our reading, light and dark, as drawn.
- **B:** approve light mode only. In dark mode, Haze and Stone stay as before.
- **C:** we misread you: leave light mode exactly as it was. The row's hover and pressed
  then use the button's recipes on the Haze face instead.
- **Z:** in your own words.

Boards: `exports/review/elevation/haze-stone-raised-dipped-{light,dark}.png`.

## 2. The elevation guide

Your request, drawn as its own page: six levels, deepest to highest (dipped, flat,
content, raised, panel, float), each on the ground it sits on, with its shadows from the
record. A row below shows that states bend and never lift.

- **A (recommended):** approve it as drawn.
- **B:** revise it (say how).
- **Z:** in your own words.

Boards: `exports/review/elevation/elevation-guide-{light,dark}.png`.

## 3. The states sheet

Every family on four parts: the shell (the confirmed button, unchanged), a chip (Stone in a
Resin frame, R-9), a field (its well dipped at rest, 9A) and a row (Haze on a Resin band).
Four signal columns use the semantic ink pairs. Every later batch draws its states from
this sheet. The row's hover and pressed depend on your answer to 1.

- **A (recommended):** approve it as the pattern every component's states follow.
- **B:** approve, with changes to the cells you name.
- **C:** not yet; revise and resend.
- **Z:** in your own words.

## 4. Selected, current, checked, on

These states last as long as they are true: a selected tab, the current page, a checked
box, a switch that's on. 38 components name them. We mapped them to **dipped**, the
pressed look, held for as long as the state lasts.

Under 9A, a checkbox, radio or switch is already a dipped well at rest, so for those three
the check mark, dot or knob carries the state, not the material.

- **A (recommended):** dipped, held while the state lasts (the dipped column).
- **B:** dipped plus a soft primary tint, so a selected item looks different from one
  being pressed. We draw it first.
- **C:** rest, with a marker (a check, dot or underline). The material doesn't change.
- **Z:** in your own words.

## 5. Open and expanded, on the thing you pressed

The trigger of a menu or list (a select, a burger, a combobox, a date input: 14 in all)
names an `open` state. An accordion, tree view and navigation tree name `expanded`. We
mapped these to **dipped**: the trigger stays pressed in while what it opened is showing.

We corrected two things in our own first mapping. An overlay that is open (a dialog,
drawer, popover, menu and nine more) is simply showing, so it's at rest. Layout or text
that expands (an app shell, a nav rail, truncated text) changes only its content.

- **A (recommended):** the trigger dips while what it opened is showing.
- **B:** the trigger stays convex (as on hover) while open.
- **C:** no change on the trigger; the opened panel shows it.
- **Z:** in your own words.

## 6. Lift, against "states never lift"

Core says a dragged item, while lifted, is "the opaque surface with the float shadow"
(the drag handle's entry). Its pickup motion, drag-pickup, is "visual lift for a selected
movable item": it tilts the item 2° and enlarges it 4% on the way up, then settles. That
is the one state that lifts, against your rule that states bend and never lift. Core
names it on the drag handle. We propose it for playlist rows and the floating window too,
which core says are dragged but doesn't say how they look.

Elsewhere `dragging` means a thumb held under the finger: a slider, knob, colour picker,
compare divider or resize divider. We mapped those to **dipped**. A drawer being swiped
only moves, so content.

- **A (recommended):** allow lift as the one exception, for an item picked up to move.
  Drawn as core states it (the lift cell on the row).
- **B:** no lift. A picked-up item dips, as a held thumb does, and only its position
  moves.
- **C:** every `dragging` lifts, thumbs and knobs included, as the word alone would
  suggest.
- **Z:** in your own words.

## 7. Focus

`focus` (39 components) and `focus-visible` (89) both map to core's focus ring, shown on
`:focus-visible` only, never on mouse clicks. That follows your ruling on accessibility
balanced with comfort. Text fields still show the ring when clicked, because the browser
treats typing focus as visible.

- **A (recommended):** one ring for both names, on `:focus-visible` only (the focus
  column).
- **B:** as A, and a focused field's well also deepens. We draw it first.
- **Z:** in your own words.

## 8. The resting well

Your 9A: where an element takes input, that part is a dipped well even at rest. We drew the
field's well with the dipped recipe you kept for the Alpha tag (R-25). Core already has a
slighter inset for Haze in Resin. The sheet's last column shows it for comparison.

- **A (recommended):** the dipped recipe (R-25), as drawn in every field cell.
- **B:** core's slighter inset (the last column).
- **Z:** in your own words.

## 9. Held

Waiting on work (68 states: loading, submitting, saving, uploading, buffering and the
like): a shallow dip, never looking disabled (R-6). Without an indicator, a held chip or
row looked the same as one at rest at review size. So on the sheet every held part shows
the button's loading ring, growing where it needs room ("components grow to contain their
indicators"); only the chip had to grow.

Some held states are content that core loads its own way: a table, image, chart, stat or
screen shows a skeleton, a placeholder or a bar. (Opening, closing, entering and other
motion states are not held: their motion recipes carry them.)

- **A (recommended):** a part waiting on work it was asked to do shows the ring (a button,
  chip, field, row, or a form or block that is submitting or saving). Content that core
  loads with a skeleton, placeholder or bar keeps it, with no ring.
- **B:** every held part shows the ring, content included. This replaces core's
  skeletons and placeholders there.
- **C:** only parts with a label show the ring; the others dip only.
- **Z:** in your own words.

## 10. Which ink each signal state takes

109 states across 36 names put a semantic ink pair on the material. Our proposal, by
name:

| Ink | States |
|---|---|
| success | complete, copied, succeeded, success, positive, up, in-stock, applied, shipped, saved |
| danger | error, invalid, failed, rejected, rejecting, negative, down, unauthorised, invalid-target, danger |
| attention | at-limit, duplicate, required, attention, warning, low, backorder, dirty |
| info | info, today, unread, live, recommended, not-found |
| none | neutral, flat (the material as at rest, the value muted) |

`up` and `down` follow the usual reading (up good, down bad); where down is good, such
as costs, a product inverts them per use. Where a name means something else in one component, an override
moves it: the wishlist button's `saved` is a toggle that is on (dipped, with 4), and the
filter panel's `applied` means filters are in effect (content).

- **A (recommended):** as listed.
- **B:** as listed, except up, down, neutral and flat take no ink unless the product
  gives one.
- **Z:** in your own words (name the states to move).

## 11. How signal looks

On the sheet, a signal part takes the ink pair's surface colour as its fill and the ink
for its text; a field's well also gets a border in the ink. The material (Resin, Stone,
Haze) and its shadows stay.

- **A (recommended):** as drawn.
- **B:** keep each material's own fill; only the text and a rim take the ink. We draw it
  first.
- **Z:** in your own words.

## 12. Parts not on the sheet yet

The plan's shared parts include a panel, tag, track, thumb, badge and indicator. The
sheet draws the shell, chip, well, field and row only. This departs from the plan.

- **A (recommended):** draw each with the first category that uses it (track, thumb,
  badge and indicator in batch 2; panel and tag in batch 3), reviewed there.
- **B:** add them to the states sheet now, before batch 2.
- **Z:** in your own words.

## 13. Batch 2

Batch 2 is actions (9) and inputs and forms (52), with the Controls and Forms motion (16
recipes). It ends with your review.

- **A (recommended):** start batch 2 on these answers.
- **B:** wait until the changes from this batch are drawn and you've seen them.
- **Z:** in your own words.
