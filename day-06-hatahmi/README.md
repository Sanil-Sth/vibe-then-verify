# Day 06: Hatahmi

A small browser action roguelike on floating islands inspired by Kathmandu Durbar Square. You play **Hatahmi**, a hooded assassin, in a pixelated low-poly 3D world built with Three.js. It is a single `index.html` with no build step.

## Run it

Open `index.html` in a browser. It needs an internet connection, because Three.js (r128) and the MedievalSharp font load from a CDN.

To host it on Vercel like the other days, import the repo and set the **Root Directory** to `day-06-hatahmi`. No build command is needed.

## Controls

Default keys. All of them can be changed in Settings, then Controls.

| Action | Key |
| --- | --- |
| Move | WASD or arrow keys |
| Jump | Space |
| Dash (brief invulnerability) | Shift |
| Slash toward the pointer | Left click or F |
| Health potion | R |
| Settings menu | Esc or the gear button |

`T` deals 20 test damage to yourself. It is temporary and will be removed once enemies exist.

## What is in it

- Five large floating islands joined by stone bridges: the main Darbar Square island with a three-tier Newari pagoda, an east island with a tall tower, a south island with a stupa and prayer flags, a west forest island, and the forbidden ruined shrine island across a broken bridge.
- Carved wooden temple doors, strut brackets under the roofs, gold bells, a red carpet, banners, stone lions and Garuda pillars.
- A Himalayan mountain backdrop and a sunset.
- A circular health ring (100 HP), three potions, invulnerability frames and a death and restart loop.
- Roguelike buffs: 10 pickups across the map give +10% max health or +10% melee resistance. Buffs stack and carry over between runs.
- A name entry screen on first launch, saved in the browser. A settings menu with Resume, Restart (progress lost, buffs kept), Controls (rebindable keys) and About.

## Saved data

Everything is stored in the browser's `localStorage`: the player name, buffs, collected pickups and key bindings. Clear site data to reset.

## Prompts

A summary of the main prompts, in order. Replace this with your own wording if you like.

1. Start from an existing hooded-assassin sandbox (movement, jump, dash, slash) and a character sheet.
2. Turn the floating island into a Kathmandu Newari temple environment, using reference images from GPT.
3. Make the map huge: five islands, one evil, with the temple and islands about 5x bigger and the character the same size.
4. Add detail: temple struts, windows, courtyard, trees, flowers, floating rocks, waterfalls.
5. Lock Hatahmi's face so it never animates.
6. Add a circular health bar, potions on R, death and respawn.
7. Make it roguelike with permanent stackable buffs, a name screen, and F as a second attack key.
8. Add a settings menu with rebindable controls, a restart confirmation and an about page.
9. Restyle the menus and HUD in dark red and gold, and give the temple a carved wooden door.

## Status and verification

- Automated: the script loads and runs in a simulated browser (jsdom with stubbed rendering) without errors. That run exercised movement, dash, slash, damage, potions, the settings menus, key rebinding and restart.
- Manual, still to do: a visual check of each island, performance on a laptop and phone, and confirming all 10 pickups are reachable.
- Not built yet: knights, the heavy knight bosses, traps, the king and the second-run story.

## Built with

Three.js r128, plain JavaScript, and Claude.
