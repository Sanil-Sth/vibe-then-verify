// charts.js - tiny SVG charts: a donut ("pie") by tag and daily spending bars.
// Colours come from CSS classes (c0..c6) so they follow the theme.

import { svgEl } from './ui.js';
import { formatNumber, shortDate } from './money.js';

const MAX_SLICES = 6; // everything beyond the top 6 tags is grouped into one "rest" slice
let uid = 0;

// Which colour class a row uses. Shared with the category list so the dots match.
export function sliceClass(i) {
  return 'c' + Math.min(i, MAX_SLICES);
}

function polar(r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [r * Math.cos(rad), r * Math.sin(rad)];
}

// Ring-shaped slice path from angle a0 to a1 (degrees, 0 = right, clockwise).
function slicePath(a0, a1, rOuter, rInner) {
  const large = a1 - a0 > 180 ? 1 : 0;
  const [x0, y0] = polar(rOuter, a0);
  const [x1, y1] = polar(rOuter, a1);
  const [x2, y2] = polar(rInner, a1);
  const [x3, y3] = polar(rInner, a0);
  return `M${x0} ${y0}A${rOuter} ${rOuter} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${rInner} ${rInner} 0 ${large} 0 ${x3} ${y3}Z`;
}

// rows: [{ tag, amount, ... }] already sorted, biggest first.
export function pieChart(container, rows, animate) {
  container.replaceChildren();
  const total = rows.reduce((s, r) => s + r.amount, 0);
  if (!total) return;
  const svg = svgEl('svg', { viewBox: '-50 -50 100 100', class: 'pie', role: 'img', 'aria-label': 'Spending by tag' });

  // Group the tail into one slice.
  const parts = rows.slice(0, MAX_SLICES).map((r) => r.amount);
  const rest = rows.slice(MAX_SLICES).reduce((s, r) => s + r.amount, 0);
  if (rest > 0) parts.push(rest);

  // The mask draws the pie clockwise: a thick circle stroke that "unrolls" (stroke-dashoffset).
  const maskId = 'pie-mask-' + uid++;
  const circ = 2 * Math.PI * 36;
  const reveal = svgEl('circle', {
    r: 36, fill: 'none', stroke: '#fff', 'stroke-width': 74, transform: 'rotate(-90)',
    'stroke-dasharray': circ, 'stroke-dashoffset': animate ? circ : 0, class: 'pie-reveal',
  });
  const mask = svgEl('mask', { id: maskId });
  mask.append(reveal);
  const defs = svgEl('defs');
  defs.append(mask);
  svg.append(defs);

  const group = svgEl('g', { mask: `url(#${maskId})` });
  let angle = -90;
  parts.forEach((amount, i) => {
    const sweep = (amount / total) * 360;
    let shape;
    if (parts.length === 1) {
      // a single slice is a full ring; an arc cannot start and end on the same point
      shape = svgEl('circle', { r: 36, fill: 'none', 'stroke-width': 20 });
      shape.setAttribute('class', 'slice ' + sliceClass(i) + ' ring');
    } else {
      shape = svgEl('path', { d: slicePath(angle, angle + sweep, 46, 26), class: 'slice ' + sliceClass(i) });
    }
    group.append(shape);
    angle += sweep;
  });
  svg.append(group);
  container.append(svg);

  if (animate) {
    requestAnimationFrame(() => requestAnimationFrame(() => { reveal.setAttribute('stroke-dashoffset', 0); }));
  }
}

// series: [{ date, amount }] one per day (zero-filled).
export function barChart(container, series, animate) {
  container.replaceChildren();
  if (!series.length) return;
  const W = 300;
  const H = 96;
  const base = 82; // y of the baseline
  const top = 8;
  const max = Math.max(...series.map((s) => s.amount), 1);
  const slot = W / series.length;
  const barW = Math.max(1, slot * 0.68);
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'bars', role: 'img', 'aria-label': 'Daily spending' });

  series.forEach((s, i) => {
    const hgt = s.amount ? Math.max(2, (s.amount / max) * (base - top)) : 1;
    const rect = svgEl('rect', {
      x: i * slot + (slot - barW) / 2, y: base - hgt, width: barW, height: hgt, rx: Math.min(1.5, barW / 2),
      class: 'dbar' + (s.amount ? '' : ' zero'),
    });
    if (animate) {
      rect.style.animation = `grow 300ms ease-out ${Math.min(i * 20, 600)}ms both`; // staggered 20ms
    }
    const tip = svgEl('title');
    tip.textContent = shortDate(s.date) + ': NPR ' + formatNumber(s.amount);
    rect.append(tip);
    svg.append(rect);
  });

  const mk = (x, y, anchor, text) => {
    const t = svgEl('text', { x, y, 'text-anchor': anchor, class: 'axis' });
    t.textContent = text;
    return t;
  };
  svg.append(mk(0, H - 4, 'start', shortDate(series[0].date)));
  svg.append(mk(W, H - 4, 'end', shortDate(series[series.length - 1].date)));
  svg.append(mk(W, 6, 'end', 'max ' + formatNumber(max)));
  container.append(svg);
}
