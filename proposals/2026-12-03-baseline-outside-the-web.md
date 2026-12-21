# Prismata's baseline outside the web: audit and design proposal

**Status:** a proposal. Nothing has been built or changed, and nothing is committed.
Every contract, recipe, token, library and plan named here is as it was.
The proposal waits on Meridian's decisions (section 6). Approval of this design is not
approval of a plan: the plan is written after the design is approved.

**Rulings so far (recorded verbatim, dated):**

- **B-1, 3 December 2026:** "Approve approach A". The Sketch baseline and a neutral
  record are the source of truth, with a platform register, built Sketch first with the
  record extracted. No contract, recipe, token or library changes until the plan is
  written and approved.
- **B-2, 3 December 2026:** "Script seeds, we approve". Baseline v1 is drawn by
  script from today's values. Meridian's designers review and refine it in Sketch, and
  it becomes the authority on the day Meridian approves it.
- **B-3, 3 December 2026:** "yes the September screenshots stop being the authority
  once we approve the Sketch baseline."
- **Instruction, 3 December 2026 (with B-3):** "You're going to iterate over and refine
  the initial Sketch baseline until they match Prismata's design specifications, and
  throughout the process we will take a look and tell you what we think. Use any and all
  skills at your disposal to do so, and if you need to create, run, and refine skills to
  accomplish this task then do so as a high-priority task." Read as: build and iterate
  baseline v1 in Sketch now (M2), with Meridian reviewing along the way. Contracts,
  recipes, tokens and libraries stay unchanged.
- **Provisional, for the Sketch work only, until ruled:** B-4 (a), the web-matched Glass;
  B-5, swatch groups in one library file; B-12, the baseline tier only. Each is shown to
  Meridian in the Sketch reviews, and is changed if they say so.
- **B-4 to B-15, 4 December 2026:** "Accept all" (every recommendation, as presented in the
  session that day). B-4: refraction stays as ruled in R-1/R-2 (Resin 0.3, Frost 0.5),
  specular off, brightness 1.06 light / 0.96 dark is the baseline value. B-12: the baseline
  tier only. B-6: encoded sRGB unless Sketch measures otherwise. B-5: swatch groups in one
  file. B-14: the Sketch file lives in core under `baseline/`. B-7: we propose tolerances
  from measurements, Meridian rules. B-8, B-9, B-10, B-11: approved. B-13: Rust continues
  with the adapter. B-15, as revised: the baseline look ships opt-in during 3.x and becomes
  the default in 4.0.0 (it changes existing components' default look).

**Audited at:** core `origin/main` 459256e (this checkout is at 51e876c; the one commit
between them only changes wording in CONTRACT §8, `principles.md`, the stylesheet's
opening comment and `publish.yml`). Preview `origin/main` 5b46889. React `origin/main`
ac121b2 (the preview and React files cited here are the same at the local checkouts, b247283 and fe27c55). Rust `main` 8186016. Two pieces of work are in flight and are affected:
core PR boomerbowser/prismata#16 (it rewrites `libraries/rust/PARITY.md` and the Rust
rows of CONTRACT §6 and §7), and the Sketch Resin panel in `~/Development/prismata/sketch/`.

---

## 1. The problem, in Meridian's words and in ours

Meridian's words:

> "Prismata's baseline was supposed to be designed outside of the web (in an app like
> Sketch or Figma) and the component libraries were supposed to match said baseline. The
> way you've described it to us is backwards."

Meridian chose Sketch.

What Prismata is meant to be:

- **One design.** It is drawn in Sketch and approved there. That drawing is the baseline.
- **Every library matches it.** Prismata React and the preview hub are included. The web
  is one platform among six, not where the design is drawn.
- **A managed platform layer.** For each platform it records which native material,
  platform technology or native component is used, how far each may differ from the
  baseline, and who ruled on it.

What Prismata is today:

- **The stylesheet is the design.** `core/assets/prismata.css` is the definition, and the
  material data every native library reads is generated from it.
- **The baseline is web screenshots.** The approved baseline is four screenshots of the
  web preview.
- **Libraries are checked against the web.** Every comparison a native library is told to
  make is against the browser's rendering. That includes the Sketch work of 3 December,
  which tuned Sketch until it matched Chromium.

## 2. How it got this way

**No version of Prismata in its history was designed outside the web.** Core's root
commit (aa86a6a, 17 September 2026, "Crystal 1.0 fixes and repository restructure") is a
stylesheet with a playground, motion, specification and verification pages. Its fixes are
written as CSS (`--cr-focus-ring`, `.cr-status`, `:checked`). The next commit, the
Crystal 2.0 proposal (dd68e55, the same day), already says "A CSS approximation is not a
native optical specification". It also treats the visual identity as fixed: "Plastic →
Frost → Resin, the six materials, the palettes, the optical treatment and the approved
baseline all carry forward unchanged" (`proposals/crystal-2.0.md`, line 12).

Within the history, these are the points where the CSS-first shape set harder:

| Date | Commit | What happened |
|---|---|---|
| 17 Sep | 1cdcda7 | The DTCG token file was **migrated from the web runtime tokens** (`build-tokens.cjs --migrate`: "flat runtime tokens → DTCG"). The build's proof of correctness was that the **generated theme CSS stayed byte-identical**. Values kept CSS units (`40px`, saturation `165` as a percent). |
| 17 Sep | 4243003, 368e5dd | CONTRACT.md was written. Native libraries were told to reach the materials' *qualities*, with the CSS recipe called "an approximation", so there was never a native definition to reach. The catalogue's parity was benchmarked against three web libraries (Mantine, MUI, Ant Design). |
| 17 Sep | (preview) | The user approved four browser screenshots of the web preview as "the authoritative visual baseline" (`prismata-preview/website/reference/approved-crystal/`). AGENTS.md makes these the acceptance standard. |
| 28 Sep | 5e229a7 | `surfaces.json` was written. Its build **refuses a surface whose class is not in `prismata.css`**, so no material composition can exist before a web class exists. |
| 2 Oct | f018325, 47de9b6 | `surface-recipes.json` was written. It is **generated by parsing `prismata.css` the way a browser cascades it**, and the contract says this is so "it cannot drift from what the web renders". CONTRACT §3 also began requiring that a surface is assigned only after a component wearing it "has been compared with the recipe in a browser". |

Everything since has built on those points. That includes the 3.1 fidelity tiers, which
are published to native libraries as CSS declarations, and the 2 December Rust plan,
which reads `surface-recipes.json`.

## 3. Audit: where CSS is the definition

In each row, the third column is what the platform-neutral definition would be.
"Neutral" means a value no platform's technique defines: a material described by what it
does with light, measured in units any platform can convert.

### 3.1 Core (`prismata-design-system`)

| Place | What is CSS-defined today | The platform-neutral definition |
|---|---|---|
| **AGENTS.md, "Visual authority"** | The authority is the four browser screenshots, and it tells agents to compare "actual affected UI" with them. | The authority is the approved Sketch baseline, with the reference images exported from it. |
| **`core/tokens/prismata.tokens.json`** (DTCG, 434 tokens) | Material values are the arguments of CSS filters: `glassBlur 20px`, `glassSaturation 165` (a CSS `saturate()` percent), `mirageBrightness 88` (a CSS `brightness()` percent). Names come from web/Microsoft techniques (`acrylicBlur`, `glassBlur`). Every dimension is `px`. The material's light is missing entirely: Resin's sheen, inner rim light and the atmosphere gradients exist only in the stylesheet. | Each material as an optical record: coverage, tint role, diffusion as a blur strength in points, saturation as a multiplier (1.65), brightness as a multiplier, rim, inner light, sheen, grain, feather and elevation, all in points. Each record also states its blending space. Names describe the material, not the technique. |
| **The resolver** (`core/assets/prismata.js`, `tokens.js`, `core/assets/core/*`) | It computes the derived values (shadows scaled by elevation, translucent fills, focus halo) and outputs **185 CSS custom properties with CSS value strings**. Example: `--pr-shadow-float = inset 0 2px 1px rgba(255,255,255,.85), …, 0 16px 30px rgba(107,40,112,.18)`. Rust's conformance vectors reproduce these strings. The Rust spike found 215 design numbers that exist only in this JavaScript (Rust X-2). | The same arithmetic, published as typed structured values: a shadow as a list of layers `{offsetY, blur, spread, colour, alpha, inner}`, and a colour as components plus alpha. The CSS strings become one platform's serialisation of them. |
| **`core/exports/prismata-tokens.{swift,kt,ts}`** | The Swift export says `materialFrostDiffusion = "40px"` and `materialResinSaturation = "165"`, both **strings in CSS units**. The Kotlin export has 73 `px` strings. | Typed numbers in platform units: `CGFloat` points, `Dp`, `f32`. Multipliers are not percents. |
| **`core/tokens/surfaces.json`** (23 surfaces) | Each surface is "the prismata.css recipe that implements each", keyed by a class (`.pr-resin`). Its variant prose is in class names (`.pr-frost.sheet`, `.flat`). Its build refuses a surface with no CSS class. | Each surface is a composition of materials: which materials, in what layer order, with which shape, inset and elevation, plus its named variants. The web's class becomes the web's entry in the platform register. |
| **`core/tokens/surface-recipes.json`** (203 KB, generated) | **Generated from `prismata.css` by a CSS cascade resolver.** It has 300 `backdrop-filter` mentions, 705 `var(--` references, `::before`/`::after` "layers" and `calc()` expressions. Its fallbacks are CSS conditions (`@media (prefers-reduced-transparency)`, `@supports not (backdrop-filter…)`). Its fidelity variants are CSS declarations (`--pr-lite-x`, `100vw`). Native libraries are told to read it and resolve the `var()`s themselves. | Surface records written in the neutral vocabulary above. Fallbacks are named conditions: reduced transparency, increased contrast or forced colours, effects off, no live blur. This file then becomes what the web register *generates*, or it is retired. |
| **`core/tokens/motion-recipes.json`** | Mostly neutral already. The spring block (stiffness, damping, mass, with per-platform parameters) is good. But keyframes are CSS transform strings (`"scale(1.0549,0.9479)"`), and `engine: "Motion"` names a web library. | Keyframes as structured values (`{scaleX, scaleY, translateY}`). The engine is moved into the web register. |
| **`core/tokens/catalogue/` and `catalogue.json`** (284 components, 14 categories) | Of the 284 entries, 78 carry web idioms (`::before`, `:hover`, `data-` attributes, element names, class names) and 105 give geometry in `px`. Every entry's `parity` names only Mantine, MUI and Ant Design. Variants are web classes (`.primary`, `.quiet`). | Anatomy, states, geometry in points, semantics and the role of each part. Variants are named roles. Parity references per platform (web libraries, Apple HIG, Material 3, Fluent) as coverage evidence, not as the definition. |
| **`libraries/parity.json`** (5 columns) | The `web` column is Prismata React's status, and there is no baseline column. Status can only be `not-started`, `in-progress`, `implemented` or `not-applicable`. The rule is "a component present in one library is expected in the others". This cannot record a native control used in Prismata's place, a component only one platform has, or a ruled substitution. | A baseline column (is it drawn and approved in Sketch?), plus availability per platform: `prismata`, `native-styled`, `native-substitute`, `platform-only`, `not-applicable` (with a reason), with the ruling that allows each. |
| **`libraries/CONTRACT.md`** | §2 says "The CSS recipe is an approximation and does not specify native optics", then sends native libraries to `surface-recipes.json`, "generated from `prismata.css` … so it cannot drift from what the web renders". Its worked examples are `var()` and `calc()`. §3 says to measure "in a browser". §5 says evidence must be compared with the "reference preview". §7 says the shader manifest is portable, which is right, but its notes are written from WebGL. §8 has web build advice (`backdrop-filter` prefixes, `controls.css`). | §2 is the materials as defined by the baseline and the neutral record, and each library's technique is recorded in the register. §3 measures against the baseline. §5 is conformance against the Sketch reference images. The web build advice moves to the web library's own guide. |
| **`libraries/README.md`** | "A CSS approximation is not a native optical specification." | "The Sketch baseline and the neutral record are the specification. Each platform's technique, including the web's, is recorded in the register." |
| **`core/docs/materials.md`** | The assignment table's column is headed **"Web recipe"**. It says "these authored web values are visual targets". The "recipe values" table is in CSS filter terms. Fidelity "On native platforms" tells native libraries to take tiers "from `surface-recipes.json`". Its acceptance section points to the browser screenshots. | Material intent and optical parameters, with a link to each platform's register entry. The web's recipe becomes one row in it. |
| **`core/docs/components.md`, `catalogue.md`, `adoption.md`** | 70, 41 and 27 class references. Component contracts are stated as class compositions (`.pr-control`, `.pr-haze`). `adoption.md` "Native products → Surface recipes as values" sends native teams to the CSS-derived file. | Contracts as parts and roles. Web class names belong in Prismata React's documentation and in a web adoption page. |
| **`core/docs/motion-components.md`** | Nine class references and seven browser mentions: motion is described as it plays on the web components. | Motion per component as states and springs, with the web's selectors in the web register. |
| **`libraries/rust/PARITY.md`** | Describes the old Windows and Linux scope; PR #16 rewrites it. It reads the same CSS-derived inputs. | Updated with PR #16 or after; it then points at the record and the Rust register entries. |
| **`core/docs/accessibility.md`, `motion.md`, `colors.md`, `tokens.md`, `principles.md`, `icons.md`** | Mostly neutral. `accessibility.md` states its fallbacks as CSS media features with CSS examples. `motion.md` has five CSS property mentions. | The conditions are named neutrally, with the web's media feature as one mapping. Little else changes. |
| **`core/assets/prismata.css`, `prismata-fidelity.css`** | They are the definition. Values found nowhere else include: the Resin sheen (`linear-gradient(145deg, rgba(255,255,255,.23), transparent 32%, transparent 69%, rgba(255,255,255,.10))`), the inner light (`inset 1px 1px 1px rgba(255,255,255,.72), inset -1px -1px 1px …28`), the Plastic atmosphere (three radial gradients with positions and sizes), the button variants and per-state declarations (Rust X-14), and the focus halo's fallback mixes. The stylesheet has about 500 `px` literals. | They become **the web's implementation**: generated where they can be, hand-written where they must be, and checked against the neutral record either way. |
| **`core/assets/shaders/manifest.json`** | It is already portable: GLSL is "one implementation", and the uniforms are the contract. Its compositing note and notes are written from WebGL's limits. | Keep it. Move the web-specific notes to the web register entry. |
| **`tools/build-surface-recipes.cjs`, `build-catalogue.cjs`, `build-tokens.cjs`** | The first parses CSS. The second refuses any surface without a CSS class. The third proves correctness by a byte-identical theme CSS. | Generators read the neutral record. The web's CSS is checked against the record. |

### 3.2 Preview hub (`prismata-preview`)

| Place | What is CSS-defined today | The platform-neutral definition |
|---|---|---|
| **Token checks** (`tools/validate-tokens.cjs`, `website/verification/token-checks.json`, 1,860 checks) | They run the web resolver in a VM and measure contrast by flattening `rgba()` strings over hex backgrounds. 1,560 of the 1,860 checks are composites built from the CSS fill model. | Contrast computed from the neutral record's coverage and tint, so one set of checks serves every platform. The hub's figures would then describe Prismata, not the web build. |
| **Material audit** (`tools/audit-materials.mjs`) | It defines Resin as "an element that carries a `backdrop-filter`". | "Resin never contains Resin" is a rule in the neutral record. The DOM check stays as the web's test of that rule. |
| **Visual gate** (`tools/verify-frames.mjs`, `validation/baselines`) | It compares web captures with **earlier web captures**. It is a regression guard, and it is all the evidence the hub shows. | Keep it as a regression guard. Add a conformance comparison of web renders against the Sketch reference images, with tolerances for each quality. |
| **Approved baseline and references** (`website/reference/approved-crystal/`, `website/reference/README.md`) | These are the authority, and they are browser screenshots. | A historical record. They are superseded once Meridian approves the Sketch baseline (decision B-3). |

### 3.3 Sister libraries and the skill

| Place | What is CSS-defined today | The platform-neutral definition |
|---|---|---|
| **`prismata-rust/`**: design 02, `export-needs.md`, crates | Design 02 takes "the approved baseline in `prismata-preview`" (web screenshots) as its standard, and its spikes photograph "against the web". `prismata-codegen` reads `surface-recipes.json` into `generated/surfaces.rs`, CSS strings included. The resolver port reproduces the CSS strings. X-14, X-15, X-16, Q-1 and Q-4 are all questions about what the web does. | Read the neutral record, and compare against the Sketch reference images. X-15 (tolerances) and Q-1 (blending space) become baseline decisions for every platform (B-6, B-7). |
| **`prismata-react-native/`** (HANDOFF, plan, requirements) | Reads `surface-recipes.json`, and states its blur candidates' limits against "the Frost and Resin recipes". If a recipe cannot be met, it falls back to the recipe's CSS-named `noBackdropFilter` branch (rightly refusing "a blur that approximates the recipe differently"). Uses "the web triple" for springs. | Same as Rust. Its rule against a different approximation stays, restated against the baseline. |
| **`prismata-compose/`** (HANDOFF, plan) | Reads `surface-recipes.json` records. | Same as Rust. |
| **`prismata-swiftui/`** | Empty. | Not yet written. Writing it after this design is cheaper than writing it before. |
| **`prismata-sister-libraries/README.md`** and the export-needs template | Eight references, including "from `core/tokens/surface-recipes.json`" and a table titled "What happened on the web → what a native library does". | The programme reads the neutral record and the register. |
| **`.claude/skills/prismata-sister-library/`** (`design.md`) | It tells each design to read `surface-recipes.json`, and AGENTS.md's web-screenshot baseline, as the standard "the contract is not relaxed by". | It reads the Sketch baseline, the neutral record and the register. Its design template gains a section for that platform's register entries. |

### 3.4 What already points the right way

These parts are kept and built on, not redone:

- **The spring block** in `motion-recipes.json`, with per-platform parameters fitted from one physical model.
- **The shader manifest**: a uniform contract, with GLSL as one implementation.
- **The 2 December native-materials ruling** (for Rust): a platform's own materials are used for "native flair" unless "too far outside spec", and Prismata's own rendering stays available everywhere. This is the platform layer in embryo. Its open pieces (X-15 tolerances, Q-9 "does this apply to the other libraries?") are the same questions this proposal asks.
- **Rust's applicability and disposition records** (`applicability.md`, `disposition.md`): they are already a per-platform "what applies here, and why" register for one platform.
- **The headless core's logic**: preferences, palette generation, state, modality and fidelity choice. It is platform-neutral logic. Only its *output format* is CSS.
- **The accessibility contract's substance.** The rules are neutral; only their wording is CSS.

### 3.5 Rulings this proposal touches

Changing the source of truth reinterprets or retires these rulings. Each appears again as
a decision in section 6. None is superseded by this document.

1. **17 September**: four browser screenshots approved as "the authoritative visual baseline" (AGENTS.md).
2. **3 December, "Match the web look"**: the Sketch Glass variant was tuned to the CSS (specular off, distortion and depth 0, brightness 1.06 light and 0.96 dark).
3. **28 November, "recipes now, lenses later"**: native fidelity tiers come from `surface-recipes.json`.
4. **16 November, R-28 and drift-as-variants**: a library's hand-written material is upstreamed into core, and drift is published as variants. Today "upstream" means "into `prismata.css`".
5. **CONTRACT §3, 2 October**: "measure in a browser" before assigning a surface.
6. **The parity benchmark**: Mantine, MUI and Ant Design per component.
7. **"A component present in one library is expected in the others"** (CONTRACT §3, `parity.json`).
8. **2 December, native materials** (Rust only so far; Q-9 open for the others).

---

## 4. Design

### 4.1 Two parts, one source of truth

The source of truth has two parts, because one Sketch file cannot hold everything
Prismata is:

1. **The Sketch baseline**: what Prismata looks like. It is drawn and approved in Sketch.
2. **The Prismata record**: platform-neutral data in core. It holds the baseline's values
   in typed form, plus what a drawing cannot hold: motion, behaviour, accessibility
   conditions, fidelity tiers, and composition rules such as "Resin never contains
   Resin".

Every value that appears in the drawing appears in the record, and a check holds the two
equal. Where the two disagree, the approved drawing wins and the record is corrected.

Beside them sits the **platform register**. It records each platform's technique for each
material, its component availability, and the ruling behind each. The web's CSS is one
set of entries in it.

**Why the record is needed.** Sketch is a renderer too. Its Background blur and Glass
blur are Sketch's own techniques. Without a neutral record, "match the Sketch file" would
become "match Sketch's blur" in the same way that today "match the recipe" means "match
Chromium's `backdrop-filter`". The record names the *intent* ("diffusion of strength σ,
then saturation ×1.65, in encoded sRGB"). Sketch, the web and each native library are
then all implementations of that intent. Sketch's implementation is the one Meridian
approved by eye.

**What a tool can read from Sketch.** A `.sketch` file is a zip of plain JSON. We
checked this on `sketch/prismata-resin-panel.sketch`. Its `document.json` has keys for
the colour space, shared swatches, layer styles, text styles, symbols and variant sets.
That file uses none of them yet, so only the blur records were actually read. Each blur is
a record: `{type, radius, saturation, brightness, distortion, depth, chromaticAberrationMultiplier, skipLightingEffects}`.
A Node tool can therefore read values **without Sketch running**, so the check can run in
CI. Making reference *images* needs Sketch, so they are exported on a Mac with
`sketchtool` and committed with their hashes.

**Not yet verified (the M2 spike):**
- whether swatches, layer styles and text styles hold every value the record needs, as
  readable JSON;
- whether symbols with variants can carry component states;
- how light/dark and the palettes are held (Sketch's scripting API showed no variable
  modes; swatch groups such as `Prism/Light/primary` are the likely answer);
- what Sketch's `radius` means against a standard deviation;
- what colour space and blending Sketch uses (the file says `colorSpace: 1`, not yet
  interpreted).

### 4.2 What the Sketch baseline contains

One Sketch library file, in core at `baseline/prismata.sketch`, with these pages:

| Page | Contents |
|---|---|
| **Palettes** | Swatches for six palettes × light and dark (primary, on-primary, soft, surface, canvas, text, muted, outline, rim, edge, decorative, atmosphere colours, and the secondary set), plus the status colours (success, warning, danger, info), which are independent of palettes. |
| **Typography** | Text styles for the type scale (display to caption) in Manrope, at both densities, with sizes, leading and tracking. |
| **Materials** | One study per material (Plastic, Frost, Resin, Haze, Stone, Mirage) over the standard content scene, in each palette × mode. These are layer styles named per material, and they hold fill, blur, rim, inner light, sheen, grain and elevation. Fallback studies: reduced transparency, increased contrast, effects off. |
| **Surfaces** | The 23 compositions (control, field, dock, table, …) as symbols, built from the material styles. |
| **Components** | Each of the 284 catalogue entries as a symbol with variants for its states (default, hover, pressed, focus, disabled, selected, loading …). This is phased: actions, inputs and navigation first. |
| **Layout and shape** | Spacing scale, radii, corner style (circular or smooth), focus ring, target sizes, densities. |
| **Platform pages** | Drawn only where the register says a platform's appearance differs on purpose: for example, the native date picker on iOS, the TV focus lift, or the Windows title bar. Each is approved like the rest. |
| **Conformance scenes** | Fixed frames (material hierarchy, a control row, a dialog over Mirage, a form) that every library renders and compares itself against. These include the four scenes the 17 September screenshots showed, so continuity can be seen. |

Motion is not drawn. It is in the record, with frame strips exported for review only.

### 4.3 How values are written: intent and optics, not techniques

Every material has an **intent** (one sentence on what it is for and what must be true
of it) and **optical parameters**, in units no platform owns:

- **Lengths in points.** One point is one CSS pixel, one iOS point, one Android dp, and
  one Windows effective pixel at 100%.
- **Diffusion as blur strength σ in points.** Each platform's API maps to it through a
  measured conversion, recorded in the register. Sketch's `radius` is one such mapping,
  and CSS `blur()` is another.
- **Saturation and brightness as multipliers**, defined as colour operations (the
  luminance-weighted saturation matrix with Rec. 709 coefficients), not as a filter name.
- **A declared blending space.** Browsers blend in encoded sRGB, and the approved look was
  judged in it. Sketch's blending is to be measured in M2 (B-6).
- **Colours as roles**, resolved per palette and mode by the resolver.
- **Light as geometry**: a direction angle, the strength of the lit and shaded edges, a
  sheen angle and its stops.

As an example, here is Resin with today's values transcribed, written as an illustration
and not a final schema:

```jsonc
"resin": {
  "intent": "The floating control plane: the clearest translucent layer, closest to the person. Backdrop colour and large shapes show through; detail softens; the rim is defined; labels stay crisp.",
  "stratum": "front",
  "never": ["contains:resin"],
  "body":      { "coverage": 0.20, "tint": "role:resinTint" },
  "diffusion": { "sigma": "20pt", "saturation": 1.65, "brightness": 1.0 },
  "rim":       { "width": "1pt", "colour": "role:rim" },
  "innerLight":{ "angle": 315, "lit": { "alpha": 0.72 }, "shade": { "alpha": 0.28 }, "width": "1pt", "softness": "1pt" },
  "sheen":     { "angle": 145, "stops": [[0, 0.23], [0.32, 0], [0.69, 0], [1, 0.10]], "colour": "white" },
  "elevation": "float",
  "shape":     { "corner": "capsule" },
  "conditions": {
    "reducedTransparency": { "body": { "coverage": 1, "tint": "role:surface" }, "diffusion": null, "innerLight": null, "sheen": null },
    "increasedContrast":   { "system": true, "diffusion": null, "elevation": null },
    "effectsOff":          { "body": { "coverage": 1, "tint": "role:surface" }, "rim": { "colour": "role:outline" }, "diffusion": null },
    "noLiveBlur":          "as effectsOff"
  }
}
```

Elevation is written the same way: `float` is a list of layers `{offsetY, blur, spread,
alpha, colour, inner}` in points, with the palette-companion shadow tint as a rule, not a
string.

Today's `px` values carry over as points, so no appearance changes by the transcription.

### 4.4 The platform register

`core/platforms/<platform>.json` has one file per platform: web, ios, macos, android,
windows, linux, tv. A library that covers several platforms (Rust, React Native) reads
several files. Each file has three sections.

**Materials.** For each material, one entry:

```jsonc
"resin": {
  "technique": "prismata",               // prismata | native | native-adjusted | degraded
  "native": "Liquid Glass (glassEffect)", // when native or native-adjusted
  "adjustments": { "brightness": 1.06 },  // what is changed to bring it within tolerance
  "mapping": { "sigma→api": "radius = 1.0 × σ (measured 2026-12-…)" },
  "tolerance": "default",                 // or a ruled exception
  "evidence": ["conformance/ios/resin-light.png", "…"],
  "reviewedFor": "iOS 26",                // re-reviewed per OS major (2 Dec ruling)
  "ruling": "2026-12-02 native materials"
}
```

The web's file holds the CSS. For example: `"technique": "prismata"`,
`"implementation": "backdrop-filter blur(σ) saturate(); ::before sheen; ::after inner light"`,
and the known deviations from the baseline (the edge lens is Chromium-only, and the
prefix ordering rule).

**Components.** For each catalogue entry whose platform availability is not the default
`prismata`:

| Availability | Meaning | Needs a ruling |
|---|---|---|
| `prismata` | Drawn by the library to the baseline. This is the default. | No |
| `native-styled` | The platform's own control, styled to the baseline (for example, a native text field with Prismata's field shell). | No, if it is within tolerance |
| `native-substitute` | The platform's own control in Prismata's place, looking native (for example, the iOS date wheel or the Android share sheet). | Yes |
| `platform-only` | Exists only on this platform (for example, the TV focus ring, a macOS menu bar, watch complications). It is drawn on a platform page of the baseline. | Yes |
| `not-applicable` | Has no meaning here, with a reason. | Yes |

**Technologies.** Platform services a library uses in place of Prismata's own: system
backdrop or wallpaper tint (Mica-like Plastic), haptics, accessibility settings, the
specular highlight's input (pointer, travel or device attitude). Each entry records what
it replaces and what it falls back to.

Per-library status stays in `parity.json`, one column per library. A library that covers
several platforms (Rust, React Native) takes each component's availability from the
registers of the platforms it covers, and records its own implementation status.

**Governance.**

- Every non-default entry names its ruling, its evidence, and the OS version it was
  reviewed for.
- A new OS major reopens `native` and `native-adjusted` entries (the 2 December rule,
  made general).
- `parity.json` is generated from the catalogue plus the registers. "A component present
  in one library is expected in the others" becomes "expected in the others unless a
  register entry says otherwise, with a ruling".
- R-28 still holds: what a library hand-writes is upstreamed. But it is upstreamed into
  the **baseline first** (drawn in Sketch and approved), then the record, then each
  library. Drift is still published as named variants, and they are drawn too.

### 4.5 How a library proves it matches, including web

There are three levels. Each library runs all three, and the web is not exempt.

1. **Values (exact).** The library's generated tokens equal the record. The record equals
   what a tool reads from the approved Sketch file. Both checks run in CI with no Sketch.
2. **Conformance scenes (within tolerance).** The library renders each conformance scene
   and compares it with the Sketch reference image, per quality:
   - colour, as ΔE in the interior;
   - the rim band, as the edge measurement the 3 December work used (within 24 pt of the edge);
   - geometry, as size and corner;
   - diffusion, as a frequency measure over a known content scene;
   - text, which must be pixel-crisp: its own pixels with effects on and off.

   **Tolerances are needed, because exact matching is impossible.** On 3 December Sketch's
   best match to Chromium still differed by 1.4–8.7 levels out of 255, depending on mode
   and region. So "matches the baseline" can never mean pixel-equal. The tolerances are
   proposed from measurements and ruled by Meridian (B-7). They also answer Rust's X-15.
3. **Device review.** Native captures on real devices or simulators are reviewed against
   the baseline. Contract §5 already requires this.

**For the web specifically:**

- The preview hub renders the conformance scenes and compares them with the Sketch
  images. Its evidence plate shows web against baseline.
- Prismata React's visual tests gain the same comparison.
- The existing web-against-web gates stay as regression guards. They no longer prove
  correctness.
- Where the web cannot reach the baseline (for example, Safari has no edge lens), the
  deviation is a web register entry, ruled like any other.

### 4.6 How tokens flow

```
          Sketch baseline (baseline/prismata.sketch)  ── approved by Meridian, in Sketch
               │ read (Node, JSON in the zip)              │ export (sketchtool, on a Mac)
               ▼                                           ▼
   Prismata record (core/record/*.json)        reference images (baseline/reference/*.png, hashed)
   tokens · materials · surfaces · components · motion · conditions · fidelity
               │ generators                                 │
   ┌───────────┼───────────┬───────────┬───────────┐        │ conformance
   ▼           ▼           ▼           ▼           ▼        ▼
  web        Swift       Kotlin      TS (RN)      Rust   ◄── every library compares
  theme CSS  typed pt    typed dp    typed        typed      its renders here
  + recipe   values      values      values       values
  CSS
   ▲           ▲           ▲           ▲           ▲
   └───────────┴─────── platform register (core/platforms/*.json) ──┘
                 technique per material · component availability · rulings
```

- **A change starts in Sketch.** The extractor writes the record diff. A reviewer reads
  the diff, and it is committed together with the `.sketch` file and the new reference
  images.
- **What Sketch cannot hold** (motion, conditions, tiers, composition rules) is edited in
  the record directly. A check makes sure that nothing in the record that Sketch *can*
  hold is edited only in the record.
- **The web's CSS** becomes generated where it can be (theme values, material
  parameters). It stays hand-written where it must be (selectors, layout), and is then
  checked: a web test resolves each surface's computed style and compares it with the
  record. This is today's `build-surface-recipes.cjs`, turned around so that it checks
  instead of defining.
- **`surface-recipes.json`** stays published, generated and marked "web implementation",
  for one major version, so live consumers do not break. Then the native contract no
  longer refers to it.

### 4.7 Three approaches

The approaches differ on one question: **where is a change made first?** Each is tested
against Meridian's sentence: "designed outside of the web … and the component libraries
were supposed to match said baseline."

**A. Sketch first, record extracted. (Recommended.)** A change is drawn in Sketch and
approved there. A tool reads the file and writes the record. CI holds the two equal.

- *For:*
  - It is exactly Meridian's sentence. Designers work in Sketch and never write JSON.
  - It cannot drift, because the check reads the real file.
  - It needs no Sketch in CI.
- *Against:*
  - The extractor depends on Sketch's file format, which changes between versions. The
    format is versioned, and the extractor checks the version.
  - A `.sketch` diff is unreadable, so review happens on the record diff and the
    reference images.
  - Values Sketch cannot hold must be marked "record-only", and there is a rule against
    smuggling drawable values in that way.

**B. Record first, Sketch generated.** A change is made in the neutral JSON. A script
builds the Sketch file from it, as `ResinPanel.sketchplugin` does today. Designers review
in Sketch.

- *For:*
  - Text diffs and simple automation, with no extractor.
  - It is closest to what exists.
- *Against:*
  - **It fails Meridian's sentence.** The design is authored in a data file, and Sketch
    becomes a rendering of it, which is the same relationship the CSS has today.
  - Designers cannot design in Sketch without their work being overwritten.

**C. Sketch as reference only.** A change is drawn in Sketch. People copy the values into
the record by hand, and reviewers compare images.

- *For:*
  - Cheapest to start.
  - No format dependency.
- *Against:*
  - It has nothing machine-checked between the drawing and the record, so it drifts the
    way the approved screenshots and the stylesheet drifted apart.
  - Every value is copied twice.

**Recommendation: A.** Seed the first Sketch baseline once from today's values by script,
so continuity with live React and the approved studies is visible. From the day Meridian
approves the file, the direction is reversed for good: Sketch, then the record, then the
libraries.

### 4.8 What migrates, and in what order

React and the preview hub are live, and Rust is under way. So the order keeps every live
thing working, and changes no appearance until the baseline is approved.

| Step | What | Live effect | Release |
|---|---|---|---|
| **M0** | Record Meridian's rulings. Change AGENTS.md "Visual authority" and add a banner to CONTRACT §2 saying the baseline is moving to Sketch. Tell sister-library work not to deepen its use of `surface-recipes.json`. | None | none |
| **M1** | Neutral record schema. Transcribe today's values into it (`px` becomes `pt`, percents become multipliers, CSS-only light such as sheen, inner light and atmosphere becomes data). A check proves the record regenerates today's theme CSS and recipes unchanged. | None (additive) | core 3.3 |
| **M2** | Sketch spike: verify modes and palettes as swatch groups, measure blur radius against σ, and confirm extraction. Then build baseline v1 (seeded by script, B-2) with palettes, type, materials, surfaces, the first component groups and the conformance scenes. **Meridian reviews and approves it in Sketch. Authority flips on that date.** | None | none |
| **M3** | Extractor and the Sketch↔record check in core CI. Commit the reference images with hashes. The record now *derives* from Sketch. | None | core 3.4 |
| **M4** | Generators read the record: typed Swift, Kotlin, TS and Rust exports with units; the web theme from the record; `surface-recipes.json` generated from the record plus the web register; the resolver outputs structured values, with CSS strings as the web serialisation. | None (outputs equal) | core 3.5 |
| **M5** | Web conformance: the preview hub and React render the conformance scenes against the Sketch images. Each difference is triaged: either fix the web, or record a web deviation for Meridian to rule on. | Only ruled fixes | React and preview minors |
| **M6** | Rewrite the contract and specification: CONTRACT §2, §3 and §5, `materials.md`, the catalogue prose, `adoption.md`, the platform registers, and availability in `parity.json`. Retire `surface-recipes.json` as the native contract. | None | **core 4.0** |
| **M7** | Sister libraries: Rust switches codegen to the record (best done at M4, before F-06's renderer hardens around CSS strings), with spikes S-04 and S-14 comparing against Sketch images. React Native, Compose and the skill are rewritten. SwiftUI is designed fresh on the new basis. | None | per library |
| **M8** | Fill in the baseline: the remaining component groups and the platform pages, as each library reaches them. | None | ongoing |

**Rust in the meantime.** Merged Rust work already depends on CSS-shaped data in more
than one place: the codegen (`prismata-codegen`), the generated surfaces and tokens
(`generated/surfaces.rs`, `tokens.rs`, `flat.rs`), the resolver port and its conformance
vectors (which reproduce the CSS strings), the palette and fidelity ports, and
`prismata-scene`'s surface and node types (F-05). Its motion work and the spring and
preference ports depend on neutral data and are unaffected. The rework's size is for the
plan to measure. The recommendation (B-13) is that new material code (F-06 onwards)
reads through one adapter from now on, so the switch to the record at M4 does not grow
with every slice.

---

## 5. Risks and limits

- **Sketch is a renderer too.** The record guards against Sketch's blur becoming the new
  `backdrop-filter`. If a Sketch-only effect (Glass specular, distortion) is approved as
  part of Prismata, the record must describe it so other platforms can build it. B-4
  decides this for Glass.
- **The format is versioned.** Sketch 2026.3.1 is the version the extractor will read. A
  Sketch update is a deliberate step, with the extractor's version check failing until it
  is reviewed.
- **Reference images need a Mac.** Images are made on a Mac and committed. CI checks
  values and hashes, never Sketch's rendering.
- **The baseline grows over time.** 284 components with every state is months of drawing.
  Phasing (M2, then M8) keeps the libraries unblocked: a component not yet drawn is
  matched to the record and the catalogue until it is.
- **Today's approved look and a seeded baseline.** A baseline seeded from CSS values
  starts as web-derived. It becomes Prismata's baseline only when Meridian approves it in
  Sketch, and any change after that is design, not calibration.

---

## 6. Decisions for Meridian

These are listed in the order they unblock work. **B-1 gates everything else.**

| # | Decision | Recommendation | What it unblocks |
|---|---|---|---|
| **B-1** | Approve this shape: the Sketch baseline and a neutral record are the source of truth, with a platform register, built by **approach A** (Sketch first, record extracted). | Approve A. | The development plan. |
| **B-2** | Who draws baseline v1: seeded by script from today's values and then approved and refined by Meridian's designers, or drawn by Meridian's designers from the start. | Seed by script, then approve in Sketch. | M2. |
| **B-3** | When the 17 September browser screenshots stop being the authority. | On the date Meridian approves the Sketch baseline. They are kept as history, and AGENTS.md is changed that day. | M2 and M6. |
| **B-4** | Resin's blur in the baseline. (a) Keep the web-matched Glass ("Match the web look": specular off, brightness 1.06 light / 0.96 dark). (b) Use Background blur. (c) Make Glass's own optics (specular, distortion, depth) part of Prismata's look, which every platform, the web included, would then have to build. | (a) for v1, so nothing live changes. Consider (c) later as a deliberate design change, through the record. | M2. |
| **B-5** | How light/dark and the six palettes are held in Sketch: swatch groups in one file, or one file per mode. This depends on the M2 spike. | Swatch groups in one library file. | M2. |
| **B-6** | Blending space: encoded sRGB (as browsers do, and as the approved look was judged), or linear. Sketch's own blending is measured in M2 first. This also answers Rust Q-1. | Encoded sRGB, unless M2 shows Sketch differs. | M1 and Rust F-06. |
| **B-7** | Who sets the conformance tolerances per quality, and the process. | We propose numbers from measurements; Meridian rules on them. This also closes Rust X-15. | M5 and native conformance. |
| **B-8** | The component availability vocabulary (`prismata`, `native-styled`, `native-substitute`, `platform-only`, `not-applicable`), and replacing "present in one, expected in all" with "unless a ruled register entry says otherwise". | Approve. | M6, and every sister-library design. |
| **B-9** | Extend the 2 December native-materials ruling to every library through the register (Rust's Q-9). | Yes. | M6 and M7. |
| **B-10** | Reword the rulings that assume the web leads. R-28 "upstream" means into the baseline first. CONTRACT §3 "measure in a browser" becomes "measure against the baseline". The 28 November "recipes now" means from the record. | Approve all three rewordings. | M6. |
| **B-11** | The parity benchmark: keep Mantine, MUI and Ant Design as coverage evidence, and add each platform's own system (HIG, Material 3, Fluent). | Yes. | M6 (catalogue). |
| **B-12** | Whether the baseline draws the `full` fidelity tier (edge lens, specular) now, or the baseline tier only. | The baseline tier only. Draw `full` as its own page when the first native lens is built. | M2 scope. |
| **B-13** | Rust timing: continue now with an adapter around material input (switching at M4), or pause material work until M1 lands. | Continue with the adapter. | Rust F-06. |
| **B-14** | Where the Sketch file lives: in core under `baseline/` (plain git, reviewed through the record and images), or in a Sketch workspace with core holding exports. | In core under `baseline/`. A workspace can mirror it. | M2 and M3. |
| **B-15** | Release shape: additive minors (3.3 to 3.5), then 4.0.0 when CONTRACT's native contract changes. | Approve. | Release planning. |
