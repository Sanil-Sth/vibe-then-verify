// Places the scenery on each island.

import { addPart, boxGeo, sphereGeo, cylinderGeo } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';
import {
  pagoda,
  TIERS_GREAT_TEMPLE,
  TIERS_SMALL_PAGODA,
  shikhara,
  lantern,
  hall,
  tree,
  TIERS_TOWER,
  pole,
  flags,
  chaitya,
} from './buildings.js';
import { addSolid, colliders, occluders, addCollider } from './collision.js';
import { BRICK_RED, GOLD, STUPA_OFFSET_X, STUPA_OFFSET_Z, STONE, ISLANDS } from '../config.js';

function buildMainAndEastIslands() {
  // 1 main island: Darbar Square
  addPart(boxGeo(50, 0.05, 40), 0x6b5a62, scene, 0, 0.02, 8, false);
  pagoda(0, -22, 4, 3, TIERS_GREAT_TEMPLE);
  pagoda(-34, -8, 1.3, 1.3, TIERS_SMALL_PAGODA);
  shikhara(34, -8, 1.8);
  addSolid(-22, -2, 1.5, 16, 2.4, BRICK_RED);
  addSolid(22, -2, 1.5, 16, 2.4, BRICK_RED);
  for (const z of [6, 18, 30]) for (const x of [-14, 14]) lantern(x, z, 0xffa84a);
  hall(125, 36, 12, 6, 5);
  [
    [-30, -24],
    [-34, 0],
    [-28, 26],
    [28, 28],
    [34, 10],
    [34, -20],
  ].forEach(([x, z]) => tree(x, z, 3));
  // 2 east island: Basantapur tower
  // 2 east island: Basantapur tower
  pagoda(125, 10, 2.4, 2.4, TIERS_TOWER);
  lantern(117, 26, 0xffa84a);
  lantern(133, 26, 0xffa84a);
  [
    [108, 32],
    [142, 30],
    [112, 4],
    [140, 6],
  ].forEach(([x, z]) => tree(x, z, 2.2));
  // 3 stupa island with prayer flags
  // 3 stupa island with prayer flags
  const stupaFrom = [scene.children.length, colliders.length, occluders.length];
  addSolid(0, 120, 20, 20, 0.45, 0xd8cfc4);
  addSolid(0, 120, 16, 16, 0.9, 0xc9bfb4);
  addSolid(0, 120, 12, 12, 1.35, 0xbcb2a8);
  addPart(sphereGeo(5, 10), 0xefe6dc, scene, 0, 1.35, 120).scale.y = 0.85;
  addCollider(0, 120, 8, 8, 5);
  addSolid(0, 120, 3.4, 3.4, 7.4, GOLD, 5.6);
  for (const x of [-0.7, 0.7])
    addPart(boxGeo(0.7, 0.3, 0.06), 0x1b2a6b, scene, x, 6.5, 121.72, false);
  addPart(cylinderGeo(0.1, 1.5, 3, 8), GOLD, scene, 0, 8.9, 120);
  addPart(sphereGeo(0.4, 6), GOLD, scene, 0, 10.6, 120);
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    for (let i = 1; i < 10; i++) {
      const t = i / 10,
        f = new THREE.Mesh(
          new THREE.PlaneGeometry(1.2, 0.9),
          new THREE.MeshBasicMaterial({
            color: [0x2f6fd0, 0xf0f0f0, 0xd02f2f, 0x2fa84a, 0xe8c83a][i % 5],
            side: THREE.DoubleSide,
          }),
        );
      f.position.set(sx * 10 * t, 10.2 - 9.6 * t - Math.sin(t * 3.14) * 0.8, 120 + sz * 10 * t);
      f.rotation.y = sx * sz * 0.8;
      scene.add(f);
    }
  pagoda(-19, 126, 1, 1, TIERS_SMALL_PAGODA);
  pagoda(19, 126, 1, 1, TIERS_SMALL_PAGODA);
  for (const x of [-13, 13]) for (const z of [110, 130]) lantern(x, z, 0xffa84a);
  for (const o of scene.children.slice(stupaFrom[0])) {
    o.position.x += STUPA_OFFSET_X;
    o.position.z += STUPA_OFFSET_Z;
  }
  for (const b of colliders.slice(stupaFrom[1]).concat(occluders.slice(stupaFrom[2]))) {
    b.x += STUPA_OFFSET_X;
    b.z += STUPA_OFFSET_Z;
  }
  // 4 west island: forest shrines
  // 4 west island: forest shrines
  hall(-125, 36, 9, 5, 4.5);
  pagoda(-132, 10, 1, 1, TIERS_SMALL_PAGODA);
  pagoda(-116, 28, 1, 1, TIERS_SMALL_PAGODA);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 16) * 17 + 3,
      x = -125 + Math.sin(a) * r,
      z = 20 + Math.cos(a) * r;
    if (
      (Math.abs(z - 20) < 5 && x > -125) ||
      Math.hypot(x + 132, z - 10) < 9 ||
      Math.hypot(x + 116, z - 28) < 9
    )
      continue;
    tree(x, z, 2 + (i % 3) * 0.5);
  }
  // the forbidden ruined shrine (evil() is defined in buildings.js)
  // main courtyard: paving lines, carpet, poles, prayer flags, lions, Garuda pillars, chaitya
  for (let i = -4; i <= 4; i++)
    addPart(boxGeo(0.18, 0.06, 40), 0x4f4047, scene, i * 5.5, 0.04, 8, false);
  for (let j = 0; j < 8; j++)
    addPart(boxGeo(50, 0.06, 0.18), 0x4f4047, scene, 0, 0.04, -11 + j * 5.4, false);
  addPart(boxGeo(5, 0.07, 34), 0x7a1f2e, scene, 0, 0.05, 12, false);
  for (const sx of [-1, 1]) addPart(boxGeo(0.22, 0.08, 34), GOLD, scene, sx * 2.6, 0.06, 12, false);
  for (const z of [0, 12, 24]) {
    pole(-19, z, 9, 0x8a1c34);
    pole(19, z, 9, 0x8a1c34);
    flags(-19, 8.6, z, 19, 8.6, z, 16);
  }
  for (const sx of [-1, 1]) {
    addSolid(sx * 6.5, -8.2, 2.2, 3, 1.4, STONE);
    addPart(sphereGeo(1.2, 6), 0x8a7a80, scene, sx * 6.5, 2.2, -7.8);
    addPart(boxGeo(1.2, 0.3, 0.6), GOLD, scene, sx * 6.5, 1.6, -6.5, false);
    const x = sx * 10,
      z = -3;
    addSolid(x, z, 2.4, 2.4, 1, STONE);
    addPart(cylinderGeo(0.5, 0.7, 9, 8), 0x8a7a80, scene, x, 5.5, z);
    addCollider(x, z, 1.2, 1.2, 10);
    addPart(boxGeo(1.2, 1.4, 1.2), GOLD, scene, x, 10.7, z);
    addPart(sphereGeo(0.5, 6), GOLD, scene, x, 11.8, z);
    addPart(boxGeo(2.4, 0.15, 0.6), GOLD, scene, x, 11, z);
    chaitya(sx * 16, -5, 1.5);
    addPart(boxGeo(2, 0.3, 16.5), STONE, scene, sx * 22, 2.55, -2, false);
  }
  tree(-30, 12, 2.6, 0xc2334f, 0xd9566c);
  tree(30, 16, 2.6, 0xc2334f, 0xd9566c);
  tree(120, 34, 2, 0xc2334f, 0xd9566c);
  // evil island menace: red crystals and a rune ring
  // evil island menace: red crystals and a rune ring
  [
    [-10, -92],
    [10, -94],
    [-24, -106],
    [24, -108],
    [-30, -128],
    [30, -130],
  ].forEach(([a, b], i) => {
    const c = addPart(
      cylinderGeo(0, 0.6, 3 + (i % 3), 5),
      0,
      scene,
      ISLANDS[4].x + a,
      1.5 + (i % 3) * 0.4,
      ISLANDS[4].z + b + 125,
    );
    c.material = new THREE.MeshBasicMaterial({
      color: 0x5a4a78,
    });
    c.rotation.z = (i - 2) * 0.12;
  });

  // scattered nature (instanced)
}

function buildMainHalls() {
  // ---- main island: Newari halls and brick pathways ----
  hall(-26, 35, 9, 5, 4.5);
  hall(26, 35, 9, 5, 4.5);
  for (const sx of [-1, 1])
    addPart(boxGeo(3.4, 0.06, 34), 0x7a3a30, scene, sx * 4.6, 0.045, 12, false);
  // ---- evil island: open-air circular boss arena (nothing overhead) ----
}

export { buildMainAndEastIslands, buildMainHalls };
