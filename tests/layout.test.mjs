/**
 * The repository's layout: the npm package is `packages/npm/`.
 *
 * The package was in `core/` until 4.0, and on `main` it stays there for 3.2.x.
 * A fix carried from `main` can bring that folder back, and a stale path in a
 * document or a workflow breaks nothing that the other tests run.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 })
  .split('\0').filter((file) => file && existsSync(resolve(ROOT, file)));

/** Dated records and the baseline keep their words; this file names the old paths itself. */
const HISTORY = /^(baseline|proposals)\/|^CHANGELOG\.md$|^\.vercelignore$|^tests\/layout\.test\.mjs$/;
const TEXT = /\.(c?js|mjs|ts|json|md|css|html|yml|swift|kt)$/;
/** `core/state` and `core/palette` are import names, not folders, so only the folder's own contents count. */
const OLD = /(?<!@prismata\/)(?<![\w-])core\/(tokens|docs|assets|exports|licenses|engines\.js|package\.json|README\.md)/;

test('the npm package is packages/npm and says so', () => {
  const manifest = JSON.parse(read('packages/npm/package.json'));
  assert.equal(manifest.name, '@prismata/core');
  assert.equal(manifest.repository.directory, 'packages/npm');
});

test('nothing is tracked under the old core/ folder', () => {
  assert.deepEqual(tracked.filter((file) => file.startsWith('core/')), []);
});

test('no file outside the history names a path in the old folder', () => {
  const hits = [];
  for (const file of tracked.filter((f) => TEXT.test(f) && !HISTORY.test(f))) {
    read(file).split('\n').forEach((line, i) => { if (OLD.test(line)) hits.push(`${file}:${i + 1}`); });
  }
  assert.deepEqual(hits, []);
});

test('every folder a workflow works in exists', () => {
  const missing = [];
  for (const file of tracked.filter((f) => f.startsWith('.github/workflows/'))) {
    for (const [, dir] of read(file).matchAll(/working-directory:\s*(\S+)/g)) {
      if (!existsSync(resolve(ROOT, dir))) missing.push(`${file}: ${dir}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('every link from a chapter to a file in the package resolves', () => {
  const chapters = tracked.filter((f) => /^packages\/npm\/docs\/.*\.md$/.test(f));
  assert.ok(chapters.length >= 11, `only ${chapters.length} chapters were read`);
  const broken = [];
  for (const file of chapters) {
    for (const [, to] of read(file).matchAll(/\]\((\.\.\/[^)#]+)(?:#[^)]*)?\)/g)) {
      // Pages of the documentation website, not files of the package.
      if (to.endsWith('.html') || to.startsWith('../reference/')) continue;
      if (!existsSync(resolve(ROOT, file, '..', to))) broken.push(`${file}: ${to}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('a duration a product\'s build writes in seconds is read in ms (Prismata Angular, S-04)', () => {
  const src = read('packages/npm/assets/motion.js');
  const m = src.match(/read=(\(key,fallback\)=>\{[^\n]*?\};)/);
  assert.ok(m, 'motion.js reads its tokens through read()');
  const make = (value) => new Function('tokens', `const read=${m[1].slice(0, -1)};return read('x',7);`)({ getPropertyValue: () => value });
  assert.equal(make('1000ms'), 1000);
  assert.equal(make('1s'), 1000);
  assert.equal(make(' .65s'), 650);
  assert.equal(make('24px'), 24, 'a length is not a duration');
  assert.equal(make('50'), 50);
  assert.equal(make(''), 7, 'missing: the fallback');
});

test('a size container keeps a width in a shrink-to-fit parent, and a native dialog or popover wearing glass is not Canvas (S-05, S-01)', () => {
  const css = read('packages/npm/assets/prismata.css');
  for (const [sel, w] of [['.pr-slider', '330px'], ['.pr-actions', '232px']]) {
    const body = css.split(`\n${sel} {`)[1].split('}')[0];
    assert.match(body, /container-type:\s*inline-size/, `${sel} is a container`);
    assert.match(body, new RegExp(`contain-intrinsic-inline-size:\\s*${w}`), `${sel} measures ${w} where its parent shrinks to fit`);
    assert.match(body, /min-inline-size:\s*0/, `${sel} still fits a narrower parent`);
  }
  assert.ok(css.includes(':is(dialog,[popover]):is(.pr-frost,.pr-resin,.pr-glass){background:transparent;color:var(--pr-text)}'));
});

test('the 44pt target is published, and a choice label takes a press across it (Prismata Angular, X-25)', () => {
  const seed = JSON.parse(read('baseline/record/seed.json'));
  assert.equal(JSON.parse(read('packages/npm/tokens/prismata.json')).target.min, seed.control.minTarget);
  assert.match(read('packages/npm/assets/prismata-theme.css'), new RegExp(`--pr-target-min: ${seed.control.minTarget}px;`));
  assert.match(read('packages/npm/assets/prismata.css'), /height:max\(100%,var\(--pr-target-min,44px\)\)/);
});
