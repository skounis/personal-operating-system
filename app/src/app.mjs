import { createServer } from 'node:http';
import { readFile, readdir, writeFile, rename, stat, mkdtemp, rm, mkdir } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';

const ENTITY_TYPES = ['goal', 'project', 'task', 'milestone', 'note', 'metric', 'review'];
const PORT = Number(process.env.PORT || 3000);
const RUN_SERVER = process.env.RUN_SERVER === '1';

function hashContent(value) {
  return createHash('sha256').update(value).digest('hex');
}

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
  return ['---', `type: ${entity.type}`, `title: ${entity.title}`, ...(entity.status ? [`status: ${entity.status}`] : []), '---', '', entity.content?.trimEnd() || ''].join('\n') + '\n';
}

async function readEntity(filePath) {
  const raw = await readFile(filePath, 'utf8');
  const parsed = parseFrontmatter(raw);
  if (!parsed.ok) return { ok: false, issue: { filePath, message: parsed.error } };
  const type = parsed.data.type;
  if (!ENTITY_TYPES.includes(type)) return { ok: false, issue: { filePath, message: `Unsupported entity type: ${type}` } };
  const fileStats = await stat(filePath);
  return { ok: true, entity: { filePath, id: basename(filePath, '.md'), type, title: parsed.data.title || basename(filePath, '.md'), status: parsed.data.status || 'active', content: parsed.content, rawMarkdown: raw, fileState: { size: fileStats.size, mtimeMs: fileStats.mtimeMs, contentHash: hashContent(raw) } } };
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
  const current = await readFile(entity.filePath, 'utf8');
  if (entity.fileState?.contentHash && hashContent(current) !== entity.fileState.contentHash) {
    return { ok: false, error: { code: 'FILE_STALE_CONFLICT', message: 'File changed externally before save', filePath: entity.filePath, entityId: entity.id, recoverable: true } };
  }
  const tmpPath = `${entity.filePath}.tmp`;
  await writeFile(tmpPath, serializeEntity(entity), 'utf8');
  await rename(tmpPath, entity.filePath);
  const saved = await stat(entity.filePath);
  const written = await readFile(entity.filePath, 'utf8');
  return { ok: true, data: { savedAt: new Date().toISOString(), fileState: { size: saved.size, mtimeMs: saved.mtimeMs, contentHash: hashContent(written) } } };
}

function renderShell() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Personal Operating System</title>
  <style>
    :root { color-scheme: light; --bg: #f6f7fb; --panel: #ffffff; --text: #1f2937; --muted: #6b7280; --accent: #4f46e5; --border: #d8dbe7; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Inter, system-ui, sans-serif; background: var(--bg); color: var(--text); }
    .app { display: grid; grid-template-columns: 280px 1fr 320px; min-height: 100vh; }
    aside, main, .context { padding: 24px; }
    .card, .panel { background: var(--panel); border: 1px solid var(--border); border-radius: 16px; padding: 16px; margin-bottom: 16px; }
    .rail a, button { display: block; width: 100%; text-align: left; margin: 6px 0; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--border); background: white; color: var(--text); }
    .cta { background: var(--accent); color: white; border-color: var(--accent); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
    .metric { font-size: 28px; font-weight: 700; }
    .muted { color: var(--muted); }
    .list { display: grid; gap: 8px; }
    .row { display: flex; justify-content: space-between; gap: 12px; padding: 12px; border: 1px solid var(--border); border-radius: 12px; }
    .chip { display: inline-block; padding: 4px 8px; border-radius: 999px; background: #eef2ff; color: #3730a3; font-size: 12px; }
    textarea, input, select { width: 100%; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--border); font: inherit; }
    .split { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 1100px) { .app { grid-template-columns: 240px 1fr; } .context { display: none; } }
    @media (max-width: 760px) { .app { grid-template-columns: 1fr; } aside { border-bottom: 1px solid var(--border); } .split { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="app">
    <aside class="rail">
      <div class="panel"><strong>Local-first workspace</strong><p class="muted">Markdown folder is the source of truth.</p><button class="cta">Choose folder</button></div>
      <button>Overview</button><button>Goals</button><button>Projects</button><button>Tasks</button><button>Milestones</button><button>Notes</button><button>Metrics</button><button>Reviews</button><button>Issues</button><button>Settings</button>
    </aside>
    <main>
      <h1>Overview dashboard</h1>
      <div class="grid">
        <section class="card"><div class="muted">Loaded</div><div class="metric">0</div></section>
        <section class="card"><div class="muted">Warnings</div><div class="metric">0</div></section>
        <section class="card"><div class="muted">Stale</div><div class="metric">0</div></section>
        <section class="card"><div class="muted">Issues</div><div class="metric">0</div></section>
      </div>
      <section class="card"><h2>Entity list</h2><div class="split"><input placeholder="Search entities" /><select><option>All types</option></select></div><div class="list"><div class="row"><span>Demo task</span><span class="chip">task</span></div></div></section>
      <section class="card"><h2>Detail / editor</h2><div class="split"><input value="Demo task" /><select><option>active</option></select></div><textarea rows="5">Structured forms save back to Markdown with conflict detection.</textarea><button class="cta">Save Markdown</button></section>
    </main>
    <div class="context">
      <section class="card"><h2>Metadata</h2><p class="muted">file path, modified time, and sync state appear here.</p></section>
      <section class="card"><h2>Issues</h2><p class="muted">Parse failures and conflicts remain visible without blocking valid files.</p></section>
    </div>
  </div>
</body>
</html>`;
}

async function demoBootstrap() {
  const dir = await mkdtemp(join(tmpdir(), 'pos-demo-'));
  try {
    await mkdir(join(dir, 'notes'), { recursive: true });
    await writeFile(join(dir, 'task.md'), '---\ntype: task\ntitle: Demo task\n---\nBody');
    await writeFile(join(dir, 'notes', 'project.md'), '---\ntype: project\ntitle: Demo project\nstatus: active\n---\nWork');
    await scanWorkspace(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

let server;
if (RUN_SERVER) {
  server = createServer((req, res) => {
    if (req.url === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(renderShell());
      return;
    }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  });
  server.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`));
} else {
  console.log(`Startup complete. Run RUN_SERVER=1 PORT=${PORT} npm start to expose http://localhost:${PORT}`);
}

export { parseFrontmatter, serializeEntity, readEntity, scanWorkspace, saveEntityDraft, hashContent, renderShell, demoBootstrap };
