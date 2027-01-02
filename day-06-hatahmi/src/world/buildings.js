// Reusable scenery: pagodas, halls, trees, lanterns, flags.
// evil() and castle() are not called yet; they are kept for later development.

import { cylinderGeo, addPart, sphereGeo, boxGeo } from '../engine/shapes.js';
import { GOLD, STONE, TIMBER, BRICK_RED, FRIEZE_RED, ROOF_TILE, NORTH_ISLAND } from '../config.js';
import { scene } from '../engine/scene.js';
import { addCollider, addSolid, occluders, edgeAt } from './collision.js';

const roofGeo = (hs, h) => {
  const g = cylinderGeo(0.02, hs * 1.4142, h, 4);
  g.rotateY(Math.PI / 4);
  return g;
};

const addSpire = (x, y, z, k) => {
  addPart(cylinderGeo(0.02 * k, 0.16 * k, 0.9 * k, 5), GOLD, scene, x, y + 0.45 * k, z);
  addPart(sphereGeo(0.14 * k, 6), GOLD, scene, x, y + 0.95 * k, z);
};

const tree = (x, z, s, c1 = 0x5f7d3a, c2 = 0x4f6b32) => {
  addPart(cylinderGeo(0.18 * s, 0.3 * s, 2.4 * s, 6), 0x4a3626, scene, x, 1.2 * s, z);
  addCollider(x, z, 0.7 * s, 0.7 * s, 2.4 * s);
  [
    [0, 3.1, 0, 1.4],
    [0.8, 2.7, 0.3, 1],
    [-0.7, 2.8, -0.4, 1.1],
  ].forEach(([a, b, c, r], i) =>
    addPart(sphereGeo(r * s, 6), i % 2 ? c2 : c1, scene, x + a * s, b * s, z + c * s),
  );
};

const TIERS_GREAT_TEMPLE = [
  [5.2, 2.5, 0.85, 2.2, 0.9],
  [3.8, 1.8, 0.8, 1.5, 0.7],
  [2.7, 1.3, 0.85, 0, 0],
];

const TIERS_SMALL_PAGODA = [
  [5.2, 2.5, 0.85, 2.2, 0.9],
  [3.8, 1.8, 0.8, 0, 0],
];

const TIERS_TOWER = [
  [5.2, 2.5, 0.85, 2.2, 0.9],
  [4.4, 2.1, 0.8, 1.8, 0.7],
  [3.6, 1.7, 0.8, 1.5, 0.7],
  [2.8, 1.3, 0.8, 1.1, 0.6],
  [2, 0.9, 0.85, 0, 0],
];

function lantern(x, z, c) {
  addSolid(x, z, 0.45, 0.45, 0.55, STONE);
  const l = addPart(boxGeo(0.3, 0.3, 0.3), 0, scene, x, 0.7, z, false);
  l.material = new THREE.MeshBasicMaterial({
    color: c,
  });
  addPart(roofGeo(0.22, 0.25), TIMBER, scene, x, 0.97, z);
}

// k scales the footprint, hk the height; plinth steps stay walkable
function door(cx, cz, k, hk) {
  const u = Math.min(k, hk * 0.9),
    fz = cz + 1.2 * k,
    y0 = 1.35,
    W = 0.9 * u,
    dh = hk,
    sp = y0 + dh,
    R = W / 2 + 0.22 * u,
    WOOD = 0x7a5a3c,
    CARV = 0x7a6550,
    DK = 0x4a382a;
  const bx = (w, h, d, c, x, y, z) => addPart(boxGeo(w, h, d), c, scene, cx + x, y, fz + z, false);
  const ar = (r, d, c, zo) => {
    const g = new THREE.CylinderGeometry(r, r, d, 14, 1, false, Math.PI / 2, Math.PI);
    g.rotateX(Math.PI / 2);
    addPart(g, c, scene, cx, sp, fz + zo, false);
  };
  for (const s of [-1, 1]) {
    const px = s * (W / 2 + 0.13 * u);
    bx(0.17 * u, dh, 0.14 * u, CARV, px, y0 + dh / 2, 0.07 * u);
    bx(0.28 * u, 0.1 * u, 0.18 * u, DK, px, sp + 0.05 * u, 0.09 * u);
    for (let i = 1; i < 4; i++)
      bx(0.23 * u, 0.05 * u, 0.16 * u, DK, px, y0 + (i * dh) / 4, 0.08 * u);
  }
  ar(R, 0.12 * u, CARV, 0.06 * u);
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.5) / 9) * Math.PI,
      r = W / 2 + 0.11 * u;
    addPart(
      sphereGeo(0.05 * u + 0.01, 5),
      i % 2 ? GOLD : DK,
      scene,
      cx + r * Math.cos(a),
      sp + r * Math.sin(a),
      fz + 0.14 * u,
      false,
    );
  }
  bx(W, dh, 0.16 * u, WOOD, 0, y0 + dh / 2, 0.08 * u);
  ar(W / 2, 0.16 * u, WOOD, 0.08 * u);
  for (const x of [-0.3, -0.15, 0.15, 0.3])
    bx(0.025 * u, dh, 0.02 * u, 0x4a3524, x * u, y0 + dh / 2, 0.17 * u);
  bx(0.07 * u, dh + W * 0.45, 0.03 * u, 0x58402b, 0, y0 + (dh + W * 0.45) / 2, 0.175 * u);
  bx(0.22 * u, 0.3 * u, 0.1 * u, 0xb89868, 0, sp + R + 0.15 * u, 0.06 * u);
  addPart(
    cylinderGeo(0, 0.08 * u, 0.1 * u, 5),
    GOLD,
    scene,
    cx,
    sp + R + 0.35 * u,
    fz + 0.06 * u,
    false,
  );
  bx(W + 0.7 * u, 0.08 * hk, 0.26 * u, STONE, 0, y0 + 0.04 * hk, 0.1 * u);
}

function pagoda(cx, cz, k, hk, tiers) {
  addSolid(cx, cz + 0.4 * k, 9 * k, 5 * k, 0.45, STONE);
  addSolid(cx, cz + 0.2 * k, 7.4 * k, 4 * k, 0.9, 0x6d5c64);
  addSolid(cx, cz, 5.6 * k, 3.2 * k, 1.35, 0x5f5058);
  const i0 = scene.children.length;
  const bh = 1.95 * hk;
  addSolid(cx, cz, 2.8 * k, 2.4 * k, 1.35 + bh, BRICK_RED, 1.35);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      addPart(
        boxGeo(0.22 * k, bh, 0.22 * k),
        TIMBER,
        scene,
        cx + sx * 1.4 * k,
        1.35 + bh / 2,
        cz + sz * 1.2 * k,
      );
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const wy = 1.35 + bh * 0.55,
        wz = cz + sz * (1.2 * k + 0.02);
      addPart(
        boxGeo(0.5 * k, 0.9 * hk, 0.08 * k),
        TIMBER,
        scene,
        cx + sx * 0.95 * k,
        wy,
        wz,
        false,
      );
      addPart(
        boxGeo(0.38 * k, 0.72 * hk, 0.1 * k),
        GOLD,
        scene,
        cx + sx * 0.95 * k,
        wy,
        wz + sz * 0.01,
        false,
      );
      addPart(
        boxGeo(0.05 * k, 0.72 * hk, 0.12 * k),
        TIMBER,
        scene,
        cx + sx * 0.95 * k,
        wy,
        wz + sz * 0.02,
        false,
      );
    }
  door(cx, cz, k, hk);
  let y = 1.35 + bh,
    wx = 2.8 * k,
    wz = 2.4 * k;
  for (const [v, hs, h, bw, bb] of tiers) {
    const y0 = y,
      V = v * k,
      dy = 0.6 * hk,
      ox = (V - wx) / 2,
      oz = (V - wz) / 2,
      ax = Math.atan2(dy, ox),
      az = Math.atan2(dy, oz),
      n = k > 2 ? 3 : 2;
    addPart(boxGeo(V, 0.14 * hk, V), FRIEZE_RED, scene, cx, y + 0.07 * hk, cz);
    addPart(roofGeo(hs * k, h * hk), ROOF_TILE, scene, cx, y + (0.14 + h / 2) * hk, cz);
    y += (0.14 + h) * hk;
    for (const sd of [-1, 1])
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) - 0.5;
        addPart(
          boxGeo(0.16 * k, 0.16 * k, Math.hypot(oz, dy)),
          TIMBER,
          scene,
          cx + u * wx * 0.8,
          y0 - dy / 2,
          cz + sd * (wz / 2 + oz / 2),
          false,
        ).rotation.x = -sd * az;
        addPart(
          boxGeo(Math.hypot(ox, dy), 0.16 * k, 0.16 * k),
          TIMBER,
          scene,
          cx + sd * (wx / 2 + ox / 2),
          y0 - dy / 2,
          cz + u * wz * 0.8,
          false,
        ).rotation.z = sd * ax;
      }
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        addPart(
          sphereGeo(0.11 * Math.min(k, 2.2) + 0.04, 5),
          GOLD,
          scene,
          cx + sx * (V / 2 - 0.1),
          y0 - 0.12,
          cz + sz * (V / 2 - 0.1),
          false,
        );
    if (bb) {
      addPart(boxGeo(bw * k, bb * hk, bw * k), BRICK_RED, scene, cx, y + (bb * hk) / 2, cz);
      addPart(
        boxGeo(bw * k * 0.34, bb * hk * 0.55, 0.1 * k),
        GOLD,
        scene,
        cx,
        y + (bb * hk) / 2,
        cz + (bw * k) / 2 + 0.02,
        false,
      );
      y += bb * hk;
      wx = wz = bw * k;
    }
  }
  addSpire(cx, y, cz, k * 0.6 + hk * 0.4);
  occluders.push({
    x: cx,
    z: cz,
    w: 5 * k,
    d: 5 * k,
    y,
    meshes: scene.children.slice(i0),
  });
}

// the forbidden ruined shrine, written for the evil island
function evil(cx, cz, k, hk) {
  const top = 0.8 + 1.6 * hk;
  addSolid(cx, cz + 0.2 * k, 6.2 * k, 4.6 * k, 0.4, 0x4a4048);
  addSolid(cx, cz + 0.1 * k, 4.6 * k, 3.4 * k, 0.8, 0x3e343e);
  addSolid(cx, cz, 2.2 * k, 1.9 * k, top, 0x2e2430, 0.8);
  const dr = addPart(
    boxGeo(k, 1.2 * hk, 0.05),
    0,
    scene,
    cx,
    0.8 + 0.6 * hk,
    cz + 0.95 * k + 0.03,
    false,
  );
  dr.material = new THREE.MeshBasicMaterial({
    color: 0xff2a3a,
  });
  const rl = new THREE.PointLight(0xff2030, 1.6, 9 * k);
  rl.position.set(cx, 1.5 * hk, cz + 1.7 * k);
  scene.add(rl);
  addPart(
    roofGeo(1.5 * k, 0.8 * hk),
    0x3a2c30,
    scene,
    cx - 0.2 * k,
    top + 0.45 * hk,
    cz,
  ).rotation.set(-0.12, 0, 0.2);
  addPart(
    cylinderGeo(0.02 * k, 0.14 * k, 0.8 * hk, 5),
    0x6b5a3a,
    scene,
    cx - 0.5 * k,
    top + 1.1 * hk,
    cz,
  ).rotation.z = 0.45;
  [
    [-0.9, 0.5, 0.4, 0.3],
    [0.8, 0.3, -0.2, -0.5],
    [0.2, 0.7, -0.6, 0.7],
  ].forEach(([a, b, c, r]) =>
    addPart(
      boxGeo(0.14 * k, 0.14 * k, 2.2 * k),
      TIMBER,
      scene,
      cx + a * k,
      top + b * hk,
      cz + c * k,
    ).rotation.set(r, r * 0.6, r * 0.3),
  );
  for (const sx of [-1, 1]) {
    const x = cx + sx * 3.6 * k,
      z = cz + 1.4 * k;
    addPart(cylinderGeo(0.05 * k, 0.05 * k, 3.2 * hk, 5), TIMBER, scene, x, 1.6 * hk, z);
    const b = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7 * k, 1.3 * hk),
      new THREE.MeshBasicMaterial({
        color: 0x8a1c34,
        side: THREE.DoubleSide,
      }),
    );
    b.position.set(x + 0.38 * k, 2.5 * hk, z);
    b.rotation.y = 0.4;
    scene.add(b);
  }
  const tx = cx - 2.6 * k,
    tz = cz - 1.6 * k;
  addPart(cylinderGeo(0.1 * k, 0.2 * k, 2.2 * hk, 5), 0x2a2028, scene, tx, 1.1 * hk, tz);
  addCollider(tx, tz, 0.5 * k, 0.5 * k, 2.2 * hk);
  [
    [0.5, 2, 0.8],
    [-0.5, 2.3, -0.7],
    [0.1, 2.6, 0.2],
  ].forEach(
    ([a, b, r]) =>
      (addPart(
        cylinderGeo(0.03 * k, 0.06 * k, 1.1 * hk, 4),
        0x2a2028,
        scene,
        tx + a * k,
        b * hk,
        tz,
      ).rotation.z = r),
  );
  lantern(cx - 2.4 * k, cz + 2.6 * k, 0x8a1c34);
  lantern(cx + 2.6 * k, cz + 2.6 * k, 0x8a1c34);
  [
    [-4, 2],
    [4, -1],
    [-3, -3],
    [3.5, 3],
    [2, 4.6],
  ].forEach(([a, b], i) =>
    addSolid(cx + a * k, cz + b * k, 0.9 * k, 0.9 * k, 0.6 + (i % 3) * 0.7, 0x4a4048),
  );
}
// the dark castle of the evil island: curtain walls, gate, five-tier keep, spired towers
function castle(cx, cz) {
  const SD = 0x3b3540,
    SM = 0x4a424f,
    TR = 0x2a2430,
    SL = 0x34506a,
    GL = 0xff3050,
    hw = 18,
    hd = 15;
  const win = (x, y, z, w, h, ry = 0) => {
    const m = addPart(boxGeo(w, h, 0.3), 0, scene, x, y, z, false);
    m.material = new THREE.MeshBasicMaterial({
      color: GL,
    });
    m.rotation.y = ry;
  };
  const merl = (x0, z0, x1, z1, y) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.2));
    for (let i = 0; i <= n; i += 2)
      addPart(
        boxGeo(1.2, 1.1, 1.2),
        SM,
        scene,
        x0 + ((x1 - x0) * i) / n,
        y + 0.55,
        z0 + ((z1 - z0) * i) / n,
        false,
      );
  };
  const tower = (x, z, r, h, sp, wy) => {
    addPart(cylinderGeo(r, r * 1.08, h, 10), SD, scene, x, h / 2, z);
    addCollider(x, z, r * 1.7, r * 1.7, h);
    addPart(cylinderGeo(r * 1.2, r * 1.2, 1.2, 10), SM, scene, x, h + 0.6, z, false);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      addPart(
        boxGeo(0.9, 1, 0.9),
        SM,
        scene,
        x + Math.sin(a) * r * 1.12,
        h + 1.7,
        z + Math.cos(a) * r * 1.12,
        false,
      );
    }
    addPart(cylinderGeo(0, r * 1.05, sp, 8), SL, scene, x, h + 1.2 + sp / 2, z);
    addPart(cylinderGeo(0.04, 0.04, 2.4, 4), TR, scene, x, h + 1.2 + sp + 1.2, z, false);
    const f = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.9),
      new THREE.MeshBasicMaterial({
        color: 0x8a1c34,
        side: THREE.DoubleSide,
      }),
    );
    f.position.set(x + 0.8, h + 1.2 + sp + 2, z);
    scene.add(f);
    for (const y of wy)
      for (const a of [-0.8, 0, 0.8])
        win(x + Math.sin(a) * r * 1.04, y, z + Math.cos(a) * r * 1.04, 0.7, 1.5, a);
  };
  addSolid(cx - 11.5, cz + hd, 13, 3, 7, SD);
  addSolid(cx + 11.5, cz + hd, 13, 3, 7, SD);
  addSolid(cx - hw, cz, 3, 2 * hd, 7, SD);
  addSolid(cx + hw, cz, 3, 2 * hd, 7, SD);
  addSolid(cx, cz - hd, 2 * hw, 3, 7, SD);
  merl(cx - hw, cz + hd, cx - 5, cz + hd, 7);
  merl(cx + 5, cz + hd, cx + hw, cz + hd, 7);
  merl(cx - hw, cz - hd, cx - hw, cz + hd, 7);
  merl(cx + hw, cz - hd, cx + hw, cz + hd, 7);
  merl(cx - hw, cz - hd, cx + hw, cz - hd, 7);
  for (const s of [-1, 1]) tower(cx + s * 8.4, cz + hd, 3.2, 15, 10, [6, 10]);
  addPart(boxGeo(11.4, 2.6, 3.4), SD, scene, cx, 8.2, cz + hd);
  addPart(boxGeo(11.8, 0.4, 3.8), TR, scene, cx, 9.6, cz + hd, false);
  for (let i = -4; i <= 4; i++)
    addPart(boxGeo(0.25, 1.6, 0.25), TR, scene, cx + i * 1.1, 5.9, cz + hd + 1.2, false);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) tower(cx + sx * hw, cz + sz * hd, 3.8, 17, 11, [7, 12]);
    tower(cx + sx * hw, cz, 2.8, 12, 8, [8]);
  }
  tower(cx, cz - hd, 3, 13, 9, [8]);
  const kz = cz - 4;
  addSolid(cx, kz + 0.5, 20, 15, 0.45, SM);
  addSolid(cx, kz + 0.3, 18, 13.6, 0.9, SM);
  addSolid(cx, kz, 16, 12, 12, SD);
  addSolid(cx, kz, 11, 9, 20, SD, 12);
  addSolid(cx, kz, 7, 6, 27, SD, 20);
  for (const [w, d, y] of [
    [8, 6, 12],
    [5.5, 4.5, 20],
    [3.5, 3, 27],
  ]) {
    merl(cx - w, kz + d, cx + w, kz + d, y);
    merl(cx - w, kz - d, cx + w, kz - d, y);
    merl(cx - w, kz - d, cx - w, kz + d, y);
    merl(cx + w, kz - d, cx + w, kz + d, y);
  }
  tower(cx, kz, 2.6, 42, 14, [33, 38]);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) tower(cx + sx * 8, kz + sz * 6, 1.5, 17, 7, []);
  for (const y of [4.5, 8.5])
    for (const x of [-6, -3.4, 3.4, 6]) win(cx + x, y, kz + 6.18, 0.8, 1.8);
  addPart(boxGeo(5, 6.6, 0.4), TR, scene, cx, 3.3, kz + 6.1, false);
  win(cx, 2.9, kz + 6.28, 3.6, 5.2);
  for (const y of [15, 18]) for (const x of [-3.5, 0, 3.5]) win(cx + x, y, kz + 4.68, 0.8, 2);
  for (const x of [-1.8, 1.8]) win(cx + x, 24, kz + 3.18, 0.8, 2);
  addPart(boxGeo(2 * hw - 3, 0.05, 2 * hd - 3), 0x2e2832, scene, cx, 0.03, cz, false);
  addPart(boxGeo(4, 0.06, hd - 2), 0x7a1f2e, scene, cx, 0.05, cz + 8.5, false);
  for (const s of [-1, 1]) for (const z of [cz + 6, cz + 11]) lantern(cx + s * 4.2, z, 0xff4060);
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 5),
      new THREE.MeshBasicMaterial({
        color: 0x8a1c34,
        side: THREE.DoubleSide,
      }),
    );
    b.position.set(cx + s * 8.4, 9, cz + hd + 3.4);
    scene.add(b);
  }
  const qz = NORTH_ISLAND.z + edgeAt(NORTH_ISLAND, false, 30, 1) - 2,
    gz = cz + hd + 4,
    len = qz - gz;
  if (len > 2) {
    addPart(boxGeo(5.5, 0.05, len), SM, scene, cx, 0.03, gz + len / 2, false);
    for (let z = gz + 3; z < qz - 5; z += 8)
      for (const s of [-1, 1]) lantern(cx + s * 3.6, z, 0xff4060);
  }
  const rl = new THREE.PointLight(0xff2030, 1.8, 60);
  rl.position.set(cx, 8, cz + 8);
  scene.add(rl);
}

function shikhara(x, z, k) {
  addSolid(x, z, 6 * k, 6 * k, 0.45, STONE);
  addSolid(x, z, 4.4 * k, 4.4 * k, 0.9, 0x6d5c64);
  const i0 = scene.children.length;
  addSolid(x, z, 3.2 * k, 3.2 * k, 3 * k, 0xb8a89a, 0.9);
  let y = 3 * k;
  for (let i = 0; i < 6; i++) {
    const w = (3 - i * 0.42) * k;
    addPart(boxGeo(w, 0.8 * k, w), i % 2 ? 0xa89888 : 0xb8a89a, scene, x, y + 0.4 * k, z);
    y += 0.8 * k;
  }
  addPart(boxGeo(0.9 * k, 0.5 * k, 0.9 * k), GOLD, scene, x, y + 0.25 * k, z, false);
  addPart(sphereGeo(0.4 * k, 6), GOLD, scene, x, y + 0.7 * k, z);
  occluders.push({ x, z, w: 3.4 * k, d: 3.4 * k, y: y + k, meshes: scene.children.slice(i0) });
}

function hall(x, z, w, d, h) {
  const i0 = scene.children.length;
  addSolid(x, z, w, d, h, BRICK_RED);
  const a = 0.55,
    hd = d / 2 + 1.2,
    L = hd / Math.cos(a),
    rise = hd * Math.tan(a);
  [1, -1].forEach(
    (sd) =>
      (addPart(
        boxGeo(w + 2, 0.3, L),
        ROOF_TILE,
        scene,
        x,
        h + rise / 2 + 0.15,
        z + (sd * hd) / 2,
      ).rotation.x = sd * a),
  );
  addPart(boxGeo(w + 2, 0.3, 0.4), GOLD, scene, x, h + rise + 0.3, z, false);
  for (let i = 0; i < 4; i++) {
    const wx = x + ((i - 1.5) * w) / 4;
    addPart(boxGeo(w / 6, h * 0.4, 0.1), TIMBER, scene, wx, h * 0.55, z + d / 2 + 0.02, false);
    addPart(boxGeo(w / 8, h * 0.3, 0.12), GOLD, scene, wx, h * 0.55, z + d / 2 + 0.03, false);
  }
  occluders.push({
    x,
    z,
    w: w + 2,
    d: d + 2.4,
    y: h + rise + 0.5,
    meshes: scene.children.slice(i0),
  });
}

function chaitya(x, z, s) {
  addSolid(x, z, 2 * s, 2 * s, 0.6 * s, 0xd8cfc4);
  addPart(sphereGeo(0.8 * s, 7), 0xefe6dc, scene, x, 0.6 * s, z);
  addPart(cylinderGeo(0.05 * s, 0.4 * s, 1.4 * s, 6), GOLD, scene, x, 1.9 * s, z);
}

function flags(x1, y1, z1, x2, y2, z2, n) {
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1),
      f = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 0.8),
        new THREE.MeshBasicMaterial({
          color: [0x2f6fd0, 0xf0f0f0, 0xd02f2f, 0x2fa84a, 0xe8c83a][i % 5],
          side: THREE.DoubleSide,
        }),
      );
    f.position.set(
      x1 + (x2 - x1) * t,
      y1 + (y2 - y1) * t - Math.sin(t * 3.14) * 1.2,
      z1 + (z2 - z1) * t,
    );
    f.rotation.y = Math.atan2(z1 - z2, x2 - x1);
    scene.add(f);
  }
}

function pole(x, z, h, c) {
  addPart(cylinderGeo(0.1, 0.12, h, 5), TIMBER, scene, x, h / 2, z, false);
  const b = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 3.2),
    new THREE.MeshBasicMaterial({
      color: c,
      side: THREE.DoubleSide,
    }),
  );
  b.position.set(x + 0.8, h - 1.8, z);
  scene.add(b);
  addPart(sphereGeo(0.25, 5), GOLD, scene, x, h + 0.1, z, false);
}
export {
  roofGeo,
  addSpire,
  tree,
  TIERS_GREAT_TEMPLE,
  TIERS_SMALL_PAGODA,
  TIERS_TOWER,
  lantern,
  pagoda,
  shikhara,
  hall,
  chaitya,
  flags,
  pole,
};
