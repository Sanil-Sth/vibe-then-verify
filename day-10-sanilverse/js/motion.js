// Moves the cards: orbit on the first screen, then glide into the grid on scroll.
import { layoutFor } from './layout.js';
import { reducedMotion } from './main.js';

const PHONE_WIDTH = 700;

// A phone screen only has room for six floating cards: [x, y] for each.
// The rest appear in the grid as you scroll.
const PHONE_SPOTS = [[0.27, 0.21], [0.73, 0.31], [0.27, 0.44], [0.73, 0.54], [0.27, 0.67], [0.73, 0.77]];

export function startMotion(cards, dialog) {
  const grid = document.getElementById('grid');
  const hint = document.getElementById('hint');
  const mouse = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  let width = 0;
  let height = 0;
  let previousTime = 0;

  // Read positions only when the page changes size, not on every frame.
  function measure() {
    width = document.body.clientWidth;
    height = window.innerHeight;
    for (const card of cards) {
      const box = card.placeholder.getBoundingClientRect();
      card.slot = { left: box.left + scrollX, top: box.top + scrollY, width: box.width };
      card.link.style.width = `${box.width}px`;
    }
  }

  // Where a card floats right now, before any scrolling.
  function floatingPosition(card, index, elapsed) {
    const layout = layoutFor(index);
    const isPhone = width < PHONE_WIDTH;

    // Ease the orbit to a stop when held, and ease back afterwards.
    const stopped = card.held || dialog.isShowing(card);
    card.speed += ((stopped ? 0 : 1) - card.speed) * (1 - Math.exp(-elapsed / 260));
    if (!reducedMotion) card.time += elapsed * card.speed;

    const angle = layout.phase + layout.direction * card.time * Math.PI * 2 / (layout.seconds * 1000);
    const orbitScale = reducedMotion ? 0 : (isPhone ? 0.4 : 1);

    // Phones use their own spots instead of the desktop collage.
    const spot = isPhone ? PHONE_SPOTS[index] : null;
    const cardWidth = width * (isPhone ? 0.42 : layout.size);
    const [homeX, homeY] = spot || [layout.x, layout.y];

    const parallaxX = isPhone ? 0 : smooth.x * layout.depth * 8;
    const parallaxY = smooth.y * layout.depth * 6;

    return {
      // 0.3125 is half of the 16:10 card height, as a share of its width.
      x: width * homeX - cardWidth / 2 + parallaxX + Math.cos(angle) * layout.radiusX * orbitScale,
      y: height * homeY - cardWidth * 0.3125 + parallaxY + Math.sin(angle) * layout.radiusY * orbitScale,
      width: cardWidth,
      depth: layout.depth,
    };
  }

  function drawFrame(time) {
    const elapsed = Math.min(50, time - previousTime);
    previousTime = time;

    if (!reducedMotion) {
      smooth.x += (mouse.x - smooth.x) * 0.05;
      smooth.y += (mouse.y - smooth.y) * 0.05;
    }

    // progress: 0 = floating, 1 = in the grid. The second line softens both ends.
    let progress = Math.min(1, Math.max(0, scrollY / (height * 0.85)));
    progress = progress * progress * (3 - 2 * progress);

    grid.classList.toggle('landed', progress > 0.97);
    hint.classList.toggle('gone', scrollY > 4);

    cards.forEach((card, index) => {
      const from = floatingPosition(card, index, elapsed);
      const to = card.slot;
      // On a phone, cards without a spot wait in the grid and fade in.
      const waiting = width < PHONE_WIDTH && index >= PHONE_SPOTS.length;
      const moved = waiting ? 1 : progress;
      const x = from.x + (to.left - from.x) * moved;
      const y = from.y + (to.top - from.y) * moved;
      const scale = (from.width / to.width) * (1 - moved) + moved;

      const style = card.link.style;
      style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      style.opacity = waiting ? progress : 1;
      style.visibility = waiting && progress === 0 ? 'hidden' : 'visible';
      style.zIndex = card.held ? 20 : from.depth;
      style.setProperty('--inv', 1 / scale); // keeps the name tag a readable size
      card.veil.style.opacity = card.held || width < PHONE_WIDTH ? 0 : (3 - from.depth) * 0.14 * (1 - progress);
    });

    requestAnimationFrame(drawFrame);
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    mouse.x = event.clientX / window.innerWidth - 0.5;
    mouse.y = event.clientY / window.innerHeight - 0.5;
  });
  window.addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);

  measure();
  requestAnimationFrame(drawFrame);
}
