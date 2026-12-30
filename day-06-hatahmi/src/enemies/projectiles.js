// The boss magic bolts.

import { BOSS_STATS, ARENA } from '../config.js';
import { additiveMaterial, glowSprite } from '../engine/textures.js';
import { scene } from '../engine/scene.js';
import { spark, mkTrail, trailTick } from '../engine/particles.js';
import { burst, spawnEffect } from '../engine/effects.js';
import { health, playerPosition } from '../state.js';
import { hurt } from '../player/health.js';
import { colliders } from '../world/collision.js';

const projectiles = [];

function castBall(bossUnit) {
  const ux = bossUnit.ax,
    uz = bossUnit.az,
    R0 = BOSS_STATS.magic.radius,
    m = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(R0 * 0.34, 12, 9),
    new THREE.MeshBasicMaterial({
      color: 0xfff0f2,
    }),
  );
  const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(R0 * 0.6, 1),
      additiveMaterial(0xff2448, 0.75),
    ),
    shell2 = new THREE.Mesh(
      new THREE.IcosahedronGeometry(R0 * 0.75, 0),
      new THREE.MeshBasicMaterial({
        color: 0xff6070,
        wireframe: true,
        transparent: true,
        opacity: 0.5,
      }),
    );
  const rimG = new THREE.Mesh(
    new THREE.SphereGeometry(R0 * 0.55, 12, 9),
    new THREE.MeshBasicMaterial({
      color: 0x2a0410,
      side: THREE.BackSide,
    }),
  );
  const flames = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(R0 * 0.2, R0 * 0.9, 6),
      additiveMaterial(i % 2 ? 0xff2040 : 0xff6a30, 0.7),
    );
    f.userData.a = (i / 7) * 6.283;
    flames.add(f);
  }
  m.add(
    rimG,
    shell,
    shell2,
    core,
    flames,
    glowSprite(0xff1838, R0 * 2, 0.9),
    glowSprite(0xff9090, R0, 0.8),
  );
  const x = bossUnit.x + ux * 2.4,
    z = bossUnit.z + uz * 2.4;
  m.position.set(x, 3, z);
  m.rotation.y = Math.atan2(ux, uz);
  scene.add(m);
  for (let i = 0; i < 14; i++) {
    const a = i * 0.45;
    spark(x, 3, z, Math.cos(a) * 4, Math.sin(a * 2.3) * 4, Math.sin(a) * 4, 0.3, 0.5, 0xff5070);
  }
  projectiles.push({
    m,
    shell,
    shell2,
    flames,
    core,
    x,
    z,
    y: 3,
    vx: ux * BOSS_STATS.magic.speed,
    vz: uz * BOSS_STATS.magic.speed,
    t: 0,
    trail: mkTrail(0xffa070),
  });
}

function dropBall(p) {
  scene.remove(p.m);
  scene.remove(p.trail.m);
}

function impact(x, y, z) {
  burst(x, y, z);
  const f = glowSprite(0xffa0a8, 0.5);
  f.position.set(x, y, z);
  spawnEffect(f, 0.25, (k) => {
    const s = 1 + (1 - k) * 4;
    f.scale.set(s, s, 1);
    f.material.opacity = k;
  });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      v = 3 + (i % 5);
    spark(
      x,
      y,
      z,
      Math.sin(a) * v,
      1 + (i % 4) * 1.5,
      Math.cos(a) * v,
      0.55,
      0.45,
      i % 3 ? 0xff2848 : 0xff8a40,
      12,
    );
  }
}

// A bolt disappears when it hits the player, a wall, or gets too old.
function projTick(p, i, dt) {
  p.t += dt;
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  p.y = 1.1 + Math.max(0, 1.9 - p.t * 4);
  p.m.position.set(p.x, p.y, p.z);
  const R0 = BOSS_STATS.magic.radius;
  p.shell.rotation.x += dt * 7;
  p.shell.rotation.z += dt * 5;
  p.shell2.rotation.y -= dt * 8;
  p.shell.scale.setScalar(1 + 0.08 * Math.sin(p.t * 30));
  p.flames.children.forEach((f, j) => {
    const a = f.userData.a + p.t * 9,
      w = R0 * 0.36,
      len = 1 + 0.3 * Math.sin(p.t * 25 + j * 2);
    f.position.set(Math.cos(a) * w, Math.sin(a) * w, -R0 * 0.45 * len);
    f.scale.set(1, len, 1);
    f.rotation.set(-Math.PI / 2 + Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
  });
  {
    const sx = (p.vz / BOSS_STATS.magic.speed) * R0 * 0.5,
      sz = (-p.vx / BOSS_STATS.magic.speed) * R0 * 0.5;
    trailTick(
      p.trail,
      true,
      new THREE.Vector3(p.x + sx, p.y, p.z + sz),
      new THREE.Vector3(p.x - sx, p.y, p.z - sz),
    );
  }
  for (let k = 0; k < 2; k++)
    spark(
      p.x + (Math.random() - 0.5) * R0,
      p.y + (Math.random() - 0.5) * R0,
      p.z + (Math.random() - 0.5) * R0,
      -p.vx * 0.12,
      Math.random() * 1.5,
      -p.vz * 0.12,
      0.35,
      0.35,
      k ? 0xff2848 : 0xff7a40,
    );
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
    impact(p.x, p.y, p.z);
    dropBall(p);
    projectiles.splice(i, 1);
  }
}

export { projectiles, castBall, dropBall, projTick };
