/**
 * stats.js — pure scoring functions (no DOM, no state, easy to test).
 *
 * Definitions used throughout the app:
 *  - WPM          = (correct characters / 5) / minutes
 *  - Raw WPM      = (all typed characters / 5) / minutes
 *  - Accuracy     = correct keystrokes / total keystrokes * 100
 *  - Consistency  = 100 * (1 - tanh(x + x^3/3 + x^5/5)), where
 *                   x = standard deviation / mean of the per-second WPM values.
 *                   (The bracket is the series of atanh, so for small x this is
 *                   simply 100 * (1 - x). It keeps the score within 0..100.)
 */

import { CHARS_PER_WORD, PERCENT, SECONDS_PER_MINUTE, RESULT_DECIMALS } from '../config.js';
import { roundTo } from '../utils/format.js';

/**
 * Arithmetic mean. Returns 0 for an empty list.
 * @param {number[]} values
 * @returns {number}
 */
export function mean(values) {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * Population standard deviation. Returns 0 for an empty list.
 * @param {number[]} values
 * @returns {number}
 */
export function standardDeviation(values) {
  if (values.length === 0) return 0;
  const average = mean(values);
  const variance = mean(values.map((value) => (value - average) ** 2));
  return Math.sqrt(variance);
}

/**
 * Words per minute from a character count.
 * @param {number} characters - Characters that count (e.g. the correct ones).
 * @param {number} elapsedSeconds
 * @returns {number} 0 when no time has passed.
 */
export function calculateWpm(characters, elapsedSeconds) {
  if (elapsedSeconds <= 0) return 0;
  return characters / CHARS_PER_WORD / (elapsedSeconds / SECONDS_PER_MINUTE);
}

/**
 * Raw WPM: same formula as WPM but fed with every typed character.
 * @param {number} totalCharacters
 * @param {number} elapsedSeconds
 * @returns {number}
 */
export function calculateRawWpm(totalCharacters, elapsedSeconds) {
  return calculateWpm(totalCharacters, elapsedSeconds);
}

/**
 * Accuracy as a percentage of keystrokes that were correct.
 * @param {number} correctKeystrokes
 * @param {number} totalKeystrokes
 * @returns {number} 0..100, or 0 when nothing was typed.
 */
export function calculateAccuracy(correctKeystrokes, totalKeystrokes) {
  if (totalKeystrokes <= 0) return 0;
  return (correctKeystrokes / totalKeystrokes) * PERCENT;
}

/**
 * Consistency of typing speed, 0..100 (100 = perfectly steady).
 * @param {number[]} perSecondWpm - One WPM value per sampled second.
 * @returns {number}
 */
export function calculateConsistency(perSecondWpm) {
  const average = mean(perSecondWpm);
  if (average <= 0) return 0;
  const x = standardDeviation(perSecondWpm) / average;
  const atanhSeries = x + x ** 3 / 3 + x ** 5 / 5;
  const score = PERCENT * (1 - Math.tanh(atanhSeries));
  return Math.min(PERCENT, Math.max(0, score));
}

/**
 * Count characters by category across the words typed so far.
 *
 * Words before `currentIndex` were finished with Space, so their trailing
 * space counts (as correct only if the whole word was right) and untyped
 * letters count as "missed". The current word counts only what was typed.
 *
 * @param {string[]} targets - Target words.
 * @param {string[]} typed - What the user typed per word (may be shorter).
 * @param {number} currentIndex - Index of the word being typed.
 * @returns {{correct: number, incorrect: number, extra: number, missed: number}}
 */
export function countCharacters(targets, typed, currentIndex) {
  let matching = 0;
  let correctSpaces = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;

  const lastIndex = Math.min(currentIndex, targets.length - 1);
  for (let i = 0; i <= lastIndex; i += 1) {
    const target = targets[i];
    const word = typed[i] ?? '';
    for (let j = 0; j < word.length; j += 1) {
      if (j >= target.length) extra += 1;
      else if (word[j] === target[j]) matching += 1;
      else incorrect += 1;
    }
    if (i < currentIndex) {
      missed += Math.max(0, target.length - word.length);
      if (word === target) correctSpaces += 1;
    }
  }
  return { correct: matching + correctSpaces, incorrect, extra, missed };
}

/**
 * Build the final numbers for a finished test.
 * @param {object} input
 * @param {string[]} input.targets
 * @param {string[]} input.typed
 * @param {number} input.currentIndex
 * @param {number} input.totalKeystrokes - Every character/space key pressed (backspace excluded).
 * @param {number} input.correctKeystrokes
 * @param {number} input.elapsedSeconds
 * @param {number[]} input.perSecondWpm - For consistency.
 * @returns {{wpm: number, rawWpm: number, accuracy: number, consistency: number,
 *   characters: {correct: number, incorrect: number, extra: number, missed: number},
 *   elapsedSeconds: number}}
 */
export function summarizeTest(input) {
  const characters = countCharacters(input.targets, input.typed, input.currentIndex);
  return {
    wpm: roundTo(calculateWpm(characters.correct, input.elapsedSeconds), RESULT_DECIMALS),
    rawWpm: roundTo(calculateRawWpm(input.totalKeystrokes, input.elapsedSeconds), RESULT_DECIMALS),
    accuracy: roundTo(calculateAccuracy(input.correctKeystrokes, input.totalKeystrokes), RESULT_DECIMALS),
    consistency: roundTo(calculateConsistency(input.perSecondWpm), RESULT_DECIMALS),
    characters,
    elapsedSeconds: roundTo(input.elapsedSeconds, RESULT_DECIMALS),
  };
}
