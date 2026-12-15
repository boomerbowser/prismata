// Draws the proposal "what each overlay looks like without blur" (MF-1) in Sketch, with the
// baseline's own builder and record, so every colour comes from the record.
//   node baseline/proposals/overlays-without-blur/draw.mjs
// It reads the builder and never changes it. The plugin is put together in a temporary folder.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const HERE = import.meta.dirname, ROOT = path.resolve(HERE, '../..');
const OUT = path.join(HERE, 'overlays-without-blur.sketch'), LOGP = path.join(HERE, 'draw-log.json');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'overlays-without-blur-'));
const CONT = path.join(TMP, 'OverlaysWithoutBlur.sketchplugin/Contents/Sketch');
fs.mkdirSync(CONT, { recursive: true });

const board = `
// ---------------------------------------------------------------- MF-1
// An option's own colour: its dim and its fill over the palette's canvas.
function ownColour(p, m, O) {
  let c = col(p, m, 'canvas').rgb.slice();
  const over = (r, a) => { c = c.map((v, i) => v * (1 - a) + r[i] * a); };
  if (O.dim) { const d = col(p, m, 'mirage-fill'); over(d.rgb, d.alpha * O.dim); }
  if (O.fill) { const f = col(p, m, O.fill); over(f.rgb, f.alpha); }
  return c;
}
const ROWS = Array.of(
  { id: 'drawn', title: 'As ruled', note: 'As the baseline draws it. Only Glimmer and Reverie blur.' },
  { id: 'own', title: 'A. Its own colour, at 88% (chosen)', note: 'No blur. The app shows faintly, as it does under Sky.' },
  { id: 'solid', title: 'B. Its own colour, solid', note: 'No blur. The app is hidden completely.' },
  { id: 'scrim', title: 'C. One dark scrim for all five', note: 'No blur. Today’s stand-in: 64% near-black, whichever option is picked.' });
function noBlurDialog(g, p, m, x, y, w, h) {
  const s = new ShapePath({ name: 'Dialog, opaque', parent: g, frame: new Rectangle(x, y, w, h), style: { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: Array.of({ color: colourRef(p, m, 'outline'), thickness: 1, position: 'Inside', fillType: 'Color' }), shadows: shadowStyle(SEED.palettes[p][m].elevation.float.filter((l) => !l.inner)).shadows } });
  rounded(s, SEED.shape.frostRadius); return s;
}
function mfCell(f, p, m, O, row, X, Y, W, H) {
  const g = new Group({ name: 'Cell / ' + O.name + ' / ' + row, parent: f });
  appScene(g, p, m, W, H);
  if (row === 'drawn') overlayLayer(g, p, m, O, W, H);
  else {
    const st = { borders: [] }, k = col(p, m, 'mirage-fallback-fill');
    const sh = new ShapePath({ name: O.name + ' without blur', parent: g, frame: new Rectangle(0, 0, W, H), style: st });
    if (row === 'scrim') sh.style.fills = Array.of(solid(hexA(k.rgb, k.alpha)));
    else if (O.base === 'plastic') { sh.style.fills = plasticFills(p, m, W, H); sh.style.opacity = row === 'own' ? O.opacity : 1; }
    else sh.style.fills = Array.of(solid(hexA(ownColour(p, m, O), row === 'own' ? 0.88 : 1)));
  }
  const dw = 330, dh = 190, dx = (W - dw) / 2, dy = (H - dh) / 2;
  if (row === 'drawn') { dialogPlate(g, p, m, dx, dy, dw, dh); materialPlate(g, 'Haze', p, m, dx + 14, dy + 14, dw - 28, dh - 28); }
  else noBlurDialog(g, p, m, dx, dy, dw, dh);
  text(g, 'Discard changes?', 'Type/' + cap(m) + '/heading', new Rectangle(dx + 34, dy + 32, dw - 68, 30), { name: 'Dialog title' });
  text(g, 'Your edits to this report will be lost.', 'Type/' + cap(m) + '/body', new Rectangle(dx + 34, dy + 70, dw - 68, 26), { name: 'Dialog body', color: col(p, m, 'muted').sketch });
  button(g, p, m, 'quiet', 'default', dx + 34, dy + dh - 76, 'Keep editing');
  button(g, p, m, 'primary', 'default', dx + 192, dy + dh - 76, 'Discard');
  g.adjustToFit(); g.frame = new Rectangle(X, Y, g.frame.width, g.frame.height);
}
function pageFallbacks(page) {
  page.name = 'Overlays without blur';
  const p = 'prism', W = 640, H = 420, GX = 40, L = 60, TOP = 150, RH = H + 110, list = Array.of('Glimmer', 'Reverie', 'Oasis', 'Aura', 'Sky').map((n) => SEED.explorations.overlays.filter((O) => O.name === n)[0]);
  MODES.forEach((m, mi) => {
    const BW = L * 2 + 5 * W + 4 * GX, BH = TOP + ROWS.length * RH + 20;
    const f = frame(page, 'Overlays without blur / ' + cap(p) + ' / ' + cap(m), 0, mi * (BH + 120), BW, BH);
    new ShapePath({ name: 'Page', parent: f, frame: new Rectangle(0, 0, BW, BH), style: { fills: Array.of(solid(colourRef(p, m, 'surface'))), borders: [] } });
    const ink = col(p, m, 'text').sketch, mu = col(p, m, 'muted').sketch, T = 'Type/' + cap(m) + '/';
    text(f, 'A proposal (MF-1): what each overlay looks like without blur', T + 'heading', new Rectangle(L, 40, BW - 2 * L, 34), { name: 'Title', color: ink });
    text(f, 'For people who ask for less transparency: all five. For devices that cannot blur: Glimmer and Reverie only, since the other three never blur. Every colour is from the record.', T + 'body', new Rectangle(L, 80, BW - 2 * L, 26), { name: 'Note', color: mu });
    ROWS.forEach((r, ri) => {
      const y = TOP + ri * RH;
      text(f, r.title, T + 'label', new Rectangle(L, y, 700, 22), { name: r.title, color: ink });
      text(f, r.note, T + 'caption', new Rectangle(L, y + 24, 1200, 20), { name: 'Row note', color: mu });
      list.forEach((O, i) => {
        const x = L + i * (W + GX);
        mfCell(f, p, m, O, r.id, x, y + 56, W, H);
        text(f, O.name, T + 'caption', new Rectangle(x + W - 100, y + 24, 100, 20), { name: O.name, color: ink, align: 'right' });
      });
    });
  });
}
function onDraw() {
  try {
    ROOT = ${JSON.stringify(ROOT)};
    SEED = JSON.parse(read(ROOT + '/record/seed.json'));
    framework('CoreText'); CTFontManagerRegisterFontsForURL(NSURL.fileURLWithPath(FONT_FILE), 1, null);
    GRAIN = NSImage.alloc().initWithContentsOfFile(ROOT + '/assets/grain.png');
    Document.getDocuments().forEach((d) => { if (d.path && String(d.path) === ${JSON.stringify(OUT)}) d.close(); });
    const doc = new Document(); buildSwatches(doc); buildTextStyles(doc); buildLayerStyles(doc);
    pageFallbacks(doc.selectedPage);
    doc.save(${JSON.stringify(OUT)}, {}, (err) => { LOG.ok = !err; LOG.at = String(new Date()); write(${JSON.stringify(LOGP)}, JSON.stringify(LOG)); });
  } catch (e) { LOG.error = String(e) + ' ' + (e.stack || ''); write(${JSON.stringify(LOGP)}, JSON.stringify(LOG)); }
}
`;
fs.writeFileSync(path.join(CONT, 'build.js'), fs.readFileSync(path.join(ROOT, 'PrismataBaseline.sketchplugin/Contents/Sketch/build.js'), 'utf8') + board);
fs.writeFileSync(path.join(CONT, 'manifest.json'), JSON.stringify({ name: 'Overlays without blur', identifier: 'digital.meridian.prismata.overlays-without-blur', version: '1.0', compatibleVersion: '2026', commands: [{ name: 'Draw', identifier: 'draw', script: 'build.js', handler: 'onDraw' }], menu: { items: ['draw'] } }));

const ST = '/Applications/Sketch.app/Contents/MacOS/sketchtool';
if (fs.existsSync(LOGP)) fs.renameSync(LOGP, path.join(TMP, 'old-log.json'));
console.log(execFileSync(ST, ['run', path.join(TMP, 'OverlaysWithoutBlur.sketchplugin'), 'draw', '--without-activating'], { encoding: 'utf8' }));
for (let i = 0; i < 60 && !fs.existsSync(LOGP); i++) execFileSync('sleep', ['1']);
const log = JSON.parse(fs.readFileSync(LOGP, 'utf8'));
if (!log.ok) { console.error(log.error || 'not saved'); process.exit(1); }
execFileSync(ST, ['export', 'artboards', OUT, `--output=${TMP}/png`, '--formats=png', '--scales=1']);
for (const f of fs.readdirSync(`${TMP}/png`, { recursive: true }).filter((n) => n.endsWith('.png')))
  fs.copyFileSync(path.join(TMP, 'png', f), path.join(HERE, 'exports', `overlays-without-blur-${/dark/i.test(f) ? 'dark' : 'light'}.png`));
console.log('drawn', log.at, log.warnings);
