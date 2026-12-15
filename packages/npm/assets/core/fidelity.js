/* Prismata headless core: fidelity tiers.
 *
 * Prismata renders at one of three fidelities. The tier decides how much of the
 * GPU the materials may use; it never changes the material hierarchy, the
 * geometry or a contrast pair.
 *
 *   baseline  The approved appearance (17 September 2026). The default. In
 *             Chromium, Resin and Frost also bend what is behind them via a
 *             fitted SVG displacement filter.
 *   full      For desktops with a hardware GPU, integrated included. Adds
 *             subtle rim dispersion on the bend and a specular highlight that
 *             follows the pointer while it is over a control. Shaders run as
 *             in baseline.
 *   lite      For devices that cannot afford live backdrop filters. Frost and
 *             free-standing Resin are painted from a frozen copy of Plastic's
 *             atmosphere, the way Mica samples the wallpaper once instead of
 *             blurring live; controls above them drop their own blur, because
 *             what is behind them is already smooth. Never bends. Shaders do
 *             not run.
 *
 * Accessibility settings outrank every tier: reduced transparency, the opaque
 * effects setting and forced colours render exactly as they do in baseline.
 *
 * A tier is chosen by `resolveFidelity`, from what the product asked for, the
 * product's own device rules (per platform, per make and model, per GPU), and,
 * when the product asked for `auto`, a short list of signals that mark a device
 * as unable to afford live blur. Everything here is pure except the functions
 * marked as touching the DOM. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PrismataCore = root.PrismataCore || {}).fidelity = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TIERS = ['baseline', 'full', 'lite'];
  const REQUESTS = ['baseline', 'full', 'lite', 'auto'];
  const ATTRIBUTE = 'data-prismata-fidelity';

  /* Renderers that draw on the CPU. A device reporting one of these has no GPU
     the browser will use, so live backdrop blur costs it every frame. */
  const SOFTWARE_RENDERERS = /swiftshader|llvmpipe|softpipe|microsoft basic render|software/i;

  /* ---------- matching ---------- */

  /* A rule's value matches a signal when it is: a RegExp that tests it; a
     string written as "/source/flags", compiled to one (so rules can live in
     JSON); any other string, compared without case; a boolean or number,
     compared exactly; or an array of any of these, one of which matches. */
  function toPattern(value) {
    if (value instanceof RegExp) return value;
    if (typeof value === 'string') {
      const m = /^\/(.*)\/([a-z]*)$/.exec(value);
      if (m) return new RegExp(m[1], m[2]);
    }
    return value;
  }

  function matchesValue(expected, actual) {
    if (Array.isArray(expected)) return expected.some((e) => matchesValue(e, actual));
    const pattern = toPattern(expected);
    if (pattern instanceof RegExp) return typeof actual === 'string' && pattern.test(actual);
    if (typeof pattern === 'string') return typeof actual === 'string' && actual.toLowerCase() === pattern.toLowerCase();
    return pattern === actual;
  }

  /* `when` keys: platform, model, mobile, gpu, brand, and the bounds
     maxDeviceMemory, maxCores, minDeviceMemory, minCores. Every key given must
     match. A signal the browser does not report never matches, so a rule naming
     a model does not catch a browser that hides its model. */
  function ruleMatches(rule, signals) {
    const when = (rule && rule.when) || {};
    for (const [key, expected] of Object.entries(when)) {
      const s = signals || {};
      switch (key) {
        case 'platform': case 'model': case 'gpu': case 'mobile':
          if (!matchesValue(expected, s[key])) return false; break;
        case 'brand':
          if (!(s.brands || []).some((b) => matchesValue(expected, b))) return false; break;
        case 'maxDeviceMemory': if (!(s.deviceMemory <= expected)) return false; break;
        case 'minDeviceMemory': if (!(s.deviceMemory >= expected)) return false; break;
        case 'maxCores': if (!(s.cores <= expected)) return false; break;
        case 'minCores': if (!(s.cores >= expected)) return false; break;
        default: return false; /* An unknown key never matches, rather than being ignored. */
      }
    }
    return true;
  }

  /* ---------- resolution ---------- */

  /* Resolve the tier for one scope.
   *
   *   requested  'baseline' | 'full' | 'lite' | 'auto'. Anything else is
   *              treated as 'baseline', because baseline is the approved look.
   *   rules      The product's device rules, first match wins:
   *              [{ when: { platform: 'Android', model: '/^Pixel 6/' }, tier: 'lite' }]
   *              A rule applies to every request except 'baseline', so a
   *              product asking for 'full' can still send its slow devices to
   *              'lite'.
   *   signals    From collectSignals(), or any object of the same shape.
   *   effects    The scope's effects setting. 'opaque', like reduced
   *              transparency and forced colours in signals, resolves to
   *              baseline whatever was requested.
   *
   * Returns { tier, reason } so a product can show why a device got its tier. */
  function resolveFidelity(options) {
    const o = options || {};
    const requested = REQUESTS.includes(o.requested) ? o.requested : 'baseline';
    const signals = o.signals || {};
    if (requested === 'baseline') return { tier: 'baseline', reason: 'requested' };
    /* Under these settings Prismata already draws no live blur and no optics,
       which is cheaper than lite and leaves full nothing to add, so every
       request renders baseline: the accessibility recipes, exactly. */
    if (signals.reducedTransparency === true || signals.forcedColors === true || o.effects === 'opaque') {
      return { tier: 'baseline', reason: 'accessibility setting' };
    }

    const rules = Array.isArray(o.rules) ? o.rules : [];
    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i];
      if (rule && TIERS.includes(rule.tier) && ruleMatches(rule, signals)) {
        return { tier: rule.tier, reason: `rule ${i}${rule.name ? ` (${rule.name})` : ''}` };
      }
    }
    if (requested !== 'auto') return { tier: requested, reason: 'requested' };

    if (typeof signals.gpu === 'string' && SOFTWARE_RENDERERS.test(signals.gpu)) return { tier: 'lite', reason: 'software renderer' };
    if (signals.saveData === true) return { tier: 'lite', reason: 'data saver' };
    if (typeof signals.deviceMemory === 'number' && signals.deviceMemory <= 2) return { tier: 'lite', reason: 'device memory' };
    if (signals.mobile === true && typeof signals.cores === 'number' && signals.cores <= 4) return { tier: 'lite', reason: 'low-core mobile' };
    return { tier: 'full', reason: 'auto' };
  }

  /* ---------- signals (browser only) ---------- */

  let gpuCache;
  /* The unmasked renderer string, read once from a throwaway WebGL context that
     is released immediately. Chromium and Safari report it; Firefox reports a
     sanitised name. Never throws. */
  function readGpu() {
    if (gpuCache !== undefined) return gpuCache;
    gpuCache = null;
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
      if (gl) {
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        gpuCache = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    } catch (_) { gpuCache = null; }
    return gpuCache;
  }

  function platformFromUserAgent(ua) {
    if (/Android/i.test(ua)) return 'Android';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
    if (/Windows/i.test(ua)) return 'Windows';
    if (/CrOS/i.test(ua)) return 'Chrome OS';
    if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
    if (/Linux/i.test(ua)) return 'Linux';
    return undefined;
  }

  /* What the browser will say about the device, synchronously. Model is only
     available through collectSignals(), because User-Agent Client Hints return
     it asynchronously, and only Chromium on Android reports one. */
  function collectSignalsSync() {
    if (typeof navigator === 'undefined') return {};
    const nav = navigator;
    const hints = nav.userAgentData;
    const touchMac = /Macintosh/.test(nav.userAgent || '') && nav.maxTouchPoints > 1;
    return {
      platform: (hints && hints.platform) || (touchMac ? 'iOS' : platformFromUserAgent(nav.userAgent || '')),
      mobile: hints ? !!hints.mobile : /Mobi|Android|iPhone|iPad/i.test(nav.userAgent || '') || touchMac,
      brands: hints ? hints.brands.map((b) => b.brand) : [],
      deviceMemory: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined,
      cores: typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined,
      saveData: !!(nav.connection && nav.connection.saveData),
      reducedTransparency: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-transparency: reduce)').matches,
      forcedColors: typeof matchMedia === 'function' && matchMedia('(forced-colors: active)').matches,
      gpu: typeof document !== 'undefined' ? readGpu() : null,
    };
  }

  /* collectSignalsSync() plus the device model, where the browser offers it. */
  async function collectSignals() {
    const signals = collectSignalsSync();
    const hints = typeof navigator !== 'undefined' && navigator.userAgentData;
    if (hints && hints.getHighEntropyValues) {
      try {
        const v = await hints.getHighEntropyValues(['model', 'platformVersion']);
        if (v.model) signals.model = v.model;
        if (v.platformVersion) signals.platformVersion = v.platformVersion;
      } catch (_) { /* Hints refused: the rule simply cannot match on model. */ }
    }
    return signals;
  }

  /* ---------- applying (DOM) ---------- */

  /* Write the tier onto a scope. Baseline removes the attribute, so a page that
     never opts in carries no trace of this module. */
  function applyFidelity(element, tier) {
    if (!element) return;
    if (tier === 'full' || tier === 'lite') element.setAttribute(ATTRIBUTE, tier);
    else element.removeAttribute(ATTRIBUTE);
  }

  /* Whether the shader layer may run inside an element. A harness asks this
     before attaching: lite never runs shaders. */
  function allowsShaders(element) {
    const scope = element && element.closest && element.closest(`[${ATTRIBUTE}]`);
    return !scope || scope.getAttribute(ATTRIBUTE) !== 'lite';
  }

  /* ---------- measured glass refraction (bend) ---------- */

  const BEND = Object.freeze({
    resin: Object.freeze([
      Object.freeze({ shortSide: 24, strength: 27, band: 3.25, falloff: 2.5, softness: 2 }),
      Object.freeze({ shortSide: 32, strength: 26, band: 3.75, falloff: 2.5, softness: 2.5 }),
      Object.freeze({ shortSide: 44, strength: 23, band: 4.75, falloff: 2.25, softness: 3.5 }),
      Object.freeze({ shortSide: 56, strength: 22.5, band: 6.25, falloff: 2.5, softness: 4 }),
      Object.freeze({ shortSide: 72, strength: 21, band: 7.5, falloff: 2.25, softness: 5 }),
      Object.freeze({ shortSide: 96, strength: 21, band: 8.25, falloff: 2.25, softness: 6 }),
      Object.freeze({ shortSide: 300, strength: 21, band: 8.5, falloff: 2.25, softness: 7.5 }),
    ]),
    frost: Object.freeze([
      Object.freeze({ shortSide: 24, strength: 34.75, band: 3.75, falloff: 1.75, softness: 3 }),
      Object.freeze({ shortSide: 32, strength: 37.5, band: 6.5, falloff: 2.875, softness: 3.5 }),
      Object.freeze({ shortSide: 44, strength: 35, band: 8.25, falloff: 2.625, softness: 4.5 }),
      Object.freeze({ shortSide: 56, strength: 34, band: 9.5, falloff: 2.375, softness: 6 }),
      Object.freeze({ shortSide: 72, strength: 32.75, band: 11.75, falloff: 2.25, softness: 7.5 }),
      Object.freeze({ shortSide: 96, strength: 32.5, band: 12.75, falloff: 2.125, softness: 8.5 }),
      Object.freeze({ shortSide: 300, strength: 32.5, band: 13.75, falloff: 2.2, softness: 9.5 }),
    ]),
  });

  function bendParams(material, shortSide) {
    const table = BEND[material === 'frost' ? 'frost' : 'resin'];
    if (shortSide <= table[0].shortSide) return table[0];
    const last = table[table.length - 1];
    if (shortSide >= last.shortSide) return last;
    for (let i = 0; i < table.length - 1; i++) {
      const a = table[i];
      const b = table[i + 1];
      if (shortSide <= b.shortSide) {
        const t = (shortSide - a.shortSide) / (b.shortSide - a.shortSide);
        return {
          shortSide,
          strength: a.strength + (b.strength - a.strength) * t,
          band: a.band + (b.band - a.band) * t,
          falloff: a.falloff + (b.falloff - a.falloff) * t,
          softness: a.softness + (b.softness - a.softness) * t,
        };
      }
    }
    return last;
  }

  function roundedRectSd(x, y, w, h, r) {
    const qx = Math.abs(x - w * 0.5) - (w * 0.5 - r);
    const qy = Math.abs(y - h * 0.5) - (h * 0.5 - r);
    return qx > 0 && qy > 0 ? Math.hypot(qx, qy) - r : Math.max(qx, qy) - r;
  }

  /* Acklam's rational approximation for the inverse standard normal CDF. */
  function invNormCdf(p) {
    if (p <= 0) return -5;
    if (p >= 1) return 5;
    const a1 = -3.969683028665376e+01; const a2 = 2.209460984245205e+02;
    const a3 = -2.759285104469687e+02; const a4 = 1.383577518672690e+02;
    const a5 = -3.066479806614716e+01; const a6 = 2.506628277459239e+00;
    const b1 = -5.447609879822406e+01; const b2 = 1.615858368580409e+02;
    const b3 = -1.556989798598866e+02; const b4 = 6.680131188771972e+01;
    const b5 = -1.328068155288572e+01;
    const c1 = -7.784894002430293e-03; const c2 = -3.223964580411365e-01;
    const c3 = -2.400758277161838e+00; const c4 = -2.549732539343734e+00;
    const c5 = 4.374664141464968e+00; const c6 = 2.938163982698783e+00;
    const d1 = 7.784695709041462e-03; const d2 = 3.224671290700398e-01;
    const d3 = 2.445134137142996e+00; const d4 = 3.754408661907416e+00;
    const pLow = 0.02425;
    if (p < pLow) {
      const q = Math.sqrt(-2 * Math.log(p));
      return (((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6)
        / ((((d1 * q + d2) * q + d3) * q + d4) * q + 1);
    }
    if (p <= 1 - pLow) {
      const q = p - 0.5; const r = q * q;
      return ((((((a1 * r + a2) * r + a3) * r + a4) * r + a5) * r + a6) * q)
        / (((((b1 * r + b2) * r + b3) * r + b4) * r + b5) * r + 1);
    }
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6)
      / ((((d1 * q + d2) * q + d3) * q + d4) * q + 1);
  }

  const blurCache = new Map();
  function cornerBlurField(w, h, r, band, sg) {
    if (sg <= 0) return null;
    const pad = Math.ceil(sg * 3) + 2;
    const reachEdge = r + band + Math.ceil(sg * 3) + 2;
    const fullW = w <= 2 * reachEdge;
    const fullH = h <= 2 * reachEdge;
    const spanX = fullW ? Math.ceil(w) : Math.ceil(reachEdge);
    const spanY = fullH ? Math.ceil(h) : Math.ceil(reachEdge);
    const key = `${fullW ? w : 0}|${fullH ? h : 0}|${r.toFixed(2)}|${sg.toFixed(2)}|${spanX}|${spanY}`;
    const hit = blurCache.get(key);
    if (hit) { blurCache.delete(key); blurCache.set(key, hit); return hit; }
    const W = spanX + 2 * pad;
    const H = spanY + 2 * pad;
    const al = new Float32Array(W * H);
    for (let b = 0; b < H; b++) {
      const Y = b + 0.5 - pad;
      for (let a = 0; a < W; a++) {
        const X = a + 0.5 - pad;
        al[b * W + a] = Math.max(0, Math.min(1, 0.5 - roundedRectSd(X, Y, w, h, r)));
      }
    }
    const g = new Float32Array(2 * pad + 1);
    let total = 0;
    const inv2s2 = 1 / (2 * sg * sg);
    for (let z = -pad; z <= pad; z++) { const v = Math.exp(-z * z * inv2s2); g[z + pad] = v; total += v; }
    const invTotal = 1 / total;
    for (let i = 0; i < g.length; i++) g[i] *= invTotal;
    const T = new Float32Array(W * H);
    for (let b = 0; b < H; b++) {
      const row = b * W;
      for (let a = 0; a < W; a++) {
        let v = 0;
        for (let z = -pad; z <= pad; z++) {
          const x = a + z < 0 ? 0 : a + z >= W ? W - 1 : a + z;
          v += al[row + x] * g[z + pad];
        }
        T[row + a] = v;
      }
    }
    for (let a = 0; a < W; a++) {
      for (let b = 0; b < H; b++) {
        let v = 0;
        for (let z = -pad; z <= pad; z++) {
          const y = b + z < 0 ? 0 : b + z >= H ? H - 1 : b + z;
          v += T[y * W + a] * g[z + pad];
        }
        al[b * W + a] = v;
      }
    }
    const entry = { al, W, H, pad, spanX, spanY, fullW, fullH };
    if (blurCache.size >= 64) blurCache.delete(blurCache.keys().next().value);
    blurCache.set(key, entry);
    return entry;
  }

  function bendDepthAndMag(x, y, w, h, r, p, field) {
    const qx = Math.abs(x - w * 0.5) - (w * 0.5 - r);
    const qy = Math.abs(y - h * 0.5) - (h * 0.5 - r);
    const raw = -(qx > 0 && qy > 0 ? Math.hypot(qx, qy) - r : Math.max(qx, qy) - r);
    const sg = p.softness;
    if (raw <= 0 || raw > 30 || raw > p.band + 3 * sg + 1) return 0;
    let depth = raw;
    if (field) {
      const mx = field.fullW ? x : (x <= w * 0.5 ? x : w - x);
      const my = field.fullH ? y : (y <= h * 0.5 ? y : h - y);
      const straightX = !field.fullW && mx > r + 3 * sg;
      const straightY = !field.fullH && my > r + 3 * sg;
      if (!(straightX && !field.fullH && my < p.band) && !(straightY && !field.fullW && mx < p.band)) {
        const fx = Math.max(0, Math.min(field.W - 2, mx - 0.5 + field.pad));
        const fy = Math.max(0, Math.min(field.H - 2, my - 0.5 + field.pad));
        const x0 = fx | 0; const y0 = fy | 0;
        const tx = fx - x0; const ty = fy - y0;
        const idx = y0 * field.W + x0;
        const v = (field.al[idx] * (1 - tx) + field.al[idx + 1] * tx) * (1 - ty)
          + (field.al[idx + field.W] * (1 - tx) + field.al[idx + field.W + 1] * tx) * ty;
        depth = Math.max(-1.5, sg * invNormCdf(v < 0.00001 ? 0.00001 : v > 0.99999 ? 0.99999 : v));
      }
    }
    if (depth >= p.band) return 0;
    return p.strength * Math.pow(1 - depth / p.band, p.falloff);
  }

  function bendVector(x, y, w, h, r, p, field) {
    const mag = bendDepthAndMag(x, y, w, h, r, p, field);
    if (mag === 0) return { dx: 0, dy: 0 };
    const ax = 0.5 - x / w;
    const ay = 0.5 - y / h;
    const len = Math.hypot(ax, ay);
    if (len < 1e-9) return { dx: 0, dy: 0 };
    return { dx: mag * (ax / len), dy: mag * (ay / len) };
  }

  function normalizeShape(shape) {
    const w = Math.max(1, Number(shape && shape.width) || 1);
    const h = Math.max(1, Number(shape && shape.height) || 1);
    const r = Math.min(Math.max(0, Number(shape && shape.radius) || 0), w * 0.5, h * 0.5);
    const material = shape && shape.material === 'frost' ? 'frost' : 'resin';
    return { w, h, r, material };
  }

  function bendAt(x, y, shape) {
    const { w, h, r, material } = normalizeShape(shape);
    const p = bendParams(material, Math.min(w, h));
    const field = cornerBlurField(w, h, r, p.band, p.softness);
    return bendVector(x, y, w, h, r, p, field);
  }

  const LITTLE_ENDIAN = (new Uint8Array(new Uint32Array([0x04030201]).buffer))[0] === 1;

  function bendMap(shape) {
    const { w: rawW, h: rawH, r: rawR, material } = normalizeShape(shape);
    const w = Math.max(1, Math.round(rawW));
    const h = Math.max(1, Math.round(rawH));
    const r = Math.min(rawR, w * 0.5, h * 0.5);
    const p = bendParams(material, Math.min(w, h));
    const field = cornerBlurField(w, h, r, p.band, p.softness);
    const data = new Uint8ClampedArray(w * h * 4);
    if (LITTLE_ENDIAN) new Uint32Array(data.buffer).fill(0xff808080);
    else for (let i = 0; i < data.length; i += 4) { data[i] = 128; data[i + 1] = 128; data[i + 2] = 128; data[i + 3] = 255; }

    /* A rounded rectangle is 4-fold symmetric about (w/2, h/2): evaluate depth & magnitude on one
       quadrant only (mirroring mag to the 3 symmetric pixels) and trace tight perimeter strips. */
    const sg = p.softness;
    const cornerBand = Math.ceil(Math.min(Math.max(w, h), p.band + 3 * sg + 1));
    const sideBand = field && (field.fullW || field.fullH) ? cornerBand : Math.ceil(Math.min(30, p.band));
    const halfW = (w + 1) >> 1;
    const halfH = (h + 1) >> 1;
    const cxEnd = field && !field.fullW && !field.fullH ? Math.min(halfW, Math.ceil(r + 3 * sg + 2)) : halfW;
    const cyEnd = field && !field.fullW && !field.fullH ? Math.min(halfH, Math.ceil(r + 3 * sg + 2)) : Math.min(halfH, cornerBand);
    const invW = 1 / w; const invH = 1 / h;

    const maxPx = 4 * (cxEnd * cyEnd + Math.max(0, halfW - cxEnd) * sideBand + Math.max(0, halfH - cyEnd) * sideBand);
    const cap = Math.min(w * h, Math.max(64, maxPx));
    const hitOff = new Int32Array(cap);
    const hitDx = new Float32Array(cap);
    const hitDy = new Float32Array(cap);
    let count = 0;
    let maxAbs = 1;

    const emit4 = (x, y, mag) => {
      const mx = w - 1 - x; const my = h - 1 - y;
      const push = (px, py) => {
        const ax = 0.5 - (px + 0.5) * invW;
        const ay = 0.5 - (py + 0.5) * invH;
        const len = Math.hypot(ax, ay);
        if (len < 1e-9) return;
        const dx = mag * (ax / len); const dy = mag * (ay / len);
        const adx = dx < 0 ? -dx : dx; const ady = dy < 0 ? -dy : dy;
        if (adx > maxAbs) maxAbs = adx;
        if (ady > maxAbs) maxAbs = ady;
        hitOff[count] = (py * w + px) * 4;
        hitDx[count] = dx; hitDy[count] = dy;
        count++;
      };
      push(x, y);
      if (mx !== x) push(mx, y);
      if (my !== y) {
        push(x, my);
        if (mx !== x) push(mx, my);
      }
    };

    for (let y = 0; y < cyEnd; y++) {
      for (let x = 0; x < cxEnd; x++) {
        const mag = bendDepthAndMag(x + 0.5, y + 0.5, w, h, r, p, field);
        if (mag !== 0) emit4(x, y, mag);
      }
    }
    if (halfW > cxEnd) {
      const yLimit = Math.min(halfH, sideBand);
      for (let y = 0; y < yLimit; y++) {
        const d = y + 0.5;
        if (d < p.band) {
          const mag = p.strength * Math.pow(1 - d / p.band, p.falloff);
          for (let x = cxEnd; x < halfW; x++) emit4(x, y, mag);
        }
      }
    }
    if (halfH > cyEnd) {
      const xLimit = Math.min(halfW, sideBand);
      for (let x = 0; x < xLimit; x++) {
        const d = x + 0.5;
        if (d < p.band) {
          const mag = p.strength * Math.pow(1 - d / p.band, p.falloff);
          for (let y = cyEnd; y < halfH; y++) emit4(x, y, mag);
        }
      }
    }

    const reach = Math.max(1, Math.ceil(maxAbs));
    const inv2Reach = 255 / (2 * reach);
    for (let i = 0; i < count; i++) {
      const off = hitOff[i];
      const rx = Math.round(127.5 + hitDx[i] * inv2Reach);
      const ry = Math.round(127.5 + hitDy[i] * inv2Reach);
      data[off] = rx < 0 ? 0 : rx > 255 ? 255 : rx;
      data[off + 1] = ry < 0 ? 0 : ry > 255 ? 255 : ry;
    }
    return { width: w, height: h, reach, data };
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';
  let defs;
  const filters = new Map();

  function bendDefs() {
    if (defs && defs.isConnected) return defs;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.setAttribute('data-prismata-bend-defs', '');
    defs = document.createElementNS(SVG_NS, 'defs');
    svg.appendChild(defs);
    document.body.appendChild(svg);
    filters.clear();
    return defs;
  }

  /* One filter per quantised size, radius, material, saturation, brightness and
     tier, shared by every element of that shape. Stages in order:
       1. feImage of bendMap(shape);
       2. opaque copy of SourceGraphic (Chromium hands over a partly clear edge);
       3. feDisplacementMap (single pass on baseline; [1, 1.06, 1.12] scales on full);
       4. feColorMatrix saturating with Sketch weights (0.299, 0.587, 0.114) and
          adding (brightness - 1) / 2 to RGB.
     sRGB interpolation keeps the map's values as written. */
  function bendFilter(width, height, radius, material, saturation, brightness, disperse) {
    const w = Math.max(2, Math.round(width / 2) * 2);
    const h = Math.max(2, Math.round(height / 2) * 2);
    const r = Math.round(Math.min(radius, w / 2, h / 2));
    const sat = Number.isFinite(saturation) ? saturation : (material === 'frost' ? 1.25 : 1.65);
    const bri = Number.isFinite(brightness) ? brightness : 1;
    const id = `pr-bend-${material}-${w}x${h}r${r}-s${Math.round(sat * 100)}-b${Math.round(bri * 100)}${disperse ? '-f' : ''}`;
    if (filters.has(id)) return id;

    const map = bendMap({ width: w, height: h, radius: r, material });
    const canvas = document.createElement('canvas');
    canvas.width = map.width; canvas.height = map.height;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(map.width, map.height);
    img.data.set(map.data);
    ctx.putImageData(img, 0, 0);

    const f = document.createElementNS(SVG_NS, 'filter');
    f.setAttribute('id', id);
    f.setAttribute('x', '0'); f.setAttribute('y', '0');
    f.setAttribute('width', String(w)); f.setAttribute('height', String(h));
    f.setAttribute('filterUnits', 'userSpaceOnUse');
    f.setAttribute('primitiveUnits', 'userSpaceOnUse');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    const add = (tag, attrs) => {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      f.appendChild(el);
    };

    add('feImage', { href: canvas.toDataURL('image/png'), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' });
    add('feColorMatrix', { in: 'SourceGraphic', type: 'matrix', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1', result: 'opaque' });
    if (disperse) {
      const channels = [
        ['r', 1, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1'],
        ['g', 1.06, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0 1'],
        ['b', 1.12, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0 1'],
      ];
      for (const [c, k, matrix] of channels) {
        add('feDisplacementMap', { in: 'opaque', in2: 'map', scale: (2 * map.reach * k).toFixed(2), xChannelSelector: 'R', yChannelSelector: 'G', result: `d${c}` });
        add('feColorMatrix', { in: `d${c}`, type: 'matrix', values: matrix, result: c });
      }
      add('feComposite', { in: 'r', in2: 'g', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'rg' });
      add('feComposite', { in: 'rg', in2: 'b', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'displaced' });
    } else {
      add('feDisplacementMap', { in: 'opaque', in2: 'map', scale: (2 * map.reach).toFixed(2), xChannelSelector: 'R', yChannelSelector: 'G', result: 'displaced' });
    }

    const L = [0.299, 0.587, 0.114];
    const off = ((bri - 1) / 2).toFixed(4);
    const row = (n) => [0, 1, 2].map((q) => ((1 - sat) * L[q] + (q === n ? sat : 0)).toFixed(4)).join(' ') + ` 0 ${off}`;
    add('feColorMatrix', { in: 'displaced', type: 'matrix', values: `${row(0)} ${row(1)} ${row(2)} 0 0 0 1 0` });

    bendDefs().appendChild(f);
    filters.set(id, f);
    return id;
  }

  /* Chromium is the only engine that applies Prismata's feImage + feDisplacementMap
     SVG filter through backdrop-filter cleanly. WebKit/Safari ignores url() in
     backdrop-filter, and Firefox 162 renders simple feColorMatrix filters on Android
     but drops backdrop-filter (including blur) when given feImage + feDisplacementMap,
     so bend stays Chromium-only to preserve blurred glass elsewhere. */
  function bendSupported() {
    if (typeof window === 'undefined' || !window.CSS || !CSS.supports) return false;
    const brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
    const isChromium = brands.some((b) => /Chromium|Chrome|Edge/i.test(b.brand))
      || /Chrome|Chromium|Edg\//i.test(navigator.userAgent || '');
    return isChromium && CSS.supports('backdrop-filter', 'url(#a)');
  }

  const OVERLAY_SURFACES = '.pr-overlay, .pr-mirage';
  const PANEL_SURFACES = `.pr-frost, .pr-acrylic, .pr-resin, .pr-glass, .pr-dock, .pr-table-scroll, .pr-frost-haze, .pr-dialog, ${OVERLAY_SURFACES}`;
  const CONTROL_SURFACES = 'button, a.pr-button, .pr-control, .pr-field-shell, .pr-resin-haze, .pr-status, .pr-group, .pr-choice, input[type=checkbox], input[type=radio]';
  const BEND_SURFACES = `${PANEL_SURFACES}, ${CONTROL_SURFACES}`;
  const LIGHT_CONTROLS = 'button, a.pr-button, .pr-control, .pr-field-shell, .pr-resin-haze, .pr-status, .pr-resin, .pr-glass, .pr-dock, .pr-group, .pr-choice.outline';

  function overlayMaterial(element) {
    const style = getComputedStyle(element);
    const name = (style.getPropertyValue('--pr-overlay-name') || '').trim() || 'glimmer';
    if (name === 'glimmer') return 'resin';
    if (name !== 'reverie') return null;
    if (element.matches('dialog')) {
      return element.matches('.pr-frost, .pr-acrylic') ? 'resin' : 'frost';
    }
    return element.querySelector(':scope > .pr-frost, :scope > .pr-acrylic') ? 'resin' : 'frost';
  }

  function hasLiveBackdrop(element) {
    if (element.hasAttribute('data-pr-bend')) return true;
    if (element.matches(OVERLAY_SURFACES)) {
      if (!overlayMaterial(element)) return false;
      const before = getComputedStyle(element, '::before');
      const bf = before.backdropFilter || before.webkitBackdropFilter;
      return !!bf && bf !== 'none';
    }
    if (element.matches(PANEL_SURFACES)) {
      const before = getComputedStyle(element, '::before');
      if (before.content && before.content !== 'none' && before.display !== 'none') {
        const bf = before.backdropFilter || before.webkitBackdropFilter;
        if (bf && bf !== 'none') return true;
      }
    }
    const own = getComputedStyle(element);
    const bf = own.backdropFilter || own.webkitBackdropFilter;
    return !!bf && bf !== 'none';
  }

  function readPropFloat(style, prop, fallback) {
    const raw = (style.getPropertyValue(prop) || '').trim();
    if (!raw) return fallback;
    const num = parseFloat(raw);
    if (!Number.isFinite(num)) return fallback;
    return raw.endsWith('%') ? num / 100 : num;
  }

  function applyShapeBend(material, width, height, radius, style, disperse, setFilter) {
    if (width < 8 || height < 8) return false;
    const blur = readPropFloat(style, material === 'frost' ? '--pr-frost-blur' : '--pr-resin-blur', material === 'frost' ? 40 : 6);
    if (blur <= 0) return false;
    let sat = readPropFloat(style, material === 'frost' ? '--pr-frost-saturation' : '--pr-resin-saturation', material === 'frost' ? 1.25 : 1.65);
    if (sat > 10) sat /= 100;
    const bri = readPropFloat(style, '--pr-glass-brightness', 1);
    const id = bendFilter(width, height, radius, material, sat, bri, disperse);
    setFilter(`blur(${blur}px) url(#${id})`);
    return true;
  }

  function bend(element, disperse) {
    if (element.closest && element.closest('[data-effects=opaque]')) { unbend(element); return false; }
    if (!hasLiveBackdrop(element)) { unbend(element); return false; }
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const material = element.matches(OVERLAY_SURFACES)
      ? overlayMaterial(element)
      : (element.matches('.pr-frost, .pr-acrylic, .pr-frost-haze') ? 'frost' : 'resin');
    if (!material) { unbend(element); return false; }
    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    return applyShapeBend(material, box.width, box.height, radius, style, disperse, (val) => {
      element.style.setProperty('--pr-bend', val);
      element.setAttribute('data-pr-bend', '');
    });
  }

  function unbend(element) {
    element.style.removeProperty('--pr-bend');
    element.removeAttribute('data-pr-bend');
  }

  function unbendDialog(dialog) {
    dialog.style.removeProperty('--pr-overlay-bend');
    dialog.removeAttribute('data-pr-overlay-bend');
  }

  function bendDialog(dialog, disperse) {
    if (!dialog.hasAttribute('open') || (dialog.closest && dialog.closest('[data-effects=opaque]'))) {
      unbendDialog(dialog);
      return false;
    }
    const material = overlayMaterial(dialog);
    if (!material) { unbendDialog(dialog); return false; }
    const w = window.innerWidth || document.documentElement.clientWidth || 0;
    const h = window.innerHeight || document.documentElement.clientHeight || 0;
    const style = getComputedStyle(dialog);
    if (!applyShapeBend(material, w, h, 0, style, disperse, (val) => {
      dialog.style.setProperty('--pr-overlay-bend', val);
      dialog.setAttribute('data-pr-overlay-bend', '');
    })) {
      unbendDialog(dialog);
      return false;
    }
    return true;
  }

  function light(element) {
    if (!element.matches(LIGHT_CONTROLS)) return false;
    if (!hasLiveBackdrop(element) && !element.hasAttribute('data-pr-light')) return false;
    element.setAttribute('data-pr-light', '');
    return true;
  }

  function unenhance(element) {
    unbend(element);
    element.style.removeProperty('--pr-light-x');
    element.style.removeProperty('--pr-light-y');
    element.removeAttribute('data-pr-light');
  }

  /* Specular tracking. While the pointer is over a lensed control, its
     position is written as --pr-light-x / --pr-light-y, at most once a frame.
     Nothing is written while the pointer is elsewhere, so nothing moves at
     rest. */
  function trackSpecular(scope) {
    let frame = 0; let target = null; let x = 0; let y = 0;
    const write = () => {
      frame = 0;
      if (!target) return;
      const box = target.getBoundingClientRect();
      target.style.setProperty('--pr-light-x', `${((x - box.left) / box.width * 100).toFixed(1)}%`);
      target.style.setProperty('--pr-light-y', `${((y - box.top) / box.height * 100).toFixed(1)}%`);
    };
    const move = (event) => {
      const hit = event.target instanceof Element ? event.target.closest('[data-pr-light]') : null;
      if (hit !== target && target) { target.style.removeProperty('--pr-light-x'); target.style.removeProperty('--pr-light-y'); }
      target = hit && scope.contains(hit) ? hit : null;
      x = event.clientX; y = event.clientY;
      if (target && !frame) frame = requestAnimationFrame(write);
    };
    scope.addEventListener('pointermove', move, { passive: true });
    return () => { scope.removeEventListener('pointermove', move); if (frame) cancelAnimationFrame(frame); };
  }

  /* ---------- the frozen atmosphere (lite tier, DOM) ---------- */

  /* The surfaces lite paints from Plastic's atmosphere. */
  const FROZEN = '.pr-frost, .pr-acrylic, .pr-resin, .pr-glass, .pr-dock, .pr-table-scroll, .pr-frost-haze, .pr-dialog, .pr-group';
  const PLASTIC = '.pr-plastic, .pr-foundation';

  /* Size each frozen surface's copy of the atmosphere to its Plastic and offset
     it by the surface's position inside it, so the frozen image lines up with
     the foundation it was taken from. Measured when layout changes (resize,
     the end of a scroll, a surface arriving), never per frame. */
  function freeze(scope) {
    const surfaces = new Set();
    let pending = 0;
    const measure = () => {
      pending = 0;
      const writes = [];
      for (const el of surfaces) {
        if (!el.isConnected) { surfaces.delete(el); continue; }
        const plastic = el.closest(PLASTIC);
        if (!plastic) continue;
        const p = plastic.getBoundingClientRect();
        const b = el.getBoundingClientRect();
        writes.push([el, p, b]);
      }
      for (const [el, p, b] of writes) {
        el.style.setProperty('--pr-lite-w', `${Math.round(p.width)}px`);
        el.style.setProperty('--pr-lite-h', `${Math.round(p.height)}px`);
        el.style.setProperty('--pr-lite-x', `${Math.round(b.left - p.left)}px`);
        el.style.setProperty('--pr-lite-y', `${Math.round(b.top - p.top)}px`);
      }
    };
    const schedule = () => { if (!pending) pending = requestAnimationFrame(measure); };
    const resize = new ResizeObserver(schedule);
    const add = (root) => {
      if (root.nodeType !== 1) return;
      const found = root.matches(FROZEN) ? [root, ...root.querySelectorAll(FROZEN)] : [...root.querySelectorAll(FROZEN)];
      for (const el of found) if (!surfaces.has(el)) { surfaces.add(el); resize.observe(el); }
      for (const p of root.querySelectorAll(PLASTIC)) resize.observe(p);
      const outer = root.closest && root.closest(PLASTIC);
      if (outer) resize.observe(outer);
    };
    add(scope);
    schedule();
    const mutations = new MutationObserver((records) => {
      for (const r of records) for (const n of r.addedNodes) add(n);
      schedule();
    });
    mutations.observe(scope, { childList: true, subtree: true });
    window.addEventListener('resize', schedule, { passive: true });
    /* A surface inside a scroller moves relative to its Plastic. It is realigned
       when the scroll ends rather than on every scroll event. */
    document.addEventListener('scrollend', schedule, { capture: true, passive: true });
    return () => {
      if (pending) cancelAnimationFrame(pending);
      mutations.disconnect(); resize.disconnect();
      window.removeEventListener('resize', schedule);
      document.removeEventListener('scrollend', schedule, { capture: true });
      for (const el of surfaces) for (const k of ['w', 'h', 'x', 'y']) el.style.removeProperty(`--pr-lite-${k}`);
      surfaces.clear();
    };
  }

  /* Turn a tier's runtime on inside a scope and keep it current as surfaces
     appear, resize and leave. Returns a function that turns it off.
     - lite: aligns the frozen atmosphere (freeze). Never bends.
     - baseline / full: bends live Resin and Frost surfaces in Chromium when on
       screen (+200px). full adds chromatic dispersion and pointer-tracking
       specular highlight. A no-op under opaque, reduced transparency, or
       forced colours. */
  function enhance(scope, options) {
    /* Both runtimes watch layout; an environment without the observers (a
       test DOM, an old engine) keeps the tier's CSS and skips the runtime. */
    if (!scope || typeof window === 'undefined' || typeof ResizeObserver === 'undefined' || typeof MutationObserver === 'undefined') return () => {};
    const tierOf = () => (scope.closest(`[${ATTRIBUTE}]`) || scope).getAttribute(ATTRIBUTE) || 'baseline';
    const tier = tierOf();
    if (tier === 'lite') return freeze(scope);
    if (tier !== 'baseline' && tier !== 'full') return () => {};
    if (scope.closest && scope.closest('[data-effects=opaque]')) return () => {};
    if (window.matchMedia && window.matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)').matches) return () => {};

    const opts = options || {};
    const isFull = tier === 'full';
    const useDispersion = isFull && opts.dispersion !== false;
    const useSpecular = isFull && opts.specular !== false;
    const bending = bendSupported();
    const stopSpecular = useSpecular ? trackSpecular(scope) : () => {};

    const tracked = new Set();
    const active = new Set();
    const dialogs = new Set();
    const nearViewport = (el) => {
      const b = el.getBoundingClientRect();
      const vw = window.innerWidth || 1440; const vh = window.innerHeight || 900;
      return b.bottom >= -200 && b.top <= vh + 200 && b.right >= -200 && b.left <= vw + 200;
    };

    const activate = (el) => {
      if (bending) {
        if (bend(el, useDispersion)) { active.add(el); resize.observe(el); }
      }
      if (useSpecular) light(el);
    };

    const deactivate = (el) => {
      if (active.delete(el)) resize.unobserve(el);
      unbend(el);
    };

    const resize = new ResizeObserver((entries) => {
      if (!bending) return;
      for (const e of entries) {
        if (!e.target.isConnected || !active.has(e.target)) continue;
        bend(e.target, useDispersion);
      }
    });

    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.target.isConnected) continue;
          if (e.isIntersecting) activate(e.target);
          else deactivate(e.target);
        }
      }, { rootMargin: '200px' })
      : null;

    const considerDialog = (el) => {
      if (!bending || !el.matches || !el.matches('dialog.pr-dialog')) return;
      dialogs.add(el);
      if (el.hasAttribute('open')) bendDialog(el, useDispersion);
      else unbendDialog(el);
    };

    const consider = (el) => {
      considerDialog(el);
      if (tracked.has(el) || !el.matches(BEND_SURFACES)) return;
      if (el.closest && el.closest('[data-effects=opaque]')) return;
      if (!hasLiveBackdrop(el)) return;
      tracked.add(el);
      if (io) {
        io.observe(el);
        if (nearViewport(el)) activate(el);
      } else {
        activate(el);
      }
    };

    const sweep = (root) => {
      if (!root || root.nodeType !== 1) return;
      consider(root);
      for (const el of root.querySelectorAll(BEND_SURFACES)) consider(el);
      for (const d of root.querySelectorAll('dialog.pr-dialog')) considerDialog(d);
    };
    sweep(scope);

    const onWindowResize = () => {
      if (!bending) return;
      for (const d of dialogs) {
        if (!d.isConnected) { dialogs.delete(d); continue; }
        if (d.hasAttribute('open')) bendDialog(d, useDispersion);
      }
    };
    if (bending) window.addEventListener('resize', onWindowResize, { passive: true });

    const refreshAll = () => {
      for (const el of [...active]) bend(el, useDispersion);
      for (const el of [...tracked]) {
        if (!active.has(el) && el.matches(OVERLAY_SURFACES) && hasLiveBackdrop(el) && (!io || nearViewport(el))) activate(el);
      }
      for (const el of scope.querySelectorAll(OVERLAY_SURFACES)) consider(el);
      for (const d of dialogs) if (d.isConnected) bendDialog(d, useDispersion);
    };

    const mutations = new MutationObserver((records) => {
      let overlayChanged = false;
      for (const r of records) {
        if (r.type === 'attributes') {
          if (r.attributeName === 'open' && r.target instanceof Element && r.target.matches('dialog.pr-dialog')) {
            considerDialog(r.target);
            consider(r.target);
            continue;
          }
          if (r.attributeName === 'data-prismata-overlay') { overlayChanged = true; continue; }
          for (const el of [...tracked]) {
            if (el.closest && el.closest('[data-effects=opaque]')) unenhance(el);
          }
          for (const d of dialogs) {
            if (d.closest && d.closest('[data-effects=opaque]')) unbendDialog(d);
          }
          continue;
        }
        for (const n of r.addedNodes) sweep(n);
        for (const n of r.removedNodes) {
          if (n.nodeType !== 1) continue;
          for (const d of [n, ...n.querySelectorAll('dialog.pr-dialog')]) {
            dialogs.delete(d);
            unbendDialog(d);
          }
          for (const el of [n, ...n.querySelectorAll('[data-pr-bend], [data-pr-light]')]) {
            tracked.delete(el);
            active.delete(el);
            if (io) io.unobserve(el);
            resize.unobserve(el);
          }
        }
      }
      if (overlayChanged && bending) refreshAll();
    });
    mutations.observe(scope, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-effects', 'open', 'data-prismata-overlay'] });
    if (document.documentElement !== scope) {
      mutations.observe(document.documentElement, { attributes: true, attributeFilter: ['data-effects', 'data-prismata-overlay'] });
    }

    return () => {
      if (bending) window.removeEventListener('resize', onWindowResize);
      stopSpecular();
      mutations.disconnect();
      if (io) io.disconnect();
      resize.disconnect();
      for (const el of tracked) unenhance(el);
      for (const d of dialogs) unbendDialog(d);
      tracked.clear();
      active.clear();
      dialogs.clear();
    };
  }

  return {
    TIERS, REQUESTS, ATTRIBUTE, SOFTWARE_RENDERERS,
    resolveFidelity, ruleMatches, matchesValue,
    collectSignals, collectSignalsSync,
    applyFidelity, allowsShaders,
    bendSupported, enhance, BEND, bendAt, bendMap,
  };
});
