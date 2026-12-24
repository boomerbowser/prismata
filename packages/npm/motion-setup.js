/* What the player (assets/motion.js) reads when it starts: core's engines, recipes and presets, as globals.
   A module of its own, imported before the player, so the two run in that order with no top-level await: a
   zone.js application's build refuses one (Prismata Angular, X-43). */
import * as engines from './engines.js';
import recipesFile from './tokens/motion-recipes.json' with { type: 'json' };
import presetsApi from './assets/core/presets.js';

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  globalThis.PrismataEngines = engines;
  globalThis.PRISMATA_MOTION_RECIPES = recipesFile.recipes;
  globalThis.PrismataCore = Object.assign(globalThis.PrismataCore || {}, { presets: presetsApi });
}
export const recipeList = recipesFile.recipes;
