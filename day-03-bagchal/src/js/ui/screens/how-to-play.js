// how-to-play.js: four short steps and a small diagram of a capture.
// Opening this screen counts as having seen the first-time offer on the home screen.

import { h, s } from '../dom.js';
import { pageShell } from '../chrome.js';
import { t } from '../../i18n/i18n.js';
import { storage } from '../../storage/storage.js';

// A tiger, a goat and an empty point on one line. An arrow shows the jump.
function captureDiagram() {
  const piece = (src, x) => s('image', { href: src, x: x - 22, y: 28, width: 44, height: 44 });
  return s(
    'svg',
    { class: 'diagram', viewBox: '0 0 280 110', role: 'img', 'aria-label': t('howto.diagram') },
    s('line', { class: 'diagram-line', x1: 40, y1: 50, x2: 240, y2: 50 }),
    s('circle', { class: 'diagram-empty', cx: 240, cy: 50, r: 20 }),
    piece('img/tiger.webp', 40),
    piece('img/goat.webp', 140),
    s('path', { class: 'diagram-arrow', d: 'M 48 22 Q 140 -14 232 22', fill: 'none' }),
    s('path', { class: 'diagram-arrowhead', d: 'M 224 14 L 234 24 L 220 26 Z' })
  );
}

export function renderHowToPlay(_params, container) {
  storage.saveSettings({ howToSeen: true });

  const steps = [1, 2, 3, 4].map((n) =>
    h('li', { class: 'step' }, h('h2', {}, t(`howto.step${n}Title`)), h('p', {}, t(`howto.step${n}`)), n === 3 ? captureDiagram() : null)
  );

  container.append(
    pageShell(
      null,
      h('h1', { class: 'page-title' }, t('howto.title')),
      h('ol', { class: 'steps' }, steps),
      h('div', { class: 'button-row' }, h('a', { class: 'btn btn-primary', href: '#/setup' }, t('howto.start')), h('a', { class: 'btn', href: '#/' }, t('nav.home')))
    )
  );
}
