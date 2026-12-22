// Issue #71: the rich text surface's field shell follows R-50 like every field. Its well sits the
// field rim inside the shell (12pt comfortable, 4pt compact). check-spacing.cjs reads the surface
// recipes' padding, and this rule is not one of them, so it is checked here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../packages/npm/assets/prismata.css', import.meta.url), 'utf8');
const flat = JSON.parse(fs.readFileSync(new URL('../packages/npm/tokens/prismata.json', import.meta.url), 'utf8'));

const block = (selector) => {
  const at = css.indexOf(selector + ' {');
  assert.ok(at >= 0, `${selector} is not in prismata.css`);
  return css.slice(at, css.indexOf('}', at));
};

test('R-50 names the rich text surface among the fields', () => {
  assert.ok(flat.floors.fieldRim.ids.includes('rich-text-surface'));
});

test('an editor\'s shell is padded by the field rim, as a field shell is, not by the Haze inset', () => {
  const editor = block('.pr-field-shell:has(> .pr-editor)');
  const field = block('.pr-field-shell');
  const padding = (b) => (/\bpadding:\s*([^;]+);/.exec(b) || [])[1];
  assert.equal(padding(editor), padding(field));
  assert.match(padding(editor), /var\(--pr-field-rim, 12px\) - 1px/);
  assert.doesNotMatch(editor, /--pr-haze-inset/);
});
