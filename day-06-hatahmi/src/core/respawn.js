// Puts the player and every enemy back to the starting state.

import { playerPosition, playerVelocity, state, health } from '../state.js';
import { scarfPoints } from '../player/scarf.js';
import { clearDrops } from '../items/potions.js';
import { dummies } from '../enemies/dummies.js';
import { resetKnights } from '../enemies/knight.js';
import { resetBoss } from '../enemies/boss.js';
import { fadeElement, drawHud } from '../ui/hud.js';

function respawn() {
  playerPosition.set(0, 0, 3);
  playerVelocity.set(0, 0, 0);
  state.verticalSpeed = 0;
  state.onGround = true;
  state.dashTimer = 0;
  state.slashTimer = 0;
  state.comboCount = 0;
  state.slashLockTimer = 0;
  state.playerYaw = Math.PI;
  scarfPoints.forEach((p) => p.copy(playerPosition).setY(1));
  health.hp = health.max;
  health.pots = 0;
  clearDrops();
  health.inv = 1.2;
  health.dead = 0;
  dummies.forEach((d) => {
    d.x = d.sx;
    d.z = d.sz;
    d.vx = d.vz = 0;
    d.hit = 0;
  });
  resetKnights();
  resetBoss();
  state.mainSpawnTimer = 0;
  state.awayTimer = 0;
  fadeElement.style.opacity = 0;
  drawHud();
}

export { respawn };
