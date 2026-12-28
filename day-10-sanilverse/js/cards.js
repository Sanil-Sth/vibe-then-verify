// Builds one floating card and one grid slot for every project.
import { reducedMotion } from './main.js';

function add(tag, className, parent) {
  const element = document.createElement(tag);
  element.className = className;
  parent.append(element);
  return element;
}

// Show a slot's text once it scrolls into view.
const textReveal = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) entry.target.classList.add('in');
  }
}, { threshold: 0.6 });

// Play videos only while they are on screen.
const videoPlayer = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (isIntersecting) target.play().catch(() => {});
    else target.pause();
  }
});

function addMedia(project, parent) {
  if (project.video) {
    const video = add('video', '', parent);
    video.muted = video.loop = video.playsInline = true;
    video.poster = project.shots[0];
    video.src = project.video;
    if (!reducedMotion) videoPlayer.observe(video);
    return;
  }
  // A second screenshot, if there is one, crossfades in on hover.
  project.shots.slice(0, 2).forEach((source, index) => {
    const image = add('img', index === 1 ? 'two' : '', parent);
    image.src = source;
    image.alt = '';
  });
}

function buildCard(project, index, onOpen) {
  const slot = add('div', 'slot', document.getElementById('grid'));
  const placeholder = add('div', 'ph', slot);
  add('b', '', slot).textContent = project.name;
  add('span', '', slot).textContent = project.desc;
  textReveal.observe(slot);

  // The link is moved by motion.js. The .card inside it handles hover, in CSS.
  // Keeping them apart stops the two transforms from overwriting each other.
  const link = add('a', 'win', document.body);
  link.href = project.url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.setAttribute('aria-label', `${project.name}: ${project.desc}`);

  const box = add('div', 'card', link);
  box.style.setProperty('--d', `${index * 70}ms`); // entrance stagger
  const clip = add('div', 'clip', box);
  addMedia(project, clip);
  const veil = add('div', 'veil', clip);
  const tag = add('div', 'tag', clip);
  tag.textContent = `${project.name} ↗`;

  const card = { project, link, placeholder, veil, held: false, time: 0, speed: 1 };

  const hold = (held) => () => { card.held = held; };
  link.addEventListener('pointerenter', hold(true));
  link.addEventListener('focus', hold(true));
  link.addEventListener('pointerleave', hold(false));
  link.addEventListener('blur', hold(false));

  link.addEventListener('click', (event) => {
    // Ctrl, Cmd or Shift click keeps the normal "open in new tab" behaviour.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onOpen(card);
  });

  return card;
}

export function buildCards(projects, onOpen) {
  return projects.map((project, index) => buildCard(project, index, onOpen));
}
