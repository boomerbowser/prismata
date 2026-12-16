/* The platform register's check (B-8, B-9).
 *
 *   node tools/validate-platforms.cjs
 *
 * One register per platform (platforms/<platform>.json). A material's technique is one of
 * prismata, native, native-adjusted, degraded; anything but prismata names its ruling, its
 * evidence and the OS it was reviewed for (the 2 December native-materials rule, made general:
 * a new OS major reopens it). A component entry exists only where the availability is not the
 * default (prismata), uses B-8's vocabulary, names a catalogue component, and carries its
 * ruling, evidence and OS. A technology names what it replaces and its fallback. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const PLATFORMS = ['web', 'ios', 'macos', 'android', 'windows', 'linux', 'tv'];
const MATERIALS = ['plastic', 'frost', 'resin', 'haze', 'stone'];
const TECHNIQUES = ['prismata', 'native', 'native-adjusted', 'degraded'];
const AVAILABILITY = ['native-styled', 'native-substitute', 'platform-only', 'not-applicable'];

const load = (root) => Object.fromEntries(PLATFORMS.map((p) => {
  const file = path.join(root, 'platforms', `${p}.json`);
  return [p, fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null];
}));
const catalogueIds = (root) => new Set(JSON.parse(fs.readFileSync(path.join(root, 'packages/npm/tokens/catalogue.json'), 'utf8')).categories.flatMap((c) => c.components.map((x) => x.id)));
const ruled = (e) => e && typeof e.ruling === 'string' && e.ruling && Array.isArray(e.evidence) && e.evidence.length && typeof e.reviewedFor === 'string' && e.reviewedFor;

function validateRegisters(registers, ids) {
  const found = [];
  for (const p of PLATFORMS) {
    const r = registers[p];
    if (!r) { found.push(`platforms/${p}.json is missing`); continue; }
    for (const key of ['materials', 'components', 'technologies']) if (!r[key] || typeof r[key] !== 'object') found.push(`${p}: no ${key}`);
    for (const m of MATERIALS) {
      const e = r.materials && r.materials[m];
      if (!e) { found.push(`${p}: ${m} is not recorded`); continue; }
      if (!TECHNIQUES.includes(e.technique)) found.push(`${p}: ${m}'s technique "${e.technique}" is not one of ${TECHNIQUES.join(', ')}`);
      else if (e.technique !== 'prismata' && !ruled(e)) found.push(`${p}: ${m} is ${e.technique} and needs its ruling, evidence and reviewedFor`);
    }
    for (const [id, e] of Object.entries(r.components || {})) {
      if (!ids.has(id)) found.push(`${p}: "${id}" is not a catalogue component`);
      if (!AVAILABILITY.includes(e.availability)) found.push(`${p}: ${id}'s availability "${e.availability}" is not one of ${AVAILABILITY.join(', ')} (prismata is the default and is not listed)`);
      else if (!ruled(e)) found.push(`${p}: ${id} is ${e.availability} and needs its ruling, evidence and reviewedFor`);
    }
    for (const [id, e] of Object.entries(r.technologies || {})) if (!e.replaces || !e.fallback) found.push(`${p}: technology ${id} needs what it replaces and its fallback`);
  }
  return found;
}
const validatePlatforms = (root) => validateRegisters(load(root), catalogueIds(root));

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const found = validatePlatforms(root);
  if (found.length) { console.error(`Platform register (B-8, B-9): ${found.length} problems`); for (const f of found) console.error('  ' + f); process.exit(1); }
  console.log(`Platform register (B-8, B-9): ${PLATFORMS.length} platforms valid.`);
}
module.exports = { validatePlatforms, validateRegisters, load, catalogueIds, PLATFORMS, AVAILABILITY, TECHNIQUES };
