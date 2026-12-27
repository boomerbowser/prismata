# 8. Spacing by relationship, room and text growth

**Confirmed** (RS-1, Meridian, 26 December 2026: "Approve as drawn", "Floors and steps stay", "Boxes shrink
to fit", "One row, compact rim and gap"; the plan approved the same day). The floors (R-41, R-46) say how
close two things may come. This section is how far apart they sit, how much room a container has, and
what spacing does when text is enlarged.

Where it is drawn: `02 Guides`, five pages after the Spacing Guide, each in comfortable and compact
density and in light and dark.

| Page | What it draws |
|---|---|
| Spacing by relationship | The five steps, and one form drawn twice: every distance at the floor, and each distance by relationship |
| Room | One view in one, two and three columns, with its margin and the distance between its blocks |
| Arrangements | A view's header, a cart row and a chart with its legend, each at three widths |
| More arrangements | Chips wrapping, breadcrumbs collapsing, tabs and a table scrolling, and the pin input with four digits and with six |
| When text grows | A header and a tile at twice the text size, with the floors and steps grown beside the rule, where they stay |

## The numbers

They are in `record/spacing.json`, written by `tools/build-spacing.mjs` from the record that draws the
boards (`seed.json` `spacingSteps`, from `refinements.json` RS-1). Never type one elsewhere.

| Step | Times the gap floor | Comfortable | Compact | Between |
|---|---|---|---|---|
| bound | ¼ to ½ | 4 to 8 | 2 to 4 | A label and what it names; a note under what it explains; a title and its text |
| item | 1 | 16 | 8 | One thing and the next of its kind |
| group | 1½ | 24 | 12 | One group of things and the next group |
| section | 2 | 32 | 16 | One titled section and the next; the content and its closing actions |
| region | 3 | 48 | 24 | One region of a view and the next, where there is room for it |

| Room | From | Made from | Margin | Between blocks |
|---|---|---|---|---|
| One column | 320 | column + 2 × text edge | text edge | section |
| Two columns | 624 | 2 × column + item + 2 × section | section | region |
| Three columns | 976 | 3 × column + item + region + 2 × region | region | region |

The column is 272, the sizing contract's smallest at comfortable density. Both densities take the same
three thresholds. A room is measured on the container, never the window. The compact bound of 2 is the one
value off the scale, and it was the mark floor before the steps.

## The rules

- **S-11, as changed.** When text is enlarged the floors and the steps stay as they are. A component's
  minimum is counted with its text, so it takes its narrower arrangement sooner and grows taller.
- **A rearranged component keeps the step of its relationship.** The boards draw three cases of stacking:
  actions under a title or its text sit a group step below; stacked buttons sit an item step apart; a cart
  row's total under its detail sits a bound step below. Wrapped chips and their rows sit an item step
  apart. A chart's legend moves under the plot, an item step below.
- **The pin input shrinks.** Its boxes narrow so they all fit, their height kept and a floor apart. Six
  digits at comfortable density take the compact rim and gap first (38pt boxes, 8 apart, 268 across).

## The check

`tools/check-steps.mjs`, run by `tools/check.mjs`. On each of the twenty boards it reads every measure
mark and fails when:

- the mark's length is not what its label says;
- a named step, text edge or margin is not the record's value for the board's density (twice it on the
  drawings that show floors grown with text);
- an end of the mark does not lie on the edge of a part of its own specimen (or, for a margin, of the
  space given);
- a panel sits nearer another panel, a fill nearer its frame, or text nearer its fill than the floor;
- `record/spacing.json` is not what the tool writes from the record;
- a page or a board is missing.

`node tools/plant-steps.mjs` plants eleven faults, one for each of those, and the check must name each. It
does not measure a distance that carries no mark, or text that sits straight on the ground.

## For core and the libraries

Core carries the steps and rooms as tokens for every platform, the step on each component whose rule
rearranges its parts, and a check that fails a component without one. The diagnosis this started from, with
its table of all 284 components, is in [responsiveness/](responsiveness/diagnosis.md).
