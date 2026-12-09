/* Measures what Prismata's materials cost to render, per fidelity tier.
 *
 *   node tools/bench-fidelity.mjs [--tiers baseline,full,lite] [--gpu metal|swiftshader] [--runs 3]
 *
 * Opens tests/fidelity/bench.html in Chromium, scrolls its message list for
 * four seconds with requestAnimationFrame, and records:
 *   - frame intervals (mean, p95, and frames over 20ms, a missed 60Hz frame);
 *   - Chromium's own paint and raster work from a trace, which is where
 *     blur filters, backdrop filters and shadows are paid for.
 * `--gpu metal` uses the machine's GPU through ANGLE (an integrated GPU on the
 * reference laptop). `--gpu swiftshader` renders on the CPU, a stand-in for a
 * weak device. Playwright is resolved from a sibling prismata-react checkout,
 * or from PLAYWRIGHT_FROM (a package.json path). */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { playwrightFrom } from './playwright-from.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const tiers = arg('tiers', 'baseline,full,lite').split(',');
const gpu = arg('gpu', 'metal');
const runs = Number(arg('runs', '3'));
const from = playwrightFrom(root);
console.error(`playwright: ${from}`);
const { chromium } = createRequire(from)('playwright');

const args = gpu === 'metal'
  ? ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist', '--disable-gpu-vsync=false']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

const page = pathToFileURL(path.join(root, 'tests/fidelity/bench.html')).href;
const browser = await chromium.launch({ args });
const renderer = await (async () => {
  const p = await browser.newPage();
  await p.setContent('<canvas id=c></canvas>');
  const r = await p.evaluate(() => {
    const gl = document.getElementById('c').getContext('webgl2');
    const e = gl && gl.getExtension('WEBGL_debug_renderer_info');
    return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown';
  });
  await p.close();
  return r;
})();

const sum = (a) => a.reduce((x, y) => x + y, 0);
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

async function once(tier) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(`${page}?tier=${tier}`);
  if (process.env.EXTRA_CSS) await p.addStyleTag({ content: process.env.EXTRA_CSS });
  await p.waitForTimeout(800);
  const traceFile = path.join(os.tmpdir(), `pr-bench-${tier}-${Date.now()}.json`);
  await browser.startTracing(p, { path: traceFile, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'gpu', 'viz'] });
  const frames = await p.evaluate(() => new Promise((resolve) => {
    const list = document.getElementById('list');
    const out = []; let last = performance.now(); const start = last; let dir = 1;
    function tick(now) {
      out.push(now - last); last = now;
      list.scrollTop += 9 * dir;
      if (list.scrollTop + list.clientHeight >= list.scrollHeight - 2) dir = -1;
      if (list.scrollTop <= 0) dir = 1;
      if (now - start < 4000) requestAnimationFrame(tick); else resolve(out.slice(2));
    }
    requestAnimationFrame(tick);
  }));
  await browser.stopTracing();
  const events = JSON.parse(fs.readFileSync(traceFile, 'utf8')).traceEvents ?? [];
  fs.rmSync(traceFile, { force: true });
  const dur = (names) => sum(events.filter((e) => names.includes(e.name) && e.dur).map((e) => e.dur)) / 1000;
  await p.close();
  return {
    frames: frames.length,
    meanMs: sum(frames) / frames.length,
    p95Ms: pct(frames, 0.95),
    over20: frames.filter((f) => f > 20).length,
    paintMs: dur(['Paint', 'PaintArtifactCompositor::Update', 'Layerize']),
    rasterMs: dur(['RasterTask', 'RasterizerTaskImpl::RunOnWorkerThread', 'TileManager::PrepareTiles']),
    gpuMs: dur(['GPUTask', 'SkiaOutputSurfaceImplOnGpu::FinishPaintCurrentFrame', 'SkiaOutputSurfaceImplOnGpu::DrawRenderPass']),
  };
}

const results = {};
for (const tier of tiers) {
  const rs = [];
  for (let i = 0; i < runs; i++) rs.push(await once(tier));
  const avg = (k) => sum(rs.map((r) => r[k])) / rs.length;
  results[tier] = Object.fromEntries(['frames', 'meanMs', 'p95Ms', 'over20', 'paintMs', 'rasterMs', 'gpuMs'].map((k) => [k, Math.round(avg(k) * 10) / 10]));
}
await browser.close();
console.log(JSON.stringify({ renderer, gpu, runs, results }, null, 1));
