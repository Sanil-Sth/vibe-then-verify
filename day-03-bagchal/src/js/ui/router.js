// router.js: shows one screen at a time, chosen by the part of the address after "#".
//
//   index.html#/                     -> the start screen
//   index.html#/game/baje/goat       -> the game screen, playing goats against Baje
//
// Using the "#" part means the game works on any static host with no server settings,
// and the Back button of the browser just works.

const routes = [];
let container = null;
let cleanup = null; // the function the current screen gave us, to call when leaving it
let current = null; // the route being shown

// route("/game/:mode/:side", (params, container) => ...)
// The handler draws the screen into `container`. It may return a function that
// undoes anything the screen started (timers and so on).
export function route(pattern, handler, options = {}) {
  // Turn "/game/:mode/:side" into a regular expression with one group per ":name".
  const names = [];
  const source = pattern.replace(/:([a-z]+)/gi, (_, name) => {
    names.push(name);
    return '([^/]+)';
  });
  routes.push({ regex: new RegExp(`^${source}$`), names, handler, ...options });
}

export function navigate(path) {
  window.location.hash = `#${path}`;
}

function currentPath() {
  const hash = window.location.hash.replace(/^#/, '');
  return hash === '' ? '/' : hash;
}

function show() {
  if (cleanup) cleanup();
  cleanup = null;
  container.replaceChildren();

  const path = currentPath();
  for (const { regex, names, handler } of routes) {
    const match = regex.exec(path);
    if (!match) continue;
    const params = {};
    names.forEach((name, i) => {
      params[name] = decodeURIComponent(match[i + 1]);
    });
    current = routes.find((r) => r.regex === regex);
    cleanup = handler(params, container) || null;
    return;
  }
  navigate('/'); // unknown address: go to the start screen
}

// Draw the current screen again (used when the language changes). A route marked
// `redrawsItself` (the game screen) is left alone, because redrawing it would lose the game.
export function refresh() {
  if (current && current.redrawsItself) return;
  show();
}

export function startRouter(appContainer) {
  container = appContainer;
  window.addEventListener('hashchange', show);
  document.addEventListener('langchange', refresh);
  show();
}
