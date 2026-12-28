// Checks projects.json so a typo is caught before deploying. Run: npm test
import test from 'node:test';
import assert from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const projects = JSON.parse(readFileSync(new URL('projects.json', root)));

for (const project of projects) {
  test(project.name, () => {
    assert.ok(project.name && project.desc, 'needs a name and desc');
    assert.ok(project.url.startsWith('https://'), 'url must start with https://');
    assert.ok(project.shots.length > 0, 'needs at least one screenshot');
    for (const path of [...project.shots, project.video].filter(Boolean)) {
      assert.ok(existsSync(new URL(path, root)), `missing file: ${path}`);
    }
  });
}
