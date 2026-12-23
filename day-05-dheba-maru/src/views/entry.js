// views/entry.js - the home screen: amount, wheel, keypad, payment slider, Enter.
// The draft (amount, type, tag, method, remark) lives in app.draft so it survives screen changes.

import { h, svgEl, icon, makeKey, typeDigit, eraseDigit, toast, openSheet, reducedMotion } from '../ui.js';
import { formatNumber, shortDate, localDate, newId, METHODS, METHOD_LABELS, tagList, tagLabel } from '../money.js';
import { createWheel, mod } from '../wheel.js';
import { fx, haptic } from '../feedback.js';

const ENTER_LOCK_MS = 300; // ignore a second tap on Enter for a moment
const CHECK_MS = 600;

// ---- the half-ring arc that shows 4 tag labels while the wheel is in use ----
const ARC = { cx: 160, cy: 124, outer: 118, inner: 50, labelR: 84 };

function sector(a0, a1) {
  const pt = (r, a) => [ARC.cx + r * Math.cos((a * Math.PI) / 180), ARC.cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = pt(ARC.outer, a0);
  const [x1, y1] = pt(ARC.outer, a1);
  const [x2, y2] = pt(ARC.inner, a1);
  const [x3, y3] = pt(ARC.inner, a0);
  return `M${x0} ${y0}A${ARC.outer} ${ARC.outer} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${ARC.inner} ${ARC.inner} 0 0 0 ${x3} ${y3}Z`;
}

const ARC_POOL = 6; // labels kept on the ring: enough to cover the visible window plus the ones fading in and out
const clamp01 = (x) => Math.max(0, Math.min(1, x));

function buildArc() {
  const svg = svgEl('svg', { viewBox: '0 0 320 128', class: 'arc-svg', 'aria-hidden': 'true' });
  for (let k = 0; k < 4; k++) {
    const a0 = 180 + k * 45; // 180 = left, 270 = top, 360 = right
    svg.append(svgEl('path', { d: sector(a0, a0 + 45), class: 'arc-slot' + (k === 1 ? ' hi' : '') }));
  }
  const labels = [];
  for (let i = 0; i < ARC_POOL; i++) {
    const t = svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'arc-label', opacity: 0 });
    svg.append(t);
    labels.push(t);
  }
  return { svg, labels };
}

export function renderEntry(root, app) {
  const draft = app.draft;
  let enterLocked = false;
  let wheelActive = false;
  let arcPos = 0; // where the arc is turned to, in tag steps (a decimal while moving)
  let arcStart = 0; // tag index when the finger went down
  let arcRaf = 0;

  const list = () => tagList(draft.get().type, app.settings);
  const safeIndex = () => Math.min(draft.get().tagIndex, list().length - 1);

  // ---------- build the DOM ----------
  const gear = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Settings', onclick: () => app.navigate('settings') }, icon('gear'));
  const top = h('header', { class: 'top' }, h('h1', { class: 'wordmark', text: 'dheba.maru' }), gear);

  const status = h('button', { class: 'statusline', type: 'button', onclick: () => app.navigate('reports') }, h('span', { class: 'statusbar' }));

  const optE = h('button', { class: 'opt', type: 'button', role: 'radio', onclick: () => setType('e') }, h('span', { class: 'dot e' }), 'Expense');
  const optI = h('button', { class: 'opt', type: 'button', role: 'radio', onclick: () => setType('i') }, h('span', { class: 'dot i' }), 'Income');
  const toggle = h('div', { class: 'toggle', role: 'radiogroup', 'aria-label': 'Entry type' }, optE, optI);

  const amountEl = h('span', { class: 'amount' });
  const amountLine = h('div', { class: 'amount-line' }, amountEl);
  const tagBtn = h('button', { class: 'tagname', type: 'button', 'aria-label': 'Choose tag from list', onclick: openTagList });
  const methodLabel = h('span', { class: 'method-label' });
  const checkEl = h('span', { class: 'check-badge', 'aria-hidden': 'true' }, icon('check'));
  const display = h('section', { class: 'display', 'aria-label': 'Amount' },
    h('div', { class: 'disp-left' }, h('span', { class: 'cur', text: 'NPR' }), methodLabel),
    h('div', { class: 'disp-right' }, amountLine, tagBtn),
    checkEl);

  // zone: latest entry / remark field / arc, one visible at a time
  const latestText = h('span', { class: 'latest-text' });
  const undoBtn = h('button', { class: 'link-btn', type: 'button', text: 'Undo', onclick: undoLatest });
  const latestPane = h('div', { class: 'pane latest' }, latestText, undoBtn);
  const remark = h('input', {
    class: 'remark-input', type: 'text', maxlength: '80', autocomplete: 'off',
    placeholder: 'Add a remark (optional)', 'aria-label': 'Remark',
  });
  const remarkPane = h('div', { class: 'pane remark' }, remark);
  const arc = buildArc();
  const arcPane = h('div', { class: 'pane arc' }, arc.svg);
  const zone = h('div', { class: 'zone', 'data-mode': 'latest' }, latestPane, remarkPane, arcPane);

  // keypad
  const ringSvg = svgEl('svg', { viewBox: '0 0 100 100', class: 'dial-ring', 'aria-hidden': 'true' });
  ringSvg.append(svgEl('circle', { cx: 50, cy: 50, r: 48, class: 'ring-bg' }));
  for (let i = 0; i < 36; i++) {
    const long = i % 3 === 0; // a longer tick every 30 degrees = one notch
    const a = (i * 10 * Math.PI) / 180;
    const r1 = 44, r2 = long ? 37 : 40;
    ringSvg.append(svgEl('line', {
      x1: 50 + r1 * Math.sin(a), y1: 50 - r1 * Math.cos(a), x2: 50 + r2 * Math.sin(a), y2: 50 - r2 * Math.cos(a),
      class: 'tick' + (long ? ' long' : ''),
    }));
  }
  ringSvg.append(svgEl('circle', { cx: 50, cy: 11.5, r: 2.2, class: 'home-dot' }));
  const dial = h('div', { class: 'dial', role: 'spinbutton', tabindex: '0', 'aria-label': 'Tag wheel', 'aria-valuemin': '0' },
    ringSvg, h('span', { class: 'dial-hub' }), h('span', { class: 'dial-mark' }));

  const digitKey = (d) => makeKey(d, { cls: 'num', label: d, onPress: () => pressDigit(d), feedback: ['key', 'click'] });
  const pad = h('div', { class: 'pad' },
    ...['1', '2', '3', '4'].map(digitKey), dial, ...['5', '6', '7', '8', '9', '0'].map(digitKey));

  // payment slider
  const knob = h('span', { class: 'knob' });
  const track = h('div', { class: 'track' }, h('span', { class: 'rail' }), ...METHODS.map((m, i) => h('span', { class: 'notch', style: `left:${i * 50}%` })), knob);
  const methodBtns = METHODS.map((m, i) => h('button', {
    class: 'lbl', type: 'button', role: 'radio', style: `left:${i * 50}%`, text: METHOD_LABELS[m], onclick: () => chooseMethod(m),
  }));
  const slider = h('div', { class: 'slider' }, track, h('div', { class: 'labels', role: 'radiogroup', 'aria-label': 'Payment method' }, ...methodBtns));

  // bottom row
  const pencil = makeKey(icon('pencil'), { cls: 'tool', label: 'Add remark', onPress: toggleRemark, feedback: ['key', 'click'], lockable: false });
  const back = makeKey(icon('backspace'), { cls: 'tool', label: 'Backspace', onPress: backspace, feedback: [null, 'click'] });
  const enterKey = makeKey('Enter', { cls: 'enter', label: 'Enter: save entry', onPress: doEnter, feedback: [null, null] });
  const row5 = h('div', { class: 'row5' }, pencil, back, enterKey);

  const foot = h('nav', { class: 'foot', 'aria-label': 'More screens' },
    h('a', { href: '#statement', text: 'Statement' }), h('a', { href: '#reports', text: 'Reports' }));

  root.classList.add('entry');
  root.append(top, status, toggle, display, zone, pad, slider, row5, foot);

  // ---------- wheel ----------
  const wheel = createWheel(dial, ringSvg, {
    count: () => list().length,
    index: () => safeIndex(),
    onStart() {
      cancelAnimationFrame(arcRaf);
      wheelActive = true;
      arcStart = safeIndex();
      arcPos = arcStart;
      drawArc(arcPos);
      renderZone();
    },
    onMove(offset) {
      arcPos = arcStart + offset; // the labels follow the finger exactly
      drawArc(arcPos);
    },
    onChange(index) {
      draft.set({ tagIndex: index });
      fx('wheel', 'tick');
    },
    onEnd(steps) {
      glideArc(arcStart + steps); // ease the labels onto the chosen tag
      wheelActive = false;
      renderZone();
    },
  });
  wheel.reset(safeIndex());

  // Draw the labels on a circle. Tag number k sits (k - pos) slots away from the highlight,
  // and each slot is 45 degrees of the half-ring. Because pos is a decimal while the finger
  // moves, the labels travel along the curve instead of jumping.
  function drawArc(pos) {
    const l = list();
    const base = Math.floor(pos);
    arc.labels.forEach((el, i) => {
      const k = base - 2 + i; // tag number on the (unwrapped) ring
      const d = k - pos; // slots away from the highlight (d = 0)
      const angle = 247.5 + d * 45; // 247.5 = middle of the highlighted slot
      const rad = (angle * Math.PI) / 180;
      const x = ARC.cx + ARC.labelR * Math.cos(rad);
      const y = ARC.cy + ARC.labelR * Math.sin(rad);
      const tilt = (angle - 270) * 0.8; // text leans along the curve (a little less than full, so it stays readable)
      const strength = clamp01(1 - Math.abs(d)); // 1 on the highlight, 0 one slot away
      const visible = clamp01((2 - Math.abs(d - 0.5)) / 0.5); // fades at both ends of the half-ring
      const label = l[mod(k, l.length)].label;
      if (el.textContent !== label) el.textContent = label;
      el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(1 + 0.15 * strength).toFixed(3)})`);
      el.setAttribute('opacity', visible.toFixed(2));
      el.classList.toggle('hi', strength > 0.5);
    });
  }

  // Animate the arc from where it is to a whole step (ease-out, about 140ms).
  function glideArc(target) {
    cancelAnimationFrame(arcRaf);
    const from = arcPos;
    const t0 = performance.now();
    const ms = reducedMotion() ? 0 : 140;
    function frame(now) {
      const t = ms ? Math.min(1, (now - t0) / ms) : 1;
      arcPos = from + (target - from) * (1 - Math.pow(1 - t, 3));
      drawArc(arcPos);
      if (t < 1) arcRaf = requestAnimationFrame(frame);
    }
    arcRaf = requestAnimationFrame(frame);
  }

  // ---------- render helpers (each touches only its own nodes) ----------
  function renderAmount(prevText) {
    const text = draft.get().amount;
    const shown = text ? formatNumber(Number(text)) : '0';
    amountEl.classList.toggle('empty', !text);
    amountEl.dataset.size = shown.length <= 8 ? 'l' : shown.length <= 10 ? 'm' : 's';
    amountEl.replaceChildren();
    if (text.length > (prevText || '').length && shown.length > 1) {
      // newest digit slides up and fades in
      amountEl.append(shown.slice(0, -1), h('span', { class: 'pop', text: shown.slice(-1) }));
    } else {
      amountEl.append(shown);
      if (text.length < (prevText || '').length && text) {
        amountEl.classList.remove('nudge');
        void amountEl.offsetWidth;
        amountEl.classList.add('nudge');
      }
    }
    enterKey.classList.toggle('dim', !text);
  }

  function renderType() {
    const t = draft.get().type;
    optE.classList.toggle('on', t === 'e');
    optI.classList.toggle('on', t === 'i');
    optE.setAttribute('aria-checked', String(t === 'e'));
    optI.setAttribute('aria-checked', String(t === 'i'));
    root.dataset.type = t;
  }

  function renderTag() {
    const l = list();
    const i = safeIndex();
    tagBtn.textContent = l[i].label;
    tagBtn.classList.remove('fade');
    void tagBtn.offsetWidth;
    tagBtn.classList.add('fade');
    dial.setAttribute('aria-valuenow', String(i));
    dial.setAttribute('aria-valuemax', String(l.length - 1));
    dial.setAttribute('aria-valuetext', l[i].label);
  }

  function renderMethod() {
    const m = draft.get().method;
    const idx = METHODS.indexOf(m);
    knob.style.left = idx * 50 + '%';
    methodLabel.textContent = METHOD_LABELS[m];
    methodBtns.forEach((b, i) => {
      b.setAttribute('aria-checked', String(i === idx));
      b.classList.toggle('on', i === idx);
    });
  }

  function renderZone() {
    zone.dataset.mode = wheelActive ? 'arc' : draft.get().remarkOpen ? 'remark' : 'latest';
    pencil.setAttribute('aria-pressed', String(draft.get().remarkOpen));
    pencil.classList.toggle('active', draft.get().remarkOpen);
    // hidden panes must not be reachable by keyboard
    remark.tabIndex = zone.dataset.mode === 'remark' ? 0 : -1;
    undoBtn.tabIndex = zone.dataset.mode === 'latest' ? 0 : -1;
  }

  function renderLatest() {
    const e = app.latest();
    if (!e) {
      latestText.textContent = 'No entries yet. Type an amount and press Enter.';
      undoBtn.hidden = true;
      return;
    }
    latestText.replaceChildren(
      h('span', { class: 'l-date', text: shortDate(e.date) }),
      h('span', { class: 'l-amt' + (e.type === 'i' ? ' inc' : ''), text: (e.type === 'i' ? '+' : '') + formatNumber(e.amount) }),
      h('span', { class: 'l-tag', text: tagLabel(e.type, e.tag, app.settings) }),
      h('span', { class: 'l-method', text: METHOD_LABELS[e.method] }));
    undoBtn.hidden = false;
  }

  function renderStatus() {
    const g = app.goal();
    status.hidden = !g;
    if (!g) return;
    status.dataset.state = g.status;
    status.setAttribute('aria-label', 'Savings goal: ' + g.text + '. Open reports.'); // status is never colour-only
    status.title = g.text;
  }

  // ---------- actions ----------
  function shake() {
    if (reducedMotion()) {
      display.classList.remove('flash'); void display.offsetWidth; display.classList.add('flash');
      return;
    }
    display.classList.remove('shake'); void display.offsetWidth; display.classList.add('shake');
  }

  function pressDigit(d) {
    const next = typeDigit(draft.get().amount, d);
    if (next === null) { shake(); haptic('error'); return; } // already 9 digits
    if (next !== draft.get().amount) draft.set({ amount: next });
  }

  function backspace() {
    const cur = draft.get().amount;
    if (cur) draft.set({ amount: eraseDigit(cur) });
  }

  function setType(t) {
    if (draft.get().type === t) return;
    fx('toggle', 'click');
    draft.set({ type: t, tagIndex: 0 }); // other list, back to its first tag; amount is kept
    wheel.reset(0);
  }

  function chooseMethod(m) {
    if (draft.get().method === m) return;
    fx('snap', 'click');
    draft.set({ method: m });
  }

  function toggleRemark() {
    const open = !draft.get().remarkOpen;
    draft.set({ remarkOpen: open });
    if (open) setTimeout(() => remark.focus(), 60);
  }

  function openTagList() {
    openSheet('Choose tag', (sheet, close) => {
      const l = list();
      sheet.append(h('h2', { class: 'sheet-title', text: 'Tag' }));
      const grid = h('div', { class: 'chips' });
      l.forEach((t, i) => {
        grid.append(h('button', {
          type: 'button', class: 'chip' + (i === safeIndex() ? ' on' : ''), text: t.label,
          onclick: () => { draft.set({ tagIndex: i }); wheel.reset(i); close(); },
        }));
      });
      sheet.append(grid);
    });
  }

  function doEnter() {
    if (enterLocked) return;
    const d = draft.get();
    const amount = Number(d.amount) || 0;
    if (amount <= 0) { shake(); haptic('error'); return; }
    fx('save', 'thud');
    enterLocked = true;
    setTimeout(() => { enterLocked = false; }, ENTER_LOCK_MS);

    const now = new Date();
    const entry = {
      id: newId(), ts: now.getTime(), date: localDate(now), type: d.type, amount,
      tag: list()[safeIndex()].key, remark: d.remark.trim().slice(0, 80), method: d.method,
    };
    app.addEntry(entry);
    app.updateSettings({ lastMethod: d.method });

    // the old amount slides up and fades while the display resets
    const ghost = h('span', { class: 'amount ghost', text: formatNumber(amount), 'data-size': amountEl.dataset.size });
    amountLine.append(ghost);
    setTimeout(() => ghost.remove(), 160);
    checkEl.classList.add('show');
    setTimeout(() => checkEl.classList.remove('show'), CHECK_MS);

    draft.set({ amount: '', tagIndex: 0, remark: '', remarkOpen: false }); // type and method stay
    wheel.reset(0);
    renderLatest();
    renderStatus();
    toast('Saved');
  }

  function undoLatest() {
    const e = app.latest();
    if (!e) return;
    const removed = app.removeEntry(e.id);
    if (!removed) return;
    fx('undo');
    latestPane.classList.add('collapse');
    setTimeout(() => { latestPane.classList.remove('collapse'); renderLatest(); renderStatus(); }, reducedMotion() ? 0 : 150);
    toast('Entry removed', {
      label: 'Undo',
      run: () => { app.insertEntryAt(removed.entry, removed.index); renderLatest(); renderStatus(); },
    });
  }

  // ---------- events ----------
  remark.addEventListener('input', () => draft.set({ remark: remark.value }));
  remark.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); doEnter(); } });

  // Slider: drag the knob; on release it snaps to the nearest of the 3 notches.
  track.addEventListener('pointerdown', (ev) => {
    track.setPointerCapture(ev.pointerId);
    track.classList.add('drag');
    dragTo(ev);
  });
  track.addEventListener('pointermove', (ev) => { if (track.classList.contains('drag')) dragTo(ev); });
  const endDrag = (ev) => {
    if (!track.classList.contains('drag')) return;
    track.classList.remove('drag');
    const idx = Math.round(fraction(ev) * 2);
    knob.style.left = idx * 50 + '%'; // spring back onto the notch
    chooseMethod(METHODS[idx]);
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  function fraction(ev) {
    const rail = track.getBoundingClientRect();
    return Math.max(0, Math.min(1, (ev.clientX - rail.left) / rail.width));
  }
  function dragTo(ev) {
    knob.style.left = fraction(ev) * 100 + '%';
  }

  // ---------- keep the screen in sync with the draft ----------
  const unsubscribe = draft.subscribe((s, p) => {
    if (s.amount !== p.amount) renderAmount(p.amount);
    if (s.type !== p.type) renderType();
    if (s.type !== p.type || s.tagIndex !== p.tagIndex) renderTag();
    if (s.method !== p.method) renderMethod();
    if (s.remarkOpen !== p.remarkOpen) renderZone();
    if (s.remark !== p.remark && remark.value !== s.remark) remark.value = s.remark;
  });

  // first paint
  draft.set({ tagIndex: safeIndex() });
  remark.value = draft.get().remark;
  renderAmount(draft.get().amount); // same text as "before": no pop animation on first paint
  renderType();
  renderTag();
  renderMethod();
  renderZone();
  renderLatest();
  renderStatus();

  return () => {
    unsubscribe();
    cancelAnimationFrame(arcRaf);
    delete document.body.dataset.wheel;
  };
}
