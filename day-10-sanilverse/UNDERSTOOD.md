## What I understood: sanilverse (Day 10)

## The big idea

All my projects are written in one list, `projects.json`. The page reads that list and builds a card for each project. There is no server or database. To add a project, I add it to the list with its picture.

## Concepts

- **ES modules.** The code is split into small files, and each has one job. A file can borrow what it needs from another.
- **Animation loop.** `requestAnimationFrame` moves the cards a tiny bit before each screen refresh. Many tiny steps look like smooth motion.
- **Circular motion.** Cosine decides how far left or right a card is, and sine decides how far up or down. Together they make it go around in an oval.
- **Moving from float to grid.** Scrolling gives a number from 0 to 1. At 0 the cards float, at 1 they sit in the grid, and at 0.5 they are halfway.
- **IntersectionObserver.** It tells the page when something can be seen, so videos can pause when they are off screen.

## Explain it back

### 1. Why does each card have two layers?

The outer layer moves the card around the screen. The inner layer lifts it when I hover. If both used the same layer, one movement would cancel the other.

### 2. Why doesn't a card jump after I stop hovering?

Each card has its own timer. Hovering slows the timer until it stops. When I move away, it starts again from the same spot.

### 3. Why move cards with `transform` instead of `left` and `top`?

With `left` and `top`, the browser has to work out the page layout again. `transform` only shifts what is already drawn, so it is smoother.

### 4. What changes on a phone?

The cards are arranged in two columns, their circles are smaller, and they don't shift sideways with the mouse.
