# Design: Prismata's component model

**Status: approved 16 December 2026 ("All recommended": 1A to 6A). The plan is
`proposals/2026-12-16-component-model-plan.md`.**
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
- its surface, one of the record's 23 surface ids, most of which `prismata.css` draws.

Counted from the record (`baseline/record/seed.json`, 284 components) and core's stylesheet:
10 components have a class of their own in `prismata.css` (button, group, dock, table, indicator,
progress, skeleton, dialog, prose, drag-handle). 175 more are drawn only through a shared surface
class such as `.pr-field-shell` or `.pr-frost`, which draws the material but not the component's
parts. The other 99 name no surface and have no class (the record lists 103 with no surface;
four of them, group, progress, skeleton and prose, are among the ten). Nowhere in core is a component's structure written down. It exists
in one place: the Sketch builder's drawing code (`baseline/PrismataBaseline.sketchplugin`, 515
functions). One field drawer covers 20 fields; most other components have a drawer of their own.
A library that wants to know how a switch is built has to read that code or the drawings.

Prose has also drifted from the drawings: the catalogue calls an alert a "Haze surface",
but the baseline draws it as a Frost frame holding raised Haze, with a symbol well, a title, a
body and a close glyph, as R-9 and R-10 require. The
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
| `uses` | Other components it is built from, by id (a select's open list is a popover; a block is made of components) | New in the record |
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
| `repeats` | For a part drawn many times: a fixed count (a rating's five marks) or `data` (a chart's points, a table's rows), with the count the baseline draws |
| `when` | The states in which the part is there, if not all of them (a chart's crosshair on hover, a select's list when open) |
| `content` | For a `slot` or `region`: content the product supplies, which the baseline draws as a labelled stand-in (a stack's items) |
| `role` | Only where a part is itself something a person acts on (a search field's clear button): its neutral role |

Parts nest by containment: what sits inside what. The drawings show this by position and
order, so the record states it.

### What a state changes

A state names its family (from the state map). Where a state changes one part and not the
whole component, it says which part and how, from a closed list. Each entry is drawn by a
family or recipe that `tokens/states.json` already publishes, so a library has nothing to
invent:

| Change | Drawn by |
|---|---|
| `family: <family>` | That family's drawing on that part only (the thumb dips, the row bulges) |
| `appears`, `hidden` | The part is there or not (also stated by its `when`) |
| `tint: selected` | The selected tint (R-31) |
| `signal: <success, attention, danger, info>` | The signal pair (R-30) |
| `at: <start, end>` | The part's position between its two ends (a switch's thumb, a slider's handle) |
| `lift` | The lift family (picked up to move) |

A free word is rejected by the model's check.

A number that is not a reference is allowed only for layout, marked as layout, as the Sketch
builder already marks it. A framing check rejects any Haze or Stone part that sits directly on
Plastic, or on Frost that is not its frame (R-9, R-10).

### Worked examples, from the baseline's drawings

Each is written from the layers the baseline draws (`04 Actions and inputs`, the Prism boards),
with the drawing's own part names. By hand for now; the plan generates them.

**Button:** the shell, its light, the Haze pad, the label.

```json
{
  "id": "button", "role": "action", "layout": { "direction": "layer" },
  "parts": [
    { "name": "Shell", "kind": "shell", "surface": "control", "level": "float",
      "geometry": { "corner": "capsule", "height": "control.height", "minTarget": "control.minTarget" },
      "parts": [
        { "name": "Light", "kind": "face" },
        { "name": "Pad", "kind": "pad", "surface": "haze", "geometry": { "inset": "control.pad.inset" } },
        { "name": "Label", "kind": "label", "type": "label" }
      ] }
  ],
  "states": {
    "default": { "family": "rest" }, "hover": { "family": "convex" }, "pressed": { "family": "dipped" },
    "focus": { "family": "focus" }, "disabled": { "family": "quiet" }, "loading": { "family": "held" }
  }
}
```

**Switch:** a Resin shell holding a dipped Haze well, a selected tint and the thumb.

```json
{
  "id": "switch", "role": "toggle", "layout": { "direction": "row", "gap": "beside" },
  "parts": [
    { "name": "Shell", "kind": "shell", "surface": "resin", "level": "float",
      "geometry": { "size": "inputGeometry.switch", "corner": "capsule" },
      "parts": [
        { "name": "Well", "kind": "well", "surface": "haze", "form": "dipped", "level": "dipped" },
        { "name": "Selected tint", "kind": "mark", "when": ["on"] },
        { "name": "Mark / thumb", "kind": "thumb", "geometry": { "corner": "circular" } }
      ] },
    { "name": "Label", "kind": "label", "type": "body" }
  ],
  "states": {
    "off": { "family": "rest", "parts": { "Mark / thumb": { "at": "start" } } },
    "on": { "family": "dipped", "parts": { "Selected tint": { "tint": "selected" }, "Mark / thumb": { "at": "end" } } },
    "focus": { "family": "focus" }, "disabled": { "family": "quiet" }, "loading": { "family": "held" }
  }
}
```

**Select:** the text field's shell and well, and when open a Frost popover, which is the popover component.

```json
{
  "id": "select", "role": "choice", "layout": { "direction": "column", "gap": "textLine" },
  "uses": ["popover"],
  "parts": [
    { "name": "Field label", "kind": "label", "type": "label" },
    { "name": "Shell", "kind": "shell", "surface": "field", "level": "float", "geometry": { "corner": "capsule" },
      "parts": [
        { "name": "Well", "kind": "well", "surface": "haze", "form": "dipped", "level": "dipped",
          "geometry": { "inset": "fieldRim", "minHeight": "inputGeometry.field.minH", "textInset": "textEdge" } },
        { "name": "Value", "kind": "label", "type": "body" },
        { "name": "Glyph / chevron", "kind": "symbol" }
      ] },
    { "name": "Popover", "kind": "region", "when": ["open"], "component": "popover" }
  ]
}
```

Harder cases the model has to hold, each read from the drawings:

- **A layout component with no surface** (the stack) draws stand-in regions and a note. Its
  parts are `region`s whose content the product supplies.
- **A chart** draws a Resin frame and a Haze plot, then gridlines, axis labels and points that
  come from data (`repeats: data`), and on hover a face and a crosshair, on focus a halo, when
  empty a title and body in place of the plot (`when`).
- **A block or screen** is made of other components (`uses`), so its model names them and how
  they sit, not their insides.

## Where it lives, and how it stays true

1. **The record is the authority.** The model is written into the baseline's record, beside
   `seed.json`, one file per category.
2. **The Sketch builder draws from it.** Each drawer reads its component's parts from the record,
   not from its own code. The drawings and the model then come from one source and cannot drift.
   This is the largest part of the work: the drawings must come out the same, and each rebuilt
   document is compared with its previous build, value for value, as the baseline's rule asks.
3. **Core publishes it** as data in `packages/npm/tokens/`, generated from the record, with
   nothing typed by hand. Surfaces are referenced by id only, never by a `.pr-*` class. The
   record's surface list still names one id `mirage`; under R-61 it would be `overlay`, and the
   plan asks before renaming it.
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

The model is data only. Minified, the three examples above are 586 to 733 bytes each. Larger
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

Answer as `1A 2A 3A 4A 5A 6A`; any you skip stays open. Each recommendation comes first.

1. **Where the model is written.**
   A (recommended): in the baseline's record; the Sketch builder is changed to draw from it, so
   the drawings and the model share one source. This departs from the rule that this work leaves
   the record and the `.sketch` files alone: it adds model files to the record and rebuilds all
   ten baseline documents. Each rebuild is compared with its previous build, value for value, and
   any difference stops the work and comes to you. It is the largest part of the stage.
   B: in core's tokens, written by hand and checked against the Sketch documents; the builder
   keeps its own code, so the two can disagree between checks. Z: in your own words.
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
5. **When a category counts as implemented.** Your 3B holds the site until core covers all 284.
   A (recommended): a category is done when its model is in the record and published by core, the
   checks pass, and every component in it has a live web specimen rendered from the model. The
   specimens live in the design-system site's Vue code, written so they can become Prismata Vue,
   and core's stylesheet gains whatever recipes they need. B: done at the model and core's
   stylesheet; the site's specimens follow separately. Z: in your own words.
6. **No Sketch boards for this design.** It is a data design that describes what the baseline
   already draws, so I drew nothing new. That is my call against the Sketch-first rule.
   A (recommended): no new boards; the worked examples point at the baseline's own drawings.
   B: an annotated Sketch board for each worked example, showing its parts and levels. Z: in your
   own words.
