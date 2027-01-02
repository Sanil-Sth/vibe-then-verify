// Builds puzzles.json once. It is committed, so every version faces the same positions.
import fs from 'node:fs';
import { E, seeded, ref, forced, CHECKS } from './lib.mjs';
const rng = seeded(2027), pos = [];
for (let g = 0; g < 500; g++) {
  let s = E.initialState();
  for (let n = 0; n < 120 && !E.getResult(s); n++) {
    const ms = E.legalMoves(s);
    s = E.applyMove(s, n < 2 || rng() < 0.3 ? ms[Math.floor(rng() * ms.length)] : ref(1 + (g % 2))(s));
    pos.push(s);
  }
}
pos.sort(() => rng() - 0.5);
const deep = (side, k) => (s) => {
  if (s.turn !== side || E.getResult(s)) return null;
  const ms = E.legalMoves(s), good = ms.filter((m) => forced(E.applyMove(s, m), side, k - 1));
  return good.length && good.length < ms.length && !forced(s, side, k - 2) ? new Set(good.map((m) => JSON.stringify(m))) : null;
};
const out = {};
for (const [name, check, max] of [...Object.entries(CHECKS).map((c) => [...c, 100]), ['trapIn5', deep('goat', 5), 40], ['tigerWinIn5', deep('tiger', 5), 40]]) {
  out[name] = []; const t = Date.now();
  for (const s of pos) {
    if (out[name].length >= max || Date.now() - t > 25000) break;
    const good = check(s); if (good) out[name].push({ state: s, good: [...good] });
  }
  console.log(name, out[name].length);
}
fs.writeFileSync(new URL('./puzzles.json', import.meta.url), JSON.stringify(out));
