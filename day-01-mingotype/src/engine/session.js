/**
 * session.js — runs exactly one typing test from start to finish.
 *
 * It connects the pieces: the typing engine (input), the timer (clock), the
 * renderer and live display (output), and the stats module (scoring). When
 * the test ends it hands a plain result object to `hooks.onFinish`.
 *
 * Create a new session for every test; call `cancel()` on the old one first.
 */

import {
  MIN_FINAL_SAMPLE_GAP_SECONDS,
  TIME_MODE_TOPUP_SIZE,
  TIME_MODE_TOPUP_THRESHOLD,
} from '../config.js';
import { createTypingEngine } from './typingEngine.js';
import { createTimer } from './timer.js';
import { generateWords, generateMoreWords } from './textGenerator.js';
import { calculateRawWpm, calculateWpm, countCharacters, summarizeTest } from './stats.js';
import { getAmount, roundTo } from '../utils/format.js';

/**
 * @typedef {object} Sample
 * @property {number} time - Seconds since the first keystroke.
 * @property {number} wpm - Cumulative net WPM at that moment.
 * @property {number} raw - Cumulative raw WPM.
 * @property {number} burst - Raw WPM typed during just this interval (used for consistency).
 * @property {number} errors - Mistyped keystrokes during this interval.
 */

/**
 * @param {object} options
 * @param {{mode: string, content: string, amounts: Object}} options.settings
 * @param {string[]|null} [options.words] - Reuse these target words ("repeat test").
 * @param {string|null} [options.avoidText] - Previous text, so quote mode picks a new one.
 * @param {object} options.renderer - See ui/renderer.js.
 * @param {object} options.liveDisplay - See ui/liveDisplay.js.
 * @param {{onStart?: () => void, onFinish?: (result: object) => void}} [options.hooks]
 * @returns {{handleKeyEvent: (event: KeyboardEvent) => boolean, finishZen: () => void,
 *   cancel: () => void, isRunning: () => boolean}}
 */
export function createSession({ settings, words = null, avoidText = null, renderer, liveDisplay, hooks = {} }) {
  const { mode, content } = settings;
  const zen = mode === 'zen';
  const durationSeconds = mode === 'time' ? settings.amounts.time : null;
  const initialWords = zen ? [] : (words ?? generateWords(settings, { avoidText }));

  /** @type {Sample[]} */
  const samples = [];
  let timer = null;
  let finished = false;
  let lastSampleTime = 0;
  let lastSampleKeystrokes = 0;

  const engine = createTypingEngine({
    words: initialWords,
    zen,
    endsAtLastWord: mode === 'words' || mode === 'quote',
    onChange: handleChange,
    onFirstKey: handleFirstKey,
    onComplete: finish,
  });

  renderer.setWords(engine.getState().targets, { zen });
  liveDisplay.reset(describeProgress(engine.getState()), !zen);

  // ------------------------------------------------------------- live display

  function describeProgress(state) {
    if (mode === 'time') return String(durationSeconds);
    if (zen) return `${state.index} words`;
    return `${Math.min(state.index, state.targets.length)}/${state.targets.length}`;
  }

  function handleChange({ indices }) {
    const state = engine.getState();
    renderer.update(state, indices);
    if (mode !== 'time') liveDisplay.setProgress(describeProgress(state));
    if (mode === 'time' && state.targets.length - state.index < TIME_MODE_TOPUP_THRESHOLD) {
      const more = generateMoreWords(settings, TIME_MODE_TOPUP_SIZE, state.targets.at(-1));
      engine.appendWords(more);
      renderer.appendWords(more);
    }
  }

  // ------------------------------------------------------------------ clock

  function handleFirstKey() {
    timer = createTimer({
      durationSeconds,
      onTick: (elapsed) => {
        if (mode === 'time') liveDisplay.setProgress(String(Math.max(0, Math.ceil(durationSeconds - elapsed))));
      },
      onSample: zen ? undefined : takeSample,
      onEnd: finish,
    });
    timer.start();
    hooks.onStart?.();
  }

  /** Record one chart point (and update the live WPM) at `time` seconds. */
  function takeSample(time) {
    const state = engine.getState();
    const { correct } = countCharacters(state.targets, state.typed, state.index);
    const interval = time - lastSampleTime;
    const sample = {
      time: roundTo(time),
      wpm: roundTo(calculateWpm(correct, time)),
      raw: roundTo(calculateRawWpm(state.totalKeystrokes, time)),
      burst: roundTo(calculateRawWpm(state.totalKeystrokes - lastSampleKeystrokes, interval)),
      errors: engine.consumeErrorCount(),
    };
    samples.push(sample);
    lastSampleTime = time;
    lastSampleKeystrokes = state.totalKeystrokes;
    liveDisplay.setWpm(sample.wpm);
  }

  // ----------------------------------------------------------------- finish

  function buildResult(elapsedSeconds) {
    const state = engine.getState();
    const snapshot = { mode, content, amount: getAmount(settings) };
    if (content === 'code') snapshot.language = settings.language;
    if (zen) {
      return {
        zen: true,
        settings: snapshot,
        words: [],
        elapsedSeconds: roundTo(elapsedSeconds),
        wordCount: state.typed.filter((word) => word.length > 0).length,
        characterCount: state.typed.join('').length,
      };
    }
    const summary = summarizeTest({
      targets: state.targets,
      typed: state.typed,
      currentIndex: state.index,
      totalKeystrokes: state.totalKeystrokes,
      correctKeystrokes: state.correctKeystrokes,
      elapsedSeconds,
      perSecondWpm: samples.map((sample) => sample.burst),
    });
    return { zen: false, settings: snapshot, words: [...state.targets], samples, ...summary };
  }

  function finish() {
    if (finished) return;
    finished = true;
    engine.finish();
    timer?.stop();
    const elapsedSeconds = timer ? timer.elapsedSeconds() : 0;
    const needsFinalSample = samples.length === 0 || elapsedSeconds - lastSampleTime >= MIN_FINAL_SAMPLE_GAP_SECONDS;
    if (!zen && needsFinalSample) takeSample(elapsedSeconds);
    hooks.onFinish?.(buildResult(elapsedSeconds));
  }

  // -------------------------------------------------------------------- API

  return {
    /** @returns {boolean} true when the key was consumed by typing. */
    handleKeyEvent: (event) => !finished && engine.handleKeyEvent(event),

    /** Zen mode only: end the session (ignored until something was typed). */
    finishZen() {
      if (zen && engine.hasStarted()) finish();
    },

    /** Stop everything without producing a result (restart, navigation). */
    cancel() {
      finished = true;
      engine.finish();
      timer?.stop();
    },

    isRunning: () => engine.hasStarted() && !finished,
  };
}
