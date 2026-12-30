// One shared pool of sparks, and the ribbon trails behind weapons and bolts.

import { glowSprite } from './textures.js';
import { scene } from './scene.js';

// spark particles: one small pool shared by every effect
const sparks = [];

let nextSpark = 0;

function buildSparkPool() {
  for (let i = 0; i < 260; i++) {
    const s = glowSprite(0xff3050, 0.3);
    s.visible = false;
    scene.add(s);
    sparks.push({
      s,
      t: 0,
      life: 1,
      vx: 0,
      vy: 0,
      vz: 0,
      g: 0,
      size: 0.3,
      to: null,
    });
  }
}

function spark(x, y, z, vx, vy, vz, life, size, c, g = 0, to = null) {
  const p = sparks[(nextSpark = (nextSpark + 1) % sparks.length)];
  p.s.position.set(x, y, z);
  p.s.material.color.setHex(c);
  p.s.visible = true;
  Object.assign(p, {
    vx,
    vy,
    vz,
    life,
    t: life,
    size,
    g,
    to,
  });
}

function sparkTick(dt) {
  for (const p of sparks) {
    if (!p.s.visible) continue;
    p.t -= dt;
    if (p.t <= 0) {
      p.s.visible = false;
      continue;
    }
    const q = p.s.position,
      k = p.t / p.life;
    if (p.to) {
      const f = Math.min(1, dt / Math.max(dt, p.t));
      q.x += (p.to.x - q.x) * f + p.vx * dt * k;
      q.y += (p.to.y - q.y) * f + p.vy * dt * k;
      q.z += (p.to.z - q.z) * f + p.vz * dt * k;
    } else {
      p.vy -= p.g * dt;
      q.x += p.vx * dt;
      q.y += p.vy * dt;
      q.z += p.vz * dt;
    }
    const sz = p.size * (p.to ? 1 : 0.4 + 0.6 * k);
    p.s.scale.set(sz, sz, 1);
    p.s.material.opacity = Math.min(1, k * 2);
  }
}
// ribbon that follows two points on the weapon
function mkTrail(c) {
  const n = 14,
    g = new THREE.BufferGeometry(),
    pos = new Float32Array(n * 6),
    col = new Float32Array(n * 6),
    ix = [];
  for (let i = 0; i < n - 1; i++) {
    const a = i * 2;
    ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(ix);
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  return {
    m,
    g,
    n,
    pos,
    col,
    c: new THREE.Color(c),
    h: [],
  };
}

function trailTick(tr, on, a, b) {
  if (on) tr.h.unshift([a.clone(), b.clone()]);
  else tr.h.pop();
  if (tr.h.length > tr.n) tr.h.pop();
  tr.m.visible = tr.h.length > 1;
  if (!tr.m.visible) return;
  for (let i = 0; i < tr.n; i++) {
    const j = Math.min(i, tr.h.length - 1),
      [p, q] = tr.h[j],
      f = Math.pow(1 - j / tr.h.length, 1.6);
    tr.pos.set([p.x, p.y, p.z, q.x, q.y, q.z], i * 6);
    tr.col.set(
      [tr.c.r * f, tr.c.g * f, tr.c.b * f, tr.c.r * f * 0.45, tr.c.g * f * 0.45, tr.c.b * f * 0.45],
      i * 6,
    );
  }
  tr.g.attributes.position.needsUpdate = tr.g.attributes.color.needsUpdate = true;
}

export { sparks, buildSparkPool, spark, sparkTick, mkTrail, trailTick };
