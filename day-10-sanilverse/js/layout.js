// Where each card floats, in the same order as projects.json.
// size: width as a share of the screen | x, y: home position (0 to 1)
// depth: 3 front, 2 middle, 1 back
// radiusX, radiusY: orbit in pixels | seconds: one lap | phase: start angle
// direction: 1 or -1
const rows = [
  // size  x    y    depth radiusX radiusY seconds phase direction
  [0.25, 0.50, 0.52, 3, 14, 11, 34, 0.0,  1],
  [0.19, 0.20, 0.27, 3, 24, 18, 27, 2.1, -1],
  [0.19, 0.80, 0.28, 3, 22, 16, 31, 4.2,  1],
  [0.16, 0.40, 0.20, 2, 28, 20, 24, 1.2,  1],
  [0.16, 0.61, 0.20, 2, 26, 19, 29, 3.6, -1],
  [0.17, 0.14, 0.71, 2, 30, 22, 33, 5.3, -1],
  [0.17, 0.86, 0.71, 2, 27, 21, 22, 0.7,  1],
  [0.15, 0.33, 0.82, 2, 20, 15, 26, 2.9, -1],
  [0.13, 0.66, 0.83, 1, 23, 17, 30, 4.9,  1],
  [0.11, 0.07, 0.47, 1, 16, 13, 21, 1.8, -1],
  [0.12, 0.93, 0.49, 1, 18, 14, 35, 5.9,  1],
  [0.11, 0.50, 0.87, 1, 18, 10, 28, 3.1, -1],
];

// If there are more projects than rows, the rows repeat.
export function layoutFor(index) {
  const [size, x, y, depth, radiusX, radiusY, seconds, phase, direction] = rows[index % rows.length];
  return { size, x, y, depth, radiusX, radiusY, seconds, phase, direction };
}
