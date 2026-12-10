# TRD: Mingotype

Technical requirements and design. Describes the code as it exists in this folder.

## Stack and why

| Choice | Why |
|---|---|
| HTML, CSS, vanilla JavaScript | The brief required no frameworks and no build step. Every file can be read as written. |
| ES modules (`<script type="module">`) | Lets the code be split into small files with explicit `import` / `export`. Requires a web server (not `file://`). |
| Canvas 2D (hand-written chart in `ui/chart.js`) | The brief required no chart library. A line chart needs only lines, text, and a scale function. |
| `localStorage` | The brief required no backend. It stores settings, history, and personal bests in the browser. |
| Google Fonts (JetBrains Mono, Nunito) | Matches the design brief. System fonts are the fallback. |
| Static hosting (Vercel) | There is nothing to build or run on a server. |

## Architecture

Small modules, each with a header comment. `main.js` creates every module and connects them; nothing uses global variables.

```
src/
  main.js            wiring, navigation, view switching
  config.js          every constant
  state.js           observable store (view, status, settings, last result)
  engine/            typingEngine, timer, stats, textGenerator, session
  data/              sentences, passages, codeSnippets, symbolDrills
  ui/                renderer, modeBar, liveDisplay, results, chart, history,
                     focus, keyboard, dialog
  storage/           storage (localStorage wrapper)
  utils/             dom, random, text, format
```

The engine layer (`engine/`, `storage/`, `state.js`) does not touch the DOM, so it can be tested without a browser UI.

## Data flow

1. `ui/keyboard.js` receives `keydown` events from the typing area. Tab, Enter, Shift+Enter, and Esc are handled there; everything else goes to the session.
2. `engine/typingEngine.js` updates the typed text per word and keystroke counters, then reports which words changed.
3. `engine/session.js` asks `ui/renderer.js` to repaint those words, starts the timer on the first key, samples speed once per second, and finishes the test.
4. `engine/stats.js` turns the final counts into WPM, raw WPM, accuracy, consistency, and character counts.
5. `main.js` saves the result with `storage/storage.js`, stores it in `state.js`, and shows `ui/results.js`.

## Storage

Two `localStorage` keys:

- `mingotype:settings`: `{ version, settings }`, the last mode, content type, code language, and amounts.
- `mingotype:data`: `{ version, history, bests }`.
  - `history` is newest first, at most 50 entries.
  - `bests` is keyed by `mode:amount:content`, or `mode:amount:code:language` for code.

Every value is validated when read. If storage is missing, blocked, full, or corrupted, the wrapper falls back to an in-memory store and the app shows a notice. `STORAGE_VERSION` is `1`; data with another version is treated as empty.

## APIs used

All are built into the browser; there are no packages and no server APIs.

- `KeyboardEvent` (`key`, `ctrlKey`, `altKey`, `metaKey`, `getModifierState('AltGraph')`)
- `performance.now()` for timing
- `localStorage`
- Canvas 2D and `devicePixelRatio`
- `ResizeObserver` (redraws the chart) and `document.fonts.ready` (re-measures the caret)
- the `<dialog>` element for the clear-history confirmation
- `getComputedStyle` to read colours from CSS variables for the chart

The only external request is the Google Fonts stylesheet.

## Security notes

- No `innerHTML` anywhere. All DOM is built with `createElement` and `textContent` (`utils/dom.js`), so text can never be interpreted as markup.
- Content is fixed, original text in the repository. The app takes no user input other than key presses and button clicks.
- Stored data is validated field by field before use, so edited or corrupted storage cannot crash the app.
- No secrets, API keys, or accounts. No `.env` file is needed.
- Known gap: no Content-Security-Policy or other security headers are set on the host.
- Stored scores can be edited by the user in browser tools. That is acceptable because scores are only shown to the same user.

## Test plan

| Layer | How | Where |
|---|---|---|
| Scoring maths | Browser-run page with known inputs: WPM, raw WPM, accuracy, consistency, character counts, the summary function | `tests/stats.test.html` (31 tests, including the storage tests) |
| Storage | Same page, using an in-memory store: personal bests, 50-entry limit, clear history, corrupted JSON, wrong shapes, unknown version, write failure, invalid settings, code languages | `tests/stats.test.html` |
| Content rules | Counts, length tags, ASCII only, no duplicates, passage length, symbol coverage, languages, no repeated words, quote length filter, language filter | `tests/content.test.html` (21 tests) |
| Whole app | Manual checklist: each mode, restart, Esc, Ctrl/Alt+Backspace, zen, personal best, history, empty, corrupted, and blocked storage, tablet and phone widths, reduced motion | Run by hand |

`tests/harness.js` is a small runner shared by both pages. The pages need a static server (for example `python -m http.server`).
