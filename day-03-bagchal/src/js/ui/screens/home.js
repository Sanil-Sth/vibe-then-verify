// home.js: the home screen. Title, greeting, and the three things you can do.
// The first time, it also offers the How to play card.

import { h } from '../dom.js';
import { icon } from '../icons.js';
import { pageShell, createTitle, createLogo, createShowcaseBoard } from '../chrome.js';
import { t } from '../../i18n/i18n.js';
import { storage } from '../../storage/storage.js';

export function renderHome(_params, container) {
  const profile = storage.loadProfile();
  const settings = storage.loadSettings();

  const offer = settings.howToSeen
    ? null
    : h(
        'section',
        { class: 'card offer' },
        h('h2', {}, t('home.offerTitle')),
        h('p', {}, t('home.offerText')),
        h(
          'div',
          { class: 'button-row' },
          h('a', { class: 'btn btn-primary', href: '#/how-to-play' }, t('home.offerShow')),
          h(
            'button',
            {
              type: 'button',
              class: 'btn',
              onclick: () => {
                storage.saveSettings({ howToSeen: true });
                offer.remove();
              },
            },
            t('home.offerDismiss')
          )
        )
      );

  const shell = pageShell(
    'home',
    h(
      'div',
      { class: 'home-split' },
      h(
        'div',
        { class: 'home-main' },
        h('header', { class: 'home-head' }, h('div', { class: 'brand' }, createLogo(56), createTitle()), h('p', { class: 'lead' }, t('app.tagline')), h('p', { class: 'greeting' }, t('home.greeting', { name: profile ? profile.username : '' }))),
        offer,
        h(
          'div',
          { class: 'home-actions' },
          h('a', { class: 'btn btn-primary btn-large', href: '#/setup' }, icon('play'), t('home.play')),
          h('a', { class: 'btn btn-large', href: '#/history' }, icon('history'), t('home.history')),
          h('a', { class: 'btn btn-large', href: '#/how-to-play' }, t('home.howTo'))
        )
      ),
      createShowcaseBoard()
    )
  );
  shell.querySelector('.page-body').classList.add('page-body-wide'); // room for the board beside the text
  container.append(shell);
}
