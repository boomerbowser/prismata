// The spacing floors as a check (10A, 11A): every text, glyph, indicator and surface in every
// component cell, measured by tools/audit-spacing.mjs, is at or above its floor. A cell that
// repeats one geometry across states is reported once per component, element and measure.
// The pages that draw components must all be measured: a page whose cells cannot be read fails.
import { measureSpacing } from './audit-spacing.mjs';
export const SPACED_PAGES = ['Actions', 'Inputs', 'Navigation', 'Overlay components', 'Feedback', 'Data display', 'Typography', 'Layout', 'Utility', 'Charts', 'Media', 'Commerce', 'Blocks', 'Screens', 'Surfaces', 'States sheet'];
export function checkSpacing(pages, seed, fails) {
  const { rows, cells } = measureSpacing(pages, seed), seen = new Map();
  for (const r of rows) if (r.value < r.floor - 1e-9) { const k = [r.board.split(' / ')[0], r.comp, r.item, r.on, r.measure].join(' | '); const e = seen.get(k); if (!e || r.value < e.value) seen.set(k, r); }
  for (const [, r] of seen) fails.push(`spacing (10A): ${r.board.split(' / ')[0]} ${r.comp}${r.board.includes('Densities') ? ' (' + r.state + ')' : ''}: ${r.item} on ${r.on}, ${r.measure} ${r.value}, the floor is ${r.floor}`);
  const boards = new Set(rows.map((r) => r.board.split(' / ')[0]));
  for (const pg of SPACED_PAGES) if (!boards.has(pg)) fails.push(`spacing (10A): nothing measured on ${pg}`);
  if (!rows.some((r) => r.board.includes('Densities') && r.state === 'compact')) fails.push('spacing (11A): the compact column of the density sheet is not measured');
  // R-50: a Text fields or Selects component's rim is exactly the nest floor less 4pt (a floor alone would pass the old 16pt rim)
  const RIM = seed.spacingProposal.fieldRim, rim = new Map();
  if (RIM) for (const r of rows) if ((RIM.ids.indexOf(r.part || r.comp) !== -1 || (RIM.parts || []).indexOf(r.comp) !== -1) && r.measure === 'surface inside a surface' && /^(Shell|Resin)$/.test(r.on)) { const k = [r.board.split(' / ')[0], r.part ? r.comp + ' > ' + r.part : r.comp, r.state].join(' | '); const e = rim.get(k); if (!e || r.value < e.value) rim.set(k, r); }
  for (const [k, r] of rim) if (Math.abs(r.value - r.floor) > 0.5) fails.push(`rim (R-50): ${k}: ${r.item} sits ${r.value} inside, ruled ${r.floor}`);
  if (RIM) for (const id of RIM.ids.concat(RIM.parts || [])) if (![...rim.keys()].some((k) => k.split(' | ')[1].split(' > ').pop() === id)) fails.push(`rim (R-50): no rim measured for ${id}`);
  return { cells, measures: rows.length, under: [...seen.values()].length, rims: rim.size };
}
