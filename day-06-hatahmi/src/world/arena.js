// The open circular boss arena on the evil island (south side of the map).

import { GAME_CONFIG, ISLANDS } from '../config.js';
import { lambert, addPart, cylinderGeo, boxGeo } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';
import { seededRandom } from '../utils/random.js';
import { addSolid, edgeAt } from './collision.js';
import { pole } from './buildings.js';
import { drift } from './nature.js';

function buildArena() {
  // ---- evil island: open-air circular boss arena (nothing overhead) ----
  (function () {
    const { cx, cz, r } = GAME_CONFIG.arena,
      E4 = ISLANDS[4];
    const ring = (a, b, c, y, basic, o) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(a, b, 64),
        basic
          ? new THREE.MeshBasicMaterial({
              color: c,
              transparent: o < 1,
              opacity: o,
              depthWrite: false,
            })
          : lambert(c),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(cx, y, cz);
      scene.add(m);
    };
    const flat = (geo, c, x, y, z) => {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: c,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      scene.add(m);
    };
    const lay = (geo, c, x, z, y, ry, basic) => {
      const m = addPart(geo, c, scene, cx + x, y, cz + z, false);
      if (basic)
        m.material = new THREE.MeshBasicMaterial({
          color: c,
        });
      m.rotation.y = ry;
    };
    addPart(cylinderGeo(r + 0.8, r + 0.8, 0.03, 64), 0x14090e, scene, cx, 0.015, cz, false);
    addPart(cylinderGeo(r, r, 0.03, 64), 0x3a1620, scene, cx, 0.03, cz, false);
    [
      [2.6, 6, 0x5a1a28],
      [6, 9.5, 0x3a1620],
      [9.5, 10.3, 0x7a2234],
      [10.3, 15, 0x4a1824],
      [15.7, 22, 0x34121c],
      [22.7, 29, 0x42161f],
    ].forEach(([a, b, c], i) => ring(a, b, c, 0.05 + i * 0.003));
    ring(15, 15.7, 0xff2a3a, 0.07, true, 0.55);
    ring(22, 22.7, 0xff2a3a, 0.07, true, 0.4);
    ring(29, 30, 0x14090e, 0.06);
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      lay(boxGeo(0.16, 0.03, 24), 0x14090e, Math.sin(a) * 15, Math.cos(a) * 15, 0.078, a);
    }
    ring(0, 2.6, 0x2a0e16, 0.06);
    ring(2.6, 3.1, 0xff2a3a, 0.075, true, 0.8);
    flat(new THREE.CircleGeometry(1.5, 24), 0xff3a4a, cx, 0.085, cz);
    for (const rot of [0, Math.PI / 4])
      for (let i = 0; i < 4; i++) {
        const a = rot + (i * Math.PI) / 2;
        lay(boxGeo(8.4, 0.03, 0.4), 0xff2a3a, Math.sin(a) * 4.2, Math.cos(a) * 4.2, 0.09, a, true);
      }
    for (const a of [0, 2.094, -2.094]) {
      const mx = cx + Math.sin(a) * 19.5,
        mz = cz + Math.cos(a) * 19.5;
      flat(new THREE.RingGeometry(1.9, 2.3, 28), 0xb88a5a, mx, 0.085, mz);
      flat(new THREE.CircleGeometry(1.9, 28), 0xc4223a, mx, 0.08, mz);
      for (const q of [0, Math.PI / 2])
        addPart(boxGeo(0.3, 0.03, 2.8), 0x2a0a12, scene, mx, 0.09, mz, false).rotation.y = q + a;
    }
    for (let i = 0; i < 18; i++) {
      const a = seededRandom() * 6.283,
        rr = 7 + seededRandom() * 20,
        c = addPart(
          boxGeo(0.14, 0.03, 2 + seededRandom() * 4),
          0,
          scene,
          cx + Math.sin(a) * rr,
          0.1,
          cz + Math.cos(a) * rr,
          false,
        );
      c.material = new THREE.MeshBasicMaterial({
        color: 0xff2a3a,
      });
      c.rotation.y = seededRandom() * 6;
    }
    for (let i = 0; i < 44; i++) {
      const a = (i * 6.283) / 44;
      if (Math.abs(a - Math.PI) < 0.26) continue;
      addPart(
        boxGeo(3.2, 0.6, 1.5),
        0x2a1c26,
        scene,
        cx + Math.sin(a) * (r + 1.2),
        0.3,
        cz + Math.cos(a) * (r + 1.2),
      ).rotation.y = a;
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8,
        x = cx + Math.sin(a) * 26,
        z = cz + Math.cos(a) * 26;
      addSolid(x, z, 1.1, 1.1, 0.9, 0x2a2028);
      addPart(cylinderGeo(0.75, 0.5, 0.45, 6), 0x1a1216, scene, x, 1.1, z, false);
      const f = addPart(boxGeo(0.5, 0.9, 0.5), 0, scene, x, 1.7, z, false);
      f.material = new THREE.MeshBasicMaterial({
        color: 0xff5a30,
      });
      f.rotation.y = a;
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.5,
        x = cx + Math.sin(a) * 22,
        z = cz + Math.cos(a) * 22;
      addSolid(x, z, 1.5, 1.5, 2.4, 0x2c2230);
      addPart(boxGeo(1.9, 0.3, 1.9), 0x1a1216, scene, x, 2.55, z, false);
    }
    for (const a of [
      Math.PI - 1.1,
      Math.PI - 0.6,
      Math.PI - 0.2,
      Math.PI + 0.2,
      Math.PI + 0.6,
      Math.PI + 1.1,
    ])
      pole(cx + Math.sin(a) * 28.5, cz + Math.cos(a) * 28.5, 7, 0x8a1c34);
    for (let i = 0; i < 30; i++) {
      const a = (i * 6.283) / 30 + 0.05,
        c = Math.cos(a);
      if (c < -0.98) continue;
      const x = cx + Math.sin(a) * 33.5,
        z = cz + Math.cos(a) * 33.5,
        h =
          c > 0.35
            ? 0.7 + seededRandom() * 0.7
            : c > -0.2
              ? 2.5 + seededRandom() * 4
              : 4 + seededRandom() * 9,
        w = 2 + seededRandom() * 2.5;
      addSolid(x, z, w, w, h, i % 3 ? 0x2c2230 : 0x3a2c3a);
      if (h > 3)
        addPart(
          boxGeo(w * 0.7, 0.5, w * 0.7),
          0x1a1216,
          scene,
          x + seededRandom() - 0.5,
          h + 0.25,
          z + seededRandom() - 0.5,
          false,
        );
    }
    const len = edgeAt(E4, false, E4.x, -1) - 2 - (r + 2),
      z0 = cz - r - 2;
    if (len > 1) {
      addPart(boxGeo(6, 0.05, len), 0x3a2c3a, scene, cx, 0.03, z0 - len / 2, false);
      for (const s of [-1, 1]) {
        addSolid(cx + s * 5, z0 - 3, 1.4, 1.4, 3.2, 0x2c2230);
        addPart(boxGeo(1.8, 0.3, 1.8), 0x1a1216, scene, cx + s * 5, 3.35, z0 - 3, false);
        const f = addPart(boxGeo(0.5, 0.8, 0.5), 0, scene, cx + s * 5, 3.9, z0 - 3, false);
        f.material = new THREE.MeshBasicMaterial({
          color: 0xff5a30,
        });
      }
    }
    for (let i = 0; i < 18; i++) {
      const a = seededRandom() * 6.283,
        rr = 36 + seededRandom() * 14,
        k = 1 + seededRandom() * 2.6,
        m = addPart(
          boxGeo(k, k * 0.8, k * 1.2),
          i % 2 ? 0x2c2230 : 0x3a1620,
          scene,
          cx + Math.sin(a) * rr,
          -3 + seededRandom() * 9,
          cz + Math.cos(a) * rr,
        );
      m.rotation.set(seededRandom(), seededRandom(), seededRandom());
      drift.push({
        m,
        y: m.position.y,
        p: seededRandom() * 6,
      });
    }
    const L = new THREE.PointLight(0xff2030, 0.6, 55);
    L.position.set(cx, 7, cz);
    scene.add(L);
  })();
  // backdrop attached to the camera: mountains and sunset
}

export { buildArena };
