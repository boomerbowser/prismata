# Icons

Prismata's icon set is one grid: a 24px view box, 1.8px strokes, round caps and joins, and `currentColor` so every icon inherits a tested foreground colour.

Icon files carry no stroke width, cap, join or colour of their own. Those come from the stylesheet, so the contract lives in one place and cannot drift across a thousand files. An icon that carries its own stroke is a defect.

Twenty-seven symbols are original Prismata work and live in the sprite at `assets/icons.svg`. Nine were drawn for Prismata's own interface: `prismata`, `layers`, `document`, `directions`, `workspace`, `conversation`, `library`, `attention` and `sparkle`. Eighteen are the baseline's own glyphs: `plus`, `close`, `chevron`, `chevron-right`, `chevron-left`, `check`, `copy`, `alert`, `info`, `minus`, `search`, `eye`, `eye-off`, `calendar`, `upload`, `bars`, `square` and `ring`. They are authoritative and are never replaced by a sourced icon of the same name. The remainder are derived from Lucide under the ISC License and vendored into `assets/icons/`; see [asset notices](../reference/ASSET-NOTICES.md).

The baseline's glyphs are drawn as its boards draw them, 1.5 times the size of the box they sit in, about its centre (R-65), so a glyph reaches a quarter of its box past it on each side. Core lets an icon's `svg` show it whole and gives it that room as margin, so its inset and its gap to a label are measured from where it is drawn (R-66). `--pr-icon-scale` carries the factor. A control keeps its size: inside it the floors are measured to the glyph's box, so the glyph may reach a quarter of its box past it (R-67). Outside a control the layout still grows. The token source carries `component.icon.well` (4pt more for a symbol well or small badge), and a field whose glyph would cross the edge floor has a taller well. Their stroke is 2px at every size, so a 14px check is as heavy as a 24px one: each path carries `stroke-width="2"` and `vector-effect="non-scaling-stroke"`, which outrank the stylesheet's 1.8. Lucide's `search`, `plus`, `copy`, `calendar`, `chevron-left` and `square` files left the set in 4.0 for them; use the sprite symbols. A control's own mark, such as a checkbox's check, is not an icon and keeps its size.

## Using an icon

Reference a sprite symbol, or inline a vendored file:

```html
<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
  <use href="assets/icons.svg#workspace"/>
</svg>
```

Icons beside text are decorative and hidden from assistive technology. An icon-only control needs an accessible name on the control itself and a full-sized interaction target. Do not reduce an icon's opacity to simulate glass, and do not apply material feathering to one: icons stay crisp.

## Gallery

<div id="icon-gallery" data-manifest="../assets/icons/manifest.json">
  <p class="stage-note">Enable JavaScript to search the icon set. The complete list is in <code>assets/icons/manifest.json</code>.</p>
</div>

<script src="../assets/icons.js" defer></script>

## Icons the vocabularies require

The set is an evenly spaced slice of Lucide's, so an icon a Prismata vocabulary needs can fall outside it. `tools/build-icons.cjs` keeps a named list of required icons whatever the slice picks: today the rich text format vocabulary's `heading-2`, `heading-3`, `heading-4`, `link`, `unlink`, `list`, `list-ordered`, `quote`, `subscript`, `undo` and `redo` (D-35). The manifest lists them under `required`. A library draws these glyphs from the set rather than by hand.

Icon identifiers are public contract, so an icon leaves the set only in a major version. The build reports every icon that arrives or leaves against the committed manifest and refuses a removal outside a major release.

## The sets

<!-- generated:icon-counts -->

| Source | Count | Licence |
|---|---|---|
| prismata | 27 | Original work |
| lucide | 1003 | ISC ([notice](../licenses/lucide-LICENSE.txt)) |
| **Total** | **1030** | |

One grid: `0 0 24 24` view box, 1.8px strokes, round caps and round joins, and `currentColor` so every icon inherits a tested foreground colour.

This site's own interface uses 27 of them, inlined as a sprite in `packages/npm/assets/icons.svg`; the full set is one file per icon under `packages/npm/assets/icons/`.
<!-- /generated:icon-counts -->
