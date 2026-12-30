// Floating island bodies, sky clutter and the bridges between islands.

import {
  ISLANDS,
  MAIN_ISLAND,
  EAST_ISLAND,
  WEST_ISLAND,
  SOUTH_ISLAND,
  NORTH_ISLAND,
  STONE,
  FRIEZE_RED,
  GOLD,
  ROOF_TILE,
} from '../config.js';
import { addPart, cylinderGeo, sphereGeo, boxGeo } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';
import { edgeAt, addSolid } from './collision.js';
import { roofGeo, addSpire } from './buildings.js';

const clouds = [];

function buildIslandTerrain() {
  ISLANDS.forEach((I, i) => {
    const bad = i == 4,
      d = bad ? 18 : i ? 12 : 20;
    addIslandLayer(I.x, I.z, I.e, 1, -0.25, 0.5, bad ? 0x2a1c26 : 0x6b7a3a, 1);
    addIslandLayer(I.x, I.z, I.e, 0.97, -1.1, 1.2, bad ? 0x3d3048 : 0x5e4a5c, 0.85);
    addIslandLayer(I.x, I.z, I.e, 0.82, -1.7 - d / 2, d, bad ? 0x2c2440 : 0x3f3350, 0.15);
  });
  for (let i = 0; i < 260; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 260) * 40,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (Math.abs(x) < 27 && z > -32 && z < 30) continue;
    addPart(cylinderGeo(0, 0.09, 0.25, 4), i % 3 ? 0x87a344 : 0xd8d27a, scene, x, 0.12, z, false);
  }
  for (let i = 0; i < 70; i++) {
    const c = addPart(
      sphereGeo(6 + (i % 4) * 2.4),
      i % 2 ? 0xc9b3d6 : 0xa592c0,
      scene,
      ((i * 53) % 440) - 220,
      -30 - (i % 3) * 3,
      ((i * 97) % 440) - 220,
      false,
    );
    c.scale.y = 0.4;
    clouds.push(c);
  }

  // assassin, facing +z
}

function buildBridges() {
  bridge(MAIN_ISLAND, EAST_ISLAND, 1, 20);
  bridge(MAIN_ISLAND, WEST_ISLAND, 1, 20);
  bridge(MAIN_ISLAND, SOUTH_ISLAND, 0, 30);
  bridge(MAIN_ISLAND, NORTH_ISLAND, 0, 0, 3.4);
  // 1 main island: Darbar Square
}

function addIslandLayer(cx, cz, E, scale, y, h, c, taper) {
  const g = cylinderGeo(1, taper, h, 40),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      r = E(Math.atan2(x, z)) * scale;
    p.setX(i, x * r);
    p.setZ(i, z * r);
  }
  g.computeVertexNormals();
  addPart(g, c, scene, cx, y, cz, false);
}

function bridge(A, B, ax, pos, gap) {
  const ca = ax ? A.x : A.z,
    cb = ax ? B.x : B.z,
    dir = Math.sign(cb - ca),
    p = ca + dir * (edgeAt(A, ax, pos, dir) - 2),
    q = cb - dir * (edgeAt(B, ax, pos, -dir) - 2),
    m = p + (q - p) * (gap ? 0.75 : 0.5);
  const WD = 7,
    X = (t, o) => (ax ? t : pos + o),
    Z = (t, o) => (ax ? pos + o : t),
    dm = (L, W) => (ax ? [L, W] : [W, L]);
  const seg = (u, v, c) => {
    const L = Math.abs(v - u),
      mid = (u + v) / 2,
      [w, d] = dm(L, WD);
    addSolid(X(mid, 0), Z(mid, 0), w, d, 0.03, c, -1.2);
    const [rw, rd] = dm(L, 2.2);
    addPart(boxGeo(rw, 0.04, rd), 0x7a1f2e, scene, X(mid, 0), 0.05, Z(mid, 0), false);
    for (const sd of [-1, 1]) {
      const o = sd * 3.2,
        [pw, pd] = dm(L, 0.6),
        [cw, cd] = dm(L, 0.85);
      addSolid(X(mid, o), Z(mid, o), pw, pd, 1.1, STONE);
      addPart(boxGeo(cw, 0.14, cd), FRIEZE_RED, scene, X(mid, o), 1.17, Z(mid, o), false);
      const n = Math.max(1, Math.round(L / 8));
      for (let i = 0; i <= n; i++) {
        const t = u + ((v - u) * i) / n;
        addPart(boxGeo(0.9, 1.7, 0.9), 0x6d5c64, scene, X(t, o), 0.85, Z(t, o), false);
        addPart(sphereGeo(0.3, 6), GOLD, scene, X(t, o), 1.85, Z(t, o), false);
        if (i % 2) {
          const l = addPart(boxGeo(0.34, 0.34, 0.34), 0, scene, X(t, o), 2.25, Z(t, o), false);
          l.material = new THREE.MeshBasicMaterial({
            color: 0xffa84a,
          });
        }
      }
      const m2 = Math.max(2, Math.round(L / 13));
      for (let i = 1; i < m2; i++) {
        const t = u + ((v - u) * i) / m2;
        addPart(cylinderGeo(1.3, 1.9, 40, 8), 0x6a5a62, scene, X(t, o), -21.2, Z(t, o));
        addPart(cylinderGeo(1.55, 1.55, 0.5, 8), FRIEZE_RED, scene, X(t, o), -1.5, Z(t, o), false);
        if (i < m2 - 1) {
          const t2 = u + ((v - u) * (i + 1)) / m2,
            r = Math.abs(t2 - t) / 2 - 1.6,
            a = addPart(
              new THREE.TorusGeometry(r, 0.3, 5, 10, Math.PI),
              0xc98a3a,
              scene,
              X((t + t2) / 2, o),
              -1.2 - r,
              Z((t + t2) / 2, o),
              false,
            );
          if (!ax) a.rotation.y = Math.PI / 2;
        }
      }
    }
  };
  const gate = (t) => {
    for (const sd of [-1, 1]) {
      const [gw, gd] = dm(4, 1.8),
        [tw, td] = dm(4.3, 0.5);
      addSolid(X(t, sd * 3.5), Z(t, sd * 3.5), gw, gd, 7, 0x7d6b72, -1.2);
      addPart(boxGeo(tw, 0.3, td), FRIEZE_RED, scene, X(t, sd * 3.5), 3.6, Z(t, sd * 3.5), false);
    }
    const [lw, ld] = dm(4, WD + 1.8),
      [vw, vd] = dm(4.6, WD + 2.4);
    addPart(boxGeo(lw, 1.7, ld), 0x7d6b72, scene, X(t, 0), 6.15, Z(t, 0));
    addPart(boxGeo(vw, 0.2, vd), FRIEZE_RED, scene, X(t, 0), 5.3, Z(t, 0), false);
    addPart(boxGeo(vw, 0.2, vd), FRIEZE_RED, scene, X(t, 0), 7.05, Z(t, 0), false);
    const rf = addPart(roofGeo(5.2, 2), ROOF_TILE, scene, X(t, 0), 8.2, Z(t, 0));
    rf.scale.set(ax ? 0.6 : 1, 1, ax ? 1 : 0.6);
    addSpire(X(t, 0), 9.2, Z(t, 0), 1);
  };
  if (gap) {
    seg(p, m - (dir * gap) / 2, 0x8a7a80);
    seg(m + (dir * gap) / 2, q, 0x7a6a70);
    gate(p);
    for (let i = 0; i < 3; i++) {
      const s = 0.8 - i * 0.15,
        r = addPart(
          boxGeo(s, s, s),
          0x6a5a62,
          scene,
          X(m + (i - 1) * 0.9, (i - 1) * 1.8),
          -0.8 - i * 0.7,
          Z(m + (i - 1) * 0.9, (i - 1) * 1.8),
        );
      r.rotation.set(i, i * 0.7, 0.3);
    }
  } else {
    seg(p, q, 0x8a7a80);
    gate(p);
    gate(q);
  }
}

export { clouds, buildIslandTerrain, buildBridges };
