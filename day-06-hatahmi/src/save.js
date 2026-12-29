// Progress (name and collected buffs) kept in localStorage under "hatahmi".

import { state } from './state.js';

const save = () => {
  try {
    localStorage.setItem('hatahmi', JSON.stringify(state.progress));
  } catch (e) {}
};

function loadProgress() {
  try {
    const j = JSON.parse(localStorage.getItem('hatahmi') || 'null');
    if (j && Array.isArray(j.got)) state.progress = Object.assign(state.progress, j);
  } catch (e) {}
}

export { save, loadProgress };
