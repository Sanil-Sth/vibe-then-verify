// The board shown on Welcome and Home must be a real opening position:
// four tigers in the corners, one goat in the middle, nothing else.

import test from 'node:test';
import assert from 'node:assert/strict';

import { showcaseBoard, SHOWCASE_GOAT_POINT } from '../src/js/game/showcase.js';
import { EMPTY, TIGER, GOAT } from '../src/js/engine/rules.js';
import { toIndex } from '../src/js/engine/board.js';

test('showcase board has 4 tigers in the corners and 1 goat in the centre', () => {
  const board = showcaseBoard();
  const corners = [toIndex(0, 0), toIndex(0, 4), toIndex(4, 0), toIndex(4, 4)];
  assert.equal(board.length, 25);
  assert.equal(board.filter((p) => p === TIGER).length, 4);
  assert.equal(board.filter((p) => p === GOAT).length, 1);
  for (const c of corners) assert.equal(board[c], TIGER);
  assert.equal(board[SHOWCASE_GOAT_POINT], GOAT);
  assert.equal(SHOWCASE_GOAT_POINT, 12);
  assert.equal(board.filter((p) => p === EMPTY).length, 20);
});
