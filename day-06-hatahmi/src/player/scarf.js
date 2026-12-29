// The trailing scarf ribbon and the round shadow under the player.

import { scene } from '../engine/scene.js';

// scarf: a ribbon that trails behind her
const SCARF_SEGMENTS = 8;

const scarfPoints = Array.from(
  {
    length: SCARF_SEGMENTS,
  },
  () => new THREE.Vector3(),
);

const scarfGeometry = new THREE.BufferGeometry();

const scarfVertices = new Float32Array(SCARF_SEGMENTS * 6);

const scarfIndices = [];

const scarf = new THREE.Mesh(
  scarfGeometry,
  new THREE.MeshBasicMaterial({
    color: 0xa31f3c,
    side: THREE.DoubleSide,
  }),
);

const blob = new THREE.Mesh(
  new THREE.CircleGeometry(0.45, 16),
  new THREE.MeshBasicMaterial({
    color: 0x201828,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  }),
);

function buildScarf() {
  for (let i = 0; i < SCARF_SEGMENTS - 1; i++) {
    const a = i * 2;
    scarfIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  scarfGeometry.setAttribute('position', new THREE.BufferAttribute(scarfVertices, 3));
  scarfGeometry.setIndex(scarfIndices);
  scarf.frustumCulled = false;
  scene.add(scarf);
  blob.rotation.x = -Math.PI / 2;
  scene.add(blob);
}

export { SCARF_SEGMENTS, scarfPoints, scarfGeometry, scarfVertices, blob, buildScarf };
