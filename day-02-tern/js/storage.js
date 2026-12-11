// storage.js: saves progress in localStorage. Every call is wrapped in try/catch
// because storage can be blocked (private mode) or full.
const KEY = 'tern.progress.v1';

export function defaultState() {
  return {
    name: '',
    stage: 'welcome', // welcome | quiz | results
    level: 1,
    queue: [],        // question ids for the current level, in order
    offered: [],      // every question id shown in any level, so none is picked twice
    index: 0,         // position inside the queue
    answers: {},      // questionId -> option id or 1..5
    skipped: [],      // question ids the person skipped (not counted as answered)
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch (e) {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    return false;
  }
}

export function clearState() {
  try { localStorage.removeItem(KEY); } catch (e) { /* nothing to do */ }
}
