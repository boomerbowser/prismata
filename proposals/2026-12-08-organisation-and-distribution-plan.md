# Prismata's local layout, and the baseline into core: implementation plan (design 1, plan 1)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to carry
> this plan out task by task in one session (P-7 asks Meridian to confirm that). Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Status:** written 8 December 2026. **9 December: Meridian answered the eight questions**
(`1A, 2A, 3A, 4: …, 5A, 6A, 7A, 8A`, recorded verbatim in
`2026-12-08-organisation-and-distribution.md`). **Phase B done 9 December** (the baseline in `baseline/`, pull request #21 against `main`; Meridian's app repointed, uncommitted). **Phase A done 9 December** (record:
`archive/2026-12-08-before-the-move.txt` in the workspace; pull requests core #20, React
#29, Rust #16). Phase
B's steps written for P-4 A (the `next` branch) are superseded: Meridian answered P-4 in
their own words, its reading is asked back, and Phase B is shown again before it starts.
Questions: `2026-12-08-organisation-and-distribution-questions-3.md`.

**Goal:** the parent `prismata/` folder shows design 1's layout with every tool still
working, and the approved Sketch baseline lives in core's repository.

**Architecture:** two phases. **Phase A** is local and reversible: working copies are
removed or archived, folders renamed, and every file that names an old local path is
fixed, with tracked files changed through one small pull request per repository.
**Phase B** is public and permanent: the baseline folder moves into core on a `next`
branch as a pull request. Every tool that looks for a sibling folder is changed to find
it through one function that reports what it read, so the two later restructures change
no script again.

**Tech stack:** git (worktrees, bundles), zsh, Node 24 (`node --test`), pnpm, npm, Cargo,
Python venv, Sketch 2026.3.1 through `sketchtool`.

**Spec:** `2026-12-08-organisation-and-distribution-design.md` (design 1), sections 5, 7
and 8 steps 2 to 4. Meridian's words are in `2026-12-08-organisation-and-distribution.md`.

`$WS` below is the parent folder, `~/Development/prismata`. Commands run from `$WS`
unless a step says otherwise.

## Global constraints

- Merging, pushing to a default branch, tagging, publishing to a registry, deploying,
  creating a repository and deleting remote data are Meridian's. This plan pushes feature
  branches and opens pull requests, and creates one branch (`next`) on core's remote.
- Nothing is deleted with `rm`. What leaves goes to the Trash (`~/.Trash/`) or `archive/`.
- No `--force` flag on any git command. A step that would need one stops the task.
- Never `git add -A` or `git add .`. Core holds untracked local files (`DESIGN.md`,
  `PRODUCT.md`, `.impeccable/`) that must stay untracked.
- Dated records keep their words: `REVIEW.md`, everything in `proposals/`, `plan/` and
  `questions/`, CHANGELOGs, the skills' `LESSONS.md`, and anything inside a blockquote.
  Their old folder names are history, not errors.
- The baseline's builder (`PrismataBaseline.sketchplugin/…/build.js`), `record/seed.json`
  and the ten documents are hashed by the build stamps. Phase A changes none of them.
- Nothing bound for a public repository holds a personal path (`/Users/…`), an e-mail
  address or the name of an unreleased Meridian app.
- `archive/` is never edited after a folder lands in it.
- Each repository's remote name and address do not change in this plan.

## Review focus

The five things most likely to go wrong that a move's own steps do not show. Each has a
check in the task named.

1. **A tool reads the published package when it should read the local core, and says
   nothing.** Two of React's scripts fall back to `node_modules`. Every changed script
   prints the folder it read; the proof step compares that line with the expected path
   (A-6, A-7).
2. **Unmerged work is lost when a working copy moves.** Each working copy's commit and
   `git status` are recorded before and compared after (A-1, A-2, A-3).
3. **A document stops being "from the current builder and record".** The stamp check runs
   after every change inside the baseline folder (A-5, A-7, B-2, B-6).
4. **A personal path or an app's name reaches the public repository.** A scan with an
   expected-empty result runs on exactly the files staged, before the commit (B-4).
5. **Checking out `main` in core takes the baseline off the disk.** Once the baseline is
   in core it exists only on `next`. Core's checkout stays on `next`; a 3.2.x fix is made
   in its own working copy (B-4 step 9, and the local `AGENTS.md`).

A sixth, about the proof itself: `prismata-react` is also a repository, a package and a
web address, so a search for names proves nothing. The proof searches path forms (A-7).

## What this plan does not cover

Named so nobody assumes them. Each is its own plan, in this order, after this one:

1. Core's repository restructure on `next`: `core/` becomes `packages/npm/`, with
   `generators/`, `platforms/` and `libraries/` (design 3.1).
2. CI publishing repaired, and the first `4.0.0-alpha` pre-release (design 3.5, 6).
3. The Web repository renamed `prismata-web` and restructured so React sits in `react/`,
   with the Vercel project repointed (design 5.2). Until then `web/` holds React's files
   at its top level and there is no `web/react/` folder.
4. The library registry and parity table for eight libraries, including the planning
   folders' own wording for "Prismata Native" (design 4).
5. Rust's `prismata-core` crate moved into core's repository (Q-2 A).
6. The Swift and Kotlin core packages (design 3.2).
7. Package names reserved on each registry (design 8 step 9).

---

# Phase A: the local layout

Reversible: every step has an inverse, listed at the end of the phase.

### Task A-1: Record the starting state

**Files:** creates `$WS/archive/2026-12-08-before-the-move.txt` and the folder
`$WS/archive/2026-12-08-before-the-move/` (`archive/` itself is created here).

- [x] **Step 1: Every repository and working copy is clean.** For each of
  `prismata-design-system`, `prismata-react`, `prismata-rust`, `prismata-preview` and the
  six working copies, run `git -C <folder> status --short`.
  Expected: empty, except core (`?? .impeccable/`, `?? DESIGN.md`, `?? PRODUCT.md`) and
  `prismata-design-system-fidelity` (`?? .impeccable/`). Anything else stops the task.
- [x] **Step 2: Write the record.** Into the file above: `ls -1A $WS`; for each
  repository `git worktree list`, and for each working copy its branch and
  `git rev-parse HEAD`; `shasum -a 256 sketch/baseline/record/seed.json` (expected to
  begin `ce1364ac`); `node sketch/baseline/tools/build-stamp.mjs` (expected: "all 10
  documents are from the current builder and record").
- [x] **Step 3: Run each repository's checks once, before anything moves,** so a failure
  after the move can be told from one that was already there. Record pass or fail and
  the time each took:
  core `npm test`, `npm run validate:docs`, `npm run verify:package`;
  React `pnpm run verify`;
  Rust `source ~/.cargo/env && cargo xtask ci`;
  the baseline `node sketch/baseline/tools/check.mjs` (about 3.5 minutes).
  The design system site's checks cannot run yet: its Python environment already points
  at a folder that no longer exists (A-4 rebuilds it).
- [x] **Step 4: Nothing in the folders being archived is open in Sketch.**
  `lsof -a -c Sketch +D sketch 2>/dev/null | grep -v baseline`. Expected: nothing.
- [x] **Step 5: Copy the files that have no history,** so A-5 can be undone. Into
  `archive/2026-12-08-before-the-move/`, with `cp -Rp`: `.claude/` (the workspace skill
  and `launch.json`); the `README.md`, `HANDOFF.md` and `docs/` of `prismata-compose` and
  `prismata-react-native`; core's `AGENTS.md`, `DESIGN.md` and `PRODUCT.md`; and the
  memory folder. The Meridian skills and the baseline have their own local histories.

### Task A-2: The six extra working copies

**Interfaces:** produces `archive/prismata-design-system-scale`,
`archive/prismata-design-system-styling`, `archive/prismata-react-styling`,
`archive/prismata-react-platforms`, each still a working copy of its repository.

- [x] **Step 1: Prove the two merged branches add nothing `main` lacks.**

```bash
git -C prismata-design-system merge-tree --write-tree main feature/fidelity-tiers
git -C prismata-design-system rev-parse 'main^{tree}'
git -C prismata-react merge-tree --write-tree main fix/feathered-shadows
git -C prismata-react rev-parse 'main^{tree}'
```

  Expected: each pair prints the same tree id (it did on 8 December). A pair that
  differs means that working copy goes to `archive/` in step 3 instead of being removed.
- [x] **Step 2: Remove the two merged working copies.** The branches stay, locally and
  on GitHub.

```bash
mv prismata-design-system-fidelity/.impeccable ~/.Trash/prismata-fidelity-impeccable-2026-12-08
git -C prismata-design-system worktree remove ../prismata-design-system-fidelity
git -C prismata-react worktree remove ../prismata-react-shadows
```

  `.impeccable/` there is a tool's cache (`config.json`, `hook.cache.json`).
- [x] **Step 3: Move the four unmerged working copies.**

```bash
git -C prismata-design-system worktree move ../prismata-design-system-scale   ../archive/prismata-design-system-scale
git -C prismata-design-system worktree move ../prismata-design-system-styling ../archive/prismata-design-system-styling
git -C prismata-react worktree move ../prismata-react-styling   ../archive/prismata-react-styling
git -C prismata-react worktree move ../prismata-react-platforms ../archive/prismata-react-platforms
```

- [x] **Step 4: Verify.** For each of the four: `git -C archive/<name> rev-parse HEAD`
  equals the commit recorded in A-1 (`ec941bd`, `2546d49`, `7ca92eb`, `14eb4ea`), and
  `git -C archive/<name> status --short` is empty.

### Task A-3: Rename the folders

- [x] **Step 1: Move.**

```bash
mv prismata-design-system core
mv prismata-react         web
mv prismata-rust          rust
mv prismata-swiftui       swiftui
mv prismata-compose       compose
mv prismata-react-native  native
mkdir sites && mv prismata-preview sites/design-system
mv docs-site-redesign prismata-sister-libraries FIDELITY-HANDOFF.md archive/
mkdir archive/sketch
mv sketch/ResinPanel.sketchplugin sketch/comparison sketch/prismata-resin-panel.sketch archive/sketch/
```

  `sketch/baseline/` stays where it is until Phase B, so the baseline's tools and anything
  outside this folder that reads it keep working if Phase B waits.
  No empty `web/vue`, `web/angular` or `web/web-components` folder is made: each appears
  with its library's plan.
- [x] **Step 2: Reconnect the archived working copies to their moved repositories.**

```bash
git -C core worktree repair
git -C web  worktree repair
```

- [x] **Step 3: Verify.** `git -C core worktree list` shows `core`,
  `archive/prismata-design-system-scale`, `archive/prismata-design-system-styling`;
  `git -C web worktree list` shows `web`, `archive/prismata-react-styling`,
  `archive/prismata-react-platforms`. Repeat A-2 step 4. `ls -1A $WS` shows exactly:
  `.claude .idea archive compose core native rust sites sketch swiftui web` (and
  `.DS_Store`).

### Task A-4: Rebuild what a move invalidates

- [x] **Step 1: The design system site's Python environment** (its launchers hold an
  absolute path, and already pointed at a folder from before the rename to Prismata).
  From `sites/design-system`, as its README line 53 says:

```bash
mv .venv ~/.Trash/design-system-site-venv-2026-12-08
python3 -m venv .venv && .venv/bin/pip install -r tools/requirements.txt
```

  Verify: `.venv/bin/python -c "import markdown, bs4"` prints nothing, and
  `PATH="$PWD/.venv/bin:$PATH" npm test` passes.
- [x] **Step 2: Core's `.venv`.** On 8 December it listed no packages. Run
  `grep -rn "\.venv" core/package.json core/tools core/.github`. If a check uses it,
  rebuild it the same way from the requirements file that check names; if nothing uses
  it, leave it and say so in the record.
- [x] **Step 3: Rust.** Cargo's build folder holds absolute paths, so
  `source ~/.cargo/env && cargo xtask ci` from `rust/` rebuilds everything once.
  Expected: the same result as A-1 step 3.
- [x] **Step 4: Node modules** use relative links and need no reinstall. Only if a check
  in A-7 fails on a module it cannot find: `pnpm install --frozen-lockfile` where there
  is a `pnpm-lock.yaml`, `npm ci` where there is a `package-lock.json`.

### Task A-5: Local files that name an old path

None of these is in a repository that is pushed anywhere.

**Files:**
- Modify: `.claude/skills/prismata-sister-library/tools/lib.mjs:11-37`, plus the path
  mentions in that skill's `SKILL.md`, `design.md`, `plan.md`, `rulings.md`,
  `tools/status.mjs`, `tools/build-disposition.mjs`
- Modify: `~/.claude/skills/meridian-prismata-alignment/tools/prismata-state.mjs:32,34,35,61,112`
- Modify: the path lines of `~/.claude/skills/meridian-prismata-alignment/SKILL.md`,
  `meridian-code-review/SKILL.md`, `meridian-cross-platform-development/SKILL.md`,
  `meridian-sketch-design/SKILL.md`, and the three scenario files in
  `meridian-skill-upkeep/scenarios/` that name a folder
- Modify: `sketch/baseline/tools/seed-record.mjs:20`, `raster-grain.cjs:7`,
  `palette-design.mjs:30`; and the folder names in the baseline's living documents
  (`handoff/README.md`, `handoff/03-rules-and-documents.md`, `handoff/05-sequence.md`,
  `Prismata Baseline/README.md`, `skill/prismata-sketch-baseline/SKILL.md`)
- Modify: `.claude/launch.json:6,9,10`
- Modify: `compose/` and `native/`: `README.md`, `HANDOFF.md`, `docs/open-issues.md`,
  `docs/implementation-plan.md`, `docs/requirements.md` (outside blockquotes)
- Modify: `core/AGENTS.md:49-55,67-68` (ignored by git, so one local file serves every
  branch), `core/DESIGN.md`, `core/PRODUCT.md:129-131` (untracked)
- Modify: the memory notes that name a folder (22 on 8 December) and `MEMORY.md`
- Create: `archive/README.md`

**Interfaces (produced, used by A-7 and Phase B):**
- `lib.mjs`: `library(argument)` returns `{ key, folder }` with `folder` =
  `join(WORKSPACE, FOLDERS[key] ?? key)`, where `FOLDERS = { react: 'web' }` and the
  aliases `react-native`, `rn` and `reactnative` give the key `native`. `corePath()`
  defaults to `join(WORKSPACE, 'core')`. The programme handoff is read from
  `archive/prismata-sister-libraries/`.
- `prismata-state.mjs`: core is `join(ws, 'core')`; the npm package's `package.json` is
  the first that exists of `core/packages/npm/package.json`, `core/core/package.json`;
  the baseline is the first that exists of `core/baseline`, `sketch/baseline`, and the
  tool prints which; the libraries are `web`, `rust`, `swiftui`, `compose`, `native`.
- The three baseline tools find core as: the argument if one is given; otherwise the
  first of `<tools>/../..` (the baseline inside core) and `<tools>/../../../core` that
  holds `core/package.json` or `packages/npm/package.json` named `@prismata/core`;
  otherwise they stop and name both places tried. Each prints `core: <path>`.

- [x] **Step 1: The workspace skill.** Make the `lib.mjs` change above, then replace the
  old folder names in the six other files. Verify:
  `node .claude/skills/prismata-sister-library/tools/status.mjs swiftui` names
  `$WS/swiftui` and `$WS/core`, and the same for `compose` and `native`.
- [x] **Step 2: The state tool and the Meridian skills.** Make the changes above.
  Verify: `node ~/.claude/skills/meridian-prismata-alignment/tools/prismata-state.mjs`
  prints core's local version, "Sketch baseline" read from `sketch/baseline`, and a head
  for `web` and `rust`, with no "not found" and no "no folder" beyond what it printed
  before the move. Then `node ~/.claude/skills/meridian-skill-upkeep/tools/check.mjs`,
  and commit in `~/.claude/skills` (local repository, never pushed).
- [x] **Step 3: The baseline's three tools and living documents.** Verify, from
  `sketch/baseline`: `node tools/seed-record.mjs` prints `core: $WS/core` and leaves
  `record/seed.json` with the hash recorded in A-1; `node tools/build-stamp.mjs` still
  reports all ten documents current. Commit in the baseline's local history.
- [x] **Step 4: `.claude/launch.json`.** The three paths become
  `web/node_modules/.bin/vite` and `archive/docs-site-redesign/prototype` (twice).
- [x] **Step 5: The planning folders' documents.** Folder names and relative links only.
  "Prismata React Native" as a name is not changed here (later plan 4).
- [x] **Step 6: The authority documents.** In `core/AGENTS.md`, the first paragraph
  under "Visual authority" becomes:

  > The Sketch baseline and its record are the acceptance standard for Prismata (approved
  > by Meridian on 8 December 2026, R-58). It is in `../sketch/baseline/` until it moves
  > into this repository, then in `baseline/`. Read its
  > `handoff/README.md` first. The record and `REVIEW.md` decide; the ten Sketch
  > documents show it.
  >
  > The approved browser screenshots (`approved-crystal` in prismata-preview) are
  > history: they record the 3.2 look. A 3.2.x fix restores 3.2's documented behaviour
  > and is compared with those screenshots; it never brings the baseline's look into 3.x.

  The third paragraph (the further positive examples) gains the opening words "For
  3.2.x fixes:". In lines 67 and 68, "the approved baseline" becomes "the Sketch
  baseline (on `main`, the approved screenshots)". `DESIGN.md` and `PRODUCT.md` each get
  one note under their title: "Authority (8 December 2026, R-58): the Sketch baseline and
  its record are Prismata's acceptance standard. This document describes the 3.2 look,
  drawn from the approved screenshots, which are now history. Where it differs from the
  baseline, the baseline is right." `PRODUCT.md:129-131` points at that note.
  This wording is Claude's; approving the plan approved it. **Changed 9 December** after
  Meridian's P-4 answer: "on the `next` branch" and "`main` takes 3.2.x fixes only" are
  taken out, because under either reading of that answer they may be untrue. Shown to
  Meridian with the Phase A report.
- [x] **Step 7: `archive/README.md`.** One row per archived folder, copied from design
  1's table 5.3, each with its state and "awaiting Meridian's ruling", and a table of old
  folder names against new ones so dated records can still be followed.
- [x] **Step 8: Memory notes.** Old folder names become the new ones.

### Task A-6: Tracked files that name an old path

One branch and one pull request per repository, each from `main`, each named
`chore/local-layout`. Until Meridian merges them, each repository's `main` behaves as it
did before the move in CI; locally, the notes below say what differs.

**Files (React, in `web/`):**
- Create: `scripts/core-checkout.mjs`, `scripts/core-checkout.test.mjs`
- Modify: `scripts/build-tokens.mjs:41-44`, `scripts/build-manifest.mjs:27-30`,
  `scripts/audit-recipes.mjs:28-30`, `scripts/measure-surfaces.mjs:43-44`,
  `scripts/sync-slice-r.mjs:19`, `package.json` (one script, and `verify`),
  `docs/implementation-plan.md` (four folder mentions)
- Not changed: `.github/workflows/verify.yml`. CI checks each repository out under its
  repository name, which this plan does not change.

**Interfaces (produced):**

```js
// scripts/core-checkout.mjs
/** The folder of core's repository on this machine, or null when there is none. */
export function coreCheckout({ root, env = process.env } = {})   // → string | null
/** The npm package inside it: packages/npm, or core/ before the restructure. */
export function corePackage({ root, env = process.env } = {})    // → string | null
```

`root` defaults to the repository's folder. `coreCheckout` returns
`env.PRISMATA_CORE_REPO` when it is set, and throws, naming the path, when that folder
holds no `@prismata/core` package. Otherwise it returns the first of `<root>/../core`,
`<root>/../../core`, `<root>/../prismata-design-system` that holds
`packages/npm/package.json` or `core/package.json` whose `name` is `@prismata/core`.

- [x] **Step 1: Write the failing test** (`node:test`, each case in a temporary folder):
  `PRISMATA_CORE_REPO` set to a valid folder returns it; set to a missing folder throws
  with the path in the message; no variable and the layout `ws/core/core/package.json`
  with `root = ws/web` returns `ws/core`; `root = ws/web/react` returns `ws/core`; a
  `ws/core` whose package is not named `@prismata/core` returns `null`; `corePackage`
  returns `packages/npm` when both it and `core/` exist.
- [x] **Step 2: Run it.** `node --test scripts/core-checkout.test.mjs`. Expected: fails,
  module not found.
- [x] **Step 3: Write `core-checkout.mjs`** to the interface above.
- [x] **Step 4: Run it.** Expected: six tests pass.
- [x] **Step 5: Use it in the five scripts.** Each keeps its own order of preference
  (`build-tokens` and `build-manifest` take the installed package first; `audit-recipes`
  and `measure-surfaces` take the local core first), and each prints one line to stderr:
  `core: <folder> (local checkout)` or `core: <folder> (installed package)`.
  `build-manifest`'s second candidate was already wrong (`design-system/tokens/`, a
  folder that no longer exists); it becomes `<corePackage>/tokens/catalogue.json`.
  `sync-slice-r` reads `<coreCheckout>/proposals/2026-10-02-media-text-and-recipe-parity/rulings-lib.mjs`.
- [x] **Step 6: Wire the test in.** `package.json` gains
  `"test:scripts": "node --test scripts/core-checkout.test.mjs"`, and `verify` runs it
  after `typecheck`.
- [x] **Step 7: Verify.** `pnpm run verify` passes (token lint, types, stories, both
  test runners and the build; none needs the site served). `node scripts/audit-recipes.mjs`
  prints `core: $WS/core/core (local checkout)`; `pnpm run tokens` prints
  `(installed package)`.
- [x] **Step 8: Commit, push the branch, open the pull request.** Stage the files by
  name.

**Files (core):**
- Create: `tools/playwright-from.mjs`, `tests/playwright-from.test.mjs`
- Modify: `tools/bench-fidelity.mjs:29`, `tests/fidelity/a11y.mjs:19`, `package.json`
  (`test` runs the new test)

`playwrightFrom(root, env = process.env)` returns `env.PLAYWRIGHT_FROM` when set,
otherwise the first that exists of `<root>/../web/package.json`,
`<root>/../web/react/package.json`, `<root>/../prismata-react/package.json`, and throws
naming all three when none does.

- [x] **Step 9: Test first, then the module, then the two call sites,** as steps 1 to 5.
  Three cases: the variable wins; the first existing candidate is returned; none throws.
- [x] **Step 10: Verify.** `npm test` passes. Commit, push, open the pull request. Core's
  checkout stays on `chore/local-layout` until A-7 is done. That branch comes from `main`,
  so this plan and the other 8 December proposal files are off the disk while it is
  checked out; they return in A-8.

**Files (Rust):**
- Modify: `spikes/S-06/vectors/gen-vectors.mjs:27`,
  `spikes/S-07/vectors/gen-spring-vectors.mjs:4,13`; folder mentions in `README.md`,
  `HANDOFF.md`, `docs/open-issues.md`, `docs/requirements.md` (outside blockquotes),
  `docs/export-needs.md`, `docs/implementation-plan.md`
- Not changed: `docs/m0-walkthrough.md`, `docs/handoff-entries.md` (dated records)

- [x] **Step 11: The two spike scripts' default** becomes the first that exists of
  `../../../../core` and `../../../../prismata-design-system`; the path argument still
  wins. They are finished spikes, so they get no test, and they still expect `core/`
  inside core's repository (later plan 1 revisits them).
- [x] **Step 12: Verify.** `cargo xtask ci` passes. Commit, push, open the pull request.

### Task A-7: Proof

Run with `core`, `web` and `rust` each on its `chore/local-layout` branch and
`sites/design-system` on `main`.

- [x] **Step 1: The path search.** Three patterns, each of a form only a local path takes:

```bash
P1='Development/(prismata|crystal)/(prismata-|crystal-|docs-site-redesign|FIDELITY|sketch/(ResinPanel|comparison|prismata-resin))'
P2='\.\./(\.\./)*(prismata-(design-system|react|rust|preview|swiftui|compose|react-native|sister-libraries)|docs-site-redesign)'
P3="['\"]prismata-(design-system|react|rust|preview|swiftui|compose|react-native|sister-libraries)['\"]"
grep -rIlE "$P1|$P2" $WS ~/.claude/skills/meridian-* ~/.claude/projects/-Users-*-Development-prismata/memory \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=archive --exclude-dir=target --exclude-dir=exports --exclude-dir=dist
grep -rIlE "$P3" $WS ~/.claude/skills/meridian-* --include='*.mjs' --include='*.cjs' --include='*.js' --include='*.sh' --include='*.json' \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=archive --exclude-dir=target --exclude-dir=exports --exclude-dir=dist
```

  Expected: dated records (Global constraints) and `web/.github/workflows/verify.yml`
  (CI's own layout), and no other file. Every file the search prints is listed in the
  record with the reason it stays. A file outside those two kinds fails the proof.
- [x] **Step 2: Each tool says what it read.** Collect the `core: …` lines from A-5 step
  3 and A-6 steps 7 and 10 into the record. Each names a folder under `$WS`.
- [x] **Step 3: The checks of A-1 step 3 again,** plus the design system site's. Expected:
  the same results, and the site's passing for the first time since the rename.
- [x] **Step 4: The baseline.** `node sketch/baseline/tools/build-stamp.mjs` and
  `node sketch/baseline/tools/check.mjs` as in A-1; `seed.json`'s hash unchanged.
- [x] **Step 5: Append the results** to `archive/2026-12-08-before-the-move.txt`.

### Task A-8: Records

- [x] **Step 1:** Design 1 gets a dated note under 5.4: the count of files, and the
  correction that one of Meridian's apps does read the baseline folder (P-6).
- [x] **Step 2:** Switch core back to `proposals/organisation-and-distribution`. Commit
  this plan's checked boxes and the note there, and push (pull request #19).
  **Where each checkout rests after Phase A:** core on
  `proposals/organisation-and-distribution` until #19 merges, where its two unfixed
  tools need `PLAYWRIGHT_FROM=$WS/web/package.json`; `web` and `rust` on
  `chore/local-layout` until their pull requests merge, then `main`.
- [x] **Step 3:** The memory note `prismata-4-reorganisation` and its index line.

### Undoing Phase A

Each `mv` in A-3 step 1 reversed, then `git -C prismata-design-system worktree repair`
and `git -C prismata-react worktree repair`; the four working copies moved back with
`git worktree move`; the two removed ones re-created with
`git worktree add ../prismata-design-system-fidelity feature/fidelity-tiers` and
`git worktree add ../prismata-react-shadows fix/feathered-shadows`; the Meridian skills
and the baseline's tools reverted from their local histories; every other local file
copied back from `archive/2026-12-08-before-the-move/` (A-1 step 5). The three pull
requests are closed unmerged.

---

# Phase B: the baseline into core

Public and permanent once pushed. Starts only after Meridian answers P-2 to P-6. Steps
marked `[P-n]` are written for the recommended answer and change if another is chosen.

> **Superseded in part, 9 December.** Meridian answered P-4 in their own words: "the next
> branch should be for merging and adoption only, with main holding the most current copy
> at all times". The steps written for P-4 A no longer hold: B-1 step 1's reason, B-4
> step 1 (creating `next`), step 8 (a pull request against `next`), step 9 (core's
> checkout kept on `next`, new records to `next`), and Review focus 5. Under any reading
> the move becomes a pull request against `main`, which P-8 A did not approve, so the
> revised Phase B goes back to Meridian with the reading of P-4 before it starts. The
> condition that pull request #19 is merged stays (P-8 A).

> **Revised 9 December after P-9 and P-10 A** (recorded in
> `2026-12-08-organisation-and-distribution.md`). What changes from the steps below:
> - B-1 step 1: #19 merged (done, `dde1ead`); the reason is that the move's branch is cut
>   from `main`, which then holds the proposals the handoff cites.
> - B-4 step 1: `git -C core switch -c baseline/into-core origin/main`. No `next` branch
>   is created; it is made when 4.0 work starts (P-9: `next` is always the pre-release
>   branch).
> - B-4 step 8: the pull request is against `main`.
> - B-4 step 9: core's checkout stays on `main` (on `baseline/into-core` until the pull
>   request merges). No `core-3.2` working copy is needed for the baseline's sake.
>   Records and proposals go to `main`. When 4.0 work starts on `next`, `main` is merged
>   into `next` whenever it changes.
> - Review focus 5 falls away: the baseline is on `main`.
> - B-4 also adds the P-9 and P-10 answers to the record file, the README change, and
>   the baseline's `.gitignore` comment (it said the history is kept until the move).

### Task B-1: Before anything

- [x] **Step 1:** Phase A's proof (A-7) is complete, and **pull request #19 is merged**
  (Meridian's). `next` is made from `main`, so without that merge it would hold neither
  the B-rulings proposal the handoff cites nor this plan. `gh pr view 19 --json state`
  prints `MERGED`; anything else stops Phase B here.
- [x] **Step 2:** Record Meridian's answers verbatim in the baseline's `REVIEW.md` (P-2
  to P-5) and in `2026-12-08-organisation-and-distribution.md`. The second is committed
  with the move, in B-4 step 8.
- [x] **Step 3:** `lsof -a -c Sketch +D sketch/baseline 2>/dev/null`. Expected: nothing.
- [x] **Step 4 [P-6]:** In the app that reads the baseline, run its own check of that
  reading once and keep the result for B-6.

### Task B-2: The builder's personal path `[P-5 A]`

**Files:** modify `sketch/baseline/PrismataBaseline.sketchplugin/Contents/Sketch/build.js:38`,
`sketch/baseline/.gitignore`.

- [x] **Step 1:** Line 38 becomes
  `const FONT_FILE = NSHomeDirectory() + '/Library/Fonts/Manrope-Prismata.ttf';`.
  It is the builder's only personal path; the builder already finds its own folder from
  where it is run.
- [x] **Step 2:** `node tools/build-stamp.mjs`. Expected: all ten documents reported
  "built by an earlier builder". That is the stamp working.
- [x] **Step 3:** `zsh tools/build-folder.sh` (all ten; 22 minutes on 8 December).
- [x] **Step 4:** `node tools/build-stamp.mjs` reports all ten current;
  `node tools/check.mjs` passes; `seed.json`'s hash is unchanged.
- [x] **Step 5:** `build-log.json` (the last build's log, which records where the
  document was saved) is added to `.gitignore` and taken out of the index with
  `git rm --cached build-log.json`. Commit in the baseline's local history.

### Task B-3: Keep the local history

- [x] **Step 1:**

```bash
git -C sketch/baseline bundle create "$WS/archive/baseline-local-history-2026-12-08.bundle" --all
git bundle verify "$WS/archive/baseline-local-history-2026-12-08.bundle"
```

  Expected: "is okay".
- [x] **Step 2:** `mv sketch/baseline/.git ~/.Trash/baseline-local-git-2026-12-08`. A
  repository inside core's folder would be recorded as a link, not as files.

### Task B-4: Move, check, commit `[P-2 A, P-3 A, P-4 A]`

**Files:** `core/baseline/` (the whole folder, apart from what its `.gitignore` names:
`exports/`, `.impeccable/`, `.DS_Store`, `build-log.json`); modify `core/README.md:51-54`.

- [x] **Step 1: The `next` branch** (Q-6 A), from `main` as it stands, and a branch for
  this change:

```bash
git -C core fetch origin
git -C core switch -c next origin/main
git -C core push -u origin next
git -C core switch -c baseline/into-core
```

- [x] **Step 2: Move.** `mv sketch/baseline core/baseline`, then
  `mv sketch/.DS_Store ~/.Trash/ 2>/dev/null; rmdir sketch`. This is a move, not a copy:
  there is one baseline. The 2.4 GB of exported pictures move with it and stay ignored.
- [x] **Step 3: The tools still find core.** From `core/baseline`:
  `node tools/seed-record.mjs` prints `core: $WS/core` and leaves `seed.json` unchanged;
  `node tools/build-stamp.mjs` reports all ten current.
- [x] **Step 4: The baseline's living documents** say `baseline/` in core where they
  said `sketch/baseline/` (the files listed in A-5).
- [x] **Step 5: `README.md:51-54`.** "The approved visual baseline is the acceptance
  standard." becomes "The Sketch baseline in [`baseline/`](baseline/) and its record are
  the acceptance standard (approved 8 December 2026). The approved browser screenshots
  are history: they record the 3.2 look." The rest of the paragraph stays.
- [x] **Step 6: Stage by name, then scan exactly what is staged.**

```bash
git -C core add baseline README.md
git -C core status --short | grep -v '^A  baseline/' | grep -v '^M  README.md'
git -C core diff --cached --name-only -z | (cd core && xargs -0 grep -IlE '/Users/|@gmail|@icloud') 
git -C core diff --cached --name-only -z | (cd core && xargs -0 du -k | sort -n | tail -3)
```

  Expected: the second command prints only the three known untracked entries; the third
  prints nothing; the largest file is under 50 MB (the largest document was 8.6 MB).
  `grep -I` skips the Sketch documents, which are archives, so each is read from inside:

```bash
for f in core/baseline/Prismata\ Baseline/*.sketch; do
  printf '%s  %s\n' "$(unzip -p "$f" | LC_ALL=C grep -a -c -E '/Users/|@gmail|@icloud')" "$f"
done
```

  Expected: `0` for all ten (it was on 8 December, before the move). Both scans are also
  run for this Mac's account name and the names of Meridian's unreleased apps, with
  those words given in the session and not written here. Anything found stops the task
  and goes to Meridian.
- [x] **Step 7: Core's checks.** `npm test`, `npm run validate:docs`,
  `npm run verify:package`. Then `(cd core/core && npm pack --dry-run) | grep -c baseline`.
  Expected: the checks pass and the count is 0 (the baseline is published as nothing).
- [x] **Step 8: Commit, push, open the pull request against `next`.** The description
  says what the folder is, that the exported pictures are not in it, and how to read it
  (`handoff/README.md`). Merging is Meridian's.
- [x] **Step 9: The standing rule, written into the local `AGENTS.md`:** core's checkout
  stays on `next` (on `baseline/into-core` until the pull request merges). On any branch
  without the baseline, git takes its tracked files off the disk and leaves only the
  ignored pictures. New proposals and records are 4.0 work and go to `next`. A 3.2.x fix
  is made in its own working copy, `git -C core worktree add ../core-3.2 main`, removed
  when the fix is merged. A merge to `main` is followed by a pull request from `main`
  into `next`.
- [x] **Step 10 [P-3 A]:** Record the repository's size (`git -C core count-objects -vH`)
  in the pull request. The documents are committed again only when Meridian approves a
  build, and the storage question reopens at 500 MB.

### Task B-5: What reads the baseline's old place

- [x] **Step 1:** The state tool already looks in `core/baseline` first (A-5). The
  Meridian skills' `SKILL.md` path lines and scenarios change from `sketch/baseline` to
  `core/baseline`; check and commit in `~/.claude/skills`.
- [x] **Step 2:** `core/AGENTS.md`: the sentence about `../sketch/baseline/` goes.
- [x] **Step 3 [P-6 A]:** In the app that reads the baseline: the one path line in each
  of its two design tools, the comment above one of them, and the one mention in its
  design notes. Left uncommitted, with the diff shown to Meridian.
- [x] **Step 4:** Memory notes and `MEMORY.md`.

### Task B-6: Proof

- [x] **Step 1:** A-7 step 1's search with `sketch/baseline` added to `P1`. Expected:
  dated records only.
- [x] **Step 2:** The state tool prints "baseline/ in core (B-14): present" and reads the
  record from `core/baseline`.
- [x] **Step 3:** `node core/baseline/tools/build-stamp.mjs` and `check.mjs` pass.
- [x] **Step 4 [P-6 A]:** The app's check from B-1 step 4 gives the same result.
- [x] **Step 5:** Design 1's status line, this plan's boxes, and the memory note.

### Undoing Phase B

Before the push: `mv core/baseline sketch/baseline` and the `.git` folder back from the
Trash, or `git clone archive/baseline-local-history-2026-12-08.bundle`. After the push,
the files are public and in the branch's history; closing the pull request does not
remove them.

---

## Claude's calls, override any

- The plan covers design 1's steps 2 to 4 only; steps 5 to 9 are the seven later plans.
- `web/` holds React's files at its top level until the repository is restructured.
- Archived working copies keep their old folder names.
- The baseline stays at `sketch/baseline/` between the phases.
- Scripts find core through one function with an environment variable
  (`PRISMATA_CORE_REPO`), and print what they read.
- The wording of `AGENTS.md`, and the notes in `DESIGN.md` and `PRODUCT.md` (A-5 step 6).
- `build-log.json` is left out of git.
- A 3.2.x fix gets a working copy named `core-3.2/`, beside `core/`, only while it is open.
- Tracked path fixes go to `main` (they are tooling fixes, not 4.0 work).

## Who read this plan

A stronger reviewer model read the session before the plan was written and changed its
shape in seven places: where the baseline is on disk once `main` and `next` differ;
`AGENTS.md` being a local file; no personal paths in this file; the build stamps hashing
the builder; local folder names no longer matching repository names; a search not being
proof; and Phase B being a move.

Its second read, of the written plan, found four more, corrected here: the ten Sketch
documents had not been searched, because the search skipped archives (they are searched
now, and clean); `next` would not have held the proposals (pull request #19 merged is now
a condition of Phase B); the proof's expected result did not match the branches the
checkouts would be on; and Phase A's undo was untrue for files with no history (they are
copied first). It also caught an unchecked Node version and a test command.
