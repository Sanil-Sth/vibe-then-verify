// storage.js: everything Nishu remembers lives in ONE localStorage key.
// If localStorage is empty, corrupted or blocked (private mode), we fall back
// to safe defaults and keep working in memory for the session.

const KEY = 'nishu.v1';

function defaults() {
  return {
    name: '',               // reader name from the welcome screen
    rating: null,           // current level, 1 to 10 with one decimal (null = never tested)
    previousRating: null,   // rating before the last test
    lastChange: null,       // rating minus previousRating
    lastTestDate: null,     // 'YYYY-MM-DD' of the last finished test
    history: [],            // [{date, test, rating}] one entry per finished test
    seenWordIds: [],        // words already shown as word of the day
    daily: null,            // {date, id}: today's word, so it stays the same all day
    streak: 0,              // consecutive days the front page was opened
    lastVisitDate: null,
    firstVisitDate: null,
  };
}

let state = null;

/** Read from localStorage once, merge over defaults so missing fields never crash us. */
export function load() {
  if (state) return state;
  state = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') Object.assign(state, parsed);
    }
  } catch (e) {
    state = defaults(); // corrupted JSON or storage blocked: start clean
  }
  // Light type checks on the fields the app relies on.
  if (!Array.isArray(state.history)) state.history = [];
  if (!Array.isArray(state.seenWordIds)) state.seenWordIds = [];
  if (typeof state.rating !== 'number' || !isFinite(state.rating)) state.rating = null;
  return state;
}

/** Merge changes into the state and save them. */
export function patch(changes) {
  load();
  Object.assign(state, changes);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    /* storage full or blocked: the in-memory copy still works this session */
  }
  return state;
}

/** Wipe everything (used by the "start over" link). */
export function reset() {
  state = defaults();
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  return state;
}

// ---- dates (always the reader's local calendar day) ----

export function todayString(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Whole days from date string a to date string b. Uses UTC midnight so daylight saving cannot add an hour. */
export function daysBetween(a, b) {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
}

/**
 * Call when the front page opens. Keeps the streak:
 * same day = no change, yesterday = +1, longer gap = back to 1.
 */
export function touchVisit(today) {
  load();
  if (state.lastVisitDate === today) return state;
  let streak = 1;
  if (state.lastVisitDate && daysBetween(state.lastVisitDate, today) === 1) streak = state.streak + 1;
  return patch({
    streak,
    lastVisitDate: today,
    firstVisitDate: state.firstVisitDate || today,
  });
}
