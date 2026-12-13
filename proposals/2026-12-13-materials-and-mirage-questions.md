# Questions: materials and Mirage

For [the design](2026-12-13-materials-and-mirage-design.md), 13 December 2026. Answer like
`23A 24B 25Z: …`. A skipped question stays open.

**P-23. How does a product choose its Mirage option?** You ruled that a product picks a default and
one use may change it, and left the spelling to us.
- **A (recommended).** One setting called `mirage`, at any level: the whole product, a part of it, or
  one dialog. The nearest one wins, as palette and mode already work.
- **B.** Two settings: a default for the product, and a separate override on an overlay.
- **Z.** In your own words.

**P-24. What does an option look like without blur?** Some devices cannot blur, and some people ask
for less transparency. The baseline never drew this. Pictures: `mirage-fallbacks-light.png` and
`mirage-fallbacks-dark.png` in `baseline/proposals/mirage-fallbacks/exports/`. In A and in B some
options look nearly alike: in dark mode all but Sky, and in light mode Reverie, Oasis and Aura.
- **A (recommended).** Each keeps its own colour at 88%, so the app still shows faintly.
- **B.** Each keeps its own colour, solid. This is the strictest reading of "less transparency", and
  the app disappears behind a dialog.
- **C.** One dark scrim for all five: today's stand-in, close to the darkened overlay you scrapped.
- **Z.** In your own words.

**P-25. Where does the glass bend on the web?** It works in Chrome and its relatives. Safari and Firefox
could not be tested here, and their open bug reports suggest they cannot draw it yet. It costs nothing
visible on this Mac, and halves the speed of a machine with no graphics chip.
- **A (recommended).** It bends wherever the browser can draw it and the device is not weak.
  Elsewhere the glass is blurred and coloured but not bent, recorded as a known difference.
- **B.** It bends only when a product asks for it.
- **C.** It bends nowhere on the web until Safari and Firefox can draw it too.
- **Z.** In your own words.

**P-26. What happens to today's `full` setting?** It separates colours at the rim and adds a highlight
that follows the pointer. A product turns it on. The baseline has both switched off.
- **A (recommended).** Both effects go. The word `full` is still accepted and gives the baseline look.
  If you want a richer tier later, it is drawn in Sketch first.
- **B.** Both stay as an extra that a product may turn on, described as outside the approved look.
- **Z.** In your own words.

**P-27. Does an overlay that covers the whole window bend at the window's edge?** Sketch draws it. It
would show only in the last 9 to 14pt around the window, for a filter that covers all of it.
- **A (recommended).** No. This departs from the drawing. Overlays over one region still bend.
- **B.** Yes, as drawn.
- **Z.** In your own words.

**P-28. Do you approve this design, with your answers above, so that the plan can be written?** The
plan comes back to you before anything is built.
- **A (recommended).** Yes.
- **B.** Not yet. Say what should change.
- **Z.** In your own words.

## Meridian's answers (13 December 2026)

> 23: Mirage is an overlay option. There is no "Mirage option" aside from accessible variants of the Mirage overlay option. 24A. 25A. 26B. 27B. Keep in mind we'd prefer as few compromises as possible

P-28 was not answered, so the design is not approved yet.

## Meridian's answers (13 December 2026)

> 23: Mirage is an overlay option. There is no "Mirage option" aside from accessible variants of the Mirage overlay option. 24A. 25A. 26B. 27B. Keep in mind we'd prefer as few compromises as possible between the new baseline and the platforms its rendered on.

P-28 was not answered, so the design is not approved.
