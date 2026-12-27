const START = 'exam-see';
const EMAIL = 'easypadh@gmail.com';
const STATUS = { confirmed: 'Confirmed', unverified: 'Not verified', conflict: 'Sources disagree' };
const map = document.getElementById('map');
const info = document.getElementById('info');
let nodes = {};
let mode = 'explore', path = [START], goal = '', pick = '';

// Listed links plus pending ones. "kind" decides how the trail is drawn.
const links = id => [
  ...nodes[id].leads_to.map(to => ({ to, kind: 'listed' })),
  ...nodes[id].pending_edges.map(e => ({ to: e.to, kind: e.status }))
];
const kindOf = (from, to) => links(from).find(l => l.to === to)?.kind;

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}

const trail = kind => el('div', { className: 'trail ' + kind });
// A dashed or dotted border means: open Info before relying on this.
const look = (id, from) => {
  const kind = from && kindOf(from, id);
  if (kind === 'conflict' || nodes[id].status === 'conflict') return 'conflict';
  return kind && kind !== 'listed' ? kind : nodes[id].status;
};

function block(id, { from, onTap, lit, info: withInfo } = {}) {
  const main = el('button', { className: `block ${look(id, from)} ${lit ? 'lit' : ''}`,
    onclick: onTap || (() => show(id)) }, nodes[id].title);
  const flag = { unverified: 'Needs checking', conflict: 'Sources differ' }[look(id, from)];
  if (flag) main.append(el('small', {}, flag));
  const row = el('div', { className: 'row' }, main);
  if (withInfo) row.append(el('button', { className: 'more', title: 'Details',
    ariaLabel: 'Details: ' + nodes[id].title, onclick: () => show(id) }, el('span', { textContent: 'i' })));
  return row;
}

// Alternatives go side by side in one box, so they do not look like steps.
// Choices are grouped by the data's own block type.
const GROUPS = { stream: '+2 Science', diploma: 'Diploma', exam: 'Entrance exams', degree: 'Degrees', career: 'Careers' };
function fork(ids, tile) {
  const box = el('div', { className: 'fork' }, el('h3', { textContent: 'Pick one' }));
  for (const type of new Set(ids.map(id => nodes[id].type)))
    box.append(el('h4', { textContent: GROUPS[type] || type }),
      el('div', { className: 'tiles' }, ...ids.filter(id => nodes[id].type === type).map(tile)));
  return box;
}

function drawExplore() {
  path.forEach((id, i) => {
    if (i) map.append(trail(kindOf(path[i - 1], id)));
    map.append(block(id, { from: path[i - 1], lit: true, info: true,
      onTap: () => { path = path.slice(0, i + 1); update(); } }));
  });
  const last = path.at(-1), next = links(last);
  if (!next.length) return map.append(el('p', { textContent: 'The data lists no further step from here.' }));
  map.append(trail('listed'), fork(next.map(l => l.to), to =>
    block(to, { from: last, info: true, onTap: () => { path.push(to); update(); } })));
  if (path.length > 1) map.append(el('button', { textContent: 'Back one step',
    onclick: () => { path.pop(); update(); } }));
}

// Every route from SEE to the target (depth-first search).
function routes(target, route = [START]) {
  const last = route.at(-1);
  if (last === target) return [route];
  return links(last).flatMap(l => routes(target, [...route, l.to]));
}

function drawGoal() {
  const select = el('select', { onchange: () => { goal = select.value; pick = ''; update(); } },
    el('option', { value: '', textContent: 'Pick a career' }));
  Object.values(nodes).filter(n => n.type === 'career')
    .sort((a, b) => a.title.localeCompare(b.title))
    .forEach(n => select.append(el('option', { value: n.id, textContent: n.title })));
  select.value = goal;
  map.append(el('h2', { textContent: 'I want to be' }), select);
  if (!goal) return;

  const count = routes(goal).length;
  map.append(el('p', { textContent: `${count} route${count > 1 ? 's' : ''} to ${nodes[goal].title} in this data. Choose a starting option to highlight it.` }));

  // Routes that differ only in the choice after SEE become one "way".
  const ways = {};
  for (const r of routes(goal)) {
    const tail = r.slice(2);
    (ways[tail.join()] ||= { firsts: [], tail }).firsts.push(r[1]);
  }
  Object.values(ways).forEach(({ firsts, tail }, n, all) => {
    const chosen = firsts.length === 1 ? firsts[0] : firsts.includes(pick) ? pick : '';
    const section = el('section', { className: 'route' });
    if (all.length > 1) section.append(el('h2', { textContent: 'Way ' + (n + 1) }));
    section.append(block(START, { lit: chosen }), trail(chosen ? kindOf(START, chosen) : 'listed'));
    section.append(firsts.length === 1
      ? block(chosen, { from: START, lit: true })
      : chosen
      ? el('div', {}, block(chosen, { from: START, lit: true, info: true }),
          el('button', { textContent: 'Change choice', onclick: () => { pick = ''; update(); } }))
      : fork(firsts, id => block(id, { from: START, lit: id === chosen, info: true,
          onTap: () => { pick = id; update(); } })));
    let from = chosen;
    for (const id of tail) {
      section.append(trail(from ? kindOf(from, id) : 'listed'), block(id, { from, lit: chosen }));
      from = id;
    }
    map.append(section);
  });
}

function show(id) {
  const n = nodes[id];
  const list = el('dl');
  const add = (label, value) => list.append(el('dt', { textContent: label }), el('dd', {}, value));
  const link = url => el('a', { href: url, textContent: url, target: '_blank', rel: 'noopener' });
  const next = links(id).map(l => nodes[l.to].title + (l.kind === 'listed' ? '' : ' (needs checking)'));
  add('Status', STATUS[n.status] + (n.status === 'confirmed' ? '' : '. Confirm before relying on this.'));
  // Links into this block that are not confirmed are explained here.
  Object.keys(nodes).forEach(from => {
    const kind = kindOf(from, id);
    if (kind && kind !== 'listed') add('Step from ' + nodes[from].title, STATUS[kind]);
  });
  add('Requirements', n.requirements || 'Not sourced yet');
  add('Duration', n.duration || 'Not sourced yet');
  add('Can lead to', next.join(', ') || 'Nothing listed');
  add('Source', n.source_url ? link(n.source_url) : 'No source yet');
  n.additional_sources.forEach(url => add('Also see', link(url)));
  add('Date checked', n.checked_on + (n.checked_via ? ` (${n.checked_via})` : ''));
  info.replaceChildren(
    el('button', { textContent: 'Close', onclick: () => info.close() }),
    el('h2', { textContent: n.title }), list,
    reportForm(id));
  info.showModal();
}

// The report is emailed to us by formsubmit.co, so no backend is needed.
function reportForm(id) {
  const n = nodes[id];
  const field = (label, tag, props) => el('label', {}, label, el(tag, { required: true, ...props }));
  const note = el('p', { role: 'status' });
  const send = el('button', { textContent: 'Send' });
  const form = el('form', {},
    field('Your name', 'input', { name: 'name', maxLength: 80, autocomplete: 'name' }),
    field('Your email', 'input', { name: 'email', type: 'email', autocomplete: 'email',
      pattern: '[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}', title: 'Like name@example.com' }),
    field('What is wrong?', 'textarea', { name: 'message', rows: 3, maxLength: 1000 }),
    el('small', {}, 'Sent through formsubmit.co to ' + EMAIL), send, note);
  form.onsubmit = async e => {
    e.preventDefault(); // the browser has already checked the fields
    const data = Object.fromEntries(new FormData(form));
    if (!data.name.trim() || !data.message.trim()) return note.textContent = 'Please fill in every field.';
    send.disabled = true;
    note.textContent = 'Sending…';
    try {
      const res = await fetch('https://formsubmit.co/ajax/' + EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, _subject: 'Wrong info: ' + n.title,
          block_id: id, source_url: n.source_url || 'none' })
      });
      const reply = await res.json();
      if (String(reply.success) !== 'true') throw new Error(reply.message);
      form.reset();
      note.textContent = 'Sent. Thank you!';
    } catch {
      note.textContent = 'Could not send. Please email ' + EMAIL;
    }
    send.disabled = false;
  };
  return el('details', {}, el('summary', { textContent: 'Report wrong info' }), form);
}

function render() {
  map.replaceChildren(el('p', { className: 'intro', textContent: mode === 'goal'
    ? 'Choose a career to see study routes that may lead to it.'
    : 'Start at SEE, then choose one option to see where it can lead.' }));
  document.getElementById('copy').textContent = 'Copy path link';
  for (const m of ['explore', 'goal']) document.getElementById(m).ariaPressed = mode === m;
  mode === 'goal' ? drawGoal() : drawExplore();
}

// The URL hash holds the state: #p=id.id.id or #g=career-id
function readHash() {
  const [key, value = ''] = location.hash.slice(1).split('=');
  mode = key === 'g' ? 'goal' : 'explore';
  if (key === 'g') {
    const [career, first = ''] = value.split('.');
    goal = nodes[career]?.type === 'career' ? career : '';
    pick = nodes[first] ? first : '';
  }
  if (key === 'p') {
    path = [START];
    for (const id of value.split('.').slice(1)) {
      if (!kindOf(path.at(-1), id)) break;
      path.push(id);
    }
  }
  render();
}
function update() {
  history.replaceState(null, '', mode === 'goal' ? '#g=' + goal + (pick && '.' + pick) : '#p=' + path.join('.'));
  render();
}

document.getElementById('explore').onclick = () => { mode = 'explore'; update(); };
document.getElementById('goal').onclick = () => { mode = 'goal'; update(); };
document.getElementById('copy').onclick = async e => {
  try { await navigator.clipboard.writeText(location.href); e.target.textContent = 'Link copied'; }
  catch { e.target.textContent = 'Copy it from the address bar'; }
};
window.onhashchange = readHash;

nodes = Object.fromEntries(DATA.map(n => [n.id, n]));
readHash();
