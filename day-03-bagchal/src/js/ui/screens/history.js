// history.js: the games played on this device, newest first, with totals and the scoring rules.

import { h } from '../dom.js';
import { pageShell } from '../chrome.js';
import { t, getLang } from '../../i18n/i18n.js';
import { storage } from '../../storage/storage.js';
import { totals, BASE_POINTS, GOAT_BONUS_PER_GOAT, TIGER_BONUS_START } from '../../game/scoring.js';
import { CAPTURES_TO_WIN } from '../../engine/rules.js';
import { sideWord, winnerOf } from '../describe.js';

function opponentName(mode) {
  return mode === 'local' ? t('mode.local') : t(`char.${mode}`);
}

function formatDate(iso) {
  const locale = getLang() === 'ne' ? 'ne-NP' : 'en-GB';
  return new Date(iso).toLocaleString(locale, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function recordRow(record) {
  const isLocal = record.mode === 'local';
  const outcome = isLocal
    ? record.result === 'draw'
      ? t('history.draw')
      : t('history.sideWon', { side: sideWord(winnerOf(record)) })
    : t(`history.${record.result}`);
  const parts = [t('history.vs', { opponent: opponentName(record.mode) })];
  if (!isLocal) parts.push(t('history.asSide', { side: sideWord(record.playerSide) }));
  parts.push(t('history.movesCount', { n: record.moves }));

  return h(
    'li',
    { class: 'record' },
    h('div', { class: 'record-main' }, h('span', { class: `record-result result-${record.result}` }, outcome), h('span', { class: 'record-points' }, t('result.points', { n: record.points }))),
    h('div', { class: 'record-sub' }, parts.join(', ')),
    h('div', { class: 'record-sub' }, formatDate(record.playedAt), record.assisted ? h('span', { class: 'tag' }, t('history.assisted')) : null)
  );
}

export function renderHistory(_params, container) {
  const history = storage.loadHistory();
  const sum = totals(history);

  const stat = (value, labelKey) => h('div', { class: 'stat' }, h('span', { class: 'stat-value' }, String(value)), h('span', { class: 'stat-label' }, t(labelKey)));

  const body = history.length
    ? [h('div', { class: 'stats' }, stat(sum.points, 'history.totalPoints'), stat(sum.wins, 'history.totalWins'), stat(sum.games, 'history.totalGames')), h('ul', { class: 'records' }, history.map(recordRow))]
    : [h('p', {}, t('history.empty')), h('div', { class: 'button-row' }, h('a', { class: 'btn btn-primary', href: '#/setup' }, t('history.play')))];

  const rules = h(
    'section',
    { class: 'card rules' },
    h('h2', {}, t('history.rulesTitle')),
    h('p', {}, t('history.ruleBase', BASE_POINTS)),
    h('p', {}, t('history.ruleGoat', { each: GOAT_BONUS_PER_GOAT, max: GOAT_BONUS_PER_GOAT * CAPTURES_TO_WIN })),
    h('p', {}, t('history.ruleTiger', { start: TIGER_BONUS_START })),
    h('p', {}, t('history.ruleNone'))
  );

  container.append(pageShell('history', h('h1', { class: 'page-title' }, t('history.title')), body, rules));
}
