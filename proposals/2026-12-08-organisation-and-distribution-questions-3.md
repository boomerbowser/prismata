# Design 1's plan: eight questions

8 December 2026. For Meridian. These go with
`2026-12-08-organisation-and-distribution-plan.md`. They are ordered by how much work each
blocks. Nothing is moved, created or published until they are answered.

Answer as `1A 2B 3Z: your words`. A skipped question stays open. Questions 2 to 6 are
needed only for Phase B (the baseline into core's repository); Phase A (the folders on
this Mac) needs 1, 7 and 8.

---

## P-1. Is design 1 approved?

Your last message was "All recommended, and we are specifically telling you that the
baseline is approved." Six of the seven questions had a recommended option. The seventh,
"is design 1 approved?", had none. I read your message as approval and wrote the plan on
that reading. If the reading is wrong, the plan is wrong with it.

- **A (recommended):** Yes. Design 1 is approved as written, with the six answers in it.
- **B:** Yes, with changes (say which under Z).
- **C:** Not yet.
- **Z:** in your own words.

## P-2. Core's repository is public. Does the whole baseline go into it?

`boomerbowser/prismata` is public (the design system site's repository is private).
Moving the baseline in, as ruled (B-14, and your answer 1C), publishes: the ten Sketch
documents; `REVIEW.md`, which holds every ruling with your words; the question batches;
the build plans; the handoff; the record; the tools and the builder; and the Manrope font
file with its licence (core already publishes that font). I searched every text file and
the inside of all ten Sketch documents: no e-mail address, no name of an unreleased app,
and nothing personal in the documents. Three text files hold a personal path (P-5). Pull request #19 has already made today's proposal files readable
on GitHub, as you chose in Q-1.

- **A (recommended):** Publish all of it, as ruled. Core's proposals, with your words in
  them, are public already, and the handoff and the record cite `REVIEW.md` on nearly
  every page.
- **B:** Publish the documents, the record, the tools and the handoff. Keep `REVIEW.md`,
  the question batches and the build plans out; they stay in a local history. The
  citations to them then lead nowhere for an outside reader.
- **C:** Not into the public repository. The baseline goes into a new private repository
  (creating it is yours). This departs from B-14.
- **Z:** in your own words.

## P-3. How are the ten Sketch documents stored?

They are 49 MB together (1.7 to 8.6 MB each). Git cannot store a changed Sketch document
as a small difference, so each commit of a rebuilt set adds up to 49 MB for good. GitHub
recommends that a repository stay under 1 GB (its pages give more than one figure) and
refuses any file over 100 MB. This is hard to change once pushed.

- **A (recommended):** Directly in git, and committed only when you approve a build, not
  at every rebuild. I report the repository's size each time and ask this again at
  500 MB. Nothing to install and no allowance to run out.
- **B:** Git's large-file storage. The repository stays small. GitHub's documentation
  gives a free allowance of 10 GB of storage and 10 GB of downloads a month; past it,
  with no payment method, pushes of documents stop. It is not installed on this Mac, and
  every copy of the repository and every CI job then needs it.
- **C:** Not in git. Each approved build's documents are attached to a GitHub release;
  git holds the record, the builder and each document's fingerprint. A copy of the
  repository alone then has no drawings in it.
- **Z:** in your own words.

## P-4. Which branch holds the baseline?

You ruled that `main` stays on 3.2.x for fixes and one `next` branch carries 4.0 (Q-6).
The baseline is published as nothing, so it could sit on either.

- **A (recommended):** `next` only. A ruling's change to the record and the values
  generated from it can then land as one change. The cost: on this Mac, core's folder
  must stay on `next`, because switching it to `main` takes the baseline off the disk
  until it is switched back. A 3.2.x fix is made in a second working copy, and new
  proposals and records go to `next`.
- **B:** `main`, and `next` inherits it. The baseline is always on disk. Every change to
  the record then needs two merges from you (into `main`, then `main` into `next`)
  before 4.0 work can use it.
- **Z:** in your own words.

## P-5. The builder names this Mac's account

Three files in the baseline hold a path that begins with this Mac's account name: the
builder (where it finds the Manrope font), one tool, and the last build's log. The tool
is fixed in Phase A whatever you answer. The builder is different: the build stamps
record which builder drew each document, so changing one line of it means all ten
documents are rebuilt (22 minutes when last done, plus a 3.5 minute check). The rebuilt
documents replace the ones you approved today; the check and the stamps are what say
they are the same drawing.

- **A (recommended):** Change the builder to find the font from the home folder, rebuild
  all ten, run the check, and leave the build log out of git.
- **B:** Publish the builder and the log as they are. The account name becomes public in
  two files.
- **Z:** in your own words.

## P-6. One of your apps reads the baseline folder

Design 1 said your apps are unaffected by the move. That was wrong for one of them: two
of its design tools read the baseline at its present place, and one of its notes names
that place. They break when the baseline moves in Phase B. (The app's name is left out of
this file because it goes to a public repository.)

- **A (recommended):** I change the path in those three files, commit nothing, and show
  you the difference.
- **B:** I leave a link at the old place that points to the new one, and the app's files
  are not touched.
- **C:** I leave it to you.
- **Z:** in your own words.

## P-7. Who carries the plan out?

- **A (recommended):** I do, in this session, task by task, and you see each phase's
  proof. No other agents are started. The tasks depend on each other's results, and a
  mistake in a move is cheaper to catch by one hand that knows the whole plan.
- **B:** A fresh agent for each task with a fresh reviewer after it. This means you are
  asking me to start agents.
- **Z:** in your own words.

## P-8. What may start?

- **A (recommended):** Phase A now. Phase B as soon as P-2 to P-6 are answered and you
  have merged pull request #19 (the `next` branch is made from `main`, and needs the
  proposals in it); if both are so when Phase A's proof is done, it follows without
  another stop.
- **B:** Phase A only. I ask again before Phase B.
- **C:** Nothing yet (say what to change under Z).
- **Z:** in your own words.

---

## Asked 9 December 2026, after Meridian's answers

Meridian answered `1A, 2A, 3A, 4: the next branch should be for merging and adoption
only, with main holding the most current copy at all times, 5A, 6A, 7A, 8A`. Phase A is
done. Two questions before Phase B.

## P-9. What does the answer to P-4 cover?

P-4 asked which branch holds the baseline. Your words put the baseline on `main`, always
current, and make `next` a branch for merging and adoption only. Read on their letter,
that settles the baseline. They may also change Q-6 A from 8 December ("`main` stays on
3.2.x for fixes. All 4.0 work is on one `next` branch"). Phase B is the same under both
readings below; the later plans (core's restructure, the first 4.0 pre-release) differ.

- **A (recommended):** The baseline only. The baseline lives on `main` and `main` always
  holds its current copy. 4.0 code work (adopting the baseline into tokens, CSS and
  packages) is merged into `next` and released from there as pre-releases, as Q-6 A said;
  `main` keeps 3.2.x fixes, the baseline and the records, and is merged into `next`
  whenever it changes.
- **B:** All of Prismata. Everything, 4.0 work included, lands on `main` first; `next` only
  gathers what is merged for adoption and pre-release. 3.2.x fixes then need their own
  branch (for example `release/3.2`), because `main` would no longer be 3.2. This
  replaces Q-6 A.
- **Z:** in your own words.

## P-10. May the revised Phase B start?

Under either reading, Phase B changes in three ways from what P-8 A approved:
the move is a pull request against **`main`** (your default branch) instead of `next`;
no `next` branch is created now (it is made when 4.0 work starts); and core's folder on
this Mac stays on `main`, with no second working copy for 3.2.x fixes. Everything else
is as written: the builder's font path fixed, all ten documents rebuilt and checked
(about 22 minutes plus 5), the history bundled, the scans for personal paths, and the app
that reads the baseline updated and shown to you uncommitted.

- **A (recommended):** Yes. It starts as soon as you have merged pull request #19 (P-8 A).
- **B:** Show me the pull request's description and the scan results before it is pushed.
- **C:** Not yet.
- **Z:** in your own words.
