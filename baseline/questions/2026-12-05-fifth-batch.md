# Fifth batch of questions for Meridian, 5 December 2026

Three things are drawn and waiting for you:

1. **Batch 3 of the full build:** navigation (17 components), overlays (11) and feedback
   (15) in every state core names, an all-palettes sheet for each, and the 23 Navigation,
   Overlays and Feedback motion recipes.
2. **A study of the animations with the neumorphic part in them** (you asked on
   5 December). It is a proposal on its own board. No recipe has been changed.
3. **A close look at dark mode across the whole baseline** (you asked on 5 December), with
   one finding drawn as a proposal on its own page. Nothing confirmed has been changed.

Each question has our recommendation first, and every question has **Z: in your own
words**. The fourth batch (batch 2's review) is still open; question 16 says which batch
3 cells rest on it.

**How to answer:** a letter per question, e.g.
`1A 2A 3A 4A 5A 6A 7A 8A 9A 10A 11A 12A 13A 14A 15A 16A 17A 18A 19A 20A 21A 22A`.
Add words after any letter, or use Z, e.g. `9Z: only the shade, and only on panels`.
Questions you skip stay open.

**Boards** (all in `exports/review/`):
- `motion/neumorphic-motion-study-{light,dark}.png` (whole) and `-1`, `-2`, `-3` (thirds):
  the animation study;
- `motion/first-look/study-first-look-{light,dark}-{1,2}.png`: the study's first version,
  with the stronger bulge (question 3);
- `dark-mode/dark-edge-study-{prism,ember,graphite,fog}.png`: the dark edge study;
- `navigation/navigation-{light,dark}.png`, `overlays/overlay-components-{light,dark}.png`,
  `feedback/feedback-{light,dark}.png` (whole), each also in halves (`-1`, `-2`);
- `navigation/all-palettes-navigation-{light,dark}.png`,
  `overlays/all-palettes-overlay-components-{light,dark}.png` and
  `feedback/all-palettes-feedback-{light,dark}.png`;
- `motion/navigation-overlays-feedback-motion-{light,dark}.png` (whole) and thirds.

Every state, by family: `record/state-map.md`. On the boards, ⚑ marks a state we moved
(question 15).

---

# Part one: the animations

You wrote:

> "We would like you to reimagine the animations with the neumorphic component of Prismorphism in-mind. We love the current Material Design-inspired elements with our glassmorphic materials, but we feel the neumorphic component is largely lost."

## 1. Our reading of that

We read it this way. The movements themselves stay (how far, how fast, the squash and
stretch, the tilts and reveals), and so do the glass materials. What is missing is the
neumorphic part: today every frame of a movement draws the same material. A pressed
button is the pressed button at four sizes; an arriving menu is the resting panel at three
sizes. The material never bends, dips or rises *while* it moves. So we drew a study where
it does, beside today's frames.

- **A (recommended):** yes, that is what we meant.
- **B:** partly; the movements themselves should change too.
- **Z:** in your own words.

## 2. The direction of the study

Six recipes are drawn: each as today's frames and, beside them, with the material
moving. The menu and the tab are also drawn with depth moving. The material moves on four
tracks. Every value in them is already in the record. Most you have confirmed (the
button's bulge and dip, the dipped wells, the elevation guide); two are still waiting on
the fourth batch: the dark content level (R-29, its question 1) and the strength of the
tint (R-31, its questions 1 and 14):

- **bend:** the face goes between flat, the button's bulge (its hover) and the button's
  dip (its pressed). Press dips fully at its deepest point and bulges a little as it
  springs back;
- **depth:** something arriving steps up through the elevation levels to the level it
  rests at (question 4);
- **groove:** a loader's track is a dipped groove. What travels in it keeps core's flat
  fill, so it is as bright as today;
- **tint:** the selected tint comes in with the dip.

Core's timings, sizes, tilts and fades are untouched and checked against core. With
reduced motion, the end state is applied at once, as core says.

Two things here are new and ours: the bulge on a **panel** and on a **label** is the
button's bulge on another shape (it has only been confirmed for the button), and the rule
in question 3.

Measured on the press row (how far the edge's light-to-shade reading moves from the flat
frame): the dip −10.4 in light and −16.5 in dark; the bulge +13.2 in light and +17.0 in
dark. Both modes move the same way, and the dark lit edge carries the palette's colour.

- **A (recommended):** the direction is right; write the plan for it (question 5 says how
  far it goes).
- **B:** right, with changes to the tracks or recipes you name.
- **C:** not yet; revise the study and resend.
- **Z:** in your own words.

## 3. How strong the bulge is on a swing

Some movements swing past their resting size without changing state: the button's release,
a menu's overshoot as it arrives, the attention cue. We drew these twice.

- **First look** (`motion/first-look/`): the full bulge on every swing. On a large panel
  it looked heavy.
- **Now** (`motion/neumorphic-motion-study-*`): the bulge is in proportion to how far the
  movement goes, measured against the press (the deepest movement core has). The release
  bulges 37%, the menu's overshoot 36%, the attention cue 73%.

You wrote "This is much closer" while we were between these two, and we don't know which
you had seen.

- **A (recommended):** in proportion, as drawn now.
- **B:** the full bulge, as in the first look.
- **C:** in proportion, but stronger or calmer (say which).
- **Z:** in your own words.

## 4. May depth move?

On 3 December you ruled that a state leaves floating elevation alone; R-32 later let
states lift. An **arriving** element is a different case: a menu could rise from flat to
its resting level as it comes in, and drop as it leaves. The menu is drawn both ways (the
"material" row and the "material and depth" row). The tab recipe uses it too: core
already moves the tab back and forward in depth, so behind the page is drawn dipped and
in front is drawn lifted.

- **A (recommended):** yes, for arrivals and departures only. A state change still leaves
  the resting level alone.
- **B:** no. The material bends, but elevation never moves.
- **Z:** in your own words.

## 5. How far it goes

Core has 60 motion recipes. 39 are drawn on two motion boards (batch 2's and batch 3's);
21 come in later batches. Those 39 show the movement only.

- **A (recommended):** once the direction is confirmed, we redraw the 39 with the
  material moving and draw the other 21 that way when their batches come. Each recipe's
  tracks go into the record, so the libraries can be built from it.
- **B:** only new recipes from batch 4 on; the 39 are redrawn at the end, in batch 8.
- **C:** more study first, on the recipes you name.
- **Z:** in your own words.

## 6. A moving preview

Sketch shows a movement as still frames. A small moving preview of the six study recipes
(a private page, with a copy kept locally) would let you watch them at real speed. It
would be a companion to the Sketch board, made after it.

- **A (recommended):** yes, after you answer questions 2 to 4.
- **B:** yes, now, with the study as drawn.
- **C:** no; the frames are enough.
- **Z:** in your own words.

---

# Part two: dark mode

You wrote:

> "This is much closer but specifically with Dark mode across all of Prismata's baseline: make sure you're paying close attention-to-detail on the colored shadowing and lighting that creates and shapes the neumorphic effects of Prismata's neumorphic edge on dark mode"

## 7. Our reading of that

We read "much closer" as being about the animation study (question 3), and the rest as
being about **every dark board in the baseline**: the coloured light and shade that draw
the neumorphic edge need closer care. The dark rule you confirmed on 3 December stands
(the palette's colour rides on the lit side; the shade is near-black). So we read every
dark board from the file (116 boards, 22,147 shadows), measured the edges, looked at them
at double size, and drew what we found.

One more dark-mode finding is already with you: the fourth batch's question 14 (the
selected tint is faint in dark mode). It shows again on batch 3's dark boards, most of all
in Graphite and Fog, where a selected tab is hard to tell from the others.

- **A (recommended):** yes, that is what we meant.
- **B:** partly (say what we missed).
- **Z:** in your own words.

## 8. The resting edge in dark mode

**What we found.** The dark rule is followed where the baseline made its own values:
hover, pressed, the dipped wells and the content level (R-29). It is **not** followed at
rest. Every Resin shell and panel, and every Frost panel, still carries core's two
shadows beneath it in the palette's shade colour, and that colour is *lighter* than the
dark ground. So at rest a dark button or panel has a soft glow under it where light mode
has a shade. Its edge light is core's plain white, with no palette colour. This is on
every dark board (4,566 shadows). It shows most in Fog, where the shade colour is a warm
brown: a cool teal button rests on a faint brown glow.

It is core's value, and it is the base your confirmed dark hover and pressed states sit
on. So we changed nothing and drew a proposal: `dark-mode/dark-edge-study-*.png`, in
Prism, Ember, Graphite and Fog. The top row is today; the bottom row is proposed. The
proposal makes the same three moves R-29 made for the content level. (R-29's own values
are our proposal too, and still waiting on the fourth batch's question 1. If you change
them there, this follows.)

- the shade beneath turns near-black (the ground, 70% toward black);
- the upper edge light takes the palette's colour (the decorative colour, 25% toward
  white, at 30%);
- the lower edge light takes the palette's second colour, as dark hover and pressed do.

Core's layers, offsets and blurs are kept. Hover and pressed are drawn on both bases; their
own recipes aren't changed. **This departs from core's values in dark mode.**

- **A (recommended):** adopt the proposed resting edge for dark mode, everywhere.
- **B:** the near-black shade only; the edge light stays white.
- **C:** keep core's values; the glow at rest is intended.
- **Z:** in your own words.

## 9. How much colour the lit edge carries

In the proposal the lit edge is the palette's colour at 30%, the same as R-29's content
level as drawn. In Graphite and Fog it is close to white, because those palettes have little
colour to give.

- **A (recommended):** as drawn (30%).
- **B:** stronger: more colour on the lit edge (we'd draw two steps and ask again).
- **C:** calmer.
- **Z:** in your own words.

## 10. Two confirmed values with the same thing

The same reading found two smaller places. Both are values you confirmed as drawn, so we
haven't changed them, and they aren't drawn in the study yet:

- **raised Haze and raised Stone (R-24, R-27).** In dark mode their main shade is already
  near-black and they carry the palette's two lights. But the light along the top edge is
  plain white at 26%, and two faint shadows beneath (25% and 27%) are still the palette's
  shade colour, lighter than the ground;
- **the pressed state's contact shadow (3 December).** The thin shadow right under a
  pressed or open shell is the palette's shade colour at 50%. It is 1pt down and barely
  shows, but it lightens where it should darken.

- **A (recommended):** bring both in line with the dark rule. We draw each beside today's
  and show you before it goes in.
- **B:** raised Haze and Stone only; the pressed button stays exactly as confirmed.
- **C:** leave both.
- **Z:** in your own words.

---

# Part three: batch 3

## 11. The Navigation page

17 components, every state core names. Our calls:

- a **navigation entry** has no material at rest (core). On hover it is a Resin pill that
  bulges, and when current it dips with the tint. Core's heavier label weight for the
  current entry is kept. *Departs from core,* which gives hover and current a flat
  surface-alt fill;
- in the **dock, tabs and bottom navigation** the selected destination dips with the tint.
  *Departs from core,* which gives it the primary pill (question 16);
- the **stepper** is Resin markers joined by a thin connector on the ground. *Departs from
  core,* which puts the markers on a Haze track (Resin may not sit on Haze, and Haze may
  not sit on Plastic);
- the **tree view** and the **table of contents** put their Haze rows inside a Resin panel
  of their own (R-9, R-10). *Departs from core,* which puts the rows on the surrounding
  surface;
- the **command palette** is a Resin panel over the product's Mirage option, holding a
  dipped search well and Haze result rows. *Departs from core,* which gives a Haze
  surface with a separate Resin field on it (Resin may not sit on Haze);
- an **anchor** link's hover is a thicker underline, not a bulge (it has no material);
- the **burger's** targets are 44pt, core's size; open, it is drawn dipped.

- **A (recommended):** approve as drawn.
- **B:** approve, with changes to the cells you name.
- **C:** not yet; revise and resend.
- **Z:** in your own words.

## 12. The Overlays page

11 components. Our calls:

- the **dialog** is a Resin panel over the product's Mirage option. It holds a Haze
  reading surface, and its actions sit on the Resin beside the Haze, not on it. Its rim
  in dark mode is R-26's. *Departs from core,* which gives a feathered Haze surface
  straight over Mirage;
- **menu, context menu, popover and hover card** are Frost panels whose reading fill is
  raised Haze (R-9). Rows are text on the Frost; the highlighted row is raised Haze;
  controls sit on the Frost;
- the trigger of an open menu or popover is drawn pressed, as batch 2 drew an open
  select;
- **closed** is drawn as whatever is on screen then: the trigger alone for a menu or
  popover, the page with nothing over it for a dialog or drawer;
- dialog, drawer and scrim sit over the default Mirage option (Glimmer). A Frost panel
  never sits on Reverie (R-21);
- a **floating window** being dragged lifts on the opaque surface, as the drag handle
  does.

- **A (recommended):** approve as drawn.
- **B:** approve, with changes to the cells you name.
- **C:** not yet; revise and resend.
- **Z:** in your own words.

## 13. The Feedback page

15 components. Our calls:

- **alert, banner, empty state and result** are static, so each is a Frost frame holding
  raised Haze (R-9, R-10). The signal colour is on the symbol's well only, as core says.
  The banner's dismiss control sits on the Frost. *Departs from core,* which puts their
  Haze straight on the surrounding surface;
- **toast, notification and the inline confirm** are Frost panels with a raised Haze
  reading fill, like the popovers;
- **progress tracks** are dipped grooves in core's colours, like the slider's (question
  16);
- an **indeterminate** bar or ring is drawn as the still segment of R-12 and R-13, since a
  board can't move;
- the **loading overlay** and the **tour** sit over the default Mirage option.

- **A (recommended):** approve as drawn.
- **B:** approve, with changes to the cells you name.
- **C:** not yet; revise and resend.
- **Z:** in your own words.

## 14. The tint, on one more state

R-31 tints selected, current, checked, on and toggled. In a table of contents, **active**
is the heading now in view: the current entry. We tinted it.

- **A (recommended):** as drawn.
- **B:** only R-31's list; it dips without the tint.
- **Z:** in your own words.

## 15. Seventeen states we moved

By its name alone, each of these would take another family. We moved them because in
these components the name means something else:

| State | Components | By name | Drawn as | Why |
|---|---|---|---|---|
| current | breadcrumbs | dipped | content | the last crumb is plain text, not a link; nothing to dip |
| complete | stepper | signal (green) | content | a finished step shows its check; green would claim more than "done" |
| pinned | affix | dipped | raised (rest) | pinned means it now floats over the content |
| checked-item | menu | dipped | content | a ticked row shows its check; a dipped row can't sit on the Frost panel (R-9) |
| indeterminate | progress, ring progress, semi-circle progress | dipped | held | here it means work under way, amount unknown, not a part-checked box |
| active | tour | dipped | raised (rest) | the step panel is raised to your attention; nothing is pressed |
| hidden | tour, tooltip, scrim, loader, loading overlay, banner | quiet (55%) | not shown | it isn't on screen, as R-28 ruled for the action bar |
| unmounted | portal | quiet (55%) | not shown | the same |
| dismissed | banner, notification | quiet (55%) | not shown | the same |

- **A (recommended):** approve all seventeen moves.
- **B:** approve, except the ones you name, which go back to their name's family.
- **C:** none: every state takes its name's family.
- **Z:** in your own words.

## 16. Cells that rest on the fourth batch

Batch 3 was drawn on our recommendations in the fourth batch, which you haven't answered
yet. These batch 3 cells follow them:

- **fourth batch 6 (the tint against core's primary fill):** the selected destination in
  the dock, tabs and bottom navigation dips with the tint, where core gives it the primary
  pill; the current navigation entry likewise;
- **fourth batch 8 (resting wells):** progress tracks are dipped grooves;
- **fourth batch 9 (nesting):** the framing in questions 11 to 13;
- **fourth batch 10 (open, with what it opened):** open menus and popovers show their
  panel;
- **fourth batch 3 (moved states):** the same reasoning as question 15;
- **fourth batch 1 and 14 (the dark content level, the tint and its dark strength):** every
  dark tinted cell, and every dark content surface.

- **A (recommended):** whatever we answer in the fourth batch applies here too.
- **B:** batch 3 differs where we name it.
- **Z:** in your own words.

## 17. States that are movements

Opening, closing, entering, leaving, repositioned and resizing are movements, not resting
looks. Each is drawn as the form it settles into, with a note; its frames are on the
motion board where core gives a recipe.

- **A (recommended):** as drawn.
- **B:** draw each at a frame part-way through its movement.
- **Z:** in your own words.

## 18. The Navigation, Overlays and Feedback motion board

Core's 23 recipes, each drawn as frames at its keyframe times. Our calls:

- seven recipes tilt in perspective (tab, page, pushed view, drawer). Perspective depends
  on size, so each is worked out at a real size we chose (a page 800 by 500, a drawer 320
  by 500, a tab panel 480 by 240) and drawn scaled down. The drawn corners are checked
  against a browser's own arithmetic, to a tenth of a point;
- two recipes loop (the turning and travelling loaders). Core gives them a start and an
  end that look the same, so they are drawn at quarter times;
- a frame is drawn at its keyframe's opacity, even below the 55% that states never go
  under. These are moments in a movement, not states.

This board shows the movement only; it was drawn before you asked for the neumorphic part
(question 5).

- **A (recommended):** approve the movements as drawn.
- **B:** approve, with changes to the recipes you name.
- **Z:** in your own words.

## 19. A mismatch inside core

Core's catalogue says menu, popover, tooltip and toast are **Frost**. Core's motion
recipes for the same four name **Resin** as their material. We followed the catalogue.

- **A (recommended):** the catalogue is right (Frost); the recipes are corrected in core
  at the realignment.
- **B:** the recipes are right (Resin); we redraw the four.
- **Z:** in your own words.

## 20. Older review pictures

Some older pictures in `exports/review/` (overlays, nesting, elevation, examples, states,
r29, r30) still show the six old palettes. They are the record of what you saw then. The
current boards are all in the eight new palettes (`exports/v45/`).

- **A (recommended):** leave them as the record; make new ones only for boards under
  review.
- **B:** make them all again from the current file.
- **Z:** in your own words.

## 21. When batch 4 starts

The plan says a batch starts after the last one's review. Batch 3 started before batch 2's
review was answered, on your words, and rests on our recommendations. Batch 4 (data
display, typography, layout, utility: 92 components and 12 motion recipes) is mostly
static content, where the resting edge in dark mode (question 8) shows on every board.

- **A (recommended):** batch 4 starts when you have answered question 8 and the fourth
  batch's questions 3, 6, 8 and 9; the rest can follow.
- **B:** start batch 4 now, on our recommendations; redraw whatever you answer
  differently.
- **C:** wait for every open question.
- **Z:** in your own words.

## 22. The badge (a note, and one small question)

The plan said the badge part would come with the first category that uses it, and we
expected batch 3. No navigation, overlay or feedback component uses a badge as core
states them. It first appears in data display.

- **A (recommended):** it comes with batch 4.
- **B:** draw it now on the states sheet.
- **Z:** in your own words.
