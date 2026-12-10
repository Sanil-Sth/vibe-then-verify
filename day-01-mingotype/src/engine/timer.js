/**
 * timer.js — a wall-clock timer that can count toward a limit or just measure
 * elapsed time.
 *
 * It ticks often (for smooth UI) but always derives time from
 * `performance.now()`, so throttled background tabs don't make a test longer
 * or shorter. It also reports every whole second crossed, which the session
 * uses to sample WPM for the chart.
 */

import { TIMER_TICK_MS, SAMPLE_INTERVAL_SECONDS } from '../config.js';

const MS_PER_SECOND = 1000;

/**
 * @param {object} options
 * @param {number|null} [options.durationSeconds] - Stop automatically after this long; null = no limit.
 * @param {(elapsedSeconds: number) => void} [options.onTick] - Every tick.
 * @param {(elapsedSeconds: number) => void} [options.onSample] - Each sample interval crossed.
 * @param {() => void} [options.onEnd] - When the duration is reached.
 * @returns {{start: () => void, stop: () => void, elapsedSeconds: () => number}}
 */
export function createTimer({ durationSeconds = null, onTick, onSample, onEnd } = {}) {
  let startedAt = 0;
  let intervalId = null;
  let samplesTaken = 0;

  function elapsedSeconds() {
    if (startedAt === 0) return 0;
    const elapsed = (performance.now() - startedAt) / MS_PER_SECOND;
    return durationSeconds === null ? elapsed : Math.min(elapsed, durationSeconds);
  }

  function stop() {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function tick() {
    const elapsed = elapsedSeconds();
    while ((samplesTaken + 1) * SAMPLE_INTERVAL_SECONDS <= elapsed) {
      samplesTaken += 1;
      onSample?.(samplesTaken * SAMPLE_INTERVAL_SECONDS);
    }
    onTick?.(elapsed);
    if (durationSeconds !== null && elapsed >= durationSeconds) {
      stop();
      onEnd?.();
    }
  }

  function start() {
    if (intervalId !== null) return;
    startedAt = performance.now();
    intervalId = setInterval(tick, TIMER_TICK_MS);
  }

  return { start, stop, elapsedSeconds };
}
