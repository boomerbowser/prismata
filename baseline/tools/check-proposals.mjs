// Checks for the two proposal pages drawn on 5 December: the motion timing study (M-6) and the
// spacing guide (SP-1). Used by tools/check.mjs; run alone on any file with
//   node tools/check-proposals.mjs <file.sketch>
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { resolveBaseline } from './baseline-file.mjs';

const deep = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c)) out.push(c); deep(c, pred, out); } return out; };
const named = (l, nm) => deep(l, (c) => c.name === nm);
const near = (a, b, e = 0.5) => Math.abs(a - b) <= e;
const said = (l) => (l && l.attributedString ? l.attributedString.string : '');
const ptLabel = (v) => (Math.round(v * 10) / 10) + 'pt';

export function checkProposals(pages, seed, fails, retired) {
  const boards = pages.flatMap((pg) => pg.layers), out = { timing: 0, spacing: 0 };
  const MP = seed.motionProposal;
  if (MP) {
    // the proposal against its own rules, for every recipe
    if (MP.count !== seed.motion.recipes.length) fails.push(`motion proposal: ${MP.count} recipes worked out, the record has ${seed.motion.recipes.length}`);
    for (const t of ['T-2', 'T-3', 'T-4']) if (MP.meets.A[t].length) fails.push(`motion proposal: ${MP.meets.A[t].join(', ')} fall short of ${t} as proposed`);
    for (const c of MP.computed) for (const o of ['A', 'B', 'C']) {
      if (c[o].duration < c.today.duration) fails.push(`motion proposal ${o}: ${c.id} is shorter (${c[o].duration}ms) than today (${c.today.duration}ms)`);
      if (c[o].deepest < c.today.deepest - 0.0002) fails.push(`motion proposal ${o}: ${c.id} is shallower than today`);
      if (c[o].amount !== 1) for (const k of c[o].keyframes) { const mt = /scale\(([^,)]+),([^)]+)\)/.exec(k.transform || ''); if (mt && Math.abs(parseFloat(mt[1]) * parseFloat(mt[2]) - 1) > 0.001) fails.push(`motion proposal ${o}: ${c.id} does not keep its volume (${k.transform})`); }
      if (c.class === 'held' && (c[o].duration !== c.today.duration || c[o].amount !== 1)) fails.push(`motion proposal ${o}: ${c.id} is a composition or loop and should stay as it is`);
      if (c.awaits && c[o].amount !== 1) fails.push(`motion proposal ${o}: ${c.id} awaits its redesign (D-43) and should not be deepened`);
    }
    for (const m of (retired ? [] : ['Light', 'Dark'])) { // step 10: the M-6 study leaves the folder
      const nm = `${MP.board} / Prism / ${m}`, b = boards.find((a) => a.name === nm); if (!b) { fails.push(`${nm}: board missing`); continue; }
      for (const r of MP.rules) if (!said(named(b, 'Rule / ' + r.id)[0]).includes(r.rule)) fails.push(`${nm}: rule ${r.id} is not written as the record has it`);
      for (const id of MP.samples) {
        const c = MP.computed.find((q) => q.id === id), g = b.layers.find((l) => l.name === 'Timing / ' + id); out.timing++;
        if (!g) { fails.push(`${nm}: no row for ${id}`); continue; }
        for (const [side, o] of [['today', 'today'], ['proposed', 'A']]) {
          const bar = named(g, 'Bar / ' + side)[0], len = bar && named(bar, 'Length')[0], ticks = bar ? named(bar, 'Tick') : [], w = c[o].duration * MP.ptPerMs;
          if (!len) { fails.push(`${nm} ${id}: no ${side} bar`); continue; }
          if (!near(len.frame.width, w)) fails.push(`${nm} ${id}: ${side} bar is ${Math.round(len.frame.width * 10) / 10}pt, want ${w}pt (${c[o].duration}ms)`);
          const got = ticks.map((t) => t.frame.x + 1 - len.frame.x).sort((a, z) => a - z), want = c.offsets.map((f) => f * w);
          if (got.length !== want.length || !got.every((x, i) => near(x, want[i]))) fails.push(`${nm} ${id}: ${side} ticks at ${got.map((x) => Math.round(x)).join(',')} want ${want.map((x) => Math.round(x)).join(',')}`);
          if (!said(named(bar, 'Bar note')[0]).includes(' ' + c[o].duration + 'ms')) fails.push(`${nm} ${id}: ${side} bar does not say ${c[o].duration}ms`);
          const P = named(g, 'Pose / ' + side)[0];
          if (c.today.pose && c.A.pose) { const d = P && named(P, 'Deepest')[0], ro = P && named(P, 'Rest outline')[0];
            if (!d || !ro) fails.push(`${nm} ${id}: no ${side} pose`);
            else { if (!near(d.frame.width, 120 * c[o].pose[0], 0.2) || !near(d.frame.height, 40 * c[o].pose[1], 0.2)) fails.push(`${nm} ${id}: ${side} pose is ${Math.round(d.frame.width * 10) / 10}×${Math.round(d.frame.height * 10) / 10}, want ${Math.round(1200 * c[o].pose[0]) / 10}×${Math.round(400 * c[o].pose[1]) / 10}`);
              if (!near(ro.frame.width, 120, 0.2) || !near(ro.frame.height, 40, 0.2)) fails.push(`${nm} ${id}: ${side} rest outline is not 120×40`); } }
          else if (P) fails.push(`${nm} ${id}: a pose is drawn for a movement with no squash`);
        }
      }
    }
  }
  const S = seed.spacingProposal;
  if (S) {
    // A mark is a 2pt bar as long as the distance (never under 1pt, so a zero still shows); a corner is a zone, not a bar.
    const dims = (g, v, where, key, written) => { const ds = named(g, 'Dimension'), vs = named(g, 'Dimension value'), want = Math.max(1, v), w = written == null ? v : written;
      if (key === 'corner') { if (!named(g, 'Corner zone').length) fails.push(`${where}: no corner zone is drawn`); if (!vs.length || said(vs[0]) !== ptLabel(w) + ' to the curve') fails.push(`${where}: the distance is written ${said(vs[0])}, want ${ptLabel(w)} to the curve`); return; }
      if (!ds.length) fails.push(`${where}: no distance is marked`);
      for (const d of ds) if (!((near(d.frame.width, want, 0.05) && near(d.frame.height, 2, 0.05)) || (near(d.frame.height, want, 0.05) && near(d.frame.width, 2, 0.05)))) fails.push(`${where}: the marked distance is ${Math.round(d.frame.width * 10) / 10}×${Math.round(d.frame.height * 10) / 10}pt, want ${want}pt long`);
      for (const t of vs) if (said(t) !== ptLabel(w)) fails.push(`${where}: the distance is written ${said(t)}, want ${ptLabel(w)}`); };
    for (const m of ['Light', 'Dark']) {
      const nf = `${S.board} / Floors / ${m}`, f = boards.find((a) => a.name === nf);
      if (!f) fails.push(`${nf}: board missing`);
      else {
        for (const r of S.rules) { const t = f.layers.find((l) => l.name === 'Tile / ' + r.id); out.spacing++; if (!t) { fails.push(`${nf}: no tile for ${r.id}`); continue; }
          dims(t, S.floors[r.key], `${nf} ${r.id}`, r.key);
          const rule = said(named(t, 'Rule')[0]); if (!rule.includes(r.rule) || !rule.includes('Small controls: ' + ptLabel(S.compact.floors[r.key])) || !rule.includes('Compact density: ' + ptLabel(S.densities.compact.floors[r.key]))) fails.push(`${nf} ${r.id}: the rule is not written as the record has it`); }
        for (const r of S.requirements) if (!said(named(f, 'Requirement / ' + r.id)[0]).includes(r.rule)) fails.push(`${nf}: requirement ${r.id} is not written as the record has it`);
      }
      const nb = `${S.board} / Today and the floor / ${m}`, b = retired ? null : boards.find((a) => a.name === nb);
      if (retired) { /* step 10: the before-and-after board leaves the folder */ } else if (!b) fails.push(`${nb}: board missing`);
      else for (const e of S.examples) { const g = b.layers.find((l) => l.name === 'Pair / ' + e.component); out.spacing++; if (!g) { fails.push(`${nb}: no pair for ${e.component}`); continue; }
        const t = g.layers.find((l) => l.name === 'Today'), fl = g.layers.find((l) => l.name === 'Floor');
        if (!t || !fl) { fails.push(`${nb} ${e.component}: today or the floor is missing`); continue; }
        dims(t, Math.max(e.today, 0), `${nb} ${e.component} today`, e.key, e.today); dims(fl, S.floors[e.key], `${nb} ${e.component} floor`, e.key);
        if (!(e.today < S.floors[e.key])) fails.push(`${nb} ${e.component}: today (${e.today}) is not under the floor (${S.floors[e.key]}), so it is no example`); }
    }
    // the examples are what the file measures, when the measurement is on record
    const mf = S.measured && path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', S.measured);
    if (mf && fs.existsSync(mf)) { const M = JSON.parse(fs.readFileSync(mf, 'utf8'));
      for (const e of S.examples) { const got = (M.examples || {})[e.component + '/' + e.key]; if (got == null) fails.push(`spacing: no measurement on record for ${e.component} ${e.key}`); else if (!near(got, e.today, 0.06)) fails.push(`spacing: ${e.component} ${e.key} is drawn as ${e.today}pt but the file measures ${got}pt`); } }
  }
  // DK-3 (sixth batch 9, 10, 11, 13, 14): the dark proposals, today beside the proposal
  const D = seed.darkProposals; out.dark = 0;
  if (D) {
    const rgbOf = (c) => [c.red, c.green, c.blue].map((v) => Math.round(v * 255)), same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 1);
    const sh = (l) => [...((l.style && l.style.shadows) || []), ...((l.style && l.style.innerShadows) || [])].filter((x) => x.isEnabled);
    const C = (P, role) => seed.palettes[P].dark.colours[role].rgb;
    for (const [q, qn] of [['q9', 'Question 9'], ['q10', 'Question 10'], ['q14', 'Question 14'], ['q10and14', 'Questions 10 and 14 together'], ['q11', 'Question 11'], ['q13', 'Question 13']]) {
      const Q = q === 'q10and14' ? D.q10 : D[q], nm = `${D.board} / ${qn} / Dark`, b = boards.find((a) => a.name === nm);
      if (retired) continue; // step 10: the DK-3 study leaves the folder
      if (!b) { fails.push(`${nm}: board missing`); continue; }
      const rows = {}; for (const r of ['today', 'proposed']) { rows[r] = b.layers.find((l) => l.name === 'Row / ' + r); if (!rows[r]) fails.push(`${nm}: no row ${r}`); }
      if (!rows.today || !rows.proposed) continue;
      for (const P of Q.palettes) { const t = named(rows.today, 'Cell / ' + P)[0], c = named(rows.proposed, 'Cell / ' + P)[0]; out.dark++;
        if (!t || !c) { fails.push(`${nm}: no cell for ${P}`); continue; }
        const lifts = named(c, 'Resting face lift').length, rims = named(c, 'Danger rim');
        if (named(t, 'Resting face lift').length || named(t, 'Danger rim').length) fails.push(`${nm} ${P}: today’s row draws a proposal`);
        if (q === 'q9') for (const part of ['Hover', 'Selected']) { const a = named(named(t, part)[0] || {}, 'Shell')[0], z = named(named(c, part)[0] || {}, 'Shell')[0], sum = (l) => sh(l).reduce((s, x) => s + x.color.alpha, 0);
          if (!a || !z) fails.push(`${nm} ${P}: no ${part} shell`); else if (!(sum(z) > sum(a) * 1.3)) fails.push(`${nm} ${P} ${part}: the proposed light and shade are not stronger (${sum(z).toFixed(2)} against ${sum(a).toFixed(2)})`); }
        if (q === 'q10' || q === 'q10and14') { if (lifts !== 4) fails.push(`${nm} ${P}: ${lifts} resting face lifts, want 4`); else for (const l of named(c, 'Resting face lift')) { const f = l.style.fills.find((x) => x.isEnabled); if (!f || !same(rgbOf(f.color), Q.lift.rgb) || Math.abs(f.color.alpha - Q.lift.alpha) > 0.005) fails.push(`${nm} ${P}: a face lift is not white at ${Q.lift.alpha}`); } }
        if (q === 'q14' && lifts) fails.push(`${nm} ${P}: question 14 alone draws a face lift`);
        if (q === 'q10' && rims.length) fails.push(`${nm} ${P}: question 10 alone draws the danger rim`);
        if (q === 'q14' || q === 'q10and14') { if (rims.length !== 1) fails.push(`${nm} ${P}: ${rims.length} danger rims, want 1 (on the hovered Delete)`); else { const bd = rims[0].style.borders.find((x) => x.isEnabled); if (!bd || !same(rgbOf(bd.color), C(P, D.q14.rim))) fails.push(`${nm} ${P}: the danger rim is not ${D.q14.rim}`); } }
        if (q === 'q11') { const lit = ((s) => { const c0 = C(P, s.role), k = s.toward === 'white' ? 255 : 0; return c0.map((v) => Math.round(v + (k - v) * s.amount)); })(Q.lit);
          const zi = deep(c, (x) => x.name === 'Resin' && !x.layers)[0], ti = deep(t, (x) => x.name === 'Resin' && !x.layers)[0], inn = (l) => [...((l && l.style && l.style.shadows) || []).filter((x) => x.isInnerShadow), ...((l && l.style && l.style.innerShadows) || [])].filter((x) => x.isEnabled).map((x) => rgbOf(x.color));
          if (!inn(ti).some((v) => same(v, [255, 255, 255]))) fails.push(`${nm} ${P}: today’s Resin has no white inner light`);
          if (inn(zi).some((v) => same(v, [255, 255, 255])) || !inn(zi).some((v) => same(v, lit))) fails.push(`${nm} ${P}: the proposed inner lights are not the palette’s light ${lit}`); }
        if (q === 'q13') { const sc = C(P, seed.skeleton.fill), tc = C(P, Q.bone.role), want = sc.map((v, j) => Math.round(v + (tc[j] - v) * Q.bone.amount)), bones = named(c, 'Bone');
          if (bones.length !== 3) fails.push(`${nm} ${P}: ${bones.length} bones, want 3`);
          for (const bn of bones) { const f = bn.style.fills.find((x) => x.isEnabled); if (!f || !same(rgbOf(f.color), want)) fails.push(`${nm} ${P}: a proposed bone is ${f ? rgbOf(f.color) : 'unfilled'}, want ${want}`); } }
      }
    }
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = resolveBaseline(process.argv[2], process.env.TMPDIR);
  const seed = JSON.parse(fs.readFileSync(process.env.SEED || path.join(ROOT, 'record/seed.json'), 'utf8')), tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-checkp-'));
  execFileSync('unzip', ['-q', '-o', FILE, '-d', tmp]);
  const pages = fs.readdirSync(path.join(tmp, 'pages')).map((f) => JSON.parse(fs.readFileSync(path.join(tmp, 'pages', f), 'utf8'))), fails = [];
  const n = checkProposals(pages, seed, fails);
  console.log(`checked ${n.timing} motion timing rows (a proposal, M-6) and ${n.spacing} spacing tiles and pairs (a proposal, SP-1)`);
  if (fails.length) { console.log(`${fails.length} mismatch(es):`); fails.slice(0, 40).forEach((f) => console.log('  - ' + f)); process.exit(1); }
  console.log('the proposal pages match the record');
}
