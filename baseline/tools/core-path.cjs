// Where core's repository is, for the tools that read it. Since 9 December 2026
// the baseline is `baseline/` in core's repository, so core is `../..` from here;
// a copy outside core finds it at `../../../core`, or is given the path.
//
//   coreRepo(argument) → the folder of core's repository
//   corePackage(repo)  → its npm package folder: packages/npm, or core/ before
//                        the restructure
// Each tool prints `core: <path>` so a run says what it read.
const fs = require('fs');
const path = require('path');

const isCore = (pkg) => {
  try { return JSON.parse(fs.readFileSync(pkg, 'utf8')).name === '@prismata/core'; } catch { return false; }
};

function corePackage(repo) {
  for (const p of ['packages/npm', 'core']) if (isCore(path.join(repo, p, 'package.json'))) return path.join(repo, p);
  return null;
}

function coreRepo(argument) {
  if (argument) {
    const repo = path.resolve(argument);
    if (!corePackage(repo)) throw new Error(`core: no @prismata/core package in ${repo}`);
    return repo;
  }
  const tried = [path.resolve(__dirname, '..', '..'), path.resolve(__dirname, '..', '..', '..', 'core')];
  const repo = tried.find((p) => corePackage(p));
  if (!repo) throw new Error(`core: not found. Tried ${tried.join(' and ')}. Pass the path of core's repository.`);
  return repo;
}

module.exports = { coreRepo, corePackage };
