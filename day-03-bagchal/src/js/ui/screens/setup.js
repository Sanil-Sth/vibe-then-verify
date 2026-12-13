// setup.js: pick an opponent and a side, then start.
// The last choice is already selected when the screen opens.

import { h } from '../dom.js';
import { pageShell } from '../chrome.js';
import { navigate } from '../router.js';
import { t } from '../../i18n/i18n.js';
import { storage } from '../../storage/storage.js';
import { CHARACTERS, pieceImage } from '../describe.js';

const OPPONENTS = [
  { mode: 'raju', name: () => t('char.raju'), about: 'setup.raju', image: CHARACTERS.raju.image },
  { mode: 'baje', name: () => t('char.baje'), about: 'setup.baje', image: CHARACTERS.baje.image },
  { mode: 'local', name: () => t('mode.local'), about: 'setup.local', image: 'img/tiger.webp' },
];

// A group of radio buttons drawn as cards. Real <input type="radio"> elements are used,
// so keyboard (arrow keys) and screen readers work without extra code.
function choiceGroup(name, legend, options, selected, onChange) {
  const inputs = options.map((o) =>
    h('input', { type: 'radio', name, value: o.value, class: 'choice-input', checked: o.value === selected || null, onchange: () => onChange(o.value) })
  );
  const cards = options.map((o, i) =>
    h('label', { class: `choice ${o.className || ''}` }, inputs[i], h('img', { class: 'avatar', src: o.image, alt: '', width: 56, height: 56 }), h('span', { class: 'choice-text' }, h('span', { class: 'choice-title' }, o.title), o.about ? h('span', { class: 'choice-about' }, o.about) : null))
  );
  return h('fieldset', { class: 'choices' }, h('legend', { class: 'field-label' }, legend), h('div', { class: 'choice-list' }, cards));
}

export function renderSetup(_params, container) {
  const settings = storage.loadSettings();
  let mode = settings.lastMode;
  let side = settings.lastSide;

  const localNote = h('p', { class: 'note', 'aria-live': 'polite' });
  function showNote() {
    localNote.textContent = mode === 'local' ? t('setup.localNote') : '';
  }

  const opponentGroup = choiceGroup(
    'opponent',
    t('setup.opponent'),
    OPPONENTS.map((o) => ({ value: o.mode, title: o.name(), about: t(o.about), image: o.image })),
    mode,
    (value) => {
      mode = value;
      showNote();
    }
  );

  const sideGroup = choiceGroup(
    'side',
    t('setup.side'),
    [
      { value: 'goat', title: t('side.goats'), about: t('setup.goatsAbout'), image: pieceImage('goat') },
      { value: 'tiger', title: t('side.tigers'), about: t('setup.tigersAbout'), image: pieceImage('tiger') },
    ],
    side,
    (value) => {
      side = value;
    }
  );

  showNote();
  container.append(
    pageShell(
      'play',
      h('h1', { class: 'page-title' }, t('setup.title')),
      h(
        'form',
        {
          class: 'form form-wide',
          onsubmit: (event) => {
            event.preventDefault();
            storage.saveSettings({ lastMode: mode, lastSide: side });
            navigate(`/game/${mode}/${side}`);
          },
        },
        opponentGroup,
        sideGroup,
        localNote,
        h('button', { type: 'submit', class: 'btn btn-primary btn-large' }, t('setup.start'))
      )
    )
  );
}
