// result.js: the screen after a game. It shows the latest finished game from the history,
// so it also works after a reload.

import { h } from '../dom.js';
import { pageShell } from '../chrome.js';
import { t } from '../../i18n/i18n.js';
import { storage } from '../../storage/storage.js';
import { noPointsReason } from '../../game/scoring.js';
import { CHARACTERS, describeEnd, sideWord, winnerOf } from '../describe.js';

export function renderResult(_params, container) {
  const record = storage.loadHistory()[0];

  if (!record) {
    container.append(pageShell('play', h('h1', { class: 'page-title' }, t('result.title')), h('p', {}, t('result.none')), h('a', { class: 'btn btn-primary', href: '#/setup' }, t('nav.play'))));
    return;
  }

  const winner = winnerOf(record);
  const isLocal = record.mode === 'local';
  const youAre = isLocal ? null : record.playerSide;

  let headline;
  if (winner === 'draw') headline = t('result.draw');
  else if (isLocal) headline = t('result.sideWins', { side: sideWord(winner) });
  else headline = record.result === 'win' ? t('result.youWin') : t('result.youLose');

  // The line about points: earned, or why there are none.
  const why = noPointsReason(record);
  let pointsText;
  if (why === null) pointsText = t('result.pointsEarned', { n: record.points });
  else if (why === 'local') pointsText = t('result.zeroLocal');
  else if (why === 'assisted') pointsText = t('result.zeroAssisted');
  else pointsText = t('result.zeroNoWin');

  // A line from the character. Only against the computer, and not for a draw.
  let line = null;
  if (!isLocal && record.result !== 'draw') {
    const who = CHARACTERS[record.mode];
    // the character loses when the player wins (a resignation counts as the character winning)
    const key = `speech.${record.mode}.${record.result === 'win' ? 'charLoses' : 'charWins'}.1`;
    line = h('figure', { class: 'quote' }, h('img', { class: 'avatar', src: who.image, alt: '', width: 56, height: 56 }), h('figcaption', {}, h('span', { class: 'quote-name' }, t(who.nameKey)), h('p', { class: 'quote-text' }, t(key))));
  }

  const settings = storage.loadSettings();
  container.append(
    pageShell(
      'play',
      h('h1', { class: 'page-title' }, headline),
      h('p', { class: 'lead' }, describeEnd(winner, record.reason, youAre)),
      h('p', { class: 'result-points' }, pointsText),
      line,
      h('div', { class: 'button-row' }, h('a', { class: 'btn btn-primary', href: `#/game/${settings.lastMode}/${settings.lastSide}` }, t('result.playAgain')), h('a', { class: 'btn', href: '#/' }, t('result.home')))
    )
  );
}
