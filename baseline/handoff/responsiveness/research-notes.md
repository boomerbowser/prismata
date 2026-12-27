# Spacing in three published systems: working notes

Read from each system's own pages on 24 December 2026, for the responsiveness and spacing proposal
(Continuity c83ht to c86vv). These are notes for the proposal, not the proposal. Gaps are named, not filled.

## Fluent 2 (fluent2.microsoft.design/layout)

- Base unit 4. Ramp, in px: 0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36, 40, 48, 52, 56 (`sizeNone`, `size20` to
  `size560`). 2, 6 and 10 are off the 4 grid, for icon padding.
- Tokens are named by size only. Use is described by purpose: component spacing (smaller spacers inside a
  component, for a strong relationship), pattern spacing (rhythm), layout spacing (directing the eye), and
  responsive spacing (spacing inside components, patterns and layouts may change with device scale).
- Proximity: close reads as related, more space weakens it, equal spacing implies equal weight.
- Size classes by window width: small 320 to 479, medium 480 to 639, large 640 to 1023, x-large 1024 to 1365,
  xx-large 1366 to 1919, xxx-large 1920 and up.
- Five named responsive techniques: reposition, resize, reflow, show/hide, re-architect.
- Margins and gutters may change at breakpoints; gutters are multiples of the base unit; 12 columns is common.
- Touch targets: 44 by 44 on iOS and the web, 48 by 48 on Android.
- Not on the page: density modes, or a rule for how padding inside a component changes with its size.

## Ant Design (ant.design/docs/spec/layout, /proximity; customize-theme; components/grid)

- Base: the layout page says 8; the tokens say `sizeUnit` 4 and `sizeStep` 4 (2 in compact).
- Padding tokens, px: XXS 4, XS 8, SM 12, (base) 16, MD 20, LG 24, XL 32. Margin adds XXL 48.
- Relationship is named by size: vertical spacing is small 8, middle 16, large 24 (y = 8 + 8n), dividing the
  information hierarchy. Which pairs each applies to is shown in pictures only.
- Content padding tokens change with screen size: horizontal 16 (24 on large screens), vertical 12 (8 small,
  16 large). Control padding 12 (8 small).
- Breakpoints: xs under 576, sm 576, md 768, lg 992, xl 1200, xxl 1600, xxxl 1920. Grid of 24 columns; gutter
  (16 + 8n), with a responsive example of 8, 16, 24, 32 from xs to lg.
- Control heights 24, 32, 40. A compact algorithm exists; its values are not on these pages.

## Material Design 3 (m3.material.io: styles/spacing, foundations/layout/grids-spacing, breakpoints)

- Base unit 8 (`space100`). Tokens, in dp: 0, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 36, 40, 48, 56, 64, 72
  (`space0`, `space25` to `space900`; the number is the multiple of 8 times 100). Only the most used values are
  defined; a product adds its own on the same pattern.
- Three kinds of spacing: padding (inside an element), gap (between elements) and margin (outside). Position is
  named: horizontal, vertical, leading, trailing, top, bottom. Padding and gaps on the parent come before
  margins on children. A complex component names a gap by the elements on each side (an icon-label gap).
- The scale is one plain line. The adapting is done in each component: its padding attribute maps to a system
  token, and that mapping changes with form factor (mobile, desktop) or density. A pattern several components
  share can be a token of its own (a surface's horizontal content padding).
- Grouping: implicit (closeness and open space) and explicit (outline, divider, shadow). Rhythm, similarity,
  proximity and continuity direct attention. Desktop layouts may use more generous spacing than mobile.
- Breakpoints by window width: compact under 600, medium 600 to 839, expanded 840 to 1199, large 1200 to 1599,
  extra-large 1600 and up. Panes: 1, 1 or 2, 2, 2, up to 3.
- Five questions when moving between breakpoints: what is revealed, how the screen is divided, what is resized,
  what is repositioned, what is swapped. Text stays at 40 to 60 characters a line.
- Density: a numbered scale from 0 down (-1, -2, -3), each step usually 4 less in vertical padding or height.
  It is opt-in, never changes with the breakpoint by itself, and never takes a target under 48.
- When text scales to 200%, spacing stays the same by default.

## What the three share, and where Prismata stands today

| | Fluent 2 | Material 3 | Ant Design | Prismata 5.8 |
|---|---|---|---|---|
| Scale | 4 base, 17 steps to 56 | 8 base, 18 steps to 72 | 4 base, 7 or 8 steps to 48 | 4, 8, 12, 16, 24, 32, 48 |
| Named by | size | size; attributes by kind and position | size (XXS to XXL) | size |
| Relationship | prose: component, pattern, layout | prose: implicit and explicit grouping | 8, 16, 24 by hierarchy | floors only: how close, not how far |
| Changes with room | may change at breakpoints | per component, by form factor | content padding by screen size | never |
| Size classes | 6, by window | 5, by window | 7, by window | 4 breakpoints, 1 in use |
| Density | none stated | opt-in scale, 4 a step | compact algorithm | comfortable and compact |
| Techniques named | 5 | 5 questions | 2 layouts | 9 rules below a minimum, in words |

None of the three sizes a component by its own container; all three use the window. Prismata's sizing contract
already goes by the component's own width, which is the stricter and more portable rule.
