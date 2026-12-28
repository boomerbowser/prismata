// Planted faults for HP-1's checks (tools/check-pointer.mjs and the added-state rule in check.mjs).
// Each changes one thing in the pages, read from the committed documents, and expects the check to
// name it; a clean copy must pass.   node tools/plant-pointer.mjs
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { checkPointer, darkened } from './check-pointer.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), S = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plant-pointer-'));
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));
const DOCS = ['04 Actions and inputs', '05 Navigation, overlays and feedback', '09 Media and commerce'];
const texts = DOCS.flatMap((d, i) => { const dir = path.join(S, String(i)); fs.mkdirSync(dir); execFileSync('unzip', ['-q', '-o', path.join(ROOT, 'Prismata Baseline', d + '.sketch'), 'pages/*', '-d', dir]); return fs.readdirSync(path.join(dir, 'pages')).map((f) => fs.readFileSync(path.join(dir, 'pages', f), 'utf8')); });
fs.rmSync(S, { recursive: true, force: true });
const fresh = () => texts.map((t) => JSON.parse(t));
const find = (l, pred, out = []) => { for (const c of l.layers || []) { if (pred(c, l)) out.push(c); find(c, pred, out); } return out; };
const board = (pages, name) => { for (const pg of pages) { const b = pg.layers.find((x) => x.name === name); if (b) return b; } throw new Error('no board ' + name); };
const setRgb = (color, rgb) => { color.red = rgb[0] / 255; color.green = rgb[1] / 255; color.blue = rgb[2] / 255; };
const prim = (m) => seed.palettes.prism[m].colours.primary.rgb, A = seed.pointerStates.contrast.amount;
const hoveredPad = (b) => find(b, (c, parent) => c.name === 'Pad' && parent.layers.some((k) => k.name === 'Face') && c.style.fills[0].color.alpha === 1 && Math.abs(c.style.fills[0].color.red * 255 - darkened(prim('light'), A)[0]) <= 1)[0];
const plants = [
  ['a hovered primary pad at the resting colour', /a hovered primary pad is not 4% darker/, (pages) => setRgb(hoveredPad(board(pages, 'Button / Prism / Light')).style.fills[0].color, prim('light'))],
  ['a resting pad darkened', /a primary pad is darkened outside hover/, (pages) => { const b = board(pages, 'Button / Prism / Light'), pad = find(b, (c, parent) => c.name === 'Pad' && !parent.layers.some((k) => k.name === 'Face') && Math.abs(c.style.fills[0].color.red * 255 - prim('light')[0]) <= 1 && c.style.fills[0].color.alpha === 1)[0]; setRgb(pad.style.fills[0].color, darkened(prim('light'), A)); }],
  ['a dark-mode hovered pad darkened', /darkened outside hover/, (pages) => { const b = board(pages, 'Button / Prism / Dark'), pad = find(b, (c, parent) => c.name === 'Pad' && parent.layers.some((k) => k.name === 'Face') && Math.abs(c.style.fills[0].color.red * 255 - prim('dark')[0]) <= 1 && c.style.fills[0].color.alpha === 1)[0]; setRgb(pad.style.fills[0].color, darkened(prim('dark'), A)); }],
  ['a finished step at the resting primary', /a finished step's words are not 4% darker/, (pages) => { const t = find(board(pages, 'Commerce / Prism / Light'), (c) => c.name === 'Step label')[0]; setRgb(t.attributedString.attributes[0].attributes.MSAttributedStringColorAttribute, prim('light')); }],
  ['a second raised pill on the rail', /2 raised pills/, (pages) => { const g = find(board(pages, 'Navigation / Prism / Light'), (c) => c.name === 'Comp / nav-rail / hover')[0], s = JSON.parse(JSON.stringify(g.layers.find((k) => k.name === 'Shell'))); s.frame.y += 46; g.layers.push(s); }],
  ['the rail\'s hovered entry at full width', /the hover entry is not inset 4pt/, (pages) => { const g = find(board(pages, 'Navigation / Prism / Dark'), (c) => c.name === 'Comp / nav-rail / hover')[0], f = g.layers.find((k) => k.name === 'Face'); f.frame.x -= 4; f.frame.width += 8; }],
  ['the rail\'s pressed entry without its dip', /0 Dipped layers/, (pages) => { const g = find(board(pages, 'Navigation / Prism / Light'), (c) => c.name === 'Comp / nav-rail / pressed')[0]; g.layers = g.layers.filter((k) => k.name !== 'Dipped'); }],
];
let bad = 0;
{ const fails = []; const n = checkPointer(fresh(), seed, fails); if (fails.length || !(n.pads && n.steps && n.rails)) { bad++; console.log('clean copy FAILS: ' + fails.slice(0, 3).join('; ')); } else console.log(`clean copy passes (${n.pads} pads, ${n.steps} steps, ${n.rails} rail entries)`); }
for (const [name, want, plant] of plants) { const pages = fresh(), fails = []; plant(pages); checkPointer(pages, seed, fails);
  if (fails.some((f) => want.test(f))) console.log('caught: ' + name); else { bad++; console.log('MISSED: ' + name + (fails.length ? ' (said: ' + fails[0] + ')' : '')); } }
// The added-state rule and the underline branch are in check.mjs itself, which takes another record by SEED. Four
// faults go into one copy of the record and one run must name each. The swatch and stepper branches read only the
// drawing, which check.mjs takes from the committed documents alone, so they have no plant here.
const recordPlants = [
  ['a hover in the wrong family', /added states: select \/ hover is dipped, want convex/, (s) => { s.stateMap.find((c) => c.id === 'select').states.hover = 'dipped'; }],
  ['a hover no ruling gives', /added states: app-bar has hover, which no ruling gives it/, (s) => { const c = s.components.find((x) => x.id === 'app-bar'); c.addedStates = (c.addedStates || []).concat('hover'); }],
  ['a component in two hover families', /a component is in two hover families/, (s) => { s.pointerStates.hover.families.toggles.ids.push('combobox'); }],
  ['a link whose hover is not its underline', /breadcrumbs.*not convex/, (s) => { const F = s.pointerStates.hover.families; F.links.ids = F.links.ids.filter((id) => id !== 'breadcrumbs'); F.actions.ids.push('breadcrumbs'); }],
];
{ const s = JSON.parse(JSON.stringify(seed)); recordPlants.forEach((p) => p[2](s));
  const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'pr-plant-seed-')), file = path.join(dir, 'seed.json'); fs.writeFileSync(file, JSON.stringify(s));
  let out = ''; try { out = execFileSync(process.execPath, [path.join(ROOT, 'tools/check.mjs'), '--json-only'], { encoding: 'utf8', env: { ...process.env, SEED: file, ALL: '1' }, stdio: 'pipe', maxBuffer: 1 << 28 }); } catch (e) { out = String(e.stdout) + String(e.stderr); }
  fs.rmSync(dir, { recursive: true, force: true });
  for (const [name, want] of recordPlants) if (want.test(out)) console.log('caught: ' + name); else { bad++; console.log('MISSED: ' + name); } }
const total = plants.length + recordPlants.length;
console.log(bad ? `${bad} planted fault(s) missed` : `${total} of ${total} planted faults caught`);
process.exit(bad ? 1 : 0);
