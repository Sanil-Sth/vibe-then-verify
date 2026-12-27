# What I understood: Online Notepad (Day 9)

## The big idea

It is a plain-text editor that runs entirely in the browser. There is no server and no database. Notes are saved in the browser's `localStorage`, so they stay on that device and browser.

## How one keystroke travels

1. I type in the `<textarea>`.
2. `editor.js` records an undo step (if a new burst of typing started) and sends the text to `state.js`.
3. `state.js` updates the note and announces `text:changed`.
4. Autosave, the status bar and the find panel hear it. Each waits for a short pause before doing its work.

## Concepts

- **One source of truth.** All notes, tabs and settings live in one object in `state.js`.
- **Events (publish and subscribe).** Modules announce changes and others listen, so the tabs code does not need to know how the status bar works.
- **Debouncing.** A timer restarts on every change, so autosave runs 600 ms after I stop typing and not on every key.
- **Own undo stack.** Setting `textarea.value` from code breaks the browser's undo, so the app keeps past and future lists for each note. Typing is grouped until an 800 ms pause.
- **Find highlighting.** A textarea cannot colour part of its text. A `<pre>` with the same font and padding sits behind it and draws the `<mark>` boxes.
- **Regular expressions.** Plain searches are escaped first, so `.` means a real dot. A zero-length match moves the position forward by one to avoid an endless loop.
- **Validating saved data.** Stored JSON is checked on load. Unusable data is replaced with a fresh note instead of crashing the app.
- **Storage limits.** If saving fails, it retries without version history.

## Security basics

- Note text is escaped before it goes into `innerHTML`, so typing `<script>` shows as text and does not run.
- The app has no login, no API keys and sends no notes to a server.
- Notes are not encrypted. Anyone using the same browser profile can read them.

## Limits

- Plain text only, with no bold or italics.
- Undo is lost on reload. Version history is kept (last 20 snapshots per note).
- Clearing site data deletes the notes.

## Explain it back
 
## 1. Why does the app need a local server instead of opening `index.html` directly?
 
The JavaScript is split into many files that `import` each other (ES modules). Double-clicking `index.html` opens it as a `file://` address, and browsers block those imports for safety. A local server gives it an `http://` address, so the files can load.
 
## 2. Why does it keep its own undo stack?
 
The browser can undo your typing, but it loses track when *code* changes the text, for example with "Replace all". So the app saves its own list of earlier versions. Undo goes back one step, and redo goes forward again.
 
## 3. What happens when storage is full?
 
The browser only gives a website a small space, about 5 MB. If saving fails, the app tries again **without the old version history**, because your current notes matter more. If that works, it tells you history was cleared. If it still fails, it says it could not save.
 
## 4. Why is `escapeHtml` needed in `highlights.js`?
 
To highlight search results, the app puts your note text into the page as HTML. Without escaping, text like `<img ...>` would be treated as real code and could run something harmful. `escapeHtml` turns `<` into `&lt;`, so it only *shows* as text.
 
## 5. How does autosave avoid saving on every key press?
 
It uses a timer. Each key press restarts a 600 ms countdown, and the app saves only when the countdown finishes, meaning you have paused. This is called **debouncing**. It also saves right away if you hide or close the tab while a save is waiting.
 
| Keyword | Meaning |
| --- | --- |
| Server | So the files can load |
| Undo | Code changes break the browser's undo |
| Full | Drop history first |
| Escape | Text must not become code |
| Timer | Save after a pause |
 