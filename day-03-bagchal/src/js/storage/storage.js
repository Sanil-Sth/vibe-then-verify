// storage.js: saves and loads the player's data in the browser's localStorage.
//
// Three keys, all on this device only (nothing is ever sent anywhere):
//   bagchal.profile   { username, createdAt }
//   bagchal.settings  { theme, lang, sound, lastSide, lastMode, howToSeen, assistNoticeSeen }
//   bagchal.history   a list of finished games, newest first, at most 200
//
// The most important rule of this file: data from localStorage is never trusted.
// It may be missing, damaged, or edited by hand. Every "load" function checks what it
// finds and falls back to a safe default, so the game never crashes on bad data.
//
// `createStorage(backend)` takes the place the data lives in (the browser's
// localStorage, or a fake one in the tests). The rest of the app uses the ready-made
// `storage` object at the bottom.

export const KEYS = {
  profile: 'bagchal.profile',
  settings: 'bagchal.settings',
  history: 'bagchal.history',
};

export const HISTORY_LIMIT = 200;
export const USERNAME_PATTERN = /^[A-Za-z0-9_]{1,11}$/;

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  lang: 'en',
  sound: true,
  lastSide: 'goat',
  lastMode: 'raju',
  lastOpponent: 'raju', // last computer opponent, kept through pass and play
  howToSeen: false, // has the first-time "How to play" offer been dealt with?
  assistNoticeSeen: false, // has the "hints and undo earn no points" notice been shown?
};

const MODES = ['raju', 'rachel', 'madan', 'ganesh', 'baje', 'local'];
const SIDES = ['tiger', 'goat'];
const RESULTS = ['win', 'loss', 'draw'];

export function isValidUsername(name) {
  return typeof name === 'string' && USERNAME_PATTERN.test(name);
}

// ---- Checking data that came out of storage ----

const isCount = (n) => Number.isInteger(n) && n >= 0;

// Returns a clean profile, or null if what was stored is not a valid profile.
function cleanProfile(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!isValidUsername(raw.username)) return null;
  const createdAt = typeof raw.createdAt === 'string' ? raw.createdAt : new Date(0).toISOString();
  return { username: raw.username, createdAt };
}

// Returns settings where every field is valid. Any bad or missing field becomes the default.
function cleanSettings(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
  const flag = (value, fallback) => (typeof value === 'boolean' ? value : fallback);
  return {
    theme: pick(source.theme, ['dark', 'light'], DEFAULT_SETTINGS.theme),
    lang: pick(source.lang, ['en', 'ne'], DEFAULT_SETTINGS.lang),
    sound: flag(source.sound, DEFAULT_SETTINGS.sound),
    lastSide: pick(source.lastSide, SIDES, DEFAULT_SETTINGS.lastSide),
    lastMode: pick(source.lastMode, MODES, DEFAULT_SETTINGS.lastMode),
    // Settings saved before lastOpponent existed fall back to the last mode.
    lastOpponent: pick(source.lastOpponent ?? source.lastMode, MODES.filter((m) => m !== 'local'), DEFAULT_SETTINGS.lastOpponent),
    howToSeen: flag(source.howToSeen, DEFAULT_SETTINGS.howToSeen),
    assistNoticeSeen: flag(source.assistNoticeSeen, DEFAULT_SETTINGS.assistNoticeSeen),
  };
}

// Returns a clean history record, or null if the record is damaged.
// In a pass-and-play game, `playerSide` holds the WINNING side (null for a draw),
// because both players are people. See scoring.js.
function cleanRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.id !== 'string' || raw.id === '') return null;
  if (typeof raw.playedAt !== 'string' || Number.isNaN(Date.parse(raw.playedAt))) return null;
  if (!MODES.includes(raw.mode)) return null;
  if (!RESULTS.includes(raw.result)) return null;
  const playerSide = raw.playerSide === null || SIDES.includes(raw.playerSide) ? raw.playerSide : undefined;
  if (playerSide === undefined) return null;
  if (typeof raw.reason !== 'string') return null;
  if (![raw.points, raw.moves, raw.goatsLost, raw.durationSec].every(isCount)) return null;
  if (typeof raw.assisted !== 'boolean') return null;
  return {
    id: raw.id,
    playedAt: raw.playedAt,
    mode: raw.mode,
    playerSide,
    result: raw.result,
    reason: raw.reason,
    points: raw.points,
    assisted: raw.assisted,
    moves: raw.moves,
    goatsLost: raw.goatsLost,
    durationSec: raw.durationSec,
  };
}

export function createStorage(backend) {
  // Read one key and parse it. Anything that goes wrong gives null.
  function read(key) {
    try {
      const text = backend.getItem(key);
      return text === null || text === undefined ? null : JSON.parse(text);
    } catch {
      return null; // storage blocked, or the text is not valid JSON
    }
  }

  // Write one key. Returns false if the browser refused (private mode, storage full).
  function write(key, value) {
    try {
      backend.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  return {
    loadProfile() {
      return cleanProfile(read(KEYS.profile));
    },

    // Returns the saved profile, or null if the username is not valid.
    saveProfile(username) {
      if (!isValidUsername(username)) return null;
      const profile = { username, createdAt: new Date().toISOString() };
      write(KEYS.profile, profile);
      return profile;
    },

    loadSettings() {
      return cleanSettings(read(KEYS.settings));
    },

    // Change some settings, keep the rest. Returns the settings now in effect.
    saveSettings(changes) {
      const next = cleanSettings({ ...this.loadSettings(), ...changes });
      write(KEYS.settings, next);
      return next;
    },

    // Newest first. Damaged records are skipped; the rest are kept.
    loadHistory() {
      const raw = read(KEYS.history);
      if (!Array.isArray(raw)) return [];
      return raw.map(cleanRecord).filter(Boolean).slice(0, HISTORY_LIMIT);
    },

    // Put a finished game at the top of the history. The oldest ones drop off after 200.
    addHistory(record) {
      const clean = cleanRecord(record);
      if (!clean) return false;
      const next = [clean, ...this.loadHistory()].slice(0, HISTORY_LIMIT);
      return write(KEYS.history, next);
    },
  };
}

// A backend that always works, used when the browser has no usable localStorage.
// Data kept here is lost when the page is closed, but the game still runs.
function memoryBackend() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

function browserBackend() {
  try {
    const local = globalThis.localStorage;
    local.getItem(KEYS.settings); // some browsers throw here when storage is blocked
    return local;
  } catch {
    return memoryBackend();
  }
}

export const storage = createStorage(browserBackend());
