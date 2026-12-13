// chrome.js: the parts every screen shares: the left rail, the top navigation on a phone,
// the language button, and the page frame used by every screen except the game.
//
//   pageShell("history", title, ...content)  ->  rail (desktop) + one column of content
//
// The game screen has its own layout (see screens/game.js) but uses the same rail.

import { h } from './dom.js';
import { createBoardView } from './board-view.js';
import { showcaseBoard } from '../game/showcase.js';
import { icon } from './icons.js';
import { createThemeButton } from './theme.js';
import { t, toggleLang } from '../i18n/i18n.js';

// A button that switches between English and Nepali. It shows the name of the language
// you would switch TO, so "ने" while the app is in English.
export function createLangButton(className = 'btn btn-icon') {
  const button = h('button', { type: 'button', class: className, lang: 'ne', onclick: toggleLang });

  function draw() {
    button.textContent = t('lang.short');
    button.setAttribute('aria-label', t('lang.switch'));
    button.setAttribute('title', t('lang.switch'));
    // The label is in the OTHER language from the page, so mark it for screen readers
    button.setAttribute('lang', t('lang.short') === 'EN' ? 'en' : 'ne');
  }

  function onChange() {
    if (!button.isConnected) document.removeEventListener('langchange', onChange);
    else draw();
  }

  draw();
  document.addEventListener('langchange', onChange);
  return button;
}

const ROUTES = [
  { id: 'home', href: '#/', icon: 'home', text: 'nav.home' },
  { id: 'play', href: '#/setup', icon: 'play', text: 'nav.play' },
  { id: 'history', href: '#/history', icon: 'history', text: 'nav.history' },
  { id: 'settings', href: '#/settings', icon: 'settings', text: 'nav.settings' },
];

// The left rail (desktop). `current` is the id of the screen being shown, or null.
export function createRail(current) {
  return h(
    'nav',
    { class: 'rail', 'aria-label': t('nav.main') },
    h('a', { class: 'rail-logo', href: '#/', 'aria-label': t('nav.logoHome'), title: t('nav.logoHome') }, createLogo(40)),
    ROUTES.map((r) =>
      h(
        'a',
        { class: 'rail-link', href: r.href, 'aria-label': t(r.text), title: t(r.text), 'aria-current': r.id === current ? 'page' : null },
        icon(r.icon, 22)
      )
    ),
    h('div', { class: 'rail-spacer' }),
    createLangButton('rail-link'),
    createThemeButton('rail-link')
  );
}

// The top navigation (phone only): the same links as text buttons, plus the two toggles.
function createTopNav(current) {
  return h(
    'nav',
    { class: 'top-nav', 'aria-label': t('nav.main') },
    h(
      'div',
      { class: 'top-nav-links' },
      ROUTES.map((r) => h('a', { class: 'top-nav-link', href: r.href, 'aria-current': r.id === current ? 'page' : null }, t(r.text)))
    ),
    createLangButton('btn btn-icon'),
    createThemeButton('btn btn-icon')
  );
}

// The frame of every screen except the game: rail on the left (desktop), top navigation
// (phone), then one column of content.
export function pageShell(current, ...content) {
  return h(
    'div',
    { class: 'shell' },
    createRail(current),
    h('main', { class: 'page' }, createTopNav(current), h('div', { class: 'page-body' }, content))
  );
}

// The wordmark: "Bagchal" with the Devanagari name beside it.
export function createTitle(tag = 'h1') {
  return h(tag, { class: 'wordmark' }, t('app.name'), ' ', h('span', { class: 'wordmark-other', lang: t('app.nameOther') === 'Bagchal' ? 'en' : 'ne' }, t('app.nameOther')));
}

// The logo is the tiger piece, the same picture as the favicon. Decorative: the name next to
// it says what it is. (In the rail it is inside a link that has its own label.)
export function createLogo(size) {
  return h('img', { class: 'logo', src: 'img/tiger.webp', alt: '', width: size, height: size });
}

// The board shown on Welcome and Home: the opening position, as a picture only. It is
// described in words for screen readers and hidden on a phone (see screens.css).
export function createShowcaseBoard() {
  const view = createBoardView({ decorative: true });
  view.render({ board: showcaseBoard(), selected: null, destinations: [], lastMove: null, placementHints: false, hint: null, animate: null, interactive: false });
  return h('figure', { class: 'showcase', role: 'img', 'aria-label': t('board.showcase') }, view.element);
}
