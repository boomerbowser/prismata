# Design: materials and Mirage (realignment, stage 2)

13 December 2026, Claude. **Not approved.** A plan follows only on Meridian's approval, and nothing
is built before the plan is approved too.

Meridian's go-ahead for this design, in answer to "Shall I start the design for stage 2, materials
and Mirage?":

> Please proceed

Questions: [P-23 to P-28](2026-12-13-materials-and-mirage-questions.md). Where this page states a
recommendation that is still a question, it says so.

## What it is for

The baseline's materials look different from core's: Resin and Frost bend what is behind them, Mirage
is a set of five overlays, Haze and Stone come raised and dipped, and a dialog is a Resin frame around
Haze. Stage 2 brings these into core on `next`, so that every library builds from them.

It is done when a product that sets nothing gets Glimmer and the baseline's glass, and
`tools/check-record.mjs` has nothing left under "Not carried yet".

**Not in this stage:** hover, pressed and loading (3); movement (4); spacing floors and the colour
atmosphere setting (5); the React library and websites (7).

## What is already ruled

This design does not reopen these: Resin's and Frost's bend, and no highlight or colour separation
(R-1, R-2, B-4); the five options, their names, their recipes and Glimmer as the default (R-17 to
R-20); a product default that one use may change (R-14); no Frost panel on Reverie (R-21); the dark
dialog rim (R-26, R-53); framing (R-9, R-10); raised and dipped (R-25, R-27, R-38).

## 1. The glass

### What was measured

The handoff left one thing unmeasured: what Sketch's "distortion" and "depth" do. They pull what is
behind the shape inward at its edge. Resin starts at about 20pt and fades out 9pt in; Frost starts at
about 32pt and fades out 14pt in. The middle does not move. One short formula gives every shape from
44pt tall up to within 1.4pt. Smaller shapes need their own fit, which the plan adds.

Two smaller findings: Sketch's brightness adds light where CSS multiplies it, and Sketch weighs the
colour channels a little differently when it saturates. The numbers, method and limits are in
`baseline/record/measurements/2026-12-13-glass-refraction.json`.

Difference from Sketch's own drawing, in levels of 255, over seven shapes:

| In Chromium | Outer 10pt | Inside |
|---|---|---|
| Core today | 3.1 to 6.9 | 3.1 to 5.2 |
| Colour corrected, no bend | 1.1 to 5.3 | 0.4 to 2.1 |
| Colour corrected and bent | 0.4 to 2.5 | 0.3 to 0.5 |

How close is close enough stays Meridian's ruling at stage 7 (answer 6A).

### Approaches

1. **An SVG filter behind the element (recommended).** Core already has the machinery, in today's
   `full` tier. It was confirmed in Chromium. Safari and Firefox were not tested (see the end).
2. **A WebGL shader.** The handoff names this route. It cannot bend the page: core's own shader
   manifest says "a web shader cannot sample the page behind it". Core's shaders imitate the light of
   a bent surface, and only during movement. They separate colours too, so they are looked at in
   stage 4.
3. **No bend on the web.** Cheapest, and the furthest from the baseline.

### The design

- **Colour, in every browser:** Resin and Frost gain the baseline's brightness, written so that it
  adds light as Sketch does: `contrast(calc(1 / b)) brightness(b)`.
- **The bend, where it can be drawn (P-25):** core's script adds the filter, with the measured formula.
  CSS alone never bends. In other browsers the glass is blurred and coloured, and stays legible. That
  is recorded as a known difference for the web.
- **Weak devices do not bend.** Measured with today's `full` lens, which bends Resin only: core's bench
  holds 60 frames a second on this Mac, and with no graphics chip it falls from 14 to 7. Frost will add
  to that, so the plan measures again. So the signals that already choose `lite` also switch the
  bend off. Phones are not measured; the plan measures one before the bend is on there.
- **Other platforms** get the formula and its numbers in `surface-recipes.json`, in place of today's
  lens numbers.
- **The `full` tier (P-26)** separates colours at the rim and adds a highlight that follows the
  pointer. The baseline has neither.

## 2. Mirage

### How an option is chosen (P-23)

**Approaches.** (1) One setting, readable at any level. (2) A class on each overlay, which cannot
express a product default. (3) Two settings, a default and an override, which is one name too many.

**Recommended: (1).** The nearest setting wins, as palette, mode and atmosphere already work:

| Level | Web | React, as an example |
|---|---|---|
| Product | `data-prismata-mirage="oasis"` on the theme's root | `<PrismataProvider mirage="oasis">` |
| Part of it | the same attribute on any element | a nested provider |
| One overlay | the same attribute on the overlay | `<Dialog mirage="sky">` |

Nothing set, or an unknown word, means Glimmer. It was tested that a native dialog's `::backdrop`
follows the nearest setting in Chromium. Each library's own spelling comes with the configuration
model (design 2), which this does not pre-empt.

### A Frost panel on Reverie

The overlay must know what it holds. Core gets one small function, `mirageFor(option, panel)`, that
returns Glimmer for a Frost panel on Reverie, so every library answers alike. The catalogue already
says which components are Frost panels. Plain CSS gets the same rule for a Frost panel directly inside
an overlay and for a dialog that is itself Frost. It holds even when one use asks for Reverie by name.

### Without blur (P-24)

The baseline never drew this, so it is drawn in Sketch as a proposal, MF-1:
`baseline/proposals/mirage-fallbacks/` (light and dark pictures in `exports/`, kept out
of git as all the baseline's exports are). **Recommended: each option keeps its own colour, at 88%.**
The ruled look goes into the record, so that every library gets it.

| When | Glimmer, Reverie | Oasis, Aura | Sky |
|---|---|---|---|
| The browser cannot blur, or `lite` | own colour, 88% | as ruled: they never blur | as ruled |
| The person asks for less transparency, or the opaque setting | own colour, 88% | own colour, 88% | as ruled, already 88% |
| Forced colours | the system's page colour, 88% | the same | the same |

- **Without blur, some options look nearly alike.** In dark mode it is all of them but Sky. In light
  mode Reverie, Oasis and Aura are close to the same white. The blur was much of what told them apart.
- The dialog becomes opaque with a visible outline, as core's other surfaces do. Worked out from the
  record's colours, that outline is at least 3.18:1 in dark mode in all eight palettes, over the rule
  of 3. In light mode, which has no rule, the lowest is 2.76, where Harbor's outline crosses faint
  text under Glimmer.

### Two details

- **An overlay over the whole window does not bend (P-27).** This departs from the drawing. The bend would show only in the last 9 to
  14pt of the window's edge, and the filter would cover the whole window.
- **Sky paints the palette's atmosphere itself.** Today only Plastic knows that picture, so it moves up
  to the theme, where an overlay outside the page's Plastic can reach it.

## 3. Surfaces

| What | Today | Stage 2 |
|---|---|---|
| Dialog, command palette | a Haze panel | a Resin frame around a Haze reading surface, its actions on the Resin beside it |
| Dialog rim in dark mode | 17% white | 40% |
| Raised Haze and Stone | `.pr-haze.raised` borrows the float shadow | `.raised` on either, with the baseline's recipe |
| Dipped Haze and Stone | none | `.dipped` on either |
| A static element's frame | `.pr-resin-haze` for every small label | `.pr-frost-haze` for static ones; `.pr-resin-haze` for interactive ones |
| What may sit on what | prose | a table in core, taken from the record, and a check |

**How far this reaches.** 67 catalogue entries name Haze or Stone with no Frost or Resin: alerts, tree
views, cards and more. Some are only a fill or a track, and the record already frames many others.
Stage 2 makes the frames, and redraws the dialog and the command palette. The check lists the rest by
name, and passes; stage 6 corrects them with the catalogue, and from then on it fails on any that is
left.

## 4. Values

- `values.json` gains the bend, the brightness, the five options, and the raised and dipped recipes.
- It loses Mirage's blur, saturation and brightness, and the one shared fallback. `mirage-fill` keeps
  its name (10A).
- Each change is listed with its ruling, and the build refuses one that is not.
- **The contrast check** must include the brightness, because it changes what is behind text. If a case
  crosses its floor, it is named and shown to Meridian, never passed quietly.

## Claude's calls: override any

1. **The 12pt field rim moves to stage 5.** The stage table put it here, but it is 4 less than a
   spacing floor that core does not have yet.
2. **The word "brightness" stays in the record**, with Sketch's meaning written beside it.
3. `.pr-frost-haze`, `.raised` and `.dipped` are the names, after `.pr-resin-haze`.
4. An overlay over one region, such as a loading overlay, does bend.
5. The bend is not animated.

## What could go wrong

| Risk | What guards it |
|---|---|
| A browser claims the filter and draws nothing | The bend is offered to Chromium only, as today, not by asking the browser |
| Hundreds of bent surfaces on one page | The plan sets a limit from a measurement, past which new ones are only blurred |
| A setting inside another palette | The overlay's colours are put together at the overlay, not where the setting is |
| Safari ships the filter | The list of browsers is one line, and the known difference is then closed |

## Not verified

Safari and Firefox were not tested here: the test WebKit drew no backdrop filter at all, and Firefox
did not start. That both only blur is an assumption. It rests on open bug reports
([WebKit 245510](https://bugs.webkit.org/show_bug.cgi?id=245510),
[Mozilla 1961378](https://bugzilla.mozilla.org/show_bug.cgi?id=1961378)) and on core's existing note.
The plan tests both before anything is merged. The drawings of MF-1 are in Prism only.
