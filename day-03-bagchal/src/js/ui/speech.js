// speech.js: the speech bubble element. WHEN a character speaks and WHICH line is chosen
// is decided in game/commentary.js; this file only makes the bubble that shows the line.
//
// Two bubbles are made for each game screen: one in the right panel (desktop) and one over
// the top of the board (phone). CSS shows the one that fits the screen size.

import { h } from './dom.js';

// How long the speech bubble stays on a phone before it fades (on desktop it stays in the panel).
export const BUBBLE_VISIBLE_MS = 5000;

// A hidden bubble. The game screen fills it with text and shows it.
export function createBubble(className) {
  return h('p', { class: `speech ${className}`, hidden: true });
}

