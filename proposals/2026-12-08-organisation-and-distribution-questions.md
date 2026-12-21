# Prismata's organisation and distribution: open questions

8 December 2026. For Meridian. These come from the brief recorded in
`2026-12-08-organisation-and-distribution.md`. They are ordered by how much work each
blocks. Nothing is designed, moved, renamed or deleted until they are answered.

Answer as `1A 2B 3Z: your words`. A skipped question stays open.

---

## 1. Is the brief's first line the approval of the baseline?

You wrote: "The new baseline outlined in Sketch is the definitive baseline, and the new
Core." Earlier the same day you ruled that the baseline as a whole is not approved yet and
the design team looks first (R-57, answer 4A). Two things are still yours to say: the
approval that makes the baseline the authority over the website (B-3), and its move into
core's repository (B-14).

- **A (recommended):** Direction only. The baseline is what Core is built from, and this
  redesign is designed against it as it stands. The approval and the move still wait for
  the design team's look.
- **B:** It is the approval (B-3). The baseline is the authority from today; the move into
  core waits.
- **C:** It is the approval and the go-ahead to move the baseline into core (B-3 and B-14).
- **Z:** in your own words.

## 2. How many core packages?

You wrote that each component library will have its own core package, depending on the
registry for its platform. Seven libraries are named, but several share a language and a
registry: React, Vue, Angular, Web Components and Native are all on npm.

- **A (recommended):** One core package per language and registry, four in all: npm
  (serves the Web family and Native), a Rust crate, a Swift package and a Kotlin/Maven
  artifact. All four are generated from one platform-neutral source (the baseline and its
  record), which is published as nothing itself. Where a platform has no public registry,
  the same package is offered as a download.
- **B:** One core package per library, seven or more.
- **C:** As A, but Native gets its own core package apart from the Web family's.
- **Z:** in your own words.

## 3. Does the reorganisation cover the repositories, or only the folders on this Mac?

Today the parent folder holds 15 folders: core, the preview site, React, Rust, three
planning folders, six extra working copies of branches, an earlier docs redesign and the
Sketch baseline. The GitHub repositories are separate: `prismata` (core),
`prismata-preview`, `prismata-react`, `prismata-rust`. Creating, renaming or merging
repositories is hard to reverse.

My reading of the layout you describe:

```
prismata/
  core/              the baseline, the record, the documentation, the generators
  web/               react/  vue/  angular/  web-components/
  rust/
  swiftui/
  compose/
  native/
  sites/             the design system website
```

- **A (recommended):** This local layout, with one repository per library kept, and the
  Web family in one repository (React's, renamed) so its four libraries share tooling.
  Repositories for new libraries are created when each library's plan is approved.
- **B:** This local layout only. No repository is renamed, merged or created.
- **C:** One repository for all of Prismata.
- **Z:** in your own words.

## 4. What happens to the folders that are not libraries?

Six folders are extra working copies of branches. Two of those branches are merged
(`feature/fidelity-tiers`, `fix/feathered-shadows`). Four hold work that is not merged:
the motion scale check, two styling proposals and a Rust platform page. There is also the
26 November docs redesign (`docs-site-redesign/`), the sister-library programme folder
and `FIDELITY-HANDOFF.md`.

- **A (recommended):** Remove the two merged working copies. Move the four unmerged ones
  and the older handoffs into one `archive/` folder, untouched, and list each for you to
  rule on later.
- **B:** Leave every one of them where it is.
- **C:** Remove all six working copies (the four unmerged branches stay on GitHub or
  locally as branches only).
- **Z:** in your own words.

## 5. How is the Web family built?

Core's catalogue has 284 components. React is built on React Aria. Vue, Angular and Web
Components do not exist yet.

- **A (recommended):** Four libraries, each written in its framework's own idioms (props,
  providers and hooks in React; props, provide/inject and composables in Vue; inputs,
  services and signals in Angular; attributes and properties in Web Components). They
  share the npm core package: styles, tokens and the behaviour logic. This is the most
  work and the best fit for each framework.
- **B:** Web Components are the base, and React, Vue and Angular are thin wrappers around
  them. Least work; each wrapper feels less native to its framework, and React loses React
  Aria.
- **C:** As A, but in stages: React is reworked first, and the other three are designed
  one at a time after it.
- **Z:** in your own words.

## 6. Names and package names

The brief's names differ from two earlier rulings. PD-1 (28 November) named the React
Native library "Prismata React Native", `@prismata/react-native`. PD-8 (29 November) named
the Rust library "Prismata for Rust", crate `prismata`. Core's open pull request #16
records the Rust name. Package names are hard to change once published.

- **A (recommended):** The brief's names replace them, and package names follow:
  Prismata Native `@prismata/native`, Prismata Rust (crate `prismata`), Prismata Vue
  `@prismata/vue`, Prismata Angular `@prismata/angular`, Prismata Web Components
  `@prismata/web-components`. SwiftUI and Compose keep PD-1's names.
- **B:** The brief's names are display names only. PD-1 and PD-8 package names stand.
- **Z:** in your own words.

## 7. Platforms with no library named

Your standing direction lists Android, iOS, Windows, macOS, Linux, tvOS, Amazon TVs and
Roku TVs. The brief adds visionOS. In the brief, Windows and Linux are served by Rust
alone, and no library is named for Amazon or Roku TVs. Roku apps are written in Roku's own
language, so none of the seven libraries can run there.

- **A (recommended):** Record them as known gaps. Amazon TVs are assessed inside the
  Compose and Native designs. Roku needs its own library, designed later and not part of
  this redesign.
- **B:** Add a Roku library to the family now.
- **C:** Amazon and Roku TVs leave Prismata's scope.
- **Z:** in your own words.

## 8. Does 4.0 arrive in one step?

B-15 (4 December) ruled that the baseline look ships as an opt-in switch in 3.x releases
first, then becomes the default in 4.0.0. Your side note calls this "a major update to
Prismata 4.0". Going straight to 4.0 is less work: no switch to build and no two looks to
keep at once. It would replace B-15's opt-in stage, which is a departure from that ruling.
Apps on 3.x (one of Meridian's own was named here; its name is left out of this
committed copy) would stay on 3.2 until they move.

- **A (recommended):** Straight to 4.0.0, with pre-releases (alpha, beta) published under
  a separate tag for testing. B-15's opt-in stage is dropped.
- **B:** Keep B-15: opt-in during 3.x, default at 4.0.0.
- **Z:** in your own words.

## 9. Which version does Prismata React move to?

Prismata React is at 0.2.0-alpha.1. You wrote that it "should also receive a major version
upgrade in-turn", and that every other library starts at 1.0 from the new baseline.

- **A (recommended):** 1.0.0, the same starting point as the other libraries.
- **B:** 4.0.0, so React's number matches core's.
- **Z:** in your own words.

## 10. What reads as DaisyUI in the React documentation site?

The React site was redesigned once already (26 November), sized from measurements of
Mantine, MUI, PrimeReact and Blueprint. You now say it still looks like DaisyUI's site. A
second pass from the same measurements is likely to land in the same place, so I need to
know what is wrong.

- **A (recommended):** Both the look and the depth. I study MUI, Mantine and Blueprint
  (and Material Design, Fluent 2 and Spectrum for the design system site) closely first,
  then show two or three directions for each site in Sketch for you to pick from.
- **B:** Mostly the look: too playful, a showcase of components more than a reference.
- **C:** Mostly the depth: it lacks real API reference, props and hooks documentation,
  theming guides and per-prop playgrounds.
- **Z:** in your own words.

## 11. One design, or several in order?

The brief holds six pieces of design. Each needs your approval before its plan.

- **A (recommended):** Six designs, in this order. (1) Organisation, distribution and
  versions. (2) The configuration model: the Environment Controls plus spacing, depth,
  lighting and shadows, drawn in Sketch first with their limits. (3) The core
  documentation rewrite. (4) The Web family: React's rework, then Vue, Angular and Web
  Components. (5) The design system website. (6) The React documentation website. The two
  websites' Sketch work can run beside 2 to 4.
- **B:** One design document covering all six, approved once.
- **C:** As A, but the two websites first.
- **Z:** in your own words.
