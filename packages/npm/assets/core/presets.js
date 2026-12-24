/* Prismata headless core: the motion presets.
 *
 * A preset is a material's signature movement: Plastic rising, Frost coming
 * toward the viewer, Resin flowing in, Haze and Stone moving their feathered
 * edges, Mirage washing across the scene, and the shared dismissal. A recipe is
 * a stored keyframe list. A preset's geometry is computed from the travel, depth
 * and feather tokens, so changing a travel token changes every preset at once.
 *
 * In 2.x only `mirage`, `mirage-out` and `dismiss` are entrances and exits: the
 * catalogue assigns them to the dialog and its scrim. `plastic`, `frost`,
 * `resin`, `haze` and `stone` are studies, which the motion chapter shows and
 * no catalogue entry assigns. Which surface enters with which preset is decided
 * per surface in 3.0 (D-31).
 *
 * Pure functions. No DOM access, no globals, no side effects: the caller measures
 * its own environment and passes the numbers in. The web runtime, a React
 * library, a SwiftUI view and a Compose composable therefore all produce the
 * same movement, where four separate implementations drift. CONTRACT §1 names
 * that as the reason to reuse the resolver's arithmetic rather than reimplement
 * it.
 *
 * The decorative paint layers the web runtime adds on top (animated box-shadow,
 * border-radius and background-position) are left out of this module. They
 * cannot be composited, so each of them repaints every frame, and they are not
 * portable. A platform that wants them adds them itself. The movement below is
 * the contract.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PrismataCore = root.PrismataCore || {}).presets = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /** Which duration token each preset resolves against. */
  const DURATION_ROLE = {
    plastic: 'material',
    frost: 'material',
    resin: 'liquid',
    haze: 'material',
    stone: 'material',
    overlay: 'flow',
    'overlay-out': 'departure',
    mirage: 'flow',
    'mirage-out': 'departure',
    dismiss: 'departure',
  };

  /** Presets that read as leaving rather than arriving, and so use the exit easing. */
  const EXITING = new Set(['dismiss', 'overlay-out', 'mirage-out']);

  /** Which travel token a preset moves by. */
  const TRAVEL_ROLE = { resin: 'floating', dismiss: 'exit' };

  const PRESETS = Object.keys(DURATION_ROLE);

  /* A fluid is incompressible: a deformation that loses area reads as rubber
     being crushed rather than liquid moving. Both axes are divided by the square
     root of the area, which conserves volume while preserving the deformation's
     aspect ratio exactly, so only the physical error is removed. */
  function squash(sx, sy) {
    const k = Math.sqrt(sx * sy);
    return `scale(${(sx / k).toFixed(4)},${(sy / k).toFixed(4)})`;
  }

  /** Where a Mirage wash begins, by the direction it flows from. */
  const ORIGINS = { left: '0% 65%', right: '100% 35%', top: '65% 0%', bottom: '35% 100%' };

  /**
   * Keyframes for one preset.
   *
   * @param {string} name        one of `presets`
   * @param {object} measured
   * @param {number} measured.travel   resolved travel distance in px
   * @param {number} measured.depth    resolved depth distance in px
   * @param {boolean} [measured.anchored]  a dismissal that fades rather than falls,
   *        which is what a surface anchored to the page does: a dialog, a Haze
   *        card, a Stone backing. An unanchored dismissal drops away.
   * @param {string} [measured.from]   flow direction for Mirage: left, right, top, bottom
   * @param {boolean} [measured.softFlow]  true when the host can register a custom
   *        property for the wash, which produces a softer edge than a clip path
   * @returns {{keyframes: object[], easing: 'enter'|'exit', duration: string}}
   */
  function presetKeyframes(name, measured) {
    if (!DURATION_ROLE[name]) throw new RangeError('Unknown Prismata preset: ' + name);
    const travel = Math.max(0, Number(measured && measured.travel) || 0);
    const depth = Math.max(0, Number(measured && measured.depth) || 0);
    const anchored = Boolean(measured && measured.anchored);
    const from = (measured && measured.from) || 'left';
    const softFlow = Boolean(measured && measured.softFlow);

    const result = {
      easing: EXITING.has(name) ? 'exit' : 'enter',
      duration: DURATION_ROLE[name],
      keyframes: [],
    };

    if (name === 'overlay' || name === 'overlay-out' || name === 'mirage' || name === 'mirage-out') {
      const origin = ORIGINS[from] || ORIGINS.left;
      const entering = name === 'overlay' || name === 'mirage';
      if (softFlow) {
        const start = { opacity: 0, '--pr-flow-reach': '0%' };
        const end = { opacity: 1, '--pr-flow-reach': '100%' };
        result.keyframes = entering ? [start, end] : [end, start];
        return result;
      }
      const start = { opacity: 0, clipPath: `ellipse(0% 35% at ${origin})` };
      const middle = { opacity: 0.8, clipPath: `ellipse(70% 95% at ${origin})`, offset: 0.58 };
      const end = { opacity: 1, clipPath: `ellipse(150% 150% at ${origin})` };
      result.keyframes = entering ? [start, middle, end] : [end, start];
      return result;
    }

    if (name === 'plastic') {
      result.keyframes = [
        { transform: `translateY(${travel}px)`, opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 },
      ];
    } else if (name === 'frost') {
      result.keyframes = [
        { transform: 'perspective(700px) translateZ(0)', opacity: 0.5 },
        { transform: `perspective(700px) translateZ(${depth}px)`, opacity: 1, offset: 0.66 },
        { transform: 'perspective(700px) translateZ(0)', opacity: 1 },
      ];
    } else if (name === 'resin') {
      result.keyframes = [
        { transform: `translateY(${travel}px) ${squash(0.90, 1.10)} skewX(-3deg)`, opacity: 0 },
        { transform: `translateY(-6px) ${squash(1.045, 0.965)} skewX(1.5deg)`, opacity: 1, offset: 0.58 },
        { transform: `translateY(2px) ${squash(0.99, 1.015)} skewX(-.4deg)`, opacity: 1, offset: 0.82 },
        { transform: 'translateY(0) scale(1,1) skewX(0deg)', opacity: 1 },
      ];
    } else if (name === 'dismiss') {
      result.keyframes = anchored
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
          { transform: 'translateY(0)', opacity: 1 },
          { transform: `translateY(${travel}px)`, opacity: 0 },
        ];
    }
    /* `haze` and `stone` have no component movement of their own. Their material
       signature is the feathered paint shifting while the text stays fixed, which
       is a paint-layer effect the caller adds, so returning no keyframes is
       correct. */

    return result;
  }

  /** The travel token a preset moves by: `travel-<role>`. */
  /* ---- NM-2: the material moving during a movement (P-43 A, P-44 A) ----
   *
   * A recipe's `tracks` say, at each keyframe, how far the face has bent towards its
   * convex or dipped state (bend), which elevation level an arriving element has
   * reached (depth) and how much of the selected tint it shows (tint). These turn
   * them into a box-shadow per keyframe from the resolved shadow lists, put on one
   * geometry per slot, so the shadow animates continuously between keyframes as
   * Stage 3's states do (02-mechanisms s7). Pure: the caller passes the resolved
   * lists in, so every platform computes the same frames. */
  function colour(text) {
    if (text[0] === '#') {
      const h = text.length <= 5 ? text.slice(1).split('').map((c) => c + c).join('') : text.slice(1);
      const n = h.match(/../g).map((x) => parseInt(x, 16));
      return [n[0], n[1], n[2], n.length > 3 ? n[3] / 255 : 1];
    }
    const n = text.slice(text.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean).map(Number);
    return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1];
  }
  /* A box-shadow list: layers split at the commas outside parentheses, each read as its
     lengths, its colour (first or last) and `inset` (anywhere). */
  function parseShadow(css) {
    const out = [];
    if (!css || css === 'none') return out;
    const layers = [];
    let depth = 0, cur = '';
    for (const ch of String(css)) {
      if (ch === '(') depth += 1;
      if (ch === ')') depth -= 1;
      if (ch === ',' && !depth) { layers.push(cur); cur = ''; } else cur += ch;
    }
    if (cur.trim()) layers.push(cur);
    for (const layer of layers) {
      const c = layer.match(/rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}/);
      const rest = layer.replace(c ? c[0] : '', ' ');
      const lengths = rest.split(/\s+/).filter((t) => t && t !== 'inset').map((t) => parseFloat(t));
      out.push({ inset: /\binset\b/.test(rest), x: lengths[0] || 0, y: lengths[1] || 0, blur: lengths[2] || 0, spread: lengths[3] || 0, rgba: c ? colour(c[0]) : [0, 0, 0, 1] });
    }
    return out;
  }
  const num = (n) => Number(n.toFixed(4));
  function formatLayer(l) {
    const c = l.rgba.map((v, i) => (i < 3 ? Math.round(Math.min(255, Math.max(0, v))) : num(Math.min(1, Math.max(0, v)))));
    return `${l.inset ? 'inset ' : ''}${num(l.x)}px ${num(l.y)}px ${num(l.blur)}px${l.spread ? ` ${num(l.spread)}px` : ''} rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})`;
  }
  const formatShadow = (layers) => (layers.length ? layers.map(formatLayer).join(', ') : 'none');
  const geometry = (l) => [l.inset ? 1 : 0, num(l.x), num(l.y), num(l.blur), num(l.spread)].join('|');
  /* Every list on one list of slots, a slot being a geometry; a list with no layer for a
     slot takes a transparent twin of another list's, so each list keeps its own order. */
  function alignShadows(lists) {
    const parsed = lists.map((x) => (Array.isArray(x) ? x : parseShadow(x)));
    const slots = [];
    const ids = (list) => { const seen = {}; return list.map((l) => { const g = geometry(l); seen[g] = (seen[g] || 0) + 1; return `${g}#${seen[g]}`; }); };
    for (const list of parsed) {
      let at = -1;
      ids(list).forEach((id, k) => {
        let i = slots.findIndex((x) => x.id === id);
        if (i < 0) { slots.splice(at + 1, 0, { id, twin: { ...list[k], rgba: [...list[k].rgba.slice(0, 3), 0] } }); i = at + 1; }
        at = Math.max(at, i);
      });
    }
    return parsed.map((list) => {
      const byId = new Map(ids(list).map((id, k) => [id, list[k]]));
      return slots.map((x) => byId.get(x.id) || { ...x.twin, rgba: [...x.twin.rgba] });
    });
  }
  /* Two aligned lists, mixed: 0 is the first, 1 the second. */
  function mixShadows(a, b, t) {
    return a.map((l, i) => ({ ...l, rgba: l.rgba.map((v, k) => v + (b[i].rgba[k] - v) * t) }));
  }
  const LEVELS = ['flat', 'content', 'panel', 'float'];
  /* The record's material tracks as a box-shadow and a tint at each keyframe, from the
     resolved lists: rest, convex and dipped (a control's states) and flat, content,
     panel and float (the elevation levels). Depth sets the level; bend adds its state's
     change from rest by its amount, the way Sketch mixes a state's shading with rest by
     opacity (NM-2). A loader's groove is drawn by the loader itself, so it has none. */
  function materialFrames(recipe, shadows, own, from) {
    const T = recipe && recipe.tracks;
    if (!T || (!T.bend && !T.depth && !T.tint)) return null;
    const names = ['rest', 'convex', 'dipped', ...LEVELS];
    const lists = names.map((n) => (n === 'flat' ? 'none' : shadows[n]));
    const extra = [...(own == null ? [] : [own || 'none']), ...(from == null ? [] : [from || 'none'])];
    const aligned = alignShadows([...lists, ...extra]);
    /* The shading an interrupted movement had reached: the next one starts there, not at its own first frame. */
    const present = from == null ? null : aligned[aligned.length - 1];
    const list = Object.fromEntries(names.map((n, i) => [n, aligned[i]]));
    const mine = own == null ? null : aligned[names.length];
    /* Where the movement rests, the element is its own surface: an arrival ends, an exit starts and
       a movement that leaves and returns does both on the element's own shading, not on the level's
       token, which does not match every surface (a toast's top highlight; Prismata React, 22 December
       2026). The frames between keep the record's levels. */
    const resting = new Set();
    if (mine) {
      const n = recipe.keyframes.length;
      const first = T.depth ? T.depth[0] : 'rest', last = T.depth ? T.depth[n - 1] : 'rest';
      if (first === 'flat' && last !== 'flat') resting.add(n - 1);
      else if (first !== 'flat' && last === 'flat') resting.add(0);
      else { resting.add(0); resting.add(n - 1); }
    }
    return recipe.keyframes.map((frame, i) => {
      if (present && i === 0) return { offset: frame.offset, boxShadow: formatShadow(present), ...(T.tint ? { tint: T.tint[0] } : {}) };
      const level = T.depth && T.depth[i];
      let layers = resting.has(i) ? mine : level && list[level] ? list[level] : mine || list.rest;
      const bend = T.bend && T.bend[i];
      if (bend && bend.state !== 'rest' && list[bend.state]) {
        layers = layers.map((l, k) => ({ ...l, rgba: l.rgba.map((v, c) => v + (list[bend.state][k].rgba[c] - list.rest[k].rgba[c]) * bend.amount) }));
      }
      const out = { offset: frame.offset, boxShadow: formatShadow(layers) };
      if (T.tint) out.tint = T.tint[i];
      return out;
    });
  }
  /* The frame half-way through a movement, as the record draws it (R-36, 18A). */
  const partWayFrame = (recipe) => (recipe && recipe.partWay) || null;

  function travelRole(name) {
    return TRAVEL_ROLE[name] || 'panel';
  }

  return { presetKeyframes, travelRole, squash, PRESETS, DURATION_ROLE, EXITING, ORIGINS, parseShadow, formatLayer, formatShadow, alignShadows, mixShadows, materialFrames, partWayFrame };
});
