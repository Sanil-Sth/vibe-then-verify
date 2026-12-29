// Rebindable keys and the control hint at the bottom of the screen.

import { state } from '../state.js';
import { ARROW_KEYS } from '../config.js';

const keys = {};

const hintEl = document.getElementById('hint');

const normalizeKey = (c) => (c === 'ShiftRight' ? 'ShiftLeft' : c);

const isHeld = (a) => keys[state.bindings[a]] || keys[ARROW_KEYS[a]];

const keyLabel = (c) => c.replace('Key', '').replace('Digit', '').replace('ShiftLeft', 'Shift');

const saveKeys = () => {
  try {
    localStorage.setItem('hatahmi_keys', JSON.stringify(state.bindings));
  } catch (e) {}
  hint();
};

function loadBindings() {
  try {
    Object.assign(state.bindings, JSON.parse(localStorage.getItem('hatahmi_keys') || '{}'));
  } catch (e) {}
  hint();
}

function hint() {
  hintEl.textContent =
    keyLabel(state.bindings.up) +
    keyLabel(state.bindings.left) +
    keyLabel(state.bindings.down) +
    keyLabel(state.bindings.right) +
    ' / arrows move · ' +
    keyLabel(state.bindings.jump) +
    ' jump · ' +
    keyLabel(state.bindings.dash) +
    ' dash · Click or ' +
    keyLabel(state.bindings.attack) +
    ' slash · ' +
    keyLabel(state.bindings.potion) +
    ' potion · Esc menu';
}

export { keys, normalizeKey, isHeld, keyLabel, saveKeys, loadBindings };
