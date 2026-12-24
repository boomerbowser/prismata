# Native, television, sound and haptic additions

The baseline's additions for native systems, drawn for Prismata Rust's plan entry U-8 on Meridian's
words of 21 December 2026. The rulings are R-68 to R-75 in `../REVIEW.md`. All of it is
ruled (`status` in `../record/native.json`).

Every state of every new part is drawn, in light and dark.

## What to open

| Document | Holds |
|---|---|
| `Native entries.sketch` | 26 entries for touch, desktop and system surfaces; the select's native form; the new parts in all eight palettes |
| `Native blocks.sketch` | The 12 blocks for phone, tablet and desktop |
| `Television.sketch` | Room distance, the focus treatment, the television entries, the 4 television blocks and settings at room distance |
| `Native motion.sketch` | The 11 recipes as frames, and motion by device |
| `Sound and haptics.sketch` | Both sound libraries, their volumes and the platforms that play them; each cue's haptic pattern, and what each platform is asked for |
| `preview/haptics.html` (here) | The haptic patterns to feel, through a phone, a controller or a computer's speakers. `node tools/haptics-phone.mjs` plays them at every strength on an Android phone attached by USB |
| `preview/index.html` (here) | The cues to hear and the recipes to see. The boards are the design; this page plays what they cannot |

The boards use the baseline's own builder, read as it is. The ten approved documents, `build.js` and
the record are not changed. Every number they do not hold is in `../record/native.json`. The documents are
in `../Prismata Native/` and their pictures, at half size, in `../record/native-boards/` once fetched
(`node baseline/tools/boards-archive.mjs fetch`).

## What each plan row got

| Plan row | Answer drawn |
|---|---|
| X-3, entries | 29 drawn: 26 on the entries boards and 3 on the television's. The thirtieth, the sound and haptic cues, is the sound and haptic boards |
| X-3, blocks | All 16. Grouped settings has a phone, a window and a room form |
| X-4 | 11 recipes. Ten have a duration, a fitted spring and material tracks; `keyboard-track` follows the system |
| X-5 | Four tiers and four device profiles. How many surfaces may move at once is still measured by S-07 |
| X-6 | One factor of two on a 1080-line television, and a safe area of 96 by 60 |
| X-7 | Two libraries of 16 cues: `main`, small performed actions, and `gentle`, smooth tones for anyone the main one sets on edge. Every volume can be set. Core exports both for every platform |
| X-8 | A pattern for each cue, and what nine kinds of device are asked to play for it |
| Q-7 | The ring, a rise of 8 and the hover swell |
| I-2 | The system's picker up to 7 plain options, Prismata's sheet or menu to 12, a search past 12 |

## Calls made while drawing, any of which can be changed

1. **A focused card does not grow.** Other televisions enlarge it. Meridian's rule that every scale
   keeps its volume (MD-43) forbids that, so it rises and swells instead.
2. **Focus on a television borrows the hover swell**, because there it is the pointer. A row in a panel
   rises 4, and a control inside a bar only swells, so both keep the spacing floors.
3. **The ring's core is drawn last on a television.** The baseline draws it first, and the swell's
   shading then washes over it. The approved boards are not changed.
4. **Shelf cards are Frost.** The plan said Haze, which may not sit on Plastic (R-10).
5. **A swiped row gives up its fill and keeps its words still**, as core's travel policy asks.
6. **A sheet has no tilt**, unlike the drawer, because a finger may take it at any moment.
7. **A sheet at peek or half has no overlay.** The content behind it is still in use.
8. **The command window has no overlay.** It sits over other applications.
9. **A desktop title bar is 80 tall**, which is what a 44 control needs under the 16 floor, with 2 to
   spare on each side for a pressed one. Most
   systems' own are 40 to 52.
10. **Ten haptic cues play by default.** Press, release, focus, arriving and a sheet's coming and going
    are drawn and off, so a hand is not buzzed by everything.
11. **Focus and arrival sounds are 6 quieter** than the rest, since they come most often.
12. **The gentle library keeps some moments silent**: the finger coming up, and steps along a slider. Those
    repeat, and a repeated pattern is what misophonia reacts to, at any loudness.
13. **A press has two cues**, `tap` going down and `release` coming up, so the vocabulary is 16.
14. **Arrivals, departures and outcomes may last 450ms.** The old limit was the duration tokens (213 and
    293ms), too short for a panel to travel and come to rest.
15. **`danger` is a refusal**: the locked drawer. It no longer also stands for something destroyed, which
    is a different action and would want its own cue.

## Not settled by a drawing

- **The gentle library has not been heard by anyone with misophonia.** It follows the consensus definition
  ([Swedo and others, 2022](https://doi.org/10.3389/fnins.2022.841816)), and everybody's triggers are their
  own. It is not a treatment, and should not be described as one.
- **The sounds have been judged on Meridian's own speakers only.** Spike S-10 listens on phones,
  televisions and headphones. They are also checked for softness (attack, energy
  above 4 kHz, peak) and for the shape of each action: on ends on its catch, off begins by letting go,
  an arrival comes to rest, a refusal stops short. If a voice does not
  convince, a recording of the real thing can take its place (design 07 §4.4). Spike S-10 listens on
  real speakers.
- **The haptics have been played on one phone, a Pixel 6 Pro**, at every strength. An iPhone, a trackpad, a pen and a controller have not been tried, nor whether an iPhone's System Haptics switch silences Core Haptics. Every name and version is
  checked against Apple's, Google's, Microsoft's, Mozilla's or the kernel's reference. Spike S-09 confirms
  each one from a running build.
- **Icons.** The set has none for a passkey, a cast target or a remote's select key. The boards use
  `lock`, `volume` and `ring`.
- **The `attach` icon imports off-centre in Sketch.** Its drawing sits in a rotated group that the
  importer loses. No approved board uses it, so only the first new board that does would show it.
- **Reduced transparency and forced colours** are not drawn. The parts are existing surfaces and take
  those surfaces' own fallbacks.

## Checks

`node tools/check.mjs` runs the baseline's own spacing audit on every part, holds each dark shadow to
one the approved documents already cast, keeps the television's words inside the safe area, looks for
a light and a dark board of each, and confirms the approved baseline is as committed.
`node tools/data.mjs` holds the recipes to T-1 to T-5 and the volume rule, and the cues to their
length. `zsh tools/build.sh` draws the documents again.
