// csv.js - CSV export and import. Pure: no DOM, no storage.
// Columns: id,date,time,type,amount,tag,remark,method

import { MAX_AMOUNT, METHODS, localTime, parseDate, newId, slug, MAX_LABEL } from './money.js';

const HEADER = ['id', 'date', 'time', 'type', 'amount', 'tag', 'remark', 'method'];
const BOM = '\uFEFF'; // lets Excel read UTF-8 correctly

// ---------- export ----------

// Quote a field only when needed (comma, quote, newline). A quote inside is doubled. (RFC 4180)
function quoteField(value) {
  const s = String(value);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// Spreadsheet formula safety: Excel runs cells that start with = + - @.
// We add one leading ' on export and take one off on import.
const FORMULA_START = /^'*[=+\-@\t\r]/;

export function guardRemark(remark) {
  return FORMULA_START.test(remark) ? "'" + remark : remark;
}

export function unguardRemark(remark) {
  return FORMULA_START.test(remark) && remark[0] === "'" ? remark.slice(1) : remark;
}

export function toCsv(entries) {
  const lines = [HEADER.join(',')];
  for (const e of entries) {
    lines.push([
      e.id, e.date, localTime(e.ts), e.type === 'i' ? 'income' : 'expense',
      e.amount, e.tag, guardRemark(e.remark || ''), e.method,
    ].map(quoteField).join(','));
  }
  return BOM + lines.join('\r\n') + '\r\n';
}

// ---------- parser ----------

// Small state machine. Handles quoted fields, "" escapes, commas and newlines
// inside quotes, and CRLF / LF / CR line ends. Returns an array of rows (arrays of strings).
export function parseCsv(text) {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; } // doubled quote = one literal quote
        else inQuotes = false; // closing quote
      } else {
        field += ch; // anything else (even newline) belongs to the field
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++; // treat CRLF as one line end
      row.push(field); field = '';
      rows.push(row); row = [];
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  // drop blank lines
  return rows.filter((r) => !(r.length === 1 && r[0].trim() === ''));
}

// ---------- import ----------

// existingEntries: what is already stored (never changed here).
// knownTag(type, key): true if the tag already exists (hidden or not).
// Returns { added, newTags: {e:[], i:[]}, imported, skipped, error? }
export function importCsv(text, existingEntries, knownTag, makeId = newId) {
  const result = { added: [], newTags: { e: [], i: [] }, imported: 0, skipped: 0 };
  const rows = parseCsv(text);
  if (!rows.length) return { ...result, error: 'The file is empty.' };

  const col = {};
  rows[0].forEach((name, i) => { col[name.trim().toLowerCase()] = i; });
  if (col.type === undefined || col.amount === undefined || col.date === undefined) {
    return { ...result, error: 'This does not look like a dheba.maru CSV.' };
  }
  const get = (r, name) => (col[name] === undefined ? '' : (r[col[name]] ?? ''));

  const seenIds = new Set(existingEntries.map((e) => e.id));
  const pendingTags = { e: new Map(), i: new Map() }; // key -> label, for tags created by this file

  for (const r of rows.slice(1)) {
    const typeText = get(r, 'type').trim().toLowerCase();
    const type = typeText === 'expense' ? 'e' : typeText === 'income' ? 'i' : null;
    const amountText = get(r, 'amount').replace(/,/g, '').trim();
    const method = get(r, 'method').trim().toLowerCase();
    const date = get(r, 'date').trim();
    const dateObj = parseDate(date);
    const amount = /^\d{1,9}$/.test(amountText) ? parseInt(amountText, 10) : 0;

    if (!type || amount < 1 || amount > MAX_AMOUNT || !METHODS.includes(method) || !dateObj) {
      result.skipped++;
      continue;
    }

    let id = get(r, 'id').trim().slice(0, 64);
    if (id && seenIds.has(id)) { result.skipped++; continue; } // already have it
    if (!id) id = makeId();
    seenIds.add(id);

    // time is optional; default to 00:00
    const tm = /^(\d{1,2}):(\d{2})$/.exec(get(r, 'time').trim());
    const hh = tm ? Math.min(23, +tm[1]) : 0;
    const mm = tm ? Math.min(59, +tm[2]) : 0;
    const ts = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), hh, mm).getTime();

    // tag: known key, or a new custom tag of this type
    const rawTag = get(r, 'tag').trim();
    let tag = slug(rawTag) || (type === 'e' ? 'others' : 'other');
    if (!knownTag(type, tag) && !pendingTags[type].has(tag)) {
      pendingTags[type].set(tag, rawTag.slice(0, MAX_LABEL) || tag);
    }

    result.added.push({
      id, ts, date, type, amount, tag,
      remark: unguardRemark(get(r, 'remark')).slice(0, 80),
      method,
    });
    result.imported++;
  }
  for (const t of ['e', 'i']) {
    for (const [key, label] of pendingTags[t]) result.newTags[t].push({ key, label });
  }
  return result;
}
