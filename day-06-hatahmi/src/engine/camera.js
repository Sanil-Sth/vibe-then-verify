// Follows the player and pulls in when a wall or the boss blocks the view.

import { colliders, occluders } from '../world/collision.js';
import { boss } from '../enemies/boss.js';
import { playerPosition, state } from '../state.js';
import { ARENA, GAME_CONFIG } from '../config.js';
import { camera } from './scene.js';
import { fadeTemples } from './occlusion.js';

const cameraTarget = new THREE.Vector3(0, 0, 3);

let cameraPullback = 1;

let cameraZoom = 1;

let tallColliders = null;

// Tries closer camera positions until nothing tall is between camera and player.
// Buildings are left out: they get a see-through window instead (occlusion.js).
function camClear() {
  fadeTemples();
  if (!tallColliders)
    tallColliders = colliders.filter(
      (b) =>
        b.y > 2.2 &&
        !occluders.some((o) => Math.abs(b.x - o.x) < o.w / 2 && Math.abs(b.z - o.z) < o.d / 2),
    );
  const bb = boss.b,
    ex = bb && bb.on && bb.hp > 0 ? { x: bb.x, z: bb.z, w: 4, d: 4, y: 6 } : null;
  const blk = (b, px, py, pz) =>
    b.y > py + 0.3 && Math.abs(px - b.x) < b.w / 2 + 0.5 && Math.abs(pz - b.z) < b.d / 2 + 0.5;
  for (const s of [1, 0.75, 0.5, 0.3]) {
    const cy = cameraTarget.y + (16 + (1 - s) * 12) * cameraZoom,
      cz = cameraTarget.z + 16 * s * cameraZoom;
    let ok = true;
    for (let t = 0.15; t <= 1 && ok; t += 0.07) {
      const py = cameraTarget.y + (cy - cameraTarget.y) * t,
        pz = cameraTarget.z + (cz - cameraTarget.z) * t;
      if (ex && blk(ex, cameraTarget.x, py, pz)) ok = false;
      else
        for (const b of tallColliders)
          if (blk(b, cameraTarget.x, py, pz)) {
            ok = false;
            break;
          }
    }
    if (ok) return s;
  }
  return 0.3;
}

function updateCamera(dt) {
  cameraTarget.lerp(
    new THREE.Vector3(playerPosition.x, Math.max(0, playerPosition.y * 0.4), playerPosition.z),
    1 - Math.exp(-6 * dt),
  );
  state.screenShake *= Math.exp(-12 * dt);
  cameraZoom +=
    ((Math.hypot(playerPosition.x - ARENA.cx, playerPosition.z - ARENA.cz) < ARENA.r + 6
      ? GAME_CONFIG.camZoom
      : 1) -
      cameraZoom) *
    (1 - Math.exp(-2 * dt));
  cameraPullback += (camClear() - cameraPullback) * (1 - Math.exp(-5 * dt));
  camera.position.set(
    cameraTarget.x + (Math.random() - 0.5) * state.screenShake,
    cameraTarget.y + (16 + (1 - cameraPullback) * 12) * cameraZoom,
    cameraTarget.z + 16 * cameraPullback * cameraZoom,
  );
  camera.lookAt(cameraTarget);
}

export { updateCamera };
