/**
 * config.js — every tunable constant in one place.
 *
 * Nothing else in the codebase should contain a "magic number". If a value
 * could reasonably be tweaked (durations, thresholds, chart sizes, storage
 * limits...), it lives here with a short explanation.
 */

export const APP_NAME = 'mingotype';

// ---------------------------------------------------------------- test setup

/** Available test modes. */
export const MODES = Object.freeze(['time', 'words', 'quote', 'zen']);

/** Available content types ("what you type"). */
export const CONTENT_TYPES = Object.freeze(['english', 'code', 'symbols']);

/** Programming languages offered when the content type is "code". */
export const CODE_LANGUAGES = Object.freeze(['python', 'java', 'c', 'js']);

/** Selectable durations (seconds) for time mode. */
export const TIME_OPTIONS = Object.freeze([15, 30, 60, 120]);

/** Selectable word counts for words mode. */
export const WORD_COUNT_OPTIONS = Object.freeze([10, 25, 50, 100]);

/** Selectable length filters for quote mode. */
export const QUOTE_LENGTH_OPTIONS = Object.freeze(['all', 'short', 'medium', 'long']);

/** Settings used on first launch or when saved settings are unusable. */
export const DEFAULT_SETTINGS = Object.freeze({
  mode: 'time',
  content: 'english',
  language: 'js',
  amounts: Object.freeze({ time: 30, words: 25, quote: 'all' }),
});

// -------------------------------------------------------------- scoring math

/** Industry-standard "word" length used by WPM: 5 characters. */
export const CHARS_PER_WORD = 5;
export const SECONDS_PER_MINUTE = 60;
export const PERCENT = 100;
/** Decimal places kept when results are stored. */
export const RESULT_DECIMALS = 2;

// ------------------------------------------------------------------- timing

/** How often the timer checks the clock (ms). Display only; math uses real time. */
export const TIMER_TICK_MS = 100;
/** WPM is sampled once per this many seconds for the chart. */
export const SAMPLE_INTERVAL_SECONDS = 1;
/** A final partial sample is added at the end if at least this many seconds passed since the last one. */
export const MIN_FINAL_SAMPLE_GAP_SECONDS = 0.5;

// --------------------------------------------------------- text generation

/** Words generated up front for a time test. */
export const TIME_MODE_INITIAL_WORDS = 120;
/** When fewer than this many words remain, time mode appends more. */
export const TIME_MODE_TOPUP_THRESHOLD = 40;
/** How many words are appended on each top-up. */
export const TIME_MODE_TOPUP_SIZE = 60;

/**
 * Length buckets by character count. An entry with length <= `short` is
 * "short", <= `medium` is "medium", anything longer is "long".
 * Sentences and passages share the `english` scale so that quote mode can
 * filter both together.
 */
export const LENGTH_LIMITS = Object.freeze({
  english: Object.freeze({ short: 80, medium: 160 }),
  code: Object.freeze({ short: 40, medium: 70 }),
  symbols: Object.freeze({ short: 30, medium: 50 }),
});

// ------------------------------------------------------------- typing input

/** Maximum extra characters a user can type past the end of a word. */
export const MAX_EXTRA_CHARS = 10;
/** Maximum length of a single word in zen mode. */
export const MAX_ZEN_WORD_LENGTH = 30;

// ---------------------------------------------------------------- rendering

/** Number of text lines visible at once (also written to the CSS variable). */
export const VISIBLE_LINES = 3;
/** Line index (0-based) on which the active line rests once scrolling starts. */
export const ACTIVE_LINE_INDEX = 1;
/** Mouse movement (px) needed to bring the faded menus back. */
export const MOUSE_REVEAL_THRESHOLD_PX = 3;
/** Debounce (ms) for re-measuring the caret after a window resize. */
export const RESIZE_DEBOUNCE_MS = 100;

// ------------------------------------------------------------------ storage

/** Maximum number of tests kept in history. */
export const HISTORY_LIMIT = 50;
/** localStorage key for results (history + personal bests). */
export const DATA_STORAGE_KEY = 'mingotype:data';
/** localStorage key for the user's last-used settings. */
export const SETTINGS_STORAGE_KEY = 'mingotype:settings';
/** Bump when the stored data shape changes and add a migration. */
export const STORAGE_VERSION = 1;

// -------------------------------------------------------------------- chart

export const CHART = Object.freeze({
  padding: Object.freeze({ top: 28, right: 20, bottom: 34, left: 46 }),
  wpmLineWidth: 2.5,
  rawLineWidth: 1.75,
  gridLineWidth: 1,
  pointRadius: 3,
  errorMarkerBaseRadius: 3,
  errorMarkerStepRadius: 1,
  errorMarkerMaxRadius: 7,
  targetGridLines: 4,
  fontSizePx: 12,
  legendGapPx: 18,
  minPointsForLine: 2,
});
