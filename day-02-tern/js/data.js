// data.js: loads the quiz data and offers small lookups.
export async function loadData(url = 'data/career-quiz-data.json') {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Could not load ' + url + ' (status ' + res.status + ')');
  return res.json();
}

// Level 1 uses all core questions in the order they appear in the file.
export function coreQuestionIds(data) {
  return data.questions.filter((q) => q.pool === 'core').map((q) => q.id);
}

export function questionById(data, id) {
  return data.questions.find((q) => q.id === id);
}
