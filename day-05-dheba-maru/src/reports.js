// reports.js - period ranges and aggregation. Pure: no DOM, no storage.
// All dates are local 'YYYY-MM-DD' strings, so they compare correctly as plain text.

import { localDate, parseDate, addDays, METHODS } from './money.js';

const MAX_DAYS = 366; // the daily chart never draws more than a year of bars

// opts: { now: Date, month: 'YYYY-MM', from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' }
export function periodRange(kind, opts = {}) {
  const now = opts.now || new Date();
  if (kind === 'week') {
    // getDay(): Sunday = 0, so subtracting it lands on the Sunday of this week.
    const start = addDays(now, -now.getDay());
    return { from: localDate(start), to: localDate(addDays(start, 6)) };
  }
  if (kind === 'month') {
    const m = /^(\d{4})-(\d{2})$/.exec(opts.month || '');
    const y = m ? +m[1] : now.getFullYear();
    const mo = m ? +m[2] - 1 : now.getMonth();
    // Day 0 of the NEXT month is the last day of this month (handles Feb and leap years).
    return { from: localDate(new Date(y, mo, 1)), to: localDate(new Date(y, mo + 1, 0)) };
  }
  if (kind === 'custom') {
    let from = parseDate(opts.from) ? opts.from : localDate(now);
    let to = parseDate(opts.to) ? opts.to : localDate(now);
    if (from > to) [from, to] = [to, from]; // swap if reversed
    return { from, to };
  }
  const today = localDate(now);
  return { from: today, to: today };
}

export function filterByRange(entries, range) {
  return entries.filter((e) => e.date >= range.from && e.date <= range.to);
}

export function totals(entries) {
  let income = 0;
  let expense = 0;
  for (const e of entries) {
    if (e.type === 'i') income += e.amount;
    else expense += e.amount;
  }
  return { income, expense, net: income - expense };
}

// Expense per tag, biggest first, zero rows dropped.
export function expenseByTag(entries) {
  const map = new Map();
  let sum = 0;
  for (const e of entries) {
    if (e.type !== 'e') continue;
    const row = map.get(e.tag) || { tag: e.tag, count: 0, amount: 0 };
    row.count += 1;
    row.amount += e.amount;
    map.set(e.tag, row);
    sum += e.amount;
  }
  return [...map.values()]
    .filter((r) => r.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .map((r) => ({ ...r, percent: sum ? Math.round((r.amount / sum) * 100) : 0 }));
}

// { esewa: {out, in}, cash: {...}, bank: {...} }
export function byMethod(entries) {
  const out = {};
  for (const m of METHODS) out[m] = { out: 0, in: 0 };
  for (const e of entries) {
    const row = out[e.method];
    if (!row) continue;
    if (e.type === 'i') row.in += e.amount;
    else row.out += e.amount;
  }
  return out;
}

// One item per day in the range, zero-filled.
export function dailyExpenseSeries(entries, range) {
  const totalsByDate = new Map();
  for (const e of entries) {
    if (e.type === 'e') totalsByDate.set(e.date, (totalsByDate.get(e.date) || 0) + e.amount);
  }
  const first = parseDate(range.from);
  const last = parseDate(range.to);
  const series = [];
  if (!first || !last) return series;
  for (let d = first; d <= last; d = addDays(d, 1)) {
    const key = localDate(d);
    series.push({ date: key, amount: totalsByDate.get(key) || 0 });
  }
  return series.length > MAX_DAYS ? series.slice(series.length - MAX_DAYS) : series;
}

// Totals for the calendar month containing `now` (used by the savings goal).
export function monthTotals(entries, now = new Date()) {
  const range = periodRange('month', { now });
  return totals(filterByRange(entries, range));
}
