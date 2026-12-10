# How Mingotype works

This page explains the app well enough that you could rebuild it. It only describes what the code in this folder does.

## 1. Overview in plain language

Mingotype shows you some words and measures how fast and how accurately you type them.

1. You pick a mode (time, words, quote, or zen) and a kind of text (english, code, or symbols).
2. The app builds a list of words for you to type.
3. You type. Every key press updates a record of what you typed for each word, and the screen colours each letter: correct, incorrect, or extra.
4. The clock starts on your first key. Once per second the app takes a speed reading, which later becomes the chart.
5. When the time runs out, or you type the last word, the app turns the counts into your score and shows the results.
6. The result is saved in your browser, which is how personal bests and history work.

There is no server. Everything happens in your browser.

## 2. Stack and why each tool was chosen

- **HTML, CSS, and JavaScript, with no framework.** A framework would hide how events, rendering, and state work. Writing it by hand shows all of them.
- **ES modules.** Each file has one job and imports what it needs. The price is that the page must be served over HTTP; opening the file directly does not work.
- **Canvas for the chart.** A line chart is only lines and labels, so `ui/chart.js` draws it directly. There is no chart library to learn or depend on.
- **`localStorage`.** It is the simplest storage that survives closing the tab, with no server needed. It only holds text, so results are saved as JSON.
- **A static server (`python -m http.server`) locally, Vercel online.** The project has no build step, so hosting means serving files.
- **Google Fonts.** Used for the look. If they fail to load, system fonts take over.

## 3. Core concepts used

- **Factory functions and closures.** Modules such as `createTypingEngine` and `createTimer` are functions that declare private variables and return an object of methods. The variables stay hidden, and each call makes an independent copy.
- **Pure functions.** `engine/stats.js` only takes numbers in and returns numbers out. That is why it is easy to test.
- **Callbacks.** The engine does not know about the screen. It calls functions it was given (`onChange`, `onFirstKey`, `onComplete`), and the session decides what to do.
- **State kept as arrays.** The typing state is `targets` (the words to type), `typed` (what you typed for each word), and `index` (which word you are on).
- **Events.** One `keydown` listener on the typing area handles all typing.
- **Wall-clock time.** The timer asks `performance.now()` how much time really passed instead of counting ticks, so a busy or background tab cannot distort results.
- **Targeted rendering.** On a key press only the changed words are redrawn.
- **Defensive reading.** Anything read from `localStorage` is checked before use.
- **Observable store.** `state.js` holds shared app state and tells listeners when it changes.

## 4. The main algorithm: from key press to result

1. **Key arrives.** `ui/keyboard.js` receives `keydown`. Esc, Tab, Enter, and Shift+Enter (zen) are handled there. Every other key goes to `session.handleKeyEvent`, which passes it to the typing engine.
2. **The engine classifies the key** (`handleKeyEvent` in `engine/typingEngine.js`):
   - Backspace deletes a character; Ctrl+Backspace or Alt+Backspace deletes the whole word.
   - Space finishes the current word.
   - A single printable character is typed into the current word.
   - Anything else is ignored. Other Ctrl or Meta shortcuts are left to the browser.
3. **Typing a character.**
   - The character is appended to `typed[index]`.
   - On the first accepted key the engine calls `onFirstKey`.
   - A keystroke is counted, as correct if the character equals the target letter at that position.
   - A word cannot grow past its target length plus 10 extra characters.
   - In words and quote modes, typing the last word exactly completes the test.
4. **Pressing Space.**
   - Ignored if the current word is empty.
   - Counts one keystroke, correct only if the whole word matched its target.
   - Moves `index` forward. In words and quote modes, moving past the last word completes the test.
5. **Redraw.** The session tells the renderer which word indices changed. The renderer rebuilds only those words, gives each letter its state, moves the caret, and scrolls so the active line stays on the second of the three visible lines.
6. **More text in time mode.** When fewer than 40 words remain, 60 more are generated and appended, so the text never runs out.
7. **The clock starts** on the first key. It ticks every 100 ms. Every whole second crossed produces a **sample**:
   - net WPM so far (correct characters only),
   - raw WPM so far (all typed characters),
   - the raw speed of just that second (used for consistency),
   - the number of mistyped keystrokes in that second (used for the error markers on the chart).
8. **The test ends** when the timer reaches the duration, or the last word is completed, or Shift+Enter is pressed in zen mode. The session stops the engine and timer. If at least 0.5 s has passed since the last sample (or no sample exists), it adds a final one.
9. **Scoring** (`engine/stats.js`):
   - `countCharacters` walks the words typed so far. Letters that match count as correct, mismatches as incorrect, letters beyond the word length as extra, and untyped letters in finished words as missed. The space after a word counts as correct only when that word was exactly right.
   - WPM = correct characters ÷ 5 ÷ minutes. Example: 300 correct characters in 60 seconds is 60 WPM.
   - Raw WPM = all typed characters ÷ 5 ÷ minutes.
   - Accuracy = correct keystrokes ÷ total keystrokes × 100. Backspace is not counted.
   - Consistency: take the per-second raw speeds, compute standard deviation ÷ mean (call it `x`), and score `100 × (1 − tanh(x + x³/3 + x⁵/5))`, limited to 0 to 100. For small `x` this is about `100 × (1 − x)`. Example: speeds that alternate between 57 and 63 have a mean of 60 and a deviation of 3, so `x` is 0.05 and consistency is about 95%.
10. **Saving** (`main.js`, then `storage.recordResult`): scored tests are saved. The personal-best key is `mode:amount:content` (with the language added for code). If the new WPM beats the stored best, or none exists, the badge is shown. The entry is added to the front of the history, which is cut to 50. Zen sessions are not saved.
11. **Results screen.** `ui/results.js` builds the numbers, and `ui/chart.js` draws the two lines and error markers on a canvas.

## 5. Code tour: the five files to read

Read them in this order.

### `src/engine/typingEngine.js`
The heart of typing. `createTypingEngine` keeps `targets`, `typed`, `index`, and the keystroke counters in variables that only its inner functions can reach. Read `typeCharacter`, `pressSpace`, and `pressBackspace`, then `handleKeyEvent` which chooses between them. Note `canReturnToPreviousWord`: Backspace may step back into the previous word only if that word was wrong (always in zen). It never touches the DOM; it reports changes through the `onChange` callback.

### `src/engine/stats.js`
All the maths, as small pure functions: `calculateWpm`, `calculateAccuracy`, `calculateConsistency`, `countCharacters`, and `summarizeTest`, which combines them. The header comment states each formula. `tests/stats.test.html` checks these with known numbers.

### `src/engine/session.js`
Runs one test. `createSession` builds an engine, wires its callbacks, and creates the timer on the first key. Read `handleChange` (repaint and top-up text), `takeSample` (one chart point), and `finish` (stop everything, add the last sample, build the result with `buildResult`). A new session is made for every test, so no old timers or state can leak into a new test.

### `src/ui/renderer.js`
Draws the text. `renderWord` rebuilds one word from its target and typed text, using `characterStatus` to pick the class for each letter. `placeCaret` measures the current letter's position and moves the caret there; `scrollToWord` shifts the text up so the active line sits on the second visible line. `withoutTransitions` turns off CSS animation briefly so the first placement doesn't glide.

### `src/storage/storage.js`
Wraps `localStorage` so it cannot crash the app. `resolveBackingStore` tests that storage really works and otherwise uses an in-memory copy. `sanitizeEntry` and `loadData` check every stored field before it is used. `recordResult` compares against the stored best and updates history. Two small helpers, `readJson` and `writeJson`, swallow errors.

`main.js` is the glue: it creates everything and handles navigation and settings. `config.js` holds every constant; if you want to change a duration, a limit, or a colour used by the chart, start there.

## 6. Limitations

- **Typing assumes a standard keyboard.** The engine reads `event.key` one character at a time. Keyboards that use dead keys or input-method editors (some accented or CJK layouts) may not register characters correctly.
- **Content is plain ASCII.** This keeps every character typeable.
- **Screen-reader support is limited.** The typing area is a custom element, as in other typing tests.
- **Two tabs can overwrite each other.** Each save reads and rewrites the whole stored object, so two open tabs can lose one another's latest result.
- **Scores are editable.** `localStorage` can be changed in browser tools, so scores are not tamper-proof.
- **Tested only in headless Chrome** during development, not on real Firefox or Safari.
- **Phones are blocked.** Below 600 px width the app shows a message instead of the test.
- **Two files are longer than the 200-line guideline:** `src/main.js` and `src/data/sentences.js` (mostly data).
- **No automated test run.** The tests are pages you open in a browser.
