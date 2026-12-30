// Invisible boxes and island edges: what you can stand on or bump into.
// hasLineOfSight() stops knights seeing or hitting through walls.

import { CONFIG, ISLANDS } from '../config.js';
import { addPart, boxGeo } from '../engine/shapes.js';
import { scene } from '../engine/scene.js';

const occluders = [];

const colliders = [];

const addCollider = (x, z, w, d, y) =>
  colliders.push({
    x,
    z,
    w,
    d,
    y,
  });

// Height of the ground at (x, z) that can be reached from height y.
// A very negative result means there is nothing to stand on.
function floorAt(x, z, y) {
  let h = -1e9;
  const lim = y + CONFIG.step + 0.001;
  for (const i of ISLANDS)
    if (lim >= 0 && Math.hypot(x - i.x, z - i.z) < i.e(Math.atan2(x - i.x, z - i.z)))
      h = Math.max(h, 0);
  for (const b of colliders)
    if (Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2 && b.y <= lim)
      h = Math.max(h, b.y);
  return h;
}

// Draws a box and also registers it as something you collide with.
function addSolid(x, z, w, d, top, c, bot = 0) {
  const m = addPart(boxGeo(w, top - bot, d), c, scene, x, (top + bot) / 2, z);
  colliders.push({
    x,
    z,
    w,
    d,
    y: top,
  });
  return m;
}

// Walks outwards from an island centre to find how far away its edge is.
function edgeAt(I, ax, pos, dir) {
  let t = 1;
  for (; t < 300; t += 0.5) {
    const x = ax ? I.x + dir * t : pos,
      z = ax ? pos : I.z + dir * t;
    if (Math.hypot(x - I.x, z - I.z) >= I.e(Math.atan2(x - I.x, z - I.z))) break;
  }
  return t;
}

function hasLineOfSight(ax, az, bx, bz) {
  for (let i = 1; i < 8; i++) {
    const x = ax + ((bx - ax) * i) / 8,
      z = az + ((bz - az) * i) / 8;
    for (const b of colliders)
      if (b.y > 1.6 && Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2) return false;
  }
  return true;
}
// soft round glow and rune circle textures, drawn once

export { occluders, colliders, addCollider, floorAt, addSolid, edgeAt, hasLineOfSight };
