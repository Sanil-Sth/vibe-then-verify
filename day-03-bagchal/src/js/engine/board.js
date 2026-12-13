// board.js: the shape of the Bagchal board.
//
// The board is a 5x5 grid of 25 points. We number the points 0..24, row by row:
//
//      col 0  1  2  3  4
//   row 0:  0  1  2  3  4      <- top of the screen
//   row 1:  5  6  7  8  9
//   row 2: 10 11 12 13 14
//   row 3: 15 16 17 18 19
//   row 4: 20 21 22 23 24      <- bottom of the screen
//
// index = row * 5 + col
//
// This file only knows about the SHAPE of the board (which points are connected).
// It knows nothing about tigers, goats or whose turn it is. That lives in rules.js.

export const SIZE = 5;
export const POINTS = SIZE * SIZE; // 25

export function toIndex(row, col) {
  return row * SIZE + col;
}

export function rowOf(index) {
  return Math.floor(index / SIZE);
}

export function colOf(index) {
  return index % SIZE;
}

// Human-readable name of a point, used in the move list.
// Columns are A..E from left to right. Rows are 1..5 from BOTTOM to top,
// like a chess board. So the bottom-left corner (index 20) is "A1"
// and the top-right corner (index 4) is "E5".
export function label(index) {
  const letter = String.fromCharCode(65 + colOf(index)); // 65 is the code for "A"
  const number = SIZE - rowOf(index); // row 4 (bottom) -> 1, row 0 (top) -> 5
  return letter + number;
}

// ---------------------------------------------------------------------------
// Lines of the board
// ---------------------------------------------------------------------------
//
// Every point connects to its up, down, left and right neighbours.
//
// Diagonal lines are the interesting part. A point has diagonal lines ONLY IF
// (row + col) is even. Think of a chess board: "even" points are the squares of
// one colour. A diagonal step always goes from one square to another of the
// SAME colour, so diagonals never touch the odd points.
//
// That one rule gives the traditional Bagchal board: the two long
// corner-to-corner diagonals, plus the diamond that joins the middles of the
// four sides.

// [row change, column change]
const ORTHOGONAL = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIAGONAL = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const DIRECTIONS = [...ORTHOGONAL, ...DIAGONAL];

// stepFrom: stand on point `from`, take ONE step in direction (dRow, dCol).
// Returns the index of the point you land on, or -1 if there is no line that way
// (you would fall off the board, or you tried a diagonal from an odd point).
function stepFrom(from, dRow, dCol) {
  const row = rowOf(from) + dRow;
  const col = colOf(from) + dCol;

  const offBoard = row < 0 || row >= SIZE || col < 0 || col >= SIZE;
  if (offBoard) return -1;

  const isDiagonalStep = dRow !== 0 && dCol !== 0;
  const fromIsOdd = (rowOf(from) + colOf(from)) % 2 !== 0;
  if (isDiagonalStep && fromIsOdd) return -1; // odd points have no diagonal lines

  return toIndex(row, col);
}

// ---------------------------------------------------------------------------
// NEIGHBORS: the adjacency table
// ---------------------------------------------------------------------------
// NEIGHBORS[i] is the list of points directly connected to point i by a line.
// It is built once when the file loads, then only read.
//
// Example: NEIGHBORS[0] (top-left corner) is [1, 5, 6]:
//   1 = right, 5 = down, 6 = diagonal down-right (corner 0 is even, so it has one).
// Example: NEIGHBORS[1] (top edge, odd point) is [0, 2, 6]: no diagonals at all.
//
// Facts we can check in tests: 56 lines in total (40 straight + 16 diagonal),
// so all the lists together hold 112 entries (each line is listed from both ends).
export const NEIGHBORS = Array.from({ length: POINTS }, (_, from) =>
  DIRECTIONS.map(([dRow, dCol]) => stepFrom(from, dRow, dCol))
    .filter((to) => to !== -1)
    .sort((a, b) => a - b)
);

// ---------------------------------------------------------------------------
// JUMPS: the jump lookup
// ---------------------------------------------------------------------------
// A tiger at A can capture a goat at B by jumping to C, where B is next to A and
// C is the next point in the SAME direction. Both steps must follow a line.
//
//   A ---- B ---- C        (tiger at A, goat at B, C must be empty)
//
// JUMPS[a] is a list of { over: B, to: C }, one entry for every possible jump from a.
// It only describes the SHAPE: where a jump could go. The rules (is there really
// a goat on B? is C empty?) are checked later in rules.js.
//
// We build it by taking a step twice in the same direction, using stepFrom for
// both steps. That automatically covers all the edge cases:
//   - a jump that would leave the board: the second step returns -1, skipped
//   - a diagonal jump from an odd point: the first step returns -1, skipped
//   - a diagonal jump from an even point: always lands on even points, so it is valid
export const JUMPS = Array.from({ length: POINTS }, (_, from) => {
  const jumps = [];
  for (const [dRow, dCol] of DIRECTIONS) {
    const over = stepFrom(from, dRow, dCol);
    if (over === -1) continue;
    const to = stepFrom(over, dRow, dCol);
    if (to === -1) continue;
    jumps.push({ over, to });
  }
  return jumps;
});
