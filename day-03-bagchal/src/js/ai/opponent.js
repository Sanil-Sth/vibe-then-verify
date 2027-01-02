// The five opponents, easiest first. Raju is his own code; the rest share Baje's search.
// weights: extra evaluation features, kept only if they passed the benchmark (see bench/).
// slip: how often the opponent plays Raju's casual move instead of searching.
import { chooseMove as casual } from './raju.js';
import { chooseMove as search } from './baje.js';
import { makeEvaluator } from './evaluate.js';

export const LEVELS = {
  raju: { level: 1, thinkMs: 500 },
  rachel: { level: 2, thinkMs: 600, depth: 2, slip: 0.35 },
  madan: { level: 3, thinkMs: 700, depth: 2, slip: 0.05 },
  ganesh: { level: 4, thinkMs: 800, depth: 3, slip: 0.03 },
  baje: { level: 5, thinkMs: 900, depth: 4, slip: 0, weights: { protected: 1, formation: 1 } },
};
export const OPPONENT_IDS = Object.keys(LEVELS);

export function chooseMove(id, state, { rng = Math.random } = {}) {
  const { depth, slip, weights } = LEVELS[id];
  if (!depth || (slip && rng() < slip)) return casual(state, { rng });
  return search(state, { depth, evaluate: weights && makeEvaluator(weights) });
}
