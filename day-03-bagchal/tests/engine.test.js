// Tests for the rules engine (src/js/engine). Run with:  npm test
//
// Uses only Node's built-in test runner. No dependencies.
//
// Many tests build a small position by hand with makeState() instead of playing
// a whole game. That keeps each test about ONE rule. A hand-built position only
// needs the fields the rule under test reads, so it does not always have exactly
// 4 tigers or add up to 20 goats (this is said in the comments where it matters).

import test from 'node:test';
import assert from 'node:assert/strict';

import { NEIGHBORS, JUMPS, POINTS, toIndex, rowOf, colOf, label } from '../src/js/engine/board.js';
import {
  EMPTY,
  TIGER,
  GOAT,
  TOTAL_GOATS,
  initialState,
  legalMoves,
  applyMove,
  getResult,
  positionKey,
} from '../src/js/engine/rules.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Short name for "the point at this row and column".
const pt = (row, col) => toIndex(row, col);

// Build a state from lists of [row, col] pairs.
function makeState({
  tigers = [],
  goats = [],
  turn = 'tiger',
  phase = 'movement',
  goatsToPlace = 0,
  goatsCaptured = 0,
} = {}) {
  const board = new Array(POINTS).fill(EMPTY);
  for (const [r, c] of tigers) board[pt(r, c)] = TIGER;
  for (const [r, c] of goats) board[pt(r, c)] = GOAT;

  const state = { board, phase, turn, goatsToPlace, goatsCaptured, moveCount: 0, positionCounts: {} };
  // In the movement phase the engine counts every position it reaches, so the
  // starting position of a hand-built state counts as "seen once".
  if (phase === 'movement') state.positionCounts[positionKey(state)] = 1;
  return state;
}

const ofType = (state, type) => legalMoves(state).filter((m) => m.type === type);
const captures = (state) => ofType(state, 'capture');

// Every point of the board as a [row, col] pair.
const ALL_POINTS = Array.from({ length: POINTS }, (_, i) => [rowOf(i), colOf(i)]);

const sortNumbers = (list) => [...list].sort((a, b) => a - b);

// ---------------------------------------------------------------------------
// Board: adjacency
// ---------------------------------------------------------------------------

test('board: has 25 points', () => {
  assert.equal(POINTS, 25);
  assert.equal(NEIGHBORS.length, 25);
});

test('board: 56 lines in total, 40 straight and 16 diagonal', () => {
  let straight = 0;
  let diagonal = 0;
  for (let a = 0; a < POINTS; a++) {
    for (const b of NEIGHBORS[a]) {
      if (b < a) continue; // count each line once (it is listed from both ends)
      const isStraight = rowOf(a) === rowOf(b) || colOf(a) === colOf(b);
      if (isStraight) straight++;
      else diagonal++;
    }
  }
  assert.equal(straight, 40);
  assert.equal(diagonal, 16);
  assert.equal(straight + diagonal, 56);
});

test('board: neighbour counts of key points', () => {
  assert.equal(NEIGHBORS[pt(0, 0)].length, 3, 'corner');
  assert.equal(NEIGHBORS[pt(0, 1)].length, 3, 'edge point next to a corner (odd, no diagonals)');
  assert.equal(NEIGHBORS[pt(0, 2)].length, 5, 'middle of an edge (even, has diagonals)');
  assert.equal(NEIGHBORS[pt(1, 1)].length, 8, 'inner even point');
  assert.equal(NEIGHBORS[pt(2, 2)].length, 8, 'center');
  for (const [r, c] of [[0, 4], [4, 0], [4, 4]]) {
    assert.equal(NEIGHBORS[pt(r, c)].length, 3, 'every corner has 3');
  }
});

test('board: all neighbour counts add up to 112 (56 lines, each seen from both ends)', () => {
  const total = NEIGHBORS.reduce((sum, list) => sum + list.length, 0);
  assert.equal(total, 112);
});

test('board: exact neighbour lists for two example points', () => {
  assert.deepEqual(NEIGHBORS[0], [1, 5, 6]); // top-left corner: right, down, diagonal
  assert.deepEqual(NEIGHBORS[1], [0, 2, 6]); // odd point: only straight lines
});

test('board: connections are two-way', () => {
  for (let a = 0; a < POINTS; a++) {
    for (const b of NEIGHBORS[a]) {
      assert.ok(NEIGHBORS[b].includes(a), `${a} lists ${b} but ${b} does not list ${a}`);
    }
  }
});

test('board: diagonals only exist between even points, odd points have straight lines only', () => {
  for (let a = 0; a < POINTS; a++) {
    for (const b of NEIGHBORS[a]) {
      const isDiagonal = rowOf(a) !== rowOf(b) && colOf(a) !== colOf(b);
      if (!isDiagonal) continue;
      assert.equal((rowOf(a) + colOf(a)) % 2, 0, `diagonal starts at odd point ${a}`);
      assert.equal((rowOf(b) + colOf(b)) % 2, 0, `diagonal ends at odd point ${b}`);
    }
  }
});

test('board: labels run A..E left to right and 1..5 bottom to top', () => {
  assert.equal(label(pt(4, 0)), 'A1'); // bottom-left
  assert.equal(label(pt(0, 4)), 'E5'); // top-right
  assert.equal(label(pt(0, 0)), 'A5');
  assert.equal(label(pt(4, 4)), 'E1');
  assert.equal(label(pt(2, 2)), 'C3');
});

// ---------------------------------------------------------------------------
// Board: jump table
// ---------------------------------------------------------------------------

test('jumps: 80 possible jumps in total (60 straight, 20 diagonal)', () => {
  // Worked out by hand: each row and each column gives 6 straight jumps
  // (3 start points x 2 directions), so 10 lines x 6 = 60.
  // Diagonals: the 2 long diagonals give 6 each, the 4 short diamond sides give 2 each: 12 + 8 = 20.
  const total = JUMPS.reduce((sum, list) => sum + list.length, 0);
  assert.equal(total, 80);
});

test('jumps: every jump goes over a neighbour and lands in a straight line beyond it', () => {
  for (let from = 0; from < POINTS; from++) {
    for (const { over, to } of JUMPS[from]) {
      assert.ok(NEIGHBORS[from].includes(over), 'first step follows a line');
      assert.ok(NEIGHBORS[over].includes(to), 'second step follows a line');
      assert.equal(over - from, to - over, 'both steps go in the same direction');
    }
  }
});

test('jumps: exact lists for a corner and for an odd point', () => {
  const corner = [...JUMPS[pt(0, 0)]].sort((a, b) => a.over - b.over);
  assert.deepEqual(corner, [
    { over: pt(0, 1), to: pt(0, 2) },
    { over: pt(1, 0), to: pt(2, 0) },
    { over: pt(1, 1), to: pt(2, 2) }, // the diagonal jump
  ]);

  const odd = [...JUMPS[pt(0, 1)]].sort((a, b) => a.over - b.over);
  assert.deepEqual(odd, [
    { over: pt(0, 2), to: pt(0, 3) },
    { over: pt(1, 1), to: pt(2, 1) },
  ]); // no diagonal jumps from an odd point
});

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

test('initial state: 4 tigers on the corners, 20 goats in hand, goats to move', () => {
  const s = initialState();
  assert.equal(s.board.length, 25);
  const tigerPoints = s.board.map((v, i) => (v === TIGER ? i : -1)).filter((i) => i >= 0);
  assert.deepEqual(tigerPoints, [pt(0, 0), pt(0, 4), pt(4, 0), pt(4, 4)]);
  assert.equal(s.board.filter((v) => v === GOAT).length, 0);
  assert.equal(s.phase, 'placement');
  assert.equal(s.turn, 'goat');
  assert.equal(s.goatsToPlace, TOTAL_GOATS);
  assert.equal(s.goatsToPlace, 20);
  assert.equal(s.goatsCaptured, 0);
  assert.equal(s.moveCount, 0);
  assert.deepEqual(s.positionCounts, {});
  assert.equal(getResult(s), null);
});

// ---------------------------------------------------------------------------
// Placement phase
// ---------------------------------------------------------------------------

test('placement: goats can place on any of the 21 empty points at the start', () => {
  const moves = legalMoves(initialState());
  assert.equal(moves.length, 21); // 25 points minus 4 tigers
  assert.ok(moves.every((m) => m.type === 'place'));
  const targets = moves.map((m) => m.to);
  for (const corner of [pt(0, 0), pt(0, 4), pt(4, 0), pt(4, 4)]) {
    assert.ok(!targets.includes(corner), 'cannot place on a tiger');
  }
});

test('placement: placing a goat uses one from hand and passes the turn to the tigers', () => {
  const s1 = applyMove(initialState(), { type: 'place', to: pt(2, 2) });
  assert.equal(s1.board[pt(2, 2)], GOAT);
  assert.equal(s1.goatsToPlace, 19);
  assert.equal(s1.turn, 'tiger');
  assert.equal(s1.phase, 'placement');
  assert.equal(s1.moveCount, 1);
});

test('placement: tigers move normally while goats are still being placed', () => {
  const s1 = applyMove(initialState(), { type: 'place', to: pt(2, 2) });
  const moves = legalMoves(s1);
  assert.equal(moves.length, 12); // 4 corner tigers x 3 steps each
  assert.ok(moves.every((m) => m.type === 'move'));
});

test('placement: goats cannot move pieces on the board, only place', () => {
  const s = makeState({ tigers: [[0, 0]], goats: [[2, 2]], turn: 'goat', phase: 'placement', goatsToPlace: 10 });
  assert.ok(legalMoves(s).every((m) => m.type === 'place'));
  assert.throws(() => applyMove(s, { type: 'move', from: pt(2, 2), to: pt(2, 3) }), /Illegal move/);
});

test('placement: cannot place on an occupied point', () => {
  const s = initialState();
  assert.throws(() => applyMove(s, { type: 'place', to: pt(0, 0) }), /not empty/); // tiger there
  const s1 = applyMove(s, { type: 'place', to: pt(2, 2) });
  const s2 = applyMove(s1, { type: 'move', from: pt(0, 0), to: pt(0, 1) });
  assert.throws(() => applyMove(s2, { type: 'place', to: pt(2, 2) }), /not empty/); // goat there
});

test('placement: phase changes to movement exactly when the 20th goat is placed', () => {
  // One goat left in hand: placing it ends the placement phase.
  const lastButOne = makeState({ tigers: [[0, 0]], goats: [[2, 2]], turn: 'goat', phase: 'placement', goatsToPlace: 2 });
  const afterOne = applyMove(lastButOne, { type: 'place', to: pt(4, 2) });
  assert.equal(afterOne.goatsToPlace, 1);
  assert.equal(afterOne.phase, 'placement', 'still placing with 1 goat in hand');

  const afterTigers = applyMove(afterOne, { type: 'move', from: pt(0, 0), to: pt(0, 1) });
  const afterLast = applyMove(afterTigers, { type: 'place', to: pt(3, 3) });
  assert.equal(afterLast.goatsToPlace, 0);
  assert.equal(afterLast.phase, 'movement');
  assert.equal(afterLast.turn, 'tiger');
});

test('placement: a scripted game from the start switches phase after exactly 20 placements', () => {
  // Goats place on a point where they cannot be captured right away (if one exists),
  // tigers prefer plain steps. This just drives the game forward deterministically.
  let state = initialState();
  let placements = 0;

  while (state.phase === 'placement') {
    assert.equal(getResult(state), null, 'game should not end during this scripted placement');
    const moves = legalMoves(state);
    let chosen;
    if (state.turn === 'goat') {
      chosen = moves.find((m) => !captures(applyMove(state, m)).length) || moves[0];
      placements++;
    } else {
      chosen = moves.find((m) => m.type === 'move') || moves[0];
    }
    state = applyMove(state, chosen);
  }

  assert.equal(placements, 20);
  assert.equal(state.goatsToPlace, 0);
  assert.equal(state.phase, 'movement');
  assert.equal(state.turn, 'tiger');
  assert.equal(state.goatsCaptured, 0, 'the scripted goats avoided every capture');
  // The goats are now all on the board: 20 goats, 4 tigers, 1 empty point.
  assert.equal(state.board.filter((v) => v === GOAT).length, 20);
});

// ---------------------------------------------------------------------------
// Tiger steps
// ---------------------------------------------------------------------------

test('tiger steps: center tiger can step to all 8 neighbours', () => {
  const s = makeState({ tigers: [[2, 2]], goats: [[4, 4]] });
  const moves = legalMoves(s);
  assert.equal(moves.length, 8);
  assert.ok(moves.every((m) => m.type === 'move' && m.from === pt(2, 2)));
});

test('tiger steps: corner tiger has 3 steps, odd edge tiger has 3 (no diagonals)', () => {
  assert.equal(legalMoves(makeState({ tigers: [[0, 0]], goats: [[4, 4]] })).length, 3);
  assert.equal(legalMoves(makeState({ tigers: [[0, 1]], goats: [[4, 4]] })).length, 3);
});

test('tiger steps: an odd-point tiger never steps diagonally', () => {
  const s = makeState({ tigers: [[1, 2]], goats: [[4, 4]] }); // (1,2): 1+2 is odd
  const targets = sortNumbers(legalMoves(s).map((m) => m.to));
  assert.deepEqual(targets, sortNumbers([pt(0, 2), pt(2, 2), pt(1, 1), pt(1, 3)]));
});

test('tiger steps: cannot step onto an occupied point', () => {
  const s = makeState({ tigers: [[0, 0], [0, 1]], goats: [[1, 0]] });
  const stepsFromCorner = ofType(s, 'move').filter((m) => m.from === pt(0, 0)).map((m) => m.to);
  assert.deepEqual(stepsFromCorner, [pt(1, 1)]); // (0,1) has a tiger and (1,0) a goat; only (1,1) is free
  // (The tiger could still JUMP over the goat on (1,0). That is a capture, not a step, so it is not counted here.)
});

// ---------------------------------------------------------------------------
// Tiger captures (jumps)
// ---------------------------------------------------------------------------

test('capture: straight jump over a goat onto the empty point behind it', () => {
  const s = makeState({ tigers: [[2, 2]], goats: [[2, 3]] });
  assert.deepEqual(captures(s), [{ type: 'capture', from: pt(2, 2), over: pt(2, 3), to: pt(2, 4) }]);
});

test('capture: diagonal jump from an even point (inner and corner)', () => {
  const inner = makeState({ tigers: [[1, 1]], goats: [[2, 2]] });
  assert.deepEqual(captures(inner), [{ type: 'capture', from: pt(1, 1), over: pt(2, 2), to: pt(3, 3) }]);

  const corner = makeState({ tigers: [[0, 0]], goats: [[1, 1]] });
  assert.deepEqual(captures(corner), [{ type: 'capture', from: pt(0, 0), over: pt(1, 1), to: pt(2, 2) }]);
});

test('capture: is optional, so steps are listed next to the jump', () => {
  const s = makeState({ tigers: [[2, 2]], goats: [[2, 3]] });
  assert.equal(captures(s).length, 1);
  assert.equal(ofType(s, 'move').length, 7); // 8 neighbours, minus the one holding the goat
});

test('capture: removes the goat, moves the tiger, adds 1 to the counter, passes the turn', () => {
  const s = makeState({ tigers: [[2, 2]], goats: [[2, 3], [0, 4]], goatsCaptured: 1 });
  const next = applyMove(s, { type: 'capture', from: pt(2, 2), over: pt(2, 3), to: pt(2, 4) });
  assert.equal(next.board[pt(2, 2)], EMPTY, 'tiger left its point');
  assert.equal(next.board[pt(2, 3)], EMPTY, 'goat is gone');
  assert.equal(next.board[pt(2, 4)], TIGER, 'tiger landed');
  assert.equal(next.goatsCaptured, 2);
  assert.equal(next.turn, 'goat');
  assert.equal(next.board.filter((v) => v === GOAT).length, 1, 'the other goat is untouched');
});

test('capture: only one jump per turn (no multi-jumps)', () => {
  // Tiger at (0,0). Goats at (1,1) and (3,3), with (2,2) and (4,4) empty.
  // After jumping to (2,2), a second jump over (3,3) would be possible, but the turn is over.
  const s = makeState({ tigers: [[0, 0]], goats: [[1, 1], [3, 3]] });
  const next = applyMove(s, { type: 'capture', from: pt(0, 0), over: pt(1, 1), to: pt(2, 2) });
  assert.equal(next.goatsCaptured, 1);
  assert.equal(next.turn, 'goat');
  assert.equal(captures(next).length, 0, 'it is the goats\' turn, so no capture is offered');
});

test('capture blocked: landing point occupied by a goat', () => {
  const s = makeState({ tigers: [[2, 2]], goats: [[2, 3], [2, 4]] });
  assert.equal(captures(s).length, 0);
});

test('capture blocked: landing point occupied by a tiger', () => {
  const s = makeState({ tigers: [[2, 2], [2, 4]], goats: [[2, 3]] });
  assert.equal(captures(s).length, 0);
});

test('capture blocked: landing point would be off the board', () => {
  const s = makeState({ tigers: [[2, 3]], goats: [[2, 4]] }); // goat on the edge
  assert.equal(captures(s).length, 0);
  const corner = makeState({ tigers: [[0, 1]], goats: [[0, 0]] }); // goat in the corner
  assert.equal(captures(corner).length, 0);
});

test('capture blocked: cannot jump over another tiger', () => {
  const s = makeState({ tigers: [[2, 2], [2, 3]], goats: [[4, 4]] });
  assert.equal(captures(s).length, 0);
});

test('capture blocked: cannot jump over an empty point', () => {
  const s = makeState({ tigers: [[2, 2]], goats: [[4, 4]] }); // (2,3) is empty
  assert.equal(captures(s).length, 0);
});

test('capture blocked: no diagonal jumps from an odd point', () => {
  // (0,1) and (1,2) are odd. There is no diagonal line between (0,1) and (1,2),
  // so the "jump" (0,1) -> over (1,2) -> (2,3) is not allowed even though the squares line up.
  const a = makeState({ tigers: [[0, 1]], goats: [[1, 2]] });
  assert.equal(captures(a).length, 0);
  const b = makeState({ tigers: [[1, 2]], goats: [[2, 3]] });
  assert.equal(captures(b).length, 0);
  // And applyMove refuses it too.
  assert.throws(
    () => applyMove(a, { type: 'capture', from: pt(0, 1), over: pt(1, 2), to: pt(2, 3) }),
    /Illegal move/
  );
});

// ---------------------------------------------------------------------------
// Goat steps in the movement phase
// ---------------------------------------------------------------------------

test('goat movement: steps to adjacent empty points only, and never jumps', () => {
  const s = makeState({ tigers: [[0, 0]], goats: [[2, 2], [2, 3]], turn: 'goat' });
  const fromCenter = legalMoves(s).filter((m) => m.from === pt(2, 2));
  assert.ok(fromCenter.every((m) => m.type === 'move'));
  // (2,3) is occupied by another goat, and (2,4) is two steps away: a jump, which goats cannot do.
  assert.deepEqual(
    sortNumbers(fromCenter.map((m) => m.to)),
    sortNumbers([pt(1, 1), pt(1, 2), pt(1, 3), pt(2, 1), pt(3, 1), pt(3, 2), pt(3, 3)])
  );
  assert.equal(legalMoves(s).some((m) => m.type === 'capture' || m.type === 'place'), false);
});

test('goat movement: an odd-point goat has no diagonal steps', () => {
  const s = makeState({ tigers: [[0, 0]], goats: [[2, 3]], turn: 'goat' }); // (2,3): 2+3 is odd
  assert.deepEqual(
    sortNumbers(legalMoves(s).map((m) => m.to)),
    sortNumbers([pt(1, 3), pt(3, 3), pt(2, 2), pt(2, 4)])
  );
});

// ---------------------------------------------------------------------------
// Win: tigers capture 5 goats
// ---------------------------------------------------------------------------

test('result: the game is not over at the start', () => {
  assert.equal(getResult(initialState()), null);
});

test('result: tigers win when the 5th goat is captured', () => {
  const before = makeState({ tigers: [[2, 2]], goats: [[2, 3], [0, 0]], goatsCaptured: 4 });
  assert.equal(getResult(before), null, 'with 4 captured the game goes on');

  const after = applyMove(before, { type: 'capture', from: pt(2, 2), over: pt(2, 3), to: pt(2, 4) });
  assert.equal(after.goatsCaptured, 5);
  assert.deepEqual(getResult(after), { winner: 'tiger', reason: 'captures' });
});

// ---------------------------------------------------------------------------
// Win: goats trap all four tigers
// ---------------------------------------------------------------------------

// The position used by several tests below (movement phase, tigers to move):
//
//     col: 0 1 2 3 4
//   row 0: T G G G T        T = tiger, G = goat, . = empty
//   row 1: G G . G G
//   row 2: G . G . G
//   row 3: G G . G G
//   row 4: T G G G T
//
// Each corner tiger is boxed in: its 3 neighbours are goats, and the 3 points
// behind those goats (where a jump would land) are occupied too. 17 goats are on
// the board (3 captured earlier), 4 points are empty, and none of them is
// reachable by a tiger.
const TRAPPED_TIGERS = [[0, 0], [0, 4], [4, 0], [4, 4]];
const TRAPPING_GOATS = [
  [0, 1], [0, 2], [0, 3],
  [1, 0], [1, 1], [1, 3], [1, 4],
  [2, 0], [2, 2], [2, 4],
  [3, 0], [3, 1], [3, 3], [3, 4],
  [4, 1], [4, 2], [4, 3],
];

test('result: goats win when no tiger can step or jump (checked on the tigers\' turn)', () => {
  const s = makeState({ tigers: TRAPPED_TIGERS, goats: TRAPPING_GOATS, goatsCaptured: 3 });
  assert.equal(TRAPPING_GOATS.length, 17);
  assert.equal(legalMoves(s).length, 0);
  assert.deepEqual(getResult(s), { winner: 'goat', reason: 'trapped' });
});

test('result: a tiger with every neighbour full is NOT trapped if it can still jump', () => {
  // Same position, but the goat on the center point is missing. The corner tigers can
  // now jump diagonally over their inner goats and land on the center.
  const withoutCenter = TRAPPING_GOATS.filter(([r, c]) => !(r === 2 && c === 2));
  const s = makeState({ tigers: TRAPPED_TIGERS, goats: withoutCenter, goatsCaptured: 3 });
  assert.ok(captures(s).length > 0);
  assert.equal(getResult(s), null);
});

test('result: one free neighbour is enough to keep the tigers alive', () => {
  const withoutInner = TRAPPING_GOATS.filter(([r, c]) => !(r === 1 && c === 1));
  const s = makeState({ tigers: TRAPPED_TIGERS, goats: withoutInner, goatsCaptured: 3 });
  assert.equal(getResult(s), null);
});

test('result: the trapped check only applies on the tigers\' turn', () => {
  const s = makeState({ tigers: TRAPPED_TIGERS, goats: TRAPPING_GOATS, goatsCaptured: 3, turn: 'goat' });
  assert.equal(getResult(s), null); // the goats can still move, so the game goes on
});

test('result: a goat move that closes the last gap ends the game for the goats', () => {
  // Same trap, but the goat meant for (3,3) is waiting on (3,2). Moving it to (3,3) closes the box.
  const goats = TRAPPING_GOATS.filter(([r, c]) => !(r === 3 && c === 3)).concat([[3, 2]]);
  const before = makeState({ tigers: TRAPPED_TIGERS, goats, goatsCaptured: 3, turn: 'goat' });
  assert.equal(getResult(before), null);

  const after = applyMove(before, { type: 'move', from: pt(3, 2), to: pt(3, 3) });
  assert.deepEqual(getResult(after), { winner: 'goat', reason: 'trapped' });
});

// ---------------------------------------------------------------------------
// Win: blockade (goats cannot move)
// ---------------------------------------------------------------------------

test('result: tigers win by blockade when the goats have no move in the movement phase', () => {
  // 20 goats and 4 tigers fill the board, leaving ONE empty point: the corner (0,0).
  // Its neighbours (0,1), (1,0), (1,1) are all tigers, so no goat touches the empty point.
  const tigers = [[0, 1], [1, 0], [1, 1], [4, 4]];
  const goats = ALL_POINTS.filter(
    ([r, c]) => !(r === 0 && c === 0) && !tigers.some(([tr, tc]) => tr === r && tc === c)
  );
  assert.equal(goats.length, 20);

  const s = makeState({ tigers, goats, turn: 'goat' });
  assert.equal(legalMoves(s).length, 0);
  assert.deepEqual(getResult(s), { winner: 'tiger', reason: 'blockade' });
});

test('result: no blockade if a goat can reach the empty point', () => {
  // Same idea, but the tigers are elsewhere, so goat (1,1) can step into the empty corner (0,0).
  const tigers = [[0, 1], [1, 0], [4, 0], [4, 4]];
  const goats = ALL_POINTS.filter(
    ([r, c]) => !(r === 0 && c === 0) && !tigers.some(([tr, tc]) => tr === r && tc === c)
  );
  const s = makeState({ tigers, goats, turn: 'goat' });
  assert.ok(legalMoves(s).length > 0);
  assert.equal(getResult(s), null);
});

// ---------------------------------------------------------------------------
// Draw: the same position three times
// ---------------------------------------------------------------------------

test('draw: the same position three times in the movement phase is a draw', () => {
  // A harmless back-and-forth: the tiger steps out and back, the goat steps out and back.
  // After 4 moves the position is the same as at the start.
  const s0 = makeState({ tigers: [[0, 0]], goats: [[4, 4]], turn: 'tiger' });
  const cycle = [
    { type: 'move', from: pt(0, 0), to: pt(0, 1) }, // tiger out
    { type: 'move', from: pt(4, 4), to: pt(4, 3) }, // goat out
    { type: 'move', from: pt(0, 1), to: pt(0, 0) }, // tiger back
    { type: 'move', from: pt(4, 3), to: pt(4, 4) }, // goat back -> same as s0
  ];

  let state = s0;
  for (const move of cycle) state = applyMove(state, move);
  assert.equal(positionKey(state), positionKey(s0));
  assert.equal(state.positionCounts[positionKey(s0)], 2, 'seen twice so far');
  assert.equal(getResult(state), null, 'twice is not enough');

  for (const move of cycle) {
    assert.equal(getResult(state), null);
    state = applyMove(state, move);
  }
  assert.equal(state.positionCounts[positionKey(s0)], 3);
  assert.deepEqual(getResult(state), { winner: 'draw', reason: 'repetition' });
});

test('draw: the same board with a different side to move is a different position', () => {
  const tigerToMove = makeState({ tigers: [[0, 0]], goats: [[4, 4]], turn: 'tiger' });
  const goatToMove = makeState({ tigers: [[0, 0]], goats: [[4, 4]], turn: 'goat' });
  assert.notEqual(positionKey(tigerToMove), positionKey(goatToMove));
});

test('draw: positions are not counted during the placement phase', () => {
  const s1 = applyMove(initialState(), { type: 'place', to: pt(2, 2) });
  assert.deepEqual(s1.positionCounts, {});
});

test('draw: the first movement-phase position counts once, when the 20th goat lands', () => {
  const s = makeState({ tigers: [[0, 0]], goats: [[2, 2]], turn: 'goat', phase: 'placement', goatsToPlace: 1 });
  const next = applyMove(s, { type: 'place', to: pt(4, 4) });
  assert.equal(next.phase, 'movement');
  assert.deepEqual(next.positionCounts, { [positionKey(next)]: 1 });
});

test('draw: a win is reported instead of a draw (wins are checked first)', () => {
  // The tigers are trapped AND this position has been seen 3 times: the goats' win comes first.
  const s = makeState({ tigers: TRAPPED_TIGERS, goats: TRAPPING_GOATS, goatsCaptured: 3 });
  s.positionCounts[positionKey(s)] = 3;
  assert.deepEqual(getResult(s), { winner: 'goat', reason: 'trapped' });
});

// ---------------------------------------------------------------------------
// applyMove: does not change its input
// ---------------------------------------------------------------------------

test('applyMove: never changes the state it was given (place, move and capture)', () => {
  const cases = [
    [initialState(), { type: 'place', to: pt(2, 2) }],
    [makeState({ tigers: [[0, 0]], goats: [[4, 4]], turn: 'tiger' }), { type: 'move', from: pt(0, 0), to: pt(0, 1) }],
    [makeState({ tigers: [[2, 2]], goats: [[2, 3]] }), { type: 'capture', from: pt(2, 2), over: pt(2, 3), to: pt(2, 4) }],
    // a movement-phase case, so positionCounts gets a new entry
    [makeState({ tigers: [[0, 0]], goats: [[4, 4]], turn: 'goat' }), { type: 'move', from: pt(4, 4), to: pt(4, 3) }],
  ];

  for (const [state, move] of cases) {
    const snapshot = structuredClone(state); // a deep copy to compare against afterwards
    const next = applyMove(state, move);

    assert.deepEqual(state, snapshot, `${move.type} changed its input`);
    assert.notEqual(next, state);
    assert.notEqual(next.board, state.board, 'the board must be a new array');
    assert.notDeepEqual(next.board, state.board);
  }
});

test('applyMove: undo works by simply keeping the old state', () => {
  const start = initialState();
  const after = applyMove(start, { type: 'place', to: pt(2, 2) });
  assert.equal(start.board[pt(2, 2)], EMPTY); // the old state is still the old position
  assert.equal(start.goatsToPlace, 20);
  assert.equal(after.goatsToPlace, 19);
});

// ---------------------------------------------------------------------------
// applyMove: refuses illegal moves instead of corrupting the game
// ---------------------------------------------------------------------------

test('applyMove: throws on illegal moves', () => {
  const placing = initialState();
  const moving = makeState({ tigers: [[2, 2]], goats: [[0, 0], [4, 4]] });

  assert.throws(() => applyMove(placing, null), /Illegal move/);
  assert.throws(() => applyMove(placing, { type: 'jump' }), /unknown move type/);
  assert.throws(() => applyMove(placing, { type: 'place', to: 99 }), /Illegal move/);

  // wrong side: a goat cannot move a tiger, and a tiger turn cannot place a goat
  assert.throws(() => applyMove(moving, { type: 'place', to: pt(1, 1) }), /Illegal move/);
  const goatsTurn = makeState({ tigers: [[2, 2]], goats: [[0, 0]], turn: 'goat' });
  assert.throws(() => applyMove(goatsTurn, { type: 'move', from: pt(2, 2), to: pt(2, 3) }), /Illegal move/);

  // not adjacent
  assert.throws(() => applyMove(moving, { type: 'move', from: pt(2, 2), to: pt(2, 4) }), /not next to/);
  // capture with no goat to jump over
  assert.throws(
    () => applyMove(moving, { type: 'capture', from: pt(2, 2), over: pt(2, 3), to: pt(2, 4) }),
    /no goat/
  );
});
