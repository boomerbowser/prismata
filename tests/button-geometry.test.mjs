/* The button is as tall as the boards draw it. Every board's button shell is 48pt with its label
 * centred (document 04: the Actions page and Button / All palettes). Core carried 3.2's 15px
 * padding, so a one-line button stood 52.8px tall (15 + 20.8 + 15 + 2 for the border) and its
 * 48px floor never applied. The padding now leaves the floor in charge. Core follows the drawing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../packages/npm/assets/prismata.css', import.meta.url), 'utf8');
const seed = JSON.parse(readFileSync(new URL('../baseline/record/seed.json', import.meta.url), 'utf8'));

test('a one-line button is the drawn 48pt, its label centred', () => {
  const rule = css.match(/\.pr-button\{min-height:(\d+)px;padding:(\d+(?:\.\d+)?)px (\d+)px;[^}]*border:(\d+)px/);
  assert.ok(rule, 'the .pr-button rule');
  const [, min, padY, padX, border] = rule.map(Number);
  const { height, labelSize, labelLeading, padX: drawnPadX } = seed.control;
  assert.equal(min, height);
  const line = labelSize * labelLeading;
  assert.ok(2 * padY + line + 2 * border <= height, `padding ${padY}px makes a ${2 * padY + line + 2 * border}px button`);
  assert.ok(Math.abs((height - line) / 2 - 13.5) <= 0.2, 'the label sits where the boards draw it (13.5pt down)');
  assert.equal(padX, drawnPadX);
  for (const later of css.matchAll(/\n\.pr-button \{\n {4}padding:([\d.]+)px/g)) assert.equal(Number(later[1]), padY, 'every later .pr-button padding agrees');
});
