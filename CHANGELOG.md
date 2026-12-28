# Changelog

Notable changes to Prismata. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and Prismata follows [semantic versioning](https://semver.org/) against the public contract defined in the adoption chapter.

Prismata was called Crystal, and published as `@crystal-ui/core`, until 3.0.0. The entries below 3.0.0 are kept as they were written, under the old names.

## [Unreleased]

### Added

- `docs/accessibility.md` has "A hovered pad's label": the label's contrast on a primary and a
  secondary pad at rest and hovered, in every palette, computed by the resolver.
- `docs/components.md` has "Which components hover": the seven families HP-1 gave a hover, and
  the six components that keep none, read from the baseline's record.

## [5.25.0] - 2026-12-28

Prismata 5.25 carries the pointer states Meridian approved on 28 December (HP-1,
`baseline/REVIEW.md`): a hover for 52 components that had none, a pressed navigation entry, the
rail's entry, and hovered fills 4% darker in light mode. All of it was drawn in Sketch first.

### Added

- **Hover for 52 components.** Seven families gain it: fields such as the select, toggles, option
  cells, ranges, navigation entries, breadcrumbs and the action blocks. Each has a `hover` state
  in the state map, in the convex family. Which part bends is in the component model: the shell of a field, one member of a group, one cell of a picker, the thumb
  of a slider, one entry of a menu. A hovered colour swatch is raised under its colour, with no
  face over it. App bar, view stack, focus mode, affix, skip link and focusable have no hover.
- **A pressed navigation entry.** `nav-link`, `nav-rail` and `dock` have a `pressed` state: the
  entry dips, without the selected tint, so pressed and current stay different. `prismata.css`
  paints it on `.pr-nav-item` and on a `.pr-dock` destination, under
  `:active` and under `data-prismata-state="dipped"`.
- **The rail's entry.** A hovered rail entry is the hover face, and a pressed one a dipped patch,
  set 4pt inside its row (`pointerStates.rail.inset`, also in `geometry.json`). Only the current
  entry is a raised pill.
- **`--pr-button-hover-primary`, `--pr-button-hover-secondary` and `--pr-step-done-ink`.** In
  light mode each is its role mixed 4% toward black; in dark mode it is the role as it is. They
  are in `states.json` for every palette (`hover.pads`, `stepDoneInk`) and in each platform's
  package, where Swift's names start `hoverPrimary`. Their rule is
  `pointerStates.contrast` in `prismata.json`.

### Changed

- **A hovered primary or secondary button is 4% darker in light mode.** Hover's lights over the
  pad took a white label under 4.5:1 in most light palettes. `prismata.css` paints the darker pad
  under `:hover` and under `data-prismata-state="convex"`, and leaves a pressed or loading
  button's pad and a selected button's tint as they were. Dark mode is unchanged.
- A finished checkout step's words and tick take `--pr-step-done-ink`, 4% darker in light mode.
  A library applies the token, because the stylesheet has no stepper of its own.
- For the 54 components that gained a state, the catalogue lists it in the baseline's order.
- 1,067 states are in the state map, up from 1,012.

### Not yet in the stylesheet

- Under a live pointer `prismata.css` still changes nothing on a select's shell, a `.pr-choice`,
  the native checkbox, radio and switch, a range thumb and a swatch. A field shell or a
  `.pr-choice` held at `data-prismata-state="convex"` takes the convex shell as before; the
  native inputs and the range thumb do not.
- A rail built from `.pr-nav-item` still raises a shell under the pointer. The stylesheet has no
  rail, so the 4pt inset face is a library's to draw.
- `proposals/open-issues.md`, D-53, lists each one.

### For the libraries

- Build each new state from the model's `states.hover.parts` and `states.pressed.parts`. A rail
  entry never becomes a second raised pill.
- The baseline's all-palettes sheets keep the states they showed before; an added state appears
  there only where a component had none of that family.

## [5.24.0] - 2026-12-28

Prismata 5.24 ships a wider Manrope (Meridian, 28 December: "Latin Extended, Greek, Cyrillic", and
"Release it" once the size was reported).

### Changed

- **Manrope covers 583 characters**, up from 218: Latin Extended, Greek and Cyrillic join western
  European Latin. A Polish, Czech, Hungarian, Romanian, Turkish or Croatian word is now Manrope
  throughout, and so is Greek and Russian text. The file is 46 KB, up from 25 KB, on every platform.
  Vietnamese is not in it.
- The file is cut from Manrope 4.505 (the earlier one was 4.504). Line heights, character widths and
  every existing character's shape are the same, but for the division sign: its lower dot sits 0.4pt
  lower at 16pt. `baseline/record/font.json` records the source, the characters and how the file is
  made, and a test holds the shipped file to it.
- The font's licence text is the one that comes with the source file.

## [5.23.0] - 2026-12-28

Prismata 5.23 builds four of Meridian's answers of 28 December that need no drawing.

### Added

- **The system's services are in the platform registers.** A native library uses the system's file panel,
  photo picker, share sheet and print dialog in place of Prismata-drawn ones, and the Mac's menu bar for a
  `menubar`. Each entry names what it replaces and its fallback: share falls back to copy, and a print
  trigger is not shown where nothing prints. Windows has three, Linux two, macOS five, iOS and Android
  five each with the select menu ruled on 22 December. Television has none.
- **`tokens/libraries.json` says where each library runs** (`systems`), from its ruled design
  (`systemsFrom`), with systems ruled for a later release in `systemsLater`. The adoption guide's table
  shows it. Prismata SwiftUI runs on iOS, iPadOS, macOS and tvOS; Prismata Rust on all eight systems.
- **Masonry says where a tile goes**: `sizing.placement` is `shortest-column`. Each tile goes to the
  column that is shortest so far. A tile changes column only when the number of columns changes, and
  then it slides with the reorder motion. The rule's text is in `sizing.placement` of `prismata.json`,
  `Sizing::placement()` in the crate and `PrismataSizing.placement` in Swift.

### Changed

- **The pin input's exception covers every length.** Five digits, and seven or more, take the six-digit
  sizes when the boxes narrow (`sizing.exceptions.pin-box`).

## [5.22.0] - 2026-12-28

Prismata 5.22 puts what Meridian ruled for Prismata Rust on 23 December into core's platform registers,
where every native library reads it. The registers still said nothing had been ruled.

### Changed

- **Roles on Windows, Linux, Android and television are ruled** (P3-1), 12 on each. A role says what a
  component reports to a screen reader, whatever draws it, so the text names the system's accessibility
  role and pattern where it named another toolkit's control. What lies behind a modal overlay leaves the
  tree on all four. Each role carries what was heard: NVDA, Orca, TalkBack and its television edition
  read action, text entry, overlay and status aloud, and the other eight are marked not heard yet.
- **Frost and Resin on macOS, iOS and television are `native-adjusted`** (P3-2, and Prismata SwiftUI D-4):
  Prismata's own over everything a library draws, with the system's thin blur beneath all of Prismata's
  paint over content an application cannot read.
- **Five catalogue entries are not applicable on every native system**: `no-ssr`, `ssr-provider`,
  `global-styles`, `terminal` and `border-beam`. The component model's `availability` says so per system.
- `tokens/libraries.json` gives Prismata SwiftUI its package, `PrismataSwiftUI`, its repository, and the
  status in development.

### Not in it

- The system services (file panel, photo picker, share, print, menu bar) are proposed, not ruled, so the
  registers' `technologies` stay empty.
- Roles on macOS and iOS were ruled for Prismata SwiftUI on 21 December (D-5): 11 of the 12, with the
  overlay reworded and five additions. That library has not written the ruled entries yet (its export
  need X-13), so the two registers keep the proposed text and say so.

## [5.21.0] - 2026-12-28

Prismata 5.21 completes the type scale: it gains the label step and a weight for every step, as the
baseline's text styles set them. Prismata Rust asked for both (X-20). Nothing drawn changes.

### Added

- **`typography.scale.label`**: the reading size, a leading of 1.3, no tracking, weight 750. The component
  model names `label` as the step of 292 parts, and the scale had no such step. The web publishes
  `--pr-text-label-size`, `-leading` and `-tracking`.
- **`typography.scale.<step>.weight`**: 700 for display, title and heading, 600 for a subheading, 400 for
  body and caption, 750 for a label. The web publishes `--pr-text-<step>-weight`, and the crate's resolver
  does too.

`prismata.css` does not use the new variables yet, so no page of core's changes.

## [5.20.0] - 2026-12-28

Prismata 5.20 puts the app bar's two heights and its title's two type steps in the component model, where
they were only in a sentence. Nothing drawn changes.

### Added

- **`follows.fromHeight` and `follows.toHeight`** on the app bar: 72 and 56, the heights the board draws
  at rest and condensed. `follows.distance` is still their difference.
- **`follows.fromTitle` and `follows.toTitle`**: `heading` and `label`. The board draws the title as a
  heading at rest and scrolled and as a label when condensed. The Title part's own `type` is the step
  at the end of the distance, which is also how the app shell draws it.
- Swift's `PrismataFollow` and the crate's `model::Follows` carry all four.

### Still different from the board

- No symbol part in the model says how large its icon is drawn: 187 parts, the app bar's Account and
  Search among them (the board draws those 18). It belongs with the part layout (D-49).

## [5.19.0] - 2026-12-28

Prismata 5.19 makes the intensity ramp what the Charts board draws: a heat cell is the first chart colour,
more opaque as its value rises. Every heatmap and calendar heatmap drawn from core's ramp changes colour
with it.

### Changed

- **`chartHeat1` to `chartHeat5` are tints of series 1**, at 12%, 32%, 52%, 72% and 92%, written
  `rgba(r, g, b, a)`. They were five opaque colours in the palette's own hue. Measured on the Prism boards,
  each drawn cell is series 1 at 0.12 + 0.8 times its value over the plot's plate, to within 2 levels of
  255. A tint matches the board on any plate, which an opaque colour cannot.
- **`chartOnHeat1` to `chartOnHeat5`** are chosen again for the new steps: the ink that reads best over
  the canvas and both surfaces. Each clears 4.5:1 over all three; the lowest of the 240 is 4.57.
- **A palette made from a brand colour** gets the same ramp, in JavaScript and in the crate. Its audit
  checks each ink over the three grounds, so it reports 80 pairs where it reported 60. A palette someone
  stored before 5.19 keeps its opaque steps and still passes.

### Added

- **`component.chart.intensityFloor` (0.12) and `intensitySpan` (0.8)**, the board's rule, for a chart
  that draws a continuous scale. The five steps are the rule at the values 0, a quarter, a half, three
  quarters and 1.
- **`component.chart.regionFloor` (0.15)**: the board's map draws a region at 0.15 + 0.8 times its value.

### Not changed

- `baseline/record/palettes.json` and `palettes-chosen.json` keep the five opaque steps they were drawn
  with. No board draws them and nothing reads them; the files are the approved palette design and stay
  as approved (R-64).

## [5.18.0] - 2026-12-28

Prismata 5.18 sets five chart values to what the Charts board draws. Each was measured from the board's
builder; the libraries found the differences (D-50). A chart drawn from core's values changes with them.

### Changed

- **A chart's line is 2.5pt, and thin parts are 1.5pt.** The board draws three stroke weights where core
  had one. `component.chart.lineStroke` (2.5) is the line of a line or area chart.
  `component.chart.stroke` stays 2 and is now a radar polygon's edge and a spark line.
  `component.chart.fineStroke` (1.5) is a candle's wicks and outline, a box plot and an outlier's ring.
  The web publishes `--pr-chart-line-stroke` and `--pr-chart-fine-stroke` beside `--pr-chart-stroke`.
- **`component.chart.ringThickness` is 0.4**, from 0.32: the board's donut has a hole six tenths of its
  radius.
- **`component.chart.gaugeSweep` is 180**, from 270: the board's gauge is a half circle over the top, with
  the value inside it and the range's ends under the arc's ends.
- **`component.chart.linkOpacity` is 0.35**, from 0.45, and **`component.chart.fillOpacity` is 0.24**,
  from 0.25.

### Fixed

- `tokens/libraries.json` names Prismata SwiftUI and Prismata Compose, which had no name.
- The overlay surface's description calls the five overlays overlays (R-61), where it still said
  "Mirage-family options".

### Still different from the board

- Heat cells, the calendar heatmap and the geo map: the board tints series 1 and core's ramp is built on
  the primary. It follows in its own release, since the ramp is also made by the palette generator and
  its Rust port.

## [5.17.0] - 2026-12-27

Prismata 5.17 adds core's package for Kotlin, which Prismata Compose will take core from. It is built and
tested in core and is not published yet. No value, drawing or stylesheet rule changes.

### Added

- **`packages/kotlin/`, the package `io.github.boomerbowser:prismata-core`.** Plain Kotlin with no Android
  or Compose dependency, in the namespace `prismata.core`. `Prismata` holds every value typed with its
  unit, in the same tree as the Swift package and the typed TypeScript: tokens, floors, states, sizing,
  steps and rooms. `PrismataIcons` is the icon set as path data. `PrismataAssets` names and opens the
  files a library bundles: Manrope with its licence, Frost's grain, the catalogue, the component model,
  the states, the surface, motion and native recipes, the haptics, the presets, the geometry and the
  platform registers. Meridian chose the group id and "Build it now, publish later" on 27 December 2026.
- **Its gate.** `node tools/build-kotlin.mjs --check` holds the package's files to a fresh build, then
  compiles it with every warning an error and runs its tests. `tests/kotlin-package.test.mjs` compares
  every literal colour and length of the baseline record with the typed Kotlin.

### Changed

- `exports/prismata-icons.kt` writes each member's visibility and type, so it compiles in a library's
  explicit API mode. Nothing a consumer calls is renamed.

### Not in the Kotlin package yet

- The component model, the motion recipes and the palettes are JSON files in it, not typed Kotlin as in
  the Swift package, and it has no port of the resolver's arithmetic.
- The sound recordings are left out, since an Android app would carry their 2.7 MB whether or not it
  plays them. They need an artifact of their own.
- Its own code has no licence declared. Meridian rules that with the publishing setup.

## [5.16.0] - 2026-12-27

Prismata 5.16 finishes what core's crate carries for a Rust library: the icons, the sounds and the
platform registers. With it Prismata Rust reads nothing from the npm package. No value, drawing or
stylesheet rule changes.

### Added

- **`prismata-core` gains three features**, each off by default. `icons` gives the module `icons` (every
  icon as path data, the file core's icon build writes for Rust), `assets::ICON_GEOMETRY_JSON` and
  `assets::LUCIDE_LICENCE`. `sounds` gives `assets::SOUNDS`, the 83 WAV files of the main and gentle
  libraries, and `assets::SOUNDS_JSON`. `registers` gives `assets::REGISTERS`, the seven platform
  registers as JSON.

### Changed

- **The crate's licence names Lucide's.** It is `(MIT OR Apache-2.0) AND OFL-1.1 AND ISC`: the icons drawn
  from Lucide are under ISC, and their licence text travels in the crate.
- The packed crate grows from about 0.5 MB to about 2 MB, most of it the sounds.

## [5.15.0] - 2026-12-27

Prismata 5.15 puts the files a Rust library bundles into core's crate: the typeface, Frost's grain, the
catalogue, the component model and the surface recipes. Prismata Rust still reads the icons' path data
from the npm package for one check, until the icons have a place in cargo. No value, drawing or stylesheet rule changes.

### Added

- **`prismata-core` carries core's files behind four features**, each off by default; the crate stays
  `no_std`. `font` gives `assets::MANROPE_TTF` and `assets::MANROPE_LICENCE`: the TrueType face inside the
  WOFF2 core publishes for the web, byte for byte, with its licence. `grain` gives `assets::GRAIN_SVG`,
  Frost's grain. `catalogue` gives `assets::CATALOGUE` and `assets::COMPONENT_MODEL`, each file's name and
  its JSON. `recipes` gives `assets::SURFACE_RECIPES_JSON`. The files are in the crate's `assets/` folder too, for a tool that reads them from disk.
- **The crate's licence names the font's.** It is `(MIT OR Apache-2.0) AND OFL-1.1`: the code is MIT or
  Apache-2.0 as before, and Manrope is under the SIL Open Font License.
- **The generator's mutation checks.** `node tools/build-cargo.mjs --check` changes one palette colour in a
  copy of the token data and fails unless only the lines carrying it change, then changes one model entry
  and fails unless only the model changes.
- **The crate is built on Rust 1.98**, the oldest compiler it declares, in the same check.

## [5.14.0] - 2026-12-27

Prismata 5.14 carries three answers Meridian gave on 27 December 2026, each drawn in the baseline first.
It is the first release whose Rust crate, `prismata-core`, goes to crates.io.

### Added

- **A floor between a floating part and the window's edge (S-14).** A menu, a popover, a tooltip or a
  dialog keeps 16pt from the window's edge, 8 at compact density. A sheet keeps it from the edges it is not
  attached to. It is `floors.comfortable.window` and `floors.compact.window` in `prismata.json` and in
  every package, and `--pr-floor-window` in the theme. Core's stylesheet places no floating part, so a
  library applies it where it positions one.
- **How long "Couldn't copy" stays.** The copy button's error has `hold: 2000` in the component model, the
  same as "Copied".

### Changed

- **The candlestick chart's rising candles are hollow.** A rising body is an outline at the wick's weight,
  inside the body's width, and its wick stops at the body. A falling body is filled. Green and red stay.
  The model names a rising candle's parts `Upper wick`, `Lower wick` and `Outline`, and the catalogue says
  so. Core's stylesheet draws no candle, so each library draws this.
- The Spacing Guide's floors board is 36pt taller for S-14, and the densities boards below it moved down
  by as much. `02 Guides` and `08 Charts` are rebuilt; the other eight documents are the same.

## [5.13.0] - 2026-12-27

Prismata 5.13 gives Rust a core package of its own. Until now a Rust library had to download the npm
package and generate its values from that (Meridian, 27 December 2026).

### Added

- **`prismata-core`, core's crate for Rust**, in `packages/cargo/`. It carries every token, state,
  surface recipe, motion recipe, haptic pattern and component model entry, typed, with the resolver and
  its arithmetic. It is `no_std` with `alloc` and has no renderer. The crate was written in Prismata
  Rust and moves here unchanged in what it offers, except that `generated::CORE_INTEGRITY` (an npm
  hash) is now `generated::CORE_RECORD`, the SHA-256 of `baseline/record/values.json`.
- **`tools/build-cargo.mjs`** writes the crate's version, its generated files and its conformance
  vectors in core's build. Nothing is downloaded. `--check` is in `npm test`.
- **`tests/cargo-package.test.mjs`** compares every literal colour and length of the baseline record
  with the crate, without the token files between them.
- **Publishing to crates.io** from the release workflow, through crates.io Trusted Publishing. It is
  skipped until that is set up; a Rust library can take the crate from this repository at a release's
  tag meanwhile.

### Changed

- **The library contract, §1.** The source is the baseline's record, and a library takes core from the
  package for its own platform and from no other. It used to name the npm token file as the source and
  put Rust's module inside the npm package.

### Deprecated

- `exports/prismata-tokens.rs` and `exports/prismata-icons.rs` in the npm package. They stay until the
  next major version. The icons have no place in the crate yet (D-52).

## [5.12.0] - 2026-12-26

Prismata 5.12 says how far apart things sit and how much room a container has, where 5.11 and earlier said
only how close two things may come (RS-1, Meridian, 26 December 2026).

### Added

- **Five spacing steps, by relationship.** `steps` in `prismata.json` and in every token export, per density:
  `bound` (4 to 8pt, 2 to 4 compact), `item` (16, 8), `group` (24, 12), `section` (32, 16) and `region`
  (48, 24). Each is the gap floor times a plain number, so no step sits under a floor. The theme gives them
  as `--pr-step-item` and the rest, in px. In Swift they are `Prismata.steps`.
- **Three rooms, measured on the container.** `rooms` gives where a container has room for one, two and
  three columns (320, 624 and 976pt in both densities), with the margin and the step between blocks in
  each. In Swift they are `Prismata.rooms`.
- **The step between rearranged parts.** Each of the 139 components whose rule moves its parts (`stack`,
  `wrap`, `reflow`, `simplify`) names it in `sizing.between`, and `prismata.json` `sizing.between` says it for
  each rule. A stacking component names `relationship` where the boards do not draw it alone: `group` for
  actions under their text, `item` for things of a kind, `bound` for a line under what it belongs to.
  `tools/validate-components.cjs` fails a component with such a rule and no step. In Swift it is
  `PrismataSizing.between`.
- **`shrink`, a tenth rule below a minimum.** The pin input's boxes narrow so they all fit, their height
  kept. Six digits at comfortable density take the compact rim and gap first. In Swift it is
  `PrismataBelowMinimum.shrink`.
- **Five boards in the baseline's `02 Guides`**: Spacing by relationship, Room, Arrangements, More
  arrangements and When text grows, with a check that reads every measure mark on them.

### Changed

- **Spacing does not grow with text.** S-11 said the floors grow when a person enlarges text. They now
  stay, and so do the steps: a component takes its narrower arrangement sooner and grows taller. A library
  that scaled its padding or gaps with the text size stops doing so.
- The app bar's `follows` says the title steps down in step with the bar (`title`), as Meridian confirmed on 25 December; `reading` is gone. In Swift it is `PrismataFollow.title`.
- The contract says how masonry's tiles travel: from the place each had to the place it has, measured, over `reorder`'s duration and with its spring; the recipe's frames are the settle.

### Not in this release

- `web/layout.css` still lays out each component's root only. Stacking, wrapping and reflowing a
  component's parts needs each part's layout in the model, which 23 of 2,985 parts carry today. That is
  modelled next, family by family against the boards. Until then a web library builds those arrangements
  from `sizing.below`, `sizing.between`, `steps` and `rooms`, as every other platform does.

## [5.11.0] - 2026-12-25

Prismata 5.11 carries four rulings on things the baseline draws at both ends and gave no time or movement for.

### Added

- **How long "Copied" stays.** The `copied` growth of the copy button and the code block carries `hold: 2000`:
  the milliseconds the tick and word stay once `copy-confirm` has settled, before `loading-out` plays. In Swift
  it is `PrismataGrowth.holdMs`. A library that typed its own time reads this one.
- **How the label changes.** `label: "at-once"` on the same growth: the word changes as the tick arrives, both
  ways, with no cross-fade, while the width eases.
- **The app bar follows the scroll.** `follows` on the app bar: it loses a point of height for each point
  scrolled, from `at-rest` to `condensed` over 16, with no recipe and no timing of its own. In Swift it is
  `PrismataComponents.AppBar.follows`. With reduced motion it changes at once.
- **Masonry lists `reorder`**: its tiles slide to their new places as reordering does.

### Fixed

- The code block's Copy was recorded as opening a slot on the leading side. The board draws its tick in the
  icon's place, as on the copy button, so its side is `replaces` and it has no size or gap.

## [5.10.0] - 2026-12-24

Prismata 5.10 publishes the native motion recipes the baseline draws: sheets, swipes, focus at room distance and
the rest, for every library that is not on the web. It changes no token and nothing the web plays.

### Added

- **The native motion recipes** (R-71): `tokens/native-recipes.json` (`@prismata/core/native-recipes`) publishes the eleven movements the baseline
  draws for phones, tablets, desktops and televisions, with the motion tiers and device classes. Each has its
  frames as numbers, material tracks, part-way frame and spring. In Swift they are `PrismataMotion.focusMove`
  and the rest, listed in `PrismataMotion.native`; `PrismataFrame` gains `reveal` and `grow`, and
  `PrismataRecipe` gains `leavingDurationRatio` and `criticalSpring`.

## [5.9.0] - 2026-12-23

Prismata 5.9 follows a baseline change Meridian approved: badges and key caps are framed in Frost, six places
keep their spacing floors, and the exclamation mark is drawn at the size of its sister signs. Interrupted
movements no longer jump. No token changes.

### Changed

- **Badges and key caps are framed in Frost**, as every static compact element is: Badge, Delta badge, Status
  badge, Discount badge and the keyboard key. In the component model and the web map their frame is `frost`
  (`pr-frost`); part names are the same. `.pr-status` on a `span` or `div` draws the status badge as the board
  does: a Frost pill 43 high, with no Haze pad and no sheen. Its symbol is its first child.
  A badge's Haze fill is raised and sits 2 inside its frame.
- In the web map, a raised or dipped Haze part keeps its form: `pr-haze raised` or `pr-haze dipped`. It was
  plain `pr-haze`.
- The copy button's tick, and its alert glyph, stand in the copy icon's own place, as the board draws them;
  `grows` says side `replaces`. No slot opens.
- **Six drawings keep their spacing floors**: the digital clock's and year picker's cells are wider, the compare
  table's difference dots sit inside the fill, the command bar's gaps are 16, the checkout steps' labels are
  centred, and the discount badge has 16 each side of its text.
- **The exclamation mark** (`alert`) is drawn at 12 beside the other signs, and has a small drawing, `alert-16`,
  whose dot is as heavy as its line.
- The baseline's board pictures are no longer in the repository. `node baseline/tools/boards-archive.mjs fetch`
  brings them from the release named in `baseline/record/boards-release.json`.

### Fixed

- `@prismata/core/motion` no longer uses a top-level `await`, which a zone.js Angular application's build
  refuses. It also loads on a server without failing.
- The web map no longer puts the `hidden` attribute on visually hidden content or a skip link at rest, which
  took them out of the accessibility tree and the tab order. A state named `active` is no longer `:active`.
- A resizable table's grip sits inside its own column's end, so the next header no longer covers half of it.
- A movement that interrupts another starts from where the element is, with its opacity and its shading, and
  not from its own first frame. A press let go early springs back from where it was, and a menu reopened
  while it closes no longer blinks out first. `presets.materialFrames` takes the shading as a fourth argument.

## [5.8.0] - 2026-12-23

Prismata 5.8 says which element each state's attributes go on, draws the resizable table's grip, and gives
small controls their full press area. It adds one token value, `target.min`, and changes none.

### Added

- **The web map says which element each state's attributes go on**: `states.<name>.on` gives the root, a part's
  path, or the trigger that opens the component. Before, a library had to work that out.
- **`--pr-target-min`** (44px) and `target.min` in `prismata.json`: the smallest press area.
- **The resizable table's grip and line**: `.pr-table-resizer` on a focusable separator in a header cell,
  and a line down the rows while
  `data-resizing` is on the table, at the distance the library sets in `--pr-table-resize`.
- `data-prismata-signal` on every signal state in the web map, which `prismata.css` needs to paint the pair.

### Fixed

- The web map no longer sets attributes that HTML or ARIA doesn't allow on that element, such as `disabled` on a
  container, `aria-invalid` on an image, or `aria-checked` on a progress bar.
- A table keeps its fill and its held first column when its scroller is an element inside the frame.
- The label of a checkbox or radio takes a press anywhere in 44px of height. Its drawn size is the same.
- In the web map, an app bar is a `<header>`, an affix a `<div>` and a skip link's own part is the `<a>`; a part
  inside a `<button>` is never a `<div>`.
- WebKit no longer paints compact Resin, status and navigation shadows in forced colours.

## [5.7.0] - 2026-12-23

Prismata 5.7 lets iPhone, iPad and Apple TV apps ship Prismata's sounds, draws tables as the baseline does,
and says how composite components answer the keyboard. It changes no token.

### Added

- **Keyboard behaviour for 14 composite components**, ruled by Meridian for every web library: `keyboard` on
  the component in `tokens/components`, and CONTRACT section 16. The index also says what a disabled item
  does, and what a floating part does when its trigger scrolls away.

### Changed

- **Tables are drawn as the baseline draws them.** The Haze fill sits one nest floor (16) inside the Resin
  frame, the header is one rounded band inside the fill, rows are 44 high with inset hairlines, and a raised
  or selected row is a pill. A table wearing `.pr-table-scroll` and `.pr-table` takes this with no change to
  its markup. A row's state is drawn by its last cell, so that cell can't be positioned itself.

### Fixed

- `PrismataSounds` builds into iPhone, iPad and Apple TV apps. Its folder of recordings was named
  `Resources`, which codesign refuses in those apps; it is now `Sounds`. A Mac build never showed it.
- A `<figure>` root and a range input no longer keep the browser's side margins, which pushed nine media
  components and three sliders past the edge of the screen.
- The web map no longer lists the avatar board's two example sizes as markup (`specimen: true`).

## [5.6.0] - 2026-12-23

Prismata 5.6 publishes its values as TypeScript numbers and the television distance, gives the Swift
model each part's drawn sizes, and fixes what the web libraries found in 5.4 and 5.5. It changes no
existing token. A library that generates its markup from the web map must handle `drawnBy: "root"`.

### Added

- **`@prismata/core/typed`**: every typed value of the Swift package and the Rust module, in TypeScript and
  as numbers, in the same shapes (a length is `{ pt }`, a colour `{ r, g, b, a }` from 0 to 1). For Prismata
  React Native and any library that draws without CSS; `prismata-tokens.ts` keeps its CSS strings.
- **The room** (R-70): Prismata at television distance as numbers in `prismata.json` `room` and in the
  typed exports. That is the grid and factor, the safe inset, the target, the focus rise, the shelf gap,
  and each type role's desk and room size.
- **`PrismataPart.layout`** in the Swift model: a part's own drawn numbers (icon size, width, height, ring size
  and stroke), with `iconSize` as a property. An icon button's 22 and a close button's 20 no longer need typing.

### Changed

- The library list names Prismata React Native and its package, `@prismata/react-native` (not yet published).
- CONTRACT section 1 lists the typed exports, Swift, Rust and TypeScript, beside the string exports. It no longer says there is no Rust export.

### Fixed

- A duration that a product's CSS build writes in seconds (`1s`, `.65s`) is read in milliseconds by the
  motion player. Before, it read as 1ms, so every movement played in about a millisecond.
- A native `dialog` or `[popover]` wearing Frost or Resin is no longer painted opaque by the browser, so its
  glass samples what is behind it.
- `.pr-slider` and `.pr-actions` keep a width in a parent that shrinks to fit (330px and 232px, the widths
  at which they lay out inline), and still narrow with a smaller parent. As size containers they measured 0.
- The loading ring of a search, combobox, autocomplete or cascader field stands at the front, as the
  inputs board draws it (`grows` side `leading`, growth pattern C).
- The web map nests no interactive element inside another: a component that is one button is that
  `<button>` (its part `drawnBy: "root"`), and a component with buttons inside is a container.
- A fixed-size component (the PIN input) takes its own width in `web/layout.css`, and its field shells
  drop the field's 200px minimum.

## [5.5.0] - 2026-12-22

Prismata 5.5 gives every web library core's reading of the model (the markup map, a layout stylesheet,
the motion player), fixes the select cue, and fixes what the libraries found while matching the
boards. It changes no token.

### Added

- **The web's reading of the model, for every web library** (Meridian, 22 December 2026).
  `@prismata/core/web/map` gives the element each role becomes, the class each part wears and the
  attributes each state sets. `@prismata/core/web/layout.css` holds each component's own layout under
  `pr-c-<id>`. CONTRACT section 15.
- **The motion player as `@prismata/core/motion`**, with types, so every web library plays a recipe's
  material tracks without copying the player.
- **A key for every library.** React, Vue, Svelte, Angular and Web Components each have their own key
  in the parity record and the library list, and share the web register. Its roles are ruled, terminal
  and border-beam are not applicable on the web, and it records which native entries and blocks the
  web carries.
- The components chapter documents growing and shrinking.
- `geometry.json` holds the paths a growth and a pattern's variant name (the growth gap, the danger
  rim), and `@prismata/core/core/spring` has types.
- **`PrismataHaptics`**, a Swift product of its own: every cue's haptic pattern in Swift's types, with its
  default, its landed pattern and the system pattern to fall back on.

### Fixed

- The main library's `select` is two keys: the last one comes up, then 90ms later this one goes down
  and seats, each the library's own release and tap (Meridian, 22 December 2026). Its haptic follows
  the same shape. This was 5.4.0's known issue, fixed here rather than in a 5.4.1 because this release
  also adds exports.
- A movement rests on the element's own shading: an arrival's material frames end, and an exit's begin,
  on the surface's own shadow rather than the level's token (`presets.materialFrames(recipe, shadows,
  own)`), so a toast no longer gains its top highlight in one step at the end.
- The dock's selection lays its tint over the dip, as the board draws it.
- A field shell takes its editor layout for an editor inside a scroll area, and its glyph-sized well
  for an inline icon (`<svg data-icon>`) as well as a sprite symbol.

## [5.4.0] - 2026-12-22

Prismata 5.4 makes how components size themselves, and how they make room for what their states bring,
part of Prismata rather than each library's guess. It adds the sound and haptic libraries, fixes the web
switch and the tap highlight, and changes no other value.

### Added

- **The sizing contract** (Meridian, 22 December 2026). Every one of the 284 components names how it
  takes width (one of six kinds), what it does with less than its minimum (one of nine rules), and its
  minimum and maximum, in the model, the catalogue, `prismata.json` `sizing` and every token export.
  `prismata.css` follows it, with each number as a `--pr-sizing-*` property and the classes
  `.pr-slider`, `.pr-actions`, `.pr-cards` and `.pr-measure`. CONTRACT section 10.
- **Components grow and shrink with their sub-elements** (Meridian, 22 December 2026). Every state
  that brings a ring, a tick, a message or a row names its growth in the model (`grows`): one of eight
  approved patterns, the axis and side, its size and gap, and the recipes that open and close the
  room. `baseline/record/growth.json` lists what is still to draw, and `tools/validate-growth.cjs`
  fails anything new that is neither modelled nor listed. CONTRACT sections 12 and 13.
- CONTRACT section 14: every change is drawn in the baseline first, then carried into core, then into
  the libraries.
- **Two optional sound libraries, for every platform.** `main` says what a hand just did; `gentle` is
  smooth tones, for anyone the main one sets on edge, misophonia included. Sixteen cues each. The
  recipes are `@prismata/core/sounds`, the renderer and player `@prismata/core/core/sound`, the
  recordings `@prismata/core/sounds/<library>/<cue>-<take>.wav`, and the Swift package has a
  `PrismataSounds` product. The specification bundle carries them too. Nothing loads them unless asked.
- **Every volume can be set**: overall, by material, by element, under a moving finger and by cue.
- **Haptic patterns** (`@prismata/core/haptics`), with what nine kinds of device are asked to play.
- **Sound, touch and motion land together.** Seven cues say when their animation arrives (`lands`), and
  `landed()` moves the contact there; `arrivals` has the time for every motion recipe.
- **The baseline's native additions** (R-68 to R-75), as new documents in `baseline/Prismata Native/`:
  29 entries, 16 blocks, 11 motion recipes, device profiles, room distance and television focus. Core
  does not publish their tokens or catalogue entries yet.
- CONTRACT section 11: a library offers sound and haptics, and never imposes them.

### Fixed

- The web switch is drawn as its board draws it: the dipped Haze well, the selected tint on the well,
  and the 20px thumb with its rim.
- A tap on a phone no longer draws the browser's highlight over a control.

### Known issue

- The `select` cue in the main sound library slides, which does not fit one button coming up while
  the next goes down. It is redrawn in the baseline and replaced in 5.4.1.

## [5.3.0] - 2026-12-22

Prismata 5.3 exports the icon set on every platform: as files and a sprite for the web, and as
path data for Swift, Kotlin and Rust. It adds exports and changes no value.

### Added

- **Every icon is exported, on every platform.** The package exports the sprite
  (`@prismata/core/icons.svg`) and every icon as a file (`@prismata/core/icons/<id>.svg`).
  Before, `exports` named only the manifest. Prismata's own 122 icons are now files as well as
  sprite symbols.
- **The icon set as path data.** `@prismata/core/icons/geometry` holds each icon as stroke and
  fill paths on the 24-unit grid, using only absolute M, L, C and Z. The same data is generated
  for Rust (`@prismata/core/rust/icons`) and Kotlin (`@prismata/core/kotlin/icons`), and as the
  Swift package's new `PrismataIcons` product, which draws an icon in SwiftUI. Lucide's ISC
  notice travels with each form.

### Fixed

- The components chapter gave icons a 1.8px stroke. It is 2px at every size (IC-1.5).

## [5.2.0] - 2026-12-22

Prismata 5.2 completes the Swift package, so that Prismata SwiftUI can draw a component from core
alone: the materials' paint, the motion, the component model and the resolver. It adds exports and
changes no value.

### Added

- **The Swift package carries the rest of Prismata's values** (Meridian, 22 December 2026). Beside
  the tokens, `PrismataCore` now holds the palettes by name and mode, the glass bend, the elevation
  and state recipes, every motion recipe and preset as numbers, the sizes the component model names,
  and the component model itself, with each component's parts and states as enums.
- **`PrismataResolver`**, a Swift port of `resolve()`. It returns typed paint in the order the
  baseline draws it, and the tests hold it to `tokens/conformance/resolver.resolve.json`.
- **`light.plastic`, `light.resinSheen` and `light.frostGrain`** in `prismata.json`: where Plastic's
  three lights sit and how far they reach, Resin's sheen and the size of Frost's grain tile. They
  were only in `prismata.css`.

## [5.1.0] - 2026-12-22

Prismata 5.1 publishes what the native libraries asked for (prismata#77): typed Swift and Rust
exports, the Swift package through its own repository, conformance vectors, the model's
geometry, keyframes as numbers, the overlay and dismissal presets, and the glass bend. It also
draws the button's light as the baseline does, gives the rich text editor its R-50 rim, and
records each catalogue entry's device classes.

### Changed

- **A check marks the selected option in an option list**, as the boards draw it for select,
  combobox, autocomplete and multi select. CONTRACT §4 and `components.md` name that exception.
  Everywhere else a check still never means "selected".
- **`ambientPolicy` is removed from `motion-recipes.json`.** CONTRACT §8 governs: ambient
  motion is deferred (Meridian, 22 December 2026).
- **The rich text editor's shell follows R-50.** Its well sits the field rim inside the shell
  (12pt comfortable, 4pt compact), as every field's does, where it sat 9px inside at both
  densities (#71).
- **The button's light is the narrow band the baseline draws** (Meridian, 21 December 2026).
  The sheen's stops sit where Sketch draws the record's, at 30.4%, 42.36%, 48.6% and 57.44%,
  where the web drew 20%, 43%, 55% and 72%. `prismata.json` publishes them as `control.light`,
  and the typed exports as `buttonLight`. Against Sketch's export of the all-palettes button
  board, the glass is within 1.65 / 0.84 levels in light (was 1.85 / 0.93) and 1.39 / 0.74 in
  dark (was 2.26 / 1.54). The hover rings read about 0.4 L* stronger (D-44).
- `states.json` says how to read its shadow layers as the baseline draws them (native export
  request, section 4).

### Added

- **Device classes in the catalogue.** Every entry has `classes`: the device classes it suits,
  from phone, tablet, desktop and tv. 39 entries leave out tv, because a remote cannot drive them
  (a pointer, a file, a clipboard, long typing or a free drag; D-6). Libraries read it in place
  of keeping their own (Meridian, 22 December 2026).

- **The Swift package is published.** Each release pushes `packages/swift` to
  `boomerbowser/prismata-swift` with a tag such as `5.1.0`, so a project adds
  `.package(url: "https://github.com/boomerbowser/prismata-swift.git", from: "5.1.0")`
  (Q-3 A; Meridian, 22 December 2026).

- **`@prismata/core/geometry`** (`tokens/geometry.json`): every geometry path the component
  model names, with the baseline record's value at that path, its unit and the parts that use
  it. Before, 40 of the 42 paths resolved only in `baseline/record/seed.json`, which no package
  ships (N-3 of the native export request).
- **Keyframes as numbers.** Every recipe in `motion-recipes.json` carries `frames` beside its
  CSS `keyframes`: each keyframe by property and offset, with lengths in pt, angles in degrees
  and clips as shapes. A deformation that keeps its area is one `stretch`, so it keeps its area
  at every instant of an interrupted motion (N-5).
- **`@prismata/core/presets`** (`tokens/presets.json`): the `overlay`, `overlay-out` and
  `dismiss` presets the dialog and its scrim name, as data. Each has its duration, easing, a
  fitted spring with its SwiftUI and Compose forms, and its keyframes in CSS and as numbers for
  every flow direction, soft or clipped flow and anchored or falling dismissal. It is written by
  running `presets.js`, so the code and the data cannot disagree (N-6).
- **The glass bend in `prismata.json`** (`material.bend`): Resin's and Frost's edge bend, with
  the table by short side and how to read it, including the corner rule. Before, it was only in
  the web's register, `surface-recipes.json` (N-4).
- **Conformance vectors** (`@prismata/core/conformance/*`, `tokens/conformance/`): what core's
  JavaScript returns for seeded, deliberately hostile inputs, for each function a port must
  reproduce. That covers preferences, the resolver, palettes and action roles, contrast, state,
  modality, presets and shadows, material frames, springs, fidelity and the glass bend. They are
  generated by running the package itself, in the format Prismata Rust already reads (N-2).
- **Typed exports for Swift and Rust.** `packages/swift` is the Swift package `PrismataCore`,
  and `exports/prismata-tokens.rs` (`@prismata/core/rust`) is one Rust module. Both hold
  every token with its type and unit: colours, lengths in pt, durations in ms, curves and
  shadows in layers. They also hold the spacing floors and the resolved control states per
  palette and mode. Each release attaches the Swift package as `PrismataCore-<version>.zip`.
  The string exports (`.ts`, `.swift`, `.kt`) are unchanged (N-1).

## [5.0.2] - 2026-12-21

### Documentation

- The specification no longer points to the 17 September screenshots or the
  Prismata 3 design as a reference. `materials.md` and `principles.md` name the Sketch
  baseline and its pictures, and the token files' `basis` names the baseline (R-58).
- The repository now holds every board of the baseline's ten documents at 0.5×, in
  `baseline/record/boards/`. They are exported from copies of the documents and held to
  their SHA-256 manifest. The Crystal-era captures and example pages in `proposals/`
  are removed (Meridian, 21 December 2026).

## [5.0.1] - 2026-12-21

### Fixed

- The travelling selection pill (`.pr-indicator.pill`) in a dock, tab strip, segmented control
  or bottom navigation is drawn dipped under the selected tint, as the baseline draws the
  selected segment and as core already drew it without a pill. In 4.0.0 and 5.0.0 the pill kept
  3.x's solid primary while its label had moved to `on-primary-soft`, which left the selected
  label at 1.1 to 2.9:1 across the eight palettes in both modes. It is now at least 7.8:1.

## [5.0.0] - 2026-12-21

Prismata 5.0 removes every reference to the outside platform materials Plastic, Frost and
Resin were once compared with (Meridian, 21 December 2026). It is a major release because
the vendor-named aliases and primitives are removed without a deprecation period. Nothing
else in the public contract changes; the values and the rendering are the same as 4.0.0.

### Removed

- Every reference to the outside platform materials Prismata's materials were once
  compared with. The documentation no longer names them, and the `materials` catalogue in
  `tokens/prismata.json` no longer has an `inspiration` field. The vendor-named Frost and
  Plastic aliases (one class and four variables) are gone without a deprecation period,
  as Meridian ruled on 21 December 2026. Use `.pr-frost`, `--pr-frost-fill`,
  `--pr-frost-blur`, `--pr-frost-saturation` and `--pr-plastic-inactive`.
- Frost's two primitives are now `primitive.material.frostBlur` and
  `primitive.material.frostSaturation`, and the flat file's inactive Plastic colour is
  `material.plasticInactive`.

### Documentation

- The specification no longer sends readers to the reference site's Playground, which
  Meridian retired on 21 December 2026. Passages that pointed at it now point at the
  site's palette menu, its component pages or the live compositions on the page itself.

## [4.0.0] - 2026-12-20

Prismata 4.0 follows the Sketch baseline (R-58), realigned in eight stages that are each recorded
in `proposals/`. Every catalogue component, 284 of them, now has a live, platform-readable
schema; the web is measured against the boards (B-7); and CI checks the baseline from its
documents without Sketch. It replaces 3.x as `latest`; 3.x is deprecated and
kept on the `3.x` branch.

### Known difference

- **Glass on the web is the closest approximation, not full parity.** Measured against
  Sketch's own export, the button board's glass is within 1.85 and 0.93 levels (outer, inside)
  in light and 2.26 and 1.54 in dark, against the B-7 tolerance of 1.3 and 0.7. Values, depth,
  motion and overlay values match exactly. Full parity is open issue D-43, for a release after
  4.0 (Meridian, 20 December 2026).

### Changed

- **The Rust library's scope and name, by Meridian's ruling of 2 December
  2026.** It is Prismata Rust, and it targets phones, tablets, desktops and
  televisions: Windows, Linux, macOS, iOS, iPadOS, tvOS, Android and Android
  TV. It was planned as "Prismata for Rust", a desktop library for Windows and
  Linux on one toolkit. No toolkit is chosen: the library owns its components
  and is hosted. `libraries/rust/PARITY.md` records the ruling, what it
  replaces and what is still open. The library contract's spring and shader
  rows name Rust on every system it targets. Nothing in the tokens, recipes or
  catalogue changes.

## [4.0.0-alpha.2] - 2026-12-16

The second 4.0 pre-release, so the web libraries and the documentation site build against the
preferences fix below. Like alpha.1 it goes out under `next`, through CI, once Meridian tags it.

### Fixed

- **`core/preferences`** clamps atmosphere to 15–100, as the record and `Prismata.normalize`
  have since 4.0 (R-52 3A); alpha.1 still clamped it to 3.x's 90. It also keeps the `overlay`
  choice (`CHOICES.overlay`: `glimmer`, `reverie`, `oasis`, `aura`, `sky`; R-20). A check now
  reads every headless range from the record and the resolver, so they cannot drift again.
- `CONTRACT.md` §3, the catalogue's opening line and `parity.json`'s description name Apple's
  HIG, Material 3 and Fluent (B-11), and point to `platforms/<platform>.json` for availability (B-8).

## [4.0.0-alpha.1] - 2026-12-15

The first 4.0 pre-release (P-16, P-50 A), cut at the end of the realignment's stage 6 so the
web libraries' conformance (stage 7) builds against a stated version. It is not published:
the release goes out through CI when Meridian says so.

The work for 4.0.0, on the `next` branch. Core's values now follow the approved Sketch
baseline, including glass brightness and measured refraction, the five overlays of the
Mirage family, raised and dipped Haze and Stone elevations, Resin dialogs with
`.pr-dialog-reading`, `.pr-frost-haze` static frames, and stacking enforcement; the states
and their neumorphism, motion, the spacing floors and colour atmosphere, every Haze and Stone
component framed, and the platform register. The web libraries' conformance comes next.

### Added

- **Ember, Graphite and Fog**, three new palettes (R-33).
- **Resting shadows as data**: `elevation` in the token file, for each level and mode, plus
  `raised` and `dipped` Haze and Stone (`--pr-shadow-raised`, `--pr-shadow-dipped`, `.dipped`, R-27, R-38).
- **Five overlay options in the Mirage family**: `glimmer` (default), `reverie`, `oasis`, `aura`,
  and `sky`, set via `data-prismata-overlay` / `Prismata.normalize` / `exportCSS`, with
  `--pr-overlay-<name>-accessible` `0.88` fallbacks (R-14, R-20, R-60), `state.overlayFor` (R-21),
  and `--pr-dialog-rim` (R-53).
- **Static frame `.pr-frost-haze`** (with `.count`) for static Frost/raised-Haze labels and badges,
  and `.pr-dialog-reading` for the 18px-radius Haze reading surface inside the new Resin `.pr-dialog`.
- **Measured edge refraction (`BEND`)** in `assets/core/fidelity.js` (`bendAt`, `bendMap`,
  `bendSupported()`) with `--pr-glass-brightness` (`1.06` light, `0.96` dark) on Frost/Resin
  panels, controls, overlays, and open native `<dialog>` backdrops (`--pr-overlay-bend`).
- **Neutral state inputs as data** (Stage 3): `control.states` (hover, pressed, loading, with their
  elevation layers, offsets, light opacity, pad squeeze, convex gradient and face), `control.selectedTint`
  (primary-soft, 85% light / 100% dark), `control.darkProposals` (R-44 1A to 5A, with the P-41 A neutral
  rule), `control.skeleton` (40% glint, light and dark, 1200ms), `component.progressBar.stillSegment`
  (R-13) and `light.resinInnerLight`, in `prismata.tokens.json` and `prismata.json` (R-3, R-6, R-8,
  R-11 to R-13, R-31, R-39, R-44, R-50).

- **The states, drawn on the material** (Stage 3; R-3, R-6, R-8, R-11 to R-13, R-28, R-31, R-34,
  R-35, R-39, R-40, R-44 1A to 5A, R-48 19A, R-50, R-51 2a; P-38 A to P-41 A). The resolver writes
  the four button state lists for every palette, mode and elevation (outer layers scaled, inner
  ones fixed, aligned slot by slot so a change is animated layer by layer), the convex shell and
  the face, the selected tint, the dark wash, danger rim and inner light, the skeleton's bone and
  band, the loading ring's inks, and each loading track's delay. Hover lifts 1px and domes, with
  the face across the whole shell (`.pr-button-face`, P-39 A); pressed travels 2px and squeezes
  the pad 1px; `aria-busy` holds with a 25px ring slot opened on three tracks, centred with no
  gap on `.icon-only` (R-50); a group's segments stay on its plane. Selected controls are dipped
  with `primary-soft` over the pad (85% light, 100% dark); swatches dip and take a ring (16A).
  `[data-prismata-state]` draws rest, convex, dipped, selected, held, quiet, raised and lift on
  any control; raised is the face and a 1px lift at rest. The skeleton is bone with one 40% band
  across the group. Reduced motion holds the ring at rest (R-12), an indeterminate bar on a
  centred 40% segment (R-13), and the skeleton on its bone.
- **`@prismata/core/states`** (`tokens/states.json`): the ten families, the family of each of the
  1,012 catalogue states, the neutral recipes and the resolved layers for every palette and mode
  (P-38 A); and `STATE_FAMILIES` and `stateFamilyFor` in `@prismata/core/core/state` (P-40 A).
- **`pressed`** for `button-group`, `copy-button`, `rating` and `file-input` (R-48 19A).
- **Every Haze and Stone component framed** (Stage 6; R-9, R-10, P-49 A): standalone components in
  Resin when interactive and Frost when static; sub-parts name the framed parent they sit in
  (`partOf`), and `validate-stacking` fails anything else. The waiver list is retired.
- **The platform register** (Stage 6; B-8, B-9): `platforms/<platform>.json` for web, iOS, macOS,
  Android, Windows, Linux and TV, with the availability vocabulary and its governance checked by
  `tools/validate-platforms.cjs`; the catalogue's benchmarks add HIG, Material 3 and Fluent (B-11).
- **Spacing floors and the field rim** (Stage 5; R-41, R-46, R-50, P-47 A): the floors per density
  and small controls' values as data and as `--pr-floor-*` tokens, published paddings clamped to
  them, `tools/check-spacing.cjs` failing the build under a floor (S-13), and a 12pt field rim
  (4pt compact) for the 22 text fields and selects and the three commerce fields.
- **Colour atmosphere 15 to 100** (Stage 5; R-52, R-54, P-46 A): every level drawn exactly as the
  baseline's formula (backdrop alpha, light and shade chroma kept at max(t, 0.5), fixed roles
  unchanged), checked against `baseline/tools/atmosphere.mjs`; a plain-CSS scope where relative
  colour is supported.
- **Motion as the baseline rules it** (Stage 4; R-42, R-45, MD-43, MA-1, NM-2, R-7, 19A): 67 recipes
  from the record (`tools/sync-motion.cjs` keeps them so), each twice as long and deep, eleven
  redrawn to keep their volume and seven added (`release`, `hover-out`, `raise-complete`,
  `dialog-in`, `dialog-out`, `popover-reposition`, `window-resize`); menus, popovers, tooltips
  and toasts move as Frost; material `tracks` (bend, depth, tint, groove) and a part-way frame on
  each recipe, played by the runtime through `presets.materialFrames` (P-43 A, P-44 A);
  `loading-in` and `loading-out` with R-7's three parts; the timing rules T-1 to T-5 as data
  (`motion.timingRules`) and enforced (P-45 A).

### Changed

- **The Sketch baseline is the authority** in the contract and the specification (B-3, B-10):
  measured against the baseline, upstreamed into the baseline first; the September screenshots
  are the record of 3.2.

- **Atmosphere's scale is 15 to 100, default 100** (R-52, P-48 A); 3.x's 15 to 90 read a level as
  0.9 of it, so 100 is 3.x's default look.

- **The small timing tokens are twice as long** (R-42): press 240ms, state 426.67ms, spatial
  586.67ms, exit 320ms. Compositions, loops, the modal departure and the travel distances keep
  theirs. Loading keeps R-7's 340 and 380ms through its own track tokens.

- **Selected buttons and controls are no longer filled with the primary**: they are dipped and
  tinted, and the label keeps its ink (R-31, R-39, R-40).
- **Checkboxes, radios and `.pr-choice`** are a Resin box on the float with a dipped well, tinted
  with an `on-primary-soft` mark when on; **fields** rest on the float with a dipped field (9A);
  **range** tracks are dipped wells and thumbs Resin shells. No resting control draws white in
  dark (R-34, R-44 4A).
- **Reduced motion's still frames** follow R-12 and R-13 (a ring at its rest arc, a centred 40%
  segment) where 3.x showed the whole track.
- **The `full` tier's pointer light** is drawn over a state's own images instead of replacing
  them.

### Removed

- **Amethyst** (R-33). A stored choice of it falls back to the default, Prism.
- **Core's darkened Mirage blur/saturation/brightness/fallback tokens** (`--pr-mirage-blur`,
  `--pr-mirage-saturation`, `--pr-mirage-brightness`, `--pr-mirage-fallback-fill`) and unmeasured `lens` (`data-pr-lens`, `lensMap`, `lensSupported`), replaced by the Mirage family overlays and `data-pr-bend` / `BEND`.

### Upgrading from 3.x

- **3.x dialogs**: `.pr-dialog` is now a Resin frame (34px radius, 16px padding, `--pr-dialog-rim`, float shadow). Move headings and scrolling `.pr-dialog-body` into `.pr-dialog-reading` (Haze, 18px radius), leaving actions on Resin 16px below. Legacy dialogs without `.pr-dialog-reading` receive an automatic 16px-inset Haze pad (`::after`) so existing markup remains readable.
- **`.pr-haze.raised`**: now reads `--pr-shadow-raised` (with R-38 palette lights in dark mode) rather than borrowing `--pr-shadow-float`.
- **`data-pr-lens`**: replaced by `data-pr-bend` (and `data-pr-overlay-bend` on open modal dialogs).
- **Panel `::before` backdrop isolation**: moving `backdrop-filter` onto `::before` on `.pr-frost`, `.pr-resin`, `.pr-dock`, and `.pr-table-scroll` means `position: fixed` descendants inside those panels now position against the viewport rather than the panel.

### Changed

- **Every colour of every palette.** The eight palettes are drawn by one rule (R-33). The
  second button is a kindred colour, so in some palettes it sits close to the first.
- **The status colours** are bolder: green, yellow, red, and blue for information, the same in
  every palette (R-30).
- **Resin's blur is 6px**; it was 20px. Frost's is unchanged, so the two are easy to tell apart
  (R-1).
- **Dark mode's resting edges.** Shadows are darker than the ground, and the edge lines carry
  the palette (R-29, R-34). Light mode's shadows keep their form.
- **The contrast check also holds the Sketch baseline's own 40 pairs** per palette and mode.
  Seven older cases, out of 3,120, are named exceptions (R-59): the Resin scrollbar thumb on
  `surfaceAlt` in light Harbor, Ion and Fog (2.95 to 2.96 of 3), and Graphite's authored text
  in dark mode over pure white and pure yellow (4.14 to 4.44 of 4.5). The baseline measures
  both colours on the ground they are drawn on, where they pass.
- **Token values are edited in `baseline/record/values.json`**, and every token file is
  generated from it.
- **The package's folder in this repository is `packages/npm/`.** It was `core/`. Nothing
  a consumer imports changes. `repository.directory` in the manifest, and the comments and
  documents in the package that name a file of this repository, give the new path.

## [3.2.2] - 2026-12-03

### Fixed

- **The specification no longer calls itself Prismata 2.0.** `docs/principles.md`
  opened with "Prismata 2.0 is Meridian Digital's reusable design system", and
  the library contract in the specification bundle said "Prismata 2.0 ships no
  ambient motion" and "a platform implementing Prismata 2.0". Both were written
  for 2.0 and read as a statement of the current version. The opening comment
  of `prismata.css` said "Prismata 1.0" for the same reason. Each now says
  Prismata, with no number. No token value, class, material or recipe changes;
  the generated files differ only in the version they state.

## [3.2.1] - 2026-12-01

### Fixed

- **The library states its own version.** The token source carried the
  version as a literal, and it stayed at 2.0.0 from September: through 3.2.0,
  `Prismata.version`, the header of every exported theme, the `version` in an
  exported JSON theme and the banner of every generated token file said 2.0.0.
  The token build now stamps the version from `core/package.json`, the one
  place a release is numbered, and a contract test holds the two together.
- **`Prismata.exportCSS` accepts a generated palette.** It looked the
  palette's name up among the six authored palettes and threw on a palette
  from `generatePalette`, which `normalize` and `resolve` have accepted since
  3.1.0.
- **The icon gallery loads from an installed package.** `icons.md` addressed
  its manifest as `../core/assets/…` and `icons.js` the sprite as
  `../assets/icons.svg`, both relative to this repository's layout, not the
  package's. The manifest is `../assets/icons/manifest.json`, like every
  other link in the specification, and the sprite is found beside the
  manifest's folder.

## [3.2.0] - 2026-11-30

### Added

- **`.pr-scroll-contain`** holds a scroll inside a surface that floats over the
  page, such as a menu or a drawer. It is what the scroll classes did
  unconditionally before; a product that relied on that for an overlay adds
  the class.
- **Prismata React's documentation site** is live at
  https://prismata-react.vercel.app. The library registry records it as
  React's `documentation`, so the adoption table and the preview's Platforms
  page link to it.
- **Rust is a planned platform:** the desktop library for Windows and Linux.
  `@prismata/core/libraries` lists it beside React Native, SwiftUI and Jetpack
  Compose. `libraries/parity.json` has a `rust` column, with every component
  `not-started`, and `libraries/rust/PARITY.md` is its preliminary parity
  guide. The library contract's token, spring and shader sections say how each
  reaches it. It has no Rust token export yet.

### Fixed

- **A scroller no longer stops the page from scrolling.** `.pr-scroll`,
  `.pr-scroll-frost`, `.pr-scroll-resin` and `.pr-table-scroll` set
  `overscroll-behavior: contain`, and a browser honours that on an axis the
  element has nothing to scroll in. A swipe or a wheel turn that started over a
  table, a code block in prose or a side panel that fitted its space did not
  move the page. On a phone, where a table fills the screen, the page appeared
  to be stuck. Containment now follows where a surface sits. A scroller in the
  page's flow chains to the page. `.pr-table-scroll`, `.pr-scroll-x`, a code
  block in `.pr-prose` and the editor toolbar contain the inline axis alone. A
  dialog still contains both axes.

## [3.1.0] - 2026-11-28

### Added

- **Generated palettes.** `@prismata/core/core/palette` generates a complete,
  contrast-checked palette for both modes from any brand colour, with a tested
  secondary action pair. The resolver and the preference normaliser accept it
  in place of a palette name. `checkPalette` reports every floor for authored
  and generated palettes alike.
- **Atmosphere styles.** `data-prismata-atmosphere`: `aurora` (default),
  `horizon`, `spotlight`, `mesh`, `still`. Plastic's atmosphere is now the
  inheritable `--pr-atmosphere-image`; baseline rendering is unchanged.
- **Fidelity tiers.** `@prismata/core/fidelity` (stylesheet) and
  `@prismata/core/core/fidelity` (resolution, device rules and the runtime):
  `baseline`, `full` (rim lensing, tracked specular) and `lite`
  (no live backdrop blur). Accessibility settings always render baseline.
- **`u_radius`** is declared in the shader manifest's uniform contract; every
  shader already read it.
- **A secondary action colour in every palette.** All six authored palettes carry
  `secondary`, `onSecondary`, `secondarySoft` and `onSecondarySoft` per mode
  (`--pr-secondary` and partners). They are the companion's tones, fitted to
  each palette's own grounds by the generator's `actionRoles`
  (`tools/derive-secondary.cjs`), and clear the same floors as the primary pair.
  No existing token value changed.
- **`.pr-button.secondary`** is restored: an opaque reading fill in
  `--pr-secondary` with `--pr-on-secondary`, for an action of lower rank beside
  the one primary. Withdrawn on 22 September 2026, it returns by Meridian's
  ruling of 28 November 2026 now that the colour is defined and tested.
- **Prismorphism** is the name of Prismata's aesthetic, in `principles.md`.
- **Variants in the surface recipes.** `surface-recipes.json` publishes each
  surface's atmosphere styles and fidelity tiers under `variants`, and a
  top-level `fidelity` record with the lens parameters (`LENS` in
  `core/fidelity`) for native ports. Base recipes and fallbacks are unchanged.

### Changed

- **`colors.md`**: "There is no secondary colour" is replaced by "The secondary
  colour", which keeps the withdrawal as history.

## [3.0.0] - 2026-11-26

Crystal is now Prismata, published under its own npm scope. Nothing about how
it looks or moves has changed: every value, material and recipe is the same as
2.10.1. Only the names have.

### Changed

- **The package is `@prismata/core`.** `@crystal-ui/core` is deprecated and
  stays installable at 2.10.1. Every subpath export keeps its path.
- **The prefix is `pr-`.** Every class, custom property and attribute that
  began `cr-` now begins `pr-`: `.cr-haze` is `.pr-haze`, `--cr-primary` is
  `--pr-primary`, `data-cr-scroll` is `data-pr-scroll`.
- **The `data-crystal-*` attributes are `data-prismata-*`:** `data-prismata-mode`,
  `data-prismata-modality` and the rest. The cascade layers are
  `prismata.reset`, `prismata.base`, `prismata.component` and
  `prismata.override`.
- **The files are named for Prismata:** `assets/prismata.css`,
  `assets/prismata-theme.css`, `assets/prismata.js`, `tokens/prismata.json`,
  `tokens/prismata.tokens.json` and `exports/prismata-tokens.{ts,swift,kt}`.
  The subpath exports (`/css`, `/theme`, `/flat`, `/tokens`, `/resolver`)
  point at them, so imports through an export need only the new scope.
- **The globals are `window.Prismata`, `window.PRISMATA_TOKENS`,
  `window.PrismataMotion`, `window.PrismataEngines` and
  `window.PRISMATA_MOTION_RECIPES`,** and the TypeScript types are
  `PrismataToken`, `PrismataPresetName` and so on.
- **The specification bundle on each GitHub release is `prismata-spec-<version>.zip`.**

### Migrating from 2.10.1

Replace `@crystal-ui/core` with `@prismata/core`, then `cr-` with `pr-` and
`crystal` with `prismata` (in each capitalisation) in class names, custom
properties, attributes, layer names and globals.

## [2.10.1] - 2026-11-22

### Fixed

- **A vertical dock is no longer a capsule.** `.cr-dock` drew a 999px radius,
  which is a pill for one row of buttons and a capsule for a column of them:
  the strip's ends curved in faster than the first and last pill, and the
  selected pill poked out through the strip (Crystal React's vertical tabs).
  The radius is now concentric with the pills inside: half a 52px button plus
  the 9px padding and the 1px border (`calc(26px + 9px + 1px)`), and 7px of
  padding under 600px. One row looks exactly as before. A contract check
  fails on a capsule radius.

## [2.10.0] - 2026-11-17

Focus rings only when they are needed (ruled 17 November 2026). Accessibility
is balanced against the people who do not need a given signal: a ring is for
someone moving with the keyboard, and after a click it was noise, around every
field clicked into and every list a click opened.

### Added

- **`core/modality.js`** (`@crystal-ui/core/core/modality`, with types): records
  the input modality on the document element as `data-crystal-modality`,
  `pointer` after a pointer is pressed and `keyboard` after Tab, F6, F10 or a
  navigation key outside a text field. Typing, a caret moved with an arrow and
  a modified shortcut change nothing. A classic script starts it by itself; a
  module calls `watch(document)`.

### Changed

- **Every focus ring waits for keyboard modality.** The ten rules that draw one
  (the reset ring, the component-layer ring, the field shell's `:focus-within`
  ring, the dock's radio label) stand behind
  `:root:not([data-crystal-modality=pointer])`, inside `:where()`, so no
  specificity changes. A page that does not load the script draws every ring
  as before. A contract check fails on a ring rule written without the gate.

## [2.9.0] - 2026-11-17

### Added

- **The library registry**, `tokens/libraries.json`, exported as
  `@crystal-ui/core/libraries`: one entry per platform in
  `libraries/parity.json`, planned or built, with its package, registry,
  repository and documentation. Crystal React (`@crystal-ui/react`, alpha) is
  built; React Native, SwiftUI and Jetpack Compose are planned. A contract
  check holds the registry to the parity platforms. The adoption chapter
  renders it as "Component libraries", and the specification bundle carries
  it. A library's version is not recorded, because it is the package's own:
  the sites that show it resolve it when they build.
- **Release notification.** The publish workflow tells crystal-preview and
  Crystal React that a version is on the registry, when a
  `CRYSTAL_FOLLOWERS_TOKEN` secret is set; each follows Crystal on its own
  hourly check either way.

## [2.8.1] - 2026-11-17

Catalogue corrections from Crystal React's surface measurement (R-A2). Under
the R-28 ruling a library's deliberate drawing is a correction the standard
takes in; these four entries named a surface the component deliberately does
not wear. No stylesheet or token changes.

### Changed

- **Timeline**: Resin markers (`.cr-resin.flat`) on a 2px connector drawn in
  `--cr-haze-fill`; surface `resin`, was `indicator` and `haze`. The markers
  carry a number or a glyph and a status colour, which the 20px indicator does
  not, and the connector is a line, not a surface.
- **Skeleton**: the alternate surface with the luminance sweep; surface
  `none`, was `haze`. A placeholder is not a reading surface.
- **Drop indicator**: a 2px line in the primary, or the danger ink where the
  drop is refused; surface `none`, was `haze`. It is a control affordance.
- **Data table block**: the table surface; surface `table`, was `table` and
  `frost`. The block opens no overlay of its own; one the product opens from
  its toolbar brings its own surface.

## [2.8.0] - 2026-11-17

The choice box as a class (R-28, phase 2). Crystal React now wears Crystal's
material everywhere: its audit counts no hand-written backdrop filter and no
material mixin, and a test holds both at zero. The one surface it could not wear
was the checkbox, the radio and the switch, which Crystal paints only on the
native input, while React Aria keeps that input hidden and draws the box on its
own element.

### Added

- **`.cr-choice`**: the native checkbox's box on any element, with the control
  light, the rim, the Resin blur and the three-part shadow at the published
  size and radius. `.radio` makes it a circle, and a switch's track is the
  same box at the track's size with the pill radius. The mark inside it, and
  the colour a selected box takes, are the component's.
- **`.cr-choice.outline`**, published as drift by the R-28 ruling: the
  `--cr-outline` boundary in place of the rim, the plain Resin fill with its
  saturation, and a single inset rim, which Crystal React's checkbox and radio
  have drawn since 2.1.

### Fixed

- **The native checkbox, radio and switch in opaque mode and under reduced
  transparency.** They had no route for either, and kept their Resin blur where
  every other Resin surface became the surface. They now take
  `--cr-surface` with no backdrop filter, as `.cr-choice` does. A switch that
  is on keeps its primary-soft track.

## [2.7.0] - 2026-11-17

The material variants (R-28, ruled 16 November 2026). Every surface the React
library had written by hand, because Crystal had not published it, is now a
named variant of the surface it modifies, so a platform library wears it
instead of redrawing it. Where the library's surface had drifted from the base
recipe, the drift is published as the variant, by the same ruling. Nothing
changes on a page that wears none of the new classes, except the Mirage
correction below. The plan is
`proposals/2026-11-16-library-material-upstream.md`.

### Added

- **Haze variants.** `.cr-haze.inset`, a reading card with no border box and
  its fill inset by `--cr-haze-inset`, with no shadow under the fill;
  `.cr-haze.flush`, the same filled to its own edge; `.cr-haze.flat`, the fill
  on the element with no feather or layer, for rows, and `.flat.sunken`, which
  falls back to `--cr-surface-alt` instead of `--cr-surface`, for
  placeholders; `.cr-haze.raised`, the fill with the float shadow.
- **Frost variants.** `.cr-frost.pane`, the content radius; `.cr-frost.flat`,
  no grain; `.cr-frost.docked`, no rim, radius or shadow, for an app bar or a
  sidebar; `.cr-frost.sheet`, the `--cr-edge` rim, the content radius and the
  float shadow, for a drawer; `.cr-frost.reading`, a Haze reading fill on
  `::after` inset by the new `--cr-frost-reading-inset` (default
  `--cr-haze-inset`), for a toast or a popover. `.flat` composes with `.pane`,
  `.docked` and `.sheet`.
- **Resin variants.** `.cr-resin.flat`, no sheen, for a step or timeline
  marker; `.cr-resin.divider`, the fill
  and blur only, for the handle between resizable regions, falling back to
  `--cr-outline` with no backdrop and to CanvasText in forced colours.
- **`.cr-field-shell.block`**, the field shell as a block that fills its row.
- Each variant that restates a fill or a border carries its own opaque,
  reduced-transparency, no-backdrop and forced-colours routes, and is listed in
  `tokens/surfaces.json` under its surface's `also`, so
  `tokens/surface-recipes.json` publishes its recipe as values for every
  platform. A contract check holds each variant's recipe in every mode.

### Fixed

- **The bare control, the navigation entry and the drag handle in opaque
  mode.** The coat's opaque route, `[data-effects=opaque] :is(button, …)`,
  (0,2,1), outranked the (0,2,0) recipes that take the coat off a `<button>`
  and gave them the opaque surface: a white pill where a chevron or a quiet
  icon button should have drawn nothing, and, because the route sets the
  `background` shorthand, a drag handle with no grip. The route now excludes
  `.cr-bare`, `.cr-nav-item` and `.cr-drag-handle` inside `:where()`, so its
  specificity is unchanged. Found by the React library's before-and-after
  measurement for R-28.
- **`tools/build-surface-recipes.cjs` reads `:not()`.** A rule with `:not(x)`
  now reaches an element that does not wear `x`, as the browser applies it;
  before, any such rule was left out. The only recipe that changes is the bare
  control's: its resting shadow is `none`, from `.cr-bare:not(:focus-visible)`.

### Changed

- **Mirage in opaque mode.** `.cr-mirage` and a dialog's `::backdrop` take
  `--cr-mirage-fallback-fill` with no backdrop filter under
  `[data-effects=opaque]`, as they already did under reduced transparency. The
  opaque setting asks for no translucency, and the scrim was the largest
  translucent area left on screen. Pages not in opaque mode are unchanged.

## [2.6.0] - 2026-11-16

The travelling selection pill, by Meridian's ruling (a) on D-37. Nothing
changes on a page that does not place a pill: `crystal-theme.css` is
byte-identical, and every strip without one paints its selection as before.

### Added

- **The selection pill (C-M3, D-37 ruled (a)).** One `.cr-indicator.pill`,
  `aria-hidden`, inside the plane of tabs, a segmented control, the dock,
  bottom navigation or a toggle button group (`.cr-dock`, `.cr-dock-inner` or
  `.cr-group`). It is placed from five measured properties,
  `--cr-pill-x`, `--cr-pill-y`, `--cr-pill-width`, `--cr-pill-height` and
  `--cr-pill-radius`, and drawn only once placed (`data-placed`). From then on
  the selected segment gives its primary fill and its contact shadow to the
  pill and keeps its ink and its weight, so selection is still label weight.
  The pill sits at `z-index: -1` in the plane's stacking context, above its
  Haze backing and under every label. Forced colours draw no pill, and the
  segment keeps its Highlight outline.
- **`selection-travel`**, the sixtieth recipe: Controls, Resin, 460ms, and
  critically damped (`overshoot: "never"`), because a pill that overshoots
  stands for a moment on a segment nobody chose. Its keyframes are a sample
  travel between an 88px and a 112px segment; `measured` says what a player
  substitutes. `travelException` records that the pill's bound is its strip.
- **`CrystalMotion.travel(pill, segment, { instant })`** in `motion.js`. It
  measures the selected segment inside the plane, writes the five properties,
  and plays `selection-travel` from where the pill is seen, so a second choice
  made mid-flight turns the pill rather than snapping it. The first call,
  `{ instant: true }` and reduced motion place it without travelling. The two
  labels' ink crosses on the pill's clock. Measured in Chromium: the pill ends
  within 0px of the selected segment on tabs, radio labels, links and a
  button group, light and dark, at 800px and 375px, and its position never
  passes the target.

### Changed

- **Catalogue (extend-catalogue-15.cjs).** The dock, bottom navigation and the
  segmented control play `selection-travel` in place of `selection`; tabs add
  it beside `tab-in`; the button group adds it beside `press` for a toggle set.
  Materials and Crystal fields name the pill rather than a fill on the segment.
- **`.cr-indicator` in `surfaces.json`** describes the pill as built.
- **A toggle group with a pill** draws no fill on its segments, so the pill is
  never hidden as it passes behind one. A group's first segment is the first
  child or the one straight after the pill, at the same specificity as before.
- `overshoot: "never"` now covers a position that must not be passed as well
  as a value; `fit-springs.cjs` and `validate-motion.cjs` say so.

## [2.5.0] - 2026-11-08

The editor recipe's faults (D-40), the reader's caption style (C-S5), one
body leading by Meridian's ruling on D-41, and the last surfaces awaiting a
measurement. `crystal-theme.css` changes only in the leading.

### Changed

- **One body leading, 1.6 (D-41, ruled (b)).** `typography.scale.body.leading`
  moves from 1.5 to 1.6 and `typography.readingLeading` from 24px to 25.6px, in
  the DTCG source, the runtime tokens and the TypeScript, Swift and Kotlin
  exports. The theme publishes `--cr-leading: 1.6` and
  `--cr-text-body-leading: 1.6` (compact density 1.472, was 1.38). The page's
  text is unchanged; every recipe that reads the token (`.cr-prose`,
  `.cr-editor`, `.cr-media-bar`, `.cr-media.audio`) now sets 25.6px lines on
  16px text, as the page around it does. The resolver derives `--cr-leading`
  from the body step, and `crystal.css`'s body reads `var(--cr-leading)`.
  Native apps reading `typography.readingLeading` move from 24 to 25.6 points.

- **The last surfaces awaiting a measurement (C-S6, R-A10).** The popover,
  the pop-confirm and the menu add `haze`: each Frost panel's recessed overlay,
  measured on Crystal React's built stories in light and dark. The colour area,
  the colour slider and the colour wheel move from `none` to `resin`, now that
  Crystal React draws their Resin thumb. No catalogue entry awaits a
  measurement; the material prose was already right, and only the surfaces
  change.

### Fixed

- **The editor's floor (D-40).** `.cr-editor`'s `min-height` multiplied a
  unitless leading and computed to nothing, so an empty editor collapsed to
  its padding. It is now four lines inside the padding (142.4px at 16px). The
  checklist control's offset is corrected the same way.
- **The sticky toolbar's backing (D-40).** `.cr-editor-toolbar` sits on the
  Haze fill, rounded to the well, so a document scrolled under it no longer
  shows through its controls; the opaque surface with transparency reduced,
  `Canvas` under forced colours.

- **A caption under a wrapped transport (D-42).** Below 420px the transport
  wraps to two rows (110px), and `.cr-media-caption` now clears that height
  instead of one row's 58px, so the cue is never under the controls on a
  phone.

### Added

- **`.cr-editor-toolbar.above` (D-40)**, the counterpart of `.below`: the
  toolbar over the text on any pointer. Both are placement only; the pointer
  still decides whether the controls wrap or scroll in one row.
- **The reader's caption style (C-S5).** `.cr-media-caption.large` and
  `.larger` scale the cue's range by 1.25 and 1.5, and `.solid` puts the cue on
  the opaque surface, through `--cr-caption-scale`, `--cr-caption-backing` and
  `--cr-caption-feather`; recorded in `surface-recipes.json`. The video
  player's catalogue entry names the choice in its anatomy and semantics.

## [2.4.0] - 2026-10-02

Media and text recipes, and every surface's recipe as values, from the
proposal of 2 October 2026 (`proposals/2026-10-02-media-text-and-recipe-parity.md`),
and the rulings of the same day (`proposals/2026-10-02-rulings.md`).
`crystal-theme.css` is byte-identical. The travelling selection pill (D-37) is
ruled and follows in a later minor version.

**Published as it stands.** A few changes below alter Crystal's contract in ways
a strict reading of semantic versioning would call breaking: the catalogue's
removed motion assignments and moved surfaces, the important forced-colours
reset, the selected highlight's colours, and the choices reading
`--cr-resin-blur`. They ship in 2.4.0, and any breaking change in Crystal 2.x
will be fixed in Crystal 3.0 rather than in a 2.x release (added to the
repository's changelog and the release notes on 3 October 2026).

### Added

- **Each surface's recipe as values.** `core/tokens/surface-recipes.json`,
  exported as `@crystal-ui/core/surface-recipes`, gives every surface's fill,
  blur, saturation, rim, shadow, radius, padding, feathered layer,
  pseudo-element layers and four fallbacks as token references, generated from
  `crystal.css` by `tools/build-surface-recipes.cjs`, so a SwiftUI or Compose
  library can implement a surface without reading a stylesheet. A contract
  check fails when it is stale or names a token that does not exist.
- **Media recipes.** `.cr-media` (the stage: content radius, letterbox,
  `--cr-media-aspect`, `--cr-media-fit`), `.cr-media-bar` (the transport
  inset 12px, or the safe area in full screen), `.cr-resin.transport` (4px and
  12px padding around the 48px targets, tabular readouts on Haze pills,
  wrapping below 420px), `.cr-media-caption` and `.cr-media video::cue` (the
  cue on Stone, above the transport), and `.cr-haze.cr-media.audio` (the
  audio card).
- **Text recipes.** `.cr-prose` and `.cr-editor` share one reading vocabulary
  with the values Crystal React's `Prose` renders, plus checklists, `u`, `s`,
  `ins`, `del`, `kbd`, `sub` and `sup`; the editor has the primary caret and a
  28% primary selection that stays distinct from a highlight.
  `.cr-field-shell:has(> .cr-editor)` is the editor's frame;
  `.cr-editor-toolbar` sits above the text on a fine pointer and below it,
  sticky above `keyboard-inset-height`, on a coarse one or with `.below`.
- **`.cr-frost.bar`**, a transient overlay shaped as a row of controls: the
  selection toolbar.
- Four `also` registrations in `surfaces.json`: `.cr-resin.transport`,
  `.cr-media-caption`, `.cr-frost.bar`, `.cr-editor`. The vocabulary stays at
  23 surfaces.
- **Eleven icons the format vocabulary requires** (D-35): `heading-2`,
  `heading-3`, `heading-4`, `link`, `unlink`, `list`, `list-ordered`, `quote`,
  `subscript`, `undo` and `redo`, kept by a named list whatever the slice of
  Lucide picks. The manifest lists them under `required`; the set is 1022
  icons. The build reports every icon that arrives or leaves against the
  committed manifest and refuses a removal outside a major release, because
  icon identifiers are public contract.
- **A reason for every partial recipe.** `surfaces.json` gains a `partial` map,
  copied into each `surface-recipes.json` record as `why`, for a selector that
  cannot resolve every material it names (a part of a larger surface, or a
  value taken from what it is worn on). A contract check fails on a gap
  without one.
- **36 contrast checks** for text marks (D-34): the highlight's ink on its
  fill, and body ink under the editor's selection on the surface and on Haze,
  at 4.5:1 in every palette and mode. 1,824 cases.
- **The media and text recipes in the specification.** `docs/components.md`
  describes each recipe with a live specimen and says how a highlight and a
  selection differ; `docs/materials.md` says which material each composition
  uses.

### Changed

- **Catalogue.** `tools/extend-catalogue-8.cjs` changes 38 fields across ten
  entries and adds none (284). The video player gains its stage, settings menu
  (speed, subtitles, audio track, quality, as radio items with selection by
  weight), captions on Stone, picture in picture and full screen; the audio
  player its Haze card and speed menu; the media controls their geometry; the
  rich text surface the format vocabulary, the selection toolbar and touch
  placement; prose, the prose list and text the read-only vocabulary.
- **Catalogue, from the rulings of 2 October** (`tools/extend-catalogue-9.cjs`).
  The rich text surface's note allows an optional engine binding from a
  library's own entry point, with the format vocabulary as the contract
  (D-30). Nine motion assignments no component can play come off: `list-out`
  on the transfer list, the data table and the resizable table;
  `accordion-out` on the tree view, the navigation tree, the organisation
  chart and the spoiler; `page-out` on master-detail; `list-in` on the
  combobox. The menubar and the split button say their menus are the
  product's children (D-32).
- **Catalogue prose agrees with its surfaces** (`tools/extend-catalogue-10.cjs`).
  `tools/build-catalogue.cjs` refuses an entry whose material or anatomy names
  a material none of its surfaces is made of. 26 entries failed, and 22 are
  corrected: the overlay anatomies say Frost (R15e), the toast and the
  notification add `haze`, the indicator's anatomy says Haze, the angle slider and the knob
  take `resin`, and charts name the token they colour with. A surface is
  assigned only where a component wearing it was measured; six entries whose
  prose specifies a material no component draws yet are listed as awaiting a
  measurement.
- **The combobox's and the cascader's popovers are Frost** (R15e), as their
  surfaces already said (`tools/extend-catalogue-11.cjs`).
- **The vocabulary.** The navigation entry has no material of its own, and the
  dock is Resin, Haze and Stone, which is what `.cr-dock-inner` paints.
  `.cr-button` is element-keyed (it coats a `button` or an `a`; `.cr-control`
  coats any element). The editor's selection is described as the 28% primary
  tint it is, not primary-soft.
- **The material presets are studies in 2.x** (D-31). `presets.js` and the
  motion chapter both say that `plastic`, `frost`, `resin`, `haze`, `stone`
  and the five compositions are assigned to no entry; `mirage`, `mirage-out`
  and `dismiss` are the entrances and exits, on the dialog and its scrim.

### Fixed

- **Materials keep their diffusion through a consumer's minifier (D-38).**
  `crystal.css` wrote `backdrop-filter` before `-webkit-backdrop-filter` in 23
  rules. lightningcss, which Vite 8 minifies CSS with, keeps only the last of
  the two, so a minified build kept the WebKit alias alone, which Chromium
  ignores, and Frost, Resin and Mirage rendered flat. The alias now comes
  first in every rule. No declaration changed, and `crystal-theme.css` is
  byte-identical.
- **Forced colours remove every control surface's backdrop blur** (D-36). The
  status badge, the tag, the count, the checkbox, the radio and the switch
  kept `blur(20px)` under forced colours, measured in Chromium; the reset now
  names them and is important, as the reset layer's material resets are.
- **Safari before 18 diffuses the dock and the choices, and honours every
  reset.** Twelve rules wrote `backdrop-filter` without its `-webkit-` form; each
  now writes the alias first. The choices read `--cr-resin-blur`, which
  resolves to the 20px they wrote. Computed values in Chromium are unchanged.
- **A selected highlight keeps 4.5:1 in every palette** (D-39). A highlighted
  word that is then selected kept the highlight's ink under the 28% selection
  tint, 3.74:1 in Harbor dark. It now takes the action pair, primary with
  on-primary ink, 4.74:1 or better, which the resolver holds for any palette.
- **A checklist's checkbox stays 26px inside an editor's field shell.** The
  shell's 44px text-entry floor reached it, stretching the box into a pill
  11px below its line.

## [2.3.1] - 2026-09-29

A patch release for one scroll container that broke Crystal's own contract.

### Fixed

- **A dialog's code block keeps a stable gutter.** `.cr-dialog pre` scrolls
  down past 300px. It had the scroll contract's containment, gesture handling
  and Frost scrollbar but no stable gutter, so on a desktop its text moved 10px
  when its scrollbar appeared. The scroll gate missed it because it opened
  dialogs empty, and a phone did not show it because an overlay scrollbar takes
  no room. The device leg of the gate on a Pixel 6 Pro was the first to open a
  dialog with code in it, and it reported the container's
  `scrollbar-gutter: auto` (D-4). Measured on desktop Chromium with classic
  scrollbars: 10px before, 0px after.

## [2.3.0] - 2026-09-29

A minor release that builds the rulings Meridian made on 28 and 29 September.
They answer every decision left open in either tracker and are recorded in
`proposals/2026-09-29-rulings.md`.

A navigation entry marks where the reader is with a dot as well as weight. The
catalogue's surfaces say what renders, and a button group is now a surface of
its own. The dock reaches tabs, radio labels and links as well as buttons. A
dialog scrolls its body and no longer scrolls its surface. An overlay inside a
pane has a recipe with an edge, and a count badge has a size. Motion no
component could play comes off the catalogue, and the two recipes that this
left orphaned are withdrawn. The catalogue is 284 components and the motion
vocabulary is 59 recipes.

A reader of the stylesheet sees two things change: the dot on `aria-current`,
and a dialog written with the new body. Everything else is a new recipe,
reached only by the markup that asks for it.

### Added

- **A navigation entry marks its current location with a dot** (D-22, ruled on
  28 September). The catalogue has always said "current location is a dot;
  selection within a set is label weight", and `.cr-nav-item` drew no dot.
  It now draws a flat 6px primary mark on `aria-current` only. `aria-selected`
  and `aria-pressed` are selection and never take the mark. The mark sits
  inside the entry's own inline-start padding, so the label does not move, and
  it carries no material, shadow or blur. It sits above the icon when stacked,
  is mirrored right to left, and is `Highlight` under forced colours.
- `component.overlay.tooltipRadius`, 18px: the tooltip's radius, which the
  catalogue stated only as prose.

- **The `group` surface, `.cr-group`** (D-26, ruled 29 September). A button
  group and a split button are one Resin plane whose controls touch: a single
  pill outside, square interior corners, a hairline in `--cr-edge` between. The
  children keep their fill and give up their own elevation and diffusion.
  `.vertical` stacks them. Both entries move from `dock` to `group`.
- **The dock reaches controls that are not buttons** (D-26). `[role=tab]`
  (selected by `aria-selected`), a `label` holding a radio (selected by
  `:checked`, its focus ring drawn on the label) and a link (current by
  `aria-current`) take the dock button's values, with their own narrow-screen and
  forced-colours branches. Every selector is inside `:where()`, so no existing
  rule's specificity moves.
- **`.cr-dialog-body`** (D-25). When a dialog has a body, the body scrolls and
  the surface does not. The body takes `.cr-scroll-frost` for the scroll
  contract, the Frost scrollbar and the edge fade, so a tall dialog keeps its
  title in view and the fade no longer dissolves the surface. A dialog written
  without a body scrolls its surface as before.
- **The recessed overlay, `.cr-haze.overlay`** (D-25). A menu or popover opened
  inside a pane that is already lifted recesses into Haze, which has no edge.
  This recipe is a flat Haze fill with the `--cr-edge` rim and the content
  shadow, with its three fallbacks.
- **A count size, `.cr-resin-haze.count`** (D-27). A 20px circle that becomes a
  pill as its digits need, filled to its own edge, with no block padding. The
  tag-sized compact display made a count badge 55px tall.

### Changed

- **`position: fixed` is for a native `dialog.cr-dialog` only** (D-29, ruled
  29 September). The browser centres a modal `<dialog>` by giving it `inset: 0`
  and auto margins. Any other element that wore the class kept its static
  position, with its top-left corner at the middle of the screen, which is how
  Crystal React's dialogs shipped off-centre. On a non-dialog host the class
  now supplies the material only, and the host positions it.
- **The indicator's field glyphs reach any `.cr-field-shell`** (D-27). They
  used to reach a `span` only. A shell holding a label, a textarea or a row of
  chips is a `div`, and never received ○, ●, * or !. A block shell with an
  indicator makes the same 40px of room the inline one always has.
- **Motion no component could play comes off the catalogue** (D-28, ruled 29
  September): `page-in`/`page-out` from the six navigation entries, which keep
  `selection`; `busy` from progress and the loader, and `activity-turn` from the
  linear progress bar, which plays `activity-travel`; `resin-confluence` from the
  floating action; `reaction` from the authored bubble; `slider-step` from the
  colour area, slider and wheel. Recorded in `tools/extend-catalogue-7.cjs` with
  the old values.
- **The catalogue is 284 components** (D-29). The virtualizer was listed twice;
  `virtual-scroller` is removed and `virtualizer`, whose semantics are the
  complete ones, remains.
- **The catalogue's surfaces match what renders** (D-23, ruled on 28 September).
  Tabs, the segmented control, the toolbar, the command bar, the action bar, the
  button group and the split button are `dock`, not `resin`: each measures
  identical to `.cr-dock`, Resin holding one Haze fill under its controls. The
  resizable handle and the image comparison's thumb are `resin`, as their own
  prose said, not the grab-to-move `drag-handle`. The media controls are `resin`
  at the pill, and the rich text surface is a `field`. The `resin` and `dock`
  descriptions in `surfaces.json` now say which is which. The rail's prose, the
  dialog's radius and the tooltip's radius agree with their surfaces and
  recipes. Recorded in `tools/extend-catalogue-6.cjs` with the old values.
- `docs/accessibility.md` states how the field shell's rim is treated (D-24,
  ruled on 28 September): measured at 1.06:1, decorative, the field identified by
  its shell, its well and its label. The "colour is never the only signal"
  table says the same of the current page: a primary dot, which is a mark rather
  than a tint, and the label's weight.

### Removed

- **The `busy` and `reaction` recipes are withdrawn** (D-28). Once their
  assignments came off, no component claimed either, and the build refuses a
  recipe no component claims. `busy` is superseded by D-19's continuous
  indicators; no component has reactions to toggle. Either returns with a
  component that needs it. The motion vocabulary is 59 recipes.
- **The reset layer's button hover** (D-21, ruled 29 September). It brightened
  and lowered a hovered `.cr-button` in `crystal.reset`, and `crystal.component`
  erased both halves, so it never rendered. The resting Resin control already is
  the floating state; the `hover` caustic is the pointer affordance. Nothing that
  renders changes.
- **`.tiny-button` from `motion.css`** (4.4). It is the documentation site's
  class, and the site now carries its own transition for it.

### Fixed

- The `dock` surface's description said a strip's selected segment takes the
  primary-soft fill. It takes the primary fill, as the tab and segmented-control
  entries say, as `.cr-dock button:is([aria-pressed=true],[aria-selected=true])`
  draws it, and as the documentation site renders a selected tab. The wrong
  sentence was written from Crystal React's strip rather than from Crystal, in
  the same change that corrected the surfaces.

## [2.2.0] - 2026-09-28

A minor release that makes the catalogue checkable. Every component names its
surface from a closed vocabulary of 22, and every surface has a recipe in the
stylesheet, including four that the catalogue had specified and no consumer
could obtain. The entries now carry the motion that the specification always
assigned. Three decisions Meridian made on 28 September close the gaps that
had been left open for a decision: continuous indicators for pending work, a
data mark arriving, and a number field that stays reachable. Nothing that reads
the stylesheet changes appearance. One published value changes: an action
control's minimum target is now published as the 48px it has always rendered.

### Added

- **Continuous indicators, for work that is genuinely pending** (D-19, ruled by
  Meridian on 28 September). `activity-turn` (a loader, or an indeterminate
  progress ring), `activity-travel` (an indeterminate bar) and `skeleton-sweep`
  (the skeleton's luminance sweep) are the only recipes that repeat. They run
  while the work they report is pending and stop when it resolves. All three
  travel linearly at one period, `motion.flow`, and carry no spring. Reduced
  motion leaves the whole track or fill, static. The motion chapter's "no
  effects autoplay or loop" names the exception. `tools/validate-motion.cjs`
  refuses a loop by any other name, a loop at any other period, and a loop that
  rocks instead of travelling. `loader`, `progress` and `skeleton` claim them.
  Closes [#1](https://github.com/boomerbowser/crystal/issues/1).

- **`mark-in`, a data mark arriving** (Crystal React's R-21, ruled on 28
  September). A bar, series or segment grows from its baseline when a chart first
  appears. It takes 500ms, staggered 24ms per mark up to 24 marks, and past that
  the marks arrive all together. It declares `overshoot: "never"` and is fitted
  critically damped, because a mark that overshoots its value has shown a
  number that is not true. That declaration and the new `stagger` field are
  validated, and a staggered sequence is held to the same 2000ms ceiling as a
  single transition. `bar-chart`, `line-chart` and `pie-chart` claim it.

- **The browser runtime plays both.** `core/assets/motion.js` and
  `core/engines.js` played every recipe once on an ease curve. A continuous
  recipe now repeats at constant speed until `stop()`. It runs without the
  optical layers, because a feathered edge that ripples for as long as
  something is loading would be ambient motion. A staggered recipe takes
  `{ index, count }` and waits its turn. Measured in a browser against the
  bundled engine, and against the previous runtime, which gives one cycle on the
  default curve and no stagger.

- **Every component names its surface.** `core/tokens/surfaces.json` is a closed
  vocabulary of 22 material compositions, each tied to the `crystal.css` recipe
  that implements it: Plastic, Frost, Haze, the Resin plane and panel, the
  control, the field shell, compact display, Stone, Mirage, the dialog,
  indicator, status badge, bubble, table, dock, navigation entry, bare control,
  drag handle, the native selection controls, native furniture, and none. All
  285 catalogue entries carry a `surface` field drawn from it, outer to inner.
  `tools/build-catalogue.cjs` refuses an entry naming a surface the vocabulary
  lacks, and a vocabulary entry whose recipe the stylesheet lacks. The
  vocabulary is exported as `@crystal-ui/core/surfaces` and listed with counts
  at the top of the catalogue chapter. Before this, the only machine-readable
  link from a component to a recipe was `motion`. `material` was prose that 102
  entries left empty of any material name, and a library could satisfy it with
  any recipe it liked. Crystal React wrote 43 of its own.

- **Four recipes the catalogue specified and no consumer could obtain.** Crystal
  React found each one by reaching for it and rebuilding it locally under a
  comment saying Crystal had none. `.cr-nav-item` is a navigation entry selected
  by label weight, lifted from the documentation site's side menu, which
  `components.md` has always called the reference implementation of selection
  and which lived only in the site's stylesheet. `.cr-bare` is a control that
  must not wear the Resin coat, because it sits inside a surface that already
  has one. Crystal paints every `<button>` by element in five layers, and
  `background: transparent` took off one. The other two are `.cr-drag-handle`
  and `.cr-resin.panel`.

  The release also adds the native switch,
  `input[type=checkbox][role=switch]`, styled by element beside the checkbox
  and radio, and a disabled state for action links, control spans and entries,
  which had none. All are in `@layer crystal.component`, each with
  reduced-transparency and forced-colours clauses, and each held by
  `tests/core-contracts.cjs`.

- **114 more catalogue entries claim the motion the specification assigns
  them.** The family table in `motion-components.md` has said since 2.0 that a
  date picker takes `menu-in/out`, `selection` and `page-in`, a table row takes
  `list-in/out` and `highlight`, and a badge takes `attention`. The entries did
  not carry it, so a consumer that plays "what the catalogue assigns" shipped
  145 components with no motion. Every recipe claimed already existed. 162 of
  285 entries now carry motion. The two gaps that need a decision, D-19's
  continuous indicators and R-21's chart mark enter, are left empty for that
  reason. `tools/extend-catalogue-4.cjs` is the record.

- **Parity status is merged from each platform's record.**
  `libraries/status/<platform>.json` is the record a platform library keeps,
  and the build merges it into `libraries/parity.json`. It is no longer
  regenerated. The web record is seeded from Crystal React's own
  manifest: 265 implemented. The manifest used to be regenerated as `not-started`
  for every component on every build, so the file the README called "the single
  source of truth for what exists" said 283 of 285 did not.

- Five control tokens the package published and the stylesheet restated as
  literals now reach CSS: `--cr-action-disabled-opacity`, `--cr-choice-box-size`,
  `--cr-choice-box-radius`, `--cr-switch-track-width`, `--cr-switch-track-height`.
  The checkbox, radio and switch read them. The generated theme grows by these
  fifteen lines and changes in no other way.

### Changed

- **The quantity stepper is not a spin button, and neither is the number
  input** (Crystal React's R-22, ruled on 28 September). Both entries asked for
  `role=spinbutton`. The accessible primitive underneath removes that role,
  because a spin button cannot be focused with VoiceOver, and trading
  reachability for a role name regresses the accessible surface. Both now
  describe a typable numeric field whose bounds are announced when reached.
  `line-chart`'s "draw-on motion" is the enter motion it now has. The old
  sentences are quoted in `tools/extend-catalogue-5.cjs`.

- **Transient overlays are Frost, and the specification now says so
  everywhere.** Meridian moved tooltip, popover, menu and toast to Frost on
  17 September 2026 (R15e), and the documentation site has rendered them so
  since. `materials.md`, `components.md` and `motion-components.md` still said
  those surfaces use `.cr-resin-haze`, and eight catalogue entries said Resin or
  Stone. All are corrected. `.cr-resin-haze` is for display elements that sit
  on content: tags, badges, labels and keyboard caps. The old sentences are
  quoted in `tools/extend-catalogue-4.cjs`.

- The catalogue's `nav-link` was "Resin shell with Haze fill"; the reference
  implementation is Plastic, and the site's own comment says why ("thirteen
  floating capsules would be exactly the legibility noise the hierarchy exists
  to prevent"). Its `indicator` was "Resin shell"; `components.md` says an
  indicator is Haze, not Resin. Both now agree with the specification.

- `components.md` and `motion-components.md` each said a selected item carries
  "a circular check badge". A check mark means validated, never selected. It is
  Crystal's most frequently violated rule, and its own chapters violated it.
  `materials.md`'s "Motion at rest" is marked deferred, with the reason, and no
  longer reads as a rule in force. The runtime paragraph in
  `motion-components.md` named four scripts that belong to the documentation
  site and are not in the package.

### Fixed

- **`catalogue.json` carried the day it was built**, as `generated`. A
  committed generated file that depends on the calendar fails both workflows'
  check that a build changes nothing, on any run after midnight UTC. That is
  what failed CI on 24 September, for a commit made at 21:18 in New York. The
  file now carries `version`, the release it ships in. Nothing in this
  repository, Crystal React or the documentation site read `generated`. A
  consumer that did should read `version`. Proved by rebuilding with the clock
  moved three days forward: only the evidence timestamp changes.

- The publish workflow exempted the token evidence's timestamp and not the
  "Checks run" row that quotes it in `docs/accessibility.md`. `verify.yml`
  already exempted that row. `publish.yml` did not, so a release tagged on a
  later day than its commit would have been refused.

- The recipe table in the motion chapter asked `spring.js` for the damping
  ratio of every recipe, including any without a spring. For those it returns
  the defaults' ratio, and the table would have printed physics a loop does not
  have. A recipe with no spring is shown as a linear loop.

- **`tools/build-catalogue.cjs` wrote the parity manifest outside the
  repository**, to `../libraries/parity.json`, a path left from the monorepo
  layout. The committed file was never regenerated, and every build broke the
  rule that a generator may not touch anything outside the repository. It
  writes inside the repository now.

- The catalogue's motion references were never checked against the recipes.
  `dialog` and `scrim` named `mirage`, `mirage-out` and `dismiss`, which exist
  as material presets in `core/presets` and not as recipes. The orphan check
  ran only the other way. Both directions are checked now, and a preset name is
  a valid claim. The exemption for an `Ambient` recipe category, withdrawn in
  R22, is gone with the category.

- The comment introducing the component layer in `crystal.css` said the reset
  rules "are unlayered and therefore beat these". They are in `crystal.reset`
  and lose. That is the mechanism behind D-20 and D-21, and the comment
  described it backwards.

- **The action control's minimum target is 48px, and the token now says so.**
  It has been 48px in every Crystal page since the control surface was adopted.
  The component layer's `:is(button,a.cr-button)` set it, and a later layer
  wins regardless of specificity, so the `.cr-button` rule in `crystal.reset`
  that said 44px never rendered for anything. The package published
  `component.action.minTarget` as 44px, and that is the value platform
  libraries consume. Crystal React read it correctly and drew its buttons four
  pixels shorter than the preview, and nobody noticed.

  The token moves to 48px. The rendering does not move to 44px, because a
  target may be improved and never regressed, and 48px is what people have been
  pressing. The floor remains 44px. The target is above it and must stay above
  it.

  **For consumers:** a library that consumed `action.minTarget` grows its action
  controls by 4px and matches Crystal for the first time. Nothing that reads
  the stylesheet changes.

- **`tests/core-contracts.cjs` was green on a rule that did not render.** It
  bound each geometry token to the first `.cr-button` rule it found, which is
  the reset-layer one, and did not check whether a later layer took the value
  back. It now requires every other rule that could reach the same element to
  agree. Pseudo-elements are excluded, because a `::before` is a different box
  and `border-radius: inherit` on the reading pad follows the control. Variant
  selectors are listed explicitly, so a variant that differs has to be recorded
  as a decision.

  The new check was run against the original defect, and failed on it, before
  it was trusted.

## [2.1.0] - 2026-09-24

A minor release in two halves. The first changes what the stylesheet renders:
2.0.0 shipped a control surface whose variant signals had been silently
outranked, and this release restores each one. The second adds the vocabulary
charts need. Crystal named chart components in its catalogue and published
nothing a chart could be drawn with.

### Added

- **The chart series scale.** Six categorical colours per palette per mode, as
  `--cr-chart-series-1` through `--cr-chart-series-6`, with `--cr-chart-axis` and
  `--cr-chart-grid` beside them. They are derived from the palette's own seed
  hue, and every one of the seventy-two clears 3:1 against both the surface and
  the canvas of its mode, with no two in a scale closer than a visible step.
  `docs/colors.md` sets out the construction and the limits of the scale: a
  series colour is for data marks only, it is never ink or an action fill, and
  it is not a secondary colour.

  This is the first time the pipeline computes a colour. Until now it copied
  each one. As with the other derived values, the inputs are tokens
  (`component.chart.series*`) and the outputs are asserted in
  `tests/core-contracts.cjs` across all twelve palette-and-mode combinations.
- **The intensity ramp.** `--cr-chart-heat-1` to `--cr-chart-heat-5` for a
  heatmap cell or a calendar day, each with the ink that reads on it as
  `--cr-chart-on-heat-N`. A cell is a ground and not a mark, so it is held to
  the text floor, and every step meets it.
- **Chart geometry.** `--cr-chart-stroke`, `--cr-chart-hairline`,
  `--cr-chart-point-min`, `--cr-chart-point-max`, `--cr-chart-bar-radius`,
  `--cr-chart-cell-gap`, `--cr-chart-ring-thickness`, `--cr-chart-fill-opacity`,
  `--cr-chart-link-opacity` and `--cr-chart-gauge-sweep`. The catalogue has said
  "line weight follows the stroke scale" and "point size is a scale, not an
  arbitrary radius" since 2.0. Neither scale existed, and without one each
  renderer makes its own.
- **The pushed-view recipes.** `view-push-in` and `view-push-out`, in the
  Navigation family. The catalogue has said since 2.0 that a view stack's views
  "enter and leave along the reading direction". The nearest recipe Crystal
  published was `page-in`, which is a view arriving forward on the block axis.
  A stack that used it said "new location" where it meant "one step deeper".

  There are two recipes and not four, because a pop is a push mirrored and
  right-to-left is a push mirrored again. The reorientation a consumer already
  has points an authored movement, and a second copy of a movement is a second
  fitted spring to keep in step with the first. The departing view travels a
  fraction of the arriving one's distance and stays behind it. That makes the
  two read as one stack, and makes a back gesture legible before it has been
  made.

- **`--cr-progress-ring-stroke`.** One value for a circular progress ring and for
  the gauge arc the catalogue says matches it, so the two cannot drift.

**For consumers:** the generated theme CSS gains values and changes none. A
palette added after this release meets the four assertions in
`tests/core-contracts.cjs` before it ships; there is no manual step.

### Removed

- **The `.secondary` button variant.** It named a second action colour, and
  Crystal has no such role: the palettes publish one action pair, and the
  companion and glow hues are expressive paint that is never assumed to be
  text-safe. The companion cannot be promoted either. As a solid reading fill
  it fails the 4.5 floor with both candidate inks in four of the twelve
  palette-and-mode combinations. `docs/colors.md` now states the decision.
  Markup using `.cr-button.secondary` renders as an ordinary action, which is
  what it already looked like. A caller that meant "the emphatic one" should
  use `.cr-button.primary`.

### Changed

- **The primary tint is opt-in, on `.cr-button.primary`.** A bare `.cr-button` is
  the neutral action. The rule used to read
  `:not(.secondary):not(.quiet):not(.danger)`. It had to enumerate every variant
  it was not meant to paint, and one forgotten modifier would have tinted the
  whole surface. The reset layer's `background:var(--cr-primary)` and
  `color:var(--cr-on-primary)` on `.cr-button` are removed with it. They had not
  rendered since the Resin surface was adopted, and they would now be wrong as
  well as dead.
- **The primary action's reading fill is the primary colour.** `crystal.reset`
  asks for `background:var(--cr-primary)` on `.cr-button`, and the Resin control
  rule in `crystal.component` has outranked it since the surface was adopted.
  The colour survived only as the ring of element background left exposed
  around the inset Haze fill, with white `onPrimary` text sitting on a white
  fill. `.cr-button` with no modifier now paints its `::before` in
  `--cr-primary` and takes `--cr-on-primary` as its ink. That is the palette's
  own tested pair, 4.74 to 10.31 against the rendered composite across all six
  palettes and both modes. The perimeter is the ordinary Resin rim.
  `.secondary`, `.quiet` and `.danger` keep the neutral reading fill, so the
  primary fill reads as primary.

  The fill is opaque there where the neutral one is 80%, and that is the one
  deliberate deviation in the recipe. An 80% fill transmits a fifth of what is
  behind it. White over a light page is still white, so the neutral pad loses
  nothing. A mid-tone primary at 80% over the Resin shell composites to a
  washed-out lilac, at the luminance where neither a white nor a near-black
  label clears 4.5 (3.37 to 4.55 with `onPrimary`, 2.95 to 5.06 with `text`,
  failing in every light palette). The reading ground exists to make the label
  independent of the backdrop, so the primary one is opaque.
- **A quiet button has no Haze reading fill.** `.cr-button.quiet` keeps the whole
  Resin shell (rim, float shadow and sheen) and drops the pad, so it is the
  only variant that is glass all the way through. Primary is tinted, secondary
  is the neutral pad, and quiet is neither. The pad is what makes a label's
  contrast independent of the backdrop, so a quiet label now reads against the
  material: 10.88 to 18.28 on Crystal's own foundation across all six palettes
  and both modes, and unprotected over artwork.
- **The destructive boundary is back.** `.cr-button.danger` had the same problem
  and now carries the independent danger boundary `components.md` requires.
- **The control surface is the library's.** A second adoption pass moved the rest
  of the preview's control rules into `@layer crystal.component`, so a consumer
  of the package renders what the preview renders. Before, it rendered the
  preview minus the site's own stylesheet.
- **Reset-layer geometry corrected** against what the preview has always
  rendered: `.cr-button` padding, gap, and the dock and status chip geometry.
  Three dead variant fills and a stale dock underline were removed.

### Added

- **Component geometry tokens** for the action control, bound to the stylesheet
  and checked: `tests/core-contracts.cjs` compares the exported value against the
  rule that is supposed to carry it.
- **A visual gate in CI**, against baselines captured on the runner rather than
  on a desk (D-15).

### Note for consumers

The primary and danger buttons change appearance. Both are corrections to signals
2.0.0 intended and did not render, and both improve contrast. A product that had
compensated for the flat primary in its own stylesheet should re-check it, and
any visual baseline that contains a button needs re-blessing.

## [2.0.0] - 2026-09-20

Crystal 2.0 turns a design system with one web preview into a base that platform component libraries consume. The visual identity does not change: the material hierarchy, palettes, defaults, typography and motion timings all carry forward, and the generated theme CSS is byte-identical to 1.0.1.

### Added

- **DTCG token source.** `tokens/crystal.tokens.json` is now the authoring format, with primitive, semantic and component tiers. The flat runtime token file is generated from it, and the build asserts a value-level round trip on every run.
- **Platform exports.** Generated TypeScript, Swift and Kotlin token exports, so no library retypes a value.
- **Cascade layers.** `crystal.reset`, `crystal.base`, `crystal.component` and `crystal.override`. An ordinary unlayered rule in a consumer's stylesheet now beats Crystal without a specificity contest.
- **Headless core.** Pure state and preference derivation with no DOM access, shared by every platform, covered by 18 contract tests.
- **Component catalogue.** 119 components across nine categories, authored as data, with per-component parity references to Mantine, Ant Design and MUI.
- **Parity manifest and platform contract.** `libraries/parity.json` and `libraries/CONTRACT.md`.
- **Icon set.** 1011 icons on Crystal's 24px grid: 13 originals plus 998 derived from Lucide under the ISC License, vendored and normalised.
- **Table primitive.** `.cr-table` gives tables a Crystal surface; the contract existed but nothing implemented it.
- **Visual comparison tooling.** `tools/compare-captures.py` compares captures pixel by pixel and can gate a build.
- **Icon integrity check.** Every referenced sprite symbol and manifest icon must exist.

### Changed

- **Controls no longer mutate the DOM.** Field shells, indicators and navigation classes are authored in markup or emitted by the renderer that owns the control. `controls.js` only reads state and sets attributes. This was the blocking item for every framework library.
- **Focus rings are feathered** across four graded layers rather than a single hard-edged halo.
- **Selection is label weight alone.** A check mark now means validated or informational only, and nothing is drawn beside a label to mark it.
- **Action controls are pills**, independent of the content radius. Card-shaped buttons keep the content radius.
- **One shared header** across the playground, motion, specification and verification pages.

### Deprecated

- The legacy material vocabulary: the `--cr-glass-*` variables, the older Frost and Plastic variables, and the `.cr-glass` class and its Frost counterpart. They still ship as aliases of the Frost, Resin and Plastic tokens and will be **removed in 3.0.0**. Migrate to the named material vocabulary.

### Breaking

- Products that override Crystal by out-specifying it may now win where they previously lost, because layer order replaces the `:root body` prefix. Re-check overrides visually.
- Any consumer that relied on `controls.js` generating markup must author it instead.

## [1.0.1] - 2026-09-17

### Fixed

- Focus rings are feathered rather than hard-edged.
- Check marks no longer indicate selection; selection uses a leading rail and label weight.
- Action controls are pill-shaped; compact buttons moved from an 8px radius to a full pill with a compliant 44px target.
- One shared header and navigation across every page; only the playground previously carried the logo mark.

### Changed

- Repository restructured: `design-system/` holds Crystal and its preview site, `libraries/` holds platform component libraries.
- The packaged ZIP is published as a release asset rather than committed.

## [1.0.0]

Initial Crystal design system: six materials, six palettes, eight specification chapters, 54 motion recipes, token exports and an interactive preview.
