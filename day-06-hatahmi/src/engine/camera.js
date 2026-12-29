// Follows the player and pulls in (or hides a roof) when a building blocks the view.

import { colliders, occluders } from '../world/collision.js';
import { boss } from '../enemies/boss.js';
import { playerPosition, state } from '../state.js';
import { ARENA, GAME_CONFIG } from '../config.js';
import { camera } from './scene.js';

const cameraTarget = new THREE.Vector3(0, 0, 3);

let cameraPullback = 1;

let cameraZoom = 1;

let tallColliders = null;

// Tries closer camera positions until nothing tall is between camera and player.
// If none works, it hides the roof that is in the way.
function camClear() {
  if (!tallColliders) tallColliders = colliders.concat(occluders).filter((b) => b.y > 2.2);
  const bb = boss.b,
    ex =
      bb && bb.on && bb.hp > 0
        ? {
            x: bb.x,
            z: bb.z,
            w: 4,
            d: 4,
            y: 6,
          }
        : null;
  const blk = (b, px, py, pz) =>
    b.y > py + 0.3 && Math.abs(px - b.x) < b.w / 2 + 0.5 && Math.abs(pz - b.z) < b.d / 2 + 0.5;
  let pick = 0.3,
    found = false;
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
    if (ok) {
      pick = s;
      found = true;
      break;
    }
  }
  // no clear angle (e.g. standing under a temple roof): cut away only the roof of the building that blocks the view
  const cy = cameraTarget.y + (16 + 0.7 * 12) * cameraZoom,
    cz = cameraTarget.z + 16 * 0.3 * cameraZoom;
  for (const o of occluders)
    if (o.meshes) {
      let hide = false;
      if (!found)
        for (let t = 0.15; t <= 1; t += 0.07) {
          if (
            blk(
              o,
              cameraTarget.x,
              cameraTarget.y + (cy - cameraTarget.y) * t,
              cameraTarget.z + (cz - cameraTarget.z) * t,
            )
          ) {
            hide = true;
            break;
          }
        }
      for (const m of o.meshes) m.visible = !hide;
    }
  return pick;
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
