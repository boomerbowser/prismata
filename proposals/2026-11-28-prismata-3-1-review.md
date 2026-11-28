# Prismata 3.1: materials, palettes, theming and optics, reviewed and extended

28 November 2026. This is a review of `@prismata/core` 3.0.0 and Prismata React
0.2.0-alpha.1, together with what was built in answer. The work is on branch
`feature/fidelity-tiers` in both repositories, uncommitted. It is an
**opt-in** iteration: baseline rendering is pixel-identical to `main`, and
nothing changes for a product that does not ask for it.

## A name for the aesthetic: Prismorphism

Prismorphism is translucent material given volume. It takes glassmorphism's
optics (diffusion, refraction, dispersion) and neumorphism's sense of an
object that is lit and moulded (paired shadows, inset contours, a defined rim).
It holds the two to a strict back-to-front order of materials: Plastic, then
Frost, then Resin. "Prism" is glass that bends and splits light; "-morphism"
places it beside skeuomorphism, neumorphism and glassmorphism. No UI style
already uses the name. A lamp called "PrisMorph" exists and is unrelated.

The name is not written into the specification. That needs Meridian's approval
(`principles.md` is the place).

## Findings

**The hierarchy and the materials are sound.**
- Plastic → Frost → Resin holds in every palette and both modes.
- The rule that Resin never contains Resin is enforced.
- The accessibility routes (reduced transparency, the opaque setting, forced
  colours) are complete and are honoured by the new tiers to the pixel.

**Performance had one cause.**
- On the reference scene, Prismata holds 60fps on an integrated GPU (Apple M2
  Pro, Metal) and about 13fps on a software renderer.
- Removing the backdrop filters alone restores 60fps on the software renderer.
- The Frost panes and the Resin controls cost about equally.
- The Haze and Stone feathers (`filter: blur` on `::before`) cost almost nothing.
- So the expensive thing is live backdrop blur, and nothing else.

**Resin did not refract.**
- `materials.md` says Resin is Liquid Glass "rather than native refraction".
- An edge lens over Resin's 20px blur would be invisible, because nothing sharp
  survives the blur to be bent. That is why a naive lens shows nothing.

**The palette was a lock-in.**
- Six authored palettes, and "the controls deliberately offer curated presets
  rather than an unrestricted color picker" (colors.md).
- A palette is about 31 roles per mode, each pair tested for contrast, so a new
  brand meant authoring by hand.
- The secondary action colour was withheld for the same reason: its tones were
  never tested.

**Plastic had one recipe.**
- Every product's foundation was the same three gradients, which is much of why
  Prismata products could look alike.

**Smaller findings:**
- The shader manifest omitted `u_radius`, which every shader reads. Fixed.
- Core's rules live in two cascade layers: materials in `prismata.reset`,
  controls in `prismata.component`. Any extension has to sit in the layer of the
  rule it replaces, or it outranks the accessibility rules regardless of
  specificity.
- Prismata React's stylesheet is unlayered. See the styling-direction proposal.
- The theme provider writes every resolved property inline on each scope. This
  is correct, and its cost is per scope, not per component.

## What was built

1. **Fidelity tiers.** `baseline` (the default), `full` and `lite`:
   - Stylesheet: `@prismata/core/fidelity`.
   - Resolution, device rules and a small runtime: `@prismata/core/core/fidelity`.
   - Specification: `materials.md`, "Fidelity tiers".
   - **full**: Resin's rim lenses the backdrop with RGB dispersion. The lens is an
     SVG filter that blurs the interior itself by Resin's radius, so labels read
     exactly as in baseline, and shows the band inside the rim lensed and barely
     softened. A specular highlight follows the pointer over a control: on the rim
     in light mode, on the pad in dark. The lens is Chromium-only; Safari and
     Firefox keep baseline Resin plus the highlight.
   - **lite**: no live backdrop blur. Frost and free-standing Resin are painted
     from a frozen copy of Plastic's atmosphere, aligned when layout changes and
     never per frame, the way Mica samples the wallpaper once. Mirage uses its
     opaque scrim, and shaders do not run.
   - **Device rules** match on platform, model, GPU, brand, memory and cores, for
     example `{ when: { platform: 'Android', model: '/^Pixel 6/' }, tier: 'lite' }`.
     `auto` picks lite for software renderers, the data saver, 2GB of memory or
     less, and phones with four cores or fewer.
2. **Generated palettes.** `@prismata/core/core/palette`; `colors.md`,
   "Generated palettes".
   - `generatePalette({ seed, companion?, glow?, tint? })` returns both modes, all
     roles and a secondary action pair, with contrast met by construction in
     OKLCH.
   - Text reaches 7:1 on every ground and 4.5:1 on Haze over black and white.
     Inks reach 4.5:1; fills, outlines and chart series reach 3:1.
   - `checkPalette` passes for all six authored palettes too.
   - `tint` sets how far the grounds lean towards the brand.
3. **Atmosphere styles.** `aurora` (the default), `horizon`, `spotlight`,
   `mesh` and `still`. All are opaque and bounded by the atmosphere setting.
4. **Prismata React.**
   - `PrismataProvider` gains the props `fidelity`, `fidelityRules`, `palette`
     (a name or a generated palette) and `atmosphereStyle`. All are inherited by
     nested providers and applied to overlays.
   - Also new: `usePrismataFidelity()`, and `generatePalette`/`checkPalette`
     re-exported.

## Evidence

| Check | Result |
|---|---|
| Baseline against `main`, light and dark | 0px different |
| Full and lite against baseline under each accessibility setting, 2 pages × 3 settings | 0px different |
| Core contracts | 72 checks pass, including 400 seeded random palettes |
| `npm test` (core) | passes |
| Prismata React unit suite, against this core | 246 files, 1,492 tests pass; tsc clean |
| Bench, integrated GPU | 60fps in every tier |
| Bench, software renderer | ~13fps baseline, 60fps lite |

To re-run them:
- `node tools/bench-fidelity.mjs`
- `node tests/fidelity/a11y.mjs`
- `node tests/core-contracts.cjs`

## Decisions for Meridian

1. **The full tier's look.** It departs from the 17 September baseline: rim
   lensing and the specular highlight. It ships opt-in. Approve it, or ask for
   changes, after looking at it in Safari and Chromium.
2. **The name Prismorphism**, and whether it belongs in `principles.md`.
3. **A secondary action for the authored palettes.** The generator can give
   them tested secondary tones. Components would then need a `secondary` variant,
   which colors.md currently forbids.
4. **Native platforms.**
   - The atmosphere styles and tiers are web recipes for now.
   - `surface-recipes.json` does not yet carry the atmosphere variants.
   - Native libraries need their own lens: Metal, AGSL or WGSL.
5. **Release.** Core 3.1.0 must publish before Prismata React can depend on the
   new modules.

### Rulings (28 November 2026)

1. **Full tier: approved, opt-in.** It ships as the `full` tier in 3.1, and
   baseline stays the default.
2. **Prismorphism: adopted.** The name and its definition go into
   `principles.md`.
3. **Secondary action: tones and variant.**
   - All six authored palettes gain contrast-tested secondary tones.
   - Components gain a `secondary` variant.
   - `colors.md` lifts its ban.
4. **Native platforms: recipes now, lenses later.**
   - The atmosphere variants and tier rules go into `surface-recipes.json` in
     3.1, so native libraries can build lite and baseline.
   - Each native lens (Metal, AGSL, WGSL) arrives with its library.
5. **Release: apply rulings 2 to 4, then release.**
   - The steps: commit, open pull requests, publish core 3.1.0, then bump
     Prismata React.
   - The npm publish is confirmed separately before it runs.

## Checked in Chrome (28 November 2026)

Checked in the installed Google Chrome on the Apple M2 Pro, served over local HTTP.

**Full tier.**
- The lens is active on every Resin surface.
- Over striped content, the first rim profile left a row of grey beads, where
  each line met the interior blur.
- The rim's lensed band is now narrowed (its weight raised to the power 2.2) and
  softened (σ 2.6). The beads are gone and the curved ends still visibly bend.
- In dark mode, the pointer highlight follows the pointer across a control.

**Docs-site prototype.** It now has a brand-colour control that generates the
palette and reports the contrast pairs it checked (60, all passing), plus
atmosphere-style and fidelity controls, 17 in all. The design review with
Impeccable, Hallmark and the taste skill found and fixed:
- six eyebrow labels, and every label set in tracked capitals;
- seven meta strings joined with middle dots;
- the header's section tabs clipping "Platforms" at 1200px, with the search box
  now narrowing below 1280px;
- five-option segmented controls running 175px past the 320px sidebar, now a
  `Select`;
- a named swatch shown as selected while a brand colour overrode it;
- missing `overflow-x: clip` on `html` and `body`, balanced headings, link press
  states, a reduced-motion fallback, and two colour literals moved onto tokens.

**Spacing pass.**
- All 114 off-scale spacing values in the prototype's stylesheet are now on
  Prismata's 4px rhythm (`principles.md`). The Hallmark linter had flagged 82
  of them.
- One rule throughout:
  - 3, 5 and 9 go to the nearest step;
  - 6, 10, 14, 18, 22 and 26 round up, since Prismata leans airy;
  - except for page and sidebar edge insets (18 to 16), the small mobile header
    (10 to 8), and the side padding of inline code (6 to 4).
- Every route was checked at 1200px in Chrome and at 390px in a frame. Nothing
  overflows the page.
- One regression was found and fixed: a motion-recipe specimen grew 3px past
  its stage, so its side padding is 12px.
- The pass turned up two older faults, both fixed:
  - Core's reset sizes every `svg` at 20px, overriding the size set on the
    site's own icons. Most icons overhung their boxes, and the Source links'
    icons ran into their labels.
  - The "Play once" buttons on the shader cards wrapped onto two lines.
- Icons inside Prismata React's `IconButton` stay at its deliberate 24px.

**Left open.**
- Two of the taste skill's rules are dismissed: "never violet" (Prism is the
  approved default) and dealt motion moments (nothing moves at rest).

## Rulings built (28 November 2026)

All of this is uncommitted, on `feature/fidelity-tiers` in both repositories.

**Ruling 2: Prismorphism.** It has its own section in `principles.md`, after
"Governing hierarchy". The section covers:
- the definition;
- what the term covers and what it does not (glassmorphism without a rim, shadow
  pair or place in the hierarchy is not Prismorphism, nor is a soft extruded
  shape with no material behind it);
- why every fidelity tier is still Prismorphism.

**Ruling 3: the secondary action.**

*The tones.*
- `tools/derive-secondary.cjs` fits each palette's companion to that palette's
  own grounds. It uses `actionRoles`, now exported from `core/palette` and also
  used by the generator.
- It writes four roles per mode into the DTCG source: 48 new tokens.
- No existing token value moved; the token build's round-trip gate shows 48
  additions and nothing else.

*The rank cap.*
- Seen in Chrome: before the cap, Prism dark's secondary was a full-chroma pink
  that out-shouted its pastel primary.
- A secondary's chroma is now capped at the primary's in the same mode, in the
  authored palettes and in the generator.
- Every secondary fill still sits at least 0.083 from its primary in OKLab.
- Its ink clears 4.5:1 in every palette and mode, from 4.60 (Prism light) to
  7.66.
- The soft containers sit closer to each other, as close as 0.014 in Cobalt
  light. `colors.md` says to tell them apart by fill or label.

*The variant.*
- In core, `.pr-button.secondary` restores the variant, built the way `.primary`
  is.
- `colors.md` has a new section, "The secondary colour", which keeps the
  withdrawal of 22 September as history.
- A palette object without the roles makes `.secondary` read like `.quiet`
  rather than illegibly.
- In Prismata React, `Button` and `SplitButton` get `variant="secondary"` and
  `ThemeIcon` gets `variant="secondary"`, each with stories and tests. The docs
  prototype's playground offers `secondary` too.

**Ruling 4: native platforms.**
- `surface-recipes.json` now publishes `variants.atmosphere` and
  `variants.fidelity` per surface.
- A top-level `fidelity` record carries the lens parameters, which are now one
  `LENS` constant in `core/fidelity` that the web filter reads.
- The builder reads `prismata-fidelity.css` after `prismata.css`.
- Two existing outputs grew. Five surfaces' `tokens` lists gained the
  atmosphere and lite properties. The contract that every recipe token is
  defined now also accepts the four `--pr-lite-*` measurements, which the
  runtime sets rather than a stylesheet.
- `materials.md` and `libraries/CONTRACT.md` say how a native library applies
  the variants.

**Evidence.**

| Check | Result |
|---|---|
| Regenerated recipes, without `variants` and `tokens`, against the previous file | identical on all 23 surfaces |
| Core `npm test` | contracts 74, tokens 1,860, docs 24: all pass |
| Contrast audit | 1,860 cases, 0 failures, lowest normal text 4.60:1 |
| Prismata React | 246 files, 1,496 tests pass; tsc clean |
| `tests/fidelity/a11y.mjs` | 0px in all 12 comparisons |
| Baseline against `main`, bench and showcase, light and dark | 0px |
| Chrome: `tests/fidelity/secondary.html` | the secondary paints in all six palettes and both modes, and under the opaque setting and lite, as `.primary` does |
