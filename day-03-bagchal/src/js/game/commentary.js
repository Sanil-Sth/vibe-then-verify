// commentary.js: decides WHEN a character speaks, and WHICH line.
//
// No screen code and no text in here, only game events and line keys, so it can be tested.
// The words themselves are in en.js and ne.js under keys like "speech.baje.start.1".
//
// Events a character can react to:
//   start            the game begins
//   thinking         the character is about to move (only now and then, see THINKING_EVERY)
//   charCaptures     the character just captured a goat (only tigers capture)
//   playerCaptures   the player just captured a goat
//   playerStrong     the player made a strong move that was not a capture (see isStrongMove)
//   charWins         the character won (a resignation by the player counts)
//   charLoses        the character lost
// A draw gets no line.

import { evaluate } from '../ai/evaluate.js';

// A player's move is "strong" if it moves the position's score at least this far in the
// player's favour. The score is the one Baje uses (see evaluate.js): for example a move that
// leaves two goats open to capture, or traps a tiger, moves it by about this much.
// A FIRST GUESS: tests/commentary.test.js checks how often it fires.
export const STRONG_MOVE_SWING = 40;

// The "thinking" line is spoken on every Nth move of the character, not on all of them.
export const THINKING_EVERY = 5;

// Was this move by the player a strong one?  `before` and `after` are engine states.
export function isStrongMove(before, after, playerSide) {
  const swing = evaluate(after) - evaluate(before); // positive = better for the tigers
  return playerSide === 'tiger' ? swing >= STRONG_MOVE_SWING : -swing >= STRONG_MOVE_SWING;
}

// The events that follow one move.
//   entry:   { side, move } as in the session's log
//   before / after: the engine state before and after the move
//   playerSide:     the side the person plays
export function eventsAfterMove(entry, before, after, playerSide) {
  const byPlayer = entry.side === playerSide;
  if (entry.move.type === 'capture') return [byPlayer ? 'playerCaptures' : 'charCaptures'];
  if (byPlayer && isStrongMove(before, after, playerSide)) return ['playerStrong'];
  return [];
}

// The event for the end of a game, or null if there is none (a draw).
export function eventAtEnd(result, playerSide) {
  if (result.winner === 'draw') return null;
  return result.winner === playerSide ? 'charLoses' : 'charWins';
}

// Picks lines. `linesFor(character, event)` must return the list of line keys for that pair.
// Rules: a random line among those for the event, never the same line as the one spoken just
// before (by this character). If the only line available would repeat, it stays silent.
export function createSpeaker(linesFor, random = Math.random) {
  const lastSpoken = {}; // character -> the key of the line they said last
  let characterMoves = 0;

  return {
    // Returns a line key, or null for "say nothing".
    pick(character, event) {
      if (event === 'thinking') {
        characterMoves += 1;
        if (characterMoves % THINKING_EVERY !== 0) return null;
      }
      const options = linesFor(character, event).filter((key) => key !== lastSpoken[character]);
      if (options.length === 0) return null;
      const key = options[Math.floor(random() * options.length)];
      lastSpoken[character] = key;
      return key;
    },
  };
}
