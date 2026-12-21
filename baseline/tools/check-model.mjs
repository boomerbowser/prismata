// The component model against the drawings (the design's second check: every part and state
// the model names is in the Sketch document, and the reverse).
//
// For each modelled category, the Prism boards of its page are read in light and dark. Every
// state in the record's state map must have its cell, and each cell's leaves (its shapes and
// texts, depth first) must be the leaves the model says that state draws, in that order.
// Layers a state family or a dark refinement draws are the record's state layers
// (record/components/patterns.json): each may appear only in the families or modes it names.
// It reads the committed documents, which are a reference while core is realigned (R-64): a
// disagreement is fixed in the model, never in the drawings.
//
//   node tools/check-model.mjs [category …]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { ROOT, FOLDER } from './baseline-file.mjs';

const require = createRequire(import.meta.url);
const M = require(path.join(ROOT, 'tools/component-model.cjs'));
const DIR = path.join(ROOT, 'record/components');
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

// Where each category is drawn: its document, its page, its boards and how a cell is named.
// A board is named by a pattern when a category is drawn on several boards (one per group).
// A category is added here in the PR that models it.
export const DRAWN = {
  actions: { document: '04 Actions and inputs', page: 'Actions', board: (m) => `Actions / Prism / ${m}`, cell: (id, st) => `Action / ${id} / ${st}` },
  overlays: { document: '05 Navigation, overlays and feedback', page: 'Overlay components', board: (m) => `Overlay components / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  feedback: { document: '05 Navigation, overlays and feedback', page: 'Feedback', board: (m) => `Feedback / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  navigation: { document: '05 Navigation, overlays and feedback', page: 'Navigation', board: (m) => `Navigation / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  'data-display': { document: '06 Data display and typography', page: 'Data display', board: (m) => `Data display / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  typography: { document: '06 Data display and typography', page: 'Typography', board: (m) => `Typography / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  charts: { document: '08 Charts', page: 'Charts', board: (m) => `Charts / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  commerce: { document: '09 Media and commerce', page: 'Commerce', board: (m) => `Commerce / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  screens: { document: '10 Blocks and screens', page: 'Screens', board: (m) => `Screens / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  blocks: { document: '10 Blocks and screens', page: 'Blocks', board: (m) => `Blocks / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  media: { document: '09 Media and commerce', page: 'Media', board: (m) => `Media / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  utility: { document: '07 Layout and utility', page: 'Utility', board: (m) => `Utility / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  layout: { document: '07 Layout and utility', page: 'Layout', board: (m) => `Layout / Prism / ${m}`, cell: (id, st) => `Comp / ${id} / ${st}` },
  inputs: { document: '04 Actions and inputs', page: 'Inputs', board: (m) => new RegExp(`^Inputs / .+ / Prism / ${m}$`), cell: (id, st) => `Input / ${id} / ${st}` },
};

export function checkModel(only) {
  const seed = json(path.join(ROOT, 'record/seed.json'));
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json') && !['patterns.json', 'schema.json'].includes(f)).sort();
  const categories = files.map((f) => json(path.join(DIR, f)));
  const model = M.createModel(seed, json(path.join(DIR, 'patterns.json')), categories);
  const fails = [];
  let cells = 0;
  const pages = new Map();
  const pageOf = (doc, name) => {
    const key = doc + '\u0000' + name;
    if (pages.has(key)) return pages.get(key);
    const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-model-'));
    try {
      execFileSync('unzip', ['-q', '-o', path.join(FOLDER, doc + '.sketch'), 'pages/*', '-d', tmp]);
      for (const f of fs.readdirSync(path.join(tmp, 'pages'))) { const p = json(path.join(tmp, 'pages', f)); pages.set(doc + '\u0000' + p.name, p); }
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    return pages.get(key);
  };
  for (const cat of categories) {
    if (only && only.length && !only.includes(cat.category)) continue;
    const D = DRAWN[cat.category];
    if (!D) { fails.push(`${cat.category}: modelled, but check-model.mjs does not know where it is drawn (add it to DRAWN)`); continue; }
    const page = pageOf(D.document, D.page);
    if (!page) { fails.push(`${cat.category}: no page ${D.page} in ${D.document}`); continue; }
    for (const mode of ['Light', 'Dark']) {
      const want = D.board(mode), boards = page.layers.filter((l) => (want instanceof RegExp ? want.test(l.name) : l.name === want));
      if (!boards.length) { fails.push(`${cat.category}: no board ${want}`); continue; }
      const board = { name: boards.map((b) => b.name).join(', '), layers: boards.flatMap((b) => b.layers) };
      const byName = new Map(board.layers.map((l) => [l.name, l]));
      for (const c of cat.components) {
        const fam = seed.stateMap.find((x) => x.id === c.id).states;
        for (const st of Object.keys(fam)) {
          const g = byName.get(D.cell(c.id, st));
          if (!g) { fails.push(`${c.id} ${st}: no cell ${D.cell(c.id, st)} on ${board.name}`); continue; }
          cells++;
          fails.push(...model.compareCell(c.id, st, fam[st], mode.toLowerCase(), g));
        }
      }
      // the reverse: a cell the board draws for a component the model does not have
      const ids = new Set(cat.components.map((c) => c.id));
      for (const l of board.layers) { const m = new RegExp('^' + D.cell('(.+)', '(.+)').replace(/[/]/g, '\\/') + '$').exec(l.name); if (m && !ids.has(m[1])) fails.push(`${board.name}: a cell for ${m[1]}, which the model does not have`); }
    }
  }
  return { fails, cells, categories: categories.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const r = checkModel(process.argv.slice(2));
  if (r.fails.length) { console.log(r.fails.join('\n')); console.log(`model against the drawings: ${r.fails.length} problems`); process.exitCode = 1; }
  else console.log(`model against the drawings: ${r.cells} cells in ${r.categories} categories match`);
}
