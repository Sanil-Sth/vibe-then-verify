// Scattered plants and rocks, floating debris, waterfalls and cloud drift.

import { lambert, cylinderGeo, sphereGeo, boxGeo, addPart } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';
import { ISLANDS } from '../config.js';
import { seededRandom } from '../utils/random.js';
import { colliders } from './collision.js';
import { state } from '../state.js';
import { clouds } from './terrain.js';

// scattered nature (instanced)
const scatter = {
  g: [[], []],
  f: [[], [], [], []],
  r: [],
  d: [],
};

const addInstances = (geo, c, L) => {
  if (!L.length) return;
  const m = new THREE.InstancedMesh(geo, lambert(c), L.length),
    o = new THREE.Object3D();
  L.forEach(([x, y, z, sc, ry], i) => {
    o.position.set(x, y, z);
    o.scale.setScalar(sc);
    o.rotation.y = ry;
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  });
  m.frustumCulled = false;
  scene.add(m);
};

// floating rocks and waterfalls
const drift = [];

function scatterNature() {
  ISLANDS.forEach((I, i) => {
    const bad = i == 4,
      e0 = I.e(0),
      n = (e0 * e0 * 0.25) | 0;
    for (let j = 0; j < n; j++) {
      const a = seededRandom() * 6.283,
        r = Math.sqrt(seededRandom()) * (I.e(a) - 1.5),
        x = I.x + Math.sin(a) * r,
        z = I.z + Math.cos(a) * r;
      if (i == 0 && Math.abs(x) < 28 && z > -34 && z < 31) continue;
      if (i == 4 && Math.hypot(x - I.x, z - I.z) < 34) continue;
      if (
        colliders.some(
          (b) => Math.abs(x - b.x) < b.w / 2 + 1.5 && Math.abs(z - b.z) < b.d / 2 + 1.5,
        )
      )
        continue;
      const q = seededRandom(),
        sc = 0.6 + seededRandom() * 0.9,
        ry = seededRandom() * 6;
      if (bad) {
        if (q < 0.7) scatter.d.push([x, 0.35 * sc, z, sc, ry]);
        else scatter.r.push([x, 0.2, z, sc * 1.5, ry]);
      } else if (q < 0.55) scatter.g[j % 2].push([x, 0.35 * sc, z, sc, ry]);
      else if (q < 0.82) scatter.f[j % 4].push([x, 0.3, z, sc * 0.6, 0]);
      else scatter.r.push([x, 0.2, z, sc * 1.2, ry]);
    }
  });
  addInstances(cylinderGeo(0, 0.25, 0.7, 4), 0x6f8a3a, scatter.g[0]);
  addInstances(cylinderGeo(0, 0.25, 0.7, 4), 0x92a84a, scatter.g[1]);
  [0xe84a6a, 0xf2c14e, 0xf5f0e8, 0xb44ad9].forEach((c, i) =>
    addInstances(sphereGeo(0.28, 5), c, scatter.f[i]),
  );
  addInstances(boxGeo(0.9, 0.6, 0.8), 0x6d5c64, scatter.r);
  addInstances(cylinderGeo(0, 0.22, 0.9, 4), 0x6b5a3a, scatter.d);
  // floating rocks and waterfalls
  ISLANDS.forEach((I, i) => {
    for (let j = 0; j < 5; j++) {
      const a = (j * 1.26 + i) % 6.283,
        r = I.e(a) + 5 + seededRandom() * 9,
        k = 1 + seededRandom() * 2.5,
        m = addPart(
          boxGeo(k, k * 1.3, k),
          i == 4 ? 0x3a3048 : 0x5e4a5c,
          scene,
          I.x + Math.sin(a) * r,
          -2 + seededRandom() * 8,
          I.z + Math.cos(a) * r,
        );
      m.rotation.set(seededRandom(), seededRandom(), seededRandom());
      drift.push({
        m,
        y: m.position.y,
        p: seededRandom() * 6,
      });
    }
  });
  [
    [0, 2.2],
    [1, 0.5],
    [2, 4.2],
    [3, 1],
  ].forEach(([i, a]) => {
    const I = ISLANDS[i],
      r = I.e(a) - 0.3,
      d = i ? 12 : 20,
      w = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, d, 0.25),
        new THREE.MeshBasicMaterial({
          color: 0x9fd6ff,
          transparent: true,
          opacity: 0.5,
        }),
      );
    w.position.set(I.x + Math.sin(a) * r, -d / 2, I.z + Math.cos(a) * r);
    w.rotation.y = a;
    scene.add(w);
  });
}

function updateScenery(dt) {
  for (const d of drift) {
    d.m.position.y = d.y + Math.sin(state.elapsedTime * 0.6 + d.p) * 0.6;
    d.m.rotation.y += dt * 0.15;
  }
  for (const c of clouds) {
    c.position.x += dt * 0.35;
    if (c.position.x > 220) c.position.x = -220;
  }
}

export { drift, scatterNature, updateScenery };
