// views/statement.js - all entries grouped by date, newest first, with an edit sheet.

import { h, screenBar, numberPad, typeDigit, eraseDigit, openSheet, toast } from '../ui.js';
import { formatNumber, formatNPR, longDate, localDate, addDays, METHODS, METHOD_LABELS, tagList, tagLabel } from '../money.js';
import { fx } from '../feedback.js';

const PAGE = 150; // rows drawn at once; "Show more" adds another page

function dayHeading(date) {
  const now = new Date();
  if (date === localDate(now)) return 'Today';
  if (date === localDate(addDays(now, -1))) return 'Yesterday';
  return longDate(date);
}

export function renderStatement(root, app) {
  root.classList.add('statement');
  const balanceEl = h('div', { class: 'balance-num mono' });
  const head = h('div', { class: 'balance' }, h('span', { class: 'muted', text: 'Balance' }), balanceEl);
  const listEl = h('div', { class: 'stmt-list' });
  let shown = PAGE;

  function render() {
    const bal = app.balance();
    balanceEl.textContent = (bal < 0 ? '-' : '') + 'NPR ' + formatNumber(Math.abs(bal));
    listEl.replaceChildren();
    if (!app.entries.length) {
      listEl.append(h('div', { class: 'empty' },
        h('p', { text: 'Nothing here yet. Your entries will show up here.' }),
        h('button', { class: 'btn', type: 'button', text: 'Log an entry', onclick: () => app.navigate('entry') })));
      return;
    }
    const newestFirst = [...app.entries].reverse().slice(0, shown);
    let lastDate = '';
    let group = null;
    for (const e of newestFirst) {
      if (e.date !== lastDate) {
        lastDate = e.date;
        group = h('section', { class: 'day' }, h('h2', { class: 'day-head', text: dayHeading(e.date) }));
        listEl.append(group);
      }
      const label = tagLabel(e.type, e.tag, app.settings);
      const sub = [e.remark, METHOD_LABELS[e.method]].filter(Boolean).join(' · ');
      group.append(h('button', {
        class: 'row', type: 'button', onclick: () => openEditSheet(app, e, render),
        'aria-label': `${label}, ${e.type === 'i' ? 'income' : 'expense'} ${formatNPR(e.amount)}. Edit`,
      },
      h('span', { class: 'row-main' },
        h('span', { class: 'row-tag', text: label }),
        h('span', { class: 'row-sub muted', text: sub })),
      h('span', { class: 'row-amt mono' + (e.type === 'i' ? ' inc' : ''), text: (e.type === 'i' ? '+' : '') + formatNumber(e.amount) })));
    }
    if (app.entries.length > shown) {
      listEl.append(h('button', {
        class: 'btn quiet', type: 'button', text: 'Show more',
        onclick: () => { shown += PAGE; render(); },
      }));
    }
  }

  root.append(screenBar('Statement', app.navigate), head, listEl,
    h('nav', { class: 'foot', 'aria-label': 'More screens' }, h('a', { href: '#reports', text: 'Reports' })));
  render();
}

// ---------- edit sheet ----------
// Date and time are fixed. Everything else can change; id, date and ts are kept.
function openEditSheet(app, entry, onDone) {
  const s = {
    amount: String(entry.amount), type: entry.type, tag: entry.tag, method: entry.method, remark: entry.remark,
  };

  openSheet('Edit entry', (sheet, close) => {
    const amountEl = h('span', { class: 'amount', 'data-size': 'l' });
    const panel = h('div', { class: 'display mini' }, h('span', { class: 'cur', text: 'NPR' }), amountEl);
    const typeBtns = { e: null, i: null };
    const chips = h('div', { class: 'chips' });
    const methodBtns = {};
    const remark = h('input', { class: 'field', type: 'text', maxlength: '80', value: s.remark, placeholder: 'Remark (optional)', 'aria-label': 'Remark', autocomplete: 'off' });

    function paintAmount() {
      const shown = s.amount ? formatNumber(Number(s.amount)) : '0';
      amountEl.textContent = shown;
      amountEl.dataset.size = shown.length <= 8 ? 'l' : shown.length <= 10 ? 'm' : 's';
      amountEl.classList.toggle('empty', !s.amount);
    }
    function paintType() {
      for (const t of ['e', 'i']) {
        typeBtns[t].classList.toggle('on', s.type === t);
        typeBtns[t].setAttribute('aria-checked', String(s.type === t));
      }
    }
    function paintTags() {
      chips.replaceChildren();
      const list = [...tagList(s.type, app.settings)];
      // keep the entry's own tag visible even if it was hidden or removed since
      if (!list.some((t) => t.key === s.tag)) list.push({ key: s.tag, label: tagLabel(s.type, s.tag, app.settings) });
      for (const t of list) {
        chips.append(h('button', {
          type: 'button', class: 'chip' + (t.key === s.tag ? ' on' : ''), text: t.label,
          onclick: () => { s.tag = t.key; fx('toggle', 'click'); paintTags(); },
        }));
      }
    }
    function paintMethod() {
      for (const m of METHODS) {
        methodBtns[m].classList.toggle('on', s.method === m);
        methodBtns[m].setAttribute('aria-checked', String(s.method === m));
      }
    }

    function setType(t) {
      if (s.type === t) return;
      s.type = t;
      s.tag = tagList(t, app.settings)[0].key;
      fx('toggle', 'click');
      paintType();
      paintTags();
    }

    for (const [t, text] of [['e', 'Expense'], ['i', 'Income']]) {
      typeBtns[t] = h('button', { class: 'opt', type: 'button', role: 'radio', onclick: () => setType(t) }, h('span', { class: 'dot ' + t }), text);
    }
    for (const m of METHODS) {
      methodBtns[m] = h('button', {
        class: 'opt', type: 'button', role: 'radio', text: METHOD_LABELS[m],
        onclick: () => { s.method = m; fx('snap', 'click'); paintMethod(); },
      });
    }

    const pad = numberPad({
      onDigit: (d) => { const next = typeDigit(s.amount, d); if (next !== null) { s.amount = next; paintAmount(); } },
      onBack: () => { s.amount = eraseDigit(s.amount); paintAmount(); },
    });

    const save = h('button', {
      class: 'btn primary', type: 'button', text: 'Save',
      onclick: () => {
        const amount = Number(s.amount) || 0;
        if (amount < 1) { toast('Amount must be at least 1'); return; }
        app.updateEntry(entry.id, { amount, type: s.type, tag: s.tag, method: s.method, remark: remark.value.trim().slice(0, 80) });
        fx('save', 'thud');
        close();
        toast('Saved');
        onDone();
      },
    });
    const del = h('button', {
      class: 'btn danger', type: 'button', text: 'Delete',
      onclick: () => {
        const removed = app.removeEntry(entry.id);
        close();
        onDone();
        if (!removed) return;
        fx('undo');
        toast('Entry deleted', { label: 'Undo', run: () => { app.insertEntryAt(removed.entry, removed.index); onDone(); } });
      },
    });

    sheet.append(
      h('div', { class: 'sheet-head' }, h('h2', { class: 'sheet-title', text: 'Edit entry' }), h('span', { class: 'muted', text: longDate(entry.date) })),
      h('div', { class: 'toggle small', role: 'radiogroup', 'aria-label': 'Entry type' }, typeBtns.e, typeBtns.i),
      panel, pad,
      h('p', { class: 'label', text: 'Tag' }), chips,
      h('p', { class: 'label', text: 'Paid with' }),
      h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Payment method' }, ...METHODS.map((m) => methodBtns[m])),
      h('p', { class: 'label', text: 'Remark' }), remark,
      h('div', { class: 'sheet-actions' }, del, save));
    paintAmount(); paintType(); paintTags(); paintMethod();
  });
}
