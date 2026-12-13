// board-view.js: draws the board and handles taps on it. It knows NOTHING about the rules.
//
// The screen gives it a "model" (which pieces are where, which point is selected, which
// points to highlight) and calls render(model). When the player taps a point, the view
// just reports the point number through onTap. What the tap MEANS is decided elsewhere.
//
// Everything is one SVG, 100 x 100 units, scaled by CSS to whatever size fits. Because
// the lines, pieces and tap targets share one coordinate system, they always line up.
// Layers, bottom to top:
//
//    1. wood picture          5. board lines         9. pieces (with selection glow)
//    2. flat tint on the wood 6. last-move marker   10. invisible tap targets
//    3. gold lines (joins)    7. (nothing: reserved)
//    4. corner ornaments      8. highlights (dots, capture rings)
//
// All text is added with textContent / attributes (see dom.js), never innerHTML.

import { s } from './dom.js';
import { t } from '../i18n/i18n.js';
import { NEIGHBORS, POINTS, SIZE, rowOf, colOf, toIndex, label } from '../engine/board.js';
import { EMPTY, TIGER, GOAT } from '../engine/rules.js';

// ---------------------------------------------------------------------------
// Settings you can change
// ---------------------------------------------------------------------------

// How the lines of the board look. Two styles to compare on a real phone:
//   'inlay'    thin gold lines
//   'engraved' dark engraved lines with small gold dots at the points
// To switch: change this constant, OR open the page with ?lines=engraved (or ?lines=inlay)
// at the end of the address. The address option is only for comparing the two styles
// and can be removed once one is chosen.
export const LINE_STYLE = 'inlay';

const VIEW = 100; // the SVG is 100 x 100 units
const GRID_MARGIN = 17; // space between the edge of the board and the outer points
const GRID_STEP = (VIEW - 2 * GRID_MARGIN) / (SIZE - 1); // distance between neighbouring points
const PIECE_SIZE = 12.5; // diameter of a piece. Both kinds are exactly the same size.
const TAP_RADIUS = 8; // radius of the invisible tap target (diameter about 52 px on a 360 px phone)

// The corner ornament picture, and the brass strips that continue its double line along
// each edge. The numbers are measured in pixels of the original 1266 x 1243 picture, so the
// strips line up exactly with the lines in it. See docs/ASSETS.md and tools/optimize_assets.py.
const ORNAMENT = {
  width: 28, // how wide the picture is drawn, in board units
  offset: 1.6, // gap between the board edge and the picture
  sourceWidth: 1266,
  sourceHeight: 1243,
  // brass-h.png is a slice ACROSS the two lines along the top edge; brass-v.png across the two down the side.
  horizontalStrip: { top: 50, height: 100, startsAt: 600 }, // startsAt: where along the edge it begins (x)
  verticalStrip: { left: 76, width: 100, startsAt: 700 }, // startsAt: where along the edge it begins (y)
  fade: 4, // a strip fades in and out over this many board units, so its start cannot be seen
};

const BOARD_RADIUS = 2.6; // rounded corners of the wood

// ---------------------------------------------------------------------------
// Coordinates
// ---------------------------------------------------------------------------

const pointX = (index) => GRID_MARGIN + colOf(index) * GRID_STEP;
const pointY = (index) => GRID_MARGIN + rowOf(index) * GRID_STEP;

function activeLineStyle() {
  const fromAddress = new URLSearchParams(window.location.search).get('lines');
  return fromAddress === 'inlay' || fromAddress === 'engraved' ? fromAddress : LINE_STYLE;
}

// ---------------------------------------------------------------------------
// The parts that never change (built once)
// ---------------------------------------------------------------------------

// A mask that is invisible at both ends along `axis` and fully visible in between.
// Used so a brass strip fades in instead of starting with a hard edge.
function fadeMask(id, axis) {
  const o = ORNAMENT;
  const scale = o.width / o.sourceWidth;
  const from = o.offset + (axis === 'x' ? o.horizontalStrip.startsAt : o.verticalStrip.startsAt) * scale;
  const length = VIEW - 2 * from;
  const edge = o.fade / length; // the fade, as a fraction of the strip
  const gradient = s(
    'linearGradient',
    {
      id: `${id}-gradient`,
      gradientUnits: 'userSpaceOnUse',
      x1: axis === 'x' ? from : 0,
      x2: axis === 'x' ? VIEW - from : 0,
      y1: axis === 'y' ? from : 0,
      y2: axis === 'y' ? VIEW - from : 0,
    },
    s('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0 }),
    s('stop', { offset: edge, 'stop-color': '#fff', 'stop-opacity': 1 }),
    s('stop', { offset: 1 - edge, 'stop-color': '#fff', 'stop-opacity': 1 }),
    s('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 })
  );
  return s(
    'mask',
    { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: VIEW, height: VIEW },
    gradient,
    s('rect', { width: VIEW, height: VIEW, fill: `url(#${id}-gradient)` })
  );
}

function buildDefs() {
  return s(
    'defs',
    {},
    s('clipPath', { id: 'bc-clip' }, s('rect', { width: VIEW, height: VIEW, rx: BOARD_RADIUS })),
    // A soft shadow under the pieces
    s(
      'filter',
      { id: 'bc-shadow', x: '-20%', y: '-20%', width: '140%', height: '150%' },
      s('feDropShadow', { dx: 0, dy: 0.55, stdDeviation: 0.55, 'flood-color': '#000', 'flood-opacity': 0.5 })
    ),
    // A blur for the glow around a selected piece
    s('filter', { id: 'bc-blur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, s('feGaussianBlur', { stdDeviation: 0.9 })),
    // Fade masks for the brass strips: see/not-see at the two ends of each strip
    fadeMask('bc-fade-h', 'x'),
    fadeMask('bc-fade-v', 'y'),
    // The corner ornament, defined once and used four times (mirrored)
    s('image', {
      id: 'bc-corner',
      href: 'img/corner-gold.webp',
      x: ORNAMENT.offset,
      y: ORNAMENT.offset,
      width: ORNAMENT.width,
      height: ORNAMENT.width * (ORNAMENT.sourceHeight / ORNAMENT.sourceWidth),
    })
  );
}

function buildWood() {
  return s(
    'g',
    { 'clip-path': 'url(#bc-clip)' },
    s('image', { href: 'img/board-wood.webp', width: VIEW, height: VIEW, preserveAspectRatio: 'none' }),
    s('rect', { class: 'tint', width: VIEW, height: VIEW })
  );
}

// The brass frame. The ornament picture contains each corner and the first part of its two
// lines. The rest of each line is a stretched slice cut from the straight part of those same
// lines (brass-h.png and brass-v.png), drawn on top of the picture and faded in at both ends,
// so the join cannot be seen.
function buildFrame() {
  const o = ORNAMENT;
  const scale = o.width / o.sourceWidth;

  // ---- top and bottom edges ----
  const hx = o.offset + o.horizontalStrip.startsAt * scale; // strip starts here and ends symmetrically
  const hStrip = (transform) =>
    s('image', {
      href: 'img/brass-h.png',
      x: hx,
      y: o.offset + o.horizontalStrip.top * scale,
      width: VIEW - 2 * hx,
      height: o.horizontalStrip.height * scale,
      preserveAspectRatio: 'none',
      transform,
    });

  // ---- left and right edges ----
  const vy = o.offset + o.verticalStrip.startsAt * scale;
  const vStrip = (transform) =>
    s('image', {
      href: 'img/brass-v.png',
      x: o.offset + o.verticalStrip.left * scale,
      y: vy,
      width: o.verticalStrip.width * scale,
      height: VIEW - 2 * vy,
      preserveAspectRatio: 'none',
      transform,
    });

  // The ornament in all four corners: the picture is the top-left one, the other three
  // are mirrored copies of it.
  const corners = s(
    'g',
    {},
    s('use', { href: '#bc-corner' }),
    s('use', { href: '#bc-corner', transform: `translate(${VIEW} 0) scale(-1 1)` }),
    s('use', { href: '#bc-corner', transform: `translate(0 ${VIEW}) scale(1 -1)` }),
    s('use', { href: '#bc-corner', transform: `translate(${VIEW} ${VIEW}) scale(-1 -1)` })
  );

  return s(
    'g',
    {},
    corners,
    // each pair is one strip and its mirror image on the opposite edge
    s('g', { mask: 'url(#bc-fade-h)' }, hStrip(), hStrip(`translate(0 ${VIEW}) scale(1 -1)`)),
    s('g', { mask: 'url(#bc-fade-v)' }, vStrip(), vStrip(`translate(${VIEW} 0) scale(-1 1)`))
  );
}

// The lines of the board, drawn from the engine's own neighbour table: one line for
// every pair of connected points. So the picture can never disagree with the rules
// (the diagonals only appear where the engine says they exist).
function buildLines(style) {
  let d = '';
  for (let a = 0; a < POINTS; a++) {
    for (const b of NEIGHBORS[a]) {
      if (b > a) d += `M${pointX(a)} ${pointY(a)}L${pointX(b)} ${pointY(b)}`; // each line once
    }
  }

  const group = s('g', {}, s('path', { d, class: `lines lines-${style}` }));

  if (style === 'engraved') {
    for (let i = 0; i < POINTS; i++) {
      group.append(s('circle', { class: 'point-dot', cx: pointX(i), cy: pointY(i), r: 1.25 }));
    }
  }
  return group;
}

// ---------------------------------------------------------------------------
// The view
// ---------------------------------------------------------------------------

// createBoardView({ onTap }) returns { element, render(model), shake(point) }.
//
// model = {
//   board:          array of 25 (0 empty, 1 tiger, 2 goat), straight from the game state
//   selected:       point number of the selected piece, or null
//   destinations:   [{ to, capture }] points the selected piece can go to
//   lastMove:       the last move played (or null), to mark it
//   placementHints: true while a person is placing goats (shows a faint dot on every empty point)
//   hint:           { from, to } suggested by the Hint button (from is undefined for a placement), or null
//   animate:        the move that was JUST played, to slide/fade for it (or null for no animation)
//   interactive:    true when it is a person's turn (taps are welcome)
// }
// Motion lengths in milliseconds. A slide is short and calm (spec: about 180 ms).
const SLIDE_MS = 180;
const FADE_MS = 260;

// People who ask their device for less motion get none.
function reducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createBoardView({ onTap, decorative = false } = {}) {
  const style = activeLineStyle();

  const lastMoveLayer = s('g', {});
  const highlightLayer = s('g', {});
  const pieceLayer = s('g', { filter: 'url(#bc-shadow)' });
  const tapLayer = s('g', {});

  const svg = s(
    'svg',
    // A decorative board (Welcome and Home) is only a picture: hidden from screen readers
    // (its screen has a text description instead) and with no tap targets, so Tab skips it.
    decorative
      ? { class: 'board', viewBox: `0 0 ${VIEW} ${VIEW}`, 'aria-hidden': 'true', focusable: 'false' }
      : { class: 'board', viewBox: `0 0 ${VIEW} ${VIEW}`, role: 'group', 'aria-label': 'Bagchal board' },
    buildDefs(),
    buildWood(),
    buildFrame(),
    buildLines(style),
    lastMoveLayer,
    highlightLayer,
    pieceLayer,
    decorative ? null : tapLayer
  );

  // One invisible circle per point, big enough for a thumb however small the point looks.
  // Keyboard: the board is ONE stop in the Tab order. Arrow keys move between points,
  // Enter or Space does what a tap does. (Only one point has tabindex 0 at a time, so Tab
  // does not have to walk through all 25.)
  let focusPoint = Math.floor(POINTS / 2); // starts on the centre point
  function moveFocus(point) {
    focusPoint = point;
    tapTargets.forEach((target, i) => target.setAttribute('tabindex', i === focusPoint ? '0' : '-1'));
    tapTargets[focusPoint].focus();
  }

  const ARROWS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
  function onKeyDown(event, i) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onTap(i);
      return;
    }
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    const row = rowOf(i) + step[0];
    const col = colOf(i) + step[1];
    if (row >= 0 && row < SIZE && col >= 0 && col < SIZE) moveFocus(toIndex(row, col));
  }

  const tapTargets = [];
  for (let i = 0; i < POINTS; i++) {
    const target = s('circle', {
      class: 'tap',
      cx: pointX(i),
      cy: pointY(i),
      r: TAP_RADIUS,
      role: 'button',
      tabindex: i === focusPoint ? '0' : '-1',
      'data-point': i,
      onclick: () => onTap(i),
      onkeydown: (event) => onKeyDown(event, i),
      onfocus: () => {
        focusPoint = i;
      },
    });
    tapTargets.push(target);
    tapLayer.append(target);
  }

  function render(model) {
    if (!decorative) svg.setAttribute('aria-label', t('game.boardLabel'));
    lastMoveLayer.replaceChildren();
    highlightLayer.replaceChildren();
    pieceLayer.replaceChildren();
    svg.classList.toggle('is-interactive', model.interactive);

    // Last move: a ring where the piece landed, a small dot where it came from.
    if (model.lastMove) {
      const { from, to } = model.lastMove;
      lastMoveLayer.append(s('circle', { class: 'last-to', cx: pointX(to), cy: pointY(to), r: PIECE_SIZE / 2 + 1.1 }));
      if (from !== undefined) {
        lastMoveLayer.append(s('circle', { class: 'last-from', cx: pointX(from), cy: pointY(from), r: 1 }));
      }
    }

    // While goats are being placed, every empty point shows a faint dot.
    if (model.placementHints) {
      for (let i = 0; i < POINTS; i++) {
        if (model.board[i] === EMPTY) {
          highlightLayer.append(s('circle', { class: 'place-dot', cx: pointX(i), cy: pointY(i), r: 1.15 }));
        }
      }
    }

    // The hint: a dashed ring on the piece to move and a ring and dot on where it should go.
    if (model.hint) {
      const { from, to } = model.hint;
      if (from !== undefined) {
        highlightLayer.append(s('circle', { class: 'hint-ring', cx: pointX(from), cy: pointY(from), r: PIECE_SIZE / 2 + 1.6 }));
      }
      highlightLayer.append(s('circle', { class: 'hint-ring', cx: pointX(to), cy: pointY(to), r: 4.3 }));
      highlightLayer.append(s('circle', { class: 'hint-dot', cx: pointX(to), cy: pointY(to), r: 1.5 }));
    }

    // Where the selected piece can go. A capture also gets a ring.
    for (const { to, capture } of model.destinations) {
      if (capture) {
        highlightLayer.append(s('circle', { class: 'dest-ring', cx: pointX(to), cy: pointY(to), r: 4.3 }));
      }
      highlightLayer.append(s('circle', { class: 'dest-dot', cx: pointX(to), cy: pointY(to), r: capture ? 1.3 : 1.9 }));
    }

    // Pieces. The outer <g> positions the piece. The inner <g> is what CSS lifts and
    // shakes, so those effects do not fight with the positioning.
    for (let i = 0; i < POINTS; i++) {
      const kind = model.board[i];
      if (kind === EMPTY) continue;

      const name = kind === TIGER ? 'tiger' : 'goat';
      const selected = model.selected === i;
      const inner = s('g', { class: 'piece-inner' });

      if (selected) {
        const glow = kind === TIGER ? 'glow-tiger' : 'glow-goat';
        inner.append(
          s('circle', { class: `glow-halo ${glow}`, r: PIECE_SIZE / 2 + 1.2, filter: 'url(#bc-blur)' }),
          s('circle', { class: `glow-ring ${glow}`, r: PIECE_SIZE / 2 + 0.9 })
        );
      }
      inner.append(
        s('image', {
          href: `img/${name}.webp`,
          x: -PIECE_SIZE / 2,
          y: -PIECE_SIZE / 2,
          width: PIECE_SIZE,
          height: PIECE_SIZE,
        })
      );

      pieceLayer.append(
        s(
          'g',
          {
            class: `piece piece-${name}${selected ? ' is-selected' : ''}`,
            transform: `translate(${pointX(i)} ${pointY(i)})`,
            'data-point': i,
          },
          inner
        )
      );
    }

    if (model.animate && !reducedMotion()) playMoveAnimation(model.animate);

    if (decorative) return;

    // Screen readers read the tap targets, so they describe what is on each point.
    const destinationOf = new Map(model.destinations.map((d) => [d.to, d]));
    for (let i = 0; i < POINTS; i++) {
      const kind = model.board[i];
      const where = { point: label(i) };
      let text = kind === TIGER ? t('board.tigerOn', where) : kind === GOAT ? t('board.goatOn', where) : t('board.emptyPoint', where);
      if (model.selected === i) text += t('board.selected');
      const destination = destinationOf.get(i);
      if (destination) text += destination.capture ? t('board.captureHere') : t('board.moveHere');
      tapTargets[i].setAttribute('aria-label', text);
    }
  }

  // The piece that just moved slides from where it was; a captured goat fades out where it
  // stood; a newly placed goat grows in. The board has already been drawn in its NEW state,
  // so these are only visual effects on top. Nothing here changes the game.
  function playMoveAnimation(move) {
    const mover = pieceLayer.querySelector(`.piece[data-point="${move.to}"]`);
    if (!mover) return;

    if (move.type === 'place') {
      mover.firstChild.animate([{ transform: 'scale(0.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: SLIDE_MS, easing: 'ease-out' });
      return;
    }

    // Slide: start at the old point, end at the new one (SVG units, so "px" here means board units).
    const dx = pointX(move.from) - pointX(move.to);
    const dy = pointY(move.from) - pointY(move.to);
    mover.animate([{ transform: `translate(${pointX(move.to) + dx}px, ${pointY(move.to) + dy}px)` }, { transform: `translate(${pointX(move.to)}px, ${pointY(move.to)}px)` }], { duration: SLIDE_MS, easing: 'ease-out' });
    pieceLayer.append(mover); // draw it on top of the others while it moves

    if (move.type === 'capture') {
      const ghost = s('image', { href: 'img/goat.webp', x: pointX(move.over) - PIECE_SIZE / 2, y: pointY(move.over) - PIECE_SIZE / 2, width: PIECE_SIZE, height: PIECE_SIZE });
      pieceLayer.append(ghost);
      const fade = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, delay: SLIDE_MS / 2, easing: 'ease-in', fill: 'both' });
      fade.onfinish = () => ghost.remove();
    }
  }

  // A small shake on a point the player tapped by mistake.
  // A piece shakes itself; an empty point shows a brief faint dot that shakes.
  function shake(point) {
    const inner = pieceLayer.querySelector(`.piece[data-point="${point}"] .piece-inner`);
    if (inner) {
      inner.classList.remove('shake');
      void inner.getBoundingClientRect(); // forces the browser to restart the animation
      inner.classList.add('shake');
      setTimeout(() => inner.classList.remove('shake'), 300);
      return;
    }
    const ghost = s('circle', { class: 'ghost shake', cx: pointX(point), cy: pointY(point), r: 1.5 });
    highlightLayer.append(ghost);
    setTimeout(() => ghost.remove(), 300);
  }

  return { element: svg, render, shake };
}
