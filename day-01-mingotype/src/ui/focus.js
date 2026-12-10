/**
 * focus.js — keeps the typing area focused and manages "distraction-free" mode.
 *
 * - Shows a "click here to focus" overlay (via the `is-unfocused` class)
 *   whenever the typing area loses focus.
 * - Hides menus while typing (`is-typing` on <body>) and brings them back
 *   as soon as the mouse moves.
 */

import { MOUSE_REVEAL_THRESHOLD_PX } from '../config.js';

/**
 * @param {{area: HTMLElement}} elements - The focusable typing area.
 * @returns {{focusArea: () => void, setTyping: (isTyping: boolean) => void}}
 */
export function createFocusManager({ area }) {
  const body = document.body;
  let lastX = null;
  let lastY = null;

  const syncOverlay = () => area.classList.toggle('is-unfocused', document.activeElement !== area);

  area.addEventListener('focus', syncOverlay);
  area.addEventListener('blur', syncOverlay);
  area.addEventListener('click', () => area.focus({ preventScroll: true }));
  syncOverlay();

  document.addEventListener('mousemove', (event) => {
    const moved = lastX === null ? 0 : Math.abs(event.clientX - lastX) + Math.abs(event.clientY - lastY);
    lastX = event.clientX;
    lastY = event.clientY;
    if (moved >= MOUSE_REVEAL_THRESHOLD_PX) body.classList.remove('is-typing');
  });

  return {
    /** Focus the typing area (without scrolling the page). */
    focusArea() {
      area.focus({ preventScroll: true });
    },

    /** Hide (true) or show (false) the menus. */
    setTyping(isTyping) {
      body.classList.toggle('is-typing', isTyping);
    },
  };
}
