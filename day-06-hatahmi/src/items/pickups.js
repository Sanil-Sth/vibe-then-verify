// Permanent buff crystals placed around the islands.

import { STUPA_OFFSET_X, STUPA_OFFSET_Z } from '../config.js';
import { state, health, playerPosition } from '../state.js';
import { scene } from '../engine/scene.js';
import { save } from '../save.js';
import { applyBuffs } from '../player/health.js';
import { dust } from '../engine/effects.js';
import { toast } from '../ui/toast.js';
import { updateSword } from './sword.js';

// created during start-up, read by other modules
let pickupItems;

function createPickups() {
  pickupItems = [
    [18, 26, 0],
    [-18, 26, 1],
    [30, 6, 1],
    [-30, 6, 0],
    [112, 18, 0],
    [138, 20, 1],
    [STUPA_OFFSET_X, 104 + STUPA_OFFSET_Z, 0],
    [-140, 20, 1],
    [-110, 12, 0],
    [0, 137, 1],
    [STUPA_OFFSET_X, 136 + STUPA_OFFSET_Z, 1],
    [22, 127, 0],
    // behind the temples (the side facing away from the camera)
    [0, -35, 0],
    [-34, -15, 0],
    [34, -17, 0],
    [125, 1, 1],
    [-132, 4, 0],
    [-116, 22, 0],
    [-19 + STUPA_OFFSET_X, 120.5 + STUPA_OFFSET_Z, 0],
    [19 + STUPA_OFFSET_X, 120.5 + STUPA_OFFSET_Z, 0],
  ].map(([x, z, t], i) => {
    const c = t ? 0x4ac8ff : 0xff4060,
      m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 0),
        new THREE.MeshBasicMaterial({
          color: c,
        }),
      ),
      g = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.85, 0),
        new THREE.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
        }),
      );
    m.add(g);
    m.position.set(x, 1.1, z);
    const u = {
      m,
      x,
      z,
      t,
      i,
      done: state.progress.got.includes(i),
    };
    if (!u.done) scene.add(m);
    return u;
  });
}

function updatePickups(dt) {
  updateSword();
  for (const u of pickupItems) {
    if (u.done) continue;
    u.m.rotation.y += dt * 2;
    u.m.position.y = 1.1 + Math.sin(state.elapsedTime * 2 + u.i) * 0.2;
    if (
      health.dead <= 0 &&
      playerPosition.y < 3 &&
      Math.hypot(playerPosition.x - u.x, playerPosition.z - u.z) < 1.6
    ) {
      u.done = true;
      scene.remove(u.m);
      state.progress.got.push(u.i);
      if (u.t) state.progress.resB++;
      else state.progress.hpB++;
      save();
      applyBuffs(false);
      dust(10);
      toast(u.t ? '+10% resistance to melee attacks' : '+10% max health');
    }
  }
}

export { createPickups, updatePickups };
