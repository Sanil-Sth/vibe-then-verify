// icons.js: simple outline icons, drawn as SVG paths. No icon library, no emoji.
//
// icon("undo") returns an <svg> element that takes the colour of the surrounding text
// (stroke is "currentColor"), so icons follow the theme automatically.

import { s } from './dom.js';

// Each icon is a list of SVG path commands, drawn on a 24 x 24 grid.
const PATHS = {
  home: ['M3 11.5 12 4l9 7.5', 'M5.5 10v9.5h13V10', 'M10 19.5v-5.5h4v5.5'],
  play: ['M8 5v14l11-7z'],
  history: ['M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5', 'M3.5 4v4.5H8', 'M12 7.5V12l3 2'],
  settings: ['M4 7h9', 'M17 7h3', 'M4 17h3', 'M11 17h9', 'M13 4.5v5', 'M7 14.5v5'],
  undo: ['M9 7 4.5 11.5 9 16', 'M5 11.5h9a5 5 0 0 1 0 10h-3'],
  hint: [
    'M9.5 18h5',
    'M10.5 21h3',
    'M12 3a6 6 0 0 0-3.6 10.8c.8.7 1.1 1.4 1.1 2.2h5c0-.8.3-1.5 1.1-2.2A6 6 0 0 0 12 3z',
  ],
  flag: ['M5.5 21V4', 'M5.5 4.5h11l-2.5 4 2.5 4h-11'],
  menu: ['M4 6.5h16', 'M4 12h16', 'M4 17.5h16'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  sun: [
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    'M12 2.5v2',
    'M12 19.5v2',
    'M2.5 12h2',
    'M19.5 12h2',
    'M5.3 5.3l1.4 1.4',
    'M17.3 17.3l1.4 1.4',
    'M5.3 18.7l1.4-1.4',
    'M17.3 6.7l1.4-1.4',
  ],
  moon: ['M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'],
};

export function icon(name, size = 20) {
  const svg = s('svg', {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 1.8,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
    focusable: 'false',
  });
  for (const d of PATHS[name]) svg.append(s('path', { d }));
  return svg;
}
