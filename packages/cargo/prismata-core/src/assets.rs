//! Core's files that a library bundles, each behind a feature that is off by
//! default. Written by core's build (`tools/build-cargo.mjs`) from the same
//! release as the rest of the crate; do not edit.

/// Manrope, Prismata's typeface, as the TrueType file an application loads. It
/// is the face inside the WOFF2 that core publishes for the web, byte for byte.
#[cfg(feature = "font")]
pub const MANROPE_TTF: &[u8] = include_bytes!("../assets/fonts/Manrope.ttf");

/// Manrope's licence (the SIL Open Font License), which travels with the file.
#[cfg(feature = "font")]
pub const MANROPE_LICENCE: &str = include_str!("../assets/fonts/Manrope-LICENSE.txt");

/// Frost's grain, as core describes it: an SVG turbulence filter.
#[cfg(feature = "grain")]
pub const GRAIN_SVG: &str = include_str!("../assets/grain.svg");

/// The surface recipes as JSON. The typed form is [`crate::generated::surfaces`];
/// this is what core's build wrote it from.
#[cfg(feature = "recipes")]
pub const SURFACE_RECIPES_JSON: &str = include_str!("../assets/surface-recipes.json");

/// Every icon as path data on the 24-unit grid, as JSON. The typed form is
/// [`crate::icons`].
#[cfg(feature = "icons")]
pub const ICON_GEOMETRY_JSON: &str = include_str!("../assets/icon-geometry.json");

/// Lucide's licence (ISC, with Feather's MIT notice), which travels with the
/// icons drawn from Lucide.
#[cfg(feature = "icons")]
pub const LUCIDE_LICENCE: &str = include_str!("../assets/licenses/lucide-LICENSE.txt");

/// The sound libraries' description as JSON: each sound's recipe, its takes
/// and the role it plays.
#[cfg(feature = "sounds")]
pub const SOUNDS_JSON: &str = include_str!("../assets/sounds.json");

/// Every sound as a WAV file: its path under the library (`main/…` or
/// `gentle/…`) and its bytes.
#[cfg(feature = "sounds")]
pub const SOUNDS: &[(&str, &[u8])] = &[
    (
        "main/arrive-1-landed.wav",
        include_bytes!("../assets/sounds/main/arrive-1-landed.wav"),
    ),
    (
        "main/arrive-1.wav",
        include_bytes!("../assets/sounds/main/arrive-1.wav"),
    ),
    (
        "main/arrive-2-landed.wav",
        include_bytes!("../assets/sounds/main/arrive-2-landed.wav"),
    ),
    (
        "main/arrive-2.wav",
        include_bytes!("../assets/sounds/main/arrive-2.wav"),
    ),
    (
        "main/arrive-3-landed.wav",
        include_bytes!("../assets/sounds/main/arrive-3-landed.wav"),
    ),
    (
        "main/arrive-3.wav",
        include_bytes!("../assets/sounds/main/arrive-3.wav"),
    ),
    (
        "main/attention-1.wav",
        include_bytes!("../assets/sounds/main/attention-1.wav"),
    ),
    (
        "main/attention-2.wav",
        include_bytes!("../assets/sounds/main/attention-2.wav"),
    ),
    (
        "main/attention-3.wav",
        include_bytes!("../assets/sounds/main/attention-3.wav"),
    ),
    (
        "main/danger-1-landed.wav",
        include_bytes!("../assets/sounds/main/danger-1-landed.wav"),
    ),
    (
        "main/danger-1.wav",
        include_bytes!("../assets/sounds/main/danger-1.wav"),
    ),
    (
        "main/danger-2-landed.wav",
        include_bytes!("../assets/sounds/main/danger-2-landed.wav"),
    ),
    (
        "main/danger-2.wav",
        include_bytes!("../assets/sounds/main/danger-2.wav"),
    ),
    (
        "main/danger-3-landed.wav",
        include_bytes!("../assets/sounds/main/danger-3-landed.wav"),
    ),
    (
        "main/danger-3.wav",
        include_bytes!("../assets/sounds/main/danger-3.wav"),
    ),
    (
        "main/detent-1.wav",
        include_bytes!("../assets/sounds/main/detent-1.wav"),
    ),
    (
        "main/detent-2.wav",
        include_bytes!("../assets/sounds/main/detent-2.wav"),
    ),
    (
        "main/detent-3.wav",
        include_bytes!("../assets/sounds/main/detent-3.wav"),
    ),
    (
        "main/dismiss-1.wav",
        include_bytes!("../assets/sounds/main/dismiss-1.wav"),
    ),
    (
        "main/dismiss-2.wav",
        include_bytes!("../assets/sounds/main/dismiss-2.wav"),
    ),
    (
        "main/dismiss-3.wav",
        include_bytes!("../assets/sounds/main/dismiss-3.wav"),
    ),
    (
        "main/drop-1.wav",
        include_bytes!("../assets/sounds/main/drop-1.wav"),
    ),
    (
        "main/drop-2.wav",
        include_bytes!("../assets/sounds/main/drop-2.wav"),
    ),
    (
        "main/drop-3.wav",
        include_bytes!("../assets/sounds/main/drop-3.wav"),
    ),
    (
        "main/focus-1.wav",
        include_bytes!("../assets/sounds/main/focus-1.wav"),
    ),
    (
        "main/focus-2.wav",
        include_bytes!("../assets/sounds/main/focus-2.wav"),
    ),
    (
        "main/focus-3.wav",
        include_bytes!("../assets/sounds/main/focus-3.wav"),
    ),
    (
        "main/lift-1.wav",
        include_bytes!("../assets/sounds/main/lift-1.wav"),
    ),
    (
        "main/lift-2.wav",
        include_bytes!("../assets/sounds/main/lift-2.wav"),
    ),
    (
        "main/lift-3.wav",
        include_bytes!("../assets/sounds/main/lift-3.wav"),
    ),
    (
        "main/limit-1.wav",
        include_bytes!("../assets/sounds/main/limit-1.wav"),
    ),
    (
        "main/limit-2.wav",
        include_bytes!("../assets/sounds/main/limit-2.wav"),
    ),
    (
        "main/limit-3.wav",
        include_bytes!("../assets/sounds/main/limit-3.wav"),
    ),
    (
        "main/present-1-landed.wav",
        include_bytes!("../assets/sounds/main/present-1-landed.wav"),
    ),
    (
        "main/present-1.wav",
        include_bytes!("../assets/sounds/main/present-1.wav"),
    ),
    (
        "main/present-2-landed.wav",
        include_bytes!("../assets/sounds/main/present-2-landed.wav"),
    ),
    (
        "main/present-2.wav",
        include_bytes!("../assets/sounds/main/present-2.wav"),
    ),
    (
        "main/present-3-landed.wav",
        include_bytes!("../assets/sounds/main/present-3-landed.wav"),
    ),
    (
        "main/present-3.wav",
        include_bytes!("../assets/sounds/main/present-3.wav"),
    ),
    (
        "main/release-1.wav",
        include_bytes!("../assets/sounds/main/release-1.wav"),
    ),
    (
        "main/release-2.wav",
        include_bytes!("../assets/sounds/main/release-2.wav"),
    ),
    (
        "main/release-3.wav",
        include_bytes!("../assets/sounds/main/release-3.wav"),
    ),
    (
        "main/select-1-landed.wav",
        include_bytes!("../assets/sounds/main/select-1-landed.wav"),
    ),
    (
        "main/select-1.wav",
        include_bytes!("../assets/sounds/main/select-1.wav"),
    ),
    (
        "main/select-2-landed.wav",
        include_bytes!("../assets/sounds/main/select-2-landed.wav"),
    ),
    (
        "main/select-2.wav",
        include_bytes!("../assets/sounds/main/select-2.wav"),
    ),
    (
        "main/select-3-landed.wav",
        include_bytes!("../assets/sounds/main/select-3-landed.wav"),
    ),
    (
        "main/select-3.wav",
        include_bytes!("../assets/sounds/main/select-3.wav"),
    ),
    (
        "main/success-1-landed.wav",
        include_bytes!("../assets/sounds/main/success-1-landed.wav"),
    ),
    (
        "main/success-1.wav",
        include_bytes!("../assets/sounds/main/success-1.wav"),
    ),
    (
        "main/success-2-landed.wav",
        include_bytes!("../assets/sounds/main/success-2-landed.wav"),
    ),
    (
        "main/success-2.wav",
        include_bytes!("../assets/sounds/main/success-2.wav"),
    ),
    (
        "main/success-3-landed.wav",
        include_bytes!("../assets/sounds/main/success-3-landed.wav"),
    ),
    (
        "main/success-3.wav",
        include_bytes!("../assets/sounds/main/success-3.wav"),
    ),
    (
        "main/tap-1.wav",
        include_bytes!("../assets/sounds/main/tap-1.wav"),
    ),
    (
        "main/tap-2.wav",
        include_bytes!("../assets/sounds/main/tap-2.wav"),
    ),
    (
        "main/tap-3.wav",
        include_bytes!("../assets/sounds/main/tap-3.wav"),
    ),
    (
        "main/toggle-off-1-landed.wav",
        include_bytes!("../assets/sounds/main/toggle-off-1-landed.wav"),
    ),
    (
        "main/toggle-off-1.wav",
        include_bytes!("../assets/sounds/main/toggle-off-1.wav"),
    ),
    (
        "main/toggle-off-2-landed.wav",
        include_bytes!("../assets/sounds/main/toggle-off-2-landed.wav"),
    ),
    (
        "main/toggle-off-2.wav",
        include_bytes!("../assets/sounds/main/toggle-off-2.wav"),
    ),
    (
        "main/toggle-off-3-landed.wav",
        include_bytes!("../assets/sounds/main/toggle-off-3-landed.wav"),
    ),
    (
        "main/toggle-off-3.wav",
        include_bytes!("../assets/sounds/main/toggle-off-3.wav"),
    ),
    (
        "main/toggle-on-1-landed.wav",
        include_bytes!("../assets/sounds/main/toggle-on-1-landed.wav"),
    ),
    (
        "main/toggle-on-1.wav",
        include_bytes!("../assets/sounds/main/toggle-on-1.wav"),
    ),
    (
        "main/toggle-on-2-landed.wav",
        include_bytes!("../assets/sounds/main/toggle-on-2-landed.wav"),
    ),
    (
        "main/toggle-on-2.wav",
        include_bytes!("../assets/sounds/main/toggle-on-2.wav"),
    ),
    (
        "main/toggle-on-3-landed.wav",
        include_bytes!("../assets/sounds/main/toggle-on-3-landed.wav"),
    ),
    (
        "main/toggle-on-3.wav",
        include_bytes!("../assets/sounds/main/toggle-on-3.wav"),
    ),
    (
        "gentle/arrive-1.wav",
        include_bytes!("../assets/sounds/gentle/arrive-1.wav"),
    ),
    (
        "gentle/attention-1.wav",
        include_bytes!("../assets/sounds/gentle/attention-1.wav"),
    ),
    (
        "gentle/danger-1.wav",
        include_bytes!("../assets/sounds/gentle/danger-1.wav"),
    ),
    (
        "gentle/dismiss-1.wav",
        include_bytes!("../assets/sounds/gentle/dismiss-1.wav"),
    ),
    (
        "gentle/drop-1.wav",
        include_bytes!("../assets/sounds/gentle/drop-1.wav"),
    ),
    (
        "gentle/focus-1.wav",
        include_bytes!("../assets/sounds/gentle/focus-1.wav"),
    ),
    (
        "gentle/lift-1.wav",
        include_bytes!("../assets/sounds/gentle/lift-1.wav"),
    ),
    (
        "gentle/limit-1.wav",
        include_bytes!("../assets/sounds/gentle/limit-1.wav"),
    ),
    (
        "gentle/present-1.wav",
        include_bytes!("../assets/sounds/gentle/present-1.wav"),
    ),
    (
        "gentle/select-1.wav",
        include_bytes!("../assets/sounds/gentle/select-1.wav"),
    ),
    (
        "gentle/success-1.wav",
        include_bytes!("../assets/sounds/gentle/success-1.wav"),
    ),
    (
        "gentle/tap-1.wav",
        include_bytes!("../assets/sounds/gentle/tap-1.wav"),
    ),
    (
        "gentle/toggle-off-1.wav",
        include_bytes!("../assets/sounds/gentle/toggle-off-1.wav"),
    ),
    (
        "gentle/toggle-on-1.wav",
        include_bytes!("../assets/sounds/gentle/toggle-on-1.wav"),
    ),
];

/// The platform registers as JSON: each system's file name and its text.
#[cfg(feature = "registers")]
pub const REGISTERS: &[(&str, &str)] = &[
    (
        "android.json",
        include_str!("../assets/registers/android.json"),
    ),
    (
        "ios.json",
        include_str!("../assets/registers/ios.json"),
    ),
    (
        "linux.json",
        include_str!("../assets/registers/linux.json"),
    ),
    (
        "macos.json",
        include_str!("../assets/registers/macos.json"),
    ),
    (
        "tv.json",
        include_str!("../assets/registers/tv.json"),
    ),
    (
        "web.json",
        include_str!("../assets/registers/web.json"),
    ),
    (
        "windows.json",
        include_str!("../assets/registers/windows.json"),
    ),
];

/// The component catalogue: each category's file name and its JSON, in core's
/// order.
#[cfg(feature = "catalogue")]
pub const CATALOGUE: &[(&str, &str)] = &[
    (
        "01-layout.json",
        include_str!("../assets/catalogue/01-layout.json"),
    ),
    (
        "02-navigation.json",
        include_str!("../assets/catalogue/02-navigation.json"),
    ),
    (
        "03-actions.json",
        include_str!("../assets/catalogue/03-actions.json"),
    ),
    (
        "04-inputs.json",
        include_str!("../assets/catalogue/04-inputs.json"),
    ),
    (
        "05-data-display.json",
        include_str!("../assets/catalogue/05-data-display.json"),
    ),
    (
        "06-feedback.json",
        include_str!("../assets/catalogue/06-feedback.json"),
    ),
    (
        "07-overlays.json",
        include_str!("../assets/catalogue/07-overlays.json"),
    ),
    (
        "08-typography.json",
        include_str!("../assets/catalogue/08-typography.json"),
    ),
    (
        "09-utility.json",
        include_str!("../assets/catalogue/09-utility.json"),
    ),
    (
        "10-charts.json",
        include_str!("../assets/catalogue/10-charts.json"),
    ),
    (
        "11-media.json",
        include_str!("../assets/catalogue/11-media.json"),
    ),
    (
        "12-commerce.json",
        include_str!("../assets/catalogue/12-commerce.json"),
    ),
    (
        "13-screens.json",
        include_str!("../assets/catalogue/13-screens.json"),
    ),
    (
        "14-blocks.json",
        include_str!("../assets/catalogue/14-blocks.json"),
    ),
];

/// The component model as JSON: each file's name and its text. The typed form
/// is [`crate::generated::model`]; this is what core's build wrote it from.
#[cfg(feature = "catalogue")]
pub const COMPONENT_MODEL: &[(&str, &str)] = &[
    (
        "actions.json",
        include_str!("../assets/components/actions.json"),
    ),
    (
        "blocks.json",
        include_str!("../assets/components/blocks.json"),
    ),
    (
        "charts.json",
        include_str!("../assets/components/charts.json"),
    ),
    (
        "commerce.json",
        include_str!("../assets/components/commerce.json"),
    ),
    (
        "data-display.json",
        include_str!("../assets/components/data-display.json"),
    ),
    (
        "feedback.json",
        include_str!("../assets/components/feedback.json"),
    ),
    (
        "index.json",
        include_str!("../assets/components/index.json"),
    ),
    (
        "inputs.json",
        include_str!("../assets/components/inputs.json"),
    ),
    (
        "layout.json",
        include_str!("../assets/components/layout.json"),
    ),
    (
        "media.json",
        include_str!("../assets/components/media.json"),
    ),
    (
        "navigation.json",
        include_str!("../assets/components/navigation.json"),
    ),
    (
        "overlays.json",
        include_str!("../assets/components/overlays.json"),
    ),
    (
        "patterns.json",
        include_str!("../assets/components/patterns.json"),
    ),
    (
        "screens.json",
        include_str!("../assets/components/screens.json"),
    ),
    (
        "typography.json",
        include_str!("../assets/components/typography.json"),
    ),
    (
        "utility.json",
        include_str!("../assets/components/utility.json"),
    ),
];
