// Prismata icons (IC-1, ruled 19 December 2026): the one source for every drawing.
// `node render.mjs` writes them into the record, baseline/record/icons.json.
//
// Construction (all numbers on the 24pt grid; a component's icon box is the grid scaled):
//   stroke 2, round caps, round joins, drawn on its centreline (R-65: 2pt at every size)
//   the live area is the whole box: no stroke's outer edge leaves 0..24
//   keylines: circle r11 (outer 0..24); square 2..22 r4; portrait 4..20 x 1..23; landscape 1..23 x 4..20
//   open strokes (plus, close, arrows, chevrons) span 22 of the 24
//   corner radius 4 on bodies 12 wide or more, 2 on smaller parts
//   a dot is a filled circle of diameter 3 (1.5 strokes): info, alert, more, grip, keyholes
//   clear space between two strokes that do not join: at least 2 (centrelines 4 apart)
//   filled shapes only where the baseline already fills (play, pause, stop, the eye's pupil,
//   the checked star and heart, the contrast half)
// Reach (IC-2.1 A): eye, eye-off, copy, calendar and search keep R-65's size. Each is drawn on
// the construction, then enlarged about the centre (12, 12) by `reach`, so it passes its box as
// R-65 built it. The factor is today's inked extent over the drawing's, strokes excluded:
// (today - 2) / (drawn - 2) on the larger side, from measure-today.mjs on 18 December 2026.
// The record holds the enlarged coordinates; the stroke stays 2.
// The small drawing (s) is the same grid at a 3-unit stroke: drawn for a 16pt box, where
// a 2pt stroke is 3 grid units. Only icons whose detail closes up at 16 get one.

const P = (d) => `<path d="${d}"/>`;
const C = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const R = (x, y, w, h, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const D = (cx, cy, r = 1.5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;
const F = (inner) => inner.replace(/\/>$/, ' fill="currentColor"/>'); // filled and stroked
const G = (t, inner) => `<g transform="${t}">${inner}</g>`;
const r2 = (n) => Math.round(n * 100) / 100;
// An arc of a circle (angles in degrees, y down) with the parts too near a line left out:
// keep(x, y) says which points stay. Used where a slash crosses a drawing, so the two never touch.
function arcKeep(cx, cy, r, a0, a1, keep) {
  const runs = []; let cur = null;
  for (let a = a0; a <= a1 + 1e-9; a += 0.25) {
    const t = a * Math.PI / 180, x = cx + r * Math.cos(t), y = cy + r * Math.sin(t);
    if (keep(x, y)) { if (!cur) runs.push(cur = [a, a]); else cur[1] = a; } else cur = null;
  }
  return runs.map(([b0, b1]) => { const p = (a) => { const t = a * Math.PI / 180; return r2(cx + r * Math.cos(t)) + ' ' + r2(cy + r * Math.sin(t)); }; return 'M' + p(b0) + 'A' + r + ' ' + r + ' 0 ' + (b1 - b0 > 180 ? 1 : 0) + ' 1 ' + p(b1); }).join('');
}
const offSlash = (x, y) => Math.abs(x - y) / Math.SQRT2 >= 4;
const offRise = (x, y) => Math.abs(x + y - 24) / Math.SQRT2 >= 4; // clear of a slash rising left to right

function star(cx, cy, R0, r0) {
  const pts = [];
  for (let k = 0; k < 10; k++) { const a = (-90 + k * 36) * Math.PI / 180, rr = k % 2 ? r0 : R0; pts.push(r2(cx + rr * Math.cos(a)) + ' ' + r2(cy + rr * Math.sin(a))); }
  return 'M' + pts.join('L') + 'Z';
}
// A triangle with its corners eased by quadratic curves cut d along each edge.
function softTriangle(A, B, Cc, d) {
  const v = [A, B, Cc], seg = [];
  const along = (p, q, t) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); return [p[0] + dx / L * t, p[1] + dy / L * t]; };
  for (let i = 0; i < 3; i++) { const p = v[i], prev = v[(i + 2) % 3], next = v[(i + 1) % 3]; seg.push([along(p, prev, d), p, along(p, next, d)]); }
  const f = (q) => r2(q[0]) + ' ' + r2(q[1]);
  return 'M' + f(seg[0][0]) + 'Q' + f(seg[0][1]) + ' ' + f(seg[0][2]) + 'L' + f(seg[1][0]) + 'Q' + f(seg[1][1]) + ' ' + f(seg[1][2]) + 'L' + f(seg[2][0]) + 'Q' + f(seg[2][1]) + ' ' + f(seg[2][2]) + 'Z';
}
// The chain's two links: stadiums open toward each other, drawn level, then turned 45 degrees.
const LINKS = 'M10 8H6a4 4 0 0 0 0 8h4M14 8h4a4 4 0 0 1 0 8h-4';
const TRI = softTriangle([12, 1], [23, 21.5], [1, 21.5], 2);
const EYE = 'M1.5 12c2.6-5 6.4-7.5 10.5-7.5S19.9 7 22.5 12c-2.6 5-6.4 7.5-10.5 7.5S4.1 17 1.5 12Z';
const FILE = 'M14 2H7.5A3.5 3.5 0 0 0 4 5.5v13A3.5 3.5 0 0 0 7.5 22h9a3.5 3.5 0 0 0 3.5-3.5V8Z';
const FOLD = 'M14 2v6h6';
const AXES = 'M2 2v16a4 4 0 0 0 4 4h16';
const SPEAKER = 'M2.5 9.5v5A1.5 1.5 0 0 0 4 16h2.6l4.7 4.2a1 1 0 0 0 1.7-.8V4.6a1 1 0 0 0-1.7-.8L6.6 8H4a1.5 1.5 0 0 0-1.5 1.5Z';

// group: where it sits in the sheet. cites: the catalogue components, baseline boards or
// vocabularies that need it. was: 'original' (one of the nine), 'glyph' (one of the baseline's
// eighteen), 'ad hoc' (drawn by the builder outside GLYPH), 'placeholder' (a ring, square,
// copy or bars standing in for it on a board), or absent (new).
export const ICONS = [
  // ---- Signals
  { id: 'check', group: 'Signals', was: 'glyph', cites: ['copy-button', 'menu', 'select', 'stepper', 'toast (success)'], d: P('M3 12.5 9 18.5 21 5.5') },
  { id: 'close', group: 'Signals', was: 'glyph', cites: ['close-button', 'dialog', 'chip', 'tags-input', 'toast (danger)'], d: P('M5 5l14 14M19 5 5 19') },
  { id: 'plus', group: 'Signals', was: 'glyph', cites: ['icon-button', 'floating-action', 'number-input', 'quantity-stepper'], d: P('M12 2v20M2 12h20') },
  { id: 'minus', group: 'Signals', was: 'glyph', cites: ['number-input', 'quantity-stepper', 'floating-window'], d: P('M2 12h20') },
  { id: 'alert', group: 'Signals', was: 'glyph', cites: ['toast (attention)', 'copy-button (error)', 'symbol well'], d: P('M12 2.5v12') + D(12, 20.5) },
  { id: 'info', group: 'Signals', was: 'glyph', cites: ['toast (info)', 'popover trigger', 'symbol well'], d: D(12, 3.5) + P('M12 9.5v12') },
  { id: 'check-circle', group: 'Signals', cites: ['result', 'alert', 'banner', 'notification'], d: C(12, 12, 11) + P('M7 12.5l3.5 3.5L17 9') },
  { id: 'close-circle', group: 'Signals', cites: ['result (error)', 'alert', 'error-screen'], d: C(12, 12, 11) + P('M8 8l8 8M16 8l-8 8') },
  { id: 'info-circle', group: 'Signals', cites: ['alert', 'banner', 'tooltip', 'tour'], d: C(12, 12, 11) + D(12, 7) + P('M12 11v6.5') },
  { id: 'attention', group: 'Signals', was: 'original', cites: ['alert', 'banner', 'stock-indicator'], d: P(TRI) + P('M12 9.5v4.5') + D(12, 17.5), s: P(softTriangle([12, 1.5], [23, 21.5], [1, 21.5], 2.5)) + P('M12 10.5v3') + D(12, 17.5, 1.75) },
  { id: 'help', group: 'Signals', cites: ['popconfirm', 'tour', 'form-field'], d: C(12, 12, 11) + P('M8.75 9a3.25 3.25 0 1 1 4.6 2.95c-.85.4-1.35 1.05-1.35 1.95v.35') + D(12, 17.75) },

  // ---- Direction
  { id: 'chevron', group: 'Direction', was: 'glyph', cites: ['select', 'accordion', 'split-button', 'navigation-menu'], d: P('M2 7l10 10 10-10') },
  { id: 'chevron-up', group: 'Direction', cites: ['accordion (open)', 'number-input', 'sort'], d: P('M2 17l10-10 10 10') },
  { id: 'chevron-left', group: 'Direction', was: 'glyph', cites: ['pagination', 'carousel', 'date-picker', 'breadcrumbs (rtl)'], d: P('M17 2 7 12l10 10') },
  { id: 'chevron-right', group: 'Direction', was: 'glyph', cites: ['breadcrumbs', 'submenu', 'tree-view', 'transfer'], d: P('M7 2l10 10L7 22') },
  { id: 'chevrons-left', group: 'Direction', cites: ['pagination (first)', 'date-picker (year)'], d: P('M12 4l-8 8 8 8M20 4l-8 8 8 8') },
  { id: 'chevrons-right', group: 'Direction', cites: ['pagination (last)', 'date-picker (year)'], d: P('M12 4l8 8-8 8M4 4l8 8-8 8') },
  { id: 'arrow-left', group: 'Direction', cites: ['page-header (back)', 'view-stack', 'tour'], d: P('M22 12H2M11 3l-9 9 9 9') },
  { id: 'arrow-right', group: 'Direction', cites: ['onboarding-block', 'tour', 'transfer'], d: P('M2 12h20M13 3l9 9-9 9') },
  { id: 'arrow-up', group: 'Direction', cites: ['table (sorted)', 'delta-badge', 'affix'], d: P('M12 22V2M3 11l9-9 9 9') },
  { id: 'arrow-down', group: 'Direction', cites: ['table (sorted)', 'delta-badge'], d: P('M12 2v20M3 13l9 9 9-9') },
  { id: 'external', group: 'Direction', was: 'ad hoc', cites: ['anchor (external)', 'nav-link'], d: P('M4 20 20 4M8 4h12v12') },
  { id: 'sort', group: 'Direction', cites: ['data-table', 'sort-select', 'resizable-table'], d: P('M7 21V3M2 8l5-5 5 5M17 3v18M12 16l5 5 5-5') },
  { id: 'trend-up', group: 'Direction', cites: ['trend-indicator', 'stat-card', 'kpi-tile'], d: P('M2 18l7-7 4 4 9-9M15 6h7v7') },
  { id: 'trend-down', group: 'Direction', cites: ['trend-indicator', 'stat-card', 'kpi-tile'], d: P('M2 6l7 7 4-4 9 9M15 18h7v-7') },
  { id: 'undo', group: 'Direction', cites: ['rich-text-surface', 'editor-block', 'toast (undo)'], d: P('M7 3 2 8l5 5M2 8h13a6.5 6.5 0 0 1 0 13H9') },
  { id: 'redo', group: 'Direction', cites: ['rich-text-surface', 'editor-block'], d: P('M17 3l5 5-5 5M22 8H9a6.5 6.5 0 0 0 0 13h6') },
  { id: 'refresh', group: 'Direction', was: 'ad hoc', cites: ['video-player (replay)', 'error-screen', 'data-view'], d: P('M3.14 13.56A9 9 0 1 0 5.64 5.64L3 8.3') + P('M3 3v5.3h5.3') },

  // ---- Actions
  { id: 'copy', reach: 1.296, group: 'Actions', was: 'glyph', cites: ['copy-button', 'code-block', 'code'], d: P('M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2') + R(8, 8, 14, 14, 3), s: P('M3.5 15A1.5 1.5 0 0 1 2 13.5v-10A1.5 1.5 0 0 1 3.5 2h10A1.5 1.5 0 0 1 15 3.5') + R(9, 9, 13, 13, 3) },
  { id: 'edit', group: 'Actions', cites: ['profile-block', 'action-bar', 'speed-dial', 'crud-form-block'], d: P('M15.5 3.5a2.5 2.5 0 0 1 3.54 0l1.46 1.46a2.5 2.5 0 0 1 0 3.54L8.5 20.5l-6 1 1-6Z') + P('M13 6l5 5') },
  { id: 'trash', group: 'Actions', cites: ['action-bar', 'cart-item', 'crud-form-block', 'upload'], d: P('M2 6h20M8.5 6V4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M4.5 6l1.2 14.2A2 2 0 0 0 7.7 22h8.6a2 2 0 0 0 2-1.8L19.5 6M10 11v6M14 11v6'), s: P('M2 6h20M8.5 6V4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M4.5 6l1.2 14.2A2 2 0 0 0 7.7 22h8.6a2 2 0 0 0 2-1.8L19.5 6') },
  { id: 'download', group: 'Actions', cites: ['chart-surface', 'lightbox', 'data-table-block'], d: P('M12 2v14M6 10l6 6 6-6M3 21.5h18') },
  { id: 'upload', group: 'Actions', was: 'glyph', cites: ['file-input', 'dropzone', 'upload-zone'], d: P('M12 17V3M6 9l6-6 6 6M3 21.5h18') },
  { id: 'share', group: 'Actions', cites: ['action-bar', 'speed-dial', 'product-detail-block'], d: P('M12 15V2M7 7l5-5 5 5M8 11H6.5A2.5 2.5 0 0 0 4 13.5v6A2.5 2.5 0 0 0 6.5 22h11a2.5 2.5 0 0 0 2.5-2.5v-6a2.5 2.5 0 0 0-2.5-2.5H16') },
  { id: 'filter', group: 'Actions', cites: ['filter-panel', 'data-table', 'search-block'], d: P('M2.5 3h19l-7.5 9v8.5l-4 2V12Z') },
  { id: 'link', group: 'Actions', cites: ['rich-text-surface', 'anchor', 'copy link'], d: G('rotate(-45 12 12)', P(LINKS) + P('M8.5 12h7')) },
  { id: 'unlink', group: 'Actions', cites: ['rich-text-surface'], d: G('rotate(-45 12 12)', P(LINKS) + P('M12 2v2.5M12 19.5V22')) },
  { id: 'more', group: 'Actions', cites: ['action-bar', 'menubar', 'breadcrumbs (collapsed)', 'card'], d: D(4, 12) + D(12, 12) + D(20, 12) },
  { id: 'more-vertical', group: 'Actions', cites: ['table row', 'list', 'card'], d: D(12, 4) + D(12, 12) + D(12, 20) },
  { id: 'grip', group: 'Actions', was: 'ad hoc', cites: ['drag-handle', 'transfer', 'resizable'], d: D(9, 5) + D(15, 5) + D(9, 12) + D(15, 12) + D(9, 19) + D(15, 19) },
  { id: 'search', reach: 1.142, group: 'Actions', was: 'glyph', cites: ['search-input', 'command-palette', 'search-block', 'app-bar'], d: C(10, 10, 8) + P('M15.7 15.7 22 22') },
  { id: 'zoom-in', group: 'Actions', cites: ['lightbox', 'image', 'geo-map'], d: C(10, 10, 8) + P('M15.7 15.7 22 22M10 6.5v7M6.5 10h7') },
  { id: 'zoom-out', group: 'Actions', cites: ['lightbox', 'image', 'geo-map'], d: C(10, 10, 8) + P('M15.7 15.7 22 22M6.5 10h7') },

  // ---- Seeing and access
  { id: 'eye', reach: 1.371, group: 'Seeing and access', was: 'glyph', cites: ['password-input'], d: P(EYE) + D(12, 12, 3.5) },
  { id: 'eye-off', reach: 1.373, group: 'Seeing and access', was: 'glyph', cites: ['password-input (revealed)'], d: P(arcKeep(12, 15.6, 11.1, -161, -19, offRise) + arcKeep(12, 8.4, 11.1, 19, 161, offRise) + arcKeep(12, 12, 3.5, 0, 360, offRise)) + P('M3.5 20.5l17-17') },
  { id: 'eye-closed', group: 'Seeing and access', cites: ['drawn for IC-1.10 B; kept in the set by IC-1.3 A, in place of Lucide\'s eye-closed'], d: P('M1.5 9.5c2.6 4 6.4 6 10.5 6s7.9-2 10.5-6M4.5 13l-2 3M9 15l-1 3.5M15 15l1 3.5M19.5 13l2 3') },
  { id: 'lock', group: 'Seeing and access', cites: ['permission-screen', 'auth-block', 'checkout-block'], d: R(3, 10, 18, 12, 4) + P('M7 10V7a5 5 0 0 1 10 0v3') + D(12, 16) },
  { id: 'unlock', group: 'Seeing and access', cites: ['auth-block', 'settings-block'], d: R(3, 10, 18, 12, 4) + P('M7 10V7a5 5 0 0 1 9.6-1.95') + D(12, 16) },

  // ---- Places and things
  { id: 'home', group: 'Places and things', was: 'placeholder', cites: ['nav-rail', 'bottom-navigation', 'app-shell', 'breadcrumbs'], d: P('M2.5 10.3a2 2 0 0 1 .7-1.5l7.5-6.2a2 2 0 0 1 2.6 0l7.5 6.2a2 2 0 0 1 .7 1.5V19a3 3 0 0 1-3 3H5.5a3 3 0 0 1-3-3Z') + P('M9 22v-5.5a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5V22') },
  { id: 'dashboard', group: 'Places and things', was: 'placeholder', cites: ['nav-rail (Overview)', 'dashboard-shell', 'dock'], d: R(2, 2, 8, 11, 2) + R(14, 2, 8, 5, 2) + R(14, 11, 8, 11, 2) + R(2, 17, 8, 5, 2) },
  { id: 'folder', group: 'Places and things', was: 'placeholder', cites: ['nav-rail (Projects)', 'tree-view', 'file-input'], d: P('M2 6.5a3 3 0 0 1 3-3h4.1a2 2 0 0 1 1.6.8l1.8 2.2H19a3 3 0 0 1 3 3v8.5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z') },
  { id: 'file', group: 'Places and things', was: 'placeholder', cites: ['nav-rail (Files)', 'tree-view', 'upload', 'dropzone'], d: P(FILE) + P(FOLD) },
  { id: 'document', group: 'Places and things', was: 'original', cites: ['nav-rail (Reports)', 'prose', 'editor-block'], d: P(FILE) + P(FOLD) + P('M8.5 13h7M8.5 17.5h4.5'), s: P(FILE) + P(FOLD) + P('M8.5 15h7') },
  { id: 'settings', group: 'Places and things', was: 'placeholder', cites: ['nav-rail (Settings)', 'video-player', 'settings-block', 'dock'], d: P('M2 5h20M2 12h20M2 19h20') + D(16, 5, 3) + D(8, 12, 3) + D(13.5, 19, 3) },
  { id: 'user', group: 'Places and things', cites: ['avatar (fallback)', 'profile-block', 'auth-block', 'bottom-navigation'], d: C(12, 6, 4) + P('M3.5 22.5a8.5 8.5 0 0 1 17 0') },
  { id: 'users', group: 'Places and things', was: 'placeholder', cites: ['nav (Team)', 'avatar-group', 'organization-chart'], d: C(9, 6.5, 3.5) + P('M1.5 21.5a7.5 7.5 0 0 1 15 0') + P('M16 3a3.5 3.5 0 0 1 0 7M19 13.9a7.5 7.5 0 0 1 3.5 7.6') },
  { id: 'bell', group: 'Places and things', cites: ['notification-centre', 'app-bar', 'bottom-navigation'], d: P('M6 8.5a6 6 0 0 1 12 0c0 5.5 2.2 7.5 3 8.5H3c.8-1 3-3 3-8.5Z') + P('M10 21.5h4') },
  { id: 'mail', group: 'Places and things', cites: ['auth-block', 'notification', 'address-form'], d: R(1, 4, 22, 16, 4) + P('M2.17 5.17l8.53 7.43a2 2 0 0 0 2.6 0l8.53-7.43') },
  { id: 'calendar', reach: 1.224, group: 'Places and things', was: 'glyph', cites: ['date-input', 'date-picker', 'calendar'], d: R(2, 4, 20, 18, 4) + P('M2 10h20M8 2v4M16 2v4'), s: R(2, 4, 20, 18, 4) + P('M2 11h20M8 1.5v4M16 1.5v4') },
  { id: 'clock', group: 'Places and things', cites: ['time-input', 'delivery-estimate', 'recently-viewed', 'activity-feed'], d: C(12, 12, 11) + P('M12 6.5V12l3.5 2.5') },
  { id: 'workspace', group: 'Places and things', was: 'original', cites: ['app-shell', 'data-view (grid)', 'image-list'], d: R(2, 2, 8, 8, 2) + R(14, 2, 8, 8, 2) + R(2, 14, 8, 8, 2) + R(14, 14, 8, 8, 2) },
  { id: 'layers', group: 'Places and things', was: 'original', cites: ['geo-map', 'editor-block', 'overlays'], d: P('M12 2l10 5-10 5L2 7Z') + P('M2 12l10 5 10-5M2 17l10 5 10-5') },
  { id: 'library', group: 'Places and things', was: 'original', cites: ['playlist-block', 'nav'], d: R(1.5, 3, 5, 18, 1.5) + R(10.5, 3, 5, 18, 1.5) + P('M19.5 3.5 22.5 20.5') },
  { id: 'directions', group: 'Places and things', was: 'original', cites: ['geo-map', 'delivery-estimate'], d: P('M10.6 1.9a2 2 0 0 1 2.8 0l8.7 8.7a2 2 0 0 1 0 2.8l-8.7 8.7a2 2 0 0 1-2.8 0l-8.7-8.7a2 2 0 0 1 0-2.8Z') + P('M9 14v-1a2 2 0 0 1 2-2h4.5M12.5 8.5 15 11l-2.5 2.5') },
  { id: 'conversation', group: 'Places and things', was: 'original', cites: ['authored-bubble', 'activity-feed', 'review'], d: P('M5 2.5h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-6l-5 4v-4H5a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3Z') + P('M7 8h10M7 12h6') },
  { id: 'image', group: 'Places and things', cites: ['image (fallback)', 'image-list', 'gallery', 'editor-block'], d: R(1, 3, 22, 18, 4) + C(16.5, 9, 2) + P('M1 18l7-7 6 6M12.5 15.5l1-1L23 17') },
  { id: 'inbox', group: 'Places and things', cites: ['empty-state', 'empty-screen', 'notification-centre'], d: P('M2 13.5 5 4.6A2 2 0 0 1 6.9 3.2h10.2a2 2 0 0 1 1.9 1.4l3 8.9V19a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z') + P('M2 13.5h5.5L9 16.5h6l1.5-3H22') },
  { id: 'offline', group: 'Places and things', cites: ['offline-screen', 'status-bar'], d: P(arcKeep(12, 19.5, 5, -135, -45, offSlash) + arcKeep(12, 19.5, 10, -135, -45, offSlash) + arcKeep(12, 19.5, 15, -135, -45, offSlash)) + D(12, 19.5) + P('M2.5 2.5l19 19') },
  { id: 'terminal', group: 'Places and things', cites: ['terminal', 'code-block'], d: R(1, 3, 22, 18, 4) + P('M6 9l3.5 3L6 15M13 15h5') },

  // ---- Inputs and choices
  { id: 'star', group: 'Inputs and choices', was: 'ad hoc', cites: ['rating', 'review', 'rating-summary'], d: P(star(12, 13, 11, 5.4)) },
  { id: 'star-filled', group: 'Inputs and choices', was: 'ad hoc', cites: ['rating (chosen)', 'review'], d: F(P(star(12, 13, 11, 5.4))) },
  { id: 'heart', group: 'Inputs and choices', was: 'ad hoc', cites: ['wishlist-button', 'product-card'], d: P('M12 6.6C10.9 4.4 9 3 6.8 3A4.8 4.8 0 0 0 2 7.8c0 6 6.5 10.6 10 13.2 3.5-2.6 10-7.2 10-13.2A4.8 4.8 0 0 0 17.2 3C15 3 13.1 4.4 12 6.6Z') },
  { id: 'heart-filled', group: 'Inputs and choices', was: 'ad hoc', cites: ['wishlist-button (saved)'], d: F(P('M12 6.6C10.9 4.4 9 3 6.8 3A4.8 4.8 0 0 0 2 7.8c0 6 6.5 10.6 10 13.2 3.5-2.6 10-7.2 10-13.2A4.8 4.8 0 0 0 17.2 3C15 3 13.1 4.4 12 6.6Z')) },
  { id: 'colour', group: 'Inputs and choices', cites: ['color-input', 'color-swatch-picker', 'theme-provider'], d: P('M12 2s7.5 7.8 7.5 13a7.5 7.5 0 0 1-15 0C4.5 9.8 12 2 12 2Z') },
  { id: 'at', group: 'Inputs and choices', cites: ['mentions', 'auth-block (email)'], d: C(12, 12, 4) + P('M16 8v5.5a3 3 0 0 0 6 0V12a10 10 0 1 0-5 8.66') },
  { id: 'attach', group: 'Inputs and choices', cites: ['file-input', 'editor-block', 'authored-bubble'], d: G('rotate(45 12 12)', P('M18 9v5a6 6 0 0 1-12 0V8a4 4 0 0 1 8 0v6')) },
  { id: 'tag', group: 'Inputs and choices', cites: ['tags-input', 'token-field', 'price', 'coupon-input'], d: P('M2 4v6.2a2 2 0 0 0 .6 1.4l9.8 9.8a2 2 0 0 0 2.8 0l6.2-6.2a2 2 0 0 0 0-2.8L11.6 2.6A2 2 0 0 0 10.2 2H4a2 2 0 0 0-2 2Z') + D(7, 7) },
  { id: 'code', group: 'Inputs and choices', cites: ['code', 'json-input', 'rich-text-surface'], d: P('M8 5l-6.5 7L8 19M16 5l6.5 7-6.5 7') },
  { id: 'sun', group: 'Inputs and choices', cites: ['theme-provider (light)', 'settings-block'], d: C(12, 12, 4.5) + P('M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6 6 6M18 18l1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4') },
  { id: 'moon', tight: 'the crescent narrows to its tips', group: 'Inputs and choices', cites: ['theme-provider (dark)', 'settings-block'], d: P('M21 14.2A9.5 9.5 0 1 1 9.8 3a7.5 7.5 0 0 0 11.2 11.2Z') },
  { id: 'contrast', group: 'Inputs and choices', cites: ['theme-provider (system)', 'reduced-effects'], d: C(12, 12, 11) + F(P('M12 1a11 11 0 0 1 0 22Z')) },

  // ---- Media
  { id: 'play', group: 'Media', was: 'ad hoc', cites: ['video-player', 'audio-player', 'media-controls', 'player-shell'], d: F(P('M6 4.2v15.6a1.6 1.6 0 0 0 2.45 1.35l12.4-7.8a1.6 1.6 0 0 0 0-2.7L8.45 2.85A1.6 1.6 0 0 0 6 4.2Z')) },
  { id: 'pause', group: 'Media', was: 'ad hoc', cites: ['video-player', 'audio-player', 'media-controls'], d: F(R(5, 3, 4, 18, 2)) + F(R(15, 3, 4, 18, 2)) },
  { id: 'stop', group: 'Media', cites: ['media-controls', 'audio-player (recording)'], d: F(R(4, 4, 16, 16, 3)) },
  { id: 'skip-back', group: 'Media', cites: ['media-controls', 'playlist-block'], d: P('M3.5 4v16') + F(P('M20 5.2v13.6a1.2 1.2 0 0 1-1.9 1L8.6 12.98a1.2 1.2 0 0 1 0-1.96L18.1 4.2a1.2 1.2 0 0 1 1.9 1Z')) },
  { id: 'skip-forward', group: 'Media', cites: ['media-controls', 'playlist-block'], d: P('M20.5 4v16') + F(P('M4 5.2v13.6a1.2 1.2 0 0 0 1.9 1l9.5-6.82a1.2 1.2 0 0 0 0-1.96L5.9 4.2A1.2 1.2 0 0 0 4 5.2Z')) },
  { id: 'volume', group: 'Media', cites: ['video-player', 'audio-player'], d: P(SPEAKER) + P('M17 8.8a4.6 4.6 0 0 1 0 6.4M20 5.5a9 9 0 0 1 0 13') },
  { id: 'volume-off', group: 'Media', cites: ['video-player (muted)', 'audio-player (muted)'], d: P(SPEAKER) + P('M17 8.5l5 7M22 8.5l-5 7') },
  { id: 'captions', group: 'Media', cites: ['video-player'], d: R(1, 4, 22, 16, 4) + P('M10 10a2.5 2.5 0 1 0 0 4M18 10a2.5 2.5 0 1 0 0 4') },
  { id: 'fullscreen', group: 'Media', cites: ['video-player', 'lightbox', 'chart-surface', 'floating-window'], d: P('M2 8V5a3 3 0 0 1 3-3h3M16 2h3a3 3 0 0 1 3 3v3M22 16v3a3 3 0 0 1-3 3h-3M8 22H5a3 3 0 0 1-3-3v-3') },
  { id: 'fullscreen-exit', group: 'Media', cites: ['video-player', 'lightbox', 'focus-mode'], d: P('M8 2v3a3 3 0 0 1-3 3H2M22 8h-3a3 3 0 0 1-3-3V2M16 22v-3a3 3 0 0 1 3-3h3M2 16h3a3 3 0 0 1 3 3v3') },
  { id: 'picture-in-picture', group: 'Media', cites: ['video-player'], d: R(1, 3, 22, 18, 4) + F(R(12, 11.5, 6, 5, 1.5)) },

  // ---- Commerce
  { id: 'cart', tight: 'the basket meets the handle part-way along it', group: 'Commerce', cites: ['cart-drawer', 'product-card', 'storefront-block', 'app-bar'], d: P('M1 2h2.5L6 13.7a2 2 0 0 0 2 1.6h10.2a2 2 0 0 0 1.9-1.4L22.5 6H4.4') + D(9, 20.5, 1.75) + D(18, 20.5, 1.75) },
  { id: 'bag', group: 'Commerce', cites: ['checkout-block', 'storefront-block'], d: P('M4.6 7h14.8l1.4 12.5a2.2 2.2 0 0 1-2.2 2.5H5.4a2.2 2.2 0 0 1-2.2-2.5Z') + P('M8.5 10.5V6a3.5 3.5 0 0 1 7 0v4.5') },
  { id: 'percent', group: 'Commerce', cites: ['discount-badge', 'coupon-input', 'pricing-block'], d: P('M19 5 5 19') + C(6.5, 6.5, 2.5) + C(17.5, 17.5, 2.5) },
  { id: 'truck', group: 'Commerce', cites: ['shipping-selector', 'delivery-estimate', 'order-summary'], d: P('M4 17H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11M9 17h6M14 8.5h4.2a2 2 0 0 1 1.6.8l2 2.7a2 2 0 0 1 .4 1.2V15a2 2 0 0 1-2 2H20') + C(6.5, 17, 2.5) + C(17.5, 17, 2.5) },
  { id: 'card', group: 'Commerce', cites: ['payment-method', 'checkout-block'], d: R(1, 4, 22, 16, 4) + P('M1 9.5h22M5.5 15h4') },
  { id: 'package', group: 'Commerce', cites: ['order-summary', 'stock-indicator', 'delivery-estimate'], d: P('M12 2l9.5 5v10L12 22l-9.5-5V7Z') + P('M2.5 7 12 12l9.5-5M12 12v10M7.25 4.5l9.5 5') },

  // ---- Charts and views
  { id: 'chart-bar', group: 'Charts and views', was: 'placeholder', cites: ['nav-rail (Reports)', 'bar-chart', 'analytics-panel'], d: P(AXES) + P('M8 16v-4M13 16V6M18 16v-7') },
  { id: 'chart-line', group: 'Charts and views', cites: ['line-chart', 'analytics-panel'], d: P(AXES) + P('M7 14l4-4 3 3 6-6') },
  { id: 'chart-pie', group: 'Charts and views', cites: ['pie-chart', 'donut-chart', 'analytics-panel'], d: C(12, 12, 11) + P('M12 1v11l7.8 7.8') },
  { id: 'list', group: 'Charts and views', cites: ['data-view (list)', 'rich-text-surface', 'table-of-contents'], d: D(3, 5) + D(3, 12) + D(3, 19) + P('M8 5h14M8 12h14M8 19h14') },
  { id: 'list-ordered', tight: 'the acute corner inside the numeral 2', group: 'Charts and views', cites: ['rich-text-surface', 'prose-list'], d: P('M10 7h12M10 17h12') + P('M3 5.5 5 4v6.5') + P('M2.5 15.5a2 2 0 0 1 3.7.9c0 .9-.6 1.4-1.2 1.9L2.5 20.5h4') },

  // ---- Rich text
  { id: 'bold', group: 'Rich text', cites: ['rich-text-surface', 'editor-block'], d: P('M6 2h6.5a5 5 0 0 1 0 10H6Z') + P('M6 12h7.5a5 5 0 0 1 0 10H6Z') },
  { id: 'italic', group: 'Rich text', cites: ['rich-text-surface', 'editor-block'], d: P('M10 2h9M5 22h9M15 2 9 22') },
  { id: 'underline', group: 'Rich text', cites: ['rich-text-surface', 'editor-block'], d: P('M6 2v8a6 6 0 0 0 12 0V2M4 22h16') },
  { id: 'strikethrough', group: 'Rich text', cites: ['rich-text-surface', 'editor-block'], d: P('M17 6a4.5 4 0 0 0-4.5-3h-1.3A3.8 3.6 0 0 0 7.5 6.6c0 .5.1 1 .3 1.4M16.2 16c.2.4.3.9.3 1.4a3.8 3.6 0 0 1-3.7 3.6h-1.3A4.5 4 0 0 1 7 18M2 12h20') },
  { id: 'heading-2', tight: 'the acute corner inside the numeral 2', group: 'Rich text', cites: ['rich-text-surface (required)'], d: P('M2 4v16M10 4v16M2 12h8') + P('M14.5 9a3.5 3.5 0 1 1 6.2 2.2L14.5 20H22') },
  { id: 'heading-3', group: 'Rich text', cites: ['rich-text-surface (required)'], d: P('M2 4v16M10 4v16M2 12h8') + P('M14.5 4.5h7l-4 4.5a4.2 4.2 0 1 1-3 7.6') },
  { id: 'heading-4', tight: 'the numeral 4 crosses its own stem', group: 'Rich text', cites: ['rich-text-surface (required)'], d: P('M2 4v16M10 4v16M2 12h8') + P('M19.5 20V4L14 14.5h8') },
  { id: 'quote', group: 'Rich text', cites: ['blockquote', 'rich-text-surface (required)'], d: P('M2 13V7a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v3.5c0 5-2.5 8-7 9.5M2 12h8') + P('M14 13V7a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v3.5c0 5-2.5 8-7 9.5M14 12h8') },
  { id: 'subscript', tight: 'the acute corner inside the numeral 2', group: 'Rich text', cites: ['rich-text-surface (required)'], d: P('M2 4l10 11M12 4 2 15') + P('M15.5 16.5a2.5 2.5 0 1 1 4.4 1.6L15.5 22H21') },

  // ---- Brand and interface
  { id: 'prismata', tight: 'the facets meet at the tip', group: 'Brand and interface', was: 'original', cites: ['the mark: app-bar, auth-block, loading-screen'], d: P('M7.5 3h9l5.5 7-10 12L2 10Z') + P('M2 10h20M7.5 3l2 7L12 22M16.5 3l-2 7L12 22') },
  { id: 'sparkle', tight: 'the four points narrow to their tips', group: 'Brand and interface', was: 'original', cites: ['onboarding-block', 'gradient-text', 'empty-state'], d: P('M12 2c.7 5.3 4.7 9.3 10 10-5.3.7-9.3 4.7-10 10-.7-5.3-4.7-9.3-10-10 5.3-.7 9.3-4.7 10-10Z') },
  { id: 'bars', group: 'Brand and interface', was: 'glyph', cites: ['burger', 'app-bar', 'navigation-menu'], d: P('M2 5h20M2 12h20M2 19h20') },
  { id: 'square', group: 'Brand and interface', was: 'glyph', cites: ['floating-window (maximise)', 'media-controls (stop, outline)'], d: R(2, 2, 20, 20, 4) },
  { id: 'ring', group: 'Brand and interface', was: 'glyph', cites: ['status-badge', 'radio (empty)', 'timeline (pending)'], d: C(12, 12, 11) },
];

// Enlarge a drawing about (12, 12) by k, writing the new coordinates (paths, circles, rects).
const num = (v) => +v.toFixed(3);
function scalePath(d, k) {
  const c = 12 - 12 * k, out = []; const re = /([MLHVCSQTAZmlhvcsqtaz])|(-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)/g;
  const toks = []; let m; while ((m = re.exec(d))) toks.push(m[1] || +m[2]);
  const n = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  let i = 0, cmd = null;
  while (i < toks.length) {
    if (typeof toks[i] === 'string') { cmd = toks[i++]; out.push(cmd); if (/z/i.test(cmd)) continue; }
    const U = cmd.toUpperCase(), abs = cmd === U, args = toks.slice(i, i + n[U]); i += n[U];
    const sc = (v, isX, isY) => num(v * k + (abs && (isX || isY) ? c : 0));
    let r;
    if (U === 'H') r = [sc(args[0], true)];
    else if (U === 'V') r = [sc(args[0], false, true)];
    else if (U === 'A') r = [num(args[0] * k), num(args[1] * k), args[2], args[3], args[4], sc(args[5], true), sc(args[6], false, true)];
    else r = args.map((v, j) => sc(v, j % 2 === 0, j % 2 === 1));
    out.push(r.join(' '));
  }
  return out.join(' ');
}
export function enlarge(inner, k) {
  const c = 12 - 12 * k, at = (v) => num(+v * k + c), by = (v) => num(+v * k);
  return inner
    .replace(/<path d="([^"]+)"/g, (_, d) => `<path d="${scalePath(d, k)}"`)
    .replace(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g, (_, x, y, r) => `<circle cx="${at(x)}" cy="${at(y)}" r="${by(r)}"`)
    .replace(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)" rx="([^"]+)"/g, (_, x, y, w, h, rx) => `<rect x="${at(x)}" y="${at(y)}" width="${by(w)}" height="${by(h)}" rx="${by(rx)}"`);
}
// The drawing as it is drawn: d (and s) with any reach applied.
export const drawn = (ic) => (ic.reach ? { ...ic, d: enlarge(ic.d, ic.reach), s: ic.s && enlarge(ic.s, ic.reach) } : ic);

export const CONSTRUCTION = {
  grid: 24, stroke: 2, caps: 'round', joins: 'round', liveArea: [0, 24], openSpan: 22,
  keylines: { circle: { cx: 12, cy: 12, r: 11 }, square: { x: 2, y: 2, w: 20, h: 20, r: 4 }, portrait: { x: 4, y: 1, w: 16, h: 22, r: 4 }, landscape: { x: 1, y: 4, w: 22, h: 16, r: 4 } },
  corner: { body: 4, part: 2, partBelow: 12 }, dot: 3, clear: 2, smallStroke: 3, smallBox: 16,
};

export function svg(inner, { stroke = 2, size = 24, colour = 'currentColor', extra = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${colour}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" ${extra}>${inner.replace(/currentColor/g, colour)}</svg>`;
}
