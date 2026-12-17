// Prismata's component model, read the same way by every check in core.
//
// The model (baseline/record/components/, proposals/2026-12-16-component-model-design.md,
// approved 16 December 2026) says what each component is made of. This file is the one
// reading of it: what a component draws in a given state, and whether a drawing matches.
// The Sketch builder does not load it: the boards are a reference while core is realigned
// (R-64, 17 December 2026), so the model is checked against the committed documents
// (tools/check-model.mjs) and never draws them.
//
// A drawing is compared by its leaves: the shapes and texts of a cell, depth first, with
// groups set aside. A glyph (a layer named "Glyph / …", group or not) is one leaf, "Glyph".
// Layers that a state family or a dark refinement draws (the record lists them as state
// layers) are set aside too, and each is checked against the families it may appear in.
(function (root) {
  const KINDS = ['frame', 'shell', 'pad', 'face', 'sheen', 'well', 'track', 'thumb', 'mark', 'label', 'symbol', 'divider', 'segment', 'slot', 'region', 'scrim'];
  const LEAF_KINDS = ['frame', 'shell', 'pad', 'face', 'sheen', 'well', 'track', 'thumb', 'mark', 'label', 'symbol', 'divider', 'scrim'];
  const ROLES = ['action', 'toggle', 'text-entry', 'choice', 'range', 'navigation', 'status', 'container', 'overlay', 'media', 'chart', 'display'];
  const LEVELS = ['dipped', 'flat', 'content', 'panel', 'float'];
  const DIRECTIONS = ['row', 'column', 'stack', 'layer'];
  const CHANGES = ['family', 'appears', 'hidden', 'tint', 'signal', 'at', 'lift'];

  function at(obj, path) {
    let v = obj;
    for (const k of String(path).split('.')) { if (v == null || typeof v !== 'object' || !(k in v)) return undefined; v = v[k]; }
    return v;
  }
  function has(obj, path) {
    let v = obj;
    for (const k of String(path).split('.')) { if (v == null || typeof v !== 'object' || !(k in v)) return false; v = v[k]; }
    return true;
  }

  function createModel(seed, patterns, categories) {
    const byId = {};
    for (const cat of categories) for (const c of cat.components) byId[c.id] = Object.assign({ category: cat.category }, c);
    const P = patterns.patterns || {};
    const SL = patterns.stateLayers || [];
    const slByName = {};
    for (const s of SL) slByName[s.name] = s;

    function component(id) { const c = byId[id]; if (!c) throw new Error('model: no component ' + id); return c; }
    function pattern(name) { const p = P[name]; if (!p) throw new Error('model: no pattern ' + name); return p; }
    function ref(path) { if (!has(seed, path)) throw new Error('model: ' + path + ' is not in the record'); return at(seed, path); }

    // A part of a pattern or a component, by name. Throws when the model has no such part, so
    // a drawer cannot draw a part the model does not name.
    function part(owner, name) {
      const parts = P[owner] ? P[owner].parts : component(owner).parts;
      const find = (list) => { for (const p of list || []) { if (p.name === name) return p; const q = find(p.parts); if (q) return q; } return null; };
      const p = find(parts);
      if (!p) throw new Error('model: ' + owner + ' has no part ' + name);
      return p;
    }

    const on = (when, state) => !when || when.indexOf(state) !== -1;

    // The leaves a part list draws in a state, in drawing order.
    function leaves(parts, state, out) {
      for (const p of parts || []) {
        if (!on(p.when, state)) continue;
        if (p.pattern) { instanceLeaves(p, state, out); continue; }
        if (LEAF_KINDS.indexOf(p.kind) !== -1) out.push(p.kind === 'symbol' ? 'Glyph' : (p.drawnAs || p.name));
        leaves(p.parts, state, out);
      }
      return out;
    }
    function instanceLeaves(inst, state, out) {
      const pat = pattern(inst.pattern), v = (pat.variants || {})[inst.variant || pat.defaultVariant];
      if (!v) throw new Error('model: ' + inst.name + ' names variant ' + inst.variant + ', which pattern ' + inst.pattern + ' does not have');
      const hidden = v.hidden || [], w = inst.with || {};
      for (const p of pat.parts) {
        if (hidden.indexOf(p.name) !== -1) continue;
        if (p.optional) { const sel = w[p.name]; if (!sel || (Array.isArray(sel) && sel.indexOf(state) === -1)) continue; }
        if (!on(p.when, state)) continue;
        out.push(p.kind === 'symbol' ? 'Glyph' : (p.drawnAs || p.name));
      }
    }
    function expected(id, state) { return leaves(component(id).parts, state, []); }

    // Leaves of a drawn tree: { name, layers? } nodes.
    function drawnLeaves(node, out) {
      out = out || [];
      for (const l of node.layers || []) {
        if (/^Glyph \//.test(l.name)) { if (out[out.length - 1] !== 'Glyph') out.push('Glyph'); continue; }
        if (l.layers && l.layers.length) drawnLeaves(l, out); else if (!l.layers) out.push(l.name);
      }
      return out;
    }

    // What differs between a drawn cell and the model: [] when they match.
    function compareCell(id, state, family, mode, tree) {
      const drawn = drawnLeaves(tree), probs = [];
      const parts = [];
      for (const n of drawn) {
        const s = slByName[n];
        if (s) {
          if (s.families && s.families.indexOf(family) === -1) probs.push(`${id} ${state}: "${n}" is drawn, but the ${family} family does not draw it`);
          if (s.modes && s.modes.indexOf(mode) === -1) probs.push(`${id} ${state}: "${n}" is drawn in ${mode} mode, which does not draw it`);
          continue;
        }
        parts.push(n);
      }
      const want = expected(id, state);
      if (parts.join('|') !== want.join('|')) probs.push(`${id} ${state} (${mode}): drawn [${parts.join(', ')}], the model says [${want.join(', ')}]`);
      return probs;
    }

    return { component, pattern, part, ref, expected, drawnLeaves, compareCell, ids: () => Object.keys(byId), categories };
  }

  const api = { createModel, at, has, KINDS, LEAF_KINDS, ROLES, LEVELS, DIRECTIONS, CHANGES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PrismataModel = api;
})(this);
