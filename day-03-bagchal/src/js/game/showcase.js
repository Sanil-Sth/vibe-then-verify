// showcase.js: the position drawn on the Welcome and Home screens.
//
// It is the real opening of a game: four tigers in the corners and the goats' first move,
// a goat on the middle point. It is built with the engine, so it can never be a position
// that could not happen. It is only a picture; nothing on it can be played.

import { initialState, applyMove } from '../engine/rules.js';
import { toIndex } from '../engine/board.js';

export const SHOWCASE_GOAT_POINT = toIndex(2, 2); // the middle of the board

export function showcaseBoard() {
  return applyMove(initialState(), { type: 'place', to: SHOWCASE_GOAT_POINT }).board;
}
