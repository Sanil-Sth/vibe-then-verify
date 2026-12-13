// theme.js: dark or light.
//
// The theme is just an attribute on the <html> element: data-theme="dark" or "light".
// The CSS in tokens.css does the rest. A tiny script in index.html sets the first value
// before the page is drawn; this file lets the player change it afterwards.
//
// The choice is saved in settings, so it is remembered after a reload.

import { h } from './dom.js';
import { icon } from './icons.js';
import { t } from '../i18n/i18n.js';
import { storage } from '../storage/storage.js';

export function currentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

export function setTheme(theme) {
  const chosen = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', chosen);
  storage.saveSettings({ theme: chosen });
  // Tell any button showing a sun or moon icon that it should redraw itself.
  document.dispatchEvent(new CustomEvent('themechange', { detail: chosen }));
}

export function toggleTheme() {
  setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
}

// A button that switches theme. It shows the icon of the theme you would switch TO
// (a sun while dark, a moon while light) and keeps itself up to date.
export function createThemeButton(className = 'btn btn-icon') {
  const button = h('button', { type: 'button', class: className, onclick: toggleTheme });

  function draw() {
    const goingLight = currentTheme() === 'dark';
    const text = goingLight ? t('theme.toLight') : t('theme.toDark');
    button.replaceChildren(icon(goingLight ? 'sun' : 'moon'));
    button.setAttribute('aria-label', text);
    button.setAttribute('title', text);
  }

  function onChange() {
    // If the screen this button was on is gone, stop listening.
    if (!button.isConnected) {
      document.removeEventListener('themechange', onChange);
      document.removeEventListener('langchange', onChange);
    } else {
      draw();
    }
  }

  draw();
  document.addEventListener('themechange', onChange);
  document.addEventListener('langchange', onChange);
  return button;
}
