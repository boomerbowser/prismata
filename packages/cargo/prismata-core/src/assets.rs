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
