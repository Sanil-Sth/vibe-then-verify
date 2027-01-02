// scoring.js: how many points a finished game earns, and how a game becomes a history record.
//
// Every number is a constant here, and the History screen shows them, so the rule is
// visible to the player. They are first guesses and can be changed by play-testing.
//
//   Win against Raju:   100 points        Win against Baje:   250 points
//   Bonus as goats:     10 x (5 - goats lost)        (10 to 50)
//   Bonus as tigers:    max(0, 50 - tiger moves played)
//   Loss, draw, resign: 0 points
//   Assisted game (a Hint or an Undo was used): 0 points, whatever the result
//   Pass and play:      0 points (still recorded in the history)

import { CAPTURES_TO_WIN } from '../engine/rules.js';

export const BASE_POINTS = { raju: 100, rachel: 140, madan: 180, ganesh: 215, baje: 250 };
export const GOAT_BONUS_PER_GOAT = 10; // for each goat NOT lost, out of 5
export const TIGER_BONUS_START = 50; // minus one for each tiger move the player used

// The points for one finished game.
//   mode:        "raju", "baje" or "local"
//   playerSide:  the side the person played (not used in pass and play)
//   result:      "win", "loss" or "draw", from the player's point of view
//   assisted:    true if a Hint or an Undo was used
//   goatsLost:   goats captured during the game
//   tigerMoves:  moves made by the tiger side (in a game against the computer, by the player)
export function calculatePoints({ mode, playerSide, result, assisted, goatsLost, tigerMoves }) {
  if (mode === 'local') return 0;
  if (assisted) return 0;
  if (result !== 'win') return 0;

  const base = BASE_POINTS[mode] ?? 0;
  const bonus =
    playerSide === 'goat'
      ? GOAT_BONUS_PER_GOAT * Math.max(0, CAPTURES_TO_WIN - goatsLost)
      : Math.max(0, TIGER_BONUS_START - tigerMoves);
  return base + bonus;
}

// Why there are no points, in the order the Result screen checks them.
// Returns "assisted", "local", "not-a-win", or null when points were earned.
export function noPointsReason({ mode, result, assisted }) {
  if (mode === 'local') return 'local';
  if (assisted) return 'assisted';
  if (result !== 'win') return 'not-a-win';
  return null;
}

// Builds the record that is saved in the history from a finished session.
//   session: the game session (see session.js), already finished
//   now:     a Date, so tests can pass a fixed one
export function buildRecord(session, now = new Date()) {
  const { mode, playerSide, result, assisted, log } = session;
  const state = session.state;
  const winner = result.winner; // "tiger", "goat" or "draw"

  // In pass and play both players are people, so "win or loss" has no meaning.
  // The record says which SIDE won (null for a draw) and always has result "win" or "draw".
  let recordSide = playerSide;
  let recordResult;
  if (mode === 'local') {
    recordSide = winner === 'draw' ? null : winner;
    recordResult = winner === 'draw' ? 'draw' : 'win';
  } else {
    recordResult = winner === 'draw' ? 'draw' : winner === playerSide ? 'win' : 'loss';
  }

  const tigerMoves = log.filter((entry) => entry.side === 'tiger').length;
  const points = calculatePoints({
    mode,
    playerSide,
    result: recordResult,
    assisted,
    goatsLost: state.goatsCaptured,
    tigerMoves,
  });

  return {
    id: `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    playedAt: now.toISOString(),
    mode,
    playerSide: recordSide,
    result: recordResult,
    reason: result.reason,
    points,
    assisted,
    moves: log.length,
    goatsLost: state.goatsCaptured,
    durationSec: Math.max(0, Math.round(session.elapsedMs / 1000)),
  };
}

// Totals shown at the top of the History screen. Pass-and-play games are not counted
// as wins (nobody won against the computer), but their (zero) points add up like any other.
export function totals(history) {
  let points = 0;
  let wins = 0;
  for (const record of history) {
    points += record.points;
    if (record.mode !== 'local' && record.result === 'win') wins += 1;
  }
  return { points, wins, games: history.length };
}
