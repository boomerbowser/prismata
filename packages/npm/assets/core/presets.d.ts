/* Types for Prismata's shared motion presets.
 *
 * A preset is the movement a material makes entering or leaving. Its geometry is
 * computed from travel, depth and feather tokens rather than stored, so a token
 * change moves every preset at once. A library must therefore call this module
 * rather than copy the keyframes it produces.
 */

/** @deprecated Use `'overlay'` and `'overlay-out'`. */
export type PrismataDeprecatedPresetName = 'mirage' | 'mirage-out';

export type PrismataPresetName =
  | 'plastic' | 'frost' | 'resin' | 'haze' | 'stone'
  | 'overlay' | 'overlay-out'
  | PrismataDeprecatedPresetName
  | 'dismiss';

export type PrismataFlowDirection = 'left' | 'right' | 'top' | 'bottom';

export interface PrismataPresetMeasurements {
  /** Resolved travel distance in px, from the `travel-<role>` token. */
  travel: number;
  /** Resolved depth distance in px, from `travel-depth`. */
  depth: number;
  /** A dismissal that fades rather than falls. It applies to anything anchored
   *  to the page rather than floating above it: a dialog, a Haze card, a Stone
   *  backing. */
  anchored?: boolean;
  /** Where a Mirage wash flows from. */
  from?: PrismataFlowDirection;
  /** True when the host can register a custom property for the wash, which gives
   *  a softer edge than a clip path. */
  softFlow?: boolean;
}

export interface PrismataPresetResult {
  /** Empty for `haze` and `stone`, whose signature is paint rather than movement. */
  keyframes: Record<string, unknown>[];
  /** Which easing token to resolve: `--pr-ease-enter` or `--pr-ease-exit`. */
  easing: 'enter' | 'exit';
  /** Which duration token to resolve. */
  duration: string;
}

export function presetKeyframes(
  name: PrismataPresetName,
  measured: PrismataPresetMeasurements,
): PrismataPresetResult;

/** The travel token a preset moves by: `travel-<role>`. */
export function travelRole(name: PrismataPresetName): string;

/** Area-conserving scale. A deformation that loses area reads as rubber, not fluid. */
export function squash(sx: number, sy: number): string;

export const PRESETS: readonly PrismataPresetName[];
export const DURATION_ROLE: Readonly<Record<PrismataPresetName, string>>;
export const EXITING: ReadonlySet<string>;
export const ORIGINS: Readonly<Record<PrismataFlowDirection, string>>;

declare const presets: {
  presetKeyframes: typeof presetKeyframes;
  travelRole: typeof travelRole;
  squash: typeof squash;
  PRESETS: typeof PRESETS;
  DURATION_ROLE: typeof DURATION_ROLE;
  EXITING: typeof EXITING;
  ORIGINS: typeof ORIGINS;
};
export default presets;

/** One box-shadow layer: inset or outer, its geometry in px and its colour as [r, g, b, alpha]. */
export interface PrismataShadowLayer { inset: boolean; x: number; y: number; blur: number; spread: number; rgba: [number, number, number, number]; }
/** A recipe's NM-2 material tracks (P-43 A), one entry per keyframe. */
export interface PrismataMaterialTracks {
  bend?: Array<{ state: 'rest' | 'convex' | 'dipped'; amount: number }>;
  depth?: Array<'flat' | 'content' | 'panel' | 'float' | null>;
  tint?: number[];
  groove?: 'dipped';
}
/** The resolved lists material frames are drawn from: a control's states and the elevation levels. */
export interface PrismataMaterialShadows { rest: string; convex: string; dipped: string; content: string; panel: string; float: string; tint?: string; }
export interface PrismataMaterialFrame { offset?: number; boxShadow: string; tint?: number; }
export function parseShadow(css: string): PrismataShadowLayer[];
export function formatLayer(layer: PrismataShadowLayer): string;
export function formatShadow(layers: PrismataShadowLayer[]): string;
/** Every list on one geometry per slot, padded with transparent twins, so a box-shadow animates layer by layer. */
export function alignShadows(lists: Array<string | PrismataShadowLayer[]>): PrismataShadowLayer[][];
/** Two aligned lists mixed: 0 is the first, 1 the second. */
export function mixShadows(a: PrismataShadowLayer[], b: PrismataShadowLayer[], t: number): PrismataShadowLayer[];
/** A recipe's material tracks as a box-shadow (and a tint) per keyframe; null when it has none to animate. */
/** `own` is the element's own box-shadow: where the movement rests (an arrival's end, an exit's start) it takes the element's own shading rather than the level's token. `from` is the box-shadow an interrupted movement had reached: the first frame is that shading. */
export function materialFrames(recipe: { keyframes: Array<{ offset?: number }>; tracks?: PrismataMaterialTracks }, shadows: PrismataMaterialShadows, own?: string, from?: string): PrismataMaterialFrame[] | null;
/** The record's frame half-way through a movement (R-36, 18A). */
export function partWayFrame(recipe: { partWay?: unknown }): unknown | null;
