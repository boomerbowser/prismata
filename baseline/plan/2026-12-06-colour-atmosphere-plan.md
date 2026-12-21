# Colour atmosphere below 100%: the plan

**For:** Meridian Digital's approval. **Date:** 6 December 2026. **Stage:** approved ("1A", R-54) and built,
6 December; results in the baseline's `REVIEW.md`. It follows the design Meridian chose in R-52 ("1D, 2A, 3A, 4A, 5A, 6A")
and comes after the rim fix 6A asked for first (R-53, "1A, 2A").

## What is being built

The baseline stays drawn at 100% (9A). This plan adds the rule for every other level, R-52 as
ruled. The rule goes into the record, a guide page in Sketch shows it, and checks hold it.

- **The setting:** 15 to 100, default 100. Core's 90 is renamed 100 (3A, a departure from core's
  numbers).
- **The backdrop** (Plastic's three glows, and Mirage's Sky, painted from them): alpha × level,
  as core does.
- **The light and the shade on the controls:** they keep their alpha and their OKLab lightness,
  and their hue (OKLab chroma) × max(level, ½) (1D, 2A). The neumorphic edge keeps its depth.
  Below 50% the light keeps half the palette's hue.
- **Fixed at every level (5A):** text, inks, primary, the selected tint (R-31), signals, focus,
  outline and edge, charts, material fills, and R-53's dialog rim.

## Steps

1. **The rule in the record.** A `colourAtmosphere` entry: the setting (15, 100, default 100, and
   core's value = level × 0.9), the four kinds and which roles fall in each, the formula, the
   floor and the fixed list. The formula moves out of the proposal into `tools/atmosphere.mjs`,
   one module that the builder, the checks and the proposal all read. The record holds the rule
   and not the derived palettes; anything that needs a level derives it.
2. **All eight palettes.** Pass 1 drew four. Derive Fuchsia, Ion, Harbor and Cobalt too, at 100,
   50 and 15, light and dark, and measure all eight. The measures are the depth kept, the hue,
   the shade against its ground, R-53's rim over Sky, and something pass 1 left out: text and
   quiet text over the faded ground, Harbor first (the record's lowest text contrast, 6.37:1).
   If any reading fails, I stop and bring it to Meridian before step 3.
3. **A guide page in Sketch: "Colour atmosphere", in `02 Guides`.**
   - For each palette, light and dark: pass 1's scene (a Resin card with Haze, buttons at rest,
     hover and pressed, a selected chip, a field, a primary button) at 100, 50 and 15, with the
     rule written beside it. That is 16 boards.
   - One continuity strip for Prism at 15, 30, 50, 75 and 100, light and dark, so the floor can
     be seen where it starts.
   - A dialog over Sky at each level, for each palette in dark.
   - The other component pages stay at 100, as 9A set.
4. **Checks**, in `tools/check.mjs`, each proven against a planted fault:
   - at 100 every palette is the record, value for value;
   - the guide's boards draw the formula's values, and the fixed roles never move;
   - the floor holds: no light or shade below half its chroma;
   - the dark pressed edge keeps at least 85% of its depth at 15% (pass 1 measured 87 to 92%);
   - R-53's rim holds 3:1 over Sky at 15%;
   - text keeps its record minimum over the faded ground.
5. **The handoff for the libraries.** A colour-atmosphere section in `handoff/`: the setting and
   its numbers, the kinds, the formula in OKLab with a worked example, the fixed list and the
   departures. It goes upstream to core with the move into core (B-14, R-28), not before.
6. **Look and deliver.**
   - Export the page and look at every board, light and dark.
   - Single cells at 2x in a colourful palette (Prism, Ember) and the least colourful ones
     (Graphite, Fog).
   - Read the dark edge from the file: every shade darker than its ground at every level, and the
     lit side still the palette's colour at 15%.
   - Rebuild the companion page, then write the review entry with what was checked by script and
     what by eye.

## Departures from core, named now

1. Core's 90 is called 100 (3A).
2. Below 50%, the light and shade on the controls lose hue, down to half. Core fades Plastic only (1D, 2A).
3. Core's lowest level, 15, is kept (4A): not a departure, listed so it is checked.

## Not in this plan

- The component pages at levels below 100. They stay at 100, and the guide shows the rule.
- Motion frames at lower levels. They use the same light and shade, so they follow the rule.
- Core itself. The move into core is its own phase (B-14).

## Claude's calls, override any

- The page lives in `02 Guides`, beside the spacing and state guides.
- The record holds the rule, not a derived palette for every level.
- 50 and 15 on every palette, and the five-level strip on Prism only.
- 85% as the depth floor the check holds at 15%.
- A failing reading in step 2 stops the work for Meridian's word rather than being fixed by me.

## The question

1. **The plan**
   - **A (recommended):** approve it as written.
   - **Z:** in your own words: a step to add, drop or change.
