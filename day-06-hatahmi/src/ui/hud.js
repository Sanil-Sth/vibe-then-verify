// Health bar, potion slots and player name.

import { health, state } from '../state.js';
import { keyLabel } from '../input/bindings.js';

// health, potions, death
const hpFill = document.querySelector('#hp i');

const hpText = document.querySelector('#hp span');

const potionElement = document.getElementById('pots');

const fadeElement = document.getElementById('fade');

const flashElement = document.getElementById('flash');

function drawInitialHud() {
  drawHud();
}

function drawHealthBar() {
  hpFill.style.width = (health.hp / health.max) * 100 + '%';
  hpFill.classList.toggle('low', health.hp < 30);
  hpText.textContent = 'HP ' + Math.ceil(health.hp) + ' / ' + Math.round(health.max);
}

function drawHud() {
  drawHealthBar();
  potionElement.innerHTML =
    '<b>Potions<kbd>' +
    keyLabel(state.bindings.potion) +
    '</kbd></b>' +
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

export { fadeElement, flashElement, drawInitialHud, drawHud };
