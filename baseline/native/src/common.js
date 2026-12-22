// ==================================================================== native additions (U-8)
// Appended to the baseline's own builder, read as it is: every material, state, control and floor
// below is one of its functions, so nothing here can drift from the approved baseline. Numbers that
// the baseline does not hold come from record/native.json; the rest of the numbers are layout.
let ADD = null;
const inkS = (p, m) => col(p, m, 'text').sketch, mutS = (p, m) => col(p, m, 'muted').sketch;
// What the operating system draws is a grey stand-in with a dashed edge, never a Prismata surface.
function sysFill(p, m, a) { return Array.of(solid(hexA(col(p, m, 'text').rgb, a == null ? 0.14 : a))); }
function sysBar(g, p, m, name, x, y, w, h, r, a) { return rounded(new ShapePath({ name: 'System / ' + name, parent: g, frame: new Rectangle(x, y, w, h), style: { fills: sysFill(p, m, a), borders: [] } }), r == null ? h / 2 : r); }
function sysPanel(g, p, m, x, y, w, h, label, note, r) {
  const s = rounded(new ShapePath({ name: 'System / ' + label, parent: g, frame: new Rectangle(x, y, w, h), style: { fills: Array.of(solid(colourRef(p, m, 'surface-alt'))), borders: Array.of({ color: colourRef(p, m, 'outline'), thickness: 1.5, position: 'Inside', fillType: 'Color' }) } }), r == null ? 18 : r);
  s.style.borderOptions = { dashPattern: Array.of(6, 4) };
  if (label) lbl(g, label, m, x + 20, y + (note ? 14 : (h - 21) / 2), w - 40, { name: 'Note', color: inkS(p, m), weight: 600 });
  if (note) cpt(g, note, m, x + 20, y + 38, w - 40, { name: 'Note', color: mutS(p, m) }, h - 48);
  return s;
}
// A small device screen: its own Plastic, clipped, with what the system keeps for itself in grey.
function screenBox(g, p, m, x, y, w, h, draw, o) {
  o = o || {}; const sc = clipGroup(g, o.name || 'Screen', new Rectangle(0, 0, w, h), o.r == null ? SEED.shape.radius : o.r);
  rect(sc, 'Ground / beyond the edge', -90, -90, w + 180, h + 180, fillS(p, m, 'canvas')); // the glass reads past the screen's edge: give it ground there
  plasticGround(sc, p, m, w, h);
  draw(sc, w, h);
  if (o.bars) { sysBar(sc, p, m, 'clock', 28, 16, 44, 12, 6, 0.3); sysBar(sc, p, m, 'status', w - 28 - 52, 16, 52, 12, 6, 0.3); }
  if (o.home) sysBar(sc, p, m, 'home indicator', (w - 120) / 2, h - 13, 120, 5, 2.5, 0.4);
  sc.adjustToFit(); sc.frame = new Rectangle(x + sc.frame.x, y + sc.frame.y, sc.frame.width, sc.frame.height);
  return sc;
}
// Rows on one Haze fill inside a Resin panel (R-10): the baseline's list, at any width.
function rowsPanel(g, p, m, x, y, w, rows, o) {
  o = o || {}; const F = SPF(), N = F.nest, rh = o.rh || 56, hh = rows.length * rh;
  resinPanel(g, p, m, x, y, w, hh + 2 * N, (o.name || 'List') + ' / Resin', FR());
  hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, hh, (o.name || 'List') + ' / Haze', IR());
  rowsOn(g, p, m, x + N, y + N, w - 2 * N, rows, o);
  return hh + 2 * N;
}
// row: { t: title, s: subtitle, v: value at the end, icon, go: chevron, on: switch state, av: initials, dim, fam, tint, danger }
function rowsOn(g, p, m, x, y, w, rows, o) {
  o = o || {}; const F = SPF(), rh = o.rh || 56;
  rows.forEach((r, i) => {
    const ry = y + i * rh; let lx = x + F.textEdge, end = x + w - F.textEdge;
    if (i && !r.tint && !r.fam && !(rows[i - 1].tint || rows[i - 1].fam)) hline(g, p, m, x + F.textEdge, ry, w - 2 * F.textEdge, 'Row separator');
    if (r.fam || r.tint) { const ix = x + 4, iw = w - 8, iy = ry + 4, ih = rh - 8; if (r.fam === 'dipped' || r.tint) dippedPatch(g, p, m, ix, iy, iw, ih, ih / 2); if (r.tint) selectedTint(g, p, m, ix, iy, iw, ih, ih / 2); if (r.fam === 'convex') faceLayer(g, p, m, SEED.control.states.hover.face, ix, iy, iw, ih, ih / 2); if (r.fam === 'focus') focusRing(g, p, m, ix, iy, iw, ih, ih / 2); }
    if (r.av) { avatarDisc(g, p, m, lx, ry + (rh - 32) / 2, 32, r.av); lx += 32 + F.gap; }
    if (r.icon) { const ic = ICONFN(r.icon); ic(g, lx + IPAD(18), ry + (rh - 18) / 2, 18, r.danger ? col(p, m, 'danger-ink') : TX(p, m)); lx += IBOX(18) + F.gap; }
    if (r.go) { GLYPH.chevronRight(g, end - 18, ry + (rh - 18) / 2, 18, MU(p, m)); end -= 18 + F.gap + IPAD(18); }
    if (r.on != null) { const S = new Group({ name: 'Part / switch', parent: g }); switchCell(S, 'switch', r.on ? 'on' : 'off', 'rest', p, m, end - IG().switch.w, ry + (rh - IG().switch.h) / 2 - 8); S.layers.filter((l) => l.name === 'Label').forEach((l) => l.remove()); S.adjustToFit(); end -= IG().switch.w + F.gap; }
    if (r.v) { cpt(g, r.v, m, end - 110, ry + (rh - 18) / 2, 110, { name: 'Row value', align: 'right', color: mutS(p, m) }); end -= 110; }
    const ink = r.danger ? col(p, m, 'danger-ink') : r.tint ? col(p, m, BP().markInk) : TX(p, m);
    lbl(g, r.t, m, lx, r.s ? ry + (rh - 41) / 2 - 0.2 : ry + (rh - 21) / 2, Math.max(40, end - lx), { name: 'Row label', color: ink.sketch, weight: r.tint ? 800 : r.b ? 700 : 600 });
    if (r.s) cpt(g, r.s, m, lx, ry + (rh - 41) / 2 + 22.8, Math.max(40, end - lx), { name: 'Row note', color: mutS(p, m) });
  });
}
// A map to look at while a sheet is up: streets, a park, places. Content, not a surface.
function mapGround(g, p, m, w, h) {
  const M = new Group({ name: 'Content / map', parent: g });
  rect(M, 'Land', -90, 0, w + 180, h + 90, fillS(p, m, 'surface-alt'));
  rect(M, 'Park', w * 0.52, h * 0.14, w * 0.6, h * 0.2, fillS(p, m, 'success-surface'), 24);
  Array.of(0.12, 0.36, 0.58, 0.82).forEach((k) => rect(M, 'Street', 0, h * k, w, 10, fillS(p, m, 'surface')));
  Array.of(0.2, 0.46, 0.78).forEach((k) => rect(M, 'Street', w * k, 0, 10, h, fillS(p, m, 'surface')));
  Array.of(Array.of(0.3, 0.2), Array.of(0.62, 0.28), Array.of(0.5, 0.46), Array.of(0.86, 0.4)).forEach((q) => { const d = 22; new ShapePath({ name: 'Place', shapeType: ShapePath.ShapeType.Oval, parent: M, frame: new Rectangle(w * q[0] - d / 2, h * q[1] - d / 2, d, d), style: { fills: Array.of(solid(colourRef(p, m, 'primary'))), borders: Array.of({ color: colourRef(p, m, 'surface'), thickness: 3, position: 'Inside', fillType: 'Color' }) } }); });
  return M;
}
// A category sheet, laid out as the baseline's: one row an entry, one column a state, light and dark.
function entriesBoard(page, B, x0) {
  const p = 'prism', CW = B.cw || 360, X0 = 300, H0 = 150, maxS = Math.max.apply(null, B.list.map((c) => c.states.length)), W = X0 + maxS * CW + 40, H = H0 + B.list.reduce((a, c) => a + c.h, 0) + 40;
  MODES.forEach((m, mi) => {
    const TY = TYm(m), ink = inkS(p, m), muted = mutS(p, m), f = frame(page, B.title + ' / ' + cap(p) + ' / ' + cap(m), x0 + mi * (W + 120), 0, W, H);
    plasticGround(f, p, m, W, H);
    text(f, B.title, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, B.caption, TY + 'caption', new Rectangle(32, 60, W - 64, 60), { name: 'Caption', color: ink });
    let y = H0;
    B.list.forEach((c) => {
      text(f, c.name, TY + 'label', new Rectangle(32, y + 30, 250, 21), { name: 'Component / ' + c.id, color: ink, weight: 600 });
      text(f, c.note, TY + 'caption', new Rectangle(32, y + 54, 236, 140), { name: 'Material / ' + c.id, color: muted });
      c.states.forEach((s, si) => {
        const st = s[0], fam = s[1], g = new Group({ name: 'Comp / ' + c.id + ' / ' + st, parent: f });
        text(f, st + ' · ' + fam, TY + 'caption', new Rectangle(X0 + si * CW, y + 4, CW - 16, 18), { name: 'Head / ' + c.id + ' / ' + st, color: muted });
        c.draw(g, st, fam, p, m, X0 + si * CW, y + 30); g.adjustToFit();
      });
      y += c.h;
    });
  });
  LOG.steps.push(B.title + ' ' + B.list.length);
  return 2 * (W + 120);
}
const MINE = Array.of('Sound everywhere', 'Haptics everywhere', 'Gentle sound', 'Sound volumes', 'All palettes', 'Native motion', 'Television entries', 'Television blocks', 'Native touch', 'Native desktop', 'Native system surfaces', 'Native entries', 'Select', 'Native all palettes', 'Native blocks', 'Room distance', 'Television', 'Motion Studies', 'Motion profiles', 'Sound', 'Haptics');
function onAdd(context) {
  const HERE = String(context.scriptPath).split('/NativeAdditions.sketchplugin/')[0];
  try {
    ROOT = HERE.replace(new RegExp('/native$'), '');
    SEED = JSON.parse(read(ROOT + '/record/seed.json')); ICONSET = JSON.parse(read(ROOT + '/' + SEED.icon.set)); ADD = JSON.parse(read(ROOT + '/record/native.json'));
    const ID = String(read(HERE + '/build-doc.txt')).trim(), DOC = ADDITIONS[ID]; if (!DOC) throw new Error('no document ' + ID);
    RETIRED.on = true; LOG.doc = ID; LOG.core = SEED.core; LOG.at = String(new Date());
    framework('CoreText'); LOG.font = String(CTFontManagerRegisterFontsForURL(NSURL.fileURLWithPath(FONT_FILE), 1, null));
    GRAIN = NSImage.alloc().initWithContentsOfFile(ROOT + '/assets/grain.png');
    const OUT = ROOT + '/Prismata Native/' + ID + '.sketch';
    Document.getDocuments().forEach((d) => { if (d.path && decodeURIComponent(String(d.path)).replace('file://', '') === OUT) d.close(); });
    // a failed run leaves its unsaved document open: close our own, found by its page's name
    Document.getDocuments().forEach((d) => { if (!d.path && d.pages.length && MINE.indexOf(String(d.pages[0].name)) !== -1) d.close(); });
    const T0 = Date.now(), tick = (n) => LOG.steps.push(n + ' ' + Math.round((Date.now() - T0) / 1000) + 's');
    const ONLYP = HERE + '/build-only.txt', WANT = NSFileManager.defaultManager().fileExistsAtPath(ONLYP) ? String(read(ONLYP)).trim() : ''; // a quick look at one page, in its own scratch file
    const FILE = WANT ? HERE + '/quick.sketch' : OUT;
    if (WANT) { const keep = SEED.palettes; SEED.palettes = {}; (WANT === 'All palettes' ? Object.keys(keep) : Array.of('prism')).forEach((k) => { SEED.palettes[k] = keep[k]; }); }
    Document.getDocuments().forEach((d) => { if (d.path && decodeURIComponent(String(d.path)).replace('file://', '') === FILE) d.close(); });
    const doc = new Document(); buildSwatches(doc); buildTextStyles(doc); buildLayerStyles(doc); tick('styles');
    let first = true;
    DOC.filter((pg) => !WANT || pg.name === WANT).forEach((pg) => { const page = first ? doc.selectedPage : new sketch.Page({ parent: doc }); first = false; page.name = pg.name; pg.draw(page); tick(pg.name); });
    doc.save(FILE, {}, (err) => { LOG.saved = err ? String(err) : FILE; LOG.ok = !err; write(HERE + '/build-log.json', JSON.stringify(LOG, null, 1)); doc.close(); });
  } catch (e) { LOG.error = String(e) + ' ' + (e.stack || ''); }
  write(HERE + '/build-log.json', JSON.stringify(LOG, null, 1));
}
