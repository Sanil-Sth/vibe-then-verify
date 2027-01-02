import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, makeEvaluator } from '../src/js/ai/evaluate.js';
import { chooseMove, LEVELS } from '../src/js/ai/opponent.js';
import { initialState, applyMove, legalMoves, getResult } from '../src/js/engine/rules.js';

const score = makeEvaluator(LEVELS.baje.weights);
const positions = [];
for (let s = initialState(), i = 0; i < 30 && !getResult(s); i++) {
  positions.push(s);
  s = applyMove(s, legalMoves(s)[(i * 7) % legalMoves(s).length]);
}

test('no weights gives exactly the original evaluation', () => {
  for (const s of positions) assert.equal(makeEvaluator()(s), evaluate(s));
});
test('the score does not flip or change with the side to move', () => {
  for (const s of positions) {
    const other = { ...s, turn: s.turn === 'tiger' ? 'goat' : 'tiger' };
    assert.equal(score(s), score(other));
  }
});
for (const side of ['tiger', 'goat']) {
  test(`Baje as ${side} plays a full legal game against Raju and wins`, () => {
    let seed = 11, s = initialState(), r;
    const rng = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    while (!(r = getResult(s))) s = applyMove(s, chooseMove(s.turn === side ? 'baje' : 'raju', s, { rng }));
    assert.equal(r.winner, side);
  });
}
