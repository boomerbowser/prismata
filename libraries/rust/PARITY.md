# Prismata Rust: preliminary parity guide

**Status: planned.** The library has a name and a ruled scope. It has no
repository and no package yet. This guide says what the library has to reach
parity with, what was ruled on 2 December 2026, and what is still open. It is
preliminary: expect it to change as the library's first investigations report
and its first components are built.

## What changed on 2 December 2026

Until that day this guide described "Prismata for Rust": a desktop library for
Windows and Linux, built on one toolkit that was still to be chosen. Meridian
then gave a new brief for the library and ruled on the decisions its design
proposal raised, each as recommended. These are the rulings that change this
guide:

| | Before | Ruled on 2 December 2026 |
|---|---|---|
| **Scope** | Desktop Windows and Linux. macOS tolerated, not a target | Phones, tablets, desktops and televisions: Windows, Linux, macOS, iOS, iPadOS, tvOS, Android and Android TV |
| **Overlap** | Apple platforms belong to the SwiftUI library and Android to the Compose library | The Rust library reaches the same devices on purpose. It is the choice for a product written in Rust, or one that wants a single codebase on every system. The SwiftUI, Compose and React Native libraries stay planned, and stay the choice for a product native to one vendor |
| **Toolkit** | One toolkit, to be chosen from Xilem/Masonry, iced, egui and GPUI | None. The library owns its components, layout, painting and accessibility tree, and is *hosted*: in its own window, in a view inside a native application, or as a texture inside another Rust renderer. Below its components it still wraps maintained crates |
| **System backdrops** | Never an operating-system window backdrop or a compositor's blur | Still never in place of a Prismata material. Three bounded uses are allowed (see "How each contract lands") |
| **Name** | Prismata for Rust | **Prismata Rust**, matching Prismata React. The crate is still `prismata` |
| **Licence** | Not decided | `MIT OR Apache-2.0` |

The same ruling accepted, as proposals for core, a set of native catalogue
entries and blocks, motion tiers with new motion recipes, and sound and haptic
recipes. None of them is in core yet. See "What the library asks of core".

## What it is for

Prismata Rust is Prismata's library for products written in Rust, on every
device class:

| Platform | Library |
|---|---|
| Web | Prismata React (`@prismata/react`) |
| iOS and Android, through React Native | planned |
| iPhone, iPad and Mac | planned, SwiftUI |
| Android | planned, Jetpack Compose |
| **Windows, Linux, macOS, iOS, iPadOS, tvOS, Android and Android TV** | **planned, Prismata Rust** |

Windows and Linux desktops are covered natively by no other Prismata library.
On Apple's systems and on Android the Rust library overlaps the SwiftUI,
Compose and React Native libraries, by the ruling above.

How parity is judged on a device that two libraries share is **not yet ruled**.
The library's proposal is that each is judged against the same approved
baseline, and not against the other.

The library follows [`../CONTRACT.md`](../CONTRACT.md) in full. This guide does
not relax any part of it. It says how each part lands on the systems the
library targets, as far as that is known.

## Parity is recorded in `parity.json`

`rust` is a platform in [`../parity.json`](../parity.json), beside `web`,
`react-native`, `swiftui` and `compose`. Every one of the 284 catalogue
components starts `not-started`, except the two the catalogue refuses on every
platform (`terminal` and `border-beam`), which are `not-applicable`.

When the library ships its first slice, it adds `libraries/status/rust.json` in
the same shape as `status/web.json`. `tools/build-catalogue.cjs` merges that
file into `parity.json`. Each status says which build it came from.

## What it takes from `@prismata/core`

| Core artefact | How the Rust library uses it | Ready? |
|---|---|---|
| `tokens/prismata.tokens.json` (DTCG) | Through a generated Rust export, like the Swift and Kotlin ones (CONTRACT §1) | **No.** There is no `exports/prismata-tokens.rs` yet. `tools/build-tokens.cjs` needs to emit one first. |
| `tokens/surface-recipes.json` | Each surface's fill, blur, saturation, rim, shadow, radius, padding, Haze layer and four fallbacks, read as data (CONTRACT §2) | Yes |
| `tokens/motion-recipes.json` | Each recipe's `spring` block: `stiffness`, `damping`, `mass` (CONTRACT §6) | Yes, through the raw spring (see below) |
| `assets/core/state.js` | The interaction state machine, ported: the same states and transitions, checked against the JavaScript with shared test vectors | Port needed |
| `assets/shaders/manifest.json` | The optical layer's uniform contract (CONTRACT §7) | Yes. Since 3.1.0 the manifest declares `u_radius`, which every shader reads. |
| `assets/fonts/` (Manrope) | Bundled with the library under its licence | Yes |
| `tokens/catalogue/` | The component list, each entry's surface, motion and parity claim | Yes |

### Springs

The Rust library integrates the damped oscillator from `stiffness`, `damping`
and `mass`, as the web does, on every system it targets. That includes Apple's
systems and Android, which have spring APIs of their own: the library draws its
own frames there, so it does not map onto them and does not read the
`platform.swiftUI` or `platform.compose` blocks. Do not fit a new
parameterisation. Validate the port against `packages/npm/assets/core/spring.js` by
sampling both at the same times. Settling time must match
`tools/validate-motion.cjs` within the same 15%.

### Shaders

The optical layer is ported to **WGSL on wgpu**. Uniforms go in one uniform
buffer, in the order the manifest declares them. Every §7 rule applies
unchanged:
- The layer is never required. Each shader declares a `degradesTo`.
- It paints only while a motion is in flight.
- It never paints above content, and never adds a colour.
- It is off under reduced motion, reduced transparency and forced colours.

### What the library asks of core

The library's design asks core for more than the token export: conformance
vectors for the logic that exists only in JavaScript, typed motion tracks, the
material presets as data, and the native entries, motion tiers, and sound and
haptic recipes Meridian accepted as proposals on 2 December 2026.

None of that is in core yet. It arrives as one export request, reviewed like
any other change to core. Until core publishes a value, the library does not
build what depends on it and types no value in its place.

## How each contract lands

The rows below are for Windows and Linux, and stand as they were written, with
the Materials rows corrected for the ruling on system backdrops.

**The rows for macOS, iOS, iPadOS, tvOS, Android and Android TV are owed.** They
are written when the library's first investigations have shown what each system
provides, and not before.

| Contract | Windows | Linux |
|---|---|---|
| **Materials** (§2) | Draw all six materials in the library's own renderer. Operating-system window backdrops are not in-window surfaces, so they never stand in for one. | Draw all six materials in the library's own renderer. Compositor blur (KWin's, for example) is not portable, so no material relies on it. |
| **System backdrops** | Allowed in three bounded places only, each compared with the approved baseline before it ships: the wallpaper's influence under Plastic, diffusion beneath a surface that has left the window (a menu, for example), and window activation. | The same three, where the desktop offers them. Where it does not, Plastic keeps its own atmosphere and the surface stays inside the window. |
| **No backdrop blur available** | `noBackdropFilter`: the opaque fill the branch names, never an unblurred translucent fill. | The same. |
| **Reduced motion** (§4) | The "Animation effects" setting (`SPI_GETCLIENTAREAANIMATION`) | GNOME's `enable-animations`, and KDE's animation speed at its slowest setting |
| **Reduced transparency** | The "Transparency effects" setting | There is no portable setting. Follow the desktop where it has one, and the product's `effects` setting always. |
| **Forced colours** | Contrast themes: draw system colours, and drop shadows and blur (§2's `forcedColors` branch) | The desktop's high-contrast setting, where the XDG desktop portal reports it |
| **Light and dark** | The app theme setting | The portal's `color-scheme` |
| **Focus** | The 2px core at 3px offset, inside the four-layer halo, drawn by the library. Never the system's dotted rectangle. | The same |
| **Text direction** | Right-to-left layout and bidirectional shaping, tested like the web's | The same |
| **Scaling** | Per-monitor DPI, from 100% to 200%, with no blurred text | Fractional scaling on Wayland |
| **Scrolling** (§9) | Prismata's own scrollbar, one mechanism, and the edge fade. Overscroll containment matters on touch screens and touchpads. | The same |
| **Input** | Mouse, keyboard, touch and pen, and IME composition for East Asian input | Mouse, keyboard, touch, and IME through the desktop's input method framework (IBus or Fcitx) |
| **Accessibility tree** | UI Automation, so Narrator and NVDA read it | AT-SPI, so Orca reads it |

The accessibility tree is where a Rust library is most likely to fall short.
The library owns its tree, so on every system it must expose real roles, names,
states and relations to that system's assistive technology. Pixels alone do not
count. How the tree reaches VoiceOver on iOS, iPadOS and tvOS, and how text
input works with an on-screen keyboard, are not yet established. They are the
library's first open questions, and no phone, tablet or television build is
called accessible until they are answered with evidence.

On a television, focus is shown by the contract's focus ring together with a
lift of the focused item, within the existing travel limits (ruled on
2 December 2026).

## The catalogue on devices

Every category is expected on every system the library targets. Three things
about the catalogue are proposed by the library's design and **not yet ruled**:

- **`not-applicable`:** `no-ssr`, `ssr-provider`, `router-provider` and
  `global-styles`. These are rendering and routing plumbing, which a native
  library doesn't have.
- **Re-expressed, not dropped:**
  - `skip-link` and `visually-hidden` become accessibility-tree labels and
    landmarks.
  - `portal` becomes the library's overlay layer.
  - `anchor` and `nav-link` become in-app navigation.
  - `click-away` and `animate-on-scroll` become behaviour of the library's own
    event and scroll handling.
  - `native-select` is delegated to the platform's own picker.

  Each still needs its parity status.
- **Device forms.** Each entry would declare how it presents on a compact touch
  screen, in a regular pointer window, and on a screen read from across a room.
  A select is a menu at the control in a window, and something else on a phone
  or a television. A form adds no catalogue entry and no value.

Some entries carry more weight on a desktop than on the web: `menubar`,
`context-menu`, `floating-window`, `toolbar`, `resizable`, `drag-handle` and
`tree-view`. Desktop users rely on them.

A `not-applicable` needs a reason, in the catalogue or the status file, as
`terminal` and `border-beam` have.

Some device things are outside today's catalogue: window chrome and title bars,
a system tray icon, native file and print dialogs, notifications, sheets, swipe
actions and the like. On 2 December 2026 Meridian accepted the library's 30
native components and 16 native blocks as proposals for the catalogue, so that
every platform weighs them. They are not catalogue entries until core's review
publishes them, and the library does not add them alone.

## Evidence (CONTRACT §5)

The library ships its own evidence, captured on real devices. By the ruling of
2 December 2026 the matrix covers a current and an older device for every
system, and a tablet. The minimum system versions for Windows, Linux and tvOS
are **not yet ruled**.

On the desktops this guide already described:
- Windows 11 and Windows 10.
- GNOME and KDE Plasma, on Wayland and X11.
- Every component across the eight palettes, both modes, both densities, full and
  reduced effects, and both text directions.
- Screen-reader passes with Narrator, NVDA and Orca.
- Captures at 100%, 150% and 200% scaling.

The same is owed on every other system, with that system's own screen reader.

An HTML specimen is not evidence about this renderer.

## Decisions

### Closed

1. **The toolkit.** Closed on 2 December 2026: none is chosen, and the library
   owns its components (see "What changed"). What the evaluation found about
   Xilem/Masonry, iced, egui and GPUI stays as evidence.

   A webview shell (Tauri, for example) would mean running Prismata React in a
   browser engine. It would not be a Rust component library.

   Two earlier rulings still apply, now to the crates the library depends on:
   - Slint is out, by the user's ruling of 29 November 2026: its GPL-3.0 and
     royalty-free licences would pass their terms to every application built on
     the library, and its third licence is paid.
   - The library depends on published releases. A fork is allowed only while
     its change is on its way upstream, as a pull request the maintainers are
     reviewing, and the library returns to the release once it lands (the
     user's ruling on Q-5, 29 November 2026).
2. **The name.** Prismata Rust, by Meridian's ruling of 2 December 2026. It
   replaces "Prismata for Rust", decided on 29 November 2026. The crate is
   `prismata`, as decided that day, with a `prismata-*` family beneath it.
3. **The licence.** `MIT OR Apache-2.0`, ruled on 2 December 2026.
4. **`u_radius` in the shader manifest.** Closed in 3.1.0: the manifest
   declares it.
5. **Whether macOS builds are supported.** Closed on 2 December 2026: macOS is
   a target.

### Open

1. **The package.** The crate `prismata` was unclaimed on crates.io on
   29 November 2026. That has not been checked again and nothing is reserved.
   The team claims it when it creates the repository; if it is taken by then,
   the name goes back to the user.

   `libraries.json` now carries the library's name. Its `package`, `registry`
   and `repository` stay `null` until the crate is claimed, so no page names a
   package that does not exist. This replaces the rule of 29 November 2026 for
   `name` only; that rule kept the name `null` as well.
2. **A Rust token export in core.** `exports/prismata-tokens.rs`, generated
   beside the Swift and Kotlin exports, and the rest of the export request
   above.
3. **The catalogue proposals**: the `not-applicable` list, the re-expressed
   entries and the device forms.
4. **The contract rows for the six systems** this guide does not yet cover, and
   the accessibility and text-input questions on Apple's mobile and television
   systems.
5. **Minimum system versions** for Windows, Linux and tvOS.
6. **How parity is judged on a shared device** (see "What it is for").
