//! The files behind the crate's features are whole and agree with the typed
//! model: the gate runs these with every feature on.
#![cfg(all(
    feature = "font",
    feature = "grain",
    feature = "catalogue",
    feature = "recipes",
    feature = "icons",
    feature = "sounds",
    feature = "registers"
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
fn every_icon_reads_and_the_json_has_the_same_set() {
    use prismata_core::icons;
    assert!(icons::ICONS.len() > 1000);
    for icon in icons::ICONS {
        assert!(!icons::segments(icon.stroke).is_empty() || !icons::segments(icon.fill).is_empty());
    }
    let json: Value = serde_json::from_str(assets::ICON_GEOMETRY_JSON).expect("JSON");
    assert_eq!(
        json["icons"].as_object().expect("icons").len(),
        icons::ICONS.len()
    );
    assert!(assets::LUCIDE_LICENCE.starts_with("ISC License"));
}

#[test]
fn every_sound_is_a_wav_file_and_every_register_is_json() {
    assert_eq!(assets::SOUNDS.len(), 83);
    for (name, bytes) in assets::SOUNDS {
        assert_eq!(&bytes[..4], b"RIFF", "{name}");
    }
    let sounds: Value = serde_json::from_str(assets::SOUNDS_JSON).expect("JSON");
    assert_eq!(sounds["rate"], 48000);
    assert_eq!(assets::REGISTERS.len(), 7);
    for (name, text) in assets::REGISTERS {
        let register: Value = serde_json::from_str(text).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert!(register.is_object());
    }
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
