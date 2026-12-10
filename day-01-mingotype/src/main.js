/**
 * main.js — application entry point. Creates every module and wires them
 * together. It contains no typing logic of its own.
 *
 *   keyboard ──> session (engine + timer + stats) ──> renderer / liveDisplay
 *                         │
 *                         └─ onFinish ──> storage + state ──> results view
 */

import { RESIZE_DEBOUNCE_MS, VISIBLE_LINES } from './config.js';
import { createStore } from './state.js';
import { createStorage } from './storage/storage.js';
import { createSession } from './engine/session.js';
import { requireElement } from './utils/dom.js';
import { createRenderer } from './ui/renderer.js';
import { createLiveDisplay } from './ui/liveDisplay.js';
import { createModeBar } from './ui/modeBar.js';
import { createFocusManager } from './ui/focus.js';
import { createConfirmDialog } from './ui/dialog.js';
import { attachKeyboard } from './ui/keyboard.js';
import { renderResults } from './ui/results.js';
import { renderHistory } from './ui/history.js';

const VIEW_IDS = Object.freeze({ test: 'view-test', results: 'view-results', history: 'view-history' });

// ------------------------------------------------------------- setup

document.documentElement.style.setProperty('--visible-lines', String(VISIBLE_LINES));

const storage = createStorage();
const store = createStore({
  view: 'test',
  status: 'idle',
  settings: storage.loadSettings(),
  lastResult: null,
  lastWords: [],
});

const area = requireElement('#typing-area');
const views = Object.fromEntries(Object.entries(VIEW_IDS).map(([name, id]) => [name, requireElement(`#${id}`)]));
const storageNotice = requireElement('#storage-notice');
const zenHint = requireElement('#hint-zen');

const renderer = createRenderer({ wordsElement: requireElement('#words'), caretElement: requireElement('#caret') });
const liveDisplay = createLiveDisplay({
  progressElement: requireElement('#live-progress'),
  wpmElement: requireElement('#live-wpm'),
});
const focusManager = createFocusManager({ area });
const confirmDialog = createConfirmDialog(requireElement('#confirm-dialog'));
const modeBar = createModeBar({ container: requireElement('#mode-bar'), onChange: handleSettingsChange });

let session = null;
let disposeResults = () => {};

// -------------------------------------------------------------- tests

/**
 * Start a fresh test (or repeat one when `words` is given).
 * The test view is shown first, because the renderer measures the layout.
 */
function startTest({ words = null, focus = true } = {}) {
  session?.cancel();
  store.setState({ view: 'test', status: 'idle' });
  focusManager.setTyping(false);

  const { settings, lastWords } = store.getState();
  zenHint.hidden = settings.mode !== 'zen';
  modeBar.render(settings);
  session = createSession({
    settings,
    words,
    avoidText: lastWords.join(' '),
    renderer,
    liveDisplay,
    hooks: { onStart: handleStart, onFinish: handleFinish },
  });
  if (focus) focusManager.focusArea();
}

function handleStart() {
  store.setState({ status: 'running' });
  focusManager.setTyping(true);
}

function handleFinish(result) {
  focusManager.setTyping(false);
  let personalBest = { isPersonalBest: false, previousBest: null };
  if (!result.zen) {
    const { mode, amount, content, language } = result.settings;
    personalBest = storage.recordResult({
      date: Date.now(),
      mode,
      amount,
      content,
      ...(language && { language }),
      wpm: result.wpm,
      rawWpm: result.rawWpm,
      accuracy: result.accuracy,
      consistency: result.consistency,
      elapsedSeconds: result.elapsedSeconds,
    });
  }
  store.setState({ status: 'finished', lastResult: result, lastWords: result.words, view: 'results' });
  updateStorageNotice();

  disposeResults();
  const shown = renderResults(views.results, {
    result,
    personalBest,
    handlers: {
      onNext: () => startTest(),
      onRepeat: () => startTest({ words: store.getState().lastWords }),
    },
  });
  disposeResults = shown.dispose;
  shown.focusPrimary();
}

function handleSettingsChange(patch, { fromKeyboard }) {
  store.updateSettings(patch);
  storage.saveSettings(store.getState().settings);
  // Keyboard users are navigating the menu: don't pull focus away from it.
  startTest({ focus: !fromKeyboard });
}

// ------------------------------------------------------------ history

function showHistory() {
  session?.cancel();
  focusManager.setTyping(false);
  store.setState({ view: 'history', status: 'idle' });
  renderHistoryView();
}

function renderHistoryView() {
  renderHistory(views.history, {
    entries: storage.getHistory(),
    bests: storage.getPersonalBests(),
    onClear: handleClearHistory,
  });
}

async function handleClearHistory() {
  const confirmed = await confirmDialog.confirm({
    title: 'Clear history?',
    message: 'This removes the list of your recent tests. Your personal bests are kept.',
    confirmLabel: 'clear history',
  });
  if (!confirmed) return;
  storage.clearHistory();
  renderHistoryView();
}

function updateStorageNotice() {
  storageNotice.hidden = storage.isPersistent();
}

// --------------------------------------------------------- navigation

function goToTestView() {
  if (store.getState().view === 'test') focusManager.focusArea();
  else startTest();
}

/** Show only the active view and mark the matching nav button. */
function applyView(view) {
  for (const [name, section] of Object.entries(views)) section.hidden = name !== view;
  document.body.dataset.view = view;
  document.querySelectorAll('.nav-button').forEach((button) => {
    const isCurrent = button.dataset.view === view || (view === 'results' && button.dataset.view === 'test');
    if (isCurrent) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
}

store.subscribe((state, previous) => {
  if (state.view !== previous.view) applyView(state.view);
  if (state.status !== previous.status) document.body.classList.toggle('is-running', state.status === 'running');
});

document.querySelectorAll('.nav-button').forEach((button) => {
  button.addEventListener('click', () => (button.dataset.view === 'history' ? showHistory() : goToTestView()));
});

requireElement('#brand').addEventListener('click', (event) => {
  event.preventDefault();
  goToTestView();
});

// Tab / Enter on the results page start the next test (unless a button has focus).
document.addEventListener('keydown', (event) => {
  // Skip keys the typing area already handled (e.g. Shift+Enter that just finished zen mode).
  if (event.defaultPrevented || store.getState().view !== 'results') return;
  if (document.querySelector('dialog[open]')) return;
  const onButton = document.activeElement?.tagName === 'BUTTON';
  const isStartKey = event.key === 'Tab' ? !event.shiftKey : event.key === 'Enter';
  if (!isStartKey || (onButton && event.key === 'Enter')) return;
  event.preventDefault();
  startTest();
});

// Esc leaves the history or results page.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || store.getState().view === 'test') return;
  if (document.querySelector('dialog[open]')) return;
  startTest();
});

attachKeyboard({
  area,
  getView: () => store.getState().view,
  isZen: () => store.getState().settings.mode === 'zen',
  onKey: (event) => session?.handleKeyEvent(event) ?? false,
  onRestart: () => startTest(),
  onFinishZen: () => session?.finishZen(),
  onEscape: () => focusManager.setTyping(false),
});

// Re-measure the caret when the layout changes (window resize, web fonts arriving).
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => renderer.refresh(), RESIZE_DEBOUNCE_MS);
});
document.fonts?.ready.then(() => renderer.refresh());

// -------------------------------------------------------------- go

applyView('test');
updateStorageNotice();
startTest();
