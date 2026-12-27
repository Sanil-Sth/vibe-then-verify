# tern

A career quiz for CS and IT students in Nepal: answer short questions, get a ranked list of IT careers with the reasons each one matched.
> See [UNDERSTOOD.md](UNDERSTOOD.md) for what I learned from this one.

![Welcome Screen](screenshot1.png)

![Scale question](screenshot2.png)

![Results](screenshot3.png)

**Live:** · Built with Claude · 4~h · 8~ prompts 3~sessions

## Run it

ES modules and `fetch` do not work from a `file://` address, so serve the folder with any local server. From a fresh clone of the repo:

```
cd day-02-tern
python -m http.server 8000
```

Then open http://localhost:8000 in a browser. There is no build step and nothing to install.

To check the scoring maths on its own (needs Node 18 or newer):

```
node tests/engine-test.mjs
```

## How it works

**Stack:** HTML, CSS and vanilla JavaScript (ES modules). No dependencies. Fonts (Fraunces and Inter) load from Google Fonts when online; offline the page falls back to Georgia and the system sans.

**Files:** `js/engine.js` holds all scoring and has no DOM code. `js/data.js` loads the JSON, `js/storage.js` saves progress to `localStorage`, `js/ui.js` builds the HTML and `js/main.js` connects them. The questions and career profiles live in `data/career-quiz-data.json`.

**Key ideas:**

1. **Trait weights.** The data has 15 traits (build, visual, logic, data and so on). Each answer option carries small weights such as `visual: 2, build: 1`. For scenario and multiple-choice questions the engine subtracts the average weight of all options for each trait, so picking the non-visual option counts as *less* visual, not neutral. Scale answers 1 to 5 become -1, -0.5, 0, 0.5, 1 and are multiplied by the weights.
2. **Normalizing.** For each trait the engine adds up the user's totals and divides by the largest total possible from the questions answered so far. That gives a value from 0 to 1, where 0.5 means no information. Skipped questions add nothing.
3. **Cosine similarity.** Each career has a 0 to 4 profile per trait. Both the user's vector and the career's (divided by 4) are centered at 0.5, then compared with cosine similarity. Centering means that disliking something a career does not need also counts as a match.
4. **Ranking and reasons.** Careers are sorted by cosine score and the top 5 are shown. The "why it matched" text lists the traits where the user's and the career's centered values agree most strongly (up to three).
5. **Percent shown.** The bar and percentage are `(cosine + 1) / 2`. It is a display scale, not a probability.

6. **Picking more questions.** After Level 1 (and again after Level 2) the picker takes the user's top 8 careers. For each deep question it adds up, over all traits, the question's weight on that trait times the standard deviation of that trait across the 8 careers. A question scores high when it touches traits where the leading careers differ most. The picker then takes the best 30, one at a time, multiplying a question's score by 0.9 for each question already picked whose heaviest trait is the same. It never offers an answered question, and a skipped one only comes back if fresh ones run out.
7. **Confidence line.** The gap between the #1 and #3 cosine scores. A gap of 0.10 or more shows "Your top match is clear." A smaller gap shows "These are very close, answering more will help."

**Flow:** welcome screen with a name field, then Level 1 (the 30 core questions in file order, one per screen). The results page shows the ranking, the confidence line, a "why this matched" card for the selected career, and a prompt for 30 more questions. Levels 2 and 3 are optional. When no questions are left, the page shows the final ranking and says more questions would not change it. Progress (answers, level, question lists, skips) is saved in `localStorage`. Back changes the previous answer, Skip leaves a question unanswered (it adds nothing to the scores), and Start over deletes the saved progress. Keys: the number keys or arrow keys pick an answer (left and right for this-or-that and scale, up and down for multiple choice), and Enter continues. Every answer is also tappable. On screens narrower than 760px, Back, Skip and Continue sit in one bar at the bottom. With `prefers-reduced-motion` on, the fade between questions and the progress animation are turned off. The footer carries a one-line disclaimer: no liability is accepted for decisions made from the results.

## Prompts

Reconstructed from this chat. The first prompt was a long specification, summarized here.

1. (reconstructed) One long specification: build tern for day 2 of "Vibe, Then Verify", with attached JSON data, a design brief, five wireframes and a logo. It listed the features, the six algorithms, the UI rules, the folder layout, the README sections and the rules (plan first, three phases with a zip after each, do not write UNDERSTOOD.md, do not change the questions or profiles).
2. Claude read the attachments and replied with a plan only. It flagged that the logo zip held PNGs and not an SVG, that the wireframe adds a name field and a Skip button, and that the wireframe's "Nepal demand" has no field in the data.
3. `go`
4. `go for phase 2`
5. `go for phase 3`

Failures so far: my first picker test failed because of a bug in the test (it reused answers that already covered the whole deep pool), not in the picker, and was fixed. In Phase 3 my keyboard test found a real bug: with focus on an answer card, Enter re-selected that card instead of continuing. I fixed it (focus now follows the chosen card, and Enter on a selected card continues). Also, the first simulated-user test ranked the right career #1 for 20 of 26 careers after Level 1, while the design brief reports 21 of 26. The brief does not say how its simulated users answered, so the two numbers are not directly comparable.

## Limits

- Career profiles are my estimates from job listings and role descriptions, not measured data.
- The simulated-user test only proves the mechanics work. The simulated users are built from the same profiles used for scoring, so it says nothing about whether real students get good advice.
- Evidence is thin for game developer, product manager, IT project manager, IT educator/researcher, database administrator, SOC analyst and penetration tester. The data marks these `medium` or `low` confidence.
- The deep pool has 60 questions and Levels 2 and 3 take 30 each, so together they use every deep question. The picker decides which 30 come first, not which questions are skipped. Only skipped questions can leave some unasked.
- The confidence threshold (0.10) was picked from where the gaps of simulated users after Level 1 split into a low group and a high group. Real students may need a different cut-off.
- In simulation the right career was #1 for 20, 24 and 24 of 26 users after Levels 1, 2 and 3, and in the top 3 for all 26 each time. The closest pairs still blur (Network and System Administrator, Data Engineer and ML Engineer).
- The percentage on each bar is a display scale, so a 75% match does not mean a 75% chance of anything.
- The look was checked against the wireframes by eye in a headless Chromium at 1280px and 390px wide, not in real phones or other browsers. The sandbox was offline, so I saw the Georgia fallback and not Fraunces and Inter.
- Progress is saved only in this browser. Clearing site data or using another device starts fresh.
