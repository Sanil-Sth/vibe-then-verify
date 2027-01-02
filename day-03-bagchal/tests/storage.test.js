// Tests for storage.js. A fake backend stands in for the browser's localStorage, so these
// run in Node. The point is to check that bad or missing data never crashes the app.

import test from 'node:test';
import assert from 'node:assert/strict';

import { createStorage, KEYS, DEFAULT_SETTINGS, HISTORY_LIMIT, isValidUsername } from '../src/js/storage/storage.js';

function fakeBackend(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
  };
}

function record(overrides = {}) {
  return {
    id: 'a1',
    playedAt: '2026-12-01T10:00:00.000Z',
    mode: 'baje',
    playerSide: 'goat',
    result: 'win',
    reason: 'trapped',
    points: 300,
    assisted: false,
    moves: 40,
    goatsLost: 2,
    durationSec: 300,
    ...overrides,
  };
}

test('username rules: 1 to 11 characters, letters, digits, underscore', () => {
  for (const ok of ['a', 'Sanil_01', 'ABCDEFGHIJK', '_', '123']) assert.ok(isValidUsername(ok), ok);
  for (const bad of ['', 'ABCDEFGHIJKL', 'has space', 'नमस्ते', 'a-b', 'a<b>', null, 42, undefined]) {
    assert.ok(!isValidUsername(bad), String(bad));
  }
});

test('profile: save, load, and refuse an invalid name', () => {
  const store = createStorage(fakeBackend());
  assert.equal(store.loadProfile(), null);
  assert.equal(store.saveProfile('bad name'), null);
  assert.equal(store.loadProfile(), null);
  const saved = store.saveProfile('Sanil_1');
  assert.equal(saved.username, 'Sanil_1');
  assert.equal(store.loadProfile().username, 'Sanil_1');
});

test('profile: a damaged or edited value is ignored', () => {
  for (const bad of ['not json', '{"username":"has space"}', '[]', 'null', '{"username":5}']) {
    const store = createStorage(fakeBackend({ [KEYS.profile]: bad }));
    assert.equal(store.loadProfile(), null, bad);
  }
});

test('settings: defaults, partial save, and bad values fall back one by one', () => {
  const store = createStorage(fakeBackend());
  assert.deepEqual(store.loadSettings(), DEFAULT_SETTINGS);
  store.saveSettings({ theme: 'light' });
  store.saveSettings({ lang: 'ne' });
  const now = store.loadSettings();
  assert.equal(now.theme, 'light'); // the first change is kept by the second save
  assert.equal(now.lang, 'ne');

  const messy = createStorage(fakeBackend({ [KEYS.settings]: JSON.stringify({ theme: 'purple', lang: 'ne', sound: 'yes', lastSide: 'tiger' }) }));
  const loaded = messy.loadSettings();
  assert.equal(loaded.theme, DEFAULT_SETTINGS.theme);
  assert.equal(loaded.lang, 'ne');
  assert.equal(loaded.sound, DEFAULT_SETTINGS.sound);
  assert.equal(loaded.lastSide, 'tiger');
});

test('settings: unreadable text gives defaults', () => {
  const store = createStorage(fakeBackend({ [KEYS.settings]: '{{{' }));
  assert.deepEqual(store.loadSettings(), DEFAULT_SETTINGS);
});

test('history: newest first, and damaged records are skipped', () => {
  const store = createStorage(fakeBackend());
  assert.deepEqual(store.loadHistory(), []);
  assert.ok(store.addHistory(record({ id: 'first' })));
  assert.ok(store.addHistory(record({ id: 'second' })));
  assert.deepEqual(store.loadHistory().map((r) => r.id), ['second', 'first']);

  const mixed = createStorage(
    fakeBackend({ [KEYS.history]: JSON.stringify([record({ id: 'good' }), { id: 'broken' }, null, 7, record({ id: 'bad-points', points: -5 })]) })
  );
  assert.deepEqual(mixed.loadHistory().map((r) => r.id), ['good']);
});

test('history: a value that is not a list gives an empty list', () => {
  for (const bad of ['{}', '"text"', 'nope', '5']) {
    assert.deepEqual(createStorage(fakeBackend({ [KEYS.history]: bad })).loadHistory(), [], bad);
  }
});

test('history: refuses an invalid record', () => {
  const store = createStorage(fakeBackend());
  assert.equal(store.addHistory({ ...record(), mode: 'hard' }), false);
  assert.equal(store.addHistory({ ...record(), assisted: 'no' }), false);
  assert.deepEqual(store.loadHistory(), []);
});

test('history: pass and play may have no side (a draw)', () => {
  const store = createStorage(fakeBackend());
  assert.ok(store.addHistory(record({ mode: 'local', playerSide: null, result: 'draw', points: 0 })));
  assert.equal(store.loadHistory()[0].playerSide, null);
});

test('history: keeps only the newest 200', () => {
  const store = createStorage(fakeBackend());
  for (let i = 0; i < HISTORY_LIMIT + 5; i++) store.addHistory(record({ id: `g${i}` }));
  const list = store.loadHistory();
  assert.equal(list.length, HISTORY_LIMIT);
  assert.equal(list[0].id, `g${HISTORY_LIMIT + 4}`);
  assert.equal(list[HISTORY_LIMIT - 1].id, 'g5');
});

test('a backend that throws never crashes the app', () => {
  const broken = {
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('full');
    },
  };
  const store = createStorage(broken);
  assert.equal(store.loadProfile(), null);
  assert.deepEqual(store.loadSettings(), DEFAULT_SETTINGS);
  assert.deepEqual(store.loadHistory(), []);
  assert.equal(store.addHistory(record()), false);
  store.saveSettings({ theme: 'light' }); // must not throw
});

test('settings: last opponent comes from older data and survives pass and play', () => {
  const store = createStorage(fakeBackend({ [KEYS.settings]: JSON.stringify({ lastMode: 'baje' }) }));
  assert.equal(store.loadSettings().lastOpponent, 'baje');
  store.saveSettings({ lastMode: 'local' });
  assert.equal(store.loadSettings().lastOpponent, 'baje');
});
