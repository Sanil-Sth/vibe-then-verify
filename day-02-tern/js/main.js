// main.js: connects data, engine, storage and ui.
import { loadData, coreQuestionIds, questionById } from './data.js';
import { rankCareers, pickQuestions, confidence } from './engine.js';
import { loadState, saveState, clearState, defaultState } from './storage.js';
import * as ui from './ui.js';

const app = document.getElementById('app');
let data, state, saved = true, selectedCareer = null, dismissed = false;
const LAST_LEVEL = 3;

function persist() { saved = saveState(state); ui.renderTopbar(state, saved); }

function draw(animate = true) {
  ui.renderTopbar(state, saved);
  if (animate) { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); }
  if (state.stage === 'welcome') {
    ui.renderProgress(0);
    app.innerHTML = ui.welcomeHtml(state);
    app.querySelector('#name').focus();
  } else if (state.stage === 'quiz') {
    const q = questionById(data, state.queue[state.index]);
    ui.renderProgress(state.index / state.queue.length);
    app.innerHTML = ui.questionHtml({
      question: q, number: state.index + 1, total: state.queue.length, level: state.level,
      selected: state.answers[q.id], canGoBack: state.index > 0,
    });
  } else {
    ui.renderProgress(1);
    const { ranked } = rankCareers(data, state.answers);
    const nextCount = state.level < LAST_LEVEL ? nextQuestionIds().length : 0;
    app.innerHTML = ui.resultsHtml({
      level: state.level, ranked, selectedId: selectedCareer,
      answeredCount: Object.keys(state.answers).length, skippedCount: state.skipped.length,
      conf: confidence(ranked), nextCount, isFinal: nextCount === 0, dismissed,
    });
  }
}

// Ask the picker for the next 30 questions, given everything answered and offered so far.
const nextQuestionIds = () => pickQuestions(data, state.answers, new Set(state.offered), state.skipped, 30);

const currentQuestion = () => questionById(data, state.queue[state.index]);

function start(name) {
  state.name = name.trim();
  state.stage = 'quiz';
  state.queue = coreQuestionIds(data);
  state.offered = [...state.queue];
  // Resume at the first question without an answer or a skip.
  state.index = Math.max(0, state.queue.findIndex((id) => !(id in state.answers) && !state.skipped.includes(id)));
  persist(); draw();
}

function choose(value) {
  const q = currentQuestion();
  state.answers[q.id] = q.type === 'scale' ? Number(value) : value;
  state.skipped = state.skipped.filter((id) => id !== q.id);
  persist();
  ui.markSelected(app, value);
}

function advance() {
  if (state.index + 1 >= state.queue.length) { state.stage = 'results'; selectedCareer = null; }
  else state.index += 1;
  persist(); draw();
}

function next() { if (currentQuestion().id in state.answers) advance(); }
function skip() {
  const id = currentQuestion().id;
  delete state.answers[id];
  if (!state.skipped.includes(id)) state.skipped.push(id);
  advance();
}
function deeper() {
  const ids = nextQuestionIds();
  if (ids.length === 0) return;
  state.level += 1; state.queue = ids; state.index = 0; state.stage = 'quiz';
  state.offered = [...state.offered, ...ids];
  dismissed = false; persist(); draw();
}
function back() { if (state.index > 0) { state.index -= 1; persist(); draw(); } }
function restart() {
  if (!confirm('Start over? Your saved answers will be deleted.')) return;
  clearState(); state = defaultState(); saved = true; selectedCareer = null; dismissed = false; draw();
}

app.addEventListener('click', (e) => {
  const opt = e.target.closest('.option');
  if (opt) return choose(opt.dataset.value);
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'next') next();
  else if (action === 'back') back();
  else if (action === 'skip') skip();
  else if (action === 'restart') restart();
  else if (action === 'deeper') deeper();
  else if (action === 'not-now') { dismissed = true; draw(false); }
  else if (action === 'select-career') { selectedCareer = btn.dataset.id; draw(false); }
});

app.addEventListener('submit', (e) => {
  if (e.target.id !== 'welcome-form') return;
  e.preventDefault();
  start(e.target.elements.name.value);
});

// Keyboard: number keys pick an answer, arrows move between answers, Enter continues.
document.addEventListener('keydown', (e) => {
  if (state.stage !== 'quiz' || e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
  const q = currentQuestion();
  const values = q.type === 'scale' ? [1, 2, 3, 4, 5] : q.options.map((o) => o.id);
  if (/^[1-9]$/.test(e.key) && Number(e.key) <= values.length) { choose(values[Number(e.key) - 1]); e.preventDefault(); return; }
  const forward = q.type === 'choice' ? 'ArrowDown' : 'ArrowRight';
  const backward = q.type === 'choice' ? 'ArrowUp' : 'ArrowLeft';
  if (e.key === forward || e.key === backward) {
    const at = values.findIndex((v) => v === state.answers[q.id]);
    const to = e.key === forward ? Math.min(values.length - 1, at + 1) : Math.max(0, at < 0 ? 0 : at - 1);
    choose(values[to]); e.preventDefault();
  } else if (e.key === 'Enter') {
    const card = e.target.closest('.option');
    if (card) { // focus is on an answer card: select it, or continue if it is already selected
      if (String(state.answers[q.id]) === card.dataset.value) next(); else choose(card.dataset.value);
      e.preventDefault();
    } else if (e.target.tagName !== 'BUTTON') { next(); e.preventDefault(); } // buttons keep their own Enter behaviour
  }
});

async function init() {
  try {
    data = await loadData();
    state = loadState();
    // Drop saved ids that no longer exist in the data file.
    const known = new Set(data.questions.map((q) => q.id));
    state.answers = Object.fromEntries(Object.entries(state.answers).filter(([id]) => known.has(id)));
    state.queue = state.queue.filter((id) => known.has(id));
    // Make sure everything shown so far counts as offered (also covers progress saved by Phase 1).
    state.offered = [...new Set([...state.offered, ...state.queue, ...Object.keys(state.answers), ...state.skipped])];
    if (state.stage === 'quiz' && (state.queue.length === 0 || state.index >= state.queue.length)) state.stage = 'welcome';
    draw();
  } catch (err) {
    app.innerHTML = ui.errorHtml(err.message);
  }
}
init();
