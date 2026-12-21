/* The atmosphere's corner lights, sized as build.js draws them on every board. The record names
 * them "farthest-corner"; the builder gives each ellipse sqrt(2) times the farther edge on each
 * axis, which is not CSS's farthest-corner ellipse. Core follows the drawing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../packages/npm/assets/prismata.css', import.meta.url), 'utf8');
const seed = JSON.parse(readFileSync(new URL('../baseline/record/seed.json', import.meta.url), 'utf8'));

test("the atmosphere's ellipses are the boards' ellipses", () => {
  const image = css.match(/\.pr-dialog::backdrop\{--pr-atmosphere-image:([^}]*)\}/)[1];
  for (const L of seed.light.atmosphere.layers) {
    const [rx, ry] = L.size === 'explicit' ? L.ellipse : [Math.SQRT2 * Math.max(L.at[0], 1 - L.at[0]), Math.SQRT2 * Math.max(L.at[1], 1 - L.at[1])];
    const pct = (v) => `${+(v * 100).toFixed(2)}%`;
    const want = `radial-gradient(ellipse ${pct(rx)} ${pct(ry)} at ${pct(L.at[0])} ${pct(L.at[1])},var(--pr-${L.colour}),transparent ${pct(L.stop)})`;
    assert.ok(image.includes(want), `${L.colour}: ${want}`);
  }
});
