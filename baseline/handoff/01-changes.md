# 1. What changes

Every change Meridian has confirmed, with the value in core 3.2.2 today and the baseline
value. **The record wins over this page:** the numbers below are a summary, and
`record/seed.json` holds every value for every palette and mode. Each change carries its
refinement id (`R-…`), which leads to Meridian's own words in `record/refinements.json`
and `REVIEW.md`.

## Materials

| Change | Core today | Baseline | Where in core | Status |
|---|---|---|---|---|
| **Resin's blur** (R-1) | σ 20 (`--pr-resin-blur: 20px`; token `primitive.material.glassBlur`) | **σ 6** | `core/assets/prismata-theme.css` (three blocks), `core/tokens/prismata.tokens.json` | Confirmed |
| **Resin refraction** (R-1, R-2) | none (CSS cannot refract) | distortion **0.3**, depth **0.3**, no chromatic aberration | new; see [mechanisms §1](02-mechanisms.md#1-refraction) | Confirmed |
| **Frost refraction** (R-1) | none | distortion **0.5**, depth **0.5** | new | Confirmed |
| **Glass brightness** (B-4) | none | **1.06** light, **0.96** dark, on Resin and Frost | new | Confirmed |
| **Specular highlights** (B-4) | none | **off** | none | Confirmed |

Why: "Resin and Frost should be easily distinguishable from each other". The low blur
lets Resin show what is behind it, bent; Frost stays frosted.

## The material hierarchy (R-5, R-9, R-10)

| Pair (upper on lower) | Core today | Baseline |
|---|---|---|
| Frost on Plastic, Resin on Plastic, Resin on Frost, Haze on Resin, Stone on Resin | allowed | allowed |
| **Frost on Resin** | not allowed | **allowed** (a nested look, the reverse of Resin on Frost) |
| **Haze on Plastic**, **Stone on Plastic** | not allowed | **never** (R-10; R-5 had allowed raised Haze on Plastic) |
| **Haze on Frost**, **Stone on Frost** | not allowed | **only where the Frost pane is the frame**, standing where a Resin frame would be (for example a Frost pane directly on Plastic). Haze is then raised Haze. A Frost pane nested on Resin is not a frame (R-9) |

**Framing (R-9, 4 December).** Meridian: "Haze and Stone should never be on Frost without
a Resin surface framing the Haze element. Drawing Haze and Stone directly on top of Frost
ONLY works when you're replacing a Resin surface frame with a Frost surface pane", and "If
the chips are meant to be interactive, then frame them with Resin. If they are
non-interactive, frame them in Frost or Plastic (ideally Plastic unless the
non-interactive element is directly atop a pre-existing Plastic surface)."

Then (R-10, the same day): "the chip on the React docs homepage (being a non-interactive
element) should be a Haze content fill over a Frost frame (we've seen what they look like
framed in Plastic, and we find it visually unappealing. Ban Haze and Stone on Plastic in
favor of Haze and Stone on Frost for non-interactive elements)."

So a Haze or Stone element that would otherwise sit where it may not gets its own frame:
- **interactive** (a chip, a link, a control): framed in **Resin**;
- **static** (a status, a count, a label): framed in **Frost**;
- never Plastic: **Haze and Stone never sit on Plastic.**

**Why it exists:** to stop egregious breaks in the design language. Meridian's example is
the Prismata React docs homepage: the "Alpha · 0.2.0-alpha.1 is on npm" chip is drawn as a
flat 60% surface fill with a 1px outline and no material, around a solid primary tag
(`prismata-react/apps/docs/app/page.tsx:47`, `.hero-chip` in `app/site.css:329`).
Meridian counts it as a static element, so it becomes **a Haze content fill in a Frost
frame**, as drawn on the baseline's "Example / Docs hero chip" board
(`exports/review/examples/docs-hero-chip-*`). **Change the docs page as part of the
realignment, not before.**

**Raised Haze** is Haze with stronger neumorphic shadowing, so it still reads as a lifted
surface where there is no Resin under it. It starts from the content elevation:
- its outer shadows are deeper (y ×1.25, blur ×1.15, alpha ×1.9 light / ×1.15 dark);
- it adds a rim highlight above, a faint prismatic pair below (`decorative` left,
  `companion` right) and an inner rim.

Exact layers: `record.hazeRaised`. **Dark mode is redrawn under the dark-mode rule (R-24,
answer 4A; approved 2A):** the prismatic pair moves to the lit side above, the shade below
is `canvas` 70% toward black, the inner top edge is `decorative` lifted toward white, and
a near-black inner shade sits on the lower edge. Core's content shadow under it is kept at half strength in dark mode (its plum is lighter than a dark surface). Light is unchanged. Compare
`exports/review/nesting/haze-raised-dark-before-r24.png` with `haze-raised-dark.png`.

## Overlays — the Mirage family (R-4, R-14, R-17 to R-20, R-60, R-61)

The overlay layer stops being one darkened overlay and becomes **a set of five configurable
overlays** in the Mirage family, each built from one of the other materials (R-17, 4 December: "…turn what was one
default overlay material into a set of configurable overlay materials"; R-61: the five are **overlays**, and **Mirage** is only the family name). **Today's
darkened overlay is scrapped entirely**: core's recipe (diffusion 28, saturation 1.65,
brightness 0.88 and `mirage-fill` over the whole scene) is not an option.

| Overlay | Built from | Formerly (R-4) | What it is |
|---|---|---|---|
| **Glimmer** (the default) | Resin | Resin backdrop | Resin's glass (σ 6, refraction 0.3) and fill, dimmed by half of `mirage-fill`: the app stays visible, bent |
| **Reverie** | Frost | Frost backdrop | Frost's own glass (σ 40, refraction 0.5), fill and grain: the app frosts over |
| **Oasis** | Haze | Haze veil | Haze's fill, no blur, at 85%: a reading veil |
| **Aura** | Stone | Stone wash | Stone's fill, no blur: a flat tint (lightens in light mode, darkens in dark) |
| **Sky** | Plastic | Plastic curtain | the Plastic atmosphere at 88%: the app recedes into the palette's colour |

The overlay names are confirmed (R-20, "We approve of Reverie and Aura, please proceed";
Meridian asked for Mirage-themed words in R-18 and changed two of ours in R-19; R-61 clarifies they are overlays). Each
names how a mirage looks. Glimmer: the scene glimmers through, bent. Reverie: the scene
dissolves into a dream, frosted past recognition. Oasis: where the eye rests, a reading
veil. Aura: an even tint of colour, lighter in light mode and darker in dark. Sky: a
desert mirage is an image of the sky, and Sky replaces the app with the palette's
atmosphere. In code each overlay is named by
its word (e.g. `glimmer`); the material it is built from is in the record (`base`). Values: `record.explorations.overlays`; names:
`record.overlays.names`; accessible rules: `record.overlays.accessible`; the scrapped overlay is kept for history in
`record.overlays.scrappedOverlays`.

**Accessible variants (R-60).** Without blur, or with less transparency, each overlay
is its own colour over the canvas at **0.88** opacity (Sky uses its atmosphere; Oasis and
Aura already have no blur and change only for less transparency). Drawn on the
`Overlay / <name> / accessible / Prism / <Mode>` boards in `01 Foundations` (Overlays page).

**The default** (R-17, "make the Resin backdrop the default overlay"): until a
product picks its own, every overlay is Glimmer. `mirage-fill` stays as a historical token, because
Glimmer dims by half of it. Every existing dialog changes look, so this ships with
the baseline look (the default in 4.0.0).
**Choosing one** (R-14, 4 December: "Default, per-use change"): a product picks its
default overlay, and a single use may pick another; Prismata does not fix one per
component kind. The boards Meridian ruled on are
`exports/review/overlays/overlay-picking-prism-*`. See [rules §4](03-rules-and-documents.md#4-the-material-hierarchy-and-overlays).

**A Frost panel never sits on Reverie** (R-21, 4 December, answer 1A). Where a product
picks Reverie, its Frost panels (drawers, tours, onboarding and search blocks) get
Glimmer instead.

**Separation** (R-22, answer 2A: "measure first"). Without the darkened overlay, the
dialog's own edge separates it. Luminance contrast against the scene 4pt outside the
dialog, lowest side, on the overlay boards: **rim** is the 1pt rim line, **body** the
dialog 6pt inside its edge.

| Overlay | Rim, light | Rim, dark | Body, light | Body, dark |
|---|---|---|---|---|
| Glimmer | 1.67 | 2.83 | 1.23 | 1.02 |
| Reverie | 1.14 | 2.69 | 1.09 | 1.02 |
| Oasis | 1.22 | 2.79 | 1.16 | 1.04 |
| Aura | 1.24 | 2.75 | 1.15 | 1.01 |
| Sky | 1.37 | 2.72 | 1.20 | 1.04 |
| *scrapped Mirage, for reference* | *2.98* | *2.66* | *1.44* | *1.02* |

**Ruled (R-26, 4 December, answer 1B): 3:1 on the dialog's rim, in dark mode only.**
Light mode keeps today's edge. A dialog over an overlay has its rim at white 28% in dark
mode (core's dark rim is white 17%), which measures 3.12 to 3.19 against the five
overlays. Resin's rim elsewhere is unchanged. **Proven narrowly:** measured on Prism, on
the dialog only, with a margin of 0.12 over 3:1. The other palettes, and Frost panels
over an overlay (the drawer), are measured when batch 3 of the full build draws them. Value: `record.overlays.separation.darkRim`.
Verify with `node tools/measure-overlay-contrast.cjs exports/vN --min-dark 3`. Numbers:
`record/measurements/2026-12-04-overlay-edge-contrast.json`.

## Haze and Stone, raised and dipped (R-27)

Meridian, 4 December: "keep raised and dipped Haze and Stone in light mode". *Our
reading, drawn for review:* Haze and Stone each come in two forms.
- **Raised** lifts off the surface, with raised Haze's recipe on either material
  (`record.hazeRaised`).
- **Dipped** sits into it: the dipped recipe of R-25, inner layers only, with no outer
  shadow (`record.explorations.dipped`).

Light mode keeps both. Dark follows the dark-mode rule, and is our extension, for review.
Boards: `exports/review/elevation/haze-stone-raised-dipped-*`. In core, Haze and Stone are
flat (Haze carries the content shadow).

## The elevation guide (Meridian, 4 December: "add an elevation guide")

The baseline's **Elevation** page draws every level, deepest to highest, each on the
ground it sits on, with its shadows from the record:

| Level | Token | Used by |
|---|---|---|
| 1. Dipped | dipped (R-25, R-27) | pressed controls, wells that take input, dipped tags |
| 2. Flat | none | Plastic, the app's ground |
| 3. Content | `elevation.content` | Haze on Resin, reading surfaces |
| 4. Raised | `hazeRaised` (R-5, R-24) | Haze or Stone on a Frost frame |
| 5. Panel | `elevation.panel` | Frost: navigation, drawers, supporting panes |
| 6. Float | `elevation.float` | Resin: controls and dialogs |

Elevation carries priority (Meridian, 5 December): what should be brought to your attention
is raised (a reading surface); what you choose to engage with and enter something into is
dipped (a text input). States bend the material, and may lift (R-32, "do away with that
rule entirely"): the guide's row shows hover convex and pressed concave on float, beside an
item lifted to move. Dark Content is realigned to read raised, like light (R-29).
Boards: `exports/review/elevation/elevation-guide-*`. Add the guide to
`core/docs/materials.md` next to "Elevation hierarchy".

## State families (R-28: families ruled 7A; the mapping is a proposal)

Core lists each component's states but doesn't say what each does to the material. Every
state core names (1,008 across 284 components in 3.2.2) maps to one family in
`record.stateFamilies`, by name, with per-component overrides; `record/state-map.md`
lists them all.

| Family | What it does to the material | States |
|---|---|---|
| rest | raised, as drawn | 266 |
| convex | hover and its kin: the face bulges, float unchanged | 48 |
| dipped | pressed and its kin: bends into the surface | 102 |
| held | loading and its kin, waiting on work: a shallow dip and the ring, growing where it needs room | 68 |
| quiet | disabled and its kin: the material stays, contrast and light drop | 112 |
| signal | a semantic ink pair on the material (`signalInk` names which) | 109 |
| focus | core's focus ring, unchanged, on `:focus-visible` only | 130 |
| lift | core's lifted item: the opaque surface with the float shadow (core names it on the drag handle; playlist rows and the floating window are our proposal) | 3 |
| content | changes only content or layout | 170 |

**Ruled 5 December** (third batch, `REVIEW.md`): the mapping as drawn, with these:
- **selected** and its kin (selected, current, checked, on, toggled) are dipped with a soft
  primary tint over the face (R-31: `selectedTint`, primary-soft at 85% light, 60% dark;
  the strength is our proposal);
- a trigger dips while what it opened is showing; an open overlay is simply showing;
- **lift** stays, and states may lift (R-32);
- held shows the ring on parts waiting on work; content keeps core's skeletons;
- signal colours are one bolder set for every palette (R-30, below).

## The palettes (R-33: chosen 5 December)

Meridian: the core palettes "desperately need to be entirely regenerated". After five
passes of a design proposal (palettes-2, retired since: R-56), Meridian chose pass 5 ("A: pass 5")
and gave the go-ahead to build it into the baseline. The baseline is now drawn in **eight
palettes**: Prism, Fuchsia, Ember, Ion, Harbor, Cobalt, Graphite and Fog. Amethyst leaves;
Graphite and Fog are new.

| Palette | Main colour | Second colour | Light main / second | Dark main / second |
|---|---|---|---|---|
| Prism | violet 294° | purple 312° | `#7C4FD8` / `#955EB5` | `#B8A5F9` / `#B078D1` |
| Fuchsia | rose-fuchsia 354° | plum 336° | `#C22879` / `#AC5699` | `#F98CBA` / `#C870B4` |
| Ember | copper 54° | rust 41° | `#AA5915` / `#B85A35` | `#F99956` / `#D17654` |
| Ion | lime green 130° | olive 114° | `#568018` / `#737A31` | `#8BCB32` / `#8E9552` |
| Harbor | sea-glass jade 174° | deep teal 192° | `#19846D` / `#34807D` | `#36D0AE` / `#589C99` |
| Cobalt | cerulean 234° | petrol 216° | `#187BA7` / `#357E90` | `#53C1F9` / `#5799AA` |
| Graphite | ink | grey | `#222222` / `#5B5B5B` | `#EBEBEB` / `#989898` |
| Fog | slate 204° | warm grey 24° | `#5D777A` / `#876F6D` | `#9FBABD` / `#A38B89` |

- **Every value:** `record/palettes.json` holds the eight palette entries in core's own
  palette shape, and `record/seed.json` holds all 61 roles per palette and mode, resolved
  by core's resolver. `check.mjs` proves the record equals the chosen design, value for
  value.
- **How each palette is built, and its measures:** [07-palettes.md](07-palettes.md); the
  method itself is `tools/palette-design.mjs`, and the chosen design, value for value, is
  `record/palettes-chosen.json`.
- **What it departs from in core:** twelve items, listed in [07-palettes.md](07-palettes.md) §6 and in R-33
  (`record/refinements.json`). The main ones: eight palettes where core's documents and
  gates count six; the second colour is a neighbour of the main colour, not core's
  companion; Harbor's special cases in the resolver go.
- **Known weak points, as Meridian saw them:** in Harbor, Ember, Cobalt and Ion the main
  and second buttons look alike in light mode ([07-palettes.md](07-palettes.md) §4).
- **What core must do** is in [the sequence](05-sequence.md), step 2a.

## Signal colours (R-30: directed 5 December; values a proposal)

Meridian: "bolder colors that are easier to attribute to the common four states of
information in software (success in green, failure and errors in red, warnings in yellow,
and informative content in blue) and distinctly separate from Prismata's core palettes".
One set for every palette, replacing core's `success-*`, `attention-*`, `danger-*` and
`info-*` (core's info was slate). Every ink is at least 5:1 on its surface.

| Pair | Light ink / surface | Dark ink / surface |
|---|---|---|
| success | #046E38 / #BCF0D0 | #80F0A8 / #084E2A |
| attention | #6E4800 / #FFDE6E | #FFD65C / #5C4200 |
| danger | #B01226 / #FFD0D0 | #FFA0A0 / #6E0E1C |
| info | #0852BA / #C8DEFF | #96C4FF / #0C3476 |

The danger button's rim is danger ink, so it follows.

## Dark Content (R-29: directed 5 December; values a proposal)

`elevation.content` in dark mode read slightly dipped: core's shade is a palette plum
lighter than the dark surface. It now matches light's two outer layers (same offsets and
blur) in canvas 70% toward black at 55% and 60%, plus a lit top edge (decorative lifted
25% toward white, inner, y1 b1, 30%). Light is unchanged. Core's values stay as
`elevation.contentCore`, the base of raised Haze (R-24), which is unchanged.

## The button's states (R-3, R-6, R-7)

**The principle:** neumorphism is applied to the materials, so a control bends in
(concave) and bulges out (convex) as neumorphic elements do on an opaque background,
while the button's floating elevation stays as it is. Floating neumorphic components in
glassmorphic materials. (Since R-32, other components' states may change elevation where
their language needs it; the button's confirmed states are unchanged.)

| State | Core today | Baseline | Status |
|---|---|---|---|
| **Hover** | the sheen moves to 40%; shadows unchanged (`core/assets/motion.js`) | **Convex.** The float elevation stays exactly as at rest, and the button rises 1pt. The face bulges: lit top, shaded bottom, a light outside the top-left, prismatic tints at the edges. A bulge layer over the pad carries the dome across the whole face. | Confirmed |
| **Pressed** | `translateY(1px)`; shadows unchanged (`core/assets/prismata.css`, `button:active`) | **Concave.** Pushed 2pt into the surface: only a contact shadow remains outside, with a recessed shade and a prismatic band inside. The sheen dims to 40% and the Haze pad squeezes 1pt. | Confirmed |
| **Loading** | not designed | **Held.** Float elevation unchanged, a shallow dip, the sheen at 50%. A 16pt progress ring sits before the label (gap 16, R-63; 9 before it). The button **grows to contain the ring**. `aria-busy`; it never looks disabled. | Confirmed |
| **Entering and leaving loading** | none | Entering from pressed: the width opens 32pt (R-63; 25 before it) over 293ms while the press settles into the dip over 213ms; the ring fades in from 120ms. Leaving: the ring fades out over 160ms; from 80ms the button narrows and rises back to rest. No delay, no minimum time. | Confirmed |

Light and dark mode have **separate recipes** for hover, pressed and loading: dark mode
is not light mode with other opacities. See [mechanisms §4](02-mechanisms.md#4-the-dark-mode-rule).

Loading motion, confirmed:
- the ring turns once per 1200ms (`motion.flow`), linear, as core's `activity-turn` does
  (R-11, 4 December: "Move to 1200ms");
- with reduced motion, the ring holds still and shows a partial arc, and so does **every
  loader** (R-12, 4 December: "Partial arc, every loader"). The comparison Meridian ruled
  on is `exports/review/loading-still-frame-prism-*`;
- with reduced motion, every **indeterminate bar** holds still on a partial segment: 40%
  of the track, centred, touching neither end (R-13, 4 December: "Partial segment"). The
  comparison is `exports/review/bar-still-frame-prism-*`.

These still frames are the one remaining departure from core's indicator rules, which say
"never a partial arc" and that a frozen segment "reports a measurement nobody took".

**No glint on the button** (R-8, 4 December: "Remove the loading glint entirely and give
it to Skeletons where it belongs"). The prismatic glint that crossed the pad is gone from
loading; it now belongs to the skeleton (below).

See [rules §1](03-rules-and-documents.md#1-motion-rules).

## Skeletons (R-8)

| Change | Core today | Baseline | Status |
|---|---|---|---|
| **The skeleton's sweep** | a luminance sweep on the alternate surface (`--pr-surface-alt`), `skeleton-sweep`: 1200ms, linear | **The prismatic glint**: a soft `decorative` → `glow` → `companion` band, 40% of the skeleton's width. **One band crosses the whole skeleton**, not each shape, so the shapes light in turn as one light passes. It enters beyond the leading edge and leaves beyond the trailing edge, so the restart is never seen. Timing stays core's `skeleton-sweep` (1200ms, linear). Reduced motion: no glint, the static fill (as core). | Confirmed |

Values: `record.skeleton`, and `handoff/reference/skeleton.json` per palette and mode.

## The resting edge in dark mode (R-34: ruled 5 December, 8A and 9A)

In dark mode every resting Resin and Frost surface, in all eight palettes, takes the
baseline's edge: a near-black shade beneath (darker than the ground, where core's was a faint
glow) and a lit edge in the palette's own light at 30%. Meridian: "this baseline is meant to
alter Prismata's core and thus will naturally overwrite and overrule previous requirements."
It replaces core's dark panel and float levels. The pressed contact shadow is made from the
float level, so it changes with it (sixth batch, question 7). Drawn at full colour atmosphere,
the level the baseline is developed at; how it scales lower is not designed yet. Before and
after: the Dark edge study (core's row above the baseline's).

## Raised for passive content (R-35: ruled 5 December, 11A)

A completed step in a stepper is raised: hover's bulging face, at rest, with its 1pt lift.
Upcoming stays content, current dipped, error signal, disabled quiet. Meridian: "Think of it
in the way that hover is bringing a component or an element of a component up to the user,
but for passive content". The stepper only, until Meridian rules on similar components
(sixth batch, question 8).

## Movement states, settled and part-way (R-36: ruled 5 December, 17 A and B)

A state that is a movement (a toast entering or leaving, a hover card opening or closing) is
drawn settled, with a frame half-way through its recipe beneath it. Four have no recipe in
core (dialog opening and closing, popover repositioned, floating window resizing) and are
named so.

## Raised Haze and Stone in dark (R-38: ruled 6 December, sixth batch 6A)

Every raised Haze and Stone in dark takes the palette's light along its top edge (decorative,
25% toward white, alpha unchanged) and near-black base shadows (the content level). **Departs
from core**, whose dark raised Haze has a white top light and base shadows in the palette's
shade colour. The pressed contact shadow stays near-black as R-34 made it (7A).

## The tint in dark (R-39: ruled 6 December, 18A and 23A)

R-29, R-30 and R-31's values are approved. The selected tint is 85% in light and **100% in
dark** (it was 60%): the tinted face now stands 1.33 to 1.82:1 off the untinted one. R-31's
tint replaces core's primary fill on the checked checkbox, selected chip, selected segment and
selected day (20A, R-40): **a departure from core**.

## Spacing floors (R-41: ruled 6 December, sixth batch 3 and 4A)

Eight floors and five requirements (S-1 to S-13), per density: **comfortable** (core's
default) text 24pt from the sides, capitals 16pt from top and bottom, icons 16pt from every
edge, 8pt clear of a corner's curve, neighbours 16pt apart, a surface 16pt inside another,
surfaces 16pt apart, a mark 4pt inside its well (small controls take the smaller value with
each rule); **compact** half of these. A library raises any value under a floor and says so
in a development build; each library ships the check. **New to core**, which has no floors.
Pages are re-spaced when their batch is next redrawn.

## Motion twice as long and deep (R-42: ruled 6 December, sixth batch 1C and 2A)

Every recipe's duration and depth ×2 (compositions and loops keep their length, pending the
seventh batch's question 7), core's four small timing tokens with them, the material moving
during a movement, under `plan/2026-12-05-neumorphic-motion-plan.md`. **Departs from core**
in every recipe. Rolled out under R-45 (below).

## Dark mode, the five changes (R-44: ruled 6 December, seventh batch 1A to 5A)

Built into the parts themselves, every palette unless named:
- hover and selected at **1.6× light and shade in Graphite and Fog dark** (1A). Read across all
  eight palettes by `tools/read-depth-palettes.mjs`: dark never turns the other way from light;
  the pressed ring reads 2.3 to 3.5 times as deep in dark in Graphite and Fog and just past twice
  in the other palettes, an open finding at the batch 8 review;
- a **white wash at 7%** over the quiet and danger buttons' resting face in dark (2A);
- **a danger button keeps its red rim on hover in dark** (3A): **a departure from core**;
- **Resin's inner rim lights in the palette's light**, dark only (4A): **departs from core's
  white**;
- the skeleton's **bone 12% toward text**, its sweep in light and glow only (5A).

## Motion, ruled (R-45: seventh batch 6A to 9A; MD-43; MA-1)

Option C (R-42) with 6A's rule: a departure is never longer than its arrival, nor quicker
than two thirds of it (menu-out and popover-out become 827ms; nothing is shortened; the copy
confirmation stops at 12%). Compositions and loops keep their length (7A). 67 recipes on the
five *Ruled motion* boards (03 Motion), 864 frames, each with a part-way frame (18A).
**MD-43:** the eleven D-43 recipes redrawn so every scale keeps its volume (icon-turn,
page-in, page-out, media-in, carousel-next, carousel-previous, drag-pickup, frost-unfold,
haze-tide, stone-contour, mark-in). **MA-1 (9A): recipes core lacks**, added and checked like
core's: a release of its own, a hover leaving, a passive raise, dialog open and close, a
popover repositioned, a floating window resizing. **New to core**; all kept (R-51, 3a).

## Spacing, as measured (R-46: seventh batch 10A and 11A)

Comfortable doubles R-41's floors, compact keeps them, small controls (under the 44pt target)
take the smaller value. Every component page and the states sheet is measured by the check
(1,133 cells, 0 under). A small control's face set evenly no more than 4pt inside its shell is
its rim, not a nested surface (Claude's call, R-46). **Departs from core** wherever core's own
number is smaller; each drawing says so in a note (for example the page header: 88 tall, 76
condensed; core 72 and 56; the selection toolbar pads 16, core 4).

## The field rim (R-50: the batch 8 review)

> Drop the spacing of specifically the rim of text input and select components (while leaving
> the spacing between text and the innermost rim unchanged) by 4pt (do not touch Files and
> Forms, Sliders and Dials, Pickers, and Choices) and then it's perfect

The 22 components of the Inputs page's Text fields and Selects groups set their well 12pt
inside their Resin shell, not 16 (compact: 4, not 8). The value still starts 24pt into the well,
and the well keeps core's 44pt height, so a single-line field is 68pt tall, not 76. Tags in a
tags field and a transfer's rows sit 12pt inside their shell or frame the same way. Popovers keep
the full 16pt, and so does the date-time picker, though it is drawn as a field: it is in Pickers.
The form field and the fieldset are untouched. The commerce fields (address, coupon, sort) take
the 12pt rim too (Meridian: "Yes"); the coupon's Apply button sits 12pt inside beside its well.
Blocks that embed a text input (sign-in, the customer form, the profile editor) follow it. The
record holds the rule as `spacingProposal.fieldRim`; `tools/check-spacing.mjs` checks the rim is
exactly 12, not just at least 12. **Departs from core** where core's own inset is larger, as R-46
does.

## A loading ring with no label sits in the centre

> please address the centering issue with the buffering state of the Media components

A loading ring leads its label by a gap. With no label (an icon-only control loading: a media
player buffering, the coupon's Apply), there is no gap and the ring sits in the centre of the
control. Platforms must not reserve the gap when the label is absent. `tools/check-ring-centre.mjs`
checks it.

## The fourth batch's leftovers (R-48: seventh batch 13A to 19A)

The Actions page approved; read-only is a flat well at full ink; the tint beyond R-31 as
drawn; swatches dip with core's ring and take no tint; open controls drawn with what they
opened; part-way frames on Controls and Forms motion. **19A: a dipped pressed state** for the
button group, the copy button, the rating and the file input's action: **new to core**, to go
in at the realignment.

## Passive content raised (21A; ruled R-51, 2a)

The timeline, the checked prose list, the completed onboarding block and the completed checkout
steps are raised for passive completion, as drawn beside today's flat drawing. With R-35's
stepper, these five are the parts raised for passive completion.

## Batches 4 to 8: Claude's calls

Every call made while drawing data display, typography, layout, utility, charts, media,
commerce, blocks, screens, the 23 surfaces and the states sheet's re-spacing is listed, with
its precedent, in `plan/2026-12-06-batches-4-to-8-ledger.md` (calls 1 to 72). Each one marked
as a departure there is a departure from core. All stand as drawn (R-51: "All recommended for
the open questions"). Among them:
- `.pr-haze.overlay` on a Frost pane is raised Haze (core: a flat Haze fill; R-9);
- `.pr-resin.divider` is a 12 × 72 handle, Resin over the outline at 35% (core: fill and blur);
- core's auth card and analytics panel put Haze on the Plastic; here they are framed in Resin
  (R-10);
- a selected tint always lies under its part's label and glyph (`tools/check-tint-order.mjs`).

## Batch 8 approved (R-50, R-51)

> Drop the spacing of specifically the rim of text input and select components (while leaving
> the spacing between text and the innermost rim unchanged) by 4pt (do not touch Files and
> Forms, Sliders and Dials, Pickers, and Choices) and then it's perfect

> All recommended for the open questions

R-50 is built and checked, so batches 4 to 8 are approved as drawn. Dark depth is kept as drawn
(1a): the 27 readings `tools/read-depth-palettes.mjs` flags are the baseline a platform reproduces,
listed in `exports/review/depth-reading-palettes.txt`. The colour atmosphere (17A) is ruled and built
(R-52, R-54; [06-colour-atmosphere.md](06-colour-atmosphere.md)); the move into core (B-14)
starts its phase on Meridian's word.

## Icons 1.5 times larger (R-65)

Meridian, 18 December 2026, for readability: icons 1.5 to 2 times larger, the factor Claude's call.
Every glyph is now drawn at 1.5 times the size of the box it sits in, about the box's centre, so
the layout around it stands. Strokes stay 2pt, and a control's own mark (a checkbox's check, a
rating's star) keeps its size. The record holds the factor as `icon.scale`, and core's token
source as `component.icon.scale`. Core's sprite draws the eighteen baseline glyphs at this size.

## Prismata's own icons (IC-1)

Meridian, 19 December 2026, on the icons proposal: "All recommended", then, on its plan, "1A 2A".
The boards and core now draw 117 icons of Prismata's own, on one construction, from
`record/icons.json`: a 24pt grid, a 2pt stroke at every size, each icon filling its box edge to
edge. The builder draws an icon into the box its caller gives, so the layout around it stands,
and draws its 16pt version at 16pt and under where it has one (five do). Every icon is a group
`Icon / <id>` holding a hidden `Icon box` and its parts, named `Glyph / <id>`.

- The navigation boards' stand-ins are the icons their labels name: the rail draws dashboard,
  folder, chart-bar and settings; the app shell home, folder and users; the bottom navigation
  home, search and user; an empty state a folder; an avatar's fallback and the app bar's account
  a user.
- The glyphs drawn outside the old glyph table come from the set too: play, pause, refresh (for
  replay), settings, the heart and filled heart, the grips, the external link and a shown
  rating's stars. A rating control's stars, like a checkbox's check, are its marks and keep their
  drawing.
- Five icons keep R-65's extent and pass their box (IC-2.1 A): eye, eye-off, copy, calendar and
  search. Inside a control the spacing check measures an icon to its box divided by `icon.scale`,
  and lets what it draws pass that by a quarter of it and no more (R-67).
- Core's sprite holds the 117 and the five 16pt drawings (`<id>-16`). Lucide stays as the
  extended set, drawn 24/22 about its centre with the same 2pt stroke, and the 60 Lucide files
  that drew what one of ours draws left it.
- `tools/check.mjs` checks every icon on the boards against the set (`tools/check-icons.mjs`,
  planted faults in `tools/plant-icons.mjs`).

## A new rule of the design language

*Components grow to contain their indicators.*
A control that gains an indicator (a ring, a badge, a check) makes room for it. The
indicator is never laid over the label.

## What is not here yet

- The button in every palette: Meridian approved it in the six earlier palettes (3A). It
  is now drawn in the eight new ones (R-33), from the same recipes, and has not been
  reviewed in them: `exports/review/button-all-palettes-{light,dark}.png`.
