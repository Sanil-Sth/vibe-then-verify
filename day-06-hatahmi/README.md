# Hatahmi – The Assassin's Island

A small browser action game. You play a hooded assassin fighting the king's knights across floating islands inspired by Kathmandu Durbar Square.

**Live demo:** https://hatahmi.vercel.app

<img src="demo.webp" alt="Hatahmi Gameplay Demo" width="100%">

## About the project

Enter a name, explore five islands, fight knights, collect permanent buffs and face the Crimson Executioner in the arena on the north island. When you fall, a new run begins and your buffs stay with you.

## Features

- Running, variable-height jumping and dashing (you take no damage while dashing)
- Dagger slashes: two hits, then a short cooldown
- Knights that notice you, wait their turn and telegraph their attacks
- A boss with a melee swing, magic bolt, spin attack and knight summons
- Extra knights that keep arriving on the main island
- Buff crystals (+10% health or +10% melee resistance) saved between visits
- Health potions that knights sometimes drop
- Rebindable keys and a settings menu
- Pixelated 3D look, with every model built in code

## Technology

HTML, CSS, JavaScript (ES modules), Three.js r128 from a CDN, `localStorage`, and the MedievalSharp font from Google Fonts. No build step.

## Project structure

| Path | What is in it |
|---|---|
| `src/main.js` | Start-up order and the game loop |
| `src/config.js` | Tuning numbers, island layout, colours |
| `src/state.js` | Values shared between systems |
| `src/engine/` | Scene, shape helpers, camera, effects |
| `src/world/` | Terrain, buildings, islands, arena, collision |
| `src/player/` | Model, movement, combat, animation, health |
| `src/enemies/` | Knights, spawner, boss, projectiles, dummies |
| `src/items/` | Buff crystals and potions |
| `src/input/`, `src/ui/` | Controls, HUD and menus |
| `src/core/respawn.js` | Resetting after death or restart |

## Running locally

ES modules do not load from a double-clicked file, so start a local server in this folder:

```bash
python -m http.server 8000
```

Then open http://localhost:8000. An internet connection is needed for Three.js.

## Controls

| Action | Keys |
|---|---|
| Move | `W` `A` `S` `D` or arrow keys |
| Jump | `Space` |
| Dash | `Shift` |
| Slash | Left click or `F` |
| Drink potion | `R` |
| Menu | `Esc` or the gear button |

A keyboard is needed. There are no touch controls yet.

## Status

Day 06 version, still in development. The story is incomplete.
