# Nishu: The Nishu Times

A static English vocabulary web app with a vintage newspaper look. One word a day, matched to your level, plus a loud Gen Z slang supplement.
This site was built on the request of my friend "Nischal Karki" hence, the name "NISHU".

Day 4 of "Vibe, Then Verify".
> See [UNDERSTOOD.md](UNDERSTOOD.md) for what I learned from this one.

## Screenshots

| Welcome | Front page |
|---|---|
| ![Welcome screen with the TV-head hero art and the subscribe form](src/screenshot01.png) | ![Front page with the word of the day as the headline](src/screenshot02.png) |

![Gen Z supplement: tabloid slang headline tiles on salmon paper](src/screenshot03.png)

## What it does

| Screen | What you get |
|---|---|
| Welcome | A "subscribe free" form. Your name is saved on your device. |
| Daily quiz | A 20-question adaptive placement test. Gives you a level from 1 to 10 with one decimal. |
| Rating | A "market report": your number, the change since last time, and an editor's note. |
| Front page | The word of the day as the headline: pronunciation, Listen button, meaning, example, synonyms, antonyms, origin. |
| Gen Z supplement | 100 slang terms as headline tiles. Tap to flip. A random-term button. |
| Retest | Available every 14 days. Your level moves gradually. |

## Tech stack

- Plain HTML, CSS and vanilla JavaScript (ES modules). No framework, no build step, no backend, no API.
- Progress is saved in `localStorage`. Pronunciation uses the browser's Web Speech API.
- Fonts from Google Fonts (Anton, Libre Baskerville, Special Elite). Nothing else is loaded from the internet.
- `sw.js` is a small service worker so the app works offline after the first visit.

## Run it

ES modules and `fetch` need a web server, so do not double-click `index.html`.

```bash
python3 -m http.server 8000
# open http://localhost:8000
python3 verify.py     # checks the project is valid
```

Deploy: put the folder on Vercel as a static site (no build command, no output folder).

## Folder map

```text
index.html            the page shell
sw.js                 offline support (bump CACHE when you deploy a new version)
styles/               base.css (colors, fonts), components.css (buttons, tiles...), screens.css (layouts)
src/main.js           hash routing and the six screens
src/test.js           adaptive test and rating update
src/words.js          word-of-the-day pick
src/storage.js        localStorage, dates, streak
src/speech.js         pronunciation
assets/               images (renamed, compressed)
data/                 words.json, slang.json, config.json
verify.py             the single check script
```

## How the algorithms work

### 1. The adaptive placement test (`src/test.js`)

The test keeps one number: your **estimate**. It starts at `start_level` (5).

```text
Show a word near the estimate
        ↓
Correct?  yes → estimate goes UP by the step
          no  → estimate goes DOWN by the step
        ↓
Make the step smaller (x 0.75, never below 0.3)
        ↓
Repeat for test_length (20) questions
```

- The first step is a quarter of the scale (2.25). Then it shrinks. This is the same idea as a **binary search**: big jumps first, then smaller and smaller adjustments as you close in on the answer. The step shrinks gently (0.75, not 0.5) so one lucky early guess can still be corrected.
- The next word comes from the level nearest the estimate (round 6.4 to level 6). If that level has no unseen words, the test looks one level away, then two, and so on.
- A word is never asked twice: every asked id goes into a `Set`.
- Each question has four options: the real meaning plus the three `quiz_options`, shuffled.
- At level 1 or 10 the estimate is clamped, so it simply stops moving.

**Final rating** = the average of the last 8 estimates, clamped to 1 to 10 and rounded to one decimal. Averaging smooths out luck. Example: you keep answering correctly around level 7 and the last 8 estimates average 6.84, so your result is 6.8.

### 2. The rating update (Elo-style blend)

```text
first test:  rating = test result
retest:      new rating = old + 0.4 x (test result - old)
```

Example: old 6.0, test 8.0. New = 6.0 + 0.4 x 2.0 = **6.8**. One lucky test cannot jump you all the way to 8.0. If you keep scoring high, your rating keeps climbing toward it. The weight 0.4 is `BLEND_WEIGHT` in `src/test.js`.

### 3. How the word of the day is picked (`src/words.js`)

1. If a word was already picked for today's date, return it. That is how it stays the same all day.
2. Otherwise build the pool: words with difficulty from your rating up to rating + `daily_band_above` (1) that you have not seen.
   Rating 6.4 gives 6.4 to 7.4, so level 7. Rating 7.0 gives levels 7 and 8.
3. If the pool is empty, widen the band by 1 level on each side, and repeat.
4. If you have seen every word, start a new cycle.
5. Choose one word from the pool using a hash of the date, then save it. Same date always gives the same pick.

### Edge cases handled

| Case | What happens |
|---|---|
| Empty or corrupted storage | Defaults are used and you start at the welcome screen |
| Rating of 1 or 10 | Estimate and rating are clamped; the band just has fewer levels |
| No unseen words in the band | The band widens (rule 3 above) |
| Browser without speech support | The Listen button is not shown |
| Offline | The service worker serves the cached app and data |
| localStorage blocked | The app works for the session but will not remember you |
| Retest too early | The retest screen shows days left and a disabled button |

## Prompts used

1. **Day 4 full build prompt** ("Nishu: Full Build Prompt"): one prompt with the project brief, image roles, data rules, six wireframes and the required output. It produced everything in this folder.

Earlier prompts for the art, the word and slang data and the wireframes are not recorded here. Add them if you want the log to be complete.
