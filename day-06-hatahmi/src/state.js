// Values that several systems read AND change. ES module imports are read-only,
// so anything reassigned from another file has to live on this one object.

import { DEFAULT_BINDINGS } from './config.js';

const playerPosition = new THREE.Vector3(0, 0, 3);

const playerVelocity = new THREE.Vector3();

const health = {
  max: 100,
  hp: 100,
  pots: 0,
  heal: 40,
  inv: 0,
  potCd: 0,
  dead: 0,
};

const state = {
  playerYaw: Math.PI,
  verticalSpeed: 0,
  onGround: true,
  dashTimer: 0,
  dashCooldown: 0,
  afterimageTimer: 0,
  slashTimer: 0,
  attackQueued: false,
  swingSide: 1,
  squash: 0,
  runPhase: 0,
  elapsedTime: 0,
  hitStop: 0,
  screenShake: 0,
  jumpBuffer: 0,
  dashBuffer: 0,
  started: false,
  seen: false,
  progress: {
    name: '',
    hpB: 0,
    resB: 0,
    got: [],
    sword: false,
  },
  arenaView: false, // true inside the boss arena (set by ui/readability.js)
  held: false, // true while a phone is upright: the game is frozen
  isPaused: false,
  bindings: Object.assign({}, DEFAULT_BINDINGS),
  mainSpawnTimer: 0,
  awayTimer: 0,
  comboCount: 0,
  comboTimer: 0,
  slashLockTimer: 0,
};

export { playerPosition, playerVelocity, health, state };
