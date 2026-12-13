// Tests for session.js: play, Undo, Hint, Resign, and the assisted flag.
// The computer's thinking time is set to 0 so the tests run fast.

import test from 'node:test';
import assert from 'node:assert/strict';

import { createSession } from '../src/js/game/session.js';
import { toIndex } from '../src/js/engine/board.js';

const later = () => new Promise((resolve) => setTimeout(resolve, 20)); // let the computer's timer fire

function newSession(mode, playerSide, extra = {}) {
  const changes = [];
  const session = createSession({ mode, playerSide, onChange: (s) => changes.push(s.log.length), options: { thinkMs: 0, ...extra } });
  session.start();
  return { session, changes };
}

test('against the computer: a player move gets a reply', async () => {
  const { session } = newSession('raju', 'goat');
  assert.ok(session.play({ type: 'place', to: toIndex(2, 2) }));
  await later();
  assert.equal(session.log.length, 2);
  assert.equal(session.log[1].side, 'tiger');
  assert.ok(session.isHumanTurn());
  session.destroy();
});

test('a move that is not legal or not allowed right now changes nothing', async () => {
  const { session } = newSession('raju', 'goat');
  assert.equal(session.play({ type: 'place', to: 0 }), false); // a tiger stands on point 0
  session.play({ type: 'place', to: toIndex(2, 2) });
  assert.equal(session.play({ type: 'place', to: toIndex(3, 3) }), false); // computer is thinking
  await later();
  session.destroy();
});

test('a new game is not assisted, and Undo is not possible at the start', () => {
  const { session } = newSession('raju', 'goat');
  assert.equal(session.assisted, false);
  assert.equal(session.canUndo(), false);
  assert.equal(session.undo(), false);
  assert.equal(session.assisted, false);
  session.destroy();
});

test('Undo against the computer removes the reply and the player move, and marks assisted', async () => {
  const { session } = newSession('raju', 'goat');
  session.play({ type: 'place', to: toIndex(2, 2) });
  await later();
  session.play({ type: 'place', to: toIndex(1, 2) });
  await later();
  assert.equal(session.log.length, 4);
  assert.ok(session.undo());
  assert.equal(session.log.length, 2);
  assert.equal(session.state.goatsToPlace, 19); // only the first goat is placed
  assert.equal(session.state.board[toIndex(1, 2)], 0);
  assert.equal(session.assisted, true);
  assert.ok(session.isHumanTurn());
  session.destroy();
});

test('Undo while the computer is thinking cancels its move', async () => {
  const { session } = newSession('baje', 'goat', { thinkMs: 50 });
  session.play({ type: 'place', to: toIndex(2, 2) });
  assert.equal(session.thinking, true);
  assert.ok(session.undo());
  assert.equal(session.thinking, false);
  assert.equal(session.log.length, 0);
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(session.log.length, 0); // the cancelled reply never arrives
  session.destroy();
});

test('Undo as tigers cannot go past the computer opening move', async () => {
  const { session } = newSession('raju', 'tiger'); // the computer (goats) moves first
  await later();
  assert.equal(session.log.length, 1);
  assert.equal(session.canUndo(), false);
  const move = [0, 4, 20, 24].flatMap((p) => session.movesFrom(p))[0];
  assert.ok(session.play(move));
  await later();
  assert.ok(session.undo());
  assert.equal(session.log.length, 1); // back to just the computer's opening move
  session.destroy();
});

test('Undo in pass and play takes back one move', () => {
  const { session } = newSession('local', 'goat');
  session.play({ type: 'place', to: toIndex(2, 2) });
  session.play([0, 4, 20, 24].flatMap((p) => session.movesFrom(p))[0]);
  assert.equal(session.log.length, 2);
  assert.ok(session.undo());
  assert.equal(session.log.length, 1);
  assert.equal(session.state.turn, 'tiger');
  assert.equal(session.assisted, true);
  session.destroy();
});

test('Hint gives a legal move and marks the game assisted', () => {
  const { session } = newSession('raju', 'goat');
  const move = session.hint();
  assert.ok(move);
  assert.equal(move.type, 'place');
  assert.equal(session.state.board[move.to], 0);
  assert.equal(session.assisted, true);
  session.destroy();
});

test('Hint does nothing while the computer is to move', async () => {
  const { session } = newSession('baje', 'goat', { thinkMs: 50 });
  session.play({ type: 'place', to: toIndex(2, 2) });
  assert.equal(session.hint(), null);
  session.undo();
  session.destroy();
});

test('Resign ends the game as a loss for the player, and stops the computer', async () => {
  const { session } = newSession('raju', 'goat', { thinkMs: 50 });
  session.play({ type: 'place', to: toIndex(2, 2) });
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.ok(session.resign());
  assert.deepEqual(session.result, { winner: 'tiger', reason: 'resigned' });
  assert.equal(session.isHumanTurn(), false);
  assert.equal(session.canUndo(), false);
  session.destroy();
});

test('Resign in pass and play: the side to move loses', () => {
  const { session } = newSession('local', 'goat');
  session.resign(); // goats are to move first
  assert.deepEqual(session.result, { winner: 'tiger', reason: 'resigned' });
  session.destroy();
});

test('elapsed time stops growing when the game ends', () => {
  let clock = 1000;
  const { session } = newSession('local', 'goat', { now: () => clock });
  clock = 6000;
  session.resign();
  clock = 60000;
  assert.equal(session.elapsedMs, 5000);
  session.destroy();
});
