# Bagchal

> Day 3 of [Vibe, Then Verify](../README.md)

Bagchal is the traditional Nepali tigers-and-goats board game, playable in the browser against a computer opponent or a friend on the same device, in English or Nepali.

![Screenshot](docs/screenshot.png)

**Live demo:** n/a, not hosted yet (see `live_url` in `project.json`). It runs locally; see below.

## What it does

- Full Bagchal rules: 4 tigers, 20 goats, a placement phase and a movement phase, jump captures, and three ways a game can end (5 goats captured, tigers blocked, or a draw by repeating the same position 3 times).
- Play as tigers or goats against **Raju** (easy, mostly random) or **Baje** (harder, looks a few moves ahead), or play **Pass & Play** with a friend on one screen.
- **Undo**, **Hint** and **Resign**. Hints are given by Baje's search. A game that used a hint scores 0 points.
- Points and history are saved on your device only (browser storage). There is no account and no server.
- English and Nepali, dark and light theme, sound on or off, and keyboard control of the board.
- Raju and Baje talk in speech bubbles while you play.

The game rules live in their own module (`src/js/engine/`) with no screen code in it, so they can be tested on their own.

## Run it

From a fresh clone:

```bash
# play it (any static file server works; nothing to install)
cd src
python -m http.server 8000
# then open http://localhost:8000

# run the tests (built and tested with Node 22)
cd ..
npm test
```

There is nothing to build and no `npm install` step, because the game has no dependencies.
The Python script in `tools/` is only used to resize the artwork and is not needed to run the game.

## Tech stack

Plain HTML, CSS and JavaScript (ES modules), an SVG board, the Web Audio API for sounds, and Node's built-in test runner (`node --test`). No framework, no bundler, no runtime dependencies. Google Fonts is the only outside request (the Mukta font, used for both English and Nepali text).


## Read more

- [PRD](prompts/01-PRD.md) · [TRD](prompts/02-TRD.md) · [Prompts used](prompts/03-PROMPTS.md) · [Reflection](prompts/04-REFLECTION.md) 
- [How it works](docs/HOW_IT_WORKS.md)
- [Explain-back test](docs/EXPLAIN_BACK.md)

## Known limitations

- The Nepali text and the extra speech lines are my drafts and need a native speaker to review them.
- Tested in Chromium only. Not tried on a real phone, Safari or Firefox.
- Sounds were checked by measuring the generated audio, not by listening.
- The scoring numbers, the AI settings and the "strong move" threshold in the commentary are first guesses and not tuned.
- Data stays in one browser. Clearing site data clears your history, and there is no export.
- Baje is a fixed-depth search, so he can be beaten. He is not a perfect player.
- The screenshot above was taken by an automated browser; replace it with your own if you like.

Details and the reasons behind each choice are in the [TRD](prompts/02-TRD.md) and [How it works](docs/HOW_IT_WORKS.md).

## Next steps

- Welcome and Home show one fixed opening position (4 tigers in the corners, a goat in the centre). Later: a short hand-picked list of 4 or 5 real positions, chosen at random on each visit, with a test that every saved position is legal.
