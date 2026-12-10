/**
 * storage.js — localStorage wrapper for settings, history and personal bests.
 *
 * Design goals:
 *  - Never throw. If localStorage is missing, blocked, full, or contains
 *    garbage, the app keeps working (data lives in memory for the session).
 *  - Everything read back is validated, so a hand-edited or corrupted value
 *    can't crash the UI.
 *  - Stored data carries a `version`, so future changes can add a migration.
 */

import {
  DATA_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  STORAGE_VERSION,
  HISTORY_LIMIT,
  MODES,
  CONTENT_TYPES,
  CODE_LANGUAGES,
  TIME_OPTIONS,
  WORD_COUNT_OPTIONS,
  QUOTE_LENGTH_OPTIONS,
  DEFAULT_SETTINGS,
} from '../config.js';

const PROBE_KEY = 'mingotype:probe';

/** A minimal in-memory stand-in with the same interface as localStorage. */
function createMemoryStore() {
  const values = new Map();
  return {
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}

/**
 * Use window.localStorage if it really works, otherwise fall back to memory.
 * @returns {{store: Storage|object, persistent: boolean}}
 */
export function resolveBackingStore() {
  try {
    const store = window.localStorage;
    store.setItem(PROBE_KEY, '1');
    store.removeItem(PROBE_KEY);
    return { store, persistent: true };
  } catch {
    return { store: createMemoryStore(), persistent: false };
  }
}

const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isValidAmount = (value) => value === null || isFiniteNumber(value) || typeof value === 'string';

/** Build the key under which a personal best is stored. */
export function makeBestKey({ mode, amount, content, language }) {
  return content === 'code' && language ? `${mode}:${amount}:code:${language}` : `${mode}:${amount}:${content}`;
}

/** Validate one history entry; returns a clean copy or null. */
function sanitizeEntry(raw) {
  if (!isPlainObject(raw)) return null;
  const numbers = ['date', 'wpm', 'rawWpm', 'accuracy', 'consistency', 'elapsedSeconds'];
  if (!numbers.every((field) => isFiniteNumber(raw[field]))) return null;
  if (!MODES.includes(raw.mode) || !CONTENT_TYPES.includes(raw.content)) return null;
  if (!isValidAmount(raw.amount)) return null;
  const { date, mode, amount, content, wpm, rawWpm, accuracy, consistency, elapsedSeconds } = raw;
  const entry = { date, mode, amount, content, wpm, rawWpm, accuracy, consistency, elapsedSeconds };
  if (content === 'code' && CODE_LANGUAGES.includes(raw.language)) entry.language = raw.language;
  return entry;
}

/** Validate one personal best; returns a clean copy or null. */
function sanitizeBest(raw) {
  const entry = sanitizeEntry({ rawWpm: 0, consistency: 0, elapsedSeconds: 0, ...raw });
  if (!entry) return null;
  const { date, mode, amount, content, wpm, accuracy, language } = entry;
  return language ? { date, mode, amount, content, language, wpm, accuracy } : { date, mode, amount, content, wpm, accuracy };
}

function emptyData() {
  return { version: STORAGE_VERSION, history: [], bests: {} };
}

/** Pick the settings value if valid, otherwise the default. */
function choose(options, value, fallback) {
  return options.includes(value) ? value : fallback;
}

/**
 * Create the storage API.
 * @param {{store: Storage|object, persistent: boolean}} [backing] - Injectable for tests.
 * @returns {object}
 */
export function createStorage(backing = resolveBackingStore()) {
  const { store } = backing;
  let canPersist = backing.persistent;

  function readJson(key) {
    try {
      const text = store.getItem(key);
      return text === null ? null : JSON.parse(text);
    } catch {
      return null; // unreadable or corrupted: behave as if empty
    }
  }

  function writeJson(key, value) {
    try {
      store.setItem(key, JSON.stringify(value));
    } catch {
      canPersist = false; // quota exceeded or storage blocked
    }
  }

  function loadData() {
    const raw = readJson(DATA_STORAGE_KEY);
    if (!isPlainObject(raw) || raw.version !== STORAGE_VERSION) return emptyData();
    const history = Array.isArray(raw.history)
      ? raw.history.map(sanitizeEntry).filter(Boolean).slice(0, HISTORY_LIMIT)
      : [];
    const bests = {};
    if (isPlainObject(raw.bests)) {
      for (const [key, value] of Object.entries(raw.bests)) {
        const best = sanitizeBest(value);
        if (best) bests[key] = best;
      }
    }
    return { version: STORAGE_VERSION, history, bests };
  }

  return {
    /** @returns {boolean} false when results can't be kept between visits. */
    isPersistent: () => canPersist,

    /** @returns {object} Saved settings, with any invalid part replaced by its default. */
    loadSettings() {
      const raw = readJson(SETTINGS_STORAGE_KEY);
      const saved = isPlainObject(raw) && isPlainObject(raw.settings) ? raw.settings : {};
      const amounts = isPlainObject(saved.amounts) ? saved.amounts : {};
      return {
        mode: choose(MODES, saved.mode, DEFAULT_SETTINGS.mode),
        content: choose(CONTENT_TYPES, saved.content, DEFAULT_SETTINGS.content),
        language: choose(CODE_LANGUAGES, saved.language, DEFAULT_SETTINGS.language),
        amounts: {
          time: choose(TIME_OPTIONS, amounts.time, DEFAULT_SETTINGS.amounts.time),
          words: choose(WORD_COUNT_OPTIONS, amounts.words, DEFAULT_SETTINGS.amounts.words),
          quote: choose(QUOTE_LENGTH_OPTIONS, amounts.quote, DEFAULT_SETTINGS.amounts.quote),
        },
      };
    },

    /** Remember the last-used settings. */
    saveSettings(settings) {
      writeJson(SETTINGS_STORAGE_KEY, { version: STORAGE_VERSION, settings });
    },

    /** @returns {object[]} Newest-first history (at most HISTORY_LIMIT entries). */
    getHistory: () => loadData().history,

    /** @returns {object[]} Personal bests, best WPM first. */
    getPersonalBests: () => Object.values(loadData().bests).sort((a, b) => b.wpm - a.wpm),

    /**
     * Save a finished test and update the personal best if it was beaten.
     * @param {{date: number, mode: string, amount: number|string|null, content: string,
     *   wpm: number, rawWpm: number, accuracy: number, consistency: number, elapsedSeconds: number}} entry
     * @returns {{isPersonalBest: boolean, previousBest: {wpm: number}|null}}
     */
    recordResult(entry) {
      const data = loadData();
      const key = makeBestKey(entry);
      const previousBest = data.bests[key] ?? null;
      const isPersonalBest = previousBest === null || entry.wpm > previousBest.wpm;
      if (isPersonalBest) {
        const { date, mode, amount, content, language, wpm, accuracy } = entry;
        data.bests[key] = { date, mode, amount, content, wpm, accuracy, ...(language && { language }) };
      }
      data.history = [entry, ...data.history].slice(0, HISTORY_LIMIT);
      writeJson(DATA_STORAGE_KEY, data);
      return { isPersonalBest, previousBest };
    },

    /** Delete the history list (personal bests are kept). */
    clearHistory() {
      const data = loadData();
      data.history = [];
      writeJson(DATA_STORAGE_KEY, data);
    },
  };
}
