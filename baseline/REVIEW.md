# Prismata Sketch baseline: review log

Meridian's feedback on the baseline, verbatim and dated, with what changed in
response. The newest entry is at the bottom. Only Meridian approves the baseline; on
that day B-3 takes effect.

## 2026-12-03 — instruction

> "You're going to iterate over and refine the initial Sketch baseline until they match
> Prismata's design specifications, and throughout the process we will take a look and
> tell you what we think. Use any and all skills at your disposal to do so, and if you
> need to create, run, and refine skills to accomplish this task then do so as a
> high-priority task."

Rulings in force: B-1 (approach A), B-2 (script seeds, Meridian approves), B-3 (the
September screenshots stop being the authority once Meridian approves the baseline).
Provisional for the Sketch work, shown for review: B-4 (a) web-matched Glass for Resin;
B-5 swatch groups `Palette/Mode/role`; B-12 baseline tier only.

## 2026-12-03 — pass 1 sent for review

Palettes (6 × light/dark plus status), type scale, the six materials as shared styles
and symbols for every palette × mode, one study per palette × mode, and the material
hierarchy scene rebuilt from the approved study's composition. `tools/check.mjs`: 708
swatches, 72 material styles and 12 text styles match the record.

Awaiting Meridian's comments.

## 2026-12-03 — pass 2 sent for review: the button

A **Components** page with the button for Prism, light and dark: five variants (neutral,
primary, secondary, quiet, danger) × five states (default, hover, pressed, focus,
disabled). Exports: `exports/v2/Button / Prism / {Light,Dark}@2x.png`.

How it is drawn, all from `record/seed.json` → `control` (transcribed from
`prismata.css` `.pr-button` and the control `::before`/`::after` rules, and `motion.js`
for hover):

- Shell: Resin (fill `resin-fill`, `rim` border, `float` elevation, Glass blur per
  provisional B-4 (a)); danger swaps the border to `danger-ink`.
- Pad: feathered Haze 8pt inside the shell, tinted `primary` / `secondary` on those
  variants, absent on quiet.
- Light: sheen, glow and tint under the pad, inset 2 and blurred 2. Hover moves the sheen
  from rest (100%) to 40%.
- Pressed: down 1pt. Focus: 2pt `focus-core` ring 3pt out, with the focus halo.
  Disabled: 55% opacity.
- The 40pt grid behind the material studies is left out here; the discs show the Glass.

Open questions for Meridian:

1. **Loading is not designed anywhere.** Core's `components.md` lists it as
   specification only, and Prismata React has no loading state. It is not drawn. Should
   we design it, and what should it look like?
2. No approved study shows a button, so composition has only your review to check against.

Awaiting Meridian's comments.

## 2026-12-03 — Meridian on Resin and Frost

> "Resin and Frost should be easily distinguishable from each other. Drop the amount of
> blur Resin uses and increase the refraction of both materials"

Before: Resin was Glass at σ 20 with refraction off (provisional B-4 (a): distortion,
depth and chromatic aberration 0); Frost was a plain background blur at σ 40, which
cannot refract. This direction supersedes B-4 (a)'s "refraction off" for both
materials. The baseline now leads core here: core's tokens are unchanged, and the
difference is recorded as a refinement (see `record/refinements.json`) for core to
follow once Meridian approves.

What changed (sent for review the same day):

- **Resin:** blur σ 20 → **σ 6**; refraction on: distortion **0.75**, depth **0.75**
  (1.0 mirrored the background into the corners). Content now shows through Resin,
  bent at the rim.
- **Frost:** stays σ 40, but is now Glass so it can refract: distortion **0.5**, depth
  **0.5**. It stays frosted; colour is drawn towards its edges.
- Chromatic aberration stays 0 (it barely shows at these settings); specular stays off.
- These live in `record/refinements.json` (R-1), layered over core's values by
  `seed-record.mjs`; `record/seed.json` → `refinements` lists each value with the core
  value it replaces. `check.mjs` now checks Glass type, distortion, depth, chromatic
  aberration, brightness and specular.
- Everything on Resin changed with it: the button shell, Haze and Stone on Resin.
- Also in this pass: the **Haze over Resin** scene (Prism), and the material hierarchy
  scene rebuilt at the study's real scale (pass 1 mixed capture pixels, which are 1.25×,
  with CSS points, so its cards were too wide), every measurement now in
  `record/studies`.

Questions for Meridian:

1. Is Resin's lensing the right strength? Over strong colour (the magenta disc behind a
   button) it pulls that colour across the whole shell; Resin's top-left corner also
   picks up a small reflected spot.
2. Frost's refraction is subtle under its heavy frost. More?
3. The captures' copy is September's ("A fully opaque, color-infused base…"); the
   baseline uses today's preview copy. The Haze over Resin body wraps "from" to a
   second line where the capture does not.

Awaiting Meridian's comments.

## 2026-12-03 — Meridian on Resin refraction

> "Alright, drop the refraction of Resin"

Read as "lower", as with the blur in R-1: Resin distortion and depth 0.75 → **0.3**
(below Frost's 0.5). Recorded as R-2 in `record/refinements.json`, superseding R-1's
Resin refraction; Resin's σ 6 and Frost are unchanged.

## 2026-12-03 — Meridian confirms Resin refraction

> "Yes, keep 0.3"

R-2 (Resin distortion and depth 0.3) is confirmed. This confirms the value only; the
baseline as a whole is not yet approved, so B-3 has not taken effect.

## 2026-12-03 — Meridian on pass 2

> "Keep Resin at σ 6 and Frost at 0.5. The button sheet looks good, but there doesn't
> seem to be much of a difference between the default, hover, and pressed states
> (consider a prismatic twist on Neumorphism's perceived physicality, i.e. the changing
> of shadows to make a component appear to be physically pressed). The Haze over Resin
> scene looks good, make more of them."

- R-1 confirmed: Resin σ 6, Frost refraction 0.5.
- Button: the sheet is good; the states need to read as physical. Designed as R-3 (below).
- Haze over Resin: drawn for every palette, light and dark.

What changed (sent for review the same day):

- **Button states, R-3** (`record/refinements.json`, for review). Light falls from above,
  as the float shadow already says, and each state is a physical position:
  - Default (resting): the float shadow, unchanged.
  - Hover (lifted 2pt toward you): the float shadow longer and softer (offset ×1.6,
    blur ×1.5, alpha ×1.1), split into two coloured shadows, `decorative` 7pt left
    and `companion` 7pt right (light 30%, dark 42%), as if light were passing through a prism.
  - Pressed (pushed in 1pt): the deep shadow is gone and only a 1pt contact shadow is
    left; an inset shade along the top (`shadow-contact`); a thin prismatic band inside
    the rim, `decorative` top left and `companion` bottom right; sheen dimmed to 50%.
  - Focus and disabled rest like default.
  - `check.mjs` now works out every state's shadows and offset from the record and
    checks all 50 (planted errors caught).
- **Haze over Resin for every palette**, light and dark (12 scenes, all checked).
  Harbor light matches the September capture's colours, so the captures were most
  likely taken in Harbor.

Questions for Meridian:

1. Is the hover split strong enough (or too strong in dark mode)?
2. Should pressed also compress the Haze pad (a slightly larger inset), or is the shadow
   change enough?
3. Loading is still undesigned.

Awaiting Meridian's comments.

## 2026-12-03 — Meridian's correction

> "One correction. By "make more of them" we didn't mean make variants of Haze over
> resin. We meant make a plethora of examples of combinations of Prismata's materials
> so that we can decide if we want to allow specific combinations of materials outside
> of "Plastic > Frost > Resin, Haze & Stone on Resin" and if we want more overlay
> options than simply Mirage (think of splitting Mirage into a set of backdrop/overlay
> materials based on Prismata's materials). As for the buttons, push them a little
> further but don't go overboard. You have a great sense of what we're asking, improve
> on it instead of changing it."

What changed (sent for review the same day):

- **Buttons, R-3 pushed a step** (same design): hover lifts 3pt with a longer, softer
  shadow (offset ×1.9, blur ×1.7) and a wider prism split (9pt, light 36% / dark 50%);
  pressed sinks 2pt with a deeper inset shade, a slightly stronger prismatic band, the
  sheen at 40%, and the Haze pad squeezed 1pt. All 50 states checked.
- **Combinations** (exploration E-1, Prism light and dark): a 5 × 5 matrix of every
  material on every other, Plastic, Frost, Resin, Haze and Stone, upper over lower,
  each upper plate half on its lower and half over plain content. Today's five are tagged.
  Noticed while drawing: Stone and Haze have almost no body as grounds (they are
  feathered tints), and Resin as a lower layer brightens whatever sits on it.
- **Overlays** (exploration E-1): one app scene with a dialog, drawn under six
  backdrops: Mirage (today), Frost backdrop (frosts the app away), Resin backdrop
  (the app stays visible, softened and bent), Haze veil (a reading veil; the app is
  still legible), Stone wash (a flat tint; barely changes light mode), Plastic curtain
  (the app recedes into the palette's atmosphere). Each is built from its material's
  own record values (`record/refinements.json` E-1).
- The Haze over Resin scenes for every palette stay as conformance scenes; say if you
  want them removed.

Questions for Meridian:

1. Which combinations outside today's rule should be allowed?
2. Which overlays should join Mirage, and what are they for (e.g. Resin backdrop for
   light dialogs that keep context, Frost backdrop for full focus)?

Awaiting Meridian's comments.

## 2026-12-03 — Meridian on overlays and combinations

> "We like all of the suggested overlays. As for the material combinations:
> - We like Frost on Resin, gives a nested look that can be a good visual alternative to
>   the constant Resin on Frost look that we use to help give elevation and contrast and
>   pairs nicely with our Haze on Resin presentation surfaces.
> - Haze on Frost or Plastic might work but only if the Neumorphic shadowing is still
>   distinctly present"

- R-4: all six overlays join the baseline (Mirage, Frost backdrop, Resin backdrop, Haze
  veil, Stone wash, Plastic curtain).
- R-5: Frost on Resin is allowed (nesting). Haze on Frost and Haze on Plastic are
  conditional on distinct neumorphic shadowing: a raised Haze is designed for review.

What changed (sent for review the same day):

- **Overlays are baseline (R-4):** each of the five new backdrops is a shared style per
  palette and mode (`Overlay/<name>/<Palette>/<Mode>`, 60 styles) next to
  `Material/Mirage`; `check.mjs` checks their fills, Glass, dims and opacity.
- **Hierarchy (R-5)** is now in the record (`hierarchy.allowed`, `hierarchy.conditional`).
  The combinations matrix tags Frost on Resin "allowed" and Haze on Frost and on
  Plastic "raised only", drawn with raised Haze.
- **Raised Haze (R-5, for review):** Haze's fill and feather, with neumorphic shadowing:
  a `rim`-coloured light 4pt above, Haze's content shadow deepened (light ×1.9,
  dark ×1.15) and lengthened, a faint decorative/companion split below, and a lit top
  edge. A shared style `Material/Haze raised/…`, checked against the record.
- **Nesting scenes** (Prism, light and dark): Frost on Resin nested beside the Haze on
  Resin presentation surface; raised Haze on Frost and on Plastic.

Questions for Meridian:

1. Is raised Haze's shadowing distinct enough to allow Haze on Frost and Plastic?
2. In dark mode Prismata's shadows are plum by core's design, so they read partly as
   a glow; should raised Haze use a darker shadow in dark mode?

Awaiting Meridian's comments.

## 2026-12-03 — Meridian allows raised Haze

> "Yes, allow it"

R-5 confirmed in full: raised Haze is part of the baseline, and Haze on Frost and Haze
on Plastic are allowed as raised Haze. The dark-mode shadow stays as drawn (plum,
×1.15). This confirms these values only; the baseline as a whole is not yet approved,
so B-3 has not taken effect.

## 2026-12-03 — Meridian on hover, pressed and loading

> "For the button's hover state, tone down the elevation shadows and try something
> neumorphic in the convex sense. The pressed states for the button are perfect and
> exactly what we had in mind (neumorphism applied to our materials so that they appear
> to bend and pop out in the way neumorphic elements would on a fully opaque background,
> but also in such a way that the floating elevation style included in Prismata is
> unaffected, allowing for floating neumorphic components with a suite of glassmorphic
> materials in varying opacities and visual finishes(i.e. our current iterations of
> Plastic, Frost, and Resin) ). You have our go-ahead to design the button's loading
> state."

- Pressed (R-3) confirmed.
- **The principle**, as stated: neumorphism applied to the materials, so they bend
  (concave) and pop out (convex) as neumorphic elements do on an opaque background,
  while Prismata's floating elevation stays unaffected: floating neumorphic components
  in glassmorphic materials of varying opacity and finish.
- Hover: elevation toned down, convex neumorphism instead.
- Loading: go-ahead to design.

What changed (sent for review the same day):

- **Hover, convex (R-3 revised):** the float elevation is exactly default's (no extra
  or scaled shadows, the prism split removed); the button rises 1pt and its face bulges:
  a convex face (`rim` at the top to `shadow-contact` at the bottom), a lit inner top
  edge and a shaded inner bottom edge, a `rim`-coloured light outside the top-left, and
  prismatic inner tints mirroring pressed (companion top-left, decorative bottom-right).
- **Loading (R-6, for review), "held":** float elevation unchanged, a shallow concave
  (a light inset shade), the sheen at 60%; a 16pt progress ring before the label (gap
  9): a decorative-to-companion comet on an `edge` track, or on primary and secondary
  pads a comet in the label's ink on a 28% track of it; a soft prismatic band
  (decorative, glow, companion) sweeping across the pad. The label stays, so the
  button grows only by the ring and gap. Motion: ring one turn per 900ms (linear);
  sweep every 1600ms (ease-in-out). Reduced motion: both hold still. `aria-busy`;
  it does not look disabled.
  A "Button loading" sheet shows four frames for primary, neutral and secondary.
- `check.mjs` checks all 60 states, including the convex face, the ring, its track and
  the sweep (planted errors caught).

Questions for Meridian:

1. Is the convex hover pronounced enough, now that it no longer lifts on its shadow?
2. Loading: is the prismatic sweep welcome, or should only the ring move?

Awaiting Meridian's comments.

## 2026-12-03 — Meridian on the convex hover and dark mode

> "Bulge in a more pronounced manner with a slightly larger radius, and completely
> reinvent how you apply colored neumorphic shadowing on dark mode because the hover and
> pressed states don't have the same affect as light mode at all"

- Hover: a more pronounced bulge with a slightly larger radius. The button is already a
  full pill, so its corner radius cannot grow without changing its height; **read as the
  reach of the bulge's shading** (larger blur and offset, and a bulge that now crosses
  the pad, not only the 8pt ring). Correct us if you meant something else.
- Dark mode: reinvent the coloured neumorphic shading for hover and pressed, so they
  have the same effect as in light mode. Light pressed stays exactly as confirmed.

Why dark failed: every role it used for shade (`shadow-contact` #601D4F, `decorative`,
`companion`) is *lighter* than the dark surface it lands on, so the dark "recess" and
the bottom of the hover face added light where light mode removes it. In light mode
the same layers work because the tints are darker than a white face.

What changed (sent for review the same day; Prism only, as before; the record entries
apply to every palette, the other palettes are not drawn yet):

- **A new rule for dark mode: the colour rides on the light, and the shade is near-black.**
  Light mode colours the shade, because its tints are darker than a white face. On a
  dark face there is little room below the surface (the ring sits at 6–30 L*), and any
  saturated colour is lighter than it. So in dark:
  - **light** carries the prism: pure `decorative` violet on the lit edge, `companion`
    pink beside it, a little `decorative` lifted toward white on a pressed lower wall;
  - **shade** is a deep ink (`canvas` 70% toward black), and where it should keep a hue,
    `decorative` 80% toward black (a near-black violet).
  New in the record: a layer's colour may be a role with `toward` (black/white) and
  `amount`; a state's added layers, convex shell and bulge may be given per mode.
- **Hover, both modes (R-3):** a bigger, wider bulge. Light is the same recipe scaled up
  (offsets 3–4 → 4–5, blurs 6–8 → 10–12, stronger alphas). The bulge now also crosses
  the pad: a new **Face** layer above the pad and under the label (lit top, shaded
  bottom, inner edges), so the whole button domes, not only its 8pt ring.
- **Pressed, dark (R-3):** a near-black violet recess at the top, deep ink top-left,
  and pink and violet light catching the lower wall, mirroring hover. **Light pressed is
  unchanged from the confirmed version** (shell styles diffed before and after).
- **Loading, dark (R-6):** its shallow dip uses deep ink instead of the plum.
- **A reading tool**, `tools/read-depth.mjs`, measures each exported button against
  default in both modes: how much lighter its top is than its bottom (L*, ring and pad),
  how much colour the state brings to the ring (C*), and with `--bands` whether the
  shaded side actually gets darker. Before this pass, dark hover and pressed *removed*
  colour (−5 to −28 C*) where light adds it (+8 to +14), and their "shade" made the
  button lighter. Now (`exports/review/depth-reading.txt`):
  - hover agrees with light on every variant in lightness, and on four of five in
    colour; its shaded bottom gets darker on neutral, primary and secondary (−4 to −14
    L*) and holds level on quiet and danger, which already sit at 6–8 L*;
  - pressed's top gets darker on every variant (−3 to −17 L*);
  - 6 of 30 readings still differ: primary and danger pressed shade about 2× light's
    depth; neutral hover and pressed, and secondary pressed, bring less colour than in
    light; quiet pressed darkens its face 2 L* where light leaves it flat. We have not
    established why neutral misses on colour; its default and hover sit in front of the
    violet disc on the sheet, which may inflate the default it is compared with.
- `check.mjs` now checks the per-mode layers, the mixed colours and the Face (gradient,
  edges, size, and that it sits above the pad and under the label); planted errors in the
  dark-only values were all caught (15 of 15), with none raised on light. The sheet's
  caption no longer says loading is undesigned.

Questions for Meridian:

1. Does dark hover and pressed now have the same effect as light?
2. "Larger radius": we read it as the reach of the bulge's shading. Is that what you meant?
3. Loading (still open): is the prismatic sweep welcome, or should only the ring move?

## 2026-12-03 — Meridian confirms dark parity

> "Yes, same effect"

(In answer to: "Do dark hover and pressed now have the same effect as light?")

- Dark hover and pressed confirmed as having the same effect as light. Pressed is now
  confirmed in both modes; the dark rule (colour on the light, near-black shade) stands.
- Still open: whether "larger radius" meant the reach of the bulge's shading, and
  whether loading's prismatic sweep is welcome or only the ring should move.

## 2026-12-03 — Meridian keeps the loading sweep

> "Keep the sweep"

(In answer to: "Loading: keep the prismatic sweep, or should only the ring move?")

- The prismatic sweep stays in the loading state (R-6), alongside the ring. The rest of
  loading (the ring, the held dip, the dimmed sheen, motion timings) has not been ruled
  on by itself.
- Still open: whether "larger radius" meant the reach of the bulge's shading.

## 2026-12-03 — Meridian confirms the "radius" reading

> "Yes, that's it"

(In answer to: "Did 'larger radius' mean the reach of the bulge's shading?")

- "Larger radius" means the reach of the bulge's shading, as built (offsets 4–5, blurs
  10–12, the bulge carried across the pad). The bulge as drawn has not been ruled on by
  itself.
- Open for review: the hover bulge as drawn, and loading apart from the sweep.

## 2026-12-03 — Meridian confirms the hover bulge

> "Nevermind on the "larger radius" comments, your edits on teh hover bulge before that
> point were perfect"

- The hover bulge as drawn is confirmed (R-3), in both modes. No edit was made after the
  "radius" question, so the confirmed version is the one on the current sheet.
- The "larger radius" comment is withdrawn; it sets no rule. The earlier reading
  ("the reach of the bulge's shading") is not a convention to carry forward.
- R-3 (hover and pressed, light and dark) is now confirmed in full.
- Open for review: loading apart from the sweep (the ring, the held dip, the dimmed
  sheen, the timings).

## 2026-12-03 — Meridian on the loading state

> "We like your proposed loading state, the shallow dip and dimmed sheen could be
> slightly more pronounced but otherwise are great. Elaborate on what you mean by
> timings"

- Loading (R-6) liked as proposed: the ring, the sweep, the held shape.
- The shallow dip and the dimmed sheen: slightly more pronounced. Refine, don't replace;
  loading stays shallower and brighter than pressed.
- Timings: asked to elaborate (answered in the session, summarised below).

What changed (sent for review the same day):

- **Dip, slightly deeper:** the inset shade moves from 2pt down / 5 blur to 3pt / 6 blur,
  light 18% → 24% (`shadow-contact`), dark 60% → 70% (deep ink). Pressed is 4pt / 8 blur
  at 30%, so loading stays the shallower of the two.
- **Sheen, slightly dimmer:** 60% → 50% (pressed is 40%).
- `check.mjs` now also checks each state's sheen opacity (planted errors caught, 20 of 20).

**Timings, explained.** The loading state moves in two ways, and the record sets three
timings:

1. **Ring:** one full turn every 900ms at constant speed (linear), so it reads as steady
   work, never as a stutter.
2. **Sweep:** the glint crosses the pad in 1600ms, slow at the edges and quicker in the
   middle (ease-in-out), then starts again. It runs slower than the ring and on a
   different period (900 vs 1600ms) so the two never pulse in step.
3. **Reduced motion:** both stop. The ring shows a fixed arc, the glint rests mid-pad,
   and nothing else changes.

Not designed yet (no timing in the record): how the button **enters** loading (the dip
settling, the sheen dimming, the ring appearing, the button widening by 25pt for the
ring and its gap), how it **leaves** loading, and any **delay** before loading shows or
**minimum time** it stays, which stop it flickering on fast actions.

Question for Meridian: are the ring's 900ms and the sweep's 1600ms right as they are?

## 2026-12-03 — Meridian keeps the loading timings

> "Keep them"

(In answer to: "Are the ring's 900ms turn and the sweep's 1600ms crossing right as they are?")

- Ring 900ms per turn (linear) and sweep 1600ms per crossing (ease-in-out) confirmed,
  with reduced motion holding both still.
- Still for review: the slightly deeper dip and dimmer sheen sent the same day.
- Not designed: entering and leaving loading, and any delay or minimum time.

## 2026-12-03 — Meridian approves the dip and sheen; go-ahead on entry and exit

> "Yes, design it"

(In answer to: "Should I design how the button enters and leaves loading next?")

> "Side note, the deeper dip and dimmer sheen are approved"

- Loading's deeper dip (3pt / 6 blur, light 24%, dark 70%) and dimmer sheen (50%)
  approved. R-6 as drawn is now confirmed in full.
- Go-ahead to design how the button enters and leaves loading.

What was designed (R-7, for review; a new "Button loading in and out" sheet, both modes):

Durations and easings are core's motion tokens (press 120ms, state 213ms, spatial 293ms,
exit 160ms; enter, settle and exit easings). Core has no button loading transition.

- **Enter, from pressed** (all within 333ms):
  - *width*: the space for the ring and its gap (25pt) opens over 293ms (enter easing).
    The button stays centred, so it grows about 12.5pt each side.
  - *shape*: the press settles into the held dip over 213ms (settle): it rises from 2pt
    to 0, the sheen goes from 40% to 50%, and the shading moves from pressed to loading.
  - *ring*: fades in over 120ms (enter), starting at 120ms, once the space has mostly opened.
  - *sweep*: fades in over 213ms (enter), also from 120ms.
- **Exit, to default** (within 373ms):
  - *ring* and *sweep*: fade out first, over 160ms (exit easing).
  - *width* and *shape*: from 80ms, the button narrows over 293ms and rises out of the dip
    to default over 213ms (settle).
- **No delay and no minimum time.** Loading shows when the work starts and ends when it
  resolves, as core requires ("starts when the work starts and stops when it resolves";
  visual clocks never delay the action). A quick action shows a brief, softly faded ring.
- **Reduced motion:** every part takes its end value at once (core: present the final
  state immediately).
- The sheet shows five frames of each, for primary and neutral, with a timing chart. The
  in-between shading is a cross-fade of the two states' shadow layers: a storyboard, not
  a renderer's exact interpolation.
- `check.mjs` works out all 40 frames from the record: ring, sweep and sheen opacity,
  width, offset, centring and shading. Planted timing errors were caught (40 of 40).

**Found while designing: two departures from core's indicator rules** (core
docs/motion.md, `activity-turn`):

1. **One period for every continuous indicator:** core runs loaders at 1200ms
   (`motion.flow`), "so two in one view never tick against each other", and core's
   motion validator refuses other loops. Loading's ring (900ms) and sweep (1600ms) differ.
2. **Reduced motion shows the whole track:** core: "Never a partial arc, which reports a
   measurement nobody took." Loading's reduced-motion ring shows a partial arc.

We proposed those values without checking core; that was our miss. Meridian confirmed
900/1600ms before this was known.

Question for Meridian: align loading with core's indicator rules (both at 1200ms; reduced
motion shows the whole track), or keep loading's own?

## 2026-12-04 — Meridian keeps the loading state; realignment and handoff

> "We love your proposed loading state, and think that components growing to contain
> indicators is a beautiful extension of Prismata's design language. Keep your proposed
> loading state, and keep in mind that Prismata will be realigned with your baseline. To
> that end there should be a handoff document (or set of documents) to prepare our
> development team to fully complete that realignment. If there are any other fine details
> you'd like to hash out via examples, iteration, and back-and-forth discussion then please
> do so. Once we are done with this stage of design, please proceed with creating Sketch
> examples of the entirety of Prismata following it's new baseline including absolutely
> all of Prismata's components, surfaces, transitions and animations, etc."

- Loading kept as proposed, departures from core included: the ring at 900ms and the
  sweep at 1600ms (not core's single 1200ms period), and a partial arc under reduced
  motion. Core's indicator rules and validator are to follow the baseline here.
- Entering and leaving loading (R-7) kept: **components grow to contain their
  indicators** is now part of Prismata's design language.
- Prismata (core and the libraries) will be realigned with the Sketch baseline. A
  handoff document set for the development team is to be written.
- Fine details may be raised now, with examples, one at a time.
- After this stage of design: Sketch examples of all of Prismata on the new baseline
  (every component, surface, transition and animation). A plan for that comes first.

## 2026-12-04 — Meridian rules on B-4 to B-15

> "Present your proposal decisions here for us to rule on before proceeding any further"

> "Accept all"

- Every recommendation accepted, as presented: B-4 (refraction as ruled, specular off,
  brightness 1.06 / 0.96 is the baseline value), B-5, B-6, B-7, B-8, B-9, B-10, B-11, B-12,
  B-13, B-14 (the Sketch file moves into core under `baseline/`), B-15 as revised (opt-in
  during 3.x, the default in 4.0.0). Recorded in the proposal.


## 2026-12-04 — Handoff set written; first open question

The realignment handoff is in `handoff/`: README, 01 changes, 02 mechanisms, 03 rules and
documents, 04 verification, 05 order of work and open questions. `handoff/reference/`
holds the resolved button states as CSS for all six palettes and modes, plus the loading
motion (generated by `tools/export-css-reference.mjs` from the record).

**Found while writing it: a third departure from core's indicator rules.** Core's motion
validator requires every travelling loop to be linear ("its easing must be linear"), and
`motion.md` says continuous recipes travel linearly. The glint is ease-in-out. Meridian
confirmed ease-in-out on 3 December without being told it departs from that rule. Our
miss again: the 4 December disclosure named the period and the partial arc, not the
easing.

Example: `exports/review/glint-easing.html` (ease-in-out and linear side by side, light
and dark, with a slow-motion switch).

Question for Meridian: keep the glint ease-in-out, or make it linear as core requires?

## 2026-12-04 — Meridian moves the glint to skeletons (R-8)

> "Remove the loading glint entirely and give it to Skeletons where it belongs"

(In answer to: "Keep the glint ease-in-out, or make it linear as core requires?")

- **Loading:** the glint is gone from the button. Loading is the held dip, the dimmed
  sheen and the ring. Entering and leaving keep their timings, with no glint track.
  The easing question is closed: with no glint on the button, there is no ease-in-out loop.
- **Skeleton** (drawn for review; new sheet "Skeleton / Prism / Light, Dark"): the
  prismatic glint (the same band: `decorative` → `glow` → `companion`, 40% wide) becomes
  the skeleton's sweep, in place of core's plain luminance sweep.
  - One band crosses the **whole skeleton**, not each shape, so the shapes light in turn
    as one light passes. It enters and leaves beyond the edges, so the restart is never seen.
  - Timing is core's own `skeleton-sweep`: 1200ms, linear. That already meets core's rules
    for loops, so it adds no departure.
  - Reduced motion: no glint, the static fill (as core). It resolves with core's
    `skeleton-resolve`, unchanged.
  - Shown on a Haze card on Resin: four frames (150, 450, 750, 1050ms) and reduced motion.
- `check.mjs` checks all 70 skeleton shapes (fill, glint colours and position per frame);
  planted errors were caught. The handoff and `handoff/reference/skeleton.json` are updated.
- Removed: `exports/review/glint-easing.html` (the question it illustrated is closed).

Still open, to ask one at a time: with the glint gone, the ring's 900ms no longer has
a partner to stay out of step with; it could take core's 1200ms or keep 900ms.

Question for Meridian: is the skeleton's glint right as drawn?

## 2026-12-04 — Skeleton approved; nesting rule for Haze and Stone on Frost

> "The Skeleton's glint is right as-drawn, but on the topic of nesting we need you to
> /si:remember that Haze and Stone should never be on Frost without a Resin surface framing
> the Haze element. Drawing Haze and Stone directly on top of Frost ONLY works when you're
> replacing a Resin surface frame with a Frost surface pane"

(With a screenshot of the Nesting sheet's "Frost on Resin" board, light mode: the Stone
chips Filters, Recent and Shared sit directly on the Frost pane nested in Resin.)

- **R-8 skeleton confirmed:** the glint as one band across the whole skeleton, core's
  1200ms linear timing, no glint under reduced motion.
- **Nesting rule (to become R-9):** Haze and Stone sit on Resin. They may sit directly on
  Frost only when that Frost pane takes the place of the Resin frame. Saved to memory.
- Read against the sheets: the "Frost on Resin" board breaks it (Stone on a Frost nested
  in Resin, with Resin still underneath). Raised Haze on a Frost pane that sits directly on
  Plastic reads as the allowed case. The combinations matrix and the record's hierarchy
  (R-5) change once the fix for the board is chosen.

Question for Meridian: on the Frost on Resin board, should Filters, Recent and Shared each
get a Resin frame around their Stone, or should a nested Frost hold no Haze or Stone at all?

## 2026-12-04 — Framing: Resin for interactive, Plastic for static (R-9)

> "If the chips are meant to be interactive, then frame them with Resin. If they are
> non-interactive, frame them in Frost or Plastic (ideally Plastic unless the
> non-interactive element is directly atop a pre-existing Plastic surface)"

(In answer to: "On the Frost on Resin board, should each chip get a Resin frame around its
Stone, or should a nested Frost hold no Haze or Stone at all?")

> "Also note that the framing rule presented to you is meant to address egregious breaks
> in our design aesthetic such as in the provided screenshot from the homepage of the
> Prismata React docs site"

(With a screenshot of the docs homepage chip "Alpha 0.2.0-alpha.1 is on npm".)

- **R-9 recorded** (`record.hierarchy`): Haze and Stone sit on Resin; directly on Frost
  only where the Frost pane is the frame (Haze then raised). A Haze or Stone element with
  nothing it may sit on gets its own frame: Resin if interactive; Plastic if static (Frost
  if it sits directly on Plastic). Plastic on Frost is allowed only as such a frame.
- **Frost on Resin board redrawn:** Filters, Recent and Shared are Resin chips (a Resin
  capsule with the Stone 6pt inside), and a static "3 saved" label is framed in Plastic.
  Captions name which is which.
- **Combinations sheet:** Stone on Frost and Plastic on Frost are now conditional cells,
  and Haze on Frost reads "raised, as frame".
- `check.mjs` checks the board: nothing Haze or Stone sits directly on the nested Frost,
  and each element has the right frame with its Stone inside and on top. Planted errors
  were caught (6 of 6).
- **The rule's purpose**, as Meridian put it: stopping egregious breaks. The React docs
  chip is a link (interactive) drawn as a flat 60% surface fill with a 1px outline and no
  material (`prismata-react/apps/docs/app/page.tsx:47`, `.hero-chip` in
  `app/site.css:329`). Under R-9 it is framed in Resin. Logged in the handoff as the first
  break to fix; not changed here.

## 2026-12-04 — Static elements framed in Frost; no Haze or Stone on Plastic (R-10)

> "Following our previous message, the chip on the React docs homepage (being a
> non-interactive element) should be a Haze content fill over a Frost frame (we've seen
> what they look like framed in Plastic, and we find it visually unappealing. Ban Haze and
> Stone on Plastic in favor of Haze and Stone on Frost for non-interactive elements).
> Don't edit the Prismata React docs page however, as you need to /si:remember that it will
> be updated when all of Prismata is realigned with your baseline"

- **R-10 recorded** (`record.hierarchy`): Haze and Stone never sit on Plastic (`banned`),
  replacing R-5's raised Haze on Plastic and R-9's Plastic frame. Static elements are
  framed in Frost; interactive ones stay framed in Resin.
- **Frost on Resin board:** "3 saved" is now a Haze fill in a Frost frame.
- **Raised Haze board:** the "Haze on Plastic" half is now "Stone on Frost" (a Stone label
  on a Frost pane that stands where a Resin frame would be).
- **New board, "Example / Docs hero chip":** the docs chip as the baseline draws it: a
  Haze content fill in a Frost frame on Plastic, with the primary "Alpha" tag and the
  version text. Review images in `exports/review/examples/`.
- **Combinations sheet:** Haze on Plastic and Stone on Plastic read "never".
- `check.mjs`: the static label's Frost frame and Haze, no Haze or Stone on Plastic on the
  nesting and example boards, and the docs chip's anatomy. Planted errors were caught (3 of 3).
- The docs page is not edited; it changes in the realignment (saved to memory). The
  earlier proposal of a session to fix it was withdrawn.

## 2026-12-04 — Docs hero chip approved

> "Yes, as drawn"

(In answer to: "Is the docs hero chip right as drawn?")

- The docs hero chip (Haze content fill, raised, in a Frost frame on Plastic, with the
  primary "Alpha" tag) is confirmed, and with it R-10's drawings: "3 saved" on the Frost on
  Resin board and Stone on Frost on the raised-Haze board.

**Next question: the ring's period.** The ring turns every 900ms so that it would never
pulse in step with the button's glint (R-6). The glint is now the skeleton's (R-8), on
core's 1200ms. With no glint on the button, the ring's 900ms keeps one departure from core:
core runs every continuous indicator at one period so that "two in one view never tick
against each other", and a 900ms ring beside a 1200ms skeleton drifts in and out of step.

Example: `exports/review/ring-period.html` (900 and 1200ms, each beside a skeleton, light
and dark, with a slow-motion switch).

Question for Meridian: keep the ring at 900ms, or move it to core's 1200ms?

## 2026-12-04 — R-11: the ring moves to 1200ms

> "Move to 1200ms"

(In answer to: "Keep the loading ring at 900ms, or move it to core's 1200ms?")

- The ring turns once per 1200ms (`motion.flow`), linear: the same as core's
  `activity-turn`. Recorded as R-11 in `record/refinements.json`; the record was
  regenerated, the file rebuilt, `check.mjs` passes, and the loading review images and
  `handoff/reference/loading-motion.json` were refreshed.
- The one remaining departure from core's indicator rules is the partial arc under
  reduced motion. The handoff (01, 02 §8, 03 §1, 04, 05) now says so; the ring-period
  question is closed and `exports/review/ring-period.html` was removed.

## 2026-12-04 — Motion Studies page

> "Side note, create a new page in the Sketch document titled Motion Studies and make sure all animation panes are there"

- New page **Motion Studies**, after Components. It holds every animation board in the
  file, light and dark: Button loading (the ring's four frames), Button loading in and
  out (the storyboard and timing chart), and Skeleton (the glint's four frames and
  reduced motion). They were moved from Components, not copied, so each board exists
  once; Components keeps the button state sheets.
- The moved boards export identical to their review images, pixel for pixel. The whole
  page is in `exports/review/motion-studies-page.png`.
- `check.mjs` now fails if an animation board is missing from Motion Studies or sits on
  another page (planted errors caught: 4 of 4, and 13 of 13 with the page renamed).
  Every motion board drawn in the full build joins this page.

## 2026-12-04 — The partial arc, drawn

> "Draw the partial arc comparison"

- New boards **Loading still frame / Prism / {Light, Dark}** on the Motion Studies page.
  They show the loading ring's still frame under reduced motion, two ways, with the same
  ring:
  - left, **partial arc**: the baseline today (the ring stops on its arc);
  - right, **whole track**: core's rule for `activity-turn`, "the whole track visible and
    nothing turning. Never a partial arc, which reports a measurement nobody took." The
    arc is left out and the track stays as drawn.
- Rows: the primary, neutral and secondary buttons; the ring at 4× for close reading; and
  a loader beside text. The Loader is not designed yet, so that row borrows the button's
  ring and is labelled as a stand-in.
- The ring's drawing moved into one shared function (`progressRing()`). Every existing
  board exports identical, pixel for pixel. `check.mjs` checks the 20 rings (an arc only on
  the partial-arc side); planted errors were caught (2 of 2).
- Review images: `exports/review/loading-still-frame-prism-{light,dark}.png`, and the
  whole page in `motion-studies-page.png`.

Question for Meridian: under reduced motion, should the loading ring stop on its partial
arc for every loader, on its partial arc for the button only, or show the whole track
for every loader (core's rule)?

## 2026-12-04 — R-12: partial arc, every loader

> "Partial arc, every loader"

(In answer to: "Under reduced motion, where should the loading ring stop?", with the
Loading still frame boards on the Motion Studies page.)

- Under reduced motion, every loader that turns (the button's ring, the Loader,
  indeterminate progress rings) holds still on its partial arc at the rest rotation.
  Core's rule ("the whole track visible… Never a partial arc") is replaced for
  `activity-turn`. Recorded as R-12 in `record/refinements.json` (`record.motion.reduced`).
- The button's ring is now core's `activity-turn` with no override. The still frame is
  the one remaining departure from core's indicator rules.
- The Loading still frame boards now label the left side as ruled and keep core's rule
  on the right for comparison. Rebuilt; `check.mjs` passes; review images refreshed.
- Handoff 01, 02 §8, 03 §1, 04 and 05 updated. The indeterminate bar (`activity-travel`)
  is not covered by this ruling and becomes open question 2.

## 2026-12-04 — The bar's still frame, drawn

> "Draw the bar"

- New boards **Bar still frame / Prism / {Light, Dark}** on the Motion Studies page: core's
  indeterminate bar (`activity-travel`) under reduced motion, two ways:
  - left, **partial segment**, as every loader ring now stops on its arc (R-12);
  - right, **whole track**: core's rule, "the whole track visible. A segment frozen part
    of the way along reports a measurement nobody took."
- Rows: the bar under its label; a ring and a bar in one view (the ring keeps its arc on
  both sides, as R-12 ruled); and the bar in a card (Haze on Resin, as the skeleton's).
- The bar is not designed in the baseline yet. It is drawn as core's catalogue describes
  it (an 8pt pill track, a primary fill on a primary-soft track), transcribed into
  `record.progressBar` with its source.
- **Our proposal, named as such:** the partial segment is 40% of the track and centred.
  Every frame of core's own motion (the segment travelling from −100% to 100%) is a fill
  touching one end of the track, which reads as a measured percentage; a centred segment
  touches neither end.
- `check.mjs` checks the 12 bars (segment width, centring, neither end touched; track
  alone on the right; the ring's arc kept); planted errors were caught (3 of 3).
- Review images: `exports/review/bar-still-frame-prism-{light,dark}.png`.

Question for Meridian: under reduced motion, should the indeterminate bar stop on a
partial segment, as the rings do, or keep core's whole track?

## 2026-12-04 — R-13: partial segment

> "Partial segment"

(In answer to: "Under reduced motion, where should the indeterminate bar stop?", with the
Bar still frame boards on the Motion Studies page.)

- Under reduced motion, every indeterminate bar (`activity-travel`) holds still on a
  partial segment, as drawn: 40% of the track, centred, touching neither end. Core's rule
  ("the whole track visible") is replaced. Recorded as R-13 in `record/refinements.json`
  (`record.motion.reduced['activity-travel']`; `record.progressBar.stillSegment`, now
  marked "ruled as drawn (R-13)").
- With R-12, every continuous indicator now has a ruled still frame: rings on their arc,
  bars on a centred segment, skeletons on their static fill (core, unchanged).
- The Bar still frame boards now label the left side as ruled. Rebuilt; `check.mjs`
  passes; review images and `handoff/reference/loading-motion.json` refreshed.
- Handoff 01, 02 §8, 03 §1, 04 and 05 updated; the bar question is closed.

## 2026-12-04 — Choosing an overlay, drawn

> "Draw overlay picking"

- New boards **Overlay picking / Prism / {Light, Dark}** on the Overlays page, below the
  six reviewed overlay boards. Three ways of choosing, across, over the same three moments,
  down: a dialog, a drawer, and a loading overlay over one region (the report card).
  - **One overlay for the whole product:** the product picks one; everything uses it.
  - **A product default; one use may change it:** drawn with Mirage as the default and
    one region changed to Frost backdrop.
  - **Set by component kind:** the design system pairs each kind with an overlay;
    products don't choose. The pairings drawn (dialogs Mirage, drawers Resin backdrop,
    loading overlays Frost backdrop) are stand-ins; choosing this option opens a
    question about the pairings.
- Everything on these boards is our proposal, in `record.overlayPicking`. Two things
  named on the board: Mirage as the default is our proposal (R-4 added five overlays
  without naming one), and under the first two options a product could pick Frost
  backdrop, which would put the drawer's Frost panel on Frost, a pair not drawn yet.
- How the choice is spelled in code (a property, a class, a token) is left to the team's
  plan, as the opt-in switch is.
- Captions sit in the gutters as plain text, not on material plates. Noticed while
  drawing: the six reviewed overlay boards name each overlay on a bare Stone plate. On
  Plastic curtain that reads as Stone on Plastic, which R-10 bans. Not redrawn; to raise
  with Meridian.
- `check.mjs` checks the 18 cells (each backdrop's shared style, its extent, and the
  caption naming it); planted errors were caught (4 of 4). Every earlier board exports
  identical to the previous build.
- Review images: `exports/review/overlays/overlay-picking-prism-{light,dark}.png`.

Question for Meridian: who picks a product's overlay: the product, once for everything;
the product as a default that one use may change; or the design system, per component
kind?

## 2026-12-04 — R-14: a product default, one use may change it

> "Default, per-use change"

(In answer to: "Who should pick a product's overlay?", with the Overlay picking boards.)

- A product picks a default overlay from the family, and a single use (one dialog, drawer,
  region or other overlay) may pick another. Prismata does not fix an overlay per
  component kind. Recorded as R-14 (`record.overlays.picking`).
- What was ruled is who picks. Which overlay a product gets before it picks (we propose
  Mirage, today's look) is a new open question, as is Frost backdrop behind Frost panels,
  which R-14 now allows a product to choose.
- The Overlay picking boards now mark the second option as ruled and the others "not
  chosen"; the overlays in each cell stay proposals. Rebuilt; `check.mjs` passes.
- Handoff 01, 03 §4, 04 and 05 updated. The name labels on the six overlay boards (Stone
  on Plastic curtain) were added to the open questions.

## 2026-12-04 — R-16: the Resin scrim is the default, and the overlays are renamed

> "Yes, but swap Mirage for the Resin backdrop and rename what was once Mirage to something more appropriate to it's visual presentation (and make sure it aligns with the names you come up with for the other overlay options)"

(In answer to: "Should Mirage be Prismata's default until a product picks one?")

- **The default:** until a product picks its own, every overlay is the Resin scrim
  (formerly Resin backdrop). Recorded as R-16 (`record.overlays.picking.default`).
- **The names** (ours, on Meridian's instruction; awaiting confirmation): each overlay is
  named for what it is made of, then "scrim", core's catalogue name for the layer behind
  an overlay. Mirage darkens the app and deepens its colours into blurred fields, so it
  becomes **Ink scrim**.

  | Now | Formerly |
  |---|---|
  | Ink scrim | Mirage |
  | Frost scrim | Frost backdrop |
  | Resin scrim | Resin backdrop |
  | Haze scrim | Haze veil |
  | Stone scrim | Stone wash |
  | Plastic scrim | Plastic curtain |

  Recorded in `record.overlays.names`; the seed renames the family and keeps each former
  name. Core's keys (`mirage`, `mirage-fill`, `--pr-mirage-*`, `.pr-mirage`) are unchanged
  in the record; renaming them is in the team's plan (handoff 03 §4).
- **R-15, superseded:** Meridian first answered by button in a parallel copy of this
  conversation:

  > "Yes, Mirage"

  That copy recorded it as R-15 and exported `exports/v28` (a partial export, 13:57). The
  answer above came after it, to the same question, and supersedes it. R-15 stays in the
  record, marked superseded.
- Rebuilt: the Mirage style is now `Overlay/Ink scrim/…`, the boards and Study labels say
  Ink scrim, and the picking caption names the Resin scrim as the ruled default and
  marks the six names as our proposal until Meridian confirms them (it reads
  `record.overlays.namesStatus`, now "R-16: named, for confirmation").
  "Mirage" is still drawn in two places, on purpose: the picking caption ("Today core gives
  every overlay Mirage") and the Scenes page's material-hierarchy note ("Mirage dims the
  scene behind a modal"), which copies the preview site's text; that wording changes with
  the team's rename (handoff 03 §4). `check.mjs` passes; two planted errors (the
  old style name, a relabelled backdrop) were caught.
- Every other board exports identical to v26. Review images under the new names:
  `exports/review/overlays/{ink,frost,resin,haze,stone,plastic}-scrim-{light,dark}.png`
  and the updated `overlay-picking-prism-*`. The files under the former names stay as
  history.
- Handoff 01, 03 §4, 04 and 05 updated. Open question 2 is now the names.

Things a confirmation would also settle:
- We read "align with the names you come up with for the other overlay options" as
  renaming all six. The narrower reading keeps the five names reviewed under R-4 and
  renames only Mirage.
- Mirage's new name reaches across core: `--pr-mirage-*`, `.pr-mirage`, the `mirage`
  material key, the "Mirage: modal separation" section and the catalogue.
- Ink is the only name not taken from a Prismata material.
- Core's catalogue already has a component called Scrim (07-overlays, "the Mirage layer
  separating an overlay from the scene beneath it"). Each overlay name would read as a
  kind of that component.
- In the Sketch file, Mirage's shared style moved from `Material/` to `Overlay/`, next to
  the other five; its swatch frames on the Materials page keep their place.

Question for Meridian: do the six scrim names stand, or should only Mirage be renamed?

## 2026-12-04 — R-17: Mirage becomes a set of overlays; the darkened Mirage is scrapped

> "What we meant was make the Resin backdrop the default overlay for Mirage, we wanted to keep the darkened overlay but we now think that it should be scrapped entirely. The other five overlay options should be renamed to something aligned with the word Mirage and presented as new overlay options to turn what was one default overlay material into a set of configurable overlay materials"

(In answer to: "Do the six scrim names stand, or should only Mirage be renamed?")

- **We had misread R-16.** Mirage keeps its name. R-16's names (the "… scrim" set) are
  withdrawn; R-16 stays above as history and is marked superseded in the record. Its
  default, the Resin option, stands.
- **Mirage is now the overlay material:** five options, each built from one material.
  **The darkened Mirage is scrapped entirely**: core's recipe (diffusion 28, saturation
  1.65, brightness 0.88 and `mirage-fill` over the scene) is drawn nowhere and kept only
  in `record.overlays.scrappedOverlays` for history. Recorded as R-17.
- **The option names** (ours, on Meridian's instruction; awaiting confirmation): each is
  its material, then Mirage.

  | Option | Formerly (R-4) |
  |---|---|
  | Resin Mirage (the default) | Resin backdrop |
  | Frost Mirage | Frost backdrop |
  | Haze Mirage | Haze veil |
  | Stone Mirage | Stone wash |
  | Plastic Mirage | Plastic curtain |

- **Still from the darkened Mirage:** Resin Mirage dims the scene by half of
  `mirage-fill`, as reviewed under R-4, so that token stays.
- **Redrawn, for review:**
  - The Mirage overlay board is gone; five option boards remain, renamed.
  - The Materials page drops the Mirage symbol (five materials remain).
  - Every Study board's last panel was the darkened Mirage. It is now Resin Mirage, with
    its label in the normal label type (it was white on dark). The caption reads "Resin
    Mirage (Mirage's default) over the scene".
  - On the Overlay picking board, the "set by component kind" stand-in for dialogs was
    the darkened Mirage. It is now Haze Mirage, a dialog-over-overlay pair already
    reviewed on the Haze veil board. That column is not chosen.
  - The picking caption says Mirage is now a set, the darkened Mirage is scrapped, the
    default is Resin Mirage, and the option names are our proposal. All names are drawn
    from the record.
- `check.mjs` now fails if any style or layer carries the scrapped recipe, whatever it is
  called, and checks that every Study board ends on Mirage's default option. Four planted
  errors were caught: the recipe on a renamed style, the recipe on a page layer, the Study
  panel styled as Frost Mirage, and the Study label changed. Every other board exports
  identical to v29. Export: `exports/v30`.
- Review images: `exports/review/overlays/{resin,frost,haze,stone,plastic}-mirage-{light,dark}.png`,
  the updated `overlay-picking-prism-*`, and `exports/review/study-mirage-default-prism-*`.
  The "… scrim" images and the older ones stay as history.
- **Handoff:**
  - 01's overlay section is rewritten as "Mirage, the overlay material".
  - 03 §4 now says what core loses:
    - the darkened recipe's three tokens;
    - `mirage-fallback-fill`, since each option needs its own fallback;
    - Mirage as a material with its own recipe;
    - the Scrim entry's "chromatic diffusion" line.
  - The instruction to rename `--pr-mirage-*` and `.pr-mirage` is withdrawn.
  - 04 and 05 updated; open question 2 is now the option names.
- Still drawn on purpose: the Scenes page copies the preview site's note "Mirage dims the
  scene behind a modal" (handoff 03 §4).

Question for Meridian: do the five option names stand (Resin, Frost, Haze, Stone and
Plastic Mirage), or should each be a word of its own in Mirage's spirit?

## 2026-12-04 — R-18: Mirage-themed words for the five options

> "Mirage-themed words"

(In answer to: "Do the five Mirage option names stand (Resin, Frost, Haze, Stone and
Plastic Mirage), or should each be a word of its own in Mirage's spirit?")

- Each option gets a word of its own (ours, awaiting confirmation). Recorded as R-18
  (`record.overlays.names`, "named, for confirmation"); R-17's names are replaced, and
  the rest of R-17 stands.

  | Option | Built from | Why the word |
  |---|---|---|
  | Glimmer (the default) | Resin | the scene glimmers through, bent but visible |
  | Morgana | Frost | Fata Morgana, the mirage that distorts a scene beyond recognition |
  | Oasis | Haze | where the eye rests: a reading veil |
  | Dune | Stone | a flat, sand-like tint |
  | Sky | Plastic | a desert mirage is an image of the sky; Sky replaces the app with the palette's atmosphere |

- **Checked against core's vocabulary.** We avoided two words:
  - *Horizon* is already a Plastic atmosphere in core (`data-prismata-atmosphere=horizon`), and Sky is built from that atmosphere.
  - *Shimmer* is core's word for an animated loading sheen ("no endless shimmer"). An overlay that doesn't move shouldn't echo it.
- **Rebuilt.** Every drawn name comes from the record. The seed now also derives the default rule and the picking status from the names, so no stale name is left in the record outside the refinement history.
  - `check.mjs` passes.
  - Only the five option boards, the picking boards and the 12 Study boards changed from v30. Export: `exports/v31`.
- **Review images:**
  - `exports/review/overlays/mirage-{glimmer,morgana,oasis,dune,sky}-{light,dark}.png`
  - the updated `overlay-picking-prism-*`
  - `exports/review/study-mirage-default-prism-*`

  Older images stay as history.
- Handoff 01, 03 §4, 04 and 05 updated.

Question for Meridian: do Glimmer, Morgana, Oasis, Dune and Sky stand?

## 2026-12-04 — R-19: Morgana and Dune change

> "Change Morgana & Dune"

(In answer to: "Do Glimmer, Morgana, Oasis, Dune and Sky stand?")

- Two new words of ours, chosen like Glimmer, Oasis and Sky to name how a mirage looks
  rather than a place or a person:
  - **Reverie** (built from Frost): the scene dissolves into a dream, frosted past
    recognition.
  - **Aura** (built from Stone): an even tint of colour, lighter in light mode and
    darker in dark.
- Both checked clear of core's vocabulary. Recorded as R-19; Glimmer, Oasis and Sky
  stand from R-18.
- Rebuilt; `check.mjs` passes. Only the two renamed option boards and the picking boards
  changed from v31. Export: `exports/v32`.

## 2026-12-04 — R-20: the five Mirage option names are confirmed

> "We approve of Reverie and Aura, please proceed"

(In answer to: "Do Reverie (Frost) and Aura (Stone) stand?")

- **Confirmed:** Glimmer (Resin, the default), Reverie (Frost), Oasis (Haze), Aura (Stone)
  and Sky (Plastic). Glimmer, Oasis and Sky stood when Meridian changed only the other
  two. Recorded as R-20; `record.overlays.namesStatus` reads "R-20: confirmed".
- The picking caption no longer calls the names a proposal (it reads the record).
  Rebuilt; `check.mjs` passes; only the picking boards changed.
- Review images: `exports/review/overlays/mirage-{glimmer,reverie,oasis,aura,sky}-{light,dark}.png`
  and `overlay-picking-prism-*`. The Morgana and Dune images stay as history.
- Handoff 01, 03 §4, 04 and 05 updated. The names question is closed; the open
  questions are renumbered, and the next is Reverie behind a Frost panel.

## 2026-12-04 — Direction: the neumorphic flair on every component

> "Also please /si:remember that we'd like all of Prismata's components and elements to have the same neumorphic flair that you've given the button and the React Docs hero chip"

- The button's state treatment becomes the standard for every Prismata component and
  element: hover convex, pressed concave, prismatic tints and the dark-mode rule, with
  floating elevation unchanged. The references are the button boards and
  `exports/review/examples/docs-hero-chip-*`.
- Added to handoff 03 §3, next to the neumorphic principle and the dark-mode rule. The
  full Sketch build's plan will draw it for each component. Saved to memory.

## 2026-12-04 — Direction: open questions in one batch

> "No, then present all of your questions as multiple choice in one big batch. Make sure you give us the option to elaborate in a more verbose form if we need to."

(In answer to: "Shall I draw Reverie behind a Frost panel next?")

- Reverie behind a Frost panel is not drawn now. Every open question goes to Meridian at
  once, each as multiple choice with our recommendation first and a "your own words"
  option. The batch is kept in `questions/2026-12-04-open-questions.md`.

## 2026-12-04 — Answers to the first batch (R-21 to R-24)

> "All of your recommendations with the exception that we will be choosing option B for question 7"

(In answer to the eleven questions in `questions/2026-12-04-open-questions.md`.)

So: 1A, 2A, 3A, 4A, 5A, 6A, **7B**, 8A, 9A, 10A, 11A.

- **1A, Reverie behind a Frost panel (R-21).** A Frost panel never sits on Reverie. Where a
  product picks Reverie, its Frost panels get Glimmer. Recorded in
  `record.overlays.picking.frostPanelsOnReverie`; the picking boards' caption states it.
- **2A, separation (R-22).** Measured: see the next entry.
- **3A, board labels (R-23).** Each overlay board names its option in a Frost frame with
  the Stone plate inside. `check.mjs` now fails a bare Stone plate or a missing frame on
  any overlay board (proved with a planted error). Note: on the Reverie board this puts
  a Frost frame over Reverie. It is a board annotation, not a product surface, so we kept
  3A as you ruled it. Claude's call, override any.
- **4A, raised Haze dark (R-24, drawn for review).** Light is unchanged. In dark mode,
  the prismatic pair moves to the lit side (above). The shade below is canvas 70% toward
  black, the inner top edge is decorative lifted toward white, and a near-black inner
  shade sits on the lower edge. Before and after:
  `exports/review/nesting/haze-raised-dark-before-r24.png` and `haze-raised-dark.png`.
  Raised Haze also sits in the docs hero chip, Frost on Resin and Combinations in dark
  mode, so those boards changed too; no light-mode board changed.
- **5A, the button in every palette (for review).** One sheet per mode: all six
  palettes, five variants, default, hover, pressed and loading, each palette on its own
  Plastic. `exports/review/button-all-palettes-{light,dark}.png`. `check.mjs` checks
  all 240 buttons against the record.
- **6A.** Refraction is measured during web conformance (M5), as B-7 says.
- **7B.** No audit now. Each platform is checked against R-9 and R-10 during its
  realignment, as planned.
- **8A.** The Scenes page keeps copying the site; the note changes when the site does.
- **9A.** The twelve Haze over Resin scenes stay, as conformance scenes.
- **10A.** `mirage-fill` keeps its name; the team proposes each option's fallback.
- **11A.** The full-build plan is next, for your approval before building:
  `plan/2026-12-04-full-build-plan.md`.

Rebuilt; `check.mjs` passes. Export `exports/v34`. Compared with v32, the boards that
changed are the ten overlay boards, the picking boards, the raised Haze boards (dark
only), and the two new sheets.

## 2026-12-04 — R-22: measuring how the dialog separates from each option

- Measured on the overlay boards (`tools/measure-overlay-contrast.cjs`, export v35): the
  WCAG luminance contrast against the scene 4pt outside the dialog, lowest of the four
  sides. **Rim** is the dialog's 1pt rim line; **body** is the dialog 6pt inside its edge.

  | Option | Rim, light | Rim, dark | Body, light | Body, dark |
  |---|---|---|---|---|
  | Glimmer | 1.67 | 2.83 | 1.23 | 1.02 |
  | Reverie | 1.14 | 2.69 | 1.09 | 1.02 |
  | Oasis | 1.22 | 2.79 | 1.16 | 1.04 |
  | Aura | 1.24 | 2.75 | 1.15 | 1.01 |
  | Sky | 1.37 | 2.72 | 1.20 | 1.04 |
  | *the scrapped Mirage (v29)* | *2.98* | *2.66* | *1.44* | *1.02* |

- **What it shows.** The rim carries the edge. In dark mode the rim is close to WCAG's
  3:1 for non-text contrast over every option, as it was over the scrapped Mirage. Light
  mode is the weak case: the scrapped Mirage reached 2.98 there by darkening the scene,
  and without that the light rim sits on a light scene. Blur, grain, hue and the shadow's
  shape also separate, and this measurement doesn't capture them.
- **Our proposal (for your ruling, second batch §1):** 3:1 on the rim line in both modes,
  drawn before it is ruled. In dark mode, the rim is strengthened a little. In light mode,
  a darker line runs just outside the rim over every option. The scene is never dimmed to
  reach it. This departs from Resin's rim in core, which is one light line. Recorded as a
  proposal in `record.overlays.separation`.
- Numbers: `record/measurements/2026-12-04-overlay-edge-contrast.json`. A first reading
  earlier the same day measured the body only and missed the rim; this replaces it.

## 2026-12-04 — R-25 (direction and an idea): dipped shadows

> "Keep in mind that the dipped shadows are necessary for interact-able elements as well, and consider using a mixture of raised and dipped shadows for non-interactive elements (for example, with the docs Hero chip, the smaller badge, tag, or chip that said "Alpha" could have dipped shadows, but this is just an idea and we might disapprove once we've seen it)"

- **Direction (kept in mind for the full build):** every interactive element gets the
  dipped (concave) treatment as well as the raised one, as the button's pressed state
  has it. Added to handoff 03 §3 and the plan. Whether this also means dipped parts at
  rest (wells, tracks) is our open reading: second batch, question 9.
- **Idea, drawn for review:** a static element may mix raised and dipped shadows. The
  docs hero chip is drawn a second time with its Alpha tag dipped into the Haze, beside
  the current chip. The tag borrows the button's pressed recipe. In light mode, that
  recipe alone barely shows on a solid primary fill, so light adds a deeper shade at the
  top and a lit lower lip.
  `exports/review/examples/docs-hero-chip-dipped-tag-{light,dark}.png`. Recorded as
  `record.explorations.dipped`, status "idea, drawn for review".

## 2026-12-04 — R-24 tuned after measuring

- Measured below the raised Haze plate in dark mode (v34): the shade read L* 10.0 against
  the Frost's 9.6, no longer a glow but not darker either. Core's content shadow, which
  raised Haze keeps, is a plum lighter than a dark surface. In dark mode it is now kept at
  half strength (alpha ×0.5, was ×1.15), and the near-black shade below is deeper (alpha
  0.8). Measured on v35: L* 6.7 below the plate against the Frost's 9.6, with the lit side
  above at 23.1. Rebuilt; `check.mjs` passes. Export `exports/v35`; only dark boards with
  raised Haze changed, plus the dipped chip's caption.

## 2026-12-04 — Answers to the second batch

> "1 B, 2 A and also keep raised and dipped Haze and Stone in light mode, 3 A, 4 A, 5 A, 6 A, 7 A, 8 A, 9 A, and add an elevation guide"

(In answer to the nine questions in `questions/2026-12-04-second-batch.md`.)

- **1B (R-26).** 3:1 on the dialog's rim, in dark mode only. Light mode keeps today's
  edge.
- **2A.** The raised Haze dark redraw (R-24) is approved. **And** "keep raised and dipped
  Haze and Stone in light mode". *Our reading (R-27), drawn for review:* Haze and Stone
  each come raised and dipped, and light mode keeps both forms. We drew light and dark;
  the dark forms follow the dark-mode rule and are our extension for review.
- **3A.** The button in all six palettes is approved.
- **4A.** The name labels in Frost frames are approved as drawn, the Reverie board
  included (R-23).
- **5A (R-25).** The dipped Alpha tag stays. Static elements may mix raised and dipped,
  and the full build draws that per component.
- **6A.** The full-build plan is approved. Batch 1 (foundations) starts.
- **7A.** State families, reviewed on one states sheet in batch 1.
- **8A.** Every component in Prism, plus an all-palettes sheet of interactive components
  per category.
- **9A.** Dipped covers both: a dipped state for every interactive element, and dipped
  wells at rest where an element takes input.
- **New: an elevation guide.** Drawn as its own page in the baseline. (Corrected later the
  same day: this line first called it R-28, which is the state families.)

### What was done on the second batch's answers

- **R-26 (1B).** A dialog over an overlay has its rim at white 28% in dark mode (core's
  dark rim is 17%). Measured on v36: 3.12 to 3.19 against the five options, so every
  option clears 3:1. Light mode is unchanged. *Proven narrowly:* Prism only, dialogs
  only, with a 0.12 margin. The other palettes and Frost panels over an overlay are
  measured when batch 3 draws them. `check.mjs` checks every dialog rim against the
  record (proved with a planted error). `measure-overlay-contrast.cjs --min-dark 3`
  checks the export.
- **R-27, drawn for review.** "Haze and Stone, raised and dipped" boards, light and dark
  (`exports/review/elevation/haze-stone-raised-dipped-*`). Raised uses raised Haze's
  recipe; dipped uses R-25's recipe, inner layers only. Three new shared styles per
  palette and mode, each checked against the record (proved with a planted error). Our
  reading goes into the next batch as a question.
- **The elevation guide.** A new **Elevation** page has six levels, deepest to highest:
  dipped, flat, content, raised, panel and float. Each is on the ground it sits on, with
  its shadows from the record. A row shows that states bend and never lift.
  `exports/review/elevation/elevation-guide-*`. Checked (proved with a planted error).
- R-23, R-24 and R-25 are marked confirmed in the record. Captions saying "for review"
  on approved boards are updated.
- Rebuilt; `check.mjs` passes. Export `exports/v36`. Compared with v35, the boards that
  changed are the dark overlay and picking boards (the rim), the captions, and the four
  new boards; no light overlay board changed.

## 2026-12-04 — Batch 1 (foundations), drawn for review

Built on 6A ("approve the plan … and start batch 1 (foundations)"), 7A and 9A. Nothing
here is ruled until Meridian answers `questions/2026-12-04-third-batch.md`.

- **The catalogue is in the record.** `tools/seed-record.mjs` reads core 3.2.2's 14
  catalogue files, `surfaces.json` and `motion-recipes.json`: 284 components, 1,008
  states, 23 surfaces, 60 motion recipes. No new values.
- **Every state has a family (R-28).** `record/state-map.md` lists all 1,008 by family:
  rest 266, content 170, focus 130, quiet 112, signal 109, dipped 102, held 68, convex 48,
  lift 3. Fourteen state names are marked contested. *Which state goes where is our
  proposal.* Four corrections to our own first mapping, before review:
  - **`dragging`** first sent 13 components to lift. Core's drag-pickup is "visual lift for
    a selected movable item". Core names it on the drag handle; we propose playlist rows
    and the floating window too, and nothing else. A slider, knob, colour picker, compare divider or resize divider
    being dragged is held under the finger, so dipped; a drawer being swiped only moves
    (content). Per-component overrides in R-28.
  - **`open` and `expanded`.** An overlay that is open (a dialog, drawer, popover, menu
    and nine more) is simply showing, so rest; its trigger dips while it is open. Layout
    or text that expands (app shell, nav rail, truncate, review, spoiler, collapse) is
    content.
  - **Motion is not held.** Opening, closing, entering, leaving, pushing, popping,
    resizing and the like are carried by their motion recipes and change only content.
    Held is for waiting on work (loading, submitting, saving, uploading): 68 states.
  - **Signal inks.** Each of the 36 signal state names now has an ink (success, attention,
    danger, info, or none for `neutral` and `flat`). Our proposal, in R-28 `signalInk`. Two names mean
    something else in one component and are moved: the wishlist button's `saved` is a
    toggle that is on (dipped); the filter panel's `applied` means filters are in effect
    (content).
- **The states sheet** (`exports/review/states/states-sheet-{light,dark}.png`, page
  **States**): every family on a shell, a chip, a field and a row, Prism light and dark.
  - The shell is the confirmed button, unchanged.
  - The chip is Stone in a Resin frame (R-9).
  - The field's well is dipped at rest (9A). A last column shows core's slighter inset
    for comparison.
  - The row is Haze on a Resin band; convex and dipped use R-27's raised and dipped Haze,
    so they change if R-27 changes.
  - **Held** parts show the loading ring and grow to hold it. Without it, held chips and
    rows looked the same as rest at review size. Only the chip needed to grow; the field
    and row had room.
  - **Lift** is drawn as core states it: "the opaque surface with the float shadow while
    lifted", level. The tilt and enlargement are only the middle of the pickup motion
    (drag-pickup ends at rest). Lifting goes against "states never lift"; contested.
  - Signal parts use the semantic ink pairs: the surface colour as the fill, the ink for
    text, and the ink as the field's well border.
- **Shared parts.** The sheet draws the shell, chip, well, field and row. The panel, tag,
  track, thumb, badge and indicator are not on it; the third batch asks whether they wait
  for batch 2.
- **Checks.** `check.mjs` now checks every states sheet cell: each part in every column,
  the shell's button state, Stone in the chip's Resin frame, the field's dipped well, the
  row's material per family, lift drawn level with the record's opaque surface colour and float shadow, held with its ring,
  focus with its ring, quiet at the disabled opacity. It also checks that every signal
  state has an ink. Proved with twelve planted errors, each caught by name.
- Rebuilt; `check.mjs` passes. Export `exports/v40`. Compared with v37, only the two
  States sheet boards changed.


## 2026-12-05 — Answers to the third batch

> "1 A with the additional note that raised and dipped shadows are a matter of elevation, which exists to denote priority, hierarchy, UI/UX patterns, and controlled visual variety (for instance, a reading surface would be raised whilst a text input would be dipped because a reading surface should be brought to your attention whilst a text input would be an element or component that a user chooses to engage with and needs to enter something into. this kind of physicality and anticipation of how people view, relate to, and understand elements and components is a crucial aspect of human-first design). 2 A, with the exception that the dark mode Content elevation level (elevation.content) appears to be slightly dipped instead of slightly raised like it is in light mode and needs to be realigned with it's aforementioned light mode counterpart. 3 A. 4 A with the primary tint of B. 5 A. 6 The "states never lift" rule is silly and breaks the visual language of numerous components, please do away with that rule entirely. 7 A. 8 A. 9 A. 10 A with the exception of bolder colors that are easier to attribute to the common four states of information in software (success in green, failure and errors in red, warnings in yellow, and informative content in blue) and distinctly separate from Prismata's core palettes, which themselves are still the first generation product sans the introduction of secondary colors and desperately need to be entirely regenerated to provide proper variety between the palette color scheme choices themselves with those individual palette color schemes needing internal chromatic consistency. 11 A. 12 A. 13 A"

(In answer to the 13 questions in `questions/2026-12-04-third-batch.md`.)

- **1A (R-27 confirmed), and a principle: elevation carries priority.** Raised and dipped
  are elevation, which denotes priority, hierarchy, UI/UX patterns and controlled visual
  variety. What should be brought to your attention is raised (a reading surface); what
  you choose to engage with and enter something into is dipped (a text input). Human-first
  design anticipates how people view, relate to and understand each element.
- **2A (guide approved), and R-29:** dark Content read slightly dipped; realign it with
  light, where it reads raised.
- **3A** the states sheet is the pattern. **4A + B's tint (R-31):** selected and its kin are
  dipped with a soft primary tint. **5A** triggers dip while open.
- **6 (R-32):** "states never lift" is retired entirely. States may lift.
- **7A, 8A, 9A.** One ring on `:focus-visible`; the R-25 dipped well at rest; the ring on
  parts waiting on work, skeletons kept for content.
- **10A + bolder colours (R-30):** success green, failure and errors red, warnings yellow,
  information blue, distinctly separate from the core palettes. **And a direction:** the
  core palettes are first-generation (no secondary colours) and need to be entirely
  regenerated, for variety between the palettes and chromatic consistency within each.
- **11A, 12A, 13A.** Signal looks as drawn; the remaining parts are drawn with their first
  category; batch 2 starts.

### What was done on the third batch's answers

- **R-29, dark Content realigned.** Core's dark content shade is a palette plum lighter than
  the dark surface, so it glowed around the plate. Now the same two layers as light (same
  offsets and blur) in canvas 70% toward black (55%, 60%), plus a lit top edge (decorative
  lifted toward white, inner, 30%). Light unchanged. Every dark Haze in the file follows
  (scenes, studies, overlays, skeleton, the elevation guide). Raised Haze keeps core's
  content as its base (`elevation.contentCore`), so the approved R-24 is unchanged.
  Before and after: `exports/review/r29/content-dark-{before,after}.png`. *Values are our
  proposal.*
- **R-30, bolder signal colours.** One set for every palette, separate from them:
  light ink/surface success #046E38/#BCF0D0, attention #6E4800/#FFDE6E, danger #B01226/#FFD0D0,
  info #0852BA/#C8DEFF; dark success #80F0A8/#084E2A, attention #FFD65C/#5C4200, danger
  #FFA0A0/#6E0E1C, info #96C4FF/#0C3476. Every ink is at least 5:1 on its surface. *Values
  are our proposal.* **This changes one approved board:** the danger button's 1pt rim is
  danger ink, so it is a brighter red now
  (`exports/review/r30/danger-button-{light,dark}-{before,after}.png`).
- **R-31.** A selected column on the states sheet: dipped with primary-soft over the face
  (light 55%, dark 45%; our proposal). A field has no selected state; a checkbox, radio
  or switch takes the tint over its well when the categories draw them.
- **R-32.** The elevation guide's row is now "States bend, and may lift", with a lifted
  item beside the button's states; captions no longer say states never lift. The confirmed
  button keeps its approved states.
- **Checks.** Selected cells carry the tint and the dipped row; every dark content shade
  is darker than the surface (the dark-mode rule); the scene check compares Content's
  outer and inner layers separately (Sketch stores inner-shadow blur unconverted). Proved
  with three planted errors.
- Rebuilt; `check.mjs` passes. Export `exports/v41`. Compared with v40: the dark boards
  with Haze, the Palettes boards (signal swatches), the danger row of both button
  boards, the elevation guide and states sheets changed. Light boards otherwise differ by
  at most one level (render noise).
- **Batch 2 started (13A): actions.** A new **Actions** page draws all 9 action components
  in every state core names (42 states), Prism light and dark, each from its state's
  family (`exports/review/actions/actions-{light,dark}.png`). The button is the confirmed
  one; the others reuse its recipe (the builder's button gained options, proved unchanged:
  the button boards are byte-identical to v41). *Claude's calls, override any:* glyphs are
  simple stroke stand-ins for core's 24px icons; the button group shows hover and focus on
  its middle segment; the split button's open dips the disclosure half; the action bar is
  one Resin plane with hairlines, like the button group; the speed dial's open shows three
  action pills above an × trigger; the close button is the quiet variant (no pad). Two
  mapping fixes: the action bar's `hidden` is content (not drawn), not quiet. R-31's tint
  is raised to 85% light, 60% dark (at 55%/45% it barely showed on a 48pt icon button).
  `check.mjs` checks every action cell (84): tint on selected-kin, the R-30 pair on signal
  states, the focus ring, the pressed recipe on dipped, the disabled opacity on quiet.
  Proved with five planted errors. Export `exports/v42`.

## 2026-12-05 — Batch 2 (actions, inputs and forms), drawn for review

Started on Meridian's "13 A" (start batch 2) and continued on "Yes, continue" (inputs and
forms next).

- **Inputs and forms.** A new **Inputs** page draws all 52 components in every state core
  names (258 states), Prism light and dark, on six boards (text fields, selects, choices,
  pickers, sliders and dials, files and forms). Each state is drawn from its family. Where
  an element takes input, that part is a dipped well even at rest (9A). What you grab
  stays raised Resin and dips while dragged. Selected and its kin dip with R-31's tint,
  and signal states take the R-30 colours (`exports/review/inputs/`).
- **B2-1, Claude's calls (in `record/refinements.json`, all for review in the fourth
  batch):**
  - **States moved from their name's family.** Fifteen are listed in the fourth batch,
    §3: accepting, selecting, filtering, partial, complete, the file input's selected,
    hidden, and the rich-text selection states. In addition, read-only is drawn as a
    flat well at full ink (§4). Each is marked ⚑ on the boards and "(B2-1)" in
    `record/state-map.md`.
  - **The tint beyond R-31's list:** indeterminate, and a range's start day.
  - **No tint on colour swatches.** A selected swatch dips and takes core's ring instead.
  - **Marks and labels on the tint** use `on-primary-soft`. Measured on the tint as drawn
    (over the dipped well, the Resin and the ground), it reads at least 6.5:1 in every palette
    and mode (lowest: Harbor light). `check.mjs` holds it to 4.5:1.
  - **Wells beyond 9A:** tracks, dial grooves, colour fields and drop wells are dipped, in
    their own colours (not Haze).
  - **Framing,** where core's materials meet the nesting rules:
    - the fieldset is a Frost panel;
    - tags sit beside the typing well;
    - picker cells sit on a Resin band inside the Frost;
    - the rich-text toolbar is glyphs on the shell;
    - popover options are text on Frost, with the highlighted one raised Haze.
  - **Sizes** come from core's geometry lines (`record.inputGeometry`: checkbox 26/9, switch
    44×28, slider 8/26, chip 32, dropzone at least 120).
  - **Grouping and layout** (the six boards, labels and placeholder text) are layout,
    not record values.
- **Departure from core, named:** core fills the checked checkbox, selected chip, selected
  segment and selected day with primary. Following R-31, they are dipped with the
  primary-soft tint (fourth batch, §6).
- **All-palettes sheets (5A, for every category).** A new **All palettes** page draws every
  interactive action and input (8 and 36) in the first state of each family it names
  (rest, convex, dipped, held). Each of the six palettes is on its own Plastic. That is
  1,224 cells across both modes.
- **Controls and Forms motion.** Core's 16 recipes are on Motion Studies, each as frames at
  its keyframe times. Each frame's shape is worked out from the recipe: scale about the
  centre, travel, turn, fade and the check's iris. Sketch has no skew, so the invalid
  field's lean is drawn as a guide sized tan(θ)·h.
- **Checks.** `check.mjs` checks every family by value, not by name:
  - the tint's role and alpha;
  - the dipped recipe's inner shadow;
  - the focus ring's colour and width;
  - the disabled opacity;
  - the ring's size;
  - the R-30 inks.

  Every resting field and choice well must be dipped Haze, and read-only flat. Every Haze
  and Stone must sit inside Resin, or raised on a Frost frame, never on Plastic (1,976
  checked). It also checks core's sizes and the contrast of the mark and of helper text.
  Every all-palettes cell is checked against its own palette's values, and every motion
  frame is worked out from its keyframe. The product of group opacities down every chain
  never falls below the disabled opacity. All of this was proved with 22 planted errors;
  the dimming check was also proved on an earlier build that had the fault.
- **Found while building:**
  - The first check run caught slider tracks and the colour area and wheel drawn as Haze
    on Plastic (R-10). They are now dipped tracks in their own colours.
  - The R-31 tint belongs only to states that dip, so the file input's selected (moved
    to content) takes none.
  - Sketch's API turns layers clockwise, as CSS does, but the file stores rotation
    anticlockwise.
  - Five components were dimmed twice when disabled (a dimmed button inside a dimmed cell,
    so about 30%): the button group, split button, segmented control, transfer and file
    input. Each is now dimmed once, so the Actions boards changed in those disabled cells.
  - Ion's and Amethyst's primary-soft is so pale that R-31's tint barely shows on a checked
    box or a switch that's on (fourth batch, §1). This is for the palette regeneration.
- Rebuilt, and `check.mjs` passes. Export `exports/v43` adds the 18 new boards. Compared
  with v42, only the two Actions boards changed (their disabled cells, now dimmed once).
- **Not done from the plan, named:**
  - a dipped state for the four interactive parts core gives none (fourth batch, §13);
  - `tools/read-depth.mjs` doesn't read the all-palettes sheets yet.
- The review is the fourth batch: `questions/2026-12-05-fourth-batch.md`.


## 2026-12-05 — Palettes 2: go-ahead to plan and build

Meridian chose the palette design in the palettes session, recorded word for word in
`proposals/palettes-2/REVIEW.md`:

> "A: pass 5"

Asked here "Write the palette plan for your review here?", Meridian answered:

> "Write and then implement it, as we have no further notes for you in that regard"

So the plan is written and built without a separate approval (logged as R-33). The plan is
`plan/2026-12-05-palettes-2-rollout-plan.md`.

## 2026-12-05 — Go-ahead to carry on with the full build

Meridian, while the palettes were being built into the baseline:

> "Great, once you've done that please proceed with either writing, finishing, or implementing the greater Prismata baseline build plan, depending on wherever you're already at with that task."

Our reading: carry on with the full build plan (`plan/2026-12-04-full-build-plan.md`) from
where it stands, which is batch 3, in the new palettes. It doesn't answer the fourth
batch: batch 2's calls stay proposals, and batch 3 is built on our recommendations there
until Meridian answers. It doesn't approve the baseline.

## 2026-12-05 — Palettes 2 built into the baseline (v44)

Built to `plan/2026-12-05-palettes-2-rollout-plan.md`, on Meridian's go-ahead above.

- **The record.** `record/palettes.json` holds pass 5's eight palette entries, copied by
  `tools/import-palettes.mjs`. `tools/seed-record.mjs` resolves them with core's own
  resolver, as it resolved core's six. R-33 in `record/refinements.json` names the ruling
  and the twelve departures from core.
- **Proof.** `check.mjs` compares the record with the chosen design: 1,072 values (61
  roles and 6 shadow sets, for 8 palettes in 2 modes), all equal. A planted wrong value
  (Ember's light second colour, one step off) is caught. It also fails on any swatch or
  style left from a palette that is gone.
- **The file.** Rebuilt in eight palettes; `check.mjs` passes as it did, now over 976
  swatches, 1,632 all-palettes cells and 2,400 framed Haze and Stone. No check was loosened.
- **Export v44, against v43.** Every board changed, because pass 5 rebuilt every palette's
  grounds, Prism's included. So the comparison is by board: the eight Amethyst boards are
  gone, and 24 came (the Palette, Study and two Scene boards for Ember, Graphite and Fog).
  The other 104 kept their names.
- **Looked at:** the button and the all-palettes sheets in all eight, light and dark, and
  the Graphite, Fog, Ion, Harbor and Cobalt crops of the inputs sheet.
- **Measured again in the new palettes:**
  - the mark on the tint: at least 9.49:1 (Graphite light); it was 6.53 (Harbor light);
  - the tint against its plain well, light mode: 0.109 to 0.140 (OKLab ΔE), where the old
    six gave 0.072 to 0.143. So Ion's pale tint is fixed, and none is pale in light mode;
  - the same in dark mode: 0.056 to 0.068 in the palettes with a hue, as weak as before.
    Put to Meridian as the fourth batch's question 14;
  - the dialog's rim over each Mirage option, dark mode: 3.14 to 3.24, all above R-26's
    3:1 (`record/measurements/2026-12-05-overlay-edge-contrast-palettes-2.json`);
  - text over each palette's own atmosphere, which pass 5 left for the plan: the lowest is
    6.37:1 (Harbor light, muted ink), floor 4.5
    (`tools/measure-atmosphere-contrast.mjs`,
    `record/measurements/2026-12-05-atmosphere-text-contrast.json`).
- **Not done, named:**
  - pass 5's other two "plan stage" measures belong to core's side: core's
    `validate-tokens` composite sweep, and chart colours against the signal colours;
  - core, the libraries and the docs are untouched (handoff 05, step 2a);
  - earlier review images in `exports/review/` (overlays, nesting, elevation, examples,
    states, r29, r30 and the top-level Prism boards) still show the old palettes. They
    were kept then as a record of what Meridian saw. (Corrected 5 December, fifth batch 20B: the file is the one source of truth; review pictures are remade from it, see below.) The current boards are in `exports/v44/`;
  - the button sheet's caption still says "approved 4 December (3A)". That approval was
    for the six old palettes. The caption is corrected in the next build.
- **Review images** made again from v44 by `tools/review-images.mjs`: actions, inputs, the
  all-palettes sheets and crops, the button in every palette, and the eight palette boards
  (`exports/review/palettes-2/`). `handoff/reference/` is regenerated for the eight
  palettes; `amethyst.css` is removed.

## 2026-12-05 — Meridian on the animations: the neumorphic part is lost

Meridian, while batch 3's motion board was being drawn:

> "We would like you to reimagine the animations with the neumorphic component of Prismorphism in-mind. We love the current Material Design-inspired elements with our glassmorphic materials, but we feel the neumorphic component is largely lost."

**Our reading (Claude's, for Meridian to correct):**

- "The animations" are Prismata's movements as the baseline draws them on the Motion
  Studies page: core's recipes, drawn frame by frame. They move, scale, tilt, reveal and
  fade an element. Nothing in them bends, dips or raises the material.
- What is loved stays: the movements themselves (the Material Design-inspired part) and
  the glass materials.
- What is asked for: the neumorphic part of the design (the material bending in and out,
  raised and dipped, wells, the tint; "Neumorphic materials principle", 3 and 4 December,
  R-25, R-27, R-31, R-32) should be part of how things move, not only of how they rest.
- This is a design request. It is drawn in Sketch first and put to Meridian before
  anything is planned or rolled out across the recipes. It changes nothing in core.
- It approves nothing. The baseline is not approved.

## 2026-12-05 — Meridian on the study, and on dark mode across the baseline

Meridian, while the neumorphic motion study was being built into the file. Nothing had
been sent to them yet. The study's frames had been opened in this session twice: first
with the bulge at full strength on the menu and the attention cue, then calmed to 36% and
73%. Which of those they saw, if either, is not known:

> "This is much closer but specifically with Dark mode across all of Prismata's baseline: make sure you're paying close attention-to-detail on the colored shadowing and lighting that creates and shapes the neumorphic effects of Prismata's neumorphic edge on dark mode"

**Our reading (Claude's, for Meridian to correct):**

- "Much closer" is most likely about the direction of the study (the material moving with
  core's movement). We take it as encouragement to refine it the same way. We do not know
  which strength of the bulge it was said about, so the fifth batch shows both and asks.
  It is not an approval of the study, and the baseline is not approved.
- The second part is about **dark mode everywhere in the baseline**, not only the study:
  the coloured light and the coloured shade that draw the neumorphic edge in dark mode
  need closer care than they have had. The dark rule Meridian confirmed on 3 December
  stands (colour rides on the lit side; shade is near-black): this asks for it to be
  applied with attention to detail on every board.
- What we do with it: look at dark mode closely, board by board, with measurements beside
  the eye (how strongly the edge reads, and how much colour it carries, against light
  mode); correct what breaks the confirmed rule; and put to Meridian, drawn, anything that
  would change a confirmed value.

## 2026-12-05 — Batch 3 (navigation, overlays, feedback), drawn for review

Started on Meridian's go-ahead of 5 December to carry on with the full build (above). It
rests on our recommendations in the fourth batch, which is not answered yet.

- **Three new pages.** **Navigation** (17 components), **Overlay components** (11) and
  **Feedback** (15), every state core names, Prism light and dark: 304 cells
  (`exports/review/navigation/`, `overlays/`, `feedback/`).
- **All-palettes sheets** for the three (the interactive components in rest, convex,
  dipped and held, each palette on its own Plastic). With batch 2's two there are now ten
  sheets, 2,256 cells.
- **Navigation, Overlays and Feedback motion:** core's 23 recipes as frames at their
  keyframe times, 120 frames (`exports/review/motion/`). Seven recipes tilt in
  perspective. Each is worked out at a nominal real size and drawn scaled down, and its
  corners are checked against a browser's own arithmetic
  (`record/measurements/2026-12-05-projection-reference.json`, 36 shapes, within 0.1pt).
- **B3-1, Claude's calls (in `record/refinements.json`, all for review in the fifth
  batch):**
  - **Seventeen states moved from their name's family** (fifth batch, §15): the
    breadcrumb's current, the stepper's complete, the affix's pinned, the menu's
    checked-item, indeterminate on the three progress components, the tour's active, and
    hidden, unmounted and dismissed wherever they mean "not on screen". Each is marked ⚑
    on the boards and "(B3-1)" in `record/state-map.md`.
  - **The tint on one more state:** the table of contents' active entry (§14).
  - **Framing,** where core's materials meet the nesting rules (§11 to §13): navigation
    entries as Resin pills on hover and current; the stepper without a Haze track; tree
    view and table of contents with their Haze in a Resin panel; the dialog as Resin
    (R-26) holding Haze, with its actions on the Resin; the command palette as a Resin
    dialog with a dipped search well; the popover family as Frost holding raised Haze;
    alert, banner, empty state and result as Frost frames holding raised Haze.
  - **Named departures from core:** the R-31 tint where core gives the selected
    destination its primary pill (dock, tabs, bottom navigation, navigation entries: the
    same departure as the fourth batch's §6); progress tracks as dipped grooves (rests on
    the fourth batch's §8).
  - **States that are movements** (opening, closing, entering, leaving, repositioned,
    resizing) are drawn as the form they settle into, with a note (§17).
  - **Sizes that are ours:** the nominal sizes for perspective, and the quarter-time
    frames of the two looping recipes (§18).
- **Found in core:** its motion recipes name Resin for menu, popover, tooltip and toast,
  where its catalogue says Frost. The catalogue is followed (§19; handoff 05, §3).
- **Checked.** `check.mjs` reads every batch 3 cell by value: its family, its material and
  framing (618 Haze and Stone against R-9 and R-10), the Mirage option where the record
  names one and nowhere else (42 layers), the tint, the focus ring, core's sizes, and
  every motion frame. Planted errors on the full file: 17 on the cells and 11 on the
  motion frames, each caught, and a clean copy passes (`tools/plant-batch3.mjs`,
  `tools/plant-batch3-motion.mjs`).
- **Not done, named:**
  - no batch 3 component uses a badge as core states them, so the badge part is still not
    drawn; it comes with data display in batch 4 (the plan's note is corrected);
  - `tools/read-depth.mjs` still doesn't read the all-palettes sheets;
  - batch 4 is not started.

## 2026-12-05 — The neumorphic motion study (NM-1), drawn for review

Drawn on Meridian's words on the animations (above). **A proposal.** It changes no
recipe and nothing in core.

- **The board:** **Neumorphic motion study / Prism / {Light, Dark}** on Motion Studies
  (`exports/review/motion/neumorphic-motion-study-*`). Six recipes (press, selection,
  menu-in, tab-in, attention, activity-travel), each drawn as today's frames and beside
  them with the material moving: 52 frames.
- **The principle (NM-1 in the record, `neumorphicMotion`):** a movement changes the
  material's shape and depth as well as its place. Core's transforms, clips, opacity and
  timings stay; a recipe gains material tracks beside them: **bend** (flat, the recorded
  bulge, the recorded dip), **depth** (the recorded elevation levels, for arrivals and
  departures only), **groove** (a loader's track is the recorded dip; what travels in it
  keeps core's fill) and **tint** (R-31 comes in with the dip). Every value is one
  already in the record.
- **Two things in it are new and ours:** the button's bulge used on a panel and a label;
  and the rule for a swing that changes no state (it bulges in proportion to core's
  deepest movement, the press: 37% on the release, 36% on the menu's overshoot, 73% on
  the attention cue).
- **First look, kept:** the first version drew the full bulge on every swing. It was heavy
  on a large panel, and the loader's bead washed out its fill. Its frames are kept in
  `exports/review/motion/first-look/` to show beside the calmer version (fifth batch, §3).
- **Whether depth may move** is Meridian's to rule (the 3 December principle keeps
  floating elevation out of states; R-32 lets states lift). The menu is drawn both ways
  (§4).
- **Measured** (`tools/read-study-depth.mjs`,
  `record/measurements/2026-12-05-study-depth.json`): on the press row, the ring's
  top-minus-bottom reading against the flat frame moves −10.4 (dip) and +13.2 (bulge) in
  light, −16.5 and +17.0 in dark, the same way in both modes; the dark lit side's chroma
  is 55.5 and 58.4.
- **Checked.** Core's movement is unchanged in every frame; each face, dip, level, tint
  and groove is the record's value at the recorded amount. Planted errors: 10, each caught
  (`tools/plant-neumorphic-study.mjs`).
- **Not done, named:** no moving preview (§6); the 39 recipes on the two motion boards
  still show the movement only, and say so in their captions (§5).

## 2026-12-05 — Dark mode, read across the whole baseline; the dark edge study (DK-1)

Done on Meridian's words on dark mode (above).

- **How it was read.** `tools/audit-dark.mjs` reads every shadow on every dark board from
  the file and tests it against the dark rule confirmed on 3 December: a shadow beneath a
  shape that is lighter than the dark ground is a **glow**; a light with almost no colour
  (chroma under 8) is **grey**. v45: 116 dark boards, 20,516 layers, 22,147 shadows
  (`record/measurements/2026-12-05-dark-audit.json`). Then single cells were looked at at
  2x, in Prism and in the two least colourful palettes, Graphite and Fog.
- **Where the rule holds:** hover, pressed, the dipped wells and forms, R-29's content
  level, and the main shade and lights of raised Haze. These are the values the baseline
  made itself.
- **Where it does not:**
  - **at rest, everywhere.** Every Resin shell and panel and every Frost panel carries
    core's two outer shadows in the palette's shade colour (Prism: 70,26,91 at 50% and
    55%, L* 19 on a ground near 5). They glow beneath the shape where light mode shades:
    4,566 shadows. The edge lines are core's white at 17% to 20%;
  - **the pressed state's contact shadow** (confirmed 3 December): the same colour at
    50%, 1pt down: 379 shadows;
  - **raised Haze and raised Stone** (R-24, R-27): two faint base shadows in the shade
    colour (25% and 27%: 352 shadows), and a white top light at 26%.
- **By design, not breaks:** Graphite's lights are grey because the palette is; Fog's are
  nearly so (chroma 4 to 7); a focus ring's halo is a light, not a shade (156).
- **Nothing confirmed was changed.** Resting float and panel are core's values and the
  base that the confirmed dark hover and pressed sit on. The fix is drawn as a proposal.
- **The proposal (DK-1 in the record, `darkEdge`):** a new page, **Dark Mode Study**, with
  **Dark edge study / {Prism, Ember, Graphite, Fog} / Dark**
  (`exports/review/dark-mode/`). Top row today, bottom row proposed: a button at rest, a
  primary button, hover, pressed, a Resin panel and a Frost panel. It makes R-29's three
  moves on the panel and float levels: the shade beneath turns near-black (the ground 70%
  toward black, at 55% and 60%), the upper edge light takes the palette's colour
  (decorative 25% toward white, at 30%), and float's lower edge light takes the
  companion colour at 22% (ours). Core's layers, offsets and blurs are kept. Hover and
  pressed are drawn on both bases; their own recipes are not changed.
- **Checked.** The today row carries core's level, the proposed row the record's, and no
  board outside the study carries the proposal's shade (32 cells). Planted errors: 3,
  each caught (`tools/plant-dark-edge.mjs`).
- **Looked at closely (2x crops of v45).** What was opened: two regions each of the dark
  Navigation, Overlay components and Feedback boards in Prism; the Graphite and Fog
  columns of the dark all-palettes Actions and Navigation sheets; and the four dark edge
  study boards. That is a sample, not every cell. In it, the states the baseline made
  (the bulge, the dip with its lit lower lip, raised Haze inside its Frost frame) follow
  the dark rule. That batch 3 and the study introduce no new break rests on the audit,
  which reads every shadow: every kind it flags is one of the three above, a grey that
  belongs to Graphite or Fog, or a focus halo. So nothing in batch 3 or the study was
  changed. Two things the eye adds:
  - the resting glow shows most in **Fog**: Fog's `shadow-contact` colour is a warm brown
    (58,49,48), so a cool teal button rests on a faint brown glow;
  - the selected tint is faint in dark mode, most of all in Graphite and Fog, where a
    selected tab is hard to tell from the others. This is the fourth batch's question 14,
    still open.
- **For Meridian (fifth batch, §7 to §10):** the reading; the resting edge; how much
  colour the lit edge carries; raised Haze and the pressed contact shadow.

## 2026-12-05 — Answers to the fifth batch

Meridian's answers, word for word:

> - 1B: The movements should be longer and more pronounced. There was a smoothness that we insisted on with earlier versions of Prismata that appeared to be translated as speed, and now most of the animations are far passed “snappy” into “too quick to register” and it’s very unpleasant. There should be a balance between smoothness, snappiness, material expression, and the conveyed intention of the animation itself.
> - 2A
> - 3A
> - 4A
> - 5A: leave room in your instruction for any added recipes caused by our answer to 1B
> - 6A
> - 7: when discussing the improvement of neumorphic shadowing on Dark Mode, we meant for you to take a close look, care, and attention-to-detail with all of Dark mode across all of Prismata.
> - 8A, with the added reminder that this baseline is meant to alter Prismata’s core and thus will naturally overwrite and overrule previous requirements.
> - 9A, keep in mind that color atmosphere is an adjustable metric that developers will be able to configure per-app across all of Prismata’s component libraries and we’re developing the baseline with the highest color atmosphere in mind. You’ve done perfectly for our new 100% color atmosphere.
> - 10A
> - 11A, but for the steppers (keep this philosophy in mind for other components that convey information in ways similar to the Stepper) the upcoming should stay content, current should stay dipped, error should stay signal and disabled should stay quiet but completed should be raised as it is conveying the finished state of something amongst other elements in the component that convey almost all other available states for said information and needs to be distinguished as such. Think of it in the way that hover is bringing a component or an element of a component up to the user, but for passive content instead of in the way of interaction.
> - 12A
> - 13A
> - 14A
> - 15A
> - 16A
> - 17A and B
> - 18A
> - 19A
> - 20B, we’ve had many issues tied to having multiple sources of truth for Prismata & one of the largest goals of this new baseline is to address and solve that issue.
> - 21A
> - 22A
>
> An additional note:
> Please don’t be afraid of adding some light padding between and inside of elements. (This issue isn’t everywhere, but where it is present it is very noticeable to the human eye and creates visual inconsistency outside of what Prismata allows) Components, elements, and the sub-elements inside of them (like text, icons, and indicators) have a habit of being right up against each other in ways that harm contrast, make them stuck inside corners of components, elements, sections, and sometimes even pages (as we saw with earlier versions of Prismata and even Crystal). Prismata should have a comprehensive spacing guide and list of spacing requirements that prevent this from ever happening (even with configuration from individual developers once Prismata's component libraries are fully built).

The fourth batch is still not answered.

## 2026-12-05 — What was done on the fifth batch's answers (v46), and what is left

Built into the file, checked and exported (`exports/v46`, 158 boards; `check.mjs`: "baseline
matches the record"; planted errors caught: 13 dark edge and steps, 17 batch 3, 11 batch 3
motion, 10 on the two new proposal pages):

- **R-34 (8A, 9A):** the dark resting edge is the baseline's in all eight palettes (near-black
  shade, coloured lit edge at 30%), drawn at full colour atmosphere. Core's level is kept
  beside it on the Dark edge study. A departure from core, as Meridian said it would be.
  The pressed contact shadow changed with it (it is made from the same level); the study's
  pressed cells show it beside core's.
- **R-35 (11A):** a completed step is raised (hover's bulging face, at rest). Stepper only.
  Candidates for the same idea, none changed: timeline, checklist, onboarding tour, progress steps.
- **R-36 (17 A and B):** movement states are drawn settled and part-way; four movements core
  gives no recipe are named as such.
- **R-37 (11A to 15A, 18A):** batch 3's calls are approved; they still rest on the fourth batch (16A).
- The palette and study boards now use each palette's own ink (they used Prism's).

Drawn as proposals, nothing applied:

- **DK-2 (10A):** raised Haze and Stone in dark, today beside the proposal (Dark raised study, four palettes).
- **M-6 (1B, 6A):** longer, more pronounced movements. Board "Motion timing study"; the moving
  preview is `proposals/motion-timing/index.html` (made by `tools/motion-preview.mjs`; private
  page https://claude.ai/artifact/GLFMcewmb7kjYesJemdNP6). It also plays the six study recipes
  with the material moving. Finding: core's small timings are its first values slowed by a
  quarter; a press is deepest 107ms in and 5.5% deep. Today 16 of 60 recipes fall short of the
  proposed rules; as proposed, none.
- **SP-1 (the spacing note):** page "Spacing Guide": eight floors, five requirements (floors
  are minimums a developer's settings cannot go under), and six places where today's drawings
  fall under them. Measured: 452 cells, 3,083 distances, 451 under the floors
  (`record/measurements/2026-12-05-spacing.json`). Nothing is re-spaced yet.
- **The motion plan (2A, 5A):** `plan/2026-12-05-neumorphic-motion-plan.md`. Awaits approval.

Dark mode, all of it (answer 7), measured for all eight palettes
(`record/measurements/2026-12-05-dark-review.json`): every text and control pairing passes
WCAG. Weak spots found: the selected tint is faint (1.16 to 1.20:1 against the untinted face);
Resin and Frost fills barely differ from Plastic (1.01 to 1.04:1), so the rim and edge carry
the shape; the skeleton bone is faint (1.19:1); Resin's inner rim lights are plain white;
Graphite carries no colour by design. Side effect of R-34: neutral hover's colour gain over
rest in dark fell from +6.0 to +5.0. The close look at the v46 dark boards at 2x follows
below ("Dark mode, looked at closely").

**Later the same day (after Meridian's "Yes, finish both"):** every review picture was remade
from v46 (180 pictures, 18 of them close-look crops; 55 older ones are listed in
`exports/review/NOT-FROM-THE-CURRENT-FILE.txt`, kept until Meridian says). Readings on v46:
the dialog's dark rim is at least 3:1 over every Mirage option (Reverie 3.33 to Glimmer 3.71);
`read-depth --bands` still shows 5 places where dark does not read like light.

### Dark mode, looked at closely (v46)

Looked at 2x: the material hierarchy scene in Prism, Graphite and Fog; the dark all-palettes
Navigation sheet (Prism and Graphite close up); fields in Ember and date pickers in Fog from the
Inputs sheet; Feedback in Ion; the Glimmer and Reverie dialogs; the raised study in Fog; then
the Button sheet in all eight palettes (Ion's quiet and danger rows beside light), the Actions
page (buttons beside light), Overlay components, the States sheet, the Elevation guide, Haze
and Stone raised and dipped, Fuchsia, Harbor and Cobalt close up on the Navigation sheet, and
the Ember study in both modes (it now uses Ember's own ink, white in dark and near-black in
light). Not looked at close up: every cell of every palette's sheet; the numbers cover all
eight palettes.

What we found, with the measurement where there is one:

1. **The selected state is hard to see.** In Fog and Graphite the selected day in a date picker
   is barely told from the others; elsewhere the dip shows but the tint is faint (1.16 to
   1.20:1 against the untinted face). The fourth batch's question 14 asks to raise it.
2. **Graphite and Fog: hover and selected look alike.** With no colour, hover (bulging) and
   selected (dipped) are mirror images of grey light and shade, and only the direction of
   the light tells them apart.
3. **No room for shade on quiet and danger buttons.** They rest near-black in dark (pad L* 6.4
   and 4.7), so the shade under a hover cannot get darker: their bulge shows by light alone
   (`read-depth`: hover bottom +2.2 and +3.7 where light mode drops about 34). In Prism the
   ground leaves 3 L* below it.
4. **Resin's inner rim lights are plain white** (780 layers), and so is raised Haze's top
   light (DK-2 proposes the palette's light for that one). On the Resin row and the hierarchy
   scene the rim reads as a white line in every palette.
5. **Warm palettes' resting wells glow.** In Ember the lit lower lip of every resting field
   reads as a bright orange ring round the field. It is the ruled well at full colour
   atmosphere (9A), so it may be what you want.
6. **Fills barely separate.** Resin and Frost differ from Plastic by 1.01 to 1.04:1; the rim
   (at least 1.63:1) and the lit edge (at least 1.55:1) carry the shape, and at 2x the panels
   read clearly by their rims.
7. **The skeleton is faint** (bone 1.19:1 against Haze in Resin), and in Ion its sweep reads
   brownish on the green.
8. **A danger button's hover loses its red in dark.** In all eight palettes the hovered
   Delete takes the palette's colour on its face and rim (green in Ion, teal in Harbor, blue
   in Cobalt), so the one state where the pointer is on it no longer says "danger". In light a
   red rim stays on hover. The rim is still drawn red; the hover's coloured inner lights (core's
   hover, the same for every button) cover it.
9. **Seen, nothing proposed:** the primary button in dark has a soft, feathered edge to its
   fill (a confirmed value); the signal inks are drawn only in Prism (all eight measured; every
   one passes WCAG); the semi-circle progress's empty track is faint in both modes; on the
   Elevation guide the Panel (Frost) and Flat levels nearly vanish into the ground in dark
   (finding 6 again); in Ember dark the Stone label barely shows on Resin (also 6). Fuchsia,
   Harbor and Cobalt read like Prism: the selected tint shows (Fuchsia most), hover is clear.

Every text and control pairing passes WCAG in all eight palettes. Proposals for 2, 3, 4, 7
and 8 would be drawn beside today's before anything changes (sixth batch, questions 9 to 14).
The review covers the baseline only: core, the libraries and the docs follow at the
realignment.

All of this was done after the session's usage limit, the same day: the 2x look, the sixth
batch (`questions/2026-12-05-sixth-batch.md`), the review pictures remade from v46, the
overlay rim and depth readings, handoff 01 and 05 and the full-build plan. Batch 4 stays
blocked on the fourth batch. Planted errors on the new proposal pages: 10 caught of 10, and
the neumorphic study's 10 of 10 again.


## 2026-12-06 — Answers to the sixth batch

Meridian's answers, word for word:

> - 1C
> - 2A
> - 3: Keep the current spacing floor for Comfortable as the standard for Compact. For Comfortable, double the current spacing floor across the board.
> - 4A
> - 5B: Once a pass has had all questions answered, it should be a candidate for deletion. When the batch after that has had all questions answered and/or been approved, the previously flagged batch gets deleted immediately. There should never be more than two batches at once.
> - 6A
> - 7A
> - 8A
> - 9A
> - 10A
> - 11A
> - 12A
> - 13A
> - 14A
> - 15A
> - 16A
> - 17A
> - 18A
> - 19A
> - 20A
> - 21A
> - 22A
> - 23A
>
> Please start wrapping up this phase of design, make the next set of questions your last (so be sure to include absolutely anything you genuinely need to know)

Readings, stated so they can be corrected:
- **3:** "Comfortable" and "Compact" are core's two densities (`preferences.js`: comfortable is
  the default, compact the other). The floors as drawn (normal and small-control columns) become
  the **compact** density's floors; at **comfortable** every floor is doubled, in both columns.
  The baseline is drawn at comfortable, so its drawings are measured against the doubled floors.
- **5B:** the letter is ruled (each page is re-spaced when its batch is next redrawn). The words
  after it set a deletion rule whose object ("pass", "batch") can be read more than one way;
  nothing is deleted on it until the seventh batch says which.
- **1C:** everything twice as long and twice as deep, as asked. Where that breaks the rules the
  plan's check would enforce (a departure quicker than its arrival; no squash past 12%; core's
  five-second ceiling), the seventh batch asks what the check enforces. No departure is
  shortened to meet a rule.
- **9A, 10A, 11A, 13A, 14A:** drawn beside today's; the seventh batch asks which goes in.
- **The closing words:** the seventh batch is the last. Every stop the plans still hold (a look
  at the first redrawn motion board, new recipes shown first, 8A's "shown for your word", a
  review after each of batches 4 to 8, the colour-atmosphere design) is put in it as a question,
  so the build can run to batch 8 without another. Approving the baseline (batch 8) stays yours.

## 2026-12-06 — What was done on the sixth batch's answers (v47)

Built, checked and exported (`exports/v47`, 164 boards; `check.mjs`: "baseline matches the
record"; planted errors: proposals and dark proposals 14 of 14, dark edge and raised 13 of 13):

- **R-38 (6A, 7A):** raised Haze and Stone in dark take DK-2 everywhere: the top light in
  the palette's light, the base shadows near-black. The Dark raised study stays as the
  record of what changed ("Before" above "Ruled (6A)"). The check now fails on the old white
  top light anywhere outside the study. The pressed contact shadow is kept.
- **R-39 (18A, 23A):** the third batch's values are approved; the selected tint in dark is at 100%.
- **R-40 (19A to 22A):** the fourth batch's 3, 6, 8 and 9 are approved. **Batch 4 may start.**
  20A keeps R-31's tint over core's primary fill: a departure from core.
- **R-41 (3, 4A, 5B):** the spacing floors by density. Compact keeps the floors as drawn;
  comfortable (core's default, and the baseline's) doubles them. The Spacing Guide is
  redrawn at comfortable, each rule giving its small-control and compact values. The
  size tier once labelled "Compact" is now "Small controls", so it is not read as the density.
  Measured at the doubled floors: 1,484 of 3,083 distances under
  (`record/measurements/2026-12-06-spacing-comfortable.json`). Pages are re-spaced when
  their batch is next redrawn.
- **R-42 (1C, 2A):** option C is recorded and the motion plan approved. No recipe is changed
  yet. Where ×2 breaks T-4 (seven departures), the check's rule is asked in the seventh batch.
- **R-43 (8A to 17A):** directions recorded. **16A:** the 55 older review pictures were moved
  to the Trash (`~/.Trash/prismata-review-pictures-16A-2026-12-06`), after checking that the
  list was the same 55 put to Meridian. The picture tool now makes 186 pictures from v47, and
  none in `exports/review/` is from an older file.
- **DK-3 (9A, 10A, 11A, 13A, 14A), drawn for a pick:** the *Dark proposals study* (Dark Mode
  Study page), one board per question plus 10 and 14 together, each cell on its own palette's
  ground, today above the proposal. Checked, with four planted errors.

Not done: nothing is re-spaced yet and no motion recipe is changed (both wait on the seventh
batch's 6 to 10); nothing was deleted on the 5B deletion rule.

Meridian asked that the next batch be the last: `questions/2026-12-06-seventh-batch.md`
(23 questions). It also asks how batches 4 to 8 run without another batch (question 20).

After a review the same day: `review-dark.mjs` on v47 found 0 WCAG failures, and the tint
separates at 1.33 to 1.82:1 (it was 1.16 to 1.37). Text on it stays at 9.3:1 or more
(`record/measurements/2026-12-06-dark-review.json`; the ten "no palette role" inks it lists
are the multi-palette study boards, read as Prism). `seed-record.mjs` now also tests T-3's 12%
ceiling: under ×2, copy-confirm reaches 12.7% (seventh batch, question 6). Handoff 01 and 03
carry R-38 to R-42 and their departures from core. Final file: check passes; planted errors
14 of 14 and 13 of 13.

## 2026-12-06 — Answers to the seventh batch (the last of this design phase)

Meridian's answer, word for word (the "All recommended" choice on the seventh batch's question
"Answer the seventh and last batch?"):

> All recommended

Read as 1A to 23A of `questions/2026-12-06-seventh-batch.md`, each as written there:
- **1A** hover and selected at 1.6× light and shade, Graphite and Fog only; **2A** a white wash
  at 7% over quiet and danger buttons' resting face in dark, every palette; **3A** a danger
  button keeps its red rim on hover in dark, every palette, light unchanged (a departure from
  core); **4A** Resin's inner rim lights in the palette's light, every palette, dark only;
  **5A** the skeleton's bone 12% toward text and its sweep in light and glow only.
- **6A** the check enforces "a departure is never longer than its arrival, nor quicker than two
  thirds of it"; menu-out and popover-out become 827ms; nothing is shortened; copy-confirm stops
  at 12%. **7A** compositions and loops keep their length. **8A** no stop: every motion board is
  redrawn at ×2 beside today's, seen at batch 8. **9A** the recipes core lacks are added,
  checked like core's, shown at batch 8 where any can be dropped.
- **10A** comfortable doubles the floors, compact keeps them, small controls take the smaller
  value; built as measured. **11A** a compact sheet on the Spacing Guide.
- **12A** the 5B deletion rule covers the exports: keep the latest two; delete each older one
  once the next has been reviewed. Today that is v1 to v45.
- **13A** to **19A** the Actions page approved; read-only is a flat well at full ink; the tint
  beyond R-31 as drawn; swatches dip with core's ring, no tint; open controls drawn with what
  they opened; part-way frames added when Controls and Forms motion is redrawn; a dipped
  pressed state for the button group, copy button, rating and file input's action, to go to
  core at the realignment.
- **20A** batches 4 to 8 run straight through, including the D-43 recipes; every unsettled call
  listed as "Claude's call, override any" with its precedent; the dark close look each batch;
  one review at batch 8, where changes Meridian names are built without a new batch. **21A**
  raised passive content drawn in its batch beside today's, word at batch 8. **22A** colour
  atmosphere and the move into core each start a new phase after approval. **23A** nothing more.

## 2026-12-06 — Clean-up and a folder of documents (Meridian, during the build)

Word for word:

> Once you're done, please clean up the baseline document to only contain the latest build with all relevant reference material from the baseline recaptured, then reorganize the baseline document into a folder full of documents so that Sketch has an easier time loading your finished material (Currently, the pages within the one baseline document are so content-heavy that it's hard for human members of the design team to navigate the document )

Done after batches 4 to 8 (steps 10 and 11 of `plan/2026-12-06-batches-4-to-8-ledger.md`).
The ledger lists which boards are kept as reference, as Claude's calls.

## 2026-12-06 — Batches 4 to 8 built, the clean-up and the folder (v48): for review

Built on the seventh batch's answers (20A: straight through, one review here). **Nothing below is
approved until Meridian says so.** Every call Claude made is in
`plan/2026-12-06-batches-4-to-8-ledger.md` (calls 1 to 72, each with its precedent, "Claude's
call, override any"); handoff 01 names each departure from core.

**Drawn:** batch 4 (data display, typography, layout, utility: 92 components), batch 5
(charts, media, commerce: 53), batch 6 (blocks, screens), batch 7 (the 23 surfaces, 120 cells),
each in both modes with its all-palettes sheet; the ruled motion boards (67 recipes, MD-43 and
MA-1); the 21A raised drawings beside today's (timeline, prose list, onboarding block, checkout
steps); 19A's dipped pressed state. Batch 8 re-spaced the states sheet (batch 1), the last sheet
the spacing check did not measure: 54 measures under the floors, now 0.

**The dark close look (batches 5 to 7, and the states sheet):** R-31's tint is opaque in dark,
and five drawings laid it over their label or glyph (the captions and settings buttons on the
video and audio players, the applied filter chips, the focus-mode toggle). Fixed, and a new
check (`tools/check-tint-order.mjs`, with a planted fault) keeps it from coming back. "Payment"
wrapped on the checkout steps: fixed. `tools/read-depth-palettes.mjs` reads every palette's
button (owed since batch 2). It exits 1, and the reason is an open finding, not settled: in 160
readings dark never turns the other way from light, but 27 fall outside "half to twice as
strong". 10 are the pressed ring in Graphite and Fog (2.3 to 3.5 times as deep in dark: 1A's
boost); 9 are the pressed ring in Prism, Ember, Ion, Harbor and Cobalt, just past twice (2.0 to
2.3, which 1A does not boost); 8 are the quiet button's pressed pad, which reads about 0 in
light and darkens by about 2.5 L* in dark. The same 27 readings come from the archived single
file, so they predate batch 8. Say whether pressed should be lighter in dark.

**The clean-up and the folder (Meridian's words above):** the baseline is now
`Prismata Baseline/`, ten documents, one per area, with a README. The largest page went from
311 MB to 68 MB. 24 boards whose studies a ruling settled are not drawn in it (call 66); the
other 270 boards match the single file layer for layer. The last single file, with every
retired board, is `archive/prismata-baseline-single-file-2026-12-06.sketch`. Nothing was
deleted.

**Checked:** `node tools/check.mjs` reads the folder: "baseline matches the record" (1,133
spacing cells, 1,056 tints, 148,000+ layers). All 23 planted faults of batches 4 to 8 caught.

**Exports (12A):** v48 made from the folder; v46 moved to
`~/.Trash/prismata-export-v46-12A-2026-12-06`, and v1 to v45 are in
`~/.Trash/prismata-exports-v1-v45-12A-2026-12-06`. Neither is emptied: that is Meridian's to do.
v48 is at 2x, like v47, and 4.3 GB (batches 4 to 7 added most of it). 238 review pictures are
remade from it by `tools/review-images.mjs v48`, which now reads the folder. 65 older pictures
are not from the current file, and are listed in `exports/review/NOT-FROM-THE-CURRENT-FILE.txt`:
the retired boards, and the sixth batch's dark-look crops and all-palettes inputs thirds. Those
crops are fixed pixel offsets into v47, which miss their cells since the re-spacing, so they stay
as v47 made them. They are deleted only on Meridian's word (20B).

## 2026-12-06 — The batch 8 review: Meridian's answer (R-50)

> Drop the spacing of specifically the rim of text input and select components (while leaving
> the spacing between text and the innermost rim unchanged) by 4pt (do not touch Files and
> Forms, Sliders and Dials, Pickers, and Choices) and then it's perfect

**Built (R-50):** the 22 components of the Inputs page's Text fields and Selects groups set
their well 12pt inside the Resin shell, not 16. The value still starts 24pt into the well, and
the well keeps core's 44pt height, so a field is 68pt tall, not 76. Tags and a transfer's rows sit
12pt inside the same way. They are changed wherever they are drawn: the Inputs page and its
all-palettes sheet, the Surfaces page's field, the densities sheet (compact: 4, not 8), the
states sheet's field (call 75) and the blocks that embed a text input (sign-in, the customer form,
the profile editor). Untouched: Files and forms, Sliders and dials, Pickers (the date-time picker
too, though it is drawn as a field), Choices, every popover, and the commerce fields (address,
coupon, sort), which draw their own shells and are asked about below. Calls 73 to 75 in the
ledger. Before and after: `exports/review/r50/r50-field-rim-before-after-{light,dark}.png`
(the top rows of each pair are before).

**Fixed on the way:** the multi-select at its limit had three tags in a 300pt field, which left
its well 26pt wide with the chevron off it, on the shell. The narrower rim exposed it (the well
became 34pt and the check measured the chevron 3.5pt from its edge). A tags field now grows so its
well keeps 16pt either side of the chevron (316pt here).

**Checked:** `node tools/check.mjs` on the folder: "baseline matches the record", with 155 field
rims at exactly 12pt. The check fails if a rim is anything else, not just under 12: a record ruling
8pt made every rim fail. The record holds the rule as `spacingProposal.fieldRim`. Rebuilt: 02
Guides, 04 Actions and inputs, 10 Blocks and screens.

**Approval:** Meridian's words make batch 8 perfect once R-50 is in. R-50 is built and checked.
The planted faults still pass: `tools/plant-batch4.mjs` exits 0 on the new folder, and the
clean copy has 0 failures.

**Asked:** (1) the commerce fields (address form, coupon, sort select), which draw their own
shells: leave them at 16pt, or give them the 12pt rim too? (2) Still open from the review: the dark
depth reading, 21A's raised drawings, MA-1's recipes, the 65 older pictures and the two Trash
folders.

## 2026-12-06 — Meridian's answer to the commerce fields, and the buffering ring

> Yes, and please address the centering issue with the buffering state of the Media components

(With a crop of the video player's buffering play button, its ring left of centre.) "Yes" answers
the question above: the commerce fields take the 12pt rim too.

**Commerce fields (R-50, extended):** the address form, the coupon (its well and its Apply button
both sit 12pt inside the shell) and the sort select are 68pt tall, their text where it was. The
checkout block, which embeds the address form, follows. They are added to
`spacingProposal.fieldRim` with Meridian's "Yes".

**The buffering ring:** a loading ring kept the 16pt gap that leads a label even in a button with
no label, so it was centred together with an empty gap and sat 8pt left of centre. It now takes no
gap when nothing follows it. The same fault was in every labelless loading button the check could
find: the video, audio and player-shell buffering states, and the coupon's Apply while applying,
on their pages and the all-palettes sheets (10 cells; 80 other labelless rings were already
centred). `tools/check-ring-centre.mjs` is new: a ring with no label or glyph beside it must sit
within half a point of its shell's centre. It failed on the old build (10 cells, all -8, 0) before
the fix, and a planted fault proves it still catches one.

**Checked:** `node tools/check.mjs` on the folder: "baseline matches the record", 171 field rims at
exactly 12pt, 90 labelless loading rings centred. All 25 planted faults caught (the two new ones:
a ring moved 8pt off centre, a coupon rim put back to 16), clean copy 0 failures. Rebuilt: 09 Media
and commerce, 10 Blocks and screens. Pictures: `exports/review/r50/buffering-ring-before-after.png`
(before, after, in light then dark) and `commerce-coupon-before-after-{light,dark}.png` (top strip
before).

## 2026-12-06 — The open questions answered (R-51): batch 8 approved

> All recommended for the open questions

(1a) Dark depth is kept as drawn, and the 27 flagged readings are the ruled baseline
(`exports/review/depth-reading-palettes.txt`). (2a) The four passive-content drawings are raised
as drawn (21A). (3a) Every MA-1 recipe is kept. (4a) The 65 older pictures are kept, with their list.
(5a) The two export folders stay in the Trash, for Meridian to empty. Nothing needed redrawing.
With R-50 built, **batches 4 to 8 are approved** on Meridian's words: "…and then it's perfect" and
the line above. Ledger calls 1 to 77 stand as drawn. Next (22A): the colour atmosphere (17A) and
the move into core (B-14), each a new phase, on Meridian's word.

## 2026-12-06 — The next phase: colour atmosphere (17A, 22A)

> Colour atmosphere

(Meridian's answer to "Which phase should start next?", with the choices colour atmosphere and
the move into core.) The colour-atmosphere proposal starts: how the coloured light, edge and
shade scale below 100% (17A). It is its own proposal (22A) in `proposals/colour-atmosphere/`,
with its own Sketch document; the approved baseline is not changed by it. Design, then stop:
no plan until Meridian chooses.

## 2026-12-06 — Colour atmosphere, pass 1 delivered (CA-1, a proposal)

Drawn in `proposals/colour-atmosphere/` (its own Sketch document; `PROPOSAL.md`; companion page
https://claude.ai/artifact/CQNG7VzMkDVsBd8iowACr3, private). Four ways to scale the coloured light
below 100%, in Prism, Ember, Graphite and Fog, light and dark, at 100, 50 and 15%: A core's way,
B fade together, C drain the hue, D drain to half. Recommended D. B is ruled out by measurement (the
dark pressed edge keeps 15 to 19% of its depth at 15%); C greys the dark lit side (Prism's hover
edge chroma 0.190 to 0.033). Record entry CA-1 holds the proposal; nothing in the baseline is
applied. The questions are in `proposals/colour-atmosphere/questions/2026-12-06-pass-1-questions.md`.

**Found on the way (not caused by colour atmosphere):** the dialog's rim over Mirage, dark mode,
now measures Glimmer 3.04, Aura 2.91, Oasis 2.88, Sky 2.76, Reverie 2.73 against R-26's 3:1
(5 December, v44: 3.14 to 3.24), always on the bottom edge, with `tools/measure-overlay-contrast.cjs`
on today's `01 Foundations` Overlays boards. Cause not traced; no check covers R-26. Put to
Meridian as pass 1 question 6; nothing changed.

## 2026-12-06 — Colour atmosphere, pass 1 answered (R-52)

> 1D, 2A, 3A, 4A, 5A, 6A

All recommended. (1D) Drain to half: Plastic's glows fade with the level as in core; the light and
shade on the controls keep their strength and lose hue, never below (2A) half the palette's.
(3A) The approved drawing is 100, the top of the setting and its default; core's 90 is renamed
100. (4A) The lowest level is 15, as core. (5A) The selected tint, primary, text, inks, signals
and focus stay fixed at every level. (6A) The dark dialog rim over Mirage is traced and a fix is
drawn beside today's for Meridian's pick, before the colour-atmosphere plan. Record entry R-52.
Nothing is applied to the baseline yet.

## 2026-12-06 — The dark dialog rim over Mirage, traced (DR-1, a proposal)

Asked by R-52 6A. **Cause: R-44 (4A).** It gave Resin's two inner lights the palette's colour. The
lower one runs under R-26's bottom rim, so the bottom rim is darker. The rim fell between
`exports/v47` (Prism dark 3.33 to 3.71) and `v48` (2.73 to 3.04), the window R-44 was built in.
Putting only the lower light back to white restores v47's figures. Today every palette but
Graphite is under 3:1 at its worst option. Fuchsia is lowest, at 2.58.

Drawn in `proposals/dialog-rim/` (its own Sketch document; companion page
https://claude.ai/artifact/AgdYDsD6JF9YYrQEk2yEuv, private), in eight palettes and four at 15%:

- **A (recommended):** R-26's rim at 40%. The lowest is 3.27.
- **B:** the lower inner light white on dialogs over an overlay. The lowest is 3.24.

Questions in `proposals/dialog-rim/questions/2026-12-06-questions.md`. The colour-atmosphere plan
follows the answer. Nothing is applied.

## 2026-12-06 — The dark dialog rim ruled (R-53)

> 1A, 2A

(1A) R-26's dark rim on a dialog over an overlay goes from white at 28% to white at 40%. R-44 and
R-34 are unchanged. (2A) A check is added that reads the rim at every 4pt along the whole edge
and fails under 3:1. Record entry R-53. Next: the colour-atmosphere plan (R-52).

**Built (R-53):** the record's `overlays.separation.darkRim` is white at 40%. `01 Foundations`,
`02 Guides` and `05 Navigation, overlays and feedback` were rebuilt.

- **The new check** is `tools/check-dialog-rim.mjs`, run by `tools/check.mjs`. On the old build
  it failed 14 dark dialogs (lowest 2.63:1, all on the bottom edge). It now reads 37 dark dialogs
  at 6654 points: lowest 3.37:1.
- **R-26's own measure** on the rebuilt Overlays boards: dark 3.46 to 3.71. Light is unchanged
  (1.14 to 1.65). Saved as `record/measurements/2026-12-06-overlay-edge-contrast-r53.json`, with
  the pictures in `exports/review/r53/`.
- **The full check:** "baseline matches the record".

The colour-atmosphere plan is in `proposals/colour-atmosphere/PLAN.md`, for Meridian's approval.

## 2026-12-06 — The colour-atmosphere plan approved (R-54)

> 1A

Meridian approved `proposals/colour-atmosphere/PLAN.md` as written. R-52's rule goes into the
record as `colourAtmosphere` (R-54): the setting 15 to 100 (default 100; core's value is
level × 0.9), the four kinds of colour role, the formula, the floor at half and the fixed list.
The baseline stays drawn at 100. Built in the plan's six steps; results below as they land.

**Built (R-54), 6 December.** Each of the plan's six steps:

1. **The rule in the record.** `colourAtmosphere` (refinements R-54): the setting, the four kinds,
   the formula, the floor and the fixed list. The formula is `tools/atmosphere.mjs`. The proposal's
   generator now reads it, and its `options.json` regenerated byte for byte the same. At 100 the
   formula returns the record, value for value, in all eight palettes. Found while checking: the
   first draft drained the `focus` elevation too (the focus ring's halo). 5A keeps focus fixed, so
   the record now names it (`kinds.fixedElevation`) and the formula skips it. This edited R-54's
   record value after Meridian's "1A". It follows 5A as ruled, but it is named here for that reason.
2. **All eight palettes measured** at 100, 50 and 15, light and dark, before the page joined the
   baseline (`record/measurements/2026-12-06-colour-atmosphere-levels.json`,
   `tools/measure-atmosphere-levels.mjs`). Every reading held. No stop was needed.
   - **Depth:** the dark pressed edge keeps 86% (Cobalt, 0.859 against the check's 0.85, a thin
     margin on a floor I set) to 92% (Graphite, Fog) at 15.
   - **Shade:** the dark shade is darker than its ground at every level (−7.6 to −2.1 L*).
   - **Rim:** R-53's rim over Sky is 3.30 to 3.94:1.
   - **Hue:** the light keeps the formula's hue to within one 8-bit step. On the first run, my
     tolerance, a share of the colour's chroma, failed Fog: 0.0007 chroma short, where one 8-bit
     step moves chroma by up to 0.0012. That is rounding, not the formula, so I changed the
     tolerance to chroma units and did not stop. The plan's stop rule covers failed readings, so
     this is named.
   - **Text:** text and quiet text over the faded ground rise in every palette (Harbor's quiet
     text in light: 6.37:1 at 100, 7.28:1 at 50).
3. **The guide page "Colour atmosphere" in `02 Guides`**, 42 boards:
   - 16 boards: every palette at 100, 50 and 15, light and dark, with the rule beside it;
   - Prism's strip at 15, 30, 50, 75 and 100, light and dark;
   - 24 dialogs over Sky, one per palette and level, in dark.

   The builder draws from `atmosphere-derived.json`, which `tools/build-folder.sh` writes on every
   build. The derived palettes get local styles, so no swatch or shared style of theirs enters the
   document. Every other page is unchanged at 100.
4. **The checks.** `tools/check-atmosphere.mjs`, run by `tools/check.mjs`, reads all 8,980
   colours of the 40 cells below 100 against the rule. It also holds identity at 100, the
   builder's input, the floor, the depth at 15 (85%), a dialog over Sky per level and the text.
   The rim check now also reads the 24 Sky dialogs: 61 dialogs, lowest 3.25:1 along the whole
   edge (Fuchsia over Sky at 100, the bottom edge: the record's own colour, not a lower level). It also holds every fixed role and the focus elevation in the formula itself, including
   roles no cell draws (signals, charts, focus). `tools/plant-atmosphere.mjs` plants twelve faults,
   and all twelve are caught on the final file. Not covered by script: that Sky fades. It is read
   from the pixels: Ember's overlay above the dialog goes from 45.7 to 35.1 to 27.9 in
   colourfulness at 100, 50 and 15. The full check:
   "baseline matches the record".
5. **The handoff:** `handoff/06-colour-atmosphere.md`, with the setting, the kinds, the formula in
   OKLab and CSS, a worked example, the measures, the departures and how to prove it. It goes to
   core with B-14.
6. **Looked at**, from the final file (`exports/review/r54/`): all 16 guide boards in light and
   dark, both strips, Ember's Sky row at 100 and 15, one more Sky board (Fuchsia at 15), and single
   cells at 2x of Prism, Ember, Graphite and Fog dark at 15. The other 21 Sky boards were not
   opened; the rim check reads every one of them. The lit side keeps the palette's colour at 15, and the shade stays
   below its ground. The companion page has a "Ruled and built" section
   (https://claude.ai/artifact/CQNG7VzMkDVsBd8iowACr3, private).

**Claude's calls, override any:**
- **R-34's dark shade.** The record stores R-29 and R-34's dark shade (`canvas` toward black)
  already resolved in the elevation levels, so the rule drains it there. The builder's own mixes
  of `canvas` stay as they are, as pass 1 drew. They are at most 2 of 255 apart. The check
  accepts both, and the handoff names the difference.
- **The builder's style refactor.** It was rebuilt and checked on `02 Guides` only. The other nine
  documents share the code path; that they are unchanged is by inspection, not by a rebuild.
- **The strip's title** was the same as Prism's guide board. It is now "Colour atmosphere through
  five levels".

## 2026-12-07 — The colour-atmosphere proposal retired (R-55)

> Since we've already ruled on and approved it, the proposal should no longer exist and it's proposed changes should already be present in the latest batch. If and when that's the case, alert the session that created you that you have completed your tasks.

(7 December. Read as: the latest batch is the baseline as it stands, the folder `Prismata
Baseline/` that batch 8 approved, now with R-53 and R-54 built in. The proposal is
`proposals/colour-atmosphere/`. Record entry R-55.)

**Done, 7 December:**
- **Every proposed change is in the baseline.** Checked one by one against the folder and the
  record: 1D (the formula), 2A (floor 0.5), 3A (100 is core's 90), 4A (lowest 15), 5A (tint,
  primary, text, signals, focus and the focus elevation fixed), 6A (R-53's rim, built), and plan
  steps 1 to 6. `02 Guides` has the Colour atmosphere page with 42 boards: 16 guide, 2 strip and
  24 Sky.
- **Nothing reads the proposal any more.**
  - The builder's `proposal:colour-atmosphere` path and its page are removed, along with option
    B's light fade, which multiplied by 1 everywhere else.
  - The rim proposal's four 15% palettes (`p~D~15`) now come from `atmosphere-derived.json`, the
    ruled rule's palettes. Rebuilding that proposal would now draw the ruled rule, not CA-1's
    option D; they differ only in the focus halo. That path was checked by resolving its keys,
    not by a rebuild, so its drawn file is left as it is.
  - Comments in `tools/atmosphere.mjs` and `tools/measure-atmosphere-levels.mjs` are updated, and
    the handoff's count of planted faults now says twelve.
- **The folder is in the Trash:** `~/.Trash/prismata-proposal-colour-atmosphere-R55-2026-12-07`,
  with its .sketch, exports, questions, tools and the companion page's local copy. Entries above
  that name the folder are history and stay as written.
- **Checked:** `02 Guides` rebuilt; the full check: "baseline matches the record"; 12 of 12
  planted faults caught.
- **Still published:** the companion page
  (https://claude.ai/artifact/CQNG7VzMkDVsBd8iowACr3, private). Whether to delete it is put to
  Meridian.

### The companion page: Meridian's answer, 7 December

Asked: "Delete the proposal's published companion page?" (question 1 of the two put with the
retirement; A, recommended: delete the page. B: keep it.)

> Yes, delete it

(7 December. Read as: question 1, answer A. It covers this one page, "Colour atmosphere below
100%", and nothing else.)

**Done, 7 December:** the page is deleted (the Artifacts server answered `"deleted": true` for
slug 5c57bbf7-e16e-40c4-a359-0cd47a5844f0). Its local copy is in the Trash with the folder.
Links to it in the entries above are history and no longer open.

## 2026-12-07 — The other three ruled proposals retired (R-56)

Asked: "The three other ruled and built proposals are still in `proposals/`: dialog-rim (R-53),
palettes-2 (R-33) and motion-timing (R-42)." A (recommended): retire all three the same way; the
full check and the palette import read palettes-2's `options.json`, so that data moves into the
record first. B: retire dialog-rim and motion-timing now, and leave palettes-2 until its data is
moved. C: leave them.

> Also, 2A

(7 December, sent while the page was being deleted. Read as: question 2, answer A. It covers
the three folders `proposals/dialog-rim`, `proposals/palettes-2` and `proposals/motion-timing`,
retired as R-55 retired colour-atmosphere: check first, repoint, Trash, rebuild, check, record.
It does not cover deleting their published companion pages; that is asked again per page.)

### Carried over before the folders moved: Meridian's words on the palettes

Six of Meridian's answers on the palettes were recorded only in the proposal's own review file
(`proposals/palettes-2/REVIEW.md`, which R-33 names as the rulings' home). They are copied here
whole, word for word, with what each answered. File names in them are the proposal's: its
question files are now `questions/2026-12-05-palettes-2-pass-N-…`, and "`PROPOSAL.md`" is now
`handoff/07-palettes.md`. The v1 proposal's eight questions were in the v1 PROPOSAL.md, which
goes to the Trash with the folder.

#### 5 December 2026 — answer to the v1 proposal (question 1)

> "We choose Option A: Even Wheel with the addition of a monochrome palette and a muted/greyscale-esque palette for a total of 8 palettes."

What it answered: question 1 of `PROPOSAL.md` (v1), "Which approach should the regeneration take?", choosing A. It also adds two palettes that were not in any option.

Still open from v1: questions 2–8 (the copper palette's name, Ion and Harbor's names, Cobalt near the info blue, Ion's olive, dark-mode brightness, the second colour's strength, shared colours). Pass 2 draws the recommended answers as Claude's calls and asks them again, with the new palettes' questions, in one batch.

#### 5 December 2026 — answers to pass 2's eleven questions

> "1A, 2B, 3B, 4A, 5B, 6A, 7A, 8A but more green, 9A, 10A but make the secondary colors more complimentary to their primary color instead of the secondary color being the next primary color which is a bit too prismatic for this design system, 11Z: Our answer to this is covered in our answer to 10"

What each answered (`questions/2026-12-05-pass-2-questions.md`):

| # | Question | Answer |
|---|---|---|
| 1 | Monochrome's main button | A: ink, as drawn |
| 2 | Which grey for Muted | B: cool slate at 204°, with a warm second colour |
| 3 | Names for the two new palettes | B: Graphite (Monochrome) and Fog (Muted) |
| 4 | How tinted Muted is | A: 0.03, as drawn |
| 5 | The copper palette's name | B: Ember |
| 6 | Ion and Harbor's names | A: keep both |
| 7 | Cobalt near the info blue in dark mode | A: keep it |
| 8 | Ion's light-mode button | A: olive fill with white text, "but more green" |
| 9 | Dark-mode buttons | A: bright and fully coloured |
| 10 | May the second colour be as colourful as the main one | A: yes, "but make the secondary colors more complimentary to their primary color instead of the secondary color being the next primary color which is a bit too prismatic for this design system" |
| 11 | Second colours shared with the next palette's main colour | Z: "Our answer to this is covered in our answer to 10" |

Open after these answers: what "more complimentary" means for the second colour (harmonious with the main colour, or its opposite on the wheel), and how much greener Ion goes. Pass 3 draws both readings side by side and asks.

#### 5 December 2026 — answers to pass 3's four questions

> "1A, 2A, 3A, 4B"

What each answered (`questions/2026-12-05-pass-3-questions.md`):

| # | Question | Answer |
|---|---|---|
| 1 | Which second colour was meant by "more complimentary" | A: Option K, Kindred, a neighbouring hue |
| 2 | How green Ion should be | A: 130°, as drawn |
| 3 | Fog's second colour | A: keep it warm, as answered in 2B |
| 4 | The second button in light mode | B: deeper with a white label, accepting that it sits nearer the signal inks |

Answer 4B chose a version that was measured but not drawn. Pass 4 draws it, on Option K alone, for Meridian to see before anything is planned.

#### 5 December 2026 — answer to pass 4's question

> "Pass 3's lighter button but with a light label instead of a dark label"

What it answered: pass 4's one question, "Is this the palette design to plan from?" (`questions/2026-12-05-pass-4-question.md`). It is neither A (as drawn) nor B (pass 3's lighter second button with its dark label): it asks for pass 3's lighter light-mode second button with a light label. It does not approve a design yet.

Pass 5 measures the button as worded (a white label on pass 3's fills is 3.63 to 3.77 to 1, below core's 4.5 floor), draws the nearest version that passes, and asks which of three passing versions to plan from (`questions/2026-12-05-pass-5-question.md`).

#### 5 December 2026 — answer to pass 5's question

> "A: pass 5"

What it answered: pass 5's one question, "Which second button, in light mode, should the design be planned from?" (`questions/2026-12-05-pass-5-question.md`), choosing A: pass 5 as drawn, a white label on a fill about level with the main button. The question said that the version chosen "is the design to plan from: the next step is a plan for your review, and nothing is rolled out."

So pass 5, as it stands at the top of this folder, is the design to plan from. This answer does not approve a plan or a rollout; neither exists yet.

#### 5 December 2026 — go-ahead to plan and build

> "Write and then implement it, as we have no further notes for you in that regard"

What it answered: the question "Write the palette plan for your review here?", asked in the baseline session after "A: pass 5". It waives the stop between the plan and the build: the plan is written (`sketch/baseline/plan/2026-12-05-palettes-2-rollout-plan.md`) and carried out without a separate approval. It does not approve the baseline, and it does not reach core, the libraries or a release.

### Carried over: the questions and the plan Meridian's answers refer to

What was put to Meridian stays readable beside the answers (Claude's call):
- `questions/2026-12-05-palettes-2-pass-2-questions.md` to `…-pass-5-question.md` (R-33).
- `questions/2026-12-06-dialog-rim-questions.md` (DR-1, R-53). Both of Meridian's answers on
  the rim are already in this file, above.
- `questions/2026-12-06-colour-atmosphere-pass-1-questions.md` (R-52) and
  `plan/2026-12-06-colour-atmosphere-plan.md` (the plan R-54 approved), copied back out of the
  Trash: R-55 had sent them there with the folder. Pictures they point to went with the
  folders.

### Done, 7 December (R-56)

Each folder was retired on its own, in this order, after its rulings were confirmed built.

- **motion-timing (M-6; R-42, R-45).** Built: the full check finds 67 ruled recipes on 10
  boards, 864 frames. The folder held one file, the moving preview that
  `tools/motion-preview.mjs` writes from the record. The tool now writes
  `artifact/motion-preview/index.html` (Claude's call for its home); what it wrote is byte for
  byte what the folder held. Folder: `~/.Trash/prismata-proposal-motion-timing-R56-2026-12-07`.
- **dialog-rim (DR-1; R-53).** Built: the record's dark rim is 40%, and the full check reads 61
  dark dialog rims along their whole edges, lowest 3.25:1. Removed from the builder: the
  `proposal:dialog-rim` path, its page, its variants, and the variant argument only it passed
  to `dialogPlate` (so the function draws the record's rim and nothing else). Folder:
  `~/.Trash/prismata-proposal-dialog-rim-R56-2026-12-07`.
- **palettes-2 (R-33).** Built: eight palettes in the record, 1072 values checked against the
  chosen design. Carried out of the folder first:
  - Meridian's words on every pass (above), four of which were in no other file;
  - the chosen design, value for value, cut from the proposal's `options.json` into
    `record/palettes-chosen.json`. `tools/check.mjs` and `tools/import-palettes.mjs` read it,
    and the check now fails if the file is missing instead of skipping;
  - the method, the proposal's `tools/generate.mjs`, as `tools/palette-design.mjs`: it was the
    only place the rule from a palette's spec to its entry was written. `--verify` proves it
    still makes the chosen design, all eight palettes whole (Claude's call to keep it);
  - the design's description, the proposal's `PROPOSAL.md` sections 1 to 7 word for word, as
    `handoff/07-palettes.md`, which `handoff/01-changes.md` and the handoff's README now
    point to;
  - the questions, into `questions/`.
  `record/palettes.json` differs from before only in the two lines that name its source.
  Folder: `~/.Trash/prismata-proposal-palettes-2-R56-2026-12-07`.
- **The record:** entry R-56, with Meridian's words. `record/seed.json` regenerated: every
  palette is identical to before; only `paletteSource`, `paletteSet`, `motionProposal`
  (its status, which still said "not yet rolled out", and where the preview is),
  `dialogRimProposal` and the list of refinements differ. The `…Proposal` key names stay,
  because the builder, the checks and the preview read them.
- **`proposals/` is empty.** Earlier entries, the plans and the question batches that name the
  three folders are history and stay as written.
- **Still published, not touched:** two companion pages, "Dialog rim over Mirage"
  (https://claude.ai/artifact/AgdYDsD6JF9YYrQEk2yEuv) and "Prismata motion timing"
  (https://claude.ai/artifact/GLFMcewmb7kjYesJemdNP6). Read on 7 December: it is still the
  M-6 proposal's preview as published on 5 December, titled "Prismata motion timing"; the
  preview the tool writes now is "Prismata motion, ruled" (R-45). 2A covered the folders, so both are put to Meridian. The rim
  page's local copy is in the Trash with its folder; the motion page's is
  `artifact/motion-preview/`. Palettes 2 had no published page.
- **Checked, after the three had moved:**
  - `01 Foundations`, `02 Guides` and `05 Navigation, overlays and feedback` rebuilt (the
    three documents R-53 drew the rim in): each "ok". They draw their dialogs with
    `dialogPlate`, the one shared function this retirement edited. R-55 said the rim
    proposal's rebuild path was checked only by resolving its keys; that path no longer
    exists, so there is nothing left of it to rebuild.
  - The full check: "baseline matches the record", and its output is line for line what it
    was before the retirements (61 dark dialog rims, 67 ruled recipes, 1072 palette values).
  - 12 of 12 planted colour-atmosphere and rim faults caught.
  - Two faults planted in the palette check, then put back: one changed value in
    `record/palettes-chosen.json` fails with "palettes: ion light secondary record #737A31FF
    chosen #000000FF"; the file missing fails the check outright.
  - `node tools/palette-design.mjs --verify`: "the method still makes the chosen design: 8
    palettes, whole"; a changed value makes it fail.
  - Not rebuilt: the other seven documents. Nothing they draw changed; the code removed was
    reachable only from the proposals' own paths.

## 2026-12-08 — The dialog-rim companion page: Meridian's answer

Put to Meridian at the end of the R-56 report, as two questions: (1) "Dialog rim over Mirage"
is still published: A (recommended) delete it, B keep it, Z your own words; (2) "Prismata
motion timing" is still the proposal's preview from 5 December: A (recommended) update it to
the ruled preview, B delete it, C leave it, Z your own words. The report closed on the first
one alone: "Delete the published "Dialog rim over Mirage" page: yes, or keep it?"

Meridian, 8 December:

> Yes, delete it

Claude's reading: this answers the closing question, so it covers the "Dialog rim over
Mirage" page only. The motion page is not touched and its question stays open.

**Done, 8 December.** "Dialog rim over Mirage" is deleted (slug
4e6ac5c2-adcf-4413-b4c3-4aadfe50d441; the link https://claude.ai/artifact/AgdYDsD6JF9YYrQEk2yEuv
no longer opens). It was private to Meridian, so nobody else loses a link. Nothing of the
dialog-rim proposal is published now; its folder, with the page's local copy, is in
`~/.Trash/prismata-proposal-dialog-rim-R56-2026-12-07`. The ruling (R-53), Meridian's words
and the questions stay in this file, the record and `questions/`. Nothing in the baseline's
documents, record, tools or builder changed for this. One page of a retired proposal is
still published: "Prismata motion timing", waiting on Meridian's answer.

## 2026-12-08 — The motion-timing companion page: Meridian's answer

Put to Meridian after the rim page was deleted: "Prismata motion timing"
(https://claude.ai/artifact/GLFMcewmb7kjYesJemdNP6) still shows the proposal from 5 December:
A (recommended) update the page to the ruled preview, B delete it and keep only the local
preview, C leave it as it is, Z your own words. Closing question: "Update the published
"Prismata motion timing" page to the ruled preview: yes, update it, or delete it?"

Meridian, 8 December:

> Delete it

This is B: the page goes, and the local preview (`artifact/motion-preview/index.html`,
written by `tools/motion-preview.mjs`) is the only moving preview of the ruled motion.

**Done, 8 December.** "Prismata motion timing" is deleted (slug
7c290ef1-b4eb-4d3b-98cd-068b7085e7b5; the link no longer opens). It was private to Meridian.
No page of any retired proposal is published now. The ruled motion can still be seen moving
by opening `artifact/motion-preview/index.html` ("Prismata motion, ruled", R-45), which
`node tools/motion-preview.mjs` rewrites from the record. Nothing in the record, tools,
builder or handoff pointed at the page; the two files that name its link (this one and
`questions/2026-12-05-sixth-batch.md`) are history and stay as written. No document was
rebuilt or re-checked for this, as none changed.

## 2026-12-08 — Rebuild the other seven, remove their previous builds, ready for the design team

Meridian, 8 December, after the report that the other seven documents had not been rebuilt
since the builder edits of R-55 and R-56:

> Rebuild the other seven documents, delete their previous builds, and make sure the new baseline is ready to be handed off to our design team.

Claude's readings, each open to correction:
- **"The other seven"** are `03 Motion`, `04 Actions and inputs`, `06 Data display and
  typography`, `07 Layout and utility`, `08 Charts`, `09 Media and commerce` and `10 Blocks
  and screens`.
- **"Their previous builds"** are those seven documents as they stood before this rebuild
  (built 6 December). The build writes over each one in place; a copy of each is taken
  first, compared with its rebuild, and then moved to the Trash, so nothing of the old
  builds stays in the baseline. It is not read as covering the last single file in
  `archive/`, `quick-build.sketch` or the exports of earlier versions: those are put to
  Meridian.
- **"Ready to be handed off"** is a check of readiness. Nothing is sent, published or moved
  into core, and it is not the approval of the baseline as a whole (B-3), which is
  Meridian's to give.

**Done, 8 December.**
- **Rebuilt.** All ten documents were rebuilt on 8 December from the same builder and record
  (the seven, then `05`, then `01` to `03` again after three captions were corrected), and
  each carries a build stamp (`build-stamps.json`, `tools/build-stamp.mjs`).
- **Compared with the previous builds.** `03`, `04`, `06`, `07`, `08` and `09` are value for
  value what they were on 6 December, apart from object ids and one corrected caption in `03`.
  **`10 Blocks and screens` was not:** twelve dark rims on the search block's command palette
  were 0.278 and are now the ruled 0.4 (R-53): four on Blocks / Prism / Dark, eight on its
  all-palettes sheet. The document had not been rebuilt when R-53 was built. The pixel check
  read those rims and they passed 3:1 at 0.278; the check that compares a rim's alpha with the
  record reads only the "Overlay / …" boards, so nothing named the stale value. The build
  stamp now fails any document older than the builder or the record.
- **Previous builds removed.** The seven builds of 6 December and the intermediate copies of
  this work (before the caption fix, the first rebuild, the three from before R-56) are in the
  Trash, in `prismata-baseline-previous-builds-2026-12-08`. Nothing was hard-deleted.
- **Checked.** The full check on the ten documents: "baseline matches the record", 61 dark
  dialog rims read at 11118 points, lowest 3.25:1. The build stamp was planted three ways
  (builder edited, record changed, document 10 replaced by its old build): each failed as
  planted and was restored. Planted faults: `plant-atmosphere` 12 of 12 caught,
  `plant-batch3` 17 of 17 caught and a clean copy with no failure. `plant-batch3-motion`
  stopped with "no board" (its study board was retired with the studies). `plant-batch4` was
  stopped part-way (below); `plant-dark-edge`, `plant-neumorphic-study`, `plant-proposals`,
  `plant-r44`, `plant-ruled-motion` and `plant-spacing` were not run. Since the builds, the
  check has changed only by the stamp line, which a planted copy does not reach, and the
  builder only by three captions.
- **Made ready for the design team.** The font file and its licence beside the documents
  (`Prismata Baseline/Fonts/`), the folder's README rewritten for a designer, three stale
  "for review" captions corrected, twelve record statuses brought up to date (HO-1),
  `handoff/05-sequence.md` sections 3 and 4 rewritten, the CSS reference and the state map
  regenerated (both were stale).
- **Not done.** No fresh full export (the latest, `exports/v48`, is older than R-50, R-53,
  R-54 and today's changes). `handoff/` is still addressed to the development team. R-35's
  "how it is drawn is our reading, for review" is left as written.

## 2026-12-08 — The check that ran for two hours

Meridian, 8 December:

> It's been entirely too long, figure out what's slowing down the full check

What was found (measured, 8 December):
- **The full check was not slow.** It finished in about three and a half minutes
  (10:38 to 10:41) with "baseline matches the record". Its result sat unread behind the
  planted-fault tools that Claude had queued after it in one run, which printed nothing until
  each tool ended.
- **Where the time goes.** In one check, node's own work is about 4 seconds; the rest is
  Sketch drawing pictures for the pixel check of the dark dialog rim (R-53, 2A). That check
  exports every dark board that holds a dialog, whole, at 2x: 36 boards, about 930 megapixels,
  to read thin strips along 61 dialog edges. Six of them are whole component sheets; the
  largest, All palettes / Blocks / Dark, is 16820 by 7200pt, 484 megapixels in one picture.
  Document 10's two boards alone took 261 of 394 seconds and Sketch's export needed 10.7 GB
  for them, on a Mac with 16 GB.
- **What multiplies it.** In six of the ten planted-fault tools (`plant-batch3`,
  `plant-batch3-motion`, `plant-batch4`, `plant-dark-edge`, `plant-neumorphic-study`,
  `plant-r44`), every planted fault runs the whole check again on a copy, pictures included.
  `plant-batch3` is 18 runs and took 58 minutes; `plant-batch4` is about 26 runs. The other
  four run their own check inside the tool and are quick (corrected the same day: this note
  first said every tool re-runs the whole check). The whole queue would still have taken
  several hours.
- **What made it worse as it ran.** Memory. Swap was full (18 to 19 of 20 GB), the Sketch app
  held 14 GB, and a run went from about 3 minutes at 11:40 to more than 5 at 12:40. Why Sketch
  holds 14 GB was not measured; the builder does not close a document after saving it, so the
  ten built documents are probably still open in it. The atmosphere check's own export was not
  timed separately.
- **A lead for the fix, not built.** Exporting only the block that holds a dialog (the
  search block of document 10, as a layer) took 1.6 seconds. Reading the rim from such small
  pictures would have to give the same reading at every point as the whole-board method that
  R-53 ruled, and the planted faint rim would still have to be caught, before it replaced it.
  It is put to Meridian.

Claude stopped the run (nothing in the folder was changed by it; the three stamp plants had
already been restored and verified). No check was changed.

## 2026-12-08 — The hand-off questions: Meridian's answers (R-57)

Meridian, 8 December, to the five questions put at the end of the hand-off work:

> 1C, 2A, 3A, 4A, 5B

As the questions were put:
1. **Does "previous builds" also cover the older files** (`archive/prismata-baseline-single-file-2026-12-06.sketch`,
   `quick-build.sketch`, the exports v47 and v48)? **C: trash all of them.**
2. **What does the design team receive?** **A:** `Prismata Baseline/` and its README, with
   `handoff/` as reference.
3. **Should a fresh full export (v49) be made?** **A:** yes, at 1x, run on its own.
4. **Is the baseline as a whole approved (B-3)?** **A:** not yet; the design team looks first.
5. **Should the rim pixel check be rebuilt on small exports?** **B:** keep it as ruled (R-53).

**Done, 8 December (R-57).**
- **1C.** `archive/` (the last single file), `quick-build.sketch` and the exports `v47` (164
  pictures) and `v48` (190) are in the Trash, in
  `prismata-baseline-older-files-R57-2026-12-08`; the two files' checksums and both picture
  counts were matched after the move. Nothing was hard-deleted; emptying the Trash is
  Meridian's. With them gone, the settled studies are no longer drawn or pictured anywhere:
  their record is this file. The folder's README, `handoff/README.md` and the baseline skill
  no longer point to them. `tools/read-depth.mjs` had `exports/v47` as its default folder and
  now asks for one.
- **2A.** Nothing is sent. `Prismata Baseline/README.md` lists `handoff/` as reference, and
  `handoff/README.md` says the design team receives it as reference beside the folder.
- **3A.** `exports/v49`: every board of the ten documents at 1x, one folder per document,
  exported one document at a time with nothing else running. 232 pictures for 232 boards,
  1.2 GB, 8 minutes in all; the heaviest document (`10`) took 103 seconds and
  3.2 GB. Each picture is its board's size (ten Haze over Resin scenes are 320.8pt tall and
  come out 322px). Looked at by eye: eight pictures across `01`, `02`, `03`, `05`, `08` and `10`,
  light and dark (four whole, and the top of four tall sheets), among them the colour atmosphere page (new since v48), the corrected loader
  caption and the dark overlays. The other 224 were not looked at one by one: their documents
  are value for value the approved builds. `exports/review/` is not remade: its tool reads 2x
  names, and its pictures are from 6 December.
- **4A.** Recorded. The README and `handoff/05-sequence.md` say the approval of the baseline
  as a whole waits for the design team's look.
- **5B.** No check was changed. `handoff/04-verification.md` now says how long the check and
  the planted-fault tools take and that they are run one at a time.
- **The record.** R-57 is in `record/refinements.json` with no value set; `record/seed.json`
  is byte for byte what it was, so the ten documents' build stamps still hold.
- **Planted faults, run after the export.** `plant-ruled-motion` 16 of 16 caught (39
  seconds) and `plant-spacing` 8 of 8 caught (24 seconds). `plant-proposals` stops with an
  error, as `plant-batch3-motion` does: both plant faults on study boards that were retired
  with the studies.
- **Not done.** Three planted-fault tools that each re-run the whole check per fault are
  still not run to the end: `plant-batch4` (stopped part-way), `plant-dark-edge` and
  `plant-neumorphic-study` (study boards, probably retired too) and `plant-r44`. The full check was not run again after these edits: none of them touches a
  document, the builder, the record's values or a check.

## 2026-12-08 — The baseline is approved, and may move into core (R-58)

Later the same day as R-57, in the main Prismata session, Meridian gave a brief to redesign
how Prismata is organised and distributed. Its first line:

> The new baseline outlined in Sketch is the definitive baseline, and the new Core.

Because R-57's answer 4A had said that morning that the baseline as a whole was not approved
yet, the line was put back as a question, with its readings as options:

> **1. Is the brief's first line the approval of the baseline?** A (recommended): Direction
> only. The approval and the move still wait for the design team's look. B: It is the
> approval (B-3). The move into core waits. C: It is the approval and the go-ahead to move
> the baseline into core (B-3 and B-14).

Meridian's answer, verbatim:

> 1C, 2A, 3A, 4A, 5A, 6A, 7A, 8A, 9A, 10A, 11A

**R-58 (answer 1C).** The baseline as a whole is approved (B-3), and Meridian has given the
go-ahead to move it into core (B-14). This replaces R-57's answer 4A. From 8 December 2026
the Sketch baseline and its record are the authority; the 17 September browser screenshots
are a historical record. No drawn value changes.

**Not done yet, and where it is planned.** The move itself, and the documents that must
change on the day authority flips (`AGENTS.md`, `DESIGN.md`, `PRODUCT.md`, and the
statements in this folder's README and `handoff/` that say the approval is still to come),
are steps of the organisation and distribution design
(`prismata-design-system/proposals/2026-12-08-organisation-and-distribution-design.md`),
because the same brief renames the folders the baseline moves into. Until that plan runs,
those documents still carry the old wording; this entry is the record that it is out of
date.

The other ten answers (2A to 11A) concern Prismata's organisation, not the baseline. They
are recorded in `prismata-design-system/proposals/2026-12-08-organisation-and-distribution.md`.

### Said a second time, in Meridian's own words (8 December, R-58)

After design 1 was delivered with a note that the baseline's README and core's `AGENTS.md`
still carried the old wording, Meridian wrote:

> All recommended, and we are specifically telling you that the baseline is approved.

This confirms R-58 outside any lettered option: **the baseline is approved.** The
statements in this folder that said the approval was still to come (`Prismata
Baseline/README.md`, `handoff/README.md`, `handoff/05-sequence.md`) were corrected the same
day. Core's `AGENTS.md`, `DESIGN.md` and `PRODUCT.md` change with the baseline's move into
core, in the organisation plan, because they must point at the baseline where it will live.


## 2026-12-09 — The baseline's move into core: Meridian's answers (P-2 to P-5)

Plan 1 of the organisation design (`prismata-design-system/proposals/2026-12-08-organisation-and-distribution-plan.md`)
asked eight questions (`…-questions-3.md`). Meridian answered, verbatim:

> 1A, 2A, 3A, 4: the next branch should be for merging and adoption only, with main holding the most current copy at all times, 5A, 6A, 7A, 8A

The four that concern this folder:

- **P-2 A.** The whole baseline goes into core's public repository, as ruled (B-14, R-58):
  the documents, the record, the tools, the builder, the handoff, this file, the question
  batches and the build plans.
- **P-3 A.** The ten documents are stored directly in git and committed only when Meridian
  approves a build. The repository's size is reported each time; the question is asked
  again at 500 MB.
- **P-4, in Meridian's own words.** "the next branch should be for merging and adoption
  only, with main holding the most current copy at all times". The question was which of
  core's branches holds the baseline. Read on its letter: the baseline is on `main`, and
  `main` holds its most current copy at all times. Whether the words also change how 4.0
  work uses `next` (Q-6 A) is asked back before the move.
- **P-5 A.** The builder finds the Manrope font from the home folder instead of a path that
  names this Mac's account. All ten documents are rebuilt and checked before the move; the
  build log stays out of git.

Nothing in this folder moves until pull request #19 in core is merged and Meridian has
answered the P-4 reading.

## 2026-12-09 — Which branch, and the move may start (P-9, P-10)

Asked what the answer to P-4 covers (P-9) and whether the revised move may start (P-10),
Meridian wrote, verbatim:

> 9: next is always the pre-release branch, and main is the main release branch. When 4.0 is ready for adoption as the new standard for Prismata and all of it's component libraries, then it becomes the new main release version and whatever version is being worked on after 4.0 goes in the next branch. 10A and merge pr#19

What this settles for this folder:
- **P-9, in Meridian's own words.** `main` is the release branch and `next` is always the
  pre-release branch. 4.0 is made on `next` and becomes `main` when it is ready to be the
  standard for Prismata and every library; the version after it then goes on `next`.
  Together with the P-4 answer ("main holding the most current copy at all times"), the
  baseline lives on `main`. Read on its letter; nothing wider.
- **P-10 A.** The move starts once pull request #19 is merged: a pull request against
  `main`, no `next` branch made for it, core's folder on this Mac kept on `main`. Pull
  request #19 was merged on Meridian's word the same day (`dde1ead`).

## 2026-12-13 — The baseline outranks core's older rules (R-59)

Stage 1 of the realignment was put to Meridian with six questions (P-15 to P-20, in core's
`proposals/2026-12-13-realignment-questions.md`). Two of them (P-17 and P-18) recommended
changing baseline colours to pass older contrast checks in core. Meridian answered, verbatim:

> All recommended, so long as you're not trying to impose rules established by older versions of Prismata on the newer baseline in the Sketch documents. Keep in mind that the new baseline is updating and thus altering many requirements across the entire design system

**R-59, as applied in the realignment.** The reading was asked back as P-21, because "all
recommended" by its letter would have made the two colour changes. Meridian confirmed it the
same day: "Yes, 21A 22A". Where a core rule, test or document from 3.2.2 or
earlier disagrees with the approved Sketch baseline, the rule, test or document changes. The
baseline does not.

What it settles at once: the two colour changes are not made. Resin's scrollbar thumb stays at
80%, and Graphite's `on-primary-soft` in dark stays `#DEDEDE`. Both pairs are in this baseline's
own contrast table (`tools/palette-design.mjs`) and pass there. They missed only in core's older
sweep, which measures the thumb on `surfaceAlt` (2.95 to 2.96 in light Harbor, Ion and Fog) and
the text over pure yellow and white (4.14 to 4.44). No document is rebuilt.

## 2026-12-13 — What an overlay looks like without blur (MF-1, a proposal)

Meridian, in answer to "Shall I start the design for stage 2, materials and Mirage?":

> Please proceed

The baseline never drew the five options for a device that cannot blur, or for a person who asks for
less transparency. MF-1 draws three ways in Sketch, in Prism, light and dark, beside the options as
ruled: each option's own colour at 88% (recommended), the same colour solid, and today's one dark
scrim. Every colour is from the record. Its opaque dialog follows core's other opaque surfaces and is
not a ruled drawing.

- Where: `proposals/overlays-without-blur/` (`draw.mjs` draws it; the `.sketch` file and the pictures are
  kept out of git).
- Asked as P-24, in core's `proposals/2026-12-13-materials-and-overlays-questions.md`.
- Nothing in the record or the ten documents changes until it is ruled.

## 2026-12-13 — Overlays, and as few compromises as possible (R-60)

Meridian on the design for stage 2 (core's `proposals/2026-12-13-materials-and-overlays-questions.md`,
P-23 to P-27), verbatim:

> 23: Mirage is an overlay option. There is no "Mirage option" aside from accessible variants of the Mirage overlay option. 24A. 25A. 26B. 27B. Keep in mind we'd prefer as few compromises as possible between the new baseline and the platforms its rendered on.

- **MF-1 is ruled, 24A:** without blur, each overlay option keeps its own colour at 88%. It is not yet
  in the record or the documents; that is stage 2's work.
- **27B:** an overlay over the whole window bends at the window's edge, as drawn.
- **25A:** the glass bends wherever the browser can draw it and the device is not weak. The weak-device
  part is asked again as P-31, because the cost it was answered on was wrong.
- **26B:** `full` keeps its colour fringes and its highlight, described as outside the approved look.
- **The words:** Mirage is an overlay option, and "Mirage option" is not a term. It was Claude's, used in
  this file, the record and the handoff since R-17. Earlier entries stay as written.
- **Open:** which overlay is called Mirage (P-29; R-20 confirmed Glimmer for the one built from Resin,
  and the words above read as if that one is Mirage), and whether a product has one setting or two
  (P-30). No name changes until P-29 is answered.
- **As few compromises as possible** is said of every platform. A platform draws the baseline, and where
  it cannot, the difference is listed with its size.

## 2026-12-13 — The five overlays keep their names, and are called overlays (R-61)

Meridian, in answer to P-29 to P-32 (core's `proposals/2026-12-13-materials-and-overlays-questions.md`),
verbatim:

> 29B but only refer to Mirage as the family name and when you need to describe the overlays call them overlays and not Mirage as it will confuse human members of our team. 30A. 31A. 32A

- **Names (29B):** Glimmer (the default), Reverie, Oasis, Aura and Sky stand, as R-20 confirmed them.
- **Words:** Mirage is the family's name only. The overlays are called overlays, in every document,
  caption, name and reply.
- **One setting (30A):** `overlay`, at any level; the nearest one wins.
- **Weak devices (31A):** the glass bends on them too, wherever the browser can draw it, except in
  `lite`. This replaces that part of 25A in R-60.
- **The stage 2 design is approved (32A).** Its plan is not, and nothing is built.

## 2026-12-14 — Stage 2 plan approved; code names and controls on Resin (R-62)

Meridian, in answer to P-33 to P-37 (core's `proposals/2026-12-13-materials-and-overlays-questions.md`),
verbatim:

> 33A, 34A, 35A, 36A, 37A

- **Plan approved (33A):** the stage 2 plan (`proposals/2026-12-13-materials-and-overlays-plan.md`) is
  approved, Task 3 included.
- **Code names (34A):** new names say `overlay` (Task 14 runs before Task 13), while old names stay
  working as deprecated aliases.
- **Controls on Resin (35A):** controls keep their glass when sitting on Resin (matching the Sketch
  baseline); one Resin panel still never sits on another.
- **Review (36A):** built in this session, with a separate review agent checking finished work before
  each pull request.
- **Merging (37A):** pull request 28 merges into `main` once checks pass, and stage 2's pull requests
  merge the same way once checks pass.

**Task 1 confirmation (2026-12-14):** Meridian confirmed the 10 exported `Overlay / <name> / accessible / Prism / <Mode>` boards and retired MF-1 (`baseline/proposals/overlays-without-blur`, including its companion page `artifact/index.html`) verbatim:

> 1. Yes. 2. Yes

## 2026-12-17 — Ring thickness, and the loading ring's gap (R-63)

Building the feedback components for core found two places where the board and the record's numbers
disagreed. Both were put to Meridian on core's PR #45 (F-1 and F-2, with F-3 about another pull
request's generated files). Meridian answered, verbatim:

> F-1A, F-2A, F-3A

- **F-1 A.** A progress ring is 6pt thick, the half ring and the gauge included. The board already
  drew 6, marked as layout; core's `progress.ringStroke` was 8, from 3.2.2, and follows.
- **F-2 A.** A loading ring stands 16pt from its label everywhere. This replaces the 9pt gap of R-6
  and the 25pt slot of R-7: the slot is 32pt. The tracks and their lengths are R-7's, unchanged.
  The board had drawn 16 since R-46 (10A) doubled the comfortable gaps; the record's own number
  had stayed at 9.

## 2026-12-17 — The boards are a reference while core is realigned (R-64)

Meridian, verbatim, after asking why the documents kept being redrawn during the component model:

> How exactly would your code changes alter the boards? They're fully built Sketch documents that are accessed by you to check the code you're writing for core, but are not themselves the code in core. Especially considering that core is being updated and realigned to strictly support the baseline, there should be no need to touch the boards nor the code that generates them (unless and only unless we need to alter the baseline itself). This is a standard we established much earlier (we had a feeling when you kept giving us open questions about whether certain details and aspects in core should be updated to support the new values in the baseline, when that was not just a prequisite of the realignment in the first place) and should be in the project memory and agent requirements already, please comprehensively audit yourself and your memory to ensure this mistake isn't made again.

**R-64.** While core is realigned to the baseline, the ten documents, the builder and the record
that draws them are read, never changed: no edits to `build.js`, `seed.json` or
`refinements.json`, no rebuilds. They change only when Meridian changes the baseline itself.
Where core differs from the baseline, core follows it without asking. This restates the rule of
the realignment plan (13 December 2026), which the component model's design had asked to depart
from (its question 1A).


## 2026-12-18 — Icons are drawn 1.5 times larger (R-65)

During the navigation pass of the component model, Meridian changed the baseline itself, verbatim:

> We do however think the icons should be 1.5x-2x larger than what's shown in the baseline for readability purposes. Update the baseline to reflect this, then core. Decide yourself what the enlargement factor should be between 1.5-2x.

**R-65.** Every glyph is drawn at 1.5 times its old size, about the centre of the box it was drawn
in, so the layout around it stands. Strokes stay 2pt. A control's own mark, such as a checkbox's
check, is not an icon and keeps its box. The record holds the factor as `icon.scale`.

The factor was Claude's call within Meridian's range. Beside 16pt text the old glyphs were 8 to
12pt across, under the text's cap height. At 1.5x a 20pt box holds a 12 to 18pt glyph, which reads
easily and still leaves room inside a 44pt target. At 2x the plus in a 44pt icon button would fill
60% of it, and the tree's chevron would crowd its 36pt row.

In the same message Meridian asked for Prismata's own icons, which an earlier agent drew and which
are largely incomplete, to be updated and expanded as every other part of Prismata has been. That
work starts in Sketch and comes to Meridian before any plan.

**R-66: R-65 and the spacing floors (18 December 2026).** At 1.5x about the centre, glyphs crossed the
spacing floors (R-46, 10A) in 40 places across 27 components. Put to Meridian as question 1 on
core's PR #47 (A: grow the layouts; B: measure the floors to a glyph's box; C: draw each glyph as
large as the floors allow). Meridian answered, verbatim:

> Keep 1.5x and grow the layouts so the floors hold

**R-66.** The factor stays 1.5, and every floor holds. Where a glyph would cross one, the layout makes room:
an icon-only control whose glyph would cross the edge floor grows to 50pt, a symbol well or small
badge grows by 4pt, and a glyph's gap and inset are measured from its new extent.

**R-67: controls that hold a glyph (19 December 2026).** After R-66's first pass the check still
failed in 59 places, most of them one case: at 1.5x a glyph's frame is 16 to 24pt across, and a
44pt control keeps the 16pt floor above and below a glyph only up to 12pt. Put to Meridian as
question 2 on core's PR #47 (A: controls keep 44pt and the floor inside a control is measured to
the glyph's box; B: every control 56pt; C: each control 48 to 56pt; D: about 1.2x inside
controls). Meridian answered, verbatim:

> 2A

**R-67.** Controls keep 44pt. Inside a control (a Shell no taller than `control.height`, 48pt), a
glyph's edge and corner floors are measured to its box: what is drawn, divided by `icon.scale`
about its centre. That is the extent it had before R-65, so a glyph may reach a quarter of its box
past it. Its gap to a label is still measured from what is drawn. Outside a control nothing changes
from R-66: symbol wells, fields, bars, gaps and the surfaces around them grow until the floors hold.
The controls R-66 grew to 50pt return to 44. The record keeps `icon.control` at 44 and adds
`icon.inControl: "box"`, which `tools/audit-spacing.mjs` reads, and `icon.field` (50pt): the well of a
field whose glyph would cross the floor at 44, which is the search, date and date-time fields.

## 2026-12-19 — Prismata's own icons: Meridian's answers to IC-1

The icons proposal (IC-1, pass 7, in `baseline/proposals/icons/`) put ten questions to Meridian in
`questions/2026-12-18-icons-questions.md`, with A recommended for each. Meridian answered, verbatim:

> All recommended

That is A for IC-1.1 to IC-1.10, as each was worded in the batch:

- **IC-1.1 A.** The baseline's eighteen glyphs are redrawn on the new construction (a 24pt grid,
  2pt strokes), in the same box and about the same centre. The stand-ins on the navigation boards
  become the icons their labels name.
- **IC-1.2 A.** An icon fills its box edge to edge and never reaches past it. The circle keyline's
  outer edge meets the box, and open strokes span 22 of 24.
- **IC-1.3 A.** The in-house set covers every glyph Prismata's catalogue draws: the 117 in the
  proposal. Lucide stays for application content.
- **IC-1.4 A.** Lucide stays in core as the extended set. Where an in-house icon covers the same
  meaning, the Lucide file leaves the set: the 40 that share a name with ours, and at least 14
  more that draw the same thing under another name. Lucide icons are never drawn into the boards.
- **IC-1.5 A.** Lucide takes the 2pt stroke and is drawn 24/22 (1.09x) about its centre, so its
  closed shapes meet our keylines.
- **IC-1.6 A.** An icon is crisp ink in its label's colour. The surface under it bends with its
  state; the icon does not.
- **IC-1.7 A.** One drawing per icon, plus a drawing of its own for a 16pt box where detail closes
  up: `attention`, `copy`, `trash`, `document` and `calendar`.
- **IC-1.8 A.** `prismata` is redrawn on the grid, keeping its shape, for use at icon size. The
  brand mark proper stays a separate asset.
- **IC-1.9 A.** Every name that exists today stays. New icons take new names (`attention`,
  `check-circle`, `close-circle`, `info-circle`, `help`).
- **IC-1.10 A.** `eye-off` stays the slashed eye, its strokes cut 2pt clear of the slash.

These answers cover the decisions in the batch, not a plan; the plan comes to Meridian next.

Measured against R-65: R-65 asked for icons "1.5x-2x larger than what's shown in the baseline", and
R-66 kept 1.5x. Under IC-1.1 A and IC-1.2 A, the glyphs that reach past their box today come back
inside it. Comparing drawn geometry (the stroke stays 2pt) with each glyph before R-65, the eye and
`eye-off` end at about 1.09x, `copy` 1.16x, `calendar` 1.23x and `search` 1.32x. The others land
between 1.39x and 1.52x, except `alert` and `info`, which pass 2x. The batch showed these sizes as IC-1.1's table
and offered R-65's reach as IC-1.2 C. The plan puts this to Meridian as its own question before
anything is built.

**The plan, and the five icons (IC-2).** The plan (`plan/2026-12-19-icons-plan.md`) asked two
questions: IC-2.1, whether `eye`, `eye-off`, `copy`, `calendar` and `search` keep R-65's size
(A) or come inside their box as IC-1.2 A answered (B); and IC-2.2, approval of the plan as
written. Meridian answered, verbatim:

> 1A 2A

- **IC-2.1 A.** Those five are drawn on the new construction, then enlarged about the centre to
  today's extent, so they reach past their box as R-65 built them (IC-1.2 C for these five only).
  The other 112 stay inside their box.
- **IC-2.2 A.** The plan is approved as written, with its Lucide list and Claude's calls.

**The proposal retires (plan step 6), 20 December 2026.** Meridian merged #48:

> merge #48

Every IC-1 and IC-2 answer is built there. The 117 drawings and their construction are
`record/icons.json`, written by `tools/icons/render.mjs`. The builder draws them with `drawIcon`,
`tools/check-icons.mjs` checks them in the ten documents (`tools/plant-icons.mjs` plants five
faults), and core's sprite and `assets/icons/` are written from the same record. The rest of the
folder served only the proposal: `hosts.mjs` and `check-placement.mjs` placed the new icons in
copies of 04, 05 and 09 for its own document, and `artifact/` made its companion page. Meridian's
words were already in this file, and its questions and plan are in `questions/` and `plan/`. The
folder went to the Trash as `prismata-proposal-icons-IC1-2026-12-20`. Nothing in the record's
values, the builder or the ten documents changed for this. Asked whether to delete the companion
page (recommended), Meridian answered:

> Delete the page but replace it with a proper addition to the docs and the design system website

What the page showed that the docs lacked goes to core's icon chapter (`docs/icons.md`, with its
gallery, `assets/icons.js`) and to the website's Icons page, drawn live from the sprite and
`record/icons.json`; no board export goes into core or the site (c30ty). Core's half is #51 and the
website's is prismata-preview #18. The page was deleted on 20 December 2026, once both were open.
IC-1's status in `refinements.json` stays "ruled": that
status is copied into `seed.json`, which the build stamps hash, so editing it would mark all ten
documents stale with no value changed.

## 2026-12-22 — The sizing contract

Meridian, after a preview's volume sliders shrank to their thumbs:

> There were issues with the resizeability of core's slider (in this case volume slider) component in a preview given to us by a separate agent that makes us question the true responsiveness and resizeability of elements & components in core. If this is a component library-only issue let us know but is responsiveness and resizeability intimately involved in Prismata, or do component libraries have to account for much of it on the fly? Because the latter simply will not do.

The preview's grid was its own (a 120pt label, the track, a 48pt reading; it loads nothing from
core). But core's model gave each component only a layout direction, so every library had to work
out its own sizing. Asked how to proceed, Meridian chose "Design it Sketch-first (Recommended)".
The proposal (`proposals/sizing`) draws the contract by the builder read unchanged: each component
given room, at its minimum and below it, the volume mixer at three widths, the contract's numbers,
and the calendar at 320pt. Meridian's answers on the question cards:

- The calendar at 320pt: "B: days shrink inside the edge". A calendar's day may be narrower than
  the 44pt target, down to a seventh of the column. Claude had recommended A, the days running to
  the screen's edge.
- The contract: "Approve as drawn (Recommended)". Six kinds, nine rules below a minimum, every
  component given a kind, and the six new numbers: progress 96, card 240/216, reading 680,
  popover 320, toast 420, bubble 0.8 of the thread.
- The build plan: "Go ahead (Recommended)".

The contract is `record/sizing.json`, and each component's own sizing is in `record/components/`,
both written by `tools/build-sizing.mjs`. The record that draws the boards (`seed.json`,
`refinements.json`), the builder and the ten documents did not change, and nothing was rebuilt.

## Native, television, sound and haptic additions (R-68 to R-75), 22 December 2026

Drawn for Prismata Rust's plan entry U-8, on Meridian's words of 21 December: "The agent designs and
draws them as part of the realignment step, or has the core session draw them." They are new documents
in `Prismata Native/`, with their values in `record/native.json`. The ten documents, `build.js`,
`seed.json` and `refinements.json` did not change (R-64).

| # | Ruled |
|---|---|
| R-68 | The 29 native entries and 16 blocks, as drawn |
| R-69 | `select` opens the system's picker up to 7 plain options, Prismata's own from 8 or for anything richer, with a search past 12 |
| R-70 | Room distance is one factor of two on a 1080-line television; focus is the ring, a rise of 8 and the hover swell, with no enlargement |
| R-71 | The 11 native motion recipes |
| R-72 | The four motion tiers and the device profiles |
| R-73 | The main sound library: soft, performed actions, its travel noise at 75% |
| R-74 | Every volume configurable, a second gentle library, and optional access on every platform. The gentle library is approved |
| R-75 | Haptics for every platform that supports them, comprehensively drawn, with range, depth and variety, landing with the sound and the animation |

### 22 December 2026, first pass

1. **Native** (29 entries, 16 blocks, 11 recipes: do they go into the baseline?):

   > Approve as drawn (Recommended)

2. **Select** (when does it open the operating system's own picker?):

   > Up to 7 plain options (Recommended)

   The option read: "8 to 12, or anything with icons, notes or groups, opens Prismata's own. Past 12 it
   opens full height with a search."

3. **Television** (every size doubles; the ring, a rise of 8 and the hover swell, no enlargement):

   > Approve as drawn (Recommended)

4. **Sound** (15 cues, one voice per material; how should they go forward?):

   > Entirely redo the sounds to imitate the real sounds emitted by our materials in real life

   What changed in response: the voices, the five-note scale and every note are gone. See the second
   pass below. The haptic patterns were in the same question and were not mentioned; they stay unruled.

### 22 December 2026, second pass on sound

Read as: each cue is a real thing being done to a real piece of the material. Resin is a cast tile,
Stone a pebble, Frost a glass pane under rime, Haze mist, Plastic a moulded shell and its lid. The
sounds are computed from each material's stiffness, density and loss, the piece's size and the
length of the touch. Frost has two readings, frozen or frosted glass; the rimed pane is both.

Meridian on the second pass, 22 December 2026:

> Your proposed sounds have the right idea, but need to be softer and MUST communicate in an auditory manner the intent of any given action to the user as if it was an action they were performing in real life (research Foley Sounds in movies to get a better understanding of how one sound can trick the brain into hearing another, and how sound can trick the brain into perceiving an experience)

### 22 December 2026, third pass on sound (drawn, waiting for Meridian to hear it)

What the research said, and what each finding changed:

- Listeners identify the action in a sound quickly and accurately, and its material poorly
  ([Lemaitre and Heller, 2012](https://kilthub.cmu.edu/articles/journal_contribution/Auditory_perception_of_material_is_fragile_while_action_is_strikingly_robust_/6613628)).
  The second pass was mostly single clicks, which say only that something was hit. Every cue is now an
  action with an order: touch, travel, contact, settle.
- A bounce and a break are told apart by their pattern in time, largely whatever the object is made of
  (Warren and Verbrugge, 1984). So on ends on a catch, off begins with one letting go, and a refusal
  is a pull that stops short.
- Foley artists [build a drawer in passes](https://aeliavision.com/foley-guide/) (hand, pull, runners,
  stop, close) and choose a prop for its attack, weight, texture and decay, whatever it is: cornstarch
  in a leather pouch [is snow](https://en.wikipedia.org/wiki/Foley_(filmmaking)). The props are now a
  felted key, a worn dial, a box, a drawer and a table under them all.
- Sound that lands with an action [welds to it](https://filmsound.org/chion/sync.htm) (Chion's
  synchresis), and it changes what a hand feels; late sound weakens that
  ([Guest and others, 2002](https://link.springer.com/article/10.1007/s00221-002-1164-z)). So a press and
  its release are separate cues played at those moments, and a drag sounds for as long as the finger moves.

Softer, in numbers: every cue takes at least 3ms to swell, under 2% of
any cue's energy is above 4 kHz, the peak is 7 dB lower, and the loudness target is 6 lower.

Meridian on the third pass, 22 December 2026:

> Make the wind-like sounds for dragging and transition states about 25% quieter without affecting any of the other sounds (exclude the "Pick it up and put it down" and "A sheet" examples from this entirely) and then it's perfect.

What changed: the travel noise in `select`, `toggle-on`, `toggle-off`, `detent`, `limit`, `focus`,
`arrive`, `success` and `danger`, and the sound a slider or a swiped row makes under a moving finger,
are at 75% of their level (2.5 dB lower). Their contacts are untouched. `lift`, `drop`, `present`,
`dismiss`, the carried item's and the sheet's own dragging sounds, and the seat a sheet makes when it is
let go, are the same to the sample. So are `tap` and `release`, which are a finger's touch, not travel.

Meridian on the motion, the same day:

> Side note, we fully approve of your proposed animations, so you can consider the entire Motion section ruled and approved

This confirms the first pass's answer for the 11 recipes, now seen moving on the page's Motion section.

### 22 December 2026, haptics, devices and core

Three question cards. Meridian's answers:

1. **Haptics** (the system's own pattern first, Prismata's pulse where there is none; approve?):

   > Haptics for all the platforms that support them, comprehensively drawn

2. **Motion by device** (the tiers and device profiles board):

   > Approve as drawn (Recommended)

3. **Core** (put the approved additions into the baseline's record and open a pull request to core?):

   > Yes, open it (Recommended)

### 22 December 2026, the sound libraries

Meridian, after the travel noise was turned down:

> The proposed sound library is perfect, make it's overall volume and the volume of all of it's elements configurable, make a second sound library of much softer, gentler sounds that are quieter and more pleasant to the ear for people with misophonia or people who are uneased by the realism of our main sound library, then and only then you can consider the sound requirements to be complete. Also make sure all platforms have optional access to Prismata's sound libraries

### 22 December 2026, the gentle library, and picking up

Meridian, on #95:

> For drag-and-drop on the Main sound library, we would prefer the "picking up" sound to sound less like the releasing of suction and more like the lifting of an object (try to be easy with the wind-like sounds though). Gentle library is approved, make a preview page for haptics and then once approved, merge #95

What changed: `lift` was a run of small slips, which is what suction sounds like. It is now fingers
closing on the thing, its weight coming off the table, and the last corner leaving, with a travel so
faint it only fills the gap. Its haptic is the same action. No other cue changed.

### 22 December 2026, the haptics felt on a phone

Meridian, after trying the first patterns on a Pixel 6 Pro in Chrome:

> The haptics need more range, depth and variety to them, try to apply the same philosophy to haptics that you applied to the main sound library, but make the haptics much more pronounced and distinct where they need to be, and also much more gentle (yet also distinct) where they need to be.

What they felt was Chrome's version, which can only switch a motor on and off, and patterns that were too
much alike. Every pattern is redrawn in the sound library's passes: contact, weight, travel and texture. The
strongest is about ten times the gentlest, and `data.mjs` fails if two cues feel alike. A swiped row and a sheet
gain a faint slip under the moving finger. Prismata's own pattern now plays before the system's named one,
because the named ones are what made different moments feel the same; it is sent as touch feedback, so the
person's setting still rules it.

### 22 December 2026, touch, sound and motion as one

Meridian, on the redrawn haptics at full strength:

> We love this version of the haptics, please refine them some more so they feel fully integrated with the sounds and animations (same thing goes if the sounds and animations need any refinements to feel integrated, theres an agent working on core that you can message) and then they're approved

What was apart: an animation arrives later than its sound said it had. The switch's thumb gets there at about
200ms and its catch played at 110; a sheet comes to rest at about 700 and its rest played at 330. No approved
sound, pattern or animation is changed. Seven cues gain `lands`: when the animation runs, the contact waits for
it, and what leads up to it stretches and quietens so there is no more travel than before. Where motion is
reduced nothing moves, so the cue plays as written. The gentle library has no contacts, so it does not wait.

Meridian, on the preview page's segmented control, which had been given a flat pill sliding behind its buttons:

> Please undo whatever you've done in the "Choose" example as it is greatly disturbing Prismata's neumorphic effects

It is back as it was: the choices raised, the chosen one dipped. That was the preview page only; core's
`selection-travel` did not change.

## 2026-12-22 — Growing and shrinking

Meridian, by way of the Prismata Rust session, on the button's loading growth that core's model
did not carry:

> The loading and success buttons (as well as elements and components like it that need to be resized to fit elements and sub-elements that aren't always visibly present within the element and/or component) are supposed to grow and shrink to accommodate their appearing and disappearing sub-elements. This is drawn in the baseline, should be included in core, and appears to be missing entirely from the component library. We are deeply, deeply concerned. Please remedy this immediately (contact your sister sessions with this top-priority task), make sure something like it doesn't happen again, and ensure that every effect like this is drawn in the baseline and included in core, so that there isn't another downstream disaster like this again.

Core modelled the drawn growth and added a guard (prismata#98). The proposal
(`proposals/growth`) drew the other 85 states as eight patterns, each entering and leaving.
Meridian's answers on the question cards:

- The patterns and the assignment: "Approve as drawn (Recommended)".
- The success tick: "16pt in the ring's slot (Recommended)".

Each state is now its component's `grows` in `record/components`, naming its pattern, and
`record/growth.json` holds the patterns. The 17 recipes that move without changing their material
stay listed for their own proposal. The bends drawn for them on the Prismata Rust preview were
rejected (x14gb, c70c0) and withdrawn. The record that draws the boards, the builder and the ten
documents did not change.

**The sizing and growth proposals retire, 22 December 2026.** Both are built: the sizing contract is
`record/sizing.json` and each component's `sizing`, written by `tools/build-sizing.mjs`, with
`prismata.css` following it; growth is each component's `grows` and the patterns in
`record/growth.json`. Their companion pages' content is in core's components chapter (Sizing;
Growing and shrinking), generated from the record. Meridian, asked whether to retire both and delete
the pages:

> Retire both and delete the pages (Recommended)

The folders went to the Trash as `prismata-proposal-sizing-approved-2026-12-22` and
`prismata-proposal-growth-approved-2026-12-22`, and both pages were deleted. The record that draws
the ten documents, the builder and the documents did not change.

## 2026-12-22 — The select cue

Meridian, on the Prismata Rust preview: "this out of place sliding sound that does not accommodate the
motion of one button becoming unpressed so that another button could become pressed". 5.4.0 shipped
with it as a known issue ("Release now, fix select in 5.4.1 (Recommended)"). On a listening page,
Meridian heard the Rust session's "up, down, seat" take and today's beside each other:

> Both sound like the same sound done three times

A third take was drawn from the library's own sounds: `release`, the last key coming up, then 90ms
later `tap`, this key going down and seating. Asked whether it reads as one button coming up while the
next goes down: "Yes, use two keys". It is `baseline/native/tools/data.mjs`'s select cue and haptic,
drawn on the Sound and haptics board, and core's recordings are the takes Meridian heard, byte for byte.

## 2026-12-23 — Keyboard, floating parts, text growth and the compact frame

Four questions the library sessions raised, put to Meridian as one batch.

**The compact frame.** The Data display board draws Kbd, Badge and Delta badge with a Resin shell; the
ruling of 16 December gives static compact elements a Frost frame (d18ay). Asked which holds:

> Frost, redraw it (Recommended)

Drawn and approved the same day, with two more badges: see the next entry.

**Keyboard behaviour** of the composite components that the WAI-ARIA patterns leave open, listed one by one
for every web library:

> Adopt all as listed (Recommended)

They are `record/behaviour.json`, and each component's `keyboard` in core's model.

**Text growth.** Whether text stops growing at a cap for each role, when a person sets the largest
accessibility size:

> Cap large roles at 2x (Recommended)

As asked: body, label and caption grow as far as the person sets; display, title and heading stop at twice
their size. Subheading was not named. Still to draw, as a proposal.

**A floating part whose trigger scrolls away:**

> Follows, then closes (Recommended)

It stays attached while any of the trigger is visible, and closes once the trigger has fully left the
view (`record/behaviour.json`, `floating`).

## 2026-12-23 — Frost badges, spacing corrections and the exclamation mark

**The badges and the key cap in Frost.** Shown Badge and the keyboard key, today and redrawn:

> Approve as drawn (Recommended)

Asked whether the Status and Discount badges, static and compact too, should follow:

> Yes, both in Frost (Recommended)

Only the frame changes. The Haze fill, the size and the text stay.

**Five places that broke the spacing floors** (c13ad), found by the design-system extraction session and
measured in the documents: the digital clock's and year picker's cells, the compare table's difference
dots, the command bar's gaps, and the checkout steps' labels.

> Correct all five (Recommended)

The builder guessed a text's width from its letters; it now measures it (`textW`). The inputs boards'
columns are 412 wide, for the digital clock at 392 and 20 between.

**The discount badge** had about 6 on each side of its text, where a small control's floor is 16.

> Yes, 16 each side (Recommended)

The count badge keeps its drawing.

**The exclamation mark.** On seeing the badges:

> We love it, but is there a reason why the exclamation mark icon is half-clipped?

It was not clipped. It was drawn at 8 beside signs of 12, and an icon's stroke is 2 at every size while its
dot scales, so the dot was 1 wide against a line of 2. It is drawn at 12 now, and `icons.json` gives
`alert` a drawing for 16 and under whose dot is 2.25 units in radius.

> Approve all of it (Recommended)

The mark also changed in eleven places Meridian had not seen when approving (avatar, indicator, timeline,
authored bubble, stock indicator, checkout steps, the settings and editor blocks). Shown them the next day:
"Yes, all of them (Recommended)".

Eleven other icons have the same thin dot at small sizes, more mildly. Asked whether to give each a
small drawing: "Yes, draw them for me to see (Recommended)". That is a proposal of its own.

**The badge's fill.** As first drawn and approved, a badge's Haze was flat and sat 2 inside its Frost frame. R-9
asks for raised Haze on a Frost frame, and the nest floor is 8. Claude loosened both checks to pass it, without
asking. Asked the next day how a badge should be drawn:

> Raise the fill, keep 2pt

Shown the flat and the raised fill side by side, in both modes: "Approve as drawn (Recommended)". The fill is
raised Haze now, with the record's shading unchanged, so R-9 holds with no exemption. The 2pt inset is the one named exception to the nest
floor, for a badge pill of 36 or less (`tools/audit-spacing.mjs`, `BADGE_COMPS`).

**Where the board pictures live.** At 748 MB on GitHub (415 of it board pictures), asked again as P-3 A said:

> Pictures move to releases (Recommended)

The 308 board pictures are no longer in git. `record/boards-release.json` names the release whose
`prismata-boards.zip` holds them, `tools/boards-archive.mjs fetch` brings them and checks each against its
manifest, and the manifests and the 34 conformance pictures stay in git. History is not rewritten.

## 25 December 2026: the copy confirmation, the app bar and masonry

Angular (X-61) and SwiftUI (X-20, X-22) needed three things the baseline draws at both ends and gives no
time or movement for. Asked as one batch of cards.

**How long "Copied" stays.**

> 2 seconds (Recommended)

Counted from when the confirmation has settled, as the card said. It is `hold: 2000` on the `copied`
growth of the copy button and the code block.

**How the label changes from "Copy" to "Copied" and back.**

> Changes with the tick (Recommended)

The word changes at once as the tick arrives and the button eases to the new width. No cross-fade. It is
`label: "at-once"` on the same growth. The code block's Copy was recorded as opening a slot on the leading
side; the board draws its tick in the icon's place, as on the copy button, so it is `replaces` now.

**How the app bar gets from 72 to 56.**

> It follows the scroll (Recommended)

The card: "The bar shrinks in step with the finger or wheel over the first 16pt of scrolling, with no timing
of its own". It is `follows` on the app bar (`record/behaviour.json`), with the distance taken from the two
drawn heights. The question named the title stepping down a size and the option did not, so it was asked:

> Yes, in step with the bar (Recommended)

**How masonry tiles reach their new places.**

> They slide, as reordering does (Recommended)

Masonry lists the `reorder` recipe.

## 2026-12-26 — Spacing by relationship, room, and text growth

The responsiveness and spacing proposal (`proposals/responsiveness`, four boards in both modes and both
densities) was put to Meridian on cards, with its page.

**The five steps and the three rooms.** Bound 4 to 8, item 16, group 24, section 32, region 48 (compact
half); rooms from 320, 624 and 976, measured on the container:

> Approve as drawn (Recommended)

**What spacing does when text grows.** S-11 says the floors grow with enlarged text; board 4 drew that
beside spacing that stays:

> Floors and steps stay (Recommended)

This changes S-11. The floors and the new steps stay as they are when a person enlarges text; a component
takes its narrower arrangement sooner and grows taller. The record's S-11 wording is changed when the
approved proposal is built into the baseline, not before.

**The pin input, 304 wide in a 272 column.**

> Boxes shrink to fit (Recommended)

Each box narrows so six fit the column, under the 44pt target as a calendar day may. The card said it is
drawn for Meridian to see before it goes into the record.

*Correction, the same day.* The card was wrong on three points, found while drawing it. The sizing contract
does carry a minimum for the pin input (`min.pin`, 268: six 38pt cells, 8 apart). The 304 was the
design-system site's rendering, measured in the diagnosis, and no board draws it: the board draws four
digits, 320 across at comfortable density and 232 at compact. And six digits fit 272 by narrowing only at
compact density; at comfortable each well would be 8pt wide. Four digits fit by narrowing at both. The
answer above stands for what it can cover. Six digits at comfortable density are drawn two ways on board 4
and put to Meridian again.

**Wrap, scroll and collapse, which the retired sizing proposal drew and the baseline's boards do not.**

> Yes, add a fifth board (Recommended)

Drawn at three widths with the new steps marked, and shown to Meridian before it counts.

**Board 4, drawn as asked: wrap, collapse, scroll and the four-digit pin input narrowing.** The card named its
one change from the 22 December drawings, chips 16 apart (8 compact) where they were 12:

> Approve as drawn (Recommended)

**Six digits at comfortable density, which narrowing alone cannot fit in 272.** The card carried the
correction above and offered the two drawings on the board's last row:

> One row, compact rim and gap (Recommended)

The boxes narrow to 38 and take the compact rim and the 8 gap, as `min.pin` (268) already counts them. The
code stays on one line.

**The plan to build it** (`proposals/responsiveness/PLAN.md`: stage 1 the baseline, stage 2 core and 5.12.0):

> Go ahead with both stages (Recommended)

### Built into the baseline, and the proposal retired (26 December, RS-1)

The approved proposal is in the baseline, and its folder is gone.

- **The record.** `refinements.json` RS-1 carries the five steps and the three rooms as approved, and S-11's
  new wording: "Each density has its own floors: comfortable (the default) these, compact half of them. They
  hold at every size of a component. When text is enlarged the floors and the steps stay as they are, and a
  component grows taller." `tools/build-spacing.mjs` writes the numbers to `record/spacing.json`, each room
  with the sum that makes it, and the build stamps hash that file.
- **The boards.** `02 Guides` has five new pages after the Spacing Guide: Spacing by relationship, Room,
  Arrangements, More arrangements and When text grows, each in both densities and both modes. The other
  nine documents were rebuilt and compared with their committed builds, value for value.
- **The check.** `tools/check-steps.mjs` runs inside `tools/check.mjs`. On every one of the twenty boards it
  reads each measure mark, compares its length with what its label says and with the record's step or
  floor for that density, makes sure each end lies on the edge of a part of its own specimen, and measures
  the floors. `tools/plant-steps.mjs` plants eleven faults and the check names each.
- **Where the proposal's files went.** The diagnosis, its table, its evidence and the research notes are in
  `handoff/responsiveness/`. The plan is `plan/2026-12-26-responsiveness-plan.md`. The questions are
  `questions/2026-12-26-responsiveness-questions.md`. The proposal's own builder was ported into `build.js`
  with its unchosen options left out (the pin input's two rows). Its measuring tools are replaced by the
  check above. The folder went to the Trash as "responsiveness (proposal, ruled RS-1 26 Dec 2026, built
  into 02 Guides)".

One thing the plan asked for is carried differently. The plan said each of the 38 components that stack
would name the step between its stacked parts. The boards draw three cases (actions under a title, a group
step; stacked buttons, an item step; a cart row's total under its detail, a bound step), and the sizing
contract does not say which parts of each component stack. So the cart row names `bound`, the button group
names `item`, and the other 36 name `relationship`: the step of the parts that stack, by those three cases.
No step was chosen for a component the boards do not draw.

## 2026-12-27 — Four answers after 5.12.0

Asked by question card once 5.12.0 was released. Each is Meridian's choice, word for word.

- **The proposal's companion page.** Asked whether to delete the Artifact "Prismata: responsiveness and
  spacing proposal": "Delete it (Recommended)". Deleted the same day.
- **The copy button's error.** Asked how long "Couldn't copy" stays, the baseline giving no time for it:
  "The same 2 seconds (Recommended)".
- **The candlestick.** The board fills rising and falling candles alike, green and red, and the catalogue
  says never red and green alone: "Rising hollow, falling filled (Recommended)". Green and red stay; a
  rising candle is an outline. It is drawn in Sketch for approval before core takes it.
- **A floating part and the window's edge.** Asked how near the window's edge a menu, popover, tooltip,
  dialog or sheet may come: "16pt, compact 8 (Recommended)". The same number as S-6.

None of the three is built yet. Each goes into the baseline first, then core.

## 2026-12-27 — Rust takes core from cargo

Prismata Rust reported values missing from the npm token files. Meridian, the same day:

> "Rust should not be consuming tokens from npm's core package, it should be consuming tokens from cargo's core package (the core values drawn for Rust, from the baseline)."

Core published no cargo package. Prismata Rust downloaded `@prismata/core` from npm at a pinned version and
generated its `prismata-core` crate from that, and core's own contract (§1) named the npm token file as the
source. Asked by question card:

- **Which crate is cargo's core package.** "Move prismata-core into core (Recommended)": the crate moves to
  `packages/cargo/`, with the resolver and arithmetic, and Prismata Rust depends on it.
- **How it reaches a Rust library.** "crates.io through CI (Recommended)". Meridian sets up crates.io
  Trusted Publishing once; until then the crate is taken from this repository at a release's tag.
- **Kotlin.** Asked whether core gets a Kotlin package of its own too, so that only web libraries read npm:
  "Yes, after cargo (Recommended)".
- **The plan** (build from the record, a gate against the record, the contract rewritten, release, then
  Rust switches and drops its npm download): "Go ahead (Recommended)".
- **The crate's licence.** Asked which licence `prismata-core` carries on crates.io, Prismata Rust having
  declared MIT OR Apache-2.0 and the npm package naming no open licence: "MIT OR Apache-2.0 (Recommended)".

## 2026-12-27 — The three answers, drawn

The copy error's time, the hollow rising candle and the window-edge floor were built into the baseline and
shown to Meridian as pictures (the candlestick row in light and dark, and the Spacing Guide's floors board).
Asked by question card:

- **The candlestick as redrawn** (rising candles as green outlines, falling ones filled red, the wick
  stopping at the body): "Approve as drawn (Recommended)".
- **Sheets and S-14.** A sheet is attached to an edge and cannot keep 16pt from it; S-14 says a sheet keeps
  the distance from the edges it is not attached to: "Yes, sheets keep the other edges (Recommended)".

What was built. Refinement RS-2 adds S-14 to the Spacing Guide: "A part that floats over the page (a menu,
a popover, a tooltip, a dialog) keeps 16pt from the window’s edge, compact 8, as S-6. A sheet keeps it from
the edges it is not attached to." The floors board grew by 36pt for the line. The builder draws a rising
candle as an outline of 1.5pt inside its 16pt body, with its wick in two pieces. The copy button's error
holds for 2000 in the component model; no board draws a time. `02 Guides` differs in 238 values and
`08 Charts` in 27208; the other eight documents are the same and keep their committed builds.

## 2026-12-27 — The crate's licence, with Manrope in it

Core's crate was about to carry the Manrope file, which is under the SIL Open Font License, while the
crate's licence was ruled "MIT OR Apache-2.0" the same day. Asked by question card how the crate should
declare the font's licence: "Add OFL-1.1 for the font (Recommended)".

`prismata-core`'s licence is `(MIT OR Apache-2.0) AND OFL-1.1` from 5.15.0. Its code stays MIT or
Apache-2.0; the font's licence text travels with the file.

## 2026-12-27 — The crate's licence, with the icons in it

Core's crate was about to carry the icon set, most of it drawn from Lucide under the ISC licence. Asked by
question card whether the crate should name Lucide's licence as it names the font's: "Add ISC for the icons
(Recommended)".

`prismata-core`'s licence is `(MIT OR Apache-2.0) AND OFL-1.1 AND ISC` from 5.16.0. Lucide's licence text
travels in the crate, and each icon says whether it is Lucide's.

## 2026-12-27 — Core's Kotlin package: its group id and when it is published

Asked by question card before the package was built.

- **The Maven group id** for core's Kotlin package and Prismata Compose, which the Compose plan (PD-1)
  left for Meridian: "io.github.boomerbowser (Recommended)". The artifacts are
  `io.github.boomerbowser:prismata-core` and `io.github.boomerbowser:prismata-compose`.
- **When it is published**, since Prismata Compose has no code yet and Maven Central needs an account,
  a verified group id, a signing key and a token: "Build it now, publish later (Recommended)".

The package is in `packages/kotlin/` from 5.17.0, built and tested by core's gate and not published.

## 2026-12-28 — Eight answers: hover, a pressed entry, where a library runs, the system's services, contrast, masonry, Manrope, the pin input

Asked by question card, in two batches. Each question is given as asked, then the answer.

- **Hover on 59 components.** "The baseline draws a hover state for 17 components (buttons, chip, slider,
  tabs, navigation link and others). 59 more that are pressed or chosen have none: select, checkbox, radio,
  switch, the date pickers, file input, breadcrumbs, menubar and others. So a pointer changes nothing on
  them in any library. What should a resting pointer do on those 59?": "Draw them for me to see
  (Recommended)". Core draws hover in Sketch family by family, in the baseline's convex face, and nothing is
  built until Meridian approves the drawings.
- **A pressed navigation entry.** "A navigation link, a rail entry and a dock destination go from hover
  straight to current, with nothing drawn while the finger or pointer is down. Prismata React asked for a
  pressed look on them. Should they get one?": "Draw it for me to see (Recommended)". Drawn in the same
  pass as hover.
- **Where a library runs.** "Should core's library list say where each library runs, so every site reads one
  source?": "Yes, from each ruled design (Recommended)". `tokens/libraries.json` gains the systems each
  library was ruled to support, taken from that library's approved design.
- **The system's services.** "Prismata Rust proposed that native libraries use the system's own file panel,
  photo picker, share sheet and print dialog in place of Prismata-drawn ones, and the Mac's menu bar for a
  menubar. Where a system has none, the trigger says so or falls back (share falls back to copy) … Rule the
  services as proposed?": "Rule them as proposed (Recommended)". They go into the platform registers.
- **Labels under 4.5:1.** "White labels on hovered primary and secondary buttons measure just under the
  4.5:1 that text needs, in some light palettes: the secondary button in 7 of 16 themes (worst 4.39), the
  primary at 4.43 and 4.44. A finished checkout step's words measure 4.42 in Harbor light. What should
  happen to them?": "Darken the fills, show me first (Recommended)". Core proposes the smallest change,
  drawn in Sketch for approval before it is built.
- **Masonry.** "Which rule should it follow?": "Shortest column, slide on recount (Recommended)". Each tile
  goes to the column that is shortest so far. Tiles change column only when the number of columns changes,
  and then they slide with the reordering motion.
- **Manrope's characters.** "Should core ship a wider Manrope?": "Latin Extended, Greek, Cyrillic
  (Recommended)". Core reports the file's size before releasing it.
- **The pin input at 5 digits and at 7 or more.** "Prismata React gives a 5-digit pin, and 7 digits or more,
  the same sizes as the 6-digit drawing. Is that right?": "Yes, 5 and up as the 6-digit one (Recommended)".
  Core records the rule in the model; no new drawing.

## 2026-12-28 — HP-1 approved: hover on 52 components, a pressed entry, the rail's entry, 4% darker hovered fills

Asked by question card after the drawings were shown on the companion page "Pointer states proposal".
Each question is given as asked, then the answer.

- **Hover.** "The Pointer states proposal page … draws a hover for 52 components that have none, in seven
  families: fields, toggles, cells, ranges, entries, links, actions. Each takes the hover its nearest
  relative already has in the baseline. Seven components stay without one. Approve the hover drawings?":
  "Approve all seven families (Recommended)". The 52 hovers enter the baseline as drawn. App bar, view
  stack, focus mode, affix, skip link and focusable have none; the date range picker keeps its hover
  preview.
- **Pressed.** "Section "A pressed navigation entry" on the same page draws a pressed state for the
  navigation link, rail entry and dock destination: the entry dips, as the bottom navigation's destination
  does, without the selected tint, so pressed and current stay different. Approve it?": "Approve as drawn
  (Recommended)".
- **The rail's entry.** "Rail entries sit 4pt apart. Drawn as the navigation link, a hovered or pressed rail
  entry is a second raised pill 1pt to 4pt from the current entry's pill, under the 16pt floor for surfaces
  side by side. … Which should the rail use?": "No raised pill (Recommended)". In a rail the entry takes the
  hover face, or a dipped patch when pressed, 4pt inside its row, as the dock's destinations do. The
  raised-pill drawing is not built.
- **Contrast.** "Light mode only: white labels on hovered secondary buttons measure 4.33 to 4.37 on the
  Sketch board in seven of eight palettes (4.5 is needed); hovered primary is under in four. … At 4% the
  lowest label is 4.57, at 6% it is 4.71. The board and React's browser measure differ by about 0.06. Which
  amount?": "4% darker (Recommended)". In light mode the hovered primary and secondary pads are mixed 4%
  toward black, and a finished checkout step's words the same. Dark mode stays as it is.

## 2026-12-28 — HP-1 built into the baseline

The four answers above are in the record (`refinements.json`, entry HP-1; `seed.json`, `pointerStates`)
and the builder. All ten documents were rebuilt and each compared with its committed build, value for
value.

- Unchanged: 02 Guides (1,704,344 values), 03 Motion (1,425,225), 08 Charts (3,196,342). Their
  committed builds stay, with stamps verified against the new builder and record.
- Changed, with each difference named: 01 Foundations has four values, the hovered primary pad on the
  Elevation guide at 4% darker in light mode. 04, 05, 06, 07, 09 and 10 differ in the 52 components'
  hover cells, the pressed cells of the navigation link, rail and dock, the hovered primary and secondary
  pads in light mode, the finished checkout step's words and tick in light mode, and the boards and
  all-palettes sheets that grew to hold the new cells. Every other component on those boards moved and
  changed in nothing else.
- `tools/check.mjs` passes on the ten documents. Its added-state rule now names 19A and HP-1
  and allows no other added state: hover maps to convex, pressed to dipped. A hovered swatch is checked as
  drawn (raised under its colour, no face over it), a hovered breadcrumb by its 2pt underline, a hovered
  step by its face. `tools/check-pointer.mjs` is new: it checks 37 hovered pads and 31 finished steps
  against the record's 4%, and 36 rail entries for one raised pill and a 4pt inset. `tools/plant-pointer.mjs`
  plants seven faults against it, all caught, and a clean copy passes. Spacing: 1,188 cells, 9,053
  measures at or above the floors.
- Looked at: the new cells on the Navigation boards in light and dark and on the Commerce and Choices
  boards in light, beside the state before each, from the rebuilt documents. The others are drawn by the
  cell functions the approved proposal board used, which was looked at whole in both modes.
- `ALL=1 node tools/check.mjs` prints every failure; without it the list still stops at 40.

### The all-palettes sheets keep the states they showed

An all-palettes sheet shows one state of each family for a component, in all eight palettes. The first
build took the first state of each family, so an added hover or pressed state replaced four states the
sheets had shown since they were drawn: the navigation link's current entry, the dropzone's accepting
state, the upload zone's drag-over and the drag handle's drop target. 19A displaced none, so no ruling
covered it. The builder now takes an added state for a sheet only where the catalogue names no state of
that family (`paletteSheetPick`), and `tools/check.mjs` expects the same picks.

All ten documents were rebuilt again and each compared with the build before it, value for value. Seven
are the same: 01, 02, 03, 06, 08, 09 and 10. Three differ, on their all-palettes sheets alone: 04 Actions
and inputs in 118,672 values, 05 Navigation, overlays and feedback in 37,424, and 07 Layout and utility in
122,432. Every one of those values belongs to the four restored states, the four added states that had
taken their places, or the order of the layers in a palette's group. No component board changed.

Two of the rebuilt documents, 04 and 05, were saved again after their build with the layer list's
expanded state changed on their first boards and nothing else (108 and 392 values). Their stamps no
longer named them, so both were built once more. Each new build differs from the re-saved copy in
that state alone.

`tools/plant-pointer.mjs` gained four faults planted in the record: a hover in the wrong family, a hover
no ruling gives, a component in two hover families, and a link whose hover is not its underline. The
swatch and stepper branches read only the drawing and have no plant.

One line is left as written: the builder's comment above `addedTag` still calls HP-1 a proposal. It is
corrected with the next change to the baseline, because an edit to the builder would mark all ten
documents stale.

Looked at after this rebuild, from the exported boards: the five dark input boards whole (choices,
selects, pickers, sliders and dials, files and forms), the dark Commerce board's steps, payment and
shipping rows, and the navigation sheet in light. Each new hover is convex, lit along its upper edge in
the palette's colour, and reads apart from rest, selected, focus and the convex states that were there
before it (accepting, drag-over). Not looked at again: the hover cells on the dark Utility, Blocks and
Data display boards, which the same cell functions draw. The four restored states were looked at on the
Prism rows of their sheets in light and dark: the navigation link's current entry beside its hover, the
dropzone accepting, the upload zone's drag-over and the drag handle's drop target, each where it was.

The board pictures and the reference set were exported again (262 boards, 34 reference pictures), and
`record/boards-release.json` names v5.25.0, the release that carries their archive.

### The pointer-states proposal is retired

HP-1's four answers are built: the 52 hovers, the three pressed entries, the rail's entry and the 4%
darker fills are in the record, the builder, the ten documents and their checks, as the entry above
names them. Nothing else read the proposal's folder. `baseline/proposals/pointer-states` went to the
Trash as "pointer-states (HP-1, approved by Meridian 28 Dec 2026)": its two Sketch documents and the
pictures its page showed. The page's local copy was in git and is in its history. The record's own entry for HP-1 is unchanged, because
its status is copied into `seed.json` and an edit would mark every document stale.

### The proposal's page (28 December 2026)

Asked by card whether to delete the private page "Pointer states proposal", with what it shows that
core's docs did not: the label contrast on a hovered primary and secondary button for each palette, and
the six components that keep no hover. Meridian: "Move both into the docs, then delete (Recommended)".

Both are generated into core's docs: `accessibility.md` has "A hovered pad's label", computed by the
resolver for every palette, and `components.md` has "Which components hover", read from
`pointerStates.hover` in the record. The page's own table was measured from the proposal's board at 2x,
behind the label and under hover's lights; the docs give the flat colours, which a library can
reproduce. The page's unchosen drawings (the rail's raised pill, 6% darker) are not kept.

After 5.25.0 was merged, the five hover cells on the dark Utility, Blocks and Data display boards were
looked at from the exports, and the Prism Navigation board whole in light and dark: the pressed link,
the rail's hovered and pressed entries and the pressed dock destination read as approved.

### The knob's pointer, and kerning (28 December 2026)

Two questions the libraries raised about the baseline, asked by card.

- **The knob's pointer.** "The knob's board draws its pointer (the small line on the dial) standing
  upright, while the value arc around it shows 62%. Prismata React turned the pointer so it points at the
  arc's end, because an upright pointer would not show the value. What should the knob's pointer do?"
  Meridian: "It points at the value (Recommended)". The pointer turns with the dial and points where the
  value arc ends. The knob is to be redrawn that way in 04 Actions and inputs; until then the board's
  upright pointer is a known fault of the drawing, and a library follows this ruling.
- **Kerning.** "Sketch draws body, label and caption text without the font's pair kerning (the small
  adjustments between letter pairs such as 'To' or 'AV'), so a sentence on the boards runs about 4px
  longer at 2x than the same text in a browser or a native app. Prismata Rust keeps kerning on, as
  browsers and the systems do. Which should the libraries follow?" Meridian: "Kerning on, as platforms
  draw (Recommended)". Libraries use Manrope's kerning and each platform's own baseline rounding. The
  boards' wider text is a limit of Sketch and a known difference, and core's type scale is to say so.
