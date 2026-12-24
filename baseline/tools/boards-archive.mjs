// The board pictures live in GitHub releases, not in git (Meridian, 23 December 2026: "Pictures move to
// releases"). Their manifests stay in git: record/boards-hashes.json and record/native-boards-hashes.json hold
// every picture's SHA-256, and record/boards-release.json names the release whose prismata-boards.zip holds them.
//
//   node baseline/tools/boards-archive.mjs fetch         download them into record/ and check every one
//   node baseline/tools/boards-archive.mjs pack <file>   write the archive from the pictures here (after an export,
//                                                        on a Mac), once every one matches its manifest
// The archive is uploaded by hand to the release that changes a picture (gh release upload <tag> <file>), from
// the Mac that exported it; later releases leave it where it is.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const RECORD = path.resolve(import.meta.dirname, '../record');
const { release, archive } = JSON.parse(fs.readFileSync(path.join(RECORD, 'boards-release.json'), 'utf8'));
const SETS = { boards: 'boards-hashes.json', 'native-boards': 'native-boards-hashes.json' };
const url = `https://github.com/boomerbowser/prismata/releases/download/${release}/${archive}`;

// Every picture under a folder holding boards/ and native-boards/ is the manifest's, none missing and none extra.
export function checkPictures(root) {
  const fails = []; let checked = 0;
  for (const [dir, manifest] of Object.entries(SETS)) {
    const want = JSON.parse(fs.readFileSync(path.join(RECORD, manifest), 'utf8')).pictures, base = path.join(root, dir);
    const have = fs.existsSync(base) ? fs.readdirSync(base, { recursive: true }).map((f) => f.split(path.sep).join('/')).filter((f) => f.endsWith('.png')) : [];
    for (const f of have) if (!want[f]) fails.push(`${dir}/${f}: not in ${manifest}`);
    for (const [name, w] of Object.entries(want)) {
      const file = path.join(base, name); checked += 1;
      if (!fs.existsSync(file)) { fails.push(`${dir}/${name}: missing`); continue; }
      if (crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== (w.sha256 || w)) fails.push(`${dir}/${name}: its SHA-256 differs from ${manifest}`);
    }
  }
  return { fails, checked };
}
async function download(to) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  fs.writeFileSync(to, Buffer.from(await r.arrayBuffer()));
}
const stop = (fails) => { console.error(fails.slice(0, 40).join('\n')); process.exit(1); };

if (process.argv[1] && fs.realpathSync(process.argv[1]) === import.meta.filename) {
  const [cmd, file] = process.argv.slice(2);
  if (cmd === 'fetch') {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-boards-'));
    await download(path.join(tmp, archive));
    execFileSync('unzip', ['-q', path.join(tmp, archive), '-d', path.join(tmp, 'out')]);
    const { fails, checked } = checkPictures(path.join(tmp, 'out'));
    if (fails.length) stop(fails);
    for (const dir of Object.keys(SETS)) { fs.rmSync(path.join(RECORD, dir), { recursive: true, force: true }); fs.cpSync(path.join(tmp, 'out', dir), path.join(RECORD, dir), { recursive: true }); }
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`${checked} pictures from ${release}, each matching its manifest`);
  } else if (cmd === 'pack' && file) {
    const { fails, checked } = checkPictures(RECORD);
    if (fails.length) stop(fails);
    fs.rmSync(file, { force: true });
    execFileSync('zip', ['-q', '-r', '-X', path.resolve(file), ...Object.keys(SETS)], { cwd: RECORD });
    console.log(`${file}: ${checked} pictures, ${Math.round(fs.statSync(file).size / 1048576)} MB, for ${release}`);
  } else { console.error('fetch, or pack <file>'); process.exit(1); }
}
