// Health ring, potion slots and player name.

import { health, state } from '../state.js';
import { keyLabel } from '../input/bindings.js';

// health, potions, death
const ring = document.getElementById('ring');

const potionElement = document.getElementById('pots');

const fadeElement = document.getElementById('fade');

const flashElement = document.getElementById('flash');

const RING_SEGMENTS = [
  [282, 322],
  [336, 394],
  [406, 432],
  [444, 500],
  [512, 538],
];

const RING_RADIUS = 36;

const ringPoint = (d) => {
  const a = (d * Math.PI) / 180;
  return [46 + RING_RADIUS * Math.sin(a), 46 - RING_RADIUS * Math.cos(a)];
};

// created during start-up, read by other modules
let ringArcs;

function buildHealthRing() {
  ringArcs = RING_SEGMENTS.map(([a, b]) => {
    const [x1, y1] = ringPoint(a),
      [x2, y2] = ringPoint(b),
      len = (((b - a) * Math.PI) / 180) * RING_RADIUS,
      d = 'M' + x1 + ' ' + y1 + 'A' + RING_RADIUS + ' ' + RING_RADIUS + ' 0 0 1 ' + x2 + ' ' + y2;
    const mk = (c, o) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', c);
      p.setAttribute('stroke-width', 10);
      p.setAttribute('opacity', o);
      ring.appendChild(p);
      return p;
    };
    mk('#5a2028', 0.8);
    return {
      len,
      a,
      b,
      p: mk('#f0454a', 1),
    };
  });
}

function drawInitialHud() {
  drawHud();
}

function drawRing() {
  const tot = RING_SEGMENTS.reduce((s, [a, b]) => s + b - a, 0);
  let rest = (tot * health.hp) / health.max;
  const col = health.hp < 30 ? '#ff8a3a' : '#f0454a';
  for (const s of ringArcs) {
    const n = s.b - s.a,
      f = Math.max(0, Math.min(1, rest / n));
    rest -= n;
    s.p.setAttribute('stroke', col);
    s.p.setAttribute('stroke-dasharray', s.len * f + ' ' + s.len * 2);
  }
}

function drawHud() {
  drawRing();
  potionElement.innerHTML =
    '<b>' +
    keyLabel(state.bindings.potion) +
    '</b>' +
    [0, 1, 2].map((i) => '<i' + (i < health.pots ? '' : ' class="e"') + '></i>').join('') +
    '<u></u><em></em><em></em>';
  const ems = potionElement.querySelectorAll('em');
  ems[0].textContent = state.progress.name;
  ems[1].textContent =
    'HP +' +
    state.progress.hpB * 10 +
    '% · Resist ' +
    Math.min(70, state.progress.resB * 10) +
    '%' +
    (state.progress.sword ? ' · DMG +20%' : '');
}

export { fadeElement, flashElement, buildHealthRing, drawInitialHud, drawHud };
