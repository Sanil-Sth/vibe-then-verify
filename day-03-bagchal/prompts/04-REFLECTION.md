# Reflection: Bagchal

This is written by the assistant that did the build, from what happened in the build session. It is not my own voice yet. Edit it, and add your own view.

## What worked

- **Splitting the rules from the screen.** The engine (`board.js`, `rules.js`) has no screen code, so 53 tests could check moves, jumps, captures and the end of the game before any UI existed. When the UI was built later, no rule bugs showed up there.
- **Working in stages and stopping after each.** Each stage ended with something that ran, which made problems easy to place.
- **Checking in a real browser.** Playwright scripts checked sound, animation, keyboard control, text contrast and touch-target sizes. These found real problems (see below) that unit tests cannot see.
- **Measuring the AI instead of guessing.** Baje was measured against Raju: as tigers 100 wins out of 100; as goats 96 wins and 4 draws. The slowest depth-4 move was about 12 ms, so depth 4 stayed.
- **Planning first.** The spec fixed the rules, scoring, screens and look before any code, so the build had few open questions.

## What broke

| Problem | Cause | Fix |
|---|---|---|
| `node --test tests/` failed on Node 22 with `Cannot find module` | Newer Node treats `tests/` as a file, not a folder | Changed to a bare `node --test` (you approved this; it is in the TRD). Only tried on Node 22. |
| White rim around pieces and portraits | Art came with a white background | Flood fill from the corners, then pull the edge in 2 px (see `docs/ASSETS.md`) |
| Pieces looked slightly oval | Source circles were about 2.7% wider than tall | Crop tight, stretch to an exact square, then resize |
| Notch where the code-drawn frame lines met the corner ornaments | Flat lines drawn in code did not match the ornament's rounded line ends or its bevel | Cut a strip out of the ornament's own straight line and stretch it along each edge (see `docs/ASSETS.md`) |
| History screen showed `[object HTMLDivElement]` | A nested list was passed to the DOM helper | The helper now flattens nested lists |
| Big square box on a clicked board point | Browser default focus ring on an SVG circle | `outline: none` for mouse focus, a gold ring kept for keyboard focus |
| Buttons only 38 px high | Missed the 44 px touch target | `min-height: 44px` |
| First README screenshot showed a bad game and the focus box | I took it before fixing the focus box and used Baje | Retaken after the fix, against Raju |

## Where the AI was wrong or misleading

- The spec's own test script (`node --test tests/`) did not work on Node 22. It showed up when the tests were actually run, not from reading the spec.
- My first brass frame (flat lines drawn in code) looked wrong when zoomed in.
- Its first attempts at removing the white background left a rim. It only looked right once checked on a grey and a wood background.
- A timing-based animation check failed once. The animation was fine; the check sampled too late. A wrong check can look like a wrong app.
- The docs and test counts were written from memory of the work. They were re-checked against the code and the test output before finishing; do the same for anything you change.
- The Nepali text and the extra speech lines are AI drafts. They may sound unnatural or use the wrong level of politeness. They are not verified.

## What I would do differently

- Take screenshots and look at them at every stage, not only at the end. The focus box and the lopsided game were visible for a while.
- Log prompts as they are sent. The long kickoff messages could not be quoted word for word here, because the build session was compacted partway through.
- Decide on hosting early, so the project has a live link or demo link when it is finished.

## What I learned (concepts, not just tools)

- A board game is a **graph**: points are nodes, lines are edges. Diagonals exist only from points where row + column is even.
- **Immutable state** makes Undo simple: keep the old states and go back to one.
- **Minimax with alpha-beta** looks ahead and cuts off branches that cannot matter. The evaluation function decides what "good" means, and it is a guess that has to be measured.
- **Extraction is not validation, and a passing test is not a finished product.** Unit tests, browser checks and a real person looking at it find different problems.
- Things that are only judged by eye (wood tone, sound, Nepali wording) stay unverified until a person checks them.

## Time: planned vs actual

- **Planned:** the spec planned this as a deep-tier project of roughly 7 to 8 hours.
- **Actual:** I do not have a reliable clock for the build session, so I am not putting a number here. Take the real figure from `log.md` (your file) and add it here.
