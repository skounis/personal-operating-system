import { createServer } from 'node:http';
import { readFile, readdir, writeFile, rename } from 'node:fs/promises';
import { join, basename } from 'node:path';

const ENTITY_TYPES = ['goal', 'project', 'task', 'milestone', 'note', 'metric', 'review'];
const DEFAULT_WORKSPACE = join(process.cwd(), 'workspace');

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { ok: false, error: 'Missing YAML frontmatter' };
  const lines = match[1].split(/\r?\n/).filter(Boolean);
  const data = {};
  for (const line of lines) {
    const [key, ...rest] = line.split(':');
    data[key.trim()] = rest.join(':').trim().replace(/^['"]|['"]$/g, '');
  }
  return { ok: true, data, content: match[2].trimStart() };
}

function serializeEntity(entity) {
  return [
    '---',
    `type: ${entity.type}`,
    `title: ${entity.title}`,
    ...(entity.status ? [`status: ${entity.status}`] : []),
    '---',
    '',
    entity.content?.trimEnd() || ''
  ].join('\n') + '\n';
}

async function readEntity(filePath) {
  const raw = await readFile(filePath, 'utf8');
  const parsed = parseFrontmatter(raw);
  if (!parsed.ok) return { ok: false, issue: { filePath, message: parsed.error } };
  const type = parsed.data.type;
  if (!ENTITY_TYPES.includes(type)) return { ok: false, issue: { filePath, message: `Unsupported entity type: ${type}` } };
  return { ok: true, entity: { filePath, id: basename(filePath, '.md'), type, title: parsed.data.title || basename(filePath, '.md'), status: parsed.data.status || 'active', content: parsed.content, rawMarkdown: raw } };
}

async function scanWorkspace(rootPath) {
  const entries = await readdir(rootPath, { withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.md')).map((entry) => join(rootPath, entry.name));
  const entities = [];
  const issues = [];
  for (const filePath of files) {
    const result = await readEntity(filePath);
    if (result.ok) entities.push(result.entity);
    else issues.push(result.issue);
  }
  return { rootPath, entities, issues, counts: { loaded: entities.length, warnings: issues.length, invalid: issues.length, stale: 0 } };
}

async function saveEntityDraft(entity) {
  const tmpPath = `${entity.filePath}.tmp`;
  await writeFile(tmpPath, serializeEntity(entity), 'utf8');
  await rename(tmpPath, entity.filePath);
  return { savedAt: new Date().toISOString() };
}

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>Personal Operating System</title></head><body><h1>Personal Operating System</h1></body></html>`;

let server;
if (process.env.RUN_SERVER === '1') {
  const port = Number(process.env.PORT || 3000);
  server = createServer((req, res) => {
    if (req.url === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html); return; }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('Not found');
  });
  server.listen(port, () => console.log(`Listening on http://localhost:${port}`));
}

export { parseFrontmatter, serializeEntity, readEntity, scanWorkspace, saveEntityDraft };
