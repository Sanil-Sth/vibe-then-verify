// Sends extra knights onto the main island, with a warning circle first.

import { spawnEffect } from '../engine/effects.js';
import { ISLANDS, GAME_CONFIG, KNIGHT_STATS } from '../config.js';
import { health, playerPosition, state } from '../state.js';
import { knights, deactivate, spawnKnight } from './knight.js';
import { seededRandom } from '../utils/random.js';
import { floorAt, colliders } from '../world/collision.js';

function summonFx(x, z, delay) {
  const g = new THREE.Group(),
    m = (geo, c, o) =>
      new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: o,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      ),
    r = m(new THREE.RingGeometry(1.5, 2.1, 28), 0xff2a3a, 0.9),
    d = m(new THREE.CircleGeometry(1.5, 24), 0xff2a3a, 0.3),
    p = m(new THREE.CylinderGeometry(1.5, 1.5, 14, 16, 1, true), 0xff2a3a, 0);
  r.rotation.x = d.rotation.x = -Math.PI / 2;
  p.position.y = 7;
  g.add(r, d, p);
  g.position.set(x, 0.1, z);
  const life = delay + 0.8;
  spawnEffect(g, life, (k) => {
    const tt = (1 - k) * life;
    r.scale.setScalar(1 + 0.15 * Math.sin(tt * 10));
    p.material.opacity =
      tt < delay ? 0.12 + 0.22 * (tt / delay) : Math.max(0, 0.34 * (1 - (tt - delay) / 0.8));
    d.material.opacity = 0.3 * Math.min(1, tt / delay);
  });
}

// Every few seconds on the main island, adds one knight at a random clear spot.
// Leaving the island for a while removes these extra knights.
function updateMainSpawns(dt) {
  const I = ISLANDS[0],
    on =
      health.dead <= 0 &&
      Math.hypot(playerPosition.x, playerPosition.z) <
        I.e(Math.atan2(playerPosition.x, playerPosition.z)) - 1 &&
      playerPosition.y > -2;
  if (!on) {
    state.awayTimer += dt;
    if (state.awayTimer > GAME_CONFIG.main.leaveDespawn)
      for (const k of knights) if (k.pool && k.src === 'main' && k.hp > 0) deactivate(k);
    return;
  }
  state.awayTimer = 0;
  state.mainSpawnTimer += dt;
  if (state.mainSpawnTimer < GAME_CONFIG.main.interval) return;
  state.mainSpawnTimer = 0;
  if (knights.filter((k) => k.src === 'main' && k.hp > 0).length >= GAME_CONFIG.main.max) return;
  for (let n = 0; n < 24; n++) {
    const a = seededRandom() * 6.283,
      rr =
        GAME_CONFIG.main.minDist +
        seededRandom() * (GAME_CONFIG.main.maxDist - GAME_CONFIG.main.minDist),
      x = playerPosition.x + Math.sin(a) * rr,
      z = playerPosition.z + Math.cos(a) * rr;
    if (
      Math.hypot(x, z) > I.e(Math.atan2(x, z)) - 4 ||
      floorAt(x, z, 0) !== 0 ||
      colliders.some((b) => Math.abs(x - b.x) < b.w / 2 + 1.5 && Math.abs(z - b.z) < b.d / 2 + 1.5)
    )
      continue;
    summonFx(x, z, 1);
    spawnKnight(x, z, KNIGHT_STATS.hp * GAME_CONFIG.main.hpMul, 'main', 1);
    break;
  }
}

export { summonFx, updateMainSpawns };
