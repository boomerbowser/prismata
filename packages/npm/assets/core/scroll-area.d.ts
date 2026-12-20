/** The attribute a scroll area carries: `at-start`, `scrolling`, `at-end`, or `none` when nothing overflows. */
export declare const ATTRIBUTE: 'data-scroll-area';
export type ScrollAreaState = 'at-start' | 'scrolling' | 'at-end' | 'none';
/** The thumb's length and offset along its track, and the state, for one measurement. Pure. */
export declare function measure(input: { visible: number; content: number; scrolled: number; track: number; minimum?: number }): {
  state: ScrollAreaState;
  length: number;
  offset: number;
};
/** Size, place and drag the drawn thumb of one `.pr-scroll-area`. Returns a function that detaches it. */
export declare function attach(region: Element): () => void;

declare const scrollArea: {
  ATTRIBUTE: typeof ATTRIBUTE;
  measure: typeof measure;
  attach: typeof attach;
};
export default scrollArea;
