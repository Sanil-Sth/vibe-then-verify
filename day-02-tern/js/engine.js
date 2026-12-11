// engine.js: scoring only. No DOM, no storage, no fetch. Runs in the browser and in Node.
// Answers are stored as { questionId: value }.
//   scenario / choice: value is an option id such as "a"
//   scale: value is an integer 1 to 5

// Map a scale answer 1..5 to -1, -0.5, 0, 0.5, 1.
export function scaleToSigned(answer) {
  return (answer - 3) / 2;
}

// Step 1: what does one answer add to each trait?
// Returns { contrib: {trait: number}, max: {trait: number} }.
// "max" is the biggest absolute amount this question could add to that trait,
// which step 2 needs to turn totals into 0..1 values.
export function answerContribution(question, answer) {
  const contrib = {};
  const max = {};
  if (question.type === 'scale') {
    const s = scaleToSigned(answer);
    for (const [trait, w] of Object.entries(question.w)) {
      contrib[trait] = s * w;
      max[trait] = Math.abs(w);
    }
    return { contrib, max };
  }
  // scenario and choice: measure each option against the average of all options,
  // so picking the non-visual option counts as LESS visual, not as neutral.
  const options = question.options;
  const traits = new Set();
  for (const o of options) for (const t of Object.keys(o.w)) traits.add(t);
  const chosen = options.find((o) => o.id === answer);
  for (const t of traits) {
    const avg = options.reduce((sum, o) => sum + (o.w[t] || 0), 0) / options.length;
    contrib[t] = chosen ? (chosen.w[t] || 0) - avg : 0;
    max[t] = Math.max(...options.map((o) => Math.abs((o.w[t] || 0) - avg)));
  }
  return { contrib, max };
}

// Step 2: add up all answers, then divide by the maximum possible so far.
// Result per trait is 0..1. 0.5 means "no information" (also used when nothing was asked about it).
export function userVector(questions, answers, traitIds) {
  const total = {};
  const maxTotal = {};
  for (const t of traitIds) { total[t] = 0; maxTotal[t] = 0; }
  for (const q of questions) {
    if (!(q.id in answers)) continue; // skipped or not asked yet
    const { contrib, max } = answerContribution(q, answers[q.id]);
    for (const t of Object.keys(max)) {
      total[t] += contrib[t];
      maxTotal[t] += max[t];
    }
  }
  const vec = {};
  for (const t of traitIds) {
    vec[t] = maxTotal[t] === 0 ? 0.5 : 0.5 + 0.5 * (total[t] / maxTotal[t]);
  }
  return vec;
}

// Career profiles are 0..4. Divide by 4 to get 0..1.
export function careerVector(career, traitIds) {
  const vec = {};
  for (const t of traitIds) vec[t] = (career.profile[t] || 0) / 4;
  return vec;
}

// Step 3: cosine similarity after centering both vectors at 0.5.
// Centering means that disliking something a career does not need also counts as a match.
export function centeredCosine(userVec, careerVec, traitIds) {
  let dot = 0, nu = 0, nc = 0;
  for (const t of traitIds) {
    const u = userVec[t] - 0.5;
    const c = careerVec[t] - 0.5;
    dot += u * c;
    nu += u * u;
    nc += c * c;
  }
  if (nu === 0 || nc === 0) return 0; // no information yet: no preference between careers
  return dot / (Math.sqrt(nu) * Math.sqrt(nc));
}

// Step 4b: the traits where the user and the career agree most strongly.
// agreement = user centered value x career centered value.
// Both high, or both low, gives a positive number. Only positive agreement is listed.
export function whyMatched(userVec, careerVec, traits, count = 3) {
  const rows = traits.map((t) => {
    const u = userVec[t.id] - 0.5;
    const c = careerVec[t.id] - 0.5;
    return { trait: t.id, name: t.name, agreement: u * c, direction: u >= 0 ? 'high' : 'low' };
  });
  return rows.filter((r) => r.agreement > 0).sort((a, b) => b.agreement - a.agreement).slice(0, count);
}

// Step 4: score every career and sort best first.
// "percent" is only a display scale: (cosine + 1) / 2 as a percentage. It is not a probability.
export function rankCareers(data, answers) {
  const traitIds = data.traits.map((t) => t.id);
  const uVec = userVector(data.questions, answers, traitIds);
  const ranked = data.careers.map((career) => {
    const cVec = careerVector(career, traitIds);
    const score = centeredCosine(uVec, cVec, traitIds);
    return {
      career,
      score,
      percent: Math.round(((score + 1) / 2) * 100),
      why: whyMatched(uVec, cVec, data.traits),
    };
  });
  ranked.sort((a, b) => b.score - a.score);
  return { userVec: uVec, ranked };
}

// ---------------------------------------------------------------------------
// Adaptive question picker (step 5)
// ---------------------------------------------------------------------------
export const PICKER_TOP_CAREERS = 8;   // how many top careers the picker looks at
export const CLUSTER_PENALTY = 0.9;    // each repeat of a trait cluster multiplies the score by this

// How far one question can move each trait: the biggest absolute contribution of any answer.
// For scale questions that is |w|. For scenario and choice questions it comes from answerContribution.
export function questionTraitWeights(question) {
  if (question.type === 'scale') {
    return Object.fromEntries(Object.entries(question.w).map(([t, w]) => [t, Math.abs(w)]));
  }
  return answerContribution(question, question.options[0].id).max;
}

// Standard deviation of each trait across the given careers (profile values scaled to 0..1).
export function traitSpread(careers, traitIds) {
  const spread = {};
  for (const t of traitIds) {
    const values = careers.map((c) => (c.profile[t] || 0) / 4);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    spread[t] = Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length);
  }
  return spread;
}

// discrimination = sum over traits of |question weight| x spread of that trait among the top careers.
// A question scores high when it touches traits where the leading careers differ most.
export function discrimination(question, spread) {
  const weights = questionTraitWeights(question);
  return Object.entries(weights).reduce((sum, [t, w]) => sum + w * (spread[t] || 0), 0);
}

// The "cluster" of a question is the trait it weighs most. Used for the repeat penalty.
function clusterOf(question, traitIds) {
  const weights = questionTraitWeights(question);
  return traitIds.reduce((best, t) => ((weights[t] || 0) > (weights[best] || 0) ? t : best), traitIds[0]);
}

// Pick the next questions from the deep pool.
//   answers:  { id: value } answered so far
//   offered:  Set of ids already shown in an earlier level (answered or skipped)
//   skipped:  ids the person skipped. They are only used if fresh questions run out.
// Never returns an answered question or one from the core pool.
export function pickQuestions(data, answers, offered, skipped, count = 30) {
  const traitIds = data.traits.map((t) => t.id);
  const { ranked } = rankCareers(data, answers);
  const top = ranked.slice(0, PICKER_TOP_CAREERS).map((r) => r.career);
  const spread = traitSpread(top, traitIds);
  const deep = data.questions.filter((q) => q.pool === 'deep' && !(q.id in answers));
  const fresh = deep.filter((q) => !offered.has(q.id));
  const retry = deep.filter((q) => offered.has(q.id) && skipped.includes(q.id));
  const picked = [];
  const used = {}; // how many picked questions already belong to each cluster
  for (const group of [fresh, retry]) {
    const left = group.map((q) => ({ q, base: discrimination(q, spread), cluster: clusterOf(q, traitIds) }));
    while (picked.length < count && left.length) {
      let bestAt = 0, bestScore = -Infinity;
      left.forEach((c, i) => {
        const adjusted = c.base * CLUSTER_PENALTY ** (used[c.cluster] || 0);
        if (adjusted > bestScore) { bestScore = adjusted; bestAt = i; }
      });
      const [chosen] = left.splice(bestAt, 1);
      used[chosen.cluster] = (used[chosen.cluster] || 0) + 1;
      picked.push(chosen.q.id);
    }
  }
  return picked;
}

// ---------------------------------------------------------------------------
// Confidence (step 6)
// ---------------------------------------------------------------------------
export const CLEAR_GAP = 0.1; // set from the simulated users in tests/engine-test.mjs

// Gap between the #1 and #3 cosine scores.
export function confidence(ranked) {
  const gap = ranked.length >= 3 ? ranked[0].score - ranked[2].score : 0;
  return gap >= CLEAR_GAP
    ? { gap, clear: true, message: 'Your top match is clear.' }
    : { gap, clear: false, message: 'These are very close, answering more will help.' };
}
