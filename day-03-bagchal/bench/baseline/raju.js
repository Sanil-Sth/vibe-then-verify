// raju.js: Raju, the easy opponent.
//
// Raju is weak ON PURPOSE. He plays mostly random legal moves and never looks
// further ahead than the very next move. The only "skill" he has is two small,
// unreliable habits (the chances below).
//
// He takes a random number function (`rng`) so tests can give him a seeded one and
// get the same game every time. In the real game it defaults to Math.random.

import { legalMoves, applyMove } from '../../src/js/engine/rules.js';

// As a tiger: when a capture is available, Raju takes it only this often (0.5 = half the time).
// The rest of the time he makes a different move, so he often "misses" a capture.
export const TIGER_CAPTURE_CHANCE = 0.5;

// As a goat: this often, Raju checks that the goat he just moved or placed
// cannot be captured straight away, and avoids moves where it can.
// The rest of the time he does not check at all.
export const GOAT_CAREFUL_CHANCE = 0.3;

// A random item of a list, using the supplied random number function.
function pick(list, rng) {
  return list[Math.floor(rng() * list.length)];
}

// chooseMove(state, { rng }) returns one legal move for the side whose turn it is.
//
// The order in which `rng` is used (this matters for reproducible tests):
//   tiger: one call to decide about the capture (only if a capture exists), then one to pick the move
//   goat:  one call to decide whether to be careful, then one to pick the move
export function chooseMove(state, options = {}) {
  const rng = options.rng || Math.random;
  const moves = legalMoves(state);
  if (moves.length === 0) throw new Error('Raju has no legal move');

  if (state.turn === 'tiger') {
    const captureMoves = moves.filter((m) => m.type === 'capture');
    if (captureMoves.length > 0 && rng() < TIGER_CAPTURE_CHANCE) {
      return pick(captureMoves, rng);
    }
    // Skipped the capture (or there was none): play a random non-capture move.
    // If every legal move is a capture, he has to take one.
    const plainMoves = moves.filter((m) => m.type !== 'capture');
    return pick(plainMoves.length > 0 ? plainMoves : captureMoves, rng);
  }

  // Goat
  if (rng() < GOAT_CAREFUL_CHANCE) {
    const safeMoves = moves.filter((m) => !tigerCanCaptureGoatOn(applyMove(state, m), m.to));
    if (safeMoves.length > 0) return pick(safeMoves, rng);
  }
  return pick(moves, rng);
}

// After a goat moved to `point`, can a tiger capture THAT goat on its next move?
// `stateAfter` is the position after the goat's move, so it is the tigers' turn
// and legalMoves gives the tigers' moves.
function tigerCanCaptureGoatOn(stateAfter, point) {
  return legalMoves(stateAfter).some((m) => m.type === 'capture' && m.over === point);
}
