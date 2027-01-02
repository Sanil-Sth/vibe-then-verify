// setup.js: pick an opponent and a side, or start pass and play.
// The last opponent and side are already selected when the screen opens.

import { h } from '../dom.js';
import { pageShell } from '../chrome.js';
import { navigate } from '../router.js';
import { t } from '../../i18n/i18n.js';
import { storage } from '../../storage/storage.js';
import { CHARACTERS, pieceImage } from '../describe.js';

// Real radio buttons, so arrow keys and screen readers work without extra code.
const radio = (name, value, checked, onchange) =>
  h('input', { type: 'radio', name, value, class: 'pick-input', checked: checked || null, onchange });

export function renderSetup(_params, container) {
  const settings = storage.loadSettings();
  let opponent = settings.lastOpponent;
  let side = settings.lastSide;

  const portrait = h('img', { class: 'featured-portrait', alt: '', width: 220, height: 220 });
  const name = h('h2', { class: 'featured-name' });
  const rank = h('p', { class: 'featured-rank' });
  const about = h('p', { class: 'featured-about' });
  const play = h('button', { type: 'submit', class: 'btn btn-primary btn-large' });

  function showOpponent() {
    const c = CHARACTERS[opponent];
    portrait.src = c.image;
    name.textContent = t(c.nameKey);
    rank.textContent = `${t(`setup.rank.${c.id}`)} · ${t('setup.levelShort', { n: c.level })}`;
    about.textContent = t(`setup.${c.id}`);
    play.textContent = t('setup.playName', { name: t(c.nameKey) });
  }

  const gallery = Object.values(CHARACTERS).map((c) =>
    h('label', { class: 'pick' },
      radio('opponent', c.id, c.id === opponent, () => { opponent = c.id; showOpponent(); }),
      h('img', { class: 'avatar', src: c.image, alt: '', width: 48, height: 48 }),
      h('span', {}, t(c.nameKey)))
  );

  // The same side choice appears in both forms, so every copy is kept in step.
  const copies = [];
  function sideSwitch(group, legend) {
    const inputs = ['goat', 'tiger'].map((value) =>
      radio(group, value, value === side, () => {
        side = value;
        for (const copy of copies) copy.checked = copy.value === side;
      })
    );
    copies.push(...inputs);
    return h('fieldset', { class: 'side-switch' },
      h('legend', { class: 'field-label' }, legend),
      inputs.map((input) =>
        h('label', { class: 'side-option' }, input,
          h('img', { class: 'avatar', src: pieceImage(input.value), alt: '', width: 32, height: 32 }),
          h('span', {}, h('strong', {}, t(`side.${input.value}s`)), h('small', {}, t(`setup.${input.value}sAbout`))))));
  }

  function start(mode) {
    const saved = { lastMode: mode, lastSide: side };
    if (mode !== 'local') saved.lastOpponent = mode;
    storage.saveSettings(saved);
    navigate(`/game/${mode}/${side}`);
  }
  const onSubmit = (mode) => (event) => {
    event.preventDefault();
    start(mode());
  };

  const shell = pageShell('play',
    h('h1', { class: 'page-title' }, t('setup.title')),
    h('form', { class: 'opponent-picker', onsubmit: onSubmit(() => opponent) },
      h('section', { class: 'featured', 'aria-live': 'polite' }, portrait, h('div', {}, name, rank, about)),
      h('div', { class: 'picker-side' },
        h('fieldset', { class: 'gallery' }, h('legend', { class: 'field-label' }, t('setup.opponent')), gallery),
        sideSwitch('side', t('setup.playAs')),
        play)),
    h('section', { class: 'friend' },
      h('h2', { class: 'field-label' }, t('setup.friend')),
      h('details', { class: 'friend-card' },
        h('summary', {}, h('img', { class: 'avatar', src: 'img/tiger.webp', alt: '', width: 48, height: 48 }),
          h('span', {}, h('strong', {}, t('mode.local')), h('small', {}, t('setup.local')))),
        h('form', { class: 'friend-form', onsubmit: onSubmit(() => 'local') },
          sideSwitch('local-side', t('setup.p1Side')),
          h('p', { class: 'note' }, t('setup.localNote')),
          h('button', { type: 'submit', class: 'btn btn-large' }, t('setup.startLocal'))))));
  shell.querySelector('.page-body').classList.add('page-body-wide');
  showOpponent();
  container.append(shell);
}
