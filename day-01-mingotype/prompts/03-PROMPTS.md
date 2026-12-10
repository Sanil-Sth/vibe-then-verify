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

### 3. "how to run this"
**Result:** instructions for running a local static server (`python3 -m http.server 8000`, or `npx serve .`) and opening the page.

### 4. Pasted server log (reconstructed)
Pasted the output of `python3 -m http.server 8000` showing requests for `/tests/stats.test.html` and its modules, with a 404 for `/favicon.ico`.
**Result:** explained that all requests succeeded and the favicon 404 is harmless.

## Deploy

### 5. "i want to push this to github and then push this to vercel"
Included a screenshot of the GitHub profile repository `Sanil-Sth/Sanil-Sth`.
**Result:** advised not to use the profile repository, and gave steps for a new repo plus Vercel import (framework preset "Other", no build command).

### 6. Screenshot of the new, empty `mingotype` repository
**Result:** the `git init`, `add`, `commit`, `branch -M main`, `remote add`, `push` sequence.

### 7. Pasted `git init` / `git add` output (reconstructed)
Showed many "LF will be replaced by CRLF" warnings.
**Result:** explained the warnings are harmless Windows line-ending notices.

### 8. Pasted full git output
Showed a successful first push.
**Result:** moved on to the Vercel steps. The site went live.

## Changes and questions

### 9. "nice but i wnt this code to have python , java, c, js options these four options"
Included a screenshot of the deployed site.
**Result:** a language selector for code content, with new Java and C snippets, Python and JavaScript snippets reorganized, per-language personal bests, new tests, and an updated zip. HTML/CSS snippets were removed.

### 10. "i do it and the old files in github will be replaces?"
**Result:** explained that a new commit replaces the changed files while old versions stay in history.

### 11. "how to run locally usin gpython"
**Result:** `python -m http.server 8000` steps, plus the hard-refresh tip.

### 12. Pasted terminal output from `Downloads\mingotype (1)`
**Failure:** the zip was unpacked into a new folder and `git init` was run there, so the new repo had no GitHub remote and `git push` failed with "No configured push destination".
**Result:** two options were offered: copy the files into the original folder, or link the new repo and force-push.

### 13. Pasted terminal output from `D:\code\mingotype`
**Failure:** the original folder no longer had a `.git` directory, so `git add .` failed and `git init` was run again, which created a fresh repository.
**Result:** the files were committed and force-pushed (`git push -u --force origin main`), replacing GitHub's single earlier commit. Vercel redeployed.

### 14. "now based on everything deos this project have any major fatal flaws or vunurabilites"
**Result:** a review with no fatal flaws and no real vulnerabilities. Listed caveats: no security headers, third-party fonts, editable stored scores, untested browsers, keyboard layouts with dead keys, limited screen-reader support, two-tab overwrites, and `main.js` over 200 lines.

## Feature planning (not built)

### 15. "can we make daily news titles typing things , so basically we get top 10 global news titles and then we do it in a test type form with users and leaderboard and stuff is ti possbile to build locally by a student fo rfree using claude free version"
**Result:** a feasibility answer: serverless function for headlines, a free database for accounts and a leaderboard, and a warning that server-side score checking is the hard part.

### 16. "we can have modes , global or nepal bhanera ni"
**Result:** an "edition" idea with separate sources and leaderboards.

### 17. "similar to mingotyp ebut instead of code or symbols we have news , global or nepal"
**Result:** the assistant asked whether news should replace or sit beside code and symbols, and how headlines should reach the app. The answers were "replace", then (after asking for the options to be explained) "serverless function".
**Failure:** the assistant began editing files before the plan was agreed. These edits were only in the working copy and were reverted.

### 18. "wait dont start building until i say lets build, lets design and plan first"
**Result:** the working copy was restored and a draft design and plan was written. No news code exists in this project.

## Documentation

### 19. The "Vibe, Then Verify" documentation request (summarized)
Asked for a full folder of documentation files for the challenge (README, project.json, log, prompts, docs), with rules: PRD, then TRD, then code, then docs; document only what the code does; no invented prompts; no placeholders; leave `EXPLAIN_BACK.md` and `log.md` to the author. The message still contained unfilled template fields.

### 20. Clarifying questions
The assistant asked for the day number and size tier. The first answer was "1-30" with the tier left blank. After "ask me again" the answers were day 1 and the light tier.
