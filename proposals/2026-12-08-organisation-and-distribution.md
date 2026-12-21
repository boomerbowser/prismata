# Prismata's organisation and distribution: brief and record

**Status:** the brief is recorded; nothing is designed, moved, created, renamed or
deleted. A design follows only after Meridian's answers to the open questions
(`2026-12-08-organisation-and-distribution-questions.md`), and a plan only after the
design is approved.

## The brief, in Meridian's words (8 December 2026)

> We'd like you to redesign how we organize and distribute our in-house design system titled Prismata:
> - The new baseline outlined in Sketch is the definitive baseline, and the new Core.
> - Prismata itself is a platform-agnostic design system, and its Core documentation should reflect that. It needs to be rewritten with this in mind instead of it's current "web-first" approach.
> - Prismata should have a Prismata Web family of libraries, with Prismata React, Vue, Angular and Web Components being the libraries in question
> - Prismata Rust is our cross-platform component library for Rust, written for wide compatibility and apps that need a unified backend
> - Prismata SwiftUI is our component library for iOS, macOS, tvOS, and visionOS meant for apps that want or need tailored release binaries for Apple devices.
> - Prismata Compose is our Jetpack Compose/Kotlin library for Android devices meant for apps that want or need tailored release binaries for Android devices.
> - Prismata Native is our React Native library meant for apps that want or need to be bundled web applications.
> - The folders in the parent "prismata" folder need to be organized as such, as each component library will have it's own core package depending on the available package registry for each platform, and if there is no package registry will need a locally-downloadable core package available.
> - Each component library should seek to meet and reproduce Prismata's baseline, never the other way around.
> - Prismata had strict design requirements, but is still meant to be configurable to let developers adjust Prismata to suit the needs of their respective apps. This is the concept behind Prismata's "Environment Controls" and should also apply to spacing, depth, lighting, shadows, etc. Using just Prismata React as an example, the existing options aren't even available to components as props. The entire library seems to be allergic to props. There also didn't seem to be any context providers nor usage of React's deeper features like Hooks and APIs.
> - The Prismata Design System website needs to be updated to the new baseline, and the website itself needs to be redesigned (it's hideous and barely resembles a design system documentation website (i.e. the websites for Material Design, Fluent 2, and Spectrum by Adobe as an example). It looks more like a component library documentation website, which is a waste when the design system documentation website should be rich with visual aids and previews).
> - The Prismata React documentation website also needs to be updated alongside the Prismata Design System, and the website itself desperately needs to be redesigned (it's also hideous and doesn't quite resemble a React component library documentation website (i.e. MUI, Mantine, Blueprint as examples). It looks more like the website for DaisyUI, which is not quite what we're going for.)

## Side note, in Meridian's words (8 December 2026, sent while the survey was running)

> Side note, this is a major update to Prismata 4.0, Prismata React should also recieve a major version upgrade in-turn, and the new baseline is where all other component libraries will start their 1.0

## Meridian's answers to the eleven questions (8 December 2026)

The questions are in `2026-12-08-organisation-and-distribution-questions.md`. Verbatim:

> 1C, 2A, 3A, 4A, 5A, 6A, 7A, 8A, 9A, 10A, 11A

What each letter was, as it was put:

| # | Answer | What was put |
|---|---|---|
| 1 | C | The brief's first line is the approval of the baseline (B-3) and the go-ahead to move it into core (B-14). Recorded in the baseline's `REVIEW.md` as R-58; it replaces R-57's answer 4A. |
| 2 | A | One core package per language and registry, four in all: npm (the Web family and Native), a Rust crate, a Swift package, a Kotlin/Maven artifact. All generated from one platform-neutral source, published as nothing itself. A download where a platform has no public registry. |
| 3 | A | The local layout as drawn in the question (`core/`, `web/` with four libraries, `rust/`, `swiftui/`, `compose/`, `native/`, `sites/`). One repository per library kept, the Web family in one repository (React's, renamed). Repositories for new libraries are created when each library's plan is approved. |
| 4 | A | Remove the two merged working copies. Move the four unmerged ones and the older handoffs into one `archive/` folder, untouched, each listed for Meridian to rule on later. |
| 5 | A | Four web libraries, each in its framework's own idioms, sharing the npm core package (styles, tokens, behaviour logic). |
| 6 | A | The brief's names replace PD-1's and PD-8's, and package names follow: `@prismata/native`, crate `prismata`, `@prismata/vue`, `@prismata/angular`, `@prismata/web-components`. SwiftUI and Compose keep PD-1's names. |
| 7 | A | Amazon and Roku TVs are recorded as known gaps. Amazon TVs are assessed inside the Compose and Native designs. Roku needs its own library, designed later, outside this redesign. |
| 8 | A | Straight to 4.0.0, with alpha and beta pre-releases under a separate tag. B-15's opt-in stage is dropped. |
| 9 | A | Prismata React moves to 1.0.0. |
| 10 | A | Both the look and the depth of the React site are wrong. The six reference sites are studied closely first, then two or three directions per site are shown in Sketch. |
| 11 | A | Six designs in order, each approved before its plan: (1) organisation, distribution and versions; (2) the configuration model, Sketch first; (3) the core documentation rewrite; (4) the Web family; (5) the design system website; (6) the React documentation website. The websites' Sketch work can run beside 2 to 4. |

These answers cover the options as worded above and nothing wider. Design 1 is
`2026-12-08-organisation-and-distribution-design.md`.

## Meridian's answers to design 1's seven questions (8 December 2026)

The questions are in `2026-12-08-organisation-and-distribution-questions-2.md`. Verbatim:

> All recommended, and we are specifically telling you that the baseline is approved.

What "recommended" was for each, as it was put:

| # | Answer | What was put |
|---|---|---|
| Q-1 | A | Core's proposal files are committed on a branch, with a pull request for Meridian to merge. The baseline folder gets its own local history (no remote, the exported pictures left out), kept until it moves into core. |
| Q-2 | A | All four core packages are built in core's repository and released together at one version. Rust's `prismata-core` crate moves there, which changes Rust's confirmed architecture (01 §2; D-2, D-4). Rust's library builds against a crate from another repository. |
| Q-3 | A | The Swift core package is fetched from a small release-only repository holding nothing but the generated package. This creates one repository. |
| Q-4 | A | The Maven group id is decided at the first Kotlin pre-release. |
| Q-5 | A | The Web family's repository is named `prismata-web`. |
| Q-6 | A | `main` stays on 3.2.x for fixes. All 4.0 work is on one `next` branch, published as pre-releases. Core 3.3 to 3.5 are not made; their work lands in the pre-releases. |
| Q-7 | (no option was marked recommended; confirmed as approval by P-1 A on 9 December) | Read as approval of design 1 with the six answers put in: every question the design depended on is answered, and nothing was asked to change. Stated to Meridian as a reading when the plan was delivered, and put back to them as question P-1 of `2026-12-08-organisation-and-distribution-questions-3.md`, so it can be corrected. The plan still comes to Meridian before anything is moved. |

**The baseline's approval, said a second time.** "we are specifically telling you that the
baseline is approved" confirms answer 1C (R-58) in Meridian's own words, outside any
lettered option. Recorded in the baseline's `REVIEW.md` under R-58.

Brief and side note recorded as given. What each line is read to mean, and what it changes in what is already
ruled (B-1 to B-15, the baseline handoff's sequence, PD-1 and PD-8), is put to Meridian
in the questions file before anything is built on it.

## Meridian's answers to plan 1's eight questions (9 December 2026)

The questions are in `2026-12-08-organisation-and-distribution-questions-3.md`. Verbatim:

> 1A, 2A, 3A, 4: the next branch should be for merging and adoption only, with main holding the most current copy at all times, 5A, 6A, 7A, 8A

| # | Answer | What was put |
|---|---|---|
| P-1 | A | Design 1 is approved as written, with the six answers in it. This confirms the reading of Q-7 above. |
| P-2 | A | The whole baseline goes into core's public repository, as ruled (B-14, answer 1C). |
| P-3 | A | The ten Sketch documents are stored directly in git, committed only when Meridian approves a build; the repository's size is reported each time and the question is asked again at 500 MB. |
| P-4 | in Meridian's own words (no letter) | "the next branch should be for merging and adoption only, with main holding the most current copy at all times". The question was which branch holds the baseline; option A was `next` only, option B was `main`. Read on its letter: the baseline is on `main`, which holds its most current copy at all times, and `next` is not where it is kept. Whether the words also change Q-6 A ("All 4.0 work is on one `next` branch") is not settled by this answer; it is asked back before Phase B, with each reading as an option. |
| P-5 | A | The builder finds the font from the home folder; all ten documents are rebuilt and checked; the build log stays out of git. |
| P-6 | A | Claude changes the path in the three files of the app that reads the baseline, commits nothing there, and shows Meridian the difference. |
| P-7 | A | Claude carries the plan out in this session, task by task, with no other agents. |
| P-8 | A | Phase A now. Phase B once P-2 to P-6 are answered and Meridian has merged pull request #19. |

What follows from P-4 for the plan: Phase B was written for option A (a `next` branch
created in Phase B, the move as a pull request against `next`, core's checkout kept on
`next`). Those steps are superseded and wait for Meridian's reading of P-4; the move
under either reading becomes a pull request against `main`, which was not what P-8 A
approved, so Phase B is shown to Meridian again before it starts.

## Meridian's answers to P-9 and P-10 (9 December 2026)

The questions are at the end of `2026-12-08-organisation-and-distribution-questions-3.md`.
Verbatim:

> 9: next is always the pre-release branch, and main is the main release branch. When 4.0 is ready for adoption as the new standard for Prismata and all of it's component libraries, then it becomes the new main release version and whatever version is being worked on after 4.0 goes in the next branch. 10A and merge pr#19

| # | Answer | What it settles |
|---|---|---|
| P-9 | in Meridian's own words | `main` is the release branch; `next` is always the pre-release branch. 4.0 is made on `next`; when it is ready to be the standard for Prismata and every library it becomes `main`, and the version after it is then made on `next`. This keeps Q-6 A. With the P-4 answer ("main holding the most current copy at all times"), the baseline lives on `main`. |
| P-10 | A | The revised move starts once #19 is merged: a pull request against `main`, no `next` branch made for it, core's checkout on this Mac kept on `main`. |
| — | "merge pr#19" | Pull request #19 merged on Meridian's word, 9 December (`dde1ead`), its required check passing. |

These answers cover what was put and nothing wider.

## Meridian's words of 12 December 2026

| Asked | Meridian's answer, verbatim | What it covers |
|---|---|---|
| "Shall I merge all five pull requests in that order: core 21, core 20, React 29, Rust 17, then Rust 16, each only once its required checks pass?" | "Yes, merge all five" | Those five, merged the same day (`acb0a58`, `5c53426`, `735030f`, `09bc247`, `155ff51`). Plan 1 is finished. |
| "Shall I write the plan for the core restructure next?" | "Yes, write the plan" | Writing `2026-12-12-core-restructure-plan.md`. It approves nothing in that plan; its questions are P-11 to P-14. |
| "Do you approve the plan with the recommended answers (11A, 12A, 13A, 14A)?" | "Yes, approve all A" | The core restructure plan and these four answers, below. |

What each A said when it was approved (the full questions are at the end of the plan):

- **P-11 A.** The plan may start as written. It creates `next` in core's public repository
  and opens three pull requests in core and one in Rust, which Meridian merges. It
  publishes nothing.
- **P-12 A.** `generators/`, `platforms/`, a top-level `docs/`, and `libraries/` inside
  every package wait for the plans that fill them.
- **P-13 A.** Putting the baseline's values into core is the next plan. Claude writes it,
  for Meridian's approval, and it is carried out before any pre-release. That plan is not
  approved by this answer.
- **P-14 A.** Claude carries this plan out in this session, with no other agents.

## Meridian's words of 13 December 2026

| Asked | Meridian's answer, verbatim | What it covers |
|---|---|---|
| "Shall I merge core's pull request 22 (the plan and your recorded answers) into `main` once its check passes, and then carry on with the restructure?" | "Yes, merge 22 and carry on with the restructure" | Core #22, merged as `5ede543`, and the plan's next tasks up to its second stop. |
| "Shall I merge core's pull request 23 into `next` and Rust's pull request 18 into `main`?" | "Yes, merge both" | Those two, merged as `c825dce` and `0d2e53b`. Plan 2 is finished. |
