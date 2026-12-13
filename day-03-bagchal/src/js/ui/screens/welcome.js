// welcome.js: the first screen, shown only until a username exists.
//
// The username is checked as the person types. It is saved once and the app has no screen
// that changes it (the spec says it is permanent; clearing the browser data is the only reset).

import { h } from '../dom.js';
import { createLangButton, createTitle, createLogo, createShowcaseBoard } from '../chrome.js';
import { createThemeButton } from '../theme.js';
import { navigate } from '../router.js';
import { t } from '../../i18n/i18n.js';
import { storage, isValidUsername } from '../../storage/storage.js';

// Returns the key of the error message for a username, or null if it is fine.
export function usernameProblem(name) {
  if (name === '') return 'welcome.errorEmpty';
  if (name.length > 11) return 'welcome.errorLength';
  if (!isValidUsername(name)) return 'welcome.errorChars';
  return null;
}

export function renderWelcome(_params, container) {
  const input = h('input', {
    id: 'username',
    class: 'input',
    type: 'text',
    name: 'username',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    'aria-describedby': 'username-help username-error',
  });
  const error = h('p', { id: 'username-error', class: 'field-error', role: 'alert' });
  const submit = h('button', { type: 'submit', class: 'btn btn-primary', disabled: true }, t('welcome.continue'));
  // Explains why Continue looks dim. Shown only while the field is empty.
  const hint = h('p', { id: 'continue-hint', class: 'field-help' }, t('welcome.hint'));
  submit.setAttribute('aria-describedby', 'continue-hint');
  let touched = false; // do not show an error before the person has typed anything

  function check() {
    const problem = usernameProblem(input.value);
    submit.disabled = problem !== null;
    hint.hidden = input.value !== '';
    // An empty field is not an error yet; the button is just disabled.
    error.textContent = touched && problem ? t(problem) : '';
    input.setAttribute('aria-invalid', touched && problem ? 'true' : 'false');
  }

  input.addEventListener('input', () => {
    touched = true;
    check();
  });

  const form = h(
    'form',
    {
      class: 'form',
      novalidate: true,
      onsubmit: (event) => {
        event.preventDefault();
        if (usernameProblem(input.value) !== null) return;
        storage.saveProfile(input.value);
        navigate('/');
      },
    },
    h('label', { class: 'field-label', for: 'username' }, t('welcome.nameLabel')),
    input,
    h('p', { id: 'username-help', class: 'field-help' }, t('welcome.nameHelp')),
    error,
    h('p', { class: 'field-help' }, t('welcome.permanent')),
    submit,
    hint
  );

  container.append(
    h(
      'main',
      { class: 'solo' },
      h('div', { class: 'solo-tools' }, createLangButton(), createThemeButton()),
      h(
        'div',
        { class: 'solo-body' },
        h('div', { class: 'solo-text' }, createLogo(88), createTitle(), h('p', { class: 'lead' }, t('welcome.title')), h('p', {}, t('welcome.intro')), form, h('p', { class: 'note' }, t('welcome.dataNote'))),
        createShowcaseBoard()
      )
    )
  );
  input.focus();
}
