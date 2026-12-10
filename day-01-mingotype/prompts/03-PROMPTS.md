# Prompts used

Reconstructed from this chat, in order, failures included. Short prompts are quoted exactly, spelling and all. Long ones are summarized and marked "(summarized)". Pasted terminal output and screenshots are described, not reproduced. Anything uncertain is marked "(reconstructed)".

## Build

### 1. The brief (summarized)
Attached a long specification file, plus a screenshot of Monkeytype's interface for reference. The brief asked for a typing test called **Mingotype**: vanilla HTML/CSS/JS with ES modules, no build step; time, words, quote, and zen modes; per-character states, a caret, restart and focus rules; a results screen with a hand-drawn chart; personal bests and a 50-entry history; original content (150+ sentences, 40+ passages, 40+ code snippets, symbol drills) with an `english | code | symbols` selector; a pale pink on warm gray design; a fixed project tree; quality rules (small modules, JSDoc, no magic numbers, no `innerHTML`, safe storage); three docs; and deliverables: the project, a design-decisions summary, and a manual test checklist. It also said to work in stages and show the file tree before writing code.
**Result:** a file tree was shown first, then the project was built in stages: styles, engine, UI, content, docs.

### 2. "continue"
Sent after a long pause while the build was in progress.
**Result:** the build resumed. This is where the first browser test ran.
**Failure:** the first end-to-end run showed that the results screen disappeared right after a timed test. After a timed test, focus went to the "next test" button, so the next Space press from someone still typing immediately started a new test. Fixed by focusing the results panel instead of a button, and letting Tab or Enter start the next test.
**Two more failures found by the browser tests:** Esc inside the clear-history dialog also left the history page (fixed by stopping the key from reaching the page-level handler), and Shift+Enter in zen mode restarted instead of finishing (fixed by ignoring keys the typing area had already handled).

