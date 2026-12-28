// Entry point: load the project list, build the cards, start the animation.
import { buildCards } from './cards.js';
import { startMotion } from './motion.js';
import { setupDialog } from './dialog.js';
import { typeTitle } from './title.js';

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function start() {
  typeTitle(document.getElementById('title'), 'sanilverse');

  const response = await fetch('projects.json');
  if (!response.ok) throw new Error(`projects.json: ${response.status}`);
  const projects = await response.json();

  const dialog = setupDialog();
  const cards = buildCards(projects, dialog.open);
  startMotion(cards, dialog);

  // Wait two frames so the browser paints the hidden state before the entrance.
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('ready')));
}

start().catch((error) => console.error('sanilverse could not start:', error));
