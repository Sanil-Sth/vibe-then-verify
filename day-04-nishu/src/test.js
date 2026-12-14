// test.js: the adaptive placement test and the rating update.
// No DOM in this file, so the logic is easy to read and easy to test.
//
// THE IDEA
// We keep a running guess of the reader's level ("estimate", starts at start_level).
//   correct answer -> estimate goes UP   by `step`
//   wrong answer   -> estimate goes DOWN by `step`
// After every answer `step` shrinks, like a binary search narrowing in on a number.
// The next word always comes from the level nearest to the current estimate.

// Tuning numbers that are NOT in config.json (they are about the algorithm, not the product):
export const STEP_SHRINK = 0.75;  // each answer makes the next step 75% as big
export const STEP_MIN = 0.3;      // never let the step drop below this, so late answers still count a bit
export const AVERAGE_LAST = 8;    // final rating = average of the last 8 estimates (smooths out luck)
export const BLEND_WEIGHT = 0.4;  // retest: new rating = 60% old + 40% test result (Elo-style)

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const round1 = (x) => Math.round(x * 10) / 10;

/** Fisher-Yates shuffle on a copy of the array. */
function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Start a new test. `config` comes from data/config.json. */
export function createTest(words, config, rng = Math.random) {
  // Group words by difficulty level so we can find "a word at level 6" quickly.
  const byLevel = new Map();
  for (let l = config.scale_min; l <= config.scale_max; l++) byLevel.set(l, []);
  for (const w of words) {
    const list = byLevel.get(w.difficulty);
    if (list) list.push(w);
  }
  return {
    config, rng, byLevel,
    total: Math.min(config.test_length, words.length), // can never ask more than we have
    estimate: config.start_level,
    // First step = a quarter of the scale (2.25 on a 1-10 scale), like the first jump of a binary search.
    step: (config.scale_max - config.scale_min) / 4,
    askedIds: new Set(),   // "Never repeat a word"
    trail: [],             // the estimate after each answer
    results: [],           // [{id, level, correct}]
    current: null,         // the question on screen
  };
}

/** Choose an unseen word from the level nearest to the estimate. Returns null if none are left. */
function pickWord(t) {
  const { scale_min: lo, scale_max: hi } = t.config;
  const target = clamp(Math.round(t.estimate), lo, hi);
  const last = t.results[t.results.length - 1];
  const preferUp = !last || last.correct; // on a tie, lean the way we just moved

  // Look at the target level first, then 1 away, then 2 away... until we find an unseen word.
  // This is also the "running out of words at a level" safety net.
  for (let d = 0; d <= hi - lo; d++) {
    const levels = d === 0 ? [target] : preferUp ? [target + d, target - d] : [target - d, target + d];
    for (const level of levels) {
      const list = t.byLevel.get(level);
      if (!list) continue;                        // outside the scale
      const unseen = list.filter((w) => !t.askedIds.has(w.id));
      if (unseen.length) return unseen[Math.floor(t.rng() * unseen.length)];
    }
  }
  return null;
}

/** Make the next question: the word plus 4 shuffled meanings (1 right, 3 from quiz_options). */
export function nextQuestion(t) {
  const word = pickWord(t);
  if (!word) return null;
  const options = shuffle(
    [{ text: word.meaning, correct: true }, ...word.quiz_options.map((text) => ({ text, correct: false }))],
    t.rng
  );
  t.askedIds.add(word.id);
  t.current = { word, options, level: word.difficulty };
  return t.current;
}

/** Record an answer (option index) and move the estimate. */
export function answer(t, optionIndex) {
  const q = t.current;
  const correct = q.options[optionIndex].correct;
  const { scale_min: lo, scale_max: hi } = t.config;

  t.estimate = clamp(t.estimate + (correct ? t.step : -t.step), lo, hi); // at 1 or 10 it simply stops
  t.step = Math.max(t.step * STEP_SHRINK, STEP_MIN);                     // shrink the step
  t.trail.push(t.estimate);
  t.results.push({ id: q.word.id, level: q.level, correct });
  return { correct, correctIndex: q.options.findIndex((o) => o.correct) };
}

export const isDone = (t) => t.results.length >= t.total;

/** Test result: average of the last few estimates, one decimal, always inside the scale. */
export function finalRating(t) {
  const tail = t.trail.slice(-AVERAGE_LAST);
  const mean = tail.reduce((s, x) => s + x, 0) / (tail.length || 1);
  return round1(clamp(mean, t.config.scale_min, t.config.scale_max));
}

/**
 * Rating update (Elo-style blend).
 *   first test:  rating = test result
 *   retest:      new = old + 0.4 * (test - old)
 * Example: old 6.0, test 8.0 -> 6.0 + 0.4 * 2.0 = 6.8. One lucky run cannot jump you to 8.0.
 */
export function blendRating(oldRating, testRating, config) {
  if (oldRating == null) return round1(testRating);
  const next = oldRating + BLEND_WEIGHT * (testRating - oldRating);
  return round1(clamp(next, config.scale_min, config.scale_max));
}
