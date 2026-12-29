// Mountains and sunset, attached to the camera so they never get closer.

import { scene, camera } from '../engine/scene.js';

const sky = new THREE.Group();

const sunM = new THREE.Mesh(
  new THREE.CircleGeometry(7, 12),
  new THREE.MeshBasicMaterial({
    color: 0xffc062,
    fog: false,
  }),
);

const halo = new THREE.Mesh(
  new THREE.CircleGeometry(15, 16),
  new THREE.MeshBasicMaterial({
    color: 0xff8a5a,
    transparent: true,
    opacity: 0.3,
    fog: false,
    depthWrite: false,
  }),
);

function buildBackdrop() {
  // backdrop attached to the camera: mountains and sunset
  scene.add(camera);
  camera.add(sky);
  ridge(0x8a79b3, 6, 30, 1.3, -150, 1);
  ridge(0x6a5a96, -2, 22, 4.7, -145, 0);
  ridge(0x4e4177, -10, 14, 9.1, -140, 0);
  sunM.position.set(-52, 24, -153);
  sky.add(sunM);
  halo.position.set(-52, 24, -154);
  sky.add(halo);
}

function ridge(c, lo, amp, seed, z, snow) {
  const sh = new THREE.Shape(),
    pk = [];
  sh.moveTo(-140, -60);
  for (let x = -140; x <= 140; x += 12) {
    const r = Math.abs((Math.sin(x * 12.9898 + seed * 78.233) * 43758.5453) % 1),
      h = lo + amp * r * r + 3;
    pk.push([x, h]);
    sh.lineTo(x, h);
  }
  sh.lineTo(140, -60);
  const g = new THREE.ShapeGeometry(sh),
    p = g.attributes.position,
    cl = new Float32Array(p.count * 3),
    a = new THREE.Color(c),
    b = new THREE.Color(0x7b6aa0),
    t = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    t.copy(b).lerp(a, Math.min(1, Math.max(0, (p.getY(i) - lo + 4) / 8)));
    t.toArray(cl, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      fog: false,
    }),
  );
  m.position.z = z;
  sky.add(m);
  if (snow)
    pk.forEach(([x, h], i) => {
      const l = pk[i - 1],
        r = pk[i + 1];
      if (!l || !r || h < lo + amp * 0.45 || h < l[1] || h < r[1]) return;
      const q = new THREE.Shape();
      q.moveTo(x, h);
      q.lineTo(x + (r[0] - x) * 0.4, h + (r[1] - h) * 0.4);
      q.lineTo(x + 2, h - (h - r[1]) * 0.25 - 1);
      q.lineTo(x - 2, h - (h - l[1]) * 0.25 - 2);
      q.lineTo(x + (l[0] - x) * 0.4, h + (l[1] - h) * 0.4);
      const n = new THREE.Mesh(
        new THREE.ShapeGeometry(q),
        new THREE.MeshBasicMaterial({
          color: 0xe8dff2,
          fog: false,
        }),
      );
      n.position.z = z + 0.1;
      sky.add(n);
    });
}

export { buildBackdrop };
