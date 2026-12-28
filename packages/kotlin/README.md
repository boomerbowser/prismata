# prismata-core for Kotlin

Prismata's core for Kotlin: `io.github.boomerbowser:prismata-core`. Prismata is Meridian Digital's design
system: one Sketch baseline, reproduced on every platform. This package carries what that baseline's
record holds, typed for Kotlin, and draws nothing itself. Prismata Compose takes core from here and from
no other core package.

It is plain Kotlin with no Android or Compose dependency, compiled to Java 11 bytecode, and has the same
version as every other core package.

- `Prismata`: every value typed with its unit (`PrismataColor`, `PrismataLength`, `PrismataDuration`
  and the rest of `PrismataTypes.kt`). `Prismata.tokens` follows the token source's tiers,
  `Prismata.floors` are the spacing floors by density, and `Prismata.states` are the resolved control
  states by palette and mode. A length is in pt, and 1pt is 1dp.
- `PrismataIcons`: every icon as path data on the 24-unit grid.
- `PrismataAssets`: the files a library bundles, as resources. `PrismataAssets.open(path)` reads one:
  Manrope and its licence, Frost's grain, the catalogue, the component model, the states, the recipes,
  the haptics, the presets, the geometry and the platform registers.

**It is not published yet.** It is built and tested in core on every release, and goes to Maven Central
once its publishing is set up. Until then its Kotlin API may still change.

It is written by core's build: `node tools/build-typed-exports.cjs` writes the typed values and
`node tools/build-kotlin.mjs` the rest. Do not edit the files under `src/main`.

Manrope is under the SIL Open Font License 1.1, and the icons drawn from Lucide are under the ISC
licence; both licence texts are in the package. The licence of the package's own code is not declared
yet.
