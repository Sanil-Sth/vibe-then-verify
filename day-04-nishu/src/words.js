// words.js: how the word of the day is picked.
//
// RULES
//  1. One word per calendar day. Once picked, it is saved and returned all day.
//  2. Its difficulty must be between the reader's rating and rating + daily_band_above.
//        rating 6.4, band 1  ->  difficulty from 6.4 to 7.4  ->  level 7
//        rating 7.0, band 1  ->  difficulty from 7.0 to 8.0  ->  levels 7 and 8
//  3. Never a word that was already shown.
//  4. If that band has no unseen words left, WIDEN it by 1 level on each side, and keep widening.
//  5. If every word in the whole list has been shown, start a new cycle (forget the history).

const EPS = 1e-9; // protects against 6.4 + 1 style floating point noise

/** Small hash so the same date always gives the same number (FNV-1a). */
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Unseen words inside the band, widening the band step by step if it is empty. */
function poolFor(words, seen, lo, hi, span) {
  for (let widen = 0; widen <= span; widen++) {
    const pool = words.filter(
      (w) => !seen.has(w.id) && w.difficulty >= lo - widen - EPS && w.difficulty <= hi + widen + EPS
    );
    if (pool.length) return pool;
  }
  return [];
}

/**
 * Returns { word, patch }.
 * `patch` holds the state fields to save (null when today's word was already picked).
 */
export function pickDailyWord(words, st, config, today) {
  // Rule 1: already picked today? Same word.
  if (st.daily && st.daily.date === today) {
    const same = words.find((w) => w.id === st.daily.id);
    if (same) return { word: same, patch: null };
  }

  const rating = st.rating == null ? config.start_level : st.rating; // empty storage: use the start level
  const lo = rating;
  const hi = rating + config.daily_band_above;
  const span = config.scale_max - config.scale_min;

  let seen = new Set(st.seenWordIds);
  let pool = poolFor(words, seen, lo, hi, span);
  if (!pool.length) {
    // Rule 5: the reader has seen every word. Start over.
    seen = new Set();
    pool = poolFor(words, seen, lo, hi, span);
  }
  if (!pool.length) return { word: null, patch: null }; // empty word list (should never happen)

  // Pick from the pool using the date as the seed: the choice looks random but is stable.
  const word = pool[hash(today) % pool.length];
  seen.add(word.id);
  return {
    word,
    patch: { daily: { date: today, id: word.id }, seenWordIds: [...seen] },
  };
}
