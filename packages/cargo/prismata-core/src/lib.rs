//! Prismata's tokens, recipes and arithmetic, with no renderer.
//!
//! Core's package for Rust (`packages/cargo/` of core's repository). It draws nothing, reads no clock, opens no
//! file and needs nothing beyond `alloc`, so a game engine, an embedded
//! display or another toolkit can depend on it alone.
//!
//! - [`generated`]: every token and the flat file's values, typed, from the
//!   core release named by [`generated::CORE_VERSION`], written by core's build
//!   from the baseline record ([`generated::CORE_RECORD`]).
//! - [`types`]: the value types the generated code is written in;
//!   [`surfaces`]: core's surface recipes, read through typed views over a
//!   generated [`json::Json`] tree.
//! - The ports of core's reference arithmetic, each held to conformance vectors
//!   that core's own code produces in the same build
//!   (`tests/conformance.rs`): [`preferences`], [`resolver`], [`palette`],
//!   [`state`], [`spring`], [`modality`], [`presets`] and [`fidelity`].
//! - [`js`]: the JavaScript semantics those functions are defined over, since
//!   they accept untrusted values (preferences read back from storage,
//!   options a product passes in); [`math`]: the maths, through `libm`.
//! - [`assets`]: core's files a library bundles, each behind a feature that is
//!   off by default: Manrope (`font`), Frost's grain (`grain`), the catalogue
//!   and component model as JSON (`catalogue`), the surface recipes as JSON
//!   (`recipes`), the sounds (`sounds`) and the platform registers
//!   (`registers`).
//! - `icons` (behind the feature `icons`): every icon as path data.
//! - [`ported`]: the values that exist only in core's JavaScript, cited by
//!   line, until core publishes them (`export-needs.md` X-2).
#![no_std]
#![forbid(unsafe_code)]

extern crate alloc;

#[rustfmt::skip]
pub mod assets;
pub mod fidelity;
pub mod generated;
pub mod haptics;
/// Every icon in the set as path data on the 24-unit grid, written by core's
/// icon build. Stroke each 2pt at every size with round caps and joins, and
/// fill its `fill` path, both in the foreground colour.
#[cfg(feature = "icons")]
#[rustfmt::skip]
#[allow(
    missing_docs,
    clippy::all,
    clippy::pedantic,
    clippy::indexing_slicing,
    clippy::arithmetic_side_effects,
    clippy::expect_used,
    clippy::panic,
    reason = "core's icon build writes this file for every Rust consumer, not under this crate's lints"
)]
pub mod icons;
pub mod js;
pub mod json;
pub mod math;
pub mod modality;
pub mod model;
pub mod palette;
pub mod ported;
pub mod preferences;
pub mod presets;
pub mod resolver;
pub mod spring;
pub mod state;
pub mod surfaces;
pub mod types;
