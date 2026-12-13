// session.js: one game in progress.
//
// The session is the only place that connects the engine (the rules), the AI and the
// screen. It keeps track of:
//   - the current game state
//   - the moves played so far (for the move list, and later for Undo and history)
//   - whether the computer is "thinking" (during which the player cannot move)
//   - how the game ended
//
// The screen never changes the game itself. It asks the session ("can I move here?")
// and tells it what the player did ("I play this move"). The session checks every move
// against the engine's legalMoves, so a bug in the screen cannot break the rules.
//
// It also handles Undo, Hint and Resign. Using Undo or Hint marks the game as "assisted",
// which means it earns no points (see scoring.js).

import { initialState, legalMoves, applyMove, getResult } from '../engine/rules.js';
import { chooseMove as rajuMove } from '../ai/raju.js';
import { chooseMove as bajeMove, HINT_DEPTH } from '../ai/baje.js';

// The computer waits at least this long before moving, so its replies never feel instant.
export const THINK_MS = { raju: 500, baje: 900 };

const other = (side) => (side === 'tiger' ? 'goat' : 'tiger');
const sameMove = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// mode:       "raju", "baje" or "local" (pass and play: two people, one screen)
// playerSide: "tiger" or "goat". In pass and play this is the side of Player 1.
// onChange:   called after every change, so the screen can redraw
// options:    { thinkMs } to change the thinking time (tests use 0), { rng } for Raju
export function createSession({ mode, playerSide, onChange, options = {} }) {
  const aiSide = mode === 'local' ? null : other(playerSide);
  const thinkMs = options.thinkMs ?? THINK_MS[mode] ?? 0;

  let state = initialState();
  let result = null;
  let thinking = false;
  let timer = null;
  let destroyed = false;
  const history = []; // every earlier state, newest last (this is what Undo goes back to)
  const log = []; // every move played: { side, move }
  let assisted = false; // true once Undo or Hint has been used
  const startedAt = (options.now ?? Date.now)();
  let endedAt = null; // when the game finished, so the length does not keep growing

  function notify() {
    if (!destroyed) onChange(session);
  }

  // Apply a move (from the player or from the AI) and update everything.
  function commit(move) {
    log.push({ side: state.turn, move });
    history.push(state);
    state = applyMove(state, move);
    result = getResult(state);
    if (result && endedAt === null) endedAt = (options.now ?? Date.now)();
    thinking = false;
    notify();
    askAiIfItsTurn();
  }

  function askAiIfItsTurn() {
    if (destroyed || result || mode === 'local' || state.turn !== aiSide) return;

    thinking = true;
    notify();
    timer = setTimeout(() => {
      timer = null;
      if (destroyed) return;
      const choose = mode === 'baje' ? bajeMove : rajuMove;
      commit(choose(state, { rng: options.rng }));
    }, thinkMs);
  }

  const session = {
    mode,
    playerSide,
    aiSide,

    get state() {
      return state;
    },
    get result() {
      return result;
    },
    get thinking() {
      return thinking;
    },
    get log() {
      return log;
    },
    get assisted() {
      return assisted;
    },
    // How long the game has lasted, in milliseconds.
    get elapsedMs() {
      return (endedAt ?? (options.now ?? Date.now)()) - startedAt;
    },
    get lastMove() {
      return log.length > 0 ? log[log.length - 1].move : null;
    },

    // True when a person is allowed to move right now.
    isHumanTurn() {
      if (result || thinking) return false;
      return mode === 'local' || state.turn === playerSide;
    },

    // The legal moves that start from one point (steps and captures).
    movesFrom(point) {
      return legalMoves(state).filter((m) => m.from === point);
    },

    // Play a move for the person whose turn it is. Returns false (and changes nothing)
    // if it is not their turn or the move is not legal.
    play(move) {
      if (!session.isHumanTurn()) return false;
      if (!legalMoves(state).some((m) => sameMove(m, move))) return false;
      commit(move);
      return true;
    },

    // The position as it was before move number `index` (0 = before the first move).
    // `positionBefore(log.length)` is the current position. Used to judge a move afterwards.
    positionBefore(index) {
      return index < history.length ? history[index] : state;
    },

    // ---- Undo ----

    // The number of entries in `log` to keep if the player undoes now, or null if Undo is
    // not possible. Against the computer: back to the player's turn before their latest move
    // (this removes the computer's reply too). In pass and play: take back one move.
    undoTarget() {
      if (result || log.length === 0) return null;
      if (mode === 'local') return log.length - 1;
      for (let i = log.length - 1; i >= 0; i--) {
        if (log[i].side === playerSide) return i;
      }
      return null; // the player has not moved yet (for example the computer opened as goats)
    },

    canUndo() {
      return session.undoTarget() !== null;
    },

    // Takes moves back and marks the game assisted. Also works while the computer is thinking
    // (the thinking is cancelled). Returns false if there is nothing to undo.
    undo() {
      const keep = session.undoTarget();
      if (keep === null) return false;
      if (timer) clearTimeout(timer);
      timer = null;
      thinking = false;
      state = history[keep]; // the state from before the move that is being taken back
      history.length = keep;
      log.length = keep;
      assisted = true;
      notify();
      askAiIfItsTurn(); // only does something if the computer is the one to move now
      return true;
    },

    // ---- Hint ----

    // The move Baje would choose for the side to move, searched a little shallower than
    // Baje's own play. Marks the game assisted. Returns the move, or null if none is allowed.
    hint() {
      if (!session.isHumanTurn()) return null;
      assisted = true;
      const move = bajeMove(state, { depth: HINT_DEPTH });
      notify();
      return move;
    },

    // ---- Resign ----

    // The side to move (in pass and play) or the player (against the computer) gives up.
    resign() {
      if (result || thinking) return false;
      const loser = mode === 'local' ? state.turn : playerSide;
      result = { winner: other(loser), reason: 'resigned' };
      endedAt = (options.now ?? Date.now)();
      if (timer) clearTimeout(timer);
      timer = null;
      notify();
      return true;
    },

    // Call once, after the screen is ready. If the computer moves first
    // (the player chose tigers), this is what makes it start.
    start() {
      askAiIfItsTurn();
    },

    // Stop everything (used when leaving the screen).
    destroy() {
      destroyed = true;
      if (timer) clearTimeout(timer);
    },
  };

  return session;
}
