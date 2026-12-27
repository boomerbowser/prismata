# Responsiveness: the diagnosis

> This is the diagnosis the responsiveness and spacing proposal started from. The proposal was ruled on
> 26 December 2026 (RS-1) and built into the baseline: the boards are in `02 Guides`, the numbers in
> `record/spacing.json`, and the check is `tools/check-steps.mjs`. It is kept as it was written.

For Meridian's request of 23 December 2026 (Continuity c83ht to c86vv, rk13jw). This is the first of four
steps: diagnosis, a spacing proposal, the fix drawn in Sketch, then core. Nothing here is drawn or approved.

The table for all 284 components is [diagnosis-table.md](diagnosis-table.md), written on 23 December 2026 by the proposal's `tools/diagnose.mjs`, which was retired with the proposal on 26 December.
The three systems Meridian named are compared in [research-notes.md](research-notes.md).

## The short answer

The fault starts in the baseline, and core and the site each add to it.

1. **The baseline draws every component once, at one width.** The sizing contract says in words what 198 of
   them do with less room (stack, reflow, wrap and six more), and Meridian approved that on 22 December. But no
   board shows what a stacked card or a reflowed block looks like: which part goes first, how far apart the
   parts sit, what aligns with what. A library has a rule and no drawing.
2. **The baseline has no spacing between "how close" and "how far".** The eight floors (S-1 to S-8) say how
   close things may get. Nothing says how far apart related and unrelated things should sit, and nothing
   changes with the room a component has. So every gap is the floor, 16, whether it separates a label from its
   value or one section from the next.
3. **Core carries two of the nine rules.** `web/layout.css` scrolls the 13 components that scroll and wraps 16
   of the 41 that wrap. It has nothing for stack (38), reflow (39) or the other 25 that wrap, and it lays out
   only a component's root, never the parts inside. Three rules need script and are left to each library on
   purpose: collapse, select and simplify (38 components).
4. **The site hides it.** Under 600px the design-system site shrinks 76 components with `zoom`, some to 65%,
   so 14px text shows at about 9px. The narrow layouts were never made there.

## The numbers

| | Components |
|---|---|
| All | 284 |
| With a rule below a minimum | 198 |
| Rule carried by core | 29 |
| Carried in part | 2 |
| Left to each library, by the contract | 38 |
| Ruled, and core has nothing | 101 |
| No rule, and it spills in the measurements | 32 |
| Shrunk by the site under 600px | 76 |

Measured by the design-system session, with core 5.8.0's styles and the site's zoom removed: 94 components
spill out of a 272pt container and 29 out of a 390pt one. With text at twice its size, text collides in 83.
These are leads. The specimens were drawn by the site's renderer, which pins some inner sizes, and none was
compared with the boards by eye.

## Where each kind of fault lies

| Fault | Count | What it means |
|---|---|---|
| Baseline, then core | 103 | The rule is in words only, and core doesn't carry it. Draw it, then carry it. |
| Baseline, then each library | 38 | The rule needs script. Draw what the collapsed, swapped or simplified form looks like, so every library builds the same one. |
| Baseline; core carries the rule | 29 | Scroll and wrap work. What isn't drawn is the spacing once wrapped. |
| No rule, and it spills | 32 | The contract gives these no rule (a fixed size, or no box of its own), and they still spill at 272. Each needs a look: a missing rule, or the site's renderer. |
| None found | 82 | No rule needed, and nothing spilled. Meridian named some of these, so they still get a look by eye. |

## What this means for the proposal

- The fix is mostly drawing, not new machinery. The sizing contract already goes by a component's own width,
  which is stricter than the three systems Meridian named: all three change layout by the window's width.
- Two things are missing from the baseline and belong in the proposal: spacing by relationship (inside a
  group, between groups, between sections), and how spacing and arrangement change with room.
- Core's part comes after approval: carry stack, reflow and wrap in `layout.css`, lay out the parts and not
  only the root, and give the three scripted rules a drawn target.
- The site's zoom goes once core carries the narrow layouts. Removing it sooner would only show the spills.

## What the boards already draw

`tools/measure-relations.mjs` reads the distance from each element to the next one on the same surface, on every
Prism light board (442 pairs; `evidence/relations.json`).

| Between | The boards draw | How consistent |
|---|---|---|
| A label and what it names (field label over its field) | 4 | every form block |
| A title and its body; a field and its helper | 6 to 8 | 44 components at 6, 14 at 8 |
| One sibling surface and the next | 16 | 138 of 153 pairs |
| A field and the next field's label | 16 | every form block |
| Anything further apart | 22, 32 or 48 | 12 pairs in all |

So the boards hold two of the steps a spacing system needs, drawn consistently: what belongs together (4 to 8)
and what sits side by side (16). The wider steps are barely drawn, because each component is drawn alone and
nothing shows one group beside the next. The proposal names the first two as they are and adds the rest.

## The 32 that spill with no rule

Sorted from the numbers, not yet by eye.

| Kind | Components | Reading |
|---|---|---|
| A fixed size wider than the smallest column (272) | pin-input (304), calendar (308), gauge, color-swatch, quantity-stepper, avatar | The calendar's minimum exceeds the smallest column and is ruled (days shrink inside the edge). The pin input's 304 is the site's rendering: the contract's minimum is 268, and the board draws four digits at 320 (corrected 26 December 2026). |
| The same spill at 272 and 390 | skeleton, year-picker, digital-clock, dropzone, upload-zone | An inner size pinned by the site's renderer. |
| A label that does not wrap in the specimen | checkbox, radio, popconfirm, submenu, chart-tooltip | The contract says a hug label wraps; the specimen keeps it on one line. Renderer. |
| Layout primitives shown with demonstration content | container, stack, divider, space, shared-element-transition, product-gallery, sort-select, video-player | The content spills, not the primitive. Renderer. |
| Only when text doubles | loading-overlay, tour, command-palette, affix, dialog, drawer, watermark, drag-handle | Nothing says what spacing or arrangement does when text grows. The proposal answers it. |

## Not yet done

- The components Meridian named have been sorted by rule, not looked at one by one against the boards.
- Nothing has been measured on a phone or right to left.
