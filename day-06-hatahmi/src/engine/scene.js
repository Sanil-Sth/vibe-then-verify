// Renderer, scene, camera and lights. The canvas renders at 1/CONFIG.pixel size
// and is scaled up by CSS, which gives the pixelated look.

import { CONFIG } from '../config.js';

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('c'),
});

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);

const sun = new THREE.DirectionalLight(0xffe2b8, 0.65);

function initScene() {
  scene.background = new THREE.Color(0x7b6aa0);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5a8a, 0.85));
  sun.position.set(-6, 14, 6);
  scene.add(sun);
  addEventListener('resize', resizeRenderer);
  resizeRenderer();
}

function resizeRenderer() {
  renderer.setSize((innerWidth / CONFIG.pixel) | 0, (innerHeight / CONFIG.pixel) | 0, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}

export { renderer, scene, camera, initScene, resizeRenderer };
