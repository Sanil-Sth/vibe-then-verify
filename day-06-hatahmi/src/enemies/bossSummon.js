// Summoning: surviving knights are absorbed to heal the boss, then a new group arrives.

import { BOSS_HIP_HEIGHT } from './bossModel.js';
import { BOSS_STATS, ARENA, KNIGHT_STATS } from '../config.js';
import { knights, spawnKnight } from './knight.js';
import { playerPosition } from '../state.js';
import { colliders } from '../world/collision.js';
import { seededRandom } from '../utils/random.js';
import { toast } from '../ui/toast.js';
import { spark } from '../engine/particles.js';
import { bossEl } from '../ui/bossBar.js';
import { burst } from '../engine/effects.js';
import { summonFx } from './spawner.js';

const chest = (b) => new THREE.Vector3(b.x, (BOSS_HIP_HEIGHT + 0.54) * BOSS_STATS.scale, b.z);

const survivors = () => knights.filter((k) => k.src === 'boss' && k.hp > 0);

// Looks for three spots inside the arena, clear of walls and not too near the player.
function summonPos(bossUnit) {
  const n = BOSS_STATS.summon.count,
    ok = (x, z) =>
      Math.hypot(x - ARENA.cx, z - ARENA.cz) < ARENA.r - 3 &&
      Math.hypot(x - playerPosition.x, z - playerPosition.z) > 4.5 &&
      Math.hypot(x - bossUnit.x, z - bossUnit.z) > 4 &&
      !colliders.some(
        (q) => Math.abs(x - q.x) < q.w / 2 + 1.5 && Math.abs(z - q.z) < q.d / 2 + 1.5,
      );
  for (let t = 0; t < 40; t++) {
    const a0 = seededRandom() * 6.283,
      rr = BOSS_STATS.summon.ring - (t > 20 ? 3 : 0),
      pts = Array.from(
        {
          length: n,
        },
        (_, i) => [
          bossUnit.x + Math.sin(a0 + (i * 6.283) / n) * rr,
          bossUnit.z + Math.cos(a0 + (i * 6.283) / n) * rr,
        ],
      );
    if (pts.every(([x, z]) => ok(x, z))) return pts;
  }
  // boss near the wall: take any free, well spaced spots in the arena
  const pts = [];
  for (let t = 0; t < 400 && pts.length < n; t++) {
    const a = seededRandom() * 6.283,
      r = 5 + seededRandom() * 18,
      x = ARENA.cx + Math.sin(a) * r,
      z = ARENA.cz + Math.cos(a) * r;
    if (ok(x, z) && pts.every(([u, v]) => Math.hypot(x - u, z - v) > 6)) pts.push([x, z]);
  }
  return pts;
}

// Survivors of the last group glow first and can still be killed during the glow.
// Their remaining health (capped by absorb.maxHeal) is returned to the boss.
function startSummon(bossUnit) {
  bossUnit.st = 'summon';
  bossUnit.t = 0;
  bossUnit.group = survivors();
  bossUnit.absorbing = bossUnit.group.length > 0;
  bossUnit.heal = 0;
  bossUnit.phaseN = 0;
  bossUnit.sumAt = bossUnit.absorbing ? BOSS_STATS.absorb.glow + BOSS_STATS.absorb.stream : 0;
  bossUnit.dur = bossUnit.sumAt + BOSS_STATS.summon.delay + 0.6;
  for (const k of bossUnit.group) {
    k.st = 'absorb';
    k.t = 0;
    k.g.scale.setScalar(1.1);
    k.g.visible = true;
  }
  if (bossUnit.absorbing) toast('The Executioner is calling back his knights!');
}

function summonTick(bossUnit, dt) {
  const A = BOSS_STATS.absorb;
  // 1) glow is over: only knights still alive give energy
  if (bossUnit.absorbing && bossUnit.phaseN === 0 && bossUnit.t >= A.glow) {
    bossUnit.phaseN = 1;
    const live = bossUnit.group.filter((k) => k.hp > 0);
    bossUnit.heal = Math.min(
      A.maxHeal,
      live.reduce((n, k) => n + k.hp, 0),
    );
    for (const k of live) {
      k.st = 'dissolve';
      k.t = 0;
      for (let i = 0; i < 22; i++)
        spark(
          k.x + (Math.random() - 0.5),
          k.y + 0.4 + Math.random() * 1.6,
          k.z + (Math.random() - 0.5),
          (Math.random() - 0.5) * 7,
          Math.random() * 6,
          (Math.random() - 0.5) * 7,
          A.stream * (0.55 + (0.45 * i) / 22),
          0.55,
          i % 3 ? 0xff2040 : 0xff8090,
          0,
          chest(bossUnit),
        );
    }
  }
  // 2) energy arrives: heal
  if (bossUnit.absorbing && bossUnit.phaseN === 1 && bossUnit.t >= bossUnit.sumAt) {
    bossUnit.phaseN = 2;
    const before = bossUnit.hp;
    bossUnit.hp = Math.min(bossUnit.max, bossUnit.hp + bossUnit.heal);
    bossUnit.heal = bossUnit.hp - before;
    if (bossUnit.heal > 0) {
      bossUnit.charge = 1;
      const bt = bossEl.querySelector('.bt');
      bt.classList.add('heal');
      setTimeout(() => bt.classList.remove('heal'), 900);
      toast(BOSS_STATS.name + ' absorbs +' + Math.round(bossUnit.heal) + ' health');
      burst(bossUnit.x, 3.5, bossUnit.z);
    }
  }
  // 3) summoning circles, then the new group
  if (!bossUnit.pts && bossUnit.t >= bossUnit.sumAt) {
    bossUnit.pts = summonPos(bossUnit);
    bossUnit.pts.forEach(([x, z]) => summonFx(x, z, BOSS_STATS.summon.delay));
  }
  if (
    bossUnit.pts &&
    bossUnit.phaseN !== 3 &&
    bossUnit.t >= bossUnit.sumAt + BOSS_STATS.summon.delay
  ) {
    bossUnit.phaseN = 3;
    bossUnit.pts.forEach(([x, z]) => spawnKnight(x, z, KNIGHT_STATS.hp, 'boss', 0));
  }
  if (bossUnit.t >= bossUnit.dur) {
    bossUnit.st = 'chase';
    bossUnit.t = 0;
    bossUnit.pts = null;
    bossUnit.gcd = BOSS_STATS.attackGap;
    bossUnit.nextSum += BOSS_STATS.summon.interval;
  }
}

export { startSummon, summonTick };
