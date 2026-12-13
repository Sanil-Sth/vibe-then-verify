// Checks that the English and Nepali files match, so switching language can never
// show a missing or half-filled string.

import test from 'node:test';
import assert from 'node:assert/strict';

import en from '../src/js/i18n/en.js';
import ne from '../src/js/i18n/ne.js';
import { fill, translate } from '../src/js/i18n/i18n.js';

const placeholders = (text) => [...text.matchAll(/\{([a-zA-Z]+)\}/g)].map((m) => m[1]).sort();

test('en.js and ne.js have exactly the same keys', () => {
  const english = Object.keys(en).sort();
  const nepali = Object.keys(ne).sort();
  assert.deepEqual(
    english.filter((key) => !(key in ne)),
    [],
    'keys missing from ne.js'
  );
  assert.deepEqual(
    nepali.filter((key) => !(key in en)),
    [],
    'keys missing from en.js'
  );
});

test('every string is a non-empty string', () => {
  for (const [name, dictionary] of [['en', en], ['ne', ne]]) {
    for (const [key, value] of Object.entries(dictionary)) {
      assert.equal(typeof value, 'string', `${name}:${key} is not a string`);
      assert.notEqual(value.trim(), '', `${name}:${key} is empty`);
    }
  }
});

test('each key uses the same {placeholders} in both languages', () => {
  for (const key of Object.keys(en)) {
    assert.deepEqual(placeholders(ne[key]), placeholders(en[key]), `placeholders differ for ${key}`);
  }
});

test('Nepali strings are really Nepali, except where the English word is meant to stay', () => {
  // Strings that may legitimately have no Devanagari: the language-switch label and the other-name key.
  const allowed = new Set(['lang.short', 'app.nameOther']);
  for (const [key, value] of Object.entries(ne)) {
    if (allowed.has(key)) continue;
    assert.match(value, /[ऀ-ॿ]/, `ne:${key} has no Nepali text`);
  }
});

test('fill puts values in and leaves unknown placeholders visible', () => {
  assert.equal(fill('{n} to place', { n: 14 }), '14 to place');
  assert.equal(fill('{a} and {b}', { a: 'x' }), 'x and {b}');
});

test('translate falls back to English, then to the key', () => {
  assert.equal(translate('ne', 'game.undo'), ne['game.undo']);
  assert.equal(translate('xx', 'game.undo'), en['game.undo']);
  assert.equal(translate('en', 'no.such.key'), 'no.such.key');
});
