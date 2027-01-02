// baje.js: Baje, the hard opponent.
//
// Baje thinks ahead. He uses "minimax with alpha-beta pruning". In plain words:
//
//   1. For every move he could make, imagine playing it.
//   2. Then imagine the opponent's best reply, then his best answer to that, and so on,
//      for `depth` moves ("plies": one ply is one move by one side).
//   3. At the end of that imagined line, score the position with evaluate() or, if
//      the game is over, with terminalScore().
//   4. Assume both sides always pick the move that is best for themselves. The tigers
//      want the highest score, the goats want the lowest.
//   5. Play the move that leads to the best score he can force.
//
// "Alpha-beta pruning" is a shortcut that gives the SAME answer faster: if one branch
// is already proven worse than a branch we have seen, we stop exploring it.
//   alpha = the best score the tigers (maximizer) can already guarantee
//   beta  = the best score the goats (minimizer) can already guarantee
//   if alpha >= beta, the side one level up would never allow this position, so stop.
//
// Baje has no randomness: the same position always gives the same move.

import { legalMoves, applyMove, getResult } from '../engine/rules.js';
import { rowOf, colOf, SIZE } from '../engine/board.js';
import { evaluate, terminalScore } from './evaluate.js';

// How many plies Baje looks ahead when playing. A first guess, limited by speed:
// a move has to come back in about 1.5 seconds on a mid-game position (see tests/ai.test.js).
export const DEFAULT_DEPTH = 4;

// Hints use the same search but shallower, so a hint is a good move and not Baje's best one.
// Callers pass this as: chooseMove(state, { depth: HINT_DEPTH })
export const HINT_DEPTH = 3;

// ---------------------------------------------------------------------------
// Move ordering
// ---------------------------------------------------------------------------
// Alpha-beta prunes more when the best moves are tried first. So we sort moves
// before searching them: captures first, then moves that land closer to the center.
// This only changes the SPEED of the search, not its result.

const CENTER = (SIZE - 1) / 2; // 2

function orderScore(move) {
  if (move.type === 'capture') return 100;
  const distanceFromCenter = Math.max(Math.abs(rowOf(move.to) - CENTER), Math.abs(colOf(move.to) - CENTER));
  return 10 - distanceFromCenter; // 10 at the center, 8 on the border
}

function orderMoves(moves) {
  return moves
    .map((move) => ({ move, score: orderScore(move) }))
    .sort((a, b) => b.score - a.score) // stable sort: equal scores keep their original order
    .map((entry) => entry.move);
}

// ---------------------------------------------------------------------------
// The search
// ---------------------------------------------------------------------------

// Returns the score (tigers' point of view) of `state`, looking `depth` more plies ahead.
function search(state, depth, alpha, beta, score) {
  const result = getResult(state);
  if (result) return terminalScore(result, depth); // game over: exact score
  if (depth === 0) return score(state); // out of depth: estimate

  const moves = orderMoves(legalMoves(state));

  if (state.turn === 'tiger') {
    // Tigers want the HIGHEST score.
    let best = -Infinity;
    for (const move of moves) {
      best = Math.max(best, search(applyMove(state, move), depth - 1, alpha, beta, score));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break; // the goats would never let us get here: prune
    }
    return best;
  }

  // Goats want the LOWEST score.
  let best = Infinity;
  for (const move of moves) {
    best = Math.min(best, search(applyMove(state, move), depth - 1, alpha, beta, score));
    beta = Math.min(beta, best);
    if (alpha >= beta) break; // the tigers would never let us get here: prune
  }
  return best;
}

// chooseMove(state, { depth }) returns the best move Baje can find for the side to move.
// If several moves score the same, the first one in the ordered list is kept.
export function chooseMove(state, options = {}) {
  const depth = options.depth ?? DEFAULT_DEPTH;
  const evaluator = options.evaluate ?? evaluate; // fixed for the whole search
  const moves = orderMoves(legalMoves(state));
  if (moves.length === 0) throw new Error('Baje has no legal move');

  const tigersMove = state.turn === 'tiger';
  let bestMove = null;
  let bestScore = tigersMove ? -Infinity : Infinity;
  let alpha = -Infinity;
  let beta = Infinity;

  for (const move of moves) {
    const score = search(applyMove(state, move), depth - 1, alpha, beta, evaluator);

    if (tigersMove) {
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
      alpha = Math.max(alpha, bestScore);
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = move;
      }
      beta = Math.min(beta, bestScore);
    }
  }
  return bestMove;
}
