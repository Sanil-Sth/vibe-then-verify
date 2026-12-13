# TRD: Bagchal

## Stack and why

| Choice | Why this | Alternative considered |
|---|---|---|
| HTML, CSS and plain JavaScript (ES modules), no build step | I have to be able to explain every file. The browser runs the files as they are, so what I read is what runs. | A framework (React, Vue) or a bundler. Rejected: more to learn and more code between me and the browser, for a game this size. |
| SVG for the board | One coordinate system (100 by 100) that scales to any screen. Points, pieces and tap targets line up exactly. | Canvas: harder to tap and harder for screen readers. An HTML grid: awkward for the diagonal lines. |
| `node:test`, Node's built-in test runner | The rules engine and the AI have no browser code in them, so Node can test them. No test library to install. | Jest or Vitest. Rejected: a dependency that gives nothing extra here. |
| `localStorage` | Everything stays on the device. No server, no accounts. | A backend. Rejected: out of scope. |
| Web Audio API for sounds | No audio files. Sounds are tiny recipes in code. | Recorded audio files: a bigger repo, and could come later. |
| Mukta from Google Fonts | One family that has both Latin and Devanagari letters. This is the project's only external request. | A system font. Rejected: Nepali text can look uneven across devices. |
| Pillow and NumPy (Python), dev-only, for `tools/optimize_assets.py` | Cuts the original PNG art down to small WebP files. It is run by hand and is not part of the game. | Doing it by hand in an image editor. Rejected: not repeatable. |

## Architecture

Three layers. Each one only knows about the layer below it.

```
 screens + board view      draw things, react to taps          src/js/ui/
        |
 session, scoring,         one game in progress, points,       src/js/game/
 commentary                when a character speaks
        |
 engine + AI               the rules and the opponents         src/js/engine/, src/js/ai/
 (no DOM code, tested in Node)

 storage and i18n          saved data and text, used by the layers above
```

The engine has no code that touches the page, so every rule can be tested in Node. The screens never decide if a move is legal: they ask the session, and the session asks the engine. A longer folder-by-folder map is in `docs/ARCHITECTURE.md`.

## Data flow

What happens when the player taps a point:

```
tap on a point
   -> game.js decides what the tap means (select, move, place, or shake)
   -> session.play(move) checks the move against the engine's list of legal moves
   -> engine.applyMove makes a NEW state (the old one is kept, which is what Undo uses)
   -> session tells the screen "something changed"
   -> the screen redraws the board, cards and move list from the new state
   -> if it is now the computer's turn: after a short delay (500 ms Raju, 900 ms Baje)
      the session asks the AI for a move and plays it the same way
   -> when the game is over, the result is saved to the history
```

## Data and storage

Three keys in `localStorage`, all on the player's device:

| Key | Holds |
|---|---|
| `bagchal.profile` | `{ username, createdAt }` |
| `bagchal.settings` | `{ theme, lang, sound, lastSide, lastMode, howToSeen, assistNoticeSeen }` |
| `bagchal.history` | the newest 200 finished games |

`storage.js` never trusts what it reads. Missing, damaged or hand-edited data gives a safe default, one field at a time, and a browser that blocks storage falls back to memory so the game still runs. There are tests for this.

## External services / APIs

None. The one outside request is the Mukta font from Google Fonts (`fonts.googleapis.com`). If it is blocked, the page falls back to the system font.

## Security notes

- **Secrets:** the project needs none. There are no API keys and no environment variables. `.env.example` only says so. No `.env` file exists in the repo, and `check_structure.py` fails if one appears.
- **Input handling:** the only text a person types is the username, which is checked against `^[A-Za-z0-9_]{1,11}$` before it is saved and again when it is loaded. All text is put on the page as text (`textContent`), never as HTML, and the project does not use `innerHTML` anywhere. Data read from `localStorage` is validated field by field.
- **Dependencies:** there are no runtime dependencies. `package.json` has no `dependencies` and only one script, `"test": "node --test"`. The only other tools are Pillow and NumPy, used by hand for the image script.

## How I will test it

- **Rules engine:** 53 tests (`tests/engine.test.js`): board edges and neighbour counts, jump table, placement and movement, captures, every win and draw rule, and that a move never changes the state it started from.
- **AI:** 22 tests (`tests/ai.test.js`): Raju's habits with a seeded random number generator, Baje always returns a legal move and the same move for the same position, he takes a capture that wins the game, traps all four tigers when he can, and avoids a goat move that lets the tigers win next turn, alpha-beta gives a move as good as plain minimax, seeded self-play of 100 games per side (Baje must beat Raju in at least 90%), and a timing check.
- **Everything else in Node:** storage (11), scoring (12), the game session including Undo, Hint and Resign (12), speech rules (10), and a check that `en.js` and `ne.js` have identical keys and `{placeholders}` (6).
- **Total:** 126 tests.
- **In a real browser:** I played full games with Playwright and Chromium in every mode, checked reload, language and theme, the layout at 360 and 1280 px, and measured touch targets and text contrast. These browser checks are scripts I ran during the build, and they are **not** part of `npm test`.
- **Mutation checks:** I broke the engine 8 ways and the AI 6 ways on purpose (for example: allow jumps over tigers, flip the sign of a tiger win) and confirmed the tests caught every one.

## Changes from the spec during the build

The planning spec said these decisions were closed. During the build, five points came up where the spec was wrong, unclear or silent. Each was raised, then decided by the project owner on 2026-12-10, before any code depended on it.

| # | Spec said | Changed to | Why |
|---|---|---|---|
| 1 | `package.json` test script is `node --test tests/` (section 7) | `"test": "node --test"` (bare). Matches section 4 of the spec, which also says "only runs `node --test`". | Checked on Node v22.23.5: `node --test tests/` fails with `Cannot find module '.../tests'`, because newer Node treats the argument as a file, not a folder. Bare `node --test` finds every `*.test.js` file on its own. Only tested on Node 22; the spec asks for Node 18 or newer, which I could not try here. **Also mention in the HOW_IT_WORKS code tour.** |
| 2 | Speech: "a few lines per event" (section 8.7), but Appendix B has only one line per event and none for some events | In stage 5, draft extra lines in English and Nepali for the missing events: player makes a strong move, Raju thinking, Baje when the player captures. Baje says "babu" in both languages. | Without extra lines the "never repeat the previous line" rule has nothing to pick from. **Every new line is an AI draft and needs native-speaker review.** |
| 3 | Pass and play layout not specified | Top card shows "Player 2". Bottom card shows the saved username as Player 1. The board is not flipped. The turn indicator is made very obvious, because two people share one screen. | **A decision made during the build, not in the spec.** |
| 4 | Tab icon "made from the tiger piece" (section 8.9) but no icon file in the file tree (section 7) | `tools/optimize_assets.py` also outputs a favicon and tab icon made from the tiger piece. The file tree in the docs includes them. | The spec asked for the icon but never listed where it comes from. |
| 5 | The wireframe image shows blue dots for move highlights | Follow the spec: a single saffron-gold accent. The blue dots were only placeholders. | Section 8.1 says one accent colour. |

### Smaller build decisions (not contradicting the spec)

- `applyMove` checks the move and throws an `Error` if it is illegal. The spec only says the session checks moves against `legalMoves`. The engine now refuses bad moves too, so a bug in the UI or the AI cannot silently corrupt a game. The cost is a handful of cheap comparisons per move.
- `rules.js` also exports `positionKey(state)` (the text used to count repeated positions) and the constants `EMPTY`, `TIGER`, `GOAT`, `TOTAL_GOATS`, `CAPTURES_TO_WIN`, `REPETITION_LIMIT`, so tests and later code do not repeat the numbers.
- Two small files are not in the spec's file tree: `src/js/ui/dom.js` (the `h()` and `s()` helpers that build HTML and SVG elements; text always goes in as text nodes, never `innerHTML`) and `src/js/ui/icons.js` (the outline icons). `src/js/game/session.js` owns the game state, move log, and the AI's thinking delay, so screens only draw it.
- Board frame: the ornament picture only contains the corners and the start of each double line. The rest of each line is a thin slice cut from the picture's own straight line (`brass-h.png`, `brass-v.png`, made by `tools/optimize_assets.py`) and stretched along the edge. Flat lines drawn in code left a visible notch where they met the ornament.
- Board line style: `LINE_STYLE` in `src/js/ui/board-view.js` picks `inlay` or `engraved`. Adding `?lines=engraved` (or `?lines=inlay`) to the address overrides it, so both can be compared on a phone. The override can be deleted once one style is chosen.
- `tools/optimize_assets.py` stretches each round crop to a square (the original artwork is about 2.7% wider than tall) and removes the white background by flood-filling from the corners.
- Stage 4 additions to the settings record: `howToSeen` (the first-time How to play offer on Home has been dealt with) and `assistNoticeSeen` (the "hints and undo earn no points" notice has been shown once). The spec's settings shape did not have them; both default to `false` and are checked like every other field.
- In a pass and play history record, `playerSide` holds the winning side (`null` for a draw) and `result` is `"win"` or `"draw"`, as the spec says. Pass and play games are not counted in the "Wins" total on the History screen (nobody won against the computer), but they are listed and their 0 points are part of the points total.
- A finished game is saved to the history the moment it ends. The game screen then shows "See result" under the board, so the final position can still be looked at. The Result screen reads the newest history record, so it also works after a reload.
- Undo is also allowed while the computer is thinking: the thinking is cancelled and the player's last move is taken back. Hint is allowed in pass and play (for the side to move), and uses the same search as Baje with the shallower `HINT_DEPTH`. In pass and play the "no points" notice is skipped, because nothing is scored there anyway.
- Resign asks for a second tap within 4 seconds instead of showing a pop-up. In pass and play the side to move resigns.
- The language can be switched in the middle of a game. The game screen is built again from the same session, so no moves are lost.
- `src/js/ui/chrome.js` (rail, top navigation on a phone, language button, page frame) and `src/js/ui/describe.js` (move and result sentences) are not in the spec's file tree.
- Stage 5, speech: `src/js/game/commentary.js` decides when a character speaks; the words are in `en.js` and `ne.js` under `speech.<character>.<event>.<number>`. A line is never the same as the one said just before it; if an event has only one line and it was just said, the character stays silent. "Strong move" means the position score (the one Baje uses) moved at least 40 in the player's favour in a move that is not a capture. This is a first guess: in seeded random games it fires on roughly 7 to 12% of ordinary moves. The "thinking" line is spoken on every 5th move of the character. Pass and play has no characters, so no speech.
- Stage 5, extra lines (not in Appendix B), all needing native review: Raju when the player makes a strong move (3 lines) and when he thinks (2); Baje when the player makes a strong move (2) and when the player captures (2). Every other event has the single Appendix B line. The Result screen's character line is the same "loses" or "wins" line.
- Stage 5, speech on a phone: the right panel is folded away there, so the bubble floats over the top of the board for 5 seconds and then fades. Taps pass through it.
- Stage 5, motion: a moved piece slides for 180 ms, a captured goat fades out over 260 ms, a placed goat grows in over 180 ms. With "reduce motion" switched on in the device, none of these run (the invalid-tap shake and selection lift are also off).
- Stage 5, sound: made with the Web Audio API, no audio files. Off when the Sound setting is off. Levels are low (peaks 0.15 to 0.25 of full scale, measured by rendering each sound offline). How they sound to a human ear has not been judged.
- Stage 5, keyboard: the board is one stop in the Tab order. Arrow keys move between points and Enter or Space acts like a tap. This was listed in the spec as a stretch goal.
- After stage 6, layout: the plain pages (Home, Setup, How to play, History, Settings) are a 640 px column. It started out left-aligned next to the rail, which left the whole right side empty on a wide window (about 1900 px). It is now centred (`margin-inline: auto` on `.page-body`). Phone and mid-size widths are unchanged, and no page scrolls sideways. This is the small fix; a two-column layout for wide screens was discussed and not built.
