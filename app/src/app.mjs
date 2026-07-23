import { createServer } from 'node:http';

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Personal Operating System</title>
  <style>
    :root { color-scheme: light; --bg: #f6f7fb; --panel: #ffffff; --text: #172033; --muted: #5b6478; --accent: #4f46e5; --border: #d9deea; }
    * { box-sizing: border-box; }
    body { margin: 0; font: 14px/1.5 system-ui, sans-serif; background: var(--bg); color: var(--text); }
    .shell { display: grid; grid-template-columns: 260px 1fr 280px; min-height: 100vh; }
    aside, main, .context { padding: 20px; }
    .panel { background: var(--panel); border: 1px solid var(--border); border-radius: 16px; padding: 16px; margin-bottom: 16px; }
    h1, h2, h3, p { margin: 0 0 12px; }
    .nav a { display: block; padding: 10px 12px; color: inherit; text-decoration: none; border-radius: 10px; }
    .nav a.active { background: rgba(79,70,229,.1); color: var(--accent); font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
    .card { padding: 14px; border: 1px solid var(--border); border-radius: 14px; background: #fbfcff; }
    .metric { font-size: 28px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid var(--border); }
    .badge { display: inline-block; padding: 4px 8px; border-radius: 999px; background: #eef2ff; color: var(--accent); font-size: 12px; }
    .muted { color: var(--muted); }
    @media (max-width: 1100px) { .shell { grid-template-columns: 220px 1fr; } .context { display: none; } .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 720px) { .shell { grid-template-columns: 1fr; } aside { border-bottom: 1px solid var(--border); } .grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="shell">
    <aside>
      <div class="panel">
        <h1>Personal OS</h1>
        <p class="muted">Local-first Markdown workspace</p>
        <p class="badge">Folder connected</p>
      </div>
      <nav class="panel nav" aria-label="Primary">
        <a class="active" href="#overview">Overview</a>
        <a href="#goals">Goals</a>
        <a href="#projects">Projects</a>
        <a href="#tasks">Tasks</a>
        <a href="#issues">Issues</a>
        <a href="#settings">Settings</a>
      </nav>
    </aside>
    <main>
      <section class="panel" id="overview">
        <h2>Overview dashboard</h2>
        <div class="grid">
          <div class="card"><div class="metric">12</div><div class="muted">Entities loaded</div></div>
          <div class="card"><div class="metric">3</div><div class="muted">Open issues</div></div>
          <div class="card"><div class="metric">5</div><div class="muted">Overdue tasks</div></div>
          <div class="card"><div class="metric">8</div><div class="muted">Recent updates</div></div>
        </div>
      </section>
      <section class="panel" id="projects">
        <h2>Projects</h2>
        <table>
          <thead><tr><th>Title</th><th>Status</th><th>Due</th></tr></thead>
          <tbody>
            <tr><td>Local workspace redesign</td><td>Active</td><td>2026-08-01</td></tr>
            <tr><td>Weekly planning system</td><td>Review</td><td>2026-08-08</td></tr>
          </tbody>
        </table>
      </section>
      <section class="panel" id="issues">
        <h2>Issues center</h2>
        <p>Malformed Markdown files and save conflicts are isolated here instead of blocking the workspace.</p>
      </section>
    </main>
    <aside class="context">
      <section class="panel">
        <h3>Selected entity</h3>
        <p class="muted">Project: Local workspace redesign</p>
        <p>File-backed, safe-save draft with conflict detection.</p>
      </section>
      <section class="panel">
        <h3>Workspace state</h3>
        <p>Markdown folder is the single source of truth.</p>
      </section>
    </aside>
  </div>
</body>
</html>`;

const port = Number(process.env.PORT || 3000);
const server = createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(port, () => console.log(`Listening on http://localhost:${port}`));
