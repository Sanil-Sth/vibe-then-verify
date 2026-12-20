// views/reports.js - period chips, three figures, savings goal, categories, charts, by-method.

import { h, screenBar, countUp, reducedMotion } from '../ui.js';
import { formatNumber, formatSigned, localDate, shortDate, monthLabel, METHODS, METHOD_LABELS, tagLabel } from '../money.js';
import { periodRange, filterByRange, totals, expenseByTag, byMethod, dailyExpenseSeries } from '../reports.js';
import { pieChart, barChart, sliceClass } from '../charts.js';

// Remembered while the app is open, so coming back from Statement keeps your period.
const view = { kind: 'month', month: localDate().slice(0, 7), from: localDate(), to: localDate(), chart: 'chart', methodOpen: false };

const KINDS = [['today', 'Today'], ['week', 'Week'], ['month', 'Month'], ['custom', 'Custom']];

export function renderReports(root, app) {
  root.classList.add('reports');
  const chipRow = h('div', { class: 'chiprow', role: 'radiogroup', 'aria-label': 'Period' });
  const controls = h('div', { class: 'controls' });
  const body = h('div', { class: 'rbody' });

  function paintChips() {
    chipRow.replaceChildren(...KINDS.map(([kind, label]) => h('button', {
      type: 'button', role: 'radio', class: 'chip' + (view.kind === kind ? ' on' : ''), 'aria-checked': String(view.kind === kind), text: label,
      onclick: () => { view.kind = kind; paintChips(); paintControls(); paintBody(); },
    })));
  }

  function paintControls() {
    controls.replaceChildren();
    if (view.kind === 'month') {
      const input = h('input', { class: 'field', type: 'month', value: view.month, 'aria-label': 'Month' });
      input.addEventListener('change', () => { if (input.value) { view.month = input.value; paintBody(); } });
      controls.append(input);
    } else if (view.kind === 'custom') {
      const from = h('input', { class: 'field', type: 'date', value: view.from, 'aria-label': 'From date' });
      const to = h('input', { class: 'field', type: 'date', value: view.to, 'aria-label': 'To date' });
      const apply = () => { view.from = from.value || view.from; view.to = to.value || view.to; paintBody(); };
      from.addEventListener('change', apply);
      to.addEventListener('change', apply);
      controls.append(from, h('span', { class: 'muted', text: 'to' }), to);
    }
  }

  function rangeText(range) {
    if (view.kind === 'today') return 'Today, ' + shortDate(range.from);
    if (view.kind === 'month') return monthLabel(view.month);
    return range.from === range.to ? shortDate(range.from) : shortDate(range.from) + ' to ' + shortDate(range.to);
  }

  function paintBody() {
    const range = periodRange(view.kind, { month: view.month, from: view.from, to: view.to });
    const rows = filterByRange(app.entries, range);
    const sums = totals(rows);
    body.replaceChildren();

    if (view.kind !== 'month') body.append(h('p', { class: 'range muted', text: rangeText(range) }));

    // three big figures, counted up
    const fig = (label, value, cls) => {
      const num = h('div', { class: 'fig-num mono ' + (cls || '') });
      countUp(num, value, cls === 'net' ? formatSigned : formatNumber);
      return h('div', { class: 'fig' }, h('span', { class: 'muted', text: label }), num);
    };
    body.append(h('div', { class: 'figures' }, fig('Income', sums.income), fig('Expenses', sums.expense), fig('Net', sums.net, 'net')));

    paintGoal();

    if (!rows.length) {
      body.append(h('div', { class: 'empty' },
        h('p', { text: 'Nothing logged for this period.' }),
        h('button', { class: 'btn', type: 'button', text: 'Log an entry', onclick: () => app.navigate('entry') })));
      return;
    }
    const cats = expenseByTag(rows);
    paintCategories(cats);
    paintCharts(rows, range, cats);
    paintMethods(rows);
  }

  function paintGoal() {
    const g = app.goal();
    const goal = app.settings.goal;
    if (!g || !goal) return;
    const bal = app.balance();
    const frac = Math.max(0, Math.min(1, bal / goal.target));
    const fill = h('span', { class: 'fill', 'data-state': g.status });
    fill.style.width = reducedMotion() ? frac * 100 + '%' : '0%';
    const text = g.reached
      ? 'Goal reached'
      : `${g.text}: ${formatSigned(g.net)} of ${formatNumber(g.monthlyNeed)} needed this month`;
    body.append(h('section', { class: 'goal' },
      h('div', { class: 'goal-top' }, h('span', { class: 'muted', text: 'Savings goal' }),
        h('span', { class: 'muted mono', text: `${formatNumber(bal)} / ${formatNumber(goal.target)}` })),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(frac * 100)), 'aria-label': 'Savings progress' }, fill),
      h('p', { class: 'goal-text', 'data-state': g.status, text })));
    if (!reducedMotion()) requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = frac * 100 + '%'; }));
  }

  function paintCategories(cats) {
    if (!cats.length) return;
    const sec = h('section', { class: 'block' }, h('h2', { class: 'block-title', text: 'Where it went' }));
    cats.forEach((c, i) => {
      sec.append(h('div', { class: 'cat' },
        h('span', { class: 'swatch ' + sliceClass(i) }),
        h('span', { class: 'cat-name', text: tagLabel('e', c.tag, app.settings) }),
        h('span', { class: 'cat-count muted', text: '×' + c.count }),
        h('span', { class: 'cat-amt mono', text: formatNumber(c.amount) }),
        h('span', { class: 'cat-pct muted mono', text: c.percent + '%' })));
    });
    body.append(sec);
  }

  function paintCharts(rows, range, cats) {
    const sec = h('section', { class: 'block' });
    const content = h('div', { class: 'chart-content' });
    const seg = h('div', { class: 'seg compact', role: 'radiogroup', 'aria-label': 'Chart or list' });
    const draw = () => {
      seg.replaceChildren(...[['chart', 'Chart'], ['list', 'List']].map(([k, label]) => h('button', {
        type: 'button', role: 'radio', class: 'opt' + (view.chart === k ? ' on' : ''), 'aria-checked': String(view.chart === k), text: label,
        onclick: () => { view.chart = k; draw(); },
      })));
      content.replaceChildren();
      const series = dailyExpenseSeries(rows, range);
      const animate = !reducedMotion();
      if (!cats.length) {
        content.append(h('p', { class: 'muted', text: 'No expenses in this period.' }));
      } else if (view.chart === 'chart') {
        const pie = h('div', { class: 'pie-wrap' });
        const bars = h('div', { class: 'bars-wrap' });
        content.append(pie, bars);
        pieChart(pie, cats, animate);
        barChart(bars, series, animate);
      } else {
        // List view: the same daily numbers as text, newest day first, empty days left out
        const days = series.filter((d) => d.amount > 0).reverse();
        for (const d of days) {
          content.append(h('div', { class: 'cat' }, h('span', { class: 'cat-name', text: shortDate(d.date) }), h('span', { class: 'cat-amt mono', text: formatNumber(d.amount) })));
        }
      }
    };
    sec.append(h('div', { class: 'block-head' }, h('h2', { class: 'block-title', text: 'Spending' }), seg), content);
    body.append(sec);
    draw();
  }

  function paintMethods(rows) {
    const m = byMethod(rows);
    const panel = h('div', { class: 'method-table' },
      h('div', { class: 'mrow head muted' }, h('span'), h('span', { text: 'Out' }), h('span', { text: 'In' })),
      ...METHODS.map((k) => h('div', { class: 'mrow' }, h('span', { text: METHOD_LABELS[k] }), h('span', { class: 'mono', text: formatNumber(m[k].out) }), h('span', { class: 'mono', text: formatNumber(m[k].in) }))));
    panel.hidden = !view.methodOpen;
    const toggle = h('button', {
      type: 'button', class: 'collapse-btn', 'aria-expanded': String(view.methodOpen),
      onclick: () => { view.methodOpen = !view.methodOpen; panel.hidden = !view.methodOpen; toggle.setAttribute('aria-expanded', String(view.methodOpen)); },
    }, h('span', { text: 'By payment method' }), h('span', { class: 'muted', text: view.methodOpen ? 'Hide' : 'Show' }));
    toggle.addEventListener('click', () => { toggle.lastChild.textContent = view.methodOpen ? 'Hide' : 'Show'; });
    body.append(h('section', { class: 'block' }, toggle, panel));
  }

  root.append(screenBar('Reports', app.navigate), chipRow, controls, body,
    h('nav', { class: 'foot', 'aria-label': 'More screens' }, h('a', { href: '#statement', text: 'Statement' })));
  paintChips();
  paintControls();
  paintBody();
}
