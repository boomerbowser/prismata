# Svelte X-16: which C-D parts are markup (core 5.8.0, web/map.json)

From the Svelte session, 24 December 2026. This is my reading of the 37 `layout` and `utility` entries. None of their parts carries `specimen` or `outside`, so `verify:parts` would require every one inside the component's root. Each part below is sorted into one of three groups:

- **M:** the component's own markup.
- **C:** the consumer's content, which the board shows as an example.
- **S:** surroundings the board draws.

Please confirm the groups, or mark the C and S parts in the map.

| Entry | M | C | S |
|---|---|---|---|
| app-shell | Sidebar, Sidebar/Destination (+Fill, Tint, Icon, Label), App bar, Content region, Dock (+Light, Backing, Destination…) | App bar/Title, App bar/Search, Content region/Content title, Content body | Viewport |
| container | Container | Container/Content title, Content body | Viewport |
| grid | Cell? | Cell/Span | |
| simple-grid | Item? | Item/Label | |
| stack | Item? | Item/Label | |
| group | | Control | Bound |
| divider | Hairline, Divider label, Second hairline | | Above, Below, Leading item, Trailing item |
| aspect-ratio | Ratio box | Ratio box/Ratio | |
| scroll-area | Viewport, Scroll track, Scroll thumb | Row | |
| center | | Control | Bound |
| space | | | Above (+Label), Dimension, Dimension value, Below (+Label) |
| app-bar | Bar, Line under the bar | Bar/Title, Account, Search | |
| masonry | Tile? | | |
| overflow-list | Item, Overflow trigger, Open trigger, Menu | Menu/Row | Bound |
| visually-hidden | | Control | Hidden box, Spoken name, Shown |
| skip-link | Skip link, Skip link label | | Viewport |
| focus-trap | | Inside | Held ground?, Trap boundary |
| transition | | Subject, Subject label | Resting place |
| direction-provider | | Frame/Fill/Message | Frame, Fill |
| theme-provider | | | Light and Dark samples (all) |
| reduced-effects | | | Panel, Solid panel (all) |
| resizable | Region, First pane, Second pane, Handle, Face, Grip | | |
| watermark | Watermark label | Document title | Document, Reading fill |
| qr-code | Frame, Reading fill, Quiet zone, Module, Bone | | |
| click-away | | Trigger, Menu, Menu/Row | Outside |
| animate-on-scroll | | Subject, Subject label | Resting place |
| no-ssr | Reserved space | Widget, Widget label | |
| global-styles | | | Document, Ground, Property |
| pressable, focusable | Wrapped? | Tile label, Open | |
| drag-handle | Grip, Second grip, Lifted? | Row label | Frame, Row, Fill, Target fill |
| drop-indicator | Drop line, Drop end | Row labels | Frame, First and Second row |
| virtualizer | Viewport, Bone | Row, Fourth row | |
| shared-element-transition | | | Picture, Destination, Moving picture |
| toolbar | Plane, Light, Tool, Tool shell, Light | Label | |

"?" means I can't tell from the map. A wrapper around each consumer child (`stack`'s Item, for example) is markup only if core means the library to wrap each child.

## Layout values `layout.css` does not carry

These would otherwise be typed into the library:

- `container`: the reading width and gutters.
- `grid` and `simple-grid`: the columns and their count. Both are currently flex rows.
- `aspect-ratio`: the ratio.
- `center`: the centring.
- `space`: its size from the scale.
- `masonry`: its columns.

None of the part classes (`pr-c-*__*`) for these entries has a rule.

## Three questions about states

- `visually-hidden` and `skip-link`: the resting state puts `hidden` on the root. Read literally, the skip link can never receive focus, and the hidden text is never read.
- `focus-trap`: `active` is tied to `:active`, so a trap that is active without being forced gets no attributes.
- Layout roots carry `role="group"`, while the model's accessibility says "layout through core's classes; no element role". Which one should the library follow?
