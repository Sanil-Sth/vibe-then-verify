// settings.js: theme, language, sound, How to play, and the note about local data.
// There is no username field on purpose: the username cannot be changed once it is set.

import { h } from '../dom.js';
import { pageShell } from '../chrome.js';
import { setTheme, currentTheme } from '../theme.js';
import { setLang, getLang } from '../../i18n/i18n.js';
import { t } from '../../i18n/i18n.js';
import { storage } from '../../storage/storage.js';
import { refresh } from '../router.js';

// Two or three buttons where exactly one is pressed, like a switch with named positions.
function segmented(legend, options, selected, onPick) {
  const buttons = options.map((o) =>
    h('button', { type: 'button', class: 'segment', 'aria-pressed': String(o.value === selected), lang: o.lang || null, onclick: () => onPick(o.value) }, o.text)
  );
  return h('div', { class: 'setting' }, h('span', { class: 'field-label', id: `label-${legend.id}` }, legend.text), h('div', { class: 'segments', role: 'group', 'aria-labelledby': `label-${legend.id}` }, buttons));
}

export function renderSettings(_params, container) {
  const settings = storage.loadSettings();
  const profile = storage.loadProfile();

  const theme = segmented(
    { id: 'theme', text: t('settings.theme') },
    [
      { value: 'dark', text: t('settings.themeDark') },
      { value: 'light', text: t('settings.themeLight') },
    ],
    currentTheme(),
    (value) => {
      setTheme(value);
      refresh();
    }
  );

  const language = segmented(
    { id: 'lang', text: t('settings.language') },
    [
      { value: 'en', text: 'English', lang: 'en' },
      { value: 'ne', text: 'नेपाली', lang: 'ne' },
    ],
    getLang(),
    (value) => setLang(value) // the language change redraws this screen
  );

  const sound = segmented(
    { id: 'sound', text: t('settings.sound') },
    [
      { value: true, text: t('settings.soundOn') },
      { value: false, text: t('settings.soundOff') },
    ],
    settings.sound,
    (value) => {
      storage.saveSettings({ sound: value });
      refresh();
    }
  );

  container.append(
    pageShell(
      'settings',
      h('h1', { class: 'page-title' }, t('settings.title')),
      h(
        'div',
        { class: 'settings' },
        theme,
        language,
        sound,
        h('div', { class: 'setting' }, h('span', { class: 'field-label' }, t('settings.howTo')), h('a', { class: 'btn', href: '#/how-to-play' }, t('settings.open'))),
        profile ? h('div', { class: 'setting' }, h('span', { class: 'field-label' }, t('settings.user')), h('span', { class: 'setting-value' }, profile.username)) : null
      ),
      h('p', { class: 'note' }, t('settings.dataNote'))
    )
  );
}
