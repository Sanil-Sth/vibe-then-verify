/**
 * textGenerator.js — builds the list of target words for a test.
 *
 * - time / words: sample entries at random, split them into words, and never
 *   repeat the same word twice in a row (also across entry boundaries).
 * - quote: pick one entry, optionally filtered by length.
 * - zen: no target text at all.
 */

import { TIME_MODE_INITIAL_WORDS } from '../config.js';
import { SENTENCES } from '../data/sentences.js';
import { PASSAGES } from '../data/passages.js';
import { CODE_SNIPPETS } from '../data/codeSnippets.js';
import { SYMBOL_DRILLS } from '../data/symbolDrills.js';
import { pickDifferent, pickRandom } from '../utils/random.js';
import { tokenize, wordKey } from '../utils/text.js';

/** Entries used for streams of words (time and words modes). */
const WORD_SOURCES = Object.freeze({
  english: SENTENCES,
  code: CODE_SNIPPETS,
  symbols: SYMBOL_DRILLS,
});

/** Entries used for single quotes (quote mode). */
const QUOTE_SOURCES = Object.freeze({
  english: [...PASSAGES, ...SENTENCES],
  code: CODE_SNIPPETS,
  symbols: SYMBOL_DRILLS,
});

/**
 * The entries to draw from. Code is narrowed to the chosen language.
 * @param {Object<string, Array<object>>} sources - WORD_SOURCES or QUOTE_SOURCES.
 * @param {string} content
 * @param {string} [language] - Only used when content is "code".
 * @returns {Array<object>}
 */
function poolFor(sources, content, language) {
  const pool = sources[content];
  if (content !== 'code' || !language) return pool;
  const matching = pool.filter((entry) => entry.language === language);
  return matching.length > 0 ? matching : pool;
}

/** Safety valve so a tiny, repetitive pool can never loop forever. */
const MAX_SAMPLING_ROUNDS_PER_WORD = 20;

/**
 * Sample `count` words from entries, never repeating a word back to back.
 * @param {Array<{text: string}>} entries
 * @param {number} count
 * @param {string|null} [previousWord] - Word that precedes the new ones.
 * @param {() => number} [rng]
 * @returns {string[]}
 */
export function sampleWords(entries, count, previousWord = null, rng = Math.random) {
  const words = [];
  let previousKey = previousWord === null ? null : wordKey(previousWord);
  let previousEntry = null;
  let rounds = 0;
  const maxRounds = count * MAX_SAMPLING_ROUNDS_PER_WORD;

  while (words.length < count && rounds < maxRounds) {
    rounds += 1;
    const entry = pickDifferent(entries, previousEntry, rng);
    previousEntry = entry;
    for (const word of tokenize(entry.text)) {
      const key = wordKey(word);
      if (key === previousKey) continue;
      words.push(word);
      previousKey = key;
      if (words.length >= count) break;
    }
  }
  return words;
}

/**
 * Pick one quote, honouring the length filter when possible.
 * @param {string} content - "english" | "code" | "symbols".
 * @param {string} lengthFilter - "all" | "short" | "medium" | "long".
 * @param {string|null} avoidText - A quote to avoid repeating immediately.
 * @param {() => number} [rng]
 * @param {string} [language] - Code language, when content is "code".
 * @returns {string[]} The quote as words.
 */
export function pickQuote(content, lengthFilter, avoidText = null, rng = Math.random, language = undefined) {
  const pool = poolFor(QUOTE_SOURCES, content, language);
  const matching = lengthFilter === 'all' ? pool : pool.filter((entry) => entry.length === lengthFilter);
  const candidates = (matching.length > 0 ? matching : pool).filter((entry) => entry.text !== avoidText);
  const entry = pickRandom(candidates.length > 0 ? candidates : pool, rng);
  return tokenize(entry.text);
}

/**
 * Build the target words for a new test.
 * @param {{mode: string, content: string, amounts: Object}} settings
 * @param {{rng?: () => number, avoidText?: string|null}} [options]
 *   `avoidText` is the previous test's text, so quote mode doesn't repeat it.
 * @returns {string[]}
 */
export function generateWords(settings, { rng = Math.random, avoidText = null } = {}) {
  const { mode, content, language, amounts } = settings;
  const wordPool = poolFor(WORD_SOURCES, content, language);
  switch (mode) {
    case 'time':
      return sampleWords(wordPool, TIME_MODE_INITIAL_WORDS, null, rng);
    case 'words':
      return sampleWords(wordPool, amounts.words, null, rng);
    case 'quote':
      return pickQuote(content, amounts.quote, avoidText, rng, language);
    default:
      return []; // zen
  }
}

/**
 * More words for a running time test, continuing after `previousWord`.
 * @param {{content: string, language?: string}} settings
 * @param {number} count
 * @param {string} previousWord
 * @param {() => number} [rng]
 * @returns {string[]}
 */
export function generateMoreWords(settings, count, previousWord, rng = Math.random) {
  return sampleWords(poolFor(WORD_SOURCES, settings.content, settings.language), count, previousWord, rng);
}
