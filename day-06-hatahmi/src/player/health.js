// Buffs, damage taken and potion drinking.

import { state, health, playerVelocity } from '../state.js';
import { drawHud, flashElement, fadeElement } from '../ui/hud.js';
import { dust } from '../engine/effects.js';

function applyBuffs(full) {
  const m = 100 * (1 + 0.1 * state.progress.hpB);
  if (full) health.hp = m;
  else health.hp += m - health.max;
  health.max = m;
  drawHud();
}

// Damage is ignored while dashing, dead or briefly invulnerable.
// Resistance buffs only reduce melee damage, capped at 70%.
function hurt(n, fx = 0, fz = 0, melee = true) {
  if (health.inv > 0 || health.dead > 0 || state.dashTimer > 0) return;
  health.hp = Math.max(
    0,
    health.hp - n * (melee ? 1 - Math.min(0.7, 0.1 * state.progress.resB) : 1),
  );
  health.inv = 0.8;
  state.hitStop = 0.08;
  state.screenShake = 0.25;
  playerVelocity.x += fx * 9;
  playerVelocity.z += fz * 9;
  flashElement.style.transition = 'none';
  flashElement.style.opacity = 0.9;
  setTimeout(() => {
    flashElement.style.transition = 'opacity .5s';
    flashElement.style.opacity = 0;
  }, 30);
  if (health.hp <= 0) {
    health.dead = 1.8;
    fadeElement.style.opacity = 1;
  }
  drawHud();
}

function drink() {
  if (health.dead > 0 || health.potCd > 0 || health.pots < 1 || health.hp >= health.max) return;
  health.pots--;
  health.hp = Math.min(health.max, health.hp + health.max * 0.33);
  health.potCd = 0.8;
  dust(8);
  drawHud();
}

export { applyBuffs, hurt, drink };
