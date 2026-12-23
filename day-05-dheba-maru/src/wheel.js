// wheel.js - the click-wheel: angle maths (pure, testable) + pointer handling.

export const STEP = 30; // degrees of turning per tag
const STEP_RAD = (STEP * Math.PI) / 180;
const TAP_MOVE_PX = 6;
const TAP_MS = 250;
const UNLOCK_MS = 250; // keys wake this long after the thumb lifts

// ---------- pure maths ----------

// Always-positive modulo. In JS, -1 % 11 is -1, but we want 10.
export function mod(n, m) {
  return ((n % m) + m) % m;
}

// The angle from atan2 jumps from +PI to -PI when the finger crosses the left side.
// Folding the change into (-PI, PI] turns that jump into a small step.
export function normalizeDelta(delta) {
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta <= -Math.PI) delta += 2 * Math.PI;
  return delta;
}

// acc = total angle turned (radians) since the finger went down. Clockwise is positive
// (screen y points down, so atan2 grows clockwise). Math.round gives half-step
// hysteresis: you must turn past the half-way point to change tag, so no flicker.
export function stepsFromAcc(acc) {
  return Math.round(acc / STEP_RAD);
}

export function indexFromAcc(startIndex, acc, n) {
  return mod(startIndex + stepsFromAcc(acc), n);
}

// The 4 labels shown in the arc. The highlighted one is second from the left.
export function arcWindow(list, index) {
  return [-1, 0, 1, 2].map((offset) => list[mod(index + offset, list.length)]);
}

// ---------- pointer handling ----------

// ring:  the element that visibly rotates
// dial:  the element that receives touches (focusable, role=spinbutton)
// hooks: { count(), index(), onStart(), onMove(offset), onChange(index, direction), onEnd(steps) }
//   onMove  fires on every finger move with the turn so far in tag steps (a decimal, e.g. 0.4)
//   onChange fires only when the selected tag really changes
//   onEnd   fires on release with the whole number of steps the tag moved
export function createWheel(dial, ring, hooks) {
  let rotation = 0; // degrees; keeps growing so wrapping around never spins backwards
  let down = null; // state of the current touch, or null
  let unlockTimer = 0;

  function applyRotation() {
    ring.style.transform = 'rotate(' + rotation + 'deg)';
  }

  // One whole step (tap or arrow key). The ring turns with its normal short transition.
  function move(by) {
    const n = hooks.count();
    if (n < 1) return;
    rotation += by * STEP;
    applyRotation();
    hooks.onChange(mod(hooks.index() + by, n), by);
  }

  dial.addEventListener('pointerdown', (ev) => {
    if (down) return;
    ev.preventDefault();
    dial.setPointerCapture(ev.pointerId);
    const box = dial.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    clearTimeout(unlockTimer);
    document.body.dataset.wheel = 'on'; // keypad ignores input while this is set
    ring.classList.add('dragging'); // while the finger is down the ring follows it with no delay
    down = {
      id: ev.pointerId, cx, cy,
      prev: Math.atan2(ev.clientY - cy, ev.clientX - cx),
      acc: 0,
      lastSteps: 0,
      startIndex: hooks.index(),
      startRotation: rotation,
      x0: ev.clientX, y0: ev.clientY, t0: performance.now(),
      moved: 0,
    };
    hooks.onStart();
  });

  dial.addEventListener('pointermove', (ev) => {
    if (!down || ev.pointerId !== down.id) return;
    const angle = Math.atan2(ev.clientY - down.cy, ev.clientX - down.cx);
    down.acc += normalizeDelta(angle - down.prev);
    down.prev = angle;
    down.moved = Math.max(down.moved, Math.hypot(ev.clientX - down.x0, ev.clientY - down.y0));

    // Smooth part: the ring and the arc follow the finger continuously.
    rotation = down.startRotation + (down.acc * 180) / Math.PI;
    applyRotation();
    hooks.onMove(down.acc / STEP_RAD);

    // Discrete part: the tag only changes when a notch is passed.
    const steps = stepsFromAcc(down.acc);
    if (steps !== down.lastSteps) {
      const dir = steps > down.lastSteps ? 1 : -1;
      down.lastSteps = steps;
      hooks.onChange(indexFromAcc(down.startIndex, down.acc, hooks.count()), dir);
    }
  });

  function finish(ev, cancelled) {
    if (!down || ev.pointerId !== down.id) return;
    const wasTap = !cancelled && down.moved < TAP_MOVE_PX && performance.now() - down.t0 < TAP_MS;
    const startRotation = down.startRotation;
    let steps = down.lastSteps;
    down = null;
    ring.classList.remove('dragging');
    if (wasTap) {
      steps = 1; // a tap advances one tag
      move(1);
    } else {
      rotation = startRotation + steps * STEP; // ease the ring onto the nearest notch
      applyRotation();
    }
    hooks.onEnd(steps);
    unlockTimer = setTimeout(() => { delete document.body.dataset.wheel; }, UNLOCK_MS);
  }
  dial.addEventListener('pointerup', (ev) => finish(ev, false));
  dial.addEventListener('pointercancel', (ev) => finish(ev, true));

  // Keyboard: arrows step the tag.
  dial.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { ev.preventDefault(); move(1); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { ev.preventDefault(); move(-1); }
  });

  return {
    // Put the dial back to a known index (type switch, save, tag picked from the list).
    reset(index) {
      rotation = index * STEP;
      applyRotation();
    },
  };
}
