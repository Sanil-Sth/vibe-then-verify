// Run with: node tests/engine-test.mjs
// Checks the scoring maths by hand-worked examples, then runs simulated users.
import { readFileSync } from 'node:fs';
import { answerContribution, scaleToSigned, userVector, rankCareers, pickQuestions, confidence, CLEAR_GAP } from '../js/engine.js';

const data = JSON.parse(readFileSync(new URL('../data/career-quiz-data.json', import.meta.url)));
const traitIds = data.traits.map((t) => t.id);
const qById = Object.fromEntries(data.questions.map((q) => [q.id, q]));
const core = data.questions.filter((q) => q.pool === 'core');
let failed = 0;
const check = (label, ok, extra = '') => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + label + (extra ? '  ' + extra : '')); };
const near = (a, b) => Math.abs(a - b) < 1e-9;

// 1. Scale mapping
check('scale 1..5 maps to -1, -0.5, 0, 0.5, 1', [1, 2, 3, 4, 5].map(scaleToSigned).join() === '-1,-0.5,0,0.5,1');

// 2. Scenario c01: option a {visual 2, build 1}, option b {logic 2, detail 1, visual -1}
//    average visual = 0.5, build = 0.5, logic = 1, detail = 0.5
const a = answerContribution(qById.c01, 'a').contrib;
const b = answerContribution(qById.c01, 'b').contrib;
check('c01 pick a: visual +1.5, build +0.5, logic -1, detail -0.5',
  near(a.visual, 1.5) && near(a.build, 0.5) && near(a.logic, -1) && near(a.detail, -0.5), JSON.stringify(a));
check('c01 pick b: visual -1.5 (less visual, not neutral)', near(b.visual, -1.5), 'visual=' + b.visual);

// 3. Scale c15 {visual 2, build 1}: answer 5 gives +2 / +1, answer 1 gives -2 / -1
const s5 = answerContribution(qById.c15, 5).contrib;
const s1 = answerContribution(qById.c15, 1).contrib;
check('c15 answer 5: visual +2, build +1; answer 1: visual -2, build -1',
  near(s5.visual, 2) && near(s5.build, 1) && near(s1.visual, -2) && near(s1.build, -1));

// 4. Normalization: nothing answered gives 0.5 everywhere. One answer stays inside 0..1.
const empty = userVector(data.questions, {}, traitIds);
check('no answers: every trait is 0.5', traitIds.every((t) => empty[t] === 0.5));
const one = userVector(data.questions, { c01: 'a' }, traitIds);
check('one answer: visual is 0.5 + 0.5 * 1.5/1.5 = 1', near(one.visual, 1), 'visual=' + one.visual);
check('one answer: all values within 0..1', traitIds.every((t) => one[t] >= 0 && one[t] <= 1));

// 5. No answers: all scores 0, no crash
const none = rankCareers(data, {});
check('no answers: every score is 0', none.ranked.every((r) => r.score === 0));

// 6. Simulated user. Answers follow a career's own profile, so this only tests the mechanics.
function simulate(career, questions) {
  const answers = {};
  const cen = (t) => (career.profile[t] || 0) / 4 - 0.5;
  for (const q of questions) {
    if (q.type === 'scale') {
      const fit = Object.entries(q.w).reduce((s, [t, w]) => s + w * cen(t), 0);
      answers[q.id] = fit > 0.25 ? 5 : fit > 0.05 ? 4 : fit < -0.25 ? 1 : fit < -0.05 ? 2 : 3;
    } else {
      let best = null, bestFit = -Infinity;
      for (const o of q.options) {
        const { contrib } = answerContribution(q, o.id);
        const fit = Object.entries(contrib).reduce((s, [t, v]) => s + v * cen(t), 0);
        if (fit > bestFit) { bestFit = fit; best = o.id; }
      }
      answers[q.id] = best;
    }
  }
  return answers;
}
let top1 = 0, top3 = 0; const misses = [];
for (const career of data.careers) {
  const { ranked } = rankCareers(data, simulate(career, core));
  const pos = ranked.findIndex((r) => r.career.id === career.id) + 1;
  if (pos === 1) top1++; else misses.push(career.id + ' -> #' + pos + ' (#1 was ' + ranked[0].career.id + ')');
  if (pos <= 3) top3++;
}
console.log('\nSimulated users, Level 1 (30 core questions), ' + data.careers.length + ' careers');
console.log('Right career ranked #1: ' + top1 + '/' + data.careers.length);
console.log('Right career in top 3:  ' + top3 + '/' + data.careers.length);
if (misses.length) console.log('Not #1:\n  ' + misses.join('\n  '));

// 7. One example result, with the reasons
const demo = data.careers.find((c) => c.id === 'backend');
const { ranked } = rankCareers(data, simulate(demo, core));
console.log('\nExample: simulated Backend Developer, top 5');
ranked.slice(0, 5).forEach((r, i) => console.log((i + 1) + '. ' + r.career.name.padEnd(28) + String(r.percent).padStart(3) + '%  cosine ' + r.score.toFixed(3) +
  '  why: ' + r.why.map((w) => w.name + ' (' + w.direction + ')').join(', ')));

// 8. Adaptive picker: levels 2 and 3, using one simulated user
console.log('\nPicker, simulated Backend Developer');
const offered = new Set(core.map((q) => q.id));
let answers = simulate(demo, core);
const seen = new Set();
let dup = false, nonDeep = false, answeredAgain = false;
for (const level of [2, 3]) {
  const ids = pickQuestions(data, answers, offered, [], 30);
  console.log('Level ' + level + ': picked ' + ids.length + ' questions, first five: ' + ids.slice(0, 5).join(' '));
  check('level ' + level + ' picks 30 questions', ids.length === 30);
  ids.forEach((id) => { if (seen.has(id)) dup = true; seen.add(id); if (qById[id].pool !== 'deep') nonDeep = true; if (id in answers) answeredAgain = true; });
  ids.forEach((id) => offered.add(id));
  Object.assign(answers, simulate(demo, ids.map((id) => qById[id])));
}
check('no question picked twice across levels 2 and 3', !dup);
check('only deep questions picked, none already answered', !nonDeep && !answeredAgain);
check('levels 2 and 3 together use all 60 deep questions', seen.size === 60);
const again = pickQuestions(data, simulate(demo, core), new Set(core.map((q) => q.id)), [], 30);
const again2 = pickQuestions(data, simulate(demo, core), new Set(core.map((q) => q.id)), [], 30);
check('picker gives the same result for the same answers', again.join() === again2.join());
check('with no fresh questions left, only skipped ones come back', pickQuestions(data, simulate(demo, core), new Set(data.questions.map((q) => q.id)), ['d01', 'd02'], 30).join() === 'd01,d02');

// 9. Simulated users through all three levels
console.log('\nSimulated users after each level (right career #1 / in top 3)');
const stats = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
const clearAtL1 = [];
for (const career of data.careers) {
  const off = new Set(core.map((q) => q.id));
  const ans = simulate(career, core);
  for (const level of [1, 2, 3]) {
    if (level > 1) {
      const ids = pickQuestions(data, ans, off, [], 30);
      ids.forEach((id) => off.add(id));
      Object.assign(ans, simulate(career, ids.map((id) => qById[id])));
    }
    const { ranked } = rankCareers(data, ans);
    const pos = ranked.findIndex((r) => r.career.id === career.id) + 1;
    if (pos === 1) stats[level][0]++;
    if (pos <= 3) stats[level][1]++;
    if (level === 1) clearAtL1.push(confidence(ranked).clear);
  }
}
for (const l of [1, 2, 3]) console.log('Level ' + l + ': #1 ' + stats[l][0] + '/26, top 3 ' + stats[l][1] + '/26');
console.log('Confidence after Level 1: "top match is clear" for ' + clearAtL1.filter(Boolean).length + '/26 users (threshold gap ' + CLEAR_GAP + ')');
check('confidence says close for a gap below the threshold', confidence([{ score: 0.5 }, { score: 0.45 }, { score: 0.45 }]).clear === false);
check('confidence says clear for a gap above the threshold', confidence([{ score: 0.8 }, { score: 0.5 }, { score: 0.3 }]).clear === true);

console.log(failed ? '\n' + failed + ' check(s) FAILED' : '\nAll checks passed');
process.exit(failed ? 1 : 0);
