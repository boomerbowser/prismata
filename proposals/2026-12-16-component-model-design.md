# Design: Prismata's component model

**Status: design, waiting for Meridian's approval. No plan is written and nothing is built yet.**
The decisions it rests on are Meridian's, recorded in
`baseline/questions/2026-12-16-component-implementation.md` and
`sites/design-system/design/REVIEW.md` (16 December 2026):

> Core should already have implemented all 284 components (including any more you're implying but not telling us about). Therefore, there should already be live specimens for every single component in Prismata. This is critical because while the other component libraries will have the full baseline for reference, they will look to the core implementation to understand how Prismata's component recipes translate to real components across multiple platforms. That'll already require some platform/library-specific tweaks, so if core is missing implementation schemas for a given component there will be too much iteration per-platform and components will drift. That scenario is unacceptable.

Meridian chose a platform-neutral model ("A"). The web-first schema, which wrote elements and
CSS classes down as data, is withdrawn. It is its own stage: designed, approved, planned, then
built one category at a time with a PR for each (2A). The design-system site renders the model,
and its PR waits until all 284 components are done (3B). How the site renders it in Vue is
groundwork for Prismata Vue, under Prismata Web.

## The problem, measured

Core 4.0 knows three things about every component:

- its catalogue entry, which describes its anatomy in a sentence of prose;
- its state map (`tokens/states.json`), which maps each state to one family;
- its surface, which names one of the 22 surfaces `prismata.css` draws. 106 name none.

Only 10 components have an implementation of their own in core: button, group, dock, table,
indicator, progress, skeleton, dialog, prose and drag-handle. The structure of the other 274
exists in one place: the Sketch builder's drawing code (`baseline/PrismataBaseline.sketchplugin`,
515 functions). A field drawer covers 22 fields; most other components have a drawer of their
own. A library that wants to know how a switch is built has to read that code or the drawings.

Prose has also drifted from the drawings: the catalogue calls an alert a "Haze surface",
but the baseline draws it as a Frost frame holding raised Haze, as R-9 and R-10 require. The
model has to come from what the baseline draws, not from what the catalogue says.

## What the model is

Each component's structure, described in Prismata's own terms. It says nothing about
HTML, CSS, SwiftUI views or Compose nodes. Each library maps it to its platform, the web
included.

### A component

| Field | What it says | Where it comes from |
|---|---|---|
| `id`, `name`, `category` | Identity | The catalogue |
| `role` | What the component is for a person using assistive technology, in neutral terms (`action`, `toggle`, `text-entry`, `choice`, `range`, `navigation`, `status`, `container`, `overlay`, `media`, `chart`, `display`) | New in the record |
| `parts` | The parts it is made of, as a tree (below) | New in the record, from the drawings |
| `layout` | How the parts sit: `row`, `column`, `stack` or `layer`, with a spacing floor for the gap (`gap`, `beside`, `nest`) | New in the record |
| `states` | Each state with its family (from the state map) and, for each part that changes, how it changes | The state map, plus new per-part entries |
| `motion` | The recipes it plays | The catalogue |
| `availability` | Per platform, from the B-8 vocabulary | The platform registers |

### A part

| Field | What it says |
|---|---|
| `name` | Its name in the drawings (`shell`, `pad`, `face`, `well`, `track`, `thumb`, `label`, `symbol`) |
| `kind` | One of a closed list: `frame`, `shell`, `pad`, `face`, `well`, `track`, `thumb`, `mark`, `label`, `symbol`, `slot`, `region`, `scrim` |
| `surface` | One of the 22 surfaces, and its form (`raised`, `dipped` or as drawn) |
| `level` | Its rest level: `dipped`, `flat`, `content`, `panel` or `float` (the record's `restLevel`) |
| `geometry` | References to record values only: corner (`radius`, `wellRadius`, `capsule`), size (`control.height`, `inputGeometry.switch`), inset (`control.pad.inset`, `fieldRim`) |
| `type` | For text, the record's type style (`label`, `body`, `caption`) |
| `parts` | The parts inside it |
| `repeats` | For a part drawn many times (a list's items, a rating's marks), how many the baseline draws |

A number that is not a reference is allowed only for layout, marked as layout, as the Sketch
builder already marks it. A framing check rejects any Haze or Stone part that sits directly on
Plastic, or on Frost that is not its frame (R-9, R-10).

### Three worked examples, from today's record

The button, as the baseline draws it:

```json
{
  "id": "button", "role": "action", "layout": { "direction": "row", "gap": "control.gap" },
  "parts": [
    { "name": "shell", "kind": "shell", "surface": "control", "level": "float",
      "geometry": { "corner": "capsule", "height": "control.height", "minTarget": "control.minTarget" },
      "parts": [
        { "name": "pad", "kind": "pad", "surface": "haze", "geometry": { "inset": "control.pad.inset" } },
        { "name": "face", "kind": "face" },
        { "name": "label", "kind": "label", "type": "label" }
      ] }
  ],
  "states": {
    "default": { "family": "rest" },
    "hover": { "family": "convex", "parts": { "face": "shown" } },
    "pressed": { "family": "dipped", "parts": { "pad": "squeezed" } },
    "focus": { "family": "focus" }, "disabled": { "family": "quiet" }, "loading": { "family": "held" }
  }
}
```

The switch, where a part other than the shell carries the state:

```json
{
  "id": "switch", "role": "toggle", "layout": { "direction": "layer" },
  "parts": [
    { "name": "track", "kind": "track", "surface": "choice", "level": "dipped",
      "geometry": { "size": "inputGeometry.switch", "corner": "capsule" } },
    { "name": "thumb", "kind": "thumb", "surface": "resin", "level": "float", "geometry": { "corner": "circular" } }
  ],
  "states": {
    "off": { "family": "rest" },
    "on": { "family": "dipped", "parts": { "track": "selected-tint", "thumb": "end" } },
    "focus": { "family": "focus" }, "disabled": { "family": "quiet" }, "loading": { "family": "held" }
  }
}
```

The text input, which takes R-50's rim:

```json
{
  "id": "text-input", "role": "text-entry", "layout": { "direction": "column", "gap": "textLine" },
  "parts": [
    { "name": "label", "kind": "label", "type": "label" },
    { "name": "shell", "kind": "shell", "surface": "field", "level": "float", "geometry": { "corner": "capsule" },
      "parts": [
        { "name": "well", "kind": "well", "surface": "haze", "form": "dipped", "level": "dipped",
          "geometry": { "inset": "fieldRim", "minHeight": "inputGeometry.field.minH", "textInset": "textEdge" } },
        { "name": "badge", "kind": "symbol" }
      ] },
    { "name": "help", "kind": "label", "type": "caption" }
  ],
  "states": {
    "idle": { "family": "rest" }, "hover": { "family": "convex" }, "focus": { "family": "focus" },
    "filled": { "family": "content" }, "invalid": { "family": "signal", "parts": { "badge": "danger" } },
    "disabled": { "family": "quiet" }, "read-only": { "family": "content" }
  }
}
```

## Where it lives, and how it stays true

1. **The record is the authority.** The model is written into the baseline's record, beside
   `seed.json`, one file per category.
2. **The Sketch builder draws from it.** Each drawer reads its component's parts from the record,
   not from its own code. The drawings and the model then come from one source and cannot drift.
   This is the largest part of the work: the drawings must come out the same, and each rebuilt
   document is compared with its previous build, value for value, as the baseline's rule asks.
3. **Core publishes it** as data in `packages/npm/tokens/`, generated from the record, with
   nothing typed by hand.
4. **Checks in core's repository**, not shipped:
   - the model is valid and every reference resolves to a record value;
   - every part and state named in the model exists in the Sketch document, and the reverse;
   - the framing rules hold for every component;
   - all 284 catalogue components are present, with no extra.
5. **Every library renders it, the web included.** The web's rendering is core's CSS and the
   design-system site's Vue specimens; SwiftUI, Compose, Rust and React Native render it their way.
   Each library's conformance check compares its specimens with the baseline, as the B-7 report
   already plans. Platform choices (which native element, which accessibility attribute) belong
   to each library, through the role and the platform registers.

## Size

The model is data only. Minified, the three examples above are 494 to 749 bytes each. Larger
components (charts, screens) will be bigger, so a working figure is 0.5 to 1.5 KB each: 140 to
430 KB for all 284 before compression. That figure is a guess until the first category is built. For scale,
`@prismata/core` 4.0 packs to 587 KB today, 3.3 MB unpacked, in 1,091 files (`npm pack
--dry-run`, 16 December). Meridian has said the packages are already too large, so this
is measured before anything ships, against the package's size today, and question 4 asks how it
is split.

## What this design does not cover

- No new drawing. The model describes what the baseline already draws, so this design has no
  Sketch boards of its own. If the model shows that a drawing breaks a rule, the fix is drawn
  beside it as a proposal and asked about, as usual.
- The plan: the order of categories, the builder's refactor step by step, and the site's renderer.
  It follows approval.

## Questions

Answer as `1A 2A 3A 4A`; any you skip stays open. Each recommendation comes first.

1. **Where the model is written.**
   A (recommended): in the baseline's record; the Sketch builder draws from it, so the drawings
   and the model share one source. B: in core's tokens, written by hand and checked against the
   Sketch documents; the builder keeps its own code. Z: in your own words.
2. **How much each component spells out.**
   A (recommended): shared patterns for components built the same way (the 22 fields share one;
   so do the choice boxes), each component naming its pattern and what differs. Smaller, and a
   change to a pattern reaches every component that uses it. B: every component spelled out in
   full, with no sharing. Z: in your own words.
3. **Roles and accessibility.**
   A (recommended): the model names a neutral role; each platform's register
   (`platforms/<os>.json`) maps the role to that platform's own semantics. B: the model carries
   every platform's mapping itself. Z: in your own words.
4. **How core ships it.**
   A (recommended): one file per category under `tokens/components/`, with an index, so a library
   loads only what it uses; the package's size is measured before and after and reported. B: one
   file for all 284. Z: in your own words.
