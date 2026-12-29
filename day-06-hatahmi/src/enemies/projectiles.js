// The boss magic bolts.

import { outlineMaterial } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';
import { BOSS_STATS, ARENA } from '../config.js';
import { health, playerPosition } from '../state.js';
import { hurt } from '../player/health.js';
import { colliders } from '../world/collision.js';
import { burst } from '../engine/effects.js';

const projectiles = [];

function castBall(bossUnit) {
  const ux = bossUnit.ax,
    uz = bossUnit.az,
    l = 1,
    m = new THREE.Group(),
    sh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), outlineMaterial);
  sh.scale.setScalar(1.28);
  m.add(
    sh,
    new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 8),
      new THREE.MeshBasicMaterial({
        color: 0xff4a68,
      }),
    ),
    new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 8, 6),
      new THREE.MeshBasicMaterial({
        color: 0xffe0e6,
      }),
    ),
    new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 10, 8),
      new THREE.MeshBasicMaterial({
        color: 0xff2a40,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
    ),
  );
  const x = bossUnit.x + (ux / l) * 2.4,
    z = bossUnit.z + (uz / l) * 2.4;
  m.position.set(x, 3, z);
  scene.add(m);
  projectiles.push({
    m,
    x,
    z,
    y: 3,
    vx: (ux / l) * BOSS_STATS.magic.speed,
    vz: (uz / l) * BOSS_STATS.magic.speed,
    t: 0,
  });
}

// A bolt disappears when it hits the player, a wall, or gets too old.
function projTick(p, i, dt) {
  p.t += dt;
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  p.y = 1.1 + Math.max(0, 1.9 - p.t * 4);
  p.m.position.set(p.x, p.y, p.z);
  p.m.rotation.y += dt * 6;
  let hit =
    health.dead <= 0 &&
    Math.hypot(playerPosition.x - p.x, playerPosition.z - p.z) < BOSS_STATS.magic.radius &&
    Math.abs(playerPosition.y + 0.9 - p.y) < 1.4;
  if (hit)
    hurt(BOSS_STATS.magic.dmg, p.vx / BOSS_STATS.magic.speed, p.vz / BOSS_STATS.magic.speed, false);
  if (
    !hit &&
    (p.t > BOSS_STATS.magic.life ||
      Math.hypot(p.x - ARENA.cx, p.z - ARENA.cz) > ARENA.r + 6 ||
      colliders.some(
        (b) => b.y > 1.2 && Math.abs(p.x - b.x) < b.w / 2 && Math.abs(p.z - b.z) < b.d / 2,
      ))
  )
    hit = true;
  if (hit) {
    burst(p.x, p.y, p.z);
    scene.remove(p.m);
    projectiles.splice(i, 1);
  }
}

export { projectiles, castBall, projTick };
