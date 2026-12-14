// main.js: hash routing and the six screens.
// Routes:  #/welcome  #/quiz  #/rating  #/home  #/genz  #/retest

import * as store from './storage.js';
import { createTest, nextQuestion, answer, isDone, finalRating, blendRating, round1 } from './test.js';
import { pickDailyWord } from './words.js';
import * as speech from './speech.js';

const app = document.getElementById('app');
const topbar = document.getElementById('topbar');

let words = [];
let slang = [];
let config = null;
let currentTest = null; // the quiz in progress (lives only in memory)

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- tiny DOM helper (uses textContent, so data can never inject HTML) ----------
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
// Shrink a one-line headline until it fits its box (long words like "pulchritude" must not break in half).
function fitHeadline(el) {
  if (!el) return;
  el.style.fontSize = '';
  let size = parseFloat(getComputedStyle(el).fontSize);
  while (el.scrollWidth > el.clientWidth && size > 28) { size -= 2; el.style.fontSize = size + 'px'; }
}
const go = (route) => { location.hash = '#/' + route; };
const fmt = (n) => n.toFixed(1);

// ---------- helpers about the reader's state ----------
function retestInfo() {
  const st = store.load();
  if (st.rating == null || !st.lastTestDate) return { available: true, daysSince: 0, daysLeft: 0 };
  const daysSince = Math.max(0, store.daysBetween(st.lastTestDate, store.todayString()));
  const daysLeft = Math.max(0, config.retest_after_days - daysSince);
  return { available: daysLeft === 0, daysSince, daysLeft };
}

function editorNote(rating) {
  const level = Math.min(config.scale_max, Math.max(config.scale_min, Math.round(rating)));
  const hit = config.editor_notes.find((n) => level >= n.min_level && level <= n.max_level);
  return hit ? hit.text : '';
}

function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }

// ---------- shell: top bar + screen swap ----------
function renderTopbar(route) {
  const st = store.load();
  if (route === 'welcome' || !st.name) { topbar.replaceChildren(); return; }
  const link = (r, text) => h('a', { href: '#/' + r, class: 'nav__link', 'aria-current': route === r ? 'page' : null }, text);
  topbar.replaceChildren(
    h('header', { class: 'topbar' },
      h('a', { href: '#/home', class: 'topbar__logo', 'aria-label': 'The Nishu Times, front page' },
        h('img', { src: 'assets/nishu-wordmark.png', alt: 'Nishu' })),
      h('nav', { class: 'nav', 'aria-label': 'Sections' },
        link('home', 'Front page'), link('genz', 'Gen Z'), link('retest', 'Retest')),
      st.rating != null ? h('span', { class: 'chip chip--tilt' }, 'LVL ' + fmt(st.rating)) : null)
  );
}

function show(route, title, node) {
  document.body.dataset.route = route;
  document.title = title + ' · The Nishu Times';
  renderTopbar(route);
  app.replaceChildren(node);
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

// ---------- 0. WELCOME ----------
function viewWelcome() {
  const st = store.load();
  const input = h('input', {
    id: 'name', name: 'name', type: 'text', maxlength: '30', autocomplete: 'given-name',
    placeholder: 'your name', value: st.name || '', 'aria-describedby': 'name-help',
  });
  const help = h('p', { id: 'name-help', class: 'fineprint', 'aria-live': 'polite' }, 'Free forever. Saved only on this device.');
  const form = h('form', {
    class: 'subscribe', novalidate: true,
    onsubmit: (e) => {
      e.preventDefault();
      const name = input.value.trim().slice(0, 30);
      if (!name) { help.textContent = 'Please write your name first.'; help.classList.add('is-error'); input.focus(); return; }
      store.patch({ name });
      go(store.load().rating == null ? 'quiz' : 'home');
    },
  },
    h('h2', { class: 'subscribe__title' }, 'Subscribe free'),
    h('label', { for: 'name', class: 'subscribe__label' }, 'Reader name'),
    input,
    h('button', { class: 'btn btn--big', type: 'submit' }, st.name ? 'Continue' : 'Start'),
    help);

  show('welcome', 'Welcome', h('section', { class: 'welcome' },
    h('div', { class: 'welcome__art', role: 'img', 'aria-label': 'Collage of a girl with a TV for a head walking past torn newspaper' }),
    h('header', { class: 'welcome__head' },
      h('h1', { class: 'welcome__logo' },
        h('img', { src: 'assets/nishu-wordmark.png', alt: 'Nishu' })),
      h('p', { class: 'welcome__tag label' }, 'one word a day. your level.')),
    form));
  setTimeout(() => input.focus({ preventScroll: true }), 0);
}

// ---------- 2. DAILY QUIZ (placement test) ----------
function viewQuiz() {
  const st = store.load();
  if (st.rating != null && !retestInfo().available) { go('retest'); return; } // too early to retest
  if (!currentTest) currentTest = createTest(words, config);
  const t = currentTest;
  const isRetest = st.rating != null;

  const root = h('section', { class: 'quiz' });
  show('quiz', isRetest ? 'Retest' : 'Daily quiz', root);

  function draw() {
    const q = nextQuestion(t);
    if (!q) { finish(); return; } // ran out of words (tiny word list): end early
    const n = t.results.length + 1;
    let answered = false;

    const nextBtn = h('button', { class: 'btn btn--big quiz__next', type: 'button', hidden: true,
      onclick: () => (isDone(t) ? finish() : draw()) }, n === t.total ? 'See my rating →' : 'Next →');

    const opts = q.options.map((o, i) => {
      const btn = h('button', { class: 'answer', type: 'button', 'data-i': i,
        onclick: () => choose(i) },
        h('span', { class: 'answer__letter', 'aria-hidden': 'true' }, 'ABCD'[i]),
        h('span', { class: 'answer__text' }, o.text),
        h('span', { class: 'answer__mark', 'aria-hidden': 'true' }));
      return btn;
    });

    const live = h('p', { class: 'quiz__feedback', 'aria-live': 'polite' });

    function choose(i) {
      if (answered) return;
      answered = true;
      const res = answer(t, i);
      opts.forEach((b, j) => {
        b.disabled = true;
        if (j === res.correctIndex) { b.classList.add('is-correct'); b.querySelector('.answer__mark').textContent = '✓'; }
        else if (j === i) { b.classList.add('is-wrong'); b.querySelector('.answer__mark').textContent = '✗'; }
      });
      live.textContent = res.correct ? 'Correct.' : 'Not quite. The right meaning is marked.';
      nextBtn.hidden = false;
      nextBtn.focus();
    }

    // keyboard: 1-4 or A-D picks an answer
    document.onkeydown = (e) => {
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toUpperCase();
      let i = '1234'.indexOf(k);
      if (i < 0) i = 'ABCD'.indexOf(k);
      if (i >= 0) choose(i);
    };

    root.replaceChildren(
      h('div', { class: 'quiz__panel' },
        h('p', { class: 'label label--tilt' }, isRetest ? 'The retest' : 'The daily quiz'),
        h('p', { class: 'quiz__count' }, `Question ${n} of ${t.total}`),
        h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': t.total, 'aria-valuenow': n - 1 },
          h('div', { class: 'bar__fill', style: `width:${((n - 1) / t.total) * 100}%` })),
        h('div', { class: 'quiz__word' },
          h('h1', { class: 'quiz__wordtext' }, q.word.word),
          h('span', { class: 'quiz__dot', 'aria-hidden': 'true' })),
        h('p', { class: 'quiz__prompt' }, 'Pick the meaning'),
        h('div', { class: 'answers' }, opts),
        live,
        nextBtn));
    window.scrollTo(0, 0);
  }

  function finish() {
    const result = finalRating(t);                       // this test's score
    const old = store.load().rating;                     // null on the very first test
    const next = blendRating(old, result, config);       // Elo-style blend
    const today = store.todayString();
    const st2 = store.load();
    store.patch({
      previousRating: old,
      rating: next,
      lastChange: old == null ? null : round1(next - old),
      lastTestDate: today,
      history: [...st2.history, { date: today, test: result, rating: next }].slice(-50),
    });
    currentTest = null;
    go('rating');
  }

  draw();
}

// ---------- 3. RATING (market report) ----------
function viewRating() {
  const st = store.load();
  if (st.rating == null) { go('quiz'); return; }
  const change = st.lastChange;
  let changeText, changeClass = '';
  if (change == null) changeText = 'First reading. This is your starting level.';
  else if (change > 0) { changeText = `▲ +${fmt(change)} since last test`; changeClass = 'is-up'; }
  else if (change < 0) { changeText = `▼ −${fmt(Math.abs(change))} since last test`; changeClass = 'is-down'; }
  else changeText = '■ No change since last test';

  show('rating', 'Your rating', h('section', { class: 'rating' },
    h('header', { class: 'rating__head' },
      h('img', { class: 'rating__deco', src: 'assets/nishu-wordmark-light.png', alt: '' }),
      h('p', { class: 'label label--tilt' }, 'The market report'),
      h('p', { class: 'rating__sub' }, 'your level today')),
    h('div', { class: 'rating__stage' },
      h('div', { class: 'rating__circle', 'aria-hidden': 'true' }),
      h('p', { class: 'rating__number', 'aria-label': `Your level is ${fmt(st.rating)} out of ${config.scale_max}` }, fmt(st.rating)),
      h('p', { class: 'rating__scale' }, `out of ${config.scale_max}`)),
    h('p', { class: 'rating__change ' + changeClass }, changeText),
    h('aside', { class: 'note' },
      h('p', { class: 'note__kicker' }, 'Editor’s note'),
      h('p', { class: 'note__text' }, editorNote(st.rating))),
    h('a', { class: 'btn btn--big', href: '#/home' }, 'Read today’s word →')));
}

// ---------- 1. FRONT PAGE ----------
function viewHome() {
  const st0 = store.load();
  if (st0.rating == null) { go('quiz'); return; }
  const today = store.todayString();
  store.touchVisit(today);
  const { word, patch } = pickDailyWord(words, store.load(), config, today);
  if (patch) store.patch(patch);
  const st = store.load();
  const rt = retestInfo();

  const issue = st.firstVisitDate ? store.daysBetween(st.firstVisitDate, today) + 1 : 1;
  const longDate = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const listen = speech.supported
    ? h('button', { class: 'btn btn--small', type: 'button', onclick: () => speech.speak(word.word),
        'aria-label': `Listen to the pronunciation of ${word.word}` }, '🔊 Listen')
    : null; // no speech support: no button

  const tag = (arr) => h('ul', { class: 'tags' }, arr.map((x) => h('li', {}, x)));

  const article = h('article', { class: 'front' },
    h('header', { class: 'masthead' },
      // "THE [NISHU wordmark image] TIMES": the image replaces the word Nishu, so it appears only once
      h('h1', { class: 'masthead__logo' },
        h('span', { class: 'masthead__times' }, 'The'),
        h('img', { src: 'assets/nishu-wordmark.png', alt: 'Nishu' }),
        h('span', { class: 'masthead__times' }, 'Times')),
      h('p', { class: 'dateline' },
        h('span', {}, `Vol 01 · No. ${issue}`), h('span', {}, longDate), h('span', {}, `Prepared for ${st.name || 'you'}`))),
    h('p', { class: 'badge' }, `LVL ${fmt(st.rating)} · ${plural(st.streak || 1, 'day')} streak`),

    h('section', { class: 'hero' },
      h('div', { class: 'hero__art', role: 'img', 'aria-label': 'Collage of an open book with newsprint scraps rising from it' }),
      h('div', { class: 'hero__copy' },
        h('p', { class: 'label label--tilt' }, 'Word of the day'),
        h('h2', { class: 'headline' }, word.word),
        h('p', { class: 'pron' }, h('span', {}, `/${word.pronunciation}/`), h('em', {}, word.part_of_speech), listen),
        h('p', { class: 'lede' }, word.meaning))),

    h('div', { class: 'columns' },
      h('blockquote', { class: 'pull' }, h('p', {}, word.example)),
      h('aside', { class: 'sidebar' },
        h('h3', { class: 'sidebar__title' }, 'Same & opposite'),
        h('p', { class: 'sidebar__row' }, h('strong', {}, 'Synonym'), tag(word.synonym)),
        h('p', { class: 'sidebar__row' }, h('strong', {}, 'Antonym'), tag(word.antonym))),
      h('p', { class: 'origin' }, h('strong', {}, 'Origin: '), word.origin)),

    h('div', { class: 'front__links' },
      h('a', { class: 'btn btn--big btn--tilt', href: '#/genz' }, 'Gen Z supplement'),
      h('a', { class: 'textlink', href: '#/retest' },
        rt.available ? 'Breaking: your retest is ready →' : `Retest in ${plural(rt.daysLeft, 'day')} →`)));
  show('home', 'Front page', article);
  fitHeadline(article.querySelector('.headline'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitHeadline(document.querySelector('.headline')));
}

// ---------- 5. GEN Z SUPPLEMENT ----------
function viewGenz() {
  let tone = 'all';
  const tones = ['all', 'playful', 'positive', 'negative', 'neutral'];
  const list = h('ol', { class: 'tiles' });
  const status = h('p', { class: 'genz__status', 'aria-live': 'polite' });

  function tile(s) {
    const front = h('span', { class: 'tile__face tile__front' },
      h('span', { class: 'tile__headline' }, s.headline), h('span', { class: 'tile__hint' }, 'tap to flip'));
    const back = h('span', { class: 'tile__face tile__back' },
      h('span', { class: 'tile__term' }, `${s.term} = ${s.english_equivalent}`),
      h('span', { class: 'tile__meaning' }, s.meaning),
      h('span', { class: 'tile__example' }, `“${s.example}”`),
      h('span', { class: 'tile__vibe' }, h('b', {}, 'Vibe check: '), s.vibe_check));
    const btn = h('button', { class: 'tile', type: 'button', 'aria-pressed': 'false', 'data-id': s.id, 'data-tone': s.tone }, front, back);
    btn.addEventListener('click', () => flip(btn));
    return h('li', { class: 'tiles__item' }, btn);
  }
  function flip(btn, force) {
    const on = force != null ? force : btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('is-flipped', on);
  }
  function renderList() {
    const shown = slang.filter((s) => tone === 'all' || s.tone === tone);
    list.replaceChildren(...shown.map(tile));
    status.textContent = `${shown.length} of ${slang.length} terms`;
  }
  const filters = h('div', { class: 'filters', role: 'group', 'aria-label': 'Filter by tone' },
    tones.map((t) => h('button', { class: 'chip chip--btn', type: 'button', 'aria-pressed': String(t === tone), 'data-tone': t,
      onclick: (e) => {
        tone = t; renderList();
        filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tone === tone)));
      } }, t)));

  function random() {
    const pick = slang[Math.floor(Math.random() * slang.length)];
    if (tone !== 'all' && pick.tone !== tone) {          // the term is hidden by the filter: clear the filter
      tone = 'all'; renderList();
      filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tone === 'all')));
    }
    list.querySelectorAll('.tile.is-flipped').forEach((b) => flip(b, false));
    const btn = list.querySelector(`[data-id="${pick.id}"]`);
    flip(btn, true);
    btn.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
    btn.focus({ preventScroll: true });
  }

  renderList();
  show('genz', 'Gen Z supplement', h('section', { class: 'genz' },
    h('div', { class: 'genz__art', role: 'img', 'aria-label': 'Collage of a hand holding a loud megaphone' }),
    h('div', { class: 'genz__body' },
      h('header', { class: 'genz__head' },
        h('h1', { class: 'genz__title' }, 'Weekend Rizz'),
        h('p', { class: 'label label--tilt' }, 'Tabloid edition')),
      h('p', { class: 'genz__help' }, 'Tap a headline to flip it: meaning, example, vibe check.'),
      h('div', { class: 'genz__bar' },
        h('button', { class: 'btn', type: 'button', onclick: random }, 'Random one'), status),
      filters,
      list)));
}

// ---------- 6. RETEST ----------
function viewRetest() {
  const st = store.load();
  if (st.rating == null) { go('quiz'); return; }
  const rt = retestInfo();
  const pct = Math.min(100, Math.round((rt.daysSince / config.retest_after_days) * 100));
  const button = rt.available
    ? h('a', { class: 'btn btn--big', href: '#/quiz' }, 'Retest')
    : h('button', { class: 'btn btn--big', type: 'button', disabled: true }, 'Retest');
  const past = st.history.slice(-5).reverse();

  show('retest', 'Retest', h('section', { class: 'retest' },
    h('p', { class: 'breaking' }, h('span', { class: 'breaking__dot', 'aria-hidden': 'true' }), 'Breaking news'),
    h('p', { class: 'retest__since' }, st.lastTestDate
      ? (rt.daysSince === 0 ? 'You took your last test today' : `${plural(rt.daysSince, 'day')} since your last test`)
      : 'You have not taken a test yet'),
    h('div', { class: 'retest__box' }, h('h1', {}, 'Ready to level up?')),
    h('div', { class: 'retest__action' },
      button,
      h('p', { class: 'retest__state' }, rt.available ? 'ready now →' : `not yet → ${plural(rt.daysLeft, 'day')} to go`)),
    h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': config.retest_after_days,
      'aria-valuenow': Math.min(rt.daysSince, config.retest_after_days), 'aria-label': 'Days until retest' },
      h('div', { class: 'bar__fill', style: `width:${pct}%` })),
    h('p', { class: 'retest__level' }, `current level: ${fmt(st.rating)}`),
    h('p', { class: 'fineprint' }, `A retest only nudges your level (it blends with your old rating), so one lucky guess cannot swing it. Available every ${config.retest_after_days} days.`),
    past.length > 1
      ? h('div', { class: 'history' },
          h('h2', {}, 'Past readings'),
          h('ul', {}, past.map((p) => h('li', {}, h('span', {}, p.date), h('strong', {}, fmt(p.rating))))))
      : null,
    h('p', { class: 'fineprint' }, h('button', { class: 'textlink', type: 'button', onclick: () => {
      if (confirm('Erase your name, rating and word history from this device?')) { store.reset(); go('welcome'); }
    } }, 'Start over (erase my data)'))));
}

// ---------- router ----------
function route() {
  if (!config) return;
  const name = (location.hash.replace(/^#\/?/, '') || '').split('?')[0];
  const st = store.load();
  document.onkeydown = null;                                     // quiz shortcuts only live on the quiz screen
  if (name !== 'quiz') currentTest = null;                       // leaving the quiz drops the unfinished test

  if (!st.name && name !== 'welcome') { go('welcome'); return; } // empty storage: always start at the welcome screen
  const views = { welcome: viewWelcome, quiz: viewQuiz, rating: viewRating, home: viewHome, genz: viewGenz, retest: viewRetest };
  if (!views[name]) { go(st.name ? (st.rating == null ? 'quiz' : 'home') : 'welcome'); return; }
  if (st.name && st.rating == null && !['quiz', 'welcome'].includes(name)) { go('quiz'); return; } // must take the first test
  views[name]();
}

// ---------- boot ----------
async function boot() {
  app.replaceChildren(h('p', { class: 'loading' }, 'Printing today’s edition…'));
  try {
    const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
    [words, slang, config] = await Promise.all([get('data/words.json'), get('data/slang.json'), get('data/config.json')]);
  } catch (e) {
    app.replaceChildren(h('div', { class: 'fatal' },
      h('h1', {}, 'Press stopped'),
      h('p', {}, 'The word list could not be loaded. Check your connection and reload. (Opening index.html directly from a folder will not work; use a web server.)')));
    return;
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', () => fitHeadline(document.querySelector('.headline')));
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline support is optional */ });
  }
}
boot();
