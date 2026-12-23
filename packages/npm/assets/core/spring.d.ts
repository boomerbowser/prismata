/* Types for @prismata/core/core/spring: the spring Prismata's motion recipes are fitted to. */

/** A damped spring. Missing or invalid fields take the defaults (stiffness 180, damping 22, mass 1). */
export interface PrismataSpring { stiffness?: number; damping?: number; mass?: number; }
export interface PrismataSpringNormalised { stiffness: number; damping: number; mass: number; }

/** The spring with every field present and valid. */
export function normaliseSpring(spec?: PrismataSpring): PrismataSpringNormalised;
/** Below 1 the spring overshoots, at 1 it arrives without overshoot, above 1 it creeps in. */
export function dampingRatio(spec?: PrismataSpring): number;
/** Progress from 0 toward 1 at a time in seconds, for a spring released from rest. */
export function sampleSpring(spec: PrismataSpring | undefined, tSeconds: number): number;
/** Milliseconds until the spring is at rest, never over MAX_SETTLE_MS. */
export function settleTime(spec?: PrismataSpring): number;
/** True when the spring passes its target before settling. */
export function overshoots(spec?: PrismataSpring): boolean;
/** The peak overshoot as a fraction beyond the target; 0 when critically damped or stiffer. */
export function peakOvershoot(spec?: PrismataSpring): number;
/** The same spring in each platform's own terms. */
export function toPlatform(spec?: PrismataSpring): {
  swiftUI: { response: number; dampingFraction: number };
  compose: { dampingRatio: number; stiffness: number };
  web: PrismataSpringNormalised;
};
export const REST_DISPLACEMENT: number;
export const REST_VELOCITY: number;
export const MAX_SETTLE_MS: number;
export const DEFAULTS: Readonly<PrismataSpringNormalised>;
