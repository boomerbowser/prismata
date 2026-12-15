import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function walkFiles() {
  const files = [
    path.join(ROOT, 'README.md'),
    path.join(ROOT, 'packages/npm/README.md'),
    path.join(ROOT, 'packages/npm/tokens/surfaces.json'),
  ];
  for (const dir of ['packages/npm/docs', 'libraries', 'packages/npm/tokens/catalogue']) {
    const fullDir = path.join(ROOT, dir);
    for (const entry of fs.readdirSync(fullDir)) {
      if (entry.endsWith('.md') || entry.endsWith('.json')) {
        files.push(path.join(fullDir, entry));
      }
    }
  }
  return files.sort();
}

function stripCode(text) {
  let out = '';
  let inFence = false;
  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      out += '\n';
      continue;
    }
    if (inFence) {
      out += '\n';
      continue;
    }
    out += line.replace(/`[^`]*`/g, '``') + '\n';
  }
  return out;
}

test('Mirage appears only as the Mirage family or inside a code span in docs, READMEs, surfaces, and catalogue', () => {
  const offenses = [];
  for (const file of walkFiles()) {
    const rel = path.relative(ROOT, file);
    const cleaned = stripCode(fs.readFileSync(file, 'utf8'));
    const lines = cleaned.split('\n');
    lines.forEach((line, idx) => {
      if (!/\bMirage\b/.test(line)) return;
      const sentences = line.split(/(?<=[.!?])\s+/);
      for (const sentence of sentences) {
        if (/\bMirage\b/.test(sentence) && !/\bfamily\b/i.test(sentence)) {
          offenses.push(`${rel}:${idx + 1}: ${sentence.trim()}`);
        }
      }
    });
  }
  assert.deepEqual(offenses, [], `Found Mirage outside "Mirage family" or code spans (${offenses.length}):\n${offenses.slice(0, 60).join('\n')}`);
});
