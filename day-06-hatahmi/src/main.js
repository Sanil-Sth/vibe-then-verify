// Entry point: builds the world, then runs the game loop.

import { initScene, renderer, scene, camera } from './engine/scene.js';
import { buildIslandTerrain, buildBridges } from './world/terrain.js';
import { buildHero, hero } from './player/model.js';
import { buildScarf, scarfPoints } from './player/scarf.js';
import { buildDummies, updateDummies } from './enemies/dummies.js';
import { buildMainAndEastIslands, buildMainHalls } from './world/islands.js';
import { scatterNature, updateScenery } from './world/nature.js';
import { buildArena } from './world/arena.js';
import { buildBackdrop } from './world/backdrop.js';
import { initGameKeys, trackMouseMovement, initActionKeys } from './input/input.js';
import { initPointerControls } from './input/pointer.js';
import { loadProgress } from './save.js';
import { createPickups, updatePickups } from './items/pickups.js';
import { initNameScreen, initSettingsMenu } from './ui/menu.js';
import { loadBindings, keys } from './input/bindings.js';
import { drawInitialHud } from './ui/hud.js';
import { placeKnights, updateKnights } from './enemies/knight.js';
import { initBossBar } from './ui/bossBar.js';
import { buildSparkPool } from './engine/particles.js';
import { spawnBoss, updateBoss } from './enemies/boss.js';
import { health, state, playerPosition } from './state.js';
import { updateMainSpawns } from './enemies/spawner.js';
import { updateCooldownBar } from './player/combat.js';
import { updatePotionDrops } from './items/potions.js';
import { respawn } from './core/respawn.js';
import { updatePlayerMovement } from './player/movement.js';
import { animatePlayer } from './player/animation.js';
import { updateEffects } from './engine/effects.js';
import { updateCamera } from './engine/camera.js';
import { createSword } from './items/sword.js';
import { initPhoneScreen } from './ui/screen.js';
import { initReadability, updateReadability } from './ui/readability.js';

// Start-up. The order matters: the scenery and knights share one seeded random
// generator, and keyboard listeners must be registered in this order.
initScene();
buildIslandTerrain();
buildHero();
buildScarf();
buildDummies();
buildBridges();
buildMainAndEastIslands();
scatterNature();
buildMainHalls();
buildArena();
buildBackdrop();
initGameKeys();
initPointerControls();
loadProgress();
trackMouseMovement();
createPickups();
createSword();
initNameScreen();
loadBindings();
initSettingsMenu();
initActionKeys();
drawInitialHud();
placeKnights();
initBossBar();
buildSparkPool();
spawnBoss();

function updateGame(dt) {
  health.inv -= dt;
  health.potCd -= dt;
  updatePickups(dt);
  updateKnights(dt);
  updateBoss(dt);
  updateMainSpawns(dt);
  updateCooldownBar();
  updatePotionDrops(dt);
  if (health.dead > 0) {
    for (const k in keys) keys[k] = 0;
    state.attackQueued = false;
    state.jumpBuffer = 0;
    state.dashBuffer = 0;
    health.dead -= dt;
    if (health.dead <= 0) respawn();
  }
  hero.visible = health.dead > 0 || health.inv <= 0 || Math.floor(health.inv * 20) % 2 == 0;
}

scarfPoints.forEach((p) => p.copy(playerPosition).setY(1));
initPhoneScreen();
initReadability();
let lastFrameTime = performance.now();
(function loop(now) {
  const dt = Math.max(0, Math.min(0.033, ((now || lastFrameTime) - lastFrameTime) / 1000));
  lastFrameTime = now || lastFrameTime;
  if (!state.held) {
    if (state.hitStop > 0) state.hitStop -= dt;
    else {
      if (state.started && !state.isPaused) {
        updateGame(dt);
        updatePlayerMovement(dt);
      }
      animatePlayer(dt);
      updateDummies(dt);
      updateEffects(dt);
      updateScenery(dt);
      updateCamera(dt);
    }
    updateReadability();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
})();
