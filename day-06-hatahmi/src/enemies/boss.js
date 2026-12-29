// Crimson Executioner AI: melee, magic bolt, summon and spin, one at a time.

import { createBoss, BOSS_HIP_HEIGHT } from './bossModel.js';
import { BOSS_STATS, ARENA, KNIGHT_STATS } from '../config.js';
import { bossEl, bfill, bhp } from '../ui/bossBar.js';
import { toast } from '../ui/toast.js';
import { projectiles, projTick, castBall } from './projectiles.js';
import { scene } from '../engine/scene.js';
import { knights, deactivate, angleDiff, spawnKnight } from './knight.js';
import { playerPosition, state, health } from '../state.js';
import { seededRandom } from '../utils/random.js';
import { colliders } from '../world/collision.js';
import { summonFx } from './spawner.js';
import { hurt } from '../player/health.js';

const boss = {
  b: null,
};

function spawnBoss() {
  boss.b = createBoss();
}

function engage(bossUnit) {
  bossUnit.on = true;
  bossUnit.st = 'chase';
  bossUnit.et = 0;
  bossUnit.t = 0;
  bossUnit.nextSum = BOSS_STATS.summon.first;
  bossUnit.nextSpin = BOSS_STATS.spin.first;
  bossUnit.cd = 1;
  bossUnit.gcd = 1.5;
  bossUnit.mcd = 3;
  bossUnit.cycle = 0;
  bossEl.style.display = 'block';
  toast(BOSS_STATS.name + ' awakens');
}

function resetBoss() {
  const bossUnit = boss.b;
  if (!bossUnit) return;
  bossUnit.hp = bossUnit.max = BOSS_STATS.hp;
  bossUnit.x = ARENA.cx;
  bossUnit.z = ARENA.cz;
  bossUnit.yaw = 0;
  bossUnit.st = 'idle';
  bossUnit.on = false;
  bossUnit.t = 0;
  bossUnit.et = 0;
  bossUnit.dead = 0;
  bossUnit.cd = 0;
  bossUnit.hurtT = 0;
  bossUnit.cycle = 0;
  bossUnit.g.visible = true;
  bossUnit.g.rotation.set(0, 0, 0);
  bossUnit.tel.material.opacity = 0;
  bossUnit.sfx.visible = false;
  bossUnit.orb.visible = false;
  bossUnit.aim.visible = false;
  bossUnit.gcd = 0;
  bossEl.style.display = 'none';
  for (const p of projectiles) scene.remove(p.m);
  projectiles.length = 0;
  for (const k of knights) if (k.src === 'boss' && k.pool) deactivate(k);
  for (const m of bossUnit.mats) m.emissive.setRGB(0, 0, 0);
}

function hitBoss(fx, fz) {
  const bossUnit = boss.b;
  if (!bossUnit || bossUnit.hp <= 0) return;
  const dx = bossUnit.x - playerPosition.x,
    dz = bossUnit.z - playerPosition.z,
    l = Math.hypot(dx, dz);
  if (
    l < 2.5 + BOSS_STATS.scale * 0.9 &&
    (dx * fx + dz * fz) / (l || 1) > 0.25 &&
    Math.abs(playerPosition.y) < 2.5
  ) {
    if (!bossUnit.on) engage(bossUnit);
    bossUnit.hp -= KNIGHT_STATS.hit;
    bossUnit.hurtT = 0.25;
    state.hitStop = 0.05;
    state.screenShake = 0.14;
    if (bossUnit.hp <= 0) {
      bossUnit.hp = 0;
      bossUnit.st = 'dead';
      bossUnit.dead = 0;
      bfill.style.width = '0%';
      bhp.textContent = '0 / ' + bossUnit.max;
      toast(BOSS_STATS.name + ' has fallen');
      for (const k of knights) if (k.src === 'boss' && k.hp > 0) deactivate(k);
      for (const p of projectiles) scene.remove(p.m);
      projectiles.length = 0;
    }
  }
}

// Looks for three spots inside the arena, clear of walls and not too near the player.
function summonPos(bossUnit) {
  for (let t = 0; t < 16; t++) {
    const a0 = seededRandom() * 6.283,
      rr = BOSS_STATS.summon.ring - (t > 9 ? 3 : 0),
      pts = [0, 1, 2].map((i) => [
        bossUnit.x + Math.sin(a0 + i * 2.094) * rr,
        bossUnit.z + Math.cos(a0 + i * 2.094) * rr,
      ]);
    if (
      pts.every(
        ([x, z]) =>
          Math.hypot(x - ARENA.cx, z - ARENA.cz) < ARENA.r - 3 &&
          Math.hypot(x - playerPosition.x, z - playerPosition.z) > 4.5 &&
          !colliders.some(
            (q) => Math.abs(x - q.x) < q.w / 2 + 1.5 && Math.abs(z - q.z) < q.d / 2 + 1.5,
          ),
      )
    )
      return pts;
  }
  return [0, 1, 2].map((i) => [
    ARENA.cx + Math.sin(i * 2.094) * 8,
    ARENA.cz + Math.cos(i * 2.094) * 8,
  ]);
}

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
  let ar = -0.6,
    al = -0.3 + sw * 0.2,
    tx = 0,
    hy = BOSS_HIP_HEIGHT,
    wz = 0,
    wr = -0.35,
    rz = 0,
    lz = 0,
    wy = 0,
    orb = 0;
  const s = bossUnit.st,
    f = Math.min(1, bossUnit.t / (bossUnit.dur || 1));
  if (s === 'wind') {
    ar = -0.6 - 2 * f;
    tx = -0.3 * f;
    wr = -0.9;
  } else if (s === 'strike') {
    ar = -2.6 + 2 * f;
    tx = 0.35 * f;
    wr = -0.9;
  } else if (s === 'recover') {
    tx = 0.18;
    hy = BOSS_HIP_HEIGHT - 0.08;
  } else if (s === 'cast') {
    const w = Math.min(1, bossUnit.t / BOSS_STATS.windup);
    al = -1.5;
    orb = bossUnit.t < BOSS_STATS.windup ? w : 0;
    tx = bossUnit.t < BOSS_STATS.windup ? -0.1 * w : 0.12;
  } else if (s === 'spinwind') {
    hy = BOSS_HIP_HEIGHT - 0.18 * f;
    rz = -1.5 * f;
    lz = 1.5 * f;
    ar = 0;
    al = 0;
    wy = -1.57 * f;
    wz = 1.1 * f;
    wr = 0;
    tx = 0.2 * f;
  } else if (s === 'spin') {
    rz = -1.5;
    lz = 1.5;
    ar = 0;
    al = 0;
    wy = -1.57;
    wz = 1.1;
    wr = 0;
    hy = BOSS_HIP_HEIGHT - 0.25;
    tx = 0.1;
  } else if (s === 'spinrec') {
    hy = BOSS_HIP_HEIGHT - 0.35;
    ar = -0.2;
    tx = 0.35;
  } else if (s === 'summon') {
    al = -2.4;
    ar = -2.4;
    tx = -0.2;
    wr = -1.5;
  }
  bossUnit.armR[0].rotation.set(ar, 0, rz);
  bossUnit.armL[0].rotation.set(al, 0, lz);
  bossUnit.torso.rotation.x = tx;
  bossUnit.hips.position.y =
    hy + Math.abs(Math.cos(bossUnit.phase)) * 0.04 * mv + Math.sin(state.elapsedTime * 1.6) * 0.01;
  bossUnit.wp.rotation.set(wr, wy, 0);
  bossUnit.W.position.z = wz;
  bossUnit.orb.visible = orb > 0;
  bossUnit.orb.scale.setScalar(0.2 + orb);
  bossUnit.tel.material.opacity = s === 'wind' ? 0.12 + 0.4 * f : 0;
  bossUnit.sfx.position.set(bossUnit.x, 0.12, bossUnit.z);
  bossUnit.aim.visible = s === 'cast' && bossUnit.t < BOSS_STATS.windup;
  if (bossUnit.aim.visible) {
    bossUnit.aim.position.set(bossUnit.x + bossUnit.ax * 12, 0.1, bossUnit.z + bossUnit.az * 12);
    bossUnit.aim.rotation.y = Math.atan2(bossUnit.ax, bossUnit.az);
  }
  const cp = bossUnit.cape.attributes.position,
    cb = bossUnit.cbase;
  for (let i = 0; i < cp.count; i++) {
    const bx = cb[i * 3],
      by = cb[i * 3 + 1],
      t = Math.max(0, (0.95 - by) / 1.9);
    cp.setXYZ(
      i,
      bx * (1 + t * 0.12),
      by,
      cb[i * 3 + 2] -
        t *
          (0.08 +
            0.3 * mv +
            0.07 * Math.sin(state.elapsedTime * 2.5 + bx * 4 + t * 3) +
            (s === 'spin' ? 0.5 : 0)),
    );
  }
  cp.needsUpdate = true;
  bossUnit.cape.computeVertexNormals();
  const e = bossUnit.hurtT > 0 ? bossUnit.hurtT * 2.5 : 0,
    w = s === 'wind' || s === 'spinwind' ? 0.25 + 0.2 * Math.sin(bossUnit.t * 16) : 0;
  for (const m of bossUnit.mats) m.emissive.setRGB(e + w, e, e);
}

// Every attack goes wind-up, active, recovery and can only start from "chase".
// "gcd" is the pause between any two attacks; cd and mcd are the melee and
// magic cooldowns. Summon and spin also run on fight-time timers.
function updateBoss(dt) {
  const bossUnit = boss.b;
  if (!bossUnit) return;
  for (let i = projectiles.length - 1; i >= 0; i--) projTick(projectiles[i], i, dt);
  if (bossUnit.hp <= 0) {
    bossUnit.dead += dt;
    const f = Math.min(1, bossUnit.dead / 0.8);
    bossUnit.g.rotation.x = -1.4 * f;
    bossUnit.g.position.set(bossUnit.x, -0.5 * f - Math.max(0, bossUnit.dead - 3) * 2, bossUnit.z);
    bossUnit.g.visible = bossUnit.dead < 4.5;
    bossUnit.sfx.visible = false;
    bossUnit.tel.material.opacity = 0;
    bossUnit.orb.visible = false;
    bossUnit.aim.visible = false;
    if (bossUnit.dead > 2.5) bossEl.style.display = 'none';
    return;
  }
  const live = health.dead <= 0,
    dx = playerPosition.x - bossUnit.x,
    dz = playerPosition.z - bossUnit.z,
    d = Math.hypot(dx, dz),
    want = Math.atan2(dx, dz),
    ux = dx / (d || 1),
    uz = dz / (d || 1),
    M = BOSS_STATS.melee;
  if (!bossUnit.on) {
    if (
      live &&
      Math.hypot(playerPosition.x - ARENA.cx, playerPosition.z - ARENA.cz) < ARENA.engage &&
      Math.abs(playerPosition.y) < 4
    )
      engage(bossUnit);
    else {
      bossPose(bossUnit, dt, 0);
      return;
    }
  }
  bossUnit.et += dt;
  bossUnit.t += dt;
  bossUnit.cd -= dt;
  bossUnit.mcd -= dt;
  bossUnit.gcd -= dt;
  bossUnit.hurtT = Math.max(0, bossUnit.hurtT - dt);
  let mv = 0;
  const go = (v) => {
      bossUnit.x += ux * v * dt;
      bossUnit.z += uz * v * dt;
      const ex = bossUnit.x - ARENA.cx,
        ez = bossUnit.z - ARENA.cz,
        e = Math.hypot(ex, ez),
        m = ARENA.r - 3;
      if (e > m) {
        bossUnit.x = ARENA.cx + (ex / e) * m;
        bossUnit.z = ARENA.cz + (ez / e) * m;
      }
      mv = 1;
    },
    turn = (k) => {
      bossUnit.yaw += angleDiff(want, bossUnit.yaw) * (1 - Math.exp(-k * dt));
    },
    S0 = bossUnit.st,
    end = () => {
      bossUnit.st = 'chase';
      bossUnit.t = 0;
      bossUnit.gcd = BOSS_STATS.attackGap;
    };
  // every damaging attack is wind-up -> active -> recovery, started only from 'chase', one at a time, gated by a global gap
  if (!live) {
  } else if (S0 === 'chase') {
    turn(6);
    if (d > M.reach * 0.8) go(BOSS_STATS.speed);
    const alive = knights.filter((k) => k.src === 'boss' && k.hp > 0).length,
      rdy = bossUnit.gcd <= 0;
    if (bossUnit.et >= bossUnit.nextSum) {
      if (alive > BOSS_STATS.summon.maxAlive - BOSS_STATS.summon.count)
        bossUnit.nextSum = bossUnit.et + 5;
      else {
        bossUnit.st = 'summon';
        bossUnit.t = 0;
        bossUnit.dur = 2.6;
        bossUnit.pts = summonPos(bossUnit);
        bossUnit.pts.forEach(([x, z]) => summonFx(x, z, BOSS_STATS.summon.delay));
        bossUnit.did = false;
      }
    } else if (rdy && bossUnit.et >= bossUnit.nextSpin && d < BOSS_STATS.spin.radius + 8) {
      bossUnit.st = 'spinwind';
      bossUnit.t = 0;
      bossUnit.dur = BOSS_STATS.spin.wind;
      bossUnit.sfx.visible = true;
      bossUnit.spinId++;
    } else if (rdy && bossUnit.mcd <= 0 && d > BOSS_STATS.magic.minDist) {
      bossUnit.st = 'cast';
      bossUnit.t = 0;
      bossUnit.dur = BOSS_STATS.windup + BOSS_STATS.magic.recover;
      bossUnit.shot = false;
      bossUnit.ax = ux;
      bossUnit.az = uz;
    } else if (rdy && d < M.reach && bossUnit.cd <= 0) {
      bossUnit.st = 'wind';
      bossUnit.t = 0;
      bossUnit.dur = BOSS_STATS.windup;
      bossUnit.hit = false;
    }
  } else if (S0 === 'wind') {
    if (bossUnit.t < bossUnit.dur * 0.6) turn(10);
    if (bossUnit.t >= bossUnit.dur) {
      bossUnit.st = 'strike';
      bossUnit.t = 0;
      bossUnit.dur = M.active;
      const fx = Math.sin(bossUnit.yaw),
        fz = Math.cos(bossUnit.yaw);
      state.screenShake = Math.max(state.screenShake, 0.2);
      if (
        d < M.reach + 0.6 &&
        (dx * fx + dz * fz) / (d || 1) > -0.1 &&
        Math.abs(playerPosition.y) < 2.5
      )
        hurt(M.dmg, fx, fz);
    }
  } else if (S0 === 'strike') {
    if (bossUnit.t >= bossUnit.dur) {
      bossUnit.st = 'recover';
      bossUnit.t = 0;
      bossUnit.dur = M.recover;
    }
  } else if (S0 === 'recover') {
    if (bossUnit.t >= bossUnit.dur) {
      end();
      bossUnit.cd = M.cooldown;
    }
  } else if (S0 === 'cast') {
    if (bossUnit.t < BOSS_STATS.windup * BOSS_STATS.magic.lock) {
      bossUnit.ax = ux;
      bossUnit.az = uz;
      turn(10);
    }
    if (!bossUnit.shot && bossUnit.t >= BOSS_STATS.windup) {
      bossUnit.shot = true;
      castBall(bossUnit);
    }
    if (bossUnit.t >= bossUnit.dur) {
      end();
      bossUnit.mcd = BOSS_STATS.magic.cooldown;
    }
  } else if (S0 === 'summon') {
    if (!bossUnit.did && bossUnit.t >= BOSS_STATS.summon.delay) {
      bossUnit.did = true;
      const hp = KNIGHT_STATS.hp * (1 + BOSS_STATS.summon.hpStep * bossUnit.cycle);
      bossUnit.pts.forEach(([x, z]) => spawnKnight(x, z, hp, 'boss', 0));
      bossUnit.cycle++;
    }
    if (bossUnit.t >= bossUnit.dur) {
      bossUnit.st = 'chase';
      bossUnit.t = 0;
      bossUnit.nextSum += BOSS_STATS.summon.interval;
    }
  } else if (S0 === 'spinwind') {
    turn(4);
    const f = Math.min(1, bossUnit.t / bossUnit.dur);
    bossUnit.sfx.children[0].material.opacity = 0.06 + 0.14 * f;
    bossUnit.sfx.children[1].material.opacity = 0.3 + 0.5 * f;
    if (bossUnit.t >= bossUnit.dur) {
      bossUnit.st = 'spin';
      bossUnit.t = 0;
      bossUnit.dur = BOSS_STATS.spin.duration;
      bossUnit.spinHit = false;
    }
  } else if (S0 === 'spin') {
    bossUnit.yaw += BOSS_STATS.spin.turn * dt;
    go(BOSS_STATS.spin.drift);
    bossUnit.sfx.children[2].rotation.y += dt * BOSS_STATS.spin.turn;
    if (
      !bossUnit.spinHit &&
      live &&
      d < BOSS_STATS.spin.radius &&
      Math.abs(playerPosition.y) < 2.6 &&
      (Math.abs(angleDiff(want, bossUnit.yaw - Math.PI / 2)) < BOSS_STATS.spin.arc ||
        Math.abs(angleDiff(want, bossUnit.yaw + Math.PI / 2)) < 0.5)
    ) {
      bossUnit.spinHit = true;
      hurt(BOSS_STATS.spin.dmg, ux, uz);
    }
    if (bossUnit.t >= bossUnit.dur) {
      bossUnit.st = 'spinrec';
      bossUnit.t = 0;
      bossUnit.dur = BOSS_STATS.spin.recover;
      bossUnit.sfx.visible = false;
    }
  } else if (S0 === 'spinrec') {
    if (bossUnit.t >= bossUnit.dur) {
      end();
      bossUnit.nextSpin = bossUnit.et + BOSS_STATS.spin.interval;
    }
  }
  bfill.style.width = (bossUnit.hp / bossUnit.max) * 100 + '%';
  bhp.textContent = Math.ceil(bossUnit.hp) + ' / ' + bossUnit.max;
  bossPose(bossUnit, dt, mv);
}

export { boss, spawnBoss, resetBoss, hitBoss, updateBoss };
