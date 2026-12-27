# prismata-core

Prismata's core for Rust. Prismata is Meridian Digital's design system: one
Sketch baseline, reproduced on every platform. This crate carries what that
baseline's record holds, typed for Rust, and draws nothing itself.

- `generated`: every token, state, surface recipe, motion recipe, haptic
  pattern and component model entry, written by core's build from the baseline
  record. `generated::CORE_VERSION` names the core release and
  `generated::CORE_RECORD` the record it was built from.
- `resolver`, `palette`, `state`, `spring`, `presets`, `preferences`,
  `modality` and `fidelity`: core's arithmetic, each held to conformance vectors
  that core's reference implementation produces in the same build.

- `assets`: core's files a library bundles, each behind a feature that is off
  by default. `font` is Manrope as TrueType with its licence, `grain` is
  Frost's grain, `catalogue` is the component catalogue and the component model as JSON,
  `recipes` is the surface recipes as JSON, `sounds` is the two sound
  libraries as WAV files with their description, and `registers` is the
  platform registers as JSON.
- `icons`, behind the feature `icons`: every icon as path data on the 24-unit
  grid. The same files are in the crate's `assets/` folder.

It is `no_std` with `alloc`, forbids `unsafe`, and has the same version as
every other core package (`@prismata/core` on npm, `PrismataCore` for Swift).
A Rust library or application depends on this crate and on no other core
package.

**Its Rust API is not stable yet.** The values follow core's version, so a value changes only when
core says so. The shape of the Rust code (module paths, type names, function signatures) may still
change in a minor version until Prismata Rust reaches 1.0.

It lives in `packages/cargo/` of
[boomerbowser/prismata](https://github.com/boomerbowser/prismata) and is
generated there by `node tools/build-cargo.mjs`. It was first written in
Prismata Rust: a comment that cites "design 01", a spike (`S-06`), a plan entry
(`F-02`) or an export need (`X-2`) refers to that library's documents in
`boomerbowser/prismata-rust`.

The crate's code is licensed under either of MIT or Apache-2.0, at your option.
Manrope, the typeface in `assets/fonts/`, is under the SIL Open Font License 1.1;
its licence text is beside it and in `assets::MANROPE_LICENCE`. The icons drawn
from Lucide are under the ISC licence (`assets/licenses/lucide-LICENSE.txt`,
`assets::LUCIDE_LICENCE`); `Icon::lucide` says which they are.
