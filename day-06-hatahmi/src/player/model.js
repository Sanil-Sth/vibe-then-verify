// The assassin, built from shapes. She faces +z.

import { scene } from '../engine/scene.js';
import { addJoint, addPart, cylinderGeo, sphereGeo, boxGeo, limb } from '../engine/shapes.js';

// assassin, facing +z
const HERO_DARK = 0x2a2028;

const HERO_MAROON = 0x8a1c34;

const HERO_SKIN = 0xd99a7c;

const hero = new THREE.Group();

// created during start-up, read by other modules
let hips, torso, head, armR, armL, legR, legL;

// read by items/sword.js to turn the blade gold
let dagger;

function buildHero() {
  scene.add(hero);
  hips = addJoint(hero, 0, 0.72, 0);
  torso = addJoint(hips, 0, 0, 0);
  addPart(cylinderGeo(0.2, 0.25, 0.22), HERO_DARK, hips, 0, 0, 0);
  addPart(cylinderGeo(0.26, 0.34, 0.28), HERO_MAROON, hips, 0, -0.12, 0);
  addPart(cylinderGeo(0.13, 0.16, 0.2), HERO_SKIN, torso, 0, 0.19, 0);
  addPart(cylinderGeo(0.24, 0.17, 0.3), HERO_DARK, torso, 0, 0.42, 0);
  head = addJoint(torso, 0, 0.62, 0);
  addPart(sphereGeo(0.24), HERO_SKIN, head, 0, 0.2, 0);
  addPart(boxGeo(0.34, 0.1, 0.1), HERO_DARK, head, 0, 0.09, 0.19, false);
  const hood = addPart(sphereGeo(0.33, 8), HERO_DARK, head, 0, 0.33, -0.18);
  hood.scale.set(1, 1, 0.95);
  addPart(cylinderGeo(0, 0.22, 0.3, 5), HERO_DARK, head, 0, 0.56, -0.1);
  const eye = (w, h, d, c, px, py, pz, rz) => {
    const e = new THREE.Mesh(
      boxGeo(w, h, d),
      new THREE.MeshBasicMaterial({
        color: c,
      }),
    );
    e.position.set(px, py, pz);
    e.rotation.z = rz;
    head.add(e);
  };
  for (const x of [-1, 1]) {
    const t = x * 0.08;
    eye(0.14, 0.1, 0.03, 0x140a12, x * 0.095, 0.215, 0.243, t);
    eye(0.115, 0.075, 0.03, 0xff3a55, x * 0.095, 0.215, 0.253, t);
    eye(0.05, 0.05, 0.03, 0xffe4e8, x * 0.078, 0.23, 0.264, 0);
    eye(0.025, 0.025, 0.03, 0xffe4e8, x * 0.115, 0.2, 0.264, 0);
    eye(0.1, 0.022, 0.03, 0x140a12, x * 0.105, 0.3, 0.214, x * 0.1);
    eye(0.13, 0.06, 0.08, 0x140a12, x * 0.09, 0.405, 0.15, -x * 0.25);
    eye(0.07, 0.28, 0.1, 0x140a12, x * 0.215, 0.17, 0.06, 0);
  }
  head.scale.setScalar(1.12);
  addPart(cylinderGeo(0.2, 0.27, 0.14), HERO_MAROON, torso, 0, 0.58, 0);
  armR = limb(torso, -0.3, 0.5, HERO_SKIN, HERO_DARK, 0.27, 0.085);
  armL = limb(torso, 0.3, 0.5, HERO_SKIN, HERO_DARK, 0.27, 0.085);
  legR = limb(hips, -0.13, -0.06, HERO_DARK, HERO_DARK, 0.33, 0.12);
  legL = limb(hips, 0.13, -0.06, HERO_DARK, HERO_DARK, 0.33, 0.12);
  for (const l of [legR, legL]) addPart(boxGeo(0.2, 0.14, 0.3), HERO_MAROON, l[1], 0, -0.31, 0.05);
  dagger = addJoint(armR[1], 0, -0.29, 0);
  addPart(boxGeo(0.05, 0.07, 0.5), 0xdfe6f0, dagger, 0, 0, 0.27);
  addPart(boxGeo(0.16, 0.07, 0.05), HERO_DARK, dagger, 0, 0, 0);

  // scarf: a ribbon that trails behind her
}

export { hero, hips, torso, head, armR, armL, legR, legL, buildHero, dagger };
