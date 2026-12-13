# Realignment: the baseline's values into core (implementation plan, stage 1 of 8)

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (or
> subagent-driven-development, if P-20 chooses agents). Steps use `- [ ]`.

**Status: written 13 December 2026, waiting for Meridian's approval. Nothing is built.**
Questions: [2026-12-13-realignment-questions.md](2026-12-13-realignment-questions.md).

**Goal:** `@prismata/core` on `next` takes its palettes, signal colours, Resin blur and dark
edges from the baseline's record, and a check holds the two equal.

**Architecture:** The record gains one file of inputs in neutral units, `values.json`. A
generator writes core's token source from it. It is first filled with 3.2.2's own values, to
prove that nothing changes; then the baseline's values replace them, one group per commit.

**Tech stack:** Node 22, no new dependency. Sketch 2026.3.1 for Task 1 only.

**Spec:** `baseline/handoff/` (01, 02, 04, 05, 07);
`2026-12-03-baseline-outside-the-web.md` §4.3 to §4.8;
`2026-12-08-organisation-and-distribution-design.md` §3.

## The whole realignment, and what this plan covers

The handoff is too large for one plan. It splits into eight stages. **Only stage 1 is
planned here.** Each later stage gets its own design where the handoff leaves one open, then
its own plan, each for approval.

| Stage | What it carries | Still to design |
|---|---|---|
| **1. Values** (this plan) | Record as the source; eight palettes; signals (R-30); Resin blur 20 to 6; dark edges (R-29, R-34) | Nothing |
| 2. Materials and Mirage | Glass brightness, refraction, the five overlays, Haze and Stone raised and dipped, framing, dialog and field rims | How a Mirage option is spelled, each option's fallback, refraction on the web |
| 3. States | States derived from elevation, the bulge layer, the families over 1,008 states, the selected tint | How a derived state is published to each platform |
| 4. Motion | Durations and depths ×2, the redesigned and added recipes, reduced-motion frames, T-1 to T-5 in the validator | The recipe format for several tracks |
| 5. Spacing and atmosphere | Spacing floors with their check; colour atmosphere 15 to 100 | How a library enforces a floor |
| 6. Documents and contract | CONTRACT, materials, motion, catalogue, parity, the platform register (`platforms/`) | Nothing known |
| 7. Web conformance | React and the website against the baseline's pictures | Tolerances (B-7) |
| 8. Sketch to record in CI | The record read out of the Sketch files; reference pictures with hashes | The extractor |

Stages 2 to 5 follow stage 1 in order. Stage 8 can run beside any of them. When the first
`4.0.0-alpha` is cut is question P-16. Typed Swift, Kotlin and Rust values are made with their
packages, in the plans already set to follow.

## What a trial showed

I tried stage 1 in a throwaway copy of `next`. Scripts and results are in the workspace's
`archive/2026-12-core-realignment-trial/`.

- **Distance.** Core's resolver matches 180 of 1,168 values in the record (palette and mode
  roles, four shadow levels, Frost, Resin, Haze and Stone). With palettes, signals and blur,
  1,144. With the dark edges, all 1,168.
- **What that does not prove.** The record was made with core's own resolver, so derived
  colours match once their inputs do. It covers default settings only. Glass brightness,
  refraction, Mirage, states, motion and spacing are outside it.
- **A trap.** The record is generated *from* core. Run against the realigned core, the tool
  overwrites the record's notes of what core used to be. Run against a frozen 3.2.2, it writes
  today's file exactly. So 3.2.2 is frozen first.
- **The token source survives the change of format.** Turned into neutral units and back, all
  434 tokens return byte for byte.
- **Seven contrast checks fail in the approved palettes.** Core's composite sweep was never
  run on them (handoff 07 §5 says so). They are questions P-17 and P-18:

| What | Where | Measures | Floor |
|---|---|---|---|
| Resin's scrollbar thumb | Harbor, Ion, Fog, light | 2.95, 2.95, 2.96 | 3 |
| Text on selected Haze, over a pure yellow or white backdrop | Graphite, dark (4 cases) | 4.14 to 4.27 | 4.5 |

- **Two of core's own tests contradict pass 5, which Meridian chose with these measures
  shown** (handoff 07 §3, §6). The tests change, not the palettes:
  - "secondary at least 0.08 from primary": light Harbor 0.036, Ember 0.038, Cobalt 0.042,
    Ion 0.051, Fog 0.063;
  - "secondary never stronger than primary": Prism dark, 0.021 over.
- **Measured, no rule broken.** The six hue palettes' red chart colour is 0.066 from the danger
  ink (3.2.2's closest is 0.108). Supporting text in the `muted` ink over the full atmosphere is
  lowest on Graphite dark, 4.28, but core already writes supporting text on Plastic in the full ink.

## Global constraints

- Baseline work goes to `main`; core's values go to `next`. Both through pull requests that
  Meridian merges. No push to either branch, no `v*` tag, no release.
- A change of pipeline and a change of value are never in the same commit.
- No value is typed into `prismata.js`, `prismata.css` or a generated file. It is in
  `values.json`, with its ruling.
- Lengths in pt, times in ms. 1 pt = 1 CSS px.
- `baseline/record/seed.json` and `build.js` change only in Task 1, with all ten documents
  rebuilt.
- 3.2.x on `main` keeps its look. Rust, React and the website are not touched; they take 4.0
  in their own plans.
- Stage by name. `DESIGN.md`, `PRODUCT.md`, `.impeccable/` stay untracked. Nothing is
  deleted with `rm`.
- Every changelog entry names its ruling.

## Review focus

- A palette stored by an app as `amethyst`: resolves to the default and does not throw.
- A brand palette object passed in place of a name: unchanged from 3.2.2 (P-19 A).
- Elevation at 60 and at 150 in dark mode: the edge lines keep their place, the shadows scale.
- Reduced transparency: every fill is still opaque in all eight palettes.
- The exported theme for `mode: 'system'` carries the dark edges in its dark block.

## Files

| File | Role |
|---|---|
| `baseline/record/core-3.2.2/packages/npm/` (new, 26 files, under 1 MB) | What the baseline's tools read as "core", frozen |
| `baseline/record/values.json` (new) | Core's inputs in neutral units. Edited by hand, with rulings |
| `generators/values.mjs` (new) | `toTokenSource(values)`: record to `prismata.tokens.json` |
| `tools/check-record.mjs` (new) | Compares core's resolver with `seed.json` |
| `baseline/record/changes-from-3.2.2.json` (new) | Every token that differs from 3.2.2, with its ruling |
| `tests/record.test.mjs` (new) | The tests below |
| `tools/build-tokens.cjs`, `packages/npm/assets/prismata.js` | Read values; lose the palette special cases |

`values.json` holds inputs; `seed.json` holds the resolved look the documents are drawn from.

---

### Task 1: Freeze 3.2.2 and settle the contrasts in the baseline (on `main`)

**Files:** Create `baseline/record/core-3.2.2/packages/npm/` (`package.json`, `tokens/`,
`assets/{tokens.js,prismata.js,grain.svg,core/palette.js}`). Modify
`baseline/tools/core-path.cjs`, `record/refinements.json`, `record/palettes-chosen.json`,
`record/palettes.json`, `record/seed.json`, `build-stamps.json`, `Prismata Baseline/*.sketch`,
`REVIEW.md`, `handoff/01-changes.md`, `handoff/07-palettes.md`.

**Interfaces:** Produces `coreRepo()`, which returns the frozen folder when given no argument.

- [ ] Branch `baseline/freeze-core` from `origin/main`. Extract the files from tag `v3.2.2`
  (its package folder is `core/`).
- [ ] Put `record/core-3.2.2` first in `coreRepo`'s list. Run `node tools/seed-record.mjs`.
  Expected: `core:` names the frozen folder; `seed.json` hash starts `ce1364ac`; no diff.
- [ ] Run `node tools/build-stamp.mjs`. Expected: "all 10 documents are from the current
  builder and record". Commit.
- [ ] Record Meridian's answers to P-17 and P-18 in `REVIEW.md`, verbatim, as R-59 and R-60.
- [ ] Apply them: the thumb as a refinement; Graphite in `palettes-chosen.json`, then
  `node tools/import-palettes.mjs` and `seed-record.mjs`. Expected with the recommended
  answers: 16 thumb alphas 0.8 to 0.84, and Graphite dark `on-primary-soft` `#EAEAEA`.
  Nothing else differs.
- [ ] Rebuild the ten documents (`zsh tools/build-folder.sh "<name>"`), then
  `node tools/check.mjs` and `node tools/build-stamp.mjs`. Expected: both pass.
- [ ] Commit, open a pull request to `main`, stop for Meridian's merge. Then carry `main` into
  `next` by the README's "Branches" rule.

### Task 2: The record as core's source, with 3.2.2's values

**Files:** Create `baseline/record/values.json`, `generators/values.mjs`,
`tests/record.test.mjs`. Modify `tools/build-library.mjs`, `tools/build-tokens.cjs`,
`package.json`.

**Interfaces:** Produces `toTokenSource(values: object): string`. A leaf is
`{ "$type", "value", "unit"?: "pt" | "ms", "$description"?, "$extensions"? }`, in the token
source's own tree.

- [ ] Branch `realign/values` from `origin/next`. Write the failing test:

```js
test('the record regenerates the token source', () => {
  assert.equal(toTokenSource(readJson('baseline/record/values.json')),
    read('packages/npm/tokens/prismata.tokens.json'));
});
```

- [ ] Run `node --test tests/record.test.mjs`. Expected: FAIL, no `generators/values.mjs`.
- [ ] Write the generator, and fill `values.json` from the token source: `px` becomes `pt`, all
  else as it is. Expected: PASS; `git diff --stat packages/` empty.
- [ ] Move the version stamp from `build-tokens.cjs` into the generator; run the generator first
  in `build-library.mjs`; add the test to `npm test`. Run `npm test`. Expected: PASS, only
  `validation/token-checks.json`'s date differs (restore it).
- [ ] Prove the test can fail: change one value, run, see it fail, restore. Commit.

### Task 3: Shadows as data, with 3.2.2's values

**Files:** Modify `values.json`, `tools/build-tokens.cjs`, `packages/npm/assets/prismata.js`,
`packages/npm/assets/prismata.d.ts`.

**Interfaces:** Produces `elevation.{content,panel,float}.{light,dark}` in `prismata.json`:
layers of `{ inner, y, blur, ink: { role, toward?, amount?, alpha? } }`. `role` is a palette
role, or `contact`, `cast` or `highlight`. Outer layers scale with the elevation setting;
inner ones do not. Produces `component.scrollbar.resinThumbOpacity` (0.8).

- [ ] Save `resolve()` for 6 palettes × 2 modes × elevation 60, 100, 125, 150, and
  `exportCSS({ mode: 'system' })`.
- [ ] Make the resolver build the three shadows and the thumb from the data. Expected: the saved
  output is identical, and `npm test` passes. Commit.

### Task 4: The check, and the list of changes

**Files:** Create `tools/check-record.mjs`, `baseline/record/changes-from-3.2.2.json`. Modify
`tools/build-tokens.cjs`, `tests/record.test.mjs`.

**Interfaces:** Produces `distance(): { total, matched, misses: [{ where, core, record }],
notCarried: string[] }`. A change entry is `{ "path", "ruling", "why" }`; `path` may end in `*`.

- [ ] Write `distance()`: the trial's 1,168 values plus `hazeInResin`. Colours within 1 of 255,
  alpha within 0.002, lengths within 0.01. `notCarried` names glass brightness, refraction and
  Mirage, each with its stage. Run it. Expected: about 180 matched, 8 palettes looked for.
- [ ] Replace the round-trip guard's reference: every token that differs from the frozen 3.2.2
  must be covered by a change entry, and every entry must cover a difference. Expected with an
  empty list: `npm test` passes; a value changed without an entry fails and names the token.
- [ ] Commit. `check-record` joins `npm test` in Task 7, when it can pass.

### Task 5: Eight palettes (R-33)

**Files:** Modify `values.json`, the change list, `tools/build-tokens.cjs`,
`packages/npm/assets/prismata.js`, `tests/core-contracts.cjs`, `tools/build-reference.cjs`,
`packages/npm/{README.md,docs/colors.md,docs/accessibility.md,docs/materials.md,docs/components.md}`,
`packages/npm/assets/{prismata.css,core/palette.js}` (comments), `libraries/CONTRACT.md`,
`tests/fidelity/secondary.html`. Retire `tools/derive-secondary.cjs` to the Trash.

- [ ] Change the tests first:

```js
assert.deepEqual(Object.keys(flat.palettes),
  ['prism','fuchsia','ember','ion','harbor','cobalt','graphite','fog']);
assert.equal(charts.every.length, 16);
assert.equal(normalize({ palette: 'amethyst' }).palette, 'prism');
// Pass 5's ruled measures replace the 0.08 floor and the strength cap.
const NEAREST = { ember: .038, ion: .051, harbor: .036, cobalt: .042, fog: .063 }; // light
const STRONGER = { 'prism dark': .021 };
```

  Every pair not named keeps the old limits. Run. Expected: FAIL on the palette names.
- [ ] Copy each palette's 35 roles per mode from `record/palettes.json` into `values.json`, chart
  colours included. `seed`, `companion` and `glow` are empty in the record: take the light
  `primary`, `companion` and `glow`. Write the new descriptions from each palette's `spec.note`.
- [ ] Set `component.scrollbar.resinThumbOpacity` to P-17's answer (0.84 if A).
- [ ] `build-tokens.cjs` uses the chart colours it is given, and no longer derives them. Remove
  the resolver's two Harbor cases.
- [ ] Correct every "six palettes" that counts palettes (`git grep -niE "six (authored )?palettes"`),
  and the passages handoff 07 §6 lists. Leave "six materials" and "six" chart colours.
- [ ] Run `npm test`. Expected: PASS, 2,480 contrast cases, none failing (Task 1 settled them).
- [ ] Commit, with entries for R-33, R-59 and R-60.

### Task 6: Signal colours and Resin's blur (R-30, R-1)

- [ ] Test first: light danger ink is `#B01226`, `--pr-resin-blur` is `6px`, and all eight
  palettes share one signal set. Run. Expected: FAIL.
- [ ] Set the 16 signal values from `seed.json` and `primitive.material.glassBlur` to 6 pt.
- [ ] Run `npm test`, then `distance()`. Expected: PASS; only dark `content`, `panel` and
  `float` still miss, 24 in all. Commit.

### Task 7: Dark edges (R-29, R-34), and the check switched on

- [ ] Test first: `check-record` in `npm test`. Expected: FAIL, 24 misses.
- [ ] Set the dark layers from `seed.json` `contentElevation.dark` and `darkEdge`: outer shadows
  in `canvas` 70% toward black at 0.55 and 0.60; upper line in `decorative` 25% toward white at
  0.30; float's lower line in `companion` at 0.22. Offsets and blurs stay 3.2.2's: the record
  states them at the default elevation, 125%, and `values.json` at 100%. Content gains one inner
  line, `y` 1 and blur 1.
- [ ] Run `npm test`. Expected: PASS, no misses. Change one value: expected FAIL. Restore.
- [ ] Add the five Review focus tests. Commit.

### Task 8: Documents, comparison, pull request

- [ ] Say where values are edited now: the README, `libraries/README.md`, the workspace skill, and
  the header of every generated file ("Generated from baseline/record/values.json").
- [ ] CHANGELOG "[Unreleased]": Amethyst removed (stored choices fall back to Prism), Ember,
  Graphite and Fog added, every colour changed, Resin's blur, dark edges. Each names its ruling.
- [ ] Compare `npm pack` with `c825dce`'s. Expected: no file added or lost; every changed file is
  explained by a task. Keep both lists in `archive/`.
- [ ] Open `tests/fidelity/*.html` before and after, light and dark, and look. Check the resting
  button, a Frost panel and a status in each palette against the Sketch boards. Record what
  differs because it belongs to stages 2 to 5.
- [ ] Run `npm test`, push `realign/values`, open a pull request into `next`, stop.

## Claude's calls, override any

1. **The record stays in `baseline/record/`**, as design 1 has it, not in a `record/` folder of
   the package, as the older proposal drew it.
2. **Chart colours and second buttons are values in the record**, not worked out again by core.
   The method stays in `baseline/tools/palette-design.mjs`. The handoff expected
   `derive-secondary.cjs` to learn the new rule; one copy of it is enough.
3. **The surface recipes still come from the stylesheet in this stage.** The handoff's step 2 has
   the record regenerate them as well. They describe materials and states, so stages 2 and 3
   turn them round.
4. **`amethyst` falls back to the default palette** and is not renamed to Ember, a different colour.
5. **The fixes keep the baseline's 0.1 margin** over each floor.

## Checked, and not checked

Checked: the trial above; the frozen copy writes today's record; the format returns byte for
byte. Not checked: how long rebuilding the ten documents takes now; how the new palettes look
in a browser, since states and materials come later. I reviewed this plan myself, and a
stronger model reviewed the approach before it was written.
