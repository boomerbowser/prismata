// Colour atmosphere below 100 (R-52, planned in R-54): the one formula. The builder's input and
// the checks read it; the rule itself (setting, kinds, floor,
// fixed roles) is the record's `colourAtmosphere`, read here, never restated.
//
// At level L (15 to 100; core's value is L × 0.9), with t = L / 100:
//   backdrop  Plastic's three glows (and so Mirage's Sky, painted from them): alpha × t
//   light     the palette's coloured light (decorative, companion, glow, control-color,
//             control-light): alpha and OKLab L kept, OKLab a and b × max(t, floor)
//   shade     shadow-contact and every layer of every elevation level but focus: as light
//   fixed     every other role, and the focus elevation (the focus ring's halo, 5A): unchanged
// Layers the builder makes from a light role take the derived role, so they follow it.
//
//   import { derive, coreValue } from './atmosphere.mjs'
//   node tools/atmosphere.mjs            identity at 100 and a sample, for a look
//   node tools/atmosphere.mjs --write    writes atmosphere-derived.json, the builder's input for
//                                        the guide page (generated on every build, never edited)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
export const loadSeed = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'record/seed.json'), 'utf8'));

// sRGB <-> OKLab (Björn Ottosson's matrices)
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const delin = (v) => { const s = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; return Math.max(0, Math.min(255, Math.round(s * 255))); };
export function toLab([r, g, b]) { r = lin(r); g = lin(g); b = lin(b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; }
export function toRgb([L, a, b]) { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [delin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), delin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), delin(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)]; }
export const chroma = (rgb) => { const [, a, b] = toLab(rgb); return Math.hypot(a, b); };
// a colour's OKLab chroma × k, its lightness kept (k = 1 returns it as it is)
export function drain(rgb, k) { if (k >= 1) return rgb.slice(); const [L, a, b] = toLab(rgb); return toRgb([L, a * k, b * k]); }

const h2 = (v) => Math.round(v).toString(16).padStart(2, '0').toUpperCase();
const mk = (rgb, alpha) => { alpha = Math.round(alpha * 10000) / 10000; return { rgb, alpha, sketch: '#' + rgb.map(h2).join('') + h2(alpha * 255) }; };

export const rule = (seed) => { const R = seed.colourAtmosphere; if (!R) throw new Error('the record has no colourAtmosphere (R-54)'); return R; };
export const coreValue = (level) => Math.round(level * 0.9 * 100) / 100;
export const hueKept = (seed, level) => Math.max(level / 100, rule(seed).floor); // the share of OKLab chroma light and shade keep
export function kindOf(seed, role) { const K = rule(seed).kinds; return K.backdrop.includes(role) ? 'backdrop' : K.light.includes(role) ? 'light' : K.shade.includes(role) ? 'shade' : 'fixed'; }

// the record's palette at a level: a copy, with `atmosphere` naming its base and level
export function derive(seed, key, level) {
  const R = rule(seed);
  if (!(level >= R.setting.min && level <= R.setting.max)) throw new Error(`level ${level} is outside ${R.setting.min} to ${R.setting.max}`);
  const t = level / 100, k = hueKept(seed, level), P = JSON.parse(JSON.stringify(seed.palettes[key]));
  if (level < 100) for (const m of ['light', 'dark']) {
    const C = P[m].colours;
    for (const role of Object.keys(C)) { const kind = kindOf(seed, role), c = C[role];
      if (kind === 'backdrop') C[role] = mk(c.rgb, c.alpha * t);
      else if (kind === 'light' || kind === 'shade') C[role] = mk(drain(c.rgb, k), c.alpha); }
    for (const [name, lv] of Object.entries(P[m].elevation)) if (!R.kinds.fixedElevation.includes(name)) for (const l of lv) l.colour = mk(drain(l.colour.rgb, k), l.colour.alpha);
  }
  P.atmosphere = { base: key, level, core: coreValue(level), hueKept: k, rule: 'R-52, R-54' };
  return P;
}

// what the guide page draws: every palette at the guide's levels, the strip's palette at its own
export function guideKeys(seed) { const G = rule(seed).guide, out = [];
  for (const p of Object.keys(seed.palettes)) for (const L of new Set([...G.levels, ...(p === G.strip.palette ? G.strip.levels : [])])) out.push([p, L]);
  return out; }
export const keyOf = (p, L) => `${p}~${L}`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const seed = loadSeed(), keys = guideKeys(seed), derived = {};
  for (const [p, L] of keys) derived[keyOf(p, L)] = derive(seed, p, L);
  const same = Object.keys(seed.palettes).filter((p) => JSON.stringify({ l: seed.palettes[p].light, d: seed.palettes[p].dark }) === JSON.stringify({ l: derived[keyOf(p, 100)].light, d: derived[keyOf(p, 100)].dark }));
  console.log(`${keys.length} palettes derived; at 100, ${same.length} of ${Object.keys(seed.palettes).length} equal the record`);
  const s = (L, role) => { const c = derived[keyOf('prism', L)].dark.colours[role]; return `${c.rgb.join(',')}/${c.alpha}`; };
  for (const L of rule(seed).guide.strip.levels) console.log(`prism dark ${L}: atmosphere-one ${s(L, 'atmosphere-one')} | decorative ${s(L, 'decorative')} | shadow-contact ${s(L, 'shadow-contact')} | primary ${s(L, 'primary')}`);
  if (same.length !== Object.keys(seed.palettes).length) process.exit(1);
  if (process.argv.includes('--write')) {
    fs.writeFileSync(path.join(ROOT, 'atmosphere-derived.json'), JSON.stringify({ generated: 'by tools/atmosphere.mjs --write from record/seed.json on every build; never edited', rule: 'R-52, R-54', derived }) + '\n');
    console.log('wrote atmosphere-derived.json');
  }
}
