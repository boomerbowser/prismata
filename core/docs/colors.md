# Color architecture

Prismata separates expressive identity from functional meaning. The bolder palettes expand beyond the original muted range; they do not create an exemption from accessibility.

## What “outside status colors” means

WCAG does not reserve particular hues for errors, success, warnings, or information. Its use-of-color requirement addresses conveying meaning through color alone. Prismata instead treats separation as a system architecture choice: brand tokens may vary by product, while functional status tokens remain stable and have visible text and symbols. [W3C: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

Prism, Fuchsia and Amethyst emphasize violet/magenta away from conventional traffic-light statuses. Cobalt and Ion provide blue/cyan alternatives. They are brand identities, not success or information indicators. The information status uses an independent neutral slate pair to avoid inheriting a product’s primary brand color.

## Product palettes

<!-- generated:palettes -->

| Identity | Seed | Companion | Glow |
|---|---|---|---|
| Prism | `#7338EF` | `#EF48C6` | `#52BDF3` |
| Fuchsia | `#C01993` | `#7C4DFF` | `#FF96DA` |
| Cobalt | `#2758E8` | `#6D47F2` | `#48C6F0` |
| Ion | `#007E97` | `#3D45E5` | `#36DCD1` |
| Amethyst | `#8430C6` | `#CE49B2` | `#9198FF` |
| Harbor | `#4669B2` | `#8970B5` | `#72C4DF` |
<!-- /generated:palettes -->

The seed is not automatically a text color. The canonical [token JSON](../tokens/prismata.json) defines paired light/dark values. The bold palette entries are authored sRGB mixtures; they do not use or claim conformity to Material’s tonal generator. Harbor retains mapped values from the original generated palette.

## Token layers

| Layer | Examples | Rule |
|---|---|---|
| Expressive | `decorative`, `companion`, `glow`, atmosphere stops | Decorative fields and artwork; never assumed to be text-safe |
| Semantic | `surface`, `text`, `primary`, `onPrimary`, `primarySoft`, `onPrimarySoft`, `secondary`, `onSecondary`, `secondarySoft`, `onSecondarySoft` | Use as matched foreground/background pairs |
| Functional | `success`, `attention`, `danger`, `info` ink/surface pairs | Independent of brand palette and mode-aware |
| Component/material | Resin fill, Stone backing, edge, shadows, radii | Derived from the chosen palette and settings |

### The secondary colour (3.1)

Each palette defines two action pairs:
- `primary` with `onPrimary`, and `primarySoft` with `onPrimarySoft` for the
  container form;
- from Prismata 3.1, `secondary` with `onSecondary`, and `secondarySoft` with
  `onSecondarySoft`.

The resolver publishes them as `--pr-secondary`, `--pr-on-secondary`,
`--pr-secondary-soft` and `--pr-on-secondary-soft`.

**Where it comes from.** The secondary pair is the palette's companion given
tested tones. Promoting the companion as it stands was never possible: as a solid
reading fill it failed the 4.5 floor in a third of the palette-and-mode
combinations. Prism dark, for example, measured 3.27 against white and 3.00
against the text ink. So the companion is not used directly:
- Each pair is fitted to the palette's own approved canvas, surface and
  surfaceAlt by the function the palette generator uses (`actionRoles` in
  `core/palette`). `tools/derive-secondary.cjs` writes the result into the token
  source.
- The fill moves only as far as its ink needs; no ground moves.
- Its chroma is capped at the primary's in the same mode. So the secondary keeps
  the companion's hue but is never more saturated, and never louder, than the
  primary. Without the cap, Prism dark's secondary was a full-chroma pink beside
  a pastel violet primary. Generated palettes follow the same rule.
- The same floors as the primary pair apply: 4.5:1 for each ink on its fill, and
  3:1 for the fill against the surface.
- A contract test holds every authored palette to the derivation.
- That test also requires each secondary fill to sit at least 0.08 from the
  primary in OKLab, so it is never a second primary under another name.

**How to use it.** Secondary marks an action of the same kind as the primary and
lower rank. Typical uses are "Save draft" beside "Publish", or a second
destination in an empty state.
- A view still has one primary action.
- `.secondary` is not a way to colour a second equal action, or to brand a
  control decoratively.
- Emphasis is still opt-in. A plain `.pr-button` stays the neutral Resin control,
  and most buttons should be that.

**The soft forms sit close together in some palettes.** A soft container is low
in chroma, so two hues near each other converge there. Cobalt light's
`secondarySoft` is 0.014 from its `primarySoft` in OKLab. Distinguish secondary
with its fill or with its label, never with the soft tone alone.

**History.** A `.secondary` button existed until 22 September 2026 and was
withdrawn because no palette defined the colour it was named after. Meridian
restored it on 28 November 2026, once the tones above existed and were tested
(see `proposals/2026-11-28-prismata-3-1-review.md`, ruling 3).

**A hand-made palette object** passed to the resolver may lack the four roles.
`.secondary` then has no fill to paint: the pad falls back to transparent and
the label to the inherited ink, so the control reads like `.quiet`. Palettes from
`generatePalette` always carry the four roles.

### The chart series scale, which is not that

Charts need several colours at once and a palette gives one. Prismata 2.1.0
therefore publishes a **series scale**: six categorical colours per palette per
mode, as `--pr-chart-series-1` through `--pr-chart-series-6`, alongside
`--pr-chart-axis` and `--pr-chart-grid`.

The series scale is not the secondary colour. A series colour is for data marks
only: a bar, a line, a segment, a cell. It is never ink, an action fill, a
surface or a state. It has no tested foreground, because nothing is ever set on
top of it. The companion lacks that property and cannot be given it by renaming.

They are derived in `tools/build-tokens.cjs` and not picked by hand, because
what has to be true of seventy-two colours is a measurement. Take the palette's
seed hue, turn half a step off it, step six times around the hue circle, and draw
all six at one OKLab lightness (0.55 light, 0.72 dark) and one chroma (0.18).
Then:

- Every one clears 3:1 against both the surface and the canvas of its mode. A
  data mark is a graphical object carrying information, so WCAG 1.4.11 applies.
  Where a hue cannot reach the floor at the stated lightness, its lightness moves
  until it does: the floor takes priority over the family resemblance.
- No two in a scale are closer than 0.10 in OKLab. Segments and stacked bars
  are adjacent to each other as well as to the ground.
- All six share one lightness: a categorical scale must not imply an order, and
  a ramp does.
- The ring is centred on the palette hue and does not start from it. A slot on
  the seed hue at these lightnesses is the palette's action colour, and people
  try to press a data mark that has the colour of every button on the page.

All four are asserted in `tests/core-contracts.cjs` for all twelve
palette-and-mode combinations.

Beside the series scale, Prismata 2.1.0 publishes an **intensity ramp**:
`--pr-chart-heat-1` through `--pr-chart-heat-5`, for a heatmap cell or a calendar
day, each with its own ink as `--pr-chart-on-heat-N`. A cell is a ground and not
a mark, because the value is written on it, so the floor that applies is the text
one, 4.5:1, and it applies to every step. The ink changes partway along the ramp
in some palettes, as a ramp spanning light to dark has to. The construction
guarantees that no step falls in the gap where neither of a mode's inks reaches
the floor. It is a search and not a constant because of Harbor: its body ink is a
soft grey rather than a near-black, and a ramp built for the other five would be
unreadable in Harbor.

Hue separation runs out at six, and a chart may have more series. **A seventh
series repeats the first colour and must differ by another channel**: a dash
pattern, a fill pattern, a marker shape. The rule applies at every count, not
only from the seventh series: colour is never the sole carrier of a series,
because six hues at sixty degrees do not survive dichromatic vision. Two of the
six also sit near the danger and success hues; they carry no such meaning, and a
chart that needs to say "bad" says it in words.

CSS variables use the `--pr-` namespace and kebab-case names. Source JSON uses camelCase keys and the explicit `Prismata token schema v1`; it is not advertised as a Design Tokens Community Group interchange schema.

## Functional meanings

| Meaning | Light ink / surface | Dark ink / surface | Required visible cue |
|---|---|---|---|
| Success | `#175D38` / `#E5F4EA` | `#9BE2B3` / `#173525` | Check plus context-specific wording |
| Attention | `#714B00` / `#FFF0CD` | `#FFDA8A` / `#3D2D0E` | Triangle plus issue/action wording |
| Danger | `#941D36` / `#FFE8EC` | `#FFB2C0` / `#481C29` | Exclamation plus explicit consequence |
| Information | `#334155` / `#E8EDF4` | `#D2DCEC` / `#263244` | Information symbol plus explanation |

Use context-specific phrases rather than “red item” or “green action.” Keep errors near the affected input and programmatically associated with it. Never reuse danger styling as ordinary brand decoration inside a status-heavy task.

## Atmosphere and contrast

Color atmosphere ranges from 15% to 90%, with a recommended default of 90%. This value controls a bounded decorative contribution to the opaque foundation; it is not whole-page opacity or text opacity. Frost base tint ranges from 35% to 85%, with a recommended default of 35%, with Frost receiving ten additional percentage points, capped at 94%. Resin is independent of that control and renders at a fixed 20% fill opacity. Stone, a separate 55% light / 60% dark fill with a 1.95px feather, protects Resin labels without turning the inner plane nearly opaque. Its safety depends on the supporting glass tint and optical sheen; test the full composite, not the veil alone. These are independent design choices, not copied vendor compositor constants.

Contrast calculations use sRGB relative luminance. Normal text pairs target at least 4.5:1; essential non-text identification targets at least 3:1 where applicable. The live table checks defined solid pairs. Transparent composites require additional verification against supported backdrop extremes. A high body-text ratio does not certify all UI states.

## Adding a company or product palette

Add a complete entry under `palettes` in the canonical JSON, including both modes. Use brand seeds for identity, then define readable semantic pairs, independent functional states and tested gradients. Run the token validation and inspect full tasks, not just swatches. Do not modify the immutable source copies in `reference/` to disguise a new palette as approved.

The playground's controls offer the curated presets. Arbitrary brand colours go through the generator below, which does the paired-token generation and composite validation an unrestricted picker would need.

## Generated palettes (3.1)

The six palettes above are authored. A product can also bring its own brand:
`generatePalette({ seed, companion?, glow?, tint? })` from
`@prismata/core/core/palette` returns a complete palette in the same shape, for
both modes, and the resolver and every platform library accept it wherever a
palette name is accepted.

**Contrast is a property of the generator, not a review step.** Each role is
chosen in OKLCH: hue and chroma carry the brand, and lightness is searched until
the role's pair clears its floor. Text clears 7:1 on every ground and 4.5:1 on
the Haze reading fill composited over black and white; muted text, action inks
and chart inks clear 4.5:1; outlines, action fills and chart series clear 3:1
against every ground. `checkPalette` reports every pair, and the generator throws
rather than return a palette that fails one. The same checks pass for all six
authored palettes, and the contract tests generate 400 palettes from random
brands on every run.

**When a brand cannot be legible, legibility wins.** A yellow light enough to
stay yellow cannot carry an action against a light ground, so the action fill
darkens towards olive while the brand's own yellow stays in `decorative` and
the atmosphere, which carry no text. A grey brand has no hue, so its grounds are
neutral whatever `tint` asks for.

**A generated palette has a secondary action pair:** `secondary`, `onSecondary`,
`secondarySoft` and `onSecondarySoft`, from the companion. The authored palettes
carry one too, derived by the same function against their own grounds (see "The
secondary colour").

`tint` (0 to 1, default 0.35) sets how far the canvas and surfaces lean towards
the brand: 0 is Prismata's neutral white and charcoal, 1 a clearly coloured
paper. Status colours are never generated; they are the same under every
palette, generated or authored.

## Status

**Status colours are independent of brand palettes and are never redefined by them.**

The four statuses are `success`, `attention`, `danger` and `info`, set with a
`data-status` attribute. Each carries an icon as well as a colour.

Prismata ships six product palettes. Every one of them changes the primary, the companion,
the decorative and the glow. None of them changes what success, warning, error or
information look like.

The reason is that a status colour is a shared vocabulary. If error is red in one
Meridian product and magenta in another because magenta suited the palette, then red
stops meaning error and the user has to re-learn a safety signal per product. Brand
identity is expressed in the primary, and status colours are not used to express it.

<div class="feedback-grid">
<span class="pr-status" data-status="success"><span aria-hidden="true"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="../assets/icons.svg#check"/></svg></span>Ready</span>
<span class="pr-status" data-status="attention"><span aria-hidden="true"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="../assets/icons.svg#attention"/></svg></span>Needs review</span>
<span class="pr-status" data-status="danger"><span aria-hidden="true"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="../assets/icons.svg#alert"/></svg></span>Failed</span>
<span class="pr-status" data-status="info"><span aria-hidden="true"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="../assets/icons.svg#info"/></svg></span>Scheduled</span>
</div>

These render identically under all six palettes. Switch palettes in the
[Playground](../playground.html) to see that they do not change.

Status colours still respond to mode, because a red that is legible on a light canvas
is not the same red that is legible on a dark one. The pair is derived from the status
token and never from the active palette.

Status is never the only signal. Each status carries an icon and a text message; see
[colour is never the only signal](accessibility.html#colour-is-never-the-only-signal).

### What may and may not be re-pointed

| Token | Re-pointable by a product palette? |
| --- | --- |
| `semantic.material.primary` and its companions | Yes. This is what a palette is |
| `primitive.palette.*` seeds | Yes, by adding a palette |
| `semantic.feedback.*` | **No** |
| `component.focus.*` | No. Focus follows the primary automatically |

A product that needs a status colour changed has a semantics problem, which theming
does not solve. The answer is a new semantic token. An existing one is never redefined.
