// Copies the palettes Meridian chose into the record (R-33): every palette entry of the
// chosen design, record/palettes-chosen.json, exactly as it was drawn. (That file was cut
// from the palettes-2 proposal's options.json when the proposal was retired, R-56.)
// tools/seed-record.mjs resolves them with core's own resolver. Never edit
// record/palettes.json by hand.
//
//   node tools/import-palettes.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '../record/palettes-chosen.json');
const O = JSON.parse(fs.readFileSync(SRC, 'utf8')), opt = O;
const out = {
  $generated: 'tools/import-palettes.mjs from record/palettes-chosen.json, the design as drawn on ' + O.$generated.split(',')[1].trim().split('.')[0] + 'Z. Never edit by hand.',
  ruling: 'R-33',
  meridian: ['A: pass 5', 'Write and then implement it, as we have no further notes for you in that regard'],
  source: 'handoff/07-palettes.md (pass 5 of the palettes-2 proposal, retired R-56), option ' + opt.id + ' "' + opt.name + '"',
  order: Object.keys(opt.palettes),
  palettes: Object.fromEntries(Object.entries(opt.palettes).map(([k, p]) => [k, { name: p.name, spec: p.spec, entry: p.entry }])),
};
const dest = path.join(HERE, '../record/palettes.json');
fs.writeFileSync(dest, JSON.stringify(out, null, 1) + '\n');
console.log('wrote', path.relative(process.cwd(), dest), out.order.join(' '));
