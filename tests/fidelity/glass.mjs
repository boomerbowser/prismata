import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { playwrightFrom } from '../../tools/playwright-from.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '../..');
const png = require(path.join(import.meta.dirname, 'png.cjs'));
const { chromium } = createRequire(playwrightFrom(root))('playwright');

const BOX7 = [
  [40, 50, 300, 170, 26, 'resin'],
  [380, 67, 130, 44, 22, 'resin'],
  [380, 130, 200, 44, 22, 'resin'],
  [40, 250, 300, 140, 26, 'frost'],
  [600, 40, 260, 220, 28, 'resin'],
  [400, 290, 180, 100, 50, 'resin'],
  [620, 290, 240, 110, 0, 'resin'],
];

const BOX_NESTED = [
  [40, 50, 340, 170, 34, 'resin'],
  [130, 120, 130, 44, 22, 'resin'],
  [40, 250, 340, 140, 34, 'frost'],
  [130, 300, 130, 44, 22, 'resin'],
];

function diffBoxes(ref, got, boxes) {
  return boxes.map(([x, y, W, H, r, k]) => {
    let outerSum = 0; let outerCount = 0;
    let innerSum = 0; let innerCount = 0;
    let sidesSum = 0; let sidesCount = 0;
    let cornersSum = 0; let cornersCount = 0;
    for (let j = 1; j < H * 2 - 1; j++) {
      for (let i = 1; i < W * 2 - 1; i++) {
        const px = Math.abs(i / 2 - W / 2) - (W / 2 - r);
        const py = Math.abs(j / 2 - H / 2) - (H / 2 - r);
        const cor = px > 0 && py > 0;
        const d = cor ? Math.hypot(px, py) - r : Math.max(px, py) - r;
        if (d > -1) continue;
        const X = x * 2 + i; const Y = y * 2 + j;
        let q = 0;
        for (let n = 0; n < 3; n++) q += Math.abs(ref.d[(Y * ref.w + X) * ref.n + n] - got.d[(Y * got.w + X) * got.n + n]) / 3;
        if (d > -10) {
          outerSum += q; outerCount++;
          if (cor) { cornersSum += q; cornersCount++; } else { sidesSum += q; sidesCount++; }
        } else {
          innerSum += q; innerCount++;
        }
      }
    }
    return {
      material: k,
      outer: outerCount ? outerSum / outerCount : 0,
      inside: innerCount ? innerSum / innerCount : 0,
      sides: sidesCount ? sidesSum / sidesCount : 0,
      corners: cornersCount ? cornersSum / cornersCount : 0,
    };
  });
}

const themeCss = fs.readFileSync(path.join(root, 'packages/npm/assets/prismata-theme.css'), 'utf8');
const coreCss = fs.readFileSync(path.join(root, 'packages/npm/assets/prismata.css'), 'utf8');
const tokensJs = fs.readFileSync(path.join(root, 'packages/npm/assets/tokens.js'), 'utf8');
const prismataJs = fs.readFileSync(path.join(root, 'packages/npm/assets/prismata.js'), 'utf8');
const fidelityJs = fs.readFileSync(path.join(root, 'packages/npm/assets/core/fidelity.js'), 'utf8');

const browser = await chromium.launch();

try {
  for (const mode of ['light', 'dark']) {
    const bgB64 = fs.readFileSync(path.join(import.meta.dirname, `glass-scene-${mode}.png`)).toString('base64');

    /* 1. 7 shapes comparison against Sketch export */
    const p7 = await browser.newPage({ viewport: { width: 900, height: 420 }, deviceScaleFactor: 2 });
    const html7 = `<!doctype html><html lang="en" data-prismata-mode="${mode}"><head><style>${themeCss}\n${coreCss}</style><style>
      body { margin: 0; }
      .box { position: absolute; border: none !important; box-shadow: none !important; padding: 0 !important; min-height: 0 !important; }
      button.box::before, button.box::after { display: none !important; }
    </style></head><body>
      <img src="data:image/png;base64,${bgB64}" style="position:absolute;left:0;top:0;width:900px;height:420px">
      ${BOX7.map(([x, y, w, h, r, k]) => `<div class="box pr-${k} flat" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px"></div>`).join('')}
      <script>${tokensJs}\n${prismataJs}\n${fidelityJs}</script>
      <script>
        for (const [k, v] of Object.entries(Prismata.resolve({ palette: 'prism' }, '${mode}'))) {
          document.documentElement.style.setProperty(k, v);
        }
        PrismataCore.fidelity.enhance(document.documentElement);
      </script>
    </body></html>`;
    await p7.setContent(html7);
    await p7.waitForTimeout(300);
    const shot7 = png.read(await p7.screenshot());
    await p7.close();
    const ref7 = png.read(fs.readFileSync(path.join(import.meta.dirname, `glass-${mode}.png`)));
    const res7 = diffBoxes(ref7, shot7, BOX7);
    console.log(`7-shape ${mode}:`, res7.map((r) => `${r.material}(out=${r.outer.toFixed(2)},in=${r.inside.toFixed(2)})`).join(' '));
    for (const r of res7) {
      assert.ok(r.outer <= 1.3, `${mode} outer 10pt mean diff ${r.outer.toFixed(2)} exceeds 1.3`);
      assert.ok(r.inside <= 0.7, `${mode} inside mean diff ${r.inside.toFixed(2)} exceeds 0.7`);
    }

    /* 2. Nested button on Resin and button on Frost comparison against Sketch */
    const pn = await browser.newPage({ viewport: { width: 900, height: 420 }, deviceScaleFactor: 2 });
    const pairs = [
      { P: BOX_NESTED[0], B: BOX_NESTED[1] },
      { P: BOX_NESTED[2], B: BOX_NESTED[3] },
    ];
    const htmlN = `<!doctype html><html lang="en" data-prismata-mode="${mode}"><head><style>${themeCss}\n${coreCss}</style><style>
      body { margin: 0; }
      .box { position: absolute; border: none !important; box-shadow: none !important; padding: 0 !important; min-height: 0 !important; }
      button.box::before, button.box::after { display: none !important; }
    </style></head><body>
      <img src="data:image/png;base64,${bgB64}" style="position:absolute;left:0;top:0;width:900px;height:420px">
      ${pairs.map(({ P, B }) => `<div class="box pr-${P[5]} flat" style="left:${P[0]}px;top:${P[1]}px;width:${P[2]}px;height:${P[3]}px;border-radius:${P[4]}px">`
        + `<button class="box" style="left:${B[0] - P[0]}px;top:${B[1] - P[1]}px;width:${B[2]}px;height:${B[3]}px;border-radius:${B[4]}px;background:var(--pr-resin-fill)"></button>`
        + `</div>`).join('')}
      <script>${tokensJs}\n${prismataJs}\n${fidelityJs}</script>
      <script>
        for (const [k, v] of Object.entries(Prismata.resolve({ palette: 'prism' }, '${mode}'))) {
          document.documentElement.style.setProperty(k, v);
        }
        PrismataCore.fidelity.enhance(document.documentElement);
      </script>
    </body></html>`;
    await pn.setContent(htmlN);
    await pn.waitForTimeout(300);
    const shotN = png.read(await pn.screenshot());
    await pn.close();
    const refN = png.read(fs.readFileSync(path.join(import.meta.dirname, `glass-nested-${mode}.png`)));
    const resN = diffBoxes(refN, shotN, BOX_NESTED);
    console.log(`nested ${mode}:`, resN.map((r, i) => `${i === 1 ? 'btn@resin' : i === 3 ? 'btn@frost' : r.material}(s=${r.sides.toFixed(2)},c=${r.corners.toFixed(2)},in=${r.inside.toFixed(2)})`).join(' '));
    for (const idx of [1, 3]) {
      const r = resN[idx];
      assert.ok(r.sides <= 1.2, `${mode} nested[${idx}] sides ${r.sides.toFixed(2)} > 1.2`);
      assert.ok(r.corners <= 1.2, `${mode} nested[${idx}] corners ${r.corners.toFixed(2)} > 1.2`);
      assert.ok(r.inside <= 1.2, `${mode} nested[${idx}] inside ${r.inside.toFixed(2)} > 1.2`);
    }
  }

  /* 3. Verify tests/fidelity/glass.html applies bend to both panels and both buttons without errors */
  const pg = await browser.newPage({ viewport: { width: 900, height: 500 } });
  const errors = [];
  pg.on('pageerror', (e) => errors.push(String(e)));
  await pg.goto(pathToFileURL(path.join(root, 'tests/fidelity/glass.html')).href);
  await pg.waitForTimeout(200);
  const attrs = await pg.evaluate(() => ({
    onResin: document.querySelector('#on-resin').hasAttribute('data-pr-bend'),
    onFrost: document.querySelector('#on-frost').hasAttribute('data-pr-bend'),
    btnOnResin: document.querySelector('#on-resin button').hasAttribute('data-pr-bend'),
    btnOnFrost: document.querySelector('#on-frost button').hasAttribute('data-pr-bend'),
  }));
  await pg.close();
  assert.deepEqual(errors, []);
  assert.deepEqual(attrs, { onResin: true, onFrost: true, btnOnResin: true, btnOnFrost: true });
  console.log('glass.html attrs:', attrs);
} finally {
  await browser.close();
}
