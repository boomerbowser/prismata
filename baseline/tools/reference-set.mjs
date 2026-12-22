// The conformance reference pictures (Stage 8, Task 3; P-54 A): which boards, at what scale, and
// where they are kept. A platform's conformance runner compares its render with these instead of
// opening Sketch. They are exported from the committed documents (R-64: read, never changed) by
// export-reference.mjs, on a Mac with Sketch; verify-hashes.mjs checks them anywhere.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REFERENCE = path.join(ROOT, 'record', 'reference');
export const MANIFEST = path.join(ROOT, 'record', 'reference-hashes.json');
export const SCALE = 2;

// Boards by document. Prism stands for the palettes where a board is drawn once per palette.
export const SET = {
  '01 Foundations': [
    /^Overlay \/ (Glimmer|Reverie|Oasis|Aura|Sky)( \/ accessible)? \/ Prism \/ (Light|Dark)$/, // the overlays and their accessible forms (R-60)
    /^Scene \/ Material hierarchy \/ Prism \/ (Light|Dark)$/, // glass: Plastic, Frost and Resin
    /^Scene \/ Frost on Resin \/ Prism \/ (Light|Dark)$/, // nested glass
    /^Example \/ Docs hero chip(, dipped tag)? \/ Prism \/ (Light|Dark)$/,
  ],
  '03 Motion': [/^(Button loading|Loading still frame|Bar still frame) \/ Prism \/ (Light|Dark)$/],
};

export const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';

// Every board of the ten documents at 0.5x (Meridian, 21 December 2026; Continuity c60vq),
// exported by export-boards.mjs into record/boards/<document>/, one file per board, named by its
// page and board.
export const BOARDS = path.join(ROOT, 'record', 'boards');
export const BOARDS_MANIFEST = path.join(ROOT, 'record', 'boards-hashes.json');
export const BOARDS_SCALE = 0.5;
export const DOCUMENTS = path.join(ROOT, 'Prismata Baseline');
export const documents = () => fs.readdirSync(DOCUMENTS).filter((f) => f.endsWith('.sketch')).map((f) => f.slice(0, -'.sketch'.length)).sort();
export const boardName = (page, board) => slug(`${page} ${board}`);
