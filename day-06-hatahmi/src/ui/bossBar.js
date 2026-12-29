// Boss name and health bar.

import { BOSS_STATS } from '../config.js';

const bossEl = document.getElementById('boss');

const bfill = bossEl.querySelector('.bt i');

const bhp = bossEl.querySelector('.bh');

function initBossBar() {
  bossEl.querySelector('.bn').textContent = BOSS_STATS.name;
}

export { bossEl, bfill, bhp, initBossBar };
