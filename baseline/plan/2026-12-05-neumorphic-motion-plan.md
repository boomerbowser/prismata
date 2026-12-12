# Plan: movements that carry the material, at a length you can see

Written 5 December 2026, on Meridian's answers to the fifth batch. **Approved 6 December
(sixth batch 2A), with option C (1C): every movement twice as long and twice as deep;
compositions and loops keep their length, as the preview showed (R-42).** Still open, in the
seventh batch: what the check enforces where ×2 breaks T-4 (question 6), whether compositions
double too (7), the stop after step 3 (8) and the added recipes (9). It covers the baseline only (the
Sketch file, its record and its checks). Core and the libraries change later, at the
realignment, from what the baseline holds by then.

## What Meridian has ruled

Word for word, from `REVIEW.md` ("Answers to the fifth batch"):

> 1B: The movements should be longer and more pronounced. There was a smoothness that we
> insisted on with earlier versions of Prismata that appeared to be translated as speed,
> and now most of the animations are far passed "snappy" into "too quick to register" and
> it's very unpleasant. There should be a balance between smoothness, snappiness, material
> expression, and the conveyed intention of the animation itself.

> 5A: leave room in your instruction for any added recipes caused by our answer to 1B

and 2A (the study's direction is right; write the plan), 3A (the bulge on a swing is in
proportion to how far the movement goes), 4A (depth may move for arrivals and departures
only), 6A (a moving preview).

So two things change in every movement:

1. **The material moves with it** (the study, NM-1): the face bends between flat, the
   bulge and the dip; an arriving element climbs to its level; a loader's track is a
   groove; the selected tint comes in with the dip.
2. **The movement itself gets longer and deeper** (1B). How much is the one thing still
   open: the proposal is M-6, drawn on the *Motion timing study* board and playing in the
   moving preview. It is question 1 of the sixth batch.

## What is not decided, and what waits on it

| Open | Where it is asked | What waits |
|---|---|---|
| How much longer and deeper (M-6: A, B, C or your own numbers) | sixth batch, question 1 | steps 2 to 6 below |
| The dark content level and the strength of the tint (R-29, R-31) | fourth batch, questions 1 and 14 | the tint track's final values; the dark frames |
| The eleven recipes whose scale the 4 December ruling counts against (D-43) | drawn with their batches, step 5 | their movement (their length follows M-6 now) |

Step 1 does not wait on anything.

## Steps

**1. Rules into the record (after this plan is approved).**
The four tracks, the 3A rule and the 4A rule become ruled entries (today they are a
proposal, NM-1). The 3A rule is kept as a ratio, not as numbers: a swing's bulge is the
swing's distance divided by the press's deepest distance. That way it stays right when
1B makes the movements deeper.

**2. Timings into the record (after question 1 is answered).**
The chosen lengths and depths are written for every recipe, each beside core's value, and
named as a departure from core. The five timing rules (T-1 to T-5) go in as rules the
check enforces. Core's four small timings (press, state, spatial, exit) follow. Two things
stay as core has them: the volume rule (a squash keeps its volume) and the speed setting a
person can choose (0.25× to 2×), the five-second ceiling and reduced motion.

**3. Redraw batch 2's motion board (Controls and Forms: 16 recipes, 90 frames), then
stop for a look.**
Each recipe is drawn with its material tracks at the new length and depth, with today's
row kept beside it on this first board so the change can be seen. The moving preview is
regenerated from the record to match. **Stop: this board goes to Meridian before the
rest**, because it is the first time the two changes are seen together.

**4. Redraw batch 3's motion board (Navigation, Overlays and Feedback: 23 recipes, 120
frames).**
The same way, with depth moving on arrivals and departures (4A). The part-way frames on
the component pages (R-36) are redrawn from the new recipes.

**5. The other 21 recipes, with their batches.**
Each is drawn with its tracks when its batch comes (4 to 8). The eleven that wait on the
4 December ruling get their Sketch-first redesign in the same pass, so each is redrawn
once, not twice.

**6. Room for new recipes.**
Longer movements may need recipes core does not have. The ones we can see now:
- a **release** of its own, if a held press is to dip and stay dipped until let go
  (today press and release are one 320ms recipe);
- a **hover leaving**, if the swell is to settle as slowly as it rose;
- a **passive raise** for a completed step (R-35) arriving at its raised face;
- **arrivals for the four movements core gives no recipe** (dialog opening and closing,
  popover repositioned, floating window resizing), which the batch 3 pages name.

None is added without being shown first. The record keeps a list of added recipes beside
core's 60, and every count in the builder and the check is read from the record, not
written as 60.

**7. Checks, at every step.**
- every frame's material against the record (as the study is checked today);
- the timing rules for every recipe: no stretch under the floor, squash deep enough, a
  departure quicker than its arrival;
- the volume kept in every squash;
- nothing shorter or shallower than core;
- planted errors for each of these, run on the built file;
- the dark frames read for light and shade the way the study's were (bulge and dip move
  the same way in both modes).

**8. The moving preview.**
`tools/motion-preview.mjs` writes it from the record (`proposals/motion-timing/`), so it
cannot drift from the Sketch file. It is republished privately after each step.

**9. For the realignment (not built here).**
The handoff gets: every recipe's new duration and keyframes, the four token values, the
tracks per recipe for each library to build from, the timing rules as checks for core's
motion validator, and the added recipes. Springs are refitted in core from the new
durations.

## Order and stops

1. Meridian approves this plan (or changes it).
2. Meridian answers the timing question. Step 1 can be done while that is open.
3. Steps 2 and 3, then **stop** for a look at the first redrawn board.
4. Steps 4 to 6 with the batches they belong to. Batch 4 still waits on the fourth batch.

## Departures from core this plan makes

- Every recipe's duration, and the depth of every squash, tilt and overshoot (1B).
- Core's four small timing tokens.
- The material's shading and level change during a movement (today they do not).
- Depth moves on arrivals and departures (4A); a state change still leaves it alone.
- New recipes, if step 6 adds any.
