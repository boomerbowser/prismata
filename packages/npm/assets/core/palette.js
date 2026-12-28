/* Prismata headless core: palette generation.
 *
 * Prismata once shipped only authored palettes and refused arbitrary colours, because
 * a palette is not three swatches: it is ~31 paired roles per mode, each pair
 * tested for contrast (colors.md, "Adding a company or product palette"). This
 * module does that pairing and testing by construction, so a product can bring
 * any brand colour and still receive a palette that meets every floor.
 *
 * Every tone is chosen in OKLCH: hue and chroma carry the brand, and lightness
 * is searched until the pair it belongs to clears its contrast floor. When a
 * colour cannot be both on-brand and legible, legibility wins and the brand is
 * kept in the Expressive layer (decorative, companion, glow), which never
 * carries text. `checkPalette` reports every floor, and `generatePalette`
 * refuses to return a palette that fails one.
 *
 * Generated palettes also carry a secondary action pair, from the companion
 * hue. Authored palettes withheld one because its tones were never tested
 * (colors.md, "There is no secondary colour"); here they are tested every time.
 * Status colours are not generated: they stay Prismata's own, whatever the
 * palette. Pure functions; no DOM. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PrismataCore = root.PrismataCore || {}).palette = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ---------- colour arithmetic ---------- */

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const fromLinear = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

  function parseHex(hex) {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) throw new TypeError(`Not a hex colour: ${hex}`);
    const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  }
  const toHex = (rgb) => '#' + rgb.map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();

  function rgbToOklch(rgb) {
    const [r, g, b] = rgb.map(toLinear);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
  }

  function oklchToLinear(L, C, H) {
    const a = C * Math.cos((H * Math.PI) / 180); const b = C * Math.sin((H * Math.PI) / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
    ];
  }

  /* An OKLCH colour as sRGB hex, inside the gamut: chroma is reduced until it
     fits, never lightness or hue, so the tone a search chose is the tone that
     ships. */
  function oklch(L, C, H) {
    let lo = 0; let hi = Math.max(0, C); let rgb = oklchToLinear(L, hi, H);
    const inGamut = (v) => v.every((x) => x >= -1e-4 && x <= 1 + 1e-4);
    if (!inGamut(rgb)) {
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2; const t = oklchToLinear(L, mid, H);
        if (inGamut(t)) { lo = mid; rgb = t; } else hi = mid;
      }
      rgb = oklchToLinear(L, lo, H);
    }
    return toHex(rgb.map((v) => fromLinear(clamp01(v))));
  }

  function luminance(hex) {
    const [r, g, b] = parseHex(hex).map(toLinear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrast(a, b) {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  }
  /* A translucent fill over a backdrop, blended as a browser blends: in sRGB. */
  function over(fill, alpha, backdrop) {
    const f = parseHex(fill); const b = parseHex(backdrop);
    return toHex(f.map((v, i) => v * alpha + b[i] * (1 - alpha)));
  }

  /* A colour as it shows on a backdrop: a hex colour is itself, and an
     `rgba(r, g, b, a)` one is blended over the backdrop. */
  function solid(colour, backdrop) {
    const m = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(colour);
    return m ? over(toHex([m[1] / 255, m[2] / 255, m[3] / 255]), Number(m[4]), backdrop) : colour;
  }

  /* The intensity ramp's opacities, as the Charts board draws a heat cell: the
     first series colour at 0.12 + 0.8 x the value, at the values 0, 1/4, 1/2,
     3/4 and 1 (component.chart.intensityFloor and intensitySpan). */
  const HEAT = [0.12, 0.32, 0.52, 0.72, 0.92];

  /* The lightness of hue H at chroma C that clears `ratio` against `against`,
     searched from `from` towards black (dir -1) or white (dir +1): the
     nearest tone to the one asked for that passes. */
  function tone(H, C, from, against, ratio, dir) {
    const passes = (L) => [].concat(against).every((x) => contrast(oklch(L, C, H), x) >= ratio);
    if (passes(from)) return oklch(from, C, H);
    for (let L = from; L >= 0 && L <= 1; L += dir * 0.005) if (passes(L)) return oklch(L, C, H);
    return dir < 0 ? '#000000' : '#FFFFFF';
  }

  /* ---------- roles ---------- */

  const FLOOR = { text: 4.5, nonText: 3 };
  /* Generated text aims above the floor, so the translucent reading fills,
     which lower contrast, still clear it. */
  const READING = 7;

  /* An action pair from one brand colour: the fill, the ink on it, and the
     soft container form. The fill stays as close to the brand as the ink
     allows. */
  function actionPair(hex, mode, surfaces, maxChroma = Infinity) {
    const [L0, C0, H] = rgbToOklch(parseHex(hex));
    const C = Math.min(Math.max(C0, 0.04), maxChroma);
    if (mode === 'light') {
      const white = '#FFFFFF';
      const fill = tone(H, C, Math.min(L0, 0.62), [white], FLOOR.text + 0.1, -1);
      const [Lf] = rgbToOklch(parseHex(fill));
      /* A brand too light to carry white ink without losing itself (a yellow,
         a mint) keeps its own lightness and takes a dark ink instead. */
      if (L0 - Lf > 0.2) {
        const ink = oklch(0.2, Math.min(C * 0.5, 0.06), H);
        const lightFill = tone(H, C, Math.max(L0, 0.7), [ink], FLOOR.text + 0.1, 1);
        return { fill: lightFill, onFill: ink, soft: oklch(0.93, Math.min(C * 0.35, 0.07), H), onSoft: tone(H, Math.min(C * 0.7, 0.14), 0.34, [oklch(0.93, Math.min(C * 0.35, 0.07), H)], FLOOR.text + 0.3, -1) };
      }
      const soft = oklch(0.92, Math.min(C * 0.35, 0.08), H);
      return { fill, onFill: white, soft, onSoft: tone(H, Math.min(C * 0.7, 0.14), 0.34, [soft], FLOOR.text + 0.3, -1) };
    }
    const ink = oklch(0.17, Math.min(C * 0.4, 0.05), H);
    const fill = tone(H, C, Math.max(L0, 0.72), [ink, ...surfaces], FLOOR.text + 0.1, 1);
    const soft = oklch(0.32, Math.min(C * 0.45, 0.1), H);
    return { fill, onFill: ink, soft, onSoft: tone(H, Math.min(C * 0.5, 0.1), 0.88, [soft], FLOOR.text + 0.3, 1) };
  }

  /* An action pair fitted to a palette's existing grounds: `actionPair`, then,
     if the fill does not read as a control against every ground (3:1), the
     fill moved until it does and the ink re-chosen for it. The generator uses
     this for both of its pairs, so the grounds never move to fit an action. */
  function actionRoles(hex, mode, ground, options) {
    const dark = mode === 'dark';
    const grounds = [ground.canvas, ground.surface, ground.surfaceAlt];
    /* `rankBelow`: the fill of the pair this one ranks below. The chroma is
       capped at that fill's, so a secondary action keeps its own hue but is
       never more saturated, and so never louder, than the primary. It can
       match the primary's saturation; rank itself comes from placement. */
    const below = options && options.rankBelow;
    const pair = actionPair(hex, mode, grounds, below ? rgbToOklch(parseHex(below))[1] : Infinity);
    if (!grounds.every((g) => contrast(pair.fill, g) >= FLOOR.nonText)) {
      const [, c, h] = rgbToOklch(parseHex(pair.fill));
      pair.fill = tone(h, c, dark ? 0.75 : 0.55, [...grounds], FLOOR.nonText + 0.1, dark ? 1 : -1);
      pair.onFill = [ground.text, dark ? '#FFFFFF' : '#000000', dark ? oklch(0.17, 0.03, h) : '#FFFFFF']
        .sort((a, b) => contrast(b, pair.fill) - contrast(a, pair.fill))[0];
    }
    return pair;
  }

  const hueOf = (hex) => rgbToOklch(parseHex(hex))[2];

  /* One mode of a palette. `tint` is how far the neutral surfaces lean
     towards the brand hue: 0 is Prismata's neutral white and charcoal, 1 a
     clearly coloured paper. */
  function generateMode(mode, seed, companion, glow, tint) {
    const [, C0, H] = rgbToOklch(parseHex(seed));
    /* A grey brand has no hue to lean towards: its grounds and inks are
       neutral, whatever tint was asked for. */
    const achromatic = C0 < 0.02;
    const k = achromatic ? 0 : clamp01(tint);
    const n = achromatic ? 0 : 1;
    const dark = mode === 'dark';
    const canvas = dark ? oklch(0.17, (0.035 * k + 0.008) * n, H) : oklch(0.975, (0.03 * k + 0.004) * n, H);
    const surface = dark ? oklch(0.215, (0.04 * k + 0.01) * n, H) : (k < 0.05 ? '#FFFFFF' : oklch(0.995, 0.012 * k, H));
    const surfaceAlt = dark ? oklch(0.265, (0.045 * k + 0.012) * n, H) : oklch(0.955, (0.04 * k + 0.008) * n, H);
    const grounds = [canvas, surface, surfaceAlt];
    const text = dark ? tone(H, 0.02 * n, 0.95, grounds, READING, 1) : tone(H, 0.06 * n, 0.2, grounds, READING, -1);
    const muted = dark ? tone(H, 0.06 * n, 0.82, grounds, FLOOR.text + 0.2, 1) : tone(H, 0.1 * n, 0.4, grounds, FLOOR.text + 0.2, -1);
    const outline = dark ? tone(H, 0.1 * n, 0.62, grounds, FLOOR.nonText + 0.1, 1) : tone(H, 0.11 * n, 0.55, grounds, FLOOR.nonText + 0.1, -1);
    const primary = actionRoles(seed, mode, { canvas, surface, surfaceAlt, text });
    const secondary = actionRoles(companion, mode, { canvas, surface, surfaceAlt, text }, { rankBelow: primary.fill });

    const roles = {
      canvas, surface, surfaceAlt, text, muted,
      primary: primary.fill, onPrimary: primary.onFill, primarySoft: primary.soft, onPrimarySoft: primary.onSoft,
      secondary: secondary.fill, onSecondary: secondary.onFill, secondarySoft: secondary.soft, onSecondarySoft: secondary.onSoft,
      outline,
      decorative: seed.toUpperCase(), companion: companion.toUpperCase(), glow: glow.toUpperCase(),
    };
    /* Chart series: six hues spaced evenly from the brand, each the nearest
       tone to a shared lightness that clears 3:1 against every ground. */
    for (let i = 0; i < 6; i++) {
      const h = (H + 30 + i * 60) % 360;
      roles[`chartSeries${i + 1}`] = dark ? tone(h, 0.14, 0.72, grounds, FLOOR.nonText + 0.1, 1) : tone(h, 0.15, 0.55, grounds, FLOOR.nonText + 0.1, -1);
    }
    /* The intensity ramp: the first series colour, more opaque with each step,
       so a cell tints whatever plate the plot sits on, as the Charts board draws
       it. Each step's ink is the one that reads best on the step over the
       ground where it reads worst. */
    const [hr, hg, hb] = parseHex(roles.chartSeries1).map((v) => Math.round(v * 255));
    for (let i = 0; i < 5; i++) {
      const steps = grounds.map((g) => over(roles.chartSeries1, HEAT[i], g));
      const worst = (ink) => Math.min(...steps.map((g) => contrast(ink, g)));
      const inks = [text, dark ? oklch(0.15, 0.02, H) : '#FFFFFF', '#000000', '#FFFFFF'];
      roles[`chartHeat${i + 1}`] = `rgba(${hr}, ${hg}, ${hb}, ${HEAT[i]})`;
      roles[`chartOnHeat${i + 1}`] = inks.sort((a, b) => worst(b) - worst(a))[0];
    }
    roles.chartAxis = outline;
    const [tr, tg, tb] = parseHex(text).map((v) => Math.round(v * 255));
    roles.chartGrid = `rgba(${tr}, ${tg}, ${tb}, 0.12)`;
    return roles;
  }

  /* ---------- checks ---------- */

  /* Every pair a palette must clear, with its floor. Used on generated and on
     authored palettes alike. Haze reads at 79% over any backdrop (materials.md),
     so text is also checked over the reading fill composited on black and
     white. */
  function checkPalette(entry) {
    const out = [];
    for (const mode of ['light', 'dark']) {
      const p = entry.modes[mode];
      const pair = (role, fg, bg, floor) => out.push({ mode, role, fg, bg, floor, ratio: Math.round(contrast(fg, bg) * 100) / 100 });
      for (const g of ['canvas', 'surface', 'surfaceAlt']) {
        pair(`text on ${g}`, p.text, p[g], FLOOR.text);
        pair(`muted on ${g}`, p.muted, p[g], FLOOR.text);
        pair(`outline on ${g}`, p.outline, p[g], FLOOR.nonText);
        pair(`primary on ${g}`, p.primary, p[g], FLOOR.nonText);
      }
      for (const backdrop of ['#000000', '#FFFFFF']) pair(`text on Haze over ${backdrop}`, p.text, over(p.surface, 0.79, backdrop), FLOOR.text);
      pair('onPrimary on primary', p.onPrimary, p.primary, FLOOR.text);
      pair('onPrimarySoft on primarySoft', p.onPrimarySoft, p.primarySoft, FLOOR.text);
      if (p.secondary) {
        pair('onSecondary on secondary', p.onSecondary, p.secondary, FLOOR.text);
        pair('onSecondarySoft on secondarySoft', p.onSecondarySoft, p.secondarySoft, FLOOR.text);
        pair('secondary on surface', p.secondary, p.surface, FLOOR.nonText);
      }
      for (let i = 1; i <= 6; i++) if (p[`chartSeries${i}`]) pair(`chartSeries${i} on surface`, p[`chartSeries${i}`], p.surface, FLOOR.nonText);
      /* A step is a tint, so its ink is held to the floor over each ground it may sit on. */
      for (let i = 1; i <= 5; i++) if (p[`chartHeat${i}`]) for (const ground of ['canvas', 'surface', 'surfaceAlt']) pair(`chartOnHeat${i} on chartHeat${i} over ${ground}`, p[`chartOnHeat${i}`], solid(p[`chartHeat${i}`], p[ground]), FLOOR.text);
    }
    return out.map((c) => ({ ...c, pass: c.ratio >= c.floor }));
  }

  /* ---------- the generator ---------- */

  /* A complete palette from a brand.
   *
   *   seed       The brand colour. Required.
   *   companion  A second brand colour; also the secondary action. Defaults to
   *              the seed's hue turned 75 degrees.
   *   glow       The light Plastic emits. Defaults to the seed's hue turned
   *              -100 degrees, light and soft.
   *   tint       0..1: how far canvas and surfaces lean towards the brand.
   *              0 is Prismata's neutral white and charcoal. Default 0.35.
   *   name, description
   *
   * Returns a palette entry in the shape of tokens/prismata.json's `palettes`,
   * which the resolver accepts in place of a palette name, plus `checks`.
   * Throws if any floor fails, naming it, so an illegible palette cannot be
   * handed to a product. */
  function generatePalette(options) {
    const o = options || {};
    if (!o.seed) throw new TypeError('generatePalette needs a seed colour');
    const seed = toHex(parseHex(o.seed));
    const [L0, C0, H] = rgbToOklch(parseHex(seed));
    const companion = o.companion ? toHex(parseHex(o.companion)) : oklch(Math.max(L0, 0.55), Math.max(C0, 0.12), (H + 75) % 360);
    const glow = o.glow ? toHex(parseHex(o.glow)) : oklch(0.78, Math.min(Math.max(C0, 0.1), 0.14), (H + 260) % 360);
    const tint = o.tint === undefined ? 0.35 : Number(o.tint);
    const entry = {
      name: o.name || 'Custom',
      description: o.description || `Generated from ${seed}.`,
      generated: true,
      seed, companion, glow,
      modes: {
        light: generateMode('light', seed, companion, glow, tint),
        dark: generateMode('dark', seed, companion, glow, tint),
      },
    };
    entry.checks = checkPalette(entry);
    const failed = entry.checks.filter((c) => !c.pass);
    if (failed.length) {
      throw new RangeError(`Palette from ${seed} fails ${failed.length} floor(s): ${failed.map((c) => `${c.mode} ${c.role} ${c.ratio}:1 < ${c.floor}:1`).join('; ')}`);
    }
    return entry;
  }

  return {
    FLOOR, READING,
    generatePalette, checkPalette, actionRoles,
    contrast, luminance, over, solid, HEAT, oklch, rgbToOklch: (hex) => rgbToOklch(parseHex(hex)), hueOf,
  };
});
