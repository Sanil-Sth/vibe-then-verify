// Helpers that build every model from simple shapes. addPart() also adds a
// slightly larger back-face copy, which draws the black outline.

import { CONFIG } from '../config.js';

const lambert = (c) =>
  new THREE.MeshLambertMaterial({
    color: c,
    flatShading: true,
  });

const outlineMaterial = new THREE.MeshBasicMaterial({
  color: 0x140a12,
  side: THREE.BackSide,
});

const boxGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d);

const cylinderGeo = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n);

const sphereGeo = (r, n = 7) => new THREE.SphereGeometry(r, n, 5);

const addJoint = (p, x, y, z) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
};

function addPart(geo, c, parent, x, y, z, line = true) {
  const m = new THREE.Mesh(geo, lambert(c));
  m.position.set(x, y, z);
  parent.add(m);
  if (line) {
    geo.computeBoundingBox();
    const s = geo.boundingBox.getSize(new THREE.Vector3()),
      o = new THREE.Mesh(geo, outlineMaterial);
    o.scale.set(
      1 + (2 * CONFIG.outline) / (s.x || 1),
      1 + (2 * CONFIG.outline) / (s.y || 1),
      1 + (2 * CONFIG.outline) / (s.z || 1),
    );
    m.add(o);
  }
  return m;
}

function limb(p, x, y, c1, c2, len, r) {
  const a = addJoint(p, x, y, 0);
  addPart(cylinderGeo(r, r * 0.8, len), c1, a, 0, -len / 2, 0);
  const b = addJoint(a, 0, -len, 0);
  addPart(cylinderGeo(r * 0.85, r * 0.75, len), c2, b, 0, -len / 2, 0);
  return [a, b];
}

export { lambert, outlineMaterial, boxGeo, cylinderGeo, sphereGeo, addJoint, addPart, limb };
