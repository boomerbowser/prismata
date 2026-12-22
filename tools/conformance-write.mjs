// Writing conformance vectors so that every platform keeps the same bytes (N-2).
//
// Node's pow, exp, log, sin and cos differ between macOS and Linux in the last digit (5.6e-16
// relative, measured on 22 December 2026), so a vector file regenerated on another platform would
// differ only by rounding. A file is rewritten only when a case changed by more than TOLERANCE,
// relative, or changed in kind (a string, a tag, a key, a length). The test holds the committed
// files to a fresh run with the same rule.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export const TOLERANCE = 1e-12;

export function near(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    if (a === b) return true;
    return Math.abs(a - b) <= TOLERANCE * Math.max(Math.abs(a), Math.abs(b), 1e-300);
  }
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => near(x, b[i]));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const [ka, kb] = [Object.keys(a), Object.keys(b)];
    return ka.length === kb.length && ka.every((k, i) => k === kb[i] && near(a[k], b[k]));
  }
  return a === b;
}

/* Write `doc` to `file` unless the file already says the same, within TOLERANCE. */
export function writeVectors(file, doc) {
  const text = JSON.stringify(doc, null, 1) + '\n';
  if (existsSync(file) && near(JSON.parse(readFileSync(file, 'utf8')), JSON.parse(text))) return false;
  writeFileSync(file, text);
  return true;
}
