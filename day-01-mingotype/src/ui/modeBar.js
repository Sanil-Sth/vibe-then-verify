/**
 * modeBar.js — the selector bar above the text: content, mode, and the
 * mode-specific amount (seconds, word count, or quote length).
 *
 * The bar is rebuilt whenever settings change. Every option is a real
 * <button> with `aria-pressed`, so it works with Tab, Space and Enter, and
 * keyboard focus is restored after each rebuild.
 */

import { CODE_LANGUAGES, CONTENT_TYPES, MODES, TIME_OPTIONS, WORD_COUNT_OPTIONS, QUOTE_LENGTH_OPTIONS } from '../config.js';
import { el } from '../utils/dom.js';

/** Which options (and group label) each mode offers for its "amount". */
const AMOUNT_GROUPS = Object.freeze({
  time: { label: 'Duration in seconds', options: TIME_OPTIONS },
  words: { label: 'Number of words', options: WORD_COUNT_OPTIONS },
  quote: { label: 'Quote length', options: QUOTE_LENGTH_OPTIONS },
});

/**
 * @param {object} options
 * @param {HTMLElement} options.container - Element to render into.
 * @param {(patch: object, meta: {fromKeyboard: boolean}) => void} options.onChange
 *   Called with a settings patch, e.g. `{ mode: 'words' }` or `{ amounts: { time: 60 } }`.
 * @returns {{render: (settings: object) => void}}
 */
export function createModeBar({ container, onChange }) {
  function createGroup(name, label, options, selected, makePatch) {
    const buttons = options.map((option) => {
      const key = `${name}:${option}`;
      return el('button', {
        className: 'pill',
        text: String(option),
        attrs: { type: 'button', 'aria-pressed': String(option === selected), 'data-key': key },
        on: {
          // `detail` is 0 for keyboard activation (Enter/Space) and >= 1 for mouse clicks.
          click: (event) => onChange(makePatch(option), { fromKeyboard: event.detail === 0 }),
        },
      });
    });
    return el('div', { className: 'pill-group', attrs: { role: 'group', 'aria-label': label } }, buttons);
  }

  return {
    /** Rebuild the bar for the given settings. */
    render(settings) {
      const hadFocus = container.contains(document.activeElement);
      const focusedKey = hadFocus ? document.activeElement.dataset.key : null;

      const groups = [
        createGroup('content', 'Content type', CONTENT_TYPES, settings.content, (content) => ({ content })),
      ];
      if (settings.content === 'code') {
        groups.push(createGroup('language', 'Programming language', CODE_LANGUAGES, settings.language, (language) => ({ language })));
      }
      groups.push(createGroup('mode', 'Test mode', MODES, settings.mode, (mode) => ({ mode })));
      const amountGroup = AMOUNT_GROUPS[settings.mode];
      if (amountGroup) {
        groups.push(
          createGroup(
            `amount-${settings.mode}`,
            amountGroup.label,
            amountGroup.options,
            settings.amounts[settings.mode],
            (value) => ({ amounts: { [settings.mode]: value } }),
          ),
        );
      }
      container.replaceChildren(...groups);
      if (focusedKey) container.querySelector(`[data-key="${focusedKey}"]`)?.focus({ preventScroll: true });
    },
  };
}
