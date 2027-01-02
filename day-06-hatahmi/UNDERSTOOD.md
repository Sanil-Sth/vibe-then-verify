# Understood: Hatahmi

## 1. What the app does

A 3D action game in the browser. You control an assassin, explore floating islands, fight knights and a boss, and collect buffs that survive death.

## 2. How it works

`main.js` builds the world once, then repeats a loop for every frame:

input → pickups, knights and boss → player movement, attack and collision → animation and camera → draw the picture

Keyboard, mouse and touch events do not move anything directly. They record what you pressed, and the next frame acts on it. Menus pause the game part of the loop while the screen keeps drawing.

## 3. Main files

- `main.js`: start-up order and the loop. Start reading here.
- `config.js`: change speeds, damage and cooldowns here.
- `state.js`: player position, health and timers used by many files.
- `player/movement.js`: running, jumping, dashing, walls.
- `player/combat.js`: the slash and what it hits.
- `input/pointer.js`: mouse and touch controls.
- `enemies/knight.js`: knight behaviour.
- `items/sword.js`: the golden sword and its damage bonus.
- `engine/occlusion.js`: the see-through window in buildings.
- `ui/screen.js`: phone fullscreen, landscape and the rotate screen.
- `ui/readability.js`: outlines, player ring, boss size and button states in the arena.
- `engine/telegraph.js`: the shapes that warn of an attack.
- `enemies/boss.js`: boss decisions and damage.
- `enemies/bossSummon.js`: summoning and healing.
- `enemies/bossAnimation.js`: how the boss moves and glows.
- `world/collision.js`: what is solid and where the ground is.

## 4. Key concepts

- **Game loop:** `requestAnimationFrame` calls the update about 60 times a second.
- **Delta time (`dt`):** speeds are multiplied by the frame's duration, so movement does not depend on frame rate.
- **State machines:** a knight is always in one state: spawn, idle, chase, wind, strike, recover, hurt or dead. The boss works the same way.
- **Collision:** walls are invisible boxes; island edges are a radius that varies with angle.
- **Steering:** a blocked knight tries other angles until it finds a clear path.
- **Pointer events:** one set of events handles mouse and fingers; each finger has its own ID.
- **Particle pool:** 260 sparks are made once and reused.
- **Line of sight:** points between knight and player are checked against walls.
- **Input buffering:** an early jump or dash press is remembered for 0.12 seconds.
- **Object pooling:** dead spawned knights are reused.
- **Seeded random:** the map comes out the same every time, as long as things are built in the same order.
- **ES modules:** each file imports what it needs. Imports are read-only, which is why changing values live in `state`.

## 5. Weak points and limitations

- Build order in `main.js` matters. Reordering it can change the scenery or break start-up.
- `state.js` is shared by many files, so a wrong change there is hard to trace.
- Short variable names (`k`, `b`, `st`, `cd`) remain inside many functions.
- `knight.js`, `buildings.js` and `bossModel.js` are still long.
- Temporary effects are removed from the scene but their memory is not freed, which may slow long sessions.
- Pressing `T` damages the player (a leftover debug key).
- `evil()` and `castle()` in `buildings.js` are not used yet.
- The mouse position is calculated during a slash but not used: attacks go where the player faces.
- Story is incomplete and there is no sound.
- Touch controls have only been tried with simulated touches, not on a real phone.
- The on-screen hint and menu text are written for keyboards.
- The sharper boss arena draws many more pixels, which may be slow on older phones.
- The boss looks 25% larger than its hit ranges, which are unchanged.
- There are no automated tests in the project.
