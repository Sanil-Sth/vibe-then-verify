// Mouse and touch: drag the left half to move, double tap to dash, tap or click
// to attack, plus the on-screen JUMP, DASH, ATTACK and POTION buttons.

import { state } from '../state.js';
import { drink } from '../player/health.js';

const pointerAim = new THREE.Vector2();

const point = (e) =>
  pointerAim.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);

// pointer controls. Left half: drag to move, double tap to dash (touch). Right half: tap to attack.
const stick = {
  id: null,
  x: 0,
  z: 0,
  ox: 0,
  oy: 0,
  t: 0,
  far: false,
  touch: false,
};

const stickEl = document.getElementById('stick');

const knob = stickEl.firstChild;

const STICK_RADIUS = 50;

const STICK_DEAD_ZONE = 12;

let tapT = 0;

let tapX = 0;

let tapY = 0;

// Left half starts the movement stick; right half attacks. A second quick tap on the
// left is a dash. Only one finger can own the stick, so others can still press buttons.
function initPointerControls() {
  if (matchMedia('(pointer:coarse)').matches) touchUI();
  addEventListener('pointerdown', (e) => {
    const touch = e.pointerType !== 'mouse';
    if (touch) touchUI();
    if (
      !state.started ||
      state.isPaused ||
      state.held ||
      e.target.closest('#intro,#gear,.tb') ||
      (!touch && e.button !== 0)
    )
      return;
    point(e);
    state.seen = true;
    if (touch) e.preventDefault();
    if (e.clientX >= innerWidth / 2 || stick.id !== null) {
      state.attackQueued = true;
      return;
    }
    const now = performance.now();
    if (touch && now - tapT < 300 && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 70) {
      state.dashBuffer = 0.12;
      tapT = 0;
    }
    Object.assign(stick, {
      id: e.pointerId,
      ox: e.clientX,
      oy: e.clientY,
      t: now,
      far: false,
      touch,
      x: 0,
      z: 0,
    });
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerId !== stick.id) return;
    let dx = e.clientX - stick.ox,
      dy = e.clientY - stick.oy;
    const l = Math.hypot(dx, dy);
    if (l < STICK_DEAD_ZONE) {
      stick.x = stick.z = 0;
      return;
    }
    stick.far = true;
    stick.x = dx / l;
    stick.z = dy / l;
    const k = Math.min(1, STICK_RADIUS / l);
    stickEl.style.display = 'block';
    stickEl.style.left = stick.ox + 'px';
    stickEl.style.top = stick.oy + 'px';
    knob.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)';
  });
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  addEventListener('blur', dropStick);
  addEventListener('contextmenu', (e) => {
    if (document.body.classList.contains('touch')) e.preventDefault();
  });
  document.getElementById('tJump').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (state.started && !state.isPaused) state.jumpBuffer = 0.12;
  });
  document.getElementById('tDash').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (state.started && !state.isPaused) state.dashBuffer = 0.12;
  });
  document.getElementById('tAtk').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (state.started && !state.isPaused) {
      state.attackQueued = true;
      state.seen = true;
    }
  });
  document.getElementById('tPot').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (state.started && !state.isPaused) drink();
  });
}

function dropStick() {
  stick.id = null;
  stick.x = stick.z = 0;
  stickEl.style.display = 'none';
}

function touchUI() {
  document.body.classList.add('touch');
}

function lift(e) {
  if (e.pointerId !== stick.id) return;
  const now = performance.now();
  if (!stick.far && e.type === 'pointerup') {
    if (!stick.touch) state.attackQueued = true;
    else if (now - stick.t < 250) {
      tapT = now;
      tapX = stick.ox;
      tapY = stick.oy;
    }
  }
  dropStick();
}

export { pointerAim, point, stick, initPointerControls, dropStick };
