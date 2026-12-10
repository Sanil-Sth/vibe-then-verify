/**
 * history.js — the history page: personal bests plus the last tests.
 * Built with DOM calls only (no innerHTML).
 */

import { el } from '../utils/dom.js';
import { formatDate, formatTestLabel } from '../utils/format.js';

function bestsSection(bests) {
  if (bests.length === 0) return null;
  const items = bests.map((best) =>
    el('li', { className: 'best-item' }, [
      el('span', { className: 'best-item-label', text: formatTestLabel(best) }),
      el('span', { className: 'best-item-value', text: `${Math.round(best.wpm)} wpm` }),
    ]),
  );
  return el('div', {}, [
    el('h3', { className: 'history-subtitle', text: 'personal bests' }),
    el('ul', { className: 'best-list' }, items),
  ]);
}

function historyTable(entries) {
  const head = el('thead', {}, [
    el('tr', {}, ['date', 'test', 'wpm', 'accuracy'].map((name) => el('th', { text: name, attrs: { scope: 'col' } }))),
  ]);
  const rows = entries.map((entry) =>
    el('tr', {}, [
      el('td', { text: formatDate(entry.date) }),
      el('td', { text: formatTestLabel(entry) }),
      el('td', { className: 'cell-wpm', text: String(Math.round(entry.wpm)) }),
      el('td', { text: `${Math.round(entry.accuracy)}%` }),
    ]),
  );
  return el('div', { className: 'history-table-wrap' }, [
    el('table', { className: 'history-table' }, [head, el('tbody', {}, rows)]),
  ]);
}

/**
 * @param {HTMLElement} container
 * @param {object} options
 * @param {object[]} options.entries - Newest-first history entries.
 * @param {object[]} options.bests - Personal bests.
 * @param {() => void} options.onClear - Called when "clear history" is pressed.
 */
export function renderHistory(container, { entries, bests, onClear }) {
  const clearButton = el('button', {
    className: 'btn btn-danger',
    text: 'clear history',
    attrs: { type: 'button', 'aria-label': 'Clear history' },
    on: { click: onClear },
  });
  clearButton.disabled = entries.length === 0;

  const content = entries.length === 0
    ? el('p', { className: 'history-empty', text: 'No tests yet. Finish a test and it will show up here.' })
    : historyTable(entries);

  const children = [
    el('div', { className: 'history-header' }, [
      el('h2', { className: 'history-title', text: 'history' }),
      clearButton,
    ]),
    bestsSection(bests),
    el('h3', { className: 'history-subtitle', text: `last ${entries.length} test${entries.length === 1 ? '' : 's'}` }),
    content,
  ].filter(Boolean);

  container.replaceChildren(el('div', { className: 'history' }, children));
}
