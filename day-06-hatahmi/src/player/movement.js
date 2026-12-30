// Running, jumping, dashing, gravity and collision with walls.

import { state, health, playerVelocity, playerPosition } from '../state.js';
import { isHeld } from '../input/bindings.js';
import { stick } from '../input/pointer.js';
import { CONFIG } from '../config.js';
import { slash } from './combat.js';
import { ghost, dust } from '../engine/effects.js';
import { colliders, floorAt } from '../world/collision.js';
import { dummies } from '../enemies/dummies.js';

// Order: read keys, start dash or slash, set velocity, move, collide, land.
function updatePlayerMovement(dt) {
  state.elapsedTime += dt;
  state.jumpBuffer -= dt;
  state.dashBuffer -= dt;
  state.dashCooldown -= dt;
  let x = (isHeld('right') ? 1 : 0) - (isHeld('left') ? 1 : 0),
    z = (isHeld('down') ? 1 : 0) - (isHeld('up') ? 1 : 0);
  if (health.dead <= 0 && (stick.x || stick.z)) {
    x = stick.x;
    z = stick.z;
  }
  const l = Math.hypot(x, z);
  if (l) {
    x /= l;
    z /= l;
  }
  if (state.dashBuffer > 0 && state.dashCooldown <= 0) {
    state.dashTimer = CONFIG.dashTime;
    state.dashCooldown = CONFIG.dashCd;
    state.dashBuffer = 0;
    state.slashTimer = 0;
    if (l) state.playerYaw = Math.atan2(x, z);
  }
  state.slashLockTimer -= dt;
  state.comboTimer -= dt;
  if (state.comboTimer <= 0) state.comboCount = 0;
  if (state.slashLockTimer > 0.15) state.attackQueued = false;
  if (
    state.attackQueued &&
    state.slashTimer < CONFIG.slash * 0.35 &&
    state.dashTimer <= 0 &&
    state.slashLockTimer <= 0
  )
    slash();
  state.slashTimer = Math.max(0, state.slashTimer - dt);
  if (state.dashTimer > 0) {
    state.dashTimer -= dt;
    playerVelocity.set(
      Math.sin(state.playerYaw) * CONFIG.dash,
      0,
      Math.cos(state.playerYaw) * CONFIG.dash,
    );
    state.verticalSpeed = 0;
    state.afterimageTimer -= dt;
    if (state.afterimageTimer <= 0) {
      ghost();
      state.afterimageTimer = 0.035;
    }
  } else {
    const k = 1 - Math.exp(-CONFIG.accel * dt),
      s = state.slashTimer > 0 ? 0 : CONFIG.speed;
    playerVelocity.x += (x * s - playerVelocity.x) * k;
    playerVelocity.z += (z * s - playerVelocity.z) * k;
    if (l && state.slashTimer <= 0) {
      const d = Math.atan2(x, z) - state.playerYaw;
      state.playerYaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-CONFIG.turn * dt));
    }
    state.verticalSpeed -= CONFIG.grav * (state.verticalSpeed < 0 ? 1.5 : 1) * dt;
  }
  if (state.jumpBuffer > 0 && state.onGround) {
    state.verticalSpeed = CONFIG.jump;
    state.onGround = false;
    state.jumpBuffer = 0;
    state.squash = -0.25;
    dust(6);
  }
  playerPosition.addScaledVector(playerVelocity, dt);
  playerPosition.y += state.verticalSpeed * dt;
  // Push out of walls along whichever side needs the smaller correction.
  for (const b of colliders) {
    if (b.y <= playerPosition.y + CONFIG.step + 0.001) continue;
    const hx = b.w / 2 + CONFIG.rad,
      hz = b.d / 2 + CONFIG.rad,
      dx = playerPosition.x - b.x,
      dz = playerPosition.z - b.z;
    if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
      if (hx - Math.abs(dx) < hz - Math.abs(dz)) playerPosition.x = b.x + (dx < 0 ? -hx : hx);
      else playerPosition.z = b.z + (dz < 0 ? -hz : hz);
    }
  }
  const fh = floorAt(playerPosition.x, playerPosition.z, playerPosition.y);
  if (
    state.verticalSpeed <= 0 &&
    fh > -1e8 &&
    playerPosition.y <= fh + (state.onGround ? 0.5 : 0.05) &&
    playerPosition.y > fh - 0.6
  ) {
    if (!state.onGround && state.verticalSpeed < -4) {
      state.squash = 0.3;
      dust(8);
    }
    playerPosition.y = fh;
    state.verticalSpeed = 0;
    state.onGround = true;
  } else state.onGround = false;
  if (playerPosition.y < -9) {
    playerPosition.set(0, 4, 3);
    playerVelocity.set(0, 0, 0);
    state.verticalSpeed = 0;
  }
  for (const d of dummies) {
    const ax = playerPosition.x - d.x,
      az = playerPosition.z - d.z,
      r = Math.hypot(ax, az);
    if (r < 0.65 && playerPosition.y < 1.7 && r > 0) {
      playerPosition.x = d.x + (ax / r) * 0.65;
      playerPosition.z = d.z + (az / r) * 0.65;
    }
  }
}

export { updatePlayerMovement };
