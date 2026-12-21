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
// groups set aside. A glyph is drawn as strokes (layers named "Glyph / <stroke>", group or
// not); a run of strokes is read as glyphs by the stroke lists in patterns.json, each glyph one
// leaf, "Glyph / <glyph>"; an icon drawn from record/icons.json (a group "Icon / <id>", IC-1) is one
// such leaf. A symbol part names its glyph with drawnAs; one that does not (a
// pattern's icon, which each instance chooses) matches any one glyph.
// The model's leaves are matched in order. A drawn leaf the model does not expect there may
// be a state layer (drawn by a state family or a dark refinement: each may appear only in the
// families or modes it names, and a material layer only after the leaf it follows) or one of
// the baseline's notes. A movement is drawn settled and part-way (R-36): what lies between a
// "Transition note" and a "Part-way note" must be a run of the cell's own leaves, drawn again.
// "Not shown" is the note of a state that draws nothing (hidden, dismissed): the model must agree.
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
    const GLYPHS = patterns.glyphs || {};
    const GLYPH_LIST = Object.keys(GLYPHS).map((k) => ({ name: k, strokes: GLYPHS[k] })).sort((a, b) => b.strokes.length - a.strokes.length);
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

    // The leaves a part list draws in a state, in drawing order. owners (optional) gets, for
    // each leaf, the names of the parts it belongs to, outermost first.
    function leaves(parts, state, out, owners, path) {
      path = path || [];
      const push = (n, names) => { out.push(n); if (owners) owners.push(names); };
      for (const p of parts || []) {
        if (!on(p.when, state)) continue;
        if (p.drawnWithin) { // drawn inside its sibling's run, below
          if (!parts.some((q) => q.name === p.drawnWithin)) throw new Error('model: ' + p.name + ' is drawn within ' + p.drawnWithin + ', which is not its sibling');
          continue;
        }
        const here = path.concat(p.name);
        if (p.pattern) { const o = []; instanceLeaves(p, state, o); for (const l of o) push(l, here); continue; }
        if (p.standIn) { const s = STAND[p.standIn]; if (!s) throw new Error('model: no stand-in ' + p.standIn); for (const l of s.leaves) push(l, here); continue; }
        const n = typeof p.repeats === 'number' ? p.repeats : 1; // a part drawn a fixed number of times
        if (LEAF_KINDS.indexOf(p.kind) !== -1) for (let k = 0; k < n; k++) push(leafName(p), here);
        for (const q of parts) if (q.drawnWithin === p.name) leaves([Object.assign({}, q, { drawnWithin: undefined })], state, out, owners, path);
        leaves(p.parts, state, out, owners, here);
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
        out.push(leafName(p));
      }
    }
    function leafName(p) {
      if (p.kind !== 'symbol') return drawn(p);
      if (!p.drawnAs) return 'Glyph';
      if (!GLYPHS[p.drawnAs]) throw new Error('model: ' + p.name + ' draws glyph ' + p.drawnAs + ', which patterns.json does not list');
      return 'Glyph / ' + p.drawnAs;
    }
    // a drawn name may be a record value ("@overlays.defaultName": the overlay a scrim is drawn as)
    function drawn(p) { const d = p.drawnAs || p.name; return d.charAt(0) === '@' ? String(ref(d.slice(1))) : d; }
    function expected(id, state) { return leaves(component(id).parts, state, []); }

    // Leaves of a drawn tree: { name, layers? } nodes.
    // frames (optional) gets each leaf's box in the cell, {x, y, w, h}: a glyph's is its strokes'
    function drawnLeaves(node, frames) {
      const out = [], fr = frames || [];
      let run = [], runBox = [];
      const union = (bs) => { const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y)); return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y }; };
      const flush = () => {
        let i = 0;
        while (i < run.length) {
          const g = GLYPH_LIST.find((x) => x.strokes.every((s, k) => run[i + k] === s));
          if (g) { out.push('Glyph / ' + g.name); fr.push(union(runBox.slice(i, i + g.strokes.length))); i += g.strokes.length; } else { out.push(GLYPH_LIST.length ? 'Glyph / ?' + run[i] : 'Glyph'); fr.push(runBox[i]); i++; }
        }
        run = []; runBox = [];
      };
      const box = (l, ox, oy) => { const f = l.frame || { x: 0, y: 0, width: 0, height: 0 }; return { x: ox + f.x, y: oy + f.y, w: f.width, h: f.height }; };
      (function walk(n, ox, oy) {
        for (const l of n.layers || []) {
          const b = box(l, ox, oy);
          if (/^Icon \//.test(l.name) && !/^Icon set \//.test(l.name)) { flush(); out.push('Glyph / ' + l.name.slice(7)); fr.push(b); continue; } // IC-1: an icon is one glyph, its hidden box and parts set aside
          if (/^Glyph \//.test(l.name)) { run.push(l.name.slice(8)); runBox.push(b); continue; }
          if (l.layers && l.layers.length) walk(l, b.x, b.y); else if (!l.layers) { flush(); out.push(l.name); fr.push(b); }
        }
      })(node, 0, 0);
      flush();
      return out;
    }
    const same = (got, want) => got === want || (want === 'Glyph' && /^Glyph \/ [^?]/.test(got));

    // What differs between a drawn cell and the model: [] when they match.
    // A state that changes one part (its family or its tint) says where that state's layers
    // are drawn: each layer of that family must lie on that part, its centre within the part's
    // drawn box, and a layer that wraps its part (a ring, a face, a tint; not a held ring, which
    // sits inside) must cover at least half of it, so a drawing that bends the wrong part, or
    // one item of a part the state names, fails. Order cannot say it: a board may
    // draw the layer just after the part, or after every part.
    function claims(id, state, family) {
      const st = (component(id).states || {})[state], out = [];
      for (const name of Object.keys((st && st.parts) || {})) {
        const ch = st.parts[name];
        if (ch.family === family || (ch.tint && family === 'dipped')) out.push({ name, family: ch.family, tint: ch.tint });
      }
      return out;
    }
    function compareCell(id, state, family, mode, tree) {
      const owners = [], frames = [], got = drawnLeaves(tree, frames), want = leaves(component(id).parts, state, [], owners), probs = [], at = [], layers = [];
      const cl = claims(id, state, family);
      const span = (name) => { let a = -1, b = -1; owners.forEach((o, i) => { if (o.indexOf(name) !== -1) { if (a < 0) a = i; b = i; } }); return [a, b]; };
      const placed = (layer, w) => {
        const fit = cl.filter((c) => (layer.name === 'Selected tint' ? c.tint || c.family === 'dipped' : c.family && layer.families && layer.families.indexOf(c.family) !== -1));
        if (!fit.length) return null;
        for (const c of fit) { const sp = span(c.name); if (sp[0] < 0) return `${id} ${state}: the state names part ${c.name}, which this state does not draw`; }
        return null; // where the layer lies is read from its box, below: a board may draw it last
      };
      let w = 0, prev = null;
      for (let i = 0; i < got.length; i++) {
        const n = got[i];
        if (w < want.length && same(n, want[w])) { at[w] = i; w++; prev = n; continue; }
        if (n === 'Transition note' && got.indexOf('Part-way note', i) !== -1) {
          // a movement drawn part-way: a run of the cell's own leaves, drawn again; a recipe that
          // clips (the toast's) begins the run with its mask, which is no part of the component
          const end = got.indexOf('Part-way note', i), part = got.slice(i + 1, end).filter((x) => !(slByName[x] && want.indexOf(x) === -1));
          if (part[0] === 'Clip' && want.indexOf('Clip') === -1) part.shift();
          if (part.length && !want.some((_, k) => part.every((x, j) => k + j < want.length && same(x, want[k + j])))) probs.push(`${id} ${state}: the part-way drawing [${got.slice(i + 1, end).join(', ')}] is not a run of the model's parts`);
          i = end; prev = 'Part-way note'; continue;
        }
        if (n === 'Not shown' && want.length) { probs.push(`${id} ${state} (${mode}): drawn as not shown, the model says [${want.join(', ')}]`); return probs; }
        if (NOTES.indexOf(n) !== -1) { prev = n; continue; }
        const s = slByName[n];
        if (s) {
          if (s.families && s.families.indexOf(family) === -1) probs.push(`${id} ${state}: "${n}" is drawn, but the ${family} family does not draw it`);
          if (s.modes && s.modes.indexOf(mode) === -1) probs.push(`${id} ${state}: "${n}" is drawn in ${mode} mode, which does not draw it`);
          if (s.follows && prev !== s.follows) probs.push(`${id} ${state}: "${n}" is drawn after "${prev}", not after "${s.follows}"`);
          if (!s.modes) { const pl = placed(s, w); if (pl) probs.push(pl); else layers.push({ s, i }); }
          prev = n; continue;
        }
        probs.push(`${id} ${state} (${mode}): drawn [${got.join(', ')}], the model says [${want.join(', ')}]`);
        return probs;
      }
      if (w < want.length) probs.push(`${id} ${state} (${mode}): drawn [${got.join(', ')}], the model says [${want.join(', ')}]`);
      // where a state's layer is drawn, by its box: its centre must lie on the part the state
      // names (order alone cannot tell a part from the one after it, whose run it also touches)
      if (!probs.length) for (const { s, i } of layers) {
        if (s.families && s.families.indexOf('lift') !== -1) continue; // where it was: not where it is
        const fit = cl.filter((c) => (s.name === 'Selected tint' ? c.tint || c.family === 'dipped' : c.family && s.families && s.families.indexOf(c.family) !== -1));
        if (!fit.length) continue;
        const f = frames[i], cx = f.x + f.w / 2, cy = f.y + f.h / 2, M = 2;
        const boxOf = (name) => { const bs = []; owners.forEach((o, k) => { if (o.indexOf(name) !== -1 && at[k] != null) bs.push(frames[at[k]]); }); if (!bs.length) return null; const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y)); return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y }; };
        const on = (b) => b && cx >= b.x - M && cx <= b.x + b.w + M && cy >= b.y - M && cy <= b.y + b.h + M;
        // and round the part: a layer that wraps (a ring, a face, a tint; not a held ring, which
        // sits inside) covers half of a leaf the part draws itself (its own shape, or its
        // children's when it draws none), so a ring round one cell is not the table's fill's
        const wraps = !(s.families && s.families.indexOf('held') !== -1);
        const covers = (name) => {
          if (!wraps) return true;
          let ks = []; owners.forEach((o, k) => { if (o[o.length - 1] === name && at[k] != null) ks.push(k); });
          if (!ks.length) owners.forEach((o, k) => { if (o.indexOf(name) !== -1 && at[k] != null) ks.push(k); });
          return ks.some((k) => { const b = frames[at[k]], ox = Math.max(0, Math.min(f.x + f.w, b.x + b.w) - Math.max(f.x, b.x)), oy = Math.max(0, Math.min(f.y + f.h, b.y + b.h) - Math.max(f.y, b.y)); return (ox * oy) / (Math.max(b.w, 1) * Math.max(b.h, 1)) >= 0.5; });
        };
        if (fit.some((c) => on(boxOf(c.name)) && covers(c.name))) continue;
        // the smallest part of the model the layer does sit on, to name in the failure
        let best = null;
        owners.forEach((o, k) => { if (at[k] == null) return; const b = frames[at[k]]; if (on(b) && (!best || b.w * b.h < best.a)) best = { a: b.w * b.h, name: o[o.length - 1] }; });
        probs.push(`${id} ${state} (${mode}): "${s.name}" is drawn on ${best ? best.name : 'no part'}, not on ${fit.map((c) => c.name).join(' or ')}, which the state changes (where its centre lies, or what it wraps)`);
      }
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
