# PRD: Mingotype

Product requirements for Day 1 of "Vibe, Then Verify". This was written after the build from the original brief (see `03-PROMPTS.md`, prompt 1), so it describes what was asked for and what was delivered.

## Problem

Typing tests are useful for touch-typing practice, but most are busy: menus, ads, accounts, and visual noise. The goal was a calm, fast, distraction-free typing test in the spirit of Monkeytype, with its own identity (a gray and pale pink flamingo theme), that runs with no backend and no build step.

## Users

- **Primary:** someone practising touch typing on a laptop or desktop with a physical keyboard.
- **Secondary:** a learner reading the code to understand how a typing test works. Every file is kept small and commented for that reason.

## Must-have features

1. **Four test modes**
   - Time: 15, 30, 60, or 120 seconds.
   - Words: 10, 25, 50, or 100 words.
   - Quote: all, short, medium, or long passages.
   - Zen: free typing, no timer, no target text, no scoring; finished with Shift+Enter.
2. **Three content types**, chosen next to the mode bar: `english`, `code`, `symbols`. Code has a second selector for the language (python, java, c, js).
3. **Core typing behaviour**
   - Monospace text, three visible lines, scrolling as you type.
   - Per-character states: untyped, correct, incorrect, extra.
   - Animated caret.
   - Backspace, and whole-word deletion with Ctrl/Alt+Backspace.
   - Starts on the first keystroke; Tab or Enter restarts; Esc leaves the typing area.
   - Live remaining time or word count, plus live WPM.
   - Focus overlay ("click here to focus") when focus is lost.
4. **Results screen:** WPM, accuracy, raw WPM, consistency, character counts (correct / incorrect / extra / missed), time, a WPM-over-time chart (net and raw WPM with error markers), and "next test" / "repeat test" buttons.
5. **Personal bests and history:** a best per mode, amount, and content type (and per language for code), a "new personal best" badge, and a history of the last 50 tests with a "clear history" button that asks for confirmation.
6. **Original content:** at least 150 sentences, 40 passages, 40 code snippets, and a set of symbol drills, all written for this project.
7. **Quality constraints:** vanilla HTML, CSS, and JavaScript only; no frameworks, no chart library; `localStorage` only; small modules with header comments and JSDoc; constants in one config file; no `innerHTML` with user-derived text; storage failures must never crash the app.
8. **Design:** pale pink on deep warm gray, menus that fade while typing, responsive from laptop to tablet, a friendly message on very small screens, visible focus states, `prefers-reduced-motion` respected.
9. **Documentation and tests:** README, architecture notes, a content-writing guide, and browser-run tests for the scoring maths.

## Out of scope

- Accounts, a backend, or a shared leaderboard.
- Touch-screen typing on phones.
- Punctuation and number toggles for English text.
- Custom word lists or pasted text.
- Themes other than the single palette.
- Sound.
- Saving or scoring Zen sessions.
- Automated test runs in CI.

## Done when

- [ ] All four modes run from start to results, for all three content types.
- [ ] Scoring follows the stated formulas: WPM = (correct characters / 5) / minutes; accuracy = correct keystrokes / total keystrokes; consistency from the standard deviation of per-second speed.
- [ ] `tests/stats.test.html` and `tests/content.test.html` show only PASS lines.
- [ ] A first result shows the personal-best badge; a slower repeat does not.
- [ ] History keeps at most 50 entries and "clear history" asks before deleting.
- [ ] The app loads and works with empty, corrupted, and blocked `localStorage`.
- [ ] Restart (Tab/Enter), Esc, Ctrl/Alt+Backspace, and Shift+Enter (Zen) work as listed.
- [ ] The project runs from a plain static server and is deployed to a public URL.
