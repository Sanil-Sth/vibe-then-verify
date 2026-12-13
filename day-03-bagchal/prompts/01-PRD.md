# PRD: Bagchal

*Written before the first line of code, in the planning session (2026-12-10). It follows section 4 of `BAGCHAL_SPEC.md`. Where the build changed something, the change is listed in the TRD under "Changes from the spec during the build".*

## Problem

Bagchal (बाघचाल) is a classic Nepali board game: four tigers hunt twenty goats on a 5×5 board. There is no polished, free, easy way to play it in a browser or on a phone, against a computer opponent, with Nepali language support.

## Users

- Nepali players of any age who know the game and want a quick game on a phone.
- People who have never played and need the rules shown gently.
- Two people sharing one device.

## Core features (must have)

1. A playable Bagchal that follows the rules in the spec: placement phase, movement phase, tiger jump captures, both win conditions, and a draw by repetition.
2. Play as Tigers or Goats against **Raju** (easy) or **Baje** (hard), or **Pass & Play** with another person on the same device.
3. Tap a piece, see where it can go, tap a destination. An invalid tap gives a small shake, not an error pop-up.
4. **Undo** and **Hint** buttons. Using either makes the game "assisted", which earns 0 points.
5. A username chosen on first launch (1 to 11 characters: letters, digits, underscore). The app has no screen to change it.
6. Points for winning against the computer, and a game history that stays on the device.
7. English and Nepali, switchable at any time and remembered.
8. Dark and light themes, switchable and remembered.
9. A layout that works on a desktop (1280 px) and a phone (360 px).
10. A short "How to play" screen.

### Nice to have (the spec said to cut these first)

Soft wooden sounds with a mute switch. Piece slide and capture animations. Speech-bubble lines for Raju and Baje. All three were built.

## Out of scope

- Accounts, a server, cloud sync, leaderboards, online multiplayer.
- Changing the username, or several profiles.
- More than two computer opponents.
- Timers, ratings, chat, puzzles, lessons.
- A long or animated tutorial.
- A phone-app wrapper, or offline install (PWA).
- Analytics or tracking. Nothing is sent anywhere.

## Done when

- A full game against Raju can be played to a win or a loss as either side.
- `npm test` passes.
- Baje beats Raju in at least 90 of 100 seeded games, as each side.
- Using Undo or Hint shows 0 points on the result screen and "Assisted" in the history.
- Reloading keeps the username, history, theme and language.
- The username cannot be edited from the UI.
- Switching language changes every visible string, without a reload and without breaking the layout.
- It works at 360 px and at 1280 px wide.
- `python scripts/check_structure.py` passes (the project is still `in-progress`, so only the basic checks apply).

## Time budget

Size: **deep** (about 7 to 8 hours). The reason: a rules engine with tests, two AI opponents, a full responsive interface, history, two languages, two themes, and the documentation this repo asks for.
