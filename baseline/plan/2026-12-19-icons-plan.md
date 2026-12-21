# Prismata's own icons (IC-1): the plan

**For:** Meridian Digital's approval. **Date:** 19 December 2026. **Stage:** approved ("1A 2A", 19 December 2026; `REVIEW.md`). Steps 1 to 5 were built in #48,
merged on 20 December 2026; step 6 retired the proposal the same day.
It builds the answers to `questions/2026-12-18-icons-questions.md`, which Meridian gave as "All
recommended" (recorded in `REVIEW.md`, 19 December 2026). Nothing in the baseline or core has
changed yet.

Two questions come first, at the end of this page. The first concerns R-65 itself and decides
the size of five icons before anything is drawn.

## What is being built

The 117 icons from the proposal, drawn on its construction (a 24pt grid, 2pt strokes, each icon
inside its box), replace every glyph the baseline draws today: the eighteen in the builder's
glyph table, the nine drawn outside it (play, pause, replay, settings, heart, star, grip, the
external link and the filled heart) and the seven stand-ins on the navigation boards. Core's
sprite takes the same 117. Lucide stays in core as the extended set, with its duplicates
removed, its stroke at 2pt and its size at 24/22.

This changes the baseline itself, which R-64 allows only on Meridian's word. The builder, the
record and the ten documents change in steps 1 to 4 and nowhere else.

## Steps

1. **The drawings go into the record.** `icons.mjs` and its measuring move out of the proposal
   into `baseline/tools/icons/`, and write `baseline/record/icons.json`: the construction, the
   117 drawings, the five 16pt drawings and the eight tight icons with their reasons. The
   builder, the checks and core all read that one file. `refinements.json` gains an IC-1 entry
   naming the answers.
2. **The builder draws from the record.** The glyph table, `scaleIcons()` and the separate glyph
   functions (`playGlyph`, `pauseGlyph`, `settingsGlyph` and the rest) give way to one function
   that draws an icon by name from `icons.json`. R-65's factor now lives in the drawings, so the
   builder no longer scales them. Wherever an icon's box is 16pt or smaller, the builder draws its
   16pt version if it has one. The stand-ins on the navigation boards become the icons their
   labels name (dashboard, folder, chart-bar, settings, home, search, user). Play in media
   controls and the wishlist heart sit closer than 8pt to their pad's edge once redrawn (7.6pt
   and 7.2pt). R-66 settles this: their pads grow until the floor holds.
3. **The checks hold it.** `tools/check.mjs` gains an icon check: every icon inside its box, every
   stroke 2pt, at least 2pt clear between strokes that do not join (the eight tight icons
   excepted, by name), and every icon the boards draw present in `icons.json`. One planted fault
   per new check proves it fails.
4. **The ten documents are rebuilt whole,** once, after #47's question 2 is built, so both land
   in one rebuild (about 30 minutes of Sketch). The previous build is kept and compared value
   for value, and every difference must trace to IC-1, R-65, R-66 or #47. Exports go to a new
   folder. Every board gets a look in light and dark, plus the full spacing count from
   `check-spacing.mjs`, which is not capped at 40 lines.
5. **Core takes the set** (`packages/npm`, one pull request into `next`):
   - `tools/build-icons.cjs` reads `baseline/record/icons.json` for the 117. The 27 originals
     are redrawn under their existing names, and 50 new names arrive (IC-1.9).
   - Each 16pt drawing ships as its own symbol, named for its icon plus `-16` (`copy-16`).
   - Lucide is redrawn at build time: `stroke-width` 1.833 inside a 24/22 scale about the centre,
     so it draws a 2pt line at 1.09x (IC-1.5).
   - 60 Lucide files leave the set (IC-1.4, listed below), and the manifest, the counts in
     `docs/icons.md` and the gallery follow. This is a breaking change, which 4.0 allows.
   - The component model's glyph table (`record/components/patterns.json`, `glyphs`) names the
     new layers, and core's tests follow.
6. **The proposal retires** once steps 1 to 5 are built and checked. Meridian ruled on 7 December that a ruled
   proposal "should no longer exist": what must outlive it moves first, then the folder goes to
   the Trash. The companion page's deletion is
   asked in that batch.

Steps 1 to 4 need Sketch, so they go to whichever session holds it, after #47's question 2. Step
5 can be drafted alongside and opens its pull request after step 4.

## The Lucide files that leave core

**The 40 that share a name with ours:** chevron-up, chevrons-right, undo, redo, edit, download,
link, unlink, more-vertical, grip, zoom-in, eye-closed, unlock, home, file, users, bell, mail,
clock, terminal, tag, code, sun, contrast, skip-back, volume, truck, chart-bar, chart-pie, list,
list-ordered, bold, italic, underline, strikethrough, heading-2, heading-3, heading-4, quote,
subscript. Eleven of these are the rich-text icons D-35 requires (the three headings, link,
unlink, list, list-ordered, quote, subscript, undo and redo), which the in-house set now draws.

**20 that draw the same thing under another name:**

| Lucide | In-house |
|---|---|
| `x` | `close` |
| `circle-check` | `check-circle` |
| `circle-help`, `circle-question-mark` | `help` |
| `alert-triangle` | `attention` |
| `external-link` | `external` |
| `arrow-up-down` | `sort` |
| `trending-up` | `trend-up` |
| `rotate-ccw` | `refresh` |
| `ellipsis` | `more` |
| `wifi-off` | `offline` |
| `volume-x` | `volume-off` |
| `minimize` | `fullscreen-exit` |
| `shopping-cart` | `cart` |
| `shopping-bag` | `bag` |
| `credit-card` | `card` |
| `pencil` | `edit` |
| `sliders` | `settings` |
| `bar-chart` | `chart-bar` |
| `user-round` | `user` |

These stay, because they draw something else: `alert-circle`, `badge-help`, `circle`, `circle-stop`,
`cloud-off`, `cog`, `folder-closed`, `grip-horizontal`, `lock-keyhole`, `message-circle`, `pen`,
`rotate-cw`, `shrink`, `square-check`, `square-pen` and `square-stop`.

## Claude's calls, override any

- The drawings live in `baseline/record/icons.json`, written by `baseline/tools/icons/`.
- A 16pt drawing is named for its icon plus `-16`.
- Lucide's 24/22 is applied when core builds, and the vendored files stay as Lucide ships them.
- Which Lucide files count as the same drawing (the table above, and the list kept).
- The baseline's steps wait for #47's question 2, so the documents are rebuilt once.
- `eye-closed`, drawn for IC-1.10 B, stays in the set: IC-1.3 A counted it among the 117, and it
  replaces Lucide's file of the same name.

## Questions

**IC-2.1 Five icons and R-65's size.** R-65 (18 December) asked for icons "1.5x-2x larger than
what's shown in the baseline", and R-66 answered "Keep 1.5x". IC-1.2 A keeps every icon inside its
box. Five of today's glyphs reach past theirs, so under IC-1.2 A they come back below R-65's
range. Measured as drawn shapes against each glyph before R-65, `eye` and `eye-off` end at about
1.09x, `copy` at 1.16x, `calendar` at 1.23x and `search` at 1.32x. Every other icon lands between
1.39x and 1.52x, except `alert` and `info`, which pass 2x.

- **A (recommended, keeps R-65).** These five are drawn on the new construction, then enlarged
  about the centre to today's extent, so they reach past their box as R-65 built them (IC-1.2 C
  for these five only). The other 112 stay inside their box, as answered. If #47's
  question 2 is answered 2A, its quarter-box reach covers them.
- **B.** As answered: all 117 inside their box, these five at 1.09x to 1.32x.
- **Z.** In your own words.

**IC-2.2 The plan.**

- **A (recommended).** Approve the plan as written, the Lucide list and Claude's calls included.
- **Z.** In your own words, for any step to change.

Answer as `1A 2A`, or in your own words. A skipped question stays open.
