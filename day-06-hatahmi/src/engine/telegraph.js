// Attack warnings: a fill that grows until it covers the whole danger area, and a
// bright edge showing where that area ends. Both are hidden until switched on.

function addFill(parent, geo) {
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color: 0xff7a1a,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  m.position.z = 0.01;
  m.visible = false;
  parent.add(m);
  return m;
}

function addEdge(parent, r, from, len, w) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(r - w, r, 32, 1, from, len),
    new THREE.MeshBasicMaterial({
      color: 0xffd27a,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  m.position.z = 0.02;
  m.visible = false;
  parent.add(m);
  return m;
}

export { addFill, addEdge };
