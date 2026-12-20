// money.js - pure helpers: number formatting, LOCAL dates, balance, savings goal, tag lists.
// No DOM and no storage in here, so Node can test it.

export const MAX_AMOUNT = 999999999; // 9 digits
export const METHODS = ['esewa', 'cash', 'bank'];
export const METHOD_LABELS = { esewa: 'eSewa', cash: 'Cash', bank: 'Bank' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ---------- formatting ----------

// 'en-IN' groups digits the Nepali way: 1,00,000
const nf = new Intl.NumberFormat('en-IN');

export function formatNumber(n) {
  return nf.format(n);
}

export function formatNPR(n) {
  return 'NPR ' + nf.format(n);
}

// +1,500 for income, plain for expense/zero, -300 for negatives
export function formatSigned(n) {
  return (n > 0 ? '+' : '') + nf.format(n);
}

// Turn typed text ("1,200", " 50 ", "-30") into a clamped integer, or null.
export function parseMoney(text, allowNegative = false) {
  const cleaned = String(text).replace(/[,\s]/g, '');
  const re = allowNegative ? /^-?\d{1,9}$/ : /^\d{1,9}$/;
  if (!re.test(cleaned)) return null;
  return Math.max(-MAX_AMOUNT, Math.min(MAX_AMOUNT, parseInt(cleaned, 10)));
}

// ---------- local dates ----------
// WHY local getters: Nepal is UTC+5:45. toISOString() gives the UTC date, which is
// still "yesterday" between 00:00 and 05:45 local time. So we never use it.

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function localDate(d = new Date()) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

export function localTime(ts) {
  const d = new Date(ts);
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}

// 'YYYY-MM-DD' -> Date at local midnight, or null if not a real calendar date.
export function parseDate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str));
  if (!m) return null;
  const y = +m[1], mo = +m[2] - 1, day = +m[3];
  const d = new Date(y, mo, day);
  // new Date(2026, 1, 31) rolls over to March, so check it came back unchanged
  if (d.getFullYear() !== y || d.getMonth() !== mo || d.getDate() !== day) return null;
  return d;
}

export function addDays(d, n) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function shortDate(str) {
  const d = parseDate(str);
  return d ? MONTHS[d.getMonth()] + ' ' + d.getDate() : String(str);
}

export function longDate(str) {
  const d = parseDate(str);
  if (!d) return String(str);
  return DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
}

export function monthLabel(ym) {
  const m = /^(\d{4})-(\d{2})$/.exec(ym);
  return m ? MONTHS[+m[2] - 1] + ' ' + m[1] : ym;
}

// ---------- ids ----------

export function newId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

// ---------- balance ----------
// Never stored. Always computed from the start balance and the entries.

export function balance(startBalance, entries) {
  let total = startBalance;
  for (const e of entries) total += e.type === 'i' ? e.amount : -e.amount;
  return total;
}

// ---------- savings goal ----------
// goal: { target, deadline }; bal: current balance;
// monthIncome / monthExpense: totals for the CURRENT calendar month; now: a Date.
export function goalStatus(goal, bal, monthIncome, monthExpense, now = new Date()) {
  if (!goal) return null;
  const net = monthIncome - monthExpense;
  if (bal >= goal.target) {
    return { status: 'ok', reached: true, text: 'Goal reached', monthlyNeed: 0, monthsLeft: 0, net, ratio: 1 };
  }
  const dl = parseDate(goal.deadline) || now;
  // Count the current month too, and never go below 1 (past deadline = 1).
  const monthsLeft = Math.max(1, (dl.getFullYear() - now.getFullYear()) * 12 + (dl.getMonth() - now.getMonth()) + 1);
  const monthlyNeed = Math.ceil(Math.max(0, goal.target - bal) / monthsLeft);
  const ratio = monthlyNeed === 0 ? 1 : net / monthlyNeed;
  // Integer compare (net*10 >= need*7) avoids floating point surprises at exactly 0.7.
  let status = 'bad';
  if (net >= monthlyNeed) status = 'ok';
  else if (net * 10 >= monthlyNeed * 7) status = 'warn';
  const text = status === 'ok' ? 'On track' : status === 'warn' ? 'A little behind' : 'Behind';
  return { status, reached: false, text, monthlyNeed, monthsLeft, net, ratio };
}

// ---------- tags ----------
// The fixed tag lists and the helpers that merge custom/hidden tags in.
// Order matters: the wheel always starts at index 0 (Food / Salary).
export const DEFAULT_TAGS = {
  e: [
    ['food', 'Food'], ['groceries', 'Groceries'], ['petrol', 'Petrol'], ['health', 'Health'],
    ['bike', 'Bike'], ['fun', 'Fun'], ['shopping', 'Shopping'], ['data', 'Data'],
    ['transport', 'Transport'], ['study', 'Study'], ['others', 'Others'],
  ].map(([key, label]) => ({ key, label })),
  i: [
    ['salary', 'Salary'], ['allowance', 'Allowance'], ['gift', 'Gift'], ['other', 'Other'],
  ].map(([key, label]) => ({ key, label })),
};

export const MAX_LABEL = 20;

// 'My Momo!' -> 'my-momo'
export function slug(text) {
  return String(text).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, MAX_LABEL);
}

// Every tag of a type, hidden or not: defaults with custom ones inserted before the last one.
export function allTags(type, settings) {
  const base = DEFAULT_TAGS[type];
  const custom = (settings.customTags && settings.customTags[type]) || [];
  return [...base.slice(0, -1), ...custom, base[base.length - 1]];
}

// The list the wheel uses: all tags minus hidden ones. Never empty.
export function tagList(type, settings) {
  const hidden = settings.hiddenTags || [];
  const list = allTags(type, settings).filter((t) => !hidden.includes(t.key));
  return list.length ? list : [DEFAULT_TAGS[type][DEFAULT_TAGS[type].length - 1]];
}

// Label for a stored key. Hidden tags still resolve; unknown keys show as the key itself.
export function tagLabel(type, key, settings) {
  const found = allTags(type, settings).find((t) => t.key === key);
  return found ? found.label : key;
}

export function tagExists(type, key, settings) {
  return allTags(type, settings).some((t) => t.key === key);
}

// A key for a new custom tag that does not clash with any tag of either type.
export function uniqueKey(label, settings) {
  const base = slug(label) || 'tag';
  const taken = new Set([...allTags('e', settings), ...allTags('i', settings)].map((t) => t.key));
  let key = base;
  let n = 2;
  while (taken.has(key)) key = base.slice(0, MAX_LABEL - 3) + '-' + n++;
  return key;
}
