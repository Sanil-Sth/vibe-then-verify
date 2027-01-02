// Name screen and settings menu (resume, restart, controls, about).

import { state } from '../state.js';
import { save } from '../save.js';
import { respawn } from '../core/respawn.js';
import { DEFAULT_BINDINGS } from '../config.js';
import { saveKeys, normalizeKey, keys, keyLabel } from '../input/bindings.js';
import { applyBuffs } from '../player/health.js';
import { dropStick } from '../input/pointer.js';
import { gildDagger } from '../items/sword.js';

const intro = document.getElementById('intro');

const nameIn = document.getElementById('nameIn');

const resetEl = document.getElementById('reset');

const gearEl = document.getElementById('gear');

const card = intro.querySelector('.card');

let rebindingAction = null;

const ACTION_NAMES = [
  ['up', 'Move up'],
  ['down', 'Move down'],
  ['left', 'Move left'],
  ['right', 'Move right'],
  ['jump', 'Jump'],
  ['dash', 'Dash'],
  ['attack', 'Attack (or click)'],
  ['potion', 'Potion'],
];

function initNameScreen() {
  nameIn.value = state.progress.name;
  resetEl.style.display =
    state.progress.name ||
    state.progress.hpB ||
    state.progress.resB ||
    state.progress.sword ||
    state.progress.got.length
      ? 'block'
      : 'none';
  document.getElementById('go').onclick = begin;
  document.getElementById('cancel').onclick = () => {
    nameIn.value = '';
    nameIn.focus();
  };
  nameIn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') begin();
  });
  resetEl.onclick = () => {
    state.progress = {
      name: '',
      hpB: 0,
      resB: 0,
      got: [],
      sword: false,
    };
    save();
    location.reload();
  };
}

function initSettingsMenu() {
  card.addEventListener('click', (e) => {
    const r = e.target.closest('.kr'),
      b = e.target.closest('button[data-a]');
    if (r) {
      rebindingAction = r.dataset.k;
      r.querySelector('kbd').textContent = '…';
      return;
    }
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'resume') closeMenu();
    else if (a === 'yes') {
      closeMenu();
      respawn();
    } else if (a === 'defaults') {
      state.bindings = Object.assign({}, DEFAULT_BINDINGS);
      saveKeys();
      menu('controls');
    } else if (a === 'restart') menu('sure');
    else menu(a);
  });
  addEventListener(
    'keydown',
    (e) => {
      if (!rebindingAction) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.code !== 'Escape') {
        const c = normalizeKey(e.code),
          o = Object.keys(state.bindings).find((k) => state.bindings[k] === c);
        if (o && o !== rebindingAction) state.bindings[o] = state.bindings[rebindingAction];
        state.bindings[rebindingAction] = c;
        saveKeys();
      }
      rebindingAction = null;
      menu('controls');
    },
    true,
  );
  gearEl.onclick = () => {
    if (state.started && !state.isPaused) menu('main');
  };
  if (state.progress.name) {
    intro.style.display = 'none';
    setTimeout(begin, 0);
  }
  setTimeout(() => nameIn.focus(), 50);
  // health, potions, death
}

function begin() {
  const n = nameIn.value.trim().slice(0, 16);
  if (!n) {
    nameIn.focus();
    return;
  }
  state.progress.name = n;
  save();
  state.started = true;
  intro.style.display = 'none';
  gearEl.style.display = 'flex';
  nameIn.blur();
  for (const k in keys) keys[k] = 0;
  state.attackQueued = false;
  applyBuffs(true);
  gildDagger();
}

function menu(v) {
  dropStick();
  intro.style.display = 'flex';
  state.isPaused = true;
  for (const k in keys) keys[k] = 0;
  state.attackQueued = false;
  card.innerHTML =
    v === 'sure'
      ? `<div class='tab'>RESTART</div><div class='sub'>ARE YOU SURE?</div><div class='note'>All progress will be lost.<br>Your buffs will remain.</div><div class='row'><button data-a='yes'>YES</button><button data-a='main' class='alt'>NO</button></div>`
      : v === 'about'
        ? `<div class='tab'>ABOUT</div><div class='note'>HATAHMI is a small action roguelike on floating islands inspired by Kathmandu Durbar Square. Fight the king’s knights, collect buffs and learn who to trust.<br><br>Early build.</div><div class='row'><button data-a='main'>BACK</button></div>`
        : v === 'controls'
          ? `<div class='tab'>CONTROLS</div><div class='klist'>${ACTION_NAMES.map(([a, t]) => `<div class='kr' data-k='${a}'><span>${t}</span><kbd>${keyLabel(state.bindings[a])}</kbd></div>`).join('')}</div><div class='note'>Arrow keys also move. Click an action, then press a key.</div><div class='row'><button data-a='main'>BACK</button><button data-a='defaults' class='alt'>DEFAULTS</button></div>`
          : `<div class='tab'>SETTINGS</div><div class='note'>HP +${state.progress.hpB * 10}% · Resist ${Math.min(70, state.progress.resB * 10)}%${state.progress.sword ? ' · DMG +20%' : ''}</div><div class='col'><button data-a='resume'>RESUME</button><button data-a='restart'>RESTART</button><button data-a='controls'>CONTROLS</button><button data-a='about'>ABOUT</button></div>`;
}

function closeMenu() {
  intro.style.display = 'none';
  state.isPaused = false;
  rebindingAction = null;
}

export { initNameScreen, initSettingsMenu, menu, closeMenu };
