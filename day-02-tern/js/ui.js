// ui.js: turns state into HTML. No scoring here and no saving here; main.js does the wiring.
const TICK = '<svg class="tick" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>';

// Escape text before putting it in HTML (the name is typed by the person).
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const pad = (n) => String(n).padStart(2, '0');

// "a, b and c"
function list(items) {
  if (items.length <= 1) return items.join('');
  return items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
}

const TYPE_LABEL = { scenario: 'This or that', scale: 'Agree or disagree', choice: 'Multiple choice' };
export function renderTopbar(state, saved) {
  const name = state.name || 'Guest';
  document.getElementById('avatar').textContent = name.charAt(0).toUpperCase();
  document.getElementById('who-name').textContent = name;
  const el = document.getElementById('saved');
  el.textContent = saved ? 'Saved on this device' : 'Not saved: browser storage is blocked';
  el.classList.toggle('failed', !saved);
}

export function renderProgress(fraction) {
  document.getElementById('progress').style.width = Math.round(fraction * 100) + '%';
}

export function welcomeHtml(state) {
  return `
  <section class="welcome">
    <div>
      <h1>A career should feel like your direction.</h1>
      <form id="welcome-form">
        <label for="name">First, what should we call you?</label>
        <input id="name" name="name" type="text" maxlength="30" autocomplete="given-name" placeholder="Your name" value="${esc(state.name)}">
        <button class="btn btn-main" type="submit">Get started</button>
      </form>
    </div>
    <div class="steps">
      <p><strong>Answer 30 short questions</strong>Most are a choice between two things.</p>
      <p><strong>See your top matches</strong>Each one comes with the reasons it matched.</p>
      <p><strong>Decide what to research</strong>This is a starting point, not a verdict.</p>
    </div>
  </section>`;
}

// One question. "selected" is the saved answer for this question, or undefined.
export function questionHtml({ question, number, total, level, selected, canGoBack }) {
  let body;
  if (question.type === 'scale') {
    const chips = [1, 2, 3, 4, 5].map((n) =>
      `<button class="option" role="radio" aria-checked="${selected === n}" data-value="${n}"><span class="chip">${n}</span>${TICK}</button>`).join('');
    body = `<div class="scale" role="radiogroup" aria-label="Answer from 1 to 5">${chips}</div>
      <div class="scale-ends"><span>1 ${esc(question.scale.min)}</span><span>5 ${esc(question.scale.max)}</span></div>`;
  } else {
    const two = question.options.length === 2 ? ' two' : '';
    const cards = question.options.map((o, i) =>
      `<button class="option" role="radio" aria-checked="${selected === o.id}" data-value="${esc(o.id)}"><span class="chip">${i + 1}</span><span>${esc(o.label)}</span>${TICK}</button>`).join('');
    body = `<div class="options${two}" role="radiogroup" aria-label="Answers">${cards}</div>`;
  }
  return `
  <section>
    <div class="meta"><span>Level ${level} / <b>${TYPE_LABEL[question.type]}</b></span><span>Question <b>${pad(number)} / ${total}</b></span></div>
    <h2 class="q-title">${esc(question.text)}</h2>
    <div class="panel">${body}</div>
    <div class="actions">
      <button class="btn btn-quiet" data-action="back" ${canGoBack ? '' : 'disabled'}>Back</button>
      <button class="btn btn-quiet" data-action="skip">Skip</button>
      <button class="btn btn-main" data-action="next" ${selected === undefined ? 'disabled' : ''}>Continue</button>
    </div>
  </section>`;
}

// Update the selected card and the Continue button without redrawing the whole question.
export function markSelected(root, value) {
  root.querySelectorAll('.option').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === String(value))));
  // Keep keyboard focus on the chosen card, so pressing Enter next continues from the answer the person just picked.
  const chosen = [...root.querySelectorAll('.option')].find((b) => b.dataset.value === String(value));
  if (chosen) chosen.focus({ preventScroll: true });
  root.querySelector('[data-action="next"]').disabled = false;
}

export function resultsHtml({ level, ranked, selectedId, answeredCount, skippedCount, conf, nextCount, isFinal, dismissed }) {
  const top = ranked.slice(0, 5);
  const shown = top.find((r) => r.career.id === selectedId) || top[0];
  const rows = top.map((r, i) => `
    <button class="match${i === 0 ? ' top' : ''}" data-action="select-career" data-id="${esc(r.career.id)}" aria-pressed="${r.career.id === shown.career.id}">
      <span class="rank">${i + 1}</span>
      <span><span class="m-name">${esc(r.career.name)}</span><br><span class="m-sum">${esc(r.career.summary)}</span></span>
      <span class="bar"><i style="width:${r.percent}%"></i></span>
      <span class="pct">${r.percent}%</span>
    </button>`).join('');
  const tags = (dir) => shown.why.filter((w) => w.direction === dir).map((w) => `<span class="tag">${esc(w.name)}</span>`).join('');
  const rowsWhy = [];
  if (tags('high')) rowsWhy.push(`<div class="why-row"><span class="why-label">High in your answers and in this role</span><span class="tags">${tags('high')}</span></div>`);
  if (tags('low')) rowsWhy.push(`<div class="why-row"><span class="why-label">Low in your answers, and this role needs little of it</span><span class="tags">${tags('low')}</span></div>`);
  if (!rowsWhy.length) rowsWhy.push('<p class="why-note">No single trait stood out for this match.</p>');
  const evidence = String(shown.career.evidence).trim().replace(/[.]*$/, '.');
  const evidenceLevel = shown.career.confidence.charAt(0).toUpperCase() + shown.career.confidence.slice(1);
  let next;
  if (isFinal) {
    next = skippedCount === 0
      ? '<p class="next-note">You answered all 90 questions. More questions would not change this ranking.</p>'
      : `<p class="next-note">No questions are left to ask. You skipped ${skippedCount} of the 90, so this ranking uses the rest.</p>`;
  } else if (dismissed) {
    next = `<div class="next"><span></span><button class="btn btn-quiet" data-action="deeper">Answer ${nextCount} more questions</button></div>`;
  } else {
    next = `<div class="next"><p class="next-note">${nextCount} more questions would sharpen this result.</p>
      <div><button class="btn btn-quiet" data-action="not-now">Not now</button> <button class="btn btn-main" data-action="deeper">Go deeper</button></div></div>`;
  }
  return `
  <section>
    <div class="meta"><span>Level ${level} / <b>Complete</b></span><span>${answeredCount} answered${skippedCount ? ', ' + skippedCount + ' skipped' : ''}</span></div>
    <h2>Here are the paths worth a closer look.</h2>
    <p class="hint">${esc(conf.message)}</p>
    <div class="results-list">${rows}</div>
    <div class="why">
      <h3>Why ${esc(shown.career.name)} matched</h3>
      <p class="why-note">These are the traits where your answers and this role line up most.</p>
      ${rowsWhy.join('')}
      <div class="why-evidence">
        <span class="why-label">Evidence behind this role's profile: ${esc(evidenceLevel)}</span>
        <p>${esc(evidence)}</p>
      </div>
    </div>
    ${next}
    <div class="results-actions"><button class="btn btn-quiet" data-action="restart">Start over</button></div>
  </section>`;
}

export function errorHtml(message) {
  return `<section class="error"><h2>The quiz could not start.</h2><p class="hint">${esc(message)}</p>
  <p class="hint">If you opened index.html directly from a folder, start a local server instead, for example: python -m http.server</p></section>`;
}
