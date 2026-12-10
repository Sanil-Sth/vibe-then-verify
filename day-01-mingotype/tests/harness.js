/**
 * harness.js — a tiny test runner for the browser-run test pages.
 *
 * Usage inside a test page:
 *   import { test, equal, close, summarize } from './harness.js';
 *   test('adds', () => equal(1 + 1, 2));
 *   summarize();
 *
 * Results are printed on the page and exposed as `window.__testResults`
 * ({ passed, failed }) so automated browsers can read them.
 */

const results = [];
const FLOAT_TOLERANCE = 0.01;

/**
 * Register and immediately run one test.
 * @param {string} name
 * @param {() => void} body - Throws (via the assertions) on failure.
 */
export function test(name, body) {
  try {
    body();
    results.push({ name, ok: true });
  } catch (error) {
    results.push({ name, ok: false, message: error.message });
  }
}

/** Assert strict equality. */
export function equal(actual, expected, label = '') {
  if (actual !== expected) throw new Error(`${label} expected ${expected}, got ${actual}`);
}

/** Assert that two numbers are within `tolerance` of each other. */
export function close(actual, expected, tolerance = FLOAT_TOLERANCE, label = '') {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`${label} expected about ${expected}, got ${actual}`);
  }
}

/** Assert that a condition holds. */
export function ok(condition, label = 'condition was false') {
  if (!condition) throw new Error(label);
}

/** Print results into the page and publish them on `window.__testResults`. */
export function summarize() {
  const failed = results.filter((result) => !result.ok);
  const list = document.createElement('ul');
  for (const result of results) {
    const item = document.createElement('li');
    item.textContent = `${result.ok ? 'PASS' : 'FAIL'}  ${result.name}${result.ok ? '' : ` -- ${result.message}`}`;
    item.style.color = result.ok ? '#2e7d32' : '#c62828';
    list.append(item);
  }
  const heading = document.createElement('h2');
  heading.textContent = `${results.length - failed.length} passed, ${failed.length} failed`;
  document.body.append(heading, list);
  window.__testResults = { passed: results.length - failed.length, failed: failed.length };
}
