/**
 * chart.js — a small hand-written canvas line chart for the results screen.
 *
 * Draws two lines (net WPM and raw WPM against seconds), grid lines, axis
 * labels and a marker on every second that contained mistakes (bigger marker
 * = more mistakes). Colors are read from the CSS variables so the chart
 * always matches the theme. It redraws itself when its canvas is resized.
 */

import { CHART } from '../config.js';

/** Read the theme colors from CSS custom properties. */
function readColors() {
  const style = getComputedStyle(document.documentElement);
  const read = (name) => style.getPropertyValue(name).trim();
  return {
    wpm: read('--color-accent'),
    raw: read('--color-untyped'),
    error: read('--color-error'),
    text: read('--color-ui-muted'),
    grid: read('--color-surface'),
    font: read('--font-ui'),
  };
}

/** Round `value` up to a tidy number (10, 20, 25, 50, 100, ...). */
function niceCeiling(value) {
  if (value <= 0) return 10;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 2, 2.5, 5, 10];
  const step = steps.find((candidate) => candidate * magnitude >= value);
  return step * magnitude;
}

/** Map data values to canvas pixels. */
function createScales(width, height, maxTime, maxWpm) {
  const { padding } = CHART;
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  return {
    plotWidth,
    plotHeight,
    x: (time) => padding.left + (maxTime === 0 ? 0 : (time / maxTime) * plotWidth),
    y: (wpm) => padding.top + plotHeight - (wpm / maxWpm) * plotHeight,
  };
}

function drawGrid(ctx, scales, maxWpm, maxTime, colors) {
  const { padding } = CHART;
  ctx.font = `${CHART.fontSizePx}px ${colors.font}`;
  ctx.fillStyle = colors.text;
  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = CHART.gridLineWidth;

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= CHART.targetGridLines; i += 1) {
    const value = (maxWpm / CHART.targetGridLines) * i;
    const y = scales.y(value);
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(padding.left + scales.plotWidth, y);
    ctx.stroke();
    ctx.fillText(String(Math.round(value)), padding.left - 8, y);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const labelCount = Math.min(Math.max(1, Math.floor(maxTime)), CHART.targetGridLines + 2);
  for (let i = 0; i <= labelCount; i += 1) {
    const time = (maxTime / labelCount) * i;
    ctx.fillText(`${Math.round(time)}s`, scales.x(time), padding.top + scales.plotHeight + 10);
  }
}

function drawLine(ctx, points, color, width, showDots) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  if (showDots) {
    for (const [x, y] of points) {
      ctx.beginPath();
      ctx.arc(x, y, CHART.pointRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Draw an "x" on every sample that had mistakes. */
function drawErrorMarkers(ctx, samples, scales, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = CHART.wpmLineWidth - 0.5;
  for (const sample of samples) {
    if (sample.errors <= 0) continue;
    const size = Math.min(
      CHART.errorMarkerMaxRadius,
      CHART.errorMarkerBaseRadius + (sample.errors - 1) * CHART.errorMarkerStepRadius,
    );
    const x = scales.x(sample.time);
    const y = scales.y(sample.raw);
    ctx.beginPath();
    ctx.moveTo(x - size, y - size);
    ctx.lineTo(x + size, y + size);
    ctx.moveTo(x + size, y - size);
    ctx.lineTo(x - size, y + size);
    ctx.stroke();
  }
}

function drawLegend(ctx, colors, width) {
  const items = [['wpm', colors.wpm], ['raw', colors.raw], ['errors', colors.error]];
  ctx.font = `${CHART.fontSizePx}px ${colors.font}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  let x = width - CHART.padding.right;
  for (const [label, color] of [...items].reverse()) {
    ctx.fillStyle = colors.text;
    ctx.fillText(label, x, CHART.padding.top / 2);
    x -= ctx.measureText(label).width + 6;
    ctx.fillStyle = color;
    ctx.fillRect(x - 10, CHART.padding.top / 2 - 4, 10, 8);
    x -= CHART.legendGapPx + 10;
  }
}

/**
 * Draw the chart once at the canvas's current size.
 * @param {HTMLCanvasElement} canvas
 * @param {Array<{time: number, wpm: number, raw: number, errors: number}>} samples
 */
export function drawChart(canvas, samples) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0 || height === 0) return;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);

  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const colors = readColors();
  const maxTime = Math.max(1, ...samples.map((sample) => sample.time));
  const maxWpm = niceCeiling(Math.max(...samples.flatMap((sample) => [sample.wpm, sample.raw]), 1));
  const scales = createScales(width, height, maxTime, maxWpm);

  drawGrid(ctx, scales, maxWpm, maxTime, colors);
  drawLegend(ctx, colors, width);
  if (samples.length === 0) return;

  const toPoints = (key) => samples.map((sample) => [scales.x(sample.time), scales.y(sample[key])]);
  const enoughForLine = samples.length >= CHART.minPointsForLine;
  drawLine(ctx, toPoints('raw'), colors.raw, CHART.rawLineWidth, !enoughForLine);
  drawLine(ctx, toPoints('wpm'), colors.wpm, CHART.wpmLineWidth, true);
  drawErrorMarkers(ctx, samples, scales, colors.error);
}

/**
 * Draw the chart and keep it crisp when the canvas is resized.
 * @param {HTMLCanvasElement} canvas
 * @param {Array<object>} samples
 * @returns {() => void} Call to stop watching for resizes.
 */
export function attachChart(canvas, samples) {
  drawChart(canvas, samples);
  const observer = new ResizeObserver(() => drawChart(canvas, samples));
  observer.observe(canvas);
  return () => observer.disconnect();
}
