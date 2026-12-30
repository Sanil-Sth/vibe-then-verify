// Glow and rune textures drawn in code, and the materials that use them.

const softTex = canvasTex(64, (x, n) => {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, n, n);
});

const runeTex = canvasTex(512, (x, n) => {
  x.translate(256, 256);
  x.strokeStyle = '#fff';
  x.lineCap = 'round';
  for (const [r, w] of [
    [250, 6],
    [214, 3],
    [140, 4],
    [124, 2],
  ]) {
    x.lineWidth = w;
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.stroke();
  }
  x.lineWidth = 5;
  for (let i = 0; i < 20; i++) {
    x.save();
    x.rotate((i * Math.PI) / 10);
    x.translate(0, -232);
    x.beginPath();
    x.moveTo(0, -11);
    x.lineTo(0, 11);
    x.moveTo(0, -4 - (i % 3) * 3);
    x.lineTo(i % 2 ? 9 : -9, 3);
    if (i % 4 < 2) {
      x.moveTo(-8, 9);
      x.lineTo(8, (i % 5) - 2);
    }
    x.stroke();
    x.restore();
  }
  x.lineWidth = 2.5;
  x.beginPath();
  for (let i = 0; i <= 7; i++) {
    const a = (i * 3 * Math.PI * 2) / 7;
    x[i ? 'lineTo' : 'moveTo'](Math.sin(a) * 124, -Math.cos(a) * 124);
  }
  x.stroke();
});

const additiveMaterial = (c, o, map) =>
  new THREE.MeshBasicMaterial({
    color: c,
    map: map || null,
    transparent: true,
    opacity: o,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

const glowSprite = (c, size, o = 1) => {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softTex,
      color: c,
      transparent: true,
      opacity: o,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  s.scale.set(size, size, 1);
  return s;
};

// soft round glow and rune circle textures, drawn once
function canvasTex(n, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  draw(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.LinearFilter;
  return t;
}

export { runeTex, additiveMaterial, glowSprite };
