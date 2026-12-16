/* Types for Prismata's headless preference core.
 *
 * These are source types, written by hand like the implementation. Nothing
 * generates them. They exist because CONTRACT §1 tells libraries to import
 * this module, and an untyped import makes every consumer describe the same
 * shape again, which is the divergence that section is about.
 */

export interface PrismataRange { min: number; max: number; }

/** A palette from core/palette.js generatePalette, accepted wherever a
 *  palette name is. See palette.d.ts for the full shape. */
export interface PrismataPaletteEntry {
  name: string;
  modes: { light: Record<string, string>; dark: Record<string, string> };
  [key: string]: unknown;
}

/** Plastic's atmosphere recipes (data-prismata-atmosphere). */
export type PrismataAtmosphereStyle = 'aurora' | 'horizon' | 'spotlight' | 'mesh' | 'still';

/** The five overlays (R-20). */
export type PrismataOverlay = 'glimmer' | 'reverie' | 'oasis' | 'aura' | 'sky';

export interface PrismataPreferences {
  palette: string | PrismataPaletteEntry;
  atmosphereStyle?: PrismataAtmosphereStyle;
  /** The overlay (R-20). Glimmer is the default. */
  overlay?: PrismataOverlay;
  mode: 'light' | 'dark';
  density: 'comfortable' | 'compact';
  font: string;
  atmosphere: number;
  translucency: number;
  elevation: number;
  radius: number;
  motionSpeed: number;
  reduced: boolean;
  reduceMotion: boolean;
}

/**
 * Clamp and default an arbitrary object into a valid preference set. Values
 * outside Prismata's ranges are replaced, never passed through.
 *
 * `defaults` is Prismata's own `default` block from `@prismata/core/flat`,
 * and is required: the function fills from it rather than carrying a second
 * copy of the defaults. Pass `palettes` alongside to have an unknown palette
 * name rejected instead of accepted.
 */
export function normalisePreferences(
  input: Record<string, unknown>,
  defaults: Partial<PrismataPreferences> & { palettes?: Record<string, unknown> },
): PrismataPreferences;

/** Resolved duration in ms. Reduced motion resolves to 0; the result is capped
 *  at DURATION_CEILING so slowing playback cannot strand a long transition. */
export function resolveDuration(base: number, motionSpeed: number, reduceMotion: boolean): number;

export const RANGES: Record<'atmosphere' | 'translucency' | 'elevation' | 'radius' | 'motionSpeed', PrismataRange>;
export const CHOICES: Record<'mode' | 'density' | 'font' | 'overlay', readonly string[]>;
export const DURATION_CEILING: number;
export const ATMOSPHERE_STYLES: readonly PrismataAtmosphereStyle[];
export function isPaletteEntry(value: unknown): value is PrismataPaletteEntry;

declare const preferences: {
  normalisePreferences: typeof normalisePreferences;
  resolveDuration: typeof resolveDuration;
  RANGES: typeof RANGES;
  CHOICES: typeof CHOICES;
  DURATION_CEILING: typeof DURATION_CEILING;
  ATMOSPHERE_STYLES: typeof ATMOSPHERE_STYLES;
  isPaletteEntry: typeof isPaletteEntry;
};
export default preferences;
