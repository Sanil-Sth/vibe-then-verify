// The slash: two hits, then a short lockout.

import { pointerAim } from '../input/pointer.js';
import { camera } from '../engine/scene.js';
import { playerPosition, state, playerVelocity } from '../state.js';
import { CONFIG } from '../config.js';
import { glowMaterial, spawnEffect } from '../engine/effects.js';
import { dummies } from '../enemies/dummies.js';
import { hitBoss } from '../enemies/boss.js';
import { hitKnights } from '../enemies/knight.js';

const raycaster = new THREE.Raycaster();

const SLASH_LOCKOUT = 0.9;

const cdFill = document.querySelector('#cd i');

// Hits whatever is in front of the player (not where the mouse points).
function slash() {
  raycaster.setFromCamera(pointerAim, camera);
  const q = raycaster.ray.intersectPlane(
    new THREE.Plane(new THREE.Vector3(0, 1, 0), -playerPosition.y),
    new THREE.Vector3(),
  );
  state.attackQueued = false;
  state.slashTimer = CONFIG.slash;
  state.swingSide = -state.swingSide;
  state.comboCount++;
  state.comboTimer = 1;
  if (state.comboCount >= 2) {
    state.slashLockTimer = SLASH_LOCKOUT;
    state.comboCount = 0;
  }
  const fwdx = Math.sin(state.playerYaw),
    fwdz = Math.cos(state.playerYaw);
  playerVelocity.x = fwdx * 7;
  playerVelocity.z = fwdz * 7;
  const a = new THREE.Mesh(
    new THREE.RingGeometry(0.7, 1.7, 20, 1, -Math.PI / 2 - 1.2, 2.4),
    glowMaterial(0xffe4ea, 0.9),
  );
  a.rotation.x = -Math.PI / 2;
  const g = new THREE.Group();
  g.add(a);
  g.position.set(playerPosition.x, playerPosition.y + 0.9, playerPosition.z);
  g.rotation.y = state.playerYaw;
  spawnEffect(g, 0.16, (k) => {
    a.material.opacity = 0.9 * k;
    a.rotation.z = state.swingSide * (k - 0.5);
  });
  for (const d of dummies) {
    const x = d.x - playerPosition.x,
      z = d.z - playerPosition.z,
      l = Math.hypot(x, z);
    if (l < 2.2 && (x * fwdx + z * fwdz) / (l || 1) > 0.35 && playerPosition.y < 1.8) {
      d.vx = fwdx * 7;
      d.vz = fwdz * 7;
      d.hit = 1;
      state.hitStop = 0.06;
      state.screenShake = 0.18;
    }
  }
  hitBoss(fwdx, fwdz);
  hitKnights(fwdx, fwdz);
}

function updateCooldownBar() {
  const f =
    state.slashLockTimer > 0
      ? 1 - state.slashLockTimer / SLASH_LOCKOUT
      : 1 - state.comboCount * 0.5;
  cdFill.style.width = f * 100 + '%';
  cdFill.style.opacity = state.slashLockTimer > 0 ? 0.55 : 1;
}

export { SLASH_LOCKOUT, slash, updateCooldownBar };
