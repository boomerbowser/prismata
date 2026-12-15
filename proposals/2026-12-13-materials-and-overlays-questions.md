# Questions: materials and overlays

For [the design](2026-12-13-materials-and-overlays-design.md), 13 December 2026. Answer like
`23A 24B 25Z: …`. A skipped question stays open.

**P-23. How does a product choose its Mirage option?** You ruled that a product picks a default and
one use may change it, and left the spelling to us.
- **A (recommended).** One setting called `mirage`, at any level: the whole product, a part of it, or
  one dialog. The nearest one wins, as palette and mode already work.
- **B.** Two settings: a default for the product, and a separate override on an overlay.
- **Z.** In your own words.

**P-24. What does an option look like without blur?** Some devices cannot blur, and some people ask
for less transparency. The baseline never drew this. Pictures: `overlays-without-blur-light.png` and
`overlays-without-blur-dark.png` in `baseline/proposals/overlays-without-blur/exports/`. In A and in B some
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

P-28 was not answered, so the design is not approved. P-32 replaces it.

What this settles: "Mirage option" is not a term; Mirage is an overlay option. Each overlay's look
without blur keeps its own colour at 88% (24A). The glass bends wherever the browser can draw it and the
device is not weak (25A). `full` keeps its two extras, outside the approved look (26B). An overlay over
the whole window bends at its edge, as drawn (27B).

P-23 asked for one setting or two, and that part was not answered. It is asked again as P-30.

## Still open (13 December 2026)

**P-29. Which overlay is called Mirage?** On 4 December you confirmed Glimmer, Reverie, Oasis, Aura and
Sky, and Claude wrote that Mirage is the name of the whole set. You now say "Mirage is an overlay
option", which reads as one of them.
- **A (recommended).** Mirage is the default, the one built from Resin. A product picks Mirage, Reverie,
  Oasis, Aura or Sky, and the name Glimmer goes.
- **B.** The five keep their names, Glimmer included. Mirage is only the family's name in the documents,
  and never something a product picks.
- **C.** Mirage is a sixth overlay beside the five. Say what it looks like, because you scrapped the
  darkened one.
- **Z.** In your own words.

Any answer corrects the wording in the Sketch documents, so all ten are rebuilt. Nothing else in them
changes.

**P-30. How does a product choose its overlay?**
- **A (recommended).** One setting, `overlay`, for the whole product, a part of it, or one dialog. The
  nearest one wins, as palette and mode already work.
- **B.** Two settings: a default for the product, and a separate override on one dialog.
- **Z.** In your own words.

**P-31. Should the glass bend on weak devices too?** You answered 25A when Claude said the bend halves
the speed of a machine with no graphics chip. That was today's lens. The new bend was measured since:
that machine becomes 7 to 15% slower. It already runs at only 13 or 14 frames a second, and a product
can give such devices the `lite` look, which has no blur and runs at about 55.
- **A (recommended).** Yes. It bends wherever the browser can draw it, except in `lite`. This is the
  smaller compromise.
- **B.** No. Weak devices do not bend, as you answered.
- **Z.** In your own words.

**P-32. Do you approve the design as it now stands, with your answers above, so that the plan can be
written?** The plan comes back to you before anything is built.
- **A (recommended).** Yes.
- **B.** Not yet. Say what should change.
- **Z.** In your own words.

## Meridian's answers to P-29 to P-32 (13 December 2026)

> 29B but only refer to Mirage as the family name and when you need to describe the overlays call them overlays and not Mirage as it will confuse human members of our team. 30A. 31A. 32A

- **P-29 B.** The five overlays are Glimmer (the default), Reverie, Oasis, Aura and Sky. Mirage is the
  family's name and nothing else. The overlays are called overlays.
- **P-30 A.** One setting, `overlay`, at any level. The nearest one wins.
- **P-31 A.** The glass bends wherever the browser can draw it, weak devices included, except in `lite`.
- **P-32 A.** The design is approved, and the plan may be written. The plan comes back for approval
  before anything is built.

## Open: the plan (13 December 2026)

For [the plan](2026-12-13-materials-and-overlays-plan.md).

**P-33. Do you approve the plan for stage 2?** It ends in two pull requests: one for the Sketch documents
and their record, and one for core's 4.0. It stops for you at the new Sketch boards and at each pull
request. Nothing is published. It has one part that the approved design did not: Task 3, which moves a
panel's glass to a layer beside its content. Without it, a button on a dialog is 5 to 14 levels of 255 away
from your drawing; with it, under 1.
- **A (recommended).** Yes, Task 3 included.
- **B.** Not yet. Say what should change.
- **Z.** In your own words.

**P-34. Should the code's own names say "overlay" too?** You asked for the overlays to be called overlays,
so that people on your team are not confused. A few names that developers type still say "mirage": one
class, one color token, two motion names, one surface id and one shader. On 4 December you ruled that the
token `mirage-fill` keeps its name (10A).
- **A (recommended).** Yes. New names say "overlay", and the old ones go on working, so nothing breaks.
- **B.** No. The code keeps its names, and only documents, captions and speech change.
- **Z.** In your own words.

**P-35. Does a control keep its glass when it sits on Resin?** Core has a rule from before the baseline:
"Resin never contains Resin", so a button on a Resin panel loses its glass. Your Sketch documents draw
buttons on Resin dialogs with their glass.
- **A (recommended).** As drawn: controls keep their glass on Resin. One Resin panel still never sits on
  another.
- **B.** Core's rule stays, and the buttons differ from the drawing.
- **Z.** In your own words.

**P-36. Who builds it?** In stage 1 Claude built and reviewed alone, at your word. In this stage's design,
several wrong measurements were caught only by a second look.
- **A (recommended).** Claude builds it in this session, and one separate agent reviews the finished work
  before you see each pull request.
- **B.** As stage 1: no other agents.
- **C.** A separate agent builds each task and another reviews it. The most thorough, and the most costly.
- **Z.** In your own words.

**P-37. May Claude merge pull request 28?** It holds the approved design, this plan, the measurements and
your rulings. The work on core's 4.0 reads them from `main`.
- **A (recommended, with 33A).** Yes, into `main`, once its check passes.
- **B.** Not yet.
- **Z.** In your own words.

## Meridian's answers to P-33 to P-37 (14 December 2026)

> 33A, 34A, 35A, 36A, 37A

- **P-33 A.** The stage 2 plan is approved, Task 3 included.
- **P-34 A.** Code names say `overlay` (Task 14 runs before Task 13), while keeping the old names working as deprecated aliases.
- **P-35 A.** Controls keep their glass when sitting on Resin (matching the Sketch baseline); one Resin panel still never sits on another.
- **P-36 A.** Built in this session, with one separate review agent checking the finished work before each pull request.
- **P-37 A.** Merge pull request 28 into `main` once its checks pass, and handle stage 2's pull requests the same way once checks pass.
