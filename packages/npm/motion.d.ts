/* Types for @prismata/core/motion: Prismata's motion player for the web (d125lg). */

/** How a played movement ended. `instant` is reduced motion, or an element that cannot animate. */
export interface PrismataMotionResult { status: 'finished' | 'cancelled' | 'instant'; }

export interface PrismataMotionOptions {
  /** A material preset's direction (left, right, top or bottom), where it flows. */
  direction?: 'left' | 'right' | 'top' | 'bottom';
  /** Delay before the movement starts, in ms. */
  delay?: number;
  /** Repeats, for a continuous indicator (Infinity until stopped). */
  repeat?: number;
  [option: string]: unknown;
}

/** A recipe in tokens/motion-recipes.json: its keyframes, frames as numbers, and material tracks. */
export interface PrismataMotionRecipe {
  id: string;
  category: string;
  label: string;
  duration: number;
  engine: string;
  keyframes: Array<Record<string, string | number>>;
  tracks?: Record<string, unknown>;
  [field: string]: unknown;
}

/** Play a recipe (by id) or a material preset (plastic, frost, resin, haze, stone, overlay, overlay-out, dismiss) on an element: its keyframes and its material tracks together. */
export function play(element: Element, name: string, options?: PrismataMotionOptions): Promise<PrismataMotionResult>;
/** Move an element from where it was (a DOMRect read before the change) to where it is now. */
export function layout(element: Element, previous: DOMRect, options?: PrismataMotionOptions): Promise<PrismataMotionResult>;
/** Move a selection pill to the segment just chosen, inside its strip. */
export function travel(pill: Element, target: Element, options?: PrismataMotionOptions): Promise<PrismataMotionResult>;
/** Cancel what is playing on an element. */
export function stop(element: Element): void;
/** Cancel everything playing. */
export function stopAll(): void;
/** True when the person asked for reduced motion, or motion is turned off. */
export function reduced(): boolean;
/** A duration in ms after the person's motion speed, never over 5000. */
export function duration(base: number, rate?: number): number;
/** Every recipe, by id. */
export const recipes: Readonly<Record<string, PrismataMotionRecipe>>;
declare const motion: { play: typeof play; layout: typeof layout; travel: typeof travel; stop: typeof stop; stopAll: typeof stopAll; reduced: typeof reduced; duration: typeof duration; recipes: typeof recipes };
export default motion;
