# Sixth batch of questions for Meridian, 5 December 2026

The fifth batch's answers are built into the baseline (export v46). What you ruled is in the
file: the dark resting edge in every palette (R-34), raised completed steps (R-35), movement
states drawn settled and part-way (R-36), and batch 3's calls (R-37). What you asked us to
show before it goes in is drawn beside today's. These questions are about those drawings,
the motion, the spacing and dark mode.

Questions 18 to 23 repeat six questions from the fourth batch, which is still open. **Batch 4
starts once questions 19, 20, 21 and 22 are answered** (your 21A), and 18 and 23 decide values
it will draw with. The fourth batch's other questions (2, 4, 5, 7, 10, 11, 13) stay open as
they were.

Each question has our recommendation first and **Z: in your own words**.

**How to answer:** a letter per question, e.g. `1A 2A 3A 4A 5A …`. Add words after any letter,
or use Z. Questions you skip stay open.

**Pictures** (all in `exports/review/`, made from the current file):
- motion: `motion/motion-timing-study-{light,dark}.png` (and halves `-1`, `-2`), and the moving
  preview, a private page: https://claude.ai/artifact/GLFMcewmb7kjYesJemdNP6 (local copy
  `proposals/motion-timing/index.html`);
- spacing: `spacing/spacing-floors-{light,dark}.png`, `spacing/spacing-today-and-the-floor-{light,dark}.png`;
- dark mode: `dark-mode/dark-raised-study-{prism,ember,graphite,fog}.png`,
  `dark-mode/dark-edge-study-{prism,ember,graphite,fog}.png`; the close look, each in dark and
  light: `dark-mode/look-hover-selected-{graphite,fog}-*.png` and `look-date-picker-fog-*.png`
  (question 9), `look-quiet-danger-{ion,cobalt}-*.png` (10 and 14), `look-resin-rim-prism-*.png`
  (11), `look-fields-ember-*.png` (12), `look-skeleton-ion-*.png` and `look-feedback-ion-*.png` (13), and the whole
  `button-all-palettes-{light,dark}.png`;
- the stepper: `navigation/navigation-{light,dark}.png` and `navigation/all-palettes-navigation-{light,dark}.png`.

---

# Part one: motion

## 1. How much longer and deeper

You wrote that the movements had gone "too quick to register". What we found: core's small
timings (press 120ms, state 213ms, spatial 293ms, exit 160ms) are its first values slowed by
only a quarter. A press is at its deepest 107ms in and moves 5.5% of the button's size; hover
moves 3%, selection 2%.

We wrote five rules for a movement you can see: it **starts at once** (the action never
waits for it); **long enough to see** (no stretch under 160ms); **deep enough to see** (a
squash or bulge on a control at least 4%, a press at least 8%, none past 12%); **leaving is
quicker than arriving** (two thirds to four fifths of the arrival); **length follows
intention** (a touch is answered soonest, an arrival takes longer, a material composition the
longest). Today 16 of the 60 recipes break one of them. Three options; **only A meets all
five**. B still leaves the press and the invalid-field shake with a stretch under 160ms, and
under B and C seven departures are still not quicker than their arrival by the rule (scaling
everything alike keeps today's ratios):

| | Answers to a touch | Passive swells, arrivals | Departures | Depth |
|---|---|---|---|---|
| **A: by intention** | ×1.5 longer | ×1.25 | two thirds to four fifths of the arrival | ×1.6 (departures ×1.3), raised to the floors |
| **B: a little** | ×1.25 | ×1.25 | ×1.25 | ×1.3 |
| **C: a lot** | ×2 | ×2 | ×2 | ×2 |

For example, under A a press goes from 320ms, 5.5% deep, to 480ms, 8.8% deep at 160ms; a menu
from 620ms to 780ms; hover from 700ms to 880ms. Compositions and loops (1.2 to 1.9 seconds)
keep their length. A squash always keeps its volume. Eleven recipes wait on the 4 December
ruling's redesign: they get longer now, and their movement changes with that redesign.

The preview plays every movement today beside each option, and has two sliders for your own
numbers.

- **A (recommended):** by intention.
- **B:** a little.
- **C:** a lot.
- **D:** your own numbers from the preview's sliders (write the two numbers).
- **Z:** in your own words.

## 2. The motion plan

`plan/2026-12-05-neumorphic-motion-plan.md`: the study's tracks and your 3A and 4A rules go
into the record; the timings you choose in question 1 go in for every recipe; batch 2's motion
board is redrawn first, with today's row beside it, and **we stop for you to look** before
batch 3's and the rest. It lists four kinds of recipe core does not have that longer movements
may need (a release of its own, a hover leaving, a passive raise for a completed step,
arrivals for the four movements core gives no recipe); none is added without being shown
first.

- **A (recommended):** approve the plan as written.
- **B:** approve, with changes you name.
- **C:** not yet; revise it.
- **Z:** in your own words.

---

# Part two: spacing

## 3. The floors

You asked for a comprehensive spacing guide. The Spacing Guide page draws eight floors, each
the smallest distance allowed (a component may give more):

| | Rule | Floor | Small controls |
|---|---|---|---|
| S-1 | text from the side edges of its surface | 12pt | 8pt |
| S-2 | capital letters from the top and bottom edges | 8pt | 4pt |
| S-3 | an icon or indicator from every edge | 8pt | 4pt |
| S-4 | nothing within reach of a corner's curve | 4pt | 4pt |
| S-5 | an icon, indicator and label side by side | 8pt | 4pt |
| S-6 | a row, well or reading fill inside a surface | 8pt | 4pt |
| S-7 | two rows, wells or fills side by side | 8pt | 4pt |
| S-8 | a thumb, tick or ring in its own well | 2pt | 2pt |

"Small controls" are those shorter than the 44pt touch target (a chip, a small button, a
switch). Every floor is a step of core's spacing scale, except the 2pt.

Measured from the file (452 component cells, 3,083 distances), 451 distances fall under the
floors: a surface inside a surface 265 times (smallest 0pt: the command palette's search
well), surfaces side by side 128 (smallest 4pt: tree rows), the corner 53 (the date picker's
month heading is inside the panel's corner curve), and a mark in its well 5 (the switch thumb,
1pt). Text, icons and neighbours already meet them.

- **A (recommended):** the floors as drawn.
- **B:** surfaces at 6pt instead of 8pt (S-6, S-7): today's field wells and calendar days stay
  as they are; the 0pt and 4pt cases still move.
- **C:** different values, which you name.
- **Z:** in your own words.

## 4. Floors that hold against developers' settings

Five requirements go with the floors:
- **S-9** the floors are minimums; a component may give more room, never less;
- **S-10** a developer's settings (density, size, padding) can add room; a library raises any
  value under a floor to the floor, and says so in a development build;
- **S-11** the floors hold at every density and size; when text is enlarged for accessibility,
  they grow with it;
- **S-12** content keeps core's gutter from a page's or section's edge (18, 26 or 44pt by width);
- **S-13** each library ships a check that measures these as the baseline's does, and its build
  fails under a floor.

- **A (recommended):** all five.
- **B:** all five, but a library only warns (it does not raise the value) under S-10.
- **Z:** in your own words.

## 5. When the drawings are re-spaced

- **A (recommended):** once you rule question 3, in one pass over batches 1 to 3 before batch 4,
  with the measurement run again to show none is left.
- **B:** each page when its batch is next redrawn.
- **Z:** in your own words.

---

# Part three: what you asked to see before it goes in

## 6. Raised Haze and Stone in dark (your 10A)

`dark-mode/dark-raised-study-*.png`: today (above) beside the proposal (below), in Prism,
Ember, Graphite and Fog. Today a raised Haze or Stone has a plain white light along its top
and two faint base shadows lighter than the ground. The proposal gives the top light the
palette's light (as R-34 does for the edge) and makes the base shadows near-black. Its main
shade and two coloured lights are unchanged. In Fog and Graphite the difference is small.

- **A (recommended):** adopt the proposal everywhere.
- **B:** keep today's.
- **Z:** in your own words.

## 7. The pressed contact shadow (also your 10A)

A pressed control's contact shadow is made from the floating level's first shadow, so when
R-34 changed that level in dark, the contact shadow changed with it: it is now near-black
where core's was a faint glow. The dark edge study's pressed cells show it beside core's.
We built it in with R-34.

- **A (recommended):** keep it as built.
- **B:** hold core's contact shadow and change it only after you have seen more.
- **Z:** in your own words.

## 8. Raised for passive content (your 11A)

Our reading: "raised" is hover's bulging face, at rest, with its 1pt lift, on every completed
step. Upcoming stays content, current dipped, error signal, disabled quiet. Drawn on the
stepper only. Components that tell information the same way, none changed: the timeline
(past events), the checklist (done items), the onboarding tour's steps, and progress steps.

- **A (recommended):** the reading is right; each of the four gets it when its batch comes,
  shown for your word.
- **B:** the reading is right; the stepper only.
- **C:** the reading is wrong (say how).
- **Z:** in your own words.

---

# Part four: dark mode, all of it

You asked for close care with all of dark mode. Every text and control pairing passes WCAG in
all eight palettes. What we found is in `REVIEW.md` ("Dark mode, looked at closely"). The
selected tint, the weakest part, is question 23. Each proposal below would be drawn beside
today's for you to see before anything changes.

## 9. Graphite and Fog: hover and selected look alike

With no colour, hover (bulging) and selected (dipped) are mirror images of grey light and
shade; only the direction of the light tells them apart.

- **A (recommended):** draw a stronger light-and-shade step for Graphite and Fog in dark,
  beside today's.
- **B:** keep it: these two are quiet by design.
- **Z:** in your own words.

## 10. No room for shade on quiet and danger buttons

They rest near-black in dark, so the shade under a hover cannot get darker: their bulge shows
by light alone.

- **A (recommended):** draw their resting face a little lighter in dark, so the shade has room,
  beside today's.
- **B:** keep it.
- **Z:** in your own words.

## 11. Resin's white rim lights

Resin's inner rim lights are plain white in dark, in every palette; on a Resin row or the
hierarchy scene the rim reads as a white line.

- **A (recommended):** draw them in the palette's light (as R-34 does for the edge), beside today's.
- **B:** keep white: it is Resin's glassy edge.
- **Z:** in your own words.

## 12. The glow of resting wells in warm palettes

In Ember (and other warm palettes) the lit lower lip of every resting field reads as a bright
ring round the field. It is the ruled resting well (your 9A in the second batch) at full
colour atmosphere (9A in the fifth).

- **A (recommended):** keep it: it is what full colour atmosphere means.
- **B:** draw a softer lit lip for wells, beside today's.
- **Z:** in your own words.

## 13. The skeleton in dark

The skeleton's bone is faint (1.19:1 against Haze in Resin), and in Ion its sweep reads
brownish on the green.

- **A (recommended):** draw a stronger dark bone, and the sweep checked in every palette,
  beside today's.
- **B:** keep it: a skeleton should be quiet.
- **Z:** in your own words.

## 14. A danger button's hover loses its red in dark

In all eight palettes, a hovered Delete in dark takes the palette's colour on its face and
rim (green in Ion, teal in Harbor, blue in Cobalt): the red boundary it has at rest is still
drawn, but the hover's coloured inner lights cover it just when the pointer is on it. In light
mode the red rim still shows on hover. The hover lights are core's (the confirmed button's
hover, from core's motion), the same for every kind of button; the red boundary is core's too.

- **A (recommended):** draw the danger hover keeping its red boundary in dark (its hover lights
  kept off the rim, or taken from the danger colour), beside today's. **This departs from
  core**, which gives every button the same hover.
- **B:** keep it: the rest state already says "danger".
- **Z:** in your own words.

## 15. What "all of dark mode" covers

We read your answer 7 as all of dark mode **in the baseline** (the Sketch file, its record
and checks). Core, the libraries and the docs are not changed now; they follow from the
baseline at the realignment, as everything else does.

- **A (recommended):** that reading is right.
- **B:** also look at dark mode in core, the libraries and the docs now, and report (nothing changed there without your word).
- **Z:** in your own words.

---

# Part five: housekeeping

## 16. Older review pictures

Every review picture is now remade from the current file (your 20B). 55 older pictures could
not be, because their board no longer exists or they show a "before": overlays from before
Mirage became the five options (38), before-and-after pairs of rulings R-24 (2), R-29 (4) and
R-30 (4), the motion study's first look (4), the scrapped Amethyst palette (2), the study with
the old single Mirage as default (2), and one of an old Motion Studies page. They are listed in
`exports/review/NOT-FROM-THE-CURRENT-FILE.txt`. The folder has no history: a deleted picture
cannot be brought back.

- **A (recommended):** delete all 55.
- **B:** delete all but the 10 before-and-after pictures.
- **C:** keep them all.
- **Z:** in your own words.

## 17. Colour atmosphere below 100%

The baseline is drawn at full colour atmosphere (your 9A). How the coloured light, edge and
tint scale down when an app sets it lower is not designed yet.

- **A (recommended):** design it as its own proposal after batch 8, before the realignment.
- **B:** design it now, before batch 4.
- **Z:** in your own words.

---

# Part six: from the fourth batch (still open)

## 18. The values from the third batch (fourth batch, question 1)

Drawn to your answers on 5 December; the values themselves are ours:
- **dark Content (R-29):** slightly raised, as in light mode. Near-black shade below, a faint
  light edge on top.
- **signal colours (R-30):** green, yellow, red and blue, one set for every palette, each ink
  at least 5:1 on its surface.
- **the selected tint (R-31):** primary-soft at 85% in light mode and 60% in dark.

In the new palettes the tint shows clearly in light mode in all eight. Dark mode is question 23.

- **A (recommended):** approve all three as drawn.
- **B:** approve, with changes to the ones you name.
- **Z:** in your own words.

## 19. Fifteen states we moved (fourth batch, question 3)

By its name alone, each of these would take another family. We moved them because in these
components the name means something else:

| State | Components | By name | Drawn as | Why |
|---|---|---|---|---|
| accepting | dropzone | held | convex | a file dragged over the zone is a hover, as upload-zone's drag-over is; core says "primary-soft while accepting" |
| selecting | upload | held | dipped | the file picker it opened is showing |
| filtering | combobox, transfer, mentions | held | content | the list narrows as you type; nothing is waited on |
| partial | rating, pin-input, cascader | dipped | content | a part-filled score, code or path changes only content |
| complete | pin-input, date-range-picker, cascader | success | content | a finished entry isn't a confirmed success; green would claim a check nobody made |
| selected | file-input | dipped | content | a chosen file shows as a row; it isn't a toggle |
| hidden | helper-text | quiet | content | not shown, as the action bar's hidden |
| selection-active, selection-toolbar-open | rich-text-surface | dipped | content | highlighted text is content; the toolbar is an overlay showing |

- **A (recommended):** approve all fifteen moves.
- **B:** approve, except the ones you name, which go back to their name's family.
- **C:** none: every state takes its name's family.
- **Z:** in your own words.

## 20. Core's primary fill, against the tint (fourth batch, question 6)

Core fills these with primary: the checked checkbox, the selected chip, the segmented
control's selected segment and the selected day. Following R-31, we drew them dipped with the
primary-soft tint, and the mark (check, dot, label) in the ink made for primary-soft. That ink
reads at least 9.4:1 in every palette and mode. **This departs from core.**

- **A (recommended):** R-31's tint everywhere, as drawn.
- **B:** core's full primary fill for these four; the tint elsewhere.
- **Z:** in your own words.

## 21. How far the resting well reaches (fourth batch, question 8)

Where an element takes input, that part is a dipped well even at rest. You ruled it for
fields, and for the wells of the checkbox, radio and switch. We also drew these as dipped
wells: slider and range tracks, colour sliders, the angle slider's ring, the knob's value
groove, the colour area and wheel, and the drop zone. A track keeps core's colours (primary to
the value, primary-soft beyond), with the dip added. What you grab (a thumb, the knob's body)
stays raised Resin and dips while dragged.

- **A (recommended):** as drawn.
- **B:** fields and the three choice wells only. Tracks and colour fields stay flat, as in core.
- **Z:** in your own words.

## 22. Where core's materials meet the nesting rules (fourth batch, question 9)

The nesting rules say what may sit on what (Resin may not sit on Haze; Haze on Frost must be
raised, R-9; nothing Haze on Plastic, R-10). Four places in core break them, so we drew them
this way:
- **fieldset:** a Frost panel, not core's optional Haze panel (its fields are Resin);
- **tags** in tags-input, multi-select and token-field: on the Resin shell beside the typing
  well, not inside it;
- **month, year and clock cells:** on a Resin band inside the Frost panel, so a selected cell
  can dip;
- **the rich-text toolbar:** glyphs on the shell's band, not Resin pills on the Haze well.

- **A (recommended):** approve all four.
- **B:** allow Resin on Haze in controls, so core's Haze panel and toolbar pills stand.
- **Z:** in your own words.

## 23. The tint in dark mode (fourth batch, question 14)

In dark mode the tint is faint in every palette with a hue: a switch that's on, or a selected
segment, is hard to tell from one that's off except by the thumb or the label's place. The
close look confirmed it, and in Fog and Graphite the selected day in a date picker is barely
visible (`dark-mode/look-date-picker-fog-*.png`). (Measured: the tinted well differs from the plain one by 0.056 to 0.068, where light
mode's differs by 0.11 to 0.14.) At full strength (100%, where it is 60% now) dark mode
reaches 0.09 to 0.11, about level with light, and the mark on it still reads above 10:1.

- **A (recommended):** raise the dark-mode tint to 100%.
- **B:** keep 60%.
- **C:** in dark mode, use a different colour for the tint (we'd draw two candidates).
- **Z:** in your own words.
