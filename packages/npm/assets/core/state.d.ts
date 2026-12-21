/* Types for Prismata's headless state derivation. Pure functions: a web page, a
   React component, a SwiftUI view and a Compose composable must all get the same
   answer to "which mark does this control show". */

export type IndicatorKind = 'selection' | 'current' | 'busy' | 'field' | 'validated' | 'none';

/** Which indicator a control shows. A check mark means validated or
 *  informational and never marks a selected, pressed or focused control. */
export function resolveIndicator(input: Record<string, unknown>): IndicatorKind;

/** The field's validation state, from its own semantics rather than its styling. */
export function resolveFieldState(input: Record<string, unknown>): string;

/** Fractional progress of a value within a range, clamped to 0..1. */
export function rangeProgress(value: number, min: number, max: number): number;

export const INDICATOR_ORDER: readonly IndicatorKind[];

export type Overlay = 'glimmer' | 'reverie' | 'oasis' | 'aura' | 'sky';

export const OVERLAYS: readonly Overlay[];

/** Which overlay applies; unknown options default to glimmer, and a Frost panel
 *  never sits on Reverie (R-21). */
export function overlayFor(overlay?: string, panel?: 'frost' | string): Overlay;

export type StateFamily = 'rest' | 'convex' | 'dipped' | 'held' | 'quiet' | 'signal' | 'focus' | 'lift' | 'content' | 'raised';

/** The ten state families: how the material bends in a state (R-28). */
export const STATE_FAMILIES: readonly StateFamily[];

/** The family a state name belongs to unless a component says otherwise. */
export const STATE_NAME_DEFAULTS: Readonly<Record<string, StateFamily>>;

/** Components whose state differs from the name's family (dialog `open` is rest, select `open` is dipped). */
export const COMPONENT_STATE_OVERRIDES: Readonly<Record<string, Readonly<Record<string, StateFamily>>>>;

/** The family of a component's state. Unknown names are `content`. Reproduces every pair of the record's stateMap (1,012: 1,008 catalogue states and 4 added ones). */
export function stateFamilyFor(componentId: string | undefined, stateName: string): StateFamily;

declare const state: {
  STATE_FAMILIES: typeof STATE_FAMILIES;
  STATE_NAME_DEFAULTS: typeof STATE_NAME_DEFAULTS;
  COMPONENT_STATE_OVERRIDES: typeof COMPONENT_STATE_OVERRIDES;
  stateFamilyFor: typeof stateFamilyFor;
  resolveIndicator: typeof resolveIndicator;
  resolveFieldState: typeof resolveFieldState;
  rangeProgress: typeof rangeProgress;
  INDICATOR_ORDER: typeof INDICATOR_ORDER;
  OVERLAYS: typeof OVERLAYS;
  overlayFor: typeof overlayFor;
};
export default state;
