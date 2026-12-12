# Open questions for Meridian — 4 December 2026

Every question still open on the Sketch baseline, in one batch (Meridian, 4 December: "present
all of your questions as multiple choice in one big batch"). Each has our recommendation
first. Every question also has **Z: in your own words**, for anything the choices miss.

**How to answer:** a letter per question, e.g. `1A 2A 3B 4A 5A 6A 7C 8A 9A 10A 11A`. Add
words after any letter, or use Z, e.g. `3Z: labels on Frost, but only on the Sky board`.
Questions you skip stay open.

---

## 1. Reverie behind a Frost panel

Any dialog, drawer or region may pick any Mirage option (R-14). Drawers, tours, onboarding
blocks and search blocks are Frost panels. Over Reverie (built from Frost) they would be
Frost on Frost, a pair not drawn or ruled. The panel's edge would nearly disappear into the
frosted scene.

- **A (recommended):** a Frost panel never sits on Reverie. If a product picks Reverie, its
  Frost panels fall back to Glimmer, the default.
- **B:** allow it, and give the Frost panel a Resin frame so its edge reads.
- **C:** draw both A and B first, then rule.
- **Z:** in your own words.

## 2. Separating an overlay from the app now that the darkened Mirage is gone

The scrapped Mirage separated a dialog from the app by darkening everything behind it. Of
the five options, only Glimmer dims (by half of `mirage-fill`). Over Oasis, Aura and Sky, the
dialog's own edge and shadow carry the separation. Core states no contrast rule for this
today.

- **A (recommended):** measure first. We measure the contrast of the dialog's edge against
  each option, in light and dark, and propose a minimum for you to rule on.
- **B:** every option keeps a small dim, like Glimmer's. This changes the values of the four
  options you reviewed under R-4.
- **C:** no rule. Separation is part of the option the product picks.
- **Z:** in your own words.

## 3. The name labels on the overlay boards

Each overlay board names its option on a bare Stone plate. Over Sky (built from Plastic)
that is Stone on Plastic, which R-10 bans. The boards were reviewed before R-10.

- **A (recommended):** follow R-9 and R-10 on every board. A label is static, so it gets a
  Frost frame with the Stone plate inside.
- **B:** drop the plate and write the name as plain text, as the overlay-choice board does.
- **C:** change only the Sky board.
- **Z:** in your own words.

## 4. Raised Haze in dark mode

Raised Haze's dark-mode shadows were drawn before the dark-mode rule. They still use a
colour that lightens the surface, so in dark mode its shade adds light instead of depth.

- **A (recommended):** redraw them under the dark-mode rule, with colour on the lit side
  and near-black shade, for your review.
- **B:** keep them as they are.
- **Z:** in your own words.

## 5. The button's states in the other five palettes

The record holds the button's states for all six palettes, but only Prism has been drawn
and reviewed.

- **A (recommended):** one review sheet with all six palettes, light and dark, showing
  default, hover, pressed and loading.
- **B:** trust the record (the same rules apply to every palette); review only the
  palettes you choose.
- **C:** one palette at a time.
- **Z:** in your own words.

## 6. Refraction on each platform

Resin and Frost refract in Sketch, measured as distortion and depth. How those map to a
shader on each platform is unmeasured. B-7 has the first platform propose tolerances.

- **A (recommended):** measure it during web conformance (M5), where the web proposes
  numbers from side-by-sides, as B-7 already says.
- **B:** a measurement spike now: a shader prototype against the Sketch export, before the
  full build.
- **C:** judge refraction by eye on each platform, with no numbers.
- **Z:** in your own words.

## 7. Auditing for framing breaks (R-9, R-10)

The framing rule is ruled and drawn, but no library or docs site has been checked against
it. The React docs homepage chip is the known break, drawn on the baseline. The docs pages
are not edited before the realignment.

- **A (recommended):** a read-only audit now. Every library and docs site is checked, each
  break is listed in the handoff, and nothing is fixed yet.
- **B:** audit during the realignment, platform by platform, as planned.
- **C:** both: the audit now, and each platform re-checks during its realignment.
- **Z:** in your own words.

## 8. The Scenes page's materials note

The Scenes page copies the preview site's materials section, including the note "Mirage
dims the scene behind a modal". Since R-17 that is no longer true.

- **A (recommended):** keep copying the site; the note changes when the site does during
  the realignment (logged in handoff 03 §4).
- **B:** change the note in Sketch now, ahead of the site.
- **Z:** in your own words.

## 9. The Haze over Resin scenes for every palette

Twelve boards (six palettes, light and dark) show Haze over Resin. They were kept as
conformance scenes on 3 December, pending your word.

- **A (recommended):** keep them as conformance scenes.
- **B:** remove them.
- **Z:** in your own words.

## 10. The `mirage-fill` token's name

With the darkened Mirage scrapped, `mirage-fill` survives only as Glimmer's dim (half of
it). `mirage-fallback-fill` covered the darkened overlay when a browser has no
`backdrop-filter`; each option will need its own fallback.

- **A (recommended):** keep the name `mirage-fill`: it is Mirage's dim, and any option may
  use it. The team proposes the per-option fallbacks in its plan.
- **B:** rename it after Glimmer, e.g. `glimmer-dim`.
- **C:** let the team propose names in its plan.
- **Z:** in your own words.

## 11. What comes next

The stage of design has covered the button, materials, framing, motion and Mirage. The
full Sketch build covers every component (284), surface (23) and motion recipe (60). Each
component gets the button's neumorphic flair (your direction, 4 December).

- **A (recommended):** we write the full-build plan next, for your approval before
  building.
- **B:** settle the drawn questions first (1, 3, 4, 5), then the plan.
- **C:** a pilot first: one category built in full, then the plan for the rest.
- **Z:** in your own words.
