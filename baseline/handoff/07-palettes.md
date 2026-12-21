# The palettes: how each is built, and its measures (R-33)

This is the palette design Meridian chose on 5 December 2026 ("A: pass 5"), described as it
was put to them. It was the palettes-2 proposal's `PROPOSAL.md`. That proposal is retired
(R-56, 7 December 2026): it is ruled and built, so its folder is gone and what the baseline
still needs from it is here and in the record. Sections 1 to 7 below, and the lead before
them, are carried over word for word; only the name of the values file is changed to where
the values now are.

"Pass 3" and "pass 4" are earlier versions Meridian saw before choosing pass 5. Their
drawings went with the proposal; their figures stay here because the chosen design is
explained against them.

| Where | What it is |
|---|---|
| `record/palettes-chosen.json` | The chosen design, value for value as drawn: each palette's spec, its core entry, all 61 roles in both modes, elevation, contrast and measures. Never edited. |
| `record/palettes.json` | The eight entries in core's own palette shape, copied from the file above by `tools/import-palettes.mjs`. |
| `record/seed.json` | All 61 roles per palette and mode, resolved by core's resolver. |
| `tools/palette-design.mjs` | The method: a palette's spec turned into its entry (the kindred second colour, the white-label second button, Fog, Graphite). `--verify` proves it still makes the chosen design. |
| `tools/check.mjs` | Holds the record to the chosen design, value for value. |
| `REVIEW.md`, 7 December (R-56) | Meridian's words on every pass, verbatim. |
| `questions/2026-12-05-palettes-2-pass-N-…` | What was put to Meridian at passes 2 to 5. |

## 0. What pass 5 answered

**What Meridian answered (5 December 2026, recorded word for word in the baseline’s `REVIEW.md`):**

> "Pass 3's lighter button but with a light label instead of a dark label"

**The answer first.** A second button that is lighter than the main one, a light label on it, and core's contrast floor cannot all hold at once. A white label on pass 3's lighter buttons measures 3.63 to 3.77 to 1, and the floor for a button label is 4.5.

- **Not drawn:** a white label on pass 3's fills exactly as they were. Core's accessibility rule forbids it: "Normal reading/control text must meet at least 4.5:1 against its actual background" (`accessibility.md`).
- **Drawn instead:** pass 3's second colour with a white label, darkened only as far as that label needs. It is the lightest second button a white label can sit on.
- **The cost, plainly:** to carry a white label the button ends up at about the main button's depth, so it is no longer really the lighter one, and in four palettes (Harbor, Ember, Cobalt, Ion) the two buttons now look alike. Section 4 has the figures.

**What changed since pass 4, and nothing else:**

- **One role changed, in light mode only:** `secondary`, in the seven palettes that have a hue. Its label stays white. Every other role, all of dark mode and all of Graphite are identical to pass 4, checked role by role.

## 1. The eight palettes as they now stand

| Palette | Main colour | Second colour | Light main / second | Dark main / second |
|---|---|---|---|---|
| Prism | violet 294° | purple 312° | `#7C4FD8` / `#955EB5` | `#B8A5F9` / `#B078D1` |
| Fuchsia | rose-fuchsia 354° | plum 336° | `#C22879` / `#AC5699` | `#F98CBA` / `#C870B4` |
| Ember | copper 54° | rust 41° | `#AA5915` / `#B85A35` | `#F99956` / `#D17654` |
| Ion | lime green 130° | olive 114° | `#568018` / `#737A31` | `#8BCB32` / `#8E9552` |
| Harbor | sea-glass jade 174° | deep teal 192° | `#19846D` / `#34807D` | `#36D0AE` / `#589C99` |
| Cobalt | cerulean 234° | petrol 216° | `#187BA7` / `#357E90` | `#53C1F9` / `#5799AA` |
| Graphite | ink | grey | `#222222` / `#5B5B5B` | `#EBEBEB` / `#989898` |
| Fog | slate 204° | warm grey 24° | `#5D777A` / `#876F6D` | `#9FBABD` / `#A38B89` |

Settled by your answers, and drawn so:

- **Eight palettes,** named Prism, Fuchsia, Ember, Ion, Harbor, Cobalt, Graphite and Fog.
- **The second colour is Kindred:** a neighbour of its main colour, up to 18° away, leaning away from the nearest signal colour.
- **Ion sits at 130°.** The wheel is uneven because of it: Ember to Ion is 76° and Ion to Harbor is 44°.
- **Fog** is a slate with a warm second colour, at most 0.03 chroma.
- **Graphite's** main button is ink.
- **Dark-mode buttons** are bright and fully coloured.

## 2. The second button in light mode

**Why the request cannot be drawn as worded.** The label on a button is 16px at weight 750 in the record. That is below the size the contrast standard counts as large text (about 19px bold), where 3 to 1 is allowed, so the floor is 4.5 to 1. Core gives no size of its own: "Use the standard's definitions and exceptions" (`accessibility.md`).

| Label on pass 3's lighter fills | Measures | Floor |
|---|---|---|
| Pass 3's near-black label | 4.85 to 4.94 | 4.5 |
| A white label | 3.63 to 3.77 | 4.5 |
| A light label tinted like the canvas | 3.42 to 3.52 | 4.5 |

White is the lightest label there is, so no light label passes on those fills.

**How this pass is built:**

- **Pass 3's second colour, with a white label.** The same hue and the same 0.7 strength as pass 3.
- **Darkened only as far as the white label needs.** Each fill starts at pass 3's depth and goes darker until white reaches 4.6 to 1 (the floor plus a 0.1 margin), then stops.
- **Dark mode is untouched.** There the second button already has a dark label on a fill deeper than the main one, as you saw in passes 3 and 4.

| Palette | Main button (L) | Pass 3's second (L) | **Pass 5's second (L)** | White label | Main vs second |
|---|---|---|---|---|---|
| Prism | `#7C4FD8` (0.55) | `#A56DC5` (0.63) | **`#955EB5` (0.58)** | 4.62 | 0.083 |
| Fuchsia | `#C22879` (0.55) | `#BC65A9` (0.63) | **`#AC5699` (0.58)** | 4.62 | 0.085 |
| Ember | `#AA5915` (0.55) | `#CA6945` (0.63) | **`#B85A35` (0.57)** | 4.61 | 0.038 |
| Ion | `#568018` (0.55) | `#848B43` (0.61) | **`#737A31` (0.56)** | 4.61 | 0.051 |
| Harbor | `#19846D` (0.55) | `#48928F` (0.61) | **`#34807D` (0.55)** | 4.64 | 0.036 |
| Cobalt | `#187BA7` (0.55) | `#478FA1` (0.61) | **`#357E90` (0.56)** | 4.63 | 0.042 |
| Fog | `#5D777A` (0.55) | `#977E7C` (0.62) | **`#876F6D` (0.56)** | 4.64 | 0.063 |
| Graphite | `#222222` (0.25) | `#5B5B5B` (0.47) | `#5B5B5B` (0.47), unchanged | 6.79 | 0.219 |

L is lightness (0 black, 1 white). "Main vs second" is how far apart the two buttons' colours are: about 0.02 is barely visible, 0.10 is plainly another colour.

**Today's palettes do the same thing.** Their second buttons also carry a white label on a fill at about the main button's depth (L 0.50 to 0.59, label 4.60 to 6.16). They stay apart because today's second colour is a different hue altogether. With a neighbouring hue, depth was doing most of the separating, and a white label takes the depth away.

## 3. The measures

| Measure (OKLab ΔE; higher is more distinct) | Today (six) | Pass 3 | Pass 4 | **Pass 5** |
|---|---|---|---|---|
| Closest two main colours, light / dark | 0.075 / 0.024 | 0.074 / 0.103 | 0.074 / 0.103 | 0.074 / 0.103 |
| Weakest main vs second colour, light | 0.083 | 0.071 (Harbor) | 0.087 (Ember) | **0.036** (Harbor) |
| Weakest main vs second colour, dark | 0.089 | 0.113 | 0.113 | 0.113 |
| Weakest soft pair, light / dark | 0.014 / 0.041 | 0.058 / 0.063 | 0.058 / 0.063 | 0.058 / 0.063 |
| Nearest signal to a button, light | 0.077 | 0.091 | 0.073 | **0.091** (Harbor's main button) |
| Nearest signal to a button, dark | 0.028 | 0.064 | 0.064 | 0.064 |
| Nearest signal to a soft form, light / dark | 0.023 / 0.044 | 0.036 / 0.058 | 0.036 / 0.058 | 0.036 / 0.058 |
| Closest buttons across palettes, light / dark | 0.027 / 0.014 | 0.032 / 0.030 | 0.030 / 0.030 | 0.033 / 0.030 |
| Second colours identical to another palette's main colour | none | none | none | none |
| Contrast pairs below floor, per mode | 0 of 240 | 0 of 320 | 0 of 320 | **0 of 320** |

The second button itself, in light mode, in the palettes that have a hue:

| | Today | Pass 3 | Pass 4 | **Pass 5** |
|---|---|---|---|---|
| Label | white | near-black | white | **white** |
| Label's contrast (floor 4.5) | 4.60 to 6.16 | 4.85 to 4.94 | 6.57 to 7.63 | **4.61 to 4.64** |
| Lightness (main button: 0.55; today 0.49 to 0.55) | 0.50 to 0.59 | 0.61 to 0.63, lighter | 0.47, deeper | **0.55 to 0.58, about level** |
| Weight against the page (main button: 4.3 to 5.1; today 4.5 to 6.1) | 4.3 to 5.8 | 3.4 to 3.5 | 6.2 to 7.1 | **4.3 to 4.4** |

**What it gains over pass 4:**

- **The second buttons are clear of the signal colours again.** In the palettes with a hue, every one is at least 0.112 from every signal ink, where pass 4's Ember and Ion were 0.073. (Graphite's grey, unchanged in every pass, is 0.099.) The nearest signal to any button is back to pass 3's 0.091.
- **Save draft is no longer the heavier button.** It weighs about the same against the page as Publish (4.3 to 4.4, against 4.3 to 5.1).
- **The label is white, as on every main button and as today.**

## 4. Weak points of this pass

- **In four palettes the two buttons look alike.** Harbor 0.036, Ember 0.038, Cobalt 0.042 and Ion 0.051, where today's weakest pair is 0.083 and pass 4's was 0.087. Both labels are white, so the label no longer helps tell them apart either. On the boards:
  - Harbor (jade and teal), Ember (copper and terracotta) and Cobalt (blue and teal) are hard to tell apart at a glance;
  - Ion (green and olive) and Fog (slate and warm grey) are told apart by hue;
  - Prism and Fuchsia (0.083 and 0.085) read clearly as a main button and a softer one.

  Core's own note is that a button's rank "comes from placement" (`palette.js`), not from its colour, so the pair still works where Publish and Save draft sit in their usual places. Where one appears alone, its colour says less about which it is.
- **The second button is not really lighter.** It sits level with the main button in Harbor, Cobalt, Ion and Fog (within 0.01), and 0.02 to 0.03 above it in Prism, Fuchsia and Ember. That is as light as a white label allows.
- **Neither more colour nor a larger hue lean fixes the alike pairs.** These are estimates from sweeps, not in `record/palettes-chosen.json`:
  - at full strength, Ember's pair rises to 0.066 with a brighter orange-red (0.111 from the danger red), and the other three do not improve (0.031 to 0.038);
  - Harbor's and Cobalt's second colours would have to lean 45° to 50° to match today's 0.083. By then Harbor's second colour is among Cobalt's blues, which is no longer a neighbour;
  - Ion's reaches 0.08 at a 36° lean, which puts it on the attention colour's hue, inside the 21° margin kept from every signal colour.
- **The white label has little room.** It measures 4.61 to 4.64 against 4.5. The fill cannot be made any lighter later without failing.
- **Cobalt's and Harbor's second colours are the closest two buttons of different palettes** (0.033). Today's closest is 0.027.
- **Carried over, unchanged:**
  - Fog and Harbor are the closest two main colours (0.074 in light mode);
  - the second colour's soft chip is pale in light mode.

## 5. Contrast

- **The same 40 pairs per palette and mode:** text, Haze compositing, the field, actions, 3:1 controls and charts. That makes 320 per mode, all drawn on the Overview boards. **None fails.**
- Core's `checkPalette` passes for all 16 palette-modes, and so does the resolver's `audit` (192 pairs).
- **The white label on the second button** measures 4.61 (Ember, Ion) to 4.64 (Harbor, Fog) in the palettes with a hue, and 6.79 on Graphite, against a 4.5 floor.
- **The tightest label pairs in light mode** are Harbor's main button label at 4.60 and the second button labels above.
- **The second button against the page** measures 4.30 to 4.37 in the palettes with a hue, against the 3 to 1 floor for a control.
- **Not measured yet (plan stage):**
  - core's `validate-tokens` composite sweep;
  - text over the brightest point of each palette's own atmosphere;
  - chart colours against the signal colours. The six hue palettes' shared chart set sits on the signal hues, as it does today.

## 6. Core rules this departs from

Rebuilt for this pass. Two items are smaller than in pass 4: the chroma cap (item 3) now holds in light mode, and the light-mode second fill now follows core's "only as far as its ink needs" (item 6).

1. **"Harbor retains mapped values from the original generated palette."** and **"The six palettes above are authored."** (both colors.md). All are regenerated by one rule, and Harbor's retained values go.
2. **Core is written for six palettes.** colors.md, accessibility.md ("1,860 contrast cases are computed across all six palettes"), materials.md and components.md ("across all six palettes and both modes"), the README and `palette.js`'s header all say six. Eight changes each count and the gates that compute them.
3. **"Its chroma is capped at the primary's in the same mode … never more saturated, and never louder, than the primary"** (colors.md). The second colour is over the cap in one place: Prism in dark mode (0.140 against 0.119). Ember in light mode is 0.132 against 0.129, which is inside the 0.003 allowance core's own test gives generated palettes (`tests/core-contracts.cjs`).
4. **The secondary is "the palette's companion given tested tones", derived by `actionRoles`** (`tools/derive-secondary.cjs`). It is now derived from the kindred hue. `derive-secondary.cjs --check` would fail until it learns the rule.
5. **"Prism, Fuchsia and Amethyst emphasize violet/magenta away from conventional traffic-light statuses. Cobalt and Ion provide blue/cyan alternatives."** (colors.md). Ember is a copper between danger and attention; Ion is a green between attention and success.
6. **"The fill moves only as far as its ink needs; no ground moves"** (colors.md, of the second button):
   - every ground moves, because each palette's canvas and surfaces are rebuilt on the shared ladder;
   - in dark mode the second fill sits on its own lightness step, deeper than its dark label needs (the label measures 5.79 to 6.49 against 4.5);
   - in light mode the second fill now does what the rule says: it moves only as far as its white label needs.
7. **The resolver's Harbor special cases** (`prismata.js`: `content-muted` and `content-own-text` use `text` when the palette is `harbor`). Dropped: every palette uses its own `muted` and `on-primary-soft`, which now pass for Harbor like the rest.
8. **The palette generator's defaults** (`palette.js` `generatePalette`): companion at the seed + 75°, glow at − 100°, fills at L ≤ 0.62 and ≥ 0.72, soft forms at 0.92 and 0.32. The authored palettes would no longer match what the generator makes from a brand.
9. **Core's generator gives every action fill at least 0.04 chroma, and stops a dark-mode fill at the first lightness that passes** (`palette.js` `actionPair`). Graphite's buttons are true greys on their own steps: ink in light mode and near-white (L 0.94) in dark.
10. **Chart series start 30° on from the palette's own seed hue** (`component.chart.seriesHueOffset` in tokens.md; `tools/build-tokens.cjs`). Ion's start from 114°, not from its own 130°, so the six hue palettes keep one shared set of six chart colours. Graphite and Fog share a second set of six, by the same rule from their own hues.
11. **"The user-approved Prismata visual baseline is the acceptance standard for this design system"** (`AGENTS.md`, with its four reference screenshots). Every palette's look changes. The Sketch baseline is already superseding that authority.
12. **Palette names and descriptions in `tokens/prismata.json`.** Amethyst becomes Ember; Graphite and Fog are new; every description is rewritten.

## 7. Claude's calls (override any)

1. **Read as light mode only.** Pass 4's question, and pass 3's "lighter button", were about light mode. In dark mode every button has a dark label on a bright fill, as you answered in pass 2 (9A).
2. **"Light label" drawn as white.** A tinted light label measures lower than white, so it would force the fill darker still.
3. **Only the depth moved.** Hue and strength are pass 3's.
4. **The label stops at 4.6, not 4.5.** The 0.1 margin keeps it above the floor after rounding to a hex value.
5. **The version as worded is not in the Sketch file.** It fails the floor; its figures are in section 2.
6. **Graphite left alone.** Its second button already has a white label.
7. **Dark mode, the soft forms and every other role left as passes 3 and 4 drew them.**
8. **The kindred lean is 18°, away from the nearest signal colour, and never within 21° of one** (from pass 3).
9. **Ion's chart colours stay on the set the other five hue palettes share** (section 6, item 10).
10. **Every other call from passes 1 to 4** stands: the ladder, the glow, the companion colour, Fog's hue and strength as answered, Graphite's greys.

## 8. How it is checked now

- **The record against the chosen design:** `tools/check.mjs` compares every colour and
  elevation of every palette and mode in `record/seed.json` with
  `record/palettes-chosen.json`, and each entry in `record/palettes.json` with the chosen
  design's entry. It also fails on any swatch or style of a palette that left.
- **The method against the chosen design:** `node tools/palette-design.mjs --verify` works
  every palette out again from its spec and core, and fails unless each is the chosen design
  whole.
- **The drawings against the record:** the rest of `tools/check.mjs`, on the ten documents
  of `Prismata Baseline/`.
- **No longer run:** the proposal's own drawing (`palettes-2.sketch`) and its check of 758
  assertions went with the proposal. They checked the proposal's file, not the baseline.
- **Not checked, as at pass 5:** how the palettes look in the web libraries or on devices.
