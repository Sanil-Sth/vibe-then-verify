# Prompts used

Reconstructed from this chat, in order, failures included. Short prompts are quoted exactly, spelling and all. Long ones are summarized and marked "(summarized)". Pasted terminal output and screenshots are described, not reproduced. Anything uncertain is marked "(reconstructed)".

## Build

### 1. The brief (summarized)
Attached a long specification file, plus a screenshot of Monkeytype's interface for reference. The brief asked for a typing test called **Mingotype**: vanilla HTML/CSS/JS with ES modules, no build step; time, words, quote, and zen modes; per-character states, a caret, restart and focus rules; a results screen with a hand-drawn chart; personal bests and a 50-entry history; original content (150+ sentences, 40+ passages, 40+ code snippets, symbol drills) with an `english | code | symbols` selector; a pale pink on warm gray design; a fixed project tree; quality rules (small modules, JSDoc, no magic numbers, no `innerHTML`, safe storage); three docs; and deliverables: the project, a design-decisions summary, and a manual test checklist. It also said to work in stages and show the file tree before writing code.
**Result:** a file tree was shown first, then the project was built in stages: styles, engine, UI, content, docs.

### 2. "continuE"
Sent after a long pause while the build was in progress.
**Result:** the build resumed. This is where the first browser test ran.
**Failure:** the first end-to-end run showed that the results screen disappeared right after a timed test. After a timed test, focus went to the "next test" button, so the next Space press from someone still typing immediately started a new test. Fixed by focusing the results panel instead of a button, and letting Tab or Enter start the next test.
**Two more failures found by the browser tests:** Esc inside the clear-history dialog also left the history page (fixed by stopping the key from reaching the page-level handler), and Shift+Enter in zen mode restarted instead of finishing (fixed by ignoring keys the typing area had already handled).

### 3. "nice but i want this code to have python , java, c, js options these four options"
Included a screenshot of the deployed site.
**Result:** a language selector for code content, with new Java and C snippets, Python and JavaScript snippets reorganized, per-language personal bests, new tests, and an updated zip. HTML/CSS snippets were removed.

### 4. "now based on everything deos this project have any major fatal flaws or vunurabilites"
**Result:** a review with no fatal flaws and no real vulnerabilities. Listed caveats: no security headers, third-party fonts, editable stored scores, untested browsers, keyboard layouts with dead keys, limited screen-reader support, two-tab overwrites, and `main.js` over 200 lines.

## Feature planning (not built)

### 5. "can we make daily news titles typing things , so basically we get top 10 global news titles and then we do it in a test type form with users and leaderboard and stuff is ti possbile to build locally by a student fo rfree using claude free version"
**Result:** a feasibility answer: serverless function for headlines, a free database for accounts and a leaderboard, and a warning that server-side score checking is the hard part.

### 6. "we can have modes , global or nepal bhanera ni"
**Result:** an "edition" idea with separate sources and leaderboards.

### 7. "similar to mingotype but instead of code or symbols we have news , global or nepal"
**Result:** the assistant asked whether news should replace or sit beside code and symbols, and how headlines should reach the app. The answers were "replace", then (after asking for the options to be explained) "serverless function".
**Failure:** the assistant began editing files before the plan was agreed. These edits were only in the working copy and were reverted.

## Documentation

### 8. The "Vibe, Then Verify" documentation request (summarized)
Asked for a full folder of documentation files for the challenge (README, project.json, log, prompts, docs), with rules: PRD, then TRD, then code, then docs; document only what the code does; no invented prompts; no placeholders; leave `EXPLAIN_BACK.md` and `log.md` to the author. The message still contained unfilled template fields.

## Later change

### 9. Multi-line code (user request, with a screenshot of the live site showing flattened code)
Quote: "can u make sure this is like actual code format with spaces and line breaks , and the code actually represents a simple program or index in that programming langugae with first line as a comment decribing what the program o r algorithm or function is and if it finishes next algorithm or program can cotninue". (The same message also said "leave them also", read as: do not add a LICENSE, .gitignore, or vercel.json.)
**Result:** `src/data/codeSnippets.js` was rewritten as 44 real multi-line programs (js 12, python 12, java 10, c 10), each starting with a comment. All were compiled and run (node, python3, javac and java, gcc). Code now uses line-break tokens typed with Enter, auto-indentation, and a code stream that chains programs with a blank line. The tests were updated (content tests 26, end-to-end checks 53).
