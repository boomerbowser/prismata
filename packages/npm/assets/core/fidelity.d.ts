/* Types for Prismata's fidelity tiers. See fidelity.js and materials.md,
   "Fidelity tiers". */

export type FidelityTier = 'baseline' | 'full' | 'lite';
export type FidelityRequest = FidelityTier | 'auto';

/** A value a rule matches against a signal: a RegExp; a string written as
 *  "/source/flags" (so rules can live in JSON); any other string, compared
 *  without case; a boolean or number, compared exactly; or a list, any of
 *  which may match. */
export type FidelityMatch = string | RegExp | boolean | number | ReadonlyArray<string | RegExp | boolean | number>;

export interface FidelityRule {
  /** Shown in the resolved reason, so a device's tier can be explained. */
  name?: string;
  /** Every key given must match. A signal the browser does not report never
   *  matches, and an unknown key never matches. */
  when: {
    /** User-Agent Client Hints platform: 'Android', 'Windows', 'macOS',
     *  'Linux', 'Chrome OS', or 'iOS' (from the user agent). */
    platform?: FidelityMatch;
    /** Device model. Only Chromium on Android reports one, e.g. 'Pixel 6 Pro'. */
    model?: FidelityMatch;
    mobile?: FidelityMatch;
    /** The WebGL renderer string, e.g. 'ANGLE (Intel, Intel(R) UHD Graphics 620 …)'. */
    gpu?: FidelityMatch;
    /** A browser brand, e.g. 'Chromium', 'Microsoft Edge'. */
    brand?: FidelityMatch;
    maxDeviceMemory?: number;
    minDeviceMemory?: number;
    maxCores?: number;
    minCores?: number;
  };
  tier: FidelityTier;
}

export interface FidelitySignals {
  platform?: string;
  platformVersion?: string;
  model?: string;
  mobile?: boolean;
  brands?: string[];
  deviceMemory?: number;
  cores?: number;
  saveData?: boolean;
  gpu?: string | null;
  reducedTransparency?: boolean;
  forcedColors?: boolean;
}

export interface FidelityOptions {
  requested?: FidelityRequest;
  rules?: readonly FidelityRule[];
  signals?: FidelitySignals;
  /** The scope's effects setting; 'opaque' resolves to baseline. */
  effects?: string;
}

export interface FidelityResolution {
  tier: FidelityTier;
  /** 'requested', 'auto', 'accessibility setting', 'rule N (name)', or the
   *  auto signal that chose lite. */
  reason: string;
}

export const TIERS: readonly FidelityTier[];
export const REQUESTS: readonly FidelityRequest[];
/** 'data-prismata-fidelity' */
export const ATTRIBUTE: string;
export const SOFTWARE_RENDERERS: RegExp;

/** Choose a scope's tier. Pure. Device rules apply to every request except
 *  'baseline'; accessibility settings resolve every request to baseline. */
export function resolveFidelity(options?: FidelityOptions): FidelityResolution;
export function ruleMatches(rule: FidelityRule, signals: FidelitySignals): boolean;
export function matchesValue(expected: FidelityMatch, actual: unknown): boolean;

/** What the browser reports about the device, including the model where the
 *  browser offers it. Browser only. */
export function collectSignals(): Promise<FidelitySignals>;
export function collectSignalsSync(): FidelitySignals;

/** Write the tier onto a scope element; baseline removes the attribute. */
export function applyFidelity(element: Element, tier: FidelityTier): void;
/** False inside a lite scope: a shader harness asks this before attaching. */
export function allowsShaders(element: Element): boolean;
export type Glass = 'resin' | 'frost';
export interface Shape {
  width: number;
  height: number;
  radius: number;
  material: Glass;
}
export interface BendRow {
  readonly shortSide: number;
  readonly strength: number;
  readonly band: number;
  readonly falloff: number;
  readonly softness: number;
}
export const BEND: Readonly<Record<Glass, readonly BendRow[]>>;
/** Glass refraction offset in points: where the pixel is taken from, minus where it is drawn. */
export function bendAt(x: number, y: number, shape: Shape): { dx: number; dy: number };
/** Displacement texture for one shape (red and green, 128 is no move). */
export function bendMap(shape: Shape): { width: number; height: number; reach: number; data: Uint8ClampedArray };
/** Whether the SVG backdrop bend filter can run here (Chromium only). */
export function bendSupported(): boolean;
/** Run a scope's tier: lite aligns the frozen atmosphere; baseline and full
 *  bend live Resin and Frost surfaces in Chromium; full adds dispersion and
 *  pointer specular highlight. Returns a function that undoes it. */
export function enhance(scope: Element, options?: { dispersion?: boolean; specular?: boolean }): () => void;

declare const fidelity: {
  TIERS: typeof TIERS; REQUESTS: typeof REQUESTS; ATTRIBUTE: typeof ATTRIBUTE; SOFTWARE_RENDERERS: typeof SOFTWARE_RENDERERS;
  resolveFidelity: typeof resolveFidelity; ruleMatches: typeof ruleMatches; matchesValue: typeof matchesValue;
  collectSignals: typeof collectSignals; collectSignalsSync: typeof collectSignalsSync;
  applyFidelity: typeof applyFidelity; allowsShaders: typeof allowsShaders;
  BEND: typeof BEND; bendAt: typeof bendAt; bendMap: typeof bendMap; bendSupported: typeof bendSupported; enhance: typeof enhance;
};
export default fidelity;
