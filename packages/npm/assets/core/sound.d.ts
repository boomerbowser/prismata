/** The Prismata sound libraries: the recipes of @prismata/core/sounds, rendered and played. */
export type SoundLibrary = 'main' | 'gentle';
export type SoundCue = 'tap' | 'release' | 'select' | 'toggle-on' | 'toggle-off' | 'detent' | 'limit' | 'present' | 'dismiss' | 'focus' | 'arrive' | 'success' | 'attention' | 'danger' | 'lift' | 'drop';
export type SoundVoice = 'resin' | 'stone' | 'frost' | 'haze' | 'plastic';
export type SoundElement = 'contact' | 'weight' | 'travel' | 'texture' | 'tone';
export type HeldSound = 'swipe' | 'slide' | 'draw';
/** Every volume, 0 to 1.5. Anything left out is 1. They multiply. */
export interface SoundVolume {
  overall?: number;
  voices?: Partial<Record<SoundVoice, number>>;
  elements?: Partial<Record<SoundElement, number>>;
  held?: Partial<Record<HeldSound, number>>;
  cues?: Partial<Record<SoundCue, number>>;
}
export interface SoundPlayerOptions {
  /** The contents of @prismata/core/sounds. */
  sounds: object;
  /** An AudioContext, or a function that makes one at the first sound. */
  context: AudioContext | (() => AudioContext);
  /** Off unless this is true. */
  enabled?: boolean;
  library?: SoundLibrary;
  volume?: SoundVolume;
  now?: () => number;
}
export interface SoundPlayer {
  /** Plays a cue. False when nothing sounded: off, silent in this library, or resting after repeats.
      land: true when the cue's own animation runs beside it, or the ms another one takes to arrive (see `arrivals`). */
  play(cue: SoundCue, how?: 'sheet' | { where?: 'sheet'; land?: boolean | number }): boolean;
  /** The sound under a moving finger. speed is in points a millisecond. */
  hold(kind: HeldSound): { move(speed: number): void; end(): void };
  set(next: { enabled?: boolean; library?: SoundLibrary; volume?: SoundVolume; quieter?: boolean }): void;
  close(): void;
}
export const RATE: 48000;
export function render(sounds: object, cue: SoundCue, rate: number, take?: number, where?: string, mix?: { elements?: Partial<Record<SoundElement, number>>; land?: boolean | number }): Float32Array;
/** A cue, or a haptic from @prismata/core/haptics, with its contacts moved to when its animation arrives. */
export function landed<T extends object>(cue: T, land?: boolean | number): T;
export function library(sounds: object, name: SoundLibrary): object;
export function gainOf(sounds: object, name: SoundLibrary, cue: SoundCue, volume?: SoundVolume): number;
export function ceilingOf(sounds: object, name: SoundLibrary): number;
export function createPlayer(options: SoundPlayerOptions): SoundPlayer;
