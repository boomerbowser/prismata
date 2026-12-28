/* Prismata token pipeline.
 *
 * The flat runtime file is generated from the DTCG file. Derived values (elevation-scaled shadows, rgba composites, scaled motion)
 * stay in the resolver, because DTCG has no computation and reimplementing that
 * arithmetic here would risk changing a material specification.
 *
 *   --migrate   flat runtime tokens -> DTCG source   (one-time, deterministic)
 *   (default)   DTCG source -> flat runtime tokens + platform exports
 *
 * The DTCG source is itself generated, from the Sketch baseline's record
 * (`generators/values.mjs`). The default path compares the result with core 3.2.2
 * and refuses any difference that the change list does not name with its ruling.
 */
const fs = require('node:fs');
const path = require('node:path');
const { uncovered } = require('./changes.cjs');

const ROOT = path.resolve(__dirname, '..');
const FLAT = path.join(ROOT, 'packages/npm/tokens/prismata.json');
const DTCG = path.join(ROOT, 'packages/npm/tokens/prismata.tokens.json');
const RELEASED = path.join(ROOT, 'baseline/record/core-3.2.2/packages/npm/tokens/prismata.json');
const CHANGES = path.join(ROOT, 'baseline/record/changes-from-3.2.2.json');
/* Inside `packages/npm/`, because these files are the package's `.` export and ship
   with it. A bare `exports/` beside the tools is outside the library, and a
   build that writes there refreshes a copy nobody installs. */
const EXPORTS = path.join(ROOT, 'packages/npm/exports');

const MODE_ROLES = {
  canvas: 'Foundation behind every surface',
  surface: 'Opaque reading surface',
  surfaceAlt: 'Secondary reading surface',
  text: 'Body ink',
  muted: 'Supporting ink',
  primary: 'Action colour',
  onPrimary: 'Ink on the action colour',
  primarySoft: 'Selected or authored container',
  onPrimarySoft: 'Ink on the soft container',
  secondary: 'Second action colour',
  onSecondary: 'Ink on the second action colour',
  secondarySoft: 'Second soft container',
  onSecondarySoft: 'Ink on the second soft container',
  outline: 'Functional boundary',
  decorative: 'Atmosphere and decorative light',
  companion: 'Paired atmosphere colour',
  glow: 'Highlight light',
};

const MATERIAL_ROLES = {
  frostBlur: ['frost.diffusion', 'dimension', 'Frost backdrop diffusion'],
  frostSaturation: ['frost.saturation', 'number', 'Frost backdrop saturation, percent'],
  frostDistortion: ['frost.distortion', 'number', 'Frost glass distortion'],
  frostDepth: ['frost.depth', 'number', 'Frost glass depth'],
  glassBlur: ['resin.diffusion', 'dimension', 'Resin backdrop diffusion'],
  glassSaturation: ['resin.saturation', 'number', 'Resin backdrop saturation, percent'],
  resinDistortion: ['resin.distortion', 'number', 'Resin glass distortion'],
  resinDepth: ['resin.depth', 'number', 'Resin glass depth'],
  glassOpacity: ['resin.fill', 'number', 'Resin fill opacity, fixed by the material contract'],
  grainOpacity: ['frost.grain', 'number', 'Frost grain opacity'],
  labelVeil: ['stone.fill.light', 'number', 'Stone label backing, light mode'],
  labelVeilDark: ['stone.fill.dark', 'number', 'Stone label backing, dark mode'],
  contentOpacity: ['haze.fill', 'number', 'Haze content fill opacity'],
  contentFeather: ['haze.feather', 'dimension', 'Haze feathered perimeter'],
  stoneFeather: ['stone.feather', 'dimension', 'Stone feathered perimeter'],
  mirageColor: ['mirage.colour', 'color', 'Overlay dim colour for the Mirage family (half dims Glimmer)'],
  mirageOpacity: ['mirage.opacity', 'number', 'Overlay dim opacity for the Mirage family (half dims Glimmer)'],
};

const leaf = ($type, $value, $description) =>
  $description ? { $type, $value, $description } : { $type, $value };

const dim = (n) => `${n}px`;
const dur = (n) => `${n}ms`;

function set(tree, dotted, node) {
  const parts = dotted.split('.');
  let cursor = tree;
  for (const part of parts.slice(0, -1)) cursor = cursor[part] ??= {};
  cursor[parts.at(-1)] = node;
}

function get(tree, dotted) {
  return dotted.split('.').reduce((o, k) => (o == null ? o : o[k]), tree);
}

/* ---------------------------------------------------------------- migrate */

function migrate() {
  const flat = JSON.parse(fs.readFileSync(FLAT, 'utf8'));
  const out = {
    $schema: 'https://tr.designtokens.org/format/',
    $description:
      `Prismata design tokens, W3C DTCG format. Three tiers: primitive holds raw values, ` +
      `semantic names roles and aliases primitives, component binds semantics to control ` +
      `surfaces. Derived values (elevation-scaled shadows, rgba composites, scaled motion) ` +
      `are computed by the resolver, not stored here.`,
    $meta: {
      system: flat.name,
      version: flat.version,
      basis: flat.basis,
      generatedFrom: 'packages/npm/tokens/prismata.json',
    },
    primitive: {},
    semantic: {},
    component: {},
  };

  /* primitive: palette identity and per-mode colour values */
  for (const [id, palette] of Object.entries(flat.palettes)) {
    set(out.primitive, `palette.${id}.$name`, palette.name);
    set(out.primitive, `palette.${id}.$description`, palette.description);
    for (const key of ['seed', 'companion', 'glow']) {
      set(out.primitive, `palette.${id}.${key}`, leaf('color', palette[key]));
    }
    for (const [mode, roles] of Object.entries(palette.modes)) {
      for (const [role, value] of Object.entries(roles)) {
        set(out.primitive, `palette.${id}.${mode}.${role}`, leaf('color', value, MODE_ROLES[role]));
      }
    }
  }

  /* primitive: raw numeric scales */
  const m = flat.material;
  for (const [key, [, type]] of Object.entries(MATERIAL_ROLES)) {
    const raw = m[key];
    const value = type === 'dimension' ? dim(raw) : raw;
    set(out.primitive, `material.${key}`, leaf(type, value));
  }
  for (const [mode, value] of Object.entries(m.plasticInactive)) {
    set(out.primitive, `material.plasticInactive.${mode}`, leaf('color', value));
  }
  for (const [mode, value] of Object.entries(m.glassBrightness)) {
    set(out.primitive, `material.glassBrightness.${mode}`, leaf('number', value));
  }

  const mo = flat.motion;
  for (const key of ['press', 'state', 'spatial', 'exit', 'material', 'liquid', 'flow', 'departure', 'maxDuration']) {
    set(out.primitive, `duration.${key}`, leaf('duration', dur(mo[key])));
  }
  for (const [key, value] of Object.entries(mo.distance)) {
    set(out.primitive, `distance.${key}`, leaf('dimension', dim(value)));
  }
  set(out.primitive, 'distance.maxTravel', leaf('dimension', dim(mo.maxTravel)));
  set(out.primitive, 'distance.$travelPolicy', mo.travelPolicy);
  for (const [key, value] of Object.entries(mo.easing)) {
    set(out.primitive, `easing.${key}`, leaf('cubicBezier', value));
  }

  /* semantic: material roles alias primitives */
  for (const [key, [role, , description]] of Object.entries(MATERIAL_ROLES)) {
    set(out.semantic, `material.${role}`, leaf(
      MATERIAL_ROLES[key][1], `{primitive.material.${key}}`, description));
  }
  set(out.semantic, 'material.plastic.inactive.light',
    leaf('color', '{primitive.material.plasticInactive.light}', 'Plastic neutral fallback, inactive window'));
  set(out.semantic, 'material.plastic.inactive.dark',
    leaf('color', '{primitive.material.plasticInactive.dark}', 'Plastic neutral fallback, inactive window'));
  set(out.semantic, 'material.glassBrightness.light',
    leaf('number', '{primitive.material.glassBrightness.light}', 'Glass brightness in light mode; Sketch adds (value - 1) / 2 to each channel'));
  set(out.semantic, 'material.glassBrightness.dark',
    leaf('number', '{primitive.material.glassBrightness.dark}', 'Glass brightness in dark mode; Sketch adds (value - 1) / 2 to each channel'));

  /* semantic: feedback pairs, independent of any brand palette */
  for (const [mode, statuses] of Object.entries(flat.status)) {
    for (const [name, pair] of Object.entries(statuses)) {
      set(out.semantic, `feedback.${mode}.${name}.ink`, leaf('color', pair.ink));
      set(out.semantic, `feedback.${mode}.${name}.surface`, leaf('color', pair.surface));
      set(out.semantic, `feedback.${mode}.${name}.symbol`, leaf('string', pair.symbol,
        'Carries meaning without colour. A check mark means validated or informational, never selected.'));
      set(out.semantic, `feedback.${mode}.${name}.label`, leaf('string', pair.label));
    }
  }

  /* semantic: motion roles */
  for (const key of ['press', 'state', 'spatial', 'exit', 'material', 'liquid', 'flow', 'departure']) {
    set(out.semantic, `motion.duration.${key}`, leaf('duration', `{primitive.duration.${key}}`));
  }
  set(out.semantic, 'motion.duration.ceiling', leaf('duration', '{primitive.duration.maxDuration}',
    'Hard ceiling for any single animation, including replay-rate adjustment'));
  for (const key of Object.keys(mo.easing)) {
    set(out.semantic, `motion.easing.${key}`, leaf('cubicBezier', `{primitive.easing.${key}}`));
  }
  for (const key of Object.keys(mo.distance)) {
    set(out.semantic, `motion.travel.${key}`, leaf('dimension', `{primitive.distance.${key}}`));
  }
  set(out.semantic, 'motion.travel.max', leaf('dimension', '{primitive.distance.maxTravel}'));

  /* semantic: typography */
  set(out.semantic, 'typography.family', leaf('fontFamily', flat.typography.family));
  set(out.semantic, 'typography.readingSize', leaf('dimension', dim(flat.typography.readingSize)));
  set(out.semantic, 'typography.readingLeading', leaf('dimension', dim(flat.typography.readingLeading)));

  /* semantic: the type scale.
     Prismata specifies a reading rhythm (Manrope at 16/25.6) and derives six steps
     from it here, so every platform reads the same scale. A scale derived
     inside one platform library is invisible to the others (CONTRACT §1).

     Ratios rather than sizes, because the derivation is the design decision. Each
     step is a multiple of the reading size, so moving `typography.readingSize`
     moves the whole scale instead of leaving six literals behind. The scale is
     modest: Prismata's hierarchy is carried by weight and material as much as by
     size, and a dramatic scale fights that.

     Leading tightens as size grows, because large text needs proportionally
     less to read as a block rather than a list of lines. Tracking tightens with
     it, because default tracking reads loose at display sizes. */
  const TYPE_SCALE = {
    display: { ratio: 2, leading: 1.1, tracking: '-0.055em' },
    title: { ratio: 1.5, leading: 1.2, tracking: '-0.04em' },
    heading: { ratio: 1.25, leading: 1.3, tracking: '-0.03em' },
    subheading: { ratio: 1.0625, leading: 1.45, tracking: '-0.01em' },
    body: { ratio: 1, leading: 1.6, tracking: '0' },
    caption: { ratio: 0.8125, leading: 1.45, tracking: '0' },
  };
  for (const [step, values] of Object.entries(TYPE_SCALE)) {
    set(out.semantic, `typography.scale.${step}.ratio`, leaf('number', values.ratio,
      `${step}: multiple of the reading size`));
    set(out.semantic, `typography.scale.${step}.leading`, leaf('number', values.leading,
      `${step}: line height as a multiple of its own size`));
    set(out.semantic, `typography.scale.${step}.tracking`, leaf('dimension', values.tracking,
      `${step}: letter spacing`));
  }

  /* semantic: spacing and breakpoints.
     The catalogue makes "the spacing scale" and "breakpoint behaviour"
     Prismata's obligation for every layout component, so both are tokens. A
     library with no token to read has to write the numbers itself, which is
     CONTRACT §1's definition of drift.

     The values are the ones the preview's own shell uses, named so something
     other than the preview can reach them. The spacing scale is the 4px rhythm
     the catalogue names, tied at two points to the reading rhythm: `md` is the
     16px reading size and `lg` is the step nearest the 25.6px leading (D-41),
     which makes a `lg` gap read as one blank line between blocks. The breakpoints are where the shell
     changes: 600, 850, 1150 and 1500. */
  for (const [step, value] of [['2xs', 4], ['xs', 8], ['sm', 12], ['md', 16], ['lg', 24], ['xl', 32], ['2xl', 48]]) {
    set(out.semantic, `spacing.${step}`, leaf('dimension', dim(value), `Spacing step ${step}`));
  }
  for (const [name, value] of [['sm', 600], ['md', 850], ['lg', 1150], ['xl', 1500]]) {
    set(out.semantic, `breakpoint.${name}`, leaf('dimension', dim(value),
      `Viewport width at which the ${name} layout begins`));
  }

  /* The material vocabulary renamed Glass to Resin, Content to Haze and Label
     to Stone. Both names still ship so existing adopters keep working; the
     removal version is named here, at the moment of deprecation. */
  out.$deprecated = {
    removedIn: '3.0.0',
    reason: 'Superseded by the named material vocabulary. Two names for one concept is a documentation and tooling problem that multiplies across platform libraries.',
    tokens: {
      '--pr-glass-fill': '--pr-resin-fill',
      '--pr-glass-blur': '--pr-resin-blur',
      '--pr-glass-saturation': '--pr-resin-saturation',
      '--pr-content-fill': '--pr-haze-fill',
      '--pr-content-feather': '--pr-haze-feather',
      '--pr-label-fill': '--pr-stone-fill',
    },
    classes: { '.pr-glass': '.pr-resin' },
  };

  /* component: bindings that libraries implement against */
  set(out.component, 'action.radius', leaf('dimension', '999px',
    'Action controls are pill-shaped, independent of the content radius'));
  set(out.component, 'action.minTarget', leaf('dimension', '44px', 'Minimum interactive target'));
  /* The geometry of an action control, stated once. A value used by every
     action in the system is a token by definition, not a literal in each
     library that implements a button. */
  set(out.component, 'action.paddingBlock', leaf('dimension', '15px', 'Action control block padding'));
  set(out.component, 'action.paddingInline', leaf('dimension', '24px', 'Action control inline padding'));
  set(out.component, 'action.gap', leaf('dimension', '9px', 'Gap between an action\'s icon and its label'));
  set(out.component, 'action.disabledOpacity', leaf('number', 0.55, 'Opacity of a disabled control'));

  /* Scrollbars are a Prismata surface. There are two: a Frost scrollbar for
     panels and long reading surfaces, and a Resin one for floating control
     planes and compact scrollers, so a scrollbar belongs to the material it
     scrolls rather than to the operating system. */
  const sb = (flat.component && flat.component.scrollbar) || { width: 10, thumbMinLength: 32, inset: 2 };
  set(out.component, 'scrollbar.width', leaf('dimension', dim(sb.width), 'Scrollbar track width'));
  set(out.component, 'scrollbar.thumbMinLength', leaf('dimension', dim(sb.thumbMinLength),
    'Shortest a thumb may become, so a very long surface stays draggable'));
  set(out.component, 'scrollbar.inset', leaf('dimension', dim(sb.inset), 'Gap between the thumb and the track edge'));
  /* The scroll area's edge fade. It is a mask rather than a painted overlay, so
     the surrounding material shows through it instead of a colour approximating
     the material. The same value is the container's scroll padding, which is what
     keeps a focused element from ever resting underneath the fade. */
  const sa = (flat.component && flat.component.scrollArea) || { fadeDepth: 24 };
  set(out.component, 'scrollArea.fadeDepth', leaf('dimension', dim(sa.fadeDepth),
    'Depth of the scroll area edge fade, and the scroll padding that keeps focus clear of it'));
  /* The container, as the preview's own shell has always drawn it: a 1536px
     ceiling with gutters that step down at the breakpoints above, and a 920px
     reading column inside it. The gutter values are the catalogue's 18/26/44. */
  set(out.component, 'layout.containerMax', leaf('dimension', '1536px', 'Widest the page shell becomes'));
  set(out.component, 'layout.readingMax', leaf('dimension', '920px',
    'Widest a column of prose becomes, so a line stays a comfortable length'));
  set(out.component, 'layout.gutterCompact', leaf('dimension', '18px', 'Shell gutter below the sm breakpoint'));
  set(out.component, 'layout.gutterBase', leaf('dimension', '26px', 'Shell gutter between the sm and lg breakpoints'));
  set(out.component, 'layout.gutterWide', leaf('dimension', '44px', 'Shell gutter at the lg breakpoint and above'));
  /* The catalogue makes "minimum cell width" Prismata's obligation for the
     auto-flowing grid, so it is a token rather than a number each library picks.
     240px is a card that still holds a short heading and a line of supporting
     text; below it the two collide. */
  set(out.component, 'layout.minCellWidth', leaf('dimension', '240px',
    'Narrowest an auto-flowing grid cell becomes before the grid drops a column'));
  set(out.component, 'layout.sidebarWidth', leaf('dimension', '280px',
    'Default width of a shell\'s supporting panel: a two-word label plus an icon at comfortable density'));
  /* Icon sizes. `size` is what Prismata's own stylesheet draws an icon at;
     `action` is the larger one the catalogue specifies inside an icon button,
     where the icon is the only content and carries the whole meaning. Both are
     tokens so that every platform library can read them. */
  set(out.component, 'icon.size', leaf('dimension', '20px', 'An icon in running content or beside a label'));
  set(out.component, 'icon.action', leaf('dimension', '24px', 'The single icon inside an icon button'));
  /* The choice and range controls. The catalogue states these figures in prose
     ("26px box, 9px radius", "44x28px track", "8px track, 26px thumb"), which
     no platform library can read. A value stated in a sentence and implemented
     from memory is the drift CONTRACT §1 describes. */
  set(out.component, 'choice.boxSize', leaf('dimension', '26px', 'A checkbox box or a radio circle'));
  set(out.component, 'choice.boxRadius', leaf('dimension', '9px', 'The checkbox box corner; a radio is a circle'));
  set(out.component, 'switch.trackWidth', leaf('dimension', '44px', 'Switch track width'));
  set(out.component, 'switch.trackHeight', leaf('dimension', '28px', 'Switch track height'));
  set(out.component, 'slider.trackHeight', leaf('dimension', '8px', 'Slider track thickness'));
  set(out.component, 'slider.thumbSize', leaf('dimension', '26px', 'Slider thumb, padded to the target floor'));
  set(out.component, 'chip.height', leaf('dimension', '32px', 'A compact chip, inside a 44px target'));
  /* The pointer that ties an overlay to its trigger. It is a rotated square
     carrying the overlay's own material rather than a filled triangle: a
     diffusing surface and a flat shape of the same nominal colour do not match,
     and the mismatch lands where the eye is looking. The size and the corner
     are what make the join invisible, so they are tokens rather than a guess
     each platform library makes. */
  set(out.component, 'overlayArrow.size', leaf('dimension', '14px',
    'The side of the rotated square that points at an overlay\'s trigger'));
  set(out.component, 'overlayArrow.radius', leaf('dimension', '3px',
    'The arrow\'s tip radius, so a pointer is not a needle'));
  /* Reading widths for anchored surfaces. A popover holds arbitrary content and
     may be as wide as a short column; a tooltip is one or two lines and is capped
     at roughly sixty characters, which is the same measure the reading column
     uses and the reason neither number is arbitrary. */
  set(out.component, 'overlay.maxWidth', leaf('dimension', '480px',
    'How wide an anchored popover may grow before it stops being anchored to anything'));
  set(out.component, 'overlay.tooltipMaxWidth', leaf('dimension', '352px',
    'About sixty characters: a tooltip longer than this is documentation'));
  /* The well inside a field shell is tighter than the shell around it, so the two
     radii nest rather than sitting concentric. */
  set(out.component, 'field.wellInset', leaf('dimension', '7px',
    'How much tighter a well\'s radius is than the shell containing it'));
  set(out.component, 'card.radius', leaf('dimension', '{semantic.shape.contentRadius}',
    'Card-shaped buttons keep the content radius so artwork is not clipped'));
  set(out.component, 'focus.coreWidth', leaf('dimension', '2px', 'Crisp focus core, never blurred'));
  set(out.component, 'focus.coreOffset', leaf('dimension', '3px'));
  set(out.component, 'indicator.size', leaf('dimension', '20px', 'Circular state badge'));
  set(out.component, 'indicator.fieldSize', leaf('dimension', '24px'));
  /* One thickness for every line that marks a thing rather than bounding it: a
     hairline edge is 1px and belongs to the surface, this is heavier because it
     is a statement about one item among several. */
  set(out.component, 'indicator.lineWidth', leaf('dimension', '3px',
    "A line that marks: a drop target's rule, a selected swatch's ring, a quotation's leading rule"));
  /* A link's underline is the non-colour signal that it is a link, so it is
     present at rest and it has to clear the descenders it runs under. An
     underline through the tail of a "g" reads as a strikethrough. */
  set(out.component, 'anchor.underlineOffset', leaf('dimension', '4px',
    'How far a link\'s underline sits below the baseline, so a descender is not struck through'));
  /* Depth, as a length. One step per level, wide enough that the guide line for
     a level is distinguishable from the one beside it at a glance and narrow
     enough that a deep tree still fits a sidebar. */
  set(out.component, 'tree.indentStep', leaf('dimension', '20px',
    'How far one level of a tree is indented from its parent'));

  /* semantic: shape and the adjustable ranges the resolver clamps against */
  set(out.semantic, 'shape.contentRadius', leaf('dimension', dim(flat.default.radius),
    'Default content radius; adjustable 14-28px'));
  for (const [key, [min, max]] of Object.entries({
    atmosphere: [15, 100], translucency: [35, 85], elevation: [60, 150], radius: [14, 28], motionSpeed: [0.25, 2],
  })) {
    set(out.semantic, `range.${key}`, {
      $type: 'number',
      $value: flat.default[key],
      $description: `Default ${flat.default[key]}; valid range ${min}-${max}`,
      $extensions: { 'digital.meridian.prismata': { minimum: min, maximum: max } },
    });
  }

  /* defaults that are not numeric ranges */
  for (const key of ['palette', 'mode', 'density', 'font']) {
    set(out.semantic, `default.${key}`, leaf('string', flat.default[key]));
  }
  for (const key of ['reduced', 'reduceMotion']) {
    set(out.semantic, `default.${key}`, leaf('boolean', flat.default[key]));
  }

  fs.writeFileSync(DTCG, JSON.stringify(out, null, 2) + '\n');
  return out;
}

/* ------------------------------------------------------------ build back */

function deref(tokens, value) {
  if (typeof value !== 'string') return value;
  const match = /^\{(.+)\}$/.exec(value);
  if (!match) return value;
  const target = get(tokens, match[1]);
  if (!target) throw new Error(`Unresolved token alias: ${value}`);
  return deref(tokens, target.$value);
}

const unpx = (v) => (typeof v === 'string' && v.endsWith('px') ? Number(v.slice(0, -2)) : v);
const unms = (v) => (typeof v === 'string' && v.endsWith('ms') ? Number(v.slice(0, -2)) : v);

function buildFlat(tokens) {
  const meta = tokens.$meta;
  const flat = { version: meta.version, name: meta.system, basis: meta.basis, default: {} };

  for (const key of ['palette', 'mode', 'overlay']) flat.default[key] = tokens.semantic.default[key].$value;
  for (const key of ['atmosphere', 'translucency', 'elevation', 'radius']) {
    flat.default[key] = tokens.semantic.range[key].$value;
  }
  flat.default.density = tokens.semantic.default.density.$value;
  flat.default.reduced = tokens.semantic.default.reduced.$value;
  flat.default.font = tokens.semantic.default.font.$value;
  flat.default.reduceMotion = tokens.semantic.default.reduceMotion.$value;
  flat.default.motionSpeed = tokens.semantic.range.motionSpeed.$value;

  flat.palettes = {};
  for (const [id, palette] of Object.entries(tokens.primitive.palette)) {
    const entry = { name: palette.$name, description: palette.$description };
    for (const key of ['seed', 'companion', 'glow']) entry[key] = palette[key].$value;
    entry.modes = {};
    for (const mode of ['light', 'dark']) {
      entry.modes[mode] = {};
      for (const role of Object.keys(MODE_ROLES)) {
        if (palette[mode]?.[role]) entry.modes[mode][role] = palette[mode][role].$value;
      }
      for (const [role, node] of Object.entries(palette[mode] ?? {})) {
        if (!(role in entry.modes[mode])) entry.modes[mode][role] = node.$value;
      }
    }
    flat.palettes[id] = entry;
  }

  flat.status = {};
  for (const [mode, statuses] of Object.entries(tokens.semantic.feedback)) {
    flat.status[mode] = {};
    for (const [name, pair] of Object.entries(statuses)) {
      flat.status[mode][name] = {
        ink: pair.ink.$value, surface: pair.surface.$value,
        symbol: pair.symbol.$value, label: pair.label.$value,
      };
    }
  }

  const p = tokens.primitive;
  flat.material = {};
  for (const key of Object.keys(MATERIAL_ROLES)) {
    const type = MATERIAL_ROLES[key][1];
    const raw = p.material[key].$value;
    flat.material[key] = type === 'dimension' ? unpx(raw) : raw;
  }
  flat.material.plasticInactive = {
    light: p.material.plasticInactive.light.$value,
    dark: p.material.plasticInactive.dark.$value,
  };
  flat.material.glassBrightness = {
    light: p.material.glassBrightness.light.$value,
    dark: p.material.glassBrightness.dark.$value,
  };
  /* The glass bend, for a library that cannot read the web's register (N-4). The table is the
     one the web draws with, BEND in assets/core/fidelity.js, so the two cannot drift. */
  const { BEND } = require('../packages/npm/assets/core/fidelity.js');
  const row = (r) => ({ shortSide: r.shortSide, strength: r.strength, band: r.band, falloff: r.falloff, softness: r.softness });
  flat.material.bend = {
    $description: 'The edge bend of each glass material, fitted to Sketch Glass refraction (R-1). For a shape of width w, height h and corner radius r, take its short side min(w, h) and read strength, band, falloff and softness from `table`: below the first row use the first, above the last use the last, and between two rows interpolate every value linearly by short side. A point at inward distance d from the shape\'s edge (the rounded rectangle\'s signed distance, negated) moves toward the centre, along (0.5 - x/w, 0.5 - y/h) normalised, by strength * (1 - d / band)^falloff, and does not move where d is band or more. Corner rule: let reach = r + band + ceil(3 * softness) + 2. A point on a straight run keeps the plain d: within band of a long edge, farther than r + 3 * softness along it from both corners, on a shape whose other side is longer than 2 * reach. Everywhere else d is read from the shape\'s coverage (sampled at pixel centres) blurred by a separable Gaussian of sigma softness, as d = softness * inverse normal CDF(coverage), with coverage clamped to 0.00001 to 0.99999 and d to at least -1.5. A point with plain d over band + 3 * softness + 1 does not move. The web\'s bendAt() in assets/core/fidelity.js is the reference implementation. Lengths are in pt; falloff is an exponent. N-4 of proposals/2026-12-21-native-export-request.md.',
    resin: { distortion: flat.material.resinDistortion, depth: flat.material.resinDepth, table: BEND.resin.map(row) },
    frost: { distortion: flat.material.frostDistortion, depth: flat.material.frostDepth, table: BEND.frost.map(row) },
  };
  /* The sizing contract (Meridian, 22 December 2026): how a component takes width, its minimum and
     maximum, and what it does with less. Each component's own sizing is in tokens/components; the
     numbers it names are here, from the record (baseline/record/sizing.json). */
  const SZ = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/sizing.json'), 'utf8'));
  const vals = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.value]));
  flat.sizing = {
    $description: 'The sizing contract: every component in tokens/components names a kind (how it takes width), its rule below its minimum (below), and its minimum and maximum by name. The names resolve here, in pt; a pair is comfortable and compact density. max.bubble is a fraction of the thread\'s width. ' + SZ.height + ' ' + SZ.text + ' The smallest screen is ' + SZ.screen.smallest + 'pt and is never scrolled sideways. A calendar\'s day is the one exception to the 44pt target: ' + SZ.exceptions['calendar-day'],
    smallestScreen: SZ.screen.smallest,
    kinds: SZ.kinds,
    below: SZ.below,
    between: SZ.between,
    textGrowth: SZ.textGrowth,
    min: vals(SZ.min),
    max: vals(SZ.max),
    exceptions: SZ.exceptions,
    placement: SZ.placement,
  };
  /* The smallest area a press or a tap may land on (seed.json control.minTarget; accessibility.md). A control may
     be drawn smaller; its press area is not (Prismata Angular, X-25). */
  flat.target = { min: JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/seed.json'), 'utf8')).control.minTarget };
  /* The room: Prismata at television distance (R-68 to R-75, confirmed). A screen read from 3m is drawn
     on a 960 by 540 grid at twice the desk's size, so a point subtends what it does at a desk. The
     numbers are the baseline's (baseline/record/native.json room). */
  const NR = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/native.json'), 'utf8'));
  if (NR.status.room !== 'confirmed') throw new Error('native.json room is not confirmed');
  const RM = NR.room;
  flat.room = {
    $description: 'Prismata at television distance. Each size is in pt at the desk and in the room: the room draws a ' + RM.grid.join(' by ') + ' grid shown at ' + RM.shown.join(' by ') + ', at ' + RM.factor + ' times the desk, so that text subtends about the same angle from ' + RM.distances.find((d) => d.id === 'room').at + 'm as from a desk. safe is the inset from each edge of the grid; rise is how far a focused item comes up (in a panel and in a bar, less). Written from baseline/record/native.json.',
    factor: RM.factor, grid: { width: RM.grid[0], height: RM.grid[1] }, shown: { width: RM.shown[0], height: RM.shown[1] },
    safe: RM.safe, minTarget: RM.minTarget, rise: RM.rise, riseInPanel: RM.riseInPanel, riseInBar: RM.riseInBar, shelfGap: RM.shelfGap,
    distances: RM.distances,
    type: Object.fromEntries(RM.type.map((t) => [t.name, { desk: t.desk, room: t.room }])),
  };
  const projectGroup = (node) => Object.fromEntries(
    Object.entries(node)
      .filter(([key]) => !key.startsWith('$'))
      .map(([key, child]) => [
        key,
        '$value' in child ? deref(tokens, child.$value) : projectGroup(child),
      ]));
  flat.overlay = projectGroup(tokens.semantic.overlay);

  flat.elevation = {};
  for (const [level, modes] of Object.entries(p.elevation)) {
    if (!level.startsWith('$')) flat.elevation[level] = { light: modes.light.$value, dark: modes.dark.$value };
  }

  flat.motion = {};
  for (const key of ['press', 'state', 'spatial', 'exit']) flat.motion[key] = unms(p.duration[key].$value);
  flat.motion.easing = {};
  for (const [key, node] of Object.entries(p.easing)) flat.motion.easing[key] = node.$value;
  flat.motion.distance = {};
  for (const [key, node] of Object.entries(p.distance)) {
    if (key !== 'maxTravel' && !key.startsWith('$')) flat.motion.distance[key] = unpx(node.$value);
  }
  for (const key of ['material', 'liquid', 'flow', 'departure', 'maxDuration']) {
    flat.motion[key] = unms(p.duration[key].$value);
  }
  flat.motion.maxTravel = unpx(p.distance.maxTravel.$value);
  /* The timing rules T-1 to T-5 (R-45), carried whole: the bounds a platform's
     own recipes are checked against, each number as its bare value. */
  const ruleValues = (node) => JSON.parse(JSON.stringify(node, (key, value) => {
    if (key.startsWith('$')) return undefined;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      /* A duration is written "160ms" in the DTCG file; the flat file states milliseconds, as motion does. */
      if ('$value' in value) return value.$type === 'duration' ? unms(value.$value) : value.$value;
      if ('value' in value) return value.value;
    }
    return value;
  }));
  if (tokens.semantic.motion.timingRules) flat.motion.timingRules = ruleValues(tokens.semantic.motion.timingRules);
  flat.motion.travelPolicy = p.distance.$travelPolicy;

  flat.typography = {
    readingSize: unpx(tokens.semantic.typography.readingSize.$value),
    readingLeading: unpx(tokens.semantic.typography.readingLeading.$value),
    family: tokens.semantic.typography.family.$value,
  };
  /* Every component token, projected whole.

     The change list compares the rebuilt flat file with core 3.2.2, so a token
     the projection skipped could change or vanish unreported. The whole tier is
     projected so that the list covers all of it.

     Aliases are dereferenced, because a flat file holding
     `{semantic.shape.contentRadius}` asks every consumer to implement alias
     resolution a second time, which is the divergence CONTRACT §1 exists to
     prevent. Dimensions become numbers, matching how the resolver reads the
     other families. */
  const projectComponent = (node) => Object.fromEntries(
    Object.entries(node)
      .filter(([key]) => !key.startsWith('$'))
      .map(([key, child]) => [
        key,
        '$value' in child ? unpx(deref(tokens, child.$value)) : projectComponent(child),
      ]));
  flat.component = projectComponent(tokens.component);
  /* The neutral state inputs (control) and Resin's inner light (light) are recipes in the record's own
     terms: palette roles, layer geometry and 'toward black|white' mixes, never one palette's colours.
     They are carried whole, so that each platform resolves them against its own palette and mode. */
  const recipes = (node) => JSON.parse(JSON.stringify(node, (key, value) => (key.startsWith('$') ? undefined : value)));
  for (const group of ['control', 'light']) {
    if (!tokens[group]) throw new Error(`The token source has no "${group}" group (baseline/record/values.json).`);
    flat[group] = recipes(tokens[group]);
  }
  /* Where Plastic's three lights sit, Resin's sheen and Frost's grain, for a library that cannot read
     them out of prismata.css. Read from the record; the web's own ellipses are held to the same
     numbers by tests/swift-core.test.mjs. */
  {
    const { light } = JSON.parse(fs.readFileSync(path.join(__dirname, '../baseline/record/seed.json'), 'utf8'));
    const far = (v) => Number((Math.SQRT2 * Math.max(v, 1 - v)).toFixed(6));
    flat.light.plastic = {
      $description: 'The three lights on Plastic, topmost first, over the canvas. Each is an ellipse of the role named (its colour and alpha at the setting come from the resolver), centred at `at` and reaching `reach`, both as fractions of the surface\'s width and height, and fading to nothing at `stop` of that reach.',
      lights: light.atmosphere.layers.map((l) => ({ role: l.colour, at: l.at, reach: l.size === 'explicit' ? l.ellipse : l.at.map(far), stop: l.stop })),
    };
    flat.light.resinSheen = {
      $description: 'The sheen on a Resin surface: a linear gradient at `angle` degrees of `colour` (0 to 255) whose `stops` are [position, alpha].',
      angle: light.resinSheen.angle, colour: light.resinSheen.colour, stops: light.resinSheen.stops,
    };
    flat.light.frostGrain = {
      $description: 'Frost\'s grain, assets/grain.svg, repeats every `tile` pt at material.grainOpacity.',
      tile: light.frostGrain.tile,
    };
  }
  /* The button's light, as the baseline draws it (Meridian, 21 December 2026). The record keeps
     the sheen's stops at 0.2, 0.43, 0.55 and 0.72, and Sketch trims a gradient to its first and
     last stops and spreads the stops along what is left, so a stop at p is drawn at
     first + p * (last - first): 0.304, 0.4236, 0.486 and 0.5744, a band about half as wide. The
     narrow band is Prismata's, so the drawn positions are published. seed.json keeps its own
     (the builder hands them to Sketch, which narrows them again) and is only read here. */
  {
    const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '../baseline/record/seed.json'), 'utf8'));
    const L = seed.control.light, stops = L.sheen.stops;
    const [first, last] = [stops[0][0], stops[stops.length - 1][0]];
    const drawn = stops.map(([p, alpha]) => [Number((first + p * (last - first)).toFixed(6)), alpha]);
    flat.control.light = {
      $description: 'The light on an action control (the button\'s face), as the baseline draws it. `sheen` is a linear gradient at `angle` degrees of white (`colour`, 0 to 255) whose `stops` are [position, alpha] along a background `size` times the control\'s width, at rest at `restPosition`; the positions are where Sketch draws the record\'s stops (Meridian, 21 December 2026). `glow` is a radial light in the role named, centred at `at` and fading by `stop`; `tint` a 135 degree gradient between the roles named. `inset` and `blur` are in pt.',
      inset: L.inset, blur: L.blur,
      sheen: { angle: L.sheen.angle, size: L.sheen.size, restPosition: L.sheen.restPosition, stops: drawn, colour: L.sheen.colour },
      glow: L.glow, tint: L.tint,
    };
    /* HP-1 (Meridian, 28 December 2026): the two pointer-state values a state family does not hold, at the
       record's own paths. */
    const HP = seed.pointerStates;
    flat.pointerStates = {
      $description: 'Pointer states (HP-1). `contrast`: in each of `modes`, a hovered button pad of a variant in `pads` is its role mixed `amount` toward black, so the label over hover\'s lights reads at 4.5:1, and a finished checkout step\'s words take the primary role mixed the same way; in every other mode both are the role as it is. The resolver gives them as `--pr-button-hover-primary`, `--pr-button-hover-secondary` and `--pr-step-done-ink`. `rail.inset`: a navigation rail\'s hovered entry is the hover face, and its pressed entry a dipped patch, set this many pt inside the entry\'s row on each side; the rail\'s one raised pill stays on the current entry.',
      contrast: { amount: HP.contrast.amount, modes: HP.contrast.modes, pads: HP.contrast.pads },
      rail: { inset: HP.rail.inset },
    };
  }
  /* The spacing floors (R-41, R-46, R-50), the spacing steps and the rooms (RS-1) and the colour
     atmosphere's rule (R-52, R-54), carried whole with each dimension or number as its bare value, for
     every platform's own check. */
  const leaves = (node) => JSON.parse(JSON.stringify(node, (key, value) => {
    if (key.startsWith('$')) return undefined;
    if (value && typeof value === 'object' && !Array.isArray(value) && '$value' in value) return value.$type === 'dimension' ? unpx(value.$value) : value.$value;
    return value;
  }));
  for (const group of ['floors', 'steps', 'rooms', 'atmosphere']) {
    if (!tokens[group]) throw new Error(`The token source has no "${group}" group (baseline/record/values.json).`);
    flat[group] = leaves(tokens[group]);
  }
  /* Spacing reaches CSS as custom properties because a product writing plain CSS
     against Prismata needs the same scale the libraries compile against. It does
     not vary with palette, mode or density; `--pr-space` is the density-aware
     padding step and is a different thing. */
  flat.spacing = Object.fromEntries(Object.entries(tokens.semantic.spacing)
    .map(([key, leafValue]) => [key, unpx(leafValue.$value)]));
  flat.typography.scale = Object.fromEntries(Object.entries(tokens.semantic.typography.scale)
    .map(([step, values]) => [step, {
      ratio: values.ratio.$value,
      leading: values.leading.$value,
      tracking: values.tracking.$value,
      weight: values.weight.$value,
    }]));
  flat.schemaNote = 'Generated from baseline/record/values.json, by way of prismata.tokens.json (W3C DTCG). Do not edit by hand.';
  flat.materials = MATERIALS;
  return flat;
}

/* The named-material catalogue is documentation, carried through unchanged. */
const MATERIALS = JSON.parse(fs.readFileSync(FLAT, 'utf8')).materials;

/* --------------------------------------------------------------- exports */

function platformExports(tokens) {
  fs.mkdirSync(EXPORTS, { recursive: true });
  const rows = [];
  const walk = (node, trail) => {
    /* Prose in a group (a rule's title and wording) is not a token. */
    if (!node || typeof node !== 'object') return;
    if ('$value' in node) {
      rows.push([trail.join('.'), deref(tokens, node.$value), node.$type]);
      return;
    }
    for (const [key, child] of Object.entries(node ?? {})) {
      if (!key.startsWith('$')) walk(child, [...trail, key]);
    }
  };
  walk(tokens.semantic, []);
  const semanticCount = rows.length;
  walk(tokens.component, []);

  /* Both tiers flatten into one namespace, so a duplicate name would silently
     shadow. Fail the build rather than emit an ambiguous export. */
  const seen = new Map();
  for (const [key] of rows) {
    if (seen.has(key)) throw new Error(`Duplicate token name across tiers: ${key}`);
    seen.set(key, true);
  }
  if (rows.length === semanticCount) throw new Error('Component tier produced no tokens');

  /* The sizing contract's numbers (baseline/record/sizing.json), so every platform reads the same minimums. */
  const SZR = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/sizing.json'), 'utf8'));
  for (const side of ['min', 'max']) for (const [name, { value }] of Object.entries(SZR[side])) {
    if (typeof value === 'object') for (const [d, v] of Object.entries(value)) rows.push([`sizing.${side}.${name}.${d}`, `${v}px`, 'dimension']);
    else rows.push([`sizing.${side}.${name}`, side === 'max' && name === 'bubble' ? String(value) : `${value}px`, side === 'max' && name === 'bubble' ? 'number' : 'dimension']);
  }
  /* The spacing steps by density and where each room starts (RS-1; baseline/record/values.json steps, rooms). */
  const pxOf = (leaf) => leaf.$value;
  for (const d of ['comfortable', 'compact']) for (const [name, leaf] of Object.entries(tokens.steps[d])) {
    if (name === 'bound') { rows.push([`steps.${d}.bound.min`, pxOf(leaf.min), 'dimension'], [`steps.${d}.bound.max`, pxOf(leaf.max), 'dimension']); continue; }
    rows.push([`steps.${d}.${name}`, pxOf(leaf), 'dimension']);
  }
  rows.push(['rooms.column', pxOf(tokens.rooms.column), 'dimension']);
  for (const [id, room] of Object.entries(tokens.rooms)) if (room && room.from) rows.push([`rooms.${id}.from`, pxOf(room.from), 'dimension']);
  const camel = (s) => s.replace(/[.-](\w)/g, (_, c) => c.toUpperCase());
  const banner = (c) => `${c} Prismata ${tokens.$meta.version} design tokens.\n${c} Generated from baseline/record/values.json. Do not edit by hand.\n`;
  const lit = (v) => JSON.stringify(String(v));

  fs.writeFileSync(path.join(EXPORTS, 'prismata-tokens.ts'),
    banner('//') + '\nexport const prismataTokens = {\n' +
    rows.map(([k, v]) => `  ${lit(k)}: ${lit(v)},`).join('\n') +
    '\n} as const;\n\nexport type PrismataToken = keyof typeof prismataTokens;\n');

  fs.writeFileSync(path.join(EXPORTS, 'prismata-tokens.swift'),
    banner('//') + '\npublic enum PrismataToken {\n' +
    rows.map(([k, v]) => `    public static let ${camel(k.replace(/\./g, '-'))} = ${lit(v)}`).join('\n') +
    '\n}\n');

  fs.writeFileSync(path.join(EXPORTS, 'prismata-tokens.kt'),
    banner('//') + '\nobject PrismataToken {\n' +
    rows.map(([k, v]) => `    const val ${camel(k.replace(/\./g, '-'))} = ${lit(v)}`).join('\n') +
    '\n}\n');

  return rows.length;
}

/* ------------------------------------------------------------------ main */

if (process.argv.includes('--migrate')) {
  const tokens = migrate();
  console.log(`Wrote DTCG source: ${Object.keys(tokens.primitive.palette).length} palettes.`);
} else {
  const tokens = JSON.parse(fs.readFileSync(DTCG, 'utf8'));
  const rebuilt = buildFlat(tokens);
  /* A changed value is a design decision, so it is allowed only when the change
     list names it with its ruling. The reference is core 3.2.2 as published, which
     is frozen beside the record. The version and the schema note are not values. */
  const released = JSON.parse(fs.readFileSync(RELEASED, 'utf8'));
  const { changes } = JSON.parse(fs.readFileSync(CHANGES, 'utf8'));
  const values = ({ version, schemaNote, ...rest }) => rest;
  const { unlisted, unused } = uncovered(values(released), values(rebuilt), changes);
  if (unlisted.length || unused.length) {
    console.error('The tokens and baseline/record/changes-from-3.2.2.json disagree.');
    for (const line of unlisted.slice(0, 40)) console.error(`  not listed: ${line}`);
    if (unlisted.length > 40) console.error(`  ...and ${unlisted.length - 40} more`);
    for (const path of unused) console.error(`  listed, but nothing changed: ${path}`);
    process.exit(1);
  }

  fs.writeFileSync(FLAT, JSON.stringify(rebuilt, null, 2) + '\n');
  const count = platformExports(tokens);
  console.log(`Every change from 3.2.2 is listed (${changes.length} entries). Emitted ${count} semantic/component tokens to TypeScript, Swift and Kotlin.`);
}
