// ============================================================ responsiveness and spacing (proposal)
// Appended to the baseline's own builder, read as it is: every material, control and floor below is one
// of its functions, so nothing here drifts from the approved baseline. The proposal's numbers come from
// spacing.json (tools/data.mjs, which reads them from the record); the other numbers here are layout:
// where a specimen sits on its board.
let RS = null;
const inkR = (p, m) => col(p, m, 'text').sketch, mutR = (p, m) => col(p, m, 'muted').sketch, accR = (p, m) => col(p, m, 'primary').sketch;
const REL = () => RS.relations[DENS], BH = () => (DENS === 'compact' ? 40 : SEED.control.height);
const DENSITIES = Array.of('comfortable', 'compact');

// A measure: a thin line between two edges, with its name and number beside it. Layout, not a part.
function measureV(f, p, m, x, y, h, label) {
  if (h < 1) return;
  rect(f, 'Measure', x, y, 1, h, fillS(p, m, 'primary')); rect(f, 'Measure', x - 3, y, 7, 1, fillS(p, m, 'primary')); rect(f, 'Measure', x - 3, y + h - 1, 7, 1, fillS(p, m, 'primary'));
  cpt(f, label, m, x + 10, y + h / 2 - 9, 120, { name: 'Measure label', color: accR(p, m), weight: 700 });
}
function measureH(f, p, m, x, y, w, label) {
  if (w < 1) return;
  rect(f, 'Measure', x, y, w, 1, fillS(p, m, 'primary')); rect(f, 'Measure', x, y - 3, 1, 7, fillS(p, m, 'primary')); rect(f, 'Measure', x + w - 1, y - 3, 1, 7, fillS(p, m, 'primary'));
  cpt(f, label, m, x + w / 2 - 60, y + 6, 120, { name: 'Measure label', align: 'center', color: accR(p, m), weight: 700 });
}
// The space a specimen is given: a dashed box, so the width is what is being shown.
function givenR(g, p, m, x, y, w, h) { const d = dashedBox(g, p, m, 'Space given', x - 8, y - 8, w + 16, h + 16, 12); d.style.opacity = 0.7; return d; }

// ------------------------------------------------------------------ parts, at any width
// A field from the baseline's parts (R-46, R-50): the shell, its well inside, text at the text edge.
// The label sits a bound step above its field; a helper sits the wider bound step below.
function rField(g, p, m, x, y, w, label, value, helper) {
  const N = RIM('text-input'), F = SPF(), B = REL().bound, wh = IG().field.minH, h = wh + 2 * N, r = SEED.shape.wellRadius + N, fy = y + 18 + B[0];
  cpt(g, label, m, x, y, w, { name: 'Field label', color: inkR(p, m), weight: 600 });
  const P = inShell(g, p, m, 'rest', x, fy, w, h, r);
  inWell(g, p, m, x + N, fy + N + P.dy, w - 2 * N, wh, SEED.shape.wellRadius, {});
  cpt(g, value, m, x + N + F.textEdge, fy + N + P.dy + (wh - 18) / 2, Math.max(20, w - 2 * N - 2 * F.textEdge), { name: 'Value', color: inkR(p, m) });
  if (helper) cpt(g, helper, m, x, fy + h + B[1], w, { name: 'Helper', color: mutR(p, m) });
  return 18 + B[0] + h + (helper ? B[1] + 18 : 0);
}
const rFieldH = (helper) => 18 + REL().bound[0] + IG().field.minH + 2 * RIM('text-input') + (helper ? REL().bound[1] + 18 : 0);
function rButtons(g, p, m, x, y, w, stacked) {
  const B = REL().item[0], H = BH(), o = { h: H, padX: SPF().textEdge };
  if (stacked) { button(g, p, m, 'primary', 'default', x, y, 'Save changes', null, Object.assign({ w, name: 'Primary' }, o)); button(g, p, m, 'neutral', 'default', x, y + H + B, 'Cancel', null, Object.assign({ w, name: 'Cancel' }, o)); return 2 * H + B; }
  /* A button's width comes from its label, so each is measured first and then drawn in its place. */
  const wide = (v, t) => { const b = button(g, p, m, v, 'default', 0, y, t, null, o), bw = b.w; b.group.remove(); return bw; }, w1 = wide('primary', 'Save changes'), w2 = wide('neutral', 'Cancel');
  button(g, p, m, 'primary', 'default', x + w - w1, y, 'Save changes', null, Object.assign({ name: 'Primary' }, o));
  button(g, p, m, 'neutral', 'default', x + w - w1 - B - w2, y, 'Cancel', null, Object.assign({ name: 'Cancel' }, o)); return H;
}

// ------------------------------------------------------------------ board: spacing by relationship
// One form, laid out twice: with every distance at the item step, and with each distance set by what the
// two things are to each other. `S` gives the steps; the marks it returns are where each one falls.
function rForm(g, p, m, x, y, w, S) {
  const F = SPF(), N = F.nest, T = F.textEdge, X = x + N + T, iw = w - 2 * N - 2 * T, B = REL().bound, rows = [];
  const add = (step, gap, h, draw) => rows.push({ step, gap, h, draw });
  add(null, 0, 21, (cy) => lbl(g, 'Account', m, X, cy, iw, { name: 'Block title', color: inkR(p, m), weight: 700 }));
  add('item', S.item, 18, (cy) => cpt(g, 'Profile', m, X, cy, iw, { name: 'Group title', color: mutR(p, m), weight: 700 }));
  add('bound', B[1], rFieldH(true), (cy) => rField(g, p, m, X, cy, iw, 'Name', 'Ada Okafor', 'Shown on your invoices.'));
  add('item', S.item, rFieldH(false), (cy) => rField(g, p, m, X, cy, iw, 'Email', 'ada@atlas.example'));
  add('group', S.group, 18, (cy) => cpt(g, 'Address', m, X, cy, iw, { name: 'Group title', color: mutR(p, m), weight: 700 }));
  add('bound', B[1], rFieldH(false), (cy) => rField(g, p, m, X, cy, iw, 'Street', '14 Harbour Row'));
  add('item', S.item, rFieldH(false), (cy) => rField(g, p, m, X, cy, iw, 'City', 'Bristol'));
  add('section', S.section, 21, (cy) => lbl(g, 'Security', m, X, cy, iw, { name: 'Section title', color: inkR(p, m), weight: 700 }));
  add('item', S.item, rFieldH(false), (cy) => rField(g, p, m, X, cy, iw, 'Password', '••••••••••'));
  add('section', S.section, BH(), (cy) => rButtons(g, p, m, X, cy, iw, false));
  const inner = 2 * T - 8 + rows.reduce((a, r) => a + r.gap + r.h, 0), h = inner + 2 * N;
  resinPanel(g, p, m, x, y, w, h, 'Form / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, inner, 'Form / Haze', IR());
  let cy = y + N + T - 4; const marks = [];
  rows.forEach((r) => { if (r.gap) marks.push({ step: r.step, y: cy, h: r.gap }); cy += r.gap; r.draw(cy); cy += r.h; });
  return { h, marks };
}
function relationPage(page) {
  const p = 'prism', FW = 400, LX = 32, LW = 400, X1 = LX + LW + 72, X2 = X1 + FW + 190, W = X2 + FW + 190, HEAD = 150;
  /* The tallest form, measured from a dry drawing, sizes every board. */
  const scratch = new Group({ name: 'Measure', parent: page }); let tall = 0;
  DENSITIES.forEach((d) => { DENS = d; const R = REL(); tall = Math.max(tall, rForm(new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, FW, { item: R.item[0], group: R.group[0], section: R.section[0] }).h); });
  DENS = 'comfortable'; scratch.remove();
  const H = HEAD + 40 + tall + 72;
  DENSITIES.forEach((d, di) => MODES.forEach((m, mi) => {
    DENS = d; const R = REL(), TY = TYm(m), ink = inkR(p, m), mu = mutR(p, m), f = frame(page, 'Spacing by relationship / ' + cap(d) + ' / ' + cap(m), mi * (W + 120), di * (H + 120), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Spacing by relationship · ' + d, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'A proposal; nothing here is rolled out. The floors say how close two things may come. They do not say how far apart things should sit, so everything ends up a floor apart and a long form reads as one list. The proposal adds five steps, each the gap floor times a plain number, and gives each to a relationship. The boards already draw the first two.', TY + 'caption', new Rectangle(32, 62, W - 64, 60), { name: 'Caption', color: ink });
    /* The ladder: each step drawn to its own length. */
    let ly = HEAD + 40;
    text(f, 'The five steps', TY + 'label', new Rectangle(LX, HEAD, LW, 21), { name: 'Head / ladder', color: ink, weight: 700 });
    RS.steps.forEach((s) => { const v = R[s.id], len = v[v.length - 1];
      text(f, cap(s.id) + ' · ' + v.join(s.drawn ? ' to ' : ' or ') + (s.isNew ? ' · new' : ' · as the boards draw it'), TY + 'label', new Rectangle(LX, ly, LW, 21), { name: 'Step / ' + s.id, color: ink, weight: 700 });
      rect(f, 'Step length / ' + s.id, LX, ly + 30, len, 8, fillS(p, m, 'primary'), 2);
      text(f, s.says, TY + 'caption', new Rectangle(LX, ly + 46, LW - 20, 40), { name: 'Step says / ' + s.id, color: mu });
      ly += 104; });
    text(f, (d === 'comfortable' ? 'Inside bound the boards draw 4 under a field’s label, 6 between most titles and their text, and 8 above a note. No board moves: bound is the range they already draw, and this proposal’s own drawings use 4 and 8. ' : '') + 'Every step is the gap floor (' + R.item[0] + ') times ¼, ½, 1, 1½, 2 or 3, so both densities keep the same proportions and no step sits under a floor. ' + (d === 'compact' ? 'The compact density’s 2 is its mark floor, the one value off the scale, as today.' : 'The steps’ six values are on today’s scale: nothing is added to it.'), TY + 'caption', new Rectangle(LX, ly, LW - 20, 100), { name: 'Ladder note', color: mu });
    /* The form, twice. */
    Array.of(Array.of(X1, 'Every distance at the floor', { item: R.item[0], group: R.item[0], section: R.item[0] }, false), Array.of(X2, 'Each distance by relationship', { item: R.item[0], group: R.group[0], section: R.section[0] }, true)).forEach((c) => {
      text(f, c[1], TY + 'label', new Rectangle(c[0], HEAD, FW, 21), { name: 'Head / ' + (c[3] ? 'proposed' : 'floors'), color: ink, weight: 700 });
      const g = new Group({ name: 'Comp / form / ' + (c[3] ? 'by relationship' : 'at the floor'), parent: f }), out = rForm(g, p, m, c[0], HEAD + 40, FW, c[2]); g.adjustToFit();
      out.marks.forEach((k) => measureV(f, p, m, c[0] + FW + 16, k.y, k.h, c[3] ? k.step + ' ' + k.h : String(k.h)));
    });
  }));
  DENS = 'comfortable'; LOG.steps.push('relation');
}

// ------------------------------------------------------------------ board: room
// A panel from the baseline's parts: Resin, with a Haze reading fill a nest step inside.
function rPanel(g, p, m, x, y, w, inner, name) { const N = SPF().nest; resinPanel(g, p, m, x, y, w, inner + 2 * N, name + ' / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, inner, name + ' / Haze', IR()); return inner + 2 * N; }
function rTile(g, p, m, x, y, w, title, value) {
  const F = SPF(), N = F.nest, T = F.textEdge, B = REL().bound, inner = 2 * T - 8 + 18 + B[1] + 30, h = rPanel(g, p, m, x, y, w, inner, 'Tile');
  cpt(g, title, m, x + N + T, y + N + T - 4, w - 2 * N - 2 * T, { name: 'Tile title', color: mutR(p, m), weight: 650 });
  text(g, value, TYm(m) + 'heading', new Rectangle(x + N + T, y + N + T - 4 + 18 + B[1], w - 2 * N - 2 * T, 30), { name: 'Tile value', color: inkR(p, m) });
  return h;
}
function rList(g, p, m, x, y, w, title, rows) {
  const F = SPF(), N = F.nest, T = F.textEdge, pad = F.textLine * 0.75, rh = 18 + 2 * pad, inner = 2 * T - 8 + 21 + F.gap + (rows.length - 1) * rh + 18, h = rPanel(g, p, m, x, y, w, inner, 'List'), X = x + N + T, iw = w - 2 * N - 2 * T;
  lbl(g, title, m, X, y + N + T - 4, iw, { name: 'Block title', color: inkR(p, m), weight: 700 });
  rows.forEach((r, i) => { const ry = y + N + T - 4 + 21 + F.gap + i * rh; if (i) hline(g, p, m, X, ry - pad, iw, 'Row separator');
    cpt(g, r[0], m, X, ry, iw - 80, { name: 'Row', color: inkR(p, m), weight: 600 }); cpt(g, r[1], m, X + iw - 80, ry, 80, { name: 'Row value', align: 'right', color: mutR(p, m) }); });
  return h;
}
// A view in a container of width w. Its room is how many of the smallest column fit; the margin and the
// distance between regions step with it, and the regions go side by side when there is room.
function rView(f, g, p, m, x, y, w, room, mark) {
  const F = SPF(), R = REL(), I = R.item[0], M = room.margin === 'textEdge' ? F.textEdge : R[room.margin][0], BT = R[room.between][0], n = RS.rooms.indexOf(room) + 1, cw = w - 2 * M, X = x + M, MX = x + w + 16;
  /* Three columns: a main region two columns wide and a side region of one, a region step apart. */
  const side = n === 3 ? Math.floor((cw - BT - I) / 3) : 0, mw = n === 3 ? cw - BT - side : cw, tn = Math.min(2, n), tw = Math.floor((mw - (tn - 1) * I) / tn);
  let cy = y + M;
  text(g, 'Overview', TYm(m) + 'heading', new Rectangle(X, cy, cw, 30), { name: 'View title', color: inkR(p, m) }); cpt(g, 'This week', m, X, cy + 30 + R.bound[0], cw, { name: 'View note', color: mutR(p, m) });
  cy += 30 + R.bound[0] + 18;
  if (mark) measureV(f, p, m, MX, cy, BT, room.between + ' ' + BT); cy += BT;
  const top = cy, tiles = Array.of(Array.of('Revenue', '£48.2k'), Array.of('Orders', '1,284')); let th = 0;
  tiles.forEach((t, i) => { const tx = tn === 1 ? X : (i ? X + mw - tw : X), ty = cy + (tn === 1 ? i * (th + I) : 0); th = rTile(g, p, m, tx, ty, tw, t[0], t[1]); });
  if (mark && tn === 1) measureV(f, p, m, MX, cy + th, I, 'item ' + I);
  if (mark && tn > 1) measureH(f, p, m, X + tw, cy + th + 6, mw - 2 * tw, 'item ' + (mw - 2 * tw));
  cy += tn === 1 ? 2 * th + I : th;
  if (mark) measureV(f, p, m, MX, cy, BT, room.between + ' ' + BT); cy += BT;
  const orders = Array.of(Array.of('Northwind', '£1,240'), Array.of('Harbour & Co', '£86'), Array.of('Atlas', '£4,900')), team = Array.of(Array.of('Ada Okafor', 'Owner'), Array.of('Sam Reyes', 'Editor'), Array.of('Lin Chao', 'Viewer'));
  if (n === 3) { const h1 = rList(g, p, m, X, cy, mw, 'Recent orders', orders); rList(g, p, m, X + mw + BT, top, side, 'Team', team);
    if (mark) measureH(f, p, m, X + mw, cy + h1 + 6, BT, room.between + ' ' + BT); cy += h1; }
  else { cy += rList(g, p, m, X, cy, cw, 'Recent orders', orders); if (mark) measureV(f, p, m, MX, cy, BT, room.between + ' ' + BT); cy += BT; cy += rList(g, p, m, X, cy, cw, 'Team', team); }
  if (mark) measureV(f, p, m, MX, cy, M, 'margin ' + M);
  return cy + M - y;
}
function roomPage(page) {
  const p = 'prism', GAP = 190, widths = RS.rooms.map((r) => r.from), X0 = 48, W = X0 + widths.reduce((a, w) => a + w + GAP, 0) + 20, HEAD = 190;
  const scratch = new Group({ name: 'Measure', parent: page }), hs = {};
  DENSITIES.forEach((d) => { DENS = d; hs[d] = RS.rooms.map((r, i) => rView(scratch, new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, widths[i], r, false)); });
  DENS = 'comfortable'; scratch.remove();
  const H = HEAD + Math.max.apply(null, hs.comfortable.concat(hs.compact)) + 80;
  DENSITIES.forEach((d, di) => MODES.forEach((m, mi) => {
    DENS = d; const TY = TYm(m), ink = inkR(p, m), mu = mutR(p, m), f = frame(page, 'Room / ' + cap(d) + ' / ' + cap(m), mi * (W + 120), di * (H + 120), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'Room · ' + d, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'A proposal; nothing here is rolled out. A container’s room is how many of the smallest column (' + RS.column + ') fit across it. Each room starts where its columns fit inside its own margin: ' + RS.rooms.map((r) => r.from + ' (' + r.sum + ')').join(', ') + ', at comfortable density. It is measured on the container, never the window, so a view in a side panel behaves as it does on a phone. Inside a component nothing changes with room. Between the blocks of a view, the distance and the margin step up as room grows.', TY + 'caption', new Rectangle(32, 62, W - 64, 60), { name: 'Caption', color: ink });
    let x = X0;
    RS.rooms.forEach((r, i) => { const w = widths[i], g = new Group({ name: 'Comp / view / ' + r.id, parent: f });
      text(f, r.name + ' · ' + w + 'pt', TY + 'label', new Rectangle(x, HEAD - 62, w + 100, 21), { name: 'Head / ' + r.id, color: ink, weight: 700 });
      text(f, r.says, TY + 'caption', new Rectangle(x, HEAD - 38, Math.max(w, 420), 20), { name: 'Says / ' + r.id, color: mu });
      const h = rView(f, g, p, m, x, HEAD, w, r, true); givenR(f, p, m, x, HEAD, w, h); g.adjustToFit(); x += w + GAP; });
  }));
  DENS = 'comfortable'; LOG.steps.push('room');
}

// ------------------------------------------------------------------ board: arrangements
// A view's header: its title and its actions. Beside each other while both fit; then the actions go under
// the title a group step below; then they stack full width, an item step apart.
function rHeader(g, p, m, x, y, w, form, f) {
  const R = REL(), H = BH(), o = { h: H, padX: SPF().textEdge }, th = 30 + R.bound[0] + 18, ty = y + (form === 0 ? (H - th) / 2 : 0);
  /* The title goes in first: Sketch removes a group once its last layer is taken away, and the buttons are measured by drawing them. */
  text(g, 'Orders', TYm(m) + 'heading', new Rectangle(x, ty, 200, 30), { name: 'View title', color: inkR(p, m) }); cpt(g, '128 this week', m, x, ty + 30 + R.bound[0], 200, { name: 'View note', color: mutR(p, m) });
  const wide = (v, t) => { const b = button(g, p, m, v, 'default', 0, y, t, null, o), bw = b.w; b.group.remove(); return bw; }, w1 = wide('primary', 'New order'), w2 = wide('neutral', 'Export');
  if (form === 0) { button(g, p, m, 'primary', 'default', x + w - w1, y, 'New order', null, Object.assign({ name: 'Primary' }, o)); button(g, p, m, 'neutral', 'default', x + w - w1 - R.item[0] - w2, y, 'Export', null, Object.assign({ name: 'Secondary' }, o));
    if (f) measureH(f, p, m, x + w - w1 - R.item[0], y + H + 16, R.item[0], 'item ' + R.item[0]); return Math.max(H, th); }
  const ay = y + th + R.group[0]; if (f) measureV(f, p, m, x + w + 18, y + th, R.group[0], 'group ' + R.group[0]);
  if (form === 1) { button(g, p, m, 'primary', 'default', x, ay, 'New order', null, Object.assign({ name: 'Primary' }, o)); button(g, p, m, 'neutral', 'default', x + w1 + R.item[0], ay, 'Export', null, Object.assign({ name: 'Secondary' }, o)); return th + R.group[0] + H; }
  button(g, p, m, 'primary', 'default', x, ay, 'New order', null, Object.assign({ w, name: 'Primary' }, o)); button(g, p, m, 'neutral', 'default', x, ay + H + R.item[0], 'Export', null, Object.assign({ w, name: 'Secondary' }, o));
  if (f) measureV(f, p, m, x + w + 18, ay + H, R.item[0], 'item ' + R.item[0]); return th + R.group[0] + 2 * H + R.item[0];
}
// A cart line, with the parts and the numbers of the baseline's own cart row (cartRow in the builder): a
// Haze row in a Resin frame, the thumbnail 72 with 16 around it, the name, the detail and the line total.
// The total sits on the name's line while both fit; then it goes under the detail, a bound step below.
function rCartLine(g, p, m, x, y, w, form, f) {
  const F = SPF(), N = F.nest, B = REL().bound[0], H = 104, hx = x + N, hy = y + N, hw = w - 2 * N, tx = hx + 16 + 72 + F.gap;
  frame4(g, p, m, true, x, y, w, H + 2 * N, 'Cart frame'); fill4(g, p, m, true, 'Haze', hx, hy, hw, H, 'Cart item / Haze');
  imageRect(g, p, m, 'Thumbnail', hx + 16, hy + 16, 72, 72, 14);
  lbl(g, 'Linen overshirt', m, tx, hy + F.textLine, 150, { name: 'Item name', color: inkR(p, m), weight: 700 });
  cpt(g, 'Size M · Qty 2', m, tx, hy + F.textLine + 28, 150, { name: 'Item detail', color: mutR(p, m) });
  if (form < 2) tstyle(g, '€76.80', m, 'subheading', hx + hw - F.textEdge - 80, hy + F.textLine, 80, 22, { name: 'Line total', align: 'right', color: inkR(p, m), weight: 700 });
  else { tstyle(g, '€76.80', m, 'subheading', tx, hy + F.textLine + 28 + 18 + B, 80, 22, { name: 'Line total', color: inkR(p, m), weight: 700 }); if (f) measureV(f, p, m, x + w + 18, hy + F.textLine + 28 + 18, B, 'bound ' + B); }
  return H + 2 * N;
}
// A chart with its legend. The legend sits beside the plot while the plot keeps its minimum; then under
// it, an item step below; the plot then shows fewer ticks and labels, and its bars never thin.
function rChart(g, p, m, x, y, w, form, f) {
  /* The baseline's chart frame, grid, line and points (lineCell in the builder), with a second series and
     the legend marks its pie chart draws. */
  const F = SPF(), R = REL(), I = R.item[0], LW = 104, under = form ? I + 18 : 0, P0 = chartFrame(g, p, m, x, y, 'Sessions', { w, ph: CH_PH + under }), pw = P0.w - (form === 0 ? LW + I : 0), P = Object.assign({}, P0, { w: pw, h: P0.h - under });
  chartGrid(g, p, m, P, form === 2 ? 1 : 3, form === 2 ? Array.of('0', '6k') : Array.of('0', '2k', '4k', '6k'));
  const x0 = P.x + 52, step = (pw - 52 - 16) / 4, bh = P.h - 26, series = Array.of(Array.of('This week', 'chart-series-1', SERIES), Array.of('Last week', 'chart-series-2', Array.of(0.3, 0.46, 0.5, 0.58, 0.62)));
  series.slice().reverse().forEach((sr) => { const pts = sr[2].map((v, i) => Array.of(Math.round(x0 + i * step), P.y + bh * (1 - v)));
    poly(g, 'Line', pts, strokeS(p, m, sr[1], 2.5), false);
    pts.forEach((q) => ovalS(g, 'Point', q[0] - 4, q[1] - 4, 8, 8, { fills: Array.of(solid(colourRef(p, m, sr[1]))), borders: Array.of({ color: colourRef(p, m, 'surface'), thickness: 2, position: 'Outside', fillType: 'Color' }) })); });
  MONTHS.forEach((t, i) => { if (form !== 2 || i % 2 === 0) cpt(g, t, m, Math.round(x0 + i * step) - 20, P.y + P.h - 18, 40, { name: 'Axis label', align: 'center', color: mutR(p, m) }); });
  const lx = form === 0 ? P.x + pw + I : P.x, ly = form === 0 ? P.y : P.y + P.h + I;
  if (f && form) measureV(f, p, m, x + w + 18, P.y + P.h, I, 'item ' + I);
  if (f && !form) measureH(f, p, m, P.x + pw, P.y + P.h + 30, I, 'item ' + I);
  series.forEach((sr, i) => { const ex = form === 0 ? lx : lx + i * 112, ey = form === 0 ? ly + i * (18 + R.bound[1]) : ly; ovalS(g, 'Mark', ex, ey + 5, 8, 8, fillS(p, m, sr[1])); cpt(g, sr[0], m, ex + 8 + F.gap, ey, 80, { name: 'Legend', color: inkR(p, m), weight: 600 }); });
  return P0.hy - y + P0.hh + F.nest;
}
function arrangeRows() {
  return Array.of(
    { id: 'page-header', name: 'A view’s header', rule: 'fill · stacks', note: 'The actions sit beside the title while both fit. Then they go under it, a group step below, because they are a group of their own. Then they stack full width, an item step apart, the primary first.', w: Array.of(560, 380, RS.column), cap: Array.of('beside', 'under, a group step', 'stacked, an item step'), draw: (g, p, m, x, y, w, i, f) => rHeader(g, p, m, x, y, w, i, f) },
    { id: 'cart-item', name: 'A cart line', rule: 'fill · stacks', note: 'The baseline’s cart row. The line total sits on the name’s line while both fit. In less room it goes under the detail, a bound step below, and the row keeps its height. The thumbnail stays beside the name at every width.', w: Array.of(480, 352, RS.column), cap: Array.of('total beside', 'total beside, as the board draws it', 'total under the detail'), draw: (g, p, m, x, y, w, i, f) => rCartLine(g, p, m, x, y, w, i, f) },
    { id: 'line-chart', name: 'A chart and its legend', rule: 'ratio · simplifies', note: 'The legend sits beside the plot, an item step away. Then it goes under the plot, an item step below. Then the plot shows fewer ticks and every other label. The line and its points keep their size at every width.', w: Array.of(600, 420, RS.column), cap: Array.of('legend beside', 'legend below', 'fewer ticks and labels'), draw: (g, p, m, x, y, w, i, f) => rChart(g, p, m, x, y, w, i, f) },
  );
}
// A row may give its widths, captions and note per density (wBy, capBy, noteBy), where they differ.
const perD = (r, k) => (r[k + 'By'] ? r[k + 'By'][DENS] : r[k]);
function rowsBoard(page, title, caption, rows, step) {
  const p = 'prism', X0 = 380, COLS = Array.of(0, 1, 2).map((i) => Math.max.apply(null, rows.map((r) => (r.wBy ? Math.max(r.wBy.comfortable[i], r.wBy.compact[i]) : r.w[i])))), GAP = 130, W = X0 + COLS.reduce((a, c) => a + c + GAP, 0) + 20;
  const scratch = new Group({ name: 'Measure', parent: page }), rowH = {};
  DENSITIES.forEach((d) => { DENS = d; rowH[d] = rows.map((r) => { let t = 0; perD(r, 'w').forEach((w, i) => { t = Math.max(t, r.draw(new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, w, i)); }); return Math.max(190, t + 34 + 64); }); });
  DENS = 'comfortable'; scratch.remove();
  const H = 150 + Math.max(rowH.comfortable.reduce((a, b) => a + b, 0), rowH.compact.reduce((a, b) => a + b, 0)) + 20;
  DENSITIES.forEach((d, di) => MODES.forEach((m, mi) => {
    DENS = d; const TY = TYm(m), ink = inkR(p, m), mu = mutR(p, m), f = frame(page, title + ' / ' + cap(d) + ' / ' + cap(m), mi * (W + 120), di * (H + 120), W, H);
    plasticGround(f, p, m, W, H);
    text(f, title + ' · ' + d, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, caption, TY + 'caption', new Rectangle(32, 62, W - 64, 60), { name: 'Caption', color: ink });
    let y = 150;
    rows.forEach((r, ri) => {
      text(f, r.name, TY + 'label', new Rectangle(32, y + 4, X0 - 72, 21), { name: 'Component / ' + r.id, color: ink, weight: 700 });
      text(f, r.rule, TY + 'caption', new Rectangle(32, y + 28, X0 - 72, 18), { name: 'Rule / ' + r.id, color: ink, weight: 600 });
      text(f, perD(r, 'note'), TY + 'caption', new Rectangle(32, y + 50, X0 - 72, 120), { name: 'Note / ' + r.id, color: mu });
      let x = X0;
      perD(r, 'w').forEach((w, i) => { const g = new Group({ name: 'Comp / ' + r.id + ' / ' + w, parent: f });
        cpt(f, w + 'pt · ' + perD(r, 'cap')[i], m, x - 8, y - 2, COLS[i], { name: 'Width / ' + r.id + ' / ' + w, color: mu, weight: 600 });
        const h = r.draw(g, p, m, x, y + 34, w, i, f); givenR(f, p, m, x, y + 34, w, h); g.adjustToFit(); x += COLS[i] + GAP; });
      y += rowH[d][ri];
    });
  }));
  DENS = 'comfortable'; LOG.steps.push(step);
}
function arrangePage(page) { rowsBoard(page, 'Arrangements', 'A proposal; nothing here is rolled out. The sizing contract says in words what a component does with less room. These are three things the boards draw at one width, drawn at three, with the step that sits between the parts once they move. The dashed box is the space given. The cart row and the chart are the baseline’s own parts; the view’s header is its heading, caption and buttons.', arrangeRows(), 'arrange'); }


// ------------------------------------------------------------------ board: more arrangements
// Wrap, scroll and collapse, as the sizing proposal drew them (approved 22 December 2026, retired the same
// day: its drawings never reached the baseline's boards), and the pin input. The z functions are that
// proposal's own, unchanged but for the chips' distance, which is now the item step, 4pt more under the
// table's last row, and a clip that paints nothing.
const inkZ = inkR, mutZ = mutR;
// A clip with nothing painted behind what scrolls in it (the baseline's clip paints white).
function zClip(g, r, radius) { const c = clipGroup(g, 'Scrolls', r, radius); c.layers[0].style.fills = Array.of({ fillType: 'Color', color: '#00000000' }); return c; }
function zChip(g, p, m, x, y, label) {
  const h = IG().chip.h, k = 3, Sm = SPS(), te = Math.max(Sm.textEdge, Math.ceil((h - 2 * k) / 2)), w = Math.round(2 * k + 2 * te + label.length * 7.2);
  const P = inShell(g, p, m, 'rest', x, y, w, h, h / 2); const hz = materialPlate(g, 'Haze', p, m, x + k, y + k + P.dy, w - 2 * k, h - 2 * k); hz.name = 'Content / Haze'; rounded(hz.layers[0], (h - 2 * k) / 2);
  cpt(g, label, m, x, y + (h - 18) / 2 + P.dy, w, { name: 'Label', align: 'center', color: inkZ(p, m), weight: 650 });
  return w;
}
function zCrumbs(g, p, m, x, y, w, items) {
  const F = SPF(); let cx = x; const mid = y + 11;
  items.forEach((t, i) => { const last = i === items.length - 1, tw = t === '…' ? 36 : textW(g, t, m, 'caption', last ? 700 : 600) + 2;
    if (t === '…') { const P = inShell(g, p, m, 'rest', cx, mid - 14, 36, 28, 14); cpt(g, '…', m, cx, mid - 9 + P.dy, 36, { name: 'More', align: 'center', color: inkZ(p, m), weight: 700 }); }
    else cpt(g, t, m, cx, mid - 9, tw, { name: last ? 'Current' : 'Crumb', color: last ? inkZ(p, m) : col(p, m, 'primary').sketch, weight: last ? 700 : 600 });
    cx += tw; if (!last) { GLYPH.chevronRight(g, cx + 6, mid - 7, 14, MU(p, m)); cx += 26; } });
  return 22;
}
function zSegmented(g, p, m, x, y, segs, sw, sel) {
  const K = SEED.control, H = K.height;
  button(g, p, m, 'neutral', 'default', x, y, null, null, { w: sw * segs.length, name: 'Part / plane', noPad: true });
  segs.forEach((t, i) => { const sx = x + i * sw; if (i) hairline(g, p, m, sx, y + 12, H - 24);
    if (i === sel) { dippedPatch(g, p, m, sx + 4, y + 4, sw - 8, H - 8, (H - 8) / 2); selectedTint(g, p, m, sx + 4, y + 4, sw - 8, H - 8, (H - 8) / 2); }
    text(g, t, TYm(m) + 'label', new Rectangle(sx, y + (H - 21) / 2, sw, 21), { name: 'Label', align: 'center', color: (i === sel ? col(p, m, BP().markInk) : col(p, m, 'text')).sketch, weight: K.labelWeight }); });
  return H;
}
function zTabs(g, p, m, x, y, w, tabs, sel) {
  const tw = 104, H = SEED.control.height, need = tabs.length * tw, clip = need > w, c = clip ? zClip(g, new Rectangle(x - 6, y - 6, w + 12, H + 12), H / 2 + 6) : g;
  const off = clip ? Math.min(0, w - (sel + 1) * tw - 24) : 0; // the selected tab is kept in view
  zSegmented(c, p, m, x + off, y, tabs, tw, sel);
  if (clip) cpt(g, 'scrolls; the selected tab stays in view', m, x, y + H + 10, w, { name: 'Note', color: mutZ(p, m) });
  return H + (clip ? 28 : 0);
}
function zTable(g, p, m, x, y, w) {
  const N = SPF().nest, T = SPF().textEdge, cols = Array.of(Array.of('Invoice', 110), Array.of('Customer', 150), Array.of('Due', 96), Array.of('Amount', 96)), rows = Array.of(Array.of('INV-204', 'Northwind', '3 Jan', '£1,240'), Array.of('INV-205', 'Harbour & Co', '9 Jan', '£86'), Array.of('INV-206', 'Atlas', '14 Jan', '£4,900')), rh = 44, need = 2 * N + 2 * T + cols.reduce((a, c) => a + c[1], 0), h = 2 * N + 44 + rows.length * rh + 4;
  resinPanel(g, p, m, x, y, w, h, 'Table / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, h - 2 * N, 'Table / Haze', IR());
  const scroll = need > w, first = cols[0][1], body = scroll ? zClip(g, new Rectangle(x + N + T + first, y + N, w - 2 * N - 2 * T - first + T, h - 2 * N), 0) : g;
  let cx = x + N + T; cols.forEach((c, j) => { const host = j === 0 ? g : body; cpt(host, c[0], m, cx, y + N + 16, c[1] - 12, { name: 'Column', color: mutZ(p, m), weight: 700 }); rows.forEach((r, i) => { const ry = y + N + 44 + i * rh; if (j === 0) hline(g, p, m, x + N + T, ry, w - 2 * N - 2 * T, 'Row separator'); cpt(host, r[j], m, cx, ry + 13, c[1] - 12, { name: 'Cell', color: inkZ(p, m), weight: j === 0 ? 650 : 500 }); }); cx += c[1]; });
  if (scroll) { cpt(g, 'the first column holds; the rest scroll', m, x, y + h + 10, w, { name: 'Note', color: mutZ(p, m) }); return h + 28; }
  return h;
}
function zChips(g, p, m, x, y, w, labels, f) {
  const gap = REL().item[0], h = IG().chip.h; let cx = x, cy = y, marked = false;
  labels.forEach((t) => { const est = Math.round(6 + 2 * 13 + t.length * 7.2);
    if (cx > x && cx + est > x + w) { if (f && !marked) { measureV(f, p, m, x + w + 18, cy + h, gap, 'item ' + gap); marked = true; } cx = x; cy += h + gap; }
    cx += zChip(g, p, m, cx, cy, t) + gap; });
  return cy - y + h;
}
// The pin input, with the baseline's own parts (pinCell in the builder): each digit a well in its shell,
// the shells a beside floor apart. 'narrow': each box narrows to fit and its height stays. 'tight': the
// boxes also take the compact density's rim and gap, which is what the sizing contract's 268 counts
// (six 38pt cells, 8 apart). 'rows': the boxes keep their size and go onto two rows.
function rPin(g, p, m, x, y, w, f, n, mode) {
  const D0 = DENS; DENS = 'compact'; const Nc = RIM('pin-input'), bc = SPF().beside; DENS = D0;
  const F = SPF(), tight = mode === 'tight', N = tight ? Nc : RIM('pin-input'), gap = tight ? bc : F.beside, wv = IG().field.minH, s = wv + 2 * N, per = mode === 'rows' ? n / 2 : n, bw = Math.min(s, Math.floor((w - (per - 1) * gap) / per)), d = Array.of('4', '7', '1', '9', '0', '2');
  cpt(g, 'Code', m, x, y, 200, { name: 'Field label', color: inkR(p, m), weight: 600 });
  for (let i = 0; i < n; i++) { const X = x + (i % per) * (bw + gap), Y = y + 22 + Math.floor(i / per) * (s + REL().item[0]), P = inShell(g, p, m, 'rest', X, Y, bw, s, SEED.shape.wellRadius + N);
    inWell(g, p, m, X + N, Y + N + P.dy, bw - 2 * N, wv, SEED.shape.wellRadius);
    if (i < n / 2) lbl(g, d[i], m, X + N - 6, Y + N + P.dy + (wv - 21) / 2, bw - 2 * N + 12, { name: 'Digit', align: 'center', color: inkR(p, m) }); }
  const rowsH = mode === 'rows' ? 2 * s + REL().item[0] : s;
  if (f) { measureH(f, p, m, x, y + 22 + rowsH + 10, bw, 'box ' + bw); if (bw >= 48) measureH(f, p, m, x + bw, y + 22 + rowsH + 10, gap, String(gap)); if (mode === 'rows') measureV(f, p, m, x + w + 18, y + 22 + s, REL().item[0], 'item ' + REL().item[0]); }
  return 22 + rowsH + 30;
}
const pinFull = (n) => n * (IG().field.minH + 2 * RIM('pin-input')) + (n - 1) * SPF().beside;
function moreRows() {
  const D0 = DENS; DENS = 'compact'; const fullK = pinFull(4), sixK = pinFull(6); DENS = 'comfortable'; const full = pinFull(4), six = pinFull(6); DENS = D0;
  const col = RS.column, kBox = Math.floor((col - 5 * 8) / 6);
  return Array.of(
    { id: 'chip', name: 'Chips and tags', rule: 'hug · wraps', note: 'Each chip is as wide as its label. A row of them flows onto more rows, and a chip is never cut short. Chips sit an item step apart, and so do their rows, as the tags input already draws them.', w: Array.of(440, RS.column, 176), cap: Array.of('one row', 'two rows', 'three rows'), draw: (g, p, m, x, y, w, i, f) => zChips(g, p, m, x, y, w, Array.of('Design', 'Research', 'Ops', 'Finance', 'Legal'), f) },
    { id: 'breadcrumbs', name: 'Breadcrumbs', rule: 'fill · collapses', note: 'The crumbs between the first and the current one fold into a More menu, the parent last to go.', w: Array.of(440, 300, 216), cap: Array.of('every crumb', 'middle folded', 'parent and current'), draw: (g, p, m, x, y, w, i) => zCrumbs(g, p, m, x, y, w, i === 0 ? Array.of('Home', 'Library', 'Albums', 'Field notes') : i === 1 ? Array.of('Home', '…', 'Albums', 'Field notes') : Array.of('…', 'Albums', 'Field notes')) },
    { id: 'tabs', name: 'Tabs', rule: 'fill · scrolls', note: 'Tabs that do not fit scroll sideways inside their plane, with the selected tab kept in view.', w: Array.of(440, 312, RS.column), cap: Array.of('all fit', 'scrolls', 'scrolls'), draw: (g, p, m, x, y, w) => zTabs(g, p, m, x, y, w, Array.of('Overview', 'Activity', 'Billing', 'Settings'), 2) },
    { id: 'table', name: 'Table', rule: 'fill · scrolls', note: 'A table never squeezes its columns. Below its width the first column holds and the rest scroll inside the panel.', w: Array.of(560, 400, RS.column), cap: Array.of('every column', 'scrolls', 'scrolls'), draw: (g, p, m, x, y, w) => zTable(g, p, m, x, y, w) },
    { id: 'pin-input', name: 'Pin input, four digits', rule: 'fixed · boxes shrink',
      noteBy: { comfortable: 'Four digits are ' + full + 'pt across, as the board draws them. In less room each box narrows so the four fit, the shells still a floor apart. A box may go under the 44pt target in width, as a calendar day may; its height stays. Ruled 26 December 2026, drawn here to be seen.', compact: 'Four digits are ' + fullK + 'pt across at compact density, so they fit the smallest column (' + col + ') as the board draws them. In less room than that each box narrows, the shells still a floor apart, and its height stays.' },
      wBy: { comfortable: Array.of(full, col, 240), compact: Array.of(fullK, 200, 176) }, capBy: { comfortable: Array.of('as the board draws it', 'the smallest column', 'narrower still'), compact: Array.of('as the board draws it', 'narrower', 'narrower still') },
      draw: (g, p, m, x, y, w, i, f) => rPin(g, p, m, x, y, w, f, 4, 'narrow') },
    { id: 'pin-input-six', name: 'Pin input, six digits', rule: 'fixed · needs Meridian’s word',
      noteBy: { comfortable: 'Six digits are ' + six + 'pt across. Narrowing alone cannot fit them in ' + col + ': at this density’s rim and gap each well would be 8pt wide. Two ways are drawn. In the first the boxes also take the compact rim and gap, which is what the sizing contract’s minimum of 268 counts (six ' + kBox + 'pt cells, 8 apart). In the second they keep their size on two rows of three, an item step apart.', compact: 'Six digits are ' + sixK + 'pt across at compact density. Narrowing fits them in ' + col + ' with each box ' + kBox + 'pt wide and 8 apart, which is the sizing contract’s minimum of 268. Nothing is open at this density; two rows are drawn only to compare with the comfortable board.' },
      wBy: { comfortable: Array.of(six, col, col), compact: Array.of(sixK, col, col) }, capBy: { comfortable: Array.of('as the board draws a digit', 'boxes shrink, compact rim and gap', 'two rows of three'), compact: Array.of('as the board draws a digit', 'boxes shrink', 'two rows of three, to compare') },
      draw: (g, p, m, x, y, w, i, f) => rPin(g, p, m, x, y, w, f, 6, i === 0 ? 'narrow' : i === 1 ? 'tight' : 'rows') },
  );
}
function morePage(page) { rowsBoard(page, 'More arrangements', 'A proposal; nothing here is rolled out. Wrap, collapse and scroll are drawn here as the sizing proposal drew them. That proposal was approved and retired on 22 December 2026 and its drawings never reached the baseline’s boards, so no board shows these rules today. The one change from it: chips sit an item step apart, where it drew 12. The pin input is new: its boxes narrow to fit the column. At comfortable density six digits are drawn two ways for Meridian to choose.', moreRows(), 'more'); }

// ------------------------------------------------------------------ board: when text grows
// Text at k times its size: the same style, larger, in a line box as much taller. Layout for the board;
// a library takes the person's text size from the system.
function grown(t, k) { const fr = t.frame; if (t.style.lineHeight) t.style.lineHeight = t.style.lineHeight * k; t.style.fontSize = t.style.fontSize * k; t.frame = new Rectangle(fr.x, fr.y, fr.width, fr.height * k); return t; }
function grownButton(g, p, m, v, x, y, w, label, k, name) {
  const H = BH() + 21 * (k - 1), b = button(g, p, m, v, 'default', x, y, label, null, { w, h: H, name, padX: SPF().textEdge }), lab = b.group.layers.find((l) => l.type === 'Text');
  if (lab && k !== 1) { const fr = lab.frame, nw = fr.width * k + 8; if (lab.style.lineHeight) lab.style.lineHeight = lab.style.lineHeight * k; lab.style.fontSize = lab.style.fontSize * k; lab.style.alignment = 'center'; lab.fixedWidth = true; lab.frame = new Rectangle(fr.x - (nw - fr.width) / 2, fr.y - fr.height * (k - 1) / 2, nw, fr.height * k); }
  return H;
}
// k is how much the text has grown; fk is how much the floors and steps have grown with it (S-11 says k,
// the proposal says 1).
function rHeaderGrown(g, p, m, x, y, w, k, fk, f) {
  const R = REL(), G = R.group[0] * fk, I = R.item[0] * fk, B = R.bound[0] * fk;
  grown(text(g, 'Orders', TYm(m) + 'heading', new Rectangle(x, y, w, 30), { name: 'View title', color: inkR(p, m) }), k);
  grown(cpt(g, '128 this week', m, x, y + 30 * k + B, w, { name: 'View note', color: mutR(p, m) }), k);
  const th = 30 * k + B + 18 * k, ay = y + th + G; if (f) measureV(f, p, m, x + w + 18, y + th, G, 'group ' + G);
  if (k === 1) { const wide = (v, t) => { const b = button(g, p, m, v, 'default', 0, y, t, null, { h: BH(), padX: SPF().textEdge }), bw = b.w; b.group.remove(); return bw; }, w1 = wide('primary', 'New order');
    grownButton(g, p, m, 'primary', x, ay, null, 'New order', 1, 'Primary'); grownButton(g, p, m, 'neutral', x + w1 + I, ay, null, 'Export', 1, 'Secondary'); return th + G + BH(); }
  const H = grownButton(g, p, m, 'primary', x, ay, w, 'New order', k, 'Primary'); grownButton(g, p, m, 'neutral', x, ay + H + I, w, 'Export', k, 'Secondary');
  if (f) measureV(f, p, m, x + w + 18, ay + H, I, 'item ' + I); return th + G + 2 * H + I;
}
function rTileGrown(g, p, m, x, y, w, k, fk, f) {
  const F = SPF(), N = F.nest * fk, T = F.textEdge * fk, B = REL().bound[1] * fk, inner = 2 * T - 8 * fk + 18 * k + B + 30 * k, h = inner + 2 * N;
  resinPanel(g, p, m, x, y, w, h, 'Tile / Resin', FR()); hazePlate(g, p, m, 'Haze', x + N, y + N, w - 2 * N, inner, 'Tile / Haze', IR());
  grown(cpt(g, 'Revenue', m, x + N + T, y + N + T - 4 * fk, w - 2 * N - 2 * T, { name: 'Tile title', color: mutR(p, m), weight: 650 }), k);
  grown(text(g, '£48.2k', TYm(m) + 'heading', new Rectangle(x + N + T, y + N + T - 4 * fk + 18 * k + B, w - 2 * N - 2 * T, 30), { name: 'Tile value', color: inkR(p, m) }), k);
  if (f) { measureV(f, p, m, x + w + 18, y + N + T - 4 * fk + 18 * k, B, 'bound ' + B); measureH(f, p, m, x + N, y + h + 14, T, 'text edge ' + T); }
  return h;
}
function grownPage(page) {
  const p = 'prism', CW = 380, TW = RS.column, X0 = 380, GAP = 150, K = 2, W = X0 + 3 * (CW + GAP) + 20;
  const kinds = Array.of(Array.of(1, 1, 'text at its own size'), Array.of(K, K, 'twice · the floors grow with the text, as S-11 rules today'), Array.of(K, 1, 'twice · proposed: the floors and the steps stay'));
  const scratch = new Group({ name: 'Measure', parent: page }); let h1 = 0, h2 = 0;
  DENSITIES.forEach((d) => { DENS = d; h1 = Math.max(h1, rHeaderGrown(new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, CW, K, K)); h2 = Math.max(h2, rTileGrown(new Group({ name: 'm', parent: scratch }), p, 'light', 0, 0, TW, K, K)); });
  DENS = 'comfortable'; scratch.remove();
  const Y1 = 200, Y2 = Y1 + h1 + 110, H = Y2 + h2 + 90;
  DENSITIES.forEach((d, di) => MODES.forEach((m, mi) => {
    DENS = d; const TY = TYm(m), ink = inkR(p, m), mu = mutR(p, m), f = frame(page, 'When text grows / ' + cap(d) + ' / ' + cap(m), mi * (W + 120), di * (H + 120), W, H);
    plasticGround(f, p, m, W, H);
    text(f, 'When text grows · ' + d, TY + 'heading', new Rectangle(32, 24, W - 64, 30), { name: 'Title', color: ink });
    text(f, 'A proposal; nothing here is rolled out. Text grows with the person’s setting: headings stop at twice their size and the rest grows as far as they set (ruled 23 December 2026). The spacing guide says the floors grow with enlarged text (S-11). S-11 rules the floors only; the steps are new in this proposal, so in the middle drawing they are drawn growing with the floors. The right-hand drawing keeps floors and steps as they are, and that is the proposal. Space is not text, and in the smallest column doubled spacing leaves the text too little room. It changes S-11, so it is Meridian’s to rule. In both, a component’s minimum is counted with its text, so it takes its narrower arrangement sooner and grows taller instead of being cut.', TY + 'caption', new Rectangle(32, 62, W - 64, 80), { name: 'Caption', color: ink });
    Array.of(Array.of('A view’s header', 'In ' + CW + 'pt. At its own size the actions sit side by side under the title. At twice the size they no longer fit side by side, so they stack, as they would in half the room. With the floors growing, the group step and the item step are drawn doubling with them; as proposed they stay.', Y1, (g, x, k, fk) => rHeaderGrown(g, p, m, x, Y1, CW, k, fk, f), CW),
      Array.of('A tile', 'In ' + TW + 'pt, the smallest column. The panel grows taller with its text. Under S-11 its text edge and its nest floor double' + (d === 'comfortable' ? ', and the figure no longer fits on one line.' : '; the figure still fits, with ' + (TW - 4 * SPF().nest - 4 * SPF().textEdge) + 'pt left for it.') + ' As proposed they stay.', Y2, (g, x, k, fk) => rTileGrown(g, p, m, x, Y2, TW, k, fk, f), TW)).forEach((r) => {
      text(f, r[0], TY + 'label', new Rectangle(32, r[2] + 4, X0 - 72, 21), { name: 'Component', color: ink, weight: 700 });
      text(f, r[1], TY + 'caption', new Rectangle(32, r[2] + 30, X0 - 72, 140), { name: 'Note', color: mu });
      kinds.forEach((kd, i) => { const x = X0 + i * (CW + GAP), g = new Group({ name: 'Comp / ' + r[0] + ' / ' + kd[0] + 'x / floors ' + kd[1] + 'x', parent: f });
        cpt(f, kd[2], m, x - 8, r[2] - 36, CW + 100, { name: 'Width', color: mu, weight: 600 });
        const h = r[3](g, x, kd[0], kd[1]); givenR(f, p, m, x, r[2], r[4], h); g.adjustToFit(); });
    });
  }));
  DENS = 'comfortable'; LOG.steps.push('grown');
}

// ------------------------------------------------------------------ the run
const RESPONSIVE_PAGES = Array.of('Spacing by relationship', 'Room', 'Arrangements', 'More arrangements', 'When text grows');
function onResponsive(context) {
  const HERE = String(context.scriptPath).split('/Responsiveness.sketchplugin/')[0];
  try {
    ROOT = HERE.split('/proposals/')[0];
    SEED = JSON.parse(read(ROOT + '/record/seed.json')); ICONSET = JSON.parse(read(ROOT + '/' + SEED.icon.set)); RS = JSON.parse(read(HERE + '/spacing.json'));
    RETIRED.on = true; LOG.doc = 'Responsiveness'; LOG.core = SEED.core; LOG.at = String(new Date());
    framework('CoreText'); LOG.font = String(CTFontManagerRegisterFontsForURL(NSURL.fileURLWithPath(FONT_FILE), 1, null));
    GRAIN = NSImage.alloc().initWithContentsOfFile(ROOT + '/assets/grain.png');
    const OUT = HERE + '/Responsiveness.sketch';
    Document.getDocuments().forEach((d) => { if (d.path && decodeURIComponent(String(d.path)).replace('file://', '') === OUT) d.close(); });
    Document.getDocuments().forEach((d) => { if (!d.path && d.pages.length && RESPONSIVE_PAGES.indexOf(String(d.pages[0].name)) !== -1) d.close(); });
    const keep = SEED.palettes; SEED.palettes = { prism: keep.prism };
    const T0 = Date.now(), doc = new Document(); buildSwatches(doc); buildTextStyles(doc); buildLayerStyles(doc); LOG.steps.push('styles');
    const draws = Array.of(relationPage, roomPage, arrangePage, morePage, grownPage);
    RESPONSIVE_PAGES.forEach((name, i) => { const page = i ? new sketch.Page({ parent: doc }) : doc.selectedPage; page.name = name; draws[i](page); LOG.steps.push(name + ' ' + Math.round((Date.now() - T0) / 1000) + 's'); });
    doc.save(OUT, {}, (err) => { LOG.saved = err ? String(err) : OUT; LOG.ok = !err; write(HERE + '/build-log.json', JSON.stringify(LOG, null, 1)); doc.close(); });
  } catch (e) { LOG.error = String(e) + ' ' + (e.stack || ''); }
  write(HERE + '/build-log.json', JSON.stringify(LOG, null, 1));
}
