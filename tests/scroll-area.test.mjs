/* The scroll area's scrollbar and the standalone loading ring, held to what the baseline
 * draws (07 Layout, "Comp / scroll-area"; 09 Commerce, the held rows). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const P = require('../packages/npm/assets/prismata.js');
const { measure } = require('../packages/npm/assets/core/scroll-area.js');
const css = readFileSync(new URL('../packages/npm/assets/prismata.css', import.meta.url), 'utf8');

test("the scroll area's scrollbar is the drawn one: 6pt, 8pt in, muted ink at 60% on 16%", () => {
  const drawn = { light: [75, 61, 113], dark: [204, 197, 233] }; // Prism's muted, as the board fills it
  for (const mode of ['light', 'dark']) {
    const r = P.resolve({ palette: 'prism' }, mode);
    assert.equal(r['--pr-scrollbar-width'], '6px');
    assert.equal(r['--pr-scrollbar-inset'], '0px');
    assert.equal(r['--pr-scroll-area-inset'], '8px');
    assert.equal(r['--pr-scroll-area-thumb'], `rgba(${drawn[mode].join(', ')}, 0.6)`);
    assert.equal(r['--pr-scroll-area-track'], `rgba(${drawn[mode].join(', ')}, 0.16)`);
  }
});

test('the thumb is sized and placed from the scroll, as the board places it', () => {
  // The board: a 168pt viewport, track 152 (8 in at both ends), thumb 61 at 8, 54 and 99.
  const visible = 168, content = 168 * 152 / 61, track = 152;
  const range = content - visible;
  const start = measure({ visible, content, scrolled: 0, track });
  assert.equal(start.state, 'at-start');
  assert.ok(Math.abs(start.length - 61) < 0.5 && start.offset === 0);
  const mid = measure({ visible, content, scrolled: range * 46 / 91, track });
  assert.equal(mid.state, 'scrolling');
  assert.ok(Math.abs(mid.offset - 46) < 0.5);
  const end = measure({ visible, content, scrolled: range, track });
  assert.equal(end.state, 'at-end');
  assert.ok(Math.abs(end.offset - 91) < 0.5);
  assert.equal(measure({ visible: 100, content: 100, scrolled: 0, track }).state, 'none');
  assert.equal(measure({ visible: 10, content: 100000, scrolled: 0, track, minimum: 32 }).length, 32);
});

test('a ring held by its own row shows and turns, and holds still under reduced motion', () => {
  assert.match(css, /\[aria-busy=true\] > \.pr-loading-ring \{\s*opacity:1;\s*animation:pr-loading-turn/);
  const still = css.slice(css.indexOf('@media(prefers-reduced-motion:reduce) {\n:is(button,a)'));
  assert.match(still.slice(0, 400), /\[aria-busy=true\] > \.pr-loading-ring \{\s*animation:none/);
  assert.match(css, /html\[data-motion=reduce\] \[aria-busy=true\] > \.pr-loading-ring \{\s*animation:none/);
  assert.match(css, /html\[data-motion=reduce\] \.pr-field-shell\[aria-busy=true\] \.pr-loading-ring,/);
});
