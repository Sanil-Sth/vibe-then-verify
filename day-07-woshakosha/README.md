# Wosha Kosha

Day 7 of [Vibe, Then Verify](https://github.com/Sanil-Sth/vibe-then-verify).

A 2D digital wardrobe with a pixel-art dress-up style. Try outfits on a model of yourself without opening your real wardrobe.
> See [UNDERSTOOD.md](UNDERSTOOD.md) for what I learned from this one.

**Live:** https://woshakosha.vercel.app/

## Screenshots
![Wosha Kosha screenshot 1](assets/screenshots/ss1.png)

![Wosha Kosha screenshot 2](assets/screenshots/ss2.png)

## Features
- Click, tap or drag to equip, with one item per category
- 22 items: 5 tops, 3 jackets, 5 bottoms, 7 pairs of shoes and 2 shades
- Shuffle and Clear
- Save looks with a tag (College, Date, Wedding, Casual), then restore or delete them
- A friendly clash warning that never blocks you
- Light and dark themes, and a phone layout

## Run it
Open `index.html` in a browser. There is nothing to install or build.

## How it works
1. You choose an item.
2. `equip()` records it in the `outfit` object, one entry per category.
3. The screen redraws from `outfit`.
4. Clothing images are stacked over the model in this order: shoes, bottoms, tops, jackets, shades. They share the same canvas size, so they line up.
5. Save stores the outfit and its tag in the browser's `localStorage`.

**Shuffle** always picks shoes, a bottom and a top. It adds a jacket 50% of the time and shades 40% of the time.

**Clash check** warns about red with green, red with orange, green with orange, or two or more bold patterns. The colour and pattern values are set by hand in `items.js`.

## File structure
```
day-07-woshakosha/
├── index.html        page layout
├── styles.css        themes, layout and animations
├── items.js          clothing data
├── outfit.js         equip, shuffle and clash rules
├── storage.js        saved looks
├── ui.js             rendering and events
├── project.json      project details
├── README.md
├── UNDERSTOOD.md
└── assets/
    ├── model.png
    ├── logo/         light and dark logos
    ├── icons/        interface icons
    ├── screenshots/  README images
    └── clothes_assets/
        ├── tops/
        ├── jackets/
        ├── bottoms/
        ├── shoes/
        └── shades/
```

## Built with
HTML, CSS, JavaScript and `localStorage`. AI tools: Claude and GPT.

## Prompts
1. Build a layered digital wardrobe in plain HTML, CSS and JavaScript, styled like a game inventory.
2. Redesign it as a pixel-art dress-up game with new light and dark themes.
3. Replace the flat pedestal with a 3D slab.

## Limitations
- Front view only, so it does not show real fit
- Saved looks stay in one browser
- Deleting a look has no undo

## Credits
[Free icons from Streamline](https://streamlinehq.com). Fonts: Pixelify Sans and Inter from Google Fonts.
