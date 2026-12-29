// Keyboard and mouse. Jump and dash are buffered for 0.12 s so early presses count.

import { state } from '../state.js';
import { normalizeKey, keys } from './bindings.js';
import { closeMenu, menu } from '../ui/menu.js';
import { drink, hurt } from '../player/health.js';

const pointerAim = new THREE.Vector2();

const point = (e) =>
  pointerAim.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);

function initGameKeys() {
  addEventListener('keydown', (e) => {
    if (!state.started || state.isPaused) return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    const c = normalizeKey(e.code);
    if (!e.repeat) {
      if (c === state.bindings.jump) state.jumpBuffer = 0.12;
      if (c === state.bindings.dash) state.dashBuffer = 0.12;
    }
    keys[e.code] = 1;
  });
  addEventListener('keyup', (e) => {
    keys[e.code] = 0;
    if (normalizeKey(e.code) === state.bindings.jump && state.verticalSpeed > 0)
      state.verticalSpeed *= 0.5;
  });
  addEventListener('blur', () => {
    for (const k in keys) keys[k] = 0;
  });
  addEventListener('mousemove', point);
  addEventListener('mousedown', (e) => {
    if (!state.started || state.isPaused || e.target.closest('#intro,#gear')) return;
    point(e);
    state.attackQueued = true;
    state.seen = true;
  });
}

function trackMouseMovement() {
  addEventListener('mousemove', () => {
    state.seen = true;
  });
}

function initActionKeys() {
  addEventListener('keydown', (e) => {
    if (!state.started || e.repeat) return;
    if (e.code === 'Escape') {
      state.isPaused ? closeMenu() : menu('main');
      return;
    }
    if (state.isPaused) return;
    const c = normalizeKey(e.code);
    if (c === state.bindings.potion) drink();
    // Debug key left from development: T damages the player.
    if (e.code === 'KeyT') hurt(20);
    if (c === state.bindings.attack) state.attackQueued = true;
  });
}

export { pointerAim, initGameKeys, trackMouseMovement, initActionKeys };
