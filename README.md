# Prismata

Prismata is the design system for Meridian products. This repository holds the
library, published to npm as `@prismata/core`, and the contract that platform
component libraries are built against.

```sh
npm install @prismata/core
```

## Layout

| Folder | Contents |
|---|---|
| [`packages/npm/`](packages/npm/) | The npm package, `@prismata/core`. It holds the DTCG token source and every generated form of it, the resolver, the headless core, the stylesheets and the exported theme, 1022 icons, the shader sources, Manrope, the TypeScript, Swift and Kotlin exports, the third-party licences, and the two optional sound libraries, and the twelve specification chapters in [`packages/npm/docs/`](packages/npm/docs/). |
| [`libraries/`](libraries/) | The contract for platform component libraries, the parity manifest, and each platform's status record. |
| [`tools/`](tools/), [`tests/`](tests/), [`validation/`](validation/) | The build, the checks, and the records the checks write. Node only. |
| [`proposals/`](proposals/) | Design proposals and the issue trackers. |

On `main`, which holds the 3.2.x releases, the npm package is in `core/`. Everything
else is in the same place on both branches.

A component library implements Prismata for one platform and takes its tokens and
material definitions from this package. The requirements are in
[`libraries/CONTRACT.md`](libraries/CONTRACT.md). The first library is
[Prismata React](https://github.com/boomerbowser/prismata-react).

## The documentation website

The interactive preview, the rendered specification pages and the verification
evidence are in a separate repository,
[`prismata-preview`](https://github.com/boomerbowser/prismata-preview). The site
installs this package from npm and renders the specification that ships inside
it, so everything the site shows is something a consumer of the package also
receives.

## Branches

| Branch | Holds |
|---|---|
| `main` | The released version, 3.2.x |
| `next` | The pre-release of 4.0. It becomes `main` when 4.0 is adopted |

A fix to 3.2.x is made from `main` and merged there. Then it is carried to `next`:

```sh
git switch -c carry/main-into-next origin/next
git -c merge.directoryRenames=true merge origin/main
npm ci
npm test
```

The setting puts files that are new on `main` under `core/` into `packages/npm/`. GitHub's
merge button does not read it, so the merge is made on a branch first. Commit what
`npm test` regenerates, then open a pull request from that branch into `next`. If a
generated file conflicts, run `npm run build` again and do not merge it by hand.

## Build and check

```sh
npm ci
npm run build
npm test
```

`npm run build` regenerates the generated files: the flat tokens, the platform
exports, the theme, the catalogue chapter, the parity manifest and the generated
sections of the specification. `npm test` runs that build and then checks token
contracts and contrast, recipe uniqueness, duration and travel bounds, the engine
versions against the lockfile, documentation drift, and the contents of the
published package.

## Working in this repository

Read [AGENTS.md](AGENTS.md) before making visual changes. The Sketch baseline in
[`baseline/`](baseline/) and its record are the acceptance standard (approved 8 December
2026). The approved browser screenshots are history: they record the 3.2 look. 
A token's value is edited in one place, [`baseline/record/values.json`](baseline/record/values.json),
in points and milliseconds. `npm run build` writes every token file, export and generated
section from it. A change from 3.2.2 also needs an entry, with its ruling, in
`baseline/record/changes-from-3.2.2.json`, and `tools/check-record.mjs` holds the result to
the Sketch baseline's record.

Some sections of the specification chapters are generated too, so edit the source and rebuild. A visual
change needs before and after captures in both light and dark mode.
