# Reflection

Written from what actually happened in the chat.

## What worked

- **Showing the file tree before any code.** The brief asked for it, and it settled the structure early. A few helper modules were added to the tree to keep files short.
- **Keeping the typing engine free of the screen.** `typingEngine.js`, `timer.js`, `stats.js`, and `storage.js` never touch the DOM, so the scoring and storage tests run on plain inputs.
- **Testing in a real browser.** Scripted typing found three real bugs that unit tests could not have found (see below).
- **Storage that cannot crash the app.** Every stored value is validated, and the app falls back to memory if storage is blocked. This was tested with corrupted and blocked storage.
- **Staged work with a task list.** Styles, then engine, then UI, then content and docs kept each step small enough to check.

## What broke

1. **Stray Space after a timed test.** After the timer ended, focus moved to the "next test" button, so a Space from someone still typing started a new test before the score could be read. Fixed by focusing the results panel instead.
2. **Esc in the confirmation dialog.** It closed the dialog and also left the history page. Fixed by stopping the key from reaching the page-level handler.
3. **Shift+Enter in zen mode.** The fix for bug 1 added a handler on the results page that treated the same Enter key as "next test", so zen sessions restarted instead of finishing. Fixed by ignoring keys the typing area had already handled. This was a bug introduced by fixing another bug.
4. **Git on Windows.** The zip was unpacked into a new folder and `git init` was run there, so the repository had no GitHub link. Later, the original folder had lost its `.git` directory. Recovering it needed a force push, which replaced GitHub's single commit.
5. **Fonts could not be checked.** The test environment blocked Google Fonts, so only the system-font fallback was ever seen. The real fonts were only seen in a screenshot of the deployed site.

## Where the AI was wrong

- **Counts stated without counting.** The delivery summary said the project had "167 sentences, 45 passages, 54 code snippets and 41 symbol drills". The sentence figure came from counting source lines, not entries. When checked by importing the data modules, the real numbers were 177 sentences, 45 passages, 70 code snippets (after the language selector work), and 42 symbol drills. Lesson: ask for numbers to be computed from the code.
- **A wrong test expectation.** One browser check assumed that pressing Enter on a menu button would leave focus in the menu. The app was right; the check was wrong, because the button pressed was the "type" navigation button.
- **A race inside a test.** A "clear history" check ran before the asynchronous confirmation finished updating the page and reported a failure, although the app was correct.
- **Building before the plan was agreed.** When asked about a news feature, the AI started editing files after the person had only asked about options. The edits were reverted, and no news code is in this project.
- **Some claims are untested.** Firefox and Safari were not tested, and the large end-to-end browser checks that were run (50 checks in all) live outside this folder, so they are not in the repository.

## What I learned

- Splitting "what the user did" from "what the screen shows" is what makes logic testable.
- Pure functions with known inputs (300 correct characters in 60 seconds is 60 WPM) are the cheapest tests to write and the most trustworthy.
- A fix can create a new bug right next to it, so rerun the whole set of checks after every fix.
- Browser focus is easy to get wrong: where focus sits after an action decides what the next key press does.
- Numbers in a summary should come from running code, not from reading it.
- On Windows, Git's "LF will be replaced by CRLF" message is only a warning, and a `.git` folder is what links a folder to GitHub.
- A static project with no build step can go from GitHub to a live site in a few minutes.
