# PrismataCore (Swift)

Prismata's values, typed for Swift, with the resolver that turns a palette, a mode and a set of
preferences into paint. It imports Foundation only and draws nothing.

| File | Holds | Made by |
|---|---|---|
| `Prismata.swift`, `PrismataTypes.swift` | Every token, the floors and the default states | `tools/build-typed-exports.cjs` |
| `PrismataPalettes.swift` | The palettes and signals, by name and mode | `tools/build-swift-core.cjs` |
| `PrismataPaint.swift` | The glass bend, Plastic's lights, Resin's sheen, Frost's grain, the elevation and state recipes | the same |
| `PrismataMotion.swift` | Every motion recipe and preset, with keyframes as numbers and SwiftUI's spring parameters | the same |
| `PrismataComponents.swift` | The component model as Swift: each component's parts and states are enums, so a renamed part stops compiling. The sizes it names are `PrismataGeometry` | the same |
| `PrismataModel.swift`, `PrismataResolver.swift` | The types, and the port of `resolve()` | Written by hand. `tests/swift-core.test.mjs` holds the resolver to core's conformance vectors |

`PrismataSounds` is optional too: Prismata's two sound libraries as recordings, with their recipes and
the volumes to play them at. It plays nothing itself.

The package has a second product, `PrismataIcons`. It holds the icon set: all 1,065 icons as
path data, `PrismataIconShape` to turn one into a `Path`, and `PrismataIconView` to draw one as
Prismata does, with a 2pt round stroke at every size. It is a product of its own, so an app that
draws its own icons doesn't compile the set. Lucide's drawings are under the ISC notice in
`LICENSES/lucide-LICENSE.txt`.

```swift
PrismataIconView("close", size: 24)
```

```swift
var preferences = PrismataPreferences()
preferences.palette = .harbor
let paint = PrismataResolver.resolve(preferences, mode: .dark)
```

A layer list from the resolver is in paint order with each Gaussian's sigma, as the baseline draws
it. `Prismata.tokens.primitive.elevation` names each layer's palette role but not the mix toward
black or white some of them take, so read elevation from the resolver or `PrismataPaint.elevation`.

`Prismata.tokens` follows the DTCG source's tiers (palette roles per palette and mode, materials,
motion, elevation, typography, spacing, feedback). `Prismata.floors` holds the spacing floors by
density, and `Prismata.states` the resolved control states by palette and mode, with every shadow
split into layers.

| Type | Unit |
|---|---|
| `PrismataColor` | sRGB, encoded, each channel 0 to 1 |
| `PrismataLength` | pt (1pt = 1 iOS point = 1 CSS px) |
| `PrismataEm` | a multiple of the type size (letter-spacing) |
| `PrismataDuration` | ms |
| `PrismataCurve` | a cubic Bézier timing curve |
| `[PrismataShadowLayer]` | a shadow's layers in paint order. Elevation layers name the palette role they are inked with |

## Using it

```swift
.package(url: "https://github.com/boomerbowser/prismata-swift.git", from: "5.2.0")
```

`boomerbowser/prismata-swift` is release-only: core's release workflow publishes this folder
there at each version, with one commit and a tag such as `5.1.0` (Q-3 A). Each release also
attaches it as `PrismataCore-<version>.zip`, to add to a project as a local package. Never commit
to that repository; change the token files in core and release.
