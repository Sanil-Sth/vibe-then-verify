// ui.js - small shared UI helpers: element builder, icons, toast, bottom sheet, keys, count-up.
// User text is always added with textContent (never innerHTML).

import { fx } from './feedback.js';
import { MAX_AMOUNT } from './money.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

// ---------- element builder ----------
// h('button', { class: 'key', onclick: fn, 'aria-label': 'x' }, 'text', childNode)
export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (name.startsWith('on') && typeof value === 'function') node.addEventListener(name.slice(2), value);
    else if (name === 'class') node.className = value;
    else if (name === 'text') node.textContent = value;
    else node.setAttribute(name, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

// ---------- icons (24x24, stroke only, decorative: the button carries the label) ----------
const ICONS = {
  gear: ['M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  pencil: ['M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z', 'm15 5 4 4'],
  backspace: ['M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z', 'm18 9-6 6', 'm12 9 6 6'],
  left: ['m15 18-6-6 6-6'],
  right: ['m9 18 6-6-6-6'],
  check: ['M20 6 9 17l-5-5'],
  plus: ['M5 12h14', 'M12 5v14'],
};

export function icon(name) {
  const svg = svgEl('svg', {
    viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor',
    'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
  });
  for (const d of ICONS[name]) svg.append(svgEl('path', { d }));
  return svg;
}

export function reducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// ---------- amount typing (shared by the entry screen and the edit sheet) ----------
// Returns the new text, or null when the digit is refused (9 digits max).
export function typeDigit(text, digit) {
  if (text === '' && digit === '0') return text; // no leading zeros: ignore
  if (text.length >= String(MAX_AMOUNT).length) return null;
  return text + digit;
}

export function eraseDigit(text) {
  return text.slice(0, -1);
}

// ---------- keys ----------
// Acts on pointerdown (instant, no wait for the finger to lift). A keyboard "click" is
// handled too. `onPress` is skipped while the wheel is in use (body[data-wheel=on]).
export function makeKey(content, { cls = '', label, onPress, feedback = ['key', 'click'], lockable = true }) {
  const btn = h('button', { type: 'button', class: 'key ' + cls, 'aria-label': label });
  if (content instanceof Node) btn.append(content);
  else btn.textContent = content;
  let fromPointer = false;
  const press = () => {
    if (lockable && document.body.dataset.wheel === 'on') return;
    fx(feedback[0], feedback[1]);
    onPress();
  };
  btn.addEventListener('pointerdown', (ev) => {
    if (ev.button > 0) return;
    fromPointer = true;
    setTimeout(() => { fromPointer = false; }, 400);
    press();
  });
  btn.addEventListener('click', () => {
    if (fromPointer) { fromPointer = false; return; } // already handled on pointerdown
    press();
  });
  return btn;
}

// A 3 x 4 digit pad for sheets: 1-9, blank, 0, backspace.
export function numberPad({ onDigit, onBack }) {
  const pad = h('div', { class: 'numpad' });
  for (const d of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) {
    pad.append(makeKey(d, { label: d, cls: 'num', onPress: () => onDigit(d), lockable: false }));
  }
  pad.append(h('span'));
  pad.append(makeKey('0', { label: '0', cls: 'num', onPress: () => onDigit('0'), lockable: false }));
  pad.append(makeKey(icon('backspace'), { label: 'Backspace', onPress: onBack, lockable: false }));
  return pad;
}

// ---------- screen bar (back, title, settings) used by the sub screens ----------
export function screenBar(title, navigate, withGear = true) {
  const back = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Back to entry', onclick: () => navigate('entry') }, icon('left'));
  const end = withGear
    ? h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Settings', onclick: () => navigate('settings') }, icon('gear'))
    : h('span', { class: 'icon-btn spacer', 'aria-hidden': 'true' });
  return h('header', { class: 'bar' }, back, h('h1', { class: 'bar-title', text: title }), end);
}

// ---------- toast ----------
let toastTimer = 0;

export function toast(message, action) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  clearTimeout(toastTimer);
  root.replaceChildren();
  const box = h('div', { class: 'toast', role: 'status' }, h('span', { class: 'toast-text', text: message }));
  const hide = () => { clearTimeout(toastTimer); box.classList.add('out'); setTimeout(() => box.remove(), 160); };
  if (action) {
    box.append(h('button', {
      type: 'button', class: 'toast-action', text: action.label || 'Undo',
      onclick: () => { hide(); action.run(); },
    }));
  }
  root.append(box);
  toastTimer = setTimeout(hide, action ? 5000 : 2200);
}

// ---------- bottom sheet ----------
// build(sheetEl, close) fills the sheet. Returns { close }.
export function openSheet(title, build) {
  const root = document.getElementById('sheet-root');
  const opener = document.activeElement;
  const backdrop = h('div', { class: 'backdrop' });
  const sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' });
  const wrap = h('div', { class: 'sheet-wrap' }, backdrop, sheet);

  function close() {
    document.removeEventListener('keydown', onKey);
    wrap.classList.remove('open');
    setTimeout(() => wrap.remove(), 200);
    if (opener && opener.focus) opener.focus();
  }
  function onKey(ev) {
    if (ev.key === 'Escape') close();
  }
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', onKey);

  build(sheet, close);
  root.append(wrap);
  requestAnimationFrame(() => { wrap.classList.add('open'); sheet.focus({ preventScroll: true }); });
  return { close };
}

// ---------- count-up ----------
// Counts a number from 0 to `to` in 400ms (ease-out). Skipped for reduced motion.
export function countUp(el, to, format) {
  if (reducedMotion() || to === 0) { el.textContent = format(to); return; }
  const start = performance.now();
  const ms = 400;
  function frame(now) {
    const t = Math.min(1, (now - start) / ms);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = format(Math.round(to * eased));
    if (t < 1 && el.isConnected) requestAnimationFrame(frame);
    else el.textContent = format(to);
  }
  requestAnimationFrame(frame);
}
