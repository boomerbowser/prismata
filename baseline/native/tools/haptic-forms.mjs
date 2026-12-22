// A haptic pattern in the forms that take raw numbers: Android's strengths, the web's pulses, a controller's two motors.
export const at = (e, t) => (e.k === 't' ? 0 : t >= e.at && t < e.to ? e.i + (e.j - e.i) * (t - e.at) / (e.to - e.at) : 0), tapMs = (e) => Math.round(7 + 13 * (1 - e.s));
export const raw = (P) => { const h = {}; // the forms that take raw numbers, worked out from the pattern
  const end = Math.max(...P.map((e) => (e.k === 't' ? e.at + tapMs(e) : e.to)));
  // Android with strengths, [ms, 0 to 255]. A crisp tap is short, a dull one long; the curve keeps the faintest above what a hand can feel.
  const amp = Array.from({ length: end }, (_, t) => { const tap = P.find((e) => e.k === 't' && t >= e.at && t < e.at + tapMs(e)); return tap ? tap.i : Math.max(...P.map((e) => at(e, Math.floor(t / 6) * 6 + 3))); }).map((v) => Math.round(255 * Math.max(0, v) ** 0.8));
  h.wave = []; for (const v of amp) { const l = h.wave[h.wave.length - 1]; if (l && l[1] === v) l[0]++; else h.wave.push([1, v]); }
  // The web has no strength, only length, so length carries it: a faint slip is 5ms, a wall over 50. A hum is a run of short pulses.
  const on = []; for (const e of P) { if (e.k === 't') on.push([e.at, Math.round(4 + 44 * e.i ** 1.6 * (1.3 - 0.6 * e.s))]); else for (let t = e.at; t + 6 <= e.to; t += 24) { const v = at(e, t); if (v >= 0.1) on.push([t, Math.round(2 + 16 * v)]); } }
  on.sort((x, y) => x[0] - y[0]); h.web = []; let z = 0; for (const [t, ms] of on) { const start = z ? Math.max(z + 6, t) : t; if (h.web.length) h.web.push(start - z); h.web.push(ms); z = start + ms; }
  // Two motors: the low one for weight, the high one for crispness.
  h.pad = P.flatMap((e) => { if (e.k === 't') return [{ at: e.at, ms: Math.round(24 + 36 * e.i), low: +(e.i * (1 - e.s)).toFixed(2), high: +(e.i * e.s).toFixed(2) }]; const r = [], n = Math.max(1, Math.round((e.to - e.at) / 50)), d = (e.to - e.at) / n; for (let q = 0; q < n; q++) { const v = at(e, e.at + d * (q + 0.5)); r.push({ at: Math.round(e.at + d * q), ms: Math.round(d), low: +(v * (1 - e.s)).toFixed(2), high: +(v * e.s).toFixed(2) }); } return r; }).sort((x, y) => x.at - y.at);  return h; };
