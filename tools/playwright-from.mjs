// Core has no Playwright of its own; the fidelity tools borrow Prismata React's.
// The workspace keeps React's repository at ../web (it was ../prismata-react);
// after the Web repository is restructured React is in ../web/react.
// PLAYWRIGHT_FROM, a package.json path, overrides all of them.
import fs from 'node:fs';
import path from 'node:path';

/** The package.json to resolve Playwright from. Throws when none exists. */
export function playwrightFrom(root, env = process.env) {
  if (env.PLAYWRIGHT_FROM) return env.PLAYWRIGHT_FROM;
  const candidates = ['../web/package.json', '../web/react/package.json', '../prismata-react/package.json']
    .map((p) => path.resolve(root, p));
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) throw new Error(`No Playwright to borrow. Looked for ${candidates.join(', ')}. Set PLAYWRIGHT_FROM to a package.json that has playwright.`);
  return found;
}
