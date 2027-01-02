// Helps the fighters stand out in the boss arena: coloured outlines, a ring under
// the player, a bigger boss, and the state shown on the touch buttons.

import { ARENA, BOSS_STATS, CONFIG } from '../config.js';
import { outlineMaterial } from '../engine/shapes.js';
import { scene, resizeRenderer } from '../engine/scene.js';
import { boss } from '../enemies/boss.js';
import { knights } from '../enemies/knight.js';
import { hero } from '../player/model.js';
import { SLASH_LOCKOUT } from '../player/combat.js';
import { floorAt } from '../world/collision.js';
import { stick } from '../input/pointer.js';
import { playerPosition, health, state } from '../state.js';

// bigger to look at only: hit ranges still use BOSS_STATS.scale
const BOSS_LOOK_SCALE = 1.25;

const rim = (color) => new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });

// collects the outline copies under a model, with their normal and thicker sizes
function outlines(root, thickness) {
  const list = [];
  root.traverse((o) => {
    if (o.isMesh && o.material === outlineMaterial)
      list.push({
        o,
        base: o.scale.clone(),
        fat: o.scale.clone().subScalar(1).multiplyScalar(thickness).addScalar(1),
      });
  });
  return list;
}

function paint(list, material) {
  for (const l of list) {
    l.o.material = material || outlineMaterial;
    l.o.scale.copy(material ? l.fat : l.base);
  }
}

// created during start-up
let rimPlayer, rimKnight, heroLines, marker;

function initReadability() {
  rimPlayer = rim(0x3dffe6);
  const rimBoss = rim(0x8fc8ff);
  rimKnight = rim(0xd6d9f2);
  heroLines = outlines(hero, 1.8);
  paint(outlines(boss.b.g, 1.7), rimBoss);
  boss.b.g.scale.setScalar(BOSS_STATS.scale * BOSS_LOOK_SCALE);
  boss.b.tel.scale.setScalar(1 / BOSS_LOOK_SCALE); // the warning cone keeps its true size
  marker = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.86, 32),
    new THREE.MeshBasicMaterial({ color: 0x3dffe6, side: THREE.DoubleSide, depthWrite: false }),
  );
  marker.rotation.x = -Math.PI / 2;
  marker.visible = false;
  scene.add(marker);
  if (/iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone)
    document.getElementById('ios').style.display = 'block';
}

const button = (id) => document.getElementById(id);

// called once per frame, just before rendering
function updateReadability() {
  const inside = Math.hypot(playerPosition.x - ARENA.cx, playerPosition.z - ARENA.cz) < ARENA.r + 6;
  if (inside !== state.arenaView) {
    state.arenaView = inside;
    resizeRenderer();
    paint(heroLines, inside ? rimPlayer : null);
  }
  // knights are pooled and can be created mid-fight, so each is prepared when first seen
  for (const k of knights) {
    if (!k.lines) k.lines = outlines(k.g, 1.7);
    if (k.rim !== state.arenaView) {
      k.rim = state.arenaView;
      paint(k.lines, state.arenaView ? rimKnight : null);
    }
  }
  marker.visible = inside && health.dead <= 0;
  const ground = floorAt(playerPosition.x, playerPosition.z, playerPosition.y);
  marker.position.set(
    playerPosition.x,
    (ground > -1e8 ? ground : playerPosition.y) + 0.14,
    playerPosition.z,
  );
  button('tDash').style.setProperty('--cd', Math.max(0, state.dashCooldown / CONFIG.dashCd));
  button('tAtk').style.setProperty('--cd', Math.max(0, state.slashLockTimer / SLASH_LOCKOUT));
  button('tPot').querySelector('b').textContent = health.pots;
  button('tPot').classList.toggle('none', !health.pots);
  button('stickHint').style.display =
    document.body.classList.contains('touch') &&
    state.started &&
    !state.isPaused &&
    stick.id === null
      ? 'flex'
      : 'none';
}

export { initReadability, updateReadability };
