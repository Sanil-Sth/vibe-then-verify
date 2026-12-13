# How Bagchal works

This file explains the whole project in plain language. Everything here describes what the code actually does. Where something is a guess or untested, it says so.

## 1. Overview

Bagchal is a board game from Nepal. Four **tigers** start on the corners of a 5×5 board. The player with the **goats** puts twenty goats on the board, one per turn. Tigers win by capturing 5 goats (jumping over them). Goats win by trapping all four tigers so none can move.

This project is that game in a web page. You can play against **Raju** (a weak computer opponent), **Baje** (a stronger one), or another person on the same screen. It remembers your username, your points and your past games, in English or Nepali, in a dark or light theme.

It is a **static site**: just HTML, CSS and JavaScript files. There is no server and no build step. Everything runs in the browser and everything saved stays on the device.

The most important design decision: **the rules live in one place and know nothing about the screen.**

```
Screens (draw things, react to taps)
        |
        v
Session (one game in progress)
        |
        v
Engine (the rules) + AI (Raju, Baje)       <- no browser code here, so Node can test it
```

## 2. Tech stack, and why

| Tool | What it does here | Why this and not something else |
|---|---|---|
| HTML, CSS, JavaScript (ES modules) | The whole game | No framework means no extra concepts between me and the browser. Each file can be read from top to bottom. |
| SVG | Draws the board, lines and pieces in one 100×100 coordinate space | It scales to any screen and the points, pieces and tap targets always line up. Canvas makes tapping and screen readers harder. |
| `node:test` (built into Node) | Runs the 126 tests | No test library to install. The engine and AI have no browser code, so Node can run them. |
| `localStorage` | Saves profile, settings, history | Data stays on the device. No accounts, no server. |
| Web Audio API | Makes the sounds | No audio files needed. |
| Mukta (Google Fonts) | One font for English and Nepali (Devanagari) | It is the project's only outside request. If it is blocked, the system font is used. |
| Python, Pillow and NumPy (dev only) | `tools/optimize_assets.py` shrinks the original art into small WebP files | Run by hand. Not part of the game. |

**About the test command.** The spec said `node --test tests/`. On Node 22 that fails with `Cannot find module '.../tests'`, because newer Node treats `tests/` as a file name. So `package.json` uses plain `"test": "node --test"`, which finds every `*.test.js` file by itself. I only tried this on Node 22. The spec asks for Node 18 or newer, and I could not test that.

## 3. Core concepts

**Graph.** A set of points with lines between them. The board is a graph: 25 points, 56 lines. Asking "where can this piece go?" is asking "which points are connected to this one?"

**State and immutability.** The *state* is everything that describes a game at one moment: where the pieces are, whose turn it is, how many goats are captured. The engine never changes a state. `applyMove(state, move)` builds a **new** state and leaves the old one alone. That is what makes Undo simple: keep the old states in a list and go back to one.

**Phases.** The game has two phases with different rules: *placement* (goats are put on the board) and *movement* (goats and tigers move along lines).

**Minimax.** A way for a computer to choose a move by imagining the opponent's replies. Explained in section 4.7.

**Pure functions.** The engine functions take input and return output, with no side effects. That makes them easy to test: same input, same output.

**Rendering from state.** A screen does not remember what the board looks like. After every change it redraws from the current state. This avoids a whole class of "the screen and the game disagree" bugs.

## 4. Algorithm / logic, step by step

### 4.1 The board as a graph (`engine/board.js`)

Points are numbered 0 to 24, row by row. `index = row * 5 + col`.

```
        col 0   1   2   3   4
row 0:    0     1   2   3   4      <- top of the screen
row 1:    5     6   7   8   9
row 2:   10    11  12  13  14
row 3:   15    16  17  18  19
row 4:   20    21  22  23  24      <- bottom
```

Every point connects to its up, down, left and right neighbours. **Diagonal lines are the tricky part.** A point has diagonal lines **only if `row + col` is even.** Think of a chess board: even points are one colour of square, and a diagonal step always goes to a square of the same colour. So diagonals never touch odd points.

That one rule makes the traditional board: the two long corner-to-corner diagonals plus the diamond that joins the middle of each side.

Two points as examples (checked by running the code):

| Point | row + col | Neighbours |
|---|---|---|
| 0 (corner, top-left) | 0 (even) | 1, 5, and the diagonal 6 |
| 1 (next to it) | 1 (odd) | 0, 2, 6 (no diagonals) |

The totals are 56 lines (40 straight and 16 diagonal). `board.js` builds a table `NEIGHBORS` once, when the page loads. A test checks the totals and that each connection works both ways.

Points are shown to the player as **A to E** (left to right) and **1 to 5** (bottom to top), so the bottom-left corner is `A1`. These names are only used in the move list.

### 4.2 Placement and movement (`engine/rules.js`)

- **Placement:** goats move first. On a goat turn, the goat player puts one goat on any empty point. Tigers move normally on their turns. When the 20th goat is placed, the phase changes to *movement*.
- **Movement:** goats step one point along a line to an empty neighbour. Goats never jump. Tigers step, or capture.

`legalMoves(state)` returns every move the side to move is allowed to make. Moves are small objects:

```js
{ type: 'place',   to: 12 }
{ type: 'move',    from: 0, to: 5 }
{ type: 'capture', from: 0, over: 6, to: 12 }
```

### 4.3 Jump captures, with a worked example

A tiger on point `A` may jump over a goat on an adjacent point `B` and land on the point `C` directly beyond it, in the same direction, if:

1. `C` is on the board,
2. `C` is empty, and
3. **both steps, A to B and B to C, follow a line of the board.**

Rule 3 is what makes diagonal jumps correct. Because diagonal lines only exist at even points, a diagonal jump only starts from an even point and always lands on an even point. `board.js` builds a second table, `JUMPS`, with all 80 possible jumps (60 straight and 20 diagonal), using the same rule as `NEIGHBORS`. `rules.js` just reads from that table.

**Worked example.** A tiger stands on `A5` (point 0, top-left). A goat is on `B4` (point 6). `C3` (point 12) is empty.

```
        A    B    C
  5     T    .    .       T = the tiger, on A5 (point 0)
  4     .    G    .       G = the goat, on B4 (point 6)
  3     .    .    ·       C3 (point 12) is empty, so the tiger can land there
```

A5 to B4 is a diagonal line (point 0 is even), and B4 to C3 continues in the same direction.

The engine lists `{ type: 'capture', from: 0, over: 6, to: 12 }` as legal. After it is played, point 6 is empty, point 12 holds the tiger, and the captured counter goes from 0 to 1. I ran exactly this position through the engine to check these numbers.

Other rules from the same example: the tiger could also simply step to `A4` or `B5`. (If there were also a goat on `B5` and `C5` were empty, it could jump that one too. I ran that version as well.) **Captures are optional**, so the steps stay in the list. A tiger makes one jump per turn (no chains). It cannot jump over another tiger, or over an empty point.

### 4.4 Win and draw detection (`getResult`)

`getResult(state)` checks, in this order, and returns the first that applies:

| # | Condition | Result |
|---|---|---|
| 1 | 5 goats captured | Tigers win (`captures`) |
| 2 | Tigers to move and none of them has any step or jump | Goats win (`trapped`) |
| 3 | Goats to move, movement phase, no goat has a move | Tigers win (`blockade`) |
| 4 | The same position has come up 3 times (movement phase only) | Draw (`repetition`) |

Rules 3 and 4 are **my choices**, not universal rules of Bagchal. I added them so a game can always end, and the spec lists them as open points. A win is always checked before a draw.

A "position" for repetition means the board, whose turn it is, and the phase. The state keeps a count of every position seen, in `positionCounts`.

### 4.5 Undo (`game/session.js`)

The session keeps `history`, a list of every earlier state, and `log`, a list of the moves played. Undo throws away the newest entries and puts the older state back. Against the computer it goes back to the player's turn before their latest move, so it removes the computer's reply too. In pass and play it takes back one move. You cannot undo past the start. Using Undo or Hint sets `assisted` to true for the rest of that game.

### 4.6 Raju (`ai/raju.js`)

Raju is weak **on purpose**. He plays random legal moves and never looks ahead. He only has two small habits:

- **As a tiger:** if a capture is available, he takes it half of the time (`TIGER_CAPTURE_CHANCE = 0.5`). The rest of the time he plays something else, so he often misses captures.
- **As a goat:** 30% of the time (`GOAT_CAREFUL_CHANCE = 0.3`) he checks that the goat he is about to move or place cannot be captured straight away. The rest of the time he does not check.

He is given a random-number function, so tests can give him a fixed one and get the same game every time. Both numbers are first guesses.

### 4.7 Baje (`ai/baje.js`, `ai/evaluate.js`)

Baje looks ahead using **minimax with alpha-beta pruning**:

1. For each move he could make, imagine playing it.
2. Imagine the opponent's best reply, then his best answer, and so on for `depth` moves (4 by default; one move by one side is a "ply").
3. At the end of that line, score the position.
4. Assume each side picks what is best for itself. The tigers want the highest score and the goats the lowest.
5. Play the move that leads to the best score he can force.

**Alpha-beta pruning** gives the *same answer* faster. If a branch is already proven worse than one found earlier, he stops exploring it. A test compares his chosen move with plain minimax and checks it is just as good. Moves are tried captures-first, then toward the centre, because trying good moves first lets more branches be skipped.

**The score** (`evaluate.js`) is always from the tigers' point of view. These weights are first guesses:

| Item | Points for the tigers |
|---|---|
| Each captured goat | +100 |
| Each legal tiger move (free tigers are good tigers) | +5 |
| Each goat a tiger could capture right now (counted once per goat) | +20 |
| Each tiger with no move at all | −60 |
| A finished game | ±100000, adjusted so quick wins score higher than slow ones |

At the start of a game the score is 60 (12 tiger moves × 5). The tests check these numbers.

**How strong is he, measured:**

- In 100 seeded games each, Baje as tiger beat Raju 100 times. Baje as goat won 96 and drew 4 (draws by repetition).
- At depth 4, the slowest move in those tests took about 12 ms on this machine. Baje-vs-Baje timing at other depths: about 27 ms at depth 5 and about 289 ms at depth 6 (slowest move). The screen still waits at least 900 ms before he moves, so he feels like he is thinking.
- I kept depth 4. I have not tested on a phone, and I have not played him myself enough to say he is hard enough for a human. This number is easy to change (`DEFAULT_DEPTH`).

**The Hint button** runs the same search for the side to move at a lower depth (`HINT_DEPTH = 3`), so a hint is a good move but not always Baje's best.

### 4.8 Characters speaking (`game/commentary.js`)

When the game screen sees a new move, it asks `eventsAfterMove` what happened: a capture by the character, a capture by the player, or a "strong" move by the player. A strong move is a non-capture move that raises the player's score by at least 40 on Baje's scale. That number is a guess: in seeded random games it fires on roughly 7 to 12% of ordinary moves.

`createSpeaker` then picks a random line for that event from the language file, never the same as the one just before. If an event has only one line and it was just said, the character stays quiet. The lines are in `en.js` and `ne.js` under keys like `speech.baje.start.1`.

## 5. Scoring, storage and language

### Scoring (`game/scoring.js`)

All numbers are constants at the top of the file, and the History screen shows them.

| Situation | Points |
|---|---|
| Win vs Raju | 100 |
| Win vs Baje | 250 |
| Bonus, playing goats | 10 × (5 − goats lost), so 10 to 50 |
| Bonus, playing tigers | 50 − tiger moves played, never below 0 |
| Loss, draw, resign | 0 |
| Any game where Hint or Undo was used | 0, even for a win |
| Pass and play | 0 (still saved in the history) |

These numbers are first guesses to adjust by playing.

### Storage (`storage/storage.js`)

Three keys in `localStorage`: `bagchal.profile`, `bagchal.settings`, `bagchal.history`. The file never trusts what it reads. If a value is missing, damaged or edited by hand, it falls back to a default, one field at a time. A damaged history record is skipped and the rest are kept. The history keeps the newest 200 games. If the browser blocks storage, the app keeps its data in memory for that visit.

**The username is "permanent" only because the screens have no way to change it.** If someone clears their browser data, everything resets. That is a limit of having no server.

### Language (`i18n/`)

Every visible string lives in `en.js` and `ne.js` under the same keys. `t("game.undo")` returns the string in the current language, and `t("game.toPlace", { n: 14 })` fills in `{n}`. A test checks that both files have exactly the same keys and the same `{placeholders}`. Switching language redraws the screen. If you are in the middle of a game, the game screen is built again around the same session, so no moves are lost.

**The Nepali text is an AI draft and needs a native speaker to review it.** The character lines from the spec's Appendix B are included. The extra lines I wrote for the build are marked in the file as extras.

## 6. Code tour (the files to read first)

| File | Responsibility |
|---|---|
| `src/js/engine/board.js` | The shape of the board: `NEIGHBORS`, `JUMPS`, labels. Start here. |
| `src/js/engine/rules.js` | State, `legalMoves`, `applyMove`, `getResult`. All the game rules. |
| `src/js/ai/baje.js` and `evaluate.js` | Minimax with alpha-beta, and the position score |
| `src/js/ai/raju.js` | The random opponent with two habits |
| `src/js/game/session.js` | One game in progress: state, move log, Undo, Hint, Resign, the computer's thinking delay |
| `src/js/game/scoring.js` | Points, and turning a finished game into a history record |
| `src/js/game/commentary.js` | When a character speaks, and which line |
| `src/js/storage/storage.js` | Saving and loading, with checks on everything read |
| `src/js/i18n/i18n.js`, `en.js`, `ne.js` | `t()`, and all the text in both languages |
| `src/js/ui/board-view.js` | Draws the board in SVG: wood, frame, lines, pieces, highlights, tap targets |
| `src/js/ui/screens/game.js` | The game screen: what a tap means, cards, turn bar, Undo, Hint, Resign |
| `src/js/ui/screens/*.js` | The other screens: welcome, home, setup, result, history, settings, how-to-play |
| `src/js/ui/dom.js` | `h()` and `s()`: small helpers that build HTML and SVG elements, always with text as text |
| `src/js/ui/chrome.js`, `describe.js` | The rail and page frame, and sentences for moves and results |
| `src/js/ui/sound.js` | The sound recipes (Web Audio) |
| `src/js/main.js` | Connects addresses (`#/game/baje/goat`) to screens |
| `tools/optimize_assets.py` | Turns the original PNG art into the small WebP files in `src/img/` |
| `tests/*.test.js` | The 126 tests |

A good reading order for the logic is `board.js`, then `rules.js`, then `tests/engine.test.js`, then `baje.js`.

**Files not in the spec's file tree** (added during the build): `dom.js`, `icons.js`, `chrome.js`, `describe.js`, `game/session.js`, `game/commentary.js`, and the two brass edge strips `src/img/brass-h.png` and `brass-v.png`. See the TRD, "Changes from the spec during the build".

## 7. Limitations and next steps

**Known limits**

- The username can be changed by clearing browser data. There is no server to prevent it.
- Pass and play is two people on one screen. There is no online play.
- Nepali text, Raju's and Baje's lines, and the choice of formal or casual address are AI drafts and need review by a native speaker.
- Raju's chances, Baje's depth and weights, the scoring numbers and the "strong move" threshold are first guesses. They are checked by tests for sanity, not tuned by many human games.
- The blockade rule and the draw-by-repetition rule are my choices, not universal rules.
- Hints use the same search as Baje, so a hint is only as good as that search.
- Sounds were checked for level and length by rendering them in a test, but I have not heard them.
- The Mukta font loads from Google Fonts. I could not test that in the build environment, which blocks that site.
- I tested in Chromium only. I have not tried Safari, Firefox or a real phone.

**What I would do next**

- Play many real games against Baje and tune his depth and weights.
- Get a native Nepali speaker to review all Nepali text.
- Try a real phone, and Safari and Firefox.
- Host it, and add the link to `project.json`.
