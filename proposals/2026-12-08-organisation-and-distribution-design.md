# Design 1: Prismata's organisation, distribution and versions

**Status:** approved by Meridian on 8 December 2026 ("All recommended, and we are
specifically telling you that the baseline is approved"), with the answers to Q-1 to Q-6
put in below. Q-7 had no recommended option; the message is read as approval and that
reading was stated to Meridian. Nothing here is done yet: no folder is moved, no repository
renamed, no package created or published. The plan is
`2026-12-08-organisation-and-distribution-plan.md`, and it comes to Meridian before
anything moves.

**Built on:** the brief, side note and eleven answers of 8 December 2026, recorded verbatim
in `2026-12-08-organisation-and-distribution.md`; the rulings B-1 to B-15
(`2026-12-03-baseline-outside-the-web.md`); and Rust's confirmed decisions D-1 to D-11
(`prismata-rust/docs/design/00-overview.md`). This is the first of six designs (answer
11A). It does not design the configuration model, the documentation rewrite, any library
or either website.

---

## 1. What this is for

Prismata is one design, drawn in Sketch and approved there (R-58, 8 December). Everything
else exists to carry that design to a platform without changing it. Today the folders, the
repositories and the one core package say something different: that Prismata is a web
package with other platforms attached.

**Goals**
- The layout shows the rule: one source, then one library per framework, each reproducing
  the baseline.
- Every platform gets Prismata's values from a package in its own language, from its own
  registry.
- A team with no registry access can download the same package.
- Version numbers say what they mean: Prismata 4.0 is the baseline; a library's 1.0 is its
  first release that reproduces it.

**Not in this design**
- What the core packages contain beyond what core already publishes (the record's schema
  is B-1's work; new settings are design 2).
- The content of the documentation (design 3) and of any library (design 4 onwards).

**What would make it a failure**
- A library's repository defining a Prismata value.
- Two platforms' core packages at the same version holding different values.
- A move that loses unmerged work or the record of a ruling.

---

## 2. Approaches

The answers chose between these, so they are recorded here with what each costs.

| Question | Chosen | Not chosen, and why it loses |
|---|---|---|
| How many core packages | **One per language and registry, four** (2A) | One per library (seven or more): five of the libraries share npm, so five packages would hold the same values and could drift. |
| Repositories | **One per library, the Web family together** (3A) | One repository for everything: every library's release would wait on every other's checks. Local folders only: the repositories would keep saying "web first". |
| The Web family | **Four idiomatic libraries on one shared npm core** (5A) | Web Components with wrappers: least work, but React loses React Aria and no wrapper feels native. |
| Reaching 4.0 | **Straight to 4.0.0 with pre-releases** (8A) | Opt-in during 3.x (B-15): a switch to build and two looks to keep. |

One choice was not asked in the first batch and decides most of section 3: where the four
core packages are built. Meridian chose core's repository (Q-2, answer A). The alternative
was each library's repository building its own core package from a bundle, which keeps
Rust's architecture but lets four places hold different values.

---

## 3. The source and the four core packages

### 3.1 One source

Core's repository (`boomerbowser/prismata`) becomes the platform-neutral source. It holds:

| Part | What it is | Published as |
|---|---|---|
| `baseline/` | The ten Sketch documents, the record, the rulings, the tools and the handoff (moved from `sketch/baseline/`, B-14) | Nothing. It is the authority, not a package |
| `docs/` | The specification, rewritten platform-neutral (design 3) | Inside every core package, and on the website |
| `platforms/` | The platform register: each platform's technique and availability (B-1) | Inside every core package |
| `generators/` | The tools that write each core package's values from the record | Nothing |
| `packages/` | All four core packages (Q-2 A) | See 3.2 |
| `libraries/` | The contract, the parity table and the library registry | Inside every core package |
| `proposals/`, `tools/`, `tests/`, `validation/` | As today | Nothing |

Today's inner `core/` folder (the npm package) becomes `packages/npm/`, so that "core" means
the repository and not one registry's package.

### 3.2 Four core packages

| Language | Registry | Package | Serves |
|---|---|---|---|
| JavaScript and TypeScript | npm | `@prismata/core` (exists, 3.2.2 today) | Prismata React, Vue, Angular, Web Components, Native |
| Rust | crates.io | `prismata-core` | Prismata Rust |
| Swift | none confirmed (3.3) | Swift package `PrismataCore` | Prismata SwiftUI |
| Kotlin | Maven Central | `<group id>:prismata-core`; the group id is decided at the first Kotlin pre-release (Q-4 A) | Prismata Compose |

A core package holds three kinds of thing, and each has its own rule:

| Kind | Examples | Rule |
|---|---|---|
| **Values** | Tokens, palettes, material and surface records, motion recipes, the catalogue, the register | Generated from the record. Never written or edited by hand, in any language |
| **Arithmetic** | The resolver (derived colours, shadows scaled by elevation, durations), the palette generator, the spring | Written once per language, by hand. Proved equal by shared test vectors that core generates from the record. Rust already works this way |
| **One platform's implementation** | The web's stylesheets, shaders and behaviour logic in the npm package | Hand-written, and checked against the record (B-1). No other language's package carries it |

Further rules:
- **One version number on every registry.** 4.0.0 is the same baseline in all four. A check
  in core compares every package's values and vectors with the record before a release.
- **A library depends on its language's core package for every Prismata value.** It never
  copies a value into its own repository.

### 3.3 What was checked about each registry

| Registry | Checked on 8 December 2026 | Still to confirm in the plan |
|---|---|---|
| npm | `@prismata/core` is published at 3.2.2. `@prismata/native`, `/vue`, `/angular` and `/web-components` are not published (the registry answers "not found") | Nothing |
| crates.io | **Not checked against the registry.** Rust's own README said on 2 December that the crate names were not reserved; placeholder crates exist locally in `prismata-rust/reserve/` | Whether `prismata` and `prismata-core` are free or reserved |
| Swift | Swift packages are fetched from a git repository with the manifest at the repository's root. Swift has a registry protocol, but I found no confirmed public central registry. **My sources here were forum threads, not Apple's documentation** | Both findings, from Apple's current documentation |
| Maven Central | Publishing needs a verified namespace: a domain you own (proved with a DNS record), or `io.github.<username>` | The group id, at the first Kotlin pre-release (Q-4 A) |

### 3.4 The download

Every core release attaches these to its GitHub release, for teams without registry access
and for any platform with no public registry:

- one archive per language, holding exactly what that registry's package holds;
- the neutral bundle: the record, the register, the documentation and the reference images.

Swift is the case the brief describes. Until a public registry is confirmed, the Swift core
package is reached two ways: by git tag from a small release-only repository that holds
nothing but the generated package (Q-3 A), and as the downloaded archive added to a project
as a local package. Creating that repository is Meridian's, when the first Swift core
package exists.

### 3.5 Building before a release exists

Publishing from CI fails today, and Meridian publishes by hand. So:
- Every pre-release is a hand-publish by Meridian until CI publishing is repaired. Repairing
  it is a step of the plan, not assumed.
- No library's development waits for a publish. Each builds against the core package on
  disk: a workspace link for npm, a path override for Cargo, a local package for Swift, an
  included build for Gradle. Only a release names a published version.

---

## 4. The libraries

| Library | Package (6A) | Core package | Platforms, from the brief |
|---|---|---|---|
| Prismata React | `@prismata/react` | npm | Web |
| Prismata Vue | `@prismata/vue` | npm | Web |
| Prismata Angular | `@prismata/angular` | npm | Web |
| Prismata Web Components | `@prismata/web-components` | npm | Web, with no framework |
| Prismata Native | `@prismata/native` | npm | Apps bundled from web technology (React Native) |
| Prismata Rust | crate `prismata` | Rust | Cross-platform, for apps that need one backend |
| Prismata SwiftUI | Swift package `PrismataSwiftUI` | Swift | iOS, macOS, tvOS, visionOS |
| Prismata Compose | Maven artifact `prismata-compose` | Kotlin | Android |

- The four Web libraries are written separately, each in its framework's idioms (5A). They
  share `@prismata/core` only.
- "Prismata Native" and `@prismata/native` replace PD-1's "Prismata React Native" and
  `@prismata/react-native` (6A).
- "Prismata Rust" was already the confirmed name (D-4, 2 December), with the crate
  `prismata`. Answer 6A agrees with it and changes nothing. **A correction:** the first
  batch's question 6 said the brief's Rust name differed from an earlier ruling. It cited
  PD-8 and missed that D-4 had already replaced it.
- The library registry (`libraries.json`) and the parity table gain a key per library:
  `react`, `vue`, `angular`, `web-components`, `native`, `rust`, `swiftui`, `compose`. Today's
  `web` key means React only, and `react-native` becomes `native`.

### Platforms and known gaps (7A)

| Platform | Served by | Note |
|---|---|---|
| Web | The Web family | |
| iOS, macOS, tvOS, visionOS | SwiftUI; also Rust and Native where an app chooses them | visionOS is new with this brief. iPadOS is read as included with iOS |
| Android | Compose; also Rust and Native | |
| Windows, Linux | Rust only | No other library is named for them |
| Amazon TVs | **Gap, to assess** | Amazon has two systems. Fire OS is Android, so Compose is the candidate. Vega OS is not Android and is built on React Native, so Native is the candidate. Each library's design assesses its half |
| Roku TVs | **Gap** | Roku apps are written in Roku's own language (BrightScript, with SceneGraph). None of the eight libraries can run there. It needs its own library, designed later, outside this redesign |

---

## 5. Folders and repositories

### 5.1 The parent folder

```
prismata/
  core/                 boomerbowser/prismata          (today prismata-design-system/)
    baseline/           the Sketch baseline            (today sketch/baseline/)
  web/                  boomerbowser/prismata-react, renamed prismata-web (Q-5 A)
    react/              the library and its documentation site
    vue/                empty until its plan is approved
    angular/            empty until its plan is approved
    web-components/     empty until its plan is approved
  rust/                 boomerbowser/prismata-rust     (today prismata-rust/)
  swiftui/              planning folder, no repository yet
  compose/              planning folder, no repository yet
  native/               planning folder, no repository yet (today prismata-react-native/)
  sites/
    design-system/      boomerbowser/prismata-preview  (today prismata-preview/)
  archive/              see 5.3
```

- The React documentation site stays with React (`web/react/`, today `apps/docs`). It
  documents one library, so it lives and releases with it.
- The design system website keeps its repository and its name until design 5 decides
  otherwise.
- `.claude/` (the workspace skill and launch file) stays at the top.

### 5.2 Repositories

| Repository | Change |
|---|---|
| `prismata` | Restructured inside (3.1). Not renamed |
| `prismata-react` | Renamed `prismata-web` (Q-5 A), and restructured so React sits in `react/` beside its three siblings. GitHub redirects the old address. The Vercel project's root folder and the package's repository address change with it |
| `prismata-rust` | Not renamed. Its `prismata-core` crate moves to core's repository (Q-2 A); the library keeps everything else and builds against that crate |
| `prismata-preview` | No change |
| New repositories | None for libraries in this design: each is created when its library's plan is approved (3A). The one other new repository is the Swift release-only one (Q-3 A), created by Meridian when the first Swift core package exists |

### 5.3 What is removed, and what goes to `archive/` (4A)

| Folder | State, read 8 December | What happens |
|---|---|---|
| `prismata-design-system-fidelity/` | Branch merged (core #7). No commits of its own | Working copy removed; the branch is untouched |
| `prismata-react-shadows/` | Pull request merged (React #26), but the branch shows 3 commits not on `main` | Removed only if the plan's check finds no content that `main` lacks. Otherwise it goes to `archive/` |
| `prismata-design-system-scale/` | 2 unmerged commits (the motion scale check) | `archive/`, untouched |
| `prismata-design-system-styling/` | 1 unmerged commit (a styling proposal) | `archive/`, untouched |
| `prismata-react-styling/` | 1 unmerged commit (a styling proposal) | `archive/`, untouched |
| `prismata-react-platforms/` | 1 unmerged commit (a Rust platform page) | `archive/`, untouched |
| `docs-site-redesign/` | The 26 November redesign and prototype | `archive/` |
| `prismata-sister-libraries/` | The programme handoff, with PD-1 to PD-8 | `archive/`; the workspace skill's tools that read it are repointed |
| `FIDELITY-HANDOFF.md` | 28 November handoff | `archive/` |
| `sketch/` (apart from `baseline/`) | The 3 December Resin panel study and its comparisons | `archive/` |

Nothing in `archive/` is edited or deleted. The table above is the list Meridian rules on
later, one row at a time.

### 5.4 What a move breaks

> **9 December, after Phase A.** The move changed 71 files outside the dated records:
> 25 in the three repositories' pull requests (core #20: 5, React #29: 9, Rust #16: 11),
> and 46 local files (the workspace skill and launch file 9, the Meridian skills 5, the
> baseline's tools and handoff 8, the planning folders 10, core's local authority
> documents 3, memory 11). The search
> also found four files the plan had not listed (two of Rust's tools, a Rust spike test,
> core's `PRODUCT.md`). As corrected above, one of Meridian's apps reads the baseline
> folder; it is untouched until Phase B (P-6 A). Rust's build cache had to be rebuilt,
> because compiled tests carry their folder.

Today's folder names are written into files. A search on 8 December found **164 files**
that mention one, outside the archive candidates, plus 22 memory notes. Some mentions are
web addresses or package names that do not change; the plan sorts them.

| Where | Files |
|---|---|
| `prismata-rust/` (45 of them placeholder crates) | 87 |
| `prismata-design-system/` | 27 |
| `prismata-react/` | 16 |
| `sketch/baseline/` (tools, builder, handoff, plans) | 14 |
| The workspace skill `prismata-sister-library` | 8 |
| Five of the ten Meridian skills in `~/.claude/skills/` | 10 |
| `prismata-preview/`, `prismata-compose/`, `prismata-react-native/` | 6 each |
| `.claude/launch.json`, `FIDELITY-HANDOFF.md` | 1 each |

The plan lists every file, changes each that needs it, and proves it by a search that finds
no old local path outside `archive/`. Meridian's own apps are unaffected: they install
`@prismata/core` from npm.

**Corrected on 8 December 2026, while the plan was written.** "Meridian's own apps are
unaffected" was wrong for one app: two of its design tools read the baseline folder at
`sketch/baseline/`, and one of its notes names it. The local folder renames do not touch
it; the baseline's move into core does. The plan's question P-6 asks what to do. Two more
things the plan found: core's `AGENTS.md` is a local file that git ignores, so the
"authority documents" pull request holds the README only; and core's repository is public,
so the baseline's move publishes it (P-2).

---

## 6. Versions

| Package | Today | Becomes | Rule |
|---|---|---|---|
| Prismata (every core package) | `@prismata/core` 3.2.2 | **4.0.0** | The baseline. One number on every registry |
| Prismata React | 0.2.0-alpha.1 | **1.0.0** (9A) | Requires core 4 |
| Every other library | none | **1.0.0** | Its first release that reproduces the baseline |

- **Pre-releases (8A).** Work towards 4.0.0 is published as `4.0.0-alpha.N`, then
  `4.0.0-beta.N`. On npm these go under a `next` tag, so a plain install still gives 3.2.
  Libraries publish `1.0.0-alpha.N` the same way. Each is a hand-publish for now (3.5).
- **3.x (Q-6 A).** 3.2.2 is the last 3.x feature release. `main` stays on 3.2.x and takes
  fixes only until 4.0.0. All 4.0 work is on one `next` branch in each repository. Core 3.3
  to 3.5 are not made. The baseline look is not offered in 3.x: answer 8A replaces B-15's
  opt-in stage.

  > **9 December.** Asked which branch holds the baseline (plan 1, P-4), Meridian answered:
  > "the next branch should be for merging and adoption only, with main holding the most
  > current copy at all times". On its letter the baseline lives on `main`. Whether it also
  > changes this paragraph (where 4.0 work is made) is asked back to Meridian; until they
  > answer, this paragraph stands for everything but the baseline.
  >
  > **Answered the same day (P-9):** "next is always the pre-release branch, and main is
  > the main release branch. When 4.0 is ready for adoption as the new standard for
  > Prismata and all of it's component libraries, then it becomes the new main release
  > version and whatever version is being worked on after 4.0 goes in the next branch."
  > This paragraph stands; the baseline lives on `main`.
- **After 4.0.0.** A change to a drawn value that alters an existing component's default
  look is a major release. A new component, setting or platform entry is a minor. A library
  states the core range it reproduces, and its own major changes only when its own API
  breaks.
- **Who releases.** Merging, tagging and publishing stay Meridian's.

---

## 7. What changes in what is already ruled

| Ruling | Change | By |
|---|---|---|
| R-57 answer 4A (baseline not approved yet) | Replaced: the baseline is approved | Answer 1C (R-58) |
| B-15 (opt-in look during 3.x) | Opt-in stage dropped | Answer 8A |
| PD-1 (Prismata React Native, `@prismata/react-native`) | Prismata Native, `@prismata/native` | Answer 6A |
| PD-8 (Prismata for Rust) | Already replaced by D-4 (2 December). No change from this brief | — |
| Baseline handoff, order of work (`05-sequence.md`) | Step 6 (opt-in) goes. Steps 2 to 5 keep their work but do not ship as core 3.3 to 3.5; it lands in the 4.0 pre-releases. The handoff says so since 8 December | 8A; Q-6 A |
| Rust's confirmed architecture: "one workspace, layered crates", with `prismata-core` in Rust's repository (01 §2; D-2, D-4) | Changed: `prismata-core` is built and released from core's repository. Rust's own documents (`01-architecture.md`, the development plan) are updated in the plan | Q-2 A |
| Core pull request #16 | Open since 2 December. It already says "Prismata Rust", so this brief does not change it. Merging it is Meridian's | — |

The baseline's own README and handoff were corrected on 8 December to say it is approved.
Core's `AGENTS.md`, `DESIGN.md` and `PRODUCT.md` change in the plan, with the baseline's
move into core, because they must point at the baseline where it will live.

---

## 8. Order of work (an outline, not the plan)

1. **Protect the records first (Q-1 A; done on 8 December, before the plan).** Several records of Meridian's
   rulings are in no repository today: the baseline folder (`REVIEW.md`, the record, the
   tools, the ten documents), the B-1 to B-15 proposal, and the three files of this design.
   Core's proposal files are committed on a branch with a pull request for Meridian, and
   the baseline folder has its own local history, without the exported pictures.
2. **Check.** Every repository clean; the two merged working copies compared with `main`.
3. **Move the local folders** and fix every path (5.4). Reversible. Each repository's own
   checks, the baseline check and the state tool are run after.
4. **Move the baseline into core** and change the authority documents, as a pull request.
5. **Restructure core's repository** (3.1) on its `next` branch, as a pull request.
6. **Rename and restructure React's repository**, as a pull request, with the Vercel change.
7. **Update the library registry and parity table** for eight libraries.
8. **Repair CI publishing**, then pre-releases.
9. **Names.** Reserving a package name means publishing a placeholder, which is Meridian's.

Designs 2 to 6 do not wait for steps 2 to 9. They wait only for this design's approval.

---

## 9. The seven questions, answered

"All recommended" (Meridian, 8 December). The questions are in
`2026-12-08-organisation-and-distribution-questions-2.md`.

| # | Question | Answer |
|---|---|---|
| Q-1 | How are the unprotected records made safe now? | A: core's proposals committed on a branch with a pull request; the baseline folder gets its own local history until it moves |
| Q-2 | Where are the four core packages built? | A: all in core's repository. Rust's `prismata-core` moves there |
| Q-3 | Where is the Swift core package fetched from? | A: a small release-only repository |
| Q-4 | The Maven group id | A: decided at the first Kotlin pre-release |
| Q-5 | The Web family repository's name | A: `prismata-web` |
| Q-6 | Which branch carries 4.0 work? | A: `main` stays 3.2.x for fixes; one `next` branch for 4.0; no 3.3 to 3.5 |
| Q-7 | Is design 1 approved? | No option was marked recommended. Read as approved, and stated to Meridian |

## 10. Claude's calls, override any

- The repository's inner `core/` folder becomes `packages/npm/`.
- One version number across every core package (3.2).
- A library takes every Prismata value from its core package and copies none (3.2).
- The three kinds of content and their rules: values generated, arithmetic ported and
  proved by vectors, one platform's implementation hand-written and checked (3.2).
- Registry keys: `react`, `vue`, `angular`, `web-components`, `native`, `rust`, `swiftui`, `compose`.
- The React documentation site stays in React's folder; `sites/` holds only the design
  system website.
- The design system website's repository keeps its name until design 5.
- The pre-release tag on npm is `next`, for core and for React.
- The rule for versions after 4.0.0 (section 6).
- iPadOS is read as included with iOS for SwiftUI.
- The baseline's 2.4 GB of exported pictures stay out of git; the committed reference
  images come with the check in CI (the baseline handoff's step 4).
- The physical move of the baseline waits for the plan, because the same plan renames the
  folder it moves into.

## 11. Left to the plan's author

- ~~Whether the Sketch documents are stored in git directly or through large-file storage.~~
  Not the plan author's after all: it is permanent once pushed, so it is asked (P-3).
- The sorted list of files in 5.4 and the order they are changed in.
- How each generator in `generators/` is written, within B-1's record.
- How the Vercel projects are repointed.
- How CI publishing is repaired.

## 12. Who read this design

The builder's read-through was my own, not a second reader's. A stronger reviewer model
then checked the session and found eight gaps, which are corrected here: what is generated
against what is ported, Rust's confirmed architecture, the unprotected records, sections
that read as settled while depending on open questions, the questions' form, three
unlisted calls, how libraries build before a release, and a path count that had been cut
short.
