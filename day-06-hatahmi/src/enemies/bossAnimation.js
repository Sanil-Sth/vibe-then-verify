// Boss poses, cape, emblem glow and the spin attack ground effect. No damage here.

import { BOSS_HIP_HEIGHT } from './bossModel.js';
import { BOSS_STATS } from '../config.js';
import { state } from '../state.js';
import { spark, trailTick, sparkTick } from '../engine/particles.js';

const smooth = (f) => f * f * (3 - 2 * f);

// Animation only: turns the current state and its timer into joint angles.
function bossPose(bossUnit, dt, mv) {
  const model = bossUnit.g,
    sw = Math.sin(bossUnit.phase) * mv;
  bossUnit.phase += mv * dt * 5;
  model.position.set(bossUnit.x, 0, bossUnit.z);
  model.rotation.set(0, bossUnit.yaw, 0);
  bossUnit.legR[0].rotation.x = sw * 0.6;
  bossUnit.legL[0].rotation.x = -sw * 0.6;
  bossUnit.legR[1].rotation.x = Math.max(0, -Math.cos(bossUnit.phase)) * mv * 0.8;
  bossUnit.legL[1].rotation.x = Math.max(0, Math.cos(bossUnit.phase)) * mv * 0.8;
  const s = bossUnit.st,
    f = smooth(Math.min(1, bossUnit.t / (bossUnit.dur || 1))),
    o = {
      ar: -0.5,
      al: -0.3 + sw * 0.2,
      rz: -0.5,
      lz: 0.14,
      tx: 0,
      ty: -sw * 0.08,
      hy: BOSS_HIP_HEIGHT,
      wx: -0.75,
      wy: 0,
      wz: 0,
    };
  let orb = 0,
    rate = 14,
    stance = 0;
  if (s === 'wind') {
    Object.assign(o, {
      ar: -0.6 - 2.1 * f,
      tx: -0.3 * f,
      ty: -0.45 * f,
      wx: -0.9,
    });
    rate = 22;
  } else if (s === 'strike') {
    Object.assign(o, {
      ar: -0.5,
      al: 0.3,
      tx: 0.4,
      ty: 0.4,
      wx: -0.9,
      hy: BOSS_HIP_HEIGHT - 0.1,
    });
    rate = 38;
  } else if (s === 'recover') {
    Object.assign(o, {
      ar: -0.45,
      tx: 0.2,
      ty: 0.15,
      hy: BOSS_HIP_HEIGHT - 0.08,
    });
    rate = 7;
  } else if (s === 'cast') {
    const w = Math.min(1, bossUnit.t / BOSS_STATS.windup),
      pre = bossUnit.t < BOSS_STATS.windup;
    Object.assign(
      o,
      pre
        ? {
            al: -1.45,
            lz: -0.15,
            tx: -0.12 * w,
            ty: 0.45 * w,
            ar: -0.9,
          }
        : {
            al: -1.6,
            lz: 0,
            tx: 0.2,
            ty: -0.3,
            ar: -0.4,
          },
    );
    orb = pre ? w : 0;
    rate = pre ? 16 : 24;
  } else if (s === 'spinwind') {
    Object.assign(o, {
      hy: BOSS_HIP_HEIGHT - 0.26 * f,
      rz: -1.2 * f,
      lz: 1.1 * f,
      ar: 0,
      al: 0,
      wy: 0,
      wz: -0.5 * f,
      wx: 1.57 * f,
      tx: 0.22 * f,
      ty: -0.9 * f,
    });
    stance = f;
    rate = 18;
  } else if (s === 'spin') {
    Object.assign(o, {
      rz: -1.22,
      lz: 1.35,
      ar: -0.1,
      al: 0.15,
      wy: 0,
      wz: -0.5,
      wx: 1.57,
      hy: BOSS_HIP_HEIGHT - 0.2,
      tx: 0.14,
      ty: 0.12 * Math.sin(bossUnit.t * 13),
    });
    stance = 0.7;
    rate = 20;
  } else if (s === 'spinrec') {
    Object.assign(o, {
      hy: BOSS_HIP_HEIGHT - 0.3,
      ar: -0.25,
      al: 0.2,
      rz: -0.6,
      lz: 0.45,
      tx: 0.34,
      ty: 0.25,
      wx: 0.3,
    });
    stance = 1 - f;
    rate = 6;
  } else if (s === 'summon') {
    Object.assign(o, {
      al: -2.5,
      ar: -2.3,
      tx: -0.22,
      wx: -1.5,
      lz: 0.5,
      rz: -0.4,
      ty: 0,
    });
    rate = 8;
  }
  // ease every joint toward its target so states flow into each other
  const q = bossUnit.q,
    e = 1 - Math.exp(-rate * dt);
  for (const key in o) q[key] += (o[key] - q[key]) * e;
  bossUnit.armR[0].rotation.set(q.ar, 0, q.rz);
  bossUnit.armL[0].rotation.set(q.al, 0, q.lz);
  bossUnit.armR[1].rotation.x = -0.12;
  bossUnit.armL[1].rotation.x = s === 'cast' ? -0.15 : -0.3;
  bossUnit.torso.rotation.set(q.tx, q.ty, 0);
  bossUnit.head.rotation.y = -q.ty * 0.7;
  bossUnit.hips.position.y =
    q.hy +
    Math.abs(Math.cos(bossUnit.phase)) * 0.04 * mv +
    Math.sin(state.elapsedTime * 1.6) * 0.01;
  bossUnit.wp.rotation.set(q.wx, q.wy, 0);
  bossUnit.W.position.z = q.wz;
  bossUnit.legR[0].rotation.z = -0.3 * stance;
  bossUnit.legL[0].rotation.z = 0.3 * stance;
  bossUnit.orb.visible = orb > 0;
  bossUnit.orb.scale.setScalar(0.25 + orb);
  if (orb > 0) {
    model.updateMatrixWorld(true);
    const hp = bossUnit.orb.getWorldPosition(new THREE.Vector3());
    for (let i = 0; i < 2; i++) {
      const a = Math.random() * 6.283,
        c = Math.random() * 3 - 1;
      spark(
        hp.x + Math.cos(a) * 1.8,
        hp.y + c,
        hp.z + Math.sin(a) * 1.8,
        0,
        0,
        0,
        0.22,
        0.3,
        0xff4060,
        0,
        hp,
      );
    }
  }
  bossUnit.tel.material.opacity = s === 'wind' ? 0.22 : s === 'strike' ? 0.85 : 0;
  const progress = Math.max(0.01, Math.min(1, bossUnit.t / (bossUnit.dur || 1)));
  bossUnit.telFill.visible = s === 'wind';
  bossUnit.telFill.scale.setScalar(progress);
  bossUnit.tel.children[1].visible = s === 'wind' || s === 'strike';
  bossUnit.spinFill.visible = s === 'spinwind';
  bossUnit.spinFill.scale.setScalar(progress);
  bossUnit.sfx.position.set(bossUnit.x, 0.14, bossUnit.z);
  spinFx(bossUnit, dt, s);
  bossUnit.aim.visible = s === 'cast' && bossUnit.t < BOSS_STATS.windup;
  if (bossUnit.aim.visible) {
    bossUnit.aim.position.set(bossUnit.x + bossUnit.ax * 12, 0.1, bossUnit.z + bossUnit.az * 12);
    bossUnit.aim.rotation.y = Math.atan2(bossUnit.ax, bossUnit.az);
  }
  bossUnit.aimFill.visible = bossUnit.aim.visible;
  if (bossUnit.aim.visible) {
    const k = Math.max(0.01, bossUnit.t / BOSS_STATS.windup);
    bossUnit.aimFill.scale.z = 24 * k;
    bossUnit.aimFill.position.set(
      bossUnit.x + bossUnit.ax * 12 * k,
      0.13,
      bossUnit.z + bossUnit.az * 12 * k,
    );
    bossUnit.aimFill.rotation.y = bossUnit.aim.rotation.y;
  }
  // cape flares outward with the spin and ripples while walking
  const fly = s === 'spin' ? 1 : s === 'spinwind' ? f * 0.3 : s === 'spinrec' ? 1 - f : 0;
  bossUnit.fly = (bossUnit.fly || 0) + (fly - (bossUnit.fly || 0)) * (1 - Math.exp(-8 * dt));
  const cp = bossUnit.cape.attributes.position,
    cb = bossUnit.cbase;
  for (let i = 0; i < cp.count; i++) {
    const bx = cb[i * 3],
      by = cb[i * 3 + 1],
      t = Math.max(0, (0.975 - by) / 1.95),
      w = Math.sin(state.elapsedTime * (2.5 + bossUnit.fly * 9) + bx * 5 + t * 4);
    cp.setXYZ(
      i,
      bx * (1 + t * 0.35 * bossUnit.fly),
      by + t * t * 0.55 * bossUnit.fly,
      cb[i * 3 + 2] -
        t * (0.08 + 0.3 * mv + (0.06 + 0.07 * bossUnit.fly) * w + 0.75 * bossUnit.fly) -
        Math.cos(bx * 14) * 0.03 * t,
    );
  }
  cp.needsUpdate = true;
  bossUnit.cape.computeVertexNormals();
  // chest emblem: brighter and larger right after absorbing
  bossUnit.charge = Math.max(0, bossUnit.charge - dt * 0.12);
  const c =
    s === 'summon' && bossUnit.phaseN === 1
      ? Math.min(1, (bossUnit.t - BOSS_STATS.absorb.glow) / BOSS_STATS.absorb.stream)
      : bossUnit.charge;
  bossUnit.emblem.scale.set(0.85 * (1 + c * 0.6), 1.15 * (1 + c * 0.6), 0.45);
  bossUnit.emblem.material.color.setRGB(1, 0.16 + 0.7 * c, 0.25 + 0.6 * c);
  const hs = 0.45 + 1.5 * c + 0.05 * Math.sin(state.elapsedTime * 4);
  bossUnit.halo.scale.set(hs, hs, 1);
  bossUnit.halo.material.opacity = 0.4 + 0.55 * c;
  const hurtE = bossUnit.hurtT > 0 ? bossUnit.hurtT * 2.5 : 0,
    w = s === 'wind' || s === 'spinwind' ? 0.25 + 0.2 * Math.sin(bossUnit.t * 16) : 0;
  for (const m of bossUnit.mats) m.emissive.setRGB(hurtE + w + c * 0.25, hurtE, hurtE + c * 0.04);
  // weapon trails
  const swinging = s === 'spin' || s === 'strike' || (s === 'spinrec' && bossUnit.t < 0.25);
  model.updateMatrixWorld(true);
  [
    [1.6, 3.15],
    [-2.45, -1.7],
  ].forEach(([z0, z1], i) =>
    trailTick(
      bossUnit.trails[i],
      swinging,
      bossUnit.W.localToWorld(new THREE.Vector3(0, 0, z1)),
      bossUnit.W.localToWorld(new THREE.Vector3(0, 0, z0)),
    ),
  );
  sparkTick(dt);
}

// Every layer stays inside the real damage radius: dim while warning, bright when active.
function spinFx(bossUnit, dt, s) {
  const on = s === 'spinwind' || s === 'spin';
  bossUnit.sfx.visible = on;
  if (!on) return;
  const R0 = BOSS_STATS.spin.radius,
    act = s === 'spin',
    f = act ? 1 : Math.min(1, bossUnit.t / bossUnit.dur);
  // warning = dim fill that brightens; active = bright rim, runes, pulses
  bossUnit.fill.material.opacity = act ? 0.13 : 0.06 + 0.16 * f;
  bossUnit.rim.material.opacity = act ? 1 : 0.45 + 0.45 * f;
  bossUnit.rim.material.color.setHex(act ? 0xffa0a8 : 0xff4a5a);
  bossUnit.runes.material.opacity = act ? 0.5 : 0.35 * f;
  bossUnit.runes2.material.opacity = act ? 0.4 : 0.3 * f;
  bossUnit.runes.rotation.z += dt * (act ? 2.2 : 0.6);
  bossUnit.runes2.rotation.z -= dt * (act ? 3.4 : 0.9);
  bossUnit.pulses.forEach((p, i) => {
    const u = (bossUnit.t * 1.7 + i / 3) % 1;
    p.visible = act;
    p.scale.setScalar(Math.max(0.01, u * R0));
    p.material.opacity = 0.4 * (1 - u);
  });
  bossUnit.swirl.visible = act;
  bossUnit.swirl.rotation.y += dt * BOSS_STATS.spin.turn;
  const n = act ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      r = act ? R0 * (0.35 + Math.random() * 0.6) : R0 * 0.96;
    if (act)
      spark(
        bossUnit.x + Math.sin(a) * r,
        0.4 + Math.random() * 1.8,
        bossUnit.z + Math.cos(a) * r,
        Math.cos(a) * 7,
        1 + Math.random() * 3,
        -Math.sin(a) * 7,
        0.35,
        0.35,
        i ? 0xff2848 : 0xff9050,
        6,
      );
    else
      spark(
        bossUnit.x + Math.sin(a) * r,
        0.2,
        bossUnit.z + Math.cos(a) * r,
        0,
        2.5,
        0,
        0.4,
        0.3,
        0xff4058,
      );
  }
}

export { bossPose };
