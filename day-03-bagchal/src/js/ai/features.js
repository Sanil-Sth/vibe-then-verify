// Bagchal features, each scored from the TIGERS' point of view (positive = good for tigers).
import { NEIGHBORS, JUMPS, POINTS } from '../engine/board.js';
import { EMPTY, TIGER, GOAT } from '../engine/rules.js';

const each = (board, piece, fn) => { for (let i = 0; i < POINTS; i++) if (board[i] === piece) fn(i); };
const jumpsOf = (board, t) => JUMPS[t].filter((j) => board[j.over] === GOAT && board[j.to] === EMPTY);
const LINES = Array.from({ length: POINTS }, () => []); // lines[g] = [end, end] pairs through g
JUMPS.forEach((list, from) => list.forEach(({ over, to }) => { if (from < to) LINES[over].push([from, to]); }));

export const FEATURES = {
  // Each tiger is judged alone, so a cramped one is not hidden by free ones.
  mobility({ board }) {
    let v = 0;
    each(board, TIGER, (t) => { const m = NEIGHBORS[t].filter((p) => board[p] === EMPTY).length + jumpsOf(board, t).length; v -= 8 * Math.max(0, 3 - m); });
    return v;
  },
  // A threat is worth more when tigers move next; two threats are a fork.
  threats({ board, turn }) {
    const hit = new Set();
    each(board, TIGER, (t) => jumpsOf(board, t).forEach((j) => hit.add(j.over)));
    if (turn === 'tiger') return hit.size ? 60 : 0;
    return hit.size > 1 ? 40 : 0;
  },
  // Goats that no line can ever be jumped through while their friends stay.
  protected({ board }) {
    let v = 0;
    each(board, GOAT, (g) => { if (LINES[g].every(([a, b]) => board[a] === GOAT || board[b] === GOAT)) v -= 4; });
    return v;
  },
  // Tigers shut into a small pocket of empty points.
  trapping({ board }) {
    let v = 0;
    each(board, TIGER, (t) => {
      const seen = new Set(), queue = [t];
      while (queue.length && seen.size < 3) for (const p of NEIGHBORS[queue.pop()]) if (board[p] === EMPTY && !seen.has(p)) { seen.add(p); queue.push(p); }
      v -= 10 * Math.max(0, 3 - seen.size);
    });
    return v;
  },
  formation({ board }) {
    let v = 0;
    each(board, GOAT, (g) => { for (const p of NEIGHBORS[g]) if (p > g && board[p] === GOAT) v -= 2; });
    return v;
  },
  // Points with eight neighbours control the most lines.
  control({ board }) {
    let v = 0;
    for (let p = 0; p < POINTS; p++) if (NEIGHBORS[p].length === 8) v += board[p] === TIGER ? 6 : board[p] === GOAT ? -3 : 0;
    return v;
  },
};
