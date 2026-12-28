# Open issues: Prismata design system

Things noticed during Prismata 2.0 and the React library's implementation that are
not fixed. Each entry says what is wrong, why it matters, where it is, and what
closing it would take.

<!-- rulings-summary -->
**One entry is open:** D-43, glass parity on the web, for a release after 4.0.
<!-- /rulings-summary -->

## Open

### D-43. Glass on the web is the closest approximation of the baseline, not full parity

**What is wrong.** The B-7 conformance runner (`tools/conformance.mjs` in prismata-preview)
renders the all-palettes button board with core's full fidelity tier and compares it with
Sketch's own export. Since the button's light narrowed (21 December 2026) the glass is within
1.65 levels outer and 0.84 inside in light, and 1.39 and 0.74 in dark (it was 1.85, 0.93, 2.26
and 1.54). P-51 A's tolerance is 1.3 and 0.7. As pixels, Glimmer (light 2.51, dark 3.26) and
Reverie light (2.53) miss the 2.0 overlay tolerance; the unblurred overlays are within it.

**What is known.** The Plastic under the glass matches the board within 0.5 levels, the
ellipses of its three gradients included, so the ground is not the cause. The difference is in
the glass's colour step: Sketch's glass (blur type 4, with saturation and brightness) against
the web's `backdrop-filter` and, on the full tier, the bend filter's colour matrix. On the full
tier, adding (brightness - 1) / 2 to RGB after saturating is the closest of four settings tried
(/2, /4, none, /1.33). Fitting the parameters of CSS's own filter chain to the Glimmer board
gave different values per mode and did not converge, so no rule was adopted.

**Why it matters.** Glass is the material Prismata is known by. A platform that renders like
Sketch takes the record as written; the web is measurably brighter in its blurred glass.

**Closing it.** Model Sketch's glass colour step from a scene drawn for the purpose: a flat
ground of known colours behind each glass. The rule it gives for the record's saturation and
brightness has to hold in both modes before it goes into `prismata.css` and `fidelity.js`; the
runner then shows whether the glass is within 1.3 and 0.7. Meridian, 20 December 2026: "find the closest possible
approximation of the baseline on the web and designate full parity as an issue for post-4.0
versions of Prismata".

### D-44. The hover ring reads about 0.4 L* stronger since the button's light narrowed

**What is wrong.** With the sheen drawn as the baseline draws it (Meridian, 21 December 2026),
the B-7 runner's depth section keeps every sign but has 152 of 160 readings in tolerance, down
from 160. All 80 hover-ring readings moved about 0.4 L* further from the board. The eight that
leave tolerance are hover rings in Ion, Harbor, Graphite and Fog, at most 0.5 L* outside it. The
same change brought the glass pixels closer in both modes (D-43).

**Closing it.** Read Sketch's hover sheen position the way the stops were read: a test gradient
exported from a scratch copy, compared with `control.states.hover.sheenPosition` over the 220%
background. Then the runner shows whether the rings come back within tolerance.

### D-45. `tests/fidelity/states.mjs` reports 152 failures on main

**What is wrong.** The browser check of every state fails 152 times in 27 renders on main, before
and after the sheen change. Each failure is a check that two classes share a shadow or a tint
(`u-rest` and `b-rest`, `chip-on` and the pressed pad, and so on), which the rim-as-a-layer work of
Stage 7 changed. The check is not part of `npm test`, so CI does not run it.

**Closing it.** Bring each expectation in line with the Stage 7 drawing, and run the check in CI.

### D-46. A table's glass scrolls away at the edge

**What is wrong.** When a wide table scrolls sideways, `.pr-table-scroll::before` (the Resin backdrop) scrolls
with the content, so the far end of the frame shows no glass. It was there before 5.7.0, which makes it
easier to see because the frame is wider (23 December 2026).

**Closing it.** Give the backdrop a layer that stays with the frame. The scroller can't carry it, because a
backdrop filter on the scroller would cut off what the glass inside it samples.

### D-47. A movement may never finish in a hidden or starved tab

**What is suspected.** The engines drive pseudo-element effects from GSAP's clock, which pauses when a tab is
hidden or the browser is starved. A movement started there may not settle until the tab is seen again, so
anything that waits on its promise (closing a dialog after `dialog-out`) waits too. Prismata Angular saw 5 hangs
in 6 runs while the shared Firefox was busy, and none in 96 clean runs (X-48, withdrawn 24 December 2026). Not
reproduced, and not tested in a hidden window.

**Closing it.** Test `dialog-out` in a hidden and in an occluded window in the three engines. If it stalls,
settle the promise from a timer as well as the clock.

### D-48. The static count class draws a smaller badge than the board

**What is wrong.** `.pr-frost-haze.count` draws a 20px circle that grows to a pill, its Haze filled to its own
edge. The board (06 Data display, badge) draws a pill 32 high with raised Haze 2 inside its Frost frame
(Meridian, 24 December 2026). The web map gives a library the board's parts; markup written by hand with the
class gets the 20px one.

**Closing it.** Draw `.count` as the board does, compare it with the board in both modes, and check what the
design-system site and Prismata React use it for first.

### D-49. `web/layout.css` lays out a component's root, not its parts

Found on 26 December 2026, building RS-1. The plan had `layout.css` stack, wrap and reflow each
component's parts. It cannot yet: 23 of 2,985 parts in the model carry a `layout`, and the parts that
rearrange are usually nested (an alert's reading and dismiss sit inside its panel), so a rule on the root
does nothing. 5.12.0 carries the steps, the rooms and `sizing.between` without it. To close: model each
rearranging component's part layout, family by family against the boards, then generate the rules, with
rooms as container queries at 624 and 976.

Two components need a drawing first (Prismata React, 27 December). The date range field (two typed dates
and a calendar button in one shell) cannot hold both dates under about 420pt; the model says `below: stack`
and the board draws only the calendar, so nothing shows how the field stacks, where the dash goes or where
the button sits. The digital clock's grid of times is wider than a 320pt screen and no board draws it
narrower.

### D-50. Core differs from the boards in places the libraries found (26 December 2026)

Core follows the board in each; none needs a ruling.

- **Icon sizes** (Prismata SwiftUI, on the app bar). None of the model's 187 symbol parts says how large
  its icon is drawn. The app bar's Account and Search are 18 on the board. This is part layout, so it is
  done with D-49. The app bar's heights and its title's type per state are in the model from 5.20.0.
- **Split view, command bar, coupon input** (Prismata React). The board's split handle is a bar 4 by 32 with
  a 44 target, and `.pr-resin.divider` is a full-height line. The board's command bar is a Resin pill of
  raised buttons, and `.pr-dock` strips the coat from buttons inside it. The board keeps the coupon well
  dipped while a code is sent and once it is accepted, and core lays a read-only well flat.


### D-52. What core's packages for native platforms still lack (27 December 2026)

Meridian ruled on 27 December that a library takes core from the package for its own platform. 5.13.0 moves
the crate `prismata-core` into `packages/cargo/`. 5.15.0 adds Manrope, Frost's grain, the catalogue and the
component model and the surface recipes as JSON behind the crate's features, the generator's mutation
checks and a build on Rust 1.98. 5.16.0 adds the icons with their path data, the sounds and the platform
registers, so Prismata Rust needs nothing from the npm package. These are left:

- **The token data sits under `packages/npm/tokens/`.** `tools/build-cargo.mjs` and the Swift build read
  the record's values from there, inside this repository. Nothing is downloaded, and a test compares the
  crate with `baseline/record/values.json` directly, but a neutral folder for the built data would say
  what it is.
- **The Apple roles, and the system services.** Prismata Rust's ruled roles, materials and not-applicable
  entries are in `platforms/*.json` from 5.22.0. The system services are ruled and in the registers from
  5.23.0. Still out: the roles on macOS and iOS, ruled for Prismata SwiftUI on 21 December (D-5: 11 of 12,
  the overlay reworded, five additions), whose entries that library has yet to write. Its export need X-13
  also asks for a system named on each television row.
- **Values only in core's JavaScript.** `prismata-core/src/ported.rs` types in values that exist only in
  `packages/npm/assets/` (the crate's export need X-2). Each belongs in the record.
- **The Kotlin package is not published, and is thinner than Swift's.** `packages/kotlin/` is built and
  tested from 5.17.0 (Meridian, 27 December: group id `io.github.boomerbowser`, "Build it now, publish
  later"). To publish it Meridian creates a Sonatype Central account, verifies the group id, adds a
  signing key and a token to this repository, and rules the licence of the package's own code. Still to
  write: the component model, motion recipes and palettes as typed Kotlin, a port of the resolver held to
  the conformance vectors, and an artifact for the sound recordings (its name is Meridian's). The package
  is JVM-only (`kotlin("jvm")`, `java.io`), so Compose Multiplatform (PD-4) needs a later step. Gradle is
  not pinned as cargo is: the gate uses whichever Gradle is installed (9.9.3 on this Mac).

### D-53. What the stylesheet draws of HP-1's hovers, and what it does not (28 December 2026)

**What is wrong.** HP-1 gave 52 components a hover and three navigation entries a pressed state.
Core 5.25 carries all of it in the state map, the component model and the web map. Of the things
`prismata.css` draws itself, these follow the baseline: a button (so the action family's buttons),
the hovered primary and secondary pad, `.pr-nav-item` hovered and pressed, and a dock destination
hovered and pressed. These do not yet:

| What the stylesheet draws | Under a live pointer | Held at `data-prismata-state="convex"` |
|---|---|---|
| A field shell holding a select (`.pr-field-shell`) | Nothing changes | The convex shell |
| `.pr-choice` | Nothing changes | The convex shell |
| Native checkbox and radio | Nothing changes | Nothing changes |
| The switch (`input[role=switch]`) | Nothing changes | Nothing changes |
| The thumb of `input[type=range]` | Nothing changes | Nothing changes |
| A swatch (`.pr-swatch`, `[data-swatch]`) | Nothing changes | No rule of its own. A button swatch falls under the general convex rule, whose gradient can lie over a colour set as `background-color`; the baseline keeps the colour clear and raises it |
| `.pr-drag-handle` | Its ink becomes the text ink; no convex grip | Nothing changes |
| A rail's entry | It is a `.pr-nav-item`, so it raises a shell | The same; the stylesheet has no rail, so the 4pt inset face is not drawn |

Breadcrumbs, the pickers' cells, menus, the tree, the stepper, the dropzone and the other newly
hovered components have no class in `prismata.css`; a library draws them from the model.

**Why it matters.** A page built on `prismata.css` alone shows no hover on a select, a checkbox, a
radio, a switch or a slider's thumb, where the baseline now draws one, and a rail built from
`.pr-nav-item` shows a second raised pill under the pointer, which HP-1 rules out. A text field's
shell has no hover in the baseline, so the select's cannot be a rule on every `.pr-field-shell`.

**Also seen.** A dock destination held in hover by attribute sits 1px higher than one hovered live,
because the general convex rule moves it and the dock's rule does not put it back.

**Closing it.** Draw each row from its hover cell in 04 Actions and inputs and 05 Navigation, under
`:hover` inside the hover media block and under the attribute; give the rail a container the entry's
rule can see; compare with the boards in both modes; add a test for each. Reset the dock's held hover
to no movement.

### D-51. Questions for Meridian the libraries raised (26 December 2026)

The baseline is silent or contested on each. Meridian answered the first four on 28 December
(`baseline/REVIEW.md`); what is left to do is under each. The last is still to be asked.

- Hover on 59 components (Prismata Rust, X-19; read on 28 December). The model takes each component's
  states from the baseline's state map (`seed.json`, `stateMap`). It draws `hover` for 17 components and
  for none of the other 59 with the role action, toggle, choice, range or navigation: `select`, `checkbox`,
  `radio`, `switch`, the date pickers, `file-input`, `breadcrumbs`, `menubar` and the rest. `prismata.css`
  agrees: it changes nothing on them under a pointer. So the model is right as it stands.
  **Answered: "Draw them for me to see"**, then "Approve all seven families" (HP-1). The baseline draws
  hover for 52 of them and core 5.25 carries it; the other six have none. What the stylesheet still lacks
  is D-53.
- A pressed navigation entry (Prismata React; read on 28 December). The baseline draws `pressed` for 12
  components, and among navigation only for the bottom navigation's destinations, as a dipped Haze fill.
  A navigation link, a rail entry and a dock destination have no pressed state, so `.pr-nav-item` without
  one follows the baseline. On the web the bottom navigation is `.pr-dock`, which has no pressed rule for a
  destination either; that one is core's to build with D-49's web layout.
  **Answered: "Draw it for me to see"**, then "Approve as drawn" (HP-1). Built in 5.25: the link, the
  rail entry and the dock destination dip without the selected tint, and `.pr-nav-item` and `.pr-dock`
  paint it.
- White labels on hovered primary and secondary buttons measure under 4.5:1 in some light palettes
  (secondary in 7 of 16 themes, worst 4.39; primary 4.43 and 4.44). A finished checkout step's words
  measure 4.42 in Harbor light. **Answered: "Darken the fills, show me first"**, then "4% darker"
  (HP-1). Built in 5.25: a hovered primary or secondary pad and a finished step's words are 4% darker in
  light mode.
- Website display type above 32pt, a site header with section links and a footer, which the docs boards
  draw as labelled stand-ins (the design-system site, 16 December; Prismata React).

## Closed most recently

| Closed | Entries | How |
|---|---|---|
| 16 November 2026 | D-37 | Built from Meridian's ruling (a): the travelling selection pill, in core 2.6.0 (C-M3), Prismata React (R-A8) and the preview. |
| 7 November 2026 | D-40, D-41, D-42 | D-40 fixed in the editor recipe (C-S7); D-41 built from Meridian's ruling (b), one body leading of 1.6 (C-S8); D-42, a caption under a wrapped transport, opened and fixed the same day. |
| 3 October 2026 | D-39 | By Meridian's ruling (a): a selected highlight takes the action pair. |
| 2 October 2026 | D-36 | Measured, fixed, and found two more surfaces than the static report. |
| 2 October 2026 | D-30, D-31, D-32, D-33, D-34, D-35 | Built from Meridian's rulings of the same day. D-39 opened from D-34's measurements. |
| 2 October 2026 | D-38 | Opened and closed the same day: `prismata.css` writes the WebKit alias first, so a consumer's minifier keeps the unprefixed property. |
| 29 September 2026 | D-4 | On a Pixel 6 Pro. |
| 29 September 2026 | D-17 | On the evidence of its hunt. |
| 29 September 2026 | D-25 | With the preview on 2.3.0. |
| 29 September 2026 | D-21, D-26, D-27, D-28, D-29 | Built into 2.3.0. |
| 28 September 2026 | D-22, D-23, D-24 | Each by Meridian's ruling: the navigation entry draws its location dot, the catalogue's surfaces match what renders, and the field shell is adopted as written. |
| 28 September 2026 | D-19 | Meridian adopted three continuous recipes for work that is genuinely pending, and the motion chapter now says a loop by any other name is refused. |
| 24 September 2026 | D-20 | Meridian chose 48px, the value Prismata has always rendered, so the token moved up to meet the stylesheet. |
| 23 September 2026 | D-18 | Its premise was wrong. |

## Closed on 21 and 22 September 2026

- **D-11**, the three divergences between the library and the preview. Meridian
  decided all three: the library adopts, and the preview does not drop.
- **D-13**, the visual gate red on nine frames with nobody running it. Every
  frame was looked at and decided, and the gate was put in CI.
- **D-15**, the half of D-13's remedy that failed the same day: the baselines
  were machine-specific, so the gate could not run on a runner. Closed by
  capturing the baselines on the runner, which is where they are compared.
- **M-3**, **D-5** and **D-16**, and the half of **D-4** that was traced to a
  Playwright flag and not to browsers.
