// node bench/run.mjs <set> <name> '<weights json>' <side>   (results are cached and resumable)
import fs from 'node:fs';
import { ref, openings, play, seeded } from './lib.mjs';
import * as C from '../src/js/ai/baje.js';
import { makeEvaluator } from '../src/js/ai/evaluate.js';
const [set, name, json, side] = process.argv.slice(2);
const file = new URL(`./results/${set}-${name}-${side}.json`, import.meta.url);
const res = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { scores: [], tally: {} };
const evaluate = makeEvaluator(JSON.parse(json));
const cand = (s) => C.chooseMove(s, { depth: 4, evaluate });
const list = openings(set === 'tune' ? 1 : 100000, set === 'tune' ? 100 : 200), end = Date.now() + Number(process.env.BUDGET || 1e9);
while (res.scores.length < list.length && Date.now() < end) {
  res.scores.push([2, 3, 4].map((d) => play(list[res.scores.length], side, cand, ref(d), d === 4 ? res.tally : null)));
}
res.lines = side === 'goat' ? [2, 5].map((d) => play(openings0(), side, cand, ref(d))) : [];
function openings0() { return JSON.parse(JSON.stringify({ board: Array.from({ length: 25 }, (_, i) => ([0, 4, 20, 24].includes(i) ? 1 : 0)), phase: 'placement', turn: 'goat', goatsToPlace: 20, goatsCaptured: 0, moveCount: 0, positionCounts: {} })); }
const puzzles = JSON.parse(fs.readFileSync(new URL('./puzzles.json', import.meta.url)));
res.puzzles = {};
for (const [k, items] of Object.entries(puzzles)) {
  const mine = items.filter((p) => p.state.turn === side);
  if (mine.length) res.puzzles[k] = [mine.filter((p) => p.good.includes(JSON.stringify(cand(p.state)))).length, mine.length];
}
fs.writeFileSync(file, JSON.stringify(res));
console.log(set, name, side, res.scores.length);
