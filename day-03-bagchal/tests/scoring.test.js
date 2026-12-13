// Tests for scoring.js: the points rules from the spec (section 10), and the history record.

import test from 'node:test';
import assert from 'node:assert/strict';

import { calculatePoints, noPointsReason, buildRecord, totals } from '../src/js/game/scoring.js';

const win = (extra) => ({ mode: 'raju', playerSide: 'goat', result: 'win', assisted: false, goatsLost: 0, tigerMoves: 0, ...extra });

test('win as goats: base plus 10 per goat kept', () => {
  assert.equal(calculatePoints(win({ mode: 'raju', goatsLost: 0 })), 150);
  assert.equal(calculatePoints(win({ mode: 'raju', goatsLost: 4 })), 110);
  assert.equal(calculatePoints(win({ mode: 'baje', goatsLost: 2 })), 280);
});

test('win as tigers: base plus 50 minus tiger moves, never below zero bonus', () => {
  assert.equal(calculatePoints(win({ playerSide: 'tiger', tigerMoves: 20 })), 130);
  assert.equal(calculatePoints(win({ mode: 'baje', playerSide: 'tiger', tigerMoves: 50 })), 250);
  assert.equal(calculatePoints(win({ mode: 'baje', playerSide: 'tiger', tigerMoves: 90 })), 250);
});

test('loss, draw: zero points', () => {
  assert.equal(calculatePoints(win({ result: 'loss' })), 0);
  assert.equal(calculatePoints(win({ result: 'draw' })), 0);
});

test('assisted game: zero points even for a win', () => {
  assert.equal(calculatePoints(win({ assisted: true })), 0);
});

test('pass and play: zero points', () => {
  assert.equal(calculatePoints(win({ mode: 'local' })), 0);
});

test('noPointsReason explains each zero, and is null when points are earned', () => {
  assert.equal(noPointsReason({ mode: 'local', result: 'win', assisted: false }), 'local');
  assert.equal(noPointsReason({ mode: 'raju', result: 'win', assisted: true }), 'assisted');
  assert.equal(noPointsReason({ mode: 'raju', result: 'loss', assisted: false }), 'not-a-win');
  assert.equal(noPointsReason({ mode: 'raju', result: 'win', assisted: false }), null);
});

// A stand-in for a finished session.
function fakeSession({ mode = 'baje', playerSide = 'goat', winner = 'goat', reason = 'trapped', assisted = false, goatsCaptured = 1, log } = {}) {
  return {
    mode,
    playerSide,
    assisted,
    result: { winner, reason },
    state: { goatsCaptured },
    log: log ?? [
      { side: 'goat', move: {} },
      { side: 'tiger', move: {} },
      { side: 'tiger', move: {} },
    ],
    elapsedMs: 61_400,
  };
}

test('record: win against the computer', () => {
  const record = buildRecord(fakeSession(), new Date('2026-12-01T10:00:00Z'));
  assert.equal(record.result, 'win');
  assert.equal(record.playerSide, 'goat');
  assert.equal(record.points, 250 + 40);
  assert.equal(record.moves, 3);
  assert.equal(record.goatsLost, 1);
  assert.equal(record.durationSec, 61);
  assert.equal(record.playedAt, '2026-12-01T10:00:00.000Z');
  assert.equal(record.assisted, false);
});

test('record: loss, draw and resignation', () => {
  assert.equal(buildRecord(fakeSession({ winner: 'tiger', reason: 'captures' })).result, 'loss');
  assert.equal(buildRecord(fakeSession({ winner: 'draw', reason: 'repetition' })).result, 'draw');
  const resigned = buildRecord(fakeSession({ winner: 'tiger', reason: 'resigned' }));
  assert.equal(resigned.result, 'loss');
  assert.equal(resigned.points, 0);
  assert.equal(resigned.reason, 'resigned');
});

test('record: assisted game keeps the flag and scores zero', () => {
  const record = buildRecord(fakeSession({ assisted: true }));
  assert.equal(record.assisted, true);
  assert.equal(record.points, 0);
});

test('record: tiger bonus counts the tiger moves in the log', () => {
  const record = buildRecord(fakeSession({ playerSide: 'tiger', winner: 'tiger', reason: 'captures', goatsCaptured: 5 }));
  assert.equal(record.points, 250 + (50 - 2));
});

test('record: pass and play stores the winning side and no points', () => {
  const tigerWon = buildRecord(fakeSession({ mode: 'local', playerSide: 'goat', winner: 'tiger', reason: 'captures' }));
  assert.equal(tigerWon.playerSide, 'tiger');
  assert.equal(tigerWon.result, 'win');
  assert.equal(tigerWon.points, 0);
  const draw = buildRecord(fakeSession({ mode: 'local', winner: 'draw', reason: 'repetition' }));
  assert.equal(draw.playerSide, null);
  assert.equal(draw.result, 'draw');
});

test('totals: points add up, wins count only games against the computer', () => {
  const list = [
    { mode: 'raju', result: 'win', points: 150 },
    { mode: 'baje', result: 'loss', points: 0 },
    { mode: 'local', result: 'win', points: 0 },
    { mode: 'baje', result: 'win', points: 280 },
  ];
  assert.deepEqual(totals(list), { points: 430, wins: 2, games: 4 });
  assert.deepEqual(totals([]), { points: 0, wins: 0, games: 0 });
});
