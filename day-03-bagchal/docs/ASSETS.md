# Assets

All artwork for Bagchal, where it came from, and what the build did to it.

## Where the art came from

The pieces, board wood, corner ornament and the two character portraits were **generated with a GPT image model** during the planning session, then filtered and iterated on by hand. Two early versions were rejected:

- `tiger-v1-too-cluttered`: too much detail (whiskers, fangs, fur edges). It would blur at small size.
- `board-wood-v1-too-orange`: strong orange with heavy dark bands. The gold lines and the dark tiger would have been lost on it.

*(The exact model name and the image prompts are not recorded in this repo. They belong in `prompts/03-PROMPTS.md` once the owner adds them.)*

**The original full-size PNGs (about 20 MB) are not in this repo.** The repo only holds the small optimised copies in `src/img/`. To rebuild them, keep the originals somewhere else and run:

```bash
pip install pillow numpy
python tools/optimize_assets.py /path/to/assets
```

`tools/optimize_assets.py` is a dev tool. The game does not need Python.

## Design rule

**Wood and gold live only on the game itself:** the board, the pieces and the corner ornaments. The rest of the interface is flat and calm, with a dark or light background and one saffron accent. The layout is borrowed from a chess site (board in the centre, player cards above and below, a panel on the right, a slim rail on the left). The look, colours and icons are not.

## What is in `src/img/`

| File | Made from | Size in the game | Notes |
|---|---|---|---|
| `tiger.webp` | `pieces/tiger.png` | 256 px, quality 90 | Dark walnut disc, gold tiger face, thin brass ring. Round, transparent corners. |
| `goat.webp` | `pieces/goat.png` | 256 px, quality 90 | Pale maple disc, brown goat head, thin brass ring. |
| `raju.webp` | `characters/raju.png` | 512 px, quality 85 | Easy opponent. About 10 years old, sage-green circle. |
| `baje.webp` | `characters/baje.png` | 512 px, quality 85 | Hard opponent. About 75 years old, dhaka topi, deep maroon circle. |
| `board-wood.webp` | `board/board-wood.png` | 1200 px square, quality 80 | The playing surface. No transparency. |
| `corner-gold.webp` | `board/corner-gold.png` | 400 px, quality 90, keeps transparency | Brass lotus ornament, drawn for the top-left corner and mirrored into the other three in code. |
| `brass-h.png`, `brass-v.png` | the straight part of the ornament's own double line | 4×100 and 100×4 px | See "The brass frame" below. |
| `favicon.png` | the tiger piece | 64 px | Browser tab icon. |
| `apple-touch-icon.png` | the tiger piece | 180 px | Home-screen icon on iPhones. |

The whole set is about 461 KB, well under the 1 to 2 MB target.

## What the build did to the originals

**1. Round crop.** The originals are round pictures on a white square. The script finds the circle by looking for pixels that are not white (the "not white" cut-off is 190 out of 255, set low on purpose because the originals have a faint grey shadow that should not count as artwork), crops to it, and makes the corners transparent.

**2. Stretch to a square.** I measured the circles and found them about **2.7% wider than they are tall**, and not centred in the canvas. If they were just resized, the pieces would look slightly oval in the game. So each circle is cropped tight and stretched to an exact square, then resized. The script stops with an error if width and height differ by more than 6%, which would mean something is wrong with the file.

**3. Removing the white background.** My first attempts left a thin white rim around the pieces and portraits. The final method is a flood fill that starts at the four corners and removes only the white that is connected to the outside (tolerance 60), then pulls the edge in by 2 pixels. I checked the edges on both a grey and a wood background.

**4. Resizing without halos.** Images with transparency are resized with their colour multiplied by their transparency first ("premultiplied alpha"), so no light or dark fringe appears at the soft edges.

## The brass frame

The corner ornament picture holds each corner and only the start of its two gold lines. My first version joined the four corners with flat lines drawn in code. A zoomed screenshot showed a notch where those lines met the ornament's rounded line ends, and the code-drawn lines had no bevel or dark edge.

The fix: cut a thin cross-section out of the ornament's own straight line (averaged over a 64 px window to remove noise), and stretch it along each edge of the board. The board draws these strips on top of the ornament and fades each strip in over about 4 board units, so the start of the strip cannot be seen. The result matches the ornament's own metal exactly.

## The wood

The wood picture is shown with a flat dark overlay (`--board-tint` in `src/css/board.css`, 16% brown-black) that calms the grain streaks. The spec also allowed making the wood 8 to 10% lighter if the tiger needed more separation. **I did not lighten it.** I judged the tiger against the wood by eye in screenshots and it read clearly. I have not measured it, and have not seen it on a real phone.

## Made in code, not images

| Item | How |
|---|---|
| Board lines, points, diagonals | SVG, drawn from the engine's neighbour table, in two styles (`inlay` and `engraved`, switched by `LINE_STYLE` in `board-view.js`, or `?lines=` in the address) |
| Move highlights, selection lift, last-move marker, capture ring, hint ring | SVG and CSS |
| Buttons, icons, panels, cards, counters | CSS and small inline SVG icons |
| Page background | A flat colour (dark charcoal, light off-white) |
| Logo | Text: "Bagchal" and "बाघचाल" |
| Sounds | Generated with the Web Audio API (no audio files) |
| Fonts | Mukta from Google Fonts, which has Devanagari |

## Please check

- **Baje's clothing.** The dhaka topi pattern and daura collar were checked by the project owner and by me only. A person familiar with Nepali dress should confirm them.
- **The portraits and pieces at small size.** The painterly texture softens at about 40 to 48 px, which looked fine on screen here, but I have not seen it on a real phone.

## Opponents

Five levels, set in `src/js/ai/opponent.js`: Raju (casual), Rachel, Madan (depth 2, fewer slips), Ganesh (depth 3), Baje (depth 4).
Portraits are 512×512 transparent WebP files in `src/img/`.
New Nepali strings need native-speaker review.

Run: `python3 -m http.server -d src 8000`, then open http://localhost:8000
