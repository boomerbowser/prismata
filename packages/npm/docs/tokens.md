# Tokens

Every value Prismata ships, from `packages/npm/tokens/prismata.tokens.json`, a W3C Design
Tokens (DTCG) file. It is generated from `baseline/record/values.json` in Prismata's
repository, the one place a value is edited. This page is written by
`tools/build-reference.cjs`, and the next build overwrites any edit made here by hand.

## How the three tiers work

Prismata resolves a value through three tiers, and the direction is one way only:
a component reads a semantic token, a semantic token reads a primitive, and nothing
reads upward. A palette swap is therefore a change to one tier, with no search
across the codebase.

```
component.action.radius  →  semantic.shape.pill  →  primitive.distance.full
```

**A component that reads a primitive directly is a bug.** It works, and it opts that
component out of every theme, mode and palette change made at the semantic tier.
`tools/validate-tokens.cjs` checks the direction of every reference.

## Primitive tokens

Raw values. A component never references a primitive directly: a primitive is what a semantic token points at, so the meaning can be re-pointed without editing every use site.

634 tokens.

### Primitive · palette

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `primitive.palette.prism.seed` | color | `#7C4FD8` | None |
| `primitive.palette.prism.companion` | color | `#A839DE` | None |
| `primitive.palette.prism.glow` | color | `#76C9F6` | None |
| `primitive.palette.prism.light.canvas` | color | `#F8F6FF` | Foundation behind every surface |
| `primitive.palette.prism.light.surface` | color | `#FEFEFF` | Opaque reading surface |
| `primitive.palette.prism.light.surfaceAlt` | color | `#F0ECFE` | Secondary reading surface |
| `primitive.palette.prism.light.text` | color | `#1C152F` | Body ink |
| `primitive.palette.prism.light.muted` | color | `#4B3D71` | Supporting ink |
| `primitive.palette.prism.light.primary` | color | `#7C4FD8` | Action colour |
| `primitive.palette.prism.light.onPrimary` | color | `#FFFFFF` | Ink on the action colour |
| `primitive.palette.prism.light.primarySoft` | color | `#D6CEF8` | Selected or authored container |
| `primitive.palette.prism.light.onPrimarySoft` | color | `#341767` | Ink on the soft container |
| `primitive.palette.prism.light.secondary` | color | `#955EB5` | Second action colour |
| `primitive.palette.prism.light.onSecondary` | color | `#FFFFFF` | Ink on the second action colour |
| `primitive.palette.prism.light.secondarySoft` | color | `#F1E6F9` | Second soft container |
| `primitive.palette.prism.light.onSecondarySoft` | color | `#430E5B` | Ink on the second soft container |
| `primitive.palette.prism.light.outline` | color | `#6F5FA0` | Functional boundary |
| `primitive.palette.prism.light.decorative` | color | `#884BF6` | Atmosphere and decorative light |
| `primitive.palette.prism.light.companion` | color | `#A839DE` | Paired atmosphere colour |
| `primitive.palette.prism.light.glow` | color | `#76C9F6` | Highlight light |
| `primitive.palette.prism.light.chartSeries1` | color | `#A243AB` | Chart series 1 |
| `primitive.palette.prism.light.chartSeries2` | color | `#C5353A` | Chart series 2 |
| `primitive.palette.prism.light.chartSeries3` | color | `#906B00` | Chart series 3 |
| `primitive.palette.prism.light.chartSeries4` | color | `#008A1A` | Chart series 4 |
| `primitive.palette.prism.light.chartSeries5` | color | `#00818B` | Chart series 5 |
| `primitive.palette.prism.light.chartSeries6` | color | `#3969D9` | Chart series 6 |
| `primitive.palette.prism.light.chartHeat1` | color | `rgba(162, 67, 171, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.prism.light.chartOnHeat1` | color | `#000000` | Ink on intensity step 1 |
| `primitive.palette.prism.light.chartHeat2` | color | `rgba(162, 67, 171, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.prism.light.chartOnHeat2` | color | `#000000` | Ink on intensity step 2 |
| `primitive.palette.prism.light.chartHeat3` | color | `rgba(162, 67, 171, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.prism.light.chartOnHeat3` | color | `#000000` | Ink on intensity step 3 |
| `primitive.palette.prism.light.chartHeat4` | color | `rgba(162, 67, 171, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.prism.light.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.prism.light.chartHeat5` | color | `rgba(162, 67, 171, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.prism.light.chartOnHeat5` | color | `#FFFFFF` | Ink on intensity step 5 |
| `primitive.palette.prism.light.chartAxis` | color | `#6F5FA0` | Chart axis rule |
| `primitive.palette.prism.light.chartGrid` | color | `rgba(28, 21, 47, 0.12)` | Chart gridline |
| `primitive.palette.prism.dark.canvas` | color | `#100C1D` | Foundation behind every surface |
| `primitive.palette.prism.dark.surface` | color | `#1A1629` | Opaque reading surface |
| `primitive.palette.prism.dark.surfaceAlt` | color | `#29223E` | Secondary reading surface |
| `primitive.palette.prism.dark.text` | color | `#F4F2FC` | Body ink |
| `primitive.palette.prism.dark.muted` | color | `#CCC5E9` | Supporting ink |
| `primitive.palette.prism.dark.primary` | color | `#B8A5F9` | Action colour |
| `primitive.palette.prism.dark.onPrimary` | color | `#130E21` | Ink on the action colour |
| `primitive.palette.prism.dark.primarySoft` | color | `#32205A` | Selected or authored container |
| `primitive.palette.prism.dark.onPrimarySoft` | color | `#DFD8FF` | Ink on the soft container |
| `primitive.palette.prism.dark.secondary` | color | `#B078D1` | Second action colour |
| `primitive.palette.prism.dark.onSecondary` | color | `#170C1E` | Ink on the second action colour |
| `primitive.palette.prism.dark.secondarySoft` | color | `#4B2F5B` | Second soft container |
| `primitive.palette.prism.dark.onSecondarySoft` | color | `#ECD3FC` | Ink on the second soft container |
| `primitive.palette.prism.dark.outline` | color | `#9B8EC8` | Functional boundary |
| `primitive.palette.prism.dark.decorative` | color | `#8D54FA` | Atmosphere and decorative light |
| `primitive.palette.prism.dark.companion` | color | `#AF41E4` | Paired atmosphere colour |
| `primitive.palette.prism.dark.glow` | color | `#76C9F6` | Highlight light |
| `primitive.palette.prism.dark.chartSeries1` | color | `#DA78E3` | Chart series 1 |
| `primitive.palette.prism.dark.chartSeries2` | color | `#FF716D` | Chart series 2 |
| `primitive.palette.prism.dark.chartSeries3` | color | `#D09B00` | Chart series 3 |
| `primitive.palette.prism.dark.chartSeries4` | color | `#50C054` | Chart series 4 |
| `primitive.palette.prism.dark.chartSeries5` | color | `#00BAC8` | Chart series 5 |
| `primitive.palette.prism.dark.chartSeries6` | color | `#76A2FF` | Chart series 6 |
| `primitive.palette.prism.dark.chartHeat1` | color | `rgba(218, 120, 227, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.prism.dark.chartOnHeat1` | color | `#FFFFFF` | Ink on intensity step 1 |
| `primitive.palette.prism.dark.chartHeat2` | color | `rgba(218, 120, 227, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.prism.dark.chartOnHeat2` | color | `#FFFFFF` | Ink on intensity step 2 |
| `primitive.palette.prism.dark.chartHeat3` | color | `rgba(218, 120, 227, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.prism.dark.chartOnHeat3` | color | `#FFFFFF` | Ink on intensity step 3 |
| `primitive.palette.prism.dark.chartHeat4` | color | `rgba(218, 120, 227, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.prism.dark.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.prism.dark.chartHeat5` | color | `rgba(218, 120, 227, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.prism.dark.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.prism.dark.chartAxis` | color | `#9B8EC8` | Chart axis rule |
| `primitive.palette.prism.dark.chartGrid` | color | `rgba(244, 242, 252, 0.16)` | Chart gridline |
| `primitive.palette.fuchsia.seed` | color | `#C22879` | None |
| `primitive.palette.fuchsia.companion` | color | `#C91FAE` | None |
| `primitive.palette.fuchsia.glow` | color | `#C1B2F6` | None |
| `primitive.palette.fuchsia.light.canvas` | color | `#FFF4F8` | Foundation behind every surface |
| `primitive.palette.fuchsia.light.surface` | color | `#FFFEFE` | Opaque reading surface |
| `primitive.palette.fuchsia.light.surfaceAlt` | color | `#FDE9F0` | Secondary reading surface |
| `primitive.palette.fuchsia.light.text` | color | `#2C101C` | Body ink |
| `primitive.palette.fuchsia.light.muted` | color | `#6A324B` | Supporting ink |
| `primitive.palette.fuchsia.light.primary` | color | `#C22879` | Action colour |
| `primitive.palette.fuchsia.light.onPrimary` | color | `#FFFFFF` | Ink on the action colour |
| `primitive.palette.fuchsia.light.primarySoft` | color | `#F8C3D7` | Selected or authored container |
| `primitive.palette.fuchsia.light.onPrimarySoft` | color | `#580032` | Ink on the soft container |
| `primitive.palette.fuchsia.light.secondary` | color | `#AC5699` | Second action colour |
| `primitive.palette.fuchsia.light.onSecondary` | color | `#FFFFFF` | Ink on the second action colour |
| `primitive.palette.fuchsia.light.secondarySoft` | color | `#F8E4F3` | Second soft container |
| `primitive.palette.fuchsia.light.onSecondarySoft` | color | `#520246` | Ink on the second soft container |
| `primitive.palette.fuchsia.light.outline` | color | `#985270` | Functional boundary |
| `primitive.palette.fuchsia.light.decorative` | color | `#D61883` | Atmosphere and decorative light |
| `primitive.palette.fuchsia.light.companion` | color | `#C91FAE` | Paired atmosphere colour |
| `primitive.palette.fuchsia.light.glow` | color | `#C1B2F6` | Highlight light |
| `primitive.palette.fuchsia.light.chartSeries1` | color | `#C5353A` | Chart series 1 |
| `primitive.palette.fuchsia.light.chartSeries2` | color | `#906B00` | Chart series 2 |
| `primitive.palette.fuchsia.light.chartSeries3` | color | `#008A1A` | Chart series 3 |
| `primitive.palette.fuchsia.light.chartSeries4` | color | `#00818B` | Chart series 4 |
| `primitive.palette.fuchsia.light.chartSeries5` | color | `#3969D9` | Chart series 5 |
| `primitive.palette.fuchsia.light.chartSeries6` | color | `#A243AB` | Chart series 6 |
| `primitive.palette.fuchsia.light.chartHeat1` | color | `rgba(197, 53, 58, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.fuchsia.light.chartOnHeat1` | color | `#000000` | Ink on intensity step 1 |
| `primitive.palette.fuchsia.light.chartHeat2` | color | `rgba(197, 53, 58, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.fuchsia.light.chartOnHeat2` | color | `#000000` | Ink on intensity step 2 |
| `primitive.palette.fuchsia.light.chartHeat3` | color | `rgba(197, 53, 58, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.fuchsia.light.chartOnHeat3` | color | `#000000` | Ink on intensity step 3 |
| `primitive.palette.fuchsia.light.chartHeat4` | color | `rgba(197, 53, 58, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.fuchsia.light.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.fuchsia.light.chartHeat5` | color | `rgba(197, 53, 58, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.fuchsia.light.chartOnHeat5` | color | `#FFFFFF` | Ink on intensity step 5 |
| `primitive.palette.fuchsia.light.chartAxis` | color | `#985270` | Chart axis rule |
| `primitive.palette.fuchsia.light.chartGrid` | color | `rgba(44, 16, 28, 0.12)` | Chart gridline |
| `primitive.palette.fuchsia.dark.canvas` | color | `#1B0910` | Foundation behind every surface |
| `primitive.palette.fuchsia.dark.surface` | color | `#27121B` | Opaque reading surface |
| `primitive.palette.fuchsia.dark.surfaceAlt` | color | `#3A1D29` | Secondary reading surface |
| `primitive.palette.fuchsia.dark.text` | color | `#FCF0F4` | Body ink |
| `primitive.palette.fuchsia.dark.muted` | color | `#E6BECD` | Supporting ink |
| `primitive.palette.fuchsia.dark.primary` | color | `#F98CBA` | Action colour |
| `primitive.palette.fuchsia.dark.onPrimary` | color | `#1F0913` | Ink on the action colour |
| `primitive.palette.fuchsia.dark.primarySoft` | color | `#511131` | Selected or authored container |
| `primitive.palette.fuchsia.dark.onPrimarySoft` | color | `#FFCFE1` | Ink on the soft container |
| `primitive.palette.fuchsia.dark.secondary` | color | `#C870B4` | Second action colour |
| `primitive.palette.fuchsia.dark.onSecondary` | color | `#1C0A18` | Ink on the second action colour |
| `primitive.palette.fuchsia.dark.secondarySoft` | color | `#572B4D` | Second soft container |
| `primitive.palette.fuchsia.dark.onSecondarySoft` | color | `#F9D0ED` | Ink on the second soft container |
| `primitive.palette.fuchsia.dark.outline` | color | `#C2829C` | Functional boundary |
| `primitive.palette.fuchsia.dark.decorative` | color | `#E01A8A` | Atmosphere and decorative light |
| `primitive.palette.fuchsia.dark.companion` | color | `#D029B5` | Paired atmosphere colour |
| `primitive.palette.fuchsia.dark.glow` | color | `#C1B2F6` | Highlight light |
| `primitive.palette.fuchsia.dark.chartSeries1` | color | `#FF716D` | Chart series 1 |
| `primitive.palette.fuchsia.dark.chartSeries2` | color | `#D09B00` | Chart series 2 |
| `primitive.palette.fuchsia.dark.chartSeries3` | color | `#50C054` | Chart series 3 |
| `primitive.palette.fuchsia.dark.chartSeries4` | color | `#00BAC8` | Chart series 4 |
| `primitive.palette.fuchsia.dark.chartSeries5` | color | `#76A2FF` | Chart series 5 |
| `primitive.palette.fuchsia.dark.chartSeries6` | color | `#DA78E3` | Chart series 6 |
| `primitive.palette.fuchsia.dark.chartHeat1` | color | `rgba(255, 113, 109, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.fuchsia.dark.chartOnHeat1` | color | `#FFFFFF` | Ink on intensity step 1 |
| `primitive.palette.fuchsia.dark.chartHeat2` | color | `rgba(255, 113, 109, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.fuchsia.dark.chartOnHeat2` | color | `#FFFFFF` | Ink on intensity step 2 |
| `primitive.palette.fuchsia.dark.chartHeat3` | color | `rgba(255, 113, 109, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.fuchsia.dark.chartOnHeat3` | color | `#FFFFFF` | Ink on intensity step 3 |
| `primitive.palette.fuchsia.dark.chartHeat4` | color | `rgba(255, 113, 109, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.fuchsia.dark.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.fuchsia.dark.chartHeat5` | color | `rgba(255, 113, 109, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.fuchsia.dark.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.fuchsia.dark.chartAxis` | color | `#C2829C` | Chart axis rule |
| `primitive.palette.fuchsia.dark.chartGrid` | color | `rgba(252, 240, 244, 0.16)` | Chart gridline |
| `primitive.palette.ember.seed` | color | `#AA5915` | None |
| `primitive.palette.ember.companion` | color | `#CA4C10` | None |
| `primitive.palette.ember.glow` | color | `#F79FC3` | None |
| `primitive.palette.ember.light.canvas` | color | `#FFF5EF` | Foundation behind every surface |
| `primitive.palette.ember.light.surface` | color | `#FFFEFD` | Opaque reading surface |
| `primitive.palette.ember.light.surfaceAlt` | color | `#FDEBE0` | Secondary reading surface |
| `primitive.palette.ember.light.text` | color | `#2C1302` | Body ink |
| `primitive.palette.ember.light.muted` | color | `#6A3914` | Supporting ink |
| `primitive.palette.ember.light.primary` | color | `#AA5915` | Action colour |
| `primitive.palette.ember.light.onPrimary` | color | `#FFFFFF` | Ink on the action colour |
| `primitive.palette.ember.light.primarySoft` | color | `#F8C9AC` | Selected or authored container |
| `primitive.palette.ember.light.onPrimarySoft` | color | `#4A2100` | Ink on the soft container |
| `primitive.palette.ember.light.secondary` | color | `#B85A35` | Second action colour |
| `primitive.palette.ember.light.onSecondary` | color | `#FFFFFF` | Ink on the second action colour |
| `primitive.palette.ember.light.secondarySoft` | color | `#F9E7E0` | Second soft container |
| `primitive.palette.ember.light.onSecondarySoft` | color | `#521800` | Ink on the second soft container |
| `primitive.palette.ember.light.outline` | color | `#985A2E` | Functional boundary |
| `primitive.palette.ember.light.decorative` | color | `#B85F0F` | Atmosphere and decorative light |
| `primitive.palette.ember.light.companion` | color | `#CA4C10` | Paired atmosphere colour |
| `primitive.palette.ember.light.glow` | color | `#F79FC3` | Highlight light |
| `primitive.palette.ember.light.chartSeries1` | color | `#906B00` | Chart series 1 |
| `primitive.palette.ember.light.chartSeries2` | color | `#008A1A` | Chart series 2 |
| `primitive.palette.ember.light.chartSeries3` | color | `#00818B` | Chart series 3 |
| `primitive.palette.ember.light.chartSeries4` | color | `#3969D9` | Chart series 4 |
| `primitive.palette.ember.light.chartSeries5` | color | `#A243AB` | Chart series 5 |
| `primitive.palette.ember.light.chartSeries6` | color | `#C5353A` | Chart series 6 |
| `primitive.palette.ember.light.chartHeat1` | color | `rgba(144, 107, 0, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.ember.light.chartOnHeat1` | color | `#000000` | Ink on intensity step 1 |
| `primitive.palette.ember.light.chartHeat2` | color | `rgba(144, 107, 0, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.ember.light.chartOnHeat2` | color | `#000000` | Ink on intensity step 2 |
| `primitive.palette.ember.light.chartHeat3` | color | `rgba(144, 107, 0, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.ember.light.chartOnHeat3` | color | `#000000` | Ink on intensity step 3 |
| `primitive.palette.ember.light.chartHeat4` | color | `rgba(144, 107, 0, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.ember.light.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.ember.light.chartHeat5` | color | `rgba(144, 107, 0, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.ember.light.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.ember.light.chartAxis` | color | `#985A2E` | Chart axis rule |
| `primitive.palette.ember.light.chartGrid` | color | `rgba(44, 19, 2, 0.12)` | Chart gridline |
| `primitive.palette.ember.dark.canvas` | color | `#1B0B02` | Foundation behind every surface |
| `primitive.palette.ember.dark.surface` | color | `#271407` | Opaque reading surface |
| `primitive.palette.ember.dark.surfaceAlt` | color | `#3A200E` | Secondary reading surface |
| `primitive.palette.ember.dark.text` | color | `#FBF1EB` | Body ink |
| `primitive.palette.ember.dark.muted` | color | `#E5C2AD` | Supporting ink |
| `primitive.palette.ember.dark.primary` | color | `#F99956` | Action colour |
| `primitive.palette.ember.dark.onPrimary` | color | `#1F0C02` | Ink on the action colour |
| `primitive.palette.ember.dark.primarySoft` | color | `#45240B` | Selected or authored container |
| `primitive.palette.ember.dark.onPrimarySoft` | color | `#FFD4B9` | Ink on the soft container |
| `primitive.palette.ember.dark.secondary` | color | `#D17654` | Second action colour |
| `primitive.palette.ember.dark.onSecondary` | color | `#200B04` | Ink on the second action colour |
| `primitive.palette.ember.dark.secondarySoft` | color | `#5C2F1E` | Second soft container |
| `primitive.palette.ember.dark.onSecondarySoft` | color | `#FFD3C3` | Ink on the second soft container |
| `primitive.palette.ember.dark.outline` | color | `#C28A65` | Functional boundary |
| `primitive.palette.ember.dark.decorative` | color | `#C06310` | Atmosphere and decorative light |
| `primitive.palette.ember.dark.companion` | color | `#D35011` | Paired atmosphere colour |
| `primitive.palette.ember.dark.glow` | color | `#F79FC3` | Highlight light |
| `primitive.palette.ember.dark.chartSeries1` | color | `#D09B00` | Chart series 1 |
| `primitive.palette.ember.dark.chartSeries2` | color | `#50C054` | Chart series 2 |
| `primitive.palette.ember.dark.chartSeries3` | color | `#00BAC8` | Chart series 3 |
| `primitive.palette.ember.dark.chartSeries4` | color | `#76A2FF` | Chart series 4 |
| `primitive.palette.ember.dark.chartSeries5` | color | `#DA78E3` | Chart series 5 |
| `primitive.palette.ember.dark.chartSeries6` | color | `#FF716D` | Chart series 6 |
| `primitive.palette.ember.dark.chartHeat1` | color | `rgba(208, 155, 0, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.ember.dark.chartOnHeat1` | color | `#FFFFFF` | Ink on intensity step 1 |
| `primitive.palette.ember.dark.chartHeat2` | color | `rgba(208, 155, 0, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.ember.dark.chartOnHeat2` | color | `#FFFFFF` | Ink on intensity step 2 |
| `primitive.palette.ember.dark.chartHeat3` | color | `rgba(208, 155, 0, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.ember.dark.chartOnHeat3` | color | `#FFFFFF` | Ink on intensity step 3 |
| `primitive.palette.ember.dark.chartHeat4` | color | `rgba(208, 155, 0, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.ember.dark.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.ember.dark.chartHeat5` | color | `rgba(208, 155, 0, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.ember.dark.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.ember.dark.chartAxis` | color | `#C28A65` | Chart axis rule |
| `primitive.palette.ember.dark.chartGrid` | color | `rgba(251, 241, 235, 0.16)` | Chart gridline |
| `primitive.palette.ion.seed` | color | `#568018` | None |
| `primitive.palette.ion.companion` | color | `#7A8210` | None |
| `primitive.palette.ion.glow` | color | `#F7A976` | None |
| `primitive.palette.ion.light.canvas` | color | `#F4FAF0` | Foundation behind every surface |
| `primitive.palette.ion.light.surface` | color | `#FDFFFC` | Opaque reading surface |
| `primitive.palette.ion.light.surfaceAlt` | color | `#EAF3E2` | Secondary reading surface |
| `primitive.palette.ion.light.text` | color | `#131F04` | Body ink |
| `primitive.palette.ion.light.muted` | color | `#38501A` | Supporting ink |
| `primitive.palette.ion.light.primary` | color | `#568018` | Action colour |
| `primitive.palette.ion.light.onPrimary` | color | `#FFFFFF` | Ink on the action colour |
| `primitive.palette.ion.light.primarySoft` | color | `#BCE396` | Selected or authored container |
| `primitive.palette.ion.light.onPrimarySoft` | color | `#203500` | Ink on the soft container |
| `primitive.palette.ion.light.secondary` | color | `#737A31` | Second action colour |
| `primitive.palette.ion.light.onSecondary` | color | `#FFFFFF` | Ink on the second action colour |
| `primitive.palette.ion.light.secondarySoft` | color | `#EAF3AE` | Second soft container |
| `primitive.palette.ion.light.onSecondarySoft` | color | `#2E3100` | Ink on the second soft container |
| `primitive.palette.ion.light.outline` | color | `#587735` | Functional boundary |
| `primitive.palette.ion.light.decorative` | color | `#5C8B11` | Atmosphere and decorative light |
| `primitive.palette.ion.light.companion` | color | `#7A8210` | Paired atmosphere colour |
| `primitive.palette.ion.light.glow` | color | `#F7A976` | Highlight light |
| `primitive.palette.ion.light.chartSeries1` | color | `#008A1A` | Chart series 1 |
| `primitive.palette.ion.light.chartSeries2` | color | `#00818B` | Chart series 2 |
| `primitive.palette.ion.light.chartSeries3` | color | `#3969D9` | Chart series 3 |
| `primitive.palette.ion.light.chartSeries4` | color | `#A243AB` | Chart series 4 |
| `primitive.palette.ion.light.chartSeries5` | color | `#C5353A` | Chart series 5 |
| `primitive.palette.ion.light.chartSeries6` | color | `#906B00` | Chart series 6 |
| `primitive.palette.ion.light.chartHeat1` | color | `rgba(0, 138, 26, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.ion.light.chartOnHeat1` | color | `#000000` | Ink on intensity step 1 |
| `primitive.palette.ion.light.chartHeat2` | color | `rgba(0, 138, 26, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.ion.light.chartOnHeat2` | color | `#000000` | Ink on intensity step 2 |
| `primitive.palette.ion.light.chartHeat3` | color | `rgba(0, 138, 26, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.ion.light.chartOnHeat3` | color | `#000000` | Ink on intensity step 3 |
| `primitive.palette.ion.light.chartHeat4` | color | `rgba(0, 138, 26, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.ion.light.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.ion.light.chartHeat5` | color | `rgba(0, 138, 26, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.ion.light.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.ion.light.chartAxis` | color | `#587735` | Chart axis rule |
| `primitive.palette.ion.light.chartGrid` | color | `rgba(19, 31, 4, 0.12)` | Chart gridline |
| `primitive.palette.ion.dark.canvas` | color | `#0A1203` | Foundation behind every surface |
| `primitive.palette.ion.dark.surface` | color | `#141D09` | Opaque reading surface |
| `primitive.palette.ion.dark.surfaceAlt` | color | `#1F2C11` | Secondary reading surface |
| `primitive.palette.ion.dark.text` | color | `#F0F5EC` | Body ink |
| `primitive.palette.ion.dark.muted` | color | `#C0D2B0` | Supporting ink |
| `primitive.palette.ion.dark.primary` | color | `#8BCB32` | Action colour |
| `primitive.palette.ion.dark.onPrimary` | color | `#0C1503` | Ink on the action colour |
| `primitive.palette.ion.dark.primarySoft` | color | `#23340D` | Selected or authored container |
| `primitive.palette.ion.dark.onPrimarySoft` | color | `#D1E7BD` | Ink on the soft container |
| `primitive.palette.ion.dark.secondary` | color | `#8E9552` | Second action colour |
| `primitive.palette.ion.dark.onSecondary` | color | `#111300` | Ink on the second action colour |
| `primitive.palette.ion.dark.secondarySoft` | color | `#3D401E` | Second soft container |
| `primitive.palette.ion.dark.onSecondarySoft` | color | `#DDE3B6` | Ink on the second soft container |
| `primitive.palette.ion.dark.outline` | color | `#87A36B` | Functional boundary |
| `primitive.palette.ion.dark.decorative` | color | `#609112` | Atmosphere and decorative light |
| `primitive.palette.ion.dark.companion` | color | `#808812` | Paired atmosphere colour |
| `primitive.palette.ion.dark.glow` | color | `#F7A976` | Highlight light |
| `primitive.palette.ion.dark.chartSeries1` | color | `#50C054` | Chart series 1 |
| `primitive.palette.ion.dark.chartSeries2` | color | `#00BAC8` | Chart series 2 |
| `primitive.palette.ion.dark.chartSeries3` | color | `#76A2FF` | Chart series 3 |
| `primitive.palette.ion.dark.chartSeries4` | color | `#DA78E3` | Chart series 4 |
| `primitive.palette.ion.dark.chartSeries5` | color | `#FF716D` | Chart series 5 |
| `primitive.palette.ion.dark.chartSeries6` | color | `#D09B00` | Chart series 6 |
| `primitive.palette.ion.dark.chartHeat1` | color | `rgba(80, 192, 84, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.ion.dark.chartOnHeat1` | color | `#FFFFFF` | Ink on intensity step 1 |
| `primitive.palette.ion.dark.chartHeat2` | color | `rgba(80, 192, 84, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.ion.dark.chartOnHeat2` | color | `#FFFFFF` | Ink on intensity step 2 |
| `primitive.palette.ion.dark.chartHeat3` | color | `rgba(80, 192, 84, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.ion.dark.chartOnHeat3` | color | `#FFFFFF` | Ink on intensity step 3 |
| `primitive.palette.ion.dark.chartHeat4` | color | `rgba(80, 192, 84, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.ion.dark.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.ion.dark.chartHeat5` | color | `rgba(80, 192, 84, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.ion.dark.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.ion.dark.chartAxis` | color | `#87A36B` | Chart axis rule |
| `primitive.palette.ion.dark.chartGrid` | color | `rgba(240, 245, 236, 0.16)` | Chart gridline |
| `primitive.palette.harbor.seed` | color | `#19846D` | None |
| `primitive.palette.harbor.companion` | color | `#108C89` | None |
| `primitive.palette.harbor.glow` | color | `#9DD163` | None |
| `primitive.palette.harbor.light.canvas` | color | `#EEFBF7` | Foundation behind every surface |
| `primitive.palette.harbor.light.surface` | color | `#FBFFFE` | Opaque reading surface |
| `primitive.palette.harbor.light.surfaceAlt` | color | `#E0F5EE` | Secondary reading surface |
| `primitive.palette.harbor.light.text` | color | `#002119` | Body ink |
| `primitive.palette.harbor.light.muted` | color | `#005544` | Supporting ink |
| `primitive.palette.harbor.light.primary` | color | `#19846D` | Action colour |
| `primitive.palette.harbor.light.onPrimary` | color | `#FFFFFF` | Ink on the action colour |
| `primitive.palette.harbor.light.primarySoft` | color | `#7FECCF` | Selected or authored container |
| `primitive.palette.harbor.light.onPrimarySoft` | color | `#00372C` | Ink on the soft container |
| `primitive.palette.harbor.light.secondary` | color | `#34807D` | Second action colour |
| `primitive.palette.harbor.light.onSecondary` | color | `#FFFFFF` | Ink on the second action colour |
| `primitive.palette.harbor.light.secondarySoft` | color | `#BEF8F5` | Second soft container |
| `primitive.palette.harbor.light.onSecondarySoft` | color | `#003634` | Ink on the second soft container |
| `primitive.palette.harbor.light.outline` | color | `#047E67` | Functional boundary |
| `primitive.palette.harbor.light.decorative` | color | `#128E75` | Atmosphere and decorative light |
| `primitive.palette.harbor.light.companion` | color | `#108C89` | Paired atmosphere colour |
| `primitive.palette.harbor.light.glow` | color | `#9DD163` | Highlight light |
| `primitive.palette.harbor.light.chartSeries1` | color | `#00818B` | Chart series 1 |
| `primitive.palette.harbor.light.chartSeries2` | color | `#3969D9` | Chart series 2 |
| `primitive.palette.harbor.light.chartSeries3` | color | `#A243AB` | Chart series 3 |
| `primitive.palette.harbor.light.chartSeries4` | color | `#C5353A` | Chart series 4 |
| `primitive.palette.harbor.light.chartSeries5` | color | `#906B00` | Chart series 5 |
| `primitive.palette.harbor.light.chartSeries6` | color | `#008A1A` | Chart series 6 |
| `primitive.palette.harbor.light.chartHeat1` | color | `rgba(0, 129, 139, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.harbor.light.chartOnHeat1` | color | `#000000` | Ink on intensity step 1 |
| `primitive.palette.harbor.light.chartHeat2` | color | `rgba(0, 129, 139, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.harbor.light.chartOnHeat2` | color | `#000000` | Ink on intensity step 2 |
| `primitive.palette.harbor.light.chartHeat3` | color | `rgba(0, 129, 139, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.harbor.light.chartOnHeat3` | color | `#000000` | Ink on intensity step 3 |
| `primitive.palette.harbor.light.chartHeat4` | color | `rgba(0, 129, 139, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.harbor.light.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.harbor.light.chartHeat5` | color | `rgba(0, 129, 139, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.harbor.light.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.harbor.light.chartAxis` | color | `#047E67` | Chart axis rule |
| `primitive.palette.harbor.light.chartGrid` | color | `rgba(0, 33, 25, 0.12)` | Chart gridline |
| `primitive.palette.harbor.dark.canvas` | color | `#00140E` | Foundation behind every surface |
| `primitive.palette.harbor.dark.surface` | color | `#021F18` | Opaque reading surface |
| `primitive.palette.harbor.dark.surfaceAlt` | color | `#032F26` | Secondary reading surface |
| `primitive.palette.harbor.dark.text` | color | `#EAF7F3` | Body ink |
| `primitive.palette.harbor.dark.muted` | color | `#AAD6C8` | Supporting ink |
| `primitive.palette.harbor.dark.primary` | color | `#36D0AE` | Action colour |
| `primitive.palette.harbor.dark.onPrimary` | color | `#001610` | Ink on the action colour |
| `primitive.palette.harbor.dark.primarySoft` | color | `#0E352C` | Selected or authored container |
| `primitive.palette.harbor.dark.onPrimarySoft` | color | `#B5ECDB` | Ink on the soft container |
| `primitive.palette.harbor.dark.secondary` | color | `#589C99` | Second action colour |
| `primitive.palette.harbor.dark.onSecondary` | color | `#001615` | Ink on the second action colour |
| `primitive.palette.harbor.dark.secondarySoft` | color | `#214443` | Second soft container |
| `primitive.palette.harbor.dark.onSecondarySoft` | color | `#B0EBE8` | Ink on the second soft container |
| `primitive.palette.harbor.dark.outline` | color | `#5BAA94` | Functional boundary |
| `primitive.palette.harbor.dark.decorative` | color | `#13957B` | Atmosphere and decorative light |
| `primitive.palette.harbor.dark.companion` | color | `#13938F` | Paired atmosphere colour |
| `primitive.palette.harbor.dark.glow` | color | `#9DD163` | Highlight light |
| `primitive.palette.harbor.dark.chartSeries1` | color | `#00BAC8` | Chart series 1 |
| `primitive.palette.harbor.dark.chartSeries2` | color | `#76A2FF` | Chart series 2 |
| `primitive.palette.harbor.dark.chartSeries3` | color | `#DA78E3` | Chart series 3 |
| `primitive.palette.harbor.dark.chartSeries4` | color | `#FF716D` | Chart series 4 |
| `primitive.palette.harbor.dark.chartSeries5` | color | `#D09B00` | Chart series 5 |
| `primitive.palette.harbor.dark.chartSeries6` | color | `#50C054` | Chart series 6 |
| `primitive.palette.harbor.dark.chartHeat1` | color | `rgba(0, 186, 200, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.harbor.dark.chartOnHeat1` | color | `#FFFFFF` | Ink on intensity step 1 |
| `primitive.palette.harbor.dark.chartHeat2` | color | `rgba(0, 186, 200, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.harbor.dark.chartOnHeat2` | color | `#FFFFFF` | Ink on intensity step 2 |
| `primitive.palette.harbor.dark.chartHeat3` | color | `rgba(0, 186, 200, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.harbor.dark.chartOnHeat3` | color | `#FFFFFF` | Ink on intensity step 3 |
| `primitive.palette.harbor.dark.chartHeat4` | color | `rgba(0, 186, 200, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.harbor.dark.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.harbor.dark.chartHeat5` | color | `rgba(0, 186, 200, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.harbor.dark.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.harbor.dark.chartAxis` | color | `#5BAA94` | Chart axis rule |
| `primitive.palette.harbor.dark.chartGrid` | color | `rgba(234, 247, 243, 0.16)` | Chart gridline |
| `primitive.palette.cobalt.seed` | color | `#187BA7` | None |
| `primitive.palette.cobalt.companion` | color | `#1188A0` | None |
| `primitive.palette.cobalt.glow` | color | `#49D9B7` | None |
| `primitive.palette.cobalt.light.canvas` | color | `#EFF9FF` | Foundation behind every surface |
| `primitive.palette.cobalt.light.surface` | color | `#FDFEFF` | Opaque reading surface |
| `primitive.palette.cobalt.light.surfaceAlt` | color | `#E0F2FD` | Secondary reading surface |
| `primitive.palette.cobalt.light.text` | color | `#001E2D` | Body ink |
| `primitive.palette.cobalt.light.muted` | color | `#004E6E` | Supporting ink |
| `primitive.palette.cobalt.light.primary` | color | `#187BA7` | Action colour |
| `primitive.palette.cobalt.light.onPrimary` | color | `#FFFFFF` | Ink on the action colour |
| `primitive.palette.cobalt.light.primarySoft` | color | `#ADDCF7` | Selected or authored container |
| `primitive.palette.cobalt.light.onPrimarySoft` | color | `#003248` | Ink on the soft container |
| `primitive.palette.cobalt.light.secondary` | color | `#357E90` | Second action colour |
| `primitive.palette.cobalt.light.onSecondary` | color | `#FFFFFF` | Ink on the second action colour |
| `primitive.palette.cobalt.light.secondarySoft` | color | `#D5F1F8` | Second soft container |
| `primitive.palette.cobalt.light.onSecondarySoft` | color | `#00343F` | Ink on the second soft container |
| `primitive.palette.cobalt.light.outline` | color | `#1E749D` | Functional boundary |
| `primitive.palette.cobalt.light.decorative` | color | `#1184B5` | Atmosphere and decorative light |
| `primitive.palette.cobalt.light.companion` | color | `#1188A0` | Paired atmosphere colour |
| `primitive.palette.cobalt.light.glow` | color | `#49D9B7` | Highlight light |
| `primitive.palette.cobalt.light.chartSeries1` | color | `#3969D9` | Chart series 1 |
| `primitive.palette.cobalt.light.chartSeries2` | color | `#A243AB` | Chart series 2 |
| `primitive.palette.cobalt.light.chartSeries3` | color | `#C5353A` | Chart series 3 |
| `primitive.palette.cobalt.light.chartSeries4` | color | `#906B00` | Chart series 4 |
| `primitive.palette.cobalt.light.chartSeries5` | color | `#008A1A` | Chart series 5 |
| `primitive.palette.cobalt.light.chartSeries6` | color | `#00818B` | Chart series 6 |
| `primitive.palette.cobalt.light.chartHeat1` | color | `rgba(57, 105, 217, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.cobalt.light.chartOnHeat1` | color | `#000000` | Ink on intensity step 1 |
| `primitive.palette.cobalt.light.chartHeat2` | color | `rgba(57, 105, 217, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.cobalt.light.chartOnHeat2` | color | `#000000` | Ink on intensity step 2 |
| `primitive.palette.cobalt.light.chartHeat3` | color | `rgba(57, 105, 217, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.cobalt.light.chartOnHeat3` | color | `#000000` | Ink on intensity step 3 |
| `primitive.palette.cobalt.light.chartHeat4` | color | `rgba(57, 105, 217, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.cobalt.light.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.cobalt.light.chartHeat5` | color | `rgba(57, 105, 217, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.cobalt.light.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.cobalt.light.chartAxis` | color | `#1E749D` | Chart axis rule |
| `primitive.palette.cobalt.light.chartGrid` | color | `rgba(0, 30, 45, 0.12)` | Chart gridline |
| `primitive.palette.cobalt.dark.canvas` | color | `#01121C` | Foundation behind every surface |
| `primitive.palette.cobalt.dark.surface` | color | `#051C28` | Opaque reading surface |
| `primitive.palette.cobalt.dark.surfaceAlt` | color | `#082B3C` | Secondary reading surface |
| `primitive.palette.cobalt.dark.text` | color | `#EBF5FC` | Body ink |
| `primitive.palette.cobalt.dark.muted` | color | `#ABD1E7` | Supporting ink |
| `primitive.palette.cobalt.dark.primary` | color | `#53C1F9` | Action colour |
| `primitive.palette.cobalt.dark.onPrimary` | color | `#001420` | Ink on the action colour |
| `primitive.palette.cobalt.dark.primarySoft` | color | `#0E3244` | Selected or authored container |
| `primitive.palette.cobalt.dark.onPrimarySoft` | color | `#B9E5FF` | Ink on the soft container |
| `primitive.palette.cobalt.dark.secondary` | color | `#5799AA` | Second action colour |
| `primitive.palette.cobalt.dark.onSecondary` | color | `#00151B` | Ink on the second action colour |
| `primitive.palette.cobalt.dark.secondarySoft` | color | `#21434B` | Second soft container |
| `primitive.palette.cobalt.dark.onSecondarySoft` | color | `#B1E9F8` | Ink on the second soft container |
| `primitive.palette.cobalt.dark.outline` | color | `#60A1C5` | Functional boundary |
| `primitive.palette.cobalt.dark.decorative` | color | `#148BBD` | Atmosphere and decorative light |
| `primitive.palette.cobalt.dark.companion` | color | `#128FA7` | Paired atmosphere colour |
| `primitive.palette.cobalt.dark.glow` | color | `#49D9B7` | Highlight light |
| `primitive.palette.cobalt.dark.chartSeries1` | color | `#76A2FF` | Chart series 1 |
| `primitive.palette.cobalt.dark.chartSeries2` | color | `#DA78E3` | Chart series 2 |
| `primitive.palette.cobalt.dark.chartSeries3` | color | `#FF716D` | Chart series 3 |
| `primitive.palette.cobalt.dark.chartSeries4` | color | `#D09B00` | Chart series 4 |
| `primitive.palette.cobalt.dark.chartSeries5` | color | `#50C054` | Chart series 5 |
| `primitive.palette.cobalt.dark.chartSeries6` | color | `#00BAC8` | Chart series 6 |
| `primitive.palette.cobalt.dark.chartHeat1` | color | `rgba(118, 162, 255, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.cobalt.dark.chartOnHeat1` | color | `#FFFFFF` | Ink on intensity step 1 |
| `primitive.palette.cobalt.dark.chartHeat2` | color | `rgba(118, 162, 255, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.cobalt.dark.chartOnHeat2` | color | `#FFFFFF` | Ink on intensity step 2 |
| `primitive.palette.cobalt.dark.chartHeat3` | color | `rgba(118, 162, 255, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.cobalt.dark.chartOnHeat3` | color | `#FFFFFF` | Ink on intensity step 3 |
| `primitive.palette.cobalt.dark.chartHeat4` | color | `rgba(118, 162, 255, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.cobalt.dark.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.cobalt.dark.chartHeat5` | color | `rgba(118, 162, 255, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.cobalt.dark.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.cobalt.dark.chartAxis` | color | `#60A1C5` | Chart axis rule |
| `primitive.palette.cobalt.dark.chartGrid` | color | `rgba(235, 245, 252, 0.16)` | Chart gridline |
| `primitive.palette.graphite.seed` | color | `#222222` | None |
| `primitive.palette.graphite.companion` | color | `#4D4D4D` | None |
| `primitive.palette.graphite.glow` | color | `#BEBEBE` | None |
| `primitive.palette.graphite.light.canvas` | color | `#F7F7F7` | Foundation behind every surface |
| `primitive.palette.graphite.light.surface` | color | `#FEFEFE` | Opaque reading surface |
| `primitive.palette.graphite.light.surfaceAlt` | color | `#EFEFEF` | Secondary reading surface |
| `primitive.palette.graphite.light.text` | color | `#1B1B1B` | Body ink |
| `primitive.palette.graphite.light.muted` | color | `#484848` | Supporting ink |
| `primitive.palette.graphite.light.primary` | color | `#222222` | Action colour |
| `primitive.palette.graphite.light.onPrimary` | color | `#FFFFFF` | Ink on the action colour |
| `primitive.palette.graphite.light.primarySoft` | color | `#D1D1D1` | Selected or authored container |
| `primitive.palette.graphite.light.onPrimarySoft` | color | `#2E2E2E` | Ink on the soft container |
| `primitive.palette.graphite.light.secondary` | color | `#5B5B5B` | Second action colour |
| `primitive.palette.graphite.light.onSecondary` | color | `#FFFFFF` | Ink on the second action colour |
| `primitive.palette.graphite.light.secondarySoft` | color | `#E4E4E4` | Second soft container |
| `primitive.palette.graphite.light.onSecondarySoft` | color | `#2E2E2E` | Ink on the second soft container |
| `primitive.palette.graphite.light.outline` | color | `#6C6C6C` | Functional boundary |
| `primitive.palette.graphite.light.decorative` | color | `#7A7A7A` | Atmosphere and decorative light |
| `primitive.palette.graphite.light.companion` | color | `#4D4D4D` | Paired atmosphere colour |
| `primitive.palette.graphite.light.glow` | color | `#BEBEBE` | Highlight light |
| `primitive.palette.graphite.light.chartSeries1` | color | `#7A55CE` | Chart series 1 |
| `primitive.palette.graphite.light.chartSeries2` | color | `#BB3679` | Chart series 2 |
| `primitive.palette.graphite.light.chartSeries3` | color | `#AD5600` | Chart series 3 |
| `primitive.palette.graphite.light.chartSeries4` | color | `#717900` | Chart series 4 |
| `primitive.palette.graphite.light.chartSeries5` | color | `#00856D` | Chart series 5 |
| `primitive.palette.graphite.light.chartSeries6` | color | `#007BAA` | Chart series 6 |
| `primitive.palette.graphite.light.chartHeat1` | color | `rgba(122, 85, 206, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.graphite.light.chartOnHeat1` | color | `#000000` | Ink on intensity step 1 |
| `primitive.palette.graphite.light.chartHeat2` | color | `rgba(122, 85, 206, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.graphite.light.chartOnHeat2` | color | `#000000` | Ink on intensity step 2 |
| `primitive.palette.graphite.light.chartHeat3` | color | `rgba(122, 85, 206, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.graphite.light.chartOnHeat3` | color | `#000000` | Ink on intensity step 3 |
| `primitive.palette.graphite.light.chartHeat4` | color | `rgba(122, 85, 206, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.graphite.light.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.graphite.light.chartHeat5` | color | `rgba(122, 85, 206, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.graphite.light.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.graphite.light.chartAxis` | color | `#6C6C6C` | Chart axis rule |
| `primitive.palette.graphite.light.chartGrid` | color | `rgba(27, 27, 27, 0.12)` | Chart gridline |
| `primitive.palette.graphite.dark.canvas` | color | `#0F0F0F` | Foundation behind every surface |
| `primitive.palette.graphite.dark.surface` | color | `#191919` | Opaque reading surface |
| `primitive.palette.graphite.dark.surfaceAlt` | color | `#282828` | Secondary reading surface |
| `primitive.palette.graphite.dark.text` | color | `#F3F3F3` | Body ink |
| `primitive.palette.graphite.dark.muted` | color | `#CACACA` | Supporting ink |
| `primitive.palette.graphite.dark.primary` | color | `#EBEBEB` | Action colour |
| `primitive.palette.graphite.dark.onPrimary` | color | `#121212` | Ink on the action colour |
| `primitive.palette.graphite.dark.primarySoft` | color | `#404040` | Selected or authored container |
| `primitive.palette.graphite.dark.onPrimarySoft` | color | `#DEDEDE` | Ink on the soft container |
| `primitive.palette.graphite.dark.secondary` | color | `#989898` | Second action colour |
| `primitive.palette.graphite.dark.onSecondary` | color | `#121212` | Ink on the second action colour |
| `primitive.palette.graphite.dark.secondarySoft` | color | `#2E2E2E` | Second soft container |
| `primitive.palette.graphite.dark.onSecondarySoft` | color | `#DEDEDE` | Ink on the second soft container |
| `primitive.palette.graphite.dark.outline` | color | `#989898` | Functional boundary |
| `primitive.palette.graphite.dark.decorative` | color | `#808080` | Atmosphere and decorative light |
| `primitive.palette.graphite.dark.companion` | color | `#B1B1B1` | Paired atmosphere colour |
| `primitive.palette.graphite.dark.glow` | color | `#BEBEBE` | Highlight light |
| `primitive.palette.graphite.dark.chartSeries1` | color | `#AB8EFF` | Chart series 1 |
| `primitive.palette.graphite.dark.chartSeries2` | color | `#F76DAC` | Chart series 2 |
| `primitive.palette.graphite.dark.chartSeries3` | color | `#F87F02` | Chart series 3 |
| `primitive.palette.graphite.dark.chartSeries4` | color | `#A4AF00` | Chart series 4 |
| `primitive.palette.graphite.dark.chartSeries5` | color | `#00C09E` | Chart series 5 |
| `primitive.palette.graphite.dark.chartSeries6` | color | `#00B2F4` | Chart series 6 |
| `primitive.palette.graphite.dark.chartHeat1` | color | `rgba(171, 142, 255, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.graphite.dark.chartOnHeat1` | color | `#FFFFFF` | Ink on intensity step 1 |
| `primitive.palette.graphite.dark.chartHeat2` | color | `rgba(171, 142, 255, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.graphite.dark.chartOnHeat2` | color | `#FFFFFF` | Ink on intensity step 2 |
| `primitive.palette.graphite.dark.chartHeat3` | color | `rgba(171, 142, 255, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.graphite.dark.chartOnHeat3` | color | `#FFFFFF` | Ink on intensity step 3 |
| `primitive.palette.graphite.dark.chartHeat4` | color | `rgba(171, 142, 255, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.graphite.dark.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.graphite.dark.chartHeat5` | color | `rgba(171, 142, 255, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.graphite.dark.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.graphite.dark.chartAxis` | color | `#989898` | Chart axis rule |
| `primitive.palette.graphite.dark.chartGrid` | color | `rgba(243, 243, 243, 0.16)` | Chart gridline |
| `primitive.palette.fog.seed` | color | `#5D777A` | None |
| `primitive.palette.fog.companion` | color | `#8B7472` | None |
| `primitive.palette.fog.glow` | color | `#B3C3B2` | None |
| `primitive.palette.fog.light.canvas` | color | `#F2F9FA` | Foundation behind every surface |
| `primitive.palette.fog.light.surface` | color | `#FDFEFF` | Opaque reading surface |
| `primitive.palette.fog.light.surfaceAlt` | color | `#E6F2F3` | Secondary reading surface |
| `primitive.palette.fog.light.text` | color | `#0B1E20` | Body ink |
| `primitive.palette.fog.light.muted` | color | `#344D4F` | Supporting ink |
| `primitive.palette.fog.light.primary` | color | `#5D777A` | Action colour |
| `primitive.palette.fog.light.onPrimary` | color | `#FFFFFF` | Ink on the action colour |
| `primitive.palette.fog.light.primarySoft` | color | `#BEDADD` | Selected or authored container |
| `primitive.palette.fog.light.onPrimarySoft` | color | `#1B3235` | Ink on the soft container |
| `primitive.palette.fog.light.secondary` | color | `#876F6D` | Second action colour |
| `primitive.palette.fog.light.onSecondary` | color | `#FFFFFF` | Ink on the second action colour |
| `primitive.palette.fog.light.secondarySoft` | color | `#F9E6E4` | Second soft container |
| `primitive.palette.fog.light.onSecondarySoft` | color | `#3C2826` | Ink on the second soft container |
| `primitive.palette.fog.light.outline` | color | `#587174` | Functional boundary |
| `primitive.palette.fog.light.decorative` | color | `#668082` | Atmosphere and decorative light |
| `primitive.palette.fog.light.companion` | color | `#8B7472` | Paired atmosphere colour |
| `primitive.palette.fog.light.glow` | color | `#B3C3B2` | Highlight light |
| `primitive.palette.fog.light.chartSeries1` | color | `#007BAA` | Chart series 1 |
| `primitive.palette.fog.light.chartSeries2` | color | `#7A55CE` | Chart series 2 |
| `primitive.palette.fog.light.chartSeries3` | color | `#BB3679` | Chart series 3 |
| `primitive.palette.fog.light.chartSeries4` | color | `#AD5600` | Chart series 4 |
| `primitive.palette.fog.light.chartSeries5` | color | `#717900` | Chart series 5 |
| `primitive.palette.fog.light.chartSeries6` | color | `#00856D` | Chart series 6 |
| `primitive.palette.fog.light.chartHeat1` | color | `rgba(0, 123, 170, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.fog.light.chartOnHeat1` | color | `#000000` | Ink on intensity step 1 |
| `primitive.palette.fog.light.chartHeat2` | color | `rgba(0, 123, 170, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.fog.light.chartOnHeat2` | color | `#000000` | Ink on intensity step 2 |
| `primitive.palette.fog.light.chartHeat3` | color | `rgba(0, 123, 170, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.fog.light.chartOnHeat3` | color | `#000000` | Ink on intensity step 3 |
| `primitive.palette.fog.light.chartHeat4` | color | `rgba(0, 123, 170, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.fog.light.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.fog.light.chartHeat5` | color | `rgba(0, 123, 170, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.fog.light.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.fog.light.chartAxis` | color | `#587174` | Chart axis rule |
| `primitive.palette.fog.light.chartGrid` | color | `rgba(11, 30, 32, 0.12)` | Chart gridline |
| `primitive.palette.fog.dark.canvas` | color | `#061213` | Foundation behind every surface |
| `primitive.palette.fog.dark.surface` | color | `#0F1C1D` | Opaque reading surface |
| `primitive.palette.fog.dark.surfaceAlt` | color | `#182B2D` | Secondary reading surface |
| `primitive.palette.fog.dark.text` | color | `#EEF5F6` | Body ink |
| `primitive.palette.fog.dark.muted` | color | `#B9D0D2` | Supporting ink |
| `primitive.palette.fog.dark.primary` | color | `#9FBABD` | Action colour |
| `primitive.palette.fog.dark.onPrimary` | color | `#001518` | Ink on the action colour |
| `primitive.palette.fog.dark.primarySoft` | color | `#1B3235` | Selected or authored container |
| `primitive.palette.fog.dark.onPrimarySoft` | color | `#C8E4E7` | Ink on the soft container |
| `primitive.palette.fog.dark.secondary` | color | `#A38B89` | Second action colour |
| `primitive.palette.fog.dark.onSecondary` | color | `#1D0C0B` | Ink on the second action colour |
| `primitive.palette.fog.dark.secondarySoft` | color | `#4C3735` | Second soft container |
| `primitive.palette.fog.dark.onSecondarySoft` | color | `#F2D7D4` | Ink on the second soft container |
| `primitive.palette.fog.dark.outline` | color | `#839EA1` | Functional boundary |
| `primitive.palette.fog.dark.decorative` | color | `#6C8688` | Atmosphere and decorative light |
| `primitive.palette.fog.dark.companion` | color | `#927A77` | Paired atmosphere colour |
| `primitive.palette.fog.dark.glow` | color | `#B3C3B2` | Highlight light |
| `primitive.palette.fog.dark.chartSeries1` | color | `#00B2F4` | Chart series 1 |
| `primitive.palette.fog.dark.chartSeries2` | color | `#AB8EFF` | Chart series 2 |
| `primitive.palette.fog.dark.chartSeries3` | color | `#F76DAC` | Chart series 3 |
| `primitive.palette.fog.dark.chartSeries4` | color | `#F87F02` | Chart series 4 |
| `primitive.palette.fog.dark.chartSeries5` | color | `#A4AF00` | Chart series 5 |
| `primitive.palette.fog.dark.chartSeries6` | color | `#00C09E` | Chart series 6 |
| `primitive.palette.fog.dark.chartHeat1` | color | `rgba(0, 178, 244, 0.12)` | Intensity step 1, for a heatmap or calendar cell: the first series colour at 12%, over the plate the plot sits on |
| `primitive.palette.fog.dark.chartOnHeat1` | color | `#FFFFFF` | Ink on intensity step 1 |
| `primitive.palette.fog.dark.chartHeat2` | color | `rgba(0, 178, 244, 0.32)` | Intensity step 2, for a heatmap or calendar cell: the first series colour at 32%, over the plate the plot sits on |
| `primitive.palette.fog.dark.chartOnHeat2` | color | `#FFFFFF` | Ink on intensity step 2 |
| `primitive.palette.fog.dark.chartHeat3` | color | `rgba(0, 178, 244, 0.52)` | Intensity step 3, for a heatmap or calendar cell: the first series colour at 52%, over the plate the plot sits on |
| `primitive.palette.fog.dark.chartOnHeat3` | color | `#FFFFFF` | Ink on intensity step 3 |
| `primitive.palette.fog.dark.chartHeat4` | color | `rgba(0, 178, 244, 0.72)` | Intensity step 4, for a heatmap or calendar cell: the first series colour at 72%, over the plate the plot sits on |
| `primitive.palette.fog.dark.chartOnHeat4` | color | `#000000` | Ink on intensity step 4 |
| `primitive.palette.fog.dark.chartHeat5` | color | `rgba(0, 178, 244, 0.92)` | Intensity step 5, for a heatmap or calendar cell: the first series colour at 92%, over the plate the plot sits on |
| `primitive.palette.fog.dark.chartOnHeat5` | color | `#000000` | Ink on intensity step 5 |
| `primitive.palette.fog.dark.chartAxis` | color | `#839EA1` | Chart axis rule |
| `primitive.palette.fog.dark.chartGrid` | color | `rgba(238, 245, 246, 0.16)` | Chart gridline |

### Primitive · material

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `primitive.material.frostBlur` | dimension | `40px` | None |
| `primitive.material.frostSaturation` | number | `125` | None |
| `primitive.material.glassBlur` | dimension | `6px` | None |
| `primitive.material.glassSaturation` | number | `165` | None |
| `primitive.material.frostDistortion` | number | `0.5` | None |
| `primitive.material.frostDepth` | number | `0.5` | None |
| `primitive.material.resinDistortion` | number | `0.3` | None |
| `primitive.material.resinDepth` | number | `0.3` | None |
| `primitive.material.glassOpacity` | number | `0.2` | None |
| `primitive.material.grainOpacity` | number | `0.045` | None |
| `primitive.material.labelVeil` | number | `0.55` | None |
| `primitive.material.labelVeilDark` | number | `0.6` | None |
| `primitive.material.contentOpacity` | number | `0.8` | None |
| `primitive.material.contentFeather` | dimension | `1.95px` | None |
| `primitive.material.stoneFeather` | dimension | `1.95px` | None |
| `primitive.material.mirageColor` | color | `#111525` | None |
| `primitive.material.mirageOpacity` | number | `0.38` | None |
| `primitive.material.plasticInactive.light` | color | `#f1f1f3` | None |
| `primitive.material.plasticInactive.dark` | color | `#202126` | None |
| `primitive.material.glassBrightness.light` | number | `1.06` | Sketch Glass brightness for Frost and Resin in light mode: adds (value - 1) / 2 to each channel |
| `primitive.material.glassBrightness.dark` | number | `0.96` | Sketch Glass brightness for Frost and Resin in dark mode: adds (value - 1) / 2 to each channel |

### Primitive · duration

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `primitive.duration.press` | duration | `240ms` | None |
| `primitive.duration.state` | duration | `426.67ms` | None |
| `primitive.duration.spatial` | duration | `586.67ms` | None |
| `primitive.duration.exit` | duration | `320ms` | None |
| `primitive.duration.material` | duration | `1000ms` | None |
| `primitive.duration.liquid` | duration | `1400ms` | None |
| `primitive.duration.flow` | duration | `1200ms` | None |
| `primitive.duration.departure` | duration | `650ms` | None |
| `primitive.duration.maxDuration` | duration | `5000ms` | None |

### Primitive · distance

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `primitive.distance.panel` | dimension | `24px` | None |
| `primitive.distance.floating` | dimension | `30px` | None |
| `primitive.distance.content` | dimension | `0px` | None |
| `primitive.distance.exit` | dimension | `20px` | None |
| `primitive.distance.depth` | dimension | `50px` | None |
| `primitive.distance.feather` | dimension | `6px` | None |
| `primitive.distance.maxTravel` | dimension | `50px` | None |

### Primitive · easing

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `primitive.easing.enter` | cubicBezier | `cubic-bezier(0.22, 0.65, 0.22, 1)` | None |
| `primitive.easing.settle` | cubicBezier | `cubic-bezier(0.2, 0, 0.2, 1)` | None |
| `primitive.easing.exit` | cubicBezier | `cubic-bezier(0.4, 0, 0.6, 1)` | None |

### Primitive · elevation

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `primitive.elevation.content.light` | shadow | `[{"inner":false,"y":2,"blur":3,"ink":{"role":"contact"}},{"inner":false,"y":7,"blur":15,"ink":{"role":"cast"}}]` | Content: cards and fields at rest, light mode |
| `primitive.elevation.content.dark` | shadow | `[{"inner":false,"y":2,"blur":3,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.55}},{"inner":false,"y":7,"blur":15,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.6}},{"inner":true,"y":1,"blur":1,"ink":{"role":"decorative","toward":"white","amount":0.25,"alpha":0.3}}]` | Content: cards and fields at rest, dark mode |
| `primitive.elevation.panel.light` | shadow | `[{"inner":true,"y":1,"blur":0,"ink":{"role":"highlight"}},{"inner":false,"y":3,"blur":5,"ink":{"role":"contact"}},{"inner":false,"y":14,"blur":28,"ink":{"role":"cast"}}]` | Panel: Frost at rest, light mode |
| `primitive.elevation.panel.dark` | shadow | `[{"inner":true,"y":1,"blur":0,"ink":{"role":"decorative","toward":"white","amount":0.25,"alpha":0.3}},{"inner":false,"y":3,"blur":5,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.55}},{"inner":false,"y":14,"blur":28,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.6}}]` | Panel: Frost at rest, dark mode |
| `primitive.elevation.float.light` | shadow | `[{"inner":true,"y":2,"blur":1,"ink":{"role":"highlight"}},{"inner":true,"y":-1,"blur":1,"ink":{"role":"highlight"}},{"inner":false,"y":4,"blur":7.2,"ink":{"role":"contact"}},{"inner":false,"y":12.8,"blur":24,"ink":{"role":"cast"}}]` | Float: Resin at rest, light mode |
| `primitive.elevation.float.dark` | shadow | `[{"inner":true,"y":2,"blur":1,"ink":{"role":"decorative","toward":"white","amount":0.25,"alpha":0.3}},{"inner":true,"y":-1,"blur":1,"ink":{"role":"companion","alpha":0.22}},{"inner":false,"y":4,"blur":7.2,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.55}},{"inner":false,"y":12.8,"blur":24,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.6}}]` | Float: Resin at rest, dark mode |
| `primitive.elevation.raised.light` | shadow | `[{"inner":false,"y":2.5,"blur":3.45,"ink":{"role":"contact","strength":1.9}},{"inner":false,"y":8.75,"blur":17.25,"ink":{"role":"cast","strength":1.9}},{"inner":false,"y":-3.2,"blur":8,"ink":{"role":"highlight","alpha":0.9}},{"inner":false,"x":-4,"y":8,"blur":14.4,"ink":{"role":"decorative","alpha":0.16}},{"inner":false,"x":4,"y":8,"blur":14.4,"ink":{"role":"companion","alpha":0.16}},{"inner":true,"y":1,"blur":1,"ink":{"role":"highlight","alpha":0.9}}]` | Raised: Haze and Stone raised elevation, light mode (R-27) |
| `primitive.elevation.raised.dark` | shadow | `[{"inner":false,"y":2.5,"blur":3.45,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.275}},{"inner":false,"y":8.75,"blur":17.25,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.3}},{"inner":false,"y":-3.2,"blur":8,"ink":{"role":"decorative","toward":"white","amount":0.25,"alpha":0.26}},{"inner":false,"x":-4,"y":-4.8,"blur":12.8,"ink":{"role":"decorative","alpha":0.2}},{"inner":false,"x":4,"y":-4.8,"blur":12.8,"ink":{"role":"companion","alpha":0.16}},{"inner":false,"y":8,"blur":16,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.8}},{"inner":true,"y":1,"blur":1,"ink":{"role":"decorative","toward":"white","amount":0.25,"alpha":0.4}},{"inner":true,"y":-2,"blur":4,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.35}}]` | Raised: Haze and Stone raised elevation, dark mode (R-27, R-38) |
| `primitive.elevation.dipped.light` | shadow | `[{"inner":true,"y":4,"blur":8,"ink":{"role":"contact","alpha":0.3}},{"inner":true,"x":2,"y":2,"blur":5,"ink":{"role":"decorative","alpha":0.38}},{"inner":true,"x":-2,"y":-1,"blur":5,"ink":{"role":"companion","alpha":0.32}},{"inner":true,"y":3,"blur":5,"ink":{"role":"decorative","toward":"black","amount":0.45,"alpha":0.55}},{"inner":true,"y":-2,"blur":3,"ink":{"role":"highlight","alpha":0.7}}]` | Dipped: Haze and Stone dipped elevation, light mode (R-25, R-27) |
| `primitive.elevation.dipped.dark` | shadow | `[{"inner":true,"y":4,"blur":8,"ink":{"role":"decorative","toward":"black","amount":0.8,"alpha":0.7}},{"inner":true,"x":2,"y":2,"blur":5,"ink":{"role":"canvas","toward":"black","amount":0.7,"alpha":0.35}},{"inner":true,"x":-2,"y":-2,"blur":6,"ink":{"role":"companion","alpha":0.6}},{"inner":true,"y":-3,"blur":6,"ink":{"role":"decorative","alpha":0.4}}]` | Dipped: Haze and Stone dipped elevation, dark mode (R-25, R-27) |

## Semantic tokens

What a value means: the surface a card sits on, the duration a control settles over. Components consume this tier and nothing below it.

153 tokens.

### Semantic · material

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.material.frost.diffusion` | dimension | `{primitive.material.frostBlur}` | Frost backdrop diffusion |
| `semantic.material.frost.saturation` | number | `{primitive.material.frostSaturation}` | Frost backdrop saturation, percent |
| `semantic.material.frost.grain` | number | `{primitive.material.grainOpacity}` | Frost grain opacity |
| `semantic.material.frost.distortion` | number | `{primitive.material.frostDistortion}` | Frost glass distortion |
| `semantic.material.frost.depth` | number | `{primitive.material.frostDepth}` | Frost glass depth |
| `semantic.material.resin.diffusion` | dimension | `{primitive.material.glassBlur}` | Resin backdrop diffusion |
| `semantic.material.resin.saturation` | number | `{primitive.material.glassSaturation}` | Resin backdrop saturation, percent |
| `semantic.material.resin.fill` | number | `{primitive.material.glassOpacity}` | Resin fill opacity, fixed by the material contract |
| `semantic.material.resin.distortion` | number | `{primitive.material.resinDistortion}` | Resin glass distortion |
| `semantic.material.resin.depth` | number | `{primitive.material.resinDepth}` | Resin glass depth |
| `semantic.material.stone.fill.light` | number | `{primitive.material.labelVeil}` | Stone label backing, light mode |
| `semantic.material.stone.fill.dark` | number | `{primitive.material.labelVeilDark}` | Stone label backing, dark mode |
| `semantic.material.stone.feather` | dimension | `{primitive.material.stoneFeather}` | Stone feathered perimeter |
| `semantic.material.haze.fill` | number | `{primitive.material.contentOpacity}` | Haze content fill opacity |
| `semantic.material.haze.feather` | dimension | `{primitive.material.contentFeather}` | Haze feathered perimeter |
| `semantic.material.mirage.colour` | color | `{primitive.material.mirageColor}` | Overlay dim colour for the Mirage family (half dims Glimmer) |
| `semantic.material.mirage.opacity` | number | `{primitive.material.mirageOpacity}` | Overlay dim opacity for the Mirage family (half dims Glimmer) |
| `semantic.material.plastic.inactive.light` | color | `{primitive.material.plasticInactive.light}` | Plastic neutral fallback, inactive window |
| `semantic.material.plastic.inactive.dark` | color | `{primitive.material.plasticInactive.dark}` | Plastic neutral fallback, inactive window |
| `semantic.material.glassBrightness.light` | number | `{primitive.material.glassBrightness.light}` | Glass brightness in light mode; Sketch adds (value - 1) / 2 to each channel |
| `semantic.material.glassBrightness.dark` | number | `{primitive.material.glassBrightness.dark}` | Glass brightness in dark mode; Sketch adds (value - 1) / 2 to each channel |

### Semantic · feedback

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.feedback.light.success.ink` | color | `#046E38` | None |
| `semantic.feedback.light.success.surface` | color | `#BCF0D0` | None |
| `semantic.feedback.light.success.symbol` | string | `✓` | Carries meaning without colour. A check mark means validated or informational, never selected. |
| `semantic.feedback.light.success.label` | string | `Ready` | None |
| `semantic.feedback.light.attention.ink` | color | `#6E4800` | None |
| `semantic.feedback.light.attention.surface` | color | `#FFDE6E` | None |
| `semantic.feedback.light.attention.symbol` | string | `△` | Carries meaning without colour. A check mark means validated or informational, never selected. |
| `semantic.feedback.light.attention.label` | string | `Review needed` | None |
| `semantic.feedback.light.danger.ink` | color | `#B01226` | None |
| `semantic.feedback.light.danger.surface` | color | `#FFD0D0` | None |
| `semantic.feedback.light.danger.symbol` | string | `!` | Carries meaning without colour. A check mark means validated or informational, never selected. |
| `semantic.feedback.light.danger.label` | string | `Action blocked` | None |
| `semantic.feedback.light.info.ink` | color | `#0852BA` | None |
| `semantic.feedback.light.info.surface` | color | `#C8DEFF` | None |
| `semantic.feedback.light.info.symbol` | string | `i` | Carries meaning without colour. A check mark means validated or informational, never selected. |
| `semantic.feedback.light.info.label` | string | `Information` | None |
| `semantic.feedback.dark.success.ink` | color | `#80F0A8` | None |
| `semantic.feedback.dark.success.surface` | color | `#084E2A` | None |
| `semantic.feedback.dark.success.symbol` | string | `✓` | Carries meaning without colour. A check mark means validated or informational, never selected. |
| `semantic.feedback.dark.success.label` | string | `Ready` | None |
| `semantic.feedback.dark.attention.ink` | color | `#FFD65C` | None |
| `semantic.feedback.dark.attention.surface` | color | `#5C4200` | None |
| `semantic.feedback.dark.attention.symbol` | string | `△` | Carries meaning without colour. A check mark means validated or informational, never selected. |
| `semantic.feedback.dark.attention.label` | string | `Review needed` | None |
| `semantic.feedback.dark.danger.ink` | color | `#FFA0A0` | None |
| `semantic.feedback.dark.danger.surface` | color | `#6E0E1C` | None |
| `semantic.feedback.dark.danger.symbol` | string | `!` | Carries meaning without colour. A check mark means validated or informational, never selected. |
| `semantic.feedback.dark.danger.label` | string | `Action blocked` | None |
| `semantic.feedback.dark.info.ink` | color | `#96C4FF` | None |
| `semantic.feedback.dark.info.surface` | color | `#0C3476` | None |
| `semantic.feedback.dark.info.symbol` | string | `i` | Carries meaning without colour. A check mark means validated or informational, never selected. |
| `semantic.feedback.dark.info.label` | string | `Information` | None |

### Semantic · motion

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.motion.duration.press` | duration | `{primitive.duration.press}` | None |
| `semantic.motion.duration.state` | duration | `{primitive.duration.state}` | None |
| `semantic.motion.duration.spatial` | duration | `{primitive.duration.spatial}` | None |
| `semantic.motion.duration.exit` | duration | `{primitive.duration.exit}` | None |
| `semantic.motion.duration.material` | duration | `{primitive.duration.material}` | None |
| `semantic.motion.duration.liquid` | duration | `{primitive.duration.liquid}` | None |
| `semantic.motion.duration.flow` | duration | `{primitive.duration.flow}` | None |
| `semantic.motion.duration.departure` | duration | `{primitive.duration.departure}` | None |
| `semantic.motion.duration.ceiling` | duration | `{primitive.duration.maxDuration}` | Hard ceiling for any single animation, including replay-rate adjustment |
| `semantic.motion.easing.enter` | cubicBezier | `{primitive.easing.enter}` | None |
| `semantic.motion.easing.settle` | cubicBezier | `{primitive.easing.settle}` | None |
| `semantic.motion.easing.exit` | cubicBezier | `{primitive.easing.exit}` | None |
| `semantic.motion.travel.panel` | dimension | `{primitive.distance.panel}` | None |
| `semantic.motion.travel.floating` | dimension | `{primitive.distance.floating}` | None |
| `semantic.motion.travel.content` | dimension | `{primitive.distance.content}` | None |
| `semantic.motion.travel.exit` | dimension | `{primitive.distance.exit}` | None |
| `semantic.motion.travel.depth` | dimension | `{primitive.distance.depth}` | None |
| `semantic.motion.travel.feather` | dimension | `{primitive.distance.feather}` | None |
| `semantic.motion.travel.max` | dimension | `{primitive.distance.maxTravel}` | None |
| `semantic.motion.timingRules.T-2.floorMs` | duration | `160ms` | None |
| `semantic.motion.timingRules.T-3.floor` | number | `0.04` | None |
| `semantic.motion.timingRules.T-3.pressFloor` | number | `0.08` | None |
| `semantic.motion.timingRules.T-3.ceiling` | number | `0.12` | None |
| `semantic.motion.timingRules.T-3.deeperIn322.switch-on` | number | `0.2383` | None |
| `semantic.motion.timingRules.T-3.deeperIn322.switch-off` | number | `0.2383` | None |
| `semantic.motion.timingRules.T-3.deeperIn322.resin-confluence` | number | `0.4647` | None |
| `semantic.motion.timingRules.T-4.from` | number | `0.6666666666666666` | None |
| `semantic.motion.timingRules.T-4.to` | number | `1` | None |

### Semantic · typography

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.typography.family` | fontFamily | `Manrope` | None |
| `semantic.typography.readingSize` | dimension | `16px` | None |
| `semantic.typography.readingLeading` | dimension | `25.6px` | None |
| `semantic.typography.scale.display.ratio` | number | `2` | display: multiple of the reading size |
| `semantic.typography.scale.display.leading` | number | `1.1` | display: line height as a multiple of its own size |
| `semantic.typography.scale.display.tracking` | dimension | `-0.055em` | display: letter spacing |
| `semantic.typography.scale.display.weight` | number | `700` | display: Manrope's weight |
| `semantic.typography.scale.title.ratio` | number | `1.5` | title: multiple of the reading size |
| `semantic.typography.scale.title.leading` | number | `1.2` | title: line height as a multiple of its own size |
| `semantic.typography.scale.title.tracking` | dimension | `-0.04em` | title: letter spacing |
| `semantic.typography.scale.title.weight` | number | `700` | title: Manrope's weight |
| `semantic.typography.scale.heading.ratio` | number | `1.25` | heading: multiple of the reading size |
| `semantic.typography.scale.heading.leading` | number | `1.3` | heading: line height as a multiple of its own size |
| `semantic.typography.scale.heading.tracking` | dimension | `-0.03em` | heading: letter spacing |
| `semantic.typography.scale.heading.weight` | number | `700` | heading: Manrope's weight |
| `semantic.typography.scale.subheading.ratio` | number | `1.0625` | subheading: multiple of the reading size |
| `semantic.typography.scale.subheading.leading` | number | `1.45` | subheading: line height as a multiple of its own size |
| `semantic.typography.scale.subheading.tracking` | dimension | `-0.01em` | subheading: letter spacing |
| `semantic.typography.scale.subheading.weight` | number | `600` | subheading: Manrope's weight |
| `semantic.typography.scale.body.ratio` | number | `1` | body: multiple of the reading size |
| `semantic.typography.scale.body.leading` | number | `1.6` | body: line height as a multiple of its own size |
| `semantic.typography.scale.body.tracking` | dimension | `0` | body: letter spacing |
| `semantic.typography.scale.body.weight` | number | `400` | body: Manrope's weight |
| `semantic.typography.scale.label.ratio` | number | `1` | label: multiple of the reading size |
| `semantic.typography.scale.label.leading` | number | `1.3` | label: line height as a multiple of its own size |
| `semantic.typography.scale.label.tracking` | dimension | `0` | label: letter spacing |
| `semantic.typography.scale.label.weight` | number | `750` | label: Manrope's weight |
| `semantic.typography.scale.caption.ratio` | number | `0.8125` | caption: multiple of the reading size |
| `semantic.typography.scale.caption.leading` | number | `1.45` | caption: line height as a multiple of its own size |
| `semantic.typography.scale.caption.tracking` | dimension | `0` | caption: letter spacing |
| `semantic.typography.scale.caption.weight` | number | `400` | caption: Manrope's weight |

### Semantic · spacing

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.spacing.2xs` | dimension | `4px` | Spacing step 2xs |
| `semantic.spacing.xs` | dimension | `8px` | Spacing step xs |
| `semantic.spacing.sm` | dimension | `12px` | Spacing step sm |
| `semantic.spacing.md` | dimension | `16px` | Spacing step md |
| `semantic.spacing.lg` | dimension | `24px` | Spacing step lg |
| `semantic.spacing.xl` | dimension | `32px` | Spacing step xl |
| `semantic.spacing.2xl` | dimension | `48px` | Spacing step 2xl |

### Semantic · breakpoint

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.breakpoint.sm` | dimension | `600px` | Viewport width at which the sm layout begins |
| `semantic.breakpoint.md` | dimension | `850px` | Viewport width at which the md layout begins |
| `semantic.breakpoint.lg` | dimension | `1150px` | Viewport width at which the lg layout begins |
| `semantic.breakpoint.xl` | dimension | `1500px` | Viewport width at which the xl layout begins |

### Semantic · shape

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.shape.contentRadius` | dimension | `28px` | Default content radius; adjustable 14-28px |

### Semantic · range

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.range.atmosphere` | number | `100` | Default 100; valid range 15-100 (R-52 3A; 3.x read 15-90, a level x 0.9) |
| `semantic.range.translucency` | number | `35` | Default 35; valid range 35-85 |
| `semantic.range.elevation` | number | `125` | Default 125; valid range 60-150 |
| `semantic.range.radius` | number | `28` | Default 28; valid range 14-28 |
| `semantic.range.motionSpeed` | number | `1` | Default 1; valid range 0.25-2 |

### Semantic · default

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.default.palette` | string | `prism` | None |
| `semantic.default.mode` | string | `light` | None |
| `semantic.default.density` | string | `comfortable` | None |
| `semantic.default.font` | string | `manrope` | None |
| `semantic.default.reduced` | boolean | `false` | None |
| `semantic.default.reduceMotion` | boolean | `false` | None |
| `semantic.default.overlay` | string | `glimmer` | None |

### Semantic · overlay

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `semantic.overlay.glimmer.base` | string | `resin` | None |
| `semantic.overlay.glimmer.fill` | string | `resin-fill` | None |
| `semantic.overlay.glimmer.dim` | number | `0.5` | None |
| `semantic.overlay.glimmer.opacity` | number | `1` | None |
| `semantic.overlay.reverie.base` | string | `frost` | None |
| `semantic.overlay.reverie.fill` | string | `frost-fill` | None |
| `semantic.overlay.reverie.grain` | boolean | `true` | None |
| `semantic.overlay.reverie.opacity` | number | `1` | None |
| `semantic.overlay.oasis.base` | string | `haze` | None |
| `semantic.overlay.oasis.fill` | string | `haze-fill` | None |
| `semantic.overlay.oasis.opacity` | number | `0.85` | None |
| `semantic.overlay.aura.base` | string | `stone` | None |
| `semantic.overlay.aura.fill` | string | `stone-fill` | None |
| `semantic.overlay.aura.opacity` | number | `1` | None |
| `semantic.overlay.sky.base` | string | `plastic` | None |
| `semantic.overlay.sky.opacity` | number | `0.88` | None |
| `semantic.overlay.accessible.opacity` | number | `0.88` | None |

## Component tokens

Values that belong to one component family and would be wrong to reuse elsewhere. This tier exists so a component can be specific without inventing a private constant.

70 tokens.

### Component · action

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.action.radius` | dimension | `999px` | Action controls are pill-shaped, independent of the content radius |
| `component.action.minTarget` | dimension | `48px` | Minimum interactive target. Above the 44px floor Prismata specifies, which this must never fall below. |
| `component.action.paddingBlock` | dimension | `12px` | Action control block padding: small enough that the 48pt floor sets a one-line button's height, as the boards draw it |
| `component.action.paddingInline` | dimension | `24px` | Action control inline padding |
| `component.action.gap` | dimension | `9px` | Gap between an action's icon and its label |
| `component.action.disabledOpacity` | number | `0.55` | Opacity of a disabled control |

### Component · scrollbar

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.scrollbar.width` | dimension | `6px` | Scrollbar width: the track and the thumb are one 6pt bar with fully round ends, as the scroll area draws it |
| `component.scrollbar.thumbMinLength` | dimension | `32px` | Shortest a thumb may become, so a very long surface stays draggable |
| `component.scrollbar.inset` | dimension | `0px` | Gap between the thumb and the track edge: none, the thumb fills the track across |

### Component · scrollArea

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.scrollArea.fadeDepth` | dimension | `24px` | Depth of the scroll area edge fade, and the scroll padding that keeps focus clear of it |
| `component.scrollArea.inset` | dimension | `8px` | Gap between a scroll area's drawn scrollbar and the viewport's edges, at its side and at both ends |

### Component · layout

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.layout.containerMax` | dimension | `1536px` | Widest the page shell becomes |
| `component.layout.readingMax` | dimension | `920px` | Widest a column of prose becomes, so a line stays a comfortable length |
| `component.layout.gutterCompact` | dimension | `18px` | Shell gutter below the sm breakpoint |
| `component.layout.gutterBase` | dimension | `26px` | Shell gutter between the sm and lg breakpoints |
| `component.layout.gutterWide` | dimension | `44px` | Shell gutter at the lg breakpoint and above |
| `component.layout.minCellWidth` | dimension | `240px` | Narrowest an auto-flowing grid cell becomes before the grid drops a column |
| `component.layout.sidebarWidth` | dimension | `280px` | Default width of a shell's supporting panel: a two-word label plus an icon at comfortable density |

### Component · icon

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.icon.size` | dimension | `20px` | An icon in running content or beside a label |
| `component.icon.action` | dimension | `24px` | The single icon inside an icon button |
| `component.icon.scale` | number | `1.5` | R-65: a glyph is drawn this many times the size of its box, about the box's centre. Strokes stay 2pt. A control's own mark, such as a checkbox's check, keeps its box. R-66: the layout makes room for the glyph's new extent. R-67: inside a control, which keeps its size, the floors are measured to the glyph's box, its extent divided by this factor. |
| `component.icon.well` | dimension | `4px` | R-66: how much a symbol well or small badge grows so its glyph at R-65's size keeps the 8pt edge floor. |
| `component.icon.field` | dimension | `50px` | R-67: the well of a field whose glyph at R-65's size would cross the 16pt floor at 44pt (the magnifier, the calendar) grows to this height. |

### Component · choice

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.choice.boxSize` | dimension | `26px` | A checkbox box or a radio circle |
| `component.choice.boxRadius` | dimension | `9px` | The checkbox box corner; a radio is a circle |

### Component · switch

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.switch.trackWidth` | dimension | `44px` | Switch track width |
| `component.switch.trackHeight` | dimension | `28px` | Switch track height |

### Component · slider

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.slider.trackHeight` | dimension | `8px` | Slider track thickness |
| `component.slider.thumbSize` | dimension | `26px` | Slider thumb, padded to the target floor |

### Component · chip

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.chip.height` | dimension | `32px` | A compact chip, inside a 44px target |

### Component · overlayArrow

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.overlayArrow.size` | dimension | `14px` | The side of the rotated square that points at an overlay's trigger |
| `component.overlayArrow.radius` | dimension | `3px` | The arrow's tip radius, so a pointer is not a needle |

### Component · overlay

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.overlay.maxWidth` | dimension | `480px` | How wide an anchored popover may grow before it stops being anchored to anything |
| `component.overlay.tooltipMaxWidth` | dimension | `352px` | About sixty characters: a tooltip longer than this is documentation |
| `component.overlay.tooltipRadius` | dimension | `18px` | A tooltip's corner radius. Smaller than the content radius the other overlays share, because a tooltip is a compact panel of one or two lines. |

### Component · field

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.field.wellInset` | dimension | `7px` | How much tighter a well's radius is than the shell containing it |

### Component · card

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.card.radius` | dimension | `{semantic.shape.contentRadius}` | Card-shaped buttons keep the content radius so artwork is not clipped |

### Component · focus

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.focus.coreWidth` | dimension | `2px` | Crisp focus core, never blurred |
| `component.focus.coreOffset` | dimension | `3px` | None |

### Component · indicator

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.indicator.size` | dimension | `20px` | Circular state badge |
| `component.indicator.fieldSize` | dimension | `24px` | None |
| `component.indicator.lineWidth` | dimension | `3px` | A line that marks: a drop target's rule, a selected swatch's ring, a quotation's leading rule |

### Component · anchor

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.anchor.underlineOffset` | dimension | `4px` | How far a link's underline sits below the baseline, so a descender is not struck through |

### Component · tree

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.tree.indentStep` | dimension | `20px` | How far one level of a tree is indented from its parent |

### Component · haze

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.haze.inset` | dimension | `8px` | How far a Resin surface holds its Haze content fill back from its own rim, so the glass edge still reads while the label sits on a stable ground. The fill is feathered and therefore lives on an isolated layer behind the content; feathering an element that contains text blurs the text. A Resin strip uses the same inset and its pills carry no material of their own. |

### Component · chart

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.chart.seriesCount` | number | `6` | How many categorical series the palette can tell apart by colour. A seventh series repeats the first colour and must differ by another channel, such as a dash pattern, a fill pattern or a marker shape. Six hues is where perceptual separation runs out, and charts often need more. |
| `component.chart.seriesLightness.light` | number | `0.55` | OKLab lightness every light-mode series colour is drawn at. One lightness for all six is what makes them read as one family rather than a ramp: a categorical scale must not imply an order it does not have. |
| `component.chart.seriesLightness.dark` | number | `0.72` | The same, for dark mode. Higher than light, because the ground is dark and a mark must be lighter than it, but not as high as the ground allows. At 0.80 sRGB can no longer hold the chroma at the violet and blue hues, the colours there go pale, and the first series of a violet palette lands on the same colour as the palette's own action colour, which is a data mark that reads as a button. |
| `component.chart.seriesChroma` | number | `0.18` | OKLab chroma asked for at each series hue, reduced per hue only where sRGB cannot hold it. Asking for one chroma and clipping is what keeps the six equally saturated to the eye. |
| `component.chart.seriesHueOffset` | number | `30` | Degrees the ring of series hues is turned from the palette's own seed hue. Half a step, so the palette hue falls exactly between the first and last series rather than on the first. The ring is centred on the palette rather than started from it for one reason: a series colour sitting on the seed hue at the lightness these are drawn at is the palette's action colour, and a data mark that is the colour of every button on the page is a data mark people try to press. |
| `component.chart.seriesContrast` | number | `3` | The floor every series colour clears against both the surface and the canvas of its mode. A data mark is a graphical object carrying information, so WCAG 1.4.11 applies to it and 3:1 is the bar. Where a hue cannot reach the floor at the stated lightness, its lightness moves until it does. The floor is fixed, and the family resemblance gives way. |
| `component.chart.lineStroke` | dimension | `2.5px` | Weight of the line a line or area chart draws through its values. The heaviest data stroke, because the line is the whole chart: nothing else on the plot carries the series. |
| `component.chart.stroke` | dimension | `2px` | Edge weight for a data mark that is not a chart's own line: a radar polygon's edge, a spark line. |
| `component.chart.fineStroke` | dimension | `1.5px` | Weight of the thin parts of a compound mark: a candle's wicks and outline, a box plot's whiskers and box, the ring of an outlier. Lighter than an edge so the mark's body, not its frame, carries the value. |
| `component.chart.hairline` | dimension | `1px` | The separation a chart draws in the surface colour rather than in ink, between pie segments, heatmap cells, treemap rectangles and map regions. It is a gap that shows the ground through. |
| `component.chart.pointMin` | dimension | `6px` | Smallest drawn point diameter. Points are sized on a scale between this and pointMax; the hit area is the action minimum regardless, so a 6px point is still a 44px target. |
| `component.chart.pointMax` | dimension | `18px` | Largest drawn point diameter. |
| `component.chart.barRadius` | dimension | `4px` | Radius on the value end of a bar only. The base end stays square because it sits on the axis, and rounding it would lift the bar off the line it is measured from. |
| `component.chart.cellGap` | dimension | `2px` | Gap between the square cells of a heatmap or calendar heatmap. |
| `component.chart.ringThickness` | number | `0.4` | A donut's ring thickness as a proportion of its outer radius: the hole is six tenths of the radius, which leaves room for a summary in the centre. Declared rather than chosen per chart so a donut is recognisably the same object at every size. |
| `component.chart.fillOpacity` | number | `0.24` | Opacity of a fill whose job is to show extent without hiding what is behind it, such as the region under a line or the inside of a radar polygon. Low enough that two overlapping series are still two, and that the gridlines a reader measures against are still legible through both. |
| `component.chart.linkOpacity` | number | `0.35` | Opacity of a flow between two nodes. Higher than a fill because a link is the mark rather than its backing, and low enough that a crossing reads as two links rather than as a third shape. |
| `component.chart.intensityFloor` | number | `0.12` | Opacity of the first series colour in a heatmap cell or a calendar day at the lowest value. Above nothing, so an empty cell is still a cell and the grid stays readable. |
| `component.chart.intensitySpan` | number | `0.8` | How far the opacity rises from the floor to the highest value: a cell or a map region is drawn at its floor plus this times its value between 0 and 1. It stops short of solid so the highest cell is still a tint of the plate it sits on. |
| `component.chart.regionFloor` | number | `0.15` | Opacity of the first series colour in a map region at the lowest value. A little above a cell's floor, because a region is outlined and stands alone where cells sit in a grid; the span is the same. |
| `component.chart.intensitySteps` | number | `5` | How many buckets an intensity scale has when it is drawn against a key, for a heatmap cell or a calendar day: the steps at the values 0, a quarter, a half, three quarters and 1. Five, because a reader comparing cells is matching them to a key rather than reading a gradient, and a key with more entries than a hand has fingers is a key nobody uses. |
| `component.chart.gaugeSweep` | number | `180` | Degrees an arc gauge sweeps: a half circle over the top, from the range's low end on the left to its high end on the right. Not a full circle, because a full circle has no ends and a gauge is a value between two of them. The value is written inside the arc, on its baseline, and the two ends of the range sit under the arc's ends. |

### Component · progress

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.progress.ringStroke` | dimension | `6px` | Stroke of a circular progress ring, and of the gauge arc that the catalogue says matches it. One value so the two cannot drift: a gauge is a progress ring that has been told what it is measuring. |

### Component · progressBar

| Token | Type | Value | Meaning |
| --- | --- | --- | --- |
| `component.progressBar.stillSegment.width` | number | `0.4` | Width of the still indeterminate segment, as a fraction of the track (R-13) |
| `component.progressBar.stillSegment.centre` | number | `0.5` | Centre of the still segment, as a fraction of the track (R-13); touches neither end, so it does not read as measured progress |

## Deprecations

A deprecated token still resolves. Its name is kept, and listed here, only so
adopters can migrate before it is removed.

| Token | Replacement or reason |
| --- | --- |
| `removedIn` | 3.0.0 |
| `reason` | Superseded by the named material vocabulary. Two names for one concept is a documentation and tooling problem that multiplies across platform libraries. |
| `tokens` | [object Object] |
| `classes` | [object Object] |

