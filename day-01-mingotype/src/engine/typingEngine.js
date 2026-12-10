/**
 * typingEngine.js — turns key presses into typed-word state.
 *
 * The engine knows nothing about the DOM or the clock. It owns:
 *  - the target words (empty in zen mode),
 *  - what the user typed for each word,
 *  - which word is current,
 *  - keystroke counters used for accuracy.
 *
 * It reports changes through callbacks; the session decides what to do with
 * them (render, start the timer, finish the test).
 */

import { MAX_EXTRA_CHARS, MAX_ZEN_WORD_LENGTH } from '../config.js';

/**
 * @typedef {object} EngineState
 * @property {string[]} targets - Target words ('' placeholders in zen mode).
 * @property {string[]} typed - Typed text per word (entries past `index` may be undefined).
 * @property {number} index - Index of the current word.
 * @property {number} totalKeystrokes - Characters + spaces typed (backspace excluded).
 * @property {number} correctKeystrokes - How many of those were correct.
 */

/**
 * @param {object} options
 * @param {string[]} options.words - Target words (ignored in zen mode).
 * @param {boolean} [options.zen=false] - Free typing without a target.
 * @param {boolean} [options.endsAtLastWord=false] - Finish when the last word is completed.
 * @param {(change: {indices: number[], index: number}) => void} [options.onChange]
 *   Called after any edit with the word indices that changed.
 * @param {() => void} [options.onFirstKey] - Called once, on the first accepted key.
 * @param {() => void} [options.onComplete] - Called when `endsAtLastWord` is satisfied.
 * @returns {object} The engine API.
 */
export function createTypingEngine({
  words,
  zen = false,
  endsAtLastWord = false,
  onChange,
  onFirstKey,
  onComplete,
}) {
  const targets = zen ? [''] : [...words];
  const typed = [];
  let index = 0;
  let started = false;
  let finished = false;
  let totalKeystrokes = 0;
  let correctKeystrokes = 0;
  let errorsSinceLastCheck = 0;

  const wordAt = (i) => typed[i] ?? '';

  function emit(indices) {
    onChange?.({ indices, index });
  }

  function markStarted() {
    if (started) return;
    started = true;
    onFirstKey?.();
  }

  function recordKeystroke(isCorrect) {
    totalKeystrokes += 1;
    if (isCorrect) correctKeystrokes += 1;
    else errorsSinceLastCheck += 1;
  }

  function lastWordIsDone() {
    return endsAtLastWord && index === targets.length - 1 && wordAt(index) === targets[index];
  }

  function typeCharacter(character) {
    if (targets[index] === undefined) return; // ran out of text; the session tops it up
    const word = wordAt(index);
    const maxLength = zen ? MAX_ZEN_WORD_LENGTH : targets[index].length + MAX_EXTRA_CHARS;
    if (word.length >= maxLength) return;

    markStarted();
    typed[index] = word + character;
    if (!zen) recordKeystroke(character === targets[index][word.length]);
    emit([index]);
    if (lastWordIsDone()) onComplete?.();
  }

  function pressSpace() {
    if (wordAt(index) === '') return;
    markStarted();
    const finishedWordIndex = index;
    if (!zen) recordKeystroke(wordAt(index) === targets[index]);
    index += 1;
    if (zen) targets.push('');
    emit([finishedWordIndex, index]);
    if (endsAtLastWord && index >= targets.length) onComplete?.();
  }

  /** Going back into the previous word is allowed only to fix a mistake (always in zen). */
  function canReturnToPreviousWord() {
    return index > 0 && (zen || wordAt(index - 1) !== targets[index - 1]);
  }

  function pressBackspace(deleteWholeWord) {
    const word = wordAt(index);
    if (word !== '') {
      typed[index] = deleteWholeWord ? '' : word.slice(0, -1);
      emit([index]);
      return;
    }
    if (!canReturnToPreviousWord()) return;
    const leftIndex = index;
    index -= 1;
    if (deleteWholeWord) typed[index] = '';
    emit([leftIndex, index]);
  }

  /**
   * Feed a keyboard event to the engine.
   * @param {KeyboardEvent} event
   * @returns {boolean} true when the key belongs to typing (caller should preventDefault).
   */
  function handleKeyEvent(event) {
    if (finished) return false;
    const usesAltGraph = event.getModifierState?.('AltGraph') ?? false;
    if (event.metaKey || (event.ctrlKey && !usesAltGraph)) {
      // Ctrl/Alt+Backspace deletes a word; other shortcuts are left to the browser.
      if (event.key === 'Backspace' && !event.metaKey) {
        pressBackspace(true);
        return true;
      }
      return false;
    }
    if (event.key === 'Backspace') {
      pressBackspace(event.altKey);
      return true;
    }
    if (event.key === ' ') {
      pressSpace();
      return true;
    }
    if (event.key.length === 1) {
      typeCharacter(event.key);
      return true;
    }
    return false;
  }

  return {
    handleKeyEvent,
    /** Stop accepting input (call when the test ends). */
    finish() {
      finished = true;
    },
    /** Add more target words (time mode keeps the text topped up). */
    appendWords(moreWords) {
      targets.push(...moreWords);
    },
    /** @returns {number} Mistyped keystrokes since the last call (then resets). */
    consumeErrorCount() {
      const count = errorsSinceLastCheck;
      errorsSinceLastCheck = 0;
      return count;
    },
    /** @returns {EngineState} Live state (treat as read-only). */
    getState() {
      return { targets, typed, index, totalKeystrokes, correctKeystrokes };
    },
    hasStarted: () => started,
    isFinished: () => finished,
  };
}
