// i18n.js: English and Nepali text.
//
//   t("game.undo")                     -> "Undo"  (or "फिर्ता" in Nepali)
//   t("game.toPlace", { n: 14 })       -> "14 to place"
//
// The words themselves live in en.js and ne.js. If a key is missing in the chosen language
// we fall back to English, and if it is missing there too we show the key itself, so a
// mistake is visible on screen instead of silently blank.
//
// The chosen language is saved in settings, set on the <html lang> attribute, and a
// "langchange" event tells screens to redraw themselves.

import en from './en.js';
import ne from './ne.js';
import { storage } from '../storage/storage.js';

const DICTIONARIES = { en, ne };
let current = 'en';

// Put values into a string: "{n} to place" with { n: 14 } becomes "14 to place".
export function fill(text, params = {}) {
  return text.replace(/\{([a-zA-Z]+)\}/g, (whole, name) => (name in params ? String(params[name]) : whole));
}

export function translate(lang, key, params) {
  const text = DICTIONARIES[lang]?.[key] ?? en[key] ?? key;
  return fill(text, params);
}

export function t(key, params) {
  return translate(current, key, params);
}

export function getLang() {
  return current;
}

// Read the saved language. Called once when the app starts.
export function initLang() {
  current = storage.loadSettings().lang;
  document.documentElement.setAttribute('lang', current);
}

export function setLang(lang) {
  if (!(lang in DICTIONARIES)) return;
  current = lang;
  storage.saveSettings({ lang });
  document.documentElement.setAttribute('lang', lang);
  document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}

export function toggleLang() {
  setLang(current === 'en' ? 'ne' : 'en');
}

// The keys of all lines a character can say for one event, in English-file order.
// Used to pick a line at random. Every language has the same keys (a test checks this).
export function speechKeys(character, event) {
  const prefix = `speech.${character}.${event}.`;
  return Object.keys(en).filter((key) => key.startsWith(prefix));
}
