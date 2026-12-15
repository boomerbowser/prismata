# Design: materials and overlays (realignment, stage 2)

13 December 2026, Claude. **Approved by Meridian the same day (P-32 A).** A plan follows, and nothing
is built before the plan is approved too.

Meridian's go-ahead for this design, in answer to "Shall I start the design for stage 2, materials
and Mirage?":

> Please proceed

Meridian on the first version, in answer to P-23 to P-27:

> 23: Mirage is an overlay option. There is no "Mirage option" aside from accessible variants of the Mirage overlay option. 24A. 25A. 26B. 27B. Keep in mind we'd prefer as few compromises as possible between the new baseline and the platforms its rendered on.

Meridian on the second version, in answer to P-29 to P-32:

> 29B but only refer to Mirage as the family name and when you need to describe the overlays call them overlays and not Mirage as it will confuse human members of our team. 30A. 31A. 32A

[The questions](2026-12-13-materials-and-overlays-questions.md) hold all of them, and those about
[the plan](2026-12-13-materials-and-overlays-plan.md).

## As few compromises as possible

This is now the rule for every choice below: draw the baseline, and where a platform cannot, say
exactly what is lost. After this version, these are all the differences on the web:

| Difference | Why | Size |
|---|---|---|
| Glass is blurred and coloured but not bent in browsers that cannot draw it (25A) | Confirmed in Chromium (desktop Metal + Pixel 6 Pro Android Mali-G78). Safari (WebKit) does not support SVG `url()` in `backdrop-filter`. Firefox 162 renders simple `feColorMatrix` `url(#red)` on Android, but drops `backdrop-filter` (removing blur too) on `feImage` + `feDisplacementMap`, so bend stays off in Firefox and Safari to preserve blur | The edge only: the outer 9pt of Resin, 14pt of Frost |
| The same wherever a product or a device uses `lite` | `lite` has no blur to bend (31A) | The same |
| Phones | Tested on Pixel 6 Pro (Chrome 159, Mali-G78, 3.5× DPR): glass matches Sketch (`0.63`–`1.21` outer, `0.00`–`0.83` nested buttons); scrolling bench holds `99.8%` of unbent frame time (`70.89ms` / `16.25 fps` bent vs `70.73ms` / `14.17 fps` unbent; `lite` `17.32ms` / `57.67 fps`) | Same as desktop Chromium (`0.63`–`1.21` outer); ~0% extra scroll cost over unbent blur |
| No bend where a product loads core's stylesheet without its script | CSS alone cannot make the bend | The edge only |
| A rim not exactly Sketch's, where it does bend | Not fully explained. A line running along an edge shows it most (`0.4` to `1.0` outer levels); open 2× Metal dialog runs at `245–273 fps` (`1440×900`) and `70–72 fps` (`2560×1440`) | `0.38` to `1.01` outer (`0.29`–`0.49` inside) over 7 shapes; `0.00`–`0.78` nested; `0.32`–`1.21` mean across 10 light/dark overlays |
| Colours a little less exact without the bend | CSS weighs the colour channels differently from Sketch | `0.4` to `2.1` levels inside |

What the first version gave up, and this one does not:

- An overlay over the whole window now bends at the window's edge (27B).
- There is no limit on how many surfaces bend. Only those off screen are left out, where nobody sees them.
- The bend follows Sketch's at corners too. The first version pulled straight in from the edge; Sketch
  pulls toward the shape's centre.
- The bend stays on while a surface moves or changes size.

## What it is for

The baseline's materials look different from core's: Resin and Frost bend what is behind them, a
product chooses between five overlays, Haze and Stone come raised and dipped, and a dialog is a Resin
frame around Haze. Stage 2 brings these into core on `next`, so that every library builds from them.

It is done when a product that sets nothing gets Glimmer and the baseline's glass, and
`tools/check-record.mjs` has nothing left under "Not carried yet".

**Not in this stage:** hover, pressed and loading (3); movement (4); spacing floors and the colour
atmosphere setting (5); the React library and websites (7).

## What is already ruled

This design does not reopen these: Resin's and Frost's bend, and no highlight or colour separation
(R-1, R-2, B-4); the five overlays, their recipes, and the one built from Resin as the default (R-17); a product default that one use may change (R-14); no Frost panel on Reverie (R-21); the dark
dialog rim (R-26, R-53); framing (R-9, R-10); raised and dipped (R-25, R-27, R-38).

## 1. The glass

### What was measured

The handoff left one thing unmeasured: what Sketch's "distortion" and "depth" do. They pull what is
behind the shape toward its centre, near the edge only. Resin starts at about 20pt and fades out 9pt
in; Frost starts at about 32pt and fades out 14pt in. The pull is about a third stronger at corners,
and the middle does not move. One short formula gives the sides of every shape from 44pt tall up to
within 1.4pt. Smaller shapes need their own fit, which the plan adds.

Two smaller findings: Sketch's brightness adds light where CSS multiplies it, and Sketch weighs the
colour channels a little differently when it saturates. The numbers, method and limits are in
`baseline/record/measurements/2026-12-13-glass-refraction.json`.

Difference from Sketch's own drawing, in levels of 255, over seven shapes (`tests/fidelity/glass.mjs`):

| In Chromium | Outer 10pt | Inside |
|---|---|---|
| Core today | 3.1 to 6.9 | 3.1 to 5.2 |
| Colour corrected, no bend | 1.1 to 5.3 | 0.4 to 2.1 |
| Colour corrected and bent (Stage 2 final) | 0.38 to 1.01 (`0.00`–`0.78` nested; `0.32`–`1.21` overlays) | 0.29 to 0.49 (`0.00`–`0.53` nested) |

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
- **The bend, wherever it can be drawn (25A):** core's script adds the filter, with the measured formula.
  CSS alone never bends. In other browsers the glass is blurred and coloured, and stays legible. That
  is recorded as a known difference for the web.
- **Weak devices bend too, except in `lite` (31A).** With Frost and Resin both bent, a machine with no
  graphics chip becomes 7 to 15% slower, and this Mac not at all. The plan measures a phone before the
  bend is on there.
- **Other platforms** get the formula and its numbers in `surface-recipes.json`, in place of today's
  lens numbers.
- **The `full` tier keeps its two extras (26B):** colours that separate at the rim, and a highlight that
  follows the pointer. They sit on top of the new bend, only when a product turns `full` on, and the
  documents say that they are outside the approved look. `full` no longer decides whether glass bends.

## 2. Overlays

### The words

There are five **overlays**: Glimmer (the default), Reverie, Oasis, Aura and Sky. Mirage is the name of
their family and nothing else (29B). Each overlay has an **accessible variant**, the one drawn without
blur. Stage 2 corrects the words in the record, the handoff, core's documents and the Sketch documents'
captions, which rebuilds all ten documents.

### How one is chosen (30A)

One setting, `overlay`, at any level. The nearest one wins, as palette and mode already work.

| Level | Web | React, as an example |
|---|---|---|
| Product | `data-prismata-overlay="oasis"` on the theme's root | `<PrismataProvider overlay="oasis">` |
| Part of it | the same attribute on any element | a nested provider |
| One dialog, drawer or region | the same attribute on it | `<Dialog overlay="sky">` |

Nothing set, or an unknown word, means Glimmer. It was tested that a native dialog's
`::backdrop` follows the nearest setting in Chromium. Each library's own spelling comes with the
configuration model (design 2), which this does not pre-empt.

The layer's class keeps its name, `.pr-mirage`, as recorded since R-17, and so does `mirage-fill` (10A).
Whether the code's own names should follow the words is asked as P-34.

### A Frost panel on Reverie

The overlay must know what it holds. Core gets one small function, `overlayFor(option, panel)`, that
returns Glimmer for a Frost panel on Reverie, so every library answers alike. The catalogue
already says which components are Frost panels. Plain CSS gets the same rule for a Frost panel directly
inside an overlay and for a dialog that is itself Frost. It holds even when one use asks for Reverie by
name.

### The accessible variants (24A)

The baseline never drew these, so they were drawn in Sketch as MF-1, and Meridian chose A: **each option
keeps its own colour, at 88%.** It goes into the record, so that every library gets it, and then into
the Sketch documents. Drawing: `baseline/proposals/overlays-without-blur/` (its pictures are kept out of git,
as all the baseline's exports are).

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

- **An overlay over the whole window bends at the window's edge, as drawn (27B).** On this Mac it keeps
  60 frames a second in a 1440 by 900 window at double resolution. In one of 2560 by 1440, with
  something moving behind it, it falls to about 50. With nothing moving there is nothing to redraw. The plan looks for a way to do the work
  at the edges only, so that large windows keep 60 too.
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
left. No product meets the gap: the first 4.0.0 pre-release comes after stage 6 (P-16).

## 4. Values

- `values.json` gains the bend, the brightness, the five options, and the raised and dipped recipes.
- It loses the scrapped overlay's blur, saturation and brightness, and the one shared fallback.
  `mirage-fill` keeps its name (10A).
- Each change is listed with its ruling, and the build refuses one that is not.
- **The contrast check** must include the brightness, because it changes what is behind text. If a case
  crosses its floor, it is named and shown to Meridian, never passed quietly.

## Claude's calls: override any

1. **The 12pt field rim moves to stage 5.** The stage table put it here, but it is 4 less than a
   spacing floor that core does not have yet.
2. **The word "brightness" stays in the record**, with Sketch's meaning written beside it.
3. `.pr-frost-haze`, `.raised` and `.dipped` are the names, after `.pr-resin-haze`.

## What could go wrong

| Risk | What guards it |
|---|---|
| The list of browsers that can bend goes out of date | A one-page test shows whether a browser can, and the plan runs it in each |
| A browser claims the filter and draws nothing | The bend is offered to Chromium only, as today, not by asking the browser |
| Hundreds of bent surfaces on one page | Only those on screen are bent, and the plan measures a crowded page |
| A setting inside another palette | The overlay's colours are put together at the overlay, not where the setting is |
| Safari ships the filter | The list of browsers is one line, and the known difference is then closed |

## Not verified

Safari and Firefox were not tested here: the test WebKit drew no backdrop filter at all, and Firefox
did not start. That both only blur is an assumption. It rests on open bug reports
([WebKit 245510](https://bugs.webkit.org/show_bug.cgi?id=245510),
[Mozilla 1961378](https://bugzilla.mozilla.org/show_bug.cgi?id=1961378)) and on core's existing note.
The plan tests both before anything is merged. The comparison with Sketch is in Prism. The drawings of MF-1 are in Prism only. No phone was attached, so phones wait for the plan.
