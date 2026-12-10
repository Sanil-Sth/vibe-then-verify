# Architecture

Mingotype is a set of small ES modules. Each has one job and a header comment saying what it is. There are no globals; `main.js` creates everything and passes dependencies in.

## Data flow

```
 keyboard.js            engine/session.js                     ui/
 ──────────             ─────────────────                     ───
 keydown ──────────────> typingEngine ──(changed words)──────> renderer  (characters, caret, scroll)
 (Tab, Enter,               │  keystroke counters
  Esc handled here)         │
                            ├──> timer ──(tick)──────────────> liveDisplay (time left / progress)
                            │       └─(each second)──> stats: sample WPM, raw, errors
                            │
                            └── test ends ──> stats.summarizeTest ──> result object
                                                                          │
                                         main.js (onFinish) <─────────────┘
                                              │
                                              ├──> storage.recordResult ──> history + personal best
                                              └──> state (view = results) ──> ui/results.js + chart.js
```

In words: **input → engine → state → renderer**.

1. `ui/keyboard.js` receives key events from the typing area and sends typing keys to the session.
2. `engine/typingEngine.js` updates what was typed per word and reports which words changed.
3. `engine/session.js` reacts: it asks `ui/renderer.js` to repaint only those words, starts the timer on the first key, tops up the text in time mode, samples WPM every second, and finishes the test when the timer ends or the last word is typed.
4. When finished, the session returns a plain result object. `main.js` saves it with `storage/storage.js`, stores it in `state.js`, and shows `ui/results.js`.

## Module responsibilities

| Module | Responsibility | Knows about the DOM? |
|---|---|---|
| `config.js` | All constants | no |
| `state.js` | Observable store: view, status, settings, last result | no |
| `engine/typingEngine.js` | Typed text per word, word index, keystroke counters | no |
| `engine/timer.js` | Wall-clock timer, per-second sample callback | no |
| `engine/stats.js` | WPM, raw WPM, accuracy, consistency, character counts | no |
| `engine/textGenerator.js` | Builds target words per mode and content type | no |
| `engine/session.js` | Runs one test, connecting the engine pieces to the UI | no (uses injected objects) |
| `data/*` | Content as JS modules | no |
| `storage/storage.js` | Validated, never-throwing localStorage wrapper | no |
| `ui/renderer.js` | Draws words, character states, caret, scrolling | yes |
| `ui/modeBar.js` | Content, mode, and amount selectors | yes |
| `ui/liveDisplay.js` | Live progress and WPM | yes |
| `ui/results.js`, `ui/chart.js` | Results screen and canvas chart | yes |
| `ui/history.js` | Personal bests and history table | yes |
| `ui/focus.js`, `ui/keyboard.js`, `ui/dialog.js` | Focus overlay and distraction-free mode, key routing, confirm dialog | yes |
| `main.js` | Wiring, navigation, view switching | yes |

The engine layer (everything in `engine/`, `storage/`, `state.js`) never touches the DOM directly, which is why the scoring and storage tests can run without a UI.

## Key design decisions

- **One session per test.** Restarting cancels the old session and builds a new one, so no stale timers or state leak across tests.
- **Wall-clock timing.** The timer reads `performance.now()` on every tick, so throttled background tabs do not distort results.
- **Targeted rendering.** Only changed words are rebuilt on each key press.
- **Text safety.** All DOM is built with `createElement` and `textContent`. There is no `innerHTML`.
- **Per-second chart samples** store cumulative WPM, cumulative raw WPM, the raw speed of that second alone (used for consistency), and the number of mistakes in that second (drawn as error markers).
- **Code and symbols** are typed as space-separated words like any other text. Multi-line snippets are flattened to one line. Code snippets carry a language tag (`python`, `java`, `c`, `js`), and `textGenerator.js` narrows the pool to the language chosen in the mode bar.

## Storage format

`localStorage["mingotype:data"]` holds `{ version, history: [...], bests: {...} }`. Each best is stored under the key `mode:amount:content`, or `mode:amount:code:language` for code. Every read is validated; unknown versions or garbage are treated as empty. To change the shape, bump `STORAGE_VERSION` in `config.js` and add a migration in `storage.js`.
`localStorage["mingotype:settings"]` remembers the last mode, content type, code language, and amounts.
