// The golden sword: a one-time pickup on the stupa island that adds 20% damage.

import { STUPA_OFFSET_X, STUPA_OFFSET_Z } from '../config.js';
import { state, health, playerPosition } from '../state.js';
import { scene } from '../engine/scene.js';
import { boxGeo, sphereGeo } from '../engine/shapes.js';
import { dagger } from '../player/model.js';
import { save } from '../save.js';
import { drawHud } from '../ui/hud.js';
import { dust } from '../engine/effects.js';
import { toast } from '../ui/toast.js';

const SWORD = { x: STUPA_OFFSET_X, z: STUPA_OFFSET_Z + 105.5, g: null };

// player damage after the sword bonus
const damage = (n) => Math.round(n * (state.progress.sword ? 1.2 : 1));

// turns her dagger gold and longer once the sword is owned
function gildDagger() {
  if (!state.progress.sword) return;
  const blade = dagger.children[0];
  blade.material.color.setHex(0xffd34a);
  blade.material.emissive.setHex(0x6a4a00);
  blade.scale.z = 1.5;
  blade.position.z = 0.39;
}

function createSword() {
  const g = (SWORD.g = new THREE.Group());
  const gm = (geo, c, y) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c }));
    m.position.y = y;
    g.add(m);
    return m;
  };
  gm(boxGeo(0.22, 1.7, 0.08), 0xffd34a, 1.35);
  gm(new THREE.ConeGeometry(0.16, 0.35, 4), 0xffd34a, 0.33).rotation.x = Math.PI;
  gm(boxGeo(0.8, 0.14, 0.18), 0xc98a3a, 2.27);
  gm(boxGeo(0.14, 0.5, 0.14), 0x5a1428, 2.58);
  gm(sphereGeo(0.14, 6), 0xffd34a, 2.9);
  const halo = gm(new THREE.CylinderGeometry(1, 1, 3.6, 18, 1, true), 0xffd34a, 1.8);
  halo.material.transparent = true;
  halo.material.opacity = 0.18;
  halo.material.depthWrite = false;
  halo.material.side = THREE.DoubleSide;
  g.position.set(SWORD.x, 0, SWORD.z);
}

function updateSword() {
  if (state.progress.sword) return;
  if (!SWORD.g.parent) scene.add(SWORD.g);
  SWORD.g.rotation.y = state.elapsedTime * 1.5;
  SWORD.g.position.y = Math.sin(state.elapsedTime * 2) * 0.15;
  if (
    health.dead <= 0 &&
    playerPosition.y < 3 &&
    Math.hypot(playerPosition.x - SWORD.x, playerPosition.z - SWORD.z) < 1.8
  ) {
    state.progress.sword = true;
    save();
    scene.remove(SWORD.g);
    gildDagger();
    drawHud();
    dust(14);
    toast('Golden sword: +20% damage');
  }
}

export { damage, gildDagger, createSword, updateSword };
