# dheba.maru

An offline money tracker for income and expenses in NPR. Fast to log, rich to review. You type an amount, turn a click-wheel to pick a tag, and press Enter. One screen, one thumb, no scrolling.
> See [UNDERSTOOD.md](UNDERSTOOD.md) for what I learned from this one.

The name is Newari wordplay, roughly "I have no money".

Day 5 of "Vibe, Then Verify".

**Live:** https://dhebamaru.vercel.app/

## Screenshots

| Entry screen (wheel in use) | Reports |
|---|---|
| ![Entry screen with the tag arc open and the click-wheel](src/screenshot1.png) | ![Reports with category list, pie chart and daily bars](src/screenshot2.png) |

## What it does

| Screen | What you get |
|---|---|
| First run | One small sheet for your starting balance. You can skip it. |
| Entry | Keypad, Expense/Income toggle, click-wheel for the tag, eSewa / Cash / Bank slider, optional remark, Enter to save. The latest entry shows with Undo. |
| Statement | All entries grouped by date, newest first, with your balance on top. Tap a row to edit or delete it. |
| Reports | Today, Week, Month or Custom. Income, expenses and net. Savings goal progress. Spending by tag, pie chart, daily bars and a by-payment-method table. |
| Settings | Starting balance, savings goal, custom tags (add, rename, hide), CSV export and import, haptics, click sound, dark or light theme. |

## Tech stack

- Plain HTML, CSS and vanilla JavaScript (ES modules). No framework, no build step, no npm packages, no backend.
- All data is saved in `localStorage` on your device.
- No web fonts and no CDN. Nothing is loaded from the internet.
- `sw.js` is a small service worker, so the app works offline after the first visit. It can be installed as an app.

## Run it

ES modules and the service worker need a web server, so do not double-click `index.html`.

```bash
python -m http.server 8000
# open http://localhost:8000
python verify.py     # checks the project is valid
```

Deploy: put the folder on Vercel as a static site (no build command, no output folder).

## Folder map

```text
index.html            the page shell
manifest.webmanifest  install settings (name, icons, colours)
sw.js                 offline support (bump CACHE when you deploy a new version)
styles/               tokens.css (colours, fonts), app.css (layout and components)
src/main.js           app state, hash routing, service worker registration
src/store.js          localStorage, schema version, migration
src/money.js          formatting, local dates, balance, savings goal, tag lists
src/reports.js        period ranges and totals
src/csv.js            CSV export and import
src/wheel.js          click-wheel angle maths and touch handling
src/feedback.js       haptics and click sounds
src/charts.js         SVG pie and bar charts
src/ui.js             toast, bottom sheet, keys, small helpers
src/views/            entry, reports, statement, settings screens
src/screenshot*.png   screenshots used in this README
assets/logo/          app icon and logo files
assets/sample-data.csv  25 sample rows for testing import and reports
verify.py             the single check script
```

## How it works

### 1. Saving entries (`src/store.js`)

Each entry is one small object:

```text
{ id, ts, date, type: 'e' | 'i', amount, tag, remark, method }
```

All entries are one JSON list in `localStorage`. Settings are stored under a separate key. Every change is saved right away. Money is always a whole number of rupees.

The **balance is never stored**. It is worked out each time: `starting balance + income - expenses`. That way undo, edit, delete and import can never leave it wrong.

### 2. The click-wheel (`src/wheel.js`)

The wheel does not read where your finger is. It reads **how far you have turned**.

```text
Finger goes down → remember its angle around the dial centre
        ↓
Finger moves → add the small angle change to a running total
        ↓
Every 30 degrees of total turn = one tag step
        ↓
Index = (start index + steps) wrapped around the tag list
```

- The angle from `atan2` jumps from +180 to -180 on the left side. `normalizeDelta` folds each change into a small value so that jump does not move the tag.
- `Math.round` means you must pass the half-way point before the tag changes, so the dial does not flicker on a boundary.
- A `mod` function that is never negative wraps the list at both ends (-1 becomes the last tag).
- A tap (under 6 px and 250 ms) moves one tag forward. Arrow keys also work.
- While your finger is on the wheel, the number keys dim and ignore taps.

### 3. Dates in Nepal (`src/money.js`)

Nepal is UTC+5:45. `toISOString()` gives the UTC date, which is still "yesterday" before 05:45 in the morning. So the app only uses `getFullYear`, `getMonth` and `getDate` through one helper, `localDate`.

### 4. Reports (`src/reports.js`)

- Pick a period and the app works out a start and end date. Week runs Sunday to Saturday. Month ends on its real last day.
- Entries between those dates are totalled into income, expense and net.
- Expenses are grouped by tag, biggest first, with count and percent. Zero rows are dropped.
- The daily bars use one value per day, with zeros for empty days.

### 5. Savings goal (`src/money.js`)

```text
monthsLeft  = months until the deadline (at least 1)
monthlyNeed = (target - balance) / monthsLeft, rounded up
net         = income - expense this month
status      = net >= need → ok   |   net >= 70% of need → warn   |   else bad
```

The home screen shows this as a 2 px coloured line under the header. Reports shows the progress bar and a line of text, so the status is never colour only.

### 6. CSV (`src/csv.js`)

- Columns: `id, date, time, type, amount, tag, remark, method`. The file starts with a BOM so Excel reads it correctly.
- Fields with commas, quotes or line breaks are wrapped in quotes, and inner quotes are doubled.
- Remarks starting with `=`, `+`, `-` or `@` get a leading `'` on export so Excel will not run them as formulas. Import removes it.
- Import skips bad rows and ids it already has. It never overwrites your data. Unknown tags become custom tags.

### 7. Offline (`sw.js`)

On first load the service worker saves every app file. After that it serves from the cache first, so the app opens with no internet. To ship an update, change the `CACHE` name (`dheba-maru-v1` to `v2`). The old cache is deleted when the new one activates.

## Edge cases handled

| Case | What happens |
|---|---|
| Empty or corrupted storage | Defaults are used. Bad text is copied once to a backup key, not overwritten. |
| localStorage blocked or full | The app works for the session and shows one warning toast. |
| Amount of 0 | The display shakes and nothing is saved. |
| More than 9 digits | The display shakes and the digit is ignored. |
| Double tap on Enter | Enter is locked for 300 ms. |
| Hidden tag on old entries | The old entries still show the tag name. |
| No entries in a period | Reports shows a friendly message and a button to log one. |
| No savings goal | The home status line is hidden. |

## Data on your phone

Your data lives in that browser, on that domain only. Entries on your laptop will not show on your phone. Use Export CSV and Import CSV in Settings to move them. Changing the website address later also starts with empty data, so export first.

## Prompts used

1. **Day 5 build prompts** (three docs): context and product spec, design, and technical requirements. They produced everything in this folder.
