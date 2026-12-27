# Prismata component libraries

A component library implements Prismata for one platform. Each library has its own
repository, package manifest, tests and release process.

The first library is Prismata React (`@prismata/react`, repository
`boomerbowser/prismata-react`). Its status is recorded in `status/web.json`, which
`tools/build-catalogue.cjs` merges into `parity.json`. A component is available on
a platform when that platform's record says `implemented`. A platform with no
record is `not-started` for every component.

Four more are planned, each a column in `parity.json` and an entry in
`packages/npm/tokens/libraries.json`: React Native, SwiftUI, Jetpack Compose, and Rust.
The Rust library is Prismata Rust. By Meridian's ruling of 2 December 2026 it
targets phones, tablets, desktops and televisions (Windows, Linux, macOS, iOS,
iPadOS, tvOS, Android and Android TV), and overlaps the SwiftUI, Compose and
React Native libraries on purpose. Its preliminary parity guide is
[`rust/PARITY.md`](rust/PARITY.md).

## Requirements for a new library

The full contract is [`CONTRACT.md`](CONTRACT.md). In outline, a library must:

- Consume Prismata's values from core's package for its own platform and redeclare none: npm for
  the web, the Swift package, the cargo crate. Each is written from the Sketch baseline's record, and
  a native library does not read the npm package (CONTRACT.md §1). The catalogue names every component's
  surface from `packages/npm/tokens/surfaces.json`, and a library implements each surface
  once.
- Implement the material hierarchy Plastic → Frost → Resin, plus Haze, Stone and
  the Mirage family of overlays, with techniques that suit the platform. The Sketch baseline and the neutral
  record are the specification; each platform's technique, the web's included, is
  recorded in its register (`platforms/`, B-9).
- Preserve the documented focus, selection, geometry, motion and reduced-effects
  contracts. They are in the specification chapters in `packages/npm/docs/`.
- Ship its own accessibility and visual-regression evidence. Prismata's
  verification covers the design system package and says nothing about a library
  built on it.

Parity across libraries is a release requirement. A component present in one
library is expected in the others, with the same states, semantics and token
bindings.
