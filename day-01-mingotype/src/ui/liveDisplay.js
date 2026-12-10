/**
 * liveDisplay.js — the progress counter (time left / words done) and the
 * live WPM shown above the text while a test is running.
 */

/**
 * @param {{progressElement: HTMLElement, wpmElement: HTMLElement}} elements
 * @returns {{reset: (progressText: string, showWpm: boolean) => void,
 *   setProgress: (text: string) => void, setWpm: (wpm: number) => void}}
 */
export function createLiveDisplay({ progressElement, wpmElement }) {
  return {
    /** Prepare for a new test. */
    reset(progressText, showWpm) {
      progressElement.textContent = progressText;
      wpmElement.textContent = '';
      wpmElement.hidden = !showWpm;
    },

    setProgress(text) {
      progressElement.textContent = text;
    },

    /** @param {number} wpm - Shown rounded to a whole number. */
    setWpm(wpm) {
      wpmElement.textContent = `${Math.round(wpm)} wpm`;
    },
  };
}
