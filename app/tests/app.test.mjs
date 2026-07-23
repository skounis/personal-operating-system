import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('package exposes test and start scripts', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.scripts.test, 'node --test tests/*.test.mjs');
  assert.equal(pkg.scripts.start, 'node src/app.mjs');
});

test('app shell includes dashboard, issues, and local-first messaging', async () => {
  const html = await readFile(new URL('../src/app.mjs', import.meta.url), 'utf8');
  assert.match(html, /Overview dashboard/);
  assert.match(html, /Issues center/);
  assert.match(html, /Markdown folder is the single source of truth/);
});
