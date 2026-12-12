# Second batch of questions for Meridian, 4 December 2026

These follow your answers to the first batch ("All of your recommendations with the exception
that we will be choosing option B for question 7") and your note on dipped shadows. Each
question has our recommendation first. Every question also has **Z: in your own words**.

**How to answer:** a letter per question, e.g. `1A 2A 3A 4A 5B 6A 7A 8A 9A`. Add words after any
letter, or use Z, e.g. `5Z: dip the tag, but less in light mode`. Questions you skip stay
open.

---

## 1. The overlay contrast minimum (R-22)

We measured the dialog's edge against each Mirage option: the luminance contrast against
the scene 4pt outside, on the lowest side. The dialog's 1pt rim line carries the edge:

| Option | Rim, light | Rim, dark |
|---|---|---|
| Glimmer | 1.67 | 2.83 |
| Reverie | 1.14 | 2.69 |
| Oasis | 1.22 | 2.79 |
| Aura | 1.24 | 2.75 |
| Sky | 1.37 | 2.72 |
| *the scrapped Mirage* | *2.98* | *2.66* |

Dark mode is close to WCAG's 3:1 for non-text contrast over every option. Light mode is
the weak case: the scrapped Mirage got there by darkening the scene. Blur, grain, hue and
the shadow's shape also separate, and aren't in these numbers. Core has no contrast rule
for this today.

- **A (recommended):** 3:1 on the rim in both modes, drawn before it is ruled. In dark
  mode, the rim is strengthened a little. In light mode, a darker line runs just outside
  the rim over every option. The scene is never dimmed. This departs from Resin's rim in
  core, which is one light line.
- **B:** 3:1 in dark mode only, which is nearly met today. Light mode keeps today's edge.
- **C:** no minimum. Separation is judged by eye on the drawn boards.
- **Z:** in your own words.

Boards: `exports/review/overlays/mirage-*-{light,dark}.png`. Numbers:
`record/measurements/2026-12-04-overlay-edge-contrast.json`.

## 2. Raised Haze in dark mode, redrawn (R-24)

Redrawn under the dark-mode rule, as you chose (4A). The prismatic pair now sits on the
lit side above, and the shade below is near-black. Light mode is unchanged.

- **A (recommended):** approve the redraw.
- **B:** keep the earlier version.
- **C:** revise it (say how).
- **Z:** in your own words.

Before and after: `exports/review/nesting/haze-raised-dark-before-r24.png` and
`haze-raised-dark.png`. Raised Haze is also the fill of the docs hero chip, your
reference for the flair, so the dark chip changed too:
`exports/review/examples/docs-hero-chip-dark-before-r24.png` and `docs-hero-chip-dark.png`.
Measured below the plate, the shade is now darker than the Frost around it (L* 6.7
against 9.6); before, it was lighter (23.9).

## 3. The button in every palette

All six palettes on one sheet per mode, as you chose (5A): five variants in default,
hover, pressed and loading.

- **A (recommended):** approve all six palettes.
- **B:** approve, except the palettes you name, with what to change.
- **Z:** in your own words.

Sheets: `exports/review/button-all-palettes-{light,dark}.png`.

## 4. Name labels in Frost frames, including on Reverie

Every overlay board now names its option in a Frost frame with the Stone plate inside, as
you chose (3A). On the Reverie board, that puts a Frost frame over Reverie: Frost on Frost,
the pair your answer 1A keeps out of products. It's a board annotation, not a product
surface.

- **A (recommended):** approve as drawn. Board annotations aren't held to R-21.
- **B:** on the Reverie board only, frame the label in Resin.
- **Z:** in your own words.

Boards: `exports/review/overlays/mirage-*-{light,dark}.png`.

## 5. The dipped Alpha tag (R-25)

Your idea, drawn: the docs hero chip again, with its Alpha tag dipped into the Haze. The
tag uses the button's pressed recipe. In light mode it also gets a deeper shade at the top
and a lit lower lip, because the pressed recipe alone barely shows on a solid primary fill.
It sits beside the current chip.

- **A (recommended):** keep it. Static elements may then mix raised and dipped, and the
  full build draws that per component for your review.
- **B:** keep it for this chip only.
- **C:** drop it. Static elements stay raised only.
- **Z:** in your own words.

Chips: `exports/review/examples/docs-hero-chip-dipped-tag-{light,dark}.png` beside
`docs-hero-chip-{light,dark}.png`.

## 6. The full-build plan

`plan/2026-12-04-full-build-plan.md` covers 284 components, 23 surfaces and 60 motion
recipes in eight batches, each ending in your review. It departs from core in four named
places (§4): catalogue material lines, dipped states for every interactive component,
state families, and the signal family.

- **A (recommended):** approve the plan, with your answers to 7, 8 and 9, and start batch 1
  (foundations).
- **B:** approve with changes (say which).
- **C:** not yet; revise and resend.
- **Z:** in your own words.

## 7. How the 1,008 states are drawn

Core lists each component's states, but doesn't say what each does to the material. The
plan sorts them into families. Rest, convex (hover), dipped (pressed), held (loading) and
quiet (disabled) reuse the button's recipes. Signal (error, success and the like, using
the semantic ink pairs) is new. Content is for states that change only content or layout.

- **A (recommended):** these families, reviewed on one states sheet in batch 1 before any
  category is drawn.
- **B:** no families. Each state is designed where it first appears.
- **Z:** in your own words.

## 8. Palettes in the full build

- **A (recommended):** every component in Prism, light and dark. Each category also gets
  an all-palettes sheet of its interactive components, like the button's.
- **B:** every component in all six palettes. That's about six times the boards.
- **C:** Prism only; the other palettes trust the record.
- **Z:** in your own words.

## 9. What "dipped for interactive elements as well" covers

Your note: "the dipped shadows are necessary for interact-able elements as well". We read
it two ways, and the full build depends on which you meant.

- **A (recommended):** both of these. Every interactive element has a dipped state
  (pressed and its kin), as the button does. Where it holds input (a field, a slider
  track, a checkbox, a switch), that part is dipped even at rest, as a well.
- **B:** dipped states only. At rest, interactive elements stay raised.
- **C:** dipped parts at rest only. States are designed per component.
- **Z:** in your own words.
