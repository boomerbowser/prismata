# Core's restructure: implementation plan (design 1, plan 2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to carry
> this plan out task by task in one session (P-14 A). Steps
> use checkbox (`- [ ]`) syntax for tracking.

**Status:** carried out on 13 December 2026. Approved by Meridian on 12 December ("Yes,
approve all A": P-11 A, P-12 A, P-13 A, P-14 A). What was done, and the one change to the
order of the steps, is in "What happened" at the end. The questions and their options are
kept as they were asked.

**Goal:** core's repository has a `next` branch on which the npm package lives in
`packages/npm/`, with the published package unchanged except for that folder's name.

**Architecture:** one folder move, `core/` to `packages/npm/`, on a new `next` branch, as
one pull request. `main` keeps its layout and stays on 3.2.x. The proof is the package
itself: `npm pack` before and after, compared file by file. A lasting test keeps the old
folder from coming back when fixes are carried from `main`.

**Tech stack:** git, Node 24 (CI's check runs Node 22), npm, `node --test`.

**Spec:** `2026-12-08-organisation-and-distribution-design.md` (design 1), sections 3.1, 6
and 8 step 5. Meridian's words: `2026-12-08-organisation-and-distribution.md`, above all
P-9: "next is always the pre-release branch, and main is the main release branch."

`$WS` is the workspace folder, `~/Development/prismata`.

## What was rehearsed

The move was made once in a throwaway clone on 12 December, from `main` at `5c53426`, to
write this plan from measurements. The clone was pushed nowhere and none of it is kept.

| Measured | Result |
|---|---|
| Files moved | 1,088, all seen by git as renames (18 of them also edited) |
| Other files changed | 41, and 1 new test |
| Core's whole suite on the new layout | Passes, and regenerates nothing but the evidence date |
| The published package | Same 1,088 files. 22 lines differ, in 18 files. Every one is the folder's name in a comment, a description or a document; put the old name back and the two packages are identical |
| The baseline | No file changes. `seed-record.mjs` writes the same `seed.json` (`ce1364ac…`); all ten documents stay current |
| The 18 one-off scripts in `tools/` | Same exit code and output before and after (six already stop with an error today) |
| A 3.2.x fix carried from `main` to `next` | Edited files merge by themselves. **New** files stop as conflicts unless `merge.directoryRenames` is `true`; with it they land in `packages/npm/`. Tried with git on this Mac, not with GitHub's merge button |

**Not rehearsed:** Task 7's edits (Rust, the workspace skill), the README and changelog
text, and the suite on Node 22, which CI runs.

It also found two things a search and replace gets wrong, both now steps below: a licence
link on the icons page that breaks while every existing test still passes, and the two
packages having the same filename, so the second overwrites the first.

## Departures from design 1 (accepted: P-12 A)

Design 3.1 draws more folders than this plan makes. Each of the four below has nothing to
hold yet, or changes what ships, so this plan leaves it to the plan that fills it.

| Design 3.1 | Here | Made by |
|---|---|---|
| `generators/`: tools that write each package's values from the record | Not made. Today's tools read the web package's own files, not the record. They stay in `tools/` | The realignment plan (P-13) |
| `platforms/`: the platform register | Not made. No register entry exists | The realignment plan |
| `docs/` at the top, shipped inside every package | Stays in `packages/npm/docs/`. Moving it adds a copying step before every pack, and no second package needs it yet | Design 3 (the documentation rewrite), or the first package that needs it, whichever is first |
| `libraries/` inside every package, with the registry | `libraries/` stays at the top as today; `libraries.json` stays in the npm package's `tokens/` | The library registry plan |

**A correction.** Meridian was told this piece was "restructuring core into one package
per registry". This plan makes the place for them, with npm as the first. The Rust, Swift
and Kotlin packages are the later plans 5 and 6 of plan 1's list.

## Global constraints

- Merging, pushing to a default branch, tagging, publishing and deleting remote data are
  Meridian's. Approving this plan allows one new remote branch, `next`, cut from `main`
  with nothing added. Work reaches it only through pull requests Meridian merges.
- **No `v*` tag is made on `next` in this plan.** `publish.yml` publishes any such tag to
  npm without naming a dist-tag. Making it safe for pre-releases is the publishing plan's.
- The version stays `3.2.2`. `4.0.0-alpha.1` is the publishing plan's.
- What people import does not change: every `exports` key stays (`@prismata/core/tokens`,
  `@prismata/core/core/state`, and so on).
- **Nothing in `baseline/` changes**, path mentions included: `build.js` and
  `record/seed.json` are hashed by the build stamps.
- Dated records keep their words: `proposals/`, `CHANGELOG.md`'s existing entries.
- Never `git add -A` or `git add .` in core. No `--force`. Nothing is deleted with `rm`.
- Nothing committed holds a personal path, an e-mail address or an unreleased app's name.

## Review focus

1. **A fix from `main` brings the old folder back on `next`,** and two copies of a file
   ship or go stale. The layout test fails on any tracked `core/` file (Task 3), and the
   carry is tried with a new file (Task 6).
2. **A path built in pieces survives the rewrite.** `resolve(…, 'core')` and
   `replace(/^core\//, '')` match no path search. The hand-edit list names them (Task 3)
   and the package comparison catches any other (Task 5).
3. **CI breaks on a later day.** The date exemption in both workflows names a path; stale,
   it passes today and fails tomorrow. It is run with a changed date (Task 4).
4. **The release bundle step fails at the first tag.** It runs only then, so it is run by
   hand (Task 4).
5. **A sibling tool reads one layout only** and fails, or reads the wrong branch. Each is
   run against both working copies (Task 7).

---

### Task 1: The records reach `main`

**Files:** this plan; `proposals/2026-12-08-organisation-and-distribution.md`.

- [x] **Step 1:** Record Meridian's answers to P-11 to P-14 verbatim and dated in the
  second file, and put this plan's status line in step with them.
- [x] **Step 2:** On a branch `plans/core-restructure` from `main`, `git add` exactly the
  two files, commit, push, and open a pull request against `main`.
- [x] **Step 3: Stop until Meridian has merged it,** so that `next` is cut from a `main`
  that holds this plan.

### Task 2: `next`, its working copy and the "before" evidence

**Produces:** `$WS/core-next`, a working copy of core on `next`'s work; and
`$EV/before/package/`, the unpacked 3.2.x package. `$EV` is
`$WS/archive/2026-12-core-restructure/`.

- [x] **Step 1:** `git -C $WS/core fetch origin`, then
  `git -C $WS/core push origin origin/main:refs/heads/next`.
  Check: `git ls-remote origin main next` prints one commit twice.
- [x] **Step 2:** `git -C $WS/core worktree add ../core-next -b restructure/packages-npm origin/next`.
  `core/` stays on `main`, as P-10 A put it.
- [x] **Step 3:** Copy core's local, ignored `AGENTS.md` into `core-next/`.
- [x] **Step 4:** In `core-next/`: `npm ci`, `npm test`. Expected: pass. Then
  `git restore validation/token-checks.json`.
- [x] **Step 5:** From `core-next/core`: `npm pack --pack-destination $EV/before`, and
  unpack it there. Expected: 1,088 files. (Before and after use separate folders: the two
  archives have the same filename.)

### Task 3: The move

**Files:**
- Move: `core/` to `packages/npm/`
- Create: `tests/layout.test.mjs`
- Modify: the files the rewrite rule matches, and the hand edits below

- [x] **Step 1: Write the failing test,** `tests/layout.test.mjs`, reading
  `git ls-files`. It has five tests:

```js
// History keeps its words; the test names the old paths itself.
const HISTORY = /^(baseline|proposals)\/|^CHANGELOG\.md$|^\.vercelignore$|^tests\/layout\.test\.mjs$/;
const TEXT = /\.(c?js|mjs|ts|json|md|css|html|yml|swift|kt)$/;
const OLD = /(?<!@prismata\/)(?<![\w-])core\/(tokens|docs|assets|exports|licenses|engines\.js|package\.json|README\.md)/;

test('the npm package is packages/npm and says so');
//   manifest.name === '@prismata/core'; manifest.repository.directory === 'packages/npm'
test('nothing is tracked under the old core/ folder');
test('no file outside the history names a path in the old folder');
//   tracked TEXT files not in HISTORY: no line matches OLD; a failure lists file:line
test('every folder a workflow works in exists');
//   each `working-directory:` in .github/workflows/*
test('every link from a chapter to a file in the package resolves');
//   each `](../…)` in packages/npm/docs/*.md, except `.html` and `../reference/`, which
//   are pages of the website; at least 11 chapters are read, so an empty match fails
```

  `core/state`, `core/palette` and `core/modality.js` are import names, not folders, and
  the pattern leaves them alone.

- [x] **Step 2:** Add the file to the `test` script in `package.json`, after
  `tests/playwright-from.test.mjs`, and run `node --test tests/layout.test.mjs`.
  Expected: 4 fail, 1 passes (the workflow folders).
- [x] **Step 3: Move, and commit only the move.** `mkdir packages && git mv core packages/npm`,
  then commit. Reviewers can then skip this commit: it has no edited line.
- [x] **Step 4: Rewrite the paths** in every tracked text file except `HISTORY`'s:

  | Find, when followed by one of `OLD`'s names | Put |
  |---|---|
  | `core/` not preceded by a word character, `@`, `/`, `.` or `-` | `packages/npm/` |
  | `../core/` | `../packages/npm/` |
  | `design-system/core/` (three stale mentions in `libraries/CONTRACT.md`) | `packages/npm/` |

- [x] **Step 5: The hand edits** the rule cannot see:

  | File | Edit |
  |---|---|
  | `tools/verify-package.cjs` | `resolve(__dirname, '..', 'core')` becomes `'packages/npm'`, and the comment above it |
  | `tools/build-reference.cjs` | `s.notice.replace(/^core\//, '')` strips `packages/npm/` instead |
  | `packages/npm/package.json` | `repository.directory` |
  | `package.json` | The description |
  | `tools/build-tokens.cjs` | The comment "Inside `core/`" |
  | `README.md` | The layout table's first row, and a short "Branches" section: `main` is the release (3.2.x), `next` the pre-release (4.0), and how a fix is carried (Task 6) |
  | `CHANGELOG.md` | A new "Unreleased (4.0.0)" entry: the package's folder moved; nothing a consumer imports changed |

- [x] **Step 6:** `npm test`. Expected: pass, layout tests included, and
  `git status --short` shows no generated file changed beyond the rewrite except
  `validation/token-checks.json`, which is restored.
- [x] **Step 7:** `git diff --stat origin/next -- baseline proposals` is empty. Commit.

### Task 4: The workflows

**Files:** `.github/workflows/verify.yml`, `.github/workflows/publish.yml`.

- [x] **Step 1:** In `publish.yml`, both `working-directory: core` become `packages/npm`,
  with the two comments that name the folder. Task 3's rule has already changed the paths
  in the bundle step and in both date exemptions; check each.
- [x] **Step 2:** In `verify.yml`, `push.branches` becomes `[main, next, 'prismata-*']`.
- [x] **Step 3: The date exemption.** Set `date` in `validation/token-checks.json` to
  `2030-01-01T00:00:00.000Z`, run `node tools/build-reference.cjs`, and run the workflow's
  "Generated files match their source" commands as they are written in the file.
  Expected: exit 0, with two files changed. Then `git restore` both.
- [x] **Step 4: The bundle.** Run the "Build the specification bundle" commands from the
  file in a temporary folder with `GITHUB_REF_NAME=v0.0.0-test`.
  Expected: a zip of 10 files with the same names as `prismata-spec-3.2.2.zip` on the
  v3.2.2 release.
- [x] **Step 5:** Commit.

### Task 5: The package is the same

- [x] **Step 1:** From `packages/npm`: `npm pack --pack-destination $EV/after`, and unpack.
- [x] **Step 2:** The sorted file lists are equal (1,088 each).
- [x] **Step 3:** `diff -r` lists 18 files and 22 lines:
  `package.json`; `assets/` (`prismata.css`, `prismata-fidelity.css`, `tokens.js`,
  `icons/manifest.json`); `docs/` (`adoption`, `catalogue`, `icons`, `materials`, `motion`,
  `tokens`); `exports/` (all three); `tokens/` (`catalogue.json`, `prismata.json`,
  `surface-recipes.json`, `surfaces.json`).
- [x] **Step 4:** In a copy of the "after" package, put `core/` back for `packages/npm/`
  and `"core"` back for `repository.directory`. Expected: `diff -r` against "before" is
  empty. **Any line left over stops the task.**
- [x] **Step 5:** `node baseline/tools/seed-record.mjs` leaves `baseline/` unchanged, and
  `node baseline/tools/build-stamp.mjs` prints that all ten documents are current.

### Task 6: Carrying a fix from `main` to `next`

`merge.directoryRenames` is a setting of the machine that merges. GitHub's merge button does
not read it, so a pull request straight from `main` into `next` would most likely stop on
any new file. The carry is therefore merged on a branch first.

- [x] **Step 1: Try it, without keeping it.** In a throwaway clone: on a branch from
  `main`, change `core/assets/prismata.css` and add `core/docs/new-page.md`. On a branch
  from `restructure/packages-npm`, run
  `git -c merge.directoryRenames=true merge <that branch>`.
  Expected: no conflict, the new page at `packages/npm/docs/new-page.md`, no `core/`
  folder, `npm test` passes.
- [x] **Step 2:** Write the rule in the README's "Branches" section and in the local
  `AGENTS.md` of both working copies:
  1. a 3.2.x fix is made from `main` and merged there;
  2. a carry branch is cut from `next`, and `main` is merged into it with the command
     above, written out in full so a fresh clone behaves the same;
  3. `npm test` is run and what it regenerates is committed; a conflict in a generated
     file is settled by regenerating, not by hand;
  4. the pull request goes from the carry branch into `next`.

### Task 7: The tools beside core read both layouts

`main` keeps `core/` until 4.0.0, so each tool accepts both, trying `packages/npm` first,
and prints the folder it read. React's scripts, the baseline's tools and the state tool
already do.

**Interfaces:** Rust gains `tools/core-package.mjs`:
`coreRepo(argument?: string): string` (the argument, else `../core`, else
`../prismata-design-system`) and `corePackage(repo: string): string`, which throws an
error naming the folders it tried.

- [x] **Step 1: Rust, a pull request of its own against `main`.** A test first,
  `tools/core-package.test.mjs`: `packages/npm` wins over `core`; `core` alone is found;
  a folder with neither throws. Then use it in `tools/build-disposition.mjs`,
  `spikes/S-06/vectors/gen-vectors.mjs` and `spikes/S-07/vectors/gen-spring-vectors.mjs`,
  and make `spikes/S-07/s07-motion/tests/behaviour.rs` read the first of the two paths
  that exists.
  No CI runs that test or the spikes, so both are run by hand.
  Check: with `$WS/core` and then `$WS/core-next` as the argument, each generator's output
  differs only in the commit it prints. Restore the outputs. `cargo xtask ci` passes, and
  the S-07 test passes.
- [x] **Step 2: The workspace skill,** `.claude/skills/prismata-sister-library/tools/lib.mjs`:
  `readCore` takes every `'core'` path part from one function with the same rule.
  Check: `status.mjs swiftui` gives the same output for `--core $WS/core` and
  `--core $WS/core-next`, apart from path, branch and commit.
- [x] **Step 3: The skills' words.** `meridian-prismata-alignment/SKILL.md`'s "Paths" line
  says that on `next` the package is `packages/npm/`; the sister-library skill's
  `design.md` and `rulings.md` the same. Run the skills' check and commit in that local
  repository.
- [x] **Step 4:** `PRISMATA_CORE_REPO=$WS/core-next` makes React's `core-checkout.mjs` print
  `core-next/packages/npm`. No change is expected.

The design system website and React's documentation install the package from npm and need
nothing.

### Task 8: The pull request, then the records

- [x] **Step 1:** Scan exactly the files changed for personal paths, e-mail addresses and
  app names. Expected: none.
- [x] **Step 2:** Push `restructure/packages-npm` and open a pull request against `next`,
  with the rehearsal table redone from the real run. It says which commit is only the move.
- [x] **Step 3: Stop. Meridian merges it** once its check passes.
- [x] **Step 4:** After the merge: `core-next/` on `next`; the push to `next` has run the
  check; this plan's boxes and status, in a pull request against `main`; the memory note.

### Undoing it

Before the merge: close the pull request and remove the `core-next` working copy. After:
revert the merge commit on `next`. `main`, npm and every library are untouched either way.
Deleting the remote `next` branch would be Meridian's.

---

## Order of the plans after this one

Plan 1 listed seven. Writing this one showed a gap: **no plan in that list puts the
baseline's values into core.** The work is described in the baseline's handoff
(`baseline/handoff/05-sequence.md`, steps 2, 2a, 4, 5 and 8) and in B-1 (M1 to M6), and
the handoff says nothing in it starts without a plan. Without it, a `4.0.0-alpha.1` would
carry 3.2's look, and the Rust, Swift and Kotlin packages would be generated from the web
package's files. P-13 asks where it goes.

## Questions for Meridian

**P-11. May this plan start?** It creates the branch `next` in core's public repository,
opens three pull requests in core (this plan, the move, the closing records) and one in
Rust for you to merge, and publishes nothing.
- **A (recommended):** Yes, as written. It stops twice for your merges (Tasks 1 and 8).
- **B:** Yes, but show me the pull request's description and proof before it is pushed.
- **C:** Not yet.
- **Z:** in your own words.

**P-12. May the four other folders wait?** The approved design also draws `generators/`,
`platforms/`, a top-level `docs/` and `libraries/` inside every package. Nothing would be
in the first two today, and the other two change what ships.
- **A (recommended):** They wait for the plans that fill them, as in the table above.
- **B:** `docs/` moves to the top now, with a copying step before every pack; the rest wait.
- **C:** All four now, as the design draws them.
- **Z:** in your own words.

**P-13. Where does putting the baseline into core's values go?** It is in none of the
plans listed so far. The baseline's handoff says it starts only from "the team's plan", and
does not say who writes that; the options below do.
- **A (recommended):** I write it next, for your approval, and it is carried out before any pre-release, so
  the first `4.0.0-alpha` already carries the baseline. Repairing CI publishing can run beside
  it. The Rust, Swift and Kotlin packages follow it.
- **B:** The same place in the order, but your team writes the plan.
- **C:** Publishing first. `4.0.0-alpha.1` goes out with 3.2's look to prove the pipeline;
  the baseline comes in a later alpha.
- **Z:** in your own words.

**P-14. Who carries this plan out?** Plan 1 was carried out by me alone (P-7 A), which
covered that plan only. These tasks also depend on each other's results.
- **A (recommended):** I do, in this session, as with plan 1. No other agents.
- **B:** A fresh agent for each task, with a fresh reviewer after it.
- **Z:** in your own words.

## Claude's calls, override any

- The work has its own working copy, `core-next/`, beside `core/`, so `core/` stays on
  `main` and the released layout and the baseline stay where every tool expects them.
- Repository paths written in shipped comments and documents say `packages/npm/…`. Design 3
  rewrites those documents.
- The one-off scripts in `tools/` have their paths updated and are otherwise left alone,
  including the six that already stop with an error.
- The move is its own commit. The pull request is merged with a merge commit, as core's are.
- Core's pull request #16 (Rust's scope and name) edits two of the files this plan changes,
  and already conflicts with `main` in the changelog. It is simplest settled before Task 2;
  if not, Task 6's rule carries it later.

## Who read this plan

A stronger reviewer model read the session before the plan was written. It asked for the
package comparison as the main proof, for the folders that are not a move to be put to
Meridian, and for the two workflow steps that CI would not show. The read of the written
plan against the design and the code was my own.

## What happened

| Step | Result |
|---|---|
| This plan on `main` | [Core #22](https://github.com/boomerbowser/prismata/pull/22), `5ede543` |
| `next` | Cut from `5ede543` on 13 December |
| The restructure on `next` | [Core #23](https://github.com/boomerbowser/prismata/pull/23), `c825dce`. The move alone is `d094566`; every edit is `6c55d37` |
| Rust's tools | [Prismata Rust #18](https://github.com/boomerbowser/prismata-rust/pull/18), `0d2e53b` |
| The package, before and after | As rehearsed: 1,088 files in both, 18 files and 22 lines that differ, identical with the old folder name put back |
| The workflow steps, with a changed date | Both pass; with the old path the step fails |
| The specification bundle | The same 10 file names as the v3.2.2 release |
| Carrying a fix | Without the setting, the new file stops as a conflict. With it there is none, and `npm test` passes |
| Node 22 | Core's check on GitHub passed, on the pull request and again on `next` after the merge |

**One change to the order.** The edits to both workflows (Task 4, steps 1 and 2) went into
Task 3's commit. The layout test checks the folders the workflows work in, so it could not
pass without them.

**Not run again on the real branch:** the one-off scripts in `tools/`, which were compared
in the rehearsal only. GitHub's own merge button was not tried for carrying a fix; the rule
does not use it.
