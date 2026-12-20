1. What the app does

dheba.maru is a money tracker for income and expenses in NPR. It works offline, and everything is saved on your phone. You type an amount, turn the wheel to pick a tag like Food or Petrol, pick eSewa, Cash or Bank, and press Enter. That takes a few seconds on one screen. Reports and Statement are for looking back.

2. How it works

Saving. Each entry is a small object: id, ts (time), date, type (e or i), amount, tag, remark and method. All entries go into localStorage as one JSON list, and settings are stored separately. store.js is the only file that touches localStorage. Every change saves immediately.

Balance. It is never stored. It's startBalance + income − expenses, worked out each time it's needed.

Reports. Pick a period (Today, Week, Month or Custom). The app works out the start and end dates, keeps the entries between them, then adds up income and expense. It groups expenses by tag and by payment method. It also builds one total per day, with zeros for empty days, for the bar chart. The savings goal compares this month's net against how much you need to save each month to reach the target by the deadline.

3. Key ideas
Click-wheel: the code takes the angle of your finger around the dial centre and adds up the small changes. Every 30° of turning moves one tag. Math.round means you must pass the half-way point before the tag changes, so it doesn't flicker. mod wraps the list around at both ends.
Local dates: localDate uses the phone's date getters, because the UTC date is wrong in Nepal before 05:45.
localStorage: it keeps data on your phone's browser, per domain. Bad data is copied to a backup key before anything is overwritten.
CSV: fields with commas, quotes or line breaks are wrapped in quotes, with inner quotes doubled. Remarks starting with =, +, - or @ get a leading ' so Excel won't run them. Import skips bad rows and duplicate ids, and never overwrites what you have.
Service worker: it saves all the app files on first load, then serves them from the cache so the app works offline. Changing the cache name ships an update.

## 1. `normalizeDelta`
Without it, crossing the left side of the dial makes the angle jump from +180° to −180°. The code reads that as a full turn the other way, so the tag jumps about 12 steps in one move. With it, the jump becomes a small normal step.

## 2. `indexFromAcc(0, -0.6, 11)`
It returns **10**, which is **Others**.
- −0.6 rad is about −1.15 steps, which rounds to −1.
- In JS, `-1 % 11` gives `-1`, which isn't a valid index.
- `mod` fixes that by wrapping around, so −1 becomes 10.

## 3. `localDate`
`toISOString()` gives the UTC date. Nepal is 5 hours 45 minutes ahead of UTC. So between 00:00 and 05:45 in Nepal (for example 04:00), UTC is still the previous day, and the date would be wrong. The local getters use the phone's own date.

## 4. `balance`
1000 + 500 − 200 = **1300**. If it were stored, every add, undo, edit, delete and import would have to update it too. Miss one and the balance no longer matches the entries. Computing it each time means it can't go out of sync.

## 5. `goalStatus`
For `net = 7`, `monthlyNeed = 10`, the status is **warn**. 7 is below 10, so it isn't ok. 70 ≥ 70, so it reaches the warn line. Comparing whole numbers avoids decimal rounding errors that can make `0.7` come out as 0.6999… in a `ratio >= 0.7` test.

## 6. The `quoteField` bug
A remark with a line break wouldn't get quotes. `parseCsv` would treat the break as the end of the row and split one entry into two. The second piece has the wrong columns, so import skips it as invalid, and the remark is cut short.

## 7. `=SUM(A1)`
- **Exported:** `'=SUM(A1)`
- **Imported:** `=SUM(A1)` (the apostrophe is removed)

The apostrophe stops Excel from running the text as a formula. Without it, a remark like this could run commands inside the spreadsheet.

## 8. Service worker and `CACHE`
The user keeps seeing the **old** `app.css`. The handler is cache-first: it finds the file in the cache and never asks the network. After you bump the name to `v2`, the new worker caches the fresh files, `activate` deletes the old `v1` cache, and `clients.claim` makes it take over. The user gets the new version on the next load or reload.

## 9. `JSON.parse` failing in `store.js`
`load` saves the broken text into `dm:v1:backup` (only the first time) and starts with an empty list. It doesn't just use an empty list because the next save would overwrite the old data. The backup means the data can still be recovered by hand.

## 10. `removeEntry` returning the index
Undo needs to put the entry back in the **same place**. If it went to the end of the array, the Statement would show it at the top, as if it were the newest entry. An old entry would then appear above today's, and the date headers would repeat or look wrong.