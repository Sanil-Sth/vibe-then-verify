# Day 10: sanilverse

> Part of **Vibe, Then Verify**: 30 days of vibe coding, with every project explained. See [UNDERSTOOD.md](UNDERSTOOD.md).

**Live:** https://sanilverse.vercel.app  
**Stack:** HTML, CSS, vanilla JavaScript (ES modules). No build step.

A gallery of my projects. Cards orbit slowly on the first screen, settle into a grid as you scroll, and grow into a larger view when clicked.

<!-- Demo video: edit this file on github.com, drag your MP4 onto this line, and delete this comment. -->

## Run it

Browsers block modules and `fetch` on `file://`, so use a local server:

```sh
python -m http.server 8000     # then open http://localhost:8000
npm test                       # checks projects.json
```

## Files

| File | Job |
|---|---|
| `index.html` | Page structure |
| `css/style.css` | All styling, hover and entrance |
| `js/main.js` | Loads the data and starts everything |
| `js/cards.js` | Builds each card and grid slot |
| `js/layout.js` | Positions and orbit numbers |
| `js/motion.js` | Orbit, parallax and scroll |
| `js/dialog.js` | The opened project view |
| `js/title.js` | Typewriter title |
| `projects.json` | The project list |

## Add a project

1. Put a 16:10 screenshot (and an optional muted MP4) in `assets/<name>/`.
2. Add an entry to `projects.json`: `name`, `desc`, `url`, `shots`, and optionally `video` and `repo`.
3. Run `npm test`.
4. Past 11 projects, add a row in `js/layout.js`, or two cards will share a spot.

## How it works

- Each card is one link that is positioned over the page. A hidden grid below holds its landing spot.
- Orbit: `x = home + cos(angle) * radiusX`, `y = home + sin(angle) * radiusY`.
- Scroll gives a number from 0 to 1, and each card is placed that far between floating and grid.
- Only `transform` and `opacity` change per frame.

## Debugging

| Problem | Check |
|---|---|
| Blank page | Are you on `http://`, not `file://`? Read the browser console. |
| "could not start" | `projects.json` has a typo or is missing. |
| Image or video missing | `npm test` names the file. Paths are case-sensitive once deployed. |
| Cards in odd places | The numbers in `js/layout.js`. |
| Nothing moves | Is "reduce motion" turned on in your system? |

## Deploy

On Vercel, import the repo and set **Root Directory** to `day-10-sanilverse`. No build command is needed.

## Prompts

Built with Claude. The main prompts, shortened:

1. Make a gallery for all my projects, using my two reference videos: floating windows that open the project, then a clean grid on scroll.
2. Screenshots are fine; on hover, add a subtle changing effect.
3. Hide the grid text until the cards land, and add a small "scroll for more".
4. Extract screenshots and links from my challenge repo into assets and JSON.
5. Cream background, typewriter title, GitHub logo, and short clips for the games and tools.
6. Polish the motion: fixed depth layers, consistent easing, hover lift and an opening view. Keep the design.
7. Use a slow circular orbit for each card, pausing on hover, with no spinning.
8. Make it Day 10, with code that is easy to read and debug.
