// The boss model and its attack warning shapes.

import { addJoint, addPart, boxGeo } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';
import { ARENA, BOSS_STATS } from '../config.js';
import { glowSprite, additiveMaterial, runeTex } from '../engine/textures.js';
import { mkTrail } from '../engine/particles.js';
import { addFill, addEdge } from '../engine/telegraph.js';

const BOSS_HIP_HEIGHT = 1.12;

function createBoss() {
  const g = addJoint(scene, ARENA.cx, 0, ARENA.cz);
  g.scale.setScalar(BOSS_STATS.scale);
  const DK = 0x3a3d4d,
    CH = 0x727891,
    ED = 0x9aa0b8,
    BZ = 0xd0a868,
    MR = 0x4a1c3c,
    CR = 0x8a2446;
  const gl = (geo, par, x, y, z, c = 0xff2a40) => {
    const m = addPart(geo, 0, par, x, y, z, false);
    m.material = new THREE.MeshBasicMaterial({
      color: c,
    });
    return m;
  };
  // smooth-shaded armour piece
  const sm = (geo, c, par, x, y, z, line = true) => {
    const m = addPart(geo, c, par, x, y, z, line);
    m.material.flatShading = false;
    return m;
  };
  const lathe = (pts, n = 14) =>
    new THREE.LatheGeometry(
      pts.map(([r, y]) => new THREE.Vector2(r, y)),
      n,
    );
  const tube = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
    orbG = (r) => new THREE.SphereGeometry(r, 10, 7),
    dome = (r, cut = 0.55) => new THREE.SphereGeometry(r, 12, 6, 0, 6.283, 0, Math.PI * cut);
  const flatShape = (pts, depth) => {
    const sh = new THREE.Shape();
    pts.forEach((p, i) =>
      i
        ? p.length > 2
          ? sh.quadraticCurveTo(p[0], p[1], p[2], p[3])
          : sh.lineTo(p[0], p[1])
        : sh.moveTo(p[0], p[1]),
    );
    const q = new THREE.ExtrudeGeometry(sh, {
      depth,
      bevelEnabled: false,
      curveSegments: 8,
    });
    q.translate(0, 0, -depth / 2);
    return q;
  };
  const hips = addJoint(g, 0, BOSS_HIP_HEIGHT, 0),
    torso = addJoint(hips, 0, 0, 0),
    head = addJoint(torso, 0, 0.76, 0);
  // waist, belt and tabard
  sm(
    lathe([
      [0.2, -0.12],
      [0.215, 0],
      [0.17, 0.1],
    ]),
    DK,
    hips,
    0,
    0,
    0,
    false,
  ).scale.z = 0.85;
  sm(tube(0.205, 0.215, 0.07, 14), BZ, hips, 0, 0.02, 0, false).scale.z = 0.85;
  sm(tube(0.22, 0.33, 0.34, 14), MR, hips, 0, -0.19, 0, false).scale.z = 0.75;
  addPart(
    flatShape(
      [
        [-0.12, 0],
        [0.12, 0],
        [0.1, -0.56],
        [0, -0.68],
        [-0.1, -0.56],
      ],
      0.03,
    ),
    MR,
    hips,
    0,
    -0.04,
    0.24,
    false,
  ).rotation.x = -0.08;
  addPart(boxGeo(0.035, 0.54, 0.02), BZ, hips, 0, -0.34, 0.27, false).rotation.x = -0.08;
  for (const s of [-1, 1]) {
    const f = addPart(
      flatShape(
        [
          [-0.09, 0],
          [0.09, 0],
          [0.07, -0.26],
          [0, -0.34],
          [-0.07, -0.26],
        ],
        0.04,
      ),
      CH,
      hips,
      s * 0.23,
      -0.04,
      0.05,
      false,
    );
    f.rotation.set(0, s * 0.9, s * 0.16);
  }
  // torso: one continuous waist-to-chest curve, then breastplate ridge and collar
  sm(
    lathe([
      [0.16, 0.06],
      [0.17, 0.18],
      [0.235, 0.36],
      [0.31, 0.52],
      [0.33, 0.62],
      [0.27, 0.73],
      [0.13, 0.8],
    ]),
    CH,
    torso,
    0,
    0,
    0,
  ).scale.z = 0.78;
  for (const s of [-1, 1]) {
    const l = addPart(boxGeo(0.035, 0.3, 0.03), BZ, torso, s * 0.12, 0.54, 0.245, false);
    l.rotation.set(-0.1, 0, s * 0.55);
  }
  for (const y of [0.17, 0.27])
    sm(
      tube(0.2 + (y - 0.17) * 0.3, 0.19 + (y - 0.17) * 0.3, 0.045, 14),
      ED,
      torso,
      0,
      y,
      0,
      false,
    ).scale.z = 0.82;
  const emblem = gl(new THREE.OctahedronGeometry(0.1), torso, 0, 0.54, 0.255);
  emblem.scale.set(0.85, 1.15, 0.45);
  const halo = glowSprite(0xff2a40, 0.5, 0.5);
  halo.position.set(0, 0.54, 0.32);
  torso.add(halo);
  sm(tube(0.14, 0.2, 0.13, 12), DK, torso, 0, 0.8, 0, false);
  addPart(new THREE.TorusGeometry(0.155, 0.022, 6, 16), BZ, torso, 0, 0.86, 0, false).rotation.x =
    Math.PI / 2;
  // layered, rounded pauldrons
  for (const s of [-1, 1]) {
    const p = sm(dome(0.2), CH, torso, s * 0.44, 0.7, 0);
    p.scale.set(1.12, 0.95, 1.08);
    p.rotation.z = -s * 0.42;
    const q = sm(dome(0.17, 0.5), ED, torso, s * 0.5, 0.62, 0, false);
    q.scale.set(1.15, 0.8, 1.12);
    q.rotation.z = -s * 0.75;
    const r = addPart(
      new THREE.TorusGeometry(0.2, 0.018, 6, 20),
      BZ,
      torso,
      s * 0.445,
      0.69,
      0,
      false,
    );
    r.rotation.set(Math.PI / 2, -s * 0.42, 0, 'ZXY');
    r.scale.set(1.12, 1.08, 1);
    const sp = sm(new THREE.ConeGeometry(0.05, 0.26, 8), DK, torso, s * 0.53, 0.9, 0, false);
    sp.rotation.z = -s * 0.6;
  }
  // helmet with visor slit and crimson crest
  sm(
    lathe([
      [0.12, 0],
      [0.19, 0.07],
      [0.215, 0.2],
      [0.2, 0.32],
      [0.14, 0.41],
      [0, 0.45],
    ]),
    CH,
    head,
    0,
    0,
    0,
  );
  addPart(boxGeo(0.29, 0.04, 0.05), 0x0c0810, head, 0, 0.2, 0.19, false);
  for (const s of [-1, 1])
    gl(new THREE.BoxGeometry(0.09, 0.028, 0.03), head, s * 0.075, 0.2, 0.215).rotation.z = s * 0.18;
  addPart(boxGeo(0.035, 0.2, 0.04), BZ, head, 0, 0.1, 0.205, false);
  addPart(boxGeo(0.34, 0.035, 0.05), ED, head, 0, 0.25, 0.18, false);
  const crest = addPart(
    flatShape(
      [
        [0.2, 0.36],
        [0.05, 0.72, -0.34, 0.66],
        [-0.5, 0.62, -0.56, 0.34],
        [-0.36, 0.5, -0.14, 0.44],
      ],
      0.05,
    ),
    CR,
    head,
    0,
    0,
    0,
    false,
  );
  crest.rotation.y = -Math.PI / 2;
  // cape
  const cg = new THREE.PlaneGeometry(1, 1.95, 10, 12),
    cp = cg.attributes.position,
    cc = new Float32Array(cp.count * 3);
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i),
      y = cp.getY(i),
      t = (0.975 - y) / 1.95;
    cp.setX(i, x * (0.72 + 0.55 * t));
    if (y < -0.97) cp.setY(i, y - (i % 2 ? 0.16 : 0));
    const c = new THREE.Color(Math.abs(x) > 0.46 ? BZ : Math.abs(x) < 0.17 ? CR : MR);
    cc.set([c.r, c.g, c.b], i * 3);
  }
  cg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  cg.computeVertexNormals();
  const cbase = Float32Array.from(cp.array),
    cape = new THREE.Mesh(
      cg,
      new THREE.MeshLambertMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
      }),
    );
  cape.position.set(0, -0.2, -0.27);
  torso.add(cape);
  // tapered limbs with rounded joints
  function blimb(p, x, y, len, r1, r2, r3) {
    const a = addJoint(p, x, y, 0);
    sm(tube(r1, r2, len), DK, a, 0, -len / 2, 0);
    const b = addJoint(a, 0, -len, 0);
    sm(orbG(r2 * 1.12), ED, b, 0, 0, 0, false);
    sm(tube(r2, r3, len), DK, b, 0, -len / 2, 0);
    return [a, b];
  }
  const armR = blimb(torso, -0.47, 0.68, 0.4, 0.105, 0.08, 0.065),
    armL = blimb(torso, 0.47, 0.68, 0.4, 0.105, 0.08, 0.065),
    legR = blimb(hips, -0.14, -0.12, 0.46, 0.135, 0.095, 0.07),
    legL = blimb(hips, 0.14, -0.12, 0.46, 0.135, 0.095, 0.07);
  for (const a of [armR, armL]) {
    sm(
      lathe(
        [
          [0.075, -0.36],
          [0.105, -0.22],
          [0.11, -0.12],
          [0.085, -0.06],
        ],
        12,
      ),
      CH,
      a[1],
      0,
      0,
      0,
      false,
    );
    addPart(new THREE.TorusGeometry(0.098, 0.014, 5, 16), BZ, a[1], 0, -0.09, 0, false).rotation.x =
      Math.PI / 2;
    sm(orbG(0.1), ED, a[1], 0, -0.43, 0.01);
  }
  for (const l of [legR, legL]) {
    sm(
      lathe(
        [
          [0.07, -0.43],
          [0.1, -0.3],
          [0.12, -0.16],
          [0.095, -0.05],
        ],
        12,
      ),
      CH,
      l[1],
      0,
      0,
      0,
      false,
    );
    sm(orbG(0.085), ED, l[1], 0, 0, 0.05, false);
    const th = sm(tube(0.14, 0.11, 0.24), CH, l[0], 0, -0.18, 0, false);
    th.scale.z = 1.05;
    const ft = sm(orbG(0.12), CH, l[1], 0, -0.46, 0.06);
    ft.scale.set(0.85, 0.6, 1.45);
  }
  // double-ended weapon: crescent axe one end, spiked mace the other
  const wp = addJoint(armR[1], 0, -0.44, 0),
    W = addJoint(wp, 0, 0, 0);
  sm(tube(0.05, 0.05, 3.6, 10), DK, W, 0, 0, 0, false).rotation.x = Math.PI / 2;
  for (const z of [-1.55, -0.8, 0, 0.9, 1.75])
    sm(tube(0.072, 0.072, 0.1, 10), BZ, W, 0, 0, z, false).rotation.x = Math.PI / 2;
  for (const s of [1, -1]) {
    const m = addPart(
      flatShape(
        [
          [0.07, 1.8],
          [0.45, 1.75, 0.85, 1.45],
          [1.12, 2.3, 0.85, 3.15],
          [0.45, 2.85, 0.07, 2.8],
        ],
        0.09,
      ),
      CH,
      W,
      0,
      0,
      0,
      false,
    );
    m.geometry.rotateX(Math.PI / 2);
    m.geometry.rotateZ((s * Math.PI) / 2);
    const e = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.85 * s, 1.45),
      new THREE.Vector3(0, 1.14 * s, 2.3),
      new THREE.Vector3(0, 0.85 * s, 3.15),
    );
    gl(new THREE.TubeGeometry(e, 16, 0.035, 6), W, 0, 0, 0);
  }
  sm(new THREE.ConeGeometry(0.1, 0.55, 8), ED, W, 0, 0, 3.1, false).rotation.x = Math.PI / 2;
  gl(new THREE.OctahedronGeometry(0.11), W, 0, 0, 2.3);
  sm(new THREE.IcosahedronGeometry(0.33, 1), DK, W, 0, 0, -2.05);
  addPart(new THREE.TorusGeometry(0.34, 0.035, 6, 20), BZ, W, 0, 0, -2.05, false);
  for (const d of [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, -1],
    [0.7, 0.7, 0],
    [-0.7, 0.7, 0],
    [0.7, -0.7, 0],
    [-0.7, -0.7, 0],
  ]) {
    const v = new THREE.Vector3(...d).normalize(),
      m = sm(
        new THREE.ConeGeometry(0.075, 0.36, 8),
        ED,
        W,
        v.x * 0.46,
        v.y * 0.46,
        -2.05 + v.z * 0.46,
        false,
      );
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
  }
  const mats = [];
  g.traverse((o) => {
    if (o.isMesh && o.material.emissive) mats.push(o.material);
  });
  const tel = new THREE.Mesh(
    new THREE.CircleGeometry(
      BOSS_STATS.melee.reach / BOSS_STATS.scale,
      24,
      -Math.PI / 2 - BOSS_STATS.melee.arc,
      BOSS_STATS.melee.arc * 2,
    ),
    new THREE.MeshBasicMaterial({
      color: 0xff7a1a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  tel.rotation.x = -Math.PI / 2;
  tel.position.y = 0.08;
  g.add(tel);
  const telFill = addFill(tel, tel.geometry);
  addEdge(
    tel,
    BOSS_STATS.melee.reach / BOSS_STATS.scale,
    -Math.PI / 2 - BOSS_STATS.melee.arc,
    BOSS_STATS.melee.arc * 2,
    0.07,
  );
  // spin attack ground effect: every layer stays inside the real damage radius
  const RR = BOSS_STATS.spin.radius,
    sfx = new THREE.Group(),
    flat = (geo, m, y = 0) => {
      const q = new THREE.Mesh(geo, m);
      q.rotation.x = -Math.PI / 2;
      q.position.y = y;
      sfx.add(q);
      return q;
    };
  const fill = flat(
    new THREE.CircleGeometry(RR, 72),
    new THREE.MeshBasicMaterial({
      color: 0xc01030,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    }),
  );
  const rim = flat(
    new THREE.RingGeometry(RR - 0.22, RR, 96),
    new THREE.MeshBasicMaterial({
      color: 0xff5a6a,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
    0.03,
  );
  const runes = flat(
      new THREE.CircleGeometry(RR, 72),
      additiveMaterial(0xff2a48, 0.6, runeTex),
      0.01,
    ),
    runes2 = flat(
      new THREE.CircleGeometry(RR * 0.55, 48),
      additiveMaterial(0xff7a50, 0.5, runeTex),
      0.02,
    );
  const pulses = [0, 1, 2].map(() =>
    flat(new THREE.RingGeometry(0.9, 1, 72), additiveMaterial(0xff3050, 0.5), 0.015),
  );
  const swirl = new THREE.Group();
  sfx.add(swirl);
  for (let i = 0; i < 3; i++) {
    const q = new THREE.Mesh(
      new THREE.RingGeometry(RR * 0.5, RR * 0.9, 32, 1, i * 2.094, 1.3),
      additiveMaterial(0x90102a, 0.55),
    );
    q.rotation.x = -Math.PI / 2;
    q.position.y = 0.04 + i * 0.01;
    swirl.add(q);
  }
  const spinFill = flat(
    new THREE.CircleGeometry(RR, 72),
    new THREE.MeshBasicMaterial({
      color: 0xff7a1a,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
    0.05,
  );
  sfx.visible = false;
  scene.add(sfx);
  // charging orb held in the left hand
  const orb = new THREE.Group();
  orb.position.set(0, -0.55, 0.3);
  orb.visible = false;
  armL[1].add(orb);
  orb.add(
    gl(new THREE.SphereGeometry(0.11, 10, 8), orb, 0, 0, 0, 0xffe8ec),
    glowSprite(0xff2a48, 0.85),
    glowSprite(0xff6070, 0.4),
  );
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
  const aimFill = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.04, 1),
    new THREE.MeshBasicMaterial({
      color: 0xff7a1a,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    }),
  );
  aimFill.visible = false;
  scene.add(aimFill);
  return {
    telFill,
    spinFill,
    aimFill,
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
    fill,
    rim,
    runes,
    runes2,
    pulses,
    swirl,
    orb,
    emblem,
    halo,
    trails: [mkTrail(0xffb080), mkTrail(0xc05070)],
    aim,
    cape: cg,
    cbase,
    charge: 0,
    q: {
      ar: -0.6,
      al: -0.3,
      rz: 0,
      lz: 0,
      tx: 0,
      ty: 0,
      hy: BOSS_HIP_HEIGHT,
      wx: -0.35,
      wy: 0,
      wz: 0,
    },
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
    phase: 0,
    dur: 1,
    nextSum: 0,
    nextSpin: 0,
    spinId: 0,
  };
}

export { BOSS_HIP_HEIGHT, createBoss };
