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

  /* 4. Verify tests/fidelity/overlays.html: bend on Glimmer/Reverie only, R-21 Frost->Resin, open dialog backdrop bend */
  const po = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const ovErrors = [];
  po.on('pageerror', (e) => ovErrors.push(String(e)));
  const overlaysUrl = pathToFileURL(path.join(root, 'tests/fidelity/overlays.html')).href;
  await po.goto(overlaysUrl);
  await po.waitForTimeout(250);
  const ovChecks = await po.evaluate(() => {
    const byId = (id) => document.querySelector(`#${id} .pr-mirage`);
    return {
      glimmerBend: byId('board-glimmer').hasAttribute('data-pr-bend'),
      reverieBend: byId('board-reverie').hasAttribute('data-pr-bend'),
      oasisBend: byId('board-oasis').hasAttribute('data-pr-bend'),
      auraBend: byId('board-aura').hasAttribute('data-pr-bend'),
      skyBend: byId('board-sky').hasAttribute('data-pr-bend'),
      glimmerAccBend: byId('board-glimmer-acc').hasAttribute('data-pr-bend'),
    };
  });
  await po.evaluate(() => document.getElementById('r21-frost-on-reverie').scrollIntoView({ block: 'center' }));
  await po.waitForTimeout(150);
  const r21Checks = await po.evaluate(() => {
    const r21 = document.getElementById('r21-frost-on-reverie');
    const dlg = document.getElementById('modal-demo');
    dlg.showModal();
    return {
      r21Bend: r21.hasAttribute('data-pr-bend'),
      r21Val: r21.style.getPropertyValue('--pr-bend'),
    };
  });
  await po.waitForTimeout(100);
  const dlgOpen = await po.evaluate(() => {
    const dlg = document.getElementById('modal-demo');
    return {
      attr: dlg.hasAttribute('data-pr-overlay-bend'),
      prop: dlg.style.getPropertyValue('--pr-overlay-bend'),
    };
  });
  await po.setViewportSize({ width: 1440, height: 900 });
  await po.waitForFunction(() => /1440x900r0/.test(document.getElementById('modal-demo').style.getPropertyValue('--pr-overlay-bend')), null, { timeout: 3000 });
  const dlgResized = await po.evaluate(() => {
    const dlg = document.getElementById('modal-demo');
    const prop = dlg.style.getPropertyValue('--pr-overlay-bend');
    dlg.close();
    return prop;
  });
  await po.waitForTimeout(100);
  const dlgClosed = await po.evaluate(() => {
    const dlg = document.getElementById('modal-demo');
    return {
      attr: dlg.hasAttribute('data-pr-overlay-bend'),
      prop: dlg.style.getPropertyValue('--pr-overlay-bend'),
    };
  });
  await po.close();
  assert.deepEqual(ovErrors, []);
  assert.deepEqual(ovChecks, {
    glimmerBend: true,
    reverieBend: true,
    oasisBend: false,
    auraBend: false,
    skyBend: false,
    glimmerAccBend: false,
  });
  assert.equal(r21Checks.r21Bend, true);
  assert.match(r21Checks.r21Val, /^blur\(6px\) url\(#pr-bend-resin-/);
  assert.equal(dlgOpen.attr, true);
  assert.match(dlgOpen.prop, /1280x800r0/);
  assert.match(dlgResized, /1440x900r0/);
  assert.deepEqual(dlgClosed, { attr: false, prop: '' });
  console.log('overlays.html interactive checks passed:', { r21: r21Checks.r21Val, dlgOpen: dlgOpen.prop, dlgResized });

  /* 5. Compare all 5 overlays (light & dark) against Sketch review exports when present */
  const reviewDir = [
    path.join(root, 'baseline/exports/review/overlays'),
    path.resolve(root, '../core/baseline/exports/review/overlays'),
  ].find((d) => fs.existsSync(d));
  if (reviewDir) {
    const outsideMask = (x, y) => {
      if (x >= 120 && x <= 520 && y >= 85 && y <= 355) return false;
      if (x >= 470 && y >= 345) return false;
      if (x >= 30 && x <= 155 && y >= 35 && y <= 165) return false;
      if (x >= 215 && x <= 595 && y >= 45 && y <= 190) return false;
      if (x >= 180 && x <= 460 && y >= 260 && y <= 330) return false;
      return true;
    };
    const diffOverlay = (ref, got) => {
      let sum = 0; let count = 0;
      const sx = ref.w / 640; const sy = ref.h / 420;
      for (let y = 0; y < 420; y++) {
        for (let x = 0; x < 640; x++) {
          if (!outsideMask(x, y)) continue;
          const gx = x * 2; const gy = y * 2;
          const rx = Math.min(ref.w - 1, Math.round(x * sx));
          const ry = Math.min(ref.h - 1, Math.round(y * sy));
          let q = 0;
          for (let c = 0; c < 3; c++) q += Math.abs(ref.d[(ry * ref.w + rx) * ref.n + c] - got.d[(gy * got.w + gx) * got.n + c]) / 3;
          sum += q; count++;
        }
      }
      return count ? sum / count : 0;
    };
    for (const mode of ['light', 'dark']) {
      for (const ov of ['glimmer', 'reverie', 'oasis', 'aura', 'sky']) {
        const ps = await browser.newPage({ viewport: { width: 640, height: 420 }, deviceScaleFactor: 2 });
        await ps.goto(`${overlaysUrl}?single=1&overlay=${ov}&mode=${mode}`);
        await ps.waitForTimeout(200);
        const got = png.read(await ps.screenshot());
        await ps.close();
        const ref = png.read(fs.readFileSync(path.join(reviewDir, `mirage-${ov}-${mode}.png`)));
        const mean = diffOverlay(ref, got);
        console.log(`overlay ${mode} ${ov}: mean=${mean.toFixed(2)}`);
        assert.ok(mean <= 2, `${mode} ${ov} mean diff ${mean.toFixed(2)} exceeds 2`);
      }
    }
  }
} finally {
  await browser.close();
}
