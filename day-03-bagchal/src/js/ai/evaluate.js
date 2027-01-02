// evaluate.js: how good is a position? (used by Baje's search)
//
// Baje cannot look all the way to the end of a game, so when the search runs out
// of depth it needs a quick way to judge a position by looking at the board.
// This file gives one number per position.
//
// The number is always from the TIGERS' point of view:
//   big positive = good for the tigers
//   big negative = good for the goats
// So when the tigers are choosing a move they want the biggest number, and when
// the goats are choosing they want the smallest. (One scale for both sides keeps
// the search simple: no flipping of signs.)
//
// ALL THE WEIGHTS BELOW ARE FIRST GUESSES. They have to be tuned by playing games
// (see tests/ai.test.js), not trusted.

import { NEIGHBORS, JUMPS, POINTS } from '../engine/board.js';
import { EMPTY, TIGER, GOAT } from '../engine/rules.js';
import { FEATURES } from './features.js';

// Each goat already captured is worth this much to the tigers.
export const WEIGHT_CAPTURED = 100;

// Each legal tiger move (step or jump) is worth this much: free tigers are good tigers.
export const WEIGHT_TIGER_MOVES = 5;

// Each goat that a tiger could capture on its next move is worth this much.
// (Counted per goat, so one goat threatened by two tigers still counts once.)
export const WEIGHT_GOATS_IN_DANGER = 20;

// Each tiger with no move at all costs the tigers this much.
export const PENALTY_TRAPPED_TIGER = 60;

// A finished game is worth far more than anything the weights above can add up to.
export const WIN_SCORE = 100000;

// The score of a finished game, from the tigers' point of view.
// `depthLeft` is how many search steps were still unused when the game ended.
// Adding it makes a QUICK win worth more than a slow one (it has more depth left),
// and a quick loss worse than a slow one. Without this, a winning AI could wander
// around forever because "win in 2" and "win in 10" would look the same.
export function terminalScore(result, depthLeft) {
  if (result.winner === 'draw') return 0;
  const size = WIN_SCORE + depthLeft;
  return result.winner === 'tiger' ? size : -size;
}

// The score of an unfinished position, from the tigers' point of view.
// One pass over the board: for every tiger, count its moves and see which goats it threatens.
export function evaluate(state) {
  const { board } = state;
  let tigerMoves = 0;
  let trappedTigers = 0;
  const goatsInDanger = new Set();

  for (let from = 0; from < POINTS; from++) {
    if (board[from] !== TIGER) continue;

    let moves = 0;
    for (const to of NEIGHBORS[from]) {
      if (board[to] === EMPTY) moves++; // a step
    }
    for (const { over, to } of JUMPS[from]) {
      if (board[over] === GOAT && board[to] === EMPTY) {
        moves++; // a jump
        goatsInDanger.add(over);
      }
    }

    tigerMoves += moves;
    if (moves === 0) trappedTigers++;
  }

  return (
    state.goatsCaptured * WEIGHT_CAPTURED +
    tigerMoves * WEIGHT_TIGER_MOVES +
    goatsInDanger.size * WEIGHT_GOATS_IN_DANGER -
    trappedTigers * PENALTY_TRAPPED_TIGER
  );
}

// Builds an evaluation from feature weights, on top of evaluate() above.
// The score is ALWAYS from the tigers' point of view. Only the choice of weights may
// depend on who is searching, and that choice is made once, before the search starts.
export function makeEvaluator(weights = {}) {
  const active = Object.entries(weights).map(([name, w]) => [FEATURES[name], w]);
  return (state) => active.reduce((sum, [feature, w]) => sum + w * feature(state), evaluate(state));
}
