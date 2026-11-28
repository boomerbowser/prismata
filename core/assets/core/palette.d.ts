/* Types for Prismata's palette generator. See palette.js and colors.md,
   "Generated palettes". */
import type { PrismataPaletteEntry } from './preferences.js';

export interface PaletteOptions {
  /** The brand colour, any hex. Required. */
  seed: string;
  /** A second brand colour, and the secondary action. Defaults to the seed's hue turned 75°. */
  companion?: string;
  /** The light Plastic emits. Defaults to the seed's hue turned −100°, light and soft. */
  glow?: string;
  /** 0..1: how far canvas and surfaces lean towards the brand. 0 is neutral. Default 0.35. */
  tint?: number;
  name?: string;
  description?: string;
}

export interface PaletteCheck {
  mode: 'light' | 'dark';
  role: string;
  fg: string;
  bg: string;
  floor: number;
  ratio: number;
  pass: boolean;
}

export interface GeneratedPalette extends PrismataPaletteEntry {
  generated: true;
  seed: string;
  companion: string;
  glow: string;
  checks: PaletteCheck[];
}

export const FLOOR: { text: number; nonText: number };
export const READING: number;
/** A complete, contrast-checked palette from a brand. Throws if any floor fails. */
export function generatePalette(options: PaletteOptions): GeneratedPalette;
/** Every pair a palette must clear, for authored and generated palettes alike. */
export function checkPalette(entry: PrismataPaletteEntry): PaletteCheck[];
/** An action pair from one colour, fitted to a palette mode's existing grounds:
    the fill, the ink on it, and the soft container with its ink. Used for both
    of a generated palette's pairs, and to derive the authored palettes'
    secondary roles. */
export function actionRoles(
  hex: string,
  mode: 'light' | 'dark',
  ground: { canvas: string; surface: string; surfaceAlt: string; text: string },
  /** `rankBelow`: the fill this pair ranks below; its chroma caps this pair's. */
  options?: { rankBelow?: string },
): { fill: string; onFill: string; soft: string; onSoft: string };
export function contrast(a: string, b: string): number;
export function luminance(hex: string): number;
export function over(fill: string, alpha: number, backdrop: string): string;
export function oklch(L: number, C: number, H: number): string;
export function rgbToOklch(hex: string): [number, number, number];
export function hueOf(hex: string): number;

declare const palette: {
  FLOOR: typeof FLOOR; READING: typeof READING;
  generatePalette: typeof generatePalette; checkPalette: typeof checkPalette; actionRoles: typeof actionRoles;
  contrast: typeof contrast; luminance: typeof luminance; over: typeof over;
  oklch: typeof oklch; rgbToOklch: typeof rgbToOklch; hueOf: typeof hueOf;
};
export default palette;
