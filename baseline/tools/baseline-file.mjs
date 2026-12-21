// The baseline is a folder of Sketch documents (Meridian, 6 December: "reorganize the baseline
// document into a folder full of documents"). Every tool that reads the baseline goes through
// resolveBaseline(): given a .sketch file it returns it unchanged; given the folder it merges the
// documents into one scratch .sketch, so the checks, audits and plants read one file as before.
//
// Each document carries its own copy of the builder's swatches and styles (they are built per
// document, so each opens on its own). The merge keeps the first document's tables and points
// every other document's layers at the first document's style and swatch of the same name.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FOLDER = path.join(ROOT, 'Prismata Baseline');
export const DEFAULT = FOLDER;

export function documentsIn(dir) { return fs.readdirSync(dir).filter((f) => f.endsWith('.sketch')).sort().map((f) => path.join(dir, f)); }

export function resolveBaseline(target, tmpRoot) {
  const p = path.resolve(target || DEFAULT);
  if (!fs.statSync(p).isDirectory()) return p;
  const files = documentsIn(p);
  if (!files.length) throw new Error('no .sketch documents in ' + p);
  const tmp = fs.mkdtempSync(path.join(tmpRoot || process.env.TMPDIR || os.tmpdir(), 'pr-merge-'));
  const out = path.join(tmp, 'merged'); fs.mkdirSync(out);
  const unz = (f, d) => { fs.mkdirSync(d, { recursive: true }); execFileSync('unzip', ['-q', '-o', f, '-d', d]); };
  unz(files[0], out);
  const doc = JSON.parse(fs.readFileSync(path.join(out, 'document.json'), 'utf8'));
  const byName = (list) => new Map((list || []).map((o) => [o.name, o.do_objectID]));
  const lsMain = byName(doc.layerStyles && doc.layerStyles.objects), tsMain = byName(doc.layerTextStyles && doc.layerTextStyles.objects), swMain = byName(doc.sharedSwatches && doc.sharedSwatches.objects);
  for (let i = 1; i < files.length; i++) {
    const d = path.join(tmp, 'doc' + i); unz(files[i], d);
    const D = JSON.parse(fs.readFileSync(path.join(d, 'document.json'), 'utf8'));
    const remap = new Map();
    const add = (list, main) => (list || []).forEach((o) => { const id = main.get(o.name); if (id) remap.set(o.do_objectID, id); });
    add(D.layerStyles && D.layerStyles.objects, lsMain); add(D.layerTextStyles && D.layerTextStyles.objects, tsMain); add(D.sharedSwatches && D.sharedSwatches.objects, swMain);
    const fix = (v) => { if (Array.isArray(v)) return v.forEach(fix); if (!v || typeof v !== 'object') return; for (const k of Object.keys(v)) { const x = v[k]; if ((k === 'sharedStyleID' || k === 'swatchID') && typeof x === 'string' && remap.has(x)) v[k] = remap.get(x); else if (x && typeof x === 'object') fix(x); } };
    for (const f of fs.readdirSync(path.join(d, 'pages'))) {
      const page = JSON.parse(fs.readFileSync(path.join(d, 'pages', f), 'utf8')); fix(page);
      fs.writeFileSync(path.join(out, 'pages', f), JSON.stringify(page));
      doc.pages.push({ _class: 'MSJSONFileReference', _ref_class: 'MSImmutablePage', _ref: 'pages/' + f.replace(/\.json$/, '') });
    }
    const im = path.join(d, 'images');
    if (fs.existsSync(im)) { fs.mkdirSync(path.join(out, 'images'), { recursive: true }); for (const f of fs.readdirSync(im)) fs.copyFileSync(path.join(im, f), path.join(out, 'images', f)); }
  }
  fs.writeFileSync(path.join(out, 'document.json'), JSON.stringify(doc));
  const zip = path.join(tmp, 'merged.sketch');
  execFileSync('zip', ['-q', '-r', '-1', zip, '.'], { cwd: out });
  fs.rmSync(out, { recursive: true, force: true }); for (let i = 1; i < files.length; i++) fs.rmSync(path.join(tmp, 'doc' + i), { recursive: true, force: true });
  return zip;
}
