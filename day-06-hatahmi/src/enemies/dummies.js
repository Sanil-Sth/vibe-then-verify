// Training dummies.

import { STUPA_OFFSET_X, STUPA_OFFSET_Z } from '../config.js';
import { addJoint, addPart, cylinderGeo, sphereGeo } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';
import { state } from '../state.js';

// created during start-up, read by other modules
let dummies;

function buildDummies() {
  dummies = [
    [10, 16],
    [-9, 20],
    [118, 28],
    [-118, 14],
    [8 + STUPA_OFFSET_X, 112 + STUPA_OFFSET_Z],
  ].map(([x, z]) => {
    const g = addJoint(scene, x, 0, z),
      m = [
        addPart(cylinderGeo(0.12, 0.14, 0.7), 0x7a5836, g, 0, 0.35, 0),
        addPart(cylinderGeo(0.35, 0.3, 0.8), 0xd0b27a, g, 0, 1, 0),
        addPart(sphereGeo(0.28), 0xd0b27a, g, 0, 1.65, 0),
      ];
    return {
      g,
      m,
      x,
      z,
      sx: x,
      sz: z,
      vx: 0,
      vz: 0,
      hit: 0,
    };
  });
}

function updateDummies(dt) {
  for (const d of dummies) {
    d.x += d.vx * dt;
    d.z += d.vz * dt;
    const k = Math.exp(-9 * dt);
    d.vx *= k;
    d.vz *= k;
    d.hit = Math.max(0, d.hit - dt * 2.5);
    d.g.position.set(d.x, 0, d.z);
    d.g.rotation.z = Math.sin(state.elapsedTime * 30) * d.hit * 0.3;
    d.m.forEach((m) => m.material.emissive.setScalar(Math.max(0, d.hit - 0.6) * 2.5));
  }
}

export { dummies, buildDummies, updateDummies };
