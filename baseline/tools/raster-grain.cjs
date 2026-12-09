// Rasterise core's grain.svg (the Frost grain texture asset) to a 160x160 PNG
// tile for Sketch's pattern fill. Run with a Playwright install on the path:
//   NODE_PATH=../../web/node_modules node tools/raster-grain.cjs [path to core's repository]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const { coreRepo, corePackage } = require('./core-path.cjs');
  const repo = coreRepo(process.argv[2]); console.error(`core: ${repo}`);
  const core = corePackage(repo);
  const svg = fs.readFileSync(path.join(core, 'assets/grain.svg'), 'utf8');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 160, height: 160 }, deviceScaleFactor: 1 });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  const out = path.join(__dirname, '../assets/grain.png'); fs.mkdirSync(path.dirname(out), { recursive: true });
  await p.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: 160, height: 160 } });
  await b.close(); console.log('wrote', out);
})();
