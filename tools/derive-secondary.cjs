/* Derive the authored palettes' secondary action roles.
 *
 * Meridian ruled on 28 November 2026 that the six authored palettes carry a
 * secondary action pair (proposals/2026-11-28-prismata-3-1-review.md, ruling
 * 3). colors.md had withheld one because the companions were never given
 * tested tones; this is that work.
 *
 * Each palette's companion becomes `secondary`, `onSecondary`,
 * `secondarySoft` and `onSecondarySoft` per mode, fitted by the same function
 * the generator uses (`actionRoles` in packages/npm/assets/core/palette.js) against the
 * palette's own approved canvas, surface and surfaceAlt, with its chroma
 * capped at the primary's, so it is never more saturated than the primary. Rank
 * itself comes from placement and the one-primary rule, not from colour. No
 * existing role moves: the grounds and the primary are inputs here, never
 * outputs. Removing `rankBelow` below and re-deriving returns the uncapped,
 * full-chroma tones.
 *
 * The values are written into the DTCG source, which stays the authoring
 * format; `node tools/build-tokens.cjs` then carries them to the flat file and
 * the platform exports. Nothing is written if any pair misses its floor.
 *
 *   node tools/derive-secondary.cjs          write
 *   node tools/derive-secondary.cjs --check  exit 1 if the source differs
 */
const fs = require('node:fs');
const path = require('node:path');
const palette = require('../packages/npm/assets/core/palette.js');

const DTCG = path.join(__dirname, '../packages/npm/tokens/prismata.tokens.json');
const ROLES = {
  secondary: 'Second action colour, from the companion',
  onSecondary: 'Ink on the second action colour',
  secondarySoft: 'Second soft container',
  onSecondarySoft: 'Ink on the second soft container',
};

const tokens = JSON.parse(fs.readFileSync(DTCG, 'utf8'));
const failures = [];
let changed = 0;

for (const [id, entry] of Object.entries(tokens.primitive.palette)) {
  for (const mode of ['light', 'dark']) {
    const roles = entry[mode];
    const value = (role) => roles[role].$value;
    const ground = { canvas: value('canvas'), surface: value('surface'), surfaceAlt: value('surfaceAlt'), text: value('text') };
    /* Never more saturated than the primary (seen in Chrome on
       28 November 2026, when Prism dark's full-chroma pink out-shouted its
       pastel primary). */
    const pair = palette.actionRoles(entry.companion.$value, mode, ground, { rankBelow: value('primary') });
    const derived = { secondary: pair.fill, onSecondary: pair.onFill, secondarySoft: pair.soft, onSecondarySoft: pair.onSoft };

    const modeRoles = Object.fromEntries(Object.entries(roles).map(([k, v]) => [k, v.$value]));
    const checks = palette.checkPalette({ modes: { light: { ...modeRoles, ...derived }, dark: { ...modeRoles, ...derived } } })
      .filter((c) => c.mode === mode && /econdary/.test(c.role));
    for (const c of checks) if (!c.pass) failures.push(`${id} ${mode} ${c.role} ${c.ratio}:1 < ${c.floor}:1`);

    /* Rebuild the mode in role order, the four new roles after the primary
       pair, so the source reads the way MODE_ROLES lists them. */
    const next = {};
    for (const [role, node] of Object.entries(roles)) {
      if (role in ROLES) continue;
      next[role] = node;
      if (role === 'onPrimarySoft') {
        for (const [r, description] of Object.entries(ROLES)) {
          next[r] = { $type: 'color', $value: derived[r], $description: description };
        }
      }
    }
    if (JSON.stringify(next) !== JSON.stringify(roles)) changed += 1;
    entry[mode] = next;
  }
}

if (failures.length) {
  console.error('Secondary roles not written; floors missed:');
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}
if (process.argv.includes('--check')) {
  if (changed) {
    console.error(`${changed} palette mode(s) differ from the derivation. Run node tools/derive-secondary.cjs.`);
    process.exit(1);
  }
  console.log('Secondary roles match the derivation.');
} else {
  fs.writeFileSync(DTCG, JSON.stringify(tokens, null, 2) + '\n');
  console.log(`Secondary roles written for ${changed} palette mode(s); every pair clears its floor.`);
}
