# 6. Colour atmosphere below 100

**Confirmed** (R-52, "1D, 2A, 3A, 4A, 5A, 6A"; plan approved R-54, "1A"; 6 December 2026).
The baseline is drawn at 100, the highest colour atmosphere (9A). Developers set the colour
atmosphere per app, in every library; this section is the rule for every level below 100. It
goes upstream to core with the move into core (B-14, R-28), not before.

Where it is drawn: `02 Guides`, page **Colour atmosphere**. Every palette at 100, 50 and 15,
light and dark, with the rule beside it; Prism at 15, 30, 50, 75 and 100; a dialog over Sky at
each level for every palette in dark. Every other page stays at 100.

## The setting

| | Prismata | Core today (3.2.2) |
|---|---|---|
| Range | 15 to 100 | 15% to 90% (`--pr-atmosphere`) |
| Default | 100 | 90% |
| The drawing | 100 | (90%) |

Core's 90 is named 100 (3A, a departure from core's numbers). Core's value is the level × 0.9,
so 50 is core's 45% and 15 is core's 13.5%.

## Four kinds of colour role

| Kind | Roles | At level L (t = L / 100) |
|---|---|---|
| Backdrop | `atmosphere-one`, `atmosphere-two`, `atmosphere-glow` (Plastic's glows, and the Sky overlay in the Mirage family, painted from them) | alpha × t; the colour is unchanged (as core) |
| Light | `decorative`, `companion`, `glow`, `control-color`, `control-light` | alpha and OKLab L kept; OKLab a and b × max(t, ½) |
| Shade | `shadow-contact`, and every layer of every elevation level **but focus** | as light |
| Fixed | every other role (text and inks, primary, `primary-soft` the selected tint, signals, focus and the focus elevation, outline and edge, charts, material fills, `rim` and R-53's dialog rim) | unchanged at every level |

The list of roles in each kind is the record's `colourAtmosphere.kinds` (`record/seed.json`).
Read it from there. Don't copy it.

## The formula, in OKLab

Scaling OKLab a and b by one factor is the same as scaling OKLCH chroma with L and hue kept. So
in CSS (relative colour syntax):

```css
:root {
  --pr-atmosphere-level: 1;                     /* 0.15 to 1; the app sets it */
  --pr-atmosphere-hue: max(var(--pr-atmosphere-level), 0.5);
}
/* backdrop: alpha × level */
--pr-atmosphere-one-now: rgb(from var(--pr-atmosphere-one) r g b / calc(alpha * var(--pr-atmosphere-level)));
/* light and shade: chroma × max(level, ½), lightness, hue and alpha kept */
--pr-decorative-now: oklch(from var(--pr-decorative) l calc(c * var(--pr-atmosphere-hue)) h / alpha);
```

Mixes are made from the derived role. A layer the code mixes from a light or shade role, such as
`decorative` 25% toward white (Resin's dark inner light, R-44) or `decorative` 80% toward black
(the dipped and pressed shade), mixes the **derived** `decorative`. So the mix follows the rule
without a rule of its own. Mixes of a fixed role (`canvas` 70% toward black, the dark shade of
R-29 and R-34) stay as they are.

### Worked example: Prism, dark

| Role | 100 | 50 | 15 |
|---|---|---|---|
| `decorative` | `#8D54FA` (OKLCH 0.600 0.233 294.0) | `#8471BF` (0.599 0.117 293.8) | `#8471BF`, the floor (½) |
| `atmosphere-one` | `#8D54FA` at 0.261 | at 0.131 | at 0.039 |
| `shadow-contact` | `#461A5B` at 0.5 | `#3C2947` at 0.5 | `#3C2947` at 0.5 |
| Resin's dark inner light (`decorative` 25% toward white) | `#AA7FFB` | `#A395CF` | `#A395CF` |
| `primary` (fixed) | `#B8A5F9` | `#B8A5F9` | `#B8A5F9` |

At 100 the formula returns the record, value for value, in every palette. Between 50 and 15 the
light and shade no longer change; only Plastic's glows go on fading.

## What it does, measured

From `record/measurements/2026-12-06-colour-atmosphere-levels.json` (all eight palettes, 100, 50
and 15, light and dark; `tools/measure-atmosphere-levels.mjs`):

- **The edge keeps its depth.** The dark pressed edge keeps 86% (Cobalt) to 92% (Graphite, Fog)
  of its depth at 15. Hover's lift holds or grows a little.
- **Dark shade stays a shade.** The shade under a resting button is darker than the ground
  beside it at every level (−7.6 to −2.1 L*). It gets closer to the ground as the glows fade.
- **The lit side keeps the palette's colour.** At 15 it keeps half its hue (Prism's hover ring:
  OKLCH C 0.190 at 100, 0.097 at 50 and 15).
- **Text gains.** Over the faded ground, text and quiet text are higher than at 100 in every
  palette. The lowest is Harbor's quiet text in light, 6.37:1 at 100 and 7.28:1 at 50.
- **R-53's rim holds.** The dialog rim over Sky in dark is 3.30 to 3.94:1 at every level.

## Departures from core

1. Core's 90 is named 100 (3A).
2. Below 50, the light and shade on the controls lose hue, down to half (1D, 2A). Core fades
   Plastic only.
3. Core's lowest level, 15, is kept (4A). This is not a departure; it's listed so it gets checked.

## One difference, named

The record keeps R-29 and R-34's dark shade (`canvas` 70% toward black) **resolved** in the
elevation levels, and the rule drains every elevation layer but focus. So the drawn elevation
shade loses its trace of hue, while the same recipe mixed in code from `canvas` (fixed) keeps
it. The two are at most 2 of 255 apart, on the darkest colours in the system.
`tools/check-atmosphere.mjs` accepts either. A library that computes the shade from `canvas` in
code may leave it as it is. (Claude's call, override any.)

## Proving it

- `tools/check-atmosphere.mjs` (run by `tools/check.mjs`) holds the rule:
  - at 100 every palette is the record;
  - the builder drew the formula's palettes;
  - every colour of every cell below 100 is what the rule makes of the same colour at 100;
  - fixed roles never move;
  - nothing goes under the floor;
  - the dark pressed edge keeps 85% at 15;
  - every palette has a dialog over Sky at every level (the rim check reads it);
  - text never falls under its value at 100.
- `tools/plant-atmosphere.mjs` plants a fault for each check. All twelve are caught.
- A library proves the same by rendering its button and Plastic ground at 100, 50 and 15 and
  comparing the resolved colours with `tools/atmosphere.mjs`'s `derive()` for its palette.
