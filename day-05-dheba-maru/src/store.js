// store.js - the ONLY module that touches localStorage.
// If storage is blocked or full, the app keeps working in memory and warns once.

import { METHODS, MAX_AMOUNT, parseDate, newId, slug, MAX_LABEL } from './money.js';

const KEY_ENTRIES = 'dm:v1:entries';
const KEY_SETTINGS = 'dm:v1:settings';
const KEY_BACKUP = 'dm:v1:backup';
export const SCHEMA_VERSION = 1;

let warnHandler = () => {};
let warned = false;
let persistAsked = false;

export function onStorageWarning(fn) {
  warnHandler = fn;
}

export function defaultSettings() {
  return {
    v: SCHEMA_VERSION,
    startBalance: 0,
    goal: null,
    customTags: { e: [], i: [] },
    hiddenTags: [],
    theme: 'dark',
    haptics: true,
    sound: false,
    lastMethod: 'esewa',
  };
}

// ---------- raw storage, always guarded ----------

function readRaw(key) {
  try {
    return localStorage.getItem(key);
  } catch (err) {
    return null; // storage blocked: behave as empty
  }
}

function writeRaw(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    if (!warned) {
      warned = true;
      warnHandler('Storage is full or blocked. Your data will not be kept after closing.');
    }
    return false;
  }
}

// Keep the raw text of anything we could not read, but only the first time.
function backupOnce(raw) {
  if (raw != null && readRaw(KEY_BACKUP) == null) writeRaw(KEY_BACKUP, raw);
}

// ---------- validation ----------

const clampInt = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.trunc(n)));
const isDateStr = (s) => typeof s === 'string' && parseDate(s) !== null;

// Returns a clean entry, or null if the object cannot be repaired.
export function sanitizeEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const amount = Number(raw.amount);
  if (!Number.isFinite(amount) || amount < 1) return null;
  if (raw.type !== 'e' && raw.type !== 'i') return null;
  if (!isDateStr(raw.date)) return null;
  if (typeof raw.tag !== 'string' || !raw.tag) return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : newId(),
    ts: Number.isFinite(Number(raw.ts)) ? Number(raw.ts) : parseDate(raw.date).getTime(),
    date: raw.date,
    type: raw.type,
    amount: clampInt(amount, 1, MAX_AMOUNT),
    tag: raw.tag,
    remark: typeof raw.remark === 'string' ? raw.remark.slice(0, 80) : '',
    method: METHODS.includes(raw.method) ? raw.method : 'cash',
  };
}

function cleanTags(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const t of list) {
    if (!t || typeof t.key !== 'string' || typeof t.label !== 'string') continue;
    const key = slug(t.key);
    if (key && !out.some((o) => o.key === key)) out.push({ key, label: t.label.slice(0, MAX_LABEL) || key });
  }
  return out;
}

// Upgrade old settings to the current shape, one version at a time.
// Today only v1 exists, so this just fills in the version. A future v2 would add:
//   if (s.v === 1) { ...change fields...; s.v = 2; }
export function migrate(raw) {
  const s = raw && typeof raw === 'object' ? { ...raw } : {};
  if (!Number.isInteger(s.v) || s.v < 1) s.v = 1;
  return s;
}

export function sanitizeSettings(raw) {
  const s = migrate(raw);
  const d = defaultSettings();
  const goal = s.goal && Number.isFinite(Number(s.goal.target)) && isDateStr(s.goal.deadline) && Number(s.goal.target) > 0
    ? { target: clampInt(s.goal.target, 1, MAX_AMOUNT), deadline: s.goal.deadline }
    : null;
  return {
    v: SCHEMA_VERSION,
    startBalance: Number.isFinite(Number(s.startBalance)) ? clampInt(s.startBalance, -MAX_AMOUNT, MAX_AMOUNT) : d.startBalance,
    goal,
    customTags: {
      e: cleanTags(s.customTags && s.customTags.e),
      i: cleanTags(s.customTags && s.customTags.i),
    },
    hiddenTags: Array.isArray(s.hiddenTags) ? s.hiddenTags.filter((k) => typeof k === 'string') : [],
    theme: s.theme === 'light' ? 'light' : 'dark',
    haptics: typeof s.haptics === 'boolean' ? s.haptics : d.haptics,
    sound: typeof s.sound === 'boolean' ? s.sound : d.sound,
    lastMethod: METHODS.includes(s.lastMethod) ? s.lastMethod : d.lastMethod,
  };
}

// ---------- load / save ----------

// Returns { entries, settings, firstRun }.
export function load() {
  let entries = [];
  const rawEntries = readRaw(KEY_ENTRIES);
  if (rawEntries != null) {
    try {
      const parsed = JSON.parse(rawEntries);
      if (!Array.isArray(parsed)) throw new Error('not an array');
      entries = parsed.map(sanitizeEntry).filter(Boolean);
      if (entries.length !== parsed.length) backupOnce(rawEntries); // some rows were dropped: keep the original
    } catch (err) {
      backupOnce(rawEntries);
      entries = [];
    }
  }

  let settings = defaultSettings();
  let firstRun = true;
  const rawSettings = readRaw(KEY_SETTINGS);
  if (rawSettings != null) {
    firstRun = false;
    try {
      settings = sanitizeSettings(JSON.parse(rawSettings));
    } catch (err) {
      backupOnce(rawSettings);
      settings = defaultSettings();
    }
  }
  return { entries, settings, firstRun: firstRun && entries.length === 0 };
}

function afterSave() {
  // Ask the browser not to evict our data. Once, after the first successful save.
  if (persistAsked) return;
  persistAsked = true;
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  } catch (err) { /* not critical */ }
}

export function saveEntries(entries) {
  if (writeRaw(KEY_ENTRIES, JSON.stringify(entries))) afterSave();
}

export function saveSettings(settings) {
  if (writeRaw(KEY_SETTINGS, JSON.stringify(settings))) afterSave();
}
