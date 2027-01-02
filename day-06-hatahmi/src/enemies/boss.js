// Crimson Executioner AI: melee, magic bolt, summon and spin, one at a time.

import { damage } from '../items/sword.js';
import { createBoss } from './bossModel.js';
import { BOSS_STATS, ARENA, KNIGHT_STATS } from '../config.js';
import { bossEl, bfill, bhp } from '../ui/bossBar.js';
import { toast } from '../ui/toast.js';
import { projectiles, dropBall, projTick, castBall } from './projectiles.js';
import { sparks, trailTick, sparkTick } from '../engine/particles.js';
import { knights, deactivate, angleDiff } from './knight.js';
import { playerPosition, state, health } from '../state.js';
import { bossPose } from './bossAnimation.js';
import { startSummon, summonTick } from './bossSummon.js';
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
  bossUnit.charge = 0;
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
  bossUnit.charge = 0;
  bossUnit.g.visible = true;
  bossUnit.g.rotation.set(0, 0, 0);
  bossUnit.tel.material.opacity = 0;
  bossUnit.tel.children.forEach((c) => (c.visible = false));
  bossUnit.aimFill.visible = false;
  bossUnit.sfx.visible = false;
  bossUnit.orb.visible = false;
  bossUnit.aim.visible = false;
  bossUnit.gcd = 0;
  bossEl.style.display = 'none';
  for (const p of projectiles) dropBall(p);
  projectiles.length = 0;
  for (const t of bossUnit.trails) {
    t.h.length = 0;
    t.m.visible = false;
  }
  for (const p of sparks) p.s.visible = false;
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
    bossUnit.hp -= damage(KNIGHT_STATS.hit);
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
      for (const p of projectiles) dropBall(p);
      projectiles.length = 0;
    }
  }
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
    bossUnit.tel.children.forEach((c) => (c.visible = false));
    bossUnit.aimFill.visible = false;
    bossUnit.orb.visible = false;
    bossUnit.aim.visible = false;
    for (const t of bossUnit.trails) trailTick(t, false);
    sparkTick(dt);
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
    const rdy = bossUnit.gcd <= 0;
    if (bossUnit.et >= bossUnit.nextSum) startSummon(bossUnit);
    else if (rdy && bossUnit.et >= bossUnit.nextSpin && d < BOSS_STATS.spin.radius + 8) {
      bossUnit.st = 'spinwind';
      bossUnit.t = 0;
      bossUnit.dur = BOSS_STATS.spin.wind;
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
    }
  } else if (S0 === 'wind') {
    if (bossUnit.t < bossUnit.dur * 0.6) turn(10);
    if (bossUnit.t >= bossUnit.dur) {
      bossUnit.st = 'strike';
      bossUnit.t = 0;
      bossUnit.dur = M.active;
      bossUnit.hit = false;
      state.screenShake = Math.max(state.screenShake, 0.2);
    }
  } else if (S0 === 'strike') {
    // active window: hits anything inside the warning cone, once
    if (
      !bossUnit.hit &&
      d < M.reach &&
      Math.abs(angleDiff(want, bossUnit.yaw)) < M.arc &&
      Math.abs(playerPosition.y) < 2.5
    ) {
      const before = health.hp;
      hurt(M.dmg, Math.sin(bossUnit.yaw), Math.cos(bossUnit.yaw));
      bossUnit.hit = health.hp < before;
    }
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
  } else if (S0 === 'summon') summonTick(bossUnit, dt);
  else if (S0 === 'spinwind') {
    turn(4);
    if (bossUnit.t >= bossUnit.dur) {
      bossUnit.st = 'spin';
      bossUnit.t = 0;
      bossUnit.dur = BOSS_STATS.spin.duration;
      state.screenShake = Math.max(state.screenShake, 0.25);
    }
  } else if (S0 === 'spin') {
    const ramp = Math.min(1, 0.3 + bossUnit.t / 0.3, 0.45 + (bossUnit.dur - bossUnit.t) / 0.45);
    bossUnit.yaw += BOSS_STATS.spin.turn * ramp * dt;
    go(BOSS_STATS.spin.drift);
    // the whole marked circle is dangerous; hurt() supplies the per-hit cooldown (and dash immunity)
    if (
      Math.hypot(playerPosition.x - bossUnit.x, playerPosition.z - bossUnit.z) <=
        BOSS_STATS.spin.radius &&
      Math.abs(playerPosition.y) < 2.6
    ) {
      const a = Math.atan2(playerPosition.x - bossUnit.x, playerPosition.z - bossUnit.z);
      hurt(BOSS_STATS.spin.dmg, Math.sin(a), Math.cos(a));
    }
    if (bossUnit.t >= bossUnit.dur) {
      bossUnit.st = 'spinrec';
      bossUnit.t = 0;
      bossUnit.dur = BOSS_STATS.spin.recover;
    }
  } else if (S0 === 'spinrec') {
    bossUnit.yaw += BOSS_STATS.spin.turn * 0.45 * Math.exp(-bossUnit.t * 7) * dt;
    if (bossUnit.t >= bossUnit.dur) {
      end();
      bossUnit.nextSpin = Math.max(bossUnit.nextSpin + BOSS_STATS.spin.interval, bossUnit.et + 10);
    }
  }
  bfill.style.width = (bossUnit.hp / bossUnit.max) * 100 + '%';
  bhp.textContent = Math.ceil(bossUnit.hp) + ' / ' + bossUnit.max;
  bossPose(bossUnit, dt, mv);
}

export { boss, spawnBoss, resetBoss, hitBoss, updateBoss };
