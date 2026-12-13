/* Prismata headless core: fidelity tiers.
 *
 * Prismata renders at one of three fidelities. The tier decides how much of the
 * GPU the materials may use; it never changes the material hierarchy, the
 * geometry or a contrast pair.
 *
 *   baseline  The approved appearance (17 September 2026). The default.
 *   full      For desktops with a hardware GPU, integrated included. Resin
 *             gains Liquid Glass edge lensing with rim dispersion (Chromium)
 *             and a specular highlight that follows the pointer while it is
 *             over the control. Shaders run as in baseline.
 *   lite      For devices that cannot afford live backdrop filters. Frost and
 *             free-standing Resin are painted from a frozen copy of Plastic's
 *             atmosphere, the way Mica samples the wallpaper once instead of
 *             blurring live; controls above them drop their own blur, because
 *             what is behind them is already smooth. Mirage uses its opaque
 *             scrim. Shaders do not run.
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

  /* ---------- the Liquid Glass lens (full tier, DOM) ---------- */

  /* The lens's numbers, in one place. The SVG filter below reads them, and
     tools/build-surface-recipes.cjs publishes them in surface-recipes.json
     (`fidelity.full.lens`) so a native port (Metal, AGSL, WGSL) builds the same
     lens rather than reading this file.

       band         how far in from the boundary the lens acts, as a fraction of
                    the short side, clamped to [min, max] px
       falloff      the displacement's weight across the band, t from the edge
                    (0) to the band's inner end (1): (1 - t)^2
       displacement the largest offset, as a multiple of the band
       dispersion   red, green and blue offsets relative to the largest; the
                    spread is what splits light at the rim
       rimExponent  the band's weight is raised to this power before it masks
                    the lensed image, so detail fades into the interior early
       rimSoftness  the blur, px, of the image the rim lenses
       interior     the interior is the material's own blur, so a label reads
                    exactly as in baseline */
  const LENS = Object.freeze({
    band: Object.freeze({ fraction: 0.3, min: 4, max: 16 }),
    falloff: '(1 - t)^2',
    displacement: 1.25,
    dispersion: Object.freeze([1, 1.06, 1.12]),
    rimExponent: 2.2,
    rimSoftness: 2.6,
    interior: 'var(--pr-resin-blur)',
  });

  /* Edge lensing, as the shader manifest's optical model describes it: the
     displacement is concentrated in a band just inside the boundary and falls
     off steeply, so the centre stays optically clear. Each pixel of the map
     points inward along the surface normal, scaled by (1 - t)^2 across the
     band. Encoded for feDisplacementMap: 0.5 is no displacement. */
  function lensMap(width, height, radius, band) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const r = Math.min(radius, w / 2, h / 2);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const hx = w / 2 - r; const hy = h / 2 - r;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x + 0.5 - w / 2; const py = y + 0.5 - h / 2;
        const qx = Math.abs(px) - hx; const qy = Math.abs(py) - hy;
        let nx; let ny; let d;
        if (qx > 0 && qy > 0) {
          const len = Math.hypot(qx, qy) || 1;
          d = len - r; nx = Math.sign(px) * qx / len; ny = Math.sign(py) * qy / len;
        } else if (qx > qy) {
          d = qx - r; nx = Math.sign(px); ny = 0;
        } else {
          d = qy - r; nx = 0; ny = Math.sign(py);
        }
        const t = Math.min(1, Math.max(0, -d / band));
        const m = d > 0 ? 0 : (1 - t) * (1 - t);
        const i = (y * w + x) * 4;
        img.data[i] = Math.round((0.5 - nx * m * 0.5) * 255);
        img.data[i + 1] = Math.round((0.5 - ny * m * 0.5) * 255);
        img.data[i + 2] = Math.round(m * 255); /* the band's weight, used as the rim mask */
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL('image/png');
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';
  let defs;
  const filters = new Map();

  function lensDefs() {
    if (defs && defs.isConnected) return defs;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.setAttribute('data-prismata-lens-defs', '');
    defs = document.createElementNS(SVG_NS, 'defs');
    svg.appendChild(defs);
    document.body.appendChild(svg);
    filters.clear();
    return defs;
  }

  /* One filter per quantised size, radius and blur, shared by every element of
     that shape. The filter does Resin's blur itself, so it can treat the rim
     differently from the interior:
       - the interior is the backdrop blurred by Resin's own radius, exactly
         as baseline draws it, so a label reads the same;
       - the band inside the rim shows the backdrop lensed instead: displaced
         inward along the normal, softened only slightly so detail survives,
         with the three channels displaced by slightly different amounts so
         the steepest part of the curve disperses into colour.
     A lens over a blurred field would have little left to bend; this is why
     Liquid Glass reads as glass at the edge and as a calm surface inside.
     sRGB interpolation keeps the map's values as written. */
  function lensFilter(width, height, radius, blur) {
    const w = Math.round(width / 2) * 2; const h = Math.round(height / 2) * 2;
    const r = Math.round(Math.min(radius, w / 2, h / 2));
    const sigma = Math.max(0, Math.round(blur));
    const id = `pr-lens-${w}x${h}r${r}b${sigma}`;
    if (filters.has(id)) return id;
    const band = Math.max(LENS.band.min, Math.min(LENS.band.max, Math.min(w, h) * LENS.band.fraction));
    const scale = band * LENS.displacement;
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
    add('feImage', { href: lensMap(w, h, r, band), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' });
    /* The backdrop Chromium hands the filter is partly transparent at the
       element's edge. Splitting a partly transparent image into channels and
       adding them back darkens it, so the split runs on an opaque copy and the
       original alpha is restored at the end. */
    add('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: sigma, edgeMode: 'duplicate', result: 'interior' });
    add('feColorMatrix', { in: 'map', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0', result: 'bandwide' });
    /* The rim shows lensed detail only in its outer part: the band's weight is
       raised to the power 2.2, so detail fades into the interior's blur well
       before the band ends. With the full band, a line crossing the rim stopped
       at the blur as a visible bead (seen in Chrome on 28 November 2026). */
    const thin = document.createElementNS(SVG_NS, 'feComponentTransfer');
    thin.setAttribute('in', 'bandwide'); thin.setAttribute('result', 'band');
    const fa = document.createElementNS(SVG_NS, 'feFuncA');
    fa.setAttribute('type', 'gamma'); fa.setAttribute('amplitude', '1'); fa.setAttribute('exponent', String(LENS.rimExponent)); fa.setAttribute('offset', '0');
    thin.appendChild(fa); f.appendChild(thin);
    add('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: LENS.rimSoftness, edgeMode: 'duplicate', result: 'soft' });
    add('feColorMatrix', { in: 'soft', type: 'matrix', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1', result: 'opaque' });
    const channels = [['r', LENS.dispersion[0], '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1'], ['g', LENS.dispersion[1], '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0 1'], ['b', LENS.dispersion[2], '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0 1']];
    for (const [c, k, matrix] of channels) {
      add('feDisplacementMap', { in: 'opaque', in2: 'map', scale: (scale * k).toFixed(2), xChannelSelector: 'R', yChannelSelector: 'G', result: `d${c}` });
      add('feColorMatrix', { in: `d${c}`, type: 'matrix', values: matrix, result: c });
    }
    add('feComposite', { in: 'r', in2: 'g', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'rg' });
    add('feComposite', { in: 'rg', in2: 'b', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'rgb' });
    add('feComposite', { in: 'rgb', in2: 'band', operator: 'in', result: 'rim' });
    add('feComposite', { in: 'rim', in2: 'interior', operator: 'over', result: 'glass' });
    add('feComposite', { in: 'glass', in2: 'SourceGraphic', operator: 'in' });
    lensDefs().appendChild(f);
    filters.set(id, f);
    return id;
  }

  /* Chromium is the only engine that applies an SVG filter through
     backdrop-filter. Elsewhere a url() would make the whole declaration
     invalid and remove the blur, so the lens is never offered there. */
  function lensSupported() {
    if (typeof window === 'undefined' || !window.CSS || !CSS.supports) return false;
    const brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
    return brands.some((b) => /Chromium/i.test(b.brand)) && CSS.supports('backdrop-filter', 'url(#a)');
  }

  /* The Resin coat, wherever core paints it. An element is lensed only if, as
     rendered, it actually has a backdrop filter: Resin inside Resin has none
     (materials.md, "Resin never contains Resin"), and neither does anything
     under reduced transparency or the opaque effects setting. */
  const RESIN = 'button, a.pr-button, .pr-control, .pr-field-shell, .pr-resin-haze, .pr-status, .pr-resin, .pr-glass, .pr-dock, .pr-group, .pr-choice.outline';

  /* Whether an element is Resin as rendered: it has a backdrop filter now, or
     was already marked (and is being resized). */
  function isResin(element, style) {
    if (element.hasAttribute('data-pr-light')) return true;
    const filter = style.backdropFilter || style.webkitBackdropFilter;
    return !!filter && filter !== 'none';
  }

  function lens(element) {
    const style = getComputedStyle(element);
    if (!isResin(element, style)) return false;
    const box = element.getBoundingClientRect();
    if (box.width < 8 || box.height < 8) return false;
    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    /* Resin's own blur radius, resolved for this element's scope. CSS blur(n)
       is a Gaussian with standard deviation n. */
    const blur = parseFloat(style.getPropertyValue('--pr-resin-blur')) || 6;
    const id = lensFilter(box.width, box.height, radius, blur);
    element.style.setProperty('--pr-lens', `url(#${id})`);
    element.setAttribute('data-pr-lens', '');
    element.setAttribute('data-pr-light', '');
    return true;
  }

  /* The specular highlight alone, for engines without the lens. */
  function light(element) {
    if (!isResin(element, getComputedStyle(element))) return false;
    element.setAttribute('data-pr-light', '');
    return true;
  }

  function unlens(element) {
    element.style.removeProperty('--pr-lens');
    element.style.removeProperty('--pr-light-x');
    element.style.removeProperty('--pr-light-y');
    element.removeAttribute('data-pr-lens');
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
  const FROZEN = '.pr-frost, .pr-acrylic, .pr-resin, .pr-glass, .pr-dock, .pr-table-scroll, .pr-group';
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
     - lite: aligns the frozen atmosphere (freeze).
     - full: the specular highlight on every Resin control, and in Chromium the
       Liquid Glass lens on every Resin surface. A no-op under reduced
       transparency or forced colours.
     - baseline: nothing. */
  function enhance(scope) {
    /* Both runtimes watch layout; an environment without the observers (a
       test DOM, an old engine) keeps the tier's CSS and skips the runtime. */
    if (!scope || typeof window === 'undefined' || typeof ResizeObserver === 'undefined' || typeof MutationObserver === 'undefined') return () => {};
    const tierOf = () => (scope.closest(`[${ATTRIBUTE}]`) || scope).getAttribute(ATTRIBUTE);
    if (tierOf() === 'lite') return freeze(scope);
    if (tierOf() !== 'full') return () => {};
    if (window.matchMedia && window.matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)').matches) return () => {};
    const lensing = lensSupported();
    const stopSpecular = trackSpecular(scope);

    const seen = new Set();
    const resize = new ResizeObserver((entries) => {
      if (lensing) for (const e of entries) if (e.target.isConnected) lens(e.target);
    });
    const consider = (el) => {
      if (seen.has(el) || !el.matches(RESIN)) return;
      if (lensing ? lens(el) : light(el)) { seen.add(el); if (lensing) resize.observe(el); }
    };
    const sweep = (root) => {
      if (root.nodeType !== 1) return;
      consider(root);
      for (const el of root.querySelectorAll(RESIN)) consider(el);
    };
    sweep(scope);
    const mutations = new MutationObserver((records) => {
      for (const r of records) {
        for (const n of r.addedNodes) sweep(n);
        for (const n of r.removedNodes) {
          if (n.nodeType !== 1) continue;
          for (const el of [n, ...n.querySelectorAll('[data-pr-light]')]) if (seen.delete(el)) resize.unobserve(el);
        }
      }
    });
    mutations.observe(scope, { childList: true, subtree: true });
    return () => {
      stopSpecular(); mutations.disconnect(); resize.disconnect();
      for (const el of seen) unlens(el);
      seen.clear();
    };
  }

  return {
    TIERS, REQUESTS, ATTRIBUTE, SOFTWARE_RENDERERS,
    resolveFidelity, ruleMatches, matchesValue,
    collectSignals, collectSignalsSync,
    applyFidelity, allowsShaders,
    lensMap, lensSupported, enhance, LENS,
  };
});
