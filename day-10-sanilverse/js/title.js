// Types the page title one letter at a time.
import { reducedMotion } from './main.js';

export function typeTitle(element, word) {
  if (reducedMotion) {
    element.textContent = word;
    return;
  }
  let length = 0;
  const typeNext = () => {
    length += 1;
    element.textContent = word.slice(0, length);
    if (length < word.length) setTimeout(typeNext, 140);
  };
  setTimeout(typeNext, 400);
}
