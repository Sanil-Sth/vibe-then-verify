/**
 * dom.js — tiny helpers for building DOM safely.
 *
 * All text goes through `textContent` / text nodes, never `innerHTML`, so
 * nothing user-derived can ever be interpreted as markup.
 */

/**
 * Create an element.
 * @param {string} tag - Tag name, e.g. "button".
 * @param {object} [options]
 * @param {string} [options.className] - CSS class string.
 * @param {string} [options.text] - Text content.
 * @param {Object<string,string>} [options.attrs] - Attributes to set.
 * @param {Object<string,Function>} [options.on] - Event listeners by event name.
 * @param {Array<Node|string>} [children] - Child nodes or strings.
 * @returns {HTMLElement}
 */
export function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;
  for (const [name, value] of Object.entries(options.attrs ?? {})) {
    node.setAttribute(name, value);
  }
  for (const [eventName, handler] of Object.entries(options.on ?? {})) {
    node.addEventListener(eventName, handler);
  }
  for (const child of children) {
    node.append(child);
  }
  return node;
}

/**
 * Find a required element or fail loudly (a missing element is a bug).
 * @param {string} selector
 * @param {ParentNode} [root=document]
 * @returns {HTMLElement}
 */
export function requireElement(selector, root = document) {
  const node = root.querySelector(selector);
  if (!node) throw new Error(`Missing required element: ${selector}`);
  return node;
}

/**
 * Remove all children of a node.
 * @param {Node} node
 */
export function clearChildren(node) {
  node.replaceChildren();
}
