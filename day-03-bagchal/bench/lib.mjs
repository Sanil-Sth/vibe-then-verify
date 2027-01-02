// Shared benchmark code. The opponents are the frozen copies in ./baseline.
import * as E from '../src/js/engine/rules.js';
import * as F from './baseline/baje.js';
export { E };
export const seeded = (s) => { s = (Math.imul(s, 2654435761) >>> 0) % 2147483646 + 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
export const ref = (depth) => (s) => F.chooseMove(s, { depth });
const after = (s, m) => E.applyMove(s, m);
export const exposed = (s, m) => E.legalMoves(after(s, m)).some((x) => x.type === 'capture');
export function forced(s, side, k) { // can `side` force a real win within k plies?
  const r = E.getResult(s); if (r) return r.winner === side; if (!k) return false;
  const f = (m) => forced(after(s, m), side, k - 1);
  return s.turn === side ? E.legalMoves(s).some(f) : E.legalMoves(s).every(f);
}
const stuck = (s) => s.board.filter((p, i) => p === E.TIGER && !E.legalMoves({ ...s, turn: 'tiger' }).some((m) => m.from === i)).length;
// Each check returns the set of GOOD moves, or null when the position does not test it.
const some = (ms, good) => (good.length && good.length < ms.length ? new Set(good.map((m) => JSON.stringify(m))) : null);
const when = (turn, good) => (s) => { if (s.turn !== turn || E.getResult(s)) return null; const ms = E.legalMoves(s); return some(ms, ms.filter((m) => good(s, m))); };
export const CHECKS = {
  missedCapture: when('tiger', (s, m) => m.type === 'capture'),
  missedDefence: when('goat', (s, m) => !forced(after(s, m), 'tiger', 1)),
  exposedGoat: when('goat', (s, m) => !exposed(s, m)),
  missedTrap: when('goat', (s, m) => forced(after(s, m), 'goat', 2)),
  tigerSelfTrap: when('tiger', (s, m) => { const a = after(s, m); return m.type === 'capture' || !E.legalMoves(a).some((g) => stuck(after(a, g)) > stuck(s)); }),
};
export function openings(from, count) { // unique positions after 4 random plies
  const seen = new Map();
  for (let seed = from; seen.size < count; seed++) {
    let s = E.initialState(); const r = seeded(seed);
    for (let i = 0; i < 4; i++) { const ms = E.legalMoves(s); s = after(s, ms[Math.floor(r() * ms.length)]); }
    seen.set(E.positionKey(s) + s.goatsCaptured, s);
  }
  return [...seen.values()];
}
export function play(start, side, cand, opp, tally) {
  let s = start, r, n = 0;
  while (!(r = E.getResult(s)) && n < 300) {
    const mine = s.turn === side, m = (mine ? cand : opp)(s);
    if (mine && tally) for (const [name, check] of Object.entries(CHECKS)) {
      const good = check(s); if (good) { const t = (tally[name] ??= [0, 0]); t[0] += good.has(JSON.stringify(m)) ? 0 : 1; t[1]++; }
    }
    s = after(s, m); n++;
  }
  return !r || r.winner === 'draw' ? 0.5 : r.winner === side ? 1 : 0;
}
