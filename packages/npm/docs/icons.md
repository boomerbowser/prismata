# Icons

Prismata's icon set is one grid: a 24px view box, 2px strokes at every size, round caps and joins, and `currentColor` so every icon inherits a tested foreground colour.

Prismata has two sets. Its own 117 icons draw every glyph the catalogue's components need, and a component draws only from them. Lucide's 943 are the extended set, for application content.

## Prismata's own icons

Prismata draws its own icons (IC-1, Meridian, 19 December 2026). They are drawn in the baseline's record (`baseline/record/icons.json`), the same drawings the ten Sketch documents draw, and written into the sprite at `assets/icons.svg`. Every one is on the construction below. They are authoritative and are never replaced by a sourced icon of the same name.

### Construction

All numbers are on the 24-unit grid. A component's icon box is that grid scaled, and the stroke stays 2px whatever the box.

<!-- generated:icon-construction -->

| Part | Value |
|---|---|
| Grid | 24 by 24; a drawing fills it edge to edge (0 to 24) |
| Stroke | 2px at every size, round caps, round joins |
| Circle keyline | radius 11 about (12, 12): its outer edge meets the box |
| Square keyline | 20 by 20 at (2, 2), corners 4 |
| Portrait keyline | 16 by 22 at (4, 1), corners 4 |
| Landscape keyline | 22 by 16 at (1, 4), corners 4 |
| Open strokes | span 22 of 24 |
| Corners | 4 on bodies 12 across or more, 2 on smaller parts |
| Dot | a filled circle 3 across |
| Clear space | 2 between strokes that do not join |
| Small drawing | the same grid at a 3-unit stroke, for a 16px box, where a 2px stroke is 3 units |
<!-- /generated:icon-construction -->

The stroke is 2px at every size, so a 14px check is as heavy as a 24px one: each path carries `stroke-width="2"` and `vector-effect="non-scaling-stroke"`, which outrank the stylesheet's 1.8. A control's own mark, such as a checkbox's check, is not an icon and keeps its drawing.

### Size and reach

Every icon is drawn as its boards draw it, at R-65's size. A glyph is measured to its box, and its box is the one the layout gives it. Five keep the extent R-65 drew them and pass their box: `eye`, `eye-off`, `copy`, `calendar` and `search` (IC-2.1 A). Core lets an icon's `svg` show it whole and gives it room as margin (R-66). `--pr-icon-scale` carries R-65's factor, 1.5. A control keeps its size: inside it the floors are measured to the glyph's box, so the glyph may reach a quarter of its box past it (R-67). Outside a control the layout still grows. The token source carries `component.icon.well` (4pt more for a symbol well or small badge), and a field whose glyph would cross the edge floor has a taller well.

Eight drawings are tight by design: at one point two of their strokes come closer than the clear space, or meet, because the shape needs it (a numeral's acute corner, a crescent's tips, the mark's facets). The manifest gives each one's reason as `tight`.

### Small drawings

Five icons have a drawing of their own for a 16px box, where detail closes up at a 2px stroke: `attention-16`, `calendar-16`, `copy-16`, `document-16` and `trash-16`. Use it at 16px and below. The manifest names it as the icon's `small`, and the small drawing's `smallOf` names the icon. Every other icon keeps at least 0.67 between strokes at 16px and has one drawing for every size.

### The groups

Each icon belongs to one group and names the components that draw it (`group` and `usedBy` in the manifest). The gallery below shows them in this order.

<!-- generated:icon-groups -->

| Group | Count | Icons |
|---|---|---|
| Signals | 11 | `alert`, `attention`, `check`, `check-circle`, `close`, `close-circle`, `help`, `info`, `info-circle`, `minus`, `plus` |
| Direction | 17 | `arrow-down`, `arrow-left`, `arrow-right`, `arrow-up`, `chevron`, `chevron-left`, `chevron-right`, `chevron-up`, `chevrons-left`, `chevrons-right`, `external`, `redo`, `refresh`, `sort`, `trend-down`, `trend-up`, `undo` |
| Actions | 15 | `copy`, `download`, `edit`, `filter`, `grip`, `link`, `more`, `more-vertical`, `search`, `share`, `trash`, `unlink`, `upload`, `zoom-in`, `zoom-out` |
| Seeing and access | 5 | `eye`, `eye-closed`, `eye-off`, `lock`, `unlock` |
| Places and things | 21 | `bell`, `calendar`, `clock`, `conversation`, `dashboard`, `directions`, `document`, `file`, `folder`, `home`, `image`, `inbox`, `layers`, `library`, `mail`, `offline`, `settings`, `terminal`, `user`, `users`, `workspace` |
| Inputs and choices | 12 | `at`, `attach`, `code`, `colour`, `contrast`, `heart`, `heart-filled`, `moon`, `star`, `star-filled`, `sun`, `tag` |
| Media | 11 | `captions`, `fullscreen`, `fullscreen-exit`, `pause`, `picture-in-picture`, `play`, `skip-back`, `skip-forward`, `stop`, `volume`, `volume-off` |
| Commerce | 6 | `bag`, `card`, `cart`, `package`, `percent`, `truck` |
| Charts and views | 5 | `chart-bar`, `chart-line`, `chart-pie`, `list`, `list-ordered` |
| Rich text | 9 | `bold`, `heading-2`, `heading-3`, `heading-4`, `italic`, `quote`, `strikethrough`, `subscript`, `underline` |
| Brand and interface | 5 | `bars`, `prismata`, `ring`, `sparkle`, `square` |
| **Total** | **117** | |
<!-- /generated:icon-groups -->

## Lucide

The remainder of the set is derived from Lucide under the ISC License and vendored into `assets/icons/`; see [asset notices](../reference/ASSET-NOTICES.md). Lucide is the extended set, for application content. Each file is drawn 24/22 about its centre (the view box `1 1 22 22`), so its closed shapes meet Prismata's keylines, with the same 2px stroke at every size (IC-1.5). Where one of Prismata's icons draws the same thing, the Lucide file left the set in 4.0 (IC-1.4), so a component never has two answers. That covers every Lucide file that shared a name with ours, and these, which draw the same thing under another name: `x` (use `close`), `circle-check` (`check-circle`), `circle-help` and `circle-question-mark` (`help`), `alert-triangle` (`attention`), `external-link` (`external`), `arrow-up-down` (`sort`), `trending-up` (`trend-up`), `rotate-ccw` (`refresh`), `ellipsis` (`more`), `wifi-off` (`offline`), `volume-x` (`volume-off`), `minimize` (`fullscreen-exit`), `shopping-cart` (`cart`), `shopping-bag` (`bag`), `credit-card` (`card`), `pencil` (`edit`), `sliders` (`settings`), `bar-chart` (`chart-bar`) and `user-round` (`user`).

## Using an icon

Every icon in the set is one file, `@prismata/core/icons/<id>.svg`. Prismata's own are in the sprite as well, `@prismata/core/icons.svg`. On the web, reference a sprite symbol or use a file:

```html
<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
  <use href="assets/icons.svg#workspace"/>
</svg>
```

```js
import closeUrl from '@prismata/core/icons/close.svg';
```

A platform that does not read SVG takes the same drawings as path data. `@prismata/core/icons/geometry` (`tokens/icon-geometry.json`) holds each icon as two path strings on the 24-unit grid, `stroke` and `fill`. Each string uses only absolute `M`, `L`, `C` and `Z`, so any reader of SVG path data reads it. Lucide's 1 1 22 22 view box is already scaled into the grid. Draw `stroke` with a 2pt stroke, round caps and round joins, and fill `fill`, both in the foreground colour. The stroke stays 2pt at every size. Some icons reach past their box (`extent` says how far), so don't clip one to it. Where an icon has a 16pt drawing, `small` names it.

| Platform | Form | Draw it with |
|---|---|---|
| Swift | The Swift package's `PrismataIcons` product: `PrismataIcon.named(_:)`, `PrismataIconShape` and `PrismataIconView` | `PrismataIconView("close", size: 24)`, which takes the 16pt drawing at 16pt and below |
| Kotlin | `@prismata/core/kotlin/icons` (`exports/prismata-icons.kt`): `PrismataIcons[id]` | Compose's `PathParser().parsePathString(icon.stroke).toPath()` |
| Rust | `@prismata/core/rust/icons` (`exports/prismata-icons.rs`): `icon(id)` and `segments(d)` | `segments`, or kurbo's `BezPath::from_svg` |

Lucide's drawings carry their ISC notice into every form: in each generated file's header, and as `LICENSES/lucide-LICENSE.txt` in the Swift package.

Icons beside text are decorative and hidden from assistive technology. An icon-only control needs an accessible name on the control itself and a full-sized interaction target. Do not reduce an icon's opacity to simulate glass, and do not apply material feathering to one: icons stay crisp.

## Gallery

Prismata's own icons come first, in their groups. Choose a size to see every icon drawn at it with the stroke held at 2px, and choose an icon to see it at four sizes, its 16px drawing if it has one, and the components that use it. The search reaches Lucide's icons as well.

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
| prismata | 123 | Original work |
| lucide | 943 | ISC ([notice](../licenses/lucide-LICENSE.txt)) |
| **Total** | **1066** | |

One grid: `0 0 24 24` view box, 2px strokes, round caps and round joins, and `currentColor` so every icon inherits a tested foreground colour.

Prismata's own icons are the 123 symbols of the sprite `assets/icons.svg`: 117 icons, and a 16px drawing for 6 of them. Lucide's are one file per icon under `assets/icons/`, beside the manifest.
<!-- /generated:icon-counts -->
