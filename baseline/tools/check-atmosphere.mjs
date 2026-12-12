// Colour atmosphere below 100 (R-52, R-54 step 4): the guide page in 02 Guides holds the rule.
//   1. identity   at 100 every palette is the record, value for value; below 100 every fixed role
//                 and the focus elevation are the record's, in the formula itself
//   2. input      the palettes the builder drew from (atmosphere-derived.json) are the formula's
//   3. drawn      every colour of every cell below 100 is what the rule makes of the same colour
//                 at 100 on that board: a backdrop glow at alpha × level; a colour from a light or
//                 shade role (or the builder's mix of one toward white or black) with its hue
//                 drained and its strength kept; anything else unchanged. Fixed roles never move.
//   4. floor      no light or shade keeps less than the floor of its chroma (read from the colours,
//                 so it holds even if the formula's code were wrong)
//   5. depth      in dark, the pressed button's ring keeps the record's share of its 100 depth at
//                 the lowest level (pixels, pass 1's points)
//   6. rim        each palette has a dialog over Sky in dark at every guide level, so
//                 tools/check-dialog-rim.mjs reads R-53's rim over it (3:1 along the whole edge)
//   7. text       text and quiet text over the faded Plastic ground never fall under their value at
//                 100 (the compositing of tools/measure-atmosphere-contrast.mjs)
//
//   checkAtmosphere(pages, seed, fails, { file, tmp, derive }) -> counts
//   `derive` defaults to tools/atmosphere.mjs's; tools/plant-atmosphere.mjs passes a wrong one to
//   prove 1 and 7 catch a wrong formula.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { derive as deriveDefault, drain, chroma, guideKeys, keyOf, rule } from './atmosphere.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TOL = 0.0015; // OKLab chroma: one 8-bit step moves it by up to ~0.0012

const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const Ls = (Y) => (Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y);

// text over the Plastic ground (as tools/measure-atmosphere-contrast.mjs), lowest anywhere on 1280 x 800
export function textOver(seed, C) { const W = 1280, H = 800, AL = seed.light.atmosphere.layers, o = { text: 99, muted: 99 };
  const st = (L, x, y) => { const cx = L.at[0] * W, cy = L.at[1] * H; let rx, ry;
    if (L.size === 'explicit') { rx = L.ellipse[0] * W; ry = L.ellipse[1] * H; } else { const dx = Math.max(cx, W - cx), dy = Math.max(cy, H - cy); rx = dx * Math.SQRT2; ry = dy * Math.SQRT2; }
    return Math.max(0, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry) / L.stop); };
  for (let y = 0; y <= H; y += 8) for (let x = 0; x <= W; x += 8) { let g = C.canvas.rgb.slice();
    for (let i = AL.length - 1; i >= 0; i--) { const L = AL[i], c = C[L.colour], a = c.alpha * st(L, x, y); g = g.map((v, k) => c.rgb[k] * a + v * (1 - a)); }
    for (const ink of ['text', 'muted']) o[ink] = Math.min(o[ink], ratio(C[ink].rgb, g)); }
  return o; }

// every colour in a layer tree, in drawing order: [r, g, b, alpha]
const coloursOf = (o, out = []) => { if (Array.isArray(o)) o.forEach((x) => coloursOf(x, out)); else if (o && typeof o === 'object') { if (o._class === 'color') out.push([Math.round(o.red * 255), Math.round(o.green * 255), Math.round(o.blue * 255), o.alpha]); else for (const k of Object.keys(o)) if (k !== 'do_objectID') coloursOf(o[k], out); } return out; };
const sameRgb = (x, y, d = 0) => [0, 1, 2].every((j) => Math.abs(x[j] - y[j]) <= d);
const mix = (b, T, q) => b.map((v) => Math.round(v + (T - v) * q));

// what a colour at 100 may become at a level: the sources it can come from in this palette and mode
function sourcesOf(P100, mode, seed) { const R = rule(seed), C = P100[mode].colours, src = { backdrop: [], variable: [], fixed: [] };
  for (const [role, c] of Object.entries(C)) { const k = R.kinds.backdrop.includes(role) ? 'backdrop' : (R.kinds.light.includes(role) || R.kinds.shade.includes(role)) ? 'variable' : 'fixed'; src[k].push(c.rgb); }
  for (const [n, lv] of Object.entries(P100[mode].elevation)) for (const l of lv) (R.kinds.fixedElevation.includes(n) ? src.fixed : src.variable).push(l.colour.rgb);
  src.rule = R; return src; }
// the builder's mixes, as the record writes them: { role, toward, amount } anywhere in the seed
function recipesOf(seed) { const set = new Map(); (function f(o) { if (Array.isArray(o)) return o.forEach(f); if (o && typeof o === 'object') {
  if (typeof o.role === 'string' && (o.toward === 'white' || o.toward === 'black') && typeof o.amount === 'number') set.set(o.role + ' ' + o.toward + ' ' + o.amount, { role: o.role, T: o.toward === 'white' ? 255 : 0, q: o.amount });
  for (const k of Object.keys(o)) if (k !== 'palettes' && k !== 'refinements') f(o[k]); } })(seed); return [...set.values()]; }
// what the rule allows a colour c at 100 to become at level L. A colour can have more than one
// source (Prism's first glow is its decorative colour; R-34's lit edge reaches the record already
// mixed toward white, while the builder mixes Resin's inner light from the drained role), so every
// outcome its sources allow is accepted. A colour that only a fixed role (or the builder's mix of
// one) explains must not move. The record keeps R-29 and R-34's dark shade (canvas toward black)
// resolved in the elevation levels, which the rule drains, while the builder's own mix of canvas
// stays: at most 2 of 255 apart, named in the review (R-54).
function outcomes(c, src, t, k, P100, mode, recipes) {
  const out = [], a = c[3], C = P100[mode].colours, R = src.rule;
  const exact = src.backdrop.concat(src.variable).some((v) => sameRgb(v, c));
  if (!exact && src.fixed.some((f) => sameRgb(f, c))) return [{ kind: 'fixed', want: c }];
  if (src.backdrop.some((b) => sameRgb(b, c))) out.push({ kind: 'backdrop', want: [c[0], c[1], c[2], a * t] }, { kind: 'backdrop (a fixed use of its colour)', want: c });
  for (const v of src.variable) if (sameRgb(v, c)) out.push({ kind: 'light or shade', want: [...drain(v, k), a], base: v });
  for (const r of recipes) { const base = C[r.role] && C[r.role].rgb; if (!base || !sameRgb(mix(base, r.T, r.q), c, 1)) continue;
    const variable = R.kinds.light.includes(r.role) || R.kinds.shade.includes(r.role);
    out.push(variable ? { kind: 'the builder’s mix of ' + r.role, want: [...mix(drain(base, k), r.T, r.q), a], base, T: r.T, q: r.q } : { kind: 'the builder’s mix of ' + r.role + ' (fixed)', want: c }); }
  if (!out.length) out.push({ kind: 'unchanged', want: c });
  return out;
}
const fits = (c, e) => sameRgb(c, e.want, e.q != null ? 2 : 1) && Math.abs(c[3] - e.want[3]) < 0.003;
// the chroma a drawn colour keeps of its source: for a mix, of the role it was mixed from
function kept(c, e) { if (e.q == null) return chroma(c) / chroma(e.base);
  const b = [0, 1, 2].map((j) => (c[j] - e.T * e.q) / (1 - e.q)); return chroma(b.map((v) => Math.max(0, Math.min(255, v)))) / chroma(e.base); }

export function checkAtmosphere(pages, seed, fails, opts = {}) {
  const R = rule(seed), derive = opts.derive || deriveDefault, out = { boards: 0, cells: 0, colours: 0, changed: 0, sky: 0, depthLowest: null, textLowest: null };
  const pal = Object.keys(seed.palettes), name = (p) => seed.palettes[p].name;
  // 1. identity
  for (const p of pal) { const D = derive(seed, p, 100);
    for (const m of ['light', 'dark']) if (JSON.stringify(D[m]) !== JSON.stringify(seed.palettes[p][m])) fails.push(`colour atmosphere: ${p} ${m} at 100 is not the record value for value (R-54: the baseline is drawn at 100)`); }
  // 1b. fixed, in the formula itself: every fixed role and fixed elevation level equals the record at
  // every guide level, including roles the guide's cells never draw (signals, charts, focus)
  for (const [p, L] of guideKeys(seed)) { if (L === 100) continue; const D = derive(seed, p, L);
    for (const m of ['light', 'dark']) { const C = D[m].colours, C0 = seed.palettes[p][m].colours;
      for (const role of R.kinds.fixed) if (JSON.stringify(C[role]) !== JSON.stringify(C0[role])) fails.push(`colour atmosphere: ${p} ${m} at ${L}: the fixed role ${role} moved (5A)`);
      for (const lv of R.kinds.fixedElevation) if (JSON.stringify(D[m].elevation[lv]) !== JSON.stringify(seed.palettes[p][m].elevation[lv])) fails.push(`colour atmosphere: ${p} ${m} at ${L}: the ${lv} elevation moved (5A keeps focus fixed)`); } }
  // 2. input
  const IN = opts.input || path.join(ROOT, 'atmosphere-derived.json');
  if (!fs.existsSync(IN)) fails.push('colour atmosphere: atmosphere-derived.json missing (tools/build-folder.sh writes it)');
  else { const D = JSON.parse(fs.readFileSync(IN, 'utf8')).derived;
    for (const [p, L] of guideKeys(seed)) { const k = keyOf(p, L), f = derive(seed, p, L);
      if (!D[k] || JSON.stringify(D[k].light) !== JSON.stringify(f.light) || JSON.stringify(D[k].dark) !== JSON.stringify(f.dark)) fails.push(`colour atmosphere: the builder's input ${k} is not the formula's (rebuild: tools/build-folder.sh "02 Guides")`); } }
  // the page
  const all = pages.flatMap((pg) => pg.layers), want = [];
  for (const p of pal) for (const m of ['Light', 'Dark']) want.push([`Colour atmosphere / ${name(p)} / ${m}`, p, m.toLowerCase(), R.guide.levels]);
  for (const m of ['Light', 'Dark']) want.push([`Colour atmosphere strip / ${name(R.guide.strip.palette)} / ${m}`, R.guide.strip.palette, m.toLowerCase(), R.guide.strip.levels]);
  const darkBoards = [];
  for (const [bn, p, m, levels] of want) {
    const b = all.find((x) => x.name === bn); if (!b) { fails.push(`colour atmosphere: no board ${bn}`); continue; } out.boards++;
    const cells = Object.fromEntries(b.layers.filter((l) => /^Cell \/ \d+$/.test(l.name)).map((c) => [Number(c.name.split(' / ')[1]), c]));
    for (const L of levels) if (!cells[L]) fails.push(`colour atmosphere: ${bn}: no cell at ${L}`);
    if (!cells[100]) continue;
    const top = coloursOf(cells[100]), src = sourcesOf(seed.palettes[p], m, seed), recipes = recipesOf(seed);
    // 1 (drawn): the 100 cell's glows are the record's
    for (const role of R.kinds.backdrop) { const c = seed.palettes[p][m].colours[role]; if (!top.some((x) => sameRgb(x, c.rgb) && Math.abs(x[3] - c.alpha) < 0.003)) fails.push(`colour atmosphere: ${bn} 100: ${role} not drawn at the record's ${c.alpha}`); }
    if (m === 'dark') darkBoards.push([b, bn]);
    for (const L of levels) { if (L === 100 || !cells[L]) continue; out.cells++;
      const cs = coloursOf(cells[L]), t = L / 100, k = Math.max(t, R.floor);
      if (cs.length !== top.length) { fails.push(`colour atmosphere: ${bn} ${L}: ${cs.length} colours, the 100 cell has ${top.length}`); continue; }
      let changed = 0, glows = 0, bad = 0;
      cs.forEach((c, i) => { const a = top[i], E = outcomes(a, src, t, k, seed.palettes[p], m, recipes), hit = E.find((e) => fits(c, e)); out.colours++;
        if (!sameRgb(c, a) || Math.abs(c[3] - a[3]) >= 0.003) changed++;
        if (hit && hit.kind === 'backdrop' && Math.abs(c[3] - a[3]) >= 0.003) glows++;
        if (!hit && bad++ < 3 && !process.env.ATM_ALL || !hit && process.env.ATM_ALL) fails.push(`colour atmosphere: ${bn} ${L}: colour ${i} is ${c.slice(0, 3)}/${c[3].toFixed(3)}; from ${a.slice(0, 3)}/${a[3].toFixed(3)} at 100 the rule gives ${E.map((e) => e.want.slice(0, 3) + '/' + e.want[3].toFixed(3) + ' (' + e.kind + ')').join(' or ')}${E[0].kind === 'fixed' ? ': a fixed role never moves' : ''}`);
        // 4. floor, read from the colour itself: a light or shade keeps at least the floor of its chroma
        const fl = hit || E.find((e) => e.base && Math.abs(c[3] - e.want[3]) < 0.003); // the floor is read on every light and shade, matched or not
        if (fl && fl.base && chroma(fl.base) > 0.005) { const r = kept(c, fl), hit2 = fl;
          if (r < R.floor - TOL / ((hit2.q != null ? 1 - hit2.q : 1) * chroma(hit2.base))) fails.push(`colour atmosphere: ${bn} ${L}: colour ${i} keeps ${r.toFixed(3)} of its chroma, under the floor ${R.floor} (${a.slice(0, 3)} to ${c.slice(0, 3)}, ${hit2.kind})`); } });
      out.changed += changed;
      if (glows < R.kinds.backdrop.length) fails.push(`colour atmosphere: ${bn} ${L}: ${glows} glows at alpha × ${t}, want ${R.kinds.backdrop.length}`);
      const chromatic = ['decorative', 'control-light'].some((r) => chroma(seed.palettes[p][m].colours[r].rgb) > 0.02);
      if (chromatic && L < 100 && changed <= glows) fails.push(`colour atmosphere: ${bn} ${L}: only the glows changed; the light and shade were not derived`);
    }
  }
  // 6. rim: Sky boards with a dialog, for the rim check to read
  for (const p of pal) for (const L of R.guide.levels) { const b = all.find((x) => x.name === `Sky / ${L} / ${name(p)} / Dark`);
    const has = b && (function f(l) { return (l.layers || []).some((c) => c.name === 'Dialog' || f(c)); })(b);
    if (!has) fails.push(`colour atmosphere: no dialog over Sky at ${L} for ${name(p)} in dark (R-53's rim is read there)`); else out.sky++; }
  // 7. text over the faded ground
  for (const p of pal) for (const m of ['light', 'dark']) { const base = textOver(seed, seed.palettes[p][m].colours);
    for (const L of R.guide.levels) { if (L === 100) continue; const t = textOver(seed, derive(seed, p, L)[m].colours);
      for (const ink of ['text', 'muted']) { if (!out.textLowest || t[ink] < out.textLowest.v) out.textLowest = { v: t[ink], where: `${p} ${m} ${L} ${ink}` };
        if (t[ink] < base[ink] - 0.005) fails.push(`colour atmosphere: ${p} ${m} at ${L}: ${ink} over the faded ground ${t[ink].toFixed(2)}:1, under its ${base[ink].toFixed(2)}:1 at 100`); } } }
  // 5. depth, from the pixels of the dark boards
  if (opts.file && darkBoards.length) {
    const tmp = fs.mkdtempSync(path.join(opts.tmp || os.tmpdir(), 'atm-')), png = path.join(tmp, 'png'), SC = 2;
    execFileSync('/Applications/Sketch.app/Contents/MacOS/sketchtool', ['export', 'artboards', opts.file, '--items=' + darkBoards.map(([b]) => b.do_objectID).join(','), '--formats=png', '--scales=' + SC, '--use-id-for-name', '--output=' + png], { stdio: 'ignore' });
    const bmp = (file) => { const o = path.join(tmp, Math.random().toString(36).slice(2) + '.bmp'); execFileSync('sips', ['-s', 'format', 'bmp', file, '--out', o], { stdio: 'ignore' });
      const b = fs.readFileSync(o), off = b.readUInt32LE(10), w = b.readInt32LE(18), hh = b.readInt32LE(22), bpp = b.readUInt16LE(28) / 8, h = Math.abs(hh), row = Math.ceil(w * bpp / 4) * 4;
      return (x, y) => { const r = hh > 0 ? h - 1 - y : y, i = off + r * row + x * bpp; return [b[i + 2], b[i + 1], b[i]]; }; };
    const band = (px, x0, x1, y0, y1) => { const s = [0, 0, 0]; let n = 0; for (let y = Math.round(y0 * SC); y < Math.round(y1 * SC); y++) for (let x = Math.round(x0 * SC); x < Math.round(x1 * SC); x++) { const c = px(x, y); s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n++; } return Ls(lum(s.map((v) => v / n))); };
    const ring = (px, cell, state) => { let v = null; (function walk(l, ox, oy) { for (const c of l.layers || []) { const x = ox + c.frame.x, y = oy + c.frame.y;
      if (c.name.startsWith('Button / ' + state + ' /')) { const sh = (c.layers || []).find((s) => s.name === 'Shell'); if (sh) { const X = x + sh.frame.x, Y = y + sh.frame.y, w = sh.frame.width, h = sh.frame.height, rr = h / 2; v = band(px, X + rr, X + w - rr, Y + 1.5, Y + 6) - band(px, X + rr, X + w - rr, Y + h - 6, Y + h - 1.5); } continue; }
      if (c.layers) walk(c, x, y); } })(cell, cell.frame.x, cell.frame.y); return v; };
    for (const [b, bn] of darkBoards) { const f = path.join(png, b.do_objectID + '@2x.png'); if (!fs.existsSync(f)) { fails.push(`colour atmosphere: ${bn} did not export`); continue; }
      const px = bmp(f), cell = (L) => b.layers.find((l) => l.name === 'Cell / ' + L), L0 = R.setting.min;
      if (!cell(100) || !cell(L0)) continue;
      const d = (L) => ring(px, cell(L), 'pressed') - ring(px, cell(L), 'rest'), share = d(L0) / d(100);
      if (!out.depthLowest || share < out.depthLowest.v) out.depthLowest = { v: share, board: bn };
      if (!(share >= R.checks.depthKeptAt15)) fails.push(`colour atmosphere: ${bn}: the pressed ring keeps ${share.toFixed(2)} of its depth at ${L0}, under ${R.checks.depthKeptAt15}`); }
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return out;
}
