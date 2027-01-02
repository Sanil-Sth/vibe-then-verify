// Buildings never move the camera. The one hiding the player stays solid,
// with a round dithered window cut around her by a small shader patch.

import { occluders } from '../world/collision.js';
import { renderer, camera } from './scene.js';
import { playerPosition } from '../state.js';

const holeV = new THREE.Vector3();

const bufV = new THREE.Vector2();

function holed(m, u) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHole = u.hole;
    sh.uniforms.uDepth = u.depth;
    sh.fragmentShader =
      'uniform vec3 uHole;uniform float uDepth;\n' +
      sh.fragmentShader.replace(
        'void main() {',
        'void main() {\nif(uHole.z>0.5&&gl_FragCoord.z<uDepth){float d=distance(gl_FragCoord.xy,uHole.xy)/uHole.z;if(d<0.85||(d<1.0&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.0)<1.0))discard;}',
      );
  };
}

// o.a fades the window in and out. Materials are cloned the first time a building is cut.
function fadeTemples() {
  renderer.getDrawingBufferSize(bufV);
  camera.updateMatrixWorld();
  const P = playerPosition;
  for (const o of occluders) {
    if (!o.meshes) continue;
    let hide = false;
    for (let t = 0; t <= 1 && !hide; t += 0.025) {
      const x = P.x + (camera.position.x - P.x) * t,
        y = P.y + 1 + (camera.position.y - P.y - 1) * t,
        z = P.z + (camera.position.z - P.z) * t;
      hide = y < o.y && Math.abs(x - o.x) < o.w / 2 + 1 && Math.abs(z - o.z) < o.d / 2 + 1;
    }
    o.a = (o.a || 0) + ((hide ? 1 : 0) - (o.a || 0)) * 0.2;
    if (o.a < 0.01) {
      o.a = 0;
      if (o.u) o.u.hole.value.z = 0;
      continue;
    }
    if (!o.u) {
      o.u = { hole: { value: new THREE.Vector3() }, depth: { value: 0 } };
      for (const m of o.meshes)
        m.traverse((q) => {
          if (q.isMesh) {
            q.material = q.material.clone();
            holed(q.material, o.u);
          }
        });
    }
    holeV.set(P.x, P.y + 1, P.z).project(camera);
    o.u.hole.value.set(
      ((holeV.x + 1) / 2) * bufV.x,
      ((holeV.y + 1) / 2) * bufV.y,
      bufV.y * 0.26 * o.a,
    );
    // only cut what is in front of her
    holeV
      .set(P.x, P.y + 1, P.z)
      .lerp(camera.position, 0.03)
      .project(camera);
    o.u.depth.value = (holeV.z + 1) / 2;
  }
}

export { fadeTemples };
