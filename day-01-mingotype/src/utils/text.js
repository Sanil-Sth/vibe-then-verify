/**
 * text.js — pure helpers for splitting text into typeable words and for
 * tagging content entries with a length bucket.
 */

/**
 * Split text into words on any whitespace (newlines included).
 * @param {string} text
 * @returns {string[]}
 */
export function tokenize(text) {
  return text.split(/\s+/).filter(Boolean);
}

/**
 * A comparison key for "is this the same word?". Ignores case and
 * punctuation ("The," equals "the"); for pure symbols it falls back to the
 * raw token so "{}" and "[]" stay different.
 * @param {string} word
 * @returns {string}
 */
export function wordKey(word) {
  const letters = word.toLowerCase().replace(/[^a-z0-9]/g, '');
  return letters || word;
}

/**
 * Classify text as short / medium / long by character count.
 * @param {string} text
 * @param {{short: number, medium: number}} limits
 * @returns {'short'|'medium'|'long'}
 */
export function classifyLength(text, limits) {
  if (text.length <= limits.short) return 'short';
  if (text.length <= limits.medium) return 'medium';
  return 'long';
}

/**
 * Turn plain strings into `{ text, length }` entries.
 * @param {string[]} texts
 * @param {{short: number, medium: number}} limits
 * @returns {Array<{text: string, length: 'short'|'medium'|'long'}>}
 */
export function buildEntries(texts, limits) {
  return texts.map((text) => ({ text, length: classifyLength(text, limits) }));
}
