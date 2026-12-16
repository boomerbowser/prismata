# Core's component implementation: questions, 16 December 2026

Meridian (16 December, recorded in sites/design-system/design/REVIEW.md): core should implement
all 284 components, with a live specimen for every one, so the platform libraries can translate it
without drifting.

What core 4.0 (`packages/npm` on `next`) has today, measured:
- **All 284:** a catalogue entry with a state map in `tokens/states.json`. Each wears a surface, one of 22 primitives that `prismata.css` draws. 106 name no surface.
- **10 only** have their own implementation in `prismata.css`: button, group, dock, table,
  indicator, progress, skeleton, dialog, prose and drag-handle.
- **The other 274** have no implementation schema: nothing in core says how the component is
  built from elements and classes, or how each of its states is drawn beyond its surface.
- **There are no more than 284.** The seven extra names seen in the baseline's layers (action, applied, current,
  move, plane, pressed, shell) are part and state layers, not components.
  Two catalogue entries (terminal, border-beam) are marked not applicable.

1. **What core ships for each component.**
   A (recommended): an implementation schema per component in core (its parts as data in
   `tokens/`, each part named with its element and class), the CSS recipe that draws it,
   and a live specimen generated from the schema; checks in core's repo compare each specimen
   with the baseline. B: CSS recipes and documented HTML only, without the data schema.
   Z: in your own words.
2. **How the work runs.** A (recommended): a realignment stage of its own in core, designed and
   planned first (each step approved), built one category at a time with a PR per category.
   B: one PR for all 274. Z: in your own words.
3. **The site meanwhile.** A (recommended): open the site PR once alpha.2 is out, with the
   component pages core implements; each category's pages arrive with its core PR.
   B: hold the site PR until core implements all 284. Z: in your own words.

Answer as `1A 2A 3B`; a skipped question stays open.

## Revised, 16 December 2026: question 1 (after Meridian asked whether a schema reintroduces the web-first problem)

Option 1A above is withdrawn: as written ("element and class", "the CSS recipe") it is HTML and
CSS written as data. The web would become the shape every platform copies.

1. **What core ships per component (revised).**
   A: a platform-neutral component model in the record and core's tokens. It lists each
   component's parts; a part carries its material and its state families, among other fields. It is
   generated from the baseline and checked against it. Every library renders it, the web included.
   B: keep what core has now, the catalogue with its state maps, and let each library read the
   Sketch documents directly. Z: in your own words.

## Answer, 16 December 2026 (to the revised question 1)

> A

- Core gets a platform-neutral component model in the record and core's tokens, generated from the
  baseline and checked against it; every library, the web included, renders it. Questions 2 and 3
  stay open.

## Answers, 16 December 2026 (questions 2 and 3)

> 2A, 3B as the core site has to be updated to support and display this new implementation schema, and since the preview site is in Vue how it's built will help establish much of the work for Prismata Vue (under Prismata Web)

- 2A: a realignment stage of its own in core; the model is designed first and approved, then
  planned, then built one category at a time with a PR per category.
- 3B: the site PR waits until core implements all 284; the site is updated to render the model.
- How the site (Vue) renders the model is groundwork for Prismata Vue, under Prismata Web.

## Answer, 16 December 2026 (to the six questions in the component model design)

> All recommended

- 1A: the model lives in the record; the builder is refactored to draw from it, and all ten
  documents are rebuilt and compared value for value.
- 2A: shared patterns are written once and named by the components that use them.
- 3A: each component carries a neutral role; each platform's register maps it.
- 4A: core publishes one file per category, its size measured.
- 5A: a category is done when its model is published, its checks pass, and the site's Vue code
  shows live web specimens of it.
- 6A: no new Sketch boards.
- The design is approved. The plan comes next and waits for approval.
