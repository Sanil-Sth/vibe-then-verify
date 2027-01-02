// node bench/report.mjs <set>: each version against the baseline, paired by opening.
import fs from 'node:fs';
const dir = new URL('./results/', import.meta.url), set = process.argv[2] || 'tune';
const load = (n, side) => JSON.parse(fs.readFileSync(new URL(`${set}-${n}-${side}.json`, dir)));
const names = [...new Set(fs.readdirSync(dir).filter((f) => f.startsWith(set + '-')).map((f) => f.split('-')[1]))];
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
for (const side of ['tiger', 'goat']) {
  const base = load('baseline', side), b = base.scores.map(mean);
  console.log(`\n${side.toUpperCase()}  score% vs d2/d3/d4 | change ±95% | puzzles | match mistakes% | winning lines`);
  for (const n of names) {
    const r = load(n, side), s = r.scores.map(mean), d = s.map((x, i) => x - b[i]), m = mean(d);
    const ci = 1.96 * Math.sqrt(mean(d.map((x) => (x - m) ** 2)) * d.length / (d.length - 1) / d.length);
    const by = [0, 1, 2].map((k) => Math.round(100 * mean(r.scores.map((x) => x[k]))));
    console.log(n.padEnd(12), (100 * mean(s)).toFixed(1), by.join('/'), '|', (100 * m).toFixed(1), '±' + (100 * ci).toFixed(1), '|',
      Object.entries(r.puzzles).map(([k, [a, t]]) => `${k} ${a}/${t}`).join(' '), '|',
      Object.entries(r.tally).map(([k, [a, t]]) => `${k} ${(100 * a / t).toFixed(1)}`).join(' '), '|', r.lines.join(','));
  }
}
