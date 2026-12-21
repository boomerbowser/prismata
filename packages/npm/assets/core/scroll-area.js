/* Prismata headless core: the scroll area's drawn scrollbar.
 *
 * A browser's scrollbar cannot be drawn as the baseline draws the scroll area's: the
 * standard properties give two colours and a coarse width, and the older pseudo-elements
 * are ignored wherever the standard ones apply. So `.pr-scroll-area` carries the bar as
 * two real elements, and this sizes and places the thumb from the viewport's scroll:
 *
 *   length = track × visible ÷ content     (never under --pr-scrollbar-thumb-min)
 *   offset = (track − length) × scrolled ÷ (content − visible)
 *
 * It writes `--pr-scroll-area-thumb-length` and `--pr-scroll-area-thumb-offset` on the
 * thumb and marks the region `data-scroll-area`: `at-start`, `scrolling` or `at-end`, the
 * catalogue's three states, or `none` when nothing overflows (the bar is then hidden).
 * Dragging the thumb scrolls the viewport. The viewport keeps its own keyboard, wheel and
 * touch scrolling; nothing here replaces them.
 *
 * Loaded as a classic script it attaches every `.pr-scroll-area` in the document. As a
 * module, call `attach(element)`; it returns the function that detaches it.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    (root.PrismataCore = root.PrismataCore || {}).scrollArea = api;
    if (typeof document !== 'undefined') {
      const run = () => document.querySelectorAll('.pr-scroll-area').forEach((el) => api.attach(el));
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
      else run();
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ATTRIBUTE = 'data-scroll-area';

  /** The thumb's length and offset, and the state, for one measurement. Pure. */
  function measure({ visible, content, scrolled, track, minimum = 0 }) {
    if (!(content > visible) || !(track > 0)) return { state: 'none', length: track, offset: 0 };
    const range = content - visible;
    const length = Math.min(track, Math.max(minimum, (track * visible) / content));
    const at = Math.min(range, Math.max(0, scrolled));
    const offset = range > 0 ? ((track - length) * at) / range : 0;
    const state = at <= 0.5 ? 'at-start' : at >= range - 0.5 ? 'at-end' : 'scrolling';
    return { state, length, offset };
  }

  function attach(region) {
    const viewport = region.querySelector(':scope > .pr-scroll-area-viewport');
    const track = region.querySelector(':scope > .pr-scroll-area-track');
    const thumb = track && track.querySelector('.pr-scroll-area-thumb');
    if (!viewport || !track || !thumb) return () => {};
    const view = region.ownerDocument.defaultView;
    let frame = 0;

    function update() {
      frame = 0;
      /* The track runs the region's height less its inset at both ends. Read from the
         computed inset, so it holds while the track is still hidden. */
      const style = view.getComputedStyle(track);
      const inset = (parseFloat(style.top) || 0) + (parseFloat(style.bottom) || 0);
      const m = measure({
        visible: viewport.clientHeight,
        content: viewport.scrollHeight,
        scrolled: viewport.scrollTop,
        track: region.clientHeight - inset,
        minimum: parseFloat(view.getComputedStyle(thumb).minHeight) || 0,
      });
      region.setAttribute(ATTRIBUTE, m.state);
      if (m.state === 'none') return;
      thumb.style.setProperty('--pr-scroll-area-thumb-length', `${m.length}px`);
      thumb.style.setProperty('--pr-scroll-area-thumb-offset', `${m.offset}px`);
    }
    const schedule = () => { if (!frame) frame = view.requestAnimationFrame(update); };

    /* Dragging the thumb moves the content by the same share of its range. */
    let drag = null;
    function down(event) {
      if (event.button !== 0) return;
      drag = { id: event.pointerId, y: event.clientY, top: viewport.scrollTop };
      thumb.setPointerCapture(event.pointerId);
      event.preventDefault();
    }
    function move(event) {
      if (!drag || event.pointerId !== drag.id) return;
      const room = track.clientHeight - thumb.offsetHeight;
      const range = viewport.scrollHeight - viewport.clientHeight;
      if (room > 0) viewport.scrollTop = drag.top + ((event.clientY - drag.y) * range) / room;
    }
    function up(event) { if (drag && event.pointerId === drag.id) drag = null; }

    viewport.addEventListener('scroll', schedule, { passive: true });
    thumb.addEventListener('pointerdown', down);
    thumb.addEventListener('pointermove', move);
    thumb.addEventListener('pointerup', up);
    thumb.addEventListener('pointercancel', up);
    const resize = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(schedule) : null;
    if (resize) { resize.observe(viewport); if (viewport.firstElementChild) resize.observe(viewport.firstElementChild); }
    update();

    return function detach() {
      if (frame) view.cancelAnimationFrame(frame);
      viewport.removeEventListener('scroll', schedule);
      thumb.removeEventListener('pointerdown', down);
      thumb.removeEventListener('pointermove', move);
      thumb.removeEventListener('pointerup', up);
      thumb.removeEventListener('pointercancel', up);
      if (resize) resize.disconnect();
      region.removeAttribute(ATTRIBUTE);
      thumb.style.removeProperty('--pr-scroll-area-thumb-length');
      thumb.style.removeProperty('--pr-scroll-area-thumb-offset');
    };
  }

  return { ATTRIBUTE, measure, attach };
});
