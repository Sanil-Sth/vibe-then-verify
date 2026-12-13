// Tests for the two AI opponents (src/js/ai). Run with:  npm test
//
// Raju gets a SEEDED random number function, so every run plays exactly the same games.
// Baje uses no randomness at all.

import test from 'node:test';
import assert from 'node:assert/strict';

import { POINTS, toIndex } from '../src/js/engine/board.js';
import {
  EMPTY,
  TIGER,
  GOAT,
  initialState,
  legalMoves,
  applyMove,
  getResult,
  positionKey,
} from '../src/js/engine/rules.js';
import * as raju from '../src/js/ai/raju.js';
import * as baje from '../src/js/ai/baje.js';
import { evaluate, terminalScore, WIN_SCORE } from '../src/js/ai/evaluate.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const pt = (row, col) => toIndex(row, col);

// A small, well-known seeded random number generator ("mulberry32").
// Same seed in, same sequence of numbers out. Returns numbers in [0, 1) like Math.random.
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Build a position from lists of [row, col] pairs (same helper as in engine.test.js).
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
  if (phase === 'movement') state.positionCounts[positionKey(state)] = 1;
  return state;
}

const sameMove = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isLegal = (state, move) => legalMoves(state).some((m) => sameMove(m, move));

// Play a whole game between two functions (state -> move). Returns { result, plies, state }.
// A game that has not ended after `maxPlies` moves is reported as a draw with reason "cap",
// so a test can never run forever.
function playGame(tigerPlayer, goatPlayer, maxPlies = 400) {
  let state = initialState();
  while (state.moveCount < maxPlies) {
    const result = getResult(state);
    if (result) return { result, plies: state.moveCount, state };
    const player = state.turn === 'tiger' ? tigerPlayer : goatPlayer;
    state = applyMove(state, player(state));
  }
  return { result: { winner: 'draw', reason: 'cap' }, plies: state.moveCount, state };
}

// Play `plies` moves with the given players, or stop early if the game ends.
// Returns the last position that was not finished.
function playPlies(tigerPlayer, goatPlayer, plies) {
  let state = initialState();
  while (state.moveCount < plies && !getResult(state)) {
    const player = state.turn === 'tiger' ? tigerPlayer : goatPlayer;
    state = applyMove(state, player(state));
  }
  return state;
}

const rajuPlayer = (rng) => (state) => raju.chooseMove(state, { rng });
const bajePlayer = (options) => (state) => baje.chooseMove(state, options);

// The position from engine.test.js where all four tigers are boxed in, for the "no legal move" tests.
const TRAPPED_TIGERS = [[0, 0], [0, 4], [4, 0], [4, 4]];
const TRAPPING_GOATS = [
  [0, 1], [0, 2], [0, 3],
  [1, 0], [1, 1], [1, 3], [1, 4],
  [2, 0], [2, 2], [2, 4],
  [3, 0], [3, 1], [3, 3], [3, 4],
  [4, 1], [4, 2], [4, 3],
];

// ---------------------------------------------------------------------------
// Raju
// ---------------------------------------------------------------------------

test('Raju: always returns a legal move, as tiger and as goat, over 30 seeded games', () => {
  let movesChecked = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const rng = makeRng(seed);
    const checked = (state) => {
      const move = raju.chooseMove(state, { rng });
      assert.ok(isLegal(state, move), `seed ${seed}: illegal move ${JSON.stringify(move)}`);
      movesChecked++;
      return move;
    };
    playGame(checked, checked, 300); // Raju plays BOTH sides
  }
  assert.ok(movesChecked > 500, 'the games should be long enough to be a real check');
});

test('Raju: the same seed gives exactly the same game', () => {
  const record = (seed) => {
    const moves = [];
    const rng = makeRng(seed);
    playGame(
      (s) => (moves.push(raju.chooseMove(s, { rng })), moves.at(-1)),
      (s) => (moves.push(raju.chooseMove(s, { rng })), moves.at(-1)),
      200
    );
    return moves;
  };
  assert.deepEqual(record(7), record(7));
  assert.notDeepEqual(record(7), record(8));
});

test('Raju as tiger: takes an available capture when his dice say so, otherwise plays a plain move', () => {
  const s = makeState({ tigers: [[2, 2]], goats: [[2, 3]] }); // one capture + seven plain steps
  assert.equal(raju.chooseMove(s, { rng: () => 0 }).type, 'capture'); // 0 < 0.5: takes it
  assert.equal(raju.chooseMove(s, { rng: () => 0.99 }).type, 'move'); // 0.99 >= 0.5: skips it
});

test('Raju as tiger: when a capture is the ONLY legal move he has to take it', () => {
  // Corner tiger boxed in by goats, with only (0,2) free behind the goat on (0,1).
  const s = makeState({
    tigers: [[0, 0]],
    goats: [[0, 1], [1, 0], [1, 1], [2, 0], [2, 2]],
  });
  const moves = legalMoves(s);
  assert.equal(moves.length, 1);
  assert.equal(moves[0].type, 'capture');
  assert.equal(raju.chooseMove(s, { rng: () => 0.99 }).type, 'capture');
});

test('Raju as goat: when careful he never moves a goat to a point where it can be captured at once', () => {
  // A tiger on (0,0). Placing a goat on (0,1) would be capturable (it can jump to the empty (0,2)).
  const s = makeState({ tigers: [[0, 0]], turn: 'goat', phase: 'placement', goatsToPlace: 10 });
  const isUnsafe = (m) => legalMoves(applyMove(s, m)).some((c) => c.type === 'capture' && c.over === m.to);
  const unsafeMoves = legalMoves(s).filter(isUnsafe);
  assert.ok(unsafeMoves.length > 0, 'the position must contain unsafe placements, or this test checks nothing');

  for (const roll of [0, 0.05, 0.1, 0.2]) {
    // The first rng() decides "be careful?" (needs to be below 0.3). The rest picks among the safe moves.
    let calls = 0;
    const rng = () => (calls++ === 0 ? 0 : roll);
    assert.ok(!isUnsafe(raju.chooseMove(s, { rng })));
  }
});

test('Raju as goat: when not careful he picks any legal move', () => {
  const s = makeState({ tigers: [[0, 0]], turn: 'goat', phase: 'placement', goatsToPlace: 10 });
  const moves = legalMoves(s);
  // rng 0.99: 0.99 >= 0.3, so no safety check, then index floor(0.99 * n) = the last move in the list.
  assert.deepEqual(raju.chooseMove(s, { rng: () => 0.99 }), moves.at(-1));
});

test('both AIs throw a clear error when the side to move has no legal move', () => {
  const s = makeState({ tigers: TRAPPED_TIGERS, goats: TRAPPING_GOATS, goatsCaptured: 3 });
  assert.equal(legalMoves(s).length, 0);
  assert.throws(() => raju.chooseMove(s), /no legal move/);
  assert.throws(() => baje.chooseMove(s), /no legal move/);
});

// ---------------------------------------------------------------------------
// evaluate.js
// ---------------------------------------------------------------------------

test('evaluate: a new game is worth 12 tiger moves x 5 = 60 to the tigers', () => {
  assert.equal(evaluate(initialState()), 60); // 4 corner tigers x 3 steps, nothing else
});

test('evaluate: counts captured goats, tiger moves, goats in danger and trapped tigers', () => {
  // Boxed-in tigers: 3 captured x 100, no moves, no goats in danger, 4 trapped x 60.
  const trapped = makeState({ tigers: TRAPPED_TIGERS, goats: TRAPPING_GOATS, goatsCaptured: 3 });
  assert.equal(evaluate(trapped), 3 * 100 - 4 * 60);

  // One tiger, one goat it can jump: 8 moves (7 steps + 1 jump), 1 goat in danger.
  const threat = makeState({ tigers: [[2, 2]], goats: [[2, 3]] });
  assert.equal(evaluate(threat), 8 * 5 + 1 * 20);
});

test('evaluate: a goat threatened by two tigers is counted once', () => {
  // Tiger (2,2) can jump (2,3) -> (2,4). Tiger (1,3) can jump (2,3) -> (3,3). Same goat.
  const s = makeState({ tigers: [[2, 2], [1, 3]], goats: [[2, 3]] });
  const tigerMoveCount = legalMoves(s).length; // the engine's own count of tiger moves
  assert.equal(evaluate(s), tigerMoveCount * 5 + 1 * 20);
});

test('terminalScore: wins are huge, quicker wins are worth more, draws are zero', () => {
  const tigerWin = { winner: 'tiger', reason: 'captures' };
  const goatWin = { winner: 'goat', reason: 'trapped' };
  assert.ok(terminalScore(tigerWin, 0) >= WIN_SCORE);
  assert.ok(terminalScore(goatWin, 0) <= -WIN_SCORE);
  assert.ok(terminalScore(tigerWin, 3) > terminalScore(tigerWin, 1), 'a tiger win with more depth left (faster) is better');
  assert.ok(terminalScore(goatWin, 3) < terminalScore(goatWin, 1), 'a goat win with more depth left is better for the goats (lower)');
  assert.equal(terminalScore({ winner: 'draw', reason: 'repetition' }, 4), 0);
});

// ---------------------------------------------------------------------------
// Baje: basic behaviour
// ---------------------------------------------------------------------------

test('Baje: always returns a legal move (start, mid-placement, movement phase, both sides)', () => {
  const positions = [
    initialState(),
    playPlies(rajuPlayer(makeRng(1)), rajuPlayer(makeRng(2)), 11), // goats' turn... or tigers', mid-placement
    playPlies(rajuPlayer(makeRng(1)), rajuPlayer(makeRng(2)), 12),
    playPlies(bajePlayer({ depth: 2 }), bajePlayer({ depth: 2 }), 60), // should be in the movement phase
    playPlies(bajePlayer({ depth: 2 }), bajePlayer({ depth: 2 }), 61),
  ];
  assert.ok(positions.some((s) => s.phase === 'movement'), 'need at least one movement-phase position');
  assert.ok(positions.some((s) => s.turn === 'tiger') && positions.some((s) => s.turn === 'goat'));

  for (const state of positions) {
    assert.equal(getResult(state), null, 'test position should not be finished');
    for (const depth of [1, 2, 3, baje.DEFAULT_DEPTH]) {
      assert.ok(isLegal(state, baje.chooseMove(state, { depth })), `depth ${depth}`);
    }
  }
});

test('Baje: gives the same move for the same position every time', () => {
  const s = playPlies(rajuPlayer(makeRng(3)), rajuPlayer(makeRng(4)), 20);
  assert.deepEqual(baje.chooseMove(s), baje.chooseMove(s));
});

test('Baje as tiger: takes a capture that wins the game', () => {
  // 4 goats already captured. The jump over (2,3) is the 5th. Plenty of other moves exist.
  const s = makeState({ tigers: [[2, 2], [0, 0]], goats: [[2, 3], [4, 4]], goatsCaptured: 4 });
  const move = baje.chooseMove(s);
  assert.deepEqual(move, { type: 'capture', from: pt(2, 2), over: pt(2, 3), to: pt(2, 4) });
  assert.deepEqual(getResult(applyMove(s, move)), { winner: 'tiger', reason: 'captures' });
});

test('Baje as goat: plays the move that traps all four tigers', () => {
  // The trap from the engine tests, with one goat still on (3,2) instead of (3,3).
  // Only (3,2) -> (3,3) closes the box. Many other goat moves exist.
  const goats = TRAPPING_GOATS.filter(([r, c]) => !(r === 3 && c === 3)).concat([[3, 2]]);
  const s = makeState({ tigers: TRAPPED_TIGERS, goats, goatsCaptured: 3, turn: 'goat' });
  assert.ok(legalMoves(s).length > 1);

  const move = baje.chooseMove(s);
  assert.deepEqual(move, { type: 'move', from: pt(3, 2), to: pt(3, 3) });
  assert.deepEqual(getResult(applyMove(s, move)), { winner: 'goat', reason: 'trapped' });
});

test('Baje as goat: avoids a move that lets the tigers win on the next turn', () => {
  // 4 goats captured. The goat on (2,3) can be jumped right now (landing (2,4) is empty).
  // If the goats do nothing about it, the tiger captures the 5th goat and wins.
  const s = makeState({
    tigers: [[2, 2]],
    goats: [[2, 3], [4, 0]],
    goatsCaptured: 4,
    turn: 'goat',
  });

  const tigerCanWinAfter = (move) => {
    const after = applyMove(s, move);
    return legalMoves(after).some((reply) => getResult(applyMove(after, reply))?.winner === 'tiger');
  };
  const safeMoves = legalMoves(s).filter((m) => !tigerCanWinAfter(m));
  assert.ok(safeMoves.length > 0, 'a safe move must exist, or this test checks nothing');
  assert.ok(safeMoves.length < legalMoves(s).length, 'and some moves must lose, or this test checks nothing');

  assert.ok(!tigerCanWinAfter(baje.chooseMove(s)));
});

test('Baje: the depth option really changes the search', () => {
  // On the opening position a 1-ply search and a 4-ply search choose different moves
  // (found by trying; if the AI weights are retuned this may need a new example).
  const start = initialState();
  assert.notDeepEqual(baje.chooseMove(start, { depth: 1 }), baje.chooseMove(start, { depth: 4 }));
  // With no option given, he uses DEFAULT_DEPTH.
  assert.deepEqual(baje.chooseMove(start), baje.chooseMove(start, { depth: baje.DEFAULT_DEPTH }));
});

test('Baje: hints search less deeply than he plays, and still avoid an immediate loss', () => {
  assert.ok(baje.HINT_DEPTH < baje.DEFAULT_DEPTH);

  const s = makeState({ tigers: [[2, 2]], goats: [[2, 3], [4, 0]], goatsCaptured: 4, turn: 'goat' });
  const loses = (move) => {
    const after = applyMove(s, move);
    return legalMoves(after).some((reply) => getResult(applyMove(after, reply))?.winner === 'tiger');
  };
  assert.ok(!loses(baje.chooseMove(s, { depth: baje.HINT_DEPTH })));
});

// ---------------------------------------------------------------------------
// Baje: alpha-beta gives the same answer as plain minimax
// ---------------------------------------------------------------------------

// Plain minimax with NO pruning. Slow, but obviously correct. Alpha-beta pruning must never
// change the SCORE of the best move, only how fast it is found.
function plainMinimax(state, depth) {
  const result = getResult(state);
  if (result) return terminalScore(result, depth);
  if (depth === 0) return evaluate(state);
  const scores = legalMoves(state).map((m) => plainMinimax(applyMove(state, m), depth - 1));
  return state.turn === 'tiger' ? Math.max(...scores) : Math.min(...scores);
}

test('Baje: the move chosen with alpha-beta is as good as the best move found by plain minimax', () => {
  const DEPTH = 3;
  const positions = [
    playPlies(rajuPlayer(makeRng(11)), rajuPlayer(makeRng(12)), 4),
    playPlies(rajuPlayer(makeRng(13)), rajuPlayer(makeRng(14)), 9),
    playPlies(rajuPlayer(makeRng(15)), rajuPlayer(makeRng(16)), 20),
    playPlies(rajuPlayer(makeRng(17)), rajuPlayer(makeRng(18)), 33),
    playPlies(bajePlayer({ depth: 2 }), bajePlayer({ depth: 2 }), 45),
    playPlies(bajePlayer({ depth: 2 }), bajePlayer({ depth: 2 }), 46),
  ].filter((s) => !getResult(s));

  assert.ok(positions.length >= 5);
  assert.ok(positions.some((s) => s.phase === 'movement'), 'include a movement-phase position');

  for (const state of positions) {
    // The value of every first move, worked out the slow way.
    const values = legalMoves(state).map((m) => plainMinimax(applyMove(state, m), DEPTH - 1));
    const best = state.turn === 'tiger' ? Math.max(...values) : Math.min(...values);

    const chosen = baje.chooseMove(state, { depth: DEPTH });
    const chosenValue = plainMinimax(applyMove(state, chosen), DEPTH - 1);
    assert.equal(chosenValue, best, `ply ${state.moveCount}: alpha-beta picked a worse move`);
  }
});

// ---------------------------------------------------------------------------
// Self-play: is "hard" really harder than "easy"?
// ---------------------------------------------------------------------------

const GAMES_PER_SIDE = 100;
const REQUIRED_WIN_RATE = 0.9;

for (const bajeSide of ['tiger', 'goat']) {
  test(`self-play: Baje as ${bajeSide} beats Raju in at least 90% of ${GAMES_PER_SIDE} seeded games`, (t) => {
    let wins = 0;
    const other = {}; // how the games that were not Baje wins ended
    for (let seed = 1; seed <= GAMES_PER_SIDE; seed++) {
      const rajus = rajuPlayer(makeRng(seed)); // a different seed for every game
      const bajes = bajePlayer({});
      const { result } = bajeSide === 'tiger' ? playGame(bajes, rajus) : playGame(rajus, bajes);

      if (result.winner === bajeSide) wins++;
      else {
        const key = `${result.winner} (${result.reason})`;
        other[key] = (other[key] || 0) + 1;
      }
    }
    t.diagnostic(`Baje as ${bajeSide}: ${wins} wins out of ${GAMES_PER_SIDE}. Other results: ${JSON.stringify(other)}`);
    assert.ok(wins / GAMES_PER_SIDE >= REQUIRED_WIN_RATE, `only ${wins} wins`);
  });
}

// ---------------------------------------------------------------------------
// Speed
// ---------------------------------------------------------------------------

test('speed: a Baje move at the default depth takes under 1.5 seconds on mid-game positions', (t) => {
  const LIMIT_MS = 1500;

  // Positions reached by Baje playing himself, so they are the kind of tricky positions
  // that strong play leads to. Ply 12 is in the placement phase, ply 85 in the movement phase.
  const placement = playPlies(bajePlayer({}), bajePlayer({}), 12);
  const movement = playPlies(bajePlayer({}), bajePlayer({}), 85);
  assert.equal(placement.phase, 'placement');
  assert.equal(movement.phase, 'movement');
  assert.equal(getResult(movement), null, 'the movement test position must not be finished');

  for (const [name, state] of [['placement', placement], ['movement', movement]]) {
    const start = performance.now();
    baje.chooseMove(state, { depth: baje.DEFAULT_DEPTH });
    const ms = performance.now() - start;
    t.diagnostic(`${name} position (ply ${state.moveCount}): ${ms.toFixed(1)} ms at depth ${baje.DEFAULT_DEPTH}`);
    assert.ok(ms < LIMIT_MS, `${name}: took ${ms.toFixed(0)} ms`);
  }
});
