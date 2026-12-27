//! The files behind the crate's features are whole and agree with the typed
//! model: the gate runs these with every feature on.
#![cfg(all(
    feature = "font",
    feature = "grain",
    feature = "catalogue",
    feature = "recipes"
))]
#![allow(
    clippy::unwrap_used,
    clippy::expect_used,
    clippy::panic,
    clippy::indexing_slicing,
    reason = "a test fails by panicking"
)]

use prismata_core::assets;
use serde_json::Value;

#[test]
fn manrope_is_a_truetype_file_with_its_licence() {
    assert_eq!(&assets::MANROPE_TTF[..4], &[0x00, 0x01, 0x00, 0x00]);
    assert!(assets::MANROPE_TTF.len() > 50_000);
    assert!(assets::MANROPE_LICENCE.contains("SIL OPEN FONT LICENSE"));
}

#[test]
fn the_grain_is_an_svg_filter() {
    assert!(assets::GRAIN_SVG.contains("feTurbulence"));
}

#[test]
fn the_recipes_are_json() {
    let value: Value = serde_json::from_str(assets::SURFACE_RECIPES_JSON).expect("JSON");
    assert!(value.is_object());
}

#[test]
fn every_catalogue_entry_has_a_model_entry_and_the_other_way_round() {
    let mut catalogue = Vec::new();
    for (name, text) in assets::CATALOGUE {
        let file: Value = serde_json::from_str(text).unwrap_or_else(|e| panic!("{name}: {e}"));
        for component in file["components"].as_array().expect("components") {
            catalogue.push(component["id"].as_str().expect("id").to_owned());
        }
    }
    let mut model = Vec::new();
    for (name, text) in assets::COMPONENT_MODEL {
        let file: Value = serde_json::from_str(text).unwrap_or_else(|e| panic!("{name}: {e}"));
        if matches!(*name, "index.json" | "patterns.json") {
            continue;
        }
        for component in file["components"].as_array().expect("components") {
            model.push(component["id"].as_str().expect("id").to_owned());
        }
    }
    assert_eq!(assets::CATALOGUE.len(), 14);
    assert!(catalogue.len() >= 284, "{} entries", catalogue.len());
    catalogue.sort();
    model.sort();
    assert_eq!(catalogue, model);
}
