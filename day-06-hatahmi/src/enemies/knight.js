// Knights: model, state machine (idle, chase, wind, strike, recover, hurt)
// and a reusable pool for spawned ones.

import { damage } from '../items/sword.js';
import {
  STUPA_OFFSET_X,
  STUPA_OFFSET_Z,
  KNIGHT_STATS,
  CONFIG,
  BOSS_STATS,
  ARENA,
  GAME_CONFIG,
} from '../config.js';
import { addJoint, addPart, cylinderGeo, boxGeo, sphereGeo, limb } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';
import { seededRandom } from '../utils/random.js';
import { colliders, floorAt, hasLineOfSight } from '../world/collision.js';
import { playerPosition, health, state } from '../state.js';
import { hurt } from '../player/health.js';
import { dropPotion } from '../items/potions.js';
import { addFill } from '../engine/telegraph.js';

const KNIGHT_COLORS = {
  dk: 0x2e2830,
  gy: 0x5a5258,
  rd: 0x8a1c34,
  dr: 0x5a1428,
  br: 0xb88a5a,
  st: 0xc8ccd6,
};

const knights = [];

const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

let nextPackId = 1000;

function placeKnights() {
  [
    [
      [-10, 14],
      [-8, 18],
      [-12, 19],
    ],
    [
      [10, 24],
      [12, 20],
      [8, 26],
      [13, 26],
    ],
    [
      [108, 24],
      [106, 16],
      [110, 20],
    ],
    [
      [-114, 20],
      [-112, 28],
      [-112, 12],
    ],
    [
      [7 + STUPA_OFFSET_X, 103 + STUPA_OFFSET_Z],
      [-7 + STUPA_OFFSET_X, 103 + STUPA_OFFSET_Z],
      [STUPA_OFFSET_X, 107 + STUPA_OFFSET_Z],
    ],
    [
      [58, 18.5],
      [68, 21.5],
      [78, 19],
    ],
    [
      [-60, 18.5],
      [-70, 21.5],
      [-80, 19],
    ],
    [
      [28.5, -60],
      [31.5, -70],
      [30, -80],
    ],
    [
      [0, 48],
      [-1.5, 56],
      [1.5, 62],
    ],
  ].forEach((pk, pi) =>
    pk.forEach(([x, z]) => knights.push(createKnight(x, z, pi, knights.length))),
  );
}

// Builds one knight and returns its record (position, health, state, body parts).
// Knights that share a "pack" number wake up together.
function createKnight(x, z, pack, i) {
  const model = addJoint(scene, x, 0, z);
  model.scale.setScalar(1.1);
  const hips = addJoint(model, 0, 0.74, 0),
    torso = addJoint(hips, 0, 0, 0),
    head = addJoint(torso, 0, 0.7, 0);
  addPart(cylinderGeo(0.22, 0.27, 0.24), KNIGHT_COLORS.dk, hips, 0, 0, 0, false);
  addPart(cylinderGeo(0.28, 0.36, 0.3), KNIGHT_COLORS.rd, hips, 0, -0.14, 0, false);
  addPart(boxGeo(0.36, 0.5, 0.04), KNIGHT_COLORS.rd, hips, 0, -0.3, 0.26, false);
  addPart(cylinderGeo(0.27, 0.34, 0.52), KNIGHT_COLORS.dk, torso, 0, 0.32, 0);
  addPart(boxGeo(0.46, 0.34, 0.3), KNIGHT_COLORS.gy, torso, 0, 0.42, 0.03, false);
  addPart(cylinderGeo(0.1, 0.13, 0.14), KNIGHT_COLORS.dk, torso, 0, 0.62, 0, false);
  for (const s of [-1, 1]) addPart(sphereGeo(0.2, 6), KNIGHT_COLORS.gy, torso, s * 0.36, 0.62, 0);
  addPart(boxGeo(0.5, 0.8, 0.04), KNIGHT_COLORS.dr, torso, 0, 0.28, -0.27, false).rotation.x = 0.12;
  addPart(sphereGeo(0.21, 7), KNIGHT_COLORS.gy, head, 0, 0.12, 0);
  addPart(boxGeo(0.2, 0.04, 0.06), 0x0c0810, head, 0, 0.12, 0.2, false);
  addPart(cylinderGeo(0, 0.06, 0.32, 4), KNIGHT_COLORS.rd, head, 0, 0.4, -0.08, false).rotation.x =
    -0.6;
  const armR = limb(torso, -0.42, 0.55, KNIGHT_COLORS.gy, KNIGHT_COLORS.dk, 0.27, 0.09),
    armL = limb(torso, 0.42, 0.55, KNIGHT_COLORS.gy, KNIGHT_COLORS.dk, 0.27, 0.09),
    legR = limb(hips, -0.15, -0.06, KNIGHT_COLORS.dk, KNIGHT_COLORS.dk, 0.36, 0.13),
    legL = limb(hips, 0.15, -0.06, KNIGHT_COLORS.dk, KNIGHT_COLORS.dk, 0.36, 0.13);
  for (const l of [legR, legL])
    addPart(boxGeo(0.22, 0.15, 0.32), KNIGHT_COLORS.dk, l[1], 0, -0.33, 0.05, false);
  const sw = addJoint(armR[1], 0, -0.29, 0);
  addPart(boxGeo(0.07, 0.05, 0.95), KNIGHT_COLORS.st, sw, 0, 0, 0.5, false);
  addPart(boxGeo(0.22, 0.06, 0.06), KNIGHT_COLORS.br, sw, 0, 0, 0, false);
  addPart(boxGeo(0.07, 0.62, 0.42), KNIGHT_COLORS.dk, armL[1], 0.12, -0.2, 0.05);
  addPart(boxGeo(0.075, 0.44, 0.07), KNIGHT_COLORS.br, armL[1], 0.12, -0.2, 0.05, false);
  addPart(boxGeo(0.075, 0.07, 0.26), KNIGHT_COLORS.br, armL[1], 0.12, -0.12, 0.05, false);
  const tel = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 14, -Math.PI / 2 - 0.95, 1.9),
    new THREE.MeshBasicMaterial({
      color: 0xff7a1a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  tel.rotation.x = -Math.PI / 2;
  tel.position.y = 0.06;
  model.add(tel);
  const telFill = addFill(tel, tel.geometry);
  const mats = [];
  model.traverse((o) => {
    if (o.isMesh && o.material.emissive) mats.push(o.material);
  });
  const bar = new THREE.Group(),
    bk = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.16),
      new THREE.MeshBasicMaterial({
        color: 0x140a12,
      }),
    ),
    fl = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 0.1).translate(0.5, 0, 0),
      new THREE.MeshBasicMaterial({
        color: 0xe0405a,
      }),
    );
  fl.position.set(-0.5, 0, 0.01);
  bar.add(bk, fl);
  bar.rotation.x = -Math.PI / 4;
  bar.visible = false;
  scene.add(bar);
  return {
    g: model,
    bar,
    fl,
    x,
    z,
    y: 0,
    sx: x,
    sz: z,
    pack,
    i,
    hp: KNIGHT_STATS.hp,
    max: KNIGHT_STATS.hp,
    src: 'fixed',
    st: 'idle',
    t: 0,
    yaw: seededRandom() * 6.28,
    vx: 0,
    vz: 0,
    hips,
    torso,
    armR,
    armL,
    legR,
    legL,
    mats,
    tel,
    telFill,
    phase: 0,
    hurtT: 0,
    dead: 0,
    cd: 0,
    alert: false,
  };
}

function wake(p) {
  for (const knight of knights)
    if (knight.pack === p && knight.hp > 0 && !knight.alert) {
      knight.alert = true;
      knight.st = 'chase';
      knight.t = 0;
    }
}

// Moves a knight, pushes it out of walls and stops it walking off an island.
// vx/vz is knockback, which fades out quickly.
function moveKnight(knight, mx, mz, dt) {
  let nx = knight.x + (mx + knight.vx) * dt,
    nz = knight.z + (mz + knight.vz) * dt;
  for (const b of colliders) {
    if (b.y <= knight.y + CONFIG.step + 0.001) continue;
    const hx = b.w / 2 + 0.45,
      hz = b.d / 2 + 0.45,
      ex = nx - b.x,
      ez = nz - b.z;
    if (Math.abs(ex) < hx && Math.abs(ez) < hz) {
      if (hx - Math.abs(ex) < hz - Math.abs(ez)) nx = b.x + (ex < 0 ? -hx : hx);
      else nz = b.z + (ez < 0 ? -hz : hz);
    }
  }
  const h = floorAt(nx, nz, knight.y);
  if (h > -1e8) {
    knight.x = nx;
    knight.z = nz;
    knight.y = h;
  } else {
    knight.vx = knight.vz = 0;
  }
  const f = Math.exp(-9 * dt);
  knight.vx *= f;
  knight.vz *= f;
}
// pick the heading closest to the target direction that is not blocked by an obstacle or a drop
function isPathClear(knight, a) {
  for (const r of [0.8, 1.7]) {
    const x = knight.x + Math.sin(a) * r,
      z = knight.z + Math.cos(a) * r;
    if (floorAt(x, z, knight.y) < -1e8) return false;
    for (const b of colliders)
      if (
        b.y > knight.y + CONFIG.step + 0.001 &&
        Math.abs(x - b.x) < b.w / 2 + 0.45 &&
        Math.abs(z - b.z) < b.d / 2 + 0.45
      )
        return false;
  }
  return true;
}

// Chooses a heading around walls and drops: tries wider angles on one side first,
// and remembers that side so the knight does not jitter left and right.
function steer(knight, want) {
  if (isPathClear(knight, want)) {
    knight.veer = 0;
    return want;
  }
  if (!knight.veer) knight.veer = knight.i % 2 ? 1 : -1;
  for (const s of [knight.veer, -knight.veer])
    for (let o = 0.5; o < 2.7; o += 0.45)
      if (isPathClear(knight, want + s * o)) {
        knight.veer = s;
        return want + s * o;
      }
  return want;
}

// Runs every knight's state machine for one frame.
// "att" counts knights already attacking: only two may attack at once,
// so the others circle and wait.
function updateKnights(dt) {
  let att = 0;
  for (const knight of knights)
    if (knight.hp > 0 && (knight.st === 'wind' || knight.st === 'strike')) att++;
  for (const knight of knights) {
    const model = knight.g;
    if (knight.hp <= 0) {
      knight.dead += dt;
      const f = Math.min(1, knight.dead / 0.35);
      model.rotation.x = -1.5 * f;
      model.position.set(
        knight.x,
        knight.y - 0.25 * f - Math.max(0, knight.dead - 1.8) * 1.6,
        knight.z,
      );
      model.visible = knight.dead < 2.6;
      knight.bar.visible = false;
      knight.tel.material.opacity = 0;
      knight.telFill.visible = false;
      continue;
    }
    if (knight.st === 'spawn') {
      knight.spawnT -= dt;
      if (knight.spawnT <= 0.5) {
        model.visible = true;
        model.scale.set(1.1, 1.1 * Math.max(0.05, 1 - knight.spawnT / 0.5), 1.1);
      }
      if (knight.spawnT <= 0) {
        knight.st = 'chase';
        knight.t = 0;
        model.scale.setScalar(1.1);
      }
      continue;
    }
    knight.t += dt;
    knight.hurtT = Math.max(0, knight.hurtT - dt);
    knight.cd -= dt;
    if (knight.st === 'absorb' || knight.st === 'dissolve') {
      knight.tel.material.opacity = 0;
      knight.telFill.visible = false;
      const gone = knight.st === 'dissolve' ? Math.min(1, knight.t / BOSS_STATS.absorb.stream) : 0,
        p = 0.35 + 0.25 * Math.sin(knight.t * 14) + gone;
      for (const m of knight.mats)
        m.emissive.setRGB(p + (knight.hurtT > 0 ? 0.6 : 0), p * 0.08, p * 0.14);
      model.scale.set(1.1 * (1 - gone * 0.85), 1.1 * (1 - gone * 0.5), 1.1 * (1 - gone * 0.85));
      model.position.set(knight.x, knight.y + gone * 0.8, knight.z);
      knight.armR[0].rotation.x = knight.armL[0].rotation.x = -0.5;
      knight.torso.rotation.x = -0.3;
      knight.bar.visible = knight.st === 'absorb';
      knight.bar.position.set(knight.x, knight.y + 2.7, knight.z);
      knight.fl.scale.x = Math.max(0.001, knight.hp / knight.max);
      if (gone >= 1) deactivate(knight);
      continue;
    }
    const dx = playerPosition.x - knight.x,
      dz = playerPosition.z - knight.z,
      d = Math.hypot(dx, dz),
      live = health.dead <= 0,
      want = Math.atan2(dx, dz);
    if (
      live &&
      !knight.alert &&
      d < KNIGHT_STATS.aggro &&
      Math.abs(playerPosition.y - knight.y) < 4 &&
      hasLineOfSight(knight.x, knight.z, playerPosition.x, playerPosition.z)
    )
      wake(knight.pack);
    if (knight.alert && (!live || (d > 40 && knight.src !== 'boss'))) {
      knight.alert = false;
      knight.st = 'idle';
    }
    let mx = 0,
      mz = 0;
    if (knight.st === 'idle') {
      knight.yaw += Math.sin(state.elapsedTime * 0.4 + knight.i) * 0.3 * dt;
    } else if (knight.st === 'chase') {
      const see = hasLineOfSight(knight.x, knight.z, playerPosition.x, playerPosition.z),
        head = d > 3 || !see ? steer(knight, want) : want;
      knight.yaw += angleDiff(head, knight.yaw) * (1 - Math.exp(-8 * dt));
      const go = att < 2 && knight.cd <= 0 && see;
      if (go) {
        if (d > 2.2) {
          mx = Math.sin(knight.yaw) * KNIGHT_STATS.speed;
          mz = Math.cos(knight.yaw) * KNIGHT_STATS.speed;
        } else {
          knight.st = 'wind';
          knight.t = 0;
          att++;
        }
      } else if (d > 3.4 || !see) {
        mx = Math.sin(knight.yaw) * KNIGHT_STATS.speed;
        mz = Math.cos(knight.yaw) * KNIGHT_STATS.speed;
      } else {
        const s = knight.i % 2 ? 1 : -1;
        mx = Math.cos(knight.yaw) * s * KNIGHT_STATS.speed * 0.45;
        mz = -Math.sin(knight.yaw) * s * KNIGHT_STATS.speed * 0.45;
        if (d < 2.6) {
          mx -= Math.sin(knight.yaw) * 1.5;
          mz -= Math.cos(knight.yaw) * 1.5;
        }
      }
    } else if (knight.st === 'wind') {
      if (knight.t < KNIGHT_STATS.wind * 0.6)
        knight.yaw += angleDiff(want, knight.yaw) * (1 - Math.exp(-10 * dt));
      if (knight.t >= KNIGHT_STATS.wind) {
        knight.st = 'strike';
        knight.t = 0;
        const fx = Math.sin(knight.yaw),
          fz = Math.cos(knight.yaw);
        knight.vx = fx * 5;
        knight.vz = fz * 5;
        if (
          live &&
          d < KNIGHT_STATS.reach &&
          Math.abs(playerPosition.y - knight.y) < 1.8 &&
          (dx * fx + dz * fz) / (d || 1) > 0.2 &&
          hasLineOfSight(knight.x, knight.z, playerPosition.x, playerPosition.z)
        )
          hurt(KNIGHT_STATS.dmg, fx, fz);
      }
    } else if (knight.st === 'strike') {
      if (knight.t >= KNIGHT_STATS.strike) {
        knight.st = 'recover';
        knight.t = 0;
      }
    } else if (knight.st === 'recover') {
      if (knight.t >= KNIGHT_STATS.recover) {
        knight.st = 'chase';
        knight.t = 0;
        knight.cd = KNIGHT_STATS.cooldown;
      }
    } else if (knight.st === 'hurt') {
      if (knight.t >= 0.35) {
        knight.st = knight.alert ? 'chase' : 'idle';
        knight.t = 0;
      }
    }
    for (const j of knights)
      if (j !== knight && j.hp > 0) {
        const ex = knight.x - j.x,
          ez = knight.z - j.z,
          e = Math.hypot(ex, ez);
        if (e < 1.3 && e > 0) {
          mx += (ex / e) * 2.5;
          mz += (ez / e) * 2.5;
        }
      }
    moveKnight(knight, mx, mz, dt);
    if (knight.src === 'boss') {
      const ex = knight.x - ARENA.cx,
        ez = knight.z - ARENA.cz,
        e = Math.hypot(ex, ez),
        m = ARENA.r - 1.5;
      if (e > m) {
        knight.x = ARENA.cx + (ex / e) * m;
        knight.z = ARENA.cz + (ez / e) * m;
      }
    }
    knight.tel.material.opacity = knight.st === 'wind' ? 0.22 : 0;
    knight.telFill.visible = knight.st === 'wind';
    knight.telFill.scale.setScalar(Math.max(0.01, Math.min(1, knight.t / KNIGHT_STATS.wind)));
    const fr = knight.st === 'wind' ? 0.25 + 0.2 * Math.sin(knight.t * 16) : 0,
      wh = knight.hurtT > 0 ? knight.hurtT * 2.5 : 0;
    for (const m of knight.mats) m.emissive.setRGB(fr + wh, wh, wh);
    const mv = Math.hypot(mx, mz) > 0.5 ? 1 : 0;
    knight.phase += mv * dt * 8;
    const sw = Math.sin(knight.phase) * mv;
    model.position.set(knight.x, knight.y, knight.z);
    model.rotation.set(0, knight.yaw, 0);
    knight.legR[0].rotation.x = sw * 0.8;
    knight.legL[0].rotation.x = -sw * 0.8;
    knight.legR[1].rotation.x = Math.max(0, -Math.cos(knight.phase)) * mv;
    knight.legL[1].rotation.x = Math.max(0, Math.cos(knight.phase)) * mv;
    let ar = -sw * 0.5,
      tx = mv * 0.1;
    if (knight.st === 'wind') {
      const f = Math.min(1, knight.t / KNIGHT_STATS.wind);
      ar = -0.4 - 2.2 * f;
      tx = -0.3 * f;
    } else if (knight.st === 'strike') {
      const f = Math.min(1, knight.t / KNIGHT_STATS.strike);
      ar = -2.6 + 1.9 * f;
      tx = 0.35 * f;
    } else if (knight.st === 'recover') {
      ar = -0.7 + 0.7 * Math.min(1, knight.t / KNIGHT_STATS.recover);
      tx = 0.15;
    } else if (knight.st === 'hurt') {
      ar = 0.3;
      tx = -0.45;
    }
    knight.armR[0].rotation.x = ar;
    knight.armL[0].rotation.x = sw * 0.3 - 0.3;
    knight.torso.rotation.x = tx;
    knight.hips.position.y = 0.74 + Math.abs(Math.cos(knight.phase)) * 0.05 * mv;
    knight.bar.visible = knight.alert || knight.hp < knight.max;
    knight.bar.position.set(knight.x, knight.y + 2.7, knight.z);
    knight.fl.scale.x = Math.max(0.001, knight.hp / knight.max);
  }
}

function hitKnights(fx, fz) {
  for (const k of knights) {
    if (k.hp <= 0 || k.st === 'spawn' || k.st === 'dissolve') continue;
    const dx = k.x - playerPosition.x,
      dz = k.z - playerPosition.z,
      l = Math.hypot(dx, dz);
    if (l < 2.5 && (dx * fx + dz * fz) / (l || 1) > 0.3 && Math.abs(playerPosition.y - k.y) < 1.8) {
      k.hp -= damage(KNIGHT_STATS.hit);
      k.hurtT = 0.3;
      k.vx = fx * 7;
      k.vz = fz * 7;
      state.hitStop = 0.06;
      state.screenShake = 0.18;
      wake(k.pack);
      if (k.hp <= 0) {
        k.hp = 0;
        k.dead = 0;
        k.st = 'dead';
        k.tel.material.opacity = 0;
        k.telFill.visible = false;
        dropPotion(k);
      } else if (k.st !== 'strike' && k.st !== 'absorb') {
        k.st = 'hurt';
        k.t = 0;
        k.tel.material.opacity = 0;
        k.telFill.visible = false;
      }
    }
  }
}

function resetKnights() {
  for (const knight of knights) {
    knight.hp = KNIGHT_STATS.hp;
    knight.x = knight.sx;
    knight.z = knight.sz;
    knight.y = 0;
    knight.st = 'idle';
    knight.alert = false;
    knight.t = 0;
    knight.vx = knight.vz = 0;
    knight.dead = 0;
    knight.cd = 0;
    knight.hurtT = 0;
    knight.g.visible = true;
    knight.g.rotation.x = 0;
    knight.tel.material.opacity = 0;
    knight.telFill.visible = false;
    for (const m of knight.mats) m.emissive.setRGB(0, 0, 0);
    if (knight.pool) deactivate(knight);
  }
}

function deactivate(knight) {
  knight.hp = 0;
  knight.dead = 9;
  knight.st = 'dead';
  knight.alert = false;
  knight.g.visible = false;
  knight.bar.visible = false;
  knight.tel.material.opacity = 0;
  knight.telFill.visible = false;
}

// Reuses a dead pooled knight when possible, so meshes are not rebuilt every spawn.
function spawnKnight(x, z, hp, src, delay) {
  let k = knights.find((q) => q.pool && q.hp <= 0 && q.dead > 2.7);
  if (!k) {
    if (knights.filter((q) => q.pool).length >= GAME_CONFIG.pool) return null;
    k = createKnight(x, z, 0, knights.length);
    k.pool = true;
    knights.push(k);
  }
  const h = floorAt(x, z, 0);
  Object.assign(k, {
    x,
    z,
    y: h > -1e8 ? h : 0,
    hp,
    max: hp,
    src,
    pack: ++nextPackId,
    st: 'spawn',
    spawnT: delay + 0.5,
    alert: true,
    t: 0,
    dead: 0,
    cd: 0.5,
    vx: 0,
    vz: 0,
    hurtT: 0,
  });
  k.g.visible = false;
  k.g.rotation.set(0, 0, 0);
  k.g.position.set(x, k.y, z);
  k.g.scale.setScalar(1.1);
  k.tel.material.opacity = 0;
  k.telFill.visible = false;
  for (const m of k.mats) m.emissive.setRGB(0, 0, 0);
  return k;
}

export {
  knights,
  angleDiff,
  placeKnights,
  updateKnights,
  hitKnights,
  resetKnights,
  deactivate,
  spawnKnight,
};
