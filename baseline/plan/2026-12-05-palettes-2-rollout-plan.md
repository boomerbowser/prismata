# Palettes 2 into the baseline: plan

5 December 2026. Meridian chose pass 5 of the palette proposal ("A: pass 5") and said:

> "Write and then implement it, as we have no further notes for you in that regard"

So this plan is built without a separate approval (R-33). The design is
`proposals/palettes-2/` (PROPOSAL.md, pass 5). This plan only moves it into the baseline.

## 1. What changes

The baseline is drawn in eight palettes, not six. They are pass 5's: Prism, Fuchsia,
Ember, Ion, Harbor, Cobalt, Graphite and Fog. Amethyst leaves (its slot is now Ember).
Every board that draws a palette redraws from the record, in light and dark.

Nothing else the record holds changes: materials, elevation, motion, the signal colours
(R-30, one set for every palette), the tint (R-31), the state families and every
earlier ruling stay as they are.

## 2. Where it lands, and where it doesn't

- **Lands:** the Sketch baseline in `sketch/baseline/`: its record, its file, its checks,
  its exports and review images.
- **Doesn't land (Claude's call, override it):** core (`@prismata/core`), the libraries
  and the docs sites. The baseline is the design those realign to (handoff 05). Core's
  side is written up as a handoff, not done: it means core's palette data, its docs,
  its gates that count six palettes, and a major release. Those are Meridian's to start,
  and their releases are Meridian's.

## 3. Steps

1. **The palettes go into the record.** A new file, `record/palettes.json`, holds the
   eight palette entries exactly as pass 5 drew them (`proposals/palettes-2/options.json`,
   each palette's `entry`), with the ruling and its source. It is copied by a script,
   never edited by hand.
2. **The seed resolves them with core's own resolver**, as it does today with core's
   six. `tools/seed-record.mjs` reads `record/palettes.json` when it is there. Every
   refinement then applies to every palette as before. R-33 in
   `record/refinements.json` names the ruling and lists the departures from core (pass 5,
   §6).
3. **Proof that the record holds what Meridian chose.** A check compares every role of
   every palette and mode in the seed with pass 5's values: 8 palettes × 2 modes × 61
   roles. Any difference fails.
4. **Rebuild and check.** The file is rebuilt and `check.mjs` runs as it does today.
   It already reads its palettes from the record, so it checks all eight. The
   all-palettes sheets grow from six palettes to eight. Where a check fails because of a
   new palette, the cause is written up plainly. It isn't hidden by loosening the check.
5. **Export and compare.** Export `exports/v44`. Compare with v43: the boards per palette
   change (Amethyst's go, Ember's, Graphite's and Fog's come), and every board that draws
   a palette colour changes. Boards that draw no palette colour must not change.
6. **Review images.** The actions and inputs boards, and the all-palettes crops, are
   made again from v44.
7. **Papers.** Meridian's words go in `REVIEW.md` (done before this plan). Handoff 01
   gets the ruling, and handoff 05 gets the core step. The fourth batch's question 1
   and 12 notes, which spoke of the palettes as still running, are brought up to date.

## 4. What it departs from in core

All twelve are listed in pass 5's PROPOSAL.md §6 and repeated in R-33. The main ones:
- eight palettes where core is written for six;
- Amethyst replaced by Ember, Graphite and Fog added;
- every palette is regenerated, and Harbor's kept values and the resolver's Harbor special
  cases go;
- the second colour is derived from the kindred hue;
- in Prism's dark mode the second colour is over the chroma cap.

## 5. Claude's calls (override any)

- The baseline only, as §2 says.
- The palette order on every sheet is pass 5's order: Prism, Fuchsia, Ember, Ion, Harbor,
  Cobalt, Graphite, Fog.
- The palettes stay in their own record file (`record/palettes.json`) rather than inside
  `refinements.json`, because they are whole palettes, not values layered over core's.
- No new review batch is drawn for this step. What it shows goes into the fourth batch's
  notes.
