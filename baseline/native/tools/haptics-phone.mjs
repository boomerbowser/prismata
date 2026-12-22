// Serves the previews, and plays the haptic patterns on an attached Android phone at their real strengths. A web page can
// only switch a phone's motor on and off; the phone's own shell can set the strength, so the page asks this and this asks
// the shell. Nothing is installed on the phone. It listens on this computer only, and takes cue names and numbers only.
//   node baseline/native/tools/haptics-phone.mjs [serial]      then open http://localhost:8792/haptics.html on the phone
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { landed } from './synth.mjs'; import { raw } from './haptic-forms.mjs'; const wave = (p) => raw(p).wave;
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PORT = 8792, ADB = process.env.ADB || 'adb', H = JSON.parse(fs.readFileSync(path.join(HERE, '../record/native.json'), 'utf8')).haptics;
const serial = process.argv[2] || execFileSync(ADB, ['devices'], { encoding: 'utf8' }).split('\n').slice(1).map((l) => l.split('\t')).find((l) => l[1] === 'device')?.[0];
if (!serial) { console.error('No phone attached.'); process.exit(1); }
execFileSync(ADB, ['-s', serial, 'reverse', `tcp:${PORT}`, `tcp:${PORT}`]);
let sh; const shell = () => { if (!sh || sh.exitCode !== null) { sh = spawn(ADB, ['-s', serial, 'shell'], { stdio: ['pipe', 'ignore', 'ignore'] }); sh.stdin.on('error', () => {}); } return sh.stdin; };
// 18 is USAGE_TOUCH: the person's own touch feedback setting rules it, as it would in an application
const buzz = (what) => shell().write(`cmd vibrator_manager synced -B -u 18 -d prismata ${what}\n`), num = (v, lo, hi) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : lo);
const PRIM = { CLICK: 1, THUD: 2, SPIN: 3, QUICK_RISE: 4, SLOW_RISE: 5, QUICK_FALL: 6, TICK: 7, LOW_TICK: 8 };
const play = (c, k, land) => { if (c.a30 !== '*') return buzz('primitives ' + c.a30.split(', ').map((q) => { const [n, s] = q.split(' '); return `-s ${Math.min(1, s / 100 * k).toFixed(2)} ${PRIM[n]}`; }).join(' ')); buzz('waveform -a ' + (land ? wave(landed(c, land).pattern) : c.wave).map(([ms, a]) => `${ms} ${Math.min(255, Math.round(a * k))}`).join(' ')); };
http.createServer((q, r) => { const u = new URL(q.url, 'http://localhost'), P = u.searchParams, end = (code, body, type = 'text/plain') => { r.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); r.end(body); };
  if (u.pathname === '/phone') return end(200, 'ready');
  if (u.pathname === '/play') { const c = H.cues.find((x) => x.id === P.get('id')); if (!c) return end(404, ''); play(c, num(P.get('k'), 0, 1.5), P.get('land') === 'true' || num(P.get('land'), 0, 2000)); return end(204); }
  if (u.pathname === '/slip') { buzz(`waveform -a ${Math.round(num(P.get('ms'), 5, 20))} ${Math.round(num(P.get('a'), 0, 255))}`); return end(204); }
  const f = { '/': 'index.html', '/index.html': 'index.html', '/haptics.html': 'haptics.html' }[u.pathname]; return f ? end(200, fs.readFileSync(path.join(HERE, 'preview', f)), 'text/html; charset=utf-8') : end(404, ''); })
  .listen(PORT, '127.0.0.1', () => console.log(`Phone ${serial}: http://localhost:${PORT}/haptics.html`));
