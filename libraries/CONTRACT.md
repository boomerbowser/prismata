# Prismata platform library contract

This contract states what it means for a library to be "a Prismata library". It sets five requirements, so that five libraries do not drift into five design systems that share a colour.

Prismata is the base. A library implements Prismata for a platform; it does not fork the token or material definitions.

## 1. Consume generated tokens. Never redeclare a value.

The source is the baseline's record, `baseline/record/` in core's repository. Core's build writes every value from it, and core publishes one package per platform, all at one version. A library takes core from the package for its own platform and from no other (Meridian, 27 December 2026):

| Platform | Core's package | Where it is built |
|---|---|---|
| Web (TypeScript, JavaScript, CSS) | `@prismata/core` on npm | `packages/npm/` |
| Swift | `PrismataCore`, a Swift package | `packages/swift/` |
| Rust | `prismata-core` on crates.io | `packages/cargo/` |
| Kotlin | `io.github.boomerbowser:prismata-core`, built and tested in core. Until it is on Maven Central, a Kotlin library includes it from core's repository at a release tag (Gradle `includeBuild`), never the npm package's `.kt` files | `packages/kotlin/` |

A library that is not a web library does not download, pin or unpack `@prismata/core`. If a value it needs is missing from its platform's package, that is a defect in core: report it, and do not read it from another package. `packages/npm/tokens/prismata.tokens.json`, a W3C DTCG file, is the web package's form of the record, and the place core's other generators read the record's values from inside this repository. It is not a source a native library reads.

In each package the values are typed, with their units: `PrismataCore` for Swift, `prismata_core::generated` for Rust (written by `tools/build-cargo.mjs`, and held to the record by `tests/cargo-package.test.mjs`), and `exports/prismata-typed.ts` (`@prismata/core/typed`) for TypeScript. The npm package also carries each value as a CSS string for TypeScript, Swift and Kotlin in `exports/`. `exports/prismata-tokens.rs` and `exports/prismata-icons.rs` stay in the npm package until its next major version and are not what a Rust library reads. A hard-coded `#7C4FD8`, `40px` or `1.95px` anywhere in a library is a defect, because it is a value that can no longer be changed centrally.

Derived values (elevation-scaled shadows, rgba composites, scaled motion durations) are computed, not stored. Reuse the resolver's arithmetic rather than reimplementing it, because two implementations of the same formula will diverge.

## 2. Implement all six materials with platform-appropriate techniques.

The five core materials are Plastic → Frost → Resin, plus Haze and Stone, with five overlay options in the Mirage family. The specification is the Sketch baseline and its record (`baseline/record/`): their qualities and their values, which every platform reproduces, the web's CSS among them (B-3, B-10). Opacity, diffusion, colour transmission, perimeter definition, feathering, elevation and foreground clarity are what is measured. A platform reaches them with its own technique, and records that technique in its register (`platforms/<platform>.json`, B-9): Prismata's own rendering by default, a native material only where a ruling allows it, with its evidence and the OS it was reviewed for.

What must survive on every platform: the material order, visibly distinct material behaviour, contextual colour, optical rims, elevation, feathered Haze and Stone paint, and crisp foregrounds. Text, icons, hit areas and focus rings are never blurred.

### The materials as data: `surface-recipes.json`

A library that cannot wear a CSS selector reads each surface's recipe from `packages/npm/tokens/surface-recipes.json`, exported as `@prismata/core/surface-recipes`. It is generated from `prismata.css` and `surfaces.json` on every build: it is the web's register entry for each surface, written in the stylesheet's terms, and the record (`baseline/record/values.json`, the token files) is what a native library reads first. There is one record per surface in `surfaces.json`, in the same order. Every value is written as the stylesheet writes it: a token reference (`var(--pr-resin-fill)`), a literal (`999px`) or an expression (`calc(var(--pr-radius) + 6px)`). Resolve the tokens from your platform's export (`exports/prismata-tokens.swift`, `.kt` or `.ts`), never from the values quoted below, which are the Prism light defaults for illustration.

**The fields a platform draws.** `fill` is the element's own background. `blur` and `saturation` are the arguments of its backdrop filter; when the filter has more functions than those two (such as `glassBrightness`), the whole of it is in `extras` under `backdrop-filter`. `rim` is the border, `shadow` the elevation, `radius` the corner and `padding` the inset. `haze` is a feathered paint layer behind the content: draw `haze.fill` on its own layer, inset by `haze.inset` and blurred by `haze.feather`, and keep text, icons and focus crisp above it. `layers` lists every other painted layer (the Resin sheen, for example). A record with `alternatives` has one recipe per element, for a selector the stylesheet paints differently by element (the checkbox and the radio).

**The four fallbacks a platform must honour.** Each lists only what changes:

| Branch | When | What a platform does |
|---|---|---|
| `opaque` | The product turned diffusion off (`effects: opaque`) | Apply it whenever the product's own setting says so |
| `reducedTransparency` | The person asked the operating system for less transparency | Apply it whenever the platform reports that preference |
| `forcedColors` | A high-contrast or forced-colour mode is on | Draw system colours, drop shadows and blur; never keep a backdrop blur |
| `noBackdropFilter` | The renderer cannot blur what is behind it | Use the opaque fill the branch names rather than an unblurred translucent one |

**What not to copy.** `shadowed` lists a fallback declaration the cascade overrides, so it never renders; do not reproduce it. `missing` names a material the surface claims that this selector does not paint, and `why` says where it comes from instead: a part of a larger surface, or a value taken from what it is worn on. Draw what `why` says, not a guess. Every gap has a reason, or the contract tests fail.

**Variants (3.1).** `variants.atmosphere` and `variants.fidelity` hold what an atmosphere style (`data-prismata-atmosphere`) or a fidelity tier (`data-prismata-fidelity`) changes on the surface, in the shape of a fallback branch; a null entry changes nothing. Apply a variant over the base recipe, and its own `conditions` over that. The top-level `fidelity` record says what each tier needs from the platform. `lite` needs the Plastic ground's size and the surface's offset within it (`--pr-lite-w`, `-h`, `-x`, `-y`), measured when layout changes, never per frame. `full` needs the edge lens, built from `fidelity.full.lens` in the platform's own shader once the library is built; until then, render `full` as baseline plus the specular highlight. Accessibility settings always resolve to baseline (`materials.md`, "Fidelity tiers").

**One worked example per material.**

- **Plastic** (`plastic`). `fill: var(--pr-canvas)` and nothing else: no blur, rim, shadow or radius. It is the opaque foundation of a view, `#f9f6fe` in Prism light. Under `forcedColors` it becomes `Canvas` with `CanvasText`.
- **Frost** (`frost`). `fill: var(--pr-frost-fill)`, `blur: var(--pr-frost-blur)`, `saturation: var(--pr-frost-saturation)`, `rim: 1px solid var(--pr-rim)`, `shadow: var(--pr-shadow-panel)`, `radius: calc(var(--pr-radius) + 6px)`. A panel that blurs what is behind it: 45% white at 40px and 125% in Prism light, at 34px radius. `opaque`, `reducedTransparency` and `noBackdropFilter` all replace the fill with `var(--pr-surface)` and drop the blur.
- **Resin** (`resin`). The same fields as Frost with the Resin tokens: a 20% fill, 6px blur and 165% saturation, the float shadow, and `radius: 999px`, the pill. Its controls lose their own backdrop filter, because Resin never contains Resin.
- **Haze** (`haze`). `fill: transparent`, `radius: var(--pr-radius)`, and a `haze` layer: `fill: var(--pr-haze-fill)` (80% white), `feather: var(--pr-haze-feather)` (1.95px), inset `0`, radius inherited. Draw the fill on its own feathered layer behind the content. `opaque` and `reducedTransparency` make that layer `var(--pr-surface)` with no feather.
- **Stone** (`stone`). As Haze, with `var(--pr-stone-fill)` (55% light, 60% dark) on the feathered layer. It sets no radius, and `why` says so: Stone backs a label and takes the radius of what it backs.
- **Overlays** (`mirage` surface, Mirage family). Five options selected by `data-prismata-overlay`: `glimmer` (default: Resin over half of `--pr-mirage-fill`), `reverie` (Frost grain + `frost-fill`), `oasis` (`haze-fill` at 85%), `aura` (`stone-fill`), and `sky` (Plastic atmosphere over `canvas` at 0.88). Frost panels (`dialog.pr-frost`, `.pr-mirage:has(> .pr-frost)`) fall back from `reverie` to `glimmer`. Under `opaque` and `reducedTransparency`, each resolves to its `--pr-overlay-<name>-accessible` paint (`0.88` over `canvas`, Sky unchanged); `noBackdropFilter` and `lite` switch Glimmer and Reverie to their accessible paints; `forcedColors` paints `Canvas` at `0.88`.

The compositions (`control`, `field`, `dock`, `table` and the rest) are these materials combined, and their records read the same way: the Resin shell's fields on the element, the Haze pad on its `haze` layer.

### Upstream means into the baseline first (R-28, B-10)

What a library writes by hand is upstreamed, as R-28 requires, but into the Sketch baseline first: drawn and approved there, then carried into the record, then into every library. A difference a library keeps is published as a named variant, drawn too. "Present in one library, expected in the others" holds unless a platform's register says otherwise, with a ruling.

## 3. Implement the full catalogue.

`parity.json` lists every component Prismata specifies, with per-platform status. A component present in one library is expected in the others, with the same states, semantics and token bindings. Parity is measured against Mantine, Ant Design and MUI, and against each platform's own system, Apple's HIG, Material 3 and Fluent (B-11), named per component in the catalogue so the claim is checkable. A component's availability on a platform is `prismata` unless that platform's register, `platforms/<platform>.json`, rules otherwise (B-8: `native-styled`, `native-substitute`, `platform-only` or `not-applicable`), each with its ruling, evidence and the OS it was reviewed for.

Prismata specifies appearance. Products bring their own accessible primitives: focus management, menu keyboard behaviour, date arithmetic, rich-text engines. Do not rebuild complex behaviour to obtain a surface style. Wrap a maintained primitive and style it.

**Measure before assigning.** A surface or a motion enters a catalogue entry only after a component wearing it has been measured against the baseline (B-10: "measure against the baseline", where 3.x said "in a browser"): the drawn or computed values, not the class names or the prose. The `tools/extend-catalogue-*.cjs` script that makes the assignment cites the measurement beside it: which component, where it was rendered, and what was read. An entry's prose may specify a material before any component wears it. Until one has been measured, the entry keeps the surface it has, and `tools/build-catalogue.cjs` lists it as awaiting a measurement, with the task that closes it. That list fails the build once an entry no longer needs it.

## 4. Preserve the behavioural contracts.

- **Focus** is a crisp 2px core at 3px offset inside a four-layer feathered halo. It is never delayed, never blurred and never replaced by a state badge.
- **Selection** is label weight. A check mark means validated or informational and never marks a selected, pressed or focused control, with one exception the baseline draws: in an option list (select, combobox, autocomplete, multi select), the selected option carries a check at its end beside its weight.
- **Geometry**: action controls are pills, independent of the content radius. Card-shaped buttons keep the content radius.
- **Motion** follows the documented timings, easings and travel limits, with a hard five-second ceiling. Interactions, data and focus respond immediately even mid-transition.
- **Reduced motion** removes spatial change and keeps state feedback. **Reduced transparency** and **forced colours** remove diffusion while preserving shapes, readable pairs and hierarchy.
- **Status colours** are independent of brand palettes and are never redefined by them. Meaning is carried by words; symbol and colour reinforce.

### The states as data: `states.json`

`@prismata/core/states` carries the ten state families, the family of each of the 1,067
catalogue states, the neutral recipes (`control.states`, `selectedTint`, `darkProposals`,
`skeleton`, `progressBar`) and, for every palette and mode, the resolved layers at the
default elevation (P-38 A). A library either resolves the recipes for its own elevation
setting, scaling outer layers and keeping inner ones, or draws the resolved layers. Either
way it draws a state on the material, as the Sketch baseline does: the face across the
whole shell on hover, the pad squeezed by 1pt when pressed, the selected tint under the
label, a held control that never reads as disabled, the R-44 dark refinements, the 25pt
loading slot, and one skeleton band across the group. A library asks `stateFamilyFor` (or
reads the map) instead of keeping its own table.

The pointer states of HP-1 (Meridian, 28 December 2026) are in the same data. The component
model names the part each new `hover` or `pressed` state bends (`states.<state>.parts`), and
the resolved values give a hovered primary or secondary pad (`hover.pads`) and a finished
checkout step's ink (`stepDoneInk`) for every palette and mode: 4% darker in light mode, the role
itself in dark. A rail's hovered or pressed entry sits `pointerStates.rail.inset` inside its
row and is never a second raised pill.

## 5. Ship your own evidence.

Prismata's verification covers the design-system package: token contrast, static integrity, motion contracts, the record's values, and conformance against the Sketch baseline's reference pictures (`baseline/exports/`). It says nothing about a library built on it.

Each library ships its own accessibility and visual-regression evidence, covering every component across the eight palettes, both modes, both densities, full and reduced effects, and both text directions. Native clients require real device review; an HTML specimen is not evidence about a native renderer.

Record intentional platform compromises with actual device captures and review them. Never resolve a rendering or performance problem by silently substituting flat styling: reduce costly effects on supporting surfaces first, keeping palette, silhouette, contour, readable text and depth hierarchy.

## 6. Honour the motion physics, not the keyframes.

Prismata's motion is specified as a damped harmonic oscillator. Every recipe in
`packages/npm/tokens/motion-recipes.json` carries a `spring` block with
`stiffness`, `damping` and `mass`, plus a `platform` block that pre-computes the
parameterisation each platform exposes. Use it and do not re-derive it. Two
libraries that derive the same spring slightly differently have drifted, and
this contract exists to prevent that drift.

| Platform | API | Source of values |
|---|---|---|
| Web | Motion / GSAP spring, or `linear()` sampled from the core | `spring.stiffness`, `spring.damping`, `spring.mass` |
| Apple | `.spring(response:dampingFraction:)` | `spring.platform.swiftUI` |
| Android | `spring(dampingRatio:stiffness:)` | `spring.platform.compose` |
| Rust, on every system it targets | The library integrates the oscillator itself, as the web does, and maps onto no platform spring API | `spring.stiffness`, `spring.damping`, `spring.mass` |

Three rules apply to it.

**Duration remains the authority.** Each spring is fitted to a reviewed
duration, and `tools/validate-motion.cjs` asserts the derived settling time
still matches within 15%. If you change one, change both.

**Damping expresses the material claim.** It is chosen by `signature`, not per
component: `inertia` overshoots about 12% because momentum is what it asserts,
and `feather` overshoots 0.1% because a soft edge that bounces is wrong. A
library that flattens every spring to one house curve has discarded the
signature system.

**Deformations conserve volume.** Every `scale(sx, sy)` satisfies `sx·sy = 1`.
A shape that loses area while deforming reads as rubber being crushed rather
than liquid moving. That defect was corrected in 2.0 across seventeen keyframes.
If your platform expresses deformation differently, preserve the invariant in
whatever syntax the platform uses.

### The material in motion (NM-2) and the timing rules

A library plays a recipe's `tracks` beside its keyframes: the face bending towards its
convex or dipped state, an arrival climbing the elevation levels to where it rests, the tint
and the groove. `presets.materialFrames` computes the shadow at each keyframe from the
resolved lists, so a library either calls it or reproduces it from the same data. Its own
recipes meet `motion.timingRules` (T-1 to T-5), and it checks them as core does.

## 7. Treat the optical layer as an enhancement.

`packages/npm/assets/shaders/manifest.json` is the portable artefact, and the
GLSL files are one implementation of it. Honour the uniform contract rather
than the GLSL source.

| Platform | Shading language | Notes |
|---|---|---|
| Web | GLSL ES 3.00 on WebGL2 | As authored |
| Apple | Metal Shading Language | Uniforms become one constant buffer, declared order preserved |
| Android | AGSL via `RuntimeShader` | GLSL-derived; bodies transfer with signature changes only |
| Rust, on every system it targets | WGSL on wgpu | Uniforms become one uniform buffer, declared order preserved |

Non-negotiable properties:

- **Never required.** Every material must render completely with no shader at
  all. Each entry declares a `degradesTo`. A platform that cannot meet the
  contract degrades as declared rather than approximating it differently,
  because a divergent approximation damages parity more than a declared absence
  does.
- **During a motion, and never at rest.** Shaders paint while a motion a person
  started is in flight, and on no surface that is doing nothing. The rule admits
  no ambient rest state, because ambient motion is withdrawn (§8). A reference
  frame photographs a surface at rest, and it is deterministic only because
  nothing paints there.
- **Never above content.** The optical layer belongs between a material's
  background and its content. On the web this is a negative `z-index` inside an
  isolated stacking context. Verified text contrast is never traded for an
  effect, and it is verified by comparing the label's own pixels with the layer
  on and off.
- **Never a new colour.** Shaders take their tint from the resolved palette. An
  optical layer may redistribute light; it may not introduce colour the token
  set did not sanction.
- **Off when the user has asked for less.** Reduced motion, reduced transparency
  and forced colours each disable the layer outright.


## 8. Ambient motion is deferred.

Prismata ships no ambient motion, and a library must not invent any. Materials are
still at rest when nothing is happening to them. A surface that moves on its own is not
Prismata until a later version says how.

Ambient motion was specified, built and measured, and then withdrawn at Meridian's
direction. `proposals/crystal-2.0-requests.md` R17 through R21 carry the specification,
the measurements and the reasons. Nothing in this release depends on that work, and a
platform implementing Prismata has nothing to implement here.

Two findings from that work will apply again:

- **A rest state has two failure modes.** It can be too strong: a Resin lens pinned at
  full press deformation embossed every control. It can be too weak: the weak state
  measured 2 on a scale where the emboss measured 81, and was invisible to a person. Any
  future ambient tier needs a floor as well as a ceiling.
- **The cost is structural.** On the reference preview, ambient surfaces halved the
  frame rate, and the loss remained under every variable tested: canvas resolution,
  blend mode, nested backdrop-filters and shader complexity. The same shader on more
  surfaces in a standalone page cost nothing. The cause is not identified. Tuning does
  not remove the cost, and the cause should be understood before the tier returns.

Motion that a person starts is unaffected. So is §7: the optical layer still runs for the
duration of an interaction.



### Write `backdrop-filter` once

Write the unprefixed property and let the build add the alias. Never write
`-webkit-backdrop-filter` by hand beside it.

The pair does not survive a normal CSS pipeline. Autoprefixer emits the alias,
and a minifier that sees two declarations it believes are equivalent keeps one:
the prefixed one, because it comes first. Chromium does not implement the WebKit
alias, so the material loses its diffusion. Nothing reports an error: there is
no warning, no failed build and no missing file. Frost and Resin render as flat
translucent fills.

Prismata React shipped in that state from its first component until slice G, and
every screenshot taken in that period shows a Prismata without its materials.
This output was reproduced through the real pipeline:

```
/* written as a pair */        -> -webkit-backdrop-filter: blur(40px) saturate(125%)
/* written unprefixed only */  -> -webkit-backdrop-filter: …; backdrop-filter: …
```

Autoprefixer alone does not do this: running it over the same declaration keeps
both. The unprefixed declaration is lost when a minifier runs after autoprefixer.

Prismata's own `assets/prismata.css` writes the pair, because it ships as written
and dropping the alias would lose Safari. It writes the alias **first**, and a
contract check holds it to that. A consumer imports `@prismata/core/css`
through its own bundler, so the file is minified after all. lightningcss, which
Vite 8 minifies CSS with, reads the two as one property and keeps the last
declaration: written unprefixed first, only the alias survived, and Resin
rendered flat in Prismata React's built stories while its dev server, which does
not minify, showed it diffused (D-38). Alias first, lightningcss keeps the
unprefixed property and adds the alias back for targets that need it, and
esbuild keeps both. Order is the fix for a stylesheet that must ship the pair;
a stylesheet that goes through a build should still write the property once.

### What not to load

`@prismata/core/css` and `@prismata/core/theme` are for everyone: the reset, the
materials, the scroll contract, and the resolved token values.

**`assets/controls.css` is the preview site's own control layer, and it is not
exported.** `@prismata/core/controls` no longer resolves, and the preview loads
the file by relative path. Removing the export replaces a prohibition on loading
the file, which was obeyed until it was broken, so a library has no rule to obey
here.

The file is dangerous to a library because it styles bare elements.
`:is(button, a.pr-button)` gives every button in the document a Resin
background, a feathered `::before` and a 48px minimum height, and bare
`input[type=checkbox]`, `[type=radio]`, `[type=range]` and `[type=file]` are
styled the same way. That is right for a page that writes
`<button class="pr-control">` and wrong underneath a library that ships its own
controls. Loading both puts two implementations of every control in conflict,
which is the drift §1 describes, with a stylesheet in place of a value.

Prismata React loaded it in its Storybook for one release. A 32px chip rendered
50px tall, and every story was validated against styles a consumer of that
package would never have had. The components were correct and the evidence for
them was not.

The file sits in `@layer prismata.component`, so unlayered CSS outranks it for any
property a consumer declares. That is not sufficient protection, because a
consumer does not write a `::before` to cancel a `::before` they do not know
about.

A library that wants the resolved values in CSS takes `@prismata/core/resolver`
and publishes them onto its own scope, which is what the provider does.

---

## 9. Scrolling is part of the system.

On a phone, a swipe inside a scrollable table that does not meet this contract chains
into the page underneath. Nothing on screen says the table is scrollable, because a
phone's scrollbar is an overlay that is not there until you are already scrolling.
Prismata owns both problems.

**Every scroll container owes four things:**

- `overscroll-behavior: contain`, so a swipe that reaches the end stays in the thing
  being swiped. Its absence does not show with a mouse, so the defect is not caught
  before it reaches a phone.
- A stable gutter where it scrolls vertically, so content does not jump when the
  scrollbar appears. `scrollbar-gutter` reserves the inline edge only, so on a
  horizontal-only scroller it reserves space for a scrollbar that never appears.
  A centred surface such as a dialog takes `stable both-edges`.
- A Prismata scrollbar rather than the operating system's.
- Content to scroll. A container styled as scrollable with nothing to scroll has its
  overflow set by mistake.

**There are two scrollbars, and the material hierarchy decides which one a surface
takes.** The Frost scrollbar, in the palette's ink, is for panels, side navigation,
reading surfaces and dialogs, because Frost is the intermediate surface and its
scrollbar belongs to the panel the way the panel's own text does. The Resin scrollbar,
in the palette's primary, is for control planes, menus, popovers and compact or
horizontal scrollers, because Resin is the floating control plane and a scrollbar there
is a control. A dialog takes the Frost one, because a dialog's reading surface (`.pr-dialog-reading`) is Haze inside a Resin frame over an overlay, not Resin controls.

**The thumb is ink, never the material's own surface colour.** A thumb painted in the
material's surface, which is the literal reading of "the scrollbar belongs to the
material", is white at 62% over a white Frost panel, contrast ratio 1.00. Both thumbs
clear 3:1 against the surface in all eight palettes and both modes.

**One mechanism per engine.** Where a platform offers both a standard scrollbar API and
an older vendor one, a library implements exactly one of them per engine. On the web,
Chromium 121 and later ignore every `::-webkit-scrollbar` pseudo-element on a container
whose `scrollbar-width` or `scrollbar-color` is non-`auto`, so writing both leaves the
vendor rules dead in the browser most people use and live in the one they do not. That
is the drift §1 describes.

**The edge fade says there is more.** A scroll area fades its content where there is
content beyond the edge, at `--pr-scroll-fade`, on the scrolling axis. It is a mask
rather than a painted overlay. An overlay would have to paint the surrounding material,
and a colour approximating a translucent material over an unknown backdrop is wrong at
every edge except the one it was sampled at. The same value is the container's scroll
padding, so a focus ring can never come to rest underneath the fade. Prismata does not
blur focus, and fading a focus ring is the same defect. A mask fades the element's own
fill and border too, so it belongs on the element that scrolls, and a material surface
that also scrolls puts its material on a wrapper.

**A scrollable region that holds nothing focusable must be a tab stop**, or its content
is unreachable by keyboard. One that already holds something focusable must not be,
because an unnecessary tab stop is an annoyance. A named one is a region; an unnamed one
is not, because a landmark without a name is noise in a screen reader's landmark list.

**Two limits on what a headless browser verifies.** Mobile emulation in a headless
browser uses overlay scrollbars, where a gutter is a no-op and no thumb is painted, so an
emulated phone verifies behaviour and not appearance. Headless Chromium paints no
scrollbar at all, so a reference frame cannot photograph one. The contrast gate guards
the appearance across every palette and mode, where a screenshot covers two of them.

## 10. Sizing is part of the system.

How a component takes width is Prismata's to decide, not a library's (Meridian, 22 December
2026). Each component in `tokens/components` names its `sizing`: one of six kinds, the rule for
what it does with less than its minimum, and its minimum and maximum by name, which resolve in
`prismata.json` `sizing` and in every token export. A library implements those rules with its
platform's own layout and adds none of its own. Where a rule needs a library's own mechanics, such
as a segmented control becoming a select, a More menu, or a table holding its first column, the
library builds that mechanism; the contract decides when it happens. The smallest screen is 320pt,
nothing scrolls sideways, and nothing is clipped: a component grows taller instead.

### How far apart, and how much room (RS-1)

The floors say how close two things may come. Five steps say how far apart they sit, by their
relationship (Meridian, 26 December 2026): `bound`, `item`, `group`, `section` and `region`, each the
gap floor times a plain number, in `prismata.json` `steps` per density and in every token export. A
library spaces a form, a card or a view with them and types no distance of its own.

- **A rearranged component keeps its step.** A component whose rule moves its parts (`stack`, `wrap`,
  `reflow`, `simplify`) names the step between them in its `sizing.between`. `relationship` on a
  stacking component means the step of the parts that stack: `group` for actions under their text,
  `item` for things of a kind, `bound` for a line that moves under what it belongs to.
  `tools/validate-components.cjs` fails a component that has such a rule and no step.
- **Room is measured on the container.** `prismata.json` `rooms` gives where a container has room for
  one, two and three columns (320, 624 and 976pt in both densities), with the margin and the step
  between blocks in each. A library measures the container it lays out in, never the window.
- **Spacing does not grow with text.** When text is enlarged the floors and the steps stay as they are
  (S-11). A component's minimum is counted with its text, so it takes its narrower arrangement sooner
  and grows taller. On the web the theme gives the steps in px for this reason.
- **A pin input shrinks.** Six digits in one row at comfortable density take the compact rim and gap
  before the boxes narrow (`below: shrink`).

The boards are in the baseline's `02 Guides`: Spacing by relationship, Room, Arrangements, More
arrangements and When text grows.

## 11. Offer sound and haptics, and never impose them.

Every library gives its platform optional access to Prismata's two sound libraries, `main` and `gentle`, and to its haptic patterns. The chapter is `packages/npm/docs/sound-and-haptics.md`; the data is `@prismata/core/sounds` and `@prismata/core/haptics`.

- **Optional means absent.** A product that does not ask for sound ships no audio code and no recording, and opens no audio device.
- **Both libraries, always.** A library that offers sound offers the gentle one too, and lets the person choose it over the product.
- **Every volume.** Overall, by material, by element, under a moving finger and by cue. A library that plays the recordings cannot offer the element volumes and says so in its guide.
- **The system wins.** The silent switch, Do Not Disturb, the interface-sounds setting and the touch-feedback setting are obeyed without exception.
- **Never the only sign.** Each cue accompanies a visible change and a change in the accessibility tree.

## 12. Components grow and shrink with their sub-elements.

A state that brings a sub-element, such as a loading ring, a success tick, a message or a row,
makes room for it, and gives the room back when the sub-element leaves (Meridian, 22 December
2026, c67pj). A component in `tokens/components` lists these in `grows`: the state, the
sub-element, the axis it grows on, the side it opens, its size and gap as paths into the record,
and the recipes that open and close the room. A library plays them as written. It never lays a
sub-element over the label, never jumps to the new size, and never leaves the room open after the
sub-element has gone. The button's loading ring is the drawn example: a 16pt ring and its 16pt gap
open on the leading side, so the button widens and stays centred.

A confirmation that leaves by itself carries `hold`: the milliseconds it stays once its opening
recipe has settled, before the closing recipe plays. "Copied" stays 2000 (Meridian, 25 December
2026). Where the label changes with the state, `label: "at-once"` says the word changes as the
movement begins, both ways, with no cross-fade, while the width eases. A library reads both and
types neither.

What the baseline has not drawn yet is listed in `baseline/record/growth.json`, including growth that comes from content changing rather than a state (a button gaining its icon, an open dialog gaining its message). A library does not
invent a growth for a state on that list. It reports the gap and waits for the drawing.

## 13. A recipe is never played without its material.

Prismata's movements bend their material as well as moving it: raised, dipped and held, frame by
frame (c66uh). A recipe's `tracks` carry that bend, and a library plays them together with the
keyframes, never the keyframes alone. A recipe that has no tracks yet is listed in
`baseline/record/growth.json` until the baseline draws it.

## 14. Every change flows from the baseline.

A change to Prismata is drawn in the Sketch baseline first, then carried into core where core needs
it, then into each component library where the library needs it: never the other way, and never
skipping a step (Meridian, 22 December 2026, c69db). A library that wants a new look, motion,
growth or sound proposes it to the baseline and waits for the drawing to be approved and published
by core. A library never ships a value, a movement or a behaviour that the baseline hasn't drawn,
even one that looks better, and a preview page is no exception.

## 15. On the web, the markup comes from core.

Every Prismata Web library builds its markup from `@prismata/core/web/map` and loads
`@prismata/core/web/layout.css` after `prismata.css` (Meridian, 22 December 2026, d106io). The map
gives the element each role becomes, the class each part wears, and the attributes each state sets.
Hover, press and focus are the browser's own; `data-prismata-state` holds a state for display. The
layout stylesheet holds each component's own arrangement under `pr-c-<id>`, a class `prismata.css`
never uses. A library adds no class or attribute of its own for these jobs. Where it needs one that
is missing, it asks core for it.

Each state in the map lists its attributes and, in `on`, the element each one goes on: `root`, a part's path (or several), or `trigger`, the control the library gives to open the component. `data-pr-state` always goes on the root. A library sets them there and nowhere else.

Every part with an `element` is an element of its own inside the part above it, or inside the root. Only `drawnBy: "root"` makes a part and the root one element.

## 16. Composite components answer the keyboard one way.

Where the WAI-ARIA patterns leave a composite component's keyboard behaviour open, Meridian has ruled it for every web library (23 December 2026). The rule is on the component in `tokens/components` as `keyboard`: `pattern` names the pattern to build and `says` gives the rule. A library doesn't choose another. Two rules in `tokens/components/index.json` hold for all of them:

- `disabledItems`: a disabled item inside a composite stays focusable and is announced as disabled.
- `follows` (every platform, 25 December 2026): a change that follows an input and has no timing of its own. The app bar loses a point of height for each point scrolled, from `at-rest` to `condensed` over `distance`, and grows back the same way; no recipe plays. With reduced motion it changes at once when the scroll passes the distance. The title steps down a size in step with the bar, over the same distance. Masonry is different: its tiles slide to their new places with the `reorder` recipe, listed in its `motion`. The recipe's frames are the settle; the travel is the tile's own, from the place it had to the place it has, measured, over the recipe's duration and with its spring (`spring.platform` gives each platform's form). On the web that is `layout()` with `reorder`. A tile that does not move plays nothing.
- `floating`: an open menu, popover or tooltip follows its trigger while any of the trigger is visible, and closes once the trigger has fully left the view.
