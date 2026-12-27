# mingotype

A calm, minimalist typing test with a flamingo twist: pale pink on deep warm gray, nothing distracting, built for touch-typing practice.

Day 1 of **Vibe, Then Verify**: projects built with AI, every one fully explained and verified.
> See [UNDERSTOOD.md](UNDERSTOOD.md) for what I learned from this one.

Live: <https://mingotype.vercel.app>

![Mingotype typing test](docs/screenshot.png)

## What it does

- **Four modes:** time (15 / 30 / 60 / 120 s), words (10 / 25 / 50 / 100), quote (all / short / medium / long), and zen (free typing with no timer, target, or score; finish with Shift+Enter).
- **Three kinds of text:** `english` (original sentences and passages), `code` (with a language selector: python, java, c, js), and `symbols` (bracket, operator, and number-row drills).
- **Typing feel:** monospace text, three visible lines that scroll, per-character states (untyped, correct, incorrect, extra), an animated caret, and whole-word deletion with Ctrl/Alt+Backspace.
- **Live display:** time left or word progress, and live WPM.
- **Results:** WPM, accuracy, raw WPM, consistency, a character breakdown (correct / incorrect / extra / missed), time, and a WPM-over-time chart with raw WPM and error markers.
- **Personal bests** per mode, amount, and content type (and language for code), with a "new personal best" badge.
- **History** of the last 50 tests, with a "clear history" button that asks first.
- **Accessibility and layout:** visible focus states, ARIA labels, a keyboard-navigable menu, `prefers-reduced-motion` support, a layout from laptop to tablet, and a message on screens under 600 px wide.
- **Safe storage:** the app keeps working if `localStorage` is empty, corrupted, or blocked.

## How to run

The app uses ES modules, so it must be served over HTTP. Opening `index.html` directly will not work.

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. On Windows, use `python` or `py` if `python3` is not found. `npx serve .` also works.

To run the tests, keep the server running and open:

- <http://localhost:8000/tests/stats.test.html>
- <http://localhost:8000/tests/content.test.html>

Each page lists PASS or FAIL lines.

## Keyboard shortcuts

| Key | Action |
|---|---|
| Tab / Enter | Restart the test (on the results page, start the next test) |
| Esc | Leave the typing area, close the dialog, or leave the history and results pages |
| Ctrl / Alt + Backspace | Delete the previous word |
| Shift + Enter | Finish a zen session |
| Space | Finish the current word |

## Stack

HTML, CSS, vanilla JavaScript (ES modules), Canvas 2D for the chart, `localStorage` for saved data, Google Fonts (JetBrains Mono and Nunito). No framework, no build step, no dependencies, no backend.

## Project layout

```
index.html        page shell
src/              main.js, config.js, state.js
  engine/         typing engine, timer, stats, text generator, session
  data/           sentences, passages, code snippets, symbol drills
  ui/             renderer, mode bar, results, chart, history, focus, keyboard, dialog
  storage/        localStorage wrapper
  utils/          small helpers
styles/           variables (palette), base, typing, results, components
tests/            browser-run test pages and a tiny test runner
prompts/          PRD, TRD, prompts used, reflection
docs/             HOW_IT_WORKS, ARCHITECTURE, CONTENT_GUIDE, CONTRIBUTING
```

## Documentation

- [How it works](docs/HOW_IT_WORKS.md): plain-language explanation, algorithm, and code tour
- [Architecture](docs/ARCHITECTURE.md): module responsibilities and data flow
- [Content guide](docs/CONTENT_GUIDE.md): rules for adding typing text
- [Contributing](docs/CONTRIBUTING.md)
- [PRD](prompts/01-PRD.md), [TRD](prompts/02-TRD.md), [Prompts](prompts/03-PROMPTS.md), [Reflection](prompts/04-REFLECTION.md)

## Limitations

- Built for a physical keyboard on a laptop or desktop. Under 600 px wide it shows a message instead of the test.
- Keyboards that use dead keys or input-method editors may not register characters correctly.
- All text is plain ASCII, so every character is typeable.
- Screen-reader support for the typing area is limited.
- Results live only in the browser that saved them. Two tabs open at once can overwrite each other's latest result.
- Stored scores can be edited in browser tools, so they are not tamper-proof.
- The test pages are run by hand; there is no automated test run.
- During development it was tested in headless Chrome only, not in Firefox or Safari.
- `src/main.js` (232 lines) and `src/data/sentences.js` (217 lines, mostly data) are over the 200-line guideline.
- No security headers (such as a Content-Security-Policy) are set on the host.
