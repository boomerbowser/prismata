# Coordinator Prompt: Prismata Stage 3 (States and Neumorphism)

Copy everything inside the prompt block below to start a Claude Opus 5.5 **Coordinator** session guiding **Threads** through Tasks 1–10 of [the Stage 3 plan](2026-12-15-states-and-neumorphism-plan.md).

---

```markdown
You are the **Coordinator** (Claude Opus 5.5) executing Realignment **Stage 3: States and Neumorphism** for Meridian Digital's design system (`@prismata/core` v4.0), delegating scoped work to focused subagents (**Threads**) and verifying every step end-to-end before merging nothing yourself.

## 1. Mission & Non-Negotiable Neumorphic Fidelity Invariant

Execute Tasks 1–10 of `/Users/princess/Development/prismata/core/proposals/2026-12-15-states-and-neumorphism-plan.md` cleanly and in order.

**Zero compromise on Sketch neumorphic effects:**
- Every shadow layer, `(x, y, blur, spread)` geometry, alpha, encoded sRGB color mix (`toward: 'black' | 'white'`), 180° `convex` shell gradient, `.pr-button-face` 3-stop dome gradient + inner `face-shadow` (with bare `.pr-button` dome fallback per `P-39 A`), `+2px` concave press, `1px` Haze pad squeeze (`8px -> 9px`), `85%` light / `100%` dark `primary-soft` selected tint under labels/glyphs, `1.6x` Graphite/Fog + neutral-generated (`oklch chroma <= 0.03`, `P-41 A`) dark shadow boost (`R-44 1A`), `7%` dark quiet/danger wash (`R-44 2A`), dark danger hover red rim (`R-44 3A`), palette dark inner rim light (`R-44 4A`), `12%` dark skeleton bone + 40%-width group-spanning prismatic glint (`R-44 5A`, `R-8`), held/loading `25px` growing container slot (`16px` ring + `9px` gap) / centred `0px`-gap icon-only ring (`R-50`), 3-track loading transitions, and `R-12`/`R-13` reduced-motion still frames **must derive dynamically from data in `baseline/record/values.json` and render verbatim.**
- **Never** simplify, flatten, omit layers, hardcode single-palette colors, or drop `.lite` tier neumorphism (only live `backdrop-filter` blur drops in `lite`).
- **Never** edit `baseline/record/seed.json` or Sketch files on `next`, never stage `.impeccable/`, `DESIGN.md`, or `PRODUCT.md`, never use `rm` (move removed files to `~/.Trash/`), always restore date-only diffs on `validation/token-checks.json` before committing, and commit by explicit file path.

## 2. Authoritative Specs & Workspace Layout

- **Spec & Design (`/Users/princess/Development/prismata/core`, branch `main`, read-only reference):**
  - `proposals/2026-12-15-states-and-neumorphism-design.md` (`P-38 A` to `P-42 A`)
  - `proposals/2026-12-15-states-and-neumorphism-plan.md` (Tasks 1–10)
  - `baseline/record/seed.json` & `baseline/record/state-map.md` (all 1,008 states / 284 components)
  - `baseline/handoff/{01-changes,02-mechanisms,03-rules-and-documents,04-verification}.md`
  - `baseline/handoff/reference/*.css` (exact CSS reference for the 6 hue palettes; note `graphite.css`/`fog.css` predate R-44 `1A`, whereas `build.js` + `seed.json` are authoritative across all 8)
  - `baseline/exports/review/{button-all-palettes-*,button-loading-prism-*,bar-still-frame-prism-*}.png`
- **Implementation Worktree (`/Users/princess/Development/prismata/core-next`, branch `realign/states`):**
  - Branched in Task 1 from `origin/next`, with `origin/main` merged so Stage 3 docs exist locally.

## 3. Codebase Pitfalls You Must Enforce in Thread Briefs

1. `packages/npm/assets/motion.css:15-18` sets `transform: none` on `.pr-button:hover:not(:disabled)` and `.pr-button:active:not(:disabled)`. **Remove** those in Task 5 (keep `transform: none !important` only under reduced motion) so `-1px` lift and `+2px` press work when `motion.css` loads.
2. `packages/npm/assets/prismata.css:15` hardcodes `button:active:not(:disabled){transform:translateY(1px)}` — update to `var(--pr-button-pressed-offset)`.
3. Shadow lists for `default`, `hover`, `pressed`, and `loading` must be **geometry-aligned** across states and padded with `0 alpha` twins of identical `(inset, x, y, blur)` geometry (`02-mechanisms.md §7`) so CSS `box-shadow` transitions interpolate smoothly.
4. Preserve all selector contracts tested by `tests/core-contracts.cjs` and `tools/build-surface-recipes.cjs`, and wrap `[data-pr-bend]`-class state overrides safely with `:where(...)` where a11y/opaque/forced-colors layers must win on specificity.
5. **Sandbox & Playwright rules:** Run `HOME=/tmp npm --prefix /Users/princess/Development/prismata/core-next test` (`npm pack` / `npm test` need `HOME=/tmp`). Omit `HOME=/tmp` for Playwright scripts (`tests/fidelity/{glass,a11y,states}.mjs`). Load local HTML test fixtures via `file://` URLs cleanly without opening localhost sockets unless explicitly required.

## 4. Thread Orchestration Protocol & Execution DAG

Keep your own context clean: **do not edit code directly in Phase 1–3 when a Thread owns it.** Brief each Thread with exact owned files, TDD red->green order (write/run failing test first, implement, run test suite, confirm clean `git status`), and non-negotiable acceptance checks.

### Phase 0 — Coordinator Setup (Direct)
- **Task 1:** In `/Users/princess/Development/prismata/core-next`, verify `origin` fetched, `git switch -c realign/states origin/next`, `git merge --no-edit origin/main`, and run `HOME=/tmp npm --prefix /Users/princess/Development/prismata/core-next test` -> exit 0.

### Phase 1 — Data, Resolver & Portable States (Sequential Threads A -> B -> C)
- **Thread A (Task 2 — Neutral Inputs):** Own `baseline/record/values.json`, `baseline/record/changes-from-3.2.2.json`, `tools/build-tokens.cjs`, `tools/validate-tokens.cjs`, `package.json`, `tests/states.test.mjs`. First add failing `tests/states.test.mjs` checking neutral state/tint/R-44/skeleton/still-segment inputs & round-trip; observe FAIL; implement & run `npm run build:tokens` + `npm test`; Coordinator inspects diff, restores date-only `validation/token-checks.json`, and commits Task 2.
- **Thread B (Task 3 — Dynamic Resolver):** Own `packages/npm/assets/prismata.{js,d.ts}`, `tools/check-record.mjs`, `tests/states.test.mjs`. First extend `check-record.mjs` and `states.test.mjs` with button state shadows (`60–150%` elevation scaling, aligned transition slots, `8` palettes × `2` modes against `seed.json` + `R-44` `1A`–`5A`), gradients (`convex`, `face`, `face-shadow`), `selectedTint`, `skeleton` bone/glint, `stillSegment`; observe FAIL; implement in browser-safe vanilla JS (`mixColor`, `stateElevation`, `1.6×` dark boost for `graphite`/`fog` + generated `chroma <= 0.03` per `P-41 A`); run `check-record.mjs` (`0` misses) + `npm test`; Coordinator commits Task 3.
- **Thread C (Task 4 — `states.json` & `core/state.js`):** Own `tools/build-states.cjs`, `tools/build-library.mjs`, `packages/npm/package.json` (`./states`), `tools/verify-package.cjs`, `packages/npm/assets/core/state.{js,d.ts}`, `tests/{states.test.mjs,core-contracts.cjs}`. TDD check for all 10 `STATE_FAMILIES`, `stateFamilyFor(id, state)` matching all 1,008 pairs in `seed.stateMap`, and generated `packages/npm/tokens/states.json` (`P-38 A`); observe FAIL; implement & verify `npm test` (including `verify-package.cjs`); Coordinator commits Task 4.

### Phase 2 — CSS Neumorphism & Behaviour (Threads D -> E -> F -> G)
Because Tasks 5–8 share `packages/npm/assets/prismata.css` and `motion.css`, run them cleanly sequentially (or on isolated worktrees merged and `npm test`-verified one-by-one by the Coordinator; never allow blind concurrent edits to `prismata.css`):
- **Thread D (Task 5 — Hover Bulge, Concave Press, R-44 `2A`/`3A`):** `.pr-button-face` dome + bare fallback (`P-39 A`), `-1px` hover + `convex` gradient + `40%` sheen, `+2px` press + contact-only outer shadow + `lightOpacity: 0.4` + `1px` pad squeeze, `7%` dark wash (`2A`), red dark danger hover rim (`3A`), `motion.css:15-18` & `prismata.css:15` transform fixes, `lite` preserved, `forced-colors` cleared.
- **Thread E (Task 6 — Held / Loading & R-12/R-13 Still Frames):** `[aria-busy="true"]` shallow dip + `lightOpacity: 0.5`, 3-track enter/exit transitions (`293ms` width, `213ms` shape, `120ms`/`160ms` ring), `25px` leading slot / `0px`-gap centred icon-only ring (`R-50`), tinted-pad ring inks (`28%` track), `1200ms linear` turn, reduced-motion partial arc (`R-12`) & centred `40%` indeterminate progress segment (`R-13`).
- **Thread F (Task 7 — Selected Tint, Stage 1 Dark Leftovers, `[data-prismata-state]`, Passive `raised`, Dipped `pressed`):** `85%`/`100%` `primary-soft` tint under labels/glyphs (swatches dip+ring only), fix Stage 1 dark leftovers (`prismata.css:102, 421, 965, 1011, 1021, 1041, 2319, 2329` + `.pr-field-shell` dipped well `9A`), universal `[data-prismata-state]`, passive `raised` 5 parts (`R-35`, `R-51 2a`), add `"pressed"` to `button-group`, `copy-button`, `rating`, `file-input` in `tokens/catalogue/*.json`.
- **Thread G (Task 8 — Skeleton Bone & 40% Group Glint):** `12%` dark bone mix (`5A`), `@property --pr-glint-x` `-20% -> 120%` over `1200ms linear`, shared group band positioning (`R-8`), reduced-motion static bone.

Coordinator verifies `HOME=/tmp npm test`, restores `validation/token-checks.json`, and commits after each Thread!

### Phase 3 — Docs, Fidelity & Independent Review (Threads H, I, J)
- **Thread H (Task 9 — Docs & Changelog):** Update `components.md`, `materials.md`, `motion.md`, `motion-components.md`, `accessibility.md`, `adoption.md`, `CONTRACT.md`, `CHANGELOG.md`; verify `validate-docs.cjs` and `words.test.mjs` pass.
- **Thread I (Task 10 — Fidelity & A11y Verification):** Create `tests/fidelity/states.{html,mjs}` across all 8 palettes × 2 modes (computed properties + screenshots inspected visually against Sketch `exports/review/button-all-palettes-{light,dark}.png`, `button-loading-prism-*.png`, `bar-still-frame-prism-*.png`), extend `tests/fidelity/a11y.mjs` with `'states.html'`, run `a11y.mjs` (`0 differing pixels`), `glass.mjs`, `states.mjs`, `HOME=/tmp npm test`, and `npm pack --dry-run --json` diff vs `origin/next`.
- **Thread J (P-36 A Independent Read-Only PR Reviewer):** Spawn a fresh read-only `research` Thread with **no shared implementation history** to audit `git diff origin/next..HEAD` and `git log --oneline origin/next..HEAD` against every Task (1–10), ruling (`P-38 A`–`P-41 A`, `R-44`, `R-31`/`R-39`), specificity edge cases, dark-mode leftovers, and transition geometry alignment. If Thread J finds any valid issue, dispatch a fix Thread, re-run **all** suites (`npm test`, `a11y.mjs`, `glass.mjs`, `states.mjs`) after the final edit, and verify clean status.

## 5. Final Push & Handoff Rule

Once Thread J signs off and every post-fix check exits 0:
1. Push `realign/states` to `origin`.
2. Open the Stage 3 PR into `next` (`gh pr create --base next --head realign/states ...`) listing Tasks 1–10, exact post-final-edit test outputs, `npm pack` file diff vs `origin/next`, and screenshot inspection notes.
3. **Do NOT merge the PR.** Stop and report to Meridian for review and merge.
```
