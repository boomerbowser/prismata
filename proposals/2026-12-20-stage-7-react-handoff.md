# Stage 7: handoff to the Prismata React session

Meridian, 20 December 2026: "Prismata React will be handled by a different session altogether, please remove everything related to Prismata React aside from a handoff from Stage 7 and proceed from there."

So Stage 7 in this repository covers the design-system site, the conformance runner and the B-7 report. Everything below belongs to the session that updates `@prismata/react` (`/Users/princess/Development/prismata/web`, repository `boomerbowser/prismata-react`).

## Where React stands

- Branch `realign/core-4`, draft pull request boomerbowser/prismata-react#30, last commit `2b1847a` (16 December). It pins `@prismata/core` 4.0.0-alpha.1 and holds the first pieces:
  - Button with `.pr-button-face`, the held state and `data-prismata-state`;
  - Skeleton with one band across the group;
  - Chip, Badge and Kbd framed in Frost;
  - Dialog as a Resin frame with `.pr-dialog-reading`;
  - the overlay preference;
  - the eight palettes.
- Two theme tests in #30 fail on alpha.1 by design. They need core 4.0.0-alpha.2, which core boomerbowser/prismata#39 prepares (atmosphere 15 to 100, an explicit overlay kept). #39 is open; npm's `next` tag is still 4.0.0-alpha.1.
- The docs hero chip fix was reverted on Meridian's 5B; it is that session's to make (c29te).
- The React docs website waits until the whole library follows the baseline (c28dm).

## What the React session can build on now

- **The component model is complete.** All 284 catalogue components are modelled in 14 categories (core #42 to #60, stacked, none merged yet). For any component, `@prismata/core/components/<category>.json` lists its parts, as the boards name their layers, along with its states and what each state changes. It also gives the geometry as paths into the record. React components can follow those parts and states instead of reading the boards.
- **New in core on the stack** (#58 onward):
  - `.pr-scroll-area` with `@prismata/core/core/scroll-area`, and every scrollbar 6pt;
  - a ring that shows under any `[aria-busy=true]` parent;
  - `.pr-applied` for an applied filter chip (raised, the tint on its pad);
  - the atmosphere's corner lights at the size the boards draw.
- **A reference rendering exists.** The design-system site (`sites/design-system`, branch `build/site-redesign`) draws every component's every state from the model with core's classes. `tools/alignment-sheet.mjs` puts each beside its board cell, with the board's own atmosphere behind it. React can be checked the same way.

## What Stage 7 asked of React, now this session's

From `proposals/2026-12-15-stage-7-web-conformance-plan.md`, Task 2 (with P-52 A, React first):

- the remaining stateful controls on `data-prismata-state` (`stateFamilyFor()`);
- the 12pt field rim (R-50);
- the S-13 spacing gate in React's own test suite;
- `Overlay` with the deprecated `mirage*` aliases warning once (12 files still name mirage);
- `Skeleton` group width and `--pr-shape-left`;
- every test across the 8 palettes in both modes;
- the docs hero chip (7B), when the docs site's turn comes.

The B-7 tolerances Meridian chose (P-51 A, d14c9) apply to React's rendering as they do to the site's. The conformance runner Stage 7 builds here can be pointed at React's scenes once they exist.
