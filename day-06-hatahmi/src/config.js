// Tuning numbers, island layout and palette. Change game feel here.

// Player movement and rendering. Units are world units and seconds.
const CONFIG = {
  speed: 6, // run speed
  accel: 14, // how quickly she reaches run speed
  turn: 16, // how quickly she turns
  jump: 9, // take-off speed
  grav: 26, // gravity (1.5x while falling)
  dash: 19, // dash speed
  dashTime: 0.16, // how long a dash lasts
  dashCd: 0.5, // dash cooldown
  slash: 0.28, // length of one slash
  pixel: 3, // render at 1/3 size for the pixel look
  outline: 0.035, // thickness of the black outline
  step: 0.5, // tallest ledge you can walk up
  rad: 0.3, // player collision radius
};

// Each island edge is a wobbly circle: radius as a function of angle.
// k scales the island, ph rotates the wobble so no two look alike.
const islandOutline = (k, ph) => (a) =>
  (10 + Math.sin(a * 3 + ph) * 1.1 + Math.sin(a * 5 + 2 + ph) * 0.7) * k;

const ISLANDS = [
  {
    x: 0,
    z: 0,
    e: islandOutline(5, 0),
  },
  {
    x: 125,
    z: 20,
    e: islandOutline(3, 1.3),
  },
  {
    x: 30,
    z: -125,
    e: islandOutline(3, 2.6),
  },
  {
    x: -125,
    z: 20,
    e: islandOutline(2.6, 4),
  },
  {
    x: 0,
    z: 120,
    e: islandOutline(4.5, 5.2),
  },
];

// isl[2] = White Monument (stupa) island, isl[4] = Evil Island: the two have swapped places.
// Stupa-island content is written around its old spot (0,120) and shifted by MX,MZ.
const STUPA_OFFSET_X = ISLANDS[2].x;

const STUPA_OFFSET_Z = ISLANDS[2].z - 120;

// Scenery colours.
const STONE = 0x7d6b72;

const BRICK_RED = 0x8a2830;

const TIMBER = 0x2a1c1f;

const ROOF_TILE = 0x45303a;

const GOLD = 0xd9a93a;

const FRIEZE_RED = 0xc4223a;

const [MAIN_ISLAND, EAST_ISLAND, SOUTH_ISLAND, WEST_ISLAND, NORTH_ISLAND] = ISLANDS;

// Knights, main island spawning, boss arena and boss.
const GAME_CONFIG = {
  pool: 20,
  camZoom: 2.1,
  knight: {
    hp: 55,
    aggro: 16,
    speed: 3.4,
    wind: 0.9,
    strike: 0.2,
    recover: 0.4,
    cooldown: 0.25,
    dmg: 12,
    reach: 2.6,
    hit: 14,
    potionDrop: 0.1,
  },
  main: {
    interval: 8,
    max: 8,
    minDist: 14,
    maxDist: 34,
    hpMul: 1,
    leaveDespawn: 6,
  },
  arena: {
    cx: ISLANDS[4].x,
    cz: ISLANDS[4].z,
    r: 30,
    engage: 20,
  },
  boss: {
    name: 'Crimson Executioner',
    hp: 500,
    scale: 2.3,
    speed: 2.6,
    windup: 0.5,
    attackGap: 1.1,
    melee: {
      active: 0.12,
      recover: 0.6,
      cooldown: 1.2,
      reach: 5.6,
      arc: 1.2,
      dmg: 12,
    },
    magic: {
      recover: 0.6,
      cooldown: 6,
      speed: 14,
      dmg: 15,
      radius: 0.9,
      life: 3.2,
      minDist: 7,
      lock: 0.6,
    },
    summon: {
      first: 17,
      interval: 17,
      count: 3,
      delay: 1.5,
      ring: 9,
    },
    // absorb: survivors of the last group glow (still killable), dissolve, then heal the boss
    absorb: {
      glow: 0.9,
      stream: 0.9,
      maxHeal: 55,
    },
    spin: {
      first: 15,
      interval: 30,
      radius: 10,
      wind: 0.6,
      duration: 2,
      recover: 1.2,
      dmg: 28,
      turn: 13,
      arc: 0.7,
      drift: 0.8,
    },
  },
};

const DEFAULT_BINDINGS = {
  up: 'KeyW',
  down: 'KeyS',
  left: 'KeyA',
  right: 'KeyD',
  jump: 'Space',
  dash: 'ShiftLeft',
  attack: 'KeyF',
  potion: 'KeyR',
};

const ARROW_KEYS = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
};

const KNIGHT_STATS = GAME_CONFIG.knight;

const BOSS_STATS = GAME_CONFIG.boss;

const ARENA = GAME_CONFIG.arena;

export {
  CONFIG,
  ISLANDS,
  STUPA_OFFSET_X,
  STUPA_OFFSET_Z,
  STONE,
  BRICK_RED,
  TIMBER,
  ROOF_TILE,
  GOLD,
  FRIEZE_RED,
  MAIN_ISLAND,
  EAST_ISLAND,
  SOUTH_ISLAND,
  WEST_ISLAND,
  NORTH_ISLAND,
  GAME_CONFIG,
  DEFAULT_BINDINGS,
  ARROW_KEYS,
  KNIGHT_STATS,
  BOSS_STATS,
  ARENA,
};
