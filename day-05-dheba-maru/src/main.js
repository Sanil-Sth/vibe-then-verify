// main.js - starts the app: loads data, owns the shared app object, hash routing, service worker.

import * as store from './store.js';
import { configure } from './feedback.js';
import { toast, h } from './ui.js';
import { balance, goalStatus } from './money.js';
import { monthTotals } from './reports.js';
import { renderEntry } from './views/entry.js';
import { renderReports } from './views/reports.js';
import { renderStatement } from './views/statement.js';
import { renderSettings, openFirstRun } from './views/settings.js';

// A tiny observable: get(), set(patch), subscribe(fn(newState, oldState)).
function createState(initial) {
  let state = { ...initial };
  const subscribers = new Set();
  return {
    get: () => state,
    set(patch) {
      const prev = state;
      state = { ...state, ...patch };
      subscribers.forEach((fn) => fn(state, prev));
    },
    subscribe(fn) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
  };
}

const loaded = store.load();
loaded.entries.sort((a, b) => a.ts - b.ts); // oldest first; the array order is the statement order

const app = {
  entries: loaded.entries,
  settings: loaded.settings,
  draft: createState({
    amount: '', type: 'e', tagIndex: 0, method: loaded.settings.lastMethod, remark: '', remarkOpen: false,
  }),

  navigate(name) {
    location.hash = '#' + name;
  },

  // ----- entries (every change is saved right away) -----
  addEntry(entry) {
    app.entries.push(entry);
    store.saveEntries(app.entries);
  },
  removeEntry(id) {
    const index = app.entries.findIndex((e) => e.id === id);
    if (index < 0) return null;
    const [entry] = app.entries.splice(index, 1);
    store.saveEntries(app.entries);
    return { entry, index }; // index lets Undo put it back in the same place
  },
  insertEntryAt(entry, index) {
    if (app.entries.some((e) => e.id === entry.id)) return;
    app.entries.splice(Math.min(index, app.entries.length), 0, entry);
    store.saveEntries(app.entries);
  },
  // Edit keeps id, date and ts; only these fields can change.
  updateEntry(id, fields) {
    const e = app.entries.find((x) => x.id === id);
    if (!e) return false;
    e.amount = fields.amount;
    e.type = fields.type;
    e.tag = fields.tag;
    e.method = fields.method;
    e.remark = fields.remark;
    store.saveEntries(app.entries);
    return true;
  },
  mergeEntries(list) {
    app.entries.push(...list);
    app.entries.sort((a, b) => a.ts - b.ts); // stable sort keeps equal times in order
    store.saveEntries(app.entries);
  },
  latest() {
    let best = null;
    for (const e of app.entries) if (!best || e.ts >= best.ts) best = e;
    return best;
  },
  balance() {
    return balance(app.settings.startBalance, app.entries);
  },

  // ----- settings -----
  updateSettings(patch) {
    app.settings = store.sanitizeSettings({ ...app.settings, ...patch });
    store.saveSettings(app.settings);
    applySettings();
  },
  goal() {
    const now = new Date();
    const m = monthTotals(app.entries, now);
    return goalStatus(app.settings.goal, app.balance(), m.income, m.expense, now);
  },
};

function applySettings() {
  configure(app.settings);
  document.documentElement.dataset.theme = app.settings.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', app.settings.theme === 'light' ? '#f2f0eb' : '#121212');
}

// ---------- routing ----------
const ROUTES = { entry: renderEntry, reports: renderReports, statement: renderStatement, settings: renderSettings };
const rootEl = document.getElementById('app');
let current = null;
let cleanup = null;

function route() {
  const name = location.hash.slice(1);
  const key = ROUTES[name] ? name : 'entry';
  if (key === current) return;
  if (cleanup) cleanup();
  current = key;
  const screen = h('main', { class: 'screen fresh' });
  rootEl.replaceChildren(screen);
  cleanup = ROUTES[key](screen, app) || null;
  window.scrollTo(0, 0);
}

store.onStorageWarning((msg) => toast(msg));
applySettings();
window.addEventListener('hashchange', route);
route();
if (loaded.firstRun) openFirstRun(app);

// ---------- offline support ----------
// Service workers only run on http(s), not file://.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* app still works online */ });
}
