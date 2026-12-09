# 3. Rules, validators and documents that change

The look is not the only thing that changes. Some of core's rules and checks were written
around today's values, and some documents name the web as the authority. Each item below
says what changes, where, and which ruling asks for it. Paths are from the
root of core's repository, where this folder is `baseline/`, unless they say otherwise.

## 1. Motion rules

Meridian kept the button's loading motion ("Keep your proposed loading state", 4 December),
then removed its glint (R-8) and moved its ring to core's period (R-11, "Move to 1200ms").
One departure from core's rules for continuous indicators remains: under reduced motion,
**every loader ring stops on its partial arc** (R-12, "Partial arc, every loader") and
**every indeterminate bar stops on a partial segment** (R-13, "Partial segment"). Core's
recipes and documents change to say so; the validator needs no change (it only requires
that a recipe has a `reduced` entry).

| Core's rule today | Where | Loading in the baseline | Change |
|---|---|---|---|
| Every continuous indicator runs at one period, `motion.flow` (1200ms), "so two in one view never tick against each other" | `tools/validate-motion.cjs` (`assert.equal(recipe.duration, FLOW)`); `core/docs/motion.md` (Continuous policy and the `activity-turn` row); `core/docs/motion-components.md` (the `activity-turn` row) | The ring turns every 1200ms (R-11) | **No change.** The 900ms departure was removed when the glint left the button. |
| Reduced motion leaves "the whole track visible", "never a partial arc" (rings) and "a segment frozen part of the way along reports a measurement nobody took" (bars) | `core/tokens/motion-recipes.json` (the `reduced` text of `activity-turn` and `activity-travel`); `core/docs/motion.md` (their rows and the Continuous policy) | Every loader ring holds still on its **partial arc** (R-12); every indeterminate bar on a **partial segment** (R-13) | `activity-turn`: the ring holds still with its arc at the rest rotation, nothing turning. `activity-travel`: the bar holds still with a segment 40% of the track wide, centred, touching neither end, nothing travelling. The Continuous policy's "leaves the whole track or fill in place, never a partial segment" is replaced by those two still frames; `skeleton-sweep`'s still frame (the static fill) is unchanged. Values: `record.motion.reduced` and `record.progressBar.stillSegment`. |
| A travelling loop's easing must be linear | `tools/validate-motion.cjs` (`recipe.easing === 'linear'`); `core/docs/motion.md` (Continuous policy: "travels linearly") | The ring is linear. The button has no glint (R-8); the skeleton's glint is linear | **No change.** The ease-in-out glint was the only departure, and it was removed (R-8). |

**The button's ring is core's `activity-turn`,** with no override: same period (1200ms),
same easing (linear), and since R-12 the same still frame as every other loader. R-12
covers loaders that turn (the button's ring, the Loader, indeterminate progress rings);
R-13 covers every indeterminate bar (`activity-travel`). The bar's segment is new to core:
its keyframes have no still segment, and every frame of them freezes into a fill touching
one end, which reads as a measured percentage. The centred segment touches neither end.

**`skeleton-sweep` changes its look, not its timing** (R-8): it stays 1200ms and linear,
and its luminance sweep becomes the prismatic glint ([mechanisms §10](02-mechanisms.md#10-the-skeletons-glint)).
Its keyframes in `core/tokens/motion-recipes.json`, the skeleton's material line in
`core/tokens/catalogue/06-feedback.json` ("a slow luminance sweep") and the
`skeleton-sweep` rows in `core/docs/motion.md` and `motion-components.md` change with
it. It passes the validator as it is.

Core has no recipe for **entering and leaving loading**. Add them from the record
(R-7; see [mechanisms §7](02-mechanisms.md#7-transitions-as-tracks)). They are
multi-track transitions, not single-keyframe recipes. Either the recipe format gains
tracks, or each track becomes its own recipe with a delay, grouped under one name.
Whichever is chosen, the validator's spring rule applies to each track's duration as it
does today (the tracks use core's own duration tokens, so their springs already exist).

**Added 6 December (R-42, R-41).** Motion: option C, every duration and depth ×2; the timing
rules T-1 to T-5 go into core's motion validator, with T-3 and T-4 as the seventh batch's
question 6 settles them. Spacing: core gains the floors and S-9 to S-13 as rules, and each
library a check that fails its build under a floor (S-13).

## 2. The design language: a new principle

**Components grow to contain their indicators** (Meridian, 4 December: "a beautiful
extension of Prismata's design language"). A control that gains an indicator, such as a
ring, a badge or a check, makes room for it, and the indicator is never laid over the
label.

- Add it to `core/docs/principles.md` (under "Foundation rules") and to
  `core/docs/components.md`.
- Every component that gains an indicator follows it. The full Sketch build will show
  each one. Today only the button is drawn.

## 3. The neumorphic principle and the dark-mode rule

Add both to `core/docs/materials.md`, next to "Elevation hierarchy":

- **States bend the material:** pressed is concave, hover is convex. Floating neumorphic
  components in glassmorphic materials. States may also lift where a component needs it
  (R-32: Meridian retired "states never lift" entirely, 5 December).
- **Elevation carries priority** (Meridian, 5 December): raised and dipped denote priority,
  hierarchy, UI/UX patterns and controlled visual variety. What should be brought to your
  attention is raised (a reading surface); what you choose to engage with and enter
  something into is dipped (a text input). Add this to `core/docs/principles.md` beside
  the material order.
- **The dark-mode rule** ([mechanisms §4](02-mechanisms.md#4-the-dark-mode-rule)): in
  dark mode, colour rides on the lit side and shade is near-black.
- **Every component and element** (Meridian, 4 December: "we'd like all of Prismata's
  components and elements to have the same neumorphic flair that you've given the button
  and the React Docs hero chip"): the button's state treatment (hover convex, pressed
  concave, prismatic tints, the dark-mode rule) is the standard for every component, not
  the button alone. The full Sketch build draws it for each one; references are the
  button boards and `exports/review/examples/docs-hero-chip-*`.
- **Raised and dipped** (Meridian, 4 December: "the dipped shadows are necessary for
  interact-able elements as well"; ruled 9A): every interactive element has a dipped
  state (pressed and its kin), and where it takes input (a field, a track, a checkbox, a
  switch) that part is a dipped well even at rest.
- **Static elements may mix raised and dipped** (R-25, kept 5A), as the docs hero chip's
  dipped Alpha tag does (`exports/review/examples/docs-hero-chip-dipped-tag-*`). The full
  build draws it per component.
- **Haze and Stone come raised and dipped** (R-27, our reading, for review), and the
  **elevation guide** orders every level from dipped to float
  ([changes](01-changes.md#the-elevation-guide-meridian-4-december-add-an-elevation-guide)).
- **State families** (R-28; families ruled 7A, the mapping a proposal): every state a
  component names belongs to one family that says what it does to the material
  ([changes](01-changes.md#state-families-r-28-families-ruled-7a-the-mapping-is-a-proposal)).
  Add the families to `core/docs/components.md`, and give each catalogue entry's states
  their family when the catalogue is rewritten (M6).

## 4. The material hierarchy and overlays

`core/docs/materials.md` opens with "The defining order is Plastic → Frost → Resin". The
order stays, and two things are added:
- **Which pairs may sit on which** (R-5, R-9): Frost on Resin is allowed as a nested
  look. Haze and Stone sit on Resin; directly on Frost only where the Frost pane is the
  frame (Haze then raised). Haze and Stone never on Plastic (R-10).
- **Framing** (R-9, R-10): a Haze or Stone element with nothing it may sit on gets its
  own frame: Resin if it is interactive, Frost if it is static. Haze and Stone never sit
  on Plastic. The table and Meridian's words are in
  [changes](01-changes.md#the-material-hierarchy-r-5-r-9-r-10). Add this to
  `core/docs/materials.md` and `components.md`. **Each platform is checked for breaks
  during its own realignment, not in a separate audit now** (Meridian chose this on
  4 December, answer 7B). The React docs homepage chip named there is the known break.
- **Mirage becomes a set** (R-4, R-17 to R-20). Mirage keeps its name and becomes the overlay
  material: five options built from the other materials (Glimmer, Reverie, Oasis, Aura
  and Sky; [changes](01-changes.md#mirage-the-overlay-material-r-4-r-14-r-17-to-r-20)),
  Glimmer by default. **The darkened Mirage is scrapped.** In core this means:
  - `core/docs/materials.md`: "Mirage: modal separation" becomes "Mirage: the overlay
    material", describing the five options. Mirage is no longer a material with its own
    recipe beside Plastic, Frost, Resin, Haze and Stone.
  - Tokens: `--pr-mirage-blur`, `--pr-mirage-saturation` and `--pr-mirage-brightness`
    (the darkened recipe) go. `mirage-fill` stays, **with its name** (answer 10A): it is
    Mirage's dim, and Glimmer dims by half of it. `mirage-fallback-fill` was the
    darkened overlay's fallback without `backdrop-filter`; each option needs its own
    fallback, so propose them in the plan.
  - `.pr-mirage` and the libraries' Mirage types keep their names and gain an option.
  - The catalogue's Scrim entry ("The Mirage layer separating an overlay from the scene
    beneath it") stays true; its material line ("Mirage: chromatic diffusion of the real
    scene beneath") becomes the product's Mirage option.
  - Copy that describes the darkened Mirage changes, such as the preview site's
    materials note ("Mirage dims the scene behind a modal"). The Scenes page's
    material-hierarchy studies copy that note as drawn from the site, and keep copying
    it: the note changes in Sketch when the site changes (answer 8A).
- **Choosing an overlay** (R-14, "Default, per-use change"): a product picks a default
  overlay from the family, and a single use (one dialog, drawer, region or other overlay)
  may pick another. Prismata does not fix an overlay per component kind. Today
  `.pr-dialog::backdrop` and `.pr-mirage` hard-wire the darkened Mirage; they read the
  product's Mirage option instead, with a per-use override. Spell both in the plan (a property, a class,
  a token, or a mix); the ten catalogue entries that name "Mirage scrim" (dialog, drawer,
  command palette, tour, lightbox, gallery, product gallery, onboarding block, loading
  overlay, scrim) keep "Mirage" and mean the product's option.
- **A Frost panel never sits on Reverie** (R-21, answer 1A). Reverie is built from Frost,
  so a drawer, tour, onboarding block or search block over it would be Frost on Frost.
  Where a product picks Reverie, its Frost panels get Glimmer (the default) instead.
- **Separation** (R-22, answer 2A): measured (see [changes](01-changes.md#mirage-the-overlay-material-r-4-r-14-r-17-to-r-20)).
  Ruled (R-26, 1B): 3:1 on the dialog's rim in dark mode only.

If the token validator or catalogue checks list allowed material pairs, they gain the
same entries.

## 5. Where the authority is written

| Document | Today | Changes | When |
|---|---|---|---|
| `AGENTS.md`, "Visual authority" | The approved browser screenshots (`approved-crystal`) are "the acceptance standard" | The Sketch baseline and its record are the standard; the screenshots are history | **On the day Meridian approves the baseline** (B-3). Not before. |
| `DESIGN.md`, `PRODUCT.md` | Both point at `approved-crystal` | Same as above | Same day |
| `libraries/CONTRACT.md` §3 ("Measure before assigning": compare "in a browser") | The browser is the measure | "Measure against the baseline" (B-10) | M6 |
| `libraries/CONTRACT.md`, `parity.json` | "A component present in one library is expected in the others" | "…unless a ruled register entry says otherwise", with the availability vocabulary `prismata`, `native-styled`, `native-substitute`, `platform-only`, `not-applicable` (B-8) | M6 |
| Ruling R-28 | "Upstream" means into core's CSS | "Upstream" means into the baseline first (B-10) | M6 |
| The 28 November ruling "recipes now" | Recipes are read from CSS | Recipes are read from the record (B-10) | M6 |
| `core/docs/catalogue.md` | Coverage is measured against Mantine, MUI and Ant Design | Those stay, and each platform's own system joins them: HIG, Material 3, Fluent (B-11) | M6 |
| The 2 December native-materials ruling | Applies to the libraries that asked | Extended to every library through the platform register (B-9) | M6 and M7 |

The B-rulings are recorded with Meridian's words in
`proposals/2026-12-03-baseline-outside-the-web.md`.

## 6. Every change keeps its own history

When a document above changes, its changelog entry names the ruling (`R-…` or `B-…`) and
quotes Meridian's words from `baseline/REVIEW.md`. A later reader then finds why
without asking.
