/**
 * format.js — display formatting and small settings helpers shared by the UI.
 */

import { RESULT_DECIMALS } from '../config.js';

/**
 * The "amount" of the active mode: seconds for time, word count for words,
 * length filter for quote, null for zen.
 * @param {{mode: string, amounts: Object}} settings
 * @returns {number|string|null}
 */
export function getAmount(settings) {
  return settings.mode === 'zen' ? null : settings.amounts[settings.mode];
}

/**
 * Round to a fixed number of decimals.
 * @param {number} value
 * @param {number} [decimals=RESULT_DECIMALS]
 * @returns {number}
 */
export function roundTo(value, decimals = RESULT_DECIMALS) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Human label for a test, e.g. "time 30 · english" or "words 25 · code (python)".
 * @param {{mode: string, amount: number|string|null, content: string, language?: string}} test
 * @returns {string}
 */
export function formatTestLabel({ mode, amount, content, language }) {
  const modePart = amount === null || amount === undefined ? mode : `${mode} ${amount}`;
  const contentPart = language ? `${content} (${language})` : content;
  return `${modePart} · ${contentPart}`;
}

/**
 * Locale-aware date and time.
 * @param {number} timestamp - Milliseconds since epoch.
 * @returns {string}
 */
export function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Seconds with a trailing "s", e.g. 12.4 -> "12.4s".
 * @param {number} seconds
 * @returns {string}
 */
export function formatSeconds(seconds) {
  return `${roundTo(seconds, 1)}s`;
}
