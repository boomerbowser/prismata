# Questions for Stage 3: states and neumorphism

Answers look like `38A, 39A, 40A, 41A, 42A`. Recommendation is listed first (**A**) on every question.

---

### P-38. How derived states are published to every platform
- **A (Recommended):** Publish neutral derivation recipes (`control.states`, `selectedTint`, `darkProposals`, `skeleton`, `progressBar`), the 1,008-state family map, **and** default-elevation resolved layer arrays (`light` & `dark` across all 8 palettes) in `packages/npm/tokens/states.json`, while `packages/npm/assets/prismata.js` resolves all `--pr-button-*` / `--pr-state-*` CSS variables dynamically across `elevation` (`60–150`). Native libraries (SwiftUI, Compose, Rust) get both exact neutral formulas and pre-resolved verification data without parsing CSS.
- **B:** Publish only pre-resolved default-elevation tokens (`elevation: 125`), omitting live `elevation` scaling on state shadows for non-web platforms.

### P-39. Hover bulge layer markup on buttons (`.pr-button-face`)
- **A (Recommended):** Canonical `<span class="pr-button-face">` inside `.pr-button` paints the full-width 3-stop dome gradient and inner `face-shadow` above the Haze pad (`::before`) and behind labels, while bare `.pr-button` markup without `.pr-button-face` gracefully falls back to the shell's `convex` gradient + hover shadows + `::after` light so existing HTML works without breakage (full 3-layer dome requires `.pr-button-face`).
- **B:** Require `<span class="pr-button-face">` in every button, with no fallback dome gradient for bare `.pr-button` elements.

### P-40. State-family hooks across the 1,008 catalogue states
- **A (Recommended):** Support both automatic native/ARIA selectors (`:hover`, `:active`, `:disabled`, `:checked`, `[aria-busy="true"]`, `[aria-pressed="true"]`, `[aria-selected="true"]`, `[aria-current]`) and a universal `data-prismata-state="rest|convex|dipped|selected|held|quiet|raised|lift"` attribute on Prismata surfaces, backed by a shared family lookup helper in `packages/npm/assets/core/state.js` (`stateFamilyFor(componentId, stateName)`).
- **B:** Rely on native pseudo-classes and ARIA attributes only, without `data-prismata-state`.

### P-41. R-44 `1A` (`1.6×` dark neumorphic boost) on generated brand palettes
- **A (Recommended):** Apply the `1.6×` dark boost to authored `graphite` and `fog` as ruled in `R-44`, and also apply it automatically to low-chroma generated brand palettes (`oklch chroma ≤ 0.03`) where neutral surfaces need the same extra depth.
- **B:** Apply `1.6×` boost strictly to `graphite` and `fog` dark only, even if a consumer generates a custom neutral grey palette with `generatePalette({ seed: '#222222' })`.

### P-42. Next step after answers
- **A (Recommended):** Write the task-by-task Stage 3 implementation plan (`2026-12-15-states-and-neumorphism-plan.md`) on this branch for approval before editing code on `realign/states`, keeping an independent `research` review subagent before opening the implementation PR into `next`.
- **B:** Skip a separate written plan and start implementing Stage 3 directly on `realign/states` from the approved design, with a review subagent before PR.

## Meridian's answers to P-38 to P-42 (15 December 2026)

> 38A, 39A, 40A, 41A, 42A

- **P-38 A.** Publish neutral state derivation recipes, the 1,008-state family map, and default-elevation resolved layer arrays (`8` palettes × `2` modes) in `packages/npm/tokens/states.json`, while `packages/npm/assets/prismata.js` resolves CSS `--pr-*` tokens dynamically across `elevation` (`60–150`).
- **P-39 A.** Canonical `<span class="pr-button-face">` paints the full dome gradient and inner `face-shadow` above `::before` and below labels, with a shell-level `convex` dome fallback for bare `.pr-button` markup.
- **P-40 A.** Support both native/ARIA selectors and the universal `[data-prismata-state="rest|convex|dipped|selected|held|quiet|raised|lift"]` attribute backed by `stateFamilyFor()` in `packages/npm/assets/core/state.js`.
- **P-41 A.** Apply the `R-44 1A` `1.6×` dark boost to authored `graphite` and `fog`, plus generated neutral brand palettes (`oklch chroma ≤ 0.03`).
- **P-42 A.** Write the task-by-task Stage 3 implementation plan (`2026-12-15-states-and-neumorphism-plan.md`) on `design/states` for Meridian's approval before editing code on `realign/states` (keeping an independent `research` review subagent before opening the implementation PR into `next`).
