# Component catalogue

Prismata specifies 284 components across 14 categories. Parity is measured against Mantine, Ant Design and MUI, and against each platform's own system, Apple's HIG, Material 3 and Fluent (B-11); each entry names the components it corresponds to in them.

Prismata specifies appearance: anatomy, states, material, geometry and the semantics a correct implementation must expose. It does not ship focus management, menu keyboard behaviour, date arithmetic or a rich-text engine. Products bring their own accessible primitives and style them with Prismata. Every entry says which parts Prismata supplies and which parts the product owns.

This chapter is generated from `packages/npm/tokens/catalogue/`. The same source generates the parity manifest in `libraries/parity.json`, so a component cannot appear in one and not the other.

## Coverage

| Category | Components | With motion |
| --- | --- | --- |
| [Layout and structure](#layout-and-structure) | 14 | 1 |
| [Navigation](#navigation) | 17 | 15 |
| [Actions](#actions) | 9 | 9 |
| [Inputs and forms](#inputs-and-forms) | 52 | 45 |
| [Data display](#data-display) | 36 | 27 |
| [Feedback and status](#feedback-and-status) | 15 | 14 |
| [Overlays](#overlays) | 11 | 9 |
| [Typography](#typography) | 17 | 2 |
| [Utility and behaviour](#utility-and-behaviour) | 25 | 2 |
| [Charts](#charts) | 24 | 5 |
| [Media](#media) | 5 | 4 |
| [Commerce](#commerce) | 24 | 15 |
| [Screens](#screens) | 15 | 10 |
| [Blocks](#blocks) | 20 | 6 |
| **Total** | **284** | **164** |

## Surfaces

Every component is made of one or more of these surfaces. Its Surface row names them, outer to inner. The vocabulary is `packages/npm/tokens/surfaces.json`. Each surface is implemented by the `prismata.css` recipe shown, and the build refuses a component that names a surface with no recipe. A library implements each surface once, and every component made of that surface uses the implementation.

| Surface | Materials | Recipe | Components | Use |
| --- | --- | --- | --- | --- |
| <a id="surface-plastic"></a>**Plastic foundation** `plastic` | Plastic | <code>.pr-plastic</code> | 16 | The root scene or window. One contextual, opaque foundation per view; never a component. |
| <a id="surface-frost"></a>**Frost panel** `frost` | Frost | <code>.pr-frost</code> | 74 | Intermediate task frames and every transient surface that opens over content: side panels, drawers, sheets and app bars, and menus, popovers, tooltips and toasts (R15e). Reading content inside it sits on Haze. `.pr-frost.bar` is a transient overlay shaped as a row of controls, a pill with 4px padding: the selection toolbar over highlighted text. `.pane` takes the content radius, for a pane beside content: a navigation rail, a filter panel, a workspace pane. `.flat` drops the grain. `.docked` is a pane docked to the window's edges, with no rim, radius or shadow: an app bar, a sidebar. `.sheet` slides over content from an edge, with the `--pr-edge` rim, the content radius and the float shadow: a drawer. `.reading` holds a Haze reading fill on `::after`, inset by `--pr-frost-reading-inset` (default `--pr-haze-inset`): a toast, a popover. `.flat` composes with `.pane`, `.docked` and `.sheet` (2.7.0). |
| <a id="surface-haze"></a>**Haze reading surface** `haze` | Haze | <code>.pr-haze</code> | 146 | Anything read: cards, rows, panels, wells, forms, messages, decisions. 80% fill, 1.95px feather on an isolated paint layer, crisp foreground. `.pr-well` is the same recipe recessed into a Frost or Resin frame. `.pr-haze.overlay` is the recessed overlay: a transient overlay opened inside a pane that is already lifted, drawn as a flat Haze fill with the `--pr-edge` rim and the content shadow, so it can be told from the pane it sits in. `.inset` is a reading card with no border box, its fill inset by `--pr-haze-inset` and no shadow under it: an alert, a result, a product card. `.flush` is the same card filled to its own edge: a thumbnail, a slide, a chart node. `.flat` is the fill on the element itself, with no feather and no layer: a list or accordion row. `.flat.sunken` falls back to the alternate surface instead of the surface: a placeholder. `.raised` gives raised elevation; `.dipped` sinks inward with inner layers only. |
| <a id="surface-resin"></a>**Resin plane** `resin` | Resin | <code>.pr-resin</code> | 103 | One floating Resin plane with no reading fill of its own, pill-shaped unless it is a panel: a player's transport bar, a pinned element, a Resin handle over imagery or between regions. Its glass sits on `::before` beside its content so controls inside it keep their own glass (P-35 A), while a nested Resin plane still loses its backdrop filter. A plane whose controls are labels to be read holds a Haze fill as well, and is a dock. `.pr-resin.transport` is the media transport: the pill with 4px block and 12px inline padding around its 48px controls (58px tall with its rim), with tabular time readouts, wrapping to a second row in a player narrower than 420px. `.pr-media` is the stage it sits on (the content radius, the letterbox, `--pr-media-aspect` and `--pr-media-fit`), and `.pr-media-bar` is the region inset 12px, or the safe area in full screen, that holds the transport. `.flat` drops the sheen layers, for a plane that is a mark rather than a control: a step or timeline marker. `.divider` is the handle between resizable regions: the Resin fill and blur only, with no rim, shadow or sheen, falling back to the outline colour (2.7.0). |
| <a id="surface-resin-panel"></a>**Resin panel** `resin-panel` | Resin | <code>.pr-resin.panel</code> | 1 | The Resin plane with the content radius instead of the pill, for a floating control plane that is a rectangle: a floating window, a media control bar wider than it is tall. Same fill, rim, blur and float shadow; only the geometry changes. |
| <a id="surface-control"></a>**Resin control** `control` | Resin + Haze | <code>.pr-button</code> | 79 | An action: a Resin shell with the 8px-inset Haze reading pad and the optical sheen. Pill geometry with `.pr-button`, which coats a `button` or an `a`; `.pr-control` coats any element. `.primary` tints the pad, `.quiet` removes it, `.danger` adds the destructive boundary. Selected state is the primary pad plus label weight 800. |
| <a id="surface-field"></a>**Field shell** `field` | Resin + Haze | <code>.pr-field-shell</code> | 29 | The Resin surround of a native text entry, with the Haze well the value is read on and the circular field-state badge. The native control keeps its functional boundary and semantics. `.pr-editor` is the editable surface inside a rich text field: the shared prose vocabulary (headings, lists, checklists, marks, insertions and deletions) with the primary caret and a 28% primary selection, distinct from the primary-soft highlight (D-34). `.pr-editor-toolbar` is its toolbar, above the text on a fine pointer and below it, clear of the touch keyboard, on a coarse one. `.block` is the shell as a block that fills its row, for a field laid out in a form (2.7.0). |
| <a id="surface-compact"></a>**Compact display** `compact` | Resin + Haze | <code>.pr-resin-haze</code> | 25 | Small displays that sit on content and act: a tag that is removed or chosen, a compact control. A badge, a count or a keyboard cap is static and takes the static frame (`frost-haze`). A Resin shell with the inset Haze pad, 18px radius. Not for anything that opens. Transient overlays are Frost. `.count` is the size for a count: a 20px circle that grows to a pill, filled to its own edge, with no block padding. |
| <a id="surface-frost-haze"></a>**Static frame** `frost-haze` | Frost + Haze | <code>.pr-frost-haze</code> | 22 | Static information displays (non-interactive tags, labels, board plates, counts) framed in Frost with raised Haze 8px inside (R-9, R-10). Same padding as `.pr-resin-haze`, while interactive elements use `.pr-resin-haze`. `.count` sizes it for a 20px circle or compact pill filled to its own edge. |
| <a id="surface-stone"></a>**Stone label backing** `stone` | Stone | <code>.pr-stone</code> | 6 | A label over an unknown or moving backdrop: a caption on media, a status bar over a scene. 55% light / 60% dark fill, feathered like Haze, crisp text. `.pr-media-caption` is a caption cue rendered by the library: the Stone backing on a box above the transport, never under it. `.large`, `.larger` and `.solid` are the reader's caption style: a cue 1.25 or 1.5 times the size, and a cue on the opaque surface. `::cue` on a `.pr-media` video is the flat fill for the browser's own renderer, which follows the reader's system caption settings. |
| <a id="surface-overlay"></a>**Overlay** `overlay` | None | <code>.pr-overlay</code> | 12 | The overlay layer behind a modal, drawer, or scrim. Carries no material of its own; instead renders whichever of the five overlays (`glimmer` default, `reverie`, `oasis`, `aura`, `sky`) is chosen in `data-prismata-overlay`, falling back to accessible `0.88` over canvas paints under reduced transparency or the opaque setting. |
| <a id="surface-mirage"></a>**Overlay (deprecated alias)** `mirage` | None | <code>.pr-mirage</code> | 0 | Deprecated alias for `overlay` (`.pr-overlay`). Kept so 3.x markup and consumers reading surface id `mirage` continue to resolve the same overlay recipe. |
| <a id="surface-dialog"></a>**Dialog** `dialog` | Resin + Haze | <code>.pr-dialog</code> | 2 | A Resin frame (panel radius 34px, padding 16px, float shadow, `--pr-dialog-rim`) over the product's overlay, holding a `.pr-dialog-reading` Haze surface (18px radius) with actions on Resin 16px below. Without `.pr-dialog-reading`, the dialog draws one Haze pad 16px inside (`::after`) so 3.x markup stays readable. `.pr-dialog-body`, worn with `.pr-scroll-frost`, scrolls inside `.pr-dialog-reading`. `position: fixed` is for a native `&lt;dialog&gt;`; on any other element the host positions it. |
| <a id="surface-indicator"></a>**Indicator** `indicator` | Haze | <code>.pr-indicator</code> | 1 | A 20px informational circle painting Haze on an isolated layer, or, as `.pr-indicator.pill`, the dipped, tinted fill that travels behind the selected segment of a strip (D-37): tabs, a segmented control, the dock, bottom navigation or a toggle button group. The circle is Haze rather than Resin, because it sits on a surface that is often already translucent. Neither is ever the only mark of a selection: the selected segment keeps its label weight, and the circle never marks one at all. |
| <a id="surface-status"></a>**Status badge** `status` | Frost | <code>.pr-status</code> | 3 | Static, so framed in Frost: a pill with its symbol well and its word. The semantic ink and surface pair behind a symbol, with words beside it. Status colours are independent of the palette and are never redefined by it. |
| <a id="surface-bubble"></a>**Authored bubble** `bubble` | Haze | <code>.pr-bubble</code> | 1 | A Haze message surface with a directional tight corner. `.own` uses the palette's own-content pair. |
| <a id="surface-table"></a>**Table** `table` | Resin + Haze | <code>.pr-table-scroll</code> | 5 | A Resin shell with an inset Haze fill holding the table, with the primary-soft header and the Resin scrollbar. Rows are read on the Haze; sort and selection are announced, and selection is label weight. |
| <a id="surface-dock"></a>**Dock** `dock` | Resin + Stone | <code>.pr-dock</code> | 5 | A Resin plane holding labelled controls on one Stone label backing (`.pr-dock-inner`), so every label reads on the same protected ground: a dock of destinations, a toolbar or a command bar. A tab strip and a segmented control are Resin alone, and an action bar is a group with a Haze pad, as the baseline draws them. The controls inside are transparent; the current or selected one takes weight 800 and dips under the selected tint (05 Navigation), whether it is a dock's destination, a tab or a segment. The controls may be buttons, tabs (`[role=tab]`, selected by `aria-selected`), radio labels (selected by `:checked`) or links (current by `aria-current`); only buttons were reached before 2.3.0. |
| <a id="surface-group"></a>**Group** `group` | Resin + Haze | <code>.pr-group</code> | 3 | A Resin plane whose controls touch: button groups and split buttons. The silhouette is one pill, the interior corners square off against their neighbours, and a hairline in `--pr-edge` separates them. The children keep their fill and give up their own elevation and diffusion, because the plane is the group's. `.vertical` stacks them. Not a dock: a dock spaces its controls apart on its Haze fill. |
| <a id="surface-nav-item"></a>**Navigation entry** `nav-item` | Resin | <code>.pr-nav-item</code> | 2 | An entry in side navigation, a rail or a tree of destinations. At rest it has no material of its own and sits on the panel beneath it. Hover raises the button's Resin shell with its convex face, and the selected or current entry dips that shell under the selected tint at weight 800, as the baseline draws the nav link (05 Navigation). Pill hit area, 44px target. `.stacked` puts the icon above the label for a rail, in an 18px rounded rectangle. |
| <a id="surface-bare"></a>**Bare control** `bare` | None | <code>.pr-bare</code> | 0 | A control that must not wear the Resin coat because it sits inside a surface that already has one: a disclosure chevron, a chip's remove button, a sort header, a stepper's arrows, a dismiss button on a toast. Prismata paints every button by element, so this class subtracts the fill, the shadow, the backdrop filter and both pseudo-layers. The focus ring and the target floor stay. |
| <a id="surface-drag-handle"></a>**Drag handle** `drag-handle` | None | <code>.pr-drag-handle</code> | 1 | A bare control with a grip glyph and a lift while dragging. Keyboard drag is the product's; the handle only says it can be grabbed and when it has been. |
| <a id="surface-choice"></a>**Selection control** `choice` | Resin | <code>input:is([type=checkbox],[type=radio])</code> | 5 | Native checkbox, radio, switch and range, styled by element: a Resin box, circle or track with a contained mark, and the marked glass thumb. Semantics stay native. `.pr-choice` is the same box on any element, for a library that keeps the input visually hidden and draws the box itself (2.8.0); `.radio` is the circle, and a switch's track is the box at the track's size with the pill radius. The mark and the selected colour are the component's. `.pr-choice.outline` is the outlined box: the `--pr-outline` boundary, the plain Resin fill and a single inset rim (2.8.0). In opaque mode and under reduced transparency the box, native or not, becomes the surface with no backdrop (2.8.0). |
| <a id="surface-native"></a>**Native control furniture** `native` | None | <code>select option</code> | 0 | Parts of native controls the browser draws and Prismata tints: select options, the file button. Platform-owned popups keep platform drawing. |
| <a id="surface-none"></a>**No surface of its own** `none` | None | None | 61 | Layout, typography, behaviour and drawing components that inherit whatever they sit on. A chart's marks, a divider, a provider. |

## Layout and structure

Surfaces and arrangement. These carry Prismata's material hierarchy; everything else sits inside them.

### App shell

Plastic foundation, optional Frost sidebar and header, a content region, and a floating Resin destination group. A Plastic viewport, a Frost panel holding a title and a search glyph and a content region. When expanded or collapsed, a Frost panel holding three destinations. When narrow, a Resin shell holding its light, a Stone backing and three destinations. It uses the nav rail, the app bar and the dock.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>expanded, collapsed, narrow</td></tr>
<tr><th scope="row">Material</th><td>Plastic foundation; Frost supporting panels; Resin destination plane</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-dock">Dock</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-stone">Stone label backing</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius = content radius + 6px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>container · below its minimum: reflow</td></tr>
<tr><th scope="row">Semantics</th><td>Landmark roles: banner, navigation, main, contentinfo. One main per view.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material assignment per region, elevation ordering, safe-area handling</td></tr>
<tr><th scope="row">Product owns</th><td>Routing, which regions exist, persistence of the collapsed state</td></tr>
<tr><th scope="row">Parity</th><td>mantine:AppShell · antd:Layout · mui:Box+Drawer</td></tr>
</tbody></table></div>

### Container

Max-width reading column with responsive gutters. The viewport, with no material of its own and a container region holding a content title and a content body.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>None; inherits the surface beneath</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Gutters follow the 4px rhythm: 18/26/44px by viewport</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>container</td></tr>
<tr><th scope="row">Semantics</th><td>Presentational only; must not introduce a landmark</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Width ceiling and gutter scale</td></tr>
<tr><th scope="row">Product owns</th><td>Which content is constrained</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Container · mui:Container · antd:Layout.Content</td></tr>
</tbody></table></div>

### Grid

Column grid with a consistent gutter and responsive column counts. Four cell regions holding a span.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Gutters from the 4px rhythm; 12-column reference</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>container · below its minimum: reflow</td></tr>
<tr><th scope="row">Semantics</th><td>Presentational; reading order must match visual order</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Gutter scale and breakpoint behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>Column spans per breakpoint</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Grid · mui:Grid · antd:Row+Col</td></tr>
</tbody></table></div>

### Simple grid

Equal-width auto-flowing cells. Five item regions holding a label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Shared gutter with Grid</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>container · below its minimum: reflow</td></tr>
<tr><th scope="row">Semantics</th><td>Presentational</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Minimum cell width and gutter</td></tr>
<tr><th scope="row">Product owns</th><td>Cell count and content</td></tr>
<tr><th scope="row">Parity</th><td>mantine:SimpleGrid · mui:Grid · antd:Row</td></tr>
</tbody></table></div>

### Stack

Vertical arrangement with one spacing value between children. Three item regions holding a label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Spacing from the 4px rhythm</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>container</td></tr>
<tr><th scope="row">Semantics</th><td>Presentational</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Spacing scale</td></tr>
<tr><th scope="row">Product owns</th><td>Which spacing step</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Stack · mui:Stack · antd:Space</td></tr>
</tbody></table></div>

### Group

Horizontal arrangement with wrapping and alignment control. Two control buttons, a control button in the primary colour and a bound region.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, wrapped</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Spacing from the 4px rhythm</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>container · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Presentational</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Spacing scale and wrap behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>Alignment and content</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Group · mui:Stack · antd:Space</td></tr>
</tbody></table></div>

### Divider

A hairline rule, optionally with a centred or leading label. A hairline. When plain or labelled, an above and a below. When vertical, a leading item and a trailing item. When labelled, a divider label and a hairline.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>plain, labelled, vertical</td></tr>
<tr><th scope="row">Material</th><td>Edge colour token; never a heavy rule</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>1px, full-bleed within its container</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill</td></tr>
<tr><th scope="row">Semantics</th><td>role=separator with an accessible name when labelled; decorative dividers are aria-hidden</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Rule colour and label treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Placement and label text</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Divider · mui:Divider · antd:Divider · material3:Divider · fluent:Divider</td></tr>
</tbody></table></div>

### Aspect ratio

A box that reserves a fixed ratio before its content loads. A ratio box region holding a ratio.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>Inherits; commonly wraps Image or a media surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius when clipping media</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Presentational</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Reserving space so loading media does not shift layout</td></tr>
<tr><th scope="row">Product owns</th><td>The ratio and the media</td></tr>
<tr><th scope="row">Parity</th><td>mantine:AspectRatio · mui:Box · antd:—</td></tr>
</tbody></table></div>

### Scroll area

A bounded scrolling region with a Prismata scrollbar and edge fades. The viewport, with no material of its own, four rows, a scroll track and a scroll thumb.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-start, scrolling, at-end</td></tr>
<tr><th scope="row">Material</th><td>Inherits; edge fade uses the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Inherits container radius; fade depth 24px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll</td></tr>
<tr><th scope="row">Semantics</th><td>Keyboard scrollable; must be focusable when it is the only way to reach content</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scrollbar appearance, edge fade, reduced-motion behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>What scrolls and how far</td></tr>
<tr><th scope="row">Parity</th><td>mantine:ScrollArea · mui:Box · antd:— · hig:Scroll views</td></tr>
</tbody></table></div>

### Center

Centres a single child on both axes. A bound region and a control button in the primary colour.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>None</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>container</td></tr>
<tr><th scope="row">Semantics</th><td>Presentational</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Nothing beyond layout</td></tr>
<tr><th scope="row">Product owns</th><td>Content</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Center · mui:Box · antd:Flex</td></tr>
</tbody></table></div>

### Space

An explicit gap from the spacing scale. An above region holding a label, a dimension, a dimension value and a below region holding a label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>4px rhythm</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Presentational; never used to convey grouping to assistive technology</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Spacing scale</td></tr>
<tr><th scope="row">Product owns</th><td>Which step</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Space · mui:Box · antd:Space</td></tr>
</tbody></table></div>

### App bar

A Frost band across the top of a view, holding a title, navigation affordances and actions. A Frost panel holding a title, a user glyph and a search glyph. When scrolled, a line under the bar.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, scrolled, condensed</td></tr>
<tr><th scope="row">Material</th><td>Frost band over the view's foundation</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Full-bleed; no radius on the outer edges; actions are pills.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>role="banner" unless nested; the title is the page heading or labels one.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, elevation on scroll, action geometry</td></tr>
<tr><th scope="row">Product owns</th><td>Which actions appear, scroll behaviour, routing</td></tr>
<tr><th scope="row">Parity</th><td>mui:AppBar · antd:Layout.Header · hig:Navigation bars · material3:Top app bar · fluent:Toolbar</td></tr>
</tbody></table></div>

### Masonry

A column layout that packs items of unequal height without stretching them. Six tile regions.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, reflowing</td></tr>
<tr><th scope="row">Material</th><td>None of its own; children carry material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Gap follows the spacing scale; columns respond to container width.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>container · below its minimum: reflow</td></tr>
<tr><th scope="row">Semantics</th><td>A list when the items are a set; otherwise presentational.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Spacing, breakpoint behaviour, reduced-motion reflow</td></tr>
<tr><th scope="row">Product owns</th><td>Item content and ordering</td></tr>
<tr><th scope="row">Motion</th><td><code>reorder</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Masonry · mui:Masonry</td></tr>
</tbody></table></div>

### Overflow list

A single row that measures itself and moves what does not fit into a menu. Two item buttons and a bound region. When all visible, an item button. When overflowing, an overflow trigger button. When menu open, a Resin shell holding an overflow label and a Frost panel holding a row. It uses the menu.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>all-visible, overflowing, menu-open</td></tr>
<tr><th scope="row">Material</th><td>Children keep theirs; the overflow menu is Frost</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Overflow trigger is a pill and reaches 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>The overflow trigger names how many items it holds; hidden items stay reachable.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Measurement, the trigger, the menu material</td></tr>
<tr><th scope="row">Product owns</th><td>Item content, priority order</td></tr>
<tr><th scope="row">Parity</th><td>mantine:OverflowList</td></tr>
</tbody></table></div>

## Navigation

Moving between destinations. Current location is a dot; selection within a set is label weight. Neither is ever a check mark.

### Anchor

Inline text link with an offset underline. A link and an underline. When external, an external glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, focus, visited, external</td></tr>
<tr><th scope="row">Material</th><td>None; inherits reading surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Underline offset 4px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Native anchor with an href. A link that acts is a button, not a link.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Colour, underline offset, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Destination and external-link disclosure</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Anchor · mui:Link · antd:Typography.Link · fluent:Link</td></tr>
</tbody></table></div>

### Nav link

Pill-shaped destination with optional icon, label and current-location dot. A glyph and a label. When hover, current or pressed, a fill. When current, a location dot.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, pressed, focus, current, disabled</td></tr>
<tr><th scope="row">Material</th><td>None of its own at rest: a navigation entry is furniture on the panel beneath it. Hover raises the button's Resin shell; the current entry dips it under the selected tint, at weight 800, with the location dot at its end</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-nav-item">Navigation entry</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; minimum 44px target</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>aria-current="page" for the active destination, never aria-selected</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, pill geometry, current-location dot, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Routing and which destination is current</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:NavLink · mui:ListItemButton · antd:Menu.Item</td></tr>
</tbody></table></div>

### Navigation rail

A vertical Frost panel of nav links, collapsible to icons. A Frost panel holding four destinations.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>expanded, hover, pressed, collapsed, narrow</td></tr>
<tr><th scope="row">Material</th><td>Frost panel; its destinations are navigation entries, the current one dipped under the selected tint at weight 800 with the location dot</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-nav-item">Navigation entry</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius = content radius + 6px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed · below its minimum: reflow</td></tr>
<tr><th scope="row">Semantics</th><td>nav landmark with an accessible name; collapsed items keep accessible names</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel material, collapse geometry, active treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Destination list, routing, collapse persistence</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:NavLink · mui:Drawer · antd:Menu · hig:Sidebars · material3:Navigation rail · fluent:Nav</td></tr>
</tbody></table></div>

### Destination dock

One floating Resin plane holding labelled destinations on a shared Stone label group. A Resin shell holding its light, a Stone backing and three destinations. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, selected, hover, pressed, focus</td></tr>
<tr><th scope="row">Material</th><td>Resin plane, Stone label backing; the selected destination dips under the selected tint</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-dock">Dock</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-stone">Stone label backing</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; 52px minimum destination height</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>nav landmark; aria-pressed or aria-current on the destination</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The single shared plane, label weight for the current entry, elevation</td></tr>
<tr><th scope="row">Product owns</th><td>Destinations and routing</td></tr>
<tr><th scope="row">Motion</th><td><code>selection-travel</code></td></tr>
<tr><th scope="row">Parity</th><td>mui:BottomNavigation · antd:Menu · mantine:SegmentedControl</td></tr>
</tbody></table></div>

> One plane, not three separate glass objects. This is an approved-baseline requirement.

### Breadcrumbs

Ordered trail of anchors with a separator, collapsing in the middle when space is short. A crumb, a chevron right glyph, a chevron right glyph and a current page. When default, current or hover, a crumb. When collapsed, a collapsed crumb.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, collapsed, current</td></tr>
<tr><th scope="row">Material</th><td>None; sits on the reading surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Separator from the icon set; 44px targets on touch</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>nav landmark with an ordered list; aria-current="page" on the final crumb</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Separator, collapse behaviour, current treatment</td></tr>
<tr><th scope="row">Product owns</th><td>The trail and its destinations</td></tr>
<tr><th scope="row">Motion</th><td><code>breadcrumb</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Breadcrumbs · mui:Breadcrumbs · antd:Breadcrumb · fluent:Breadcrumb</td></tr>
</tbody></table></div>

### Tabs

A Resin tab strip with a selected tab and an associated panel. A Resin shell, its light, three tabs and a Frost panel holding a panel text. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, focus, selected, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin strip; the selected tab dips under the selected tint</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill tabs inside a pill strip; 44px minimum</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll</td></tr>
<tr><th scope="row">Semantics</th><td>role=tablist/tab/tabpanel with arrow-key, Home and End navigation and aria-selected</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Strip material, label weight for the selected tab, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>The roving tabindex implementation and panel content</td></tr>
<tr><th scope="row">Motion</th><td><code>tab-in</code>, <code>selection-travel</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Tabs · mui:Tabs · antd:Tabs · hig:Tab bars · material3:Tabs · fluent:TabList</td></tr>
</tbody></table></div>

### Pagination

Page controls with previous and next, numbered pills and an ellipsis for elided ranges. A previous button, a page: a Resin shell holding its light, a Haze pad, the selected tint when default, disabled, hover or focus and a label, two page buttons, an ellipsis and a next button. Current takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, current, disabled, hover, focus</td></tr>
<tr><th scope="row">Material</th><td>Resin shells with Haze fill</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; 44px minimum target</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>nav landmark with an accessible name; aria-current="page" on the active page</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Pill geometry, current treatment, elision rules</td></tr>
<tr><th scope="row">Product owns</th><td>Page count, routing and the data fetch</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Pagination · mui:Pagination · antd:Pagination</td></tr>
</tbody></table></div>

### Stepper

Ordered steps with a connector, each showing its own completion state. Two steps, a first connector, a step: a Resin shell, a number and a step label and a second connector. Current takes the selected tint. Error marks step 2 with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>upcoming, hover, current, complete, error, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin step markers on a Haze track</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Circular markers; connector 2px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>Ordered list; the current step carries aria-current="step"; state is announced in text, not by colour</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Marker geometry, connector, state treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Step validation and whether steps are navigable</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code>, <code>raise-complete</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Stepper · mui:Stepper · antd:Steps</td></tr>
</tbody></table></div>

> A completed step may use a check mark: that is information display about validation, not a selection cue.

### Burger

An icon-only control that discloses navigation on narrow viewports. A Resin shell, its light, a Haze pad and a glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, open, hover, focus</td></tr>
<tr><th scope="row">Material</th><td>Resin shell</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill or circle; 44px minimum</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>button with aria-expanded and aria-controls, and a real accessible name</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, geometry, the open/closed icon transition</td></tr>
<tr><th scope="row">Product owns</th><td>What it discloses</td></tr>
<tr><th scope="row">Motion</th><td><code>icon-turn</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Burger · mui:IconButton · antd:Button</td></tr>
</tbody></table></div>

### Command palette

An overlay from the product's option holding a Resin frame, a Haze reading surface, a dipped search well, raised Haze highlighted rows, and keyboard hints. When closed, the product’s view. When open, searching, empty or loading, the product’s page, the overlay and a Resin panel holding a dipped Haze search, a search glyph when open or empty, a query, a group heading when open, raised Haze when open, two results when open, a held note when searching or loading, a note that nothing is there yet when empty and a shortcut hint. It uses the scrim.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, open, searching, empty, loading</td></tr>
<tr><th scope="row">Material</th><td>Product's overlay; Resin frame, Haze reading surface, dipped well search field, raised Haze highlighted row</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-overlay">Overlay</a> → <a href="#surface-dialog">Dialog</a> → <a href="#surface-field">Field shell</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius (34px) and 16px padding on the Resin frame; 18px radius on the Haze reading surface; dipped search well and raised Haze highlighted row</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: grow · min.column · max.dialog</td></tr>
<tr><th scope="row">Semantics</th><td>Modal dialog with a combobox; aria-activedescendant for the highlighted result</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Overlay material, result row treatment, keyboard hint styling</td></tr>
<tr><th scope="row">Product owns</th><td>The command registry, search, modality, focus containment and focus return</td></tr>
<tr><th scope="row">Motion</th><td><code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Spotlight · mui:— · antd:—</td></tr>
</tbody></table></div>

### Tree view

Nested disclosure rows with indentation guides and expand controls. A Resin panel holding a parent row, a first child when expanded, selected, focus, disabled or loading, a hairline when expanded, selected, focus, disabled or loading, a second child when expanded, selected, focus or disabled, a hairline when expanded, selected, focus or disabled and a sibling row.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>collapsed, hover, expanded, selected, focus, disabled, loading</td></tr>
<tr><th scope="row">Material</th><td>Haze rows on the surrounding surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Indent step 20px; guides use the edge token</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>role=treegrid/row/gridcell with aria-expanded, aria-level, aria-posinset, aria-setsize and full arrow-key navigation. Not role=tree: a treeitem is a single navigable unit, so it cannot contain the expand control this anatomy requires, and treegrid is the pattern ARIA provides for a row that holds its own control. See M-3.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Row treatment, indentation guides, label weight for the selected row</td></tr>
<tr><th scope="row">Product owns</th><td>The keyboard navigation implementation, data and lazy loading</td></tr>
<tr><th scope="row">Motion</th><td><code>accordion-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Tree · mui:TreeView · antd:Tree · hig:Outline views · fluent:Tree</td></tr>
</tbody></table></div>

### Affix

An element that pins to the viewport past a scroll threshold. The product’s page and an affix label. When pinned, a Resin panel.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>inline, pinned</td></tr>
<tr><th scope="row">Material</th><td>Resin once pinned, to separate it from the content it floats over</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Inherits the pinned element's geometry</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Must not cover the focused element or the final content</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The material change on pin and the elevation it takes</td></tr>
<tr><th scope="row">Product owns</th><td>Threshold and what is pinned</td></tr>
<tr><th scope="row">Parity</th><td>antd:Affix · mantine:Affix · mui:—</td></tr>
</tbody></table></div>

### Bottom navigation

A Resin destination group pinned to the bottom of a narrow view. A Resin shell holding its light and three destinations.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, selected, pressed, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Resin plane holding Haze label fills</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-dock">Dock</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; targets at least 44px; respects the safe area.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>role="navigation"; the current destination carries aria-current="page".</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, geometry, selection by label weight with the pill behind it, safe-area inset</td></tr>
<tr><th scope="row">Product owns</th><td>Destinations and routing</td></tr>
<tr><th scope="row">Motion</th><td><code>selection-travel</code></td></tr>
<tr><th scope="row">Parity</th><td>mui:BottomNavigation · hig:Tab bars · material3:Navigation bar · fluent:TabList</td></tr>
</tbody></table></div>

### Navigation menu

A horizontal menu whose items open rich panels beneath them. Three items. When open, a Frost panel holding two links.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, hover, open, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Trigger inherits; panel is Frost</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius = content radius + 6px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>Menubar semantics; arrow keys move between triggers, Escape closes.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel material, motion, focus handling</td></tr>
<tr><th scope="row">Product owns</th><td>Menu structure and content</td></tr>
<tr><th scope="row">Motion</th><td><code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:navigationmenu · antd:Menu · hig:Sidebars · material3:Navigation drawer · fluent:Nav</td></tr>
</tbody></table></div>

### Table of contents

A list of the headings in a document, marking the one in view. A Resin panel holding a Haze fill with four entries. Active takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, active, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Indentation follows heading depth; label weight marks the active entry.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>role="navigation" with an accessible name; the active entry uses aria-current="location".</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Active marking by label weight, spacing</td></tr>
<tr><th scope="row">Product owns</th><td>Which headings are collected, scroll spy thresholds</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:TableOfContents</td></tr>
</tbody></table></div>

### Menubar

A horizontal bar of menu triggers, each opening its own menu. Three items. When open, a Frost panel holding three rows.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, hover, open, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Bar inherits; menus are Frost</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Triggers are pills; menus keep panel radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>Menubar semantics: arrows move between triggers, Home and End jump, typeahead selects.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, open and close motion, focus handling</td></tr>
<tr><th scope="row">Product owns</th><td>Menu structure and actions</td></tr>
<tr><th scope="row">Motion</th><td><code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:Menu · primereact:menubar · antd:Menu</td></tr>
</tbody></table></div>

> Each menu the bar opens is the product's child, a menu entry of its own. The bar owns the triggers and their roving focus; menu-in and menu-out are played by the menu the product renders, not by the bar.

### Submenu

A menu opened from an item inside another menu. A Frost panel holding a first row, raised Haze when open, focus visible or hover, an open row and a last row. When open or focus visible, a Frost panel holding two rows.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, hover, open, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Frost panel; raised Haze behind the open row</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Offset from its parent item; flips at the viewport edge.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow · max.popover</td></tr>
<tr><th scope="row">Semantics</th><td>The parent item carries aria-haspopup and aria-expanded; the submenu is reachable by arrow key and closes with Escape without closing its parent.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel material, stagger, edge flipping</td></tr>
<tr><th scope="row">Product owns</th><td>Nesting depth and content</td></tr>
<tr><th scope="row">Motion</th><td><code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:SubmenuTrigger · primereact:tieredmenu</td></tr>
</tbody></table></div>

## Actions

Controls that do something. All action geometry is a pill, independent of the content radius.

### Button

Resin shell, 8px-inset Haze reading fill, directional optical sheen, label and optional leading icon. A Resin shell, its light, a Haze pad and a label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, pressed, focus, disabled, loading</td></tr>
<tr><th scope="row">Material</th><td>Resin shell with Haze fill; the fill is neutral by default, the primary colour on .primary, and absent on .quiet. A danger boundary on .danger</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill (999px); 48px height; 15px/24px padding; 44px minimum target</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Native button. A disabled button must not be the only explanation of unavailability.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, pill geometry, optical pressure, focus ring, variant hierarchy</td></tr>
<tr><th scope="row">Product owns</th><td>The action itself, progress reporting and error recovery</td></tr>
<tr><th scope="row">Motion</th><td><code>press</code>, <code>hover</code>, <code>release</code>, <code>hover-out</code>, <code>loading-in</code>, <code>loading-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Button · mui:Button · antd:Button · hig:Buttons · material3:Common buttons · fluent:Button</td></tr>
</tbody></table></div>

### Icon button

Square-ratio Resin shell containing a single 24px icon. A Resin shell, its light, a Haze pad and a glyph. Toggled takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, pressed, focus, disabled, toggled</td></tr>
<tr><th scope="row">Material</th><td>Resin shell with Haze fill</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill or circle; 44px minimum target regardless of icon size</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Requires an accessible name; the icon itself is aria-hidden. Toggles use aria-pressed.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, geometry, target floor, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>The action and the accessible name</td></tr>
<tr><th scope="row">Motion</th><td><code>press</code>, <code>icon-turn</code>, <code>release</code>, <code>loading-in</code>, <code>loading-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:ActionIcon · mui:IconButton · antd:Button · hig:Buttons · material3:Icon buttons · fluent:Button</td></tr>
</tbody></table></div>

### Button group

Adjacent actions sharing one Resin plane with internal hairlines. One Resin plane, its light and a Haze pad, holding three actions, each with a label, with hairlines between.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, pressed, focus, disabled</td></tr>
<tr><th scope="row">Material</th><td>One shared Resin plane, not one plane per button</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-group">Group</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill outer geometry; interior corners square against neighbours</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: stack</td></tr>
<tr><th scope="row">Semantics</th><td>group role with an accessible name when the buttons are related</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The shared plane and interior separation; as a toggle set, the pill behind the pressed button</td></tr>
<tr><th scope="row">Product owns</th><td>Which actions are grouped</td></tr>
<tr><th scope="row">Motion</th><td><code>press</code>, <code>selection-travel</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Button.Group · mui:ButtonGroup · antd:Space.Compact · material3:Button groups · fluent:Toolbar</td></tr>
</tbody></table></div>

### Split button

A default action and an adjacent disclosure that opens related actions. One Resin plane, its light and a Haze pad, holding an action with a label and an action with a glyph, with a hairline between. It uses the menu.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, focus, open, disabled</td></tr>
<tr><th scope="row">Material</th><td>Shared Resin plane with a hairline between the two targets</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-group">Group</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill outer geometry; both halves meet the 44px floor independently</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Two buttons; the disclosure carries aria-expanded and aria-haspopup="menu"</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shared plane, separation, menu material</td></tr>
<tr><th scope="row">Product owns</th><td>The default action, the menu contents and menu keyboard behaviour</td></tr>
<tr><th scope="row">Motion</th><td><code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Dropdown.Button · mui:ButtonGroup · mantine:Menu · hig:Pull-down buttons · material3:Split button · fluent:SplitButton</td></tr>
</tbody></table></div>

> The menu the disclosure opens is the product's child, a menu entry of its own. The split button owns the two segments and the disclosure; menu-in and menu-out are played by the menu the product renders, not by the button.

### Floating action

A persistent circular Resin action floating above content. A Resin shell, its light, a Haze pad in the primary colour, a glyph and a label when extended.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, pressed, focus, extended</td></tr>
<tr><th scope="row">Material</th><td>Resin with the clearest floating shadow</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Circle, or pill when extended with a label</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Requires an accessible name; must not cover the final content or the focused element</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, elevation, extend behaviour, safe-area offset</td></tr>
<tr><th scope="row">Product owns</th><td>The action and when it is present</td></tr>
<tr><th scope="row">Motion</th><td><code>press</code></td></tr>
<tr><th scope="row">Parity</th><td>mui:Fab · mantine:— · antd:FloatButton · material3:FAB · fluent:CompoundButton</td></tr>
</tbody></table></div>

### Copy button

An action that copies a value and confirms in place. A Resin shell, its light, a Haze pad, a glyph and a label. Copied paints the pad with the success pair. Error paints the pad with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, copied, hover, pressed, focus, error</td></tr>
<tr><th scope="row">Material</th><td>Resin shell; the confirmation is a transient label change</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; 44px minimum</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>The confirmation must reach assistive technology through a live region, not colour alone</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, the confirmation transition and its timing</td></tr>
<tr><th scope="row">Product owns</th><td>The clipboard call and its failure handling</td></tr>
<tr><th scope="row">Motion</th><td><code>copy-confirm</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:CopyButton · mui:— · antd:Typography.Paragraph copyable</td></tr>
</tbody></table></div>

> The confirmation may show a check mark: it reports a completed action, which is information display.

### Close button

A compact icon action that dismisses its container. A Resin shell, its light and a glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, focus, pressed</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, quiet variant</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill or circle; 44px minimum target</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Accessible name naming what closes, not just "Close"; Escape must do the same thing</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, geometry, placement within overlays</td></tr>
<tr><th scope="row">Product owns</th><td>What dismissal does and whether it is destructive</td></tr>
<tr><th scope="row">Motion</th><td><code>press</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:CloseButton · mui:IconButton · antd:—</td></tr>
</tbody></table></div>

### Action bar

A Resin group of actions that appears when a selection exists. One Resin plane, its light and a Haze pad, holding a label, an action with a label and an action with a glyph, with hairlines between. It is drawn only when shown or focus visible.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, shown, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Resin plane</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-group">Group</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; floats above content with the floating elevation.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>role="toolbar"; announces how many items are selected.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, entry and exit motion, elevation</td></tr>
<tr><th scope="row">Product owns</th><td>Which actions apply to a selection</td></tr>
<tr><th scope="row">Motion</th><td><code>press</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:ActionBar</td></tr>
</tbody></table></div>

### Speed dial

A floating action that expands into a small set of related actions. A Resin shell, its light, a Haze pad in the primary colour and a glyph. When open, three actions above it, each a Resin shell, its light, a Haze pad and a label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, hover, open, pressed, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Resin trigger and Resin action pills</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Circular trigger; actions are pills; 44px minimum throughout.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>The trigger is a button with aria-expanded; actions are labelled, never icon-only without a name.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, stagger on expansion, geometry</td></tr>
<tr><th scope="row">Product owns</th><td>Which actions appear and what they do</td></tr>
<tr><th scope="row">Motion</th><td><code>press</code>, <code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mui:SpeedDial · primereact:speeddial · antd:FloatButton.Group</td></tr>
</tbody></table></div>

## Inputs and forms

Data entry. Every field keeps a visible label, a circular Resin/Haze state badge, and a focus ring that is never replaced by the badge.

### Text input

Visible label, Resin field shell with an inset Haze well, the native control, a circular state badge, and helper or error text. A label and a Resin shell holding a dipped Haze well, flat when read only, a caret when focus and the value. When invalid or read only, an alert glyph when invalid and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, focus, filled, invalid, disabled, read-only</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, Haze well; the native field keeps its functional boundary</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Field well radius = content radius − 7px; shell 20px; 44px minimum height</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Native input with a programmatically associated label, aria-invalid and aria-describedby for errors</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell material, badge vocabulary (hollow circle idle, filled focused, asterisk required, exclamation invalid), focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Validation rules, error copy and submission</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:TextInput · mui:TextField · antd:Input · hig:Text fields · material3:Text fields · fluent:Input</td></tr>
</tbody></table></div>

### Textarea

Text input anatomy with a multi-line well and an optional resize affordance. A label and a Resin shell holding a dipped Haze well, flat when read only, a caret when focus and the value. When invalid or read only, an alert glyph when invalid and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, focus, filled, invalid, disabled, read-only</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, Haze well</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Well radius = content radius − 7px; minimum three visible lines</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Native textarea with an associated label; autosize must not trap the caret</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell material, badge placement at the well's top edge, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Autosize policy, character limits and validation</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Textarea · mui:TextField · antd:Input.TextArea · hig:Text fields · material3:Text fields · fluent:Textarea</td></tr>
</tbody></table></div>

### Number input

Text input anatomy with increment and decrement controls. A label and a Resin shell holding a dipped Haze well, a caret when focus, the value, a hairline, a minus glyph and a plus glyph. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, focus, invalid, disabled, at-min, at-max</td></tr>
<tr><th scope="row">Material</th><td>Resin shell; steppers share the plane rather than floating separately</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Stepper targets meet 44px even when visually compact</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>A text input with inputmode=numeric whose bounds are announced when reached; arrow keys must step. Not role=spinbutton, which VoiceOver cannot focus.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell, stepper treatment, at-bound states</td></tr>
<tr><th scope="row">Product owns</th><td>Step size, precision, clamping and locale formatting</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:NumberInput · mui:TextField · antd:InputNumber · hig:Steppers · fluent:SpinButton</td></tr>
</tbody></table></div>

### Password input

Text input anatomy with a reveal toggle and optional strength meter. A label and a Resin shell holding a dipped Haze well, a caret when focus, the value, an eye off glyph when revealed and an eye glyph when idle, focus, invalid or disabled. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, focus, revealed, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin shell; the toggle shares the shell</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Toggle meets the 44px floor</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>The reveal toggle is a button with aria-pressed and a real accessible name; never a decorative icon</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell, toggle placement, strength meter treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Strength policy and what it reveals</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:PasswordInput · mui:TextField · antd:Input.Password</td></tr>
</tbody></table></div>

### Search input

Text input anatomy with a leading search icon and a clear control. A label and a Resin shell holding a dipped Haze well, a search glyph when idle, focus, filled or disabled, a caret when focus, the value and a close glyph when filled.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, focus, filled, loading, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, Haze well</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill well is permitted here, as search reads as an action surface</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>role=searchbox or type=search inside a search landmark; the clear control is a named button</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell, icon placement, clear affordance, loading treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Debounce, the query and result rendering</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:TextInput · mui:TextField · antd:Input.Search · hig:Search fields · material3:Search · fluent:SearchBox</td></tr>
</tbody></table></div>

### Select

Labelled Resin shell containing a native select, with the platform disclosure preserved. A label and a Resin shell holding a dipped Haze well, a caret when focus, the value and a chevron glyph. When invalid, an alert glyph and a line of text. When open, a Frost panel holding three options. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, focus, open, filled, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, Haze well</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Well radius = content radius − 7px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Native select wherever the option set allows it; the badge never covers the platform arrow</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell material, badge placement clear of the disclosure, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Options, grouping and change handling</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:NativeSelect · mui:Select · antd:Select · hig:Pop-up buttons · material3:Menus · fluent:Dropdown</td></tr>
</tbody></table></div>

### Combobox

A text field with a filtered popover list, keyboard highlight and optional creation. A label and a Resin shell holding a dipped Haze well, a caret when focus, the value and a chevron glyph. When invalid, an alert glyph and a line of text. When open, filtering or empty, a Frost panel holding an option when open or empty, an option when open or filtering and an option when open. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, focus, open, filtering, empty, loading, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin field shell, Frost popover with Haze rows (R15e)</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Popover content radius; rows inset 8px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>role=combobox with aria-expanded, aria-controls and aria-activedescendant; the list is never focus-stealing</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Field and popover material, row treatment, label weight for selection, empty and loading appearance</td></tr>
<tr><th scope="row">Product owns</th><td>The accessible combobox implementation, filtering and async loading</td></tr>
<tr><th scope="row">Motion</th><td><code>popover-in</code>, <code>popover-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Autocomplete · mui:Autocomplete · antd:AutoComplete · hig:Combo boxes · fluent:Combobox</td></tr>
</tbody></table></div>

### Multi select

Combobox anatomy whose value is a set of removable chips inside the field shell. A label and a Resin shell holding two tags when open, filled, at limit or invalid, a tag when at limit, a dipped Haze well, the value when idle, focus, disabled or hover and a chevron glyph. When at limit or invalid, an alert glyph and a line of text. When open, a Frost panel holding three options. At limit marks the well with the attention pair. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, focus, open, filled, at-limit, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, Haze chips</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-compact">Compact display</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Chips are pills; the shell grows in whole line steps</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Each chip's remove control is a named button; removal must be reachable by keyboard</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Chip geometry within the shell, overflow treatment, growth behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>Selection limits, the option set and the accessible implementation</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code>, <code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:MultiSelect · mui:Autocomplete multiple · antd:Select mode=multiple</td></tr>
</tbody></table></div>

### Checkbox

A luminous Resin box with a contained contrast-bearing mark, plus its label. A box: a Resin shell holding a dipped Haze well, a dash when indeterminate and a check glyph when checked and a line of text. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair. Checked and indeterminate take the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>unchecked, hover, checked, indeterminate, focus, disabled, invalid</td></tr>
<tr><th scope="row">Material</th><td>Resin box, primary fill when checked</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-choice">Selection control</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>26px box, 9px radius; the whole label is a target meeting 44px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Native checkbox; indeterminate set through the property, not a class</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Box material, the contained mark, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Grouping semantics and validation</td></tr>
<tr><th scope="row">Motion</th><td><code>check</code>, <code>check-off</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Checkbox · mui:Checkbox · antd:Checkbox · hig:Toggles · material3:Checkbox · fluent:Checkbox</td></tr>
</tbody></table></div>

> The checked mark is a check glyph. That is the control's own semantics (a validated, entered value), not a selection badge placed over a focused item.

### Checkbox group

A labelled fieldset of related checkboxes with shared helper or error text. A label and three options. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Inherits the surrounding surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Spacing from the 4px rhythm</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>fieldset and legend, or role=group with an accessible name; errors describe the group</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Grouping rhythm and error association treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Validation across the group</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Checkbox.Group · mui:FormGroup · antd:Checkbox.Group</td></tr>
</tbody></table></div>

### Radio

A circular Resin control with a contained centre mark, plus its label. A box: a Resin shell holding a dipped Haze well and a dot when selected and a line of text. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>unselected, hover, selected, focus, disabled, invalid</td></tr>
<tr><th scope="row">Material</th><td>Resin circle, primary centre when selected</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-choice">Selection control</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>26px circle; label target meets 44px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Native radio in a named group; arrow keys move within the group</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Circle material, contained centre mark, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Group naming and validation</td></tr>
<tr><th scope="row">Motion</th><td><code>check</code>, <code>check-off</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Radio · mui:Radio · antd:Radio · material3:Radio button · fluent:RadioGroup</td></tr>
</tbody></table></div>

### Radio group

A labelled fieldset of mutually exclusive options. A label and three options. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>4px rhythm</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>fieldset and legend, or role=radiogroup with an accessible name</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Grouping rhythm and error association</td></tr>
<tr><th scope="row">Product owns</th><td>Validation and default selection</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Radio.Group · mui:RadioGroup · antd:Radio.Group · material3:Radio button · fluent:RadioGroup</td></tr>
</tbody></table></div>

### Switch

A Resin track with a contrast-bearing thumb that moves between two ends. A Resin track holding a dipped Haze well and a thumb and a line of text. On takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>off, hover, on, focus, disabled, loading</td></tr>
<tr><th scope="row">Material</th><td>Resin track, primary-soft track when on, opaque thumb</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-choice">Selection control</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>44x28px track, circular thumb; 44px target</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Native checkbox with role=switch, or a button with aria-checked; state must not rely on position alone</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Track and thumb material, travel, focus ring on the track</td></tr>
<tr><th scope="row">Product owns</th><td>What toggling does and whether it is immediate or deferred</td></tr>
<tr><th scope="row">Motion</th><td><code>switch-on</code>, <code>switch-off</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Switch · mui:Switch · antd:Switch · hig:Toggles · material3:Switch · fluent:Switch</td></tr>
</tbody></table></div>

### Slider

A value-driven track with a marked glass thumb, optional ticks and a visible value. A label, a reading, a dipped track, a fill and a Resin thumb.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, focus, dragging, disabled</td></tr>
<tr><th scope="row">Material</th><td>Primary fill to the value, primary-soft beyond; Resin thumb</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-choice">Selection control</a></td></tr>
<tr><th scope="row">Geometry</th><td>8px track, 26px thumb; the thumb is the target and meets 44px through padding</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.slider</td></tr>
<tr><th scope="row">Semantics</th><td>Native range or role=slider with aria-valuenow, valuemin, valuemax and valuetext</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Track fill, thumb material, tick treatment, RTL mirroring</td></tr>
<tr><th scope="row">Product owns</th><td>Step, bounds and what the value drives</td></tr>
<tr><th scope="row">Motion</th><td><code>slider-step</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Slider · mui:Slider · antd:Slider · hig:Sliders · material3:Slider · fluent:Slider</td></tr>
</tbody></table></div>

### Range slider

Slider anatomy with two thumbs bounding a filled span. A label, a reading, a dipped track, a fill, a Resin start thumb and a Resin end thumb.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, focus, dragging, disabled, collapsed</td></tr>
<tr><th scope="row">Material</th><td>Primary fill between the thumbs</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-choice">Selection control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Shared with Slider; thumbs must remain separable when they meet</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.rangeSlider</td></tr>
<tr><th scope="row">Semantics</th><td>Two sliders with distinct accessible names; each announces its own bound</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Span fill, thumb collision behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>Minimum span and what the range drives</td></tr>
<tr><th scope="row">Motion</th><td><code>slider-step</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:RangeSlider · mui:Slider range · antd:Slider range</td></tr>
</tbody></table></div>

### Segmented control

A pill strip of mutually exclusive options sharing one Resin plane. A Resin shell, its light, a segment, a hairline, a segment, a hairline and a segment. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, focus, selected, disabled</td></tr>
<tr><th scope="row">Material</th><td>One Resin plane; the selected segment dipped under the selected tint</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill strip and pill segments; 44px minimum</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: select · min.segment</td></tr>
<tr><th scope="row">Semantics</th><td>Radio group semantics, or aria-pressed on buttons; never aria-selected outside a tablist</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shared plane, label weight for the selected segment, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Options and change handling</td></tr>
<tr><th scope="row">Motion</th><td><code>selection-travel</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:SegmentedControl · mui:ToggleButtonGroup · antd:Segmented · hig:Segmented controls · material3:Segmented buttons · fluent:TabList</td></tr>
</tbody></table></div>

### Rating

An ordered set of symbols expressing a score, with optional fractional fill. Five symbols.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>empty, partial, filled, hover, pressed, focus, read-only</td></tr>
<tr><th scope="row">Material</th><td>Primary fill on the active symbols</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>24px symbols on the icon grid; 44px targets when interactive</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Radio group when interactive; plain text with a visible value when read-only. Never symbol-only.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Symbol treatment and fractional fill</td></tr>
<tr><th scope="row">Product owns</th><td>Scale, precision and what the score means</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Rating · mui:Rating · antd:Rate · hig:Rating indicators · fluent:Rating</td></tr>
</tbody></table></div>

### PIN input

A row of single-character Resin wells that advance automatically. A label and four digits. When invalid, an alert glyph and a line of text. Invalid marks the digits with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>empty, partial, complete, focus, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin shells with Haze wells</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Square-ish wells at the field radius; 44px minimum</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed · below its minimum: shrink · min.pin</td></tr>
<tr><th scope="row">Semantics</th><td>One labelled group; paste must fill the whole value; backspace must move back</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Well geometry, advance and focus treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Length, masking and verification</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:PinInput · mui:— · antd:Input.OTP</td></tr>
</tbody></table></div>

### Tags input

A field shell whose value is a set of removable chips created as you type. A label and a Resin shell holding two tags when filled, at limit, duplicate or invalid, a tag when at limit, a dipped Haze well and the value when empty, focus or duplicate. When at limit, duplicate or invalid, an alert glyph and a line of text. At limit and duplicate mark the well with the attention pair. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>empty, filled, focus, at-limit, duplicate, invalid</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, Haze chips</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-compact">Compact display</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill chips; shell grows in whole line steps</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Each chip has a named remove control; additions and removals are announced</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Chip geometry, duplicate and limit treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Delimiters, validation and limits</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:TagsInput · mui:Autocomplete freeSolo · antd:Select tags</td></tr>
</tbody></table></div>

### Chip

A compact pill representing a value, filter or selection, optionally removable. A Resin shell holding a Haze face, a line of text and a close glyph when removable. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, selected, hover, focus, disabled, removable</td></tr>
<tr><th scope="row">Material</th><td>Haze fill on a Resin rim; primary fill when selected</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; 32px compact height with a 44px target</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Selectable chips use aria-pressed; the remove control is a separate named button</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Pill geometry, selected treatment, remove affordance</td></tr>
<tr><th scope="row">Product owns</th><td>What the chip filters or represents</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code>, <code>press</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Chip · mui:Chip · antd:Tag · material3:Chips · fluent:Tag</td></tr>
</tbody></table></div>

### Colour input

A field shell with a colour swatch, a text value and an optional picker surface. A label and a Resin shell holding a dipped Haze well, a caret when focus, a swatch, the value and a chevron glyph. When invalid, an alert glyph and a line of text. When open, a Frost panel holding three options. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, focus, open, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin shell; the swatch is specimen content, not a reading well</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Circular swatch; picker at content radius</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>A text value must always be editable; colour alone is never the only representation</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Swatch treatment, picker surface material</td></tr>
<tr><th scope="row">Product owns</th><td>Colour space, format and the picker implementation</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:ColorInput · mui:— · antd:ColorPicker · hig:Color wells · fluent:ColorPicker</td></tr>
</tbody></table></div>

### Date input

A field shell with segmented or free-text date entry and a calendar disclosure. A label and a Resin shell holding a dipped Haze well, a caret when focus, the value and a calendar glyph. When invalid, an alert glyph and a line of text. When open, a Frost panel holding three options. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, focus, filled, invalid, disabled, open</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, Haze well</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Field radius; calendar at content radius</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Typing must always be possible; the calendar is an enhancement, never the only route</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell, disclosure placement, calendar surface</td></tr>
<tr><th scope="row">Product owns</th><td>Locale, parsing, validation and the calendar implementation</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:DateInput · mui:DatePicker · antd:DatePicker</td></tr>
</tbody></table></div>

### Date picker

A calendar surface with month navigation, a day grid and today and selected treatments. A Resin panel holding a head and four cells. Selected takes the selected tint. Today marks cell 2 with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, selected, today, in-range, disabled, out-of-month</td></tr>
<tr><th scope="row">Material</th><td>Resin surface, Haze day cells, primary fill on the selection</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Circular day cells; 44px targets</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.calendar</td></tr>
<tr><th scope="row">Semantics</th><td>role=grid with full arrow-key navigation; the selected date is announced in words</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, cell geometry, selection and range treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Date arithmetic, locale, disabled ranges and the grid keyboard implementation</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code>, <code>selection</code>, <code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:DatePicker · mui:DateCalendar · antd:DatePicker · hig:Pickers · material3:Date pickers · fluent:DatePicker</td></tr>
</tbody></table></div>

### Date range picker

Date picker anatomy with a start, an end and a filled span between them. A Resin panel holding a head and four cells. Start selected, complete, complete and hover preview take the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>empty, start-selected, complete, hover-preview, disabled</td></tr>
<tr><th scope="row">Material</th><td>Primary-soft span fill between endpoints</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Span fill joins cells without breaking the 44px target</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.calendar</td></tr>
<tr><th scope="row">Semantics</th><td>Start and end are separately named and separately announced</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Span treatment and preview appearance</td></tr>
<tr><th scope="row">Product owns</th><td>Range rules, minimum and maximum spans</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code>, <code>selection</code>, <code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:DatePicker type=range · mui:DateRangePicker · antd:RangePicker</td></tr>
</tbody></table></div>

### Time input

A field shell with hour, minute and optional period segments. A label and a Resin shell holding a dipped Haze well, a caret when focus and the value. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, focus, filled, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, Haze well</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Field radius; segment targets meet 44px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Segments are individually focusable and individually announced</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell and segment treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Locale, 12- or 24-hour policy and validation</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:TimeInput · mui:TimePicker · antd:TimePicker · hig:Pickers · material3:Time pickers · fluent:TimePicker</td></tr>
</tbody></table></div>

### File input

A named file action with selected-file rows and per-file removal. A choose button. When selected, uploading or error, a Resin panel holding a Haze row, a name and a close glyph. When empty, disabled, pressed or hover, a note that nothing is there yet. Error marks the row with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>empty, hover, selected, uploading, error, disabled, pressed</td></tr>
<tr><th scope="row">Material</th><td>Resin action, Haze file rows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill action; rows at content radius</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Native file input with a real label; progress and errors reach a live region</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Action and row treatment, progress appearance</td></tr>
<tr><th scope="row">Product owns</th><td>Upload, accepted types, size limits and retry</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code>, <code>progress-change</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:FileInput · mui:— · antd:Upload</td></tr>
</tbody></table></div>

> Prismata supplies appearance only. A file input that does not upload must not be presented as working.

### Dropzone

A bounded region accepting dragged files, with idle, hovering and rejecting states. A Resin shell holding a dipped Haze well holding an upload glyph when idle, accepting, rejecting, disabled or hover and a message. Rejecting marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, accepting, rejecting, uploading, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze surface with a dashed edge at rest, primary-soft while accepting</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; minimum 120px height</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Must have a keyboard-reachable file action; drag and drop is never the only route</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, edge treatment and state appearance</td></tr>
<tr><th scope="row">Product owns</th><td>Drop handling, validation and upload</td></tr>
<tr><th scope="row">Motion</th><td><code>drag-pickup</code>, <code>drag-settle</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Dropzone · mui:— · antd:Upload.Dragger</td></tr>
</tbody></table></div>

### Form field

The wrapper binding a label, control, helper text and error message together. A label, a Resin shell holding a dipped Haze well and the value and an alert glyph when required or invalid and a line of text. Required paints the label with the attention pair. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, required, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Label to control 7px; control to helper 6px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Programmatic association through label, aria-describedby and aria-invalid. Errors are text, never colour alone.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Rhythm, label and helper treatment, error appearance</td></tr>
<tr><th scope="row">Product owns</th><td>Validation timing, error copy and submission</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Input.Wrapper · mui:FormControl · antd:Form.Item · fluent:Field</td></tr>
</tbody></table></div>

### Fieldset

A named group of related fields with an optional description. A Frost panel holding a legend; a Resin shell holding a dipped Haze well and the value; and an alert glyph and a line of text when invalid. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, disabled, invalid</td></tr>
<tr><th scope="row">Material</th><td>Optional Haze panel for visually grouped sections</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius when a surface is used</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Native fieldset and legend; disabling the set disables its controls</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Grouping rhythm and optional panel treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Which fields group and cross-field validation</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Fieldset · mui:FormControl · antd:Form</td></tr>
</tbody></table></div>

### Transfer

Two lists with controls that move items between them. A Resin panel holding a note that nothing is there yet when empty, an item when default, selected, filtering, disabled or hover and two items when default, selected, disabled or hover, a Resin panel holding an item and a move button.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, selected, empty, filtering, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze list panels, Resin move actions</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius panels; pill actions</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Each list is separately named; moves are announced; keyboard must move items without drag</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel and action treatment, label weight for selection in the lists</td></tr>
<tr><th scope="row">Product owns</th><td>The data, move rules and filtering</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Transfer · mui:— · mantine:TransferList</td></tr>
</tbody></table></div>

### Cascader

Progressive columns narrowing a hierarchical selection. A label and a Resin shell holding a dipped Haze well, the value and a chevron glyph. When open, a Frost panel holding two options, two options and a hairline.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, open, partial, complete, loading, disabled</td></tr>
<tr><th scope="row">Material</th><td>Frost popover with Haze columns (R15e), from a Resin field shell</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; columns separated by a hairline</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Each column is a listbox; the composed value is announced as a path</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Popover and column treatment, label weight for the selected column entry</td></tr>
<tr><th scope="row">Product owns</th><td>The hierarchy, lazy loading and the keyboard implementation</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Cascader · mui:— · mantine:—</td></tr>
</tbody></table></div>

### Mentions

A text surface that offers a filtered list after a trigger character. A label and a Resin shell holding a dipped Haze well and the value. When triggered, filtering or empty, a Frost panel holding an option and an option when triggered.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, triggered, filtering, empty, disabled</td></tr>
<tr><th scope="row">Material</th><td>Frost popover with Haze rows over the field (R15e)</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Popover at content radius, anchored to the caret</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Combobox semantics attached to the text surface; the inserted value is announced</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Popover, row and inserted-token treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Trigger characters, the data source and insertion</td></tr>
<tr><th scope="row">Motion</th><td><code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Mentions · mui:— · mantine:—</td></tr>
</tbody></table></div>

### Rich text surface

A formatting toolbar and an editable surface. The toolbar holds Prismata's format vocabulary in groups: the block type (paragraph, headings two to four, bulleted list, numbered list, checklist, quotation, code block), the marks (bold, italic, underline, strikethrough, inline code, highlight, link, subscript, superscript) and history (undo, redo). A selection toolbar of the commonest marks floats over highlighted text. A label and a Resin shell holding five tools, a dipped Haze well, flat when read only, a selection when selection active or selection toolbar open and the value. When selection toolbar open, a Frost panel holding three tools.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, focus, selection-active, selection-toolbar-open, touch-keyboard-open, disabled, read-only</td></tr>
<tr><th scope="row">Material</th><td>Resin toolbar, Haze editing surface; Frost selection toolbar</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Toolbar controls are 48px pills in separated groups on the field shell's Haze well; the surface keeps the content radius and the card padding (20px). On a fine pointer the toolbar sits above the text; on a coarse pointer it sits below the text and sticks above the on-screen keyboard.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Toolbar actions use aria-pressed for active formatting, and the block type is a single control naming the current type. A format changed by a keyboard shortcut while focus is in the text is announced politely. The editor exposes its own semantics: real headings, lists and checkboxes in the document, so a screen reader navigates it as it would the published page.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Toolbar and surface appearance, active-format treatment, the format vocabulary and its rendering (shared with prose), the selection toolbar, toolbar placement on touch</td></tr>
<tr><th scope="row">Product owns</th><td>The editing engine, serialisation and paste handling, and which parts of the format vocabulary a product offers</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:RichTextEditor · mui:— · antd:—</td></tr>
</tbody></table></div>

> Prismata specifies the surface and the format vocabulary. Do not rebuild a rich-text engine to obtain this appearance; bind an existing one. A library may ship an optional binding of an engine from its own entry point, with the engine an optional peer dependency, so a product that never imports the binding never installs or bundles the engine. The format vocabulary is the contract a binding implements: every block type and mark it offers renders as the surface and prose render it (D-30).

### Helper text

Guidance beneath a field, replaced by an error message when the field is invalid. When error, an alert glyph. When visible or error, a line of text.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, visible, error</td></tr>
<tr><th scope="row">Material</th><td>None; sits on the surrounding surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>6px below the control; never overlaps the field shell</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Associated through aria-describedby. When an error replaces the hint, the error must also be associated and announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Rhythm, colour role, and the transition between hint and error</td></tr>
<tr><th scope="row">Product owns</th><td>The copy and when guidance becomes an error</td></tr>
<tr><th scope="row">Motion</th><td><code>hint-in</code>, <code>hint-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Input.Description · mui:FormHelperText · antd:Form.Item extra</td></tr>
</tbody></table></div>

> Guidance is removed only after the field is complete, and never while the field is focused.

### Autocomplete

A text field that suggests values as it is typed, allowing free text. A label and a Resin shell holding a dipped Haze well, a caret when focus visible and the value. When invalid, an alert glyph and a line of text. When open, a Frost panel holding three options. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, open, loading, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze field fill inside a Resin shell; Frost popover</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Field radius is the content radius; the popover keeps panel radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>combobox with aria-autocomplete="list"; the input keeps its own value.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, focus ring, list motion, empty and loading surfaces</td></tr>
<tr><th scope="row">Product owns</th><td>Where suggestions come from, debounce, free-text policy</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:AutoComplete · mui:Autocomplete</td></tr>
</tbody></table></div>

### Native select

A platform select, for cases where the native picker is the right answer. A label and a Resin shell holding a dipped Haze well, a caret when focus visible, the value and a chevron glyph. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze field fill inside a Resin shell</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Matches the text field; the indicator sits in the trailing inline edge.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>A real &lt;select&gt;. Its options are the platform's and are never restyled.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell material, focus ring, indicator</td></tr>
<tr><th scope="row">Product owns</th><td>Options and value</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:NativeSelect · mui:NativeSelect</td></tr>
</tbody></table></div>

### Date and time picker

One control that resolves both a date and a time. A label and a Resin shell holding a dipped Haze well, a caret when focus visible, the value and a calendar glyph. When invalid, an alert glyph and a line of text. When open, a Frost panel holding three options. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, open, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze field fill; Frost panel</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Segments are individually focusable; the panel keeps panel radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Segmented input semantics; each segment announces its own role and bounds.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, segment focus, panel motion</td></tr>
<tr><th scope="row">Product owns</th><td>Locale, time zone, min and max</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code>, <code>selection</code>, <code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-date-pickers:DateTimePicker · primereact:datepicker</td></tr>
</tbody></table></div>

### Month picker

A grid of months within a year. A Frost panel holding a Resin panel holding a head and four cells. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, selected, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze cells</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Cells are square-ish and reach 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A grid; the selected month uses aria-selected, never a check mark.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Cell material, selection by weight, motion</td></tr>
<tr><th scope="row">Product owns</th><td>Range limits and locale</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code>, <code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-date-pickers:MonthCalendar</td></tr>
</tbody></table></div>

### Year picker

A scrolling grid of years. A Frost panel holding a Resin panel holding a head and four cells. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, selected, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze cells</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Matches the month picker.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A grid; selection is announced, and the current year is marked as current.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Cell material, selection, scroll anchoring</td></tr>
<tr><th scope="row">Product owns</th><td>Range limits</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code>, <code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-date-pickers:YearCalendar</td></tr>
</tbody></table></div>

### Digital clock

A list of selectable times at a fixed interval. A Frost panel holding a Resin panel holding a head and four cells. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, selected, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze rows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Rows reach 44px; the list scrolls to the selected value.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A listbox; the selected row is aria-selected and carries label weight.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Row material, selection, scroll behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>Interval, bounds, locale</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-date-pickers:DigitalClock</td></tr>
</tbody></table></div>

### Angle slider

A circular control for an angle. A Resin shell holding a dipped Haze groove, a reading and a Resin thumb.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, dragging, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin track with a Resin thumb</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Circular; the thumb reaches 44px including its hit area.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>role="slider" with aria-valuenow in degrees and a text equivalent.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Track and thumb material, focus ring, motion on commit</td></tr>
<tr><th scope="row">Product owns</th><td>Range, step, what the angle means</td></tr>
<tr><th scope="row">Motion</th><td><code>slider-step</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:AngleSlider</td></tr>
</tbody></table></div>

### Knob

A rotary control for a bounded value. A Resin shell holding a dipped Haze groove holding a value track and a value arc, a Resin body and a pointer.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, dragging, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin body with a primary value arc</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Circular; keyboard steps match the slider contract.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>role="slider"; the value is readable as text, not only as an arc.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, arc rendering, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Range, step, formatting</td></tr>
<tr><th scope="row">Motion</th><td><code>slider-step</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:knob</td></tr>
</tbody></table></div>

### Mask input

A text field that formats as it is typed. A label and a Resin shell holding a dipped Haze well, a caret when focus visible and the value. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze field fill inside a Resin shell</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Matches the text field exactly.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>The mask never traps a screen reader; the raw value is what submits.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell material, focus ring, invalid motion</td></tr>
<tr><th scope="row">Product owns</th><td>Mask pattern and raw-value policy</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:MaskInput · primereact:inputmask</td></tr>
</tbody></table></div>

### JSON input

A textarea that validates and formats JSON. A label and a Resin shell holding a dipped Haze well, a caret when focus visible and the value. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze field fill inside a Resin shell</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Monospace; matches the textarea otherwise.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Parse errors are described in text and associated with the field.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, invalid state, error surface</td></tr>
<tr><th scope="row">Product owns</th><td>Schema and formatting rules</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:JsonInput</td></tr>
</tbody></table></div>

### Colour area

A two-dimensional field for saturation and brightness. A dipped field and a Resin thumb.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, dragging, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin thumb over the gradient field</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Thumb reaches 44px including its hit area.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Two linked sliders; each axis announces its own value and responds to arrow keys.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Thumb material, focus ring, contrast of the thumb against any underlying colour</td></tr>
<tr><th scope="row">Product owns</th><td>Colour space and value</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:ColorArea</td></tr>
</tbody></table></div>

### Colour slider

One channel of a colour, as a track. A label, a reading, a dipped track and a Resin thumb.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, dragging, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin thumb on a gradient track</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Matches the slider contract.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.slider</td></tr>
<tr><th scope="row">Semantics</th><td>role="slider" with the channel named and the value in that channel's units.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Thumb and track material, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Which channel, and the colour space</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:ColorSlider</td></tr>
</tbody></table></div>

### Colour wheel

Hue as a ring. A dipped field and a Resin thumb.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, dragging, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin thumb on the hue ring</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Ring thickness is a declared proportion of the radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>role="slider" in degrees, wrapping at 360.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Thumb material, ring geometry, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Colour space</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:ColorWheel</td></tr>
</tbody></table></div>

### Colour swatch

One colour, shown as a surface. A swatch.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, selected, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>A chequerboard beneath a transparent colour, so its alpha shows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; selection is a ring, never a check mark.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Carries the colour name as text, because colour cannot be the only carrier.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Transparency treatment, selection ring, contrast</td></tr>
<tr><th scope="row">Product owns</th><td>The colour and its name</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:ColorSwatch</td></tr>
</tbody></table></div>

### Colour swatch picker

A set of swatches, one selectable. Four swatches.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, selected, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Inherits from its swatches</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Grid gap follows the spacing scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>A listbox of swatches; arrow keys move, and the selected one is announced by name.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Selection rendering, focus order</td></tr>
<tr><th scope="row">Product owns</th><td>The palette offered</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:ColorSwatchPicker</td></tr>
</tbody></table></div>

### Token field

A text field whose committed values become removable tokens. A label and a Resin shell holding two tags when invalid, a dipped Haze well and the value when at rest, focus visible or disabled. When invalid, an alert glyph and a line of text. Invalid marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible, invalid, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze field fill; tokens are Haze chips</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-compact">Compact display</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Field keeps the content radius; tokens are pills.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Each token is removable by keyboard and announces its removal; the field keeps its own value.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Token material, add and remove motion, focus return after removal</td></tr>
<tr><th scope="row">Product owns</th><td>What may be tokenised, and duplicate policy</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:TokenField · mantine:PillsInput · hig:Token fields · fluent:TagPicker</td></tr>
</tbody></table></div>

### Upload

A file input with progress, retry and per-file status. A choose button. When uploading, succeeded or failed, a Resin panel holding a Haze row, a name and a close glyph. When idle, selecting, focus visible or hover, a note that nothing is there yet. Succeeded marks the row with the success pair. Failed marks the row with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, selecting, uploading, succeeded, failed, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Resin control with Haze file rows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Rows keep the content radius; the trigger is a pill.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Progress is announced politely; a failure is announced assertively and is retryable by keyboard.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, progress rendering, status colour from the status tokens, retry affordance</td></tr>
<tr><th scope="row">Product owns</th><td>Transport, chunking, retry policy, accepted types</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code>, <code>progress-change</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:fileupload · antd:Upload</td></tr>
</tbody></table></div>

### Upload zone

A drop target that accepts files by drag, paste or browse. A Resin shell holding a dipped Haze well holding an upload glyph when idle, drag over, rejected, focus visible or hover and a message. Rejected marks the well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, drag-over, uploading, rejected, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze fill with a dashed rim</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; the whole zone is a 44px-plus target.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Dragging is never the only route: the zone is also a button, and paste works. Rejections say why.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Drag-over material change, rejection surface, motion on drop</td></tr>
<tr><th scope="row">Product owns</th><td>Accepted types, size limits, transport</td></tr>
<tr><th scope="row">Motion</th><td><code>drag-pickup</code>, <code>drag-settle</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:DropZone · primereact:fileupload · antd:Upload.Dragger</td></tr>
</tbody></table></div>

## Data display

Presenting content. These are reading surfaces: Haze fills carry them, text stays crisp, and no fill is ever feathered across a glyph.

### Card

A Haze content surface with optional media, header, body and action row. When default, a Frost panel holding a raised Haze reading fill with a card title, a card body and a card action. When interactive, hover, focus, selected or disabled, a Resin panel holding a Haze fill when interactive, focus or disabled, a raised Haze lifted fill when hover, a Haze dipped fill when selected, the selected tint when selected, a card title, a card body and a card action. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, interactive, hover, focus, selected, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze, 80% fill with a 1.95px feathered perimeter</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; at least 12px between content and the feathered edge</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>An article when it is content or a button when the whole card acts, never both.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Fill, feather, elevation, interactive treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Content and what an interactive card does</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Card · mui:Card · antd:Card · hig:Boxes · material3:Cards · fluent:Card</td></tr>
</tbody></table></div>

> A card-shaped button keeps the content radius rather than the action pill, so its artwork is not clipped.

### Table

A Resin-rimmed shell over Haze, a sticky header band, hairline row separators and a scrolling body. A Resin panel holding a Haze fill with a header band, three headers, a row when default, hover row, selected row or loading, a row separator when default, hover row, selected row or loading, a row when default, hover row, selected row or loading, a second separator when default, hover row, selected row or loading, a row when default, hover row, selected row or loading, an empty title when empty and an empty body when empty. Selected row takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover-row, selected-row, empty, loading</td></tr>
<tr><th scope="row">Material</th><td>Resin shell, Haze fill, primary-soft header</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-table">Table</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius shell; header corners inset 8px; 14px/18px cells</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Real table semantics with header associations; sort controls are buttons carrying aria-sort</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell, header band, separators, sticky behaviour, reduced-effect fallbacks</td></tr>
<tr><th scope="row">Product owns</th><td>Data, sorting, pagination and selection behaviour</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code>, <code>highlight</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Table · mui:Table · antd:Table · hig:Lists and tables · fluent:Table</td></tr>
</tbody></table></div>

### Data table

Table anatomy with sorting, filtering, selection, column sizing and pagination. A Resin panel holding a Haze fill with a header band, three headers, a chevron glyph when sorted, a bars glyph when filtered, a row when default, sorted, filtered, selected or loading, a row separator when default, sorted, filtered, selected or loading, a row when default, sorted, filtered, selected or loading, a second separator when default, sorted, selected or loading, a row when default, sorted, selected or loading, an empty title when empty, an empty body when empty, a symbol well (a close glyph) when error and an error message when error. Selected takes the selected tint. Error marks the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, sorted, filtered, selected, empty, loading, error</td></tr>
<tr><th scope="row">Material</th><td>Shared with Table; selection uses label weight, not a check badge on the row</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-table">Table</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Shared with Table</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>aria-sort on sorted headers; row selection through real checkboxes with names</td></tr>
<tr><th scope="row">Prismata supplies</th><td>All Table treatment plus sort, filter and selection appearance</td></tr>
<tr><th scope="row">Product owns</th><td>The data layer, virtualisation, and the sorting and filtering implementation</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>highlight</code></td></tr>
<tr><th scope="row">Parity</th><td>mui:DataGrid · antd:Table · mantine:DataTable · hig:Lists and tables · fluent:DataGrid</td></tr>
</tbody></table></div>

### List

Ordered or unordered rows with optional leading media and trailing actions. A Resin panel holding a Haze fill with a row when default, hover, focus or selected, a row separator when default, hover, focus or selected, a row when default, hover, focus or selected, a second separator when default, hover, focus or selected, a row when default, hover, focus or selected, an empty title when empty and an empty body when empty. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, hover, focus, selected, empty</td></tr>
<tr><th scope="row">Material</th><td>Haze rows on the surrounding surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius on rows; separators are hairlines</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Real list semantics; interactive rows are buttons or links, not clickable divs</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Row treatment, separators, label weight for the selected row</td></tr>
<tr><th scope="row">Product owns</th><td>Content, virtualisation and row actions</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code>, <code>reorder</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:List · mui:List · antd:List · hig:Lists and tables · material3:Lists · fluent:List</td></tr>
</tbody></table></div>

### Description list

Term and value pairs in a two-column or stacked arrangement. A Frost panel holding a raised Haze reading fill with three pairs.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, empty</td></tr>
<tr><th scope="row">Material</th><td>Haze panel when grouped</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; term column aligned to the 4px rhythm</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Real definition-list semantics so term and value stay associated</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Pair rhythm and panel treatment</td></tr>
<tr><th scope="row">Product owns</th><td>The data</td></tr>
<tr><th scope="row">Parity</th><td>antd:Descriptions · mui:— · mantine:—</td></tr>
</tbody></table></div>

### Avatar

A circular image, initials or icon, with an optional status indicator. When image, initials, icon or error, a face, a name and a role. When initials or error, a monogram. When icon, a user glyph. When loading, two bones. When error, a symbol well (an alert glyph). When initials, two sizes. Error marks the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>image, initials, icon, loading, error</td></tr>
<tr><th scope="row">Material</th><td>Surface-alt fill behind initials; 2px surface ring for separation</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Always circular; sizes on the 4px rhythm</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Decorative avatars are aria-hidden; identifying avatars carry the person's name</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shape, ring, fallback treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Real identity, image loading and the fallback source</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Avatar · mui:Avatar · antd:Avatar · fluent:Avatar</td></tr>
</tbody></table></div>

### Avatar group

Overlapping avatars with an overflow count. Four avatars. When overflowing, an overflow count. It uses the avatar.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, overflowing</td></tr>
<tr><th scope="row">Material</th><td>Shared with Avatar</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>-7px overlap; overflow chip matches avatar size</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>The group has one accessible name; the overflow count is announced, not implied</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Overlap, stacking order, overflow treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Who is shown and the overflow threshold</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Avatar.Group · mui:AvatarGroup · antd:Avatar.Group · fluent:AvatarGroup</td></tr>
</tbody></table></div>

### Badge

A small count or label attached to a host element. A Resin shell holding its light, a Haze pad and a glyph and a host label. When count, zero or overflow, a Frost panel holding a raised Haze fill with a badge count. When dot, a dot. When hidden, an empty place.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>count, dot, zero, overflow, hidden</td></tr>
<tr><th scope="row">Material</th><td>Resin shell with Haze fill; status badges use their semantic ink pair</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill or circle; never smaller than legible</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>The count reaches assistive technology through the host's accessible name or a live region</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Shell, placement, overflow formatting</td></tr>
<tr><th scope="row">Product owns</th><td>The count and when it is meaningful</td></tr>
<tr><th scope="row">Motion</th><td><code>highlight</code>, <code>attention</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Indicator · mui:Badge · antd:Badge · material3:Badges · fluent:Badge</td></tr>
</tbody></table></div>

### Status badge

A semantic symbol in a circular well, followed by a visible word. A panel holding a symbol well (a symbol glyph) and a status word. Success marks the shell with the success pair. Attention marks the shell with the attention pair. Danger marks the shell with the danger pair. Info marks the shell with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>success, attention, danger, info, neutral</td></tr>
<tr><th scope="row">Material</th><td>Tested semantic ink and surface pair behind the symbol; never a coloured perimeter stroke</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-status">Status badge</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; 24px symbol well; 36px minimum height</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>The word carries the meaning. Symbol and colour are reinforcement, never the only signal.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Symbol vocabulary, tested colour pairs, geometry</td></tr>
<tr><th scope="row">Product owns</th><td>Which status applies and the wording</td></tr>
<tr><th scope="row">Motion</th><td><code>success</code>, <code>attention</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Badge · mui:Chip · antd:Tag</td></tr>
</tbody></table></div>

> Success uses a check mark. That is information display, the legitimate use of the glyph.

### Indicator

A small circular Haze mark attached to a control, carrying state. When selection, current or busy, a Resin panel holding a host label; a Haze mark with a check glyph when selection, a progress track when busy and a progress arc when busy when selection or busy; a Haze current mark when current; and the selected tint when current. When field idle, field focused, required or invalid, a Resin shell holding a Haze well, the value, a Haze indicator when field idle, required or invalid, a Haze focused indicator when field focused and an alert glyph when required or invalid. Required marks the alert with the attention pair. Invalid marks the alert with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>selection, current, busy, field-idle, field-focused, required, invalid</td></tr>
<tr><th scope="row">Material</th><td>Haze: a 20px circle painting the Haze fill on an isolated layer with a 1px feather, and no coat of its own, because it sits on surfaces that are often already translucent</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-indicator">Indicator</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-field">Field shell</a></td></tr>
<tr><th scope="row">Geometry</th><td>20px, or 24px on fields; never a click target</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>aria-hidden. The real control supplies the state; the mark only shows it.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The complete mark vocabulary and its precedence</td></tr>
<tr><th scope="row">Product owns</th><td>Nothing; this is entirely system-owned</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Indicator · mui:Badge · antd:Badge</td></tr>
</tbody></table></div>

> Selection resolves to label weight, not a badge. A check mark is not in this vocabulary.

### Image

Media with a reserved ratio, a loading placeholder and a failure fallback. A Frost panel holding a raised Haze placeholder with a progress track when loading, a progress arc when loading, a symbol well (a close glyph) when error and a fallback text when error when loading or error; and a picture when loaded. Error marks the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>loading, loaded, error</td></tr>
<tr><th scope="row">Material</th><td>Haze placeholder while loading</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius when clipped; never distorts aspect</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Meaningful images carry alt text; decorative images carry empty alt</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Placeholder, fallback and radius treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Sources, sizing and alt text</td></tr>
<tr><th scope="row">Motion</th><td><code>media-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Image · mui:— · antd:Image · hig:Image views · fluent:Image</td></tr>
</tbody></table></div>

### Timeline

Ordered events on a connector with per-event markers. A connector and three events. Current takes the selected tint. Error marks the failure with the danger pair. Complete marks the completion with the success pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>complete, current, upcoming, error</td></tr>
<tr><th scope="row">Material</th><td>Resin markers (`.pr-resin.flat`) on a 2px connector in `--pr-haze-fill`</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Circular markers; 2px connector</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Ordered list; the current item carries aria-current</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Marker and connector treatment, state appearance</td></tr>
<tr><th scope="row">Product owns</th><td>Events and their ordering</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>raise-complete</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Timeline · mui:Timeline · antd:Timeline</td></tr>
</tbody></table></div>

### Accordion

Disclosure rows with a header control, a rotating chevron and a content region. A Resin panel holding two items.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>collapsed, expanded, hover, focus, disabled</td></tr>
<tr><th scope="row">Material</th><td>Haze rows; expanded content shares the row surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; header meets 44px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Header is a button with aria-expanded and aria-controls; content is not hidden from search when collapsed unless intended</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Row treatment, chevron rotation, expansion appearance</td></tr>
<tr><th scope="row">Product owns</th><td>Single or multiple expansion policy and content</td></tr>
<tr><th scope="row">Motion</th><td><code>accordion-in</code>, <code>accordion-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Accordion · mui:Accordion · antd:Collapse · hig:Disclosure controls · fluent:Accordion</td></tr>
</tbody></table></div>

### Collapse

A height transition revealing or hiding a region. A trigger button. When transitioning, a panel holding two contents. When expanded, two contents.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>collapsed, expanded, transitioning</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Inherits</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>The trigger carries aria-expanded; hidden content is genuinely hidden from assistive technology</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Transition timing and reduced-motion behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>Trigger and content</td></tr>
<tr><th scope="row">Motion</th><td><code>accordion-in</code>, <code>accordion-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Collapse · mui:Collapse · antd:— · hig:Disclosure controls · fluent:Accordion</td></tr>
</tbody></table></div>

### Spoiler

Content truncated to a height with a reveal control and an edge fade. Three lines and a toggle. When expanded, a fourth line.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>collapsed, expanded</td></tr>
<tr><th scope="row">Material</th><td>Edge fade drawn from the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Fade depth 24px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>The control carries aria-expanded; truncated text remains in the accessibility tree</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Fade and control treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Threshold and content</td></tr>
<tr><th scope="row">Motion</th><td><code>accordion-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Spoiler · mui:— · antd:Typography ellipsis</td></tr>
</tbody></table></div>

### Carousel

A scrolling track of slides with previous and next controls and position indicators. A Frost panel holding a raised Haze slide, a raised Haze next slide when scrolling, a slide title, a next slide title when scrolling, a slide body when at start, at end or single slide, a previous button when at start or at end, a next button when at start or at end and three dots when at start or at end.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-start, scrolling, at-end, single-slide</td></tr>
<tr><th scope="row">Material</th><td>Resin controls floating over Haze slides</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius slides; pill controls meeting 44px</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>role=group with an accessible name; indicators are buttons; never autoplay without a pause control</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Slide and control treatment, indicator appearance</td></tr>
<tr><th scope="row">Product owns</th><td>Slides, scroll behaviour and autoplay policy</td></tr>
<tr><th scope="row">Motion</th><td><code>carousel-next</code>, <code>carousel-previous</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Carousel · mui:— · antd:Carousel · hig:Page controls · material3:Carousel · fluent:Carousel</td></tr>
</tbody></table></div>

### Statistic

A large value with a label and an optional trend indicator. A Frost panel holding a raised Haze reading fill with a label, a figure when default, positive or negative, two bones when loading, a note line when default, an upload glyph when positive or negative and a change when positive or negative. Positive marks the trend with the success pair. Negative marks the trend with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, positive, negative, loading</td></tr>
<tr><th scope="row">Material</th><td>Haze panel when grouped into a row</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; tabular figures</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Trend direction is stated in text, not by colour or arrow alone</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Value typography, trend treatment</td></tr>
<tr><th scope="row">Product owns</th><td>The value, formatting and what the trend compares</td></tr>
<tr><th scope="row">Motion</th><td><code>highlight</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Statistic · mantine:— · mui:—</td></tr>
</tbody></table></div>

### Code

Inline or block monospace content with an optional copy action. When inline, a leading prose, a code fill, a code text and a trailing prose. When block or with copy, a panel holding three code lines. When with copy, a Resin shell holding its light and a copy glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>inline, block, with-copy</td></tr>
<tr><th scope="row">Material</th><td>Canvas fill with an edge rim; never feathered, as code must stay exact</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>14px radius inline, content radius for blocks</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Real code and pre elements; blocks are focusable when scrollable</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, rhythm and copy-action placement</td></tr>
<tr><th scope="row">Product owns</th><td>Highlighting and content</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Code · mui:— · antd:Typography.Text code</td></tr>
</tbody></table></div>

### Keyboard key

A small raised key cap representing a physical key. A leading prose, two keys and a trailing prose.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>Resin cap with a defined lower rim</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>8px radius; compact but legible</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Real kbd element; key names are spelled, not drawn as symbols alone</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Cap treatment</td></tr>
<tr><th scope="row">Product owns</th><td>The key names</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Kbd · mui:— · antd:—</td></tr>
</tbody></table></div>

### Theme icon

An icon in a filled container, used as a visual anchor rather than an action. A light and a dark.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>Primary-soft or surface-alt fill</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius or circle; 24px icon</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Decorative and aria-hidden unless it is the only carrier of meaning</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Container fill and icon sizing</td></tr>
<tr><th scope="row">Product owns</th><td>Which icon and what it anchors</td></tr>
<tr><th scope="row">Parity</th><td>mantine:ThemeIcon · mui:Avatar · antd:—</td></tr>
</tbody></table></div>

### Authored bubble

A reading surface with one tightened corner indicating authorship or direction. A Resin panel holding a Haze bubble with a message when incoming or grouped; an own bubble with a message when own, pending or failed; a Haze second bubble with a message when grouped; a progress track when pending; a progress arc when pending; an alert glyph when failed; and a delivery when pending or failed. Failed marks the failure with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>incoming, own, grouped, pending, failed</td></tr>
<tr><th scope="row">Material</th><td>Haze; own messages use the primary-container pair</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-bubble">Authored bubble</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>6/22/22/22px incoming, 22/6/22/22px own, mirrored for right-to-left</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: grow · max.bubble</td></tr>
<tr><th scope="row">Semantics</th><td>Author and time are text, not implied by side alone</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Silhouette, corner asymmetry, own and incoming pairs, mirroring</td></tr>
<tr><th scope="row">Product owns</th><td>Delivery, grouping rules and failure recovery</td></tr>
<tr><th scope="row">Motion</th><td><code>message-in</code></td></tr>
<tr><th scope="row">Parity</th><td>—</td></tr>
</tbody></table></div>

> This silhouette is part of Prismata's identity and carries through from the approved baseline.

### Caption

Descriptive text accompanying media, placed below or over the media surface. A Frost panel holding a picture; a Stone backing with a caption when overlaid; and a caption when visible.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, visible, overlaid</td></tr>
<tr><th scope="row">Material</th><td>Stone label backing when overlaid on media, so contrast does not depend on the image</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-stone">Stone label backing</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius when overlaid; 12px inset from the media edge</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Real figure and figcaption. A caption never replaces alt text; the two say different things.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Backing material, placement and protected contrast</td></tr>
<tr><th scope="row">Product owns</th><td>The caption text</td></tr>
<tr><th scope="row">Motion</th><td><code>caption-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mui:— · mantine:— · antd:Image</td></tr>
</tbody></table></div>

### Calendar

A month grid, usable on its own rather than only inside a picker. A Frost panel holding a month; a Resin shell holding its light and a glyph; a Resin shell holding its light and a glyph; and a raised Haze grid with seven weekdays, a chosen when selected or in range, the selected tint when selected or in range, a today ring when today and 14 days.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, selected, in-range, today, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze day cells</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Cells reach 44px; the panel keeps panel radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.calendar</td></tr>
<tr><th scope="row">Semantics</th><td>A grid with row and column headers; today is marked as current, selection as selected.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Cell materials, range rendering, selection by weight</td></tr>
<tr><th scope="row">Product owns</th><td>Locale, events, min and max</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code>, <code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-date-pickers:DateCalendar · primereact:datepicker</td></tr>
</tbody></table></div>

### Data view

A collection rendered as a list or grid, with sorting and paging. A Resin panel holding an item and three items when at rest, loading or focus visible.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, empty, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze item fills on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Item radius is the content radius; layout switches at a declared breakpoint.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A list; the layout switch is a control with a pressed state, not a hidden toggle.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Item material, layout motion, empty and loading surfaces</td></tr>
<tr><th scope="row">Product owns</th><td>Data, sorting, paging</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:dataview</td></tr>
</tbody></table></div>

### Image list

A grid of images with optional captions. A Frost panel holding two tiles.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze caption bars over the image</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Uniform gap; caption bars keep the content radius at the bottom corners.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A list; each image needs an accessible name or is marked decorative.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Caption material, focus ring, aspect handling</td></tr>
<tr><th scope="row">Product owns</th><td>Images, captions, columns</td></tr>
<tr><th scope="row">Motion</th><td><code>media-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mui:ImageList · primereact:gallery</td></tr>
</tbody></table></div>

### Organization chart

A hierarchy drawn as connected nodes. A Resin panel holding a root, four connectors when at rest, selected or focus visible and two branches when at rest, selected or focus visible. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, selected, collapsed, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze nodes on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Nodes keep the content radius; connectors use the rim colour.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A tree; collapse state is announced, and the chart is navigable by keyboard.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Node material, connector colour, selection by weight</td></tr>
<tr><th scope="row">Product owns</th><td>Hierarchy data and layout direction</td></tr>
<tr><th scope="row">Motion</th><td><code>accordion-in</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:organizationchart</td></tr>
</tbody></table></div>

### Rolling number

A number that animates digit by digit when it changes. A figure and a label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, changing</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Tabular figures so the width does not jump.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>The value is announced once it settles, not on every frame.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Digit motion, reduced-motion fallback to an instant change</td></tr>
<tr><th scope="row">Product owns</th><td>Value, formatting, locale</td></tr>
<tr><th scope="row">Parity</th><td>mantine:RollingNumber</td></tr>
</tbody></table></div>

### Image compare

Two images under a draggable divider. A before, an after, a hairline, a Resin shell holding a chevron left glyph and a chevron right glyph and two sides.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, dragging, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Resin handle over the images</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Handle is a pill and reaches 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>The divider is a slider with a percentage value and keyboard steps.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Handle material, focus ring, drag motion</td></tr>
<tr><th scope="row">Product owns</th><td>The two images and their labels</td></tr>
<tr><th scope="row">Motion</th><td><code>drag-pickup</code>, <code>drag-settle</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:imagecompare</td></tr>
</tbody></table></div>

### Marquee

Content that scrolls continuously along one axis. Five items. When playing, a Resin shell holding a glyph. When paused, a play button.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>playing, paused</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Edges fade using the surrounding material, not a hard cut.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Pausable on hover and focus; removed entirely under reduced motion.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Edge treatment, motion, the reduced-motion contract</td></tr>
<tr><th scope="row">Product owns</th><td>Content and speed</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Marquee</td></tr>
</tbody></table></div>

### Overlay badge

A badge positioned over the corner of another element. A Resin panel holding an avatar; a monogram; a name; a Haze badge with a check glyph when at rest; and an empty place when hidden. It uses the avatar.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hidden</td></tr>
<tr><th scope="row">Material</th><td>Haze fill with a crisp glyph</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Offset from the corner; never clipped by its host.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Labels its host rather than standing alone; decorative badges are hidden from assistive technology.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, offset, glyph crispness</td></tr>
<tr><th scope="row">Product owns</th><td>Count or status shown</td></tr>
<tr><th scope="row">Motion</th><td><code>attention</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:overlaybadge</td></tr>
</tbody></table></div>

### Navigation tree

A tree whose items are navigation destinations rather than data. A Resin panel holding four nodes. Current takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, expanded, current, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze rows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Indentation per level; rows reach 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A tree with aria-current on the active destination; expansion is announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Row material, expansion motion, current marking by label weight</td></tr>
<tr><th scope="row">Product owns</th><td>The destination set and routing</td></tr>
<tr><th scope="row">Motion</th><td><code>accordion-in</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:NavigationTree</td></tr>
</tbody></table></div>

### Resizable table

A table whose columns can be resized by pointer and keyboard. A Resin panel holding a Haze fill with a header band, three headers, a resizer grip, a resize line when resizing, a row when at rest, resizing or focus visible, a row separator when at rest, resizing or focus visible, a row when at rest, resizing or focus visible, a second separator when at rest, resizing or focus visible and a row when at rest, resizing or focus visible.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, resizing, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Inherits the table surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-table">Table</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>The resizer is a 44px target that does not shift the column it borders.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>The resizer is a slider: arrow keys resize, and the new width is announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Resizer affordance, focus ring, live layout while dragging</td></tr>
<tr><th scope="row">Product owns</th><td>Which columns resize, and persistence</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>highlight</code>, <code>resize-settle</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:ResizableTableContainer · mui-x-data-grid:GridColumnResizer</td></tr>
</tbody></table></div>

### Stat card

A single figure with its label, trend and period. A Frost panel holding a raised Haze reading fill with a label, a figure when at rest or empty, two bones when loading and a note line when at rest or empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, empty</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>The figure and its trend are one readable sentence, not a number beside an arrow.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, figure typography, trend colour from the status tokens</td></tr>
<tr><th scope="row">Product owns</th><td>The data and its period</td></tr>
<tr><th scope="row">Motion</th><td><code>highlight</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Card · antd:Statistic</td></tr>
</tbody></table></div>

### KPI tile

A stat card with a target and progress toward it. A Resin panel holding a Haze fill when at rest, off target or loading, a raised Haze lifted fill when on target, a label, a figure when at rest, on target or off target, two bones when loading, a check glyph when on target and a target when at rest, on target or off target. On target marks the on target with the success pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, on-target, off-target, loading</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Target attainment is stated in words as well as shown.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, progress rendering, status colour</td></tr>
<tr><th scope="row">Product owns</th><td>Targets and thresholds</td></tr>
<tr><th scope="row">Motion</th><td><code>highlight</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Statistic · primereact:card</td></tr>
</tbody></table></div>

### Trend indicator

Direction and magnitude of a change. A figure, a trend glyph and a change. Up marks the trend with the success pair. Down marks the trend with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>up, down, flat</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Sits inline with the figure it qualifies.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Direction is carried by a word and a symbol, never by colour alone.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Status colour, symbol pairing</td></tr>
<tr><th scope="row">Product owns</th><td>What counts as a meaningful change</td></tr>
<tr><th scope="row">Motion</th><td><code>highlight</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Statistic · mantine:Text</td></tr>
</tbody></table></div>

### Delta badge

A compact signed change. A Frost panel holding a raised Haze fill with a trend glyph and a delta. Positive marks the shell with the success pair. Negative marks the shell with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>positive, negative, neutral</td></tr>
<tr><th scope="row">Material</th><td>Haze fill</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-status">Status badge</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>The sign is a character, not a colour.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Status tokens, pill geometry</td></tr>
<tr><th scope="row">Product owns</th><td>Formatting and precision</td></tr>
<tr><th scope="row">Motion</th><td><code>highlight</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Tag</td></tr>
</tbody></table></div>

## Feedback and status

Telling people what happened and what is happening. Every state here is carried by words first; symbol and colour reinforce.

### Alert

An inline banner with a semantic symbol, a title, body text and optional actions. A Frost panel holding a raised Haze reading fill with a flat symbol well (a check glyph when success, an alert glyph when attention, a close glyph when danger or an info glyph when info or dismissible), a title and a body; and a quiet dismiss button when dismissible. Success marks the symbol well with the success pair. Attention marks the symbol well with the attention pair. Danger marks the symbol well with the danger pair. Info and dismissible mark the symbol well with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>success, attention, danger, info, dismissible</td></tr>
<tr><th scope="row">Material</th><td>Haze surface with the semantic ink pair on the symbol well</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; 12px minimum from content to the feathered edge</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>role=alert only for genuinely urgent, interrupting content; otherwise a plain region</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, symbol well, semantic pairs, action placement</td></tr>
<tr><th scope="row">Product owns</th><td>The message, severity and any recovery action</td></tr>
<tr><th scope="row">Motion</th><td><code>attention</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Alert · mui:Alert · antd:Alert · hig:Alerts · fluent:MessageBar</td></tr>
</tbody></table></div>

### Toast

A transient floating Frost notification with a message and an optional single action. A Frost panel holding a raised Haze reading fill with a message; a quiet action button when entering, visible, leaving or stacked; and a quiet dismiss button when persistent. When stacked, two more Frost panels behind it.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>entering, visible, leaving, persistent, stacked</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze reading fill and the panel shadow (R15e); status accent from the semantic pair</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; stacked with a 12px offset</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column · max.toast</td></tr>
<tr><th scope="row">Semantics</th><td>Polite live region; an urgent toast is assertive. Auto-dismiss must never remove the only route to an action.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, stacking, entry and exit motion</td></tr>
<tr><th scope="row">Product owns</th><td>Message, duration policy, queueing and the action</td></tr>
<tr><th scope="row">Motion</th><td><code>toast-in</code>, <code>toast-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Notifications · mui:Snackbar · antd:message · material3:Snackbar · fluent:Toast</td></tr>
</tbody></table></div>

### Notification

A persistent, dismissible message with a title, body, timestamp and actions. When unread or read, a Frost panel holding a raised Haze reading fill with an unread mark when unread, a title, a body and a timestamp; and a quiet dismiss button. Unread paints the unread mark with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>unread, read, dismissed</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze reading fill (R15e)</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Announced politely; the dismiss control is named for what it dismisses</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, unread treatment, action row</td></tr>
<tr><th scope="row">Product owns</th><td>Delivery, read state and persistence</td></tr>
<tr><th scope="row">Motion</th><td><code>toast-in</code>, <code>toast-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:notification · mantine:Notification · mui:Alert</td></tr>
</tbody></table></div>

### Progress

A determinate or indeterminate track showing work in flight. A dipped track and a note. When determinate, complete, error or paused, a fill. When indeterminate, a still segment. When complete, a check glyph. When error, a close glyph. Complete paints the fill and the note with the success pair. Error paints the fill and the note with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>determinate, indeterminate, complete, error, paused</td></tr>
<tr><th scope="row">Material</th><td>Primary fill on a primary-soft track</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>8px track at pill radius, matching the slider track</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.progress</td></tr>
<tr><th scope="row">Semantics</th><td>role=progressbar with aria-valuenow when determinate; indeterminate omits the value rather than faking one</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Track, fill, indeterminate motion and reduced-motion fallback</td></tr>
<tr><th scope="row">Product owns</th><td>Real progress. Never simulate progress for work that is not measurable.</td></tr>
<tr><th scope="row">Motion</th><td><code>progress-change</code>, <code>activity-travel</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Progress · mui:LinearProgress · antd:Progress · hig:Progress indicators · material3:Progress indicators · fluent:ProgressBar</td></tr>
</tbody></table></div>

### Ring progress

A circular track with a filled arc and an optional centre label. When determinate, complete or error, a track and a value arc. When indeterminate, an activity track and an activity arc. When determinate, a reading. When complete, a check glyph. When error, a close glyph. It uses the loader. Complete paints the value arc with the success pair. Error paints the value arc with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>determinate, indeterminate, complete, error</td></tr>
<tr><th scope="row">Material</th><td>Primary arc on a primary-soft ring</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Stroke matches the icon stroke weight family; label is tabular</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Shared with Progress; the centre label is not the only representation</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Ring, arc, label treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Real progress</td></tr>
<tr><th scope="row">Motion</th><td><code>progress-change</code>, <code>success</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:RingProgress · mui:CircularProgress · antd:Progress type=circle</td></tr>
</tbody></table></div>

### Loader

A compact indeterminate activity mark. When visible, a track and an arc.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>visible, hidden</td></tr>
<tr><th scope="row">Material</th><td>Primary on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Sizes on the 4px rhythm</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Accompanied by text saying what is loading; reduced motion replaces spin with a static, still-legible state</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Mark, motion and reduced-motion fallback</td></tr>
<tr><th scope="row">Product owns</th><td>When it appears and what it describes</td></tr>
<tr><th scope="row">Motion</th><td><code>activity-turn</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Loader · mui:CircularProgress · antd:Spin · hig:Progress indicators · material3:Loading indicator · fluent:Spinner</td></tr>
</tbody></table></div>

### Skeleton

Placeholder shapes matching the layout of content that is loading. An avatar bone and a line bone. When loading, a title bone. When resolving, the content that has arrived.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>loading, resolving</td></tr>
<tr><th scope="row">Material</th><td>The alternate surface (`--pr-surface-alt`) with a slow luminance sweep: a placeholder, not a reading surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Matches the real content's radius and rhythm exactly</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill</td></tr>
<tr><th scope="row">Semantics</th><td>aria-hidden with a live region announcing loading; must not be read as content</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Fill, sweep, reduced-motion fallback, resolve transition</td></tr>
<tr><th scope="row">Product owns</th><td>Which shapes match which content</td></tr>
<tr><th scope="row">Motion</th><td><code>skeleton-resolve</code>, <code>skeleton-sweep</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Skeleton · mui:Skeleton · antd:Skeleton · fluent:Skeleton</td></tr>
</tbody></table></div>

> A skeleton must match the real layout. One that resolves into a different shape is a worse experience than a spinner.

### Loading overlay

A scrim over a region with a centred activity mark, blocking interaction. The product’s view. When visible, the overlay, an activity track and an activity arc and a line of text. It uses the loader and the scrim.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, visible</td></tr>
<tr><th scope="row">Material</th><td>The product's overlay at region scope</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-overlay">Overlay</a></td></tr>
<tr><th scope="row">Geometry</th><td>Inherits the region's radius</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill</td></tr>
<tr><th scope="row">Semantics</th><td>Blocked content is inert; focus does not enter it; the reason is announced</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scrim, mark placement, inert treatment</td></tr>
<tr><th scope="row">Product owns</th><td>When the region blocks and for how long</td></tr>
<tr><th scope="row">Parity</th><td>mantine:LoadingOverlay · mui:Backdrop · antd:Spin</td></tr>
</tbody></table></div>

### Empty state

An explanation of why a region is empty, with the action that would fill it. A Frost panel holding a raised Haze reading fill with a folder glyph when empty, a search glyph when no results, a flat symbol well (a close glyph) when error or unauthorised, a title and a body; and an action button. Error and unauthorised mark the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>empty, no-results, error, unauthorised</td></tr>
<tr><th scope="row">Material</th><td>Haze panel</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; centred within its region</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Real text; never an illustration alone. No-results and truly-empty are different states and read differently.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel, rhythm and action placement</td></tr>
<tr><th scope="row">Product owns</th><td>The copy and the action</td></tr>
<tr><th scope="row">Motion</th><td><code>empty-in</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Empty · mui:— · mantine:—</td></tr>
</tbody></table></div>

### Result

A full-region outcome with a status symbol, title, explanation and next actions. A Frost panel holding a raised Haze reading fill with a flat symbol well (a check glyph when success, a close glyph when error or unauthorised, an alert glyph when warning or an info glyph when info or not found), a title and a body; and an action button. Success marks the symbol well with the success pair. Error and unauthorised mark the symbol well with the danger pair. Warning marks the symbol well with the attention pair. Info and not found mark the symbol well with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>success, error, warning, info, not-found, unauthorised</td></tr>
<tr><th scope="row">Material</th><td>Haze panel with the semantic ink pair on the symbol</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>The outcome is stated in the heading; symbol and colour reinforce it</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel, symbol treatment, action row</td></tr>
<tr><th scope="row">Product owns</th><td>The outcome, explanation and recovery routes</td></tr>
<tr><th scope="row">Motion</th><td><code>success</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Result · mui:— · mantine:—</td></tr>
</tbody></table></div>

### Inline confirm

A small popover asking for confirmation next to the control that triggered it. A trigger button. When open or pending, an arrow and a Frost panel holding a raised Haze reading fill with a line of text; a cancel button; and a confirm button. It uses the overlay arrow.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, open, pending</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze reading fill (R15e)</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; anchored to the trigger</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow · max.popover</td></tr>
<tr><th scope="row">Semantics</th><td>Focus moves into the popover, returns to the trigger on dismiss, and Escape cancels</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Popover surface and action row</td></tr>
<tr><th scope="row">Product owns</th><td>The consequence, its wording and whether a full dialog is warranted instead</td></tr>
<tr><th scope="row">Motion</th><td><code>popover-in</code>, <code>popover-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Popconfirm · mui:— · mantine:—</td></tr>
</tbody></table></div>

> Consequential and irreversible actions belong in a dialog, not an inline confirm.

### Tour

A sequence of steps that points at parts of the interface. The product’s view. When active or focus visible, the overlay, a target button in the primary colour, a highlight and a Frost panel holding a count, a title and a next button in the primary colour. It uses the scrim.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, active, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Frost step panel over the product's overlay</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-overlay">Overlay</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel keeps panel radius; the highlight follows the target's own radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow · max.popover</td></tr>
<tr><th scope="row">Semantics</th><td>Focus moves to each step; the sequence is escapable and its position is announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel and scrim material, step motion, focus management</td></tr>
<tr><th scope="row">Product owns</th><td>Steps, targets and copy</td></tr>
<tr><th scope="row">Motion</th><td><code>popover-in</code>, <code>popover-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Tour · primereact:tour</td></tr>
</tbody></table></div>

### Semi-circle progress

A half-ring showing progress toward a value. A half ring holding a track when determinate, a value arc when determinate and an activity track and an activity arc when indeterminate. When determinate, a reading. It uses the loader.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>determinate, indeterminate</td></tr>
<tr><th scope="row">Material</th><td>A track in `--pr-haze-fill` with a primary arc</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Stroke matches the ring progress contract.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>role="progressbar" with a text value beside it.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Arc rendering, track material, motion</td></tr>
<tr><th scope="row">Product owns</th><td>Value and label</td></tr>
<tr><th scope="row">Motion</th><td><code>progress-change</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:SemiCircleProgress</td></tr>
</tbody></table></div>

### Meter group

Several proportions shown on one bar. A meter holding a track and three segments and a legend.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>A track in `--pr-haze-fill` with segment fills</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Track keeps the content radius; segments meet without gaps.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.progress</td></tr>
<tr><th scope="row">Semantics</th><td>Each segment is labelled; meaning never rests on colour alone.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Track and segment materials, legend, label association</td></tr>
<tr><th scope="row">Product owns</th><td>Segments and their values</td></tr>
<tr><th scope="row">Motion</th><td><code>progress-change</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:metergroup</td></tr>
</tbody></table></div>

### Banner

A full-width message pinned to the top of a region. When shown or focus visible, a Frost panel holding a raised Haze reading fill with a flat symbol well (an info glyph) and a message; and a quiet dismiss button. Shown and focus visible mark the symbol well with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, shown, dismissed, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze fill with a status accent</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a></td></tr>
<tr><th scope="row">Geometry</th><td>Full-bleed within its region; the dismiss control is a 44px pill.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>role="status" for information, role="alert" for urgency. Dismissal returns focus sensibly.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, status colour from the status tokens, entry and exit motion</td></tr>
<tr><th scope="row">Product owns</th><td>Copy, urgency, and whether it persists</td></tr>
<tr><th scope="row">Motion</th><td><code>toast-in</code>, <code>toast-out</code>, <code>attention</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Alert.Banner · mantine:Notification · material3:Banner · fluent:MessageBar</td></tr>
</tbody></table></div>

## Overlays

Surfaces that sit above the scene. Prismata supplies the material and the separation; the product supplies real modality, focus containment and focus return.

### Dialog

A Resin frame over the product's overlay, a Haze reading surface holding title and body, and actions on Resin 16px below. The product’s view. When opening, open or closing, the overlay and a Resin panel holding a Haze decision surface with a title and a body; a cancel button; and a confirm button in the primary colour. It uses the scrim.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, opening, open, closing</td></tr>
<tr><th scope="row">Material</th><td>Product's overlay; Resin frame (float shadow, dialog rim) with Haze reading surface inside</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-dialog">Dialog</a> → <a href="#surface-overlay">Overlay</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius (34px) and 16px padding on the Resin frame; 18px radius on the Haze reading surface with actions 16px below</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: grow · min.column · max.dialog</td></tr>
<tr><th scope="row">Semantics</th><td>Real modal semantics with a named dialog, focus containment, Escape, and focus return to the trigger</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scrim, surface, entrance and exit motion, elevation</td></tr>
<tr><th scope="row">Product owns</th><td>Modality, focus management, the decision itself and its consequences</td></tr>
<tr><th scope="row">Motion</th><td><code>overlay</code>, <code>overlay-out</code>, <code>dismiss</code>, <code>dialog-in</code>, <code>dialog-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Modal · mui:Dialog · antd:Modal · hig:Alerts · material3:Dialogs · fluent:Dialog</td></tr>
</tbody></table></div>

### Drawer

An edge-anchored panel over the product's overlay, with a label and a close control. The product’s view. When open or dragging, the overlay and a Frost panel holding a label, a quiet close button, three rows and a drag handle when dragging. It uses the scrim.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, open, dragging</td></tr>
<tr><th scope="row">Material</th><td>The product's overlay and a Frost panel</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-overlay">Overlay</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius on the inner edges only</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: grow · min.column · max.dialog</td></tr>
<tr><th scope="row">Semantics</th><td>Dialog semantics when modal; a complementary region when not. Modality must be real, not implied.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel material, edge geometry, entrance direction</td></tr>
<tr><th scope="row">Product owns</th><td>Modality, focus management and content</td></tr>
<tr><th scope="row">Motion</th><td><code>drawer-in</code>, <code>drawer-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Drawer · mui:Drawer · antd:Drawer · hig:Sheets · material3:Side sheets · fluent:Drawer</td></tr>
</tbody></table></div>

### Menu

A Frost popover of actions, with optional groups, separators and checkable items. A trigger button. When open, highlighted, disabled item or checked item, a Frost panel holding three items.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, open, highlighted, disabled-item, checked-item</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze rows (R15e)</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; every row reserves leading room for a check mark, so ticking one does not shift its label</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow · max.popover</td></tr>
<tr><th scope="row">Semantics</th><td>role=menu with full keyboard navigation, type-ahead and Escape; checkable items use aria-checked</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, row treatment, row geometry, separators</td></tr>
<tr><th scope="row">Product owns</th><td>The menu implementation, actions and dismissal</td></tr>
<tr><th scope="row">Motion</th><td><code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Menu · mui:Menu · antd:Dropdown · hig:Menus · material3:Menus · fluent:Menu</td></tr>
</tbody></table></div>

### Context menu

Menu anatomy opened at a pointer position or from a keyboard context key. The product’s view. When open, a Frost panel holding three items. It uses the menu.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, open</td></tr>
<tr><th scope="row">Material</th><td>Shared with Menu</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Repositions to stay within the viewport</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow · max.popover</td></tr>
<tr><th scope="row">Semantics</th><td>Must be reachable by keyboard, not pointer-only; never the sole route to an action</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface and positioning behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>The actions and the keyboard route</td></tr>
<tr><th scope="row">Motion</th><td><code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Menu · mui:Menu · antd:Dropdown · hig:Context menus · material3:Menus · fluent:Menu</td></tr>
</tbody></table></div>

### Popover

An anchored Frost surface holding arbitrary content, with optional arrow. A trigger button. When open or repositioned, an arrow and a Frost panel holding a raised Haze reading fill with a title and a body. It uses the overlay arrow.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, open, repositioned</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze reading fill (R15e)</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; flips and shifts to stay in view</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow · max.popover</td></tr>
<tr><th scope="row">Semantics</th><td>The trigger carries aria-expanded and aria-controls; focus moves in for interactive content</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, arrow, positioning behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>Content, dismissal and focus policy</td></tr>
<tr><th scope="row">Motion</th><td><code>popover-in</code>, <code>popover-out</code>, <code>popover-reposition</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Popover · mui:Popover · antd:Popover · hig:Popovers · fluent:Popover</td></tr>
</tbody></table></div>

### Hover card

A popover that opens on hover or focus after a delay, showing preview content. A link. When opening, open or closing, a Frost panel holding a raised Haze reading fill with an avatar, a title and a body. It uses the anchor and the avatar.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, opening, open, closing</td></tr>
<tr><th scope="row">Material</th><td>Shared with Popover</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Shared with Popover</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow · max.popover</td></tr>
<tr><th scope="row">Semantics</th><td>Must also open on keyboard focus; never contains the only route to an action</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, open and close delays</td></tr>
<tr><th scope="row">Product owns</th><td>Preview content and delay tuning</td></tr>
<tr><th scope="row">Motion</th><td><code>popover-in</code>, <code>popover-out</code>, <code>popover-reposition</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:HoverCard · mui:— · antd:Popover</td></tr>
</tbody></table></div>

### Tooltip

Short supplemental text on a small Frost surface, anchored to its trigger. A trigger button. When visible, an arrow and a Frost panel holding a line of text. It uses the overlay arrow.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, visible</td></tr>
<tr><th scope="row">Material</th><td>Frost, as every transient overlay is (R15e); the text sits directly on the panel</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>18px radius (component.overlay.tooltipRadius); compact padding</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow · max.tooltip</td></tr>
<tr><th scope="row">Semantics</th><td>Never the sole accessible name. Opens on focus as well as hover, dismisses on Escape, and stays while hovered.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface, delay, placement</td></tr>
<tr><th scope="row">Product owns</th><td>Content and whether a tooltip is the right disclosure at all</td></tr>
<tr><th scope="row">Motion</th><td><code>tooltip-in</code>, <code>tooltip-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Tooltip · mui:Tooltip · antd:Tooltip · hig:Help tags · material3:Tooltips · fluent:Tooltip</td></tr>
</tbody></table></div>

### Scrim

The overlay layer separating a modal from the scene beneath it. The product’s view. When visible, the overlay.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, visible</td></tr>
<tr><th scope="row">Material</th><td>One of the five overlay options (`glimmer`, `reverie`, `oasis`, `aura`, `sky`)</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-overlay">Overlay</a></td></tr>
<tr><th scope="row">Geometry</th><td>Full viewport, or region-scoped for a local overlay</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill</td></tr>
<tr><th scope="row">Semantics</th><td>Content beneath is inert; the scrim is not a focus target; clicking it dismisses only when dismissal is safe</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The five overlay recipes and their accessible fallbacks</td></tr>
<tr><th scope="row">Product owns</th><td>Inertness, dismissal policy and stack order</td></tr>
<tr><th scope="row">Motion</th><td><code>overlay</code>, <code>overlay-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mui:Backdrop · mantine:Overlay · antd:—</td></tr>
</tbody></table></div>

### Portal

A mechanism for rendering an overlay outside its layout parent. Nothing of its own is drawn.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>mounted, unmounted</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>None</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Portalled content must preserve the logical focus and reading order of its trigger</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Stacking contract and layer placement</td></tr>
<tr><th scope="row">Product owns</th><td>The portal implementation</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Portal · mui:Portal · antd:—</td></tr>
</tbody></table></div>

### Floating window

A draggable, resizable panel that stays within the viewport. A Resin panel holding a title; a close glyph; a Haze content fill with a body; and a resize handle.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, dragging, resizing, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Resin panel</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin-panel">Resin panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius; the resize handle reaches 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: grow · min.column · max.dialog</td></tr>
<tr><th scope="row">Semantics</th><td>role="dialog" when modal-like; focus is trapped only when it is modal.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, elevation, drag and resize motion</td></tr>
<tr><th scope="row">Product owns</th><td>Content, bounds and persistence</td></tr>
<tr><th scope="row">Motion</th><td><code>drawer-in</code>, <code>drawer-out</code>, <code>window-resize</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:FloatingWindow · hig:Windows</td></tr>
</tbody></table></div>

### Overlay arrow

The pointer that ties a popover or tooltip to its trigger. An arrow and the overlay it belongs to, which gives it its material.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Inherits its overlay</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Follows the overlay radius; flips with placement.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Decorative: hidden from assistive technology.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>That it matches the overlay material exactly, including under reduced effects</td></tr>
<tr><th scope="row">Product owns</th><td>Placement</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:OverlayArrow</td></tr>
</tbody></table></div>

## Typography

Reading. Reading text stays 16px/24px on every platform, and text scaling always takes precedence over layout.

### Title

A heading at one of six levels, with tightened tracking at display sizes. A title.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>1.2 line height; -0.04em tracking; sizes on a modular scale</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>The visual level must not be chosen independently of the document outline; use a level, style separately</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scale, tracking and leading</td></tr>
<tr><th scope="row">Product owns</th><td>The outline and the content</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Title · mui:Typography · antd:Typography.Title</td></tr>
</tbody></table></div>

### Text

Body copy with size, weight, colour role, decoration (underline, strikethrough) and truncation options. A first line. When default, muted, clamped, underlined or struck through, a second line. When underlined, an underline. When struck through, a strike.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, muted, truncated, clamped, underlined, struck-through</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>16px/24px reading rhythm; 78ch maximum measure</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Truncated text keeps its full value in the accessibility tree and in a title where useful</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Rhythm, measure, colour roles</td></tr>
<tr><th scope="row">Product owns</th><td>The content and truncation policy</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Text · mui:Typography · antd:Typography.Text</td></tr>
</tbody></table></div>

### Blockquote

Quoted content with a leading rule and optional attribution. A Frost panel holding a raised Haze reading fill with a leading rule, two quotes and a cite when attributed.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default, attributed</td></tr>
<tr><th scope="row">Material</th><td>Haze panel when set apart</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; 3px leading rule</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Real blockquote with cite where the source is known</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Rule, panel and attribution treatment</td></tr>
<tr><th scope="row">Product owns</th><td>The quote and its source</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Blockquote · mui:— · antd:—</td></tr>
</tbody></table></div>

### Mark

Inline highlighted text, typically a search match. A mark fill, a leading text, a marked run and a trailing text.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>Primary-soft fill with its tested ink pair</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>4px radius; does not disturb the line box</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Real mark element; highlighting is never the only indication of a match</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Fill pair and geometry</td></tr>
<tr><th scope="row">Product owns</th><td>What is highlighted</td></tr>
<tr><th scope="row">Motion</th><td><code>highlight</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Mark · mui:— · antd:—</td></tr>
</tbody></table></div>

### Prose

Long-form content with consistent rhythm across headings, lists and checklists, quotations, tables, code and media, and the inline marks: links, emphasis, underline, strikethrough, insertions and deletions, highlights, inline code, keys, subscript and superscript. A heading, two paragraphs and two items.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>default</td></tr>
<tr><th scope="row">Material</th><td>Inherits; embedded surfaces follow their own components</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>78ch measure; 1.8 line height; 4px-rhythm vertical spacing</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Anchor navigation must preserve focus when sections change. Every mark differs in shape as well as colour (an insertion is underlined, a deletion struck through, a highlight filled), and each is its own element (ins, del, mark, u, s), so none rests on colour alone.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The complete reading rhythm and embedded-element treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Content, rendering and virtualisation</td></tr>
<tr><th scope="row">Parity</th><td>mui:— · mantine:TypographyStylesProvider · antd:Typography</td></tr>
</tbody></table></div>

### Highlight

Marks matching substrings inside a run of text. A Resin panel holding a highlight, a leading text, a matched run and a trailing text.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Haze fill behind the matched run</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Fill hugs the text; no radius change at line breaks.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Uses &lt;mark&gt;; the surrounding sentence remains readable as one string.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Fill material, contrast against the surface</td></tr>
<tr><th scope="row">Product owns</th><td>What is matched and how</td></tr>
<tr><th scope="row">Motion</th><td><code>highlight</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Highlight</td></tr>
</tbody></table></div>

### Number formatter

Renders a number under a locale and unit. A figure.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Tabular figures.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>The formatted value is the text content; no separate visual and spoken form.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Typography, figure style</td></tr>
<tr><th scope="row">Product owns</th><td>Locale, unit, precision</td></tr>
<tr><th scope="row">Parity</th><td>mantine:NumberFormatter</td></tr>
</tbody></table></div>

### Display

The largest type step, for a single statement per view. A statement.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Tightest tracking of the scale; one line where possible.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Exactly one per view, and it is the h1 unless the page says otherwise.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The step, tracking and leading</td></tr>
<tr><th scope="row">Product owns</th><td>The words</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Title · mui:Typography</td></tr>
</tbody></table></div>

### Heading

Section headings, levels two to six. A first-level heading, a second-level heading and a third-level heading.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Step per level; leading tightens as size grows.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>The level is the document structure, never chosen for size. Size comes from the step.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The scale and its tracking</td></tr>
<tr><th scope="row">Product owns</th><td>Level and wording</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Title · antd:Typography.Title</td></tr>
</tbody></table></div>

### Lead

The standfirst paragraph beneath a title. Two leads.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>One step above body; measure capped for reading.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>A paragraph, not a heading.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Step and measure</td></tr>
<tr><th scope="row">Product owns</th><td>The words</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Text</td></tr>
</tbody></table></div>

### Prose list

Ordered and unordered lists inside running text, with Prismata markers, and checklists whose markers are checkboxes. Three items.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, checked, unchecked</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Marker inset follows the spacing scale; hanging indent preserved.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Real ul and ol so the count and nesting are announced. A checklist item's marker is a native checkbox, read-only when the list is, so its state is announced; a finished item recedes to the muted ink and is not struck through.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Marker treatment, spacing, nesting rhythm</td></tr>
<tr><th scope="row">Product owns</th><td>Content and ordering</td></tr>
<tr><th scope="row">Parity</th><td>mantine:List · antd:Typography</td></tr>
</tbody></table></div>

### Code block

A multi-line code sample with optional highlighting. A Resin panel holding a Haze fill with three code lines and a copy button. It uses the copy button. Copied paints the pad with the success pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, copied, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze fill with a crisp monospace face</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; the copy control is a pill.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Focusable and scrollable by keyboard; the language is announced; the copy button says what it copied.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Fill material, the monospace pairing, copy feedback motion</td></tr>
<tr><th scope="row">Product owns</th><td>Which highlighter, and the languages</td></tr>
<tr><th scope="row">Parity</th><td>mantine:CodeHighlight · primereact:editor</td></tr>
</tbody></table></div>

### Truncate

Clamps text to a line count with an accessible full value. Two lines and a toggle. When expanded, a third line.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>clamped, expanded</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Clamp by line count, never by pixel height.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: truncate</td></tr>
<tr><th scope="row">Semantics</th><td>The full text remains available to assistive technology; expansion is a real control.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The fade, if any, and the expand motion</td></tr>
<tr><th scope="row">Product owns</th><td>Line count and expansion policy</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Spoiler · antd:Typography.Paragraph</td></tr>
</tbody></table></div>

### Cite

An attribution attached to a quotation. A quote and a cite.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Sits beneath the quote at one step down.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Uses cite, and is associated with its blockquote.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Step and colour</td></tr>
<tr><th scope="row">Product owns</th><td>The attribution</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Blockquote</td></tr>
</tbody></table></div>

### Abbreviation

An abbreviation with its expansion available. A leading text, an abbreviation and a trailing text. When focus visible, an expansion.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>No visual weight change; underline on hover only.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Uses abbr with a title, and is focusable so the expansion is reachable without a pointer.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The underline treatment</td></tr>
<tr><th scope="row">Product owns</th><td>The expansion text</td></tr>
<tr><th scope="row">Parity</th><td>antd:Typography.Text</td></tr>
</tbody></table></div>

### Balanced text

Headings wrapped so lines are even rather than ragged. Two lines.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Balances wrapping without changing the step.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Purely visual: the text content is unchanged.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Where balancing applies, and its fallback</td></tr>
<tr><th scope="row">Product owns</th><td>The words</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Title</td></tr>
</tbody></table></div>

### Gradient text

Text filled with a palette gradient. A glyph mask and a palette gradient.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Palette gradient clipped to the glyphs</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>No change to step or tracking.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · max.reading</td></tr>
<tr><th scope="row">Semantics</th><td>Contrast is checked against the surface at both gradient ends, and a solid fallback applies where the clip is unsupported.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The gradient, and the contrast floor at every point</td></tr>
<tr><th scope="row">Product owns</th><td>Which text warrants it</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Text</td></tr>
</tbody></table></div>

## Utility and behaviour

Components with little or no appearance whose behaviour is nonetheless part of the contract. A library that omits these forces every product to reinvent them inconsistently.

### Visually hidden

Content available to assistive technology and hidden from sight. A control button. When hidden, a hidden box and a spoken name. When focusable, a Frost panel holding a shown label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, focusable</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>None</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Must not use display:none. Focusable variants become visible when focused, as the skip link does.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The clipping recipe and the focusable variant</td></tr>
<tr><th scope="row">Product owns</th><td>What needs a text alternative</td></tr>
<tr><th scope="row">Parity</th><td>mantine:VisuallyHidden · mui:visuallyHidden · antd:—</td></tr>
</tbody></table></div>

### Skip link

A visually hidden link that appears on focus and jumps to the main region. The viewport, with no material of its own. When focused, a Resin panel holding a skip link label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, focused</td></tr>
<tr><th scope="row">Material</th><td>Surface fill when visible</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; appears at the top-left inset</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>First focusable element in the document; its target must be focusable</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Appearance on focus and placement</td></tr>
<tr><th scope="row">Product owns</th><td>The target region</td></tr>
<tr><th scope="row">Parity</th><td>—</td></tr>
</tbody></table></div>

### Focus trap

A region that contains keyboard focus while active. A trap boundary, an inside button and an inside button in the primary colour. When active, a held ground.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>inactive, active</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>None</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Restores focus to the trigger on release; never traps without a visible, keyboard-reachable exit</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The contract only</td></tr>
<tr><th scope="row">Product owns</th><td>The implementation. Use a maintained primitive rather than rebuilding it.</td></tr>
<tr><th scope="row">Parity</th><td>mantine:FocusTrap · mui:FocusTrap · antd:—</td></tr>
</tbody></table></div>

### Transition

Entry and exit choreography bound to Prismata's timings and easings. A resting place. When entering, entered or exiting, a Resin panel holding a subject label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>entering, entered, exiting, exited</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Travel from the motion scale: 5-30px ordinary, up to 50px expressive</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Reduced motion removes spatial change and keeps state feedback; transitions are interruptible and never delay a semantic change</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Timings, easings, travel limits, the 5s ceiling, reduced-motion behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>Which elements transition and when</td></tr>
<tr><th scope="row">Parity</th><td>mantine:Transition · mui:Fade/Grow/Slide · antd:—</td></tr>
</tbody></table></div>

### Direction provider

The scope declaring text direction for its subtree. A Resin panel holding a Haze fill with a message.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>ltr, rtl</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Mirrors directional geometry: bubble corners, range tracks, drawer edges, drop indicators</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Sets a real dir attribute; logical properties do the rest</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Which properties are directional and must mirror</td></tr>
<tr><th scope="row">Product owns</th><td>Locale detection and content direction</td></tr>
<tr><th scope="row">Parity</th><td>mantine:DirectionProvider · mui:— · antd:ConfigProvider</td></tr>
</tbody></table></div>

### Theme provider

The scope supplying resolved Prismata tokens to its subtree. When light or system, a light. When dark or system, a dark.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>light, dark, system</td></tr>
<tr><th scope="row">Material</th><td>Supplies every material's resolved values</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Supplies the content radius and spacing scale</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Sets color-scheme so native controls and scrollbars match; respects the system preference when set to system</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Token resolution, mode switching, preference persistence, reduced-effect handling</td></tr>
<tr><th scope="row">Product owns</th><td>Which palette, and where preferences are stored</td></tr>
<tr><th scope="row">Parity</th><td>mantine:MantineProvider · mui:ThemeProvider · antd:ConfigProvider</td></tr>
</tbody></table></div>

### Reduced effects

The scope that replaces translucency and diffusion with solid equivalents. When full, a Frost panel holding a raised Haze fill with a panel text. When reduced or forced colors, a panel holding a solid fill with a panel text.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>full, reduced, forced-colors</td></tr>
<tr><th scope="row">Material</th><td>Solid surfaces replacing every translucent fill; hierarchy preserved by tone and contour</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Unchanged. Shapes, silhouettes and spacing never change with effects.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Honours prefers-reduced-transparency and forced-colors, and an explicit product preference</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Every material's fallback and the guarantee that hierarchy survives</td></tr>
<tr><th scope="row">Product owns</th><td>Exposing the preference and respecting the system setting</td></tr>
<tr><th scope="row">Parity</th><td>—</td></tr>
</tbody></table></div>

> A compliant fallback never excuses an inaccessible default. Both presentations must pass.

### Resizable region

A region whose size the person controls, with a visible grab handle. A Resin panel holding a Haze first pane, a Haze second pane and a Resin shell holding a face when hover and a grip glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, hover, dragging, at-min, at-max, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin handle on the region's own surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Handle meets 44px even when the visible grip is narrower</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>container · below its minimum: stack</td></tr>
<tr><th scope="row">Semantics</th><td>role=separator with aria-valuenow and arrow-key resizing. Pointer dragging is never the only route.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Handle treatment, bound states and the settle after a size change</td></tr>
<tr><th scope="row">Product owns</th><td>Bounds, persistence and what resizes</td></tr>
<tr><th scope="row">Motion</th><td><code>resize-settle</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:— · mui:— · antd:Splitter</td></tr>
</tbody></table></div>

> Layout settles after a measured size change; focus and hover states never animate.

### Watermark

A repeating mark layered over content. A Frost panel holding a raised Haze reading fill with a document title and a watermark.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>None of its own; sits above the content material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Never intercepts pointer events.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill</td></tr>
<tr><th scope="row">Semantics</th><td>aria-hidden; it is decoration and must not be read.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Opacity and contrast so it never obscures text</td></tr>
<tr><th scope="row">Product owns</th><td>The mark and its density</td></tr>
<tr><th scope="row">Parity</th><td>antd:Watermark</td></tr>
</tbody></table></div>

### QR code

Renders a value as a scannable code. A Frost panel holding a raised Haze reading fill with a quiet zone when at rest or expired, 143 modules when at rest or expired and a bone when loading.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, expired</td></tr>
<tr><th scope="row">Material</th><td>Haze quiet zone</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a></td></tr>
<tr><th scope="row">Geometry</th><td>Quiet zone preserved; contrast fixed regardless of palette.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Carries a text alternative with the encoded value.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Quiet-zone material, contrast floor, status surfaces</td></tr>
<tr><th scope="row">Product owns</th><td>The value and error correction level</td></tr>
<tr><th scope="row">Parity</th><td>antd:QRCode</td></tr>
</tbody></table></div>

### Click away

Calls back when a pointer or focus leaves a subtree. A trigger button. When listening, a Frost panel holding two rows and an outside.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>listening, idle</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>None.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Never the only way to dismiss something; Escape always works too.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>That dismissal is also keyboard reachable</td></tr>
<tr><th scope="row">Product owns</th><td>What dismissal does</td></tr>
<tr><th scope="row">Parity</th><td>mui:ClickAwayListener</td></tr>
</tbody></table></div>

### Animate on scroll

Plays an entry recipe when an element first enters the viewport. A resting place and a Resin panel holding a subject label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>pending, played</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>None.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Content is present and readable before the animation runs, never revealed by it.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Which recipes are allowed, the reduced-motion contract</td></tr>
<tr><th scope="row">Product owns</th><td>Thresholds and which elements opt in</td></tr>
<tr><th scope="row">Parity</th><td>primereact:animateonscroll</td></tr>
</tbody></table></div>

### No SSR

Defers rendering a subtree until the client. When server, a reserved space. When client, a Resin panel holding a widget label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>server, client</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Reserves the final size so nothing shifts on hydration.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Falls back to content, not to emptiness, wherever it can.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>That layout does not shift when it resolves</td></tr>
<tr><th scope="row">Product owns</th><td>What is deferred and why</td></tr>
<tr><th scope="row">Parity</th><td>mui:NoSsr</td></tr>
</tbody></table></div>

### Global styles

Applies Prismata's reset and base typography to a document. A document holding a Plastic panel and three properties.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Plastic foundation on the document</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a></td></tr>
<tr><th scope="row">Geometry</th><td>Sets the content radius, spacing and reading rhythm as custom properties.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Does not change focus visibility or motion preferences on its own.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The reset, the foundation, the token surface</td></tr>
<tr><th scope="row">Product owns</th><td>Where it is mounted</td></tr>
<tr><th scope="row">Parity</th><td>mui:CssBaseline · mantine:Global</td></tr>
</tbody></table></div>

### Terminal

A shell emulator. A panel holding three terminal lines.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>n/a</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>n/a</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>n/a</td></tr>
<tr><th scope="row">Prismata supplies</th><td>n/a</td></tr>
<tr><th scope="row">Product owns</th><td>n/a</td></tr>
<tr><th scope="row">Parity</th><td>primereact:terminal</td></tr>
</tbody></table></div>

### Border beam

A travelling highlight around a border. A Resin panel holding a beam and a card label.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>n/a</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>n/a</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>n/a</td></tr>
<tr><th scope="row">Prismata supplies</th><td>n/a</td></tr>
<tr><th scope="row">Product owns</th><td>n/a</td></tr>
<tr><th scope="row">Parity</th><td>antd:border-beam</td></tr>
</tbody></table></div>

### Pressable

Makes any element respond to press across pointer, keyboard and touch. A Resin shell holding a tile label and a chevron right glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, pressed, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>None of its own</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Enforces the 44px minimum target on whatever it wraps.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Gives its child button semantics unless told otherwise; never swallows keyboard activation.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>That the press recipe plays and the focus ring appears</td></tr>
<tr><th scope="row">Product owns</th><td>What the press does</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:Pressable</td></tr>
</tbody></table></div>

### Focusable

Makes any element focusable with Prismata's focus ring. A Resin shell holding a tile label and a chevron right glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible, disabled</td></tr>
<tr><th scope="row">Material</th><td>None of its own</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Focus ring at the documented offset.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow</td></tr>
<tr><th scope="row">Semantics</th><td>Adds a tab stop without inventing a role.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The focus recipe</td></tr>
<tr><th scope="row">Product owns</th><td>Why the element is focusable</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:Focusable</td></tr>
</tbody></table></div>

### Drag handle

Click-and-drag reordering and transfer, by pointer and by keyboard. A Resin panel holding two rows.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, dragging, drop-target, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>No material of its own: the opaque surface with the float shadow while lifted, and a drop indicator in `--pr-haze-fill`</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-drag-handle">Drag handle</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Handle is a 44px target; the lifted item keeps its own radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>Keyboard drag is required, not optional: Enter lifts, arrows move, Enter drops, Escape cancels. Every state is announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Lift elevation, drop-indicator material, the motion of the lift and the settle</td></tr>
<tr><th scope="row">Product owns</th><td>What may be dragged where, and what a drop means</td></tr>
<tr><th scope="row">Motion</th><td><code>drag-pickup</code>, <code>drag-settle</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:useDragAndDrop · mui-x-tree-view:TreeItemDragAndDropOverlay</td></tr>
</tbody></table></div>

### Drop indicator

Shows where a dragged item will land. A Resin panel holding a Haze first row with a row label; a Haze second row with a row label; a drop line when shown or invalid target; and a drop end when shown or invalid target. Invalid target paints the drop line with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, shown, invalid-target</td></tr>
<tr><th scope="row">Material</th><td>A 2px line in `--pr-primary`, or `--pr-danger-ink` where the drop is refused: a control affordance, not a material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Follows the gap between items rather than covering one.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill</td></tr>
<tr><th scope="row">Semantics</th><td>Announced as the drag moves, so a keyboard drag is followable without sight.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Indicator material and motion</td></tr>
<tr><th scope="row">Product owns</th><td>Valid targets</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:DropIndicator</td></tr>
</tbody></table></div>

### Virtualizer

Renders only what is near the viewport, for lists, grids and tables. The viewport, with no material of its own and three rows. When at rest or scrolling, a fourth row. When loading, a bone.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, scrolling, loading</td></tr>
<tr><th scope="row">Material</th><td>None of its own</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Preserves scroll position and item size across recycling.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Keeps aria-setsize and aria-posinset correct, and never drops focus when a focused row recycles.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scroll surface, focus retention</td></tr>
<tr><th scope="row">Product owns</th><td>Row sizing strategy and data</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:Virtualizer · primereact:virtualscroller</td></tr>
</tbody></table></div>

### Shared element transition

Carries one element between two views so it reads as the same object. A picture. When transitioning, a destination and a moving picture.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, transitioning</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>The element keeps its own geometry through the transition.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Removed entirely under reduced motion; never the only way a view change is signalled.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Which recipes apply, and the reduced-motion contract</td></tr>
<tr><th scope="row">Product owns</th><td>Which elements are shared</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:SharedElementTransition</td></tr>
</tbody></table></div>

### Toolbar

A grouped set of controls with one tab stop. A Resin shell holding its light and three tools.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Resin plane or inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-dock">Dock</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Controls are pills; the group reaches 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>role="toolbar": one tab stop, arrows move within, orientation declared.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, grouping geometry, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Which controls, and their order</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:Toolbar · mui:Toolbar · hig:Toolbars · material3:Bottom app bar · fluent:Toolbar</td></tr>
</tbody></table></div>

### Router provider

Hands the library the host application's navigation function. Nothing of its own is drawn.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>None.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Every link and navigable item routes through the host router rather than reloading the page.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>That navigation is consistent across every component that links</td></tr>
<tr><th scope="row">Product owns</th><td>Which router, and how it navigates</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:RouterProvider</td></tr>
</tbody></table></div>

### SSR provider

Keeps generated ids stable across server and client. Nothing of its own is drawn.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>None</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>None.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>none</td></tr>
<tr><th scope="row">Semantics</th><td>Prevents hydration mismatches in ids that label and describe controls.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>That labelling survives hydration</td></tr>
<tr><th scope="row">Product owns</th><td>Where it is mounted</td></tr>
<tr><th scope="row">Parity</th><td>react-aria:SSRProvider</td></tr>
</tbody></table></div>

## Charts

Data visualisation on one shared surface. Prismata named no charting component before 2.0 while every React benchmark shipped one. These are specified against MUI X Charts, PrimeReact Chart and Mantine Charts. Every chart owes a text equivalent of its data, so the chart is never the only representation.

### Chart surface

The shared frame every chart draws into: plot area, axes, grid, legend and tooltip slots. A Resin panel holding a chart title and a Haze plot with four ticks when at rest or focus visible, five x labels when at rest or focus visible, three bones when loading, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, empty, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze plot fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Plot area keeps the content radius; the legend is a list of pills.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Each chart has an accessible name and a table equivalent of its data.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, grid and axis colour, focus order, empty and loading surfaces</td></tr>
<tr><th scope="row">Product owns</th><td>Data, scales, formatting</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:ChartContainer</td></tr>
</tbody></table></div>

### Bar chart

Categorical values as bars, grouped or stacked. A Resin panel holding a chart title and a Haze plot with four ticks, five bars and five x labels when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Bars keep a small radius on the value end only.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Every series is named; values are reachable as text.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Bar geometry, series colour from the palette, enter motion</td></tr>
<tr><th scope="row">Product owns</th><td>Data, stacking, axes</td></tr>
<tr><th scope="row">Motion</th><td><code>mark-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:BarChart · primereact:chart · hig:Charts</td></tr>
</tbody></table></div>

### Line chart

Continuous values as lines, with optional points. A Resin panel holding a chart title and a Haze plot with four ticks, a line, five points, a crosshair when hover and five x labels when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Line weight follows the stroke scale; points reach 44px of hit area.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Series are distinguishable without colour alone.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Stroke scale, point geometry, enter motion (mark-in)</td></tr>
<tr><th scope="row">Product owns</th><td>Data, curve type, axes</td></tr>
<tr><th scope="row">Motion</th><td><code>mark-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:LineChart · hig:Charts</td></tr>
</tbody></table></div>

### Area chart

A line chart with the region beneath it filled. A Resin panel holding a chart title and a Haze plot with four ticks, an area, a line, five points, a crosshair when hover and five x labels when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>The series colour at `--pr-chart-fill-opacity` beneath the line</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Fill never obscures gridlines beneath it.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>As the line chart.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Fill material and opacity so overlaps stay readable</td></tr>
<tr><th scope="row">Product owns</th><td>Data and stacking</td></tr>
<tr><th scope="row">Parity</th><td>mantine:AreaChart</td></tr>
</tbody></table></div>

### Pie chart

Parts of a whole as segments. A Resin panel holding a chart title and a Haze plot with a pie and four legends when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Segments separated by a hairline in the surface colour.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Each segment is labelled with its value; the total is stated.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Segment colour ordering, separation, enter motion</td></tr>
<tr><th scope="row">Product owns</th><td>Data and labels</td></tr>
<tr><th scope="row">Motion</th><td><code>mark-in</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:PieChart</td></tr>
</tbody></table></div>

### Donut chart

A pie with a hole, often carrying a summary value. A Resin panel holding a chart title and a Haze plot with a donut and four legends when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>A centre fill in `--pr-haze-fill`</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Ring thickness is a declared proportion of the radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>The centre value is text, not an image.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Ring geometry, centre material</td></tr>
<tr><th scope="row">Product owns</th><td>Data and the centre summary</td></tr>
<tr><th scope="row">Parity</th><td>mantine:DonutChart</td></tr>
</tbody></table></div>

### Scatter chart

Points in two dimensions. A Resin panel holding a chart title and a Haze plot with four ticks and 12 points when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Point size is a scale, not an arbitrary radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Dense regions remain describable; a table equivalent is required.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Point geometry, overlap treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Data and scales</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:ScatterChart</td></tr>
</tbody></table></div>

### Radar chart

Several measures on radial axes. A Resin panel holding a chart title and a Haze plot with three grid rings, five spokes, a series and five points when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>The series colour at `--pr-chart-fill-opacity` inside each series polygon</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Axis labels sit outside the outer ring.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Axes are labelled; series are named.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Fill opacity so overlapping series stay readable</td></tr>
<tr><th scope="row">Product owns</th><td>Data and axis set</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:RadarChart · primereact:chart</td></tr>
</tbody></table></div>

### Spark line

A small trend line with no axes, sized to sit inside text or a cell. A figure. When at rest, a spark line. When empty, a flat line.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Fixed aspect; no padding of its own.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: simplify · min.progress</td></tr>
<tr><th scope="row">Semantics</th><td>Needs a text summary beside it; it is never the only carrier of the value.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Stroke weight at small size</td></tr>
<tr><th scope="row">Product owns</th><td>Data and range</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:SparkLineChart · mantine:Sparkline</td></tr>
</tbody></table></div>

### Gauge

A single value against a range, drawn as an arc. A dial holding a ring track, a value arc, a gauge value and two ranges.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>determinate, empty</td></tr>
<tr><th scope="row">Material</th><td>A track in `--pr-haze-fill` with a primary arc</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Matches the ring progress stroke.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>role="meter" with a text value.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Arc geometry, threshold colour from status tokens</td></tr>
<tr><th scope="row">Product owns</th><td>Value, range, thresholds</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:Gauge · hig:Gauges</td></tr>
</tbody></table></div>

### Heatmap

A matrix of values shown as cell intensity. A Resin panel holding a chart title and a Haze plot with five rows when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Cells are square with a hairline gap.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Intensity is paired with a value; colour alone never carries meaning.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scale construction, contrast floor at every step</td></tr>
<tr><th scope="row">Product owns</th><td>Data and bucketing</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:Heatmap</td></tr>
</tbody></table></div>

### Funnel chart

Sequential stages narrowing toward an outcome. A Resin panel holding a chart title and a Haze plot with four stages when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Stages meet without gaps; labels sit outside when they do not fit.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Each stage states its absolute and relative value.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Stage geometry, label placement</td></tr>
<tr><th scope="row">Product owns</th><td>Stages and values</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:FunnelChart</td></tr>
</tbody></table></div>

### Chart legend

Names the series in a chart and toggles them. A Resin panel holding three entries.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, toggled-off, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze entry fills</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Entries are pills and reach 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Toggles are buttons with a pressed state; hidden series are announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Entry material, pressed state, selection by weight</td></tr>
<tr><th scope="row">Product owns</th><td>Which series are toggleable</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:ChartsLegend</td></tr>
</tbody></table></div>

### Chart tooltip

Values at a position, following the pointer or the focused item. A Resin panel holding a chart title and a Haze plot with a line, a point when shown and a Frost panel holding a tooltip title, a mark and a tooltip value when shown.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, shown</td></tr>
<tr><th scope="row">Material</th><td>Frost panel</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius; never covers the point it describes.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: grow · max.tooltip</td></tr>
<tr><th scope="row">Semantics</th><td>Mirrors the tooltip contract: reachable by keyboard, dismissible with Escape.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, follow motion, placement</td></tr>
<tr><th scope="row">Product owns</th><td>Which values appear and their format</td></tr>
<tr><th scope="row">Motion</th><td><code>tooltip-in</code>, <code>tooltip-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:ChartsTooltip</td></tr>
</tbody></table></div>

### Calendar heatmap

Daily values across weeks and months. A Resin panel holding a chart title and a Haze plot with 31 cells, an active cell, 38 cells and two month labels when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Square cells with a hairline gap; week and month labels outside.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Every cell states its date and value; intensity is paired with a number.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scale construction and the contrast floor at every step</td></tr>
<tr><th scope="row">Product owns</th><td>Data and bucketing</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:Heatmap</td></tr>
</tbody></table></div>

### Treemap

Nested proportions as nested rectangles. A Resin panel holding a chart title and a Haze plot with four tiles when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Hairline separation; labels drop out rather than overflow.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Navigable as a tree, with each node stating its share.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Nesting depth rendering, label policy</td></tr>
<tr><th scope="row">Product owns</th><td>Hierarchy and values</td></tr>
<tr><th scope="row">Parity</th><td>recharts:Treemap</td></tr>
</tbody></table></div>

### Sankey

Flow between stages, with width as volume. A Resin panel holding a chart title and a Haze plot with four links and four nodes when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Link opacity keeps crossings readable.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Each link states its endpoints and volume as text.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Link material and opacity so overlaps stay legible</td></tr>
<tr><th scope="row">Product owns</th><td>Nodes and flows</td></tr>
<tr><th scope="row">Parity</th><td>recharts:Sankey</td></tr>
</tbody></table></div>

### Candlestick chart

Open, high, low and close per period. A Resin panel holding a chart title and a Haze plot with four ticks and six candles when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Wick and body share one x centre; body has no radius. A rising body is an outline at the wick’s weight, inside the body’s width, and its wick stops at the body. A falling body is filled.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Each period is reachable and states all four values.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Rise and fall colour from the status tokens, never red and green alone: a rising candle is hollow and a falling one filled</td></tr>
<tr><th scope="row">Product owns</th><td>Data and period</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:BarChart</td></tr>
</tbody></table></div>

### Waterfall chart

Cumulative effect of sequential changes. A Resin panel holding a chart title and a Haze plot with five steps when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Connectors align with bar edges.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Each step states its delta and the running total.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Increase, decrease and total colour from the status tokens</td></tr>
<tr><th scope="row">Product owns</th><td>Steps and values</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:BarChart</td></tr>
</tbody></table></div>

### Bullet chart

A measure against a target and qualitative ranges. A measure, a target label, three range bands and a target. When at rest or focus visible, a measure bar.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Range bands in `--pr-haze-fill`</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Single row; the target is a crisp marker, not a bar.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: simplify · min.progress</td></tr>
<tr><th scope="row">Semantics</th><td>role="meter" with the target stated in text.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Band materials, marker crispness</td></tr>
<tr><th scope="row">Product owns</th><td>Ranges and targets</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:Gauge</td></tr>
</tbody></table></div>

### Box plot

Distribution summary: quartiles, median and outliers. A Resin panel holding a chart title and a Haze plot with four ticks, three boxes and an outlier when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Whisker caps align with the box width.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Each summary statistic is reachable as text; outliers are counted, not only drawn.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Box and whisker geometry</td></tr>
<tr><th scope="row">Product owns</th><td>Data and outlier rule</td></tr>
<tr><th scope="row">Parity</th><td>recharts:Scatter</td></tr>
</tbody></table></div>

### Histogram

Frequency across bins. A Resin panel holding a chart title and a Haze plot with four ticks and eight bins when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Bins meet without gaps; the value end keeps a small radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Bin bounds and counts are text.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Bin geometry, series colour</td></tr>
<tr><th scope="row">Product owns</th><td>Bin width and range</td></tr>
<tr><th scope="row">Parity</th><td>mui-x-charts:BarChart</td></tr>
</tbody></table></div>

### Geographic map

Values by region on a projected map. A Resin panel holding a chart title and a Haze plot with eight regions, a scale and a scale ramp when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits the chart surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Region borders are hairlines in the rim colour.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Regions are reachable by keyboard and state their name and value; a table equivalent is required.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scale construction, border treatment, contrast floor</td></tr>
<tr><th scope="row">Product owns</th><td>Projection, topology, and the data join</td></tr>
<tr><th scope="row">Parity</th><td>recharts:Customized</td></tr>
</tbody></table></div>

### Network graph

Nodes and the edges between them. A Resin panel holding a chart title and a Haze plot with a data when at rest, hover or focus visible, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, empty</td></tr>
<tr><th scope="row">Material</th><td>Node fills in `--pr-haze-fill`</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Node size is a scale; edges are hairlines.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · below its minimum: simplify · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Nodes are reachable by keyboard; each states its degree and neighbours.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Node material, edge treatment, focus ring on a node</td></tr>
<tr><th scope="row">Product owns</th><td>Layout algorithm and data</td></tr>
<tr><th scope="row">Parity</th><td>primereact:organizationchart</td></tr>
</tbody></table></div>

## Media

Video, audio and galleries. Prismata named none of these before. The parity requirement here is about capability: a design system without a transport control leaves every product to invent one, and each invention re-solves captions, scrubbing and keyboard transport differently.

### Video player

A media stage at a set aspect ratio holding the video, a caption cue above the transport, and the transport inset from the stage: play, skip, the scrubber with its two time readouts, mute and volume, then a settings menu (playback speed, subtitles and captions, caption style, audio track, quality), picture in picture and full screen. When picture in picture, a page region, a floating video and a pause glyph. When idle, playing, paused, buffering, ended, focus visible, captions on, settings open or full screen, the overlay it belongs to, which gives it its material and a Resin panel holding a play button; a progress track when buffering; a progress arc when buffering; a dipped track holding a value fill when playing, paused, buffering, ended, focus visible, captions on, settings open or full screen and a buffered when buffering; a Haze thumb; a time readout; a captions button; and a settings button. When settings open, a Frost panel holding three rows. It uses the media controls. Captions on and settings open take the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, playing, paused, buffering, ended, focus-visible, captions-on, settings-open, picture-in-picture, full-screen</td></tr>
<tr><th scope="row">Material</th><td>Resin transport over the video with Haze fills behind its time readouts; Stone behind caption cues; Frost settings menu</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-stone">Stone label backing</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>The stage keeps the content radius and the aspect ratio the product sets (16:9, 4:3, 1:1, 9:16 or the media's own). The transport is a pill inset 12px from the stage, or the safe area in full screen, with 4px block padding around its controls (58px with its rim); every control reaches the 48px action target. Caption cues sit above the transport, never under it. Below 420px the transport wraps its trailing controls onto a second row.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Native video element underneath. Controls are real buttons, captions are supported and their state is announced, and keyboard shortcuts do not trap focus. The caption style (a larger size, 1.25 or 1.5 times, and a solid backing on the opaque surface) is the reader's: it is kept for every player the reader opens and drawn with `.pr-media-caption`'s `.large`, `.larger` and `.solid`. Speed, subtitle, caption-style, audio-track and quality choices are menus of radio items (menuitemradio with aria-checked); the selected item is shown by label weight, never a check mark, and each change is announced in words. A choice the engine cannot make (an audio track list where the browser exposes none, picture in picture where it is unsupported) is not offered.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Stage, transport and caption materials, transport geometry and insets, the settings menu, the motion of showing and hiding controls</td></tr>
<tr><th scope="row">Product owns</th><td>Sources, caption and audio tracks, quality renditions and their switching (adaptive streaming), DRM, analytics</td></tr>
<tr><th scope="row">Motion</th><td><code>media-in</code>, <code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:galleria · mui:CardMedia</td></tr>
</tbody></table></div>

### Audio player

A Haze card holding the title and any secondary line (artist, episode, chapter), with the transport inset from its edge: play, skip, the scrubber with its two time readouts, mute and volume, and a settings menu for playback speed. A Resin panel holding a Haze fill with a cover art, a track title and a track artist and a Resin panel holding a play button; a progress track when buffering; a progress arc when buffering; a dipped track holding a value fill when playing, paused, buffering, ended, focus visible or settings open and a buffered when buffering; a Haze thumb; a time readout; and a settings button. When settings open, a Frost panel holding two rows. It uses the media controls. Settings open takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, playing, paused, buffering, ended, focus-visible, settings-open</td></tr>
<tr><th scope="row">Material</th><td>Haze card holding a Resin transport; Frost settings menu</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>The card keeps the content radius and the card padding (20px); the transport is a pill with 4px block padding around its controls; the scrubber is a slider with a 44px thumb.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A real audio element. The scrubber is a slider announcing time, not a progress bar.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, scrubber geometry, time formatting</td></tr>
<tr><th scope="row">Product owns</th><td>Sources, playlists, streaming</td></tr>
<tr><th scope="row">Motion</th><td><code>media-in</code>, <code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Audio</td></tr>
</tbody></table></div>

### Media controls

The shared transport used by both players: play, skip, the scrubber between two time readouts, mute and volume, then the controls a player adds (settings, picture in picture, full screen). A Resin panel holding a play button; a progress track when buffering; a progress arc when buffering; a dipped track holding a value fill when playing, paused, buffering or focus visible and a buffered when buffering; a Haze thumb; and a time readout.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, playing, paused, buffering, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Resin plane; Haze behind the time readouts</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill with 4px block and 12px inline padding around its 48px controls (58px tall with its rim), 4px between them. Time readouts are tabular and sit on Haze pills.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Each control is a button with a name; play and pause are one toggle with a pressed state.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, the press recipe on every control</td></tr>
<tr><th scope="row">Product owns</th><td>Which controls appear</td></tr>
<tr><th scope="row">Parity</th><td>mui:CardActions</td></tr>
</tbody></table></div>

### Gallery

A set of media with a full-screen viewer. When at rest or focus visible, a Resin panel holding six tiles. When open, the product’s page, the overlay, a viewer and a counter. It uses the lightbox.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, open, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Thumbnails are Haze; the viewer sits on the product's overlay</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-overlay">Overlay</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Thumbnails keep the content radius; the viewer is full-bleed within the scrim.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>container · below its minimum: reflow</td></tr>
<tr><th scope="row">Semantics</th><td>The viewer is a dialog: focus is contained, Escape closes, and arrows move between items with position announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scrim material, thumbnail material, the transition between thumbnail and viewer</td></tr>
<tr><th scope="row">Product owns</th><td>The media set and its captions</td></tr>
<tr><th scope="row">Motion</th><td><code>media-in</code>, <code>caption-in</code>, <code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:galleria · mui:ImageList</td></tr>
</tbody></table></div>

### Lightbox

A single media item enlarged over a scrim. When hidden, the product’s view. When open or focus visible, the product’s page, the overlay, an item and a Resin shell holding a glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>hidden, open, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>The product's overlay; the item sits above it</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-overlay">Overlay</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>The item keeps its own aspect; the scrim is full-bleed.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: grow · min.column · max.dialog</td></tr>
<tr><th scope="row">Semantics</th><td>A dialog. Zoom and pan are keyboard reachable, and closing returns focus to the thumbnail.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scrim material, the open and close motion</td></tr>
<tr><th scope="row">Product owns</th><td>The item and its caption</td></tr>
<tr><th scope="row">Motion</th><td><code>media-in</code>, <code>caption-in</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:image</td></tr>
</tbody></table></div>

## Commerce

Functional e-commerce components. Prismata named none before, which left every store to reinvent a quantity stepper, a variant selector and a cart summary, and to re-solve availability, currency formatting and checkout validation each time. Payment is deliberately bounded: these components never handle raw card data, and defer to the host provider's own element.

### Price

A monetary amount with its currency and locale. A price, a was price, a strike and three column prices.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Tabular figures so a column of prices aligns.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>The formatted value is the text content; currency is stated, not implied by a symbol alone.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Figure style and step</td></tr>
<tr><th scope="row">Product owns</th><td>Currency, locale, precision, tax display</td></tr>
<tr><th scope="row">Parity</th><td>antd:Statistic</td></tr>
</tbody></table></div>

### Price range

A from-to price, or a from price. A price range.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Matches price.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Reads as a sentence rather than two numbers with a dash.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Typography</td></tr>
<tr><th scope="row">Product owns</th><td>Range rules</td></tr>
<tr><th scope="row">Parity</th><td>antd:Statistic</td></tr>
</tbody></table></div>

### Discount badge

A reduction, as an amount or a percentage. A Frost panel holding a raised Haze fill and a badge count. At rest paints the badge count with the success pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Haze fill with a status accent</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-status">Status badge</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>States what is reduced from what; a percentage alone is not a claim.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Status tokens, pill geometry</td></tr>
<tr><th scope="row">Product owns</th><td>Discount rules and rounding</td></tr>
<tr><th scope="row">Motion</th><td><code>attention</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Tag</td></tr>
</tbody></table></div>

### Quantity stepper

A bounded integer with decrement and increment. A Resin shell holding a dipped Haze well, a quantity, a minus glyph and a plus glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, at-min, at-max, disabled</td></tr>
<tr><th scope="row">Material</th><td>Resin shell with a Haze well</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; both controls reach 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>A typable numeric field: the value is read as its text, and the bounds are announced when reached. Not role=spinbutton, because a spin button cannot be focused with VoiceOver, so the role would put the control out of some readers' reach.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, press recipe on each control</td></tr>
<tr><th scope="row">Product owns</th><td>Bounds, step, stock rules</td></tr>
<tr><th scope="row">Motion</th><td><code>slider-step</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:NumberField · primereact:inputnumber</td></tr>
</tbody></table></div>

### Variant selector

Choice among product variants, with availability. A Resin panel holding four options and three swatches. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, selected, unavailable, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze option fills</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Options are pills; swatch variants are circles.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Unavailable options stay perceivable and say why; selection is label weight, never a check mark.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Option material, selection weight, unavailable treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Variant axes and stock</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:SegmentedControl</td></tr>
</tbody></table></div>

### Stock indicator

Availability, with urgency where it applies. A price and a stock. When in stock, low or backorder, a symbol well. When in stock, a check glyph. When low or backorder, an alert glyph. In stock marks the symbol well, the check and the stock with the success pair. Low and backorder mark the symbol well, the alert and the stock with the attention pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>in-stock, low, out-of-stock, backorder</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Inline with the price or the action.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>Words carry the state; status colour reinforces it.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Status tokens</td></tr>
<tr><th scope="row">Product owns</th><td>Thresholds and wording</td></tr>
<tr><th scope="row">Parity</th><td>antd:Tag</td></tr>
</tbody></table></div>

### Product card

One product: media, name, price, rating and a primary action. When at rest, hover or focus visible, a Resin panel holding a card. When unavailable, a Frost panel holding a card.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, unavailable</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>The whole card is not a link; the name is, and the action is a button. One tab stop each.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, media aspect, action geometry, hover recipe</td></tr>
<tr><th scope="row">Product owns</th><td>Which attributes appear</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:card · mantine:Card</td></tr>
</tbody></table></div>

### Product gallery

Product media with thumbnails and zoom. When at rest or focus visible, a Resin panel holding a main image and four thumbnails. When zoomed, the product’s page, the overlay and a viewer. It uses the lightbox.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, zoomed, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze thumbnails; the product's overlay when enlarged</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-overlay">Overlay</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Thumbnails keep the content radius; the viewer is full-bleed within the scrim.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>ratio · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Arrow keys move between items with position announced; zoom is keyboard reachable.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scrim and thumbnail materials, the transition into the viewer</td></tr>
<tr><th scope="row">Product owns</th><td>The media set</td></tr>
<tr><th scope="row">Motion</th><td><code>media-in</code>, <code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:galleria</td></tr>
</tbody></table></div>

### Cart item

One line of a basket: product, quantity, price, remove. A Resin panel holding a row.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, updating, removed, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Removal is announced and undoable; quantity changes announce the new subtotal.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, the update and remove motion</td></tr>
<tr><th scope="row">Product owns</th><td>Pricing and stock rules</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:List.Item</td></tr>
</tbody></table></div>

### Cart summary

Subtotal, discounts, shipping, tax and total. A Resin panel holding a Haze fill with a subtotal, a subtotal value, a delivery, a delivery value, a hairline, a total, a total value and a checkout button in the primary colour when at rest or updating, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, updating, empty</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>A description list, so each line is a labelled pair; the total is marked as such.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, figure alignment, the motion of a changing total</td></tr>
<tr><th scope="row">Product owns</th><td>What the lines are and how they are computed</td></tr>
<tr><th scope="row">Parity</th><td>antd:Descriptions</td></tr>
</tbody></table></div>

### Coupon input

A code field with apply, validation and applied state. A Resin shell holding a dipped Haze well, a caret when focus visible, the value and an apply button and a label. When applied or invalid, an alert glyph and a line of text. Applied marks the well and the helper with the success pair. Invalid marks the well and the helper with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible, applying, applied, invalid</td></tr>
<tr><th scope="row">Material</th><td>Haze well in a Resin shell</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Field and action share one pill row.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Success and failure are announced; an applied code is removable.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, field-valid and field-invalid recipes</td></tr>
<tr><th scope="row">Product owns</th><td>Validation and stacking rules</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Input.Search</td></tr>
</tbody></table></div>

### Checkout steps

Progress through a purchase. A Resin panel holding two steps, a connector, a step and a connector. Current takes the selected tint. Complete marks step 2 and the completed with the success pair. Error marks step 2 and the alert with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, current, complete, error, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze step fills</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Steps are pills; connectors are hairlines.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>The current step is aria-current; completion is stated in words, and a check mark here means validated rather than selected.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Step materials, connector treatment, the advance motion</td></tr>
<tr><th scope="row">Product owns</th><td>The steps and their validation</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Steps · mui:Stepper</td></tr>
</tbody></table></div>

### Payment method

Choice among stored or new payment methods. A Resin panel holding two options. When invalid, an alert glyph and a line of text. Selected takes the selected tint. Invalid marks option 1 and the helper with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, selected, invalid, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze option fills</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Options keep the content radius; the selected one carries label weight.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>A radio group. Card fields are never reimplemented: the host supplies its provider element.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Option material, selection, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>The provider, tokenisation, and PCI scope; this component never handles raw card data</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Radio.Group</td></tr>
</tbody></table></div>

### Address form

A locale-aware address, with the right fields per country. A label and a Resin shell holding a dipped Haze well and the value, a label, a Resin shell holding a dipped Haze postcode well and the value and an alert glyph and a line of text when invalid and a submit button in the primary colour. Invalid marks the postcode well and the helper with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, validating, invalid, submitting</td></tr>
<tr><th scope="row">Material</th><td>Haze wells in Resin shells</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Fields follow the input geometry.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>Field order, labels and required-ness change by country; postcode validation is per-locale, not one regular expression.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, validation recipes</td></tr>
<tr><th scope="row">Product owns</th><td>Countries supported and their field rules</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Form</td></tr>
</tbody></table></div>

### Order summary

A completed or pending order, with items and totals. A Resin panel holding a Haze fill with an order title, a progress track when pending, a progress arc when pending, a symbol well when shipped, a check glyph when shipped, a status, an item count, an item total, a hairline, a total and a total value. Shipped marks the symbol well, the shipped and the status with the success pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, pending, shipped, cancelled</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Status is a word; the status colour reinforces it.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, status tokens</td></tr>
<tr><th scope="row">Product owns</th><td>Order model and statuses</td></tr>
<tr><th scope="row">Parity</th><td>antd:Descriptions</td></tr>
</tbody></table></div>

### Shipping selector

Delivery options with price and estimate. A Resin panel holding two options. Selected takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, selected, unavailable, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze option fills</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Options keep the content radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>A radio group; each option states price and estimate together.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Option material, selection weight</td></tr>
<tr><th scope="row">Product owns</th><td>Rates and estimates</td></tr>
<tr><th scope="row">Motion</th><td><code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Radio.Group</td></tr>
</tbody></table></div>

### Delivery estimate

When something will arrive. An estimate. When at rest or unavailable, a calendar glyph. When loading, a progress track and a progress arc.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, unavailable</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-none">No surface of its own</a></td></tr>
<tr><th scope="row">Geometry</th><td>Inline.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>hug · below its minimum: wrap</td></tr>
<tr><th scope="row">Semantics</th><td>An absolute date, not only a relative phrase.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Typography and colour</td></tr>
<tr><th scope="row">Product owns</th><td>Estimation and locale</td></tr>
<tr><th scope="row">Parity</th><td>antd:Typography</td></tr>
</tbody></table></div>

### Wishlist button

Adds or removes an item from a saved list. A Resin shell, its light, a Haze pad and a glyph.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, saved, pressed, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Resin pill or icon button</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; 44px target.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fixed</td></tr>
<tr><th scope="row">Semantics</th><td>A toggle with a pressed state and a name that says what it will do.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Press recipe, the state-change recipe</td></tr>
<tr><th scope="row">Product owns</th><td>Persistence</td></tr>
<tr><th scope="row">Motion</th><td><code>press</code>, <code>selection</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:ActionIcon</td></tr>
</tbody></table></div>

### Review

One review: rating, title, body, author and date. A Frost panel holding a raised Haze fill with five star filled glyphs, a review title, a review body, an author and an expand when at rest.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, expanded</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>The rating is text as well as stars.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, rating rendering, expansion motion</td></tr>
<tr><th scope="row">Product owns</th><td>Moderation and sorting</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:rating</td></tr>
</tbody></table></div>

### Rating summary

Average rating with a distribution. A Frost panel holding a raised Haze fill with an average when at rest, a count when at rest, five rows when at rest, an empty title when empty and an empty body when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, empty</td></tr>
<tr><th scope="row">Material</th><td>Haze distribution bars</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>The average and the count are both stated; bars are labelled.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Bar material, figure typography</td></tr>
<tr><th scope="row">Product owns</th><td>How the average is computed</td></tr>
<tr><th scope="row">Parity</th><td>primereact:rating</td></tr>
</tbody></table></div>

### Filter panel

Faceted filters with counts and clear-all. A Frost panel holding a raised Haze size with a group title, a chip s: a Resin shell, its light, a Haze pad and a label, a chip m: a Resin shell, its light, a Haze pad, the selected tint when applied and a label and a chip l: a Resin shell, its light, a Haze pad and a label; and a raised Haze colour with a group title, a chip navy: a Resin shell, its light, a Haze pad and a label and a chip sand: a Resin shell, its light, a Haze pad, the selected tint when applied and a label. When applied, an applied note. Applied and applied take the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, applied, loading, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze groups</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius; controls are pills.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: stack · min.card</td></tr>
<tr><th scope="row">Semantics</th><td>Applied filters are announced and individually removable; counts update politely.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel and group materials, the apply and clear motion</td></tr>
<tr><th scope="row">Product owns</th><td>The facets and their counts</td></tr>
<tr><th scope="row">Parity</th><td>antd:Collapse · primereact:accordion</td></tr>
</tbody></table></div>

### Sort select

Ordering for a product list. A Resin shell holding a dipped Haze well, the value and a chevron glyph. When open, a Frost panel holding three options.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, focus-visible, open</td></tr>
<tr><th scope="row">Material</th><td>Haze well in a Resin shell</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-field">Field shell</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.field</td></tr>
<tr><th scope="row">Semantics</th><td>A select whose current ordering is announced on change.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Materials, open motion</td></tr>
<tr><th scope="row">Product owns</th><td>The orderings offered</td></tr>
<tr><th scope="row">Motion</th><td><code>field-focus</code>, <code>field-invalid</code>, <code>field-valid</code>, <code>menu-in</code>, <code>menu-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Select</td></tr>
</tbody></table></div>

### Compare table

Products side by side by attribute. A Resin panel holding a Haze fill with a header band, a sticky column, a corner, two headers and three rows.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Inherits the table surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-table">Table</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Sticky first column and header; differences are marked, not only coloured.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A real table with row and column headers; differences are stated in text.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Table surface, sticky treatment, difference marking</td></tr>
<tr><th scope="row">Product owns</th><td>Which attributes compare</td></tr>
<tr><th scope="row">Parity</th><td>antd:Table</td></tr>
</tbody></table></div>

### Recently viewed

A horizontal strip of previously seen products. A Resin panel holding two cards, a Haze next card and a chevron right glyph when at rest or focus visible and a note that nothing is there yet when empty.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, empty, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Inherits from its cards</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Scrolls within its own container; never the page.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: scroll · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A labelled list; the strip is keyboard scrollable.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Scroll surface, edge fade from the surrounding material</td></tr>
<tr><th scope="row">Product owns</th><td>Retention and privacy policy</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:carousel</td></tr>
</tbody></table></div>

## Screens

Whole views and the chrome around them, for interactive applications rather than documents. A screen owns landmarks, focus movement between views, and the states a view can be in before it has content (loading, empty, error, offline, not found, unauthorised), which products otherwise improvise separately and inconsistently.

### Screen

A full view with its own header, content region and chrome. A screen holding a Plastic panel, a Frost panel, a screen title and a Resin panel holding a Haze content fill with a content title when at rest, a content body when at rest, four bones when loading, a flat symbol well (a close glyph) when error, an error when error and a retry button when error. Error marks the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, error</td></tr>
<tr><th scope="row">Material</th><td>Plastic foundation with Frost chrome</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Full-bleed; safe areas respected.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>One main per view; the heading is the view name.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Region materials, elevation ordering, safe-area handling</td></tr>
<tr><th scope="row">Product owns</th><td>Routing and what the regions hold</td></tr>
<tr><th scope="row">Parity</th><td>antd:Layout · mui:Container</td></tr>
</tbody></table></div>

### Page header

Title, description, breadcrumbs and page actions. A Frost panel holding a page title, an action button in the primary colour and an action button.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, condensed</td></tr>
<tr><th scope="row">Material</th><td>Frost band or inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Actions are pills.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Contains the h1; breadcrumbs are a navigation landmark.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, condense behaviour on scroll</td></tr>
<tr><th scope="row">Product owns</th><td>Actions and copy</td></tr>
<tr><th scope="row">Parity</th><td>antd:PageHeader · mantine:Group</td></tr>
</tbody></table></div>

### View stack

Pushed views with a back affordance. A screen holding a Plastic panel, a Frost panel, a screen title, a back button and a Resin panel holding a Haze view fill with a view title.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, pushing, popping</td></tr>
<tr><th scope="row">Material</th><td>Inherits per view</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Views enter and leave along the reading direction.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Focus moves to the new view and returns on pop; the back control is a real button.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Enter and exit recipes, focus management</td></tr>
<tr><th scope="row">Product owns</th><td>The stack and routing</td></tr>
<tr><th scope="row">Motion</th><td><code>view-push-in</code>, <code>view-push-out</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:RouterProvider</td></tr>
</tbody></table></div>

### Master detail

A list beside the detail of its selection. A screen holding a Plastic panel; a Frost panel holding three rows; and a Resin panel holding a Haze detail fill with a detail title and a detail body when at rest or empty selection.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, empty-selection, narrow</td></tr>
<tr><th scope="row">Material</th><td>Frost list pane; Haze detail surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Collapses to a stack below the layout breakpoint.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Selection moves focus to the detail only when the layout has collapsed.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Pane materials, the collapse transition</td></tr>
<tr><th scope="row">Product owns</th><td>The data and routing</td></tr>
<tr><th scope="row">Motion</th><td><code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Layout</td></tr>
</tbody></table></div>

### Split view

Two resizable regions. A screen holding a Plastic panel; a Resin panel holding a Haze pane fill 1 with a pane title 1 when at rest, resizing or focus visible; a divider: a Resin shell when resizing, a grip when resizing and a divider handle; and a Resin panel holding a Haze pane fill 2 with a pane title 2.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, resizing, collapsed, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Inherits per pane</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>The divider is a 44px target.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>The divider is a separator with a value, resizable by keyboard.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Divider material, focus ring</td></tr>
<tr><th scope="row">Product owns</th><td>Panes and persistence</td></tr>
<tr><th scope="row">Motion</th><td><code>resize-settle</code></td></tr>
<tr><th scope="row">Parity</th><td>primereact:splitter · antd:Splitter · hig:Split views</td></tr>
</tbody></table></div>

### Command bar

A context-sensitive row of actions for the current view. A Resin panel holding a bold button, an italic button, a link button when at rest or focus visible and an overflow button when overflowing.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible, overflowing</td></tr>
<tr><th scope="row">Material</th><td>Resin plane</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-dock">Dock</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Pill; overflow to a menu.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>role="toolbar" with one tab stop.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, overflow behaviour, press recipes</td></tr>
<tr><th scope="row">Product owns</th><td>Which commands apply</td></tr>
<tr><th scope="row">Parity</th><td>mui:Toolbar</td></tr>
</tbody></table></div>

### Status bar

Persistent status at the edge of a view. A Frost panel holding a Stone panel holding an alert glyph when error, a status and a position. Error marks the alert and the status with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, busy, error</td></tr>
<tr><th scope="row">Material</th><td>Stone backing</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-stone">Stone label backing</a></td></tr>
<tr><th scope="row">Geometry</th><td>Full-bleed; text stays crisp.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: collapse</td></tr>
<tr><th scope="row">Semantics</th><td>role="status"; errors escalate to assertive.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, status tokens</td></tr>
<tr><th scope="row">Product owns</th><td>What is reported</td></tr>
<tr><th scope="row">Parity</th><td>antd:Layout.Footer</td></tr>
</tbody></table></div>

### Workspace

A persistent multi-pane working area. A screen holding a Plastic panel, a Frost panel when at rest, a Frost panel when at rest, two panel labels when at rest and a Frost panel holding a raised Haze document with a document title.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-mode</td></tr>
<tr><th scope="row">Material</th><td>Plastic foundation with Frost panels</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panels keep panel radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Each pane is a labelled region; focus order follows the visual order.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel materials, pane transitions</td></tr>
<tr><th scope="row">Product owns</th><td>The panes and their layout</td></tr>
<tr><th scope="row">Parity</th><td>antd:Layout</td></tr>
</tbody></table></div>

### Focus mode

Hides chrome to leave one task visible. A screen holding a Plastic panel; a Frost panel when off; a screen title when off; a Frost panel holding a raised Haze document with a document title; and a focus toggle button. On takes the selected tint.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>off, on, transitioning</td></tr>
<tr><th scope="row">Material</th><td>Inherits</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Chrome leaves along its own edge.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Entering and leaving are announced; nothing becomes unreachable, only hidden.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>The enter and exit recipes</td></tr>
<tr><th scope="row">Product owns</th><td>What counts as chrome</td></tr>
<tr><th scope="row">Motion</th><td><code>page-in</code>, <code>page-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:AppShell</td></tr>
</tbody></table></div>

### Empty screen

A whole view with nothing in it yet. A screen holding a Plastic panel and a Frost panel holding a raised Haze reading fill with a folder glyph, a title and a body and an action button.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-plastic">Plastic foundation</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Says what would be here and offers the action that creates it.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, illustration treatment</td></tr>
<tr><th scope="row">Product owns</th><td>The copy and the action</td></tr>
<tr><th scope="row">Motion</th><td><code>empty-in</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Empty · mantine:Center</td></tr>
</tbody></table></div>

### Error screen

A view that failed, with a way forward. A screen holding a Plastic panel and a Frost panel holding a raised Haze reading fill with a flat symbol well (a close glyph), a title and a body and an action button. At rest marks the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-plastic">Plastic foundation</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>role="alert"; states what failed and what to try, never only a code.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, status tokens</td></tr>
<tr><th scope="row">Product owns</th><td>The error taxonomy</td></tr>
<tr><th scope="row">Motion</th><td><code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Result</td></tr>
</tbody></table></div>

### Loading screen

A whole view still arriving. A screen holding a Plastic panel and a Resin panel holding a Haze content fill with five bones.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Skeletons on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Skeletons match the shape of what is coming.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>aria-busy on the region; the wait is announced once, not repeatedly.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Skeleton material and the reduced-motion contract</td></tr>
<tr><th scope="row">Product owns</th><td>What is loading</td></tr>
<tr><th scope="row">Motion</th><td><code>skeleton-resolve</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Skeleton · mantine:Skeleton</td></tr>
</tbody></table></div>

### Offline screen

Connectivity lost, with what still works. A screen holding a Plastic panel and a Frost panel holding a raised Haze reading fill with a flat symbol well (a close glyph), a title and a body and an action button. At rest and reconnecting mark the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, reconnecting</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-plastic">Plastic foundation</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Announced politely; retry is a real button.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, status tokens</td></tr>
<tr><th scope="row">Product owns</th><td>What is available offline</td></tr>
<tr><th scope="row">Motion</th><td><code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Result</td></tr>
</tbody></table></div>

### Not found screen

The requested thing does not exist. A screen holding a Plastic panel and a Frost panel holding a raised Haze reading fill with a flat symbol well (an info glyph), a title and a body and an action button. At rest marks the symbol well with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-plastic">Plastic foundation</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>States what was not found and offers a route onward.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material</td></tr>
<tr><th scope="row">Product owns</th><td>The copy and the routes</td></tr>
<tr><th scope="row">Motion</th><td><code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Result</td></tr>
</tbody></table></div>

### Permission screen

Access is denied or must be granted. A screen holding a Plastic panel and a Frost panel holding a raised Haze reading fill with a flat symbol well (a close glyph), a title and a body and an action button. Denied and requesting mark the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>denied, requesting</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-plastic">Plastic foundation</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Says which permission and why; the request is a real button.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, status tokens</td></tr>
<tr><th scope="row">Product owns</th><td>The permission model</td></tr>
<tr><th scope="row">Motion</th><td><code>page-in</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Result</td></tr>
</tbody></table></div>

## Blocks

Composed arrangements that solve a recognisable product problem: a dashboard shell, a checkout, a player, a storefront. Kept as their own tier rather than mixed into the components, because a component is a primitive with one job and a contract, while a block is opinionated by design. Mixing the two would ship opinions as if they were primitives. Benchmarked against Tailwind UI, Mantine UI, Ant Design Pro, MUI Templates and PrimeBlocks.

### Dashboard shell

Header, navigation rail, content grid and status bar. The viewport, with no material of its own, a Frost panel holding three destinations when at rest or collapsed, a Frost panel holding an app bar title and a search glyph, a content title, a content body and a bottom bar: a Resin shell holding its light and a Stone panel, a chosen, the selected tint and three tabs when narrow. When at rest or collapsed, a resin action button in the primary colour. It uses the app shell.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, collapsed, narrow</td></tr>
<tr><th scope="row">Material</th><td>Plastic foundation, Frost chrome, Resin actions</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-frost">Frost panel</a> → <a href="#surface-control">Resin control</a> → <a href="#surface-stone">Stone label backing</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius throughout; safe areas respected.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Landmarks in place: banner, navigation, main, contentinfo. One main.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Region materials and elevation ordering</td></tr>
<tr><th scope="row">Product owns</th><td>Navigation model and routing</td></tr>
<tr><th scope="row">Parity</th><td>antd-pro:ProLayout · mui-templates:Dashboard</td></tr>
</tbody></table></div>

### Metrics row

A row of KPI tiles that reflows by container width. A Resin panel holding a Haze tile 1 with a tile label when at rest or empty, a tile value when at rest or empty and two bones when loading; a Haze tile 2 with a tile label when at rest or empty, a tile value when at rest or empty and two bones when loading; and a Haze tile 3 with a tile label when at rest or empty, a tile value when at rest or empty and two bones when loading.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, empty</td></tr>
<tr><th scope="row">Material</th><td>Inherits from its tiles</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Gap from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>A labelled list of figures.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Reflow behaviour</td></tr>
<tr><th scope="row">Product owns</th><td>Which metrics</td></tr>
<tr><th scope="row">Parity</th><td>antd-pro:StatisticCard</td></tr>
</tbody></table></div>

### Analytics panel

A chart with its controls, legend and range picker. A Resin panel holding a chart title and a Haze plot with a gridline and an axis label when at rest, a gridline and an axis label when at rest, a gridline and an axis label when at rest, a gridline and an axis label when at rest, a line when at rest, five points when at rest, five months when at rest, three bones when loading, an empty title when empty, an empty body when empty, a flat symbol well (a close glyph) when error, an error title when error and a retry button when error. Error marks the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, empty, error</td></tr>
<tr><th scope="row">Material</th><td>Haze panel on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>The chart carries a table equivalent; controls are real controls.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel material, control geometry</td></tr>
<tr><th scope="row">Product owns</th><td>The data and the ranges</td></tr>
<tr><th scope="row">Parity</th><td>antd-pro:ChartCard · mui-templates:Analytics</td></tr>
</tbody></table></div>

### Data table block

A table with toolbar, filters, bulk actions and pagination. A Resin panel holding a Haze table fill with a header band, three headers, a row, a row separator 1 when at rest, loading or selecting, a row, a row separator 2 when at rest, loading or selecting, a row, an empty title when empty, an empty body when empty, a flat symbol well (a close glyph) when error and an error message when error. When selecting, a selection count and a bulk action button. When at rest, loading, empty or error, a filter button, a columns button and a new button in the primary colour. It uses the data table. Error marks the symbol well with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, empty, selecting, error</td></tr>
<tr><th scope="row">Material</th><td>The table surface; an overlay the product opens from the toolbar brings its own surface</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-table">Table</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Toolbar controls are pills; the table keeps its own surface.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Selection count is announced; bulk actions describe what they will affect.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surfaces, selection treatment, the motion of entering bulk mode</td></tr>
<tr><th scope="row">Product owns</th><td>Data, filters, and what the actions do</td></tr>
<tr><th scope="row">Parity</th><td>antd-pro:ProTable · mui-x-data-grid:DataGrid</td></tr>
</tbody></table></div>

### CRUD form block

A create or edit form with sections, validation and submit. A Frost panel holding a block title and a raised Haze section with a field label and a Resin shell holding a dipped Haze well and the value; a field label and a Resin shell holding a dipped Haze well and the value; an alert glyph and a line of text when error; a cancel button; a save button in the primary colour; a flat symbol well (a check glyph) when saved; and a saved when saved. It uses the text input. Saved marks the symbol well and the saved with the success pair. Error marks the helper with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, validating, submitting, saved, error</td></tr>
<tr><th scope="row">Material</th><td>Haze sections in a Frost panel</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Errors summarise at the top and link to their fields; submission state is announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Section materials, field recipes, the submit transition</td></tr>
<tr><th scope="row">Product owns</th><td>The schema and the mutation</td></tr>
<tr><th scope="row">Parity</th><td>antd-pro:ProForm</td></tr>
</tbody></table></div>

### Settings block

Grouped preferences with immediate or deferred save. A Resin panel holding a block title; a Haze group 1 with a setting and a Resin shell holding a Haze track, the selected tint when at rest, dirty, saving or saved and a thumb; a Haze group 2 with a setting and a Resin shell holding a Haze track, the selected tint when dirty, saving or saved and a thumb; a flat symbol well (an alert glyph when dirty or a check glyph when saved) when dirty or saved; a status when dirty or saved; and a save button in the primary colour. It uses the switch. Dirty marks the symbol well with the attention pair. Saved marks the symbol well with the success pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, dirty, saving, saved</td></tr>
<tr><th scope="row">Material</th><td>Haze groups</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Each group is a labelled region; unsaved changes are announced before navigation.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Group material, the save transition</td></tr>
<tr><th scope="row">Product owns</th><td>Which settings, and when they apply</td></tr>
<tr><th scope="row">Parity</th><td>antd-pro:ProForm</td></tr>
</tbody></table></div>

### Auth block

Sign in, register, reset and verification. A Resin panel holding a Haze card fill, a card title, a field label, a Resin shell holding a dipped Haze well and the value and an alert glyph and a line of text when error, a field label and a Resin shell holding a dipped Haze well, the value and an eye glyph and a submit button in the primary colour. It uses the text input and the password input. Error marks the helper with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, submitting, error, locked</td></tr>
<tr><th scope="row">Material</th><td>Haze card on the Plastic foundation</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-plastic">Plastic foundation</a> → <a href="#surface-frost-haze">Static frame</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Real form semantics with autocomplete tokens; failures never reveal which factor was wrong.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Card material, field recipes</td></tr>
<tr><th scope="row">Product owns</th><td>The auth provider and its policy</td></tr>
<tr><th scope="row">Parity</th><td>mui-templates:SignIn · mantine-ui:Authentication</td></tr>
</tbody></table></div>

### Profile block

Identity, avatar, contact details and account actions. A Resin panel holding a Haze profile with an avatar; a name; a role; a field label, a focus halo, a focus core and a Resin shell holding a dipped Haze well, a caret and the value when editing or saving; a save button in the primary colour when editing or saving; and an edit button when at rest or editing.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, editing, saving</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Destructive actions confirm and say what they remove.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Material, avatar geometry</td></tr>
<tr><th scope="row">Product owns</th><td>The profile model</td></tr>
<tr><th scope="row">Parity</th><td>antd-pro:ProDescriptions</td></tr>
</tbody></table></div>

### Activity feed

Chronological events with actors and actions. A Resin panel holding a block title; a flat symbol well (an info glyph) when live; a live when live; a Haze row 1 with the selected tint when live, an avatar, an initials, a row text and a row time when at rest or live; a Haze row 2 with an avatar, an initials, a row text and a row time when at rest or live; a Haze row 3 with an avatar, an initials, a row text and a row time when at rest or live; and a Haze placeholder with four bones when loading, an empty title when empty and an empty body when empty when loading or empty. Live marks the symbol well with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, empty, live</td></tr>
<tr><th scope="row">Material</th><td>Haze rows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost-haze">Static frame</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Live updates are announced politely and never steal focus.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Row material, the insert motion</td></tr>
<tr><th scope="row">Product owns</th><td>The event model</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Timeline · mantine:Timeline</td></tr>
</tbody></table></div>

### Notification centre

Grouped notifications with read state and actions. A Frost panel holding a block title; an action; a raised Haze row 1 with an avatar, an initials, a row text and a row time when at rest, unread or focus visible; a raised Haze row 2 with an avatar, an initials, a row text and a row time when at rest, unread or focus visible; a raised Haze row 3 with an avatar, an initials, a row text and a row time when at rest, unread or focus visible; a raised Haze empty row with an empty title when empty; and two unreads when unread. Unread paints the unread with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, unread, empty, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Frost panel with Haze rows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius; rows reach 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Unread count is announced; marking read is undoable.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel and row materials, the read transition</td></tr>
<tr><th scope="row">Product owns</th><td>The notification model</td></tr>
<tr><th scope="row">Motion</th><td><code>toast-in</code>, <code>toast-out</code>, <code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Notification</td></tr>
</tbody></table></div>

### Player shell

A media surface with transport, queue and metadata. A panel, a big play button when idle and a Resin panel holding a play button; a track holding a value fill when playing, paused, buffering or full screen and a buffered when buffering; a Haze time with a time readout; a captions button; and a settings button. When idle, playing, paused or buffering, a Resin panel holding a Haze metadata with a title and a meta. It uses the video player.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>idle, playing, paused, buffering, full-screen</td></tr>
<tr><th scope="row">Material</th><td>Resin transport over the media; Haze metadata</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Transport is a pill; controls reach 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Real media elements; captions and their state announced; transport reachable by keyboard; speed, track and quality choices announced as they change.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Transport material, the show and hide motion</td></tr>
<tr><th scope="row">Product owns</th><td>Sources, queue, DRM</td></tr>
<tr><th scope="row">Parity</th><td>primereact:galleria</td></tr>
</tbody></table></div>

### Playlist block

An ordered, reorderable queue with now-playing state. A Resin panel holding a block title and three rows.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, playing, dragging, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze rows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Reorder works by keyboard; the now-playing row is aria-current.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Row material, the drag lift and settle</td></tr>
<tr><th scope="row">Product owns</th><td>The queue model</td></tr>
<tr><th scope="row">Motion</th><td><code>list-in</code>, <code>list-out</code>, <code>reorder</code></td></tr>
<tr><th scope="row">Parity</th><td>react-aria:GridList</td></tr>
</tbody></table></div>

### Storefront block

Product grid with filters, sort and pagination. When at rest, loading or empty, a count. When filtering, a status. When at rest, loading or filtering, a Resin panel holding a Haze card fill with a product image when at rest or filtering, a product name when at rest or filtering, a price when at rest or filtering and three bones when loading and a Resin panel holding a Haze card fill with a product image when at rest or filtering, a product name when at rest or filtering, a price when at rest or filtering and three bones when loading. When empty, a Frost panel holding a raised Haze reading fill with a search glyph, a title and a body and an action button. It uses the product card and the empty state.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, loading, empty, filtering</td></tr>
<tr><th scope="row">Material</th><td>Inherits from its cards and panels</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-frost">Frost panel</a></td></tr>
<tr><th scope="row">Geometry</th><td>Grid gap from the scale; reflows by container width.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Result count is announced on filter change; the grid is a labelled list.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Card and panel materials, the filter transition</td></tr>
<tr><th scope="row">Product owns</th><td>Catalogue and facets</td></tr>
<tr><th scope="row">Parity</th><td>primeblocks:ecommerce</td></tr>
</tbody></table></div>

### Product detail block

Gallery, variants, price, stock and purchase action. A Resin panel holding a main image and four thumbnails, a product name and a price amount, a was price, a strike and three column prices and an add button in the primary colour. It uses the product gallery and the price.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, unavailable, adding</td></tr>
<tr><th scope="row">Material</th><td>Inherits from its parts</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Variant changes update price and stock together, and say so.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Composition of materials, the add-to-cart transition</td></tr>
<tr><th scope="row">Product owns</th><td>The product model</td></tr>
<tr><th scope="row">Parity</th><td>primeblocks:ecommerce</td></tr>
</tbody></table></div>

### Checkout block

Steps, address, shipping, payment and the order summary. A Frost panel holding a block title and a field label and a Resin shell holding a dipped Haze well and the value, a field label and a Resin shell holding a dipped Haze well and the value, an alert glyph and a line of text when error and a submit button in the primary colour. It uses the address form. Error marks the helper with the danger pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, validating, submitting, error</td></tr>
<tr><th scope="row">Material</th><td>Haze sections in a Frost panel</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-control">Resin control</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>Each step is a labelled region; errors summarise and link; raw card data never touches this component.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Section materials, step transitions</td></tr>
<tr><th scope="row">Product owns</th><td>Providers, tax, and the order model</td></tr>
<tr><th scope="row">Parity</th><td>primeblocks:ecommerce · mui-templates:Checkout</td></tr>
</tbody></table></div>

### Cart drawer

The basket as a drawer, with items, totals and checkout. When closed, the product’s view. When open, updating or empty, the product’s page, the overlay and a Frost panel holding a drawer title; a raised Haze item row with a thumbnail when open or updating, an item when open or updating, a price when open and a note that nothing is there yet when empty; and a checkout button in the primary colour when open or updating.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>closed, open, updating, empty</td></tr>
<tr><th scope="row">Material</th><td>Frost drawer with Haze rows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-overlay">Overlay</a></td></tr>
<tr><th scope="row">Geometry</th><td>Drawer keeps panel radius on its inner edge.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column · max.dialog</td></tr>
<tr><th scope="row">Semantics</th><td>Opening moves focus in and returns it on close; total changes are announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Drawer material, the enter and exit recipes</td></tr>
<tr><th scope="row">Product owns</th><td>The cart model</td></tr>
<tr><th scope="row">Motion</th><td><code>drawer-in</code>, <code>drawer-out</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Drawer</td></tr>
</tbody></table></div>

### Pricing block

Plan comparison with features and a call to action. A Resin panel holding a Haze starter card with a plan, a plan price and a choose button; a Haze team card when at rest, focus visible or hover; a raised Haze team card raised when recommended; a plan 2 name; a plan 2 price; and a choose button in the primary colour. Recommended marks the team card raised with the info pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, hover, recommended, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Haze content fill on the surrounding material</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-compact">Compact display</a> → <a href="#surface-resin">Resin plane</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Content radius; spacing from the scale.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>The recommended plan is stated in words, not only styled.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Card materials, emphasis treatment</td></tr>
<tr><th scope="row">Product owns</th><td>Plans and their features</td></tr>
<tr><th scope="row">Parity</th><td>mantine-ui:Pricing</td></tr>
</tbody></table></div>

### Onboarding block

A guided first-run sequence with progress. A Frost panel holding a panel title, a step, a connector 1, a step, a connector 2, a step and a next button in the primary colour. When at rest, active, complete or skipped, the product’s page and the overlay. Complete marks the done with the success pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, active, complete, skipped</td></tr>
<tr><th scope="row">Material</th><td>Frost panel over the product's overlay</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-overlay">Overlay</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Panel radius; the highlight follows the target radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column · max.dialog</td></tr>
<tr><th scope="row">Semantics</th><td>Escapable at every step; progress announced; focus moves with the step.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Panel and scrim materials, step motion, focus management</td></tr>
<tr><th scope="row">Product owns</th><td>The steps and their copy</td></tr>
<tr><th scope="row">Motion</th><td><code>page-in</code>, <code>page-out</code>, <code>raise-complete</code></td></tr>
<tr><th scope="row">Parity</th><td>antd:Tour</td></tr>
</tbody></table></div>

### Search block

Search with suggestions, recent queries and results. When at rest, the product’s view. When open, loading, empty or focus visible, the product’s page, the overlay and a Resin panel holding a Haze search well with a search glyph when open, empty or focus visible and a query; a held note when loading; a group when open or focus visible; a raised Haze highlighted when open or focus visible; two results when open or focus visible; a note that nothing is there yet when empty; and a keyboard hints. It uses the command palette.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, open, loading, empty, focus-visible</td></tr>
<tr><th scope="row">Material</th><td>Frost overlay with Haze rows</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a> → <a href="#surface-overlay">Overlay</a> → <a href="#surface-resin">Resin plane</a></td></tr>
<tr><th scope="row">Geometry</th><td>Overlay keeps panel radius; rows reach 44px.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop, tv</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column · max.dialog</td></tr>
<tr><th scope="row">Semantics</th><td>A combobox: results are announced by count, and arrow keys move without losing the typed value.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Overlay material, the open motion, row treatment</td></tr>
<tr><th scope="row">Product owns</th><td>The search backend and ranking</td></tr>
<tr><th scope="row">Motion</th><td><code>menu-in</code>, <code>menu-out</code>, <code>list-in</code>, <code>list-out</code></td></tr>
<tr><th scope="row">Parity</th><td>mantine:Spotlight · primereact:autocomplete</td></tr>
</tbody></table></div>

### Editor block

A rich text surface with its toolbar and selection toolbar, a save state in words, and the save action. A Frost panel holding a bold button, an italic button, a link button, a flat symbol well (an alert glyph when dirty or a check glyph when saved) when dirty or saved, a status when dirty, saving or saved and a raised Haze surface with a line of text. Dirty marks the symbol well with the attention pair. Saved marks the symbol well with the success pair.

<div class="pr-table-scroll"><table class="pr-table pr-table-properties"><tbody>
<tr><th scope="row">States</th><td>at-rest, focus-visible, dirty, saving, saved</td></tr>
<tr><th scope="row">Material</th><td>Haze surface in a Frost frame</td></tr>
<tr><th scope="row">Surface</th><td><a href="#surface-frost">Frost panel</a> → <a href="#surface-haze">Haze reading surface</a></td></tr>
<tr><th scope="row">Geometry</th><td>Toolbar controls are pills; the surface keeps the content radius.</td></tr>
<tr><th scope="row">Device classes</th><td>phone, tablet, desktop</td></tr>
<tr><th scope="row">Sizing</th><td>fill · below its minimum: reflow · min.column</td></tr>
<tr><th scope="row">Semantics</th><td>The toolbar is a real toolbar with one tab stop; formatting state is announced.</td></tr>
<tr><th scope="row">Prismata supplies</th><td>Surface and toolbar materials, the save transition</td></tr>
<tr><th scope="row">Product owns</th><td>The editor engine and its schema</td></tr>
<tr><th scope="row">Parity</th><td>primereact:editor · mantine:RichTextEditor</td></tr>
</tbody></table></div>

