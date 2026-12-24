/* @prismata/core/motion: Prismata's motion player, for every web library (Meridian, 22 December 2026,
   d125lg). It plays a recipe's keyframes together with its material tracks (CONTRACT 13), the presets,
   a layout change and the selection travel, so no library copies or rewrites them.

   This module loads core's engines, recipes and presets (motion-setup.js), then the player
   (assets/motion.js). In a browser the player starts; on a server every function throws. Like ./engines it is for a bundler: the engines
   import `motion` and `gsap`, and the presets are a UMD file. */
import { recipeList } from './motion-setup.js';
import './assets/motion.js';

const player = () => {
  if (!globalThis.PrismataMotion) throw new Error('@prismata/core/motion plays in a browser only');
  return globalThis.PrismataMotion;
};

export const play = (element, name, options) => player().play(element, name, options);
export const layout = (element, previous, options) => player().layout(element, previous, options);
export const travel = (pill, target, options) => player().travel(pill, target, options);
export const stop = (element) => player().stop(element);
export const stopAll = () => player().stopAll();
export const reduced = () => player().reduced();
export const duration = (base, rate) => player().duration(base, rate);
export const recipes = Object.freeze(Object.fromEntries(recipeList.map((r) => [r.id, r])));
export default { play, layout, travel, stop, stopAll, reduced, duration, recipes };
