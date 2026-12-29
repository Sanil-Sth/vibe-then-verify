// Short-lived visuals: dust, dash afterimages, hit bursts.

import { scene } from './scene.js';
import { sphereGeo } from './shapes.js';
import { playerPosition } from '../state.js';
import { hero } from '../player/model.js';

const effects = [];

const glowMaterial = (c, o) =>
  new THREE.MeshBasicMaterial({
    color: c,
    transparent: true,
    opacity: o,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

function spawnEffect(mesh, life, tick) {
  scene.add(mesh);
  effects.push({
    mesh,
    life,
    t: life,
    tick,
  });
}

function dust(n) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(sphereGeo(0.12, 5), glowMaterial(0xf0e8c8, 0.8)),
      a = (i / n) * 6.28;
    m.position.set(playerPosition.x, playerPosition.y + 0.1, playerPosition.z);
    spawnEffect(m, 0.35, (k, d) => {
      m.position.x += Math.sin(a) * 2.5 * d;
      m.position.z += Math.cos(a) * 2.5 * d;
      m.material.opacity = 0.8 * k;
    });
  }
}

function ghost() {
  const g = hero.clone();
  g.traverse((o) => {
    if (o.isMesh) o.material = glowMaterial(0xd0264a, 0.35);
  });
  spawnEffect(g, 0.22, (k) =>
    g.traverse((o) => {
      if (o.isMesh) o.material.opacity = 0.35 * k;
    }),
  );
}

function burst(x, y, z) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.55, 18), glowMaterial(0xff3050, 0.9));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, Math.max(0.1, y * 0.3), z);
  spawnEffect(m, 0.4, (k) => {
    m.scale.setScalar(1 + (1 - k) * 6);
    m.material.opacity = 0.9 * k;
  });
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), glowMaterial(0xffb0c0, 0.95)),
      a = i * 0.9;
    s.position.set(x, y, z);
    spawnEffect(s, 0.45, (k, d) => {
      s.position.x += Math.sin(a) * 5 * d;
      s.position.z += Math.cos(a) * 5 * d;
      s.position.y += (k - 0.4) * 4 * d;
      s.material.opacity = k;
    });
  }
}

function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    e.t -= dt;
    if (e.t <= 0) {
      scene.remove(e.mesh);
      effects.splice(i, 1);
    } else e.tick(e.t / e.life, dt);
  }
}

export { glowMaterial, spawnEffect, dust, ghost, burst, updateEffects };
