# Materials, depth and optical detail

**The defining order is Plastic → Frost → Resin, from back to front.** Plastic is the foundation, Frost the intermediate material layer, and Resin the highest functional control layer. Haze reading wells preserve legibility within this hierarchy. Prismata is a custom design system. It is not a vendor-certified combination of Microsoft and Apple systems.

## Visual acceptance requirement

The Sketch baseline (`baseline/`, approved by Meridian on 8 December 2026, R-58) and its record define the intended appearance; the 17 September browser screenshots (`approved-crystal`) are kept as the record of 3.2's look (B-3). Every implementation must preserve their distinct opacity and diffusion, transmitted color, optical contours, elevation, soft reading-fill edges and crisp text. If a component or material departs from those qualities without an approved reason, treat it as a defect. Check actual UI screenshots as well as tokens. Dark mode and alternate palettes must preserve the same relationships; documented accessibility fallbacks remain required.

## Recommended defaults

Use these settings as Prismata’s recommended starting point across products:

<!-- generated:defaults -->

| Setting | Recommended default | Valid range |
|---|---|---|
| Color atmosphere | 100% | 15% to 100% |
| Frost base tint | 35% | 35% to 85% |
| Elevation | 125% | 60% to 150% |
| Corner radius | 28px | 14px to 28px |
| Motion speed | 1× | 0.25× to 2× |
| Palette | `prism` | None |
| Mode | `light` | None |
| Density | `comfortable` | None |
| Font | `manrope` | None |
| Reduced | `false` | None |
| Reduce motion | `false` | None |
| Overlay | `glimmer` | None |
<!-- /generated:defaults -->

The canonical tokens, generated theme and playground’s **Reset** action use these values. Saved user preferences remain customizable. Frost’s existing recipe adds 10 percentage points to its base tint, so the recommended 35% base produces a 45% surface fill. Resin remains fixed at 20% fill opacity; opaque accessibility fallbacks take precedence.

## Material family and inspiration

Prismata has five core material layers—Plastic, Frost, Resin, Haze, and Stone—plus the Mirage family of overlays. Plastic → Frost → Resin is the main spatial stack. Haze and Stone are readable fills within components, and an overlay separates a modal or sheet from the rest of the interface.

| Prismata material | Previous name / inspiration | Prismata adaptation |
|---|---|---|
| Plastic | Microsoft Mica | Opaque contextual foundation, bounded product tint and neutral inactive state |
| Frost | Microsoft Acrylic | Diffusion, tint, grain and measured edge bend tuned for intermediate surfaces |
| Resin | Apple Liquid Glass | Floating optical contours, 20% fill, 6px diffusion and measured edge bend |
| Haze | Solid content | 80% reading fill with a 1.95px feathered perimeter (`raised` and `dipped` forms) |
| Stone | Protected labels | 55% light / 60% dark backing, feathered like Haze, with crisp labels (`raised` and `dipped` forms) |
| Overlays (Mirage family) | Smoke / modal scrim | Five configurable backdrops (`glimmer`, `reverie`, `oasis`, `aura`, `sky`), each built from a core material |

Plastic, Frost and Resin are based on and inspired by their respective platform materials, then adjusted to work together as Prismata. They are not vendor-certified implementations. Microsoft’s [Mica](https://learn.microsoft.com/en-us/windows/apps/design/style/mica) describes an opaque contextual base; [Acrylic](https://learn.microsoft.com/en-us/windows/apps/design/style/acrylic) combines tint, diffusion and texture; Apple’s [material guidance](https://developer.apple.com/design/human-interface-guidelines/materials) informs Resin’s floating functional role. Haze, Stone and the Mirage family of overlays are Prismata’s adaptations of content fills, readability veils and modal separation.

## Material assignment

| Material | The web's technique (its register: `platforms/web.json`) | Where it belongs |
|---|---|---|
| Plastic | Opaque canvas with bounded product-color gradients; no backdrop blur | Root scene/window; one contextual foundation |
| Haze | 80% content fill, 1.95px feathered perimeter and paired shadows (`content`, `raised`, `dipped`); crisp foreground | Reading, structured lists, forms, messages, consequential decisions |
| Frost | Default 45% surface tint (35% base), 40px blur, 125% saturation, grain opacity .045, edge bend (0.5/0.5) | Intermediate task frames, static `.pr-frost-haze` frames, transient panels and drawers |
| Resin | Fixed 20% surface tint, 6px blur, 165% saturation, defined rim, strongest floating shadow, edge bend (0.3/0.3) | Control planes, interactive `.pr-resin-haze` frames and `.pr-dialog` frames |
| Stone | 55% light / 60% dark fill with a 1.95px feather inside a frame (`raised` and `dipped` forms) | Navigation labels, media captions and status bars |
| Overlays | Five options in the Mirage family (`glimmer` default, `reverie`, `oasis`, `aura`, `sky`) | Modal, drawer and lightbox separation, chosen per product or per overlay |

Resin renders at a fixed 20% fill opacity in both modes, independent of the Frost base tint control. Frost retains its existing recipe (45% fill from the recommended 35% base). Text, rims and shadows retain their opacity. Label protection is 55% in light mode and 60% in dark mode, with the dark backing strengthened to preserve contrast over bright backdrops at this lower glass opacity. Opaque accessibility fallbacks remain fully opaque. This deliberately differs from the original recipes preserved in `reference/`.

The persistent Frost task frame is a Prismata hybrid and does not claim strict Microsoft placement conformance. One frame can contain several softened content wells; avoid nesting independently blurred panes. All three live scenes show that same stack.

Do not apply opacity to an entire pane containing text. Do not stack backdrop blur on adjacent cards or every message; the content recipe feathers only its own background paint. Do not sample the desktop, capture other windows or duplicate private content into canvases to create a refraction effect. On Chromium engines that support `backdrop-filter: url(#...)`, `fidelity.js` applies the calibrated edge-bend displacement field and Sketch-weight brightness (`--pr-glass-brightness`: `1.06` light, `0.96` dark) directly through the backdrop filter.

## Material recipe values

This table lists the numbers every material resolves to, generated from
`tokens/prismata.json`. It is the authority: where the prose above describes a technique,
these are the values that technique uses.

<!-- generated:material-recipes -->

| Material | Diffusion | Fill |
|---|---|---|
| **Plastic** | Opaque. No backdrop filter at all. | None |
| **Frost** | 40px blur, 125% saturation | grain 0.045 |
| **Resin** | 6px blur, 165% saturation | fixed 20% fill, both modes |
| **Haze** | 80% content fill | 1.95px feather |
| **Stone** | 55% light / 60% dark | 1.95px feather |
| **Overlays (Mirage family)** | Five options (Glimmer default, Reverie, Oasis, Aura, Sky) | #111525 at 38% (half dims Glimmer); 88% over canvas without blur |
<!-- /generated:material-recipes -->

## Haze: integrated reading surfaces

Haze is Prismata’s named content material, previously called Solid. Its normal recipe uses 80% fill opacity and a 1.95px edge feather, so the underlying Frost or Resin contributes color rather than ending abruptly at a sheet of blank fill. Plastic → Frost → Resin remains the governing hierarchy; a reading fill within a Resin component is part of that component.

The `.pr-haze`, `.pr-well`, `.pr-bubble`, `.pr-content-fill` and `.pr-dialog` primitives paint the fill on an isolated, non-interactive `::before` layer. Only that paint layer receives `filter: blur(1.95px)`; text, icons, selection, hit areas and focus outlines stay sharp and fully opaque. The broad interior remains at 80%, while the narrow perimeter feathers into its surroundings. Keep at least 12px of padding between readable content and the feathered edge, including around rounded corners. Do not clip the feather with an ancestor's overflow unless media requires the clip.

Neutral and tinted message surfaces both follow this recipe. Every palette uses its own `muted` and `onPrimarySoft` inks there. Actual input controls, status badges and consequential action buttons retain explicit boundaries and their protected color pairs; their surrounding content surface uses the softened fill. Stone retains its own label-backing opacity, separate from Haze.

The reference includes a content card over a Resin panel. Its appearance follows the palette and light/dark controls, and opaque fallback restores a 100% fill with no feather. Reduced-transparency preferences and forced colors also restore stable surfaces. Exported CSS and JSON include `--pr-haze-fill`, `--pr-haze-own-fill`, `--pr-haze-feather`, `--pr-haze-inset`, and the corresponding content foreground roles.

The contrast model tests 80% interior fill and a conservative 79% reading-area bound against RGB-corner backdrops in every palette and mode. It does not certify pixels along the intentionally fading perimeter; place no text in that perimeter and verify actual padding, imagery and layering in each product.

## Stone: protected labels

Stone is the lighter-density backing shown inside Resin controls. It has the same 1.95px background feather as Haze, with 55% opacity in light mode and 60% in dark mode. Haze remains 80%. The two recipes are independent.

`.pr-stone` paints `--pr-stone-fill` on an isolated `::before` layer with `--pr-stone-feather`; text and icons are neither blurred nor faded. The dock’s `.pr-dock-inner` uses the same recipe. Keep readable content at least 12px from the feathered perimeter, counting both group and button padding. Shapes, marks and labels continue to convey state beyond color. Reduced transparency restores an opaque, unfeathered backing; forced colors uses system colors.

Stone’s contrast model includes Resin’s 20% fill, optical highlights and a conservative one-percentage-point reduction in the label fill to cover the feather’s reading-area tail. The feathered perimeter itself is not a valid text area.

## Overlays

Overlays belong to the Mirage family, which replaces the single darkened scrim of 3.x with five configurable options built from the core materials (R-14, R-20). Until a product chooses another option, every overlay uses **Glimmer**. A single overlay (`dialog`, drawer or `.pr-mirage`) may override the product default without changing any other overlay on screen.

| Option | Material base | Paint & optics | Opacity |
|---|---|---|---|
| **Glimmer** *(default)* | Resin | `resin-fill` over half of `--pr-mirage-fill`, Resin blur & bend | `1` |
| **Reverie** | Frost | Frost blur, bend, grain (`grain-overlay.svg`) and `frost-fill` | `1` |
| **Oasis** | Haze | `haze-fill` at 85% (`0.68` alpha baked into fill), no blur | `0.85` |
| **Aura** | Stone | `stone-fill` (`0.55` light / `0.60` dark), no blur | `1` |
| **Sky** | Plastic | `--pr-atmosphere-image` over `canvas`, no blur | `0.88` on backdrop layer |

**The inherited setting (`data-prismata-overlay`).** Set `data-prismata-overlay="glimmer|reverie|oasis|aura|sky"` on `:root` or any container, or pass `{ overlay }` to `Prismata.normalize` / `exportCSS`. Unknown words fall back to `glimmer`. The paint is assembled at the overlay itself (`--pr-overlay-<name>`), so an inner palette scope recolours the overlay seamlessly. Sky applies `0.88` opacity to `.pr-mirage::before` (or `filter: opacity(.88)` on `.pr-dialog::backdrop`), never to the overlay host itself, so dialog content and motion are not faded.

**Frost panels never sit on Reverie (R-21).** Because Reverie is built from Frost, a drawer or dialog wearing `.pr-frost` (`.pr-mirage:has(> .pr-frost)` or `dialog.pr-frost::backdrop`) would match its backdrop in the same frosted glass and disappear; under `reverie`, CSS and `state.overlayFor('reverie', 'frost')` fall that overlay back to `glimmer`.

**Accessible variants (R-60).** Without blur or with reduced transparency, each option becomes its own fill composited over `canvas` at `0.88` opacity (`--pr-overlay-<name>-accessible`):
- `[data-effects=opaque]` and `prefers-reduced-transparency: reduce` switch all overlays to their `-accessible` paints with no filter (Sky keeps its atmosphere at `0.88`).
- `forced-colors: active` paints `Canvas` at `0.88` with no filter.
- Browsers without `backdrop-filter` and the `lite` fidelity tier switch Glimmer and Reverie to their accessible paints while keeping Oasis, Aura and Sky unchanged.

As before, `.pr-mirage` and `.pr-dialog::backdrop` supply the visual backdrop only; products own real modality, focus containment, Escape handling and focus return.

## Material stacking and framing

Materials stack in strict order from back to front (`surfaces.json` `stacking`, matching `seed.hierarchy`):
- **Allowed:** Frost on Plastic; Resin on Plastic; Resin on Frost; Haze on Resin; Stone on Resin; Frost on Resin (nested panels strip nested Resin panels while controls keep their Resin glass per P-35 A).
- **Conditional on Frost as a frame (R-9, R-10):** Haze on Frost requires raised Haze (`.pr-frost-haze`); Stone on Frost is allowed where Frost is the frame. Neither applies to a Frost panel already nested on Resin.
- **Never:** Haze directly on Plastic, or Stone directly on Plastic.

**Framing rule:** anything wearing Haze or Stone with nothing valid beneath it gets a frame of its own—`.pr-resin-haze` when interactive, or `.pr-frost-haze` (a Frost frame with raised Haze `--pr-haze-inset` inside, or `.count` for compact badges) when static. `.pr-dialog` uses a Resin frame (34px radius, 16px padding, `--pr-dialog-rim`, float shadow) holding `.pr-dialog-reading` (Haze, 18px radius) with actions on Resin 16px below, and falls back to a 16px-inset Haze pad (`::after`) when 3.x markup omits `.pr-dialog-reading`.

## Plastic: Mica inspiration and adaptation

Plastic adapts Mica’s opacity, subtle contextual tint, light/dark awareness, and a neutral inactive-window fallback. The active/inactive study demonstrates those properties: the window remains fully opaque, and the context’s shapes do not pass through it. The browser uses a preselected product color impression; it does not access desktop wallpaper. Native implementations should use supported OS facilities for wallpaper influence and activation behavior.

The broader Frost/Resin study places vivid artwork above the Plastic foundation so blur can be inspected. That artwork is content. It does not claim that native Mica paints saturated wallpaper detail. The ordinary app preview keeps a restrained contextual base and puts stronger colors into accents and content. [Fluent material roles](https://fluent2.microsoft.design/material).

The reusable `.pr-plastic[data-window-active="false"]` state removes contextual gradients and uses the opaque `--pr-plastic-inactive` token: `#f1f1f3` in light mode and `#202126` in dark. These are Prismata fallback values, not vendor constants. The host supplies activation state; the preview uses an explicit switch. Active tint is bounded by the atmosphere control: the two gradient alpha maxima are 21.6%/17.1% in light mode and 26.1%/20.7% in dark, always composited over an opaque canvas.

## Frost: Acrylic inspiration and adaptation

Frost adapts Acrylic’s broad backdrop diffusion; the light version has milky tint, while the dark version has charcoal tint, with background color and large shapes still visible. The shared extension increases Frost diffusion to 40px, uses 125% saturation and fine grain at .045 opacity. Resin has a sharper rim and a 6px blur, so what is behind it shows through and the two materials are easy to tell apart. These authored web values are visual targets, not extracted Microsoft constants.

The playground includes a layered, adjustable material study.

## Resin: Liquid Glass inspiration and adaptation

Resin adapts Liquid Glass’s rounded volume, visible backdrop color, a fine illuminated perimeter, smooth surfaces and floating separation. The refinement adds directional optical sheen and an inner rim, and reduces label backing from 92% to 55% in light mode and 60% in dark mode. Frost remains grainier and more broadly diffused; Resin remains the clearer top functional layer.

**Measured edge bend (`BEND`).** Both Resin (distortion 0.3, depth 0.3) and Frost (0.5, 0.5) carry a measured 4-fold perimeter displacement profile calibrated against the Sketch baseline (`bendAt` / `bendMap` in `assets/core/fidelity.js`). In Chromium, `fidelity.enhance()` attaches `[data-pr-bend]` to Resin and Frost panels, controls, `.pr-mirage` overlays using Glimmer or Reverie (respecting R-21), and open modal `<dialog class="pr-dialog">` backdrops (`--pr-overlay-bend` sized to the window on open and resize, removed on close). Non-Chromium engines keep their un-bent blur cleanly via `@supports`, and `bendSupported()` never enables SVG URL filters on engines that would invalidate the backdrop blur.

The text safety calculation includes the fixed 20% Resin tint, the label veil, `glassBrightness` (`1.06` light, `0.96` dark, `1` reduced), and the bright optical highlight over extreme backdrops. Readability relies on tested foreground/background pairs and protected labels, not text shadows. Product layouts still require accessibility verification.

## Elevation hierarchy

At 100% elevation, the reference geometry is shown below. The recommended default is 125%, which scales outer shadow offsets and blur radii by 1.25 while keeping inner edge lines fixed:

| Surface | Contact shadow | Ambient shadow | Edge lines |
|---|---|---|---|
| Content | 0 2px 3px | 0 7px 15px | None in light mode; a light upper line in dark |
| Raised (`raised`) | 0 2.5px 3.45px (1.9× light, 0.5× dark) | 0 8.75px 17.25px (plus top light & palette glows) | Outer rim + palette lights; inner highlight light / dark bevel |
| Dipped (`dipped`) | Inner layers only (no outer shadow) | — | Pressed inner top shade and lit bottom lip |
| Supporting panel | 0 3px 5px | 0 14px 28px | A light upper line |
| Floating controls | 0 4px 7.2px | 0 12.8px 24px | A light upper line and a lower one |

**Raised and dipped Haze and Stone (R-27, R-38).** Both Haze and Stone support `.raised` (`--pr-shadow-raised`) and `.dipped` (`--pr-shadow-dipped`). Raised Haze no longer borrows `--pr-shadow-float`; in dark mode (R-38) its top edge light uses the palette's own light (`decorative` 25% toward white) above near-black cast shadows. Dipped surfaces sink inward with inner shadow layers only. Under `[data-effects=opaque]` and reduced transparency both keep their shadows; under forced colours both switch to a `CanvasText` border with no shadow.

Shadow colors adapt to mode. The elevation control scales offsets and blur from 60% to 150%; hierarchy remains ordered. Depth is a visual relationship and sets no z-index, so products must also manage their actual overlay stack and focus order. The edge lines do not scale.

In dark mode a shadow in the palette's own shade would be lighter than the ground and glow beneath the surface. So the shadows there are the canvas taken 70% toward black, and the edge lines carry the palette: the upper one is its decorative light taken 25% toward white, and a floating control's lower one is its companion.

## States on the material (4.0)

States bend the material and leave the floating elevation alone. The four button lists
(rest, hover, pressed, loading) are derived from the float for the elevation setting:
outer layers scale from 60% to 150% with it and inner layers keep their depth. They share
one geometry per slot, the unused slots transparent, so a state change is animated layer
by layer. Every derived colour is mixed in encoded sRGB, as the record mixes it.

Dark mode has five refinements of its own (R-44):

- **1A.** In Graphite and Fog, and in a generated palette whose light primary has OKLCH
  chroma at or below 0.03 (P-41 A), the shell's and the face's light and shade layers in
  the hover, pressed, convex, dipped and selected states are 1.6 times as strong, at most 1.
- **2A.** A 7% white wash lies over the quiet and danger buttons' faces.
- **3A.** The danger boundary stays red over hover's lights.
- **4A.** Resin's two inner lights take the palette's light, the decorative colour 25%
  toward white, in place of white; so do the shell's top light and the outlined choice box.
- **5A.** Skeleton bone is lifted 12% toward the text.

No resting control draws white in dark. A field is a dipped well on a Resin shell at rest
(9A); a range track is a dipped `primary-soft` well with the value over it, and its thumb a
Resin shell. In the `full` tier the pointer light is drawn over a state's own images; the
`lite` tier keeps every state effect and drops only live backdrop blur.

## Fallbacks

Reduce transparency replaces supporting materials with opaque content surfaces, removes grain/blur, and restores a visible outline. CSS also honors reduced-transparency preferences where supported and falls back when backdrop filtering is unavailable. Reduced motion removes movement; forced colors use system colors and borders. None of these modes hides essential content.

Support claims must be verified on actual target browsers/devices. A native implementation should use supported compositor APIs where appropriate and adapt the custom hierarchy elsewhere. The browser preview does not prove native rendering, energy performance or accessibility parity.

## Performance and composition

Keep backdrop filters confined to a few bounded surfaces, avoid continuous blur animations, and avoid putting a scrolling text layer under numerous overlapping filters. A low-power mode can select the opaque recipe without changing geometry. Measure actual scroll/compositor behavior before setting device-specific budgets.

## Atmosphere styles (3.1)

Plastic's atmosphere is chosen with `data-prismata-atmosphere` on the Plastic
element or any ancestor (`atmosphereStyle` in a platform library):

| Style | Where the palette's light falls |
|---|---|
| `aurora` | The approved recipe and the default: a glow at upper left, the seed and the companion in opposite corners |
| `horizon` | A glow along the top edge over two long diagonal sweeps |
| `spotlight` | One centred glow over the seed rising from the bottom edge |
| `mesh` | A colour in each corner |
| `still` | No atmosphere: the opaque canvas alone |

Every style is opaque and bounded by the atmosphere setting, so Plastic never
reveals what is behind it and the contrast of everything above it is unchanged.
The inactive window still removes the atmosphere whatever the style.

## Fidelity tiers (3.1)

A scope renders at one of three fidelities, chosen with
`data-prismata-fidelity` (written by `packages/npm/assets/core/fidelity.js`, or by a
platform library's provider). Load `@prismata/core/fidelity` after
`@prismata/core/css`.

| Tier | For | What changes |
|---|---|---|
| `baseline` | Everyone, by default | The approved baseline appearance (including edge bend in Chromium where supported) |
| `full` | Desktops with a hardware GPU (outside the approved look, 26B) | Adds optional chromatic dispersion on the bent edge and a pointer-tracking specular highlight on controls; deliberate opt-in outside the approved baseline appearance |
| `lite` | Devices that cannot afford live backdrop blur | Frost, `.pr-frost-haze` and free-standing Resin paint from a frozen copy of Plastic's atmosphere; controls drop live blur; Glimmer and Reverie overlays switch to their accessible `0.88` paints (Oasis, Aura and Sky stay unchanged); shaders do not run |

`resolveFidelity({ requested, rules, signals })` chooses the tier. `auto`
selects `lite` on a software renderer, the data saver, 2GB of memory or less, or
a phone with four cores or fewer, and `full` otherwise. Products add rules per
platform, model, GPU, brand, memory and cores, first match wins:
`{ when: { platform: 'Android', model: '/^Pixel 6/' }, tier: 'lite' }`.

Reduced transparency, forced colours and the opaque effects setting resolve to
`baseline` and render exactly as without a tier; `tests/fidelity/a11y.mjs`
compares the pixels. Measured on the reference scene
(`tools/bench-fidelity.mjs`): on an integrated GPU every tier holds 60fps; on a
software renderer baseline runs at about 13fps and lite at 60fps.

### On native platforms

Native libraries take both features from `tokens/surface-recipes.json`, the
same way they take every other surface:
- Each record's `variants.atmosphere` and `variants.fidelity` hold what a style
  or a tier changes, as declarations in the shape of a fallback branch.
- The top-level `fidelity` record says what each tier asks of a platform beyond
  those declarations.
- **Lite:** the four `--pr-lite-*` measurements come from the platform's own
  layout.
- **Full:** optional optical dispersion (`fidelity.full`) and pointer-tracking specular highlight sit outside the approved look (`baseline` carries the approved `fidelity.baseline.bend` refraction curve on Metal, AGSL or WGSL).

This follows Meridian's ruling of 28 November 2026: recipes now, lenses later.

## Spacing and the layout shell

This section defines two scales as tokens. They name what Prismata's own shell already does, so something other than the preview can reach the values. Neither is a new design decision.

**The spacing scale** is the 4px rhythm, tied at two points to the reading rhythm: `md` is the 16px reading size and `lg`, 24px, is the step nearest the 25.6px leading, so a `lg` gap reads as one blank line between blocks.

| Step | `2xs` | `xs` | `sm` | `md` | `lg` | `xl` | `2xl` |
|---|---|---|---|---|---|---|---|
| Value | 4px | 8px | 12px | 16px | 24px | 32px | 48px |

`--pr-space` is separate and stays. It is the density-aware padding step, 20px comfortable and 14px compact. The spacing scale does not vary with density, palette or mode.

**The breakpoints** are where the shell already changes: `sm` 600px, `md` 850px, `lg` 1150px, `xl` 1500px. They cannot be custom properties, because a custom property is not usable inside a media query. Libraries compile against them from the generated exports.

**The shell** is a 1536px ceiling with gutters that step down at those breakpoints: 44px at `lg` and above, 26px between `sm` and `lg`, and 18px below `sm`. Inside it is a 920px reading column, which keeps a line of prose a comfortable length.

## The type scale

Prismata specifies a reading rhythm, Manrope at 16/25.6 (a leading of 1.6, D-41), and the scale is derived from it. Each step is a ratio of the reading size, so changing `typography.readingSize` changes all six steps and no step is a literal.

| Step | Ratio | Size | Leading | Tracking |
|---|---|---|---|---|
| `display` | 2 | 32px | 1.1 | −0.055em |
| `title` | 1.5 | 24px | 1.2 | −0.04em |
| `heading` | 1.25 | 20px | 1.3 | −0.03em |
| `subheading` | 1.0625 | 17px | 1.45 | −0.01em |
| `body` | 1 | 16px | 1.6 | 0 |
| `caption` | 0.8125 | 13px | 1.45 | 0 |

The scale is modest, because Prismata's hierarchy is carried by weight and material as much as by size, and a dramatic scale competes with both.

Leading tightens as size grows, because large text needs proportionally less leading to read as a block rather than as a list of lines. Tracking tightens with it, because default tracking reads loose at display sizes.

The steps reach CSS as `--pr-text-<step>-size`, `-leading` and `-tracking`. Density tightens leading and never the size. Shrinking text at higher density trades legibility for space, so density tightens spacing and never changes a 44px target or a reading size.

**The level and the step are chosen separately.** A heading's level is its position in the document outline; its step is a design decision. A component where `level={2}` also means "medium" forces a choice between a correct outline and a correct appearance, and products reliably choose appearance.

## Scrolling

A scrollbar belongs to the material it scrolls. Frost and Resin each have one, and the hierarchy decides which one a surface takes. A scroller with no material of its own, `.pr-scroll` alone or the scroll area, takes the scrollbar the baseline draws: the palette's muted ink, the thumb at 60% on a track at 16%. Every scrollbar is one 6px bar with round ends (`--pr-scrollbar-width`), the thumb filling the track across.

| Class | Material | Thumb | Use it on |
|---|---|---|---|
| `.pr-scroll-frost` | Frost | palette ink at 55% | Panels, side navigation, long reading surfaces, and dialogs. Frost is the intermediate surface, so its scrollbar belongs to the panel the way the panel's own text does. |
| `.pr-scroll-resin` | Resin | palette primary at 80% | Floating control planes, menus, popovers, and compact or horizontal scrollers such as `.pr-table-scroll`. Resin is the control plane, so a scrollbar there is tinted like a control. |
| `.pr-scroll-area` | none | palette muted at 60%, on a track at 16% | A bounded region that draws its own scrollbar as real elements, 8px in from the viewport's side and from both ends (`--pr-scroll-area-inset`), so it is the baseline's bar on every engine. `@prismata/core/core/scroll-area` sizes, places and drags the thumb and marks the region `data-scroll-area` (`at-start`, `scrolling`, `at-end`). Without script the viewport keeps a native scrollbar in the same inks. |

`.pr-scroll` carries the behaviour both build on, and can be applied on its own to any scroll container:

- It never traps the page. `overscroll-behavior: contain` holds a scroll inside the element it is set on, and a browser honours it even on an axis the element has nothing to scroll in. A table that only scrolls sideways, or a side panel short enough to fit, would then swallow every vertical swipe and wheel turn that starts over it. So containment follows where a surface sits, not whether it scrolls. A scroller in the page's flow chains to the page. A horizontal-only scroller (`.pr-table-scroll`, `.pr-scroll-x`) contains the inline axis alone. A dialog contains both axes, because the page behind a modal surface must not move. Add `.pr-scroll-contain` to any other surface that floats over the page, such as a menu or a drawer.
- `scrollbar-gutter: stable` keeps content from shifting when a vertical scrollbar appears. It is not applied to horizontal-only scrollers, where the gutter would reserve space for a scrollbar that never appears. A dialog takes `stable both-edges` so centred content stays centred.
- `touch-action: pan-x pan-y` leaves the browser's own gesture handling in place, so momentum and rubber-banding still feel native.

A horizontal scroller needs one more declaration. Setting `overflow-x: auto` makes `overflow-y` compute to `auto` as well, so a gutter is reserved for a vertical scrollbar that can never appear, and 12px is lost at the inline edge.

**Add `.pr-scroll-x` to say a scroller is horizontal-only.** CSS cannot work it out, so it has to be declared:

```html
<div class="pr-scroll-resin pr-scroll-x">…</div>
```

It clips the block axis and releases the gutter, which is the same treatment `.pr-table-scroll` gets by being excluded from the gutter rule. `verify-scroll` fails any container that scrolls across but not down while still holding a gutter, so a missing `.pr-scroll-x` is caught.

Both thumbs clear 3:1 against the surface in all eight palettes and both modes; the token gate asserts it. On `surfaceAlt` the Resin thumb measures 2.95 to 2.96 in light Harbor, Ion and Fog, as the Sketch baseline draws it. Under reduced transparency and forced colors the thumb goes solid and takes the system or outline colour.

### Edge fades

A scroll area fades its content where there is more beyond the edge. The fade is 24px, on the scrolling axis, at whichever ends have content past them. A fade says "there is more this way" on a touch device, where the scrollbar is an overlay that appears only once you are scrolling.

The fade is a mask, not a painted overlay. An overlay would have to paint the surrounding material, and a colour approximating a translucent material over an unknown backdrop is wrong at every edge except the one it was sampled at. A mask lets the real material show through.

Set `data-pr-scroll` to `start`, `end` or `both`, which says which edges have content beyond them, together with `data-pr-scroll-axis` of `x` or `y`. `start` means the container is *at* its start, so only the far edge fades. Without the attribute nothing fades, so a container with no runtime driving it is unmasked rather than permanently faded at both ends. Start and end are logical: the horizontal gradient turns around in right-to-left.

A mask fades the whole element, its own fill and border included, so the fade belongs on the element that scrolls. A material surface that also scrolls puts its material on a wrapper. Otherwise the panel fades along with the content it holds.

The same token is the container's `scroll-padding`, which keeps the fade accessible. Browsers respect scroll padding when they scroll a newly focused element into view, so a focus ring never comes to rest underneath the fade. Prismata does not blur focus, and a faded focus ring would be the same defect. Forced colors removes the fade entirely.

A native scrollbar cannot carry the material itself: `backdrop-filter` has no effect on one, and the standard properties expose only two colours and a coarse width. A surface that needs the material in full uses the **scroll area** component, which draws its thumb as a real element.

## Acceptance

Compare against the Sketch baseline's reference pictures (`baseline/exports/`), not against earlier browser captures. Inspect light/dark, every palette, strongest atmosphere, both Frost tint extremes, reduced effects, narrow layouts, long labels, text zoom, keyboard focus and relevant backdrop extremes. The material comparison board places all samples over the same saturated motif so differences remain visible. Compare silhouettes and depth relationships as well as pixel similarity.

## Resin with Haze: interactive and compact surfaces

Resin is the primary background for buttons and all interaction surfaces. Its body stays at 20% fill with the existing blur, saturation, illuminated rim and elevation. When contrast requires protection, put an 80% Haze reading fill inside that shell, with the existing 1.95px feather and an 8px visible Resin perimeter, exported as `--pr-haze-inset`. The inset is exported as a token, like the fill and its feather, so that no library retypes the number. Without the inset a library can carry every other Haze token and still paint no fill at all. Keep text sufficiently inset from the feather. The adjustable preview always uses this protected construction.

This same composition is required for small information displays that sit on content: labels, tags, badges and keyboard caps. Transient overlays (tooltips, toasts, menus, dropdowns, flyouts and popovers) are **Frost** (R15e). They open over content, so they are intermediate panels rather than compact controls, and their reading content sits on Haze inside them. The composition does not replace the structural Plastic → Frost → Resin hierarchy or turn every large component into Resin. Stone remains a named material with its own standalone specifications; compact UI labels choose Resin/Haze instead of an isolated Stone slab.

Optical highlights remain below the Haze reading fill, including during animation. They can cross the exposed Resin perimeter without bleaching the protected label background. Contrast models check this actual ordering across all eight palettes, both modes and RGB-corner backdrops.

### Interaction surface geometry

Use a broad, luminous Resin rim with an 8px inset reading fill and diffuse paired shadows. Avoid thin dark perimeter strokes on ordinary action buttons; native text-entry fields retain a functional boundary and every control retains a visible keyboard focus ring. Standalone actions use generous padding and full pill geometry.

Toolbars, segmented controls and tab groups share one Resin/Haze surface. Their inactive actions have no separate bevel, backdrop filter or raised outline. Only the selected action gains a raised, strongly colored indicator, plus a non-color selection cue. Temporary menus follow the same shared-surface principle. The material motion suite is unchanged by this visual refinement.


## Material definition on small and nested surfaces

A small Resin control over a Haze reading well can lose the color and depth visible in the larger material studies. Keep the 20% Resin body and 80% inset Haze fill. Supply restrained contextual light under the Haze rather than increasing body opacity or painting the label. The control optical layer mixes glow at 12.6% and decorative color at 8.4% in light mode; dark mode uses 9.8% and 7% (a 30% reduction from the previous rim color opacity). On buttons and action links, inset the chromatic paint by 2px and feather that paint by 2px beneath Haze, so the color blends inward into the content fill. Keep the outer optical contour and all text crisp. Palette specimen colors and selection marks are not blurred. These values are local gradient maxima and leave the global atmosphere and material opacity unchanged. Do not increase saturation to compensate for every additional nested surface. The approved material studies remain the visual authority.

Use a luminous outer contour and soft paired shadows instead of a dark hairline around every control. Text fields have a circular Resin/Haze field-state badge within the Resin surround; keyboard focus still adds a full, clearly visible ring. Checkboxes and radios use contained selection marks, switches retain a contrast-bearing thumb, and sliders use a value-driven track and marked glass thumb. Keep labels and native semantics. Status badges use their semantic symbol and words, with the tested semantic ink/surface pair behind the symbol, rather than a colored perimeter stroke. Selection, errors and focus must remain distinguishable without color.

When adapting controls to different sizes, preserve enough exposed Resin to show the rim and enough protected Haze to keep text crisp. Do not blur the element or its foreground. Opaque, reduced-transparency and forced-color modes remain functional alternatives. Validate actual composed controls in both modes and at narrow widths. An isolated material swatch does not establish component fidelity.

## Light

Every material has an optical behaviour, and the behaviour follows from what the material
physically is. Each behaviour in this table is a rule.

| Material | What it does with light | Why |
| --- | --- | --- |
| **Plastic** | **Emits.** Carries its palette's glow over the atmosphere tint, drifting slowly. | Plastic is opaque, and an opaque material cannot bend light, so the foundation does not refract. |
| **Frost** | **Refracts broadly.** A slow, low-amplitude wander of colour temperature across the surface. | At 40px of diffusion nothing sharp survives. Light through frosted glass carries colour and loses shape, so Frost's refraction is chromatic and formless. |
| **Resin** | **Refracts sharply.** Dispersion concentrated at the rim, with the specular band tracking interaction. | At 6px, detail survives. Resin is the front layer and the one the user is closest to, so its optics are the most defined of the three. |
| **Haze** | **Breathes.** Its boundary travels outward and inward. | Haze is defined by its feathered edge, so the edge is what moves. A fill that pulses in opacity leaves the edge where it is and makes it fainter. |
| **Stone** | **Breathes, more tightly.** The same boundary motion at a shorter period. | Stone is a label backing, so its edge is smaller and closer to text. It moves less far and settles sooner. |
| **Overlay (Mirage family)** | **Flows.** A slow current while a dialog is open. | An overlay is the one surface with nothing above it competing for attention. |

Resin and Frost differ in kind as well as in amount. Turning Resin's dispersion down
produces weak Resin and does not produce Frost. The diffusion radius decides which is
correct.

### Light reaches the shadow

The light a material refracts is the light that reaches the surface beneath it, so a
Prismata shadow is not neutral grey. The active palette's companion mixes into the shadow
ink at 34% in light mode and 40% in dark.

**The mix is on the colour only.** Each shadow layer keeps its authored alpha exactly,
because a tinted shadow must not also become heavier. Prism's content shadow moves from
`rgba(39,24,68,.15)` to `rgba(107,40,112,.15)`: the alpha is the same and the colour is
tinted.

### Motion at rest

**Deferred.** This subsection describes the ambient tier that Prismata 2.0 specified, built
and measured, and then withdrew at Meridian's direction (R22; §8 of the library contract).
It is kept as the record of what will return and is not a rule in force. **Nothing in 2.x
moves at rest.** The optical behaviours in the table above run only for the duration of a
motion a person started. Plastic's glow is a material property and stays. Its drift was
ambient and is withdrawn.

What was specified, for when it returns: these behaviours are the material's rest state. A
Prismata surface shows them before anyone touches it, and interaction adds energy to an
effect that is already running: the rest rate, faster on hover, faster still on press, then
decaying back.

The single exception is text entry. Motion competes with the task in a field that is being
typed into, so ambient motion pauses there and nowhere else.

Three rules bound the ambient tier. It runs on the rim and the fill and never on a surface
being read, for the same reason that Resin lenses at its edge and does not ripple through
its middle. It is the first thing `prefers-reduced-motion` removes, and it is removed
entirely. It is an enhancement on top of a complete floor: with the shader layer
unavailable and ambient disabled, every page renders exactly its reference baseline, and
gate G8 proves it.


## Resin never contains Resin

**A Resin plane may not contain another Resin plane.** Because a panel paints its glass on `::before` beside its content rather than around it, controls inside a Resin panel keep their own glass (P-35 A). A nested Resin *plane* inside a Resin surface still loses its backdrop filter; when a content area or label has to sit on top of a Resin surface, that upper layer becomes a Haze content fill or Stone label backing.

### Why

Resin is a backdrop filter: it samples what is behind it, blurs at 6px and saturates to
165%. Because a panel paints that filter on `::before` beside its children, a standalone control reads the real scene behind the panel instead of resampling the panel. A second Resin *plane* nested inside the first still competes as a stacked plane; the upper plane gives up its backdrop filter, and content areas use Haze.

### The fix is always the upper layer

| Situation | Wrong | Right |
| --- | --- | --- |
| A label on a Resin dock | Give the label its own Resin chip | Give it a Haze content fill, or Stone if the backdrop is unknown |
| A Resin plane inside a Resin bar | Nested `.pr-resin` plane keeping its backdrop filter | Strip the nested plane's backdrop filter, or use Haze/Stone |
| A content area in a Resin panel | Nested `.pr-resin` | `.pr-haze` recessed into the frame |

Never weaken the outer Resin to make a nested one legible. Resin's parameters are fixed
at 6px blur, 165% saturation and a 20% fill, and they do not change to accommodate a
composition that should not exist.

### How it is enforced

The rule is enforced in CSS, which corrects a nested Resin plane where it occurs while leaving controls on Resin with their own glass:

```css
/* Controls keep their own glass on Resin (P-35 A), because the panel's glass
   sits on ::before beside them. Only a Resin plane inside another Resin plane
   gives up its backdrop filter. */
:is(.pr-resin,.pr-glass,.pr-resin-haze,.pr-dock,.pr-table-scroll) :is(.pr-resin,.pr-glass,.pr-dock,.pr-table-scroll)::before{
  -webkit-backdrop-filter:none;
  backdrop-filter:none;
}
```

It is also checked. `npm run audit:materials` loads every page in the site, reads the
*computed* backdrop filter of every element and `::before` layer, classifies each surface by its blur radius
against the live `--pr-resin-blur` and `--pr-frost-blur` tokens, and fails on any Resin plane
nested inside a Resin plane (controls inside a Resin panel are allowed). The audit classifies by radius and not by "has a backdrop filter",
because Resin inside Frost is the intended hierarchy and must not be flagged.

This page has no live counter-example. A rendered Resin-on-Resin specimen would break the
rule on the page that specifies it, and the audit, which reads these pages like any other,
would fail the build. The failure is described in words, and only the correct composition
is rendered.

### The correct composition, live

Haze is the readable fill inside a translucent frame. It is recessed, because a raised
fill that floats above its own frame reads as a separate object and no longer as the
frame's content:

<div id="haze-in-resin-demo" class="pr-resin" style="padding:18px;max-width:420px" markdown="1">
<div class="pr-haze" style="padding:14px 16px;border-radius:14px" markdown="1">
This paragraph sits on a Haze content fill inside a Resin frame. The fill is 80% opaque
with a 1.95px feather, and it is recessed into the frame with an inset shadow.
</div>
</div>

The recess is a single pair of inset shadows: a dark inner top edge and a light inner
bottom edge. Neumorphic surfaces express recession this way under a consistent light
source. Prismata's light source is above, so the shadow is at the top and the highlight at
the bottom. Inverting that pair makes a surface read as raised:

```css
:is(.pr-resin,.pr-glass,.pr-resin-haze) :is(.pr-haze,.pr-surface,.pr-well,.pr-content-fill){
  box-shadow:inset 0 1px 2px rgba(39,24,68,.15),  /* light source is above */
             inset 0 -1px 0 var(--pr-rim);
}
```

Prismata takes the recession model from neumorphism and rejects its palette. Neumorphism
tints the surface, the highlight and the shadow from one near-identical hue, so nothing
has enough contrast to be found or read. Prismata keeps the neumorphic geometry and its own
contrast: the fill is 80% opaque, and the text on it is checked against the same ratios as
text anywhere else.

### Feathering never touches content

Haze's 1.95px feather applies to an isolated paint layer only. Text, icons, hit areas and
focus rings stay crisp, because a feathered glyph is blurred and is not legible. The
feather softens the edge of the fill against the frame behind it and does nothing else.

## Media and text compositions

The media and text recipes of 2.4.0 compose the materials above and add none. The [components chapter](components.html#media-and-text) has each recipe's values and a specimen.

- **The media stage is a frame, not a material.** It clips the picture to the content radius and letterboxes it in `--pr-surface-alt`, so it follows the palette and mode.
- **The transport is a Resin plane over the picture.** Its panel paints glass on `::before` beside its controls, so controls keep their own glass (P-35 A); nested Resin planes still drop theirs. Its time readouts are labels read through a 20% fill over moving pictures, so each sits on its own Haze pill.
- **A caption cue is Stone,** which exists for a label over an unknown or moving backdrop. The cue keeps its crisp text over a feathered backing and sits above the transport, never under it.
- **The audio card is Haze.** With no picture, the player is a reading surface holding a title and the transport.
- **The selection toolbar is Frost,** because every transient overlay is (R15e). It takes a pill silhouette because it holds a row of controls, not a paragraph.
- **The editor is the field shell:** a Resin surround with the Haze well the document is written on. Prose has no material of its own and reads on whatever surface holds it.

Under reduced transparency and in opaque mode the caption's backing becomes the opaque surface; under forced colours the cue, the readouts and the stage take system colours with a CanvasText border.

## See it working

The [Playground](../playground.html#foundations) renders the full hierarchy live, with
atmosphere, Frost tint, elevation and content radius adjustable. The
[supporting materials section](../playground.html#supporting-materials) shows Haze, Stone
and the Mirage family of overlays in the compositions each is intended for.
