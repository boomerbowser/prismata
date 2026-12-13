/* Write core's token source from the baseline's record.
 *
 * `baseline/record/values.json` holds core's inputs in units no platform owns: lengths in
 * points, times in milliseconds. Its tree is the token source's own, and a leaf is
 *
 *   { "$type", "value", "unit"?: "pt" | "ms", "$description"?, "$extensions"? }
 *
 * This writes it as W3C design tokens (DTCG), where 1 pt is 1 CSS px. Nothing else is worked
 * out here: `tools/build-tokens.cjs` carries the token source to every other file.
 *
 *   node generators/values.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CSS_UNIT = { pt: 'px', ms: 'ms' };

function published(node) {
  if (Array.isArray(node) || node === null || typeof node !== 'object') return node;
  const isToken = '$type' in node && 'value' in node;
  const out = {};
  for (const [key, child] of Object.entries(node)) {
    if (!isToken) out[key] = published(child);
    else if (key === 'unit') continue;
    else if (key !== 'value') out[key] = child;
    else if (node.unit === undefined) out.$value = child;
    else if (CSS_UNIT[node.unit]) out.$value = `${child}${CSS_UNIT[node.unit]}`;
    else throw new Error(`Unknown unit "${node.unit}" in the record. Use pt or ms.`);
  }
  return out;
}

/** The token source's text. `version` is the package's, the one place a release is numbered. */
export function toTokenSource(values, version) {
  const source = published(values);
  source.$meta.version = version;
  return JSON.stringify(source, null, 2) + '\n';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const json = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
  writeFileSync(resolve(root, 'packages/npm/tokens/prismata.tokens.json'),
    toTokenSource(json('baseline/record/values.json'), json('packages/npm/package.json').version));
  console.log('Wrote packages/npm/tokens/prismata.tokens.json from baseline/record/values.json.');
}
