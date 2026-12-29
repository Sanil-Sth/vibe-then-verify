// The boss model and its attack warning shapes.

import { addJoint, addPart, cylinderGeo, boxGeo, sphereGeo, limb } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';
import { ARENA, BOSS_STATS } from '../config.js';

const BOSS_HIP_HEIGHT = 1.12;

function createBoss() {
  const g = addJoint(scene, ARENA.cx, 0, ARENA.cz);
  g.scale.setScalar(BOSS_STATS.scale);
  const DK = 0x24202a,
    CH = 0x34303a,
    BZ = 0x9a7048,
    MR = 0x5a1428,
    CR = 0x8a1c34;
  const gl = (geo, par, x, y, z) => {
    const m = addPart(geo, 0, par, x, y, z, false);
    m.material = new THREE.MeshBasicMaterial({
      color: 0xff2a40,
    });
    return m;
  };
  const hips = addJoint(g, 0, BOSS_HIP_HEIGHT, 0),
    torso = addJoint(hips, 0, 0, 0),
    head = addJoint(torso, 0, 0.74, 0);
  addPart(cylinderGeo(0.2, 0.24, 0.2, 8), DK, hips, 0, 0, 0, false);
  addPart(cylinderGeo(0.24, 0.4, 0.3, 8), MR, hips, 0, -0.18, 0, false);
  addPart(boxGeo(0.3, 0.64, 0.04), MR, hips, 0, -0.4, 0.27, false);
  addPart(boxGeo(0.05, 0.62, 0.05), BZ, hips, 0, -0.4, 0.3, false);
  for (const s of [-1, 1])
    addPart(boxGeo(0.14, 0.36, 0.2), CH, hips, s * 0.26, -0.3, 0.04, false).rotation.z = s * 0.12;
  addPart(cylinderGeo(0.17, 0.21, 0.16, 8), DK, torso, 0, 0.1, 0, false);
  addPart(cylinderGeo(0.2, 0.17, 0.12, 8), CH, torso, 0, 0.2, 0, false);
  addPart(cylinderGeo(0.33, 0.2, 0.46, 8), CH, torso, 0, 0.5, 0);
  addPart(cylinderGeo(0.34, 0.33, 0.07, 8), BZ, torso, 0, 0.74, 0, false);
  gl(new THREE.BoxGeometry(0.15, 0.17, 0.04), torso, 0, 0.52, 0.26).rotation.z = Math.PI / 4;
  addPart(cylinderGeo(0.12, 0.15, 0.14, 8), DK, torso, 0, 0.82, 0, false);
  for (const s of [-1, 1]) {
    const p = addPart(sphereGeo(0.22, 7), CH, torso, s * 0.44, 0.72, 0);
    p.scale.set(1.15, 0.7, 1.05);
    p.rotation.z = -s * 0.25;
    const q = addPart(sphereGeo(0.17, 6), DK, torso, s * 0.47, 0.64, 0, false);
    q.scale.set(1.1, 0.6, 1);
    addPart(cylinderGeo(0, 0.065, 0.3, 5), DK, torso, s * 0.52, 0.88, 0, false).rotation.z =
      -s * 0.5;
  }
  addPart(sphereGeo(0.23, 8), CH, head, 0, 0.3, 0);
  addPart(cylinderGeo(0.22, 0.25, 0.3, 8), CH, head, 0, 0.15, 0);
  gl(new THREE.BoxGeometry(0.3, 0.05, 0.06), head, 0, 0.17, 0.235);
  addPart(boxGeo(0.34, 0.04, 0.1), DK, head, 0, 0.23, 0.2, false);
  addPart(boxGeo(0.05, 0.2, 0.46), DK, head, 0, 0.52, -0.04, false);
  addPart(cylinderGeo(0, 0.08, 0.55, 5), CR, head, 0, 0.68, -0.3, false).rotation.x = -1;
  addPart(cylinderGeo(0, 0.05, 0.35, 5), CR, head, 0, 0.6, -0.45, false).rotation.x = -1.3;
  const cg = new THREE.PlaneGeometry(1, 1.9, 4, 6),
    cp = cg.attributes.position,
    cc = new Float32Array(cp.count * 3);
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i),
      y = cp.getY(i);
    if (y < -0.9 && i % 2) cp.setY(i, y - 0.2);
    const c = new THREE.Color(Math.abs(x) < 0.2 ? CR : MR);
    cc.set([c.r, c.g, c.b], i * 3);
  }
  cg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const cbase = Float32Array.from(cp.array),
    cape = new THREE.Mesh(
      cg,
      new THREE.MeshLambertMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
      }),
    );
  cape.position.set(0, 0.4, -0.26);
  torso.add(cape);
  const armR = limb(torso, -0.5, 0.72, CH, DK, 0.4, 0.1),
    armL = limb(torso, 0.5, 0.72, CH, DK, 0.4, 0.1),
    legR = limb(hips, -0.15, -0.14, DK, DK, 0.46, 0.13),
    legL = limb(hips, 0.15, -0.14, DK, DK, 0.46, 0.13);
  for (const a of [armR, armL]) {
    addPart(cylinderGeo(0.125, 0.105, 0.28, 8), CH, a[1], 0, -0.18, 0, false);
    const h = addPart(sphereGeo(0.15, 6), DK, a[1], 0, -0.42, 0.02);
    h.scale.set(1, 1.05, 1.2);
    addPart(cylinderGeo(0.13, 0.13, 0.04, 8), BZ, a[1], 0, -0.06, 0, false);
  }
  for (const l of [legR, legL]) {
    addPart(cylinderGeo(0.13, 0.11, 0.32, 8), CH, l[1], 0, -0.2, 0, false);
    addPart(sphereGeo(0.12, 6), CH, l[1], 0, -0.01, 0.08, false);
    addPart(boxGeo(0.2, 0.12, 0.34), DK, l[1], 0, -0.46, 0.07, false);
  }
  const wp = addJoint(armR[1], 0, -0.44, 0),
    W = addJoint(wp, 0, 0, 0);
  addPart(cylinderGeo(0.07, 0.07, 3.6, 6), DK, W, 0, 0, 0, false).rotation.x = Math.PI / 2;
  for (const z of [-0.8, 0, 0.9])
    addPart(cylinderGeo(0.1, 0.1, 0.12, 6), BZ, W, 0, 0, z, false).rotation.x = Math.PI / 2;
  addPart(boxGeo(0.1, 1.7, 1.25), CH, W, 0, 0, 2.25);
  for (const y of [-1, 1]) addPart(cylinderGeo(0, 0.14, 0.5, 4), DK, W, 0, y * 0.98, 2.1, false);
  gl(new THREE.BoxGeometry(0.06, 1.8, 0.1), W, 0, 0, 2.9);
  gl(new THREE.BoxGeometry(0.04, 0.55, 0.3), W, 0.07, 0, 2.2);
  addPart(sphereGeo(0.4, 7), DK, W, 0, 0, -2.05);
  for (const d of [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, -1],
  ]) {
    const m = addPart(
      cylinderGeo(0, 0.12, 0.38, 4),
      DK,
      W,
      d[0] * 0.55,
      d[1] * 0.55,
      -2.05 + d[2] * 0.55,
      false,
    );
    m.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(d[0], d[1], d[2]),
    );
  }
  const mats = [];
  g.traverse((o) => {
    if (o.isMesh && o.material.emissive) mats.push(o.material);
  });
  const tel = new THREE.Mesh(
    new THREE.CircleGeometry(
      BOSS_STATS.melee.reach / BOSS_STATS.scale,
      16,
      -Math.PI / 2 - 1.2,
      2.4,
    ),
    new THREE.MeshBasicMaterial({
      color: 0xff2a3a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  tel.rotation.x = -Math.PI / 2;
  tel.position.y = 0.08;
  g.add(tel);
  const RR = BOSS_STATS.spin.radius,
    sfx = new THREE.Group(),
    mk2 = (geo, o) => {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: 0xff2a3a,
          transparent: true,
          opacity: o,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      return m;
    },
    arcs = new THREE.Group();
  for (let i = 0; i < 3; i++)
    arcs.add(mk2(new THREE.RingGeometry(RR * 0.4, RR - 0.5, 20, 1, i * 2.09, 1.5), 0.45));
  sfx.add(
    mk2(new THREE.CircleGeometry(RR, 40), 0.14),
    mk2(new THREE.RingGeometry(RR - 0.4, RR, 48), 0.7),
    arcs,
  );
  sfx.visible = false;
  scene.add(sfx);
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0xff4a68,
    }),
  );
  orb.position.set(0, -0.55, 0.5);
  orb.visible = false;
  armL[1].add(orb);
  const aim = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.03, 1),
    new THREE.MeshBasicMaterial({
      color: 0xff2a3a,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  aim.scale.z = 24;
  aim.visible = false;
  scene.add(aim);
  return {
    g,
    hips,
    torso,
    head,
    armR,
    armL,
    legR,
    legL,
    wp,
    W,
    mats,
    tel,
    sfx,
    orb,
    aim,
    cape: cg,
    cbase,
    ax: 0,
    az: 1,
    x: ARENA.cx,
    z: ARENA.cz,
    yaw: 0,
    hp: BOSS_STATS.hp,
    max: BOSS_STATS.hp,
    st: 'idle',
    on: false,
    t: 0,
    et: 0,
    cd: 0,
    gcd: 0,
    mcd: 0,
    dead: 0,
    hurtT: 0,
    cycle: 0,
    phase: 0,
    dur: 1,
    nextSum: 0,
    nextSpin: 0,
    spinId: 0,
  };
}

export { BOSS_HIP_HEIGHT, createBoss };
