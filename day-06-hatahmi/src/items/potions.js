// Health potions that knights sometimes drop.

import { GAME_CONFIG } from '../config.js';
import { scene } from '../engine/scene.js';
import { health, playerPosition, state } from '../state.js';
import { drawHud } from '../ui/hud.js';
import { toast } from '../ui/toast.js';
import { keyLabel } from '../input/bindings.js';

const potionDrops = [];

// Chance is GAME_CONFIG.knight.potionDrop; drinking restores 33% of max health.
function dropPotion(k) {
  if (Math.random() >= GAME_CONFIG.knight.potionDrop) return;
  const g = new THREE.Group(),
    m = new THREE.MeshBasicMaterial({
      color: 0xff3a5a,
    });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.36, 7), m));
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 6), m);
  nk.position.y = 0.27;
  g.add(nk);
  const ck = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.08, 0.12),
    new THREE.MeshBasicMaterial({
      color: 0xf0d9a0,
    }),
  );
  ck.position.y = 0.4;
  g.add(ck);
  g.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 8, 6),
      new THREE.MeshBasicMaterial({
        color: 0xff3a5a,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    ),
  );
  g.position.set(k.x, k.y + 0.8, k.z);
  scene.add(g);
  potionDrops.push({
    g,
    y: k.y + 0.8,
    x: k.x,
    z: k.z,
    t: 0,
  });
}

function updatePotionDrops(dt) {
  for (let i = potionDrops.length - 1; i >= 0; i--) {
    const d = potionDrops[i];
    d.t += dt;
    d.g.rotation.y += dt * 2;
    d.g.position.y = d.y + Math.sin(d.t * 3) * 0.12;
    if (
      health.dead <= 0 &&
      health.pots < 3 &&
      Math.hypot(playerPosition.x - d.x, playerPosition.z - d.z) < 1.5 &&
      playerPosition.y < d.y + 2
    ) {
      health.pots++;
      scene.remove(d.g);
      potionDrops.splice(i, 1);
      drawHud();
      toast('Health potion found. Press ' + keyLabel(state.bindings.potion) + ' to drink');
    }
  }
}

function clearDrops() {
  for (const d of potionDrops) scene.remove(d.g);
  potionDrops.length = 0;
}
// attack cooldown: two slashes, then a short lockout

export { dropPotion, updatePotionDrops, clearDrops };
