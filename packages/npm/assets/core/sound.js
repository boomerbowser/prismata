/* Prismata sound: the renderer and the player.
 *
 * Optional. Nothing else in Prismata loads this file, and it holds no sound itself: it turns the
 * recipes in tokens/sounds.json into samples. Meridian approved those recipes as they sound here,
 * so a port is checked against assets/sounds/, which this function wrote.
 *
 * Renders one cue from additions.json into samples. A cue is a small performance, built the way a Foley
 * artist builds one: in passes (the hand, the travel, the contact, the settling), each on a prop chosen
 * for its attack, weight, texture and decay. Shared by the data step, the check and the preview page.
 *   strike   a prop touched for tc ms. It rings in the modes of a free plate and loses exp(-(pi f eta + hold) t).
 *            A long, soft contact (skin, felt) leaves the high modes asleep: that is most of what soft means.
 *   slide    one surface travelling over another. Its brightness and loudness follow its speed.
 *   crush    many tiny breaks under a palm. peel: a surface letting go in small slips.
 *   tone     the gentle library's only sound: a smooth swell with no edge, no noise and no source to name.
 * Each lands in an element that has a volume of its own: contact, weight (the table beneath), travel, texture, tone.
 * mix: { elements: { contact: 1, … } }, each 0 to 1.5. The level is set before it, so at 1 nothing changes.
 * take: which performance this is. No two are identical, as no two real ones are.
 * mix.land: when the animation beside it arrives, in ms (true: at the cue's own animation). See landed().
 * where: 'sheet' when a sheet plays the cue; sound.travel says which cues have their travel turned down, and by how much.
 *
 * Usable as a plain <script> (attaches to PrismataCore) or via require().
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.PrismataCore = root.PrismataCore || {}).sound = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* The rate the recipes were approved at. Noise is made sample by sample, so another rate is
     another balance between travel and contact: render at this one and let the device resample. */
  const RATE = 48000;

  /* A contact belongs to the moment its animation arrives: the catch when the thumb gets there, the rest
     when the sheet does. cue.lands says which moments those are (`from`) and when its own animation reaches
     them (`at`). What leads up to a contact stretches to meet it, and gets quieter as it gets longer, so the
     whole carries no more travel than before; what follows a contact keeps its distance from it. Works on a
     cue's events and on a haptic's pattern alike. land: true, or the ms another animation takes to arrive.
     Without one, or where motion is reduced, the cue plays as written, close together. */
  function landed(cue, land) {
    const l = cue.lands; if (!l || !land) return cue;
    const A = l.from, B = (land === true ? l.at : l.at.map((v) => v + land - l.at[0])).map((v, i) => Math.max(v, A[i])), by = B.map((v, i) => v - A[i]);
    const move = (a, b) => { let k = -1; A.forEach((v, i) => { if (a >= v - 12) k = i; }); if (k + 1 < A.length && k >= 0 && b > a && b >= A[k + 1] - 20) k += 1; if (k >= 0) return [a + by[k], b + by[k]]; const s = B[0] / A[0]; return [a * s, b >= A[0] - 20 ? b + by[0] : b * s]; };
    const event = (e) => { if (e.kind === 'tone') return e; const long = e.ms != null, [a, b] = move(e.at, long ? e.at + e.ms : e.to != null ? e.to : e.at), out = { ...e, at: Math.round(a) }; if (e.to != null && !long) out.to = Math.round(b); if (long) { const s = (b - a) / e.ms; out.ms = Math.round(b - a); if (e.kind === 'slide') out.gain = e.gain / Math.sqrt(s); else if (e.every) out.every = e.every * s; } return out; };
    const main = !cue.events || cue.events.some((e) => e.kind !== 'tone'), out = { ...cue }; if (!main) return cue; for (const key of ['events', 'pattern']) if (cue[key]) out[key] = cue[key].map(event); if (cue.ms) out.ms = cue.ms + by[by.length - 1]; return out;
  }

  function render(sound, id, rate, take, where, mix) {
    const c = landed(sound.cues.find((q) => q.id === id), mix && mix.land), n = Math.ceil((c.ms + 30) / 1000 * rate), out = new Float32Array(n), bus = {}, to = (name) => bus[name] || (bus[name] = new Float32Array(n)), db = (v) => Math.pow(10, v / 20);
    let seed = 97 + (take || 0) * 7919; for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, vary = (v) => 1 + (take ? (rnd() * 2 - 1) * v : 0);
    const at = (ms) => Math.max(0, Math.floor(ms * vary(mix && mix.land ? 0.03 * Math.min(1, 150 / (ms || 1)) : 0.03) / 1000 * rate)), M = [13.49, 19.79, 24.43, 35.02, 36.1, 61.53, 63.69, 69.27, 77.59, 105.5, 109.3, 117.1], pitch = vary(0.025);
    const strike = (e) => { const P = sound.props[e.prop], m = sound.materials[P.of], speed = Math.sqrt(m.E * 1e9 / (m.rho * (1 - m.nu * m.nu))), L = P.L * (e.size || 1) / 1000, base = pitch * P.h / 1000 * speed / (2 * Math.PI * Math.sqrt(12) * L * L), tc = e.tc / 1000, i0 = at(e.at), g = e.gain * vary(0.12), push = tc * 0.5;
      M.forEach((mode, k) => { const f = base * mode * (1 + 0.02 * Math.sin(k * 7.3)); if (f > rate * 0.4) return; const x = 2 * f * tc, force = Math.abs(x - 1) < 1e-3 ? Math.PI / 4 : Math.abs(Math.cos(Math.PI * x / 2) / (1 - x * x)) + 0.02 / (1 + x), a = g * force / (1 + k * 0.25), d = Math.PI * f * m.eta + (e.hold || P.hold), w = 2 * Math.PI * f / rate, B = to(e.as || (e.prop === 'table' ? 'weight' : 'contact'));
        for (let i = i0; i < n; i++) { const t = (i - i0) / rate, y = Math.exp(-d * t); if (y < 1e-4) break; const v1 = a * y * Math.sin(w * (i - i0)) * (t < push ? Math.sin(Math.PI / 2 * t / push) : 1); out[i] += v1; B[i] += v1; } }); };
    const SPEED = { across: (q) => Math.sin(Math.PI * Math.min(1, q)) , arrive: (q) => Math.min(1, q / 0.12) * Math.pow(1 - q, 0.8), leave: (q) => Math.pow(q, 1.3) * Math.min(1, (1 - q) / 0.35), gather: (q) => Math.min(1, (1 - q) / 0.06) * (0.25 + 0.75 * q) };
    const slide = (e) => { const i0 = at(e.at), N = Math.floor(e.ms / 1000 * rate), v = SPEED[e.how]; let lo = 0, bp = 0, s1 = 0, g0 = rnd(), g1 = rnd(), ph = 0; for (let i = 0; i < N && i0 + i < n; i++) { const sp = v(i / N), f = 2 * Math.sin(Math.PI * Math.min(0.15, (e.from + (e.to - e.from) * sp) / rate)); ph += (e.grain || 90) * (0.3 + sp) / rate; if (ph >= 1) { ph -= 1; g0 = g1; g1 = rnd(); } const tex = 1 - (e.rough || 0.4) * (g0 + (g1 - g0) * ph), w = rnd() * 2 - 1; lo += f * bp; const hi = w - lo - 1.3 * bp; bp += f * hi; s1 += 0.4 * (bp - s1); const v1 = e.gain * s1 * tex * Math.pow(sp, 1.2); out[i0 + i] += v1; to('travel')[i0 + i] += v1; } };
    const crush = (e) => { let t = e.at; while (t < e.at + e.ms) { const q = (t - e.at) / e.ms, y = Math.pow(Math.sin(Math.PI * Math.pow(q, e.lean || 0.8)), 1.2); strike({ as: 'texture', prop: 'grain', at: t, gain: e.gain * y * (0.2 + 0.8 * rnd()), tc: 0.18 + 0.2 * rnd(), size: 0.9 + 0.9 * rnd() }); t += (0.5 + rnd()) * e.every; } };
    const peel = (e) => { let t = e.at, k = 0; while (t < e.at + e.ms) { const q = (t - e.at) / e.ms; strike({ as: 'texture', prop: e.prop, at: t, gain: e.gain * (0.35 + 0.65 * q), tc: 1.1 - 0.5 * q, size: 1.15 - 0.3 * q, hold: 180 }); t += e.every * (1 - 0.55 * q); k += 1; } };
    const tone = (e) => { const i0 = at(e.at), N = Math.floor(e.ms / 1000 * rate), B = to('tone'); let ph = 0; for (let i = 0; i < N && i0 + i < n; i++) { const q = i / N, r = e.rise / e.ms, y = q < r ? 0.5 - 0.5 * Math.cos(Math.PI * q / r) : Math.pow(0.5 + 0.5 * Math.cos(Math.PI * (q - r) / (1 - r)), 1.3), s = q * q * (3 - 2 * q); ph += 2 * Math.PI * e.from * Math.pow(e.to / e.from, s) / rate; const v1 = e.gain * y * (Math.sin(ph) + 0.12 * Math.sin(2 * ph)); out[i0 + i] += v1; B[i0 + i] += v1; } };
    const DO = { strike, slide, crush, peel, tone }; for (const e of c.events) DO[e.kind](e);
    // the same small room for every cue: three close reflections, quiet and dull, so it happens somewhere
    const finish = (out) => { const dry = out.slice(); for (const r of [[7.3, 0.16], [12.9, 0.1], [19.1, 0.07]]) { const d = Math.round(r[0] / 1000 * rate); let y = 0; for (let i = d; i < n; i++) { y += 0.18 * (dry[i - d] - y); out[i] += y * r[1]; } }
      const k1 = 1 - Math.exp(-2 * Math.PI * sound.soft.above / rate); let a1 = 0, a2 = 0; for (let i = 0; i < n; i++) { a1 += k1 * (out[i] - a1); a2 += k1 * (a1 - a2); out[i] = a2; } // nothing sharp gets through
      const tail = Math.round(n * 0.12); for (let i = 0; i < tail; i++) out[n - 1 - i] *= i / tail; };
    finish(out);
    let s = 0, pk = 0; for (const v of out) { s += v * v; pk = Math.max(pk, Math.abs(v)); } const L = sound.levels, off = L[c.level] - L.cue, k = Math.min(db(L[c.level]) / (Math.sqrt(s / (0.4 * rate)) || 1), db(L.peak + off) / (pk || 1)) * vary(0.08); for (let i = 0; i < n; i++) out[i] *= k;
    // each element's volume is applied after the level is set, so turning one never moves another
    const T = sound.travel, E = (mix && mix.elements) || {}; for (const name of Object.keys(bus)) { const g = (E[name] == null ? 1 : E[name]) * (name === 'travel' && T && T.cues.includes(id) && !((T.not || {})[where] || []).includes(id) ? T.at : 1); if (g !== 1) { finish(bus[name]); for (let i = 0; i < n; i++) out[i] -= bus[name][i] * k * (1 - g); } } return out;
  }

  const library = (sounds, name) => (name === 'gentle' ? { ...sounds, ...sounds.gentle, travel: null } : sounds);

  /* The gain a cue plays at: overall x its material x itself, each 0 to 1.5. Elements are applied
     inside render(), because they change the cue's balance and not only its level. */
  function gainOf(sounds, name, id, volume) {
    const V = volume || {}, c = library(sounds, name).cues.find((q) => q.id === id), of = (group, key) => (V[group] && V[group][key] != null ? V[group][key] : 1);
    if (!c) throw new Error('No Prismata sound cue called "' + id + '".');
    return (V.overall == null ? 1 : V.overall) * of('voices', c.voice) * of('cues', id);
  }

  /* However the volumes are set, no cue passes this. */
  const ceilingOf = (sounds, name) => sounds.volume.range[1] * Math.pow(10, library(sounds, name).levels.peak / 20);

  /* A player over Web Audio. Silent until the product turns it on, and it opens nothing until then.
       const player = createPlayer({ sounds, context: () => new AudioContext(), enabled: true });
       player.play('tap'); const drag = player.hold('swipe'); drag.move(speed); drag.end();
     speed is in points a millisecond. set() takes any of enabled, library, volume and quieter (true while
     other media plays). In the gentle library a repeated cue fades and then rests. */
  function createPlayer(options) {
    const S = options.sounds, now = options.now || (() => (typeof performance === 'object' ? performance.now() : Date.now()));
    let on = !!options.enabled, name = options.library || 'main', volume = options.volume || {}, quieter = false, ctx = null, made = new Map(), last = {}, seen = {};
    const L = () => library(S, name), wake = () => { if (!ctx) ctx = typeof options.context === 'function' ? options.context() : options.context; if (ctx.state === 'suspended') ctx.resume(); return ctx; };
    const buffer = (id, take, where, land) => { const key = [name, id, take, where || '', land || ''].join('|'); if (!made.has(key)) { const s = render(L(), id, RATE, take, where, { ...volume, land }), b = wake().createBuffer(1, s.length, RATE); b.copyToChannel(s, 0); let most = 0; for (const v of s) most = Math.max(most, Math.abs(v)); made.set(key, { b, most }); } return made.get(key); };
    const media = () => (quieter ? Math.pow(10, L().levels.duck / 20) : 1);
    return {
      play(id, how) {
        const { where, land } = typeof how === 'string' ? { where: how } : how || {};
        const c = L().cues.find((q) => q.id === id); if (!c) throw new Error('No Prismata sound cue called "' + id + '".');
        if (!on || !c.events.length) return false;
        let take = 0, ease = 1; const A = L().again;
        if (A) { const t = now(), q = seen[id] || { n: 0, at: -Infinity }; q.n = t - q.at < A.within ? q.n + 1 : t - q.at > A.rested ? 0 : q.n; q.at = t; seen[id] = q; ease = q.n >= A.silentAfter ? 0 : Math.pow(10, -A.quieter * q.n / 20); }
        else { do take = Math.floor(Math.random() * 5); while (take === last[id]); last[id] = take; }
        const level = gainOf(S, name, id, volume) * ease; if (!level) return false;
        const { b, most } = buffer(id, take, where, typeof land === 'number' ? Math.round(land / 10) * 10 : land), n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = b; g.gain.value = Math.min(level, ceilingOf(S, name) / (most || 1)) * media(); n.connect(g); g.connect(ctx.destination); n.start(); return true;
      },
      hold(kind) {
        const H = L().held.find((q) => q.id === kind), level = (volume.overall == null ? 1 : volume.overall) * (volume.held && volume.held[kind] != null ? volume.held[kind] : 1);
        if (!on || !H || !level) return { move() {}, end() {} };
        wake(); const len = ctx.sampleRate * 2, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < len; i++) { y += 0.35 * (Math.random() * 2 - 1 - y); d[i] = y; }
        const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = b; n.loop = true; f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.value = H.from; g.gain.value = 0; n.connect(f); f.connect(g); g.connect(ctx.destination); n.start();
        let v = 0, still = null; const set = () => { const k = Math.min(1, v / 1.6); f.frequency.setTargetAtTime(H.from + (H.to - H.from) * k, ctx.currentTime, 0.03); g.gain.setTargetAtTime(Math.min(1.5, level) * 9 * Math.pow(10, H.level / 20) * Math.pow(k, 1.2) * media(), ctx.currentTime, 0.025); };
        return { move(speed) { v += 0.4 * (Math.max(0, speed) - v); set(); clearTimeout(still); still = setTimeout(() => { v = 0; set(); }, 60); }, end() { clearTimeout(still); g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); n.stop(ctx.currentTime + 0.3); } };
      },
      set(next) { if ('enabled' in next) on = !!next.enabled; if ('quieter' in next) quieter = !!next.quieter; if (next.library && next.library !== name) { name = next.library; made = new Map(); } if (next.volume) { volume = next.volume; made = new Map(); } },
      close() { made = new Map(); if (ctx && ctx.close) ctx.close(); ctx = null; },
    };
  }

  return { RATE, render, landed, library, gainOf, ceilingOf, createPlayer };
});
