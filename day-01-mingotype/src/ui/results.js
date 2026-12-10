/**
 * results.js — builds the results screen for a finished test.
 *
 * Scored tests show WPM, accuracy, a WPM-over-time chart and detail stats.
 * Zen sessions are not scored, so they get a small summary instead.
 * Everything is built with DOM calls (no innerHTML).
 */

import { el } from '../utils/dom.js';
import { formatSeconds, formatTestLabel } from '../utils/format.js';
import { attachChart } from './chart.js';

function heroStat(label, value, title) {
  return el('div', {}, [
    el('span', { className: 'stat-hero-label', text: label }),
    el('span', { className: 'stat-hero-value', text: value, attrs: title ? { title } : {} }),
  ]);
}

function detail(label, valueNode, extraClass = '') {
  return el('div', { className: `detail ${extraClass}`.trim() }, [el('dt', { text: label }), el('dd', {}, [valueNode])]);
}

function textValue(text) {
  return document.createTextNode(text);
}

/** "87 / 3 / 1 / 2" with a color per category and a spoken label. */
function charactersValue({ correct, incorrect, extra, missed }) {
  const part = (className, value) => el('span', { className, text: String(value) });
  const separator = () => el('span', { className: 'split-sep', text: '/' });
  return el(
    'span',
    {
      className: 'detail-split',
      attrs: {
        title: 'correct / incorrect / extra / missed',
        'aria-label': `${correct} correct, ${incorrect} incorrect, ${extra} extra, ${missed} missed`,
      },
    },
    [
      part('split-correct', correct), separator(), part('split-incorrect', incorrect), separator(),
      part('split-extra', extra), separator(), part('split-missed', missed),
    ],
  );
}

function personalBestBadge({ isPersonalBest, previousBest }) {
  if (isPersonalBest) return el('span', { className: 'badge', text: 'new personal best' });
  if (previousBest) {
    return el('span', { className: 'results-note', text: `personal best: ${Math.round(previousBest.wpm)} wpm` });
  }
  return null;
}

/**
 * Render the results into `container` and return helpers.
 * The container must already be visible so the chart can measure itself.
 *
 * @param {HTMLElement} container
 * @param {object} options
 * @param {object} options.result - Result from the session.
 * @param {{isPersonalBest: boolean, previousBest: object|null}} options.personalBest
 * @param {{onNext: () => void, onRepeat: () => void}} options.handlers
 * @returns {{focusPrimary: () => void, dispose: () => void}}
 *   `focusPrimary` focuses the results panel itself (not a button), so a stray Space
 *   from someone still typing can't trigger "next test" before they see their score.
 */
export function renderResults(container, { result, personalBest, handlers }) {
  const nextButton = el('button', { className: 'btn btn-primary', text: 'next test', attrs: { type: 'button', 'aria-label': 'Next test' }, on: { click: handlers.onNext } });
  const repeatButton = el('button', { className: 'btn btn-ghost', text: 'repeat test', attrs: { type: 'button', 'aria-label': 'Repeat the same test' }, on: { click: handlers.onRepeat } });
  const actions = el('div', { className: 'results-actions' }, [nextButton, repeatButton]);
  const label = formatTestLabel(result.settings);
  let disposeChart = () => {};
  let body;

  if (result.zen) {
    body = [
      el('div', { className: 'results-hero' }, [
        heroStat('time', formatSeconds(result.elapsedSeconds)),
        heroStat('words', String(result.wordCount)),
      ]),
      el('dl', { className: 'results-details' }, [
        detail('test', textValue(label), 'detail-wide'),
        detail('characters typed', textValue(String(result.characterCount))),
      ]),
      el('p', { className: 'results-note', text: 'Zen sessions are free typing, so they are not scored or saved.' }),
    ];
  } else {
    const canvas = el('canvas', {
      className: 'chart',
      attrs: { role: 'img', 'aria-label': `Chart of words per minute over ${Math.round(result.elapsedSeconds)} seconds. Final speed ${Math.round(result.wpm)} words per minute.` },
    });
    const badge = personalBestBadge(personalBest);
    body = [
      el('div', { className: 'results-main' }, [
        el('div', { className: 'results-hero' }, [
          heroStat('wpm', String(Math.round(result.wpm)), `${result.wpm} wpm`),
          heroStat('acc', `${Math.round(result.accuracy)}%`, `${result.accuracy}%`),
        ]),
        canvas,
      ]),
      el('div', { className: 'results-badge-row' }, badge ? [badge] : []),
      el('dl', { className: 'results-details' }, [
        detail('test', textValue(label), 'detail-wide'),
        detail('raw wpm', textValue(String(Math.round(result.rawWpm)))),
        detail('consistency', textValue(`${Math.round(result.consistency)}%`)),
        detail('characters', charactersValue(result.characters)),
        detail('time', textValue(formatSeconds(result.elapsedSeconds))),
      ]),
    ];
    container.replaceChildren(el('div', { className: 'results' }, [...body, actions]));
    disposeChart = attachChart(canvas, result.samples);
    return { focusPrimary: () => container.focus({ preventScroll: true }), dispose: disposeChart };
  }

  container.replaceChildren(el('div', { className: 'results' }, [...body, actions]));
  return { focusPrimary: () => container.focus({ preventScroll: true }), dispose: disposeChart };
}
