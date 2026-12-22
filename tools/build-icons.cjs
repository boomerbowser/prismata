/* Vendor and normalise Prismata's icon set.
 *
 * Icons are content, not a build dependency: they are normalised once and
 * committed, so the package and every library get them without a package
 * manager. The source is a devDependency used only to produce them.
 *
 * Prismata's own icons are original work and are authoritative. They are drawn in
 * the baseline's record (baseline/record/icons.json, IC-1, Meridian 19 December 2026)
 * and written here into the sprite. A sourced icon never replaces one of them, even
 * where the names collide, and a sourced icon that draws the same thing under another
 * name leaves the set (IC-1.4).
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
/* LUCIDE_SOURCE points at another copy of lucide-static's icons (the locked version, when the installed one differs). */
const SOURCE = process.env.LUCIDE_SOURCE || path.join(ROOT, 'node_modules/lucide-static/icons');
const OUT = path.join(ROOT, 'packages/npm/assets/icons');
const MANIFEST = path.join(OUT, 'manifest.json');
const SPRITE = path.join(ROOT, 'packages/npm/assets/icons.svg');
const LICENSE_OUT = path.join(ROOT, 'packages/npm/licenses/lucide-LICENSE.txt');

const TARGET = 1000;
const SET = JSON.parse(fs.readFileSync(path.join(ROOT, 'baseline/record/icons.json'), 'utf8'));

/* Prismata's own icons (IC-1): every icon the record draws, and the 16px drawing of
   each that has one, as `<id>-16`. The sprite holds them; the vendored set never
   overwrites them. */
const OWN = SET.icons.map((i) => i.id);
const SMALL = SET.icons.filter((i) => i.s).map((i) => i.id + '-16');
const ORIGINAL = [...OWN, ...SMALL];

/* Lucide files that draw what one of ours draws under another name (IC-1.4): they
   leave the set, so a component never has two answers. */
const SAME_AS_OURS = {
  x: 'close', 'circle-check': 'check-circle', 'circle-help': 'help', 'circle-question-mark': 'help',
  'alert-triangle': 'attention', 'external-link': 'external', 'arrow-up-down': 'sort',
  'trending-up': 'trend-up', 'rotate-ccw': 'refresh', ellipsis: 'more', 'wifi-off': 'offline',
  'volume-x': 'volume-off', minimize: 'fullscreen-exit', 'shopping-cart': 'cart',
  'shopping-bag': 'bag', 'credit-card': 'card', pencil: 'edit', sliders: 'settings',
  'bar-chart': 'chart-bar', 'user-round': 'user',
};

/* Excluded wholesale: third-party marks carry their own trademark terms that a
   design system must not relicense, and directional/numeric variants multiply
   the set without adding vocabulary. */
const EXCLUDE_EXACT = new Set(['lucide', 'lucide-lab']);
const EXCLUDE_PATTERNS = [
  /^(brand-|logo-)/,
  /-(1|2|3|4|5|6|7|8|9|0)$/,
  /^(square|circle)-(arrow|chevron)-/,
  /-(dashed|dotted)$/,
];

/* Recognisable brand marks present in the source set. Listed explicitly rather
   than pattern-matched, because a pattern would also catch ordinary nouns. */
const BRANDS = new Set(['github', 'gitlab', 'chrome', 'codepen', 'codesandbox', 'figma',
  'framer', 'slack', 'trello', 'twitch', 'twitter', 'youtube', 'linkedin', 'facebook',
  'instagram', 'dribbble', 'bitcoin', 'apple', 'nfc', 'webhook', 'php', 'rss']);

/* Icons a Prismata vocabulary needs, kept whatever the slice below picks and
   whatever the exclusions say (D-35). These are the rich text surface's format
   vocabulary (the catalogue's `rich-text-surface` and `prose`) that the slice
   missed: the link, both lists, the quotation, subscript, history, and the
   three heading levels, which the numeric-suffix rule above would drop. A
   library draws these from the set, never by hand. */
const REQUIRED = ['heading-2', 'heading-3', 'heading-4', 'link', 'list', 'list-ordered',
  'quote', 'redo', 'subscript', 'undo', 'unlink'];

function isWanted(name) {
  if (EXCLUDE_EXACT.has(name) || BRANDS.has(name)) return false;
  return !EXCLUDE_PATTERNS.some((p) => p.test(name));
}

/* Reduce a sourced SVG to the path geometry only; strokes are set again below. */
function normalise(svg) {
  const inner = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
  if (!inner) return null;
  if (/stroke-width|stroke=|fill="(?!none)/.test(inner)) {
    /* A shape carrying its own stroke or fill would ignore Prismata's contract. */
    return inner.replace(/\s(stroke-width|stroke|fill)="[^"]*"/g, '');
  }
  return inner;
}

/* Every stroked element draws 2px whatever the icon's size: its own stroke width outranks a
   stylesheet's, and a non-scaling stroke keeps the width when the icon is drawn larger or smaller. */
function twoPx(inner) {
  return inner.replace(/<(path|circle|rect|line|polyline|polygon|ellipse)\b((?:(?!\/?>)[\s\S])*?)(\/?)>/g, (m, tag, attrs, close) =>
    /stroke="none"/.test(attrs) ? m : `<${tag}${attrs.replace(/\s(stroke-width|vector-effect)="[^"]*"/g, '').replace(/\s+$/, '')} stroke-width="2" vector-effect="non-scaling-stroke"${close}>`);
}

function titleCase(name) {
  return name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
}

if (!fs.existsSync(SOURCE)) {
  console.error(`Icon source not found: ${SOURCE}\nRun: npm install --save-dev lucide-static`);
  process.exit(1);
}

const available = fs.readdirSync(SOURCE)
  .filter((f) => f.endsWith('.svg'))
  .map((f) => f.replace(/\.svg$/, ''))
  .filter(isWanted)
  .sort();

/* Deterministic curation: take an evenly distributed slice of the alphabetical
   set so the result is reproducible and not biased toward early letters. */
const step = available.length / TARGET;
const chosen = step <= 1
  ? available
  : Array.from({ length: TARGET }, (_, i) => available[Math.floor(i * step)]);

const missing = REQUIRED.filter((n) => !fs.existsSync(path.join(SOURCE, `${n}.svg`)));
if (missing.length) {
  console.error(`Required icons not in the source set: ${missing.join(', ')}`);
  process.exit(1);
}
/* Ours and their duplicates come out after the slice, so the slice itself stays as it was. */
const selected = [...new Set([...chosen, ...REQUIRED])].filter((n) => !ORIGINAL.includes(n) && !SAME_AS_OURS[n]).sort();

/* Icon identifiers in the manifest are public contract (adoption chapter), so
   an icon leaves the set only in a major version, and never silently. Every
   change against the committed manifest is reported; a removal is refused
   unless --allow-removals is passed for a major release. */
const previous = fs.existsSync(MANIFEST)
  ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).icons.filter((e) => e.source === 'lucide').map((e) => e.id)
  : [];
const leaving = previous.filter((n) => !selected.includes(n));
const arriving = previous.length ? selected.filter((n) => !previous.includes(n)) : [];
if (leaving.length && !process.argv.includes('--allow-removals')) {
  console.error(`Refusing to remove ${leaving.length} icon(s), which only a major version may do: ${leaving.join(', ')}`);
  process.exit(1);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const entries = [];
let skipped = 0;
for (const name of selected) {
  const raw = fs.readFileSync(path.join(SOURCE, `${name}.svg`), 'utf8');
  const inner = normalise(raw);
  if (!inner) { skipped += 1; continue; }
  /* IC-1.5 A: Lucide takes Prismata's stroke, 2px at every size, and is drawn 24/22 (1.09x)
     about its centre (the view box 1 1 22 22), so its closed shapes meet our keylines. */
  const file = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="1 1 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" overflow="visible">${twoPx(inner)}</svg>\n`;
  fs.writeFileSync(path.join(OUT, `${name}.svg`), file);
  entries.push({ id: name, name: titleCase(name), source: 'lucide', license: 'ISC' });
}

/* Prismata's own icons are written into the sprite from the record (IC-1): a 24px
   view box drawn 2px at every size, each path carrying its own stroke so the
   stylesheet's 1.8 cannot thin it; five pass their box as R-65 drew them (IC-2.1 A). */
const symbol = (id, inner) => `<symbol id="${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" overflow="visible">${twoPx(inner)}</symbol>`;
fs.writeFileSync(SPRITE, '<svg xmlns="http://www.w3.org/2000/svg">\n' + SET.icons.flatMap((i) => [symbol(i.id, i.d), ...(i.s ? [symbol(i.id + '-16', i.s)] : [])]).join('\n') + '\n</svg>\n');
/* And each as a file beside Lucide's, so every icon in the set is one file, `@prismata/core/icons/<id>.svg`,
   for a consumer that cannot reference a sprite: an image, a native asset catalogue, a bundler's import. */
const own = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" overflow="visible">${twoPx(inner)}</svg>\n`;
for (const i of SET.icons) {
  fs.writeFileSync(path.join(OUT, `${i.id}.svg`), own(i.d));
  if (i.s) fs.writeFileSync(path.join(OUT, `${i.id}-16.svg`), own(i.s));
}
/* Each of Prismata's own icons carries what the record says of it: its group, the components
   that draw it, how far past its box it reaches (IC-2.1 A) and why it is tight, if it is. The
   documentation's gallery and tables read them from here. */
for (const i of SET.icons) {
  entries.push({
    id: i.id, name: titleCase(i.id), source: 'prismata', license: 'original', group: i.group, usedBy: i.cites,
    ...(i.s && { small: i.id + '-16' }), ...(i.reach && { reach: i.reach }), ...(i.tight && { tight: i.tight }),
  });
  if (i.s) entries.push({ id: i.id + '-16', name: titleCase(i.id) + ' (16px)', source: 'prismata', license: 'original', group: i.group, drawnFor: 16, smallOf: i.id });
}
entries.sort((a, b) => a.id.localeCompare(b.id));

fs.writeFileSync(MANIFEST, JSON.stringify({
  $description:
    'Prismata icon set. Every icon is drawn on a 24px grid with 2px strokes at every size ' +
    '(each path carries stroke-width="2" and vector-effect="non-scaling-stroke"), round caps ' +
    'and joins, and currentColor, so it inherits tested foreground colours. Prismata\'s own ' +
    'icons are drawn from the baseline\'s record (IC-1), as symbols of the sprite icons.svg and as files ' +
    'here; Lucide\'s are files drawn 24/22 about their centre (view box 1 1 22 22) so they meet the same ' +
    'keylines. Every icon is the file <id>.svg beside this manifest. tokens/icon-geometry.json holds the ' +
    'same drawings as path data for platforms that do not read SVG.',
  grid: { viewBox: '0 0 24 24', strokeWidth: 2, linecap: 'round', linejoin: 'round', lucideViewBox: '1 1 22 22' },
  construction: SET.construction,
  groups: [...new Set(SET.icons.map((i) => i.group))],
  total: entries.length,
  required: REQUIRED,
  sources: {
    prismata: { count: entries.filter((e) => e.source === 'prismata').length, license: 'Original work' },
    lucide: { count: entries.filter((e) => e.source === 'lucide').length, license: 'ISC', notice: 'packages/npm/licenses/lucide-LICENSE.txt' },
  },
  icons: entries,
}, null, 2) + '\n');

/* Carry the upstream licence into the package. */
const licenseSource = path.join(SOURCE, '../LICENSE');
fs.mkdirSync(path.dirname(LICENSE_OUT), { recursive: true });
fs.copyFileSync(licenseSource, LICENSE_OUT);

console.log(JSON.stringify({
  available: available.length,
  vendored: entries.filter((e) => e.source === 'lucide').length,
  original: entries.filter((e) => e.source === 'prismata').length,
  total: entries.length,
  skipped,
  arriving,
  leaving,
}, null, 2));
