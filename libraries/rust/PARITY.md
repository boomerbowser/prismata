# Prismata for Rust: preliminary parity guide

**Status: planned.** It has no name, repository or package yet. This guide says
what the library has to reach parity with, and which decisions are still open.
It is preliminary: expect it to change once a toolkit is chosen and the first
components are built.

## What it is for

The Rust library is Prismata's desktop library for **Windows and Linux**. No
other Prismata library covers them natively:

| Platform | Library |
|---|---|
| Web | Prismata React (`@prismata/react`) |
| iOS and Android, through React Native | planned |
| iPhone, iPad and Mac | planned, SwiftUI |
| Android | planned, Jetpack Compose |
| **Windows and Linux** | **planned, Rust** |

Targets are Windows 10 and 11, and Linux desktops on Wayland and X11, with GNOME
and KDE Plasma as the reference environments. macOS is not a target, because
the SwiftUI library covers it. A Rust build that also runs on macOS is welcome,
but parity there is judged against the SwiftUI library, not here.

The library follows [`../CONTRACT.md`](../CONTRACT.md) in full. This guide does
not relax any part of it. It says how each part lands on these two desktops.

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

Neither desktop has a platform spring API to map onto. The Rust library
integrates the damped oscillator from `stiffness`, `damping` and `mass`, as the
web does. Do not fit a new parameterisation. Validate the port against
`packages/npm/assets/core/spring.js` by sampling both at the same times. Settling time
must match `tools/validate-motion.cjs` within the same 15%.

If a later toolkit exposes a spring of its own, add a `platform.rust` block to
the recipes, the way SwiftUI and Compose have theirs. Don't re-derive it in the
library.

### Shaders

The optical layer is ported to **WGSL on wgpu**, which reaches Direct3D 12 on
Windows and Vulkan on Linux. Uniforms go in one uniform buffer, in the order the
manifest declares them. Every §7 rule applies unchanged:
- The layer is never required. Each shader declares a `degradesTo`.
- It paints only while a motion is in flight.
- It never paints above content, and never adds a colour.
- It is off under reduced motion, reduced transparency and forced colours.

## How each contract lands on Windows and Linux

| Contract | Windows | Linux |
|---|---|---|
| **Materials** (§2) | Draw Frost, Resin and Mirage's backdrop blur in the library's own renderer. Mica and Acrylic are window backdrops, not in-window surfaces, so they cannot stand in for one. | Draw the blur in the library's own renderer. Compositor blur (KWin's, for example) is not portable, so the library does not rely on it. |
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

The accessibility tree is where a Rust desktop library is most likely to fall
short. Whatever toolkit is chosen must expose real roles, names, states and
relations to both platforms' assistive technology. Pixels alone do not count.

## The catalogue on the desktop

Every category is expected on Windows and Linux. Before the first status file,
these entries need a decision, because they describe web mechanics:

- **Probably `not-applicable`:** `no-ssr`, `ssr-provider`, `router-provider` and
  `global-styles`. These are rendering and routing plumbing, which a native
  toolkit doesn't have.
- **Re-expressed, not dropped:**
  - `skip-link` and `visually-hidden` become accessibility-tree labels and
    landmarks.
  - `portal` becomes the toolkit's overlay layer.
  - `native-select` becomes the platform's own drop-down.
  - `anchor` and `nav-link` become in-app navigation.

  Each still needs its parity status.
- **Expected, with more weight than on the web:** `menubar`, `context-menu`,
  `floating-window`, `toolbar`, `resizable`, `drag-handle` and `tree-view`.
  Desktop users rely on them.

A `not-applicable` needs a reason, in the catalogue or the status file, as
`terminal` and `border-beam` have.

Some desktop things are outside today's catalogue: window chrome and title bars,
a system tray icon, native file and print dialogs, and notifications. If the
library needs any of them, propose them as catalogue entries so every platform
weighs them. Don't add them in the library alone.

## Evidence (CONTRACT §5)

The library ships its own evidence, captured on real machines:
- Windows 11 and Windows 10.
- GNOME and KDE Plasma, on Wayland and X11.
- Every component across the eight palettes, both modes, both densities, full and
  reduced effects, and both text directions.
- Screen-reader passes with Narrator, NVDA and Orca.
- Captures at 100%, 150% and 200% scaling.

An HTML specimen is not evidence about this renderer.

## Open decisions

1. **The toolkit.** It must provide:
   - An accessibility tree on both platforms.
   - IME and bidirectional text.
   - A GPU pipeline that can blur what is behind a surface.
   - A way to run wgpu shaders.

   Evaluate candidates against those four needs, not on popularity. A webview
   shell (Tauri, for example) would mean running Prismata React in a browser
   engine, which is a different decision. It would not be a Rust component
   library.

   The candidates are Xilem/Masonry, iced, egui and GPUI. Slint is out, by
   the user's ruling of 29 November 2026: its GPL-3.0 and royalty-free
   licences would pass their terms to every application built on the
   library, and its third licence is paid. The choice comes back as a
   recommendation with screen-reader evidence.

   The library depends on published toolkit releases. A fork is allowed only
   while its change is on its way upstream, as a pull request the toolkit's
   maintainers are reviewing, and the library returns to the release once it
   lands (the user's ruling on Q-5, 29 November 2026).
2. **The name and package.** Decided on 29 November 2026: Prismata for Rust,
   crate `prismata`. The crate was unclaimed on crates.io that day and
   nothing is reserved. The team claims it when it creates the repository;
   if it is taken by then, the name goes back to the user. `libraries.json`
   keeps `name: null` and `package: null` until the crate is claimed, so no
   page names a package that does not exist.
3. **A Rust token export in core.** `exports/prismata-tokens.rs`, generated
   beside the Swift and Kotlin exports.
4. **`u_radius` in the shader manifest.** Closed in 3.1.0: the manifest now
   declares it.
5. **Whether macOS builds are supported** or only tolerated (see "What it is
   for").
