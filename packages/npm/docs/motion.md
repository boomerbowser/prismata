# Motion: material in movement

Prismata's motion makes its materials recognisable: Plastic levitates, Frost emerges toward the viewer, Resin flows and catches light, Haze and Stone carry moving feathered edges, and overlays wash across the scene. [Open the interactive motion studies](../motion.html).

## Timing and easing

Motion is long and deep enough to register (R-42, R-45): the four small interaction tokens run twice as long as 3.x's, and every recipe twice as long and twice as deep. Compositions and loops keep their length, and so does the modal departure; a travel that is a real distance (a drawer's width, a switch's track) does not change, only the depth around it. The preview's 1× setting uses the defaults below.

| Token | Default | Use |
|---|---|---|
| `--pr-press` | 240ms | Small button press feedback |
| `--pr-state` | 426.67ms | Simple state transitions |
| `--pr-spatial` | 586.67ms | Compact product transitions |
| `--pr-exit` | 320ms | Compact departures |
| `--pr-material` | 1000ms | Plastic, Frost, Haze and Stone choreography |
| `--pr-liquid` | 1400ms | Resin deformation and traveling light |
| `--pr-flow` | 1200ms | Overlay arrival, including dialog backdrop |
| `--pr-departure` | 650ms | Modal dismissal and overlay withdrawal |
| `--pr-ease-enter` | `cubic-bezier(0.22, 0.65, 0.22, 1)` | Progressive arrival, soft settling |
| `--pr-ease-settle` | `cubic-bezier(0.2, 0, 0.2, 1)` | Small control response |
| `--pr-ease-exit` | `cubic-bezier(0.4, 0, 0.6, 1)` | Smooth acceleration and departure |

Ordinary travel stays within 5px to 30px. 50px is the guideline for compact motion. Larger or longer spatial transitions may exceed it when the movement requires it: full-width sheets, view changes, measured reordering, gallery turns and large material compositions. Each authored exception records its purpose in `travelException`. Do not apply large composition motion to a small button.

Haze and Stone retain zero component translation for their material signatures: their feathered paint shifts and changes contour while text stays fixed. Optical light can travel across an entire surface without moving its content. Small controls use liquid compression and surface tension rather than a generic upward lift.

The legacy `maxTravel: 50` token bounds the six compact material presets. Larger recipes define their own travel and bypass that compact clamp. `layout()` uses the measured displacement up to the viewport diagonal, and `{extended:false}` is available for a compact crossfade. Motion still respects the user speed factor, five-second duration ceiling, cancellation and reduced motion.

## State transitions (4.0)

A state change runs on tracks, each with its own delay, length and easing (R-11).
Loading enters from pressed: the slot's width over 293ms with `enter`, the shape (shadows,
travel, light, pad) over 213ms with `settle`, and the ring's opacity after 120ms over 120ms
with `enter`, 340ms in all. It leaves to rest with the ring first, over 160ms, then the width
and the shape after 80ms, 380ms in all. Those are R-7's confirmed lengths, which do not double
with the small tokens: each track has its own `--pr-loading-<enter|exit>-<part>-duration`
and `-delay`, divided by the motion speed and 0ms with reduced motion. The `loading-in` and
`loading-out` recipes carry the same three `parts`. The ring turns once per `flow` (1200ms), linear, and the skeleton's band crosses
its group once per `flow`. Hover's 1px lift and the press's 2px travel are the states'
own; `motion.css` times them and stills them under reduced motion.

## The timing rules (R-45)

Every recipe meets five rules, published as `motion.timingRules` and enforced by
`tools/validate-motion.cjs`. Each recipe names its `timing` class (`touch`, `passive`,
`arrival`, `departure` or `held`), and a departure names the `arrival` it undoes:

- **T-1, starts at once.** The movement begins with the touch; nothing waits. A staged part
  (loading's ring, at 120ms) may start later when the movement itself starts at once.
- **T-2, long enough to see.** No two keyframes are under 160ms apart.
- **T-3, deep enough to see.** A squash or bulge answering a touch or swelling under a pointer
  reaches 4% of its size, a press 8%, and none passes 12% unless core 3.2.2 was already
  deeper (the switch at 23.8%, the Resin confluence at 46.5%), and then no deeper than it was.
- **T-4, leaving is quicker than arriving.** A departure lasts between two thirds of its
  arrival and its full length (menu-out and popover-out are 827ms against 1240ms).
- **T-5, length follows intention.** A touch is answered soonest, an arrival takes longer, a
  composition the longest; a passive swell such as hover may be slow.

The 67 recipes are the Sketch baseline's ruled boards: core's sixty at their new length and
depth, eleven of them redrawn so every scale keeps its volume (MD-43), and seven added
(MA-1): `release`, `hover-out`, `raise-complete`, `dialog-in`, `dialog-out`,
`popover-reposition` and `window-resize`. Menus, popovers, tooltips and toasts move as Frost,
as their catalogue says. `tools/sync-motion.cjs` copies every recipe from the record and the
build fails if one drifts.

## The material moves with the movement (NM-2)

A recipe's `tracks` say what the material does at each keyframe, beside its transform:
`bend` (the face towards its convex or dipped state, and how far), `depth` (the elevation
level an arriving element has reached: flat, then content, overshooting to float, settling at
its resting level, panel for Frost, float for Resin, content for Haze and Stone), `tint`
(the selected tint's share) and `groove` (a loader runs in the dipped recipe). A state change
reaches its state at its largest movement: a press dips fully at its deepest and swings past
rest on the way back. A swing that changes no state bulges by its distance from rest over the
press's deepest. Faceless recipes have no bend. Each recipe also keeps its part-way frame
(`partWay`, R-36). `presets.materialFrames` turns the tracks into a box-shadow per keyframe on
one geometry per slot, so a platform animates the shading continuously; the web runtime plays
it beside the keyframes, not under reduced motion and not on the `lite` tier.

## Material signatures

| Material | Movement | Light and perimeter | Preview use |
|---|---|---|---|
| Plastic | Starts 24px below its resting position and smoothly rises to rest | A widening shadow reinforces the upward lift; foundation stays opaque once present | Replay study; never animate a whole app foundation for ordinary focus changes |
| Frost | Emerges from its resting plane to +50px toward the viewer, then settles back; no lateral shift or perspective tilt | Shadow expands at the nearest point; grain and diffusion remain constant | Replay study and scene entrance |
| Resin | 30px arrival, vertical stretch into horizontal compression, then a small damped settling motion | A highlight travels across the body; illuminated rim changes direction and contour | Resin specimen; reserve stronger deformation for compact controls, not dense reading content |
| Haze | Fixed component and label; movement stays within the surface | Background-only feathered contour drifts up to 6px and changes shape, then returns to the exact resting recipe | Reading surface study and Haze dialog entrance |
| Stone | Fixed component and label; movement stays within the surface | Feathered background ripples around its fixed center; label retains its own crisp paint | Label backing study; ordinary button presses still use the short press token |
| Overlay (Mirage family) | Curved reveal spreads from left, right, top or bottom; withdrawal contracts toward an edge | Actual underlying colors continue to blend through the overlay backdrop; no fabricated wallpaper or hue sweep | Entrance and exit specimens, native dialog backdrop |

Resin light is a temporary optical overlay, and the 20% fill recipe does not change. Haze and Stone start and end at rest. Neither slides in, scales its content or changes label opacity during replay. Their feathered backgrounds make one subdued outward-and-return cycle. The cycle moves the already feathered `::before` layer. The blur radius stays at 1.95px and the resting opacity is unchanged. Foreground labels are not blurred. Component transforms move their children together, so Resin's small scale/skew deformation also affects its compact label. Avoid applying that preset to long-form text.

Overlays use an expanding elliptical mask with a broad feathered front. It does not simulate a fluid physically. Registered CSS properties animate the reveal radius, and engines without registration support use a curved clip-path fallback. The native dialog's entrance begins at the chosen edge and its exit contracts toward the opposite edge. **Cycle directions** advances through left, bottom, right and top, in that order. An explicit direction choice makes a study repeatable. The overlay backdrop filter continues to sample the real scene beneath the reveal.

**In 2.x the material presets are studies (D-31).** The catalogue assigns `mirage`, `mirage-out` and `dismiss`, to the dialog and its scrim. It assigns none of `plastic`, `frost`, `resin`, `haze` and `stone`, and none of the five material compositions (`resin-confluence`, `frost-unfold`, `plastic-settle`, `haze-tide`, `stone-contour`), so a platform library is not expected to play them as entrances. The preview uses them as the table above says, as specimens and in its own scenes. Which preset a surface enters with when a person opens it (Frost for a side sheet, Resin for a floating transport) is decided per surface in 3.0, against the approved baseline.

## Working examples

Each Replay button runs a finite animation. **Replay exit** withdraws and hides the overlay specimen, and **Replay** brings it back. Animation speed ranges from 0.25× to 2× and applies to specimens, scene transitions, button feedback and modal/backdrop timings. It is saved as `motionSpeed` alongside appearance and included in CSS/JSON exports. Labels show the resolved duration. Each resolved duration is `min(5000ms, baseDuration / motionSpeed)`; reduced motion resolves it to zero. Default sequences should stay within 0 to 2 seconds. Five seconds is a hard ceiling, including any extra API replay-rate adjustment. At 0.25×, Resin would take 5.6 seconds and is capped at 5 seconds; other effects retain their own scaled timings. Interactions, data and focus respond immediately even during a long visual transition. Appearance and reduced-motion preferences are shared with the rest of the site. No effect autoplays, and nothing loops, with one exception. A **continuous indicator** (`activity-turn`, `activity-travel` or `skeleton-sweep`) repeats while the work it reports is genuinely pending and stops when that work resolves. Ambient motion is what a surface does at rest. A continuous indicator has no rest state, only a pending one, so it is not ambient motion. All three share one period, `motion.flow`, and reduced motion replaces each with its whole track or fill, static. `tools/validate-motion.cjs` enforces the rule and refuses any other loop.

The native modal opens with the dialog frame and reading surface motion, while the overlay reveals the backdrop. Its content stays fixed on entrance; dismissal fades it in place while its edge settles. Focus and modality take effect immediately. The 650ms default exit (scaled by the speed preference, capped at five seconds) finishes before the dialog closes and focus returns. Escape uses that same path; repeated dismissal requests do not stack.

## Interruption, accessibility and rendering

New playback cancels the previous animation group on that element, including paint-layer effects. Explicit reduced motion, OS reduced motion and document hiding cancel active JavaScript animations. Reduced motion presents states immediately without spatial travel, deformation, moving highlights, feather movement or backdrop reveals. It always takes precedence over the speed slider. Native CSS backdrop animations also honor reduced motion.

Reduced transparency and forced colors omit decorative light, shadow choreography and feather-layer movement. They retain their stable material fallback; motion preferences separately govern component movement. Keyboard focus remains immediate and visible. Disabled controls have no press movement, and hover lift is limited to fine pointers that support hover.

Animations never postpone routing or data availability. Changes in opacity are supplemental: they must never be the sole indication of an essential state. Full-page overlay clipping can reveal an unobscured portion of the background during transition, but the dialog retains native modality throughout.

Transforms and opacity are the primary motion channels. Small specimen rim/shadow/background-position effects and directional masks/clip paths can require repainting; they are not guaranteed to run solely on the compositor. Backdrop blur, grain, saturation and feather radii remain constant. Benchmark actual devices before using many simultaneous effects, especially full-screen overlays. Do not add permanent `will-change` hints. Screen-reader, zoom, native-renderer and cross-engine verification remain product adoption requirements.

## Adoption

Load the generated theme, `assets/prismata.css`, then `assets/motion.css`. Load `assets/vendor/prismata-engines.js`, `assets/motion-catalog.js`, then `assets/motion.js` before application code for the framework-independent browser adapter.

```js
// The application owns visibility, routing and focus.
const result = await PrismataMotion.play(panel, 'frost');
await PrismataMotion.play(scrim, 'mirage', { direction: 'left', rate: 1 });
// result.status: finished, cancelled, or instant.
PrismataMotion.stop(panel);
PrismataMotion.stopAll();
// Before showModal(), choose the CSS backdrop's direction:
PrismataMotion.direction(dialog, 'bottom');
```

Presets: `plastic`, `frost`, `resin`, `haze`, `stone`, `mirage`, `mirage-out`, `dismiss`. The optional `direction` accepts `left`, `right`, `top`, `bottom`; omission or `cycle` chooses the next direction. The adapter does not hide or remove targets; callers own exit completion. The reference site's motion studies implement the specimen's hidden state explicitly.

GSAP controls paint-layer motion through Web Animations pseudo-element targeting on `::before` and `::after`. Engines without that support retain supported component movement and may omit the optional optical effects. In that fallback Haze and Stone stay still. No sliding animation is substituted for them. Invalid targets or unknown presets produce errors; unavailable animation APIs return `instant`. Material selectors must supply the actual pseudo-element paints. Use Haze motion for Haze dialogs. Do not reuse Resin's deforming rim on them.

The canonical motion definitions live in `tokens/prismata.json`; CSS and JSON exports include both compact and expressive durations and travel values. Always include `motion.css` for native dialog backdrop choreography and accessibility overrides. The reference provides real visual behaviour. It does not provide a native compositor or a physics simulation.


## Installed animation engines

Both engines are installed, bundled locally and used by the runtime. [Motion's animate API](https://motion.dev/docs/animate) drives element keyframes. [GSAP timelines](https://gsap.com/docs/v3/GSAP/Timeline/) control material paint-layer clocks and selected component sequences. Native Web Animations effects paint actual pseudo-elements under those GSAP clocks; CSS supplies the native dialog backdrop fallback.

See the [component motion suite](motion-components.html) for all 60 recipes, engine assignments, API contracts, live component behavior, test instructions and future component-library/Storybook coverage. [License notices](../reference/ASSET-NOTICES.md) accompany the local bundle.

The compact CSS timing tokens remain available for small state changes. The material-driven Resin press recipe uses 320ms for a complete compression/recovery sequence; hover light uses 700ms. These visual clocks never delay the actual action. The executable catalog lists the current duration of every recipe.

## Springs are the portable primitive

Every recipe carries a spring, `{stiffness, damping, mass}`, fitted so that its derived
settle time matches the authored duration within 15%. The authored duration remains the
authority. The spring makes the recipe portable: a duration and a cubic bezier do not
survive being moved to SwiftUI or Compose, and a spring does.

`assets/core/spring.js` derives everything else from those three numbers, with no DOM and
no dependencies: damping ratio, sampled displacement, settle time, whether the recipe
overshoots and by how much. The generated table below is computed from it at build time,
so its numbers cannot go stale.

### The three regimes

The damping ratio ζ = c / (2√(km)) decides which closed form applies. The three closed
forms are separate equations, not one equation with a parameter:

| ζ | Regime | Behaviour |
| --- | --- | --- |
| ζ < 1 | Underdamped | Overshoots and oscillates back. Damped frequency ωd = ω√(1−ζ²). |
| ζ = 1 | Critically damped | The fastest approach with no overshoot. ωd is exactly zero, so the oscillatory form degenerates and a separate solution is required. |
| ζ > 1 | Overdamped | Approaches without ever crossing the target, more slowly than critical. |

Implementations that interpolate through ζ = 1 with the underdamped formula divide by a
damped frequency of zero. `sampleSpring` branches on the regime explicitly.

### Damping is chosen by signature, not by taste

Whether a movement overshoots says what the material is:

- `inertia` and `coalesce` overshoot the most, because their signature is momentum.
- `feather` and `caustic` do not overshoot. Their signature is diffusion, and diffusion
  has no momentum to carry, so a soft edge that bounces is wrong.
- Everything between is scaled accordingly.

The generated table shows measured peak overshoot per recipe. `feather` comes out at 0.1%
and `inertia` at 12.6%. Both figures come from the fitted springs, so the fitting produces
the policy and the policy is not asserted separately.

## Deformation is incompressible

Any `scale(sx, sy)` in a recipe must satisfy sx · sy = 1 within 0.005. A surface that
squashes without spreading loses volume, which nothing physical does, and it reads as
cheap.

Corrections divide both axes by the square root of the area. Keeping the dominant axis
and deriving the other also conserves volume, but it changes the deformation's aspect
ratio, which alters the designed look. Normalising by √area conserves volume and preserves
aspect ratio exactly, so the correction removes only the compressibility error.
`tools/validate-motion.cjs` asserts both.

## Why Resin is not animated with ripples

The model people reach for first animates Resin as a surface wave: a ripple spreading from
the contact point. Prismata rejects that model.

A ripple is a surface phenomenon: it says the material has a skin, that the skin was
disturbed, and that the disturbance is travelling across it, like water in a dish. Resin
has no skin: it is a solid, transparent body with optical depth. Its response to contact
is a change in how it bends light.

Prismata does what contemporary glass interfaces do:

- **Edge lensing.** Refraction concentrates in a band just inside the boundary and falls
  off steeply, leaving the centre optically clear. The interior is shrunk and the edges
  stretched outward.
- **Specular tracking.** The highlight band moves with the interaction and does not spread
  from it. Contact changes where the light is and does not change the shape of the surface.
- **Morphing.** The boundary itself changes shape. The lens follows the boundary, because
  the lens is the boundary.

A ripple animates the middle of a surface, where the user is reading. Edge lensing
animates the rim, where nothing is. The optical model is stated in
`assets/shaders/manifest.json` under `opticalModel`, including the rejected approach, so
that a platform port inherits the reasoning as well as the result.

## The shader layer is an enhancement, never a requirement

WebGL2 shaders are attached only when WebGL2 is available, `prefers-reduced-motion` is not
set, and the surface is visible. The CSS approximation is the floor, and the committed
visual baselines are captured against it. With WebGL2 unavailable, every page must render
exactly those baselines. That gate keeps the shader optional.

Two implementation notes:

**Blend mode.** `screen` and `overlay` are both no-ops on a white backdrop: `overlay`
resolves to `1 − 2(1−b)(1−s)`, which is 1 whenever b = 1. Only `hard-light` produces
visible output on both white and dark backdrops.

**Stacking.** The shader canvas sits at `z-index:-1` inside an `isolation:isolate`
container, so it paints behind the content. This is verified by label glyphs that are
pixel-identical with the shader on and off.


## Ambient motion

**Deferred to a later version of Prismata.** Nothing in 2.0 moves at rest, and a surface
that animates on its own is not Prismata until a later version specifies how.

Ambient motion was built and then withdrawn, and the reasoning is in the request log. Two
findings apply whenever it returns. A rest state can fail by being too strong or too weak,
so it needs a measured floor as well as a ceiling. Its cost on the reference preview did
not follow resolution, blend mode, nesting or shader complexity, so the cost was
structural and not a tuning problem.

Motion a person starts is unaffected, and so is the optical layer that runs during it.

## What triggers a recipe

Prismata binds motion to state, not to clicks:

| State change | Recipe |
| --- | --- |
| `checked` becomes true / false on a checkbox or radio | `check` / `check-off` |
| `checked` or `aria-checked` on a switch | `switch-on` / `switch-off` |
| A range commits a value | `slider-step`, on the linked `<output>` |
| A text field takes focus | `field-focus` |
| `aria-invalid` becomes true / returns to false | `field-invalid` / `field-valid` |
| `aria-expanded` flips on a control with `aria-controls` | `menu-in` / `menu-out` |
| A `<details>` opens or closes | `accordion-in` / `accordion-out` |
| A button is pressed or hovered | `press` / `hover` |

A recipe bound to `pointerdown` gives a mouse user motion that a keyboard user and a
screen reader user never see. With a recipe bound to the state, every input method
produces the same motion, and a programmatic change produces it too.

There are two guards. A recipe never restarts itself while that same recipe is already
running on that element, because restarting mid-flight makes a continuous control feel
choppy. A page that drives a component itself marks that subtree
`data-pr-motion="manual"`, so the delegated wiring does not fire the same recipe twice.

A movement that interrupts a different one starts from where the element is seen: its place, its
opacity and its shading. A press let go early springs back from where it had reached, and a menu
reopened while it closes turns round without blinking out. It still ends where it always ends.

`npm run verify:interactions` asserts all of this in a real browser against plain controls,
including that reduced motion still applies the state instantly.


## Recipe reference

<!-- generated:recipes -->

All 69 recipes in 9 categories, generated from `packages/npm/tokens/motion-recipes.json`. Damping ratio and
overshoot are derived from each recipe's spring by `packages/npm/assets/core/spring.js`, so a
retuned spring cannot leave a stale number in this table.

A damping ratio below 1 overshoots and settles back; exactly 1 is the fastest approach
with no overshoot; above 1 crawls in without ever passing the target. Which one is
correct is a material question; see the signature policy below.

#### Controls

| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `press`: Press and release | 640ms | pressure | resin | 0.660 | 6.3% | Buttons, icon buttons and segmented controls. Disabled controls never animate. | Apply the semantic state immediately; omit decorative movement. |
| `hover`: Light follows the surface | 1400ms | caustic | resin | 0.900 | 0.2% | Fine-pointer affordance only; keyboard focus is immediate. | Apply the semantic state immediately; omit decorative movement. |
| `selection`: Selection settle | 840ms | meniscus | resin | 0.700 | 4.6% | Selected chips, radios, toggles and navigation; set selected semantics first. | Apply the semantic state immediately; omit decorative movement. |
| `selection-travel`: Selection travel | 920ms | meniscus | resin | 1.000 | none | The one .pr-indicator.pill behind the selected segment of tabs, a segmented control, the dock, bottom navigation or a toggle button group, moving to the new segment when the choice changes. Set the selected semantics first; selection stays label weight, so the pill is never the only sign of it. Critically damped: a pill that overshoots stands for a moment on a segment nobody chose. | The pill is placed behind the new segment at once; nothing travels. |
| `switch-on`: Switch on | 920ms | coalesce | resin | 0.620 | 8.4% | Animate the thumb after its checked state is applied. | Apply the semantic state immediately; omit decorative movement. |
| `switch-off`: Switch off | 920ms | coalesce | resin | 0.620 | 8.4% | Animate the thumb after its unchecked state is applied. | Apply the semantic state immediately; omit decorative movement. |
| `check`: Checkmark confirmation | 680ms | iris | resin | 0.800 | 1.5% | Checkbox and radio indicators; retain a visible non-color state. | Apply the semantic state immediately; omit decorative movement. |
| `slider-step`: Value response | 800ms | feather | stone | 0.920 | none | Range outputs, steppers and scrubber labels; value updates immediately. | Apply the semantic state immediately; omit decorative movement. |
| `icon-turn`: Disclosure icon | 880ms | torsion | resin | 0.660 | 6.3% | Disclosure chevrons; parent expanded state is authoritative. | Apply the semantic state immediately; omit decorative movement. |
| `copy-confirm`: Copy confirmation | 1080ms | coalesce | resin | 0.620 | 8.4% | Only after clipboard write succeeds; retain textual confirmation. | Apply the semantic state immediately; omit decorative movement. |
| `check-off`: Uncheck | 600ms | iris | plastic | 0.800 | 1.5% | Checkbox and radio indicators returning to unchecked. Paired with `check`; the iris closes toward the same point it opened from. | Apply the unchecked state immediately; omit the iris. |
| `release`: Release of a held press | 520ms | pressure | resin | 0.660 | 6.3% | A press held down stays dipped; this is its letting go. Press and release stay one recipe where the press is not held. | Apply the semantic state immediately; omit decorative movement. |
| `hover-out`: Hover leaving | 1120ms | caustic | resin | 0.900 | 0.2% | The swell settles as slowly as it rose. | Apply the semantic state immediately; omit decorative movement. |
| `loading-in`: Entering loading | 293.33ms | pressure | resin | 0.660 | 6.3% | A button taking aria-busy: the slot for the ring opens before the label, the press settles into the held dip, and the ring fades in. | Every part takes its end value at once (core: present the final semantic state immediately). |
| `loading-out`: Leaving loading | 373.33ms | pressure | resin | 0.660 | 6.3% | A button leaving aria-busy: the ring fades first, then the slot closes and the button rises back to rest. | Every part takes its end value at once (core: present the final semantic state immediately). |

#### Forms

| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `field-focus`: Field focus response | 1200ms | caustic | resin | 0.900 | 0.2% | Supplementary focus response; never animate or delay the actual focus ring. | Apply the semantic state immediately; omit decorative movement. |
| `field-invalid`: Invalid field | 960ms | tension | resin | 0.700 | 4.6% | Single low-amplitude cue with persistent error text; never repeated shaking. | Apply the semantic state immediately; omit decorative movement. |
| `field-valid`: Valid field | 1100ms | meniscus | resin | 0.700 | 4.6% | After real local validation; never imply a remote operation succeeded. | Apply the semantic state immediately; omit decorative movement. |
| `hint-in`: Help text reveal | 1000ms | coalesce | resin | 0.620 | 8.4% | Inline help, character guidance and validation details. | Apply the semantic state immediately; omit decorative movement. |
| `hint-out`: Help text departure | 1000ms | meniscus | resin | 0.700 | 4.6% | Hide the help only after completion; do not remove focused content. | Apply the semantic state immediately; omit decorative movement. |

#### Navigation

| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `tab-in`: Tab content arrival | 1300ms | refraction | frost | 0.850 | 0.6% | Selected tab panels; apply aria-selected and hidden state synchronously. | Apply the semantic state immediately; omit decorative movement. |
| `page-in`: View arrival | 2100ms | inertia | plastic | 0.550 | 12.6% | New local view after routing is committed; preserve focus and history. | Apply the semantic state immediately; omit decorative movement. |
| `page-out`: View departure | 1520ms | inertia | plastic | 0.550 | 12.6% | Departing view only; never postpone route authorization or loading. | Apply the semantic state immediately; omit decorative movement. |
| `view-push-in`: Pushed view arrival | 1400ms | inertia | plastic | 0.550 | 12.6% | A view pushed onto a stack. It arrives from the inline-end edge, along the reading direction, so the movement says the stack went forward. Mirror it for a pop, and again for right-to-left. | Apply the semantic state immediately; omit decorative movement. |
| `view-push-out`: Pushed view departure | 1400ms | inertia | plastic | 0.550 | 12.6% | The view a push covered. It travels a fraction of the incoming view's distance and stays behind it, so the two read as one stack rather than two independent slides; it is still there, which is what makes the back gesture legible. | Apply the semantic state immediately; omit decorative movement. |
| `breadcrumb`: Location update | 1000ms | coalesce | resin | 0.620 | 8.4% | New breadcrumb item; current-page semantics stay explicit. | Apply the semantic state immediately; omit decorative movement. |

#### Overlays

| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `drawer-in`: Drawer arrival | 2000ms | refraction | frost | 0.850 | 0.6% | Side sheets and inspector panels; establish modality first. | Apply the semantic state immediately; omit decorative movement. |
| `drawer-out`: Drawer departure | 1334ms | refraction | frost | 0.850 | 0.6% | Keep modal focus contained until dismissal completes. | Apply the semantic state immediately; omit decorative movement. |
| `menu-in`: Menu reveal | 1240ms | coalesce | frost | 0.620 | 8.4% | Dropdowns, selects and command menus; keyboard behavior belongs to the component. | Apply the semantic state immediately; omit decorative movement. |
| `menu-out`: Menu dismissal | 827ms | meniscus | frost | 0.700 | 4.6% | Close menus and restore trigger focus when appropriate. | Apply the semantic state immediately; omit decorative movement. |
| `tooltip-in`: Tooltip arrival | 840ms | meniscus | frost | 0.700 | 4.6% | Noninteractive descriptions on focus or hover; Escape dismisses. | Apply the semantic state immediately; omit decorative movement. |
| `tooltip-out`: Tooltip departure | 840ms | meniscus | frost | 0.700 | 4.6% | Pointer and focus must both leave before hiding. | Apply the semantic state immediately; omit decorative movement. |
| `popover-in`: Popover arrival | 1240ms | coalesce | frost | 0.620 | 8.4% | Nonmodal details with outside-click, Escape and focus handling. | Apply the semantic state immediately; omit decorative movement. |
| `popover-out`: Popover departure | 827ms | meniscus | frost | 0.700 | 4.6% | Dismiss nonmodal details without trapping focus. | Apply the semantic state immediately; omit decorative movement. |
| `dialog-in`: Dialog arrival | 1440ms | coalesce | resin | 0.620 | 8.4% | A dialog opening over its overlay; focus moves in first. | Apply the semantic state immediately; omit decorative movement. |
| `dialog-out`: Dialog departure | 960ms | meniscus | resin | 0.700 | 4.6% | A dialog closing; focus returns to what opened it. | Apply the semantic state immediately; omit decorative movement. |
| `popover-reposition`: Popover repositioned | 1040ms | coalesce | frost | 0.620 | 8.4% | An open popover moving to stay beside its anchor. | Apply the semantic state immediately; omit decorative movement. |

#### Content

| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `accordion-in`: Disclosure reveal | 1300ms | feather | haze | 0.920 | none | Animate visible content after expanding; no scripted height measurement needed. | Apply the semantic state immediately; omit decorative movement. |
| `accordion-out`: Disclosure close | 1300ms | feather | haze | 0.920 | none | Hide content after completion; return focus first if a child has focus. | Apply the semantic state immediately; omit decorative movement. |
| `list-in`: Item insertion | 1300ms | feather | haze | 0.920 | none | Real added messages, table rows, cards and collection items. | Apply the semantic state immediately; omit decorative movement. |
| `list-out`: Item removal | 880ms | feather | haze | 0.920 | none | Remove after completion; announce the actual change and keep focus valid. | Apply the semantic state immediately; omit decorative movement. |
| `reorder`: Reorder settle | 1000ms | inertia | plastic | 0.550 | 12.6% | Supplement DOM reordering; use layout() for measured bounded displacement. | Apply the semantic state immediately; omit decorative movement. |
| `highlight`: Updated content | 1000ms | feather | haze | 0.920 | none | A brief update cue paired with actual content or announcement. | Apply the semantic state immediately; omit decorative movement. |
| `message-in`: Message arrival | 1300ms | feather | haze | 0.920 | none | Only on a new message; do not replay on virtualized history or steal scroll. | Apply the semantic state immediately; omit decorative movement. |
| `skeleton-sweep`: Luminance sweep | 1200ms | feather | haze | linear loop | None | A skeleton while its content is genuinely loading, on the Haze fill and never on the text that replaces it. Ends with skeleton-resolve. | Static Haze fill. |
| `mark-in`: Mark arriving | 1000ms | feather | haze | 1.000 | none | A data mark (a bar, a series, a segment) growing from its baseline when a chart first appears, and not when its data later changes. transform-origin is the baseline. Staggered by index up to 24 marks; past that every mark arrives together, because a sequence nobody can count is decoration. Staggered 24ms per mark, up to 24. | Marks appear in place at their values. |

#### Feedback

| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `toast-in`: Notification arrival | 1300ms | coalesce | frost | 0.620 | 8.4% | Live status text with a persistent dismiss button. | Apply the semantic state immediately; omit decorative movement. |
| `toast-out`: Notification departure | 880ms | meniscus | frost | 0.700 | 4.6% | No timer required; manual dismissal preserves reading time. | Apply the semantic state immediately; omit decorative movement. |
| `success`: Success acknowledgement | 1200ms | feather | stone | 0.920 | none | Use after a successful operation with text and a recognizable mark. | Apply the semantic state immediately; omit decorative movement. |
| `attention`: Attention cue | 1000ms | feather | stone | 0.920 | none | Single finite cue for important text; never flash or loop. | Apply the semantic state immediately; omit decorative movement. |
| `progress-change`: Progress settle | 1000ms | feather | stone | 0.920 | none | Actual progress is set first; this animation does not fabricate completion. | Apply the semantic state immediately; omit decorative movement. |
| `skeleton-resolve`: Loading content resolve | 1300ms | feather | haze | 0.920 | none | Replace a skeleton only when real data arrives; no endless shimmer. | Apply the semantic state immediately; omit decorative movement. |
| `empty-in`: Empty-state reveal | 1000ms | coalesce | resin | 0.620 | 8.4% | Shown only when the collection is actually empty. | Apply the semantic state immediately; omit decorative movement. |
| `activity-turn`: Indeterminate arc | 1200ms | feather | stone | linear loop | None | A loader, or an indeterminate progress ring, only while an operation is genuinely pending. Starts when the work starts and stops when it resolves. One period for every continuous indicator, so two in one view never tick against each other. | Static: the whole track visible and nothing turning. Never a partial arc, which reports a measurement nobody took. |
| `activity-travel`: Indeterminate bar | 1200ms | feather | stone | linear loop | None | Indeterminate linear progress while an operation is genuinely pending, stopping when it resolves or becomes measurable. | Static: the whole track visible. A segment frozen part of the way along reports a measurement nobody took. |
| `raise-complete`: A completed step rises | 960ms | caustic | haze | 0.900 | 0.2% | A step, event or item that is done takes its raised face (R-35, 21A). | Apply the semantic state immediately; omit decorative movement. |

#### Media

| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `media-in`: Media arrival | 1800ms | refraction | frost | 0.850 | 0.6% | After an image decodes or media becomes ready; reserve layout space. | Apply the semantic state immediately; omit decorative movement. |
| `caption-in`: Caption reveal | 1000ms | coalesce | resin | 0.620 | 8.4% | Optional descriptive caption; text remains accessible in reduced motion. | Apply the semantic state immediately; omit decorative movement. |
| `carousel-next`: Next item | 1840ms | refraction | frost | 0.850 | 0.6% | Explicit next/previous navigation; never autoplay. | Apply the semantic state immediately; omit decorative movement. |
| `carousel-previous`: Previous item | 1840ms | refraction | frost | 0.850 | 0.6% | Maintain item count and keyboard navigation. | Apply the semantic state immediately; omit decorative movement. |

#### Manipulation

| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `drag-pickup`: Lift to move | 1000ms | tension | resin | 0.700 | 4.6% | Visual lift for a selected movable item; keyboard alternative required. | Apply the semantic state immediately; omit decorative movement. |
| `drag-settle`: Drop settle | 1280ms | coalesce | resin | 0.620 | 8.4% | After a valid local move, with undo where data changes. | Apply the semantic state immediately; omit decorative movement. |
| `resize-settle`: Resize settle | 1200ms | refraction | frost | 0.850 | 0.6% | After measured layout size changes; never animate focus or hide handles. | Apply the semantic state immediately; omit decorative movement. |
| `window-resize`: Floating window resizing | 1200ms | refraction | frost | 0.850 | 0.6% | A floating window settling to its new size after a drag. | Apply the semantic state immediately; omit decorative movement. |

#### Material compositions

| Recipe | Duration | Signature | Material | Damping ζ | Overshoot | Use | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `resin-confluence`: Resin confluence | 1600ms | coalesce | resin | 0.620 | 8.4% | Explicit material choreography for a large specimen; replay is a visual study, not an application action. | Keep the resting material visible; omit choreography. |
| `frost-unfold`: Frost unfolds into depth | 1900ms | refraction | frost | 0.850 | 0.6% | Explicit material choreography for a large specimen; replay is a visual study, not an application action. | Keep the resting material visible; omit choreography. |
| `plastic-settle`: Plastic settles into place | 1700ms | inertia | plastic | 0.550 | 12.6% | Explicit material choreography for a large specimen; replay is a visual study, not an application action. | Keep the resting material visible; omit choreography. |
| `haze-tide`: Haze perimeter tide | 1800ms | feather | haze | 0.920 | none | Explicit material choreography for a large specimen; replay is a visual study, not an application action. | Keep the resting material visible; omit choreography. |
| `stone-contour`: Stone contour ripple | 1300ms | feather | stone | 0.920 | none | Explicit material choreography for a large specimen; replay is a visual study, not an application action. | Keep the resting material visible; omit choreography. |

**Spring policy.** Every recipe carries a spring fitted to its authored duration, which remains the authority. Damping ratio is chosen by signature: inertia and coalesce overshoot because momentum is their material claim, feather and caustic do not because a soft edge that bounces is wrong. Disabling springs must reproduce the keyframes exactly.

**Continuous policy.** A continuous recipe is the one kind of motion that repeats, and it is not ambient: it reports work that is genuinely pending, runs only while that work is pending, and stops when it resolves. Nothing loops at rest. Every continuous recipe travels linearly at one period, motion.flow, so no two indicators in a view tick against each other, and none carries a spring, because a loop has no rest position to settle to. Reduced motion removes it and leaves the whole track or fill in place, never a partial segment, which would report a measurement nobody took.

**Stagger policy.** A recipe that animates many marks at once may declare a stagger: a step between consecutive marks and a ceiling on how many are staggered. Past the ceiling every mark arrives together. The whole staggered sequence stays within the recipe's duration ceiling, and a recipe that shows data declares overshoot never and is critically damped. A mark that overshoots its value has shown a number that is not true.

**Travel policy.** 5 to 30px ordinary, 50px guidance; justified large transitions may exceed it. Haze and Stone paint moves locally while text stays fixed.

**Incompressibility.** Deformations conserve volume: every scale(sx, sy) satisfies sx*sy = 1 within 0.005. Corrected by dividing both axes by the square root of the area, which preserves each deformation's aspect ratio exactly and removes only the compressibility error. Enforced by tools/validate-motion.cjs.

<!-- /generated:recipes -->

## Native recipes

Eleven movements belong to a phone, a tablet, a desktop or a television and not to the web: sheets (`sheet-in`,
`sheet-out`, `sheet-detent`), swipes on a row (`swipe-reveal`, `swipe-commit`), a pull to refresh
(`refresh-pull`), focus at room distance (`focus-move`), a preview rising from a long press (`preview-lift`), a
strip growing to full view (`detail-expand`, `detail-collapse`) and following the keyboard (`keyboard-track`).
The baseline draws them (R-71), and `tokens/native-recipes.json` publishes them from its record. The web's player
doesn't play them, so they aren't in `motion-recipes.json`.

Each has its frames as numbers, its material tracks, its part-way frame and its spring with every platform's
parameters. Three things are particular to them:

- `reveal` is the share of a swiped row's width its first action takes, and `grow` is how far a strip has grown
  to full view, from 0 to 1.
- `focus-move` never overshoots, and has `leaving`: the element that loses focus plays it backwards in two
  thirds of the time.
- `sheet-detent` has `springCritical`, for the full detent, so a full sheet never passes the top edge.
  `keyboard-track` has no duration and no frames: the composer follows the keyboard's own edge.

The same file holds the motion tiers and the device classes, which say how much of a recipe each kind of device
plays. In Swift the ten that have frames are `PrismataMotion.focusMove` and the rest, listed in
`PrismataMotion.native`.

## The shader contract

<!-- generated:shaders -->

Generated from `packages/npm/assets/shaders/manifest.json` (version 2.0.0).

**The contract is the uniform set, not the GLSL.** A platform that honours these
uniforms has implemented Prismata's shader layer correctly, whether it does so in
GLSL, Metal or AGSL. The `.frag` files in this repository are one implementation.

### Uniforms

| Uniform | Type | Meaning |
| --- | --- | --- |
| `u_time` | float | Seconds since the effect began, already divided by the user motion-speed factor. |
| `u_resolution` | vec2 | Canvas size, for aspect-correct sampling. |
| `u_radius` | float | The surface's own corner radius, in units of its short side: 0.5 is a pill. Every shader masks its paint to this shape, so the effect follows the surface's silhouette rather than painting a rectangle inside a stadium. |
| `u_progress` | float | Spring displacement from the headless core, not a linear ramp. This is what ties the optical layer to the same physics as the geometry. |
| `u_pressure` | float | Interaction intensity. 0 at rest; 1 at full press or drag. |
| `u_contact` | vec2 | Normalised contact point, the origin of a disturbance. Defaults to the centre. |
| `u_tint` | vec3 | Resolved material tint in linear sRGB, taken from the palette so shaders never introduce colour of their own. |
| `u_intensity` | float | Global attenuation. Products lower it; reduced transparency drives it to 0. |

### Shaders

#### `resin-refraction`

- **Material**: resin
- **Signatures**: refraction, meniscus, tension
- **Blend mode**: `hard-light`
- **Degrades to**: The existing CSS travelling-light sweep.

Resin bends and disperses light at its rim. A signed-distance field gives the lens profile; the lighting response is a specular band that tracks the direction of travel, a defined bright edge, and chromatic separation where the lens is steepest. The interior stays clear so content remains readable through the material.

#### `resin-caustics`

- **Material**: resin
- **Signatures**: caustic
- **Blend mode**: `screen`
- **Degrades to**: A static highlight at the resting opacity.

Light focused by a curved surface concentrates into bright curves. The curvature here is at the rim, so the caustics fall as sparse arcs along the boundary. Read from the same height field as the refraction shader, so the two agree by construction rather than by tuning.

#### `frost-displacement`

- **Material**: frost
- **Signatures**: feather, refraction
- **Blend mode**: `hard-light`
- **Degrades to**: The existing backdrop-filter blur and grain, unchanged.

Frost refracts colour, not shape. At 40px of diffusion nothing sharp survives the material, so the three channels sample the same field at slightly separated points and resolve into a slow warm-to-cool wander across the surface rather than a visible fringe. Resin, at 20px, keeps detail and disperses sharply at its rim instead: the diffusion radius decides which behaviour is correct, not taste. Turning Resin down does not produce Frost, it produces weak Resin.

#### `overlay-flow`

- **Material**: overlay
- **Signatures**: iris
- **Blend mode**: `screen`
- **Degrades to**: The existing clip-path ellipse reveal.

An overlay washes across a scene as a curved front. A flow field advects the front so its edge is organic rather than a geometric ellipse.

#### `mirage-flow`

- **Material**: mirage
- **Signatures**: iris
- **Blend mode**: `screen`
- **Degrades to**: The existing clip-path ellipse reveal.

Deprecated alias for `overlay-flow`. An overlay washes across a scene as a curved front. A flow field advects the front so its edge is organic rather than a geometric ellipse.

### Compositing

**element**: A transparent canvas positioned over the surface, never in the content flow.

**blend**: mix-blend-mode as declared per shader; the canvas carries no opaque pixels.

**note**: A web shader cannot sample the page behind it, so refraction is rendered as the lighting response to a computed surface normal rather than by displacing a backdrop. The eye reads normals and specular as refraction, and the technique degrades to nothing rather than to something wrong.

### The optical model

**basis**: Edge lensing, not surface waves.

**rationale**: Refraction is concentrated in a band just inside the boundary and falls off steeply, leaving the centre of a surface optically clear. This follows how contemporary glass interfaces behave: the interior is shrunk and the edges stretched outward, which is a displacement concentrated at the rim rather than a wave crossing the surface. A defined, light-catching edge is what separates glass from frosted plastic.

**rejected**: An earlier implementation radiated concentric ripples from the contact point. That is what water does when something is dropped into it, and it read as a pond rather than as a solid transparent material. Meridian rejected it on sight and they were right: glass does not oscillate, it bends light where it curves.

**specular**: The highlight tracks the direction of travel rather than sitting still. On a handset the reference for this is the gyroscope; on the web it is the motion's own direction, taken from the contact point. A highlight that does not move with the object reads as a painted-on gradient.

**morphing**: Shape-shifting between states is geometry, not optics, and is carried by the spring recipes: the coalesce and meniscus signatures describe surfaces merging and separating. The optical layer lights whatever shape the geometry produces.

### Platform mapping

| Platform | Shading language |
| --- | --- |
| web | GLSL ES 3.00 fragment shaders on WebGL2, as authored here. |
| apple | Metal Shading Language. Port mechanically; uniforms become a single constant buffer in the declared order. |
| android | AGSL via RuntimeShader. Uniforms map one to one; AGSL is GLSL-derived and the bodies transfer with signature changes only. |
| note | A platform that cannot meet the contract must degrade as declared per shader rather than approximate it differently, because a divergent approximation is worse for parity than an honest absence. |

<!-- /generated:shaders -->
