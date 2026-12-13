/* What 4.0 changes from 3.2.2, held to a list.
 *
 * `build-tokens.cjs` once refused any changed token. The Sketch baseline changes many, so a
 * change is allowed when `baseline/record/changes-from-3.2.2.json` names it with the ruling
 * behind it, and refused otherwise. An entry that covers nothing is refused too, so the list
 * stays a true account. An entry is `{ path, ruling, why }`; a path may end in `*`. */
const leaves = (node, trail = '', out = new Map()) => {
  if (node && typeof node === 'object' && !Array.isArray(node)) {
    for (const [key, child] of Object.entries(node)) leaves(child, trail ? `${trail}.${key}` : key, out);
  } else out.set(trail, JSON.stringify(node));
  return out;
};

const covers = (path, where) => (path.endsWith('*') ? where.startsWith(path.slice(0, -1)) : path === where);

function uncovered(was, is, list) {
  for (const { path, ruling, why } of list) {
    if (!path || !ruling || !why) throw new Error(`The change list's entry "${path}" needs a path, a ruling and a reason (why).`);
  }
  const [before, after] = [leaves(was), leaves(is)];
  const used = new Set();
  const unlisted = [];
  for (const where of [...new Set([...before.keys(), ...after.keys()])].sort()) {
    const [a, b] = [before.get(where), after.get(where)];
    if (a === b) continue;
    const entries = list.filter((entry) => covers(entry.path, where));
    entries.forEach((entry) => used.add(entry.path));
    if (!entries.length) unlisted.push(`${where}: ${a === undefined ? `added ${b}` : b === undefined ? `removed ${a}` : `${a} -> ${b}`}`);
  }
  return { unlisted, unused: list.map((entry) => entry.path).filter((path) => !used.has(path)) };
}

module.exports = { uncovered };
