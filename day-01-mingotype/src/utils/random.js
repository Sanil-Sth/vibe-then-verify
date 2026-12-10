/**
 * random.js — small random helpers.
 *
 * Every function accepts an optional `rng` (a function returning a number in
 * [0, 1)) so tests can pass a deterministic generator.
 */

/**
 * Random integer in [0, maxExclusive).
 * @param {number} maxExclusive
 * @param {() => number} [rng=Math.random]
 * @returns {number}
 */
export function randomInt(maxExclusive, rng = Math.random) {
  return Math.floor(rng() * maxExclusive);
}

/**
 * Pick one random item from a non-empty array.
 * @template T
 * @param {T[]} items
 * @param {() => number} [rng=Math.random]
 * @returns {T}
 */
export function pickRandom(items, rng = Math.random) {
  return items[randomInt(items.length, rng)];
}

/**
 * Pick a random item that differs from `previous` (when more than one exists).
 * @template T
 * @param {T[]} items
 * @param {T|null} previous
 * @param {() => number} [rng=Math.random]
 * @returns {T}
 */
export function pickDifferent(items, previous, rng = Math.random) {
  if (items.length < 2) return items[0];
  let choice = pickRandom(items, rng);
  while (choice === previous) {
    choice = pickRandom(items, rng);
  }
  return choice;
}
