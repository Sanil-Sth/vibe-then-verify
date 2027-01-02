import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseMove, OPPONENT_IDS } from '../src/js/ai/opponent.js';
import { initialState, legalMoves, applyMove, getResult } from '../src/js/engine/rules.js';
import { createSession } from '../src/js/game/session.js';

const seeded = (s) => () => (s = (s * 48271) % 2147483647) / 2147483647;

for (const id of OPPONENT_IDS) {
  test(`${id} only makes legal moves in both phases`, () => {
    const rng = seeded(7);
    let state = initialState();
    for (let i = 0; i < 50 && !getResult(state); i++) {
      const move = chooseMove(id, state, { rng });
      assert.ok(legalMoves(state).some((m) => JSON.stringify(m) === JSON.stringify(move)));
      state = applyMove(state, move);
    }
  });
  test(`${id} session replies, and pass and play never does`, async () => {
    for (const [mode, moves] of [[id, 2], ['local', 1]]) {
      const s = createSession({ mode, playerSide: 'goat', onChange() {}, options: { thinkMs: 0, rng: seeded(3) } });
      s.play(legalMoves(s.state)[0]);
      await new Promise((r) => setTimeout(r, 20));
      assert.equal(s.log.length, moves);
      s.destroy();
    }
  });
}
