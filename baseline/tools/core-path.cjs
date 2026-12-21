// Where the tools read core from.
// Since 13 December 2026 the tools read core 3.2.2 as frozen in record/core-3.2.2, whose
// README says why; the working package is read only when its path is given.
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
  const repo = path.resolve(__dirname, '..', 'record', 'core-3.2.2');
  if (!corePackage(repo)) throw new Error(`core: the frozen core 3.2.2 is missing (${repo}). Restore it, or pass the path of core's repository.`);
  return repo;
}

module.exports = { coreRepo, corePackage };
