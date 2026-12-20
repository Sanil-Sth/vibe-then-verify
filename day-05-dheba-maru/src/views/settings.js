// views/settings.js - settings screen and the first-run sheet.

import { h, screenBar, toast, openSheet } from '../ui.js';
import { formatNPR, parseMoney, localDate, allTags, tagExists, uniqueKey, MAX_LABEL } from '../money.js';
import { toCsv, importCsv } from '../csv.js';
import { fx } from '../feedback.js';

const VERSION = '1.0.0';
const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

// A plain on/off switch. It is a button with role="switch", so keyboards and screen readers work.
function switchButton(on, label, onChange) {
  const btn = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(on), 'aria-label': label }, h('span', { class: 'switch-knob' }));
  btn.addEventListener('click', () => {
    const next = btn.getAttribute('aria-checked') !== 'true';
    btn.setAttribute('aria-checked', String(next));
    fx('toggle', 'click');
    onChange(next);
  });
  return btn;
}

const group = (title, ...rows) => h('section', { class: 'sgroup' }, h('h2', { class: 'sgroup-title', text: title }), ...rows);
const srow = (label, control, hint) => h('div', { class: 'srow' },
  h('span', { class: 'srow-label' }, label, hint ? h('small', { class: 'muted', text: hint }) : null), control);

export function renderSettings(root, app) {
  root.classList.add('settings');
  const s = () => app.settings;

  // ----- balance -----
  const balanceText = h('span', { class: 'mono', text: formatNPR(app.balance()) });
  const startInput = h('input', { class: 'field num-field', type: 'text', inputmode: 'numeric', value: String(s().startBalance), 'aria-label': 'Starting balance' });
  startInput.addEventListener('change', () => {
    const v = parseMoney(startInput.value, true);
    if (v === null) { toast('Use a whole number, like 5000'); startInput.value = String(s().startBalance); return; }
    app.updateSettings({ startBalance: v });
    startInput.value = String(v);
    balanceText.textContent = formatNPR(app.balance());
    toast('Saved');
  });

  // ----- savings goal -----
  const targetInput = h('input', { class: 'field num-field', type: 'text', inputmode: 'numeric', placeholder: 'none', value: s().goal ? String(s().goal.target) : '', 'aria-label': 'Savings target' });
  const deadlineInput = h('input', { class: 'field', type: 'date', value: s().goal ? s().goal.deadline : '', 'aria-label': 'Goal deadline', min: localDate() });
  function saveGoal() {
    const raw = targetInput.value.trim();
    if (!raw && !deadlineInput.value) { app.updateSettings({ goal: null }); toast('Goal cleared'); return; }
    const target = parseMoney(raw);
    if (target === null || target < 1 || !deadlineInput.value) { return; } // wait until both are filled in
    app.updateSettings({ goal: { target, deadline: deadlineInput.value } });
    toast('Goal saved');
  }
  targetInput.addEventListener('change', saveGoal);
  deadlineInput.addEventListener('change', saveGoal);
  const clearGoal = h('button', {
    type: 'button', class: 'btn quiet', text: 'Clear goal',
    onclick: () => { targetInput.value = ''; deadlineInput.value = ''; saveGoal(); },
  });

  // ----- tags (per type) -----
  function tagGroup(type, title) {
    const details = h('details', { class: 'tags' });
    const list = h('div', { class: 'taglist' });
    const addInput = h('input', { class: 'field', type: 'text', maxlength: String(MAX_LABEL), placeholder: 'New tag', 'aria-label': 'New ' + title + ' tag' });

    function visibleCount() {
      return allTags(type, s()).filter((t) => !s().hiddenTags.includes(t.key)).length;
    }
    function paint() {
      list.replaceChildren();
      const custom = s().customTags[type].map((t) => t.key);
      for (const t of allTags(type, s())) {
        const hidden = s().hiddenTags.includes(t.key);
        const controls = h('span', { class: 'tag-controls' });
        if (custom.includes(t.key)) {
          controls.append(h('button', { type: 'button', class: 'link-btn', text: 'Rename', 'aria-label': 'Rename ' + t.label, onclick: () => rename(t) }));
        }
        controls.append(switchButton(!hidden, (hidden ? 'Show ' : 'Hide ') + t.label, (shown) => toggleHidden(t, shown)));
        list.append(h('div', { class: 'srow' + (hidden ? ' off' : '') }, h('span', { class: 'srow-label', text: t.label }), controls));
      }
    }
    function toggleHidden(t, shown) {
      let hiddenTags = s().hiddenTags.filter((k) => k !== t.key);
      if (!shown) {
        if (visibleCount() <= 1) { toast('Keep at least one tag'); paint(); return; }
        hiddenTags = [...hiddenTags, t.key];
      }
      app.updateSettings({ hiddenTags });
      paint();
    }
    function rename(t) {
      openSheet('Rename tag', (sheet, close) => {
        const input = h('input', { class: 'field', type: 'text', maxlength: String(MAX_LABEL), value: t.label, 'aria-label': 'Tag name' });
        const done = () => {
          const label = input.value.trim().slice(0, MAX_LABEL);
          if (!label) return;
          // only the label changes; the key stays, so old entries keep working
          const customTags = { ...s().customTags, [type]: s().customTags[type].map((c) => (c.key === t.key ? { key: c.key, label } : c)) };
          app.updateSettings({ customTags });
          close();
          paint();
          toast('Renamed');
        };
        input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') done(); });
        sheet.append(h('h2', { class: 'sheet-title', text: 'Rename tag' }), input,
          h('div', { class: 'sheet-actions' }, h('button', { class: 'btn primary', type: 'button', text: 'Save', onclick: done })));
      });
    }
    function add() {
      const label = addInput.value.trim().slice(0, MAX_LABEL);
      if (!label) return;
      const key = uniqueKey(label, s());
      const customTags = { ...s().customTags, [type]: [...s().customTags[type], { key, label }] };
      app.updateSettings({ customTags });
      addInput.value = '';
      paint();
      toast('Tag added');
    }
    addInput.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') add(); });
    details.append(h('summary', { text: title + ' tags' }), list,
      h('div', { class: 'addrow' }, addInput, h('button', { type: 'button', class: 'btn', text: 'Add', onclick: add })));
    paint();
    return details;
  }

  // ----- data -----
  function exportCsv() {
    if (!app.entries.length) { toast('Nothing to export yet'); return; }
    const blob = new Blob([toCsv(app.entries)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: 'dheba-maru-' + localDate() + '.csv' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Exported ' + app.entries.length + ' entries');
  }
  const fileInput = h('input', { type: 'file', accept: '.csv,text/csv', hidden: true, 'aria-label': 'CSV file to import' });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) { toast('That file is too large'); return; }
    let text;
    try { text = await file.text(); } catch (err) { toast('Could not read that file'); return; }
    const result = importCsv(text, app.entries, (type, key) => tagExists(type, key, app.settings));
    if (result.error) { toast(result.error); return; }
    if (result.newTags.e.length || result.newTags.i.length) {
      app.updateSettings({
        customTags: {
          e: [...s().customTags.e, ...result.newTags.e],
          i: [...s().customTags.i, ...result.newTags.i],
        },
      });
    }
    app.mergeEntries(result.added); // adds only; existing entries are never changed
    balanceText.textContent = formatNPR(app.balance());
    toast(`Imported ${result.imported}, skipped ${result.skipped}`);
  });

  // ----- theme -----
  const themeSeg = h('div', { class: 'seg compact', role: 'radiogroup', 'aria-label': 'Theme' });
  function paintTheme() {
    themeSeg.replaceChildren(...[['dark', 'Dark'], ['light', 'Light']].map(([k, label]) => h('button', {
      type: 'button', role: 'radio', class: 'opt' + (s().theme === k ? ' on' : ''), 'aria-checked': String(s().theme === k), text: label,
      onclick: () => { app.updateSettings({ theme: k }); fx('toggle', 'click'); paintTheme(); },
    })));
  }
  paintTheme();

  root.append(
    screenBar('Settings', app.navigate, false),
    group('Balance',
      srow('Current balance', balanceText),
      srow('Starting balance', startInput, 'Used to compute your balance')),
    group('Savings goal',
      srow('Target (NPR)', targetInput),
      srow('Deadline', deadlineInput),
      h('div', { class: 'srow end' }, clearGoal)),
    group('Tags', tagGroup('e', 'Expense'), tagGroup('i', 'Income')),
    group('Data',
      srow('Export CSV', h('button', { type: 'button', class: 'btn', text: 'Export', onclick: exportCsv })),
      srow('Import CSV', h('button', { type: 'button', class: 'btn', text: 'Import', onclick: () => fileInput.click() }), 'Adds new rows only'),
      fileInput),
    group('Preferences',
      srow('Haptic feedback', switchButton(s().haptics, 'Haptic feedback', (v) => app.updateSettings({ haptics: v }))),
      srow('Click sound', switchButton(s().sound, 'Click sound', (v) => app.updateSettings({ sound: v }))),
      srow('Theme', themeSeg)),
    group('About',
      h('div', { class: 'about' },
        h('img', { src: './assets/logo/logo-256.png', alt: 'dheba.maru logo', width: '64', height: '64' }),
        h('div', {}, h('p', { class: 'about-name', text: 'dheba.maru' }),
          h('p', { class: 'muted', text: 'Version ' + VERSION + ' · Day 05' }),
          h('p', { class: 'muted', text: 'Everything stays on this device.' })))));
}

// ---------- first run ----------
export function openFirstRun(app) {
  openSheet('Welcome to dheba.maru', (sheet, close) => {
    const input = h('input', {
      class: 'field big', type: 'text', inputmode: 'numeric', placeholder: '0', 'aria-label': 'Starting balance in NPR', autocomplete: 'off',
    });
    const finish = (save) => {
      if (save && input.value.trim()) {
        const v = parseMoney(input.value, true);
        if (v === null) { toast('Use a whole number, like 5000'); return; }
        app.updateSettings({ startBalance: v });
      } else {
        app.updateSettings({}); // writes the defaults so this sheet does not return
      }
      close();
    };
    input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') finish(true); });
    sheet.append(
      h('img', { class: 'first-logo', src: './assets/logo/logo-256.png', alt: 'dheba.maru logo', width: '56', height: '56' }),
      h('h2', { class: 'sheet-title', text: 'Starting balance' }),
      h('p', { class: 'muted', text: 'How much money do you have right now, in NPR? You can change it later in Settings.' }),
      input,
      h('div', { class: 'sheet-actions' },
        h('button', { class: 'btn', type: 'button', text: 'Skip', onclick: () => finish(false) }),
        h('button', { class: 'btn primary', type: 'button', text: 'Continue', onclick: () => finish(true) })));
    setTimeout(() => input.focus(), 250);
  });
}
