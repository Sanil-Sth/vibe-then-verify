// Poses the body from the current movement and attack state.

import { playerVelocity, state, playerPosition, health } from '../state.js';
import { CONFIG } from '../config.js';
import { hero, hips, legR, legL, armR, armL, torso, head } from './model.js';
import { scarfPoints, SCARF_SEGMENTS, scarfVertices, scarfGeometry, blob } from './scarf.js';
import { floorAt } from '../world/collision.js';

function animatePlayer(dt) {
  const speed = Math.hypot(playerVelocity.x, playerVelocity.z),
    run = state.onGround ? Math.min(1, speed / CONFIG.speed) : 0;
  state.runPhase += speed * dt * 2.1;
  state.squash *= Math.exp(-12 * dt);
  const s = Math.sin(state.runPhase) * run,
    air = state.onGround ? 0 : 1,
    dash = state.dashTimer > 0 ? 1 : 0,
    ease = 1 - Math.exp(-22 * dt);
  const to = (j, rx, rz = 0) => {
    j.rotation.x += (rx - j.rotation.x) * ease;
    j.rotation.z += (rz - j.rotation.z) * ease;
  };
  hero.position.copy(playerPosition);
  hero.rotation.y = state.playerYaw;
  hero.rotation.z += ((health.dead > 0 ? 1.5 : 0) - hero.rotation.z) * (1 - Math.exp(-8 * dt));
  hero.scale.set(1 + state.squash * 0.6, 1 - state.squash, 1 + state.squash * 0.6);
  hips.position.y =
    0.72 +
    Math.abs(Math.cos(state.runPhase)) * 0.07 * run +
    Math.sin(state.elapsedTime * 2.5) * 0.012 * (1 - run);
  to(legR[0], dash ? 0.9 : air ? -0.8 : s * 0.9);
  to(legL[0], dash ? 0.5 : air ? 0.2 : -s * 0.9);
  to(legR[1], air ? 1.3 : Math.max(0, -Math.cos(state.runPhase)) * 1.3 * run);
  to(legL[1], air ? 0.6 : Math.max(0, Math.cos(state.runPhase)) * 1.3 * run);
  let twist = 0;
  if (state.slashTimer > 0) {
    const k = 1 - state.slashTimer / CONFIG.slash,
      e = 1 - Math.pow(1 - Math.min(1, k * 1.8), 3);
    twist = state.swingSide * (1 - 2 * e) * 0.9;
    armR[0].rotation.set(-1.4, state.swingSide * (1.5 - 3 * e), 0);
    armR[1].rotation.x = -0.2;
    to(armL[0], 0.6, 0.5);
  } else {
    armR[0].rotation.y *= 1 - ease;
    to(armR[0], dash ? 1.1 : -s * 0.8, -0.2 - air * 0.7);
    to(armL[0], dash ? 1.1 : s * 0.8, 0.2 + air * 0.7);
    to(armR[1], -0.4 - run * 0.5);
  }
  to(armL[1], -0.4 - run * 0.5);
  torso.rotation.y = twist;
  torso.rotation.x += ((dash ? 0.8 : run * 0.25) - torso.rotation.x) * ease;
  head.quaternion
    .copy(torso.quaternion)
    .invert()
    .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0, 0)));
  head.scale.set(1.12 / hero.scale.x, 1.12 / hero.scale.y, 1.12 / hero.scale.z);
  hero.updateMatrixWorld(true);
  torso.localToWorld(scarfPoints[0].set(0, 0.56, -0.2));
  const bx = -Math.sin(state.playerYaw),
    bz = -Math.cos(state.playerYaw),
    f = 1 - Math.exp(-30 * dt);
  for (let i = 1; i < SCARF_SEGMENTS; i++) {
    const p = scarfPoints[i],
      q = scarfPoints[i - 1],
      w = Math.sin(state.elapsedTime * 9 - i) * 0.03;
    p.x += (q.x + bx * 0.17 + w * bz - p.x) * f;
    p.z += (q.z + bz * 0.17 - w * bx - p.z) * f;
    p.y += (q.y - 0.09 + run * 0.07 - p.y) * f;
    const d = p.clone().sub(q);
    if (d.length() > 0.22) p.copy(q).add(d.setLength(0.22));
  }
  scarfPoints.forEach((p, i) => {
    const w = 0.2 * (1 - i / SCARF_SEGMENTS) + 0.04,
      cx = Math.cos(state.playerYaw) * w,
      cz = -Math.sin(state.playerYaw) * w;
    scarfVertices.set([p.x + cx, p.y, p.z + cz, p.x - cx, p.y, p.z - cz], i * 6);
  });
  scarfGeometry.attributes.position.needsUpdate = true;
  const gy = floorAt(playerPosition.x, playerPosition.z, playerPosition.y);
  blob.visible = gy > -1e8 && playerPosition.y - gy < 3;
  blob.position.set(playerPosition.x, gy + 0.03, playerPosition.z);
}

export { animatePlayer };
