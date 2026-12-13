// Tests for commentary.js: when characters speak, and that a line never repeats.

import test from 'node:test';
import assert from 'node:assert/strict';

import { eventsAfterMove, eventAtEnd, createSpeaker, isStrongMove, THINKING_EVERY } from '../src/js/game/commentary.js';
import { speechKeys } from '../src/js/i18n/i18n.js';
import { initialState, applyMove, legalMoves, getResult } from '../src/js/engine/rules.js';
import en from '../src/js/i18n/en.js';
import ne from '../src/js/i18n/ne.js';

// ---- events ----

const capture = { type: 'capture', from: 0, over: 1, to: 2 };

test('a capture by the character, and by the player', () => {
  const s = initialState();
  assert.deepEqual(eventsAfterMove({ side: 'tiger', move: capture }, s, s, 'goat'), ['charCaptures']);
  assert.deepEqual(eventsAfterMove({ side: 'tiger', move: capture }, s, s, 'tiger'), ['playerCaptures']);
});

test('an ordinary move by the character gives no event', () => {
  const s = initialState();
  const move = legalMoves(s)[0]; // a goat placement
  assert.deepEqual(eventsAfterMove({ side: 'goat', move }, s, applyMove(s, move), 'tiger'), []);
});

test('"strong" fires for a modest share of ordinary moves, for both sides', () => {
  // 300 games of random moves with a fixed seed. The share of non-capture moves that count as
  // strong should be small but not zero: too often and the characters would never stop talking.
  let seed = 11;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const counts = { tiger: { strong: 0, all: 0 }, goat: { strong: 0, all: 0 } };
  for (let g = 0; g < 300; g++) {
    let state = initialState();
    for (let i = 0; i < 120 && !getResult(state); i++) {
      const moves = legalMoves(state);
      const move = moves[Math.floor(random() * moves.length)];
      const next = applyMove(state, move);
      if (move.type !== 'capture') {
        const side = state.turn;
        counts[side].all += 1;
        if (isStrongMove(state, next, side)) counts[side].strong += 1;
      }
      state = next;
    }
  }
  for (const side of ['tiger', 'goat']) {
    const share = counts[side].strong / counts[side].all;
    assert.ok(share > 0.03 && share < 0.25, `${side}: ${(share * 100).toFixed(1)}% of moves are strong`);
  }
});

test('the end of a game: who the character is, and no line for a draw', () => {
  assert.equal(eventAtEnd({ winner: 'tiger', reason: 'captures' }, 'goat'), 'charWins');
  assert.equal(eventAtEnd({ winner: 'goat', reason: 'trapped' }, 'goat'), 'charLoses');
  assert.equal(eventAtEnd({ winner: 'tiger', reason: 'resigned' }, 'goat'), 'charWins');
  assert.equal(eventAtEnd({ winner: 'draw', reason: 'repetition' }, 'goat'), null);
});

// ---- picking a line ----

test('a line is never the same as the one just before it', () => {
  const lines = { 'raju:playerStrong': ['a', 'b', 'c'] };
  const speaker = createSpeaker((who, event) => lines[`${who}:${event}`] ?? []);
  let previous = null;
  for (let i = 0; i < 200; i++) {
    const key = speaker.pick('raju', 'playerStrong');
    assert.notEqual(key, previous);
    previous = key;
  }
});

test('with only one line, it is said once and then stays silent until another line is said', () => {
  const lines = { 'baje:start': ['s'], 'baje:charCaptures': ['c'] };
  const speaker = createSpeaker((who, event) => lines[`${who}:${event}`] ?? []);
  assert.equal(speaker.pick('baje', 'charCaptures'), 'c');
  assert.equal(speaker.pick('baje', 'charCaptures'), null); // would repeat
  assert.equal(speaker.pick('baje', 'start'), 's'); // a different line breaks the chain
  assert.equal(speaker.pick('baje', 'charCaptures'), 'c');
});

test('an event with no lines is silent', () => {
  const speaker = createSpeaker(() => []);
  assert.equal(speaker.pick('raju', 'start'), null);
});

test('"thinking" is spoken only on every Nth move', () => {
  const speaker = createSpeaker((who, event) => (event === 'thinking' ? ['x', 'y'] : []));
  const said = [];
  for (let i = 1; i <= THINKING_EVERY * 3; i++) said.push(speaker.pick('raju', 'thinking') !== null);
  assert.equal(said.filter(Boolean).length, 3);
  assert.deepEqual(said.map((v, i) => (v ? i + 1 : 0)).filter(Boolean), [THINKING_EVERY, 2 * THINKING_EVERY, 3 * THINKING_EVERY]);
});

// ---- the real lines ----

test('every event a character can react to has at least one line, in both languages', () => {
  const events = ['start', 'charCaptures', 'playerCaptures', 'charLoses', 'charWins'];
  for (const who of ['raju', 'baje']) {
    for (const event of events.filter((e) => !(who === 'baje' && e === 'playerCaptures'))) {
      assert.ok(speechKeys(who, event).length >= 1, `${who} ${event}`);
    }
  }
  // The events whose lines were added beyond Appendix B
  for (const [who, event] of [['raju', 'playerStrong'], ['baje', 'playerStrong'], ['raju', 'thinking'], ['baje', 'thinking'], ['baje', 'playerCaptures']]) {
    assert.ok(speechKeys(who, event).length >= 1, `${who} ${event}`);
  }
  for (const key of Object.keys(en).filter((k) => k.startsWith('speech.'))) assert.ok(ne[key], key);
});

test('Baje calls the player "babu" and Raju never does', () => {
  const babu = (who, text) => /babu/i.test(text) || text.includes('बाबु');
  for (const key of Object.keys(en).filter((k) => k.startsWith('speech.baje.'))) {
    // not every line has to use it, but "beta" (Indian usage) must never appear
    assert.ok(!/\bbeta\b/i.test(en[key]) && !ne[key].includes('बेटा'), key);
  }
  assert.ok(Object.keys(en).some((k) => k.startsWith('speech.baje.') && babu('baje', en[k])));
  for (const key of Object.keys(en).filter((k) => k.startsWith('speech.raju.'))) assert.ok(!/babu/i.test(en[key]), key);
});
