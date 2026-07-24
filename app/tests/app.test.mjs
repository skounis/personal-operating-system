import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseFrontmatter, serializeEntity, readEntity, scanWorkspace, saveEntityDraft, renderShell, hashContent, demoBootstrap } from '../src/app.mjs';

test('package exposes test, start, build, and lint scripts', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.scripts.test, 'node --test tests/*.test.mjs');
  assert.equal(pkg.scripts.start, 'node src/app.mjs');
  assert.equal(pkg.scripts.build, 'node --check src/app.mjs');
  assert.equal(pkg.scripts.lint, 'node --check src/app.mjs');
});

test('parses and serializes frontmatter entities', () => {
  const parsed = parseFrontmatter('---\ntype: project\ntitle: Demo\nstatus: active\n---\nBody');
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.type, 'project');
  assert.equal(serializeEntity({ type: 'project', title: 'Demo', status: 'active', content: 'Body' }).includes('type: project'), true);
});

test('renders local-first dashboard shell', () => {
  const html = renderShell();
  assert.match(html, /Choose folder/);
  assert.match(html, /Overview dashboard/);
  assert.match(html, /Save Markdown/);
  assert.match(html, /Issues/);
  assert.match(html, /npm start/);
});

test('isolates malformed files and scans valid entities', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pos-'));
  try {
    await writeFile(join(dir, 'valid.md'), '---\ntype: task\ntitle: Ship it\n---\nDone');
    await writeFile(join(dir, 'bad.md'), 'no frontmatter');
    const scan = await scanWorkspace(dir);
    assert.equal(scan.entities.length, 1);
    assert.equal(scan.issues.length, 1);
    assert.equal(scan.entities[0].type, 'task');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('reads entity file metadata from markdown', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pos-'));
  try {
    const file = join(dir, 'project.md');
    await writeFile(file, '---\ntype: project\ntitle: Alpha\n---\nNotes');
    const result = await readEntity(file);
    assert.equal(result.ok, true);
    assert.equal(result.entity.title, 'Alpha');
    assert.equal(result.entity.content.trim(), 'Notes');
    assert.ok(result.entity.fileState.contentHash);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('blocks stale save when file changes externally', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pos-'));
  try {
    const file = join(dir, 'project.md');
    await writeFile(file, '---\ntype: project\ntitle: Alpha\n---\nNotes');
    const entity = (await readEntity(file)).entity;
    await writeFile(file, '---\ntype: project\ntitle: Alpha\n---\nChanged externally');
    const result = await saveEntityDraft(entity);
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'FILE_STALE_CONFLICT');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('saves updated entity draft and refreshes file state', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pos-'));
  try {
    const file = join(dir, 'project.md');
    await writeFile(file, '---\ntype: project\ntitle: Alpha\n---\nNotes');
    const entity = (await readEntity(file)).entity;
    entity.content = 'Updated';
    const result = await saveEntityDraft(entity);
    assert.equal(result.ok, true);
    assert.ok(result.data.fileState.contentHash);
    assert.equal(hashContent(await readFile(file, 'utf8')), result.data.fileState.contentHash);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('boots a demo workspace path without throwing', async () => {
  await assert.doesNotReject(() => demoBootstrap());
});
