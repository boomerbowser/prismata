# Icons, proposal IC-1: questions for Meridian (18 December 2026)

Answered 19 December 2026. Meridian: "All recommended", so A for each. The answers are in `REVIEW.md`, and the plan that builds them is `plan/2026-12-19-icons-plan.md`, waiting for Meridian.

Meridian, 18 December 2026:

> We also think our in-house icons made by an earlier Claude agent are largely incomplete and need to be updated and expanded on the way all other aspects of Prismata have been.

The proposal is drawn in Sketch as its own document, `baseline/proposals/icons/Icons proposal.sketch`, with exports in `baseline/proposals/icons/exports/v7/` and a companion page. Nothing in core, the ten baseline documents, `build.js`, `seed.json` or `refinements.json` has changed, and no plan exists yet.

What it proposes: 117 icons on one construction, a 24pt grid with 2pt strokes at every size (R-65), each glyph filling its box edge to edge and none reaching past it. Of these, 27 are redrawn from today's sprite and 9 are glyphs the boards draw outside the glyph set (so R-65 never enlarged them). Another 7 replace places where a board draws a ring, square, copy glyph or bars as a stand-in. The other 74 are new, each tied to the catalogue components that need it. The "In components" boards put them into cells lifted from the R-65 build, today above and proposed below, in Prism light and dark.

Answer with a letter for each, or in your own words. The recommendation is A each time.

## IC-1.1 The baseline's eighteen glyphs

Today they are bars and ovals the builder draws, enlarged 1.5x by R-65. Five of them (`eye`, `copy`, `calendar`, `ring`, `search`) reach past their box; the eye overshoots by 3.4pt on each side at 24pt.

- **A (recommended).** Redraw them on the new construction, in the same box and about the same centre. The measured change in each glyph's larger side is in the table below. Open strokes keep R-65's size or grow a little; the five that reach past their box today come in. The stand-ins on the navigation boards become the icons their labels name.
- **B.** Keep the eighteen as drawn; the new construction covers only icons that do not exist yet.
- **Z.** In your own words.

Measured at a 24pt box with a 2pt stroke, inked width by height, today (R-65) against proposed:

| Glyph | Today | Past the box today | Proposed | Larger side |
|---|---|---|---|---|
| plus | 21.6 × 21.5 | 0 | 21.9 × 22 | +1.9% |
| close | 15.9 × 15.8 | 0 | 16 × 16 | +0.9% |
| minus | 20.2 × 2 | 0 | 22 × 2 | +9.1% |
| check | 20.3 × 14.8 | 0 | 20 × 15 | −1.6% |
| chevron (and left, right) | 21.4 × 9 | 0 | 22 × 12 | +3% |
| upload | 21.3 × 19.3 | 0 | 20 × 20.5 | −3.8% |
| bars | 23 × 16.4 | 0 | 22 × 16 | −4.5% |
| alert | 2 × 15.1 | 0 | 3 × 20.5 | +35.6% |
| info | 2 × 13.7 | 0 | 3 × 20.5 | +49.9% |
| ring | 25 × 25 | 0.5 | 24 × 24 | −4.2% |
| square | 23.6 × 23.6 | 0 | 22 × 22 | −6.8% |
| search | 24.6 × 24.8 | 1.2 | 22 × 22 | −11.4% |
| calendar | 26.5 × 23.6 | 1.2 | 22 × 21.9 | −16.9% |
| copy | 26.5 × 27.9 | 2 | 22 × 22 | −21.2% |
| eye | 30.8 × 16.4 | 3.4 | 23 × 17 | −25.3% |
| eye-off | 30.8 × 19.2 | 3.4 | 23 × 19 | −25.4% |

The nine interface icons grow by 10 to 22%, because they had about 3 units to spare inside their box.

Play and the wishlist heart, which R-65 never enlarged, grow in place. In media controls, play comes to 7.6pt from its pad's edge (8.2pt today; the floor is 8). The heart sits at 7.2pt, where today's is already 7.4pt. Either their pads grow when this is built, or those two icons keep their present size.

## IC-1.2 How much of its box an icon fills

Read this with question 2 on PR #47. Its option A measures a control's spacing floors to the glyph's box and lets a glyph reach a quarter of its box past it. Any answer here fits that: A keeps every glyph inside its box, and C uses about half of the reach 2A allows. #47's other options change the control rather than the glyph, and fit any answer here too.

- **A (recommended).** Edge to edge, inside the box. The circle keyline's outer edge meets the box and open strokes span 22 of 24. The glyphs in IC-1.1 that reach past their box today come in by 4 to 25%.
- **B.** A 1pt margin, Lucide's keylines: closed shapes reach 22 and open strokes 20, about 8% smaller than A.
- **C.** R-65's reach as built: glyphs may pass the box by up to an eighth, so the eye, copy, calendar and search keep today's size.
- **Z.** In your own words.

## IC-1.3 How far the in-house set goes

- **A (recommended).** Every glyph Prismata's catalogue draws: the 117 here. Lucide stays for application content.
- **B.** A, and then a second pass that draws a general vocabulary in-house (about 200 more) so applications rarely need Lucide.
- **C.** Only what the baseline draws today: the 27, the 9 drawn outside the glyph set and the 7 stand-ins, 43 in all.
- **Z.** In your own words.

## IC-1.4 How the set relates to Lucide

- **A (recommended).** Lucide stays in core as the extended set. Where an in-house icon covers the same meaning, the Lucide file leaves the set, as six did for R-65's glyphs, so a component never has two answers. That is 40 files that share a name with ours (among them the eleven rich text icons D-35 requires), and at least 14 more that draw the same thing under another name, such as `x`, `ellipsis` and `shopping-cart`. Lucide icons are never drawn into the baseline's boards.
- **B.** Drop Lucide from core; applications bring their own icons.
- **C.** Keep Lucide whole beside the in-house set, duplicates included.
- **Z.** In your own words.

## IC-1.5 Do R-65's 1.5x and its 2pt stroke apply to Lucide?

The Lucide board shows the three, each in a 20pt box inside a 44pt target, beside ours.

- **A (recommended).** The 2pt stroke, yes. The size follows our keylines rather than the literal factor: Lucide drawn 24/22 (1.09x) about its centre, so its closed shapes meet our circle and square. That gives R-65's intent, icons that read at the size ours do.
- **B.** R-65 as written: 2pt, and 1.5x about the centre. Closed shapes reach 3pt past their box on each side and crowd a 44pt target.
- **C.** Neither: Lucide stays at 1.8 and its own size, visibly lighter and smaller than ours.
- **Z.** In your own words.

## IC-1.6 How an icon sits on the materials

The Treatment boards show both in light and dark, on Resin, Frost, Haze and the dipped well, and once more at 4x, where the difference shows.

- **A (recommended).** Crisp ink in the label's colour, as core's rule says today. The surface under the icon bends with its state; the icon does not.
- **B.** Etched: each icon carries the surface's edge in miniature, a 1pt lit edge above and a 1pt shade below (rim in light, the palette's decorative colour in dark).
- **Z.** In your own words.

## IC-1.7 Small sizes

The stroke stays 2pt from a 14pt box to a 24pt one, so detail closes up as the box shrinks. The Sizes boards show 14 to 24.

- **A (recommended).** One drawing per icon, plus a drawing of its own for a 16pt box where detail closes up. Five need one today: `attention`, `copy`, `trash`, `document`, `calendar`. Every other icon keeps at least 0.67pt between strokes at 16pt.
- **B.** A small drawing for every icon with inner detail, about 30 more.
- **C.** One drawing for every size, no small drawings.
- **Z.** In your own words.

## IC-1.8 The Prismata mark

- **A (recommended).** Redraw `prismata` on the grid with the rest, keeping its shape (the flat top and girdle, with two facets meeting at the tip), for use where the interface needs the mark at icon size. The brand mark proper stays a separate asset.
- **B.** Leave the mark as drawn; it is brand, not an icon.
- **Z.** In your own words.

## IC-1.9 Names

Icon names are public contract: an icon leaves the set only in a major version, and 4.0 is one.

- **A (recommended).** Keep every name that exists today, now drawn anew. New icons take new names: `alert` stays the bare exclamation and `attention` the triangle, and the enclosed signals are `check-circle`, `close-circle`, `info-circle` and `help`.
- **B.** Use 4.0 to rename for clarity (`bars` to `menu`, `chevron` to `chevron-down`, `alert` to `exclamation`), keeping the old names as aliases until 5.0.
- **Z.** In your own words.

## IC-1.10 The hidden password

- **A (recommended).** `eye-off` stays the slashed eye, redrawn with its strokes cut 2pt clear of the slash, as the In components boards show. It is the convention people already read.
- **B.** `eye-off` becomes a closed eye with lashes (drawn in the set as `eye-closed`). It is softer, but at 18pt in a field it reads less clearly than A.
- **Z.** In your own words.

## After the answers

Meridian's words go into `baseline/REVIEW.md` verbatim before anything else. A plan then comes to Meridian for approval.
