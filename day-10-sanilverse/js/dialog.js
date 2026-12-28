// The larger view that grows out of a card when it is clicked.
import { reducedMotion } from './main.js';

const EASE = 'cubic-bezier(.22, 1, .36, 1)';
const byId = (id) => document.getElementById(id);

// The transform that makes rectangle "to" look like rectangle "from".
function matchRect(from, to) {
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) ` +
         `scale(${from.width / to.width}, ${from.height / to.height})`;
}

function createMedia(project) {
  const media = document.createElement(project.video ? 'video' : 'img');
  media.className = 'big';
  if (project.video) {
    media.muted = media.loop = media.playsInline = true;
    media.poster = project.shots[0];
    media.autoplay = !reducedMotion;
    media.src = project.video;
  } else {
    media.src = project.shots[0];
    media.alt = `${project.name} screenshot`;
  }
  return media;
}

export function setupDialog() {
  const view = byId('view');
  let current = null;
  let closing = false;

  function open(card) {
    current = card;
    const { project } = card;
    const media = createMedia(project);
    byId('media').replaceChildren(media);
    byId('vname').textContent = project.name;
    byId('vdesc').textContent = project.desc;
    byId('vgo').href = project.url;
    byId('vrepo').hidden = !project.repo;
    if (project.repo) byId('vrepo').href = project.repo;

    const start = card.link.firstChild.getBoundingClientRect();
    view.showModal();
    if (reducedMotion) return;
    media.animate(
      [{ transform: matchRect(start, media.getBoundingClientRect()) }, { transform: 'none' }],
      { duration: 550, easing: EASE },
    );
  }

  function close() {
    if (closing) return;
    if (reducedMotion) return view.close();
    closing = true;
    const media = view.querySelector('.big');
    const end = current.link.firstChild.getBoundingClientRect();
    const animation = media.animate(
      [{ transform: 'none', opacity: 1 }, { transform: matchRect(end, media.getBoundingClientRect()), opacity: 0.4 }],
      { duration: 350, easing: EASE },
    );
    animation.onfinish = () => {
      view.close();
      closing = false;
    };
  }

  byId('vclose').addEventListener('click', close);
  view.addEventListener('cancel', (event) => { event.preventDefault(); close(); }); // Escape
  view.addEventListener('click', (event) => { if (event.target === view) close(); }); // outside

  return { open, isShowing: (card) => view.open && card === current };
}
