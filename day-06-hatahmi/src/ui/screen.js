// Phones only: ask for fullscreen and landscape, and freeze the game behind a
// "rotate your device" screen while the phone is upright. Desktop is untouched.

import { state } from '../state.js';
import { keys } from '../input/bindings.js';
import { dropStick } from '../input/pointer.js';
import { resizeRenderer } from '../engine/scene.js';

let fsAsked = false;

function initPhoneScreen() {
  const isPhone =
    matchMedia('(hover:none) and (pointer:coarse)').matches &&
    Math.min(screen.width, screen.height) <= 600;
  if (!isPhone) return;

  const lockLandscape = () => {
    try {
      const p =
        screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape');
      if (p) p.catch(() => {});
    } catch (e) {}
  };
  // asked once: if the player leaves fullscreen, we respect that
  const goFullscreen = () => {
    if (fsAsked) return;
    fsAsked = true;
    const el = document.documentElement,
      req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (!req) return;
    try {
      const p = req.call(el, { navigationUI: 'hide' });
      if (p && p.then) p.then(lockLandscape, () => {});
      else setTimeout(lockLandscape, 300);
    } catch (e) {}
  };

  document.body.classList.add('phone');
  const rot = document.getElementById('rotate'),
    portrait = () =>
      screen.orientation && screen.orientation.type
        ? screen.orientation.type.startsWith('portrait')
        : matchMedia('(orientation:portrait)').matches;
  const check = () => {
    const p = portrait();
    if (p !== state.held) {
      state.held = p;
      rot.classList.toggle('on', p);
      if (p) {
        dropStick();
        state.attackQueued = false;
        state.dashBuffer = state.jumpBuffer = 0;
        for (const k in keys) keys[k] = 0;
      }
    }
  };
  // some phones report the new size late
  const refit = () => {
    check();
    resizeRenderer();
    setTimeout(() => {
      check();
      resizeRenderer();
    }, 300);
  };
  addEventListener('resize', check);
  addEventListener('orientationchange', refit);
  if (screen.orientation && screen.orientation.addEventListener)
    screen.orientation.addEventListener('change', refit);
  if (window.visualViewport) visualViewport.addEventListener('resize', resizeRenderer);
  for (const n of ['fullscreenchange', 'webkitfullscreenchange'])
    document.addEventListener(n, refit);
  // Start button, or (for returning players, who skip it) the first tap
  const nameIn = document.getElementById('nameIn');
  document.getElementById('go').addEventListener('click', () => {
    if (nameIn.value.trim()) goFullscreen();
  });
  addEventListener(
    'pointerup',
    (e) => {
      if (state.started && !e.target.closest('#intro')) goFullscreen();
    },
    true,
  );
  check();
}

export { initPhoneScreen };
