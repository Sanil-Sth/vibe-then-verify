// dom.js: two tiny helpers for building page elements from code.
//
//   h("button", { class: "btn", onclick: fn }, "Save")     builds an HTML element
//   s("circle", { cx: 5, cy: 5, r: 2 })                     builds an SVG element
//
// Text is ALWAYS added as a text node, never as HTML. So a value that came from
// storage (like a username) can never inject markup into the page. This is why the
// project never uses innerHTML anywhere.

const SVG_NS = 'http://www.w3.org/2000/svg';

function build(element, attributes, children) {
  for (const [name, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) continue; // skip empty attributes

    if (name.startsWith('on') && typeof value === 'function') {
      element.addEventListener(name.slice(2).toLowerCase(), value); // onclick -> "click"
    } else {
      element.setAttribute(name, value === true ? '' : String(value));
    }
  }

  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return element;
}

export function h(tag, attributes = {}, ...children) {
  return build(document.createElement(tag), attributes, children);
}

export function s(tag, attributes = {}, ...children) {
  return build(document.createElementNS(SVG_NS, tag), attributes, children);
}
