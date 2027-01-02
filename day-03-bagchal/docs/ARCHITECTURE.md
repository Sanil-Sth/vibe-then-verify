# Architecture: Bagchal

*A map of the folders, and how data moves. For how the rules and the AI work, see `HOW_IT_WORKS.md`.*

## Folder map

```
day-01-bagchal/
├── package.json            one script: "test": "node --test"
├── project.json            metadata for the repo's progress table
├── .env.example            says the project needs no secrets
├── src/                    the site itself: serve this folder
│   ├── index.html          loads the CSS, sets the theme early, starts js/main.js
│   ├── css/                tokens.css (colours, sizes), base.css, layout.css, board.css, screens.css
│   ├── img/                optimised pictures made by tools/optimize_assets.py
│   └── js/
│       ├── main.js         addresses -> screens
│       ├── engine/         board.js, rules.js        the rules, no browser code
│       ├── ai/             raju.js, baje.js, evaluate.js
│       ├── game/           session.js, scoring.js, commentary.js
│       ├── storage/        storage.js
│       ├── i18n/           i18n.js, en.js, ne.js
│       └── ui/             board-view.js, router.js, theme.js, dom.js, icons.js,
│                           chrome.js, describe.js, speech.js, sound.js, screens/
├── tests/                  one test file per module, run by Node
├── tools/                  optimize_assets.py (dev only, needs Pillow)
├── prompts/                PRD, TRD, prompts used, reflection
└── docs/                   HOW_IT_WORKS, ARCHITECTURE, ASSETS, EXPLAIN_BACK, screenshot
```

## Module responsibilities

| Module | Responsibility | Knows about the page? |
|---|---|---|
| `engine/board.js` | Which points connect, which jumps exist | No |
| `engine/rules.js` | State, legal moves, applying a move, win and draw checks | No |
| `ai/*` | Choose a move for a given state | No |
| `game/session.js` | One game in progress: state, history for Undo, the computer's turns | No (uses timers only) |
| `game/scoring.js` | Points, and the history record for a finished game | No |
| `game/commentary.js` | When characters speak, and which line | No |
| `storage/storage.js` | Load and save, checking everything it reads | No (works on any storage-like object) |
| `i18n/*` | Text in both languages and `t()` | Only the `lang` attribute and a `langchange` event |
| `ui/board-view.js` | Draws the board and pieces, animates moves, handles keyboard on the board | Yes |
| `ui/screens/*` | One file per screen | Yes |
| `ui/router.js`, `main.js` | Show the right screen for the address | Yes |

Everything marked "No" is covered by tests that run in Node.

## Data flow

```
 tap / key press
       |
 screens/game.js          decides what the tap means
       |
 session.play(move)       checks the move is in legalMoves(state)
       |
 rules.applyMove          returns a new state (the old one goes into history)
       |
 session -> onChange      screens/game.js update():
                             redraws board, cards, turn bar, move list
                             saves the game if it just ended
                             plays the sound, runs the animation, lets a character speak
       |
 computer's turn?         after 500 ms (Raju) or 900 ms (Baje):
                          ai chooseMove(state) -> session.play(move) -> same path again
```

Saved data goes the other way: `storage.js` is read when a screen opens (username, settings, history) and written when something changes (a setting, a finished game).

## Opponents

Five levels, set in `src/js/ai/opponent.js`: Raju (casual), Rachel, Madan (depth 2, fewer slips), Ganesh (depth 3), Baje (depth 4).
Portraits are 512×512 transparent WebP files in `src/img/`.
New Nepali strings need native-speaker review.

Run: `python3 -m http.server -d src 8000`, then open http://localhost:8000
