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
// The model's leaves are matched in order. A drawn leaf the model does not expect there may
// be a state layer (drawn by a state family or a dark refinement: each may appear only in the
// families or modes it names, and a material layer only after the leaf it follows) or one of
// the baseline's notes. A movement is drawn settled and part-way (R-36): what lies between a
// "Transition note" and a "Part-way note" must be a run of the cell's own leaves, drawn again.
// Product content (the scene an overlay opens over) is a slot drawn as a stand-in, whose
// leaves patterns.json lists.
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
    const NOTES = patterns.notes || [];
    const STAND = patterns.standIns || {};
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
        if (p.standIn) { const s = STAND[p.standIn]; if (!s) throw new Error('model: no stand-in ' + p.standIn); for (const l of s.leaves) out.push(l); continue; }
        const n = typeof p.repeats === 'number' ? p.repeats : 1; // a part drawn a fixed number of times
        if (LEAF_KINDS.indexOf(p.kind) !== -1) for (let k = 0; k < n; k++) out.push(p.kind === 'symbol' ? 'Glyph' : drawn(p));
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
        out.push(p.kind === 'symbol' ? 'Glyph' : drawn(p));
      }
    }
    // a drawn name may be a record value ("@overlays.defaultName": the overlay a scrim is drawn as)
    function drawn(p) { const d = p.drawnAs || p.name; return d.charAt(0) === '@' ? String(ref(d.slice(1))) : d; }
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
      const got = drawnLeaves(tree), want = expected(id, state), probs = [];
      let w = 0, prev = null;
      for (let i = 0; i < got.length; i++) {
        const n = got[i];
        if (w < want.length && n === want[w]) { w++; prev = n; continue; }
        if (n === 'Transition note' && got.indexOf('Part-way note', i) !== -1) {
          // a movement drawn part-way: a run of the cell's own leaves, drawn again
          const end = got.indexOf('Part-way note', i), run = got.slice(i + 1, end).filter((x) => !(slByName[x] && want.indexOf(x) === -1)).join('|');
          if (run && want.join('|').indexOf(run) === -1) probs.push(`${id} ${state}: the part-way drawing [${got.slice(i + 1, end).join(', ')}] is not a run of the model's parts`);
          i = end; prev = 'Part-way note'; continue;
        }
        if (NOTES.indexOf(n) !== -1) { prev = n; continue; }
        const s = slByName[n];
        if (s) {
          if (s.families && s.families.indexOf(family) === -1) probs.push(`${id} ${state}: "${n}" is drawn, but the ${family} family does not draw it`);
          if (s.modes && s.modes.indexOf(mode) === -1) probs.push(`${id} ${state}: "${n}" is drawn in ${mode} mode, which does not draw it`);
          if (s.follows && prev !== s.follows) probs.push(`${id} ${state}: "${n}" is drawn after "${prev}", not after "${s.follows}"`);
          prev = n; continue;
        }
        probs.push(`${id} ${state} (${mode}): drawn [${got.join(', ')}], the model says [${want.join(', ')}]`);
        return probs;
      }
      if (w < want.length) probs.push(`${id} ${state} (${mode}): drawn [${got.join(', ')}], the model says [${want.join(', ')}]`);
      return probs;
    }

    // the name a part is drawn under, for a drawer
    function name(owner, partName) { return drawn(part(owner, partName)); }
    const hasComponent = (id) => Object.prototype.hasOwnProperty.call(byId, id);
    return { component, pattern, part, ref, name, hasComponent, expected, drawnLeaves, compareCell, ids: () => Object.keys(byId), categories };
  }

  const api = { createModel, at, has, KINDS, LEAF_KINDS, ROLES, LEVELS, DIRECTIONS, CHANGES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PrismataModel = api;
})(this);
