# Design 1 (organisation, distribution and versions): open questions

8 December 2026. For Meridian. These come from writing design 1
(`2026-12-08-organisation-and-distribution-design.md`). They are ordered by how much work
each blocks. Nothing is moved, renamed, committed or created until they are answered.

Answer as `1A 2B 3Z: your words`. A skipped question stays open.

---

## 1. How are the unprotected records made safe now?

Several records of your rulings are in no repository. The baseline folder (its review log,
the record, the tools and the ten Sketch documents) has never been in one. In core's
folder, the B-1 to B-15 proposal and today's three files are not committed. A disk fault
or a wrong move would lose them. Committing is yours to allow.

- **A (recommended):** I commit core's proposal files on a branch and open a pull request
  for you to merge. I give the baseline folder its own local history today (no remote, the
  exported pictures left out), kept until it moves into core.
- **B:** Only the pull request for core's proposal files. The baseline folder waits for
  its move into core.
- **C:** Nothing yet. It is all done in the plan's first step.
- **Z:** in your own words.

## 2. Where are the four core packages built?

You chose one core package per language, all generated from one source (answer 2A). That
did not say where each is built and released. Rust's confirmed design keeps its
`prismata-core` crate in Rust's own repository ("one workspace, layered crates"; D-2, D-4).

- **A (recommended):** All four in core's repository, released together at one version.
  Rust's `prismata-core` crate moves there, which changes Rust's confirmed architecture.
  Rust's library then builds against a crate from another repository: a path on disk while
  developing, a published version at release.
- **B:** Core's repository publishes the npm package and the neutral bundle only. Each
  other library's repository builds its own core package from that bundle. Rust keeps its
  architecture. Four places can then hold different values, held together only by a check.
- **Z:** in your own words.

## 3. Where is the Swift core package fetched from?

Swift fetches a package by cloning a whole git repository, with the manifest at its root.
Core's repository will hold the Sketch documents (50 MB today, and each rebuild adds to its
history). I found no confirmed public registry for Swift; my sources were forum threads,
and the plan confirms it from Apple's documentation. The downloadable archive exists either
way.

- **A (recommended):** A small release-only repository holding nothing but the generated
  Swift core package. This creates one repository.
- **B:** The Swift manifest at the root of core's repository. No new repository, but every
  Swift app's build clones the Sketch documents' history.
- **C:** Decide when Prismata SwiftUI's plan is written. Until then Swift has the download
  only.
- **Z:** in your own words.

## 4. The Maven group id

Compose's core package is named `<group id>:prismata-core`. Maven Central accepts a group
id only for a domain you own (proved with a DNS record), or `io.github.<username>`, which
is tied to one person's GitHub account. It is hard to change after the first publish. This
has been open since PD-1 (28 November). Nothing in design 1 needs it before the first
Kotlin pre-release.

- **A (recommended):** Decide at the first Kotlin pre-release.
- **B:** A domain Meridian owns. Write it after the letter (`4B: example.com`).
- **C:** `io.github.` followed by the GitHub account's name.
- **Z:** in your own words.

## 5. The Web family repository's name

You approved keeping the Web family in React's repository, renamed (answer 3A). The name
was not given. GitHub redirects the old address after a rename.

- **A (recommended):** `prismata-web`.
- **Z:** in your own words.

## 6. Which branch carries the 4.0 work?

You chose to go straight to 4.0.0 with pre-releases (answer 8A). The baseline handoff
planned three earlier releases, core 3.3 to 3.5, that change no one's look (the record in
core, the check in CI, the generators).

- **A (recommended):** `main` stays on 3.2.x for fixes. All 4.0 work is on one `next`
  branch, published as pre-releases. The 3.3 to 3.5 releases are not made; their work
  lands in the pre-releases.
- **B:** Keep 3.3 to 3.5 on `main`, since they change no one's look. Only the look itself
  waits for 4.0.
- **Z:** in your own words.

## 7. Is design 1 approved?

Approval covers the design as written, with your answers to 1 to 6 put into it. It is not
approval of a plan: the plan is written next and comes to you before anything is moved.

- **A:** Approved, with the answers above.
- **B:** Not yet. Say what to change.
- **Z:** in your own words.
