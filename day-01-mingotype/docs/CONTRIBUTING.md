# Contributing

Thanks for helping make Mingotype better. The project is deliberately small and dependency-free.

## Ground rules

- **Vanilla only.** No frameworks, no build step, no chart or UI libraries.
- **Small modules.** One purpose per file; aim to keep files under about 200 lines. Split before it grows.
- **Documentation.** Every file starts with a header comment explaining its role. Every exported function has JSDoc.
- **No magic numbers.** Put tunable values in `src/config.js` with a short comment.
- **No globals, no inline event handlers, no `innerHTML`.** Build DOM with `el()` from `src/utils/dom.js`, which uses `textContent`.
- **Storage must never crash the app.** Go through `src/storage/storage.js`; it validates everything it reads.
- **Original content only.** See [CONTENT_GUIDE.md](CONTENT_GUIDE.md).

## Setup

```bash
python3 -m http.server 8000   # or: npx serve .
```

Open <http://localhost:8000>. Edit a file and refresh.

## Before you open a pull request

1. Open `/tests/stats.test.html` and `/tests/content.test.html`. Everything must show PASS.
2. Run through the manual checklist: every mode, restart with Tab, finish a test, check the personal best badge and history, and try with empty or corrupted `localStorage`.
3. If you changed scoring, add a test with a known input and output in `tests/stats.test.html`.
4. If you added UI, check keyboard navigation, visible focus, and `prefers-reduced-motion`.
5. Keep the palette in `styles/variables.css`. Do not hard-code colors elsewhere.

## Where things go

| Change | Touch |
|---|---|
| New constant | `src/config.js` |
| Scoring formula | `src/engine/stats.js` + tests |
| New content | `src/data/*` |
| New mode | `config.js`, `textGenerator.js`, `session.js`, `modeBar.js` |
| Visual change | `styles/*` |

## Commit messages

Short, imperative, and specific, for example `Fix caret position after Ctrl+Backspace`.
