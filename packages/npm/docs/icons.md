# Icons

Prismata's icon set is one grid: a 24px view box, 2px strokes at every size, round caps and joins, and `currentColor` so every icon inherits a tested foreground colour.

Prismata draws its own icons (IC-1, Meridian, 19 December 2026). There are 117, every glyph the catalogue's components need, drawn in the baseline's record (`baseline/record/icons.json`) and written into the sprite at `assets/icons.svg`. They share one construction: each fills its box edge to edge, the circle keyline's outer edge meets the box, open strokes span 22 of 24, corners are 4 on bodies and 2 on parts, a dot is 3 across, and two strokes that do not join keep 2 clear. Five have a drawing of their own for a 16px box, where detail closes up: `attention-16`, `calendar-16`, `copy-16`, `document-16` and `trash-16`. Use it at 16px and below. The manifest names it as the icon's `small`. They are authoritative and are never replaced by a sourced icon of the same name.

Every icon is drawn as its boards draw it, at R-65's size. A glyph is measured to its box, and its box is the one the layout gives it. Five keep the extent R-65 drew them and pass their box: `eye`, `eye-off`, `copy`, `calendar` and `search` (IC-2.1 A). Core lets an icon's `svg` show it whole and gives it room as margin (R-66). `--pr-icon-scale` carries R-65's factor, 1.5. A control keeps its size: inside it the floors are measured to the glyph's box, so the glyph may reach a quarter of its box past it (R-67). Outside a control the layout still grows. The token source carries `component.icon.well` (4pt more for a symbol well or small badge), and a field whose glyph would cross the edge floor has a taller well.

The stroke is 2px at every size, so a 14px check is as heavy as a 24px one: each path carries `stroke-width="2"` and `vector-effect="non-scaling-stroke"`, which outrank the stylesheet's 1.8. A control's own mark, such as a checkbox's check, is not an icon and keeps its drawing.

The remainder of the set is derived from Lucide under the ISC License and vendored into `assets/icons/`; see [asset notices](../reference/ASSET-NOTICES.md). Lucide is the extended set, for application content. Each file is drawn 24/22 about its centre (the view box `1 1 22 22`), so its closed shapes meet Prismata's keylines, with the same 2px stroke at every size (IC-1.5). Where one of Prismata's icons draws the same thing, the Lucide file left the set in 4.0 (IC-1.4), so a component never has two answers. That covers every Lucide file that shared a name with ours, and these, which draw the same thing under another name: `x` (use `close`), `circle-check` (`check-circle`), `circle-help` and `circle-question-mark` (`help`), `alert-triangle` (`attention`), `external-link` (`external`), `arrow-up-down` (`sort`), `trending-up` (`trend-up`), `rotate-ccw` (`refresh`), `ellipsis` (`more`), `wifi-off` (`offline`), `volume-x` (`volume-off`), `minimize` (`fullscreen-exit`), `shopping-cart` (`cart`), `shopping-bag` (`bag`), `credit-card` (`card`), `pencil` (`edit`), `sliders` (`settings`), `bar-chart` (`chart-bar`) and `user-round` (`user`).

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

The rich text format vocabulary needs `heading-2`, `heading-3`, `heading-4`, `link`, `unlink`, `list`, `list-ordered`, `quote`, `subscript`, `undo` and `redo` (D-35). Prismata draws all eleven itself, and the manifest lists them under `required`. A library draws these glyphs from the set rather than by hand. The Lucide set is an evenly spaced slice of Lucide's, built from the version the lockfile pins (`LUCIDE_SOURCE` points the build at another copy of it).

Icon identifiers are public contract, so an icon leaves the set only in a major version. The build reports every icon that arrives or leaves against the committed manifest and refuses a removal outside a major release.

## The sets

<!-- generated:icon-counts -->

| Source | Count | Licence |
|---|---|---|
| prismata | 122 | Original work |
| lucide | 943 | ISC ([notice](../licenses/lucide-LICENSE.txt)) |
| **Total** | **1065** | |

One grid: `0 0 24 24` view box, 2px strokes, round caps and round joins, and `currentColor` so every icon inherits a tested foreground colour.

This site's own interface uses 122 of them, inlined as a sprite in `packages/npm/assets/icons.svg`; the full set is one file per icon under `packages/npm/assets/icons/`.
<!-- /generated:icon-counts -->
