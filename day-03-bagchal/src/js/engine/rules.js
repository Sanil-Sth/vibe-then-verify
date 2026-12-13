// rules.js: the rules of Bagchal.
//
// This file has NO drawing code, no timers and no randomness. It only answers:
//   - what does a fresh game look like?          initialState()
//   - what moves can the side to move make?      legalMoves(state)
//   - what does the game look like after a move? applyMove(state, move)
//   - is the game over, and who won?             getResult(state)
//
// A game STATE is a plain object. It is never changed in place: applyMove builds
// and returns a NEW state and leaves the old one alone. That is what makes Undo
// easy (keep the old states in a list) and the AI search simple (try a move,
// look at the new state, throw it away).
//
// state = {
//   board:          array of 25 numbers: 0 empty, 1 tiger, 2 goat
//   phase:          "placement" (goats are still being dropped) or "movement"
//   turn:           "goat" or "tiger": who moves next
//   goatsToPlace:   goats still in hand (starts at 20)
//   goatsCaptured:  goats eaten so far
//   moveCount:      how many moves (by both sides) have been played
//   positionCounts: how many times each position has occurred, used for the
//                   draw-by-repetition rule (see positionKey)
// }
//
// A MOVE is one of three plain objects:
//   { type: "place",   to }                  goat dropped from hand onto an empty point
//   { type: "move",    from, to }            a piece steps to an adjacent empty point
//   { type: "capture", from, over, to }      a tiger jumps over a goat

import { NEIGHBORS, JUMPS, POINTS, toIndex } from './board.js';

export const EMPTY = 0;
export const TIGER = 1;
export const GOAT = 2;

export const TOTAL_GOATS = 20;
export const CAPTURES_TO_WIN = 5; // tigers win when this many goats are captured
export const REPETITION_LIMIT = 3; // same position this many times = draw

// The four tigers start on the four corners.
const TIGER_START = [toIndex(0, 0), toIndex(0, 4), toIndex(4, 0), toIndex(4, 4)];

export function initialState() {
  const board = new Array(POINTS).fill(EMPTY);
  for (const point of TIGER_START) board[point] = TIGER;

  return {
    board,
    phase: 'placement',
    turn: 'goat', // goats always move first
    goatsToPlace: TOTAL_GOATS,
    goatsCaptured: 0,
    moveCount: 0,
    positionCounts: {},
  };
}

// ---------------------------------------------------------------------------
// Positions and repetition
// ---------------------------------------------------------------------------

// A short text that identifies a position: the phase, whose turn it is, and the
// board. Two states with the same key are "the same position" for the
// repetition rule. Example: "movement|tiger|1000200..."
export function positionKey(state) {
  return `${state.phase}|${state.turn}|${state.board.join('')}`;
}

// ---------------------------------------------------------------------------
// Move generation
// ---------------------------------------------------------------------------

// All moves for the tigers (used when it is the tigers' turn).
// A tiger can: step to an adjacent empty point, OR jump over an adjacent goat
// to the empty point right behind it. Both are listed; the player chooses
// (captures are optional).
function tigerMoves(state) {
  const { board } = state;
  const moves = [];

  for (let from = 0; from < POINTS; from++) {
    if (board[from] !== TIGER) continue;

    // Steps
    for (const to of NEIGHBORS[from]) {
      if (board[to] === EMPTY) moves.push({ type: 'move', from, to });
    }

    // Jumps. JUMPS[from] only says where a jump COULD go (the shape of the board).
    // Here we check the actual rules: there must be a GOAT to jump over
    // (not a tiger, not empty air) and the landing point must be empty.
    for (const { over, to } of JUMPS[from]) {
      if (board[over] === GOAT && board[to] === EMPTY) {
        moves.push({ type: 'capture', from, over, to });
      }
    }
  }
  return moves;
}

// All moves for the goats.
//   placement phase: drop a goat on ANY empty point
//   movement phase:  move one goat to an ADJACENT empty point (goats never jump)
function goatMoves(state) {
  const { board } = state;
  const moves = [];

  if (state.phase === 'placement') {
    for (let to = 0; to < POINTS; to++) {
      if (board[to] === EMPTY) moves.push({ type: 'place', to });
    }
    return moves;
  }

  for (let from = 0; from < POINTS; from++) {
    if (board[from] !== GOAT) continue;
    for (const to of NEIGHBORS[from]) {
      if (board[to] === EMPTY) moves.push({ type: 'move', from, to });
    }
  }
  return moves;
}

// The legal moves for whoever's turn it is.
// Note: this does not check whether the game is already over. Call getResult
// first, and only ask for moves while it returns null.
export function legalMoves(state) {
  return state.turn === 'goat' ? goatMoves(state) : tigerMoves(state);
}

// ---------------------------------------------------------------------------
// Applying a move
// ---------------------------------------------------------------------------

function isPoint(value) {
  return Number.isInteger(value) && value >= 0 && value < POINTS;
}

// Returns a message describing why the move is illegal, or null if it is fine.
// These checks are cheap, and they stop a bug elsewhere (UI or AI) from silently
// corrupting the game: applyMove throws instead of applying a bad move.
function problemWith(state, move) {
  const { board } = state;
  if (!move || typeof move !== 'object') return 'move is not an object';

  if (move.type === 'place') {
    if (state.turn !== 'goat') return 'only goats can place';
    if (state.phase !== 'placement') return 'placement phase is over';
    if (!isPoint(move.to)) return 'bad target point';
    if (board[move.to] !== EMPTY) return 'target point is not empty';
    return null;
  }

  if (move.type === 'move') {
    if (!isPoint(move.from) || !isPoint(move.to)) return 'bad point';
    const piece = state.turn === 'goat' ? GOAT : TIGER;
    if (state.turn === 'goat' && state.phase !== 'movement') {
      return 'goats must place, not move, during the placement phase';
    }
    if (board[move.from] !== piece) return 'no piece of the side to move on that point';
    if (board[move.to] !== EMPTY) return 'target point is not empty';
    if (!NEIGHBORS[move.from].includes(move.to)) return 'target is not next to the piece';
    return null;
  }

  if (move.type === 'capture') {
    if (state.turn !== 'tiger') return 'only tigers can capture';
    if (!isPoint(move.from) || !isPoint(move.over) || !isPoint(move.to)) return 'bad point';
    if (board[move.from] !== TIGER) return 'no tiger on the starting point';
    if (board[move.over] !== GOAT) return 'there is no goat to jump over';
    if (board[move.to] !== EMPTY) return 'landing point is not empty';
    const onALine = JUMPS[move.from].some((j) => j.over === move.over && j.to === move.to);
    if (!onALine) return 'that jump does not follow a line of the board';
    return null;
  }

  return `unknown move type: ${move.type}`;
}

// Play one move and return the NEW state. The state passed in is never changed.
export function applyMove(state, move) {
  const problem = problemWith(state, move);
  if (problem) throw new Error(`Illegal move: ${problem}`);

  const board = state.board.slice(); // copy, so the old state stays untouched
  let { goatsToPlace, goatsCaptured } = state;

  if (move.type === 'place') {
    board[move.to] = GOAT;
    goatsToPlace -= 1;
  } else if (move.type === 'move') {
    board[move.to] = board[move.from];
    board[move.from] = EMPTY;
  } else {
    // capture: the tiger lands on `to`, and the goat it jumped over is removed
    board[move.to] = TIGER;
    board[move.from] = EMPTY;
    board[move.over] = EMPTY;
    goatsCaptured += 1;
  }

  const next = {
    board,
    // The moment the 20th goat is dropped, the game moves on to the movement phase.
    phase: goatsToPlace === 0 ? 'movement' : 'placement',
    turn: state.turn === 'goat' ? 'tiger' : 'goat',
    goatsToPlace,
    goatsCaptured,
    moveCount: state.moveCount + 1,
    positionCounts: state.positionCounts,
  };

  // Repetition is only tracked in the movement phase. (During placement the
  // board always changes, so a position can never repeat.) We copy the counts
  // object instead of editing it, to keep the old state untouched.
  if (next.phase === 'movement') {
    const key = positionKey(next);
    next.positionCounts = { ...state.positionCounts, [key]: (state.positionCounts[key] || 0) + 1 };
  }

  return next;
}

// ---------------------------------------------------------------------------
// Win detection
// ---------------------------------------------------------------------------

// Returns null while the game is still going, otherwise
//   { winner: "tiger" | "goat" | "draw", reason: "captures" | "trapped" | "blockade" | "repetition" }
//
// The checks run in this order, and the first one that applies wins:
//   1. captures:   5 or more goats captured                   -> tigers win
//   2. trapped:    it is the tigers' turn and NO tiger can
//                  step or jump                               -> goats win
//   3. blockade:   it is the goats' turn in the movement
//                  phase and NO goat can step                 -> tigers win
//                  (a choice made in the spec, not a universal rule)
//   4. repetition: this exact position has now happened 3
//                  times in the movement phase                -> draw
//
// Wins are checked before the draw, so a move that ends the game by a win is never
// turned into a draw.
//
// "Resign" is not here: it is not a position on the board. The game session
// handles it by recording a loss for the player who resigned.
export function getResult(state) {
  if (state.goatsCaptured >= CAPTURES_TO_WIN) {
    return { winner: 'tiger', reason: 'captures' };
  }

  // These two checks are done "at the start of a turn": a side that cannot move
  // when its turn comes up loses.
  if (state.turn === 'tiger' && tigerMoves(state).length === 0) {
    return { winner: 'goat', reason: 'trapped' };
  }
  if (state.turn === 'goat' && state.phase === 'movement' && goatMoves(state).length === 0) {
    return { winner: 'tiger', reason: 'blockade' };
  }

  if (state.phase === 'movement' && state.positionCounts[positionKey(state)] >= REPETITION_LIMIT) {
    return { winner: 'draw', reason: 'repetition' };
  }

  return null;
}
