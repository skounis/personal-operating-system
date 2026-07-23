# Personal Operating System

Local-first Markdown workspace for goals, projects, tasks, milestones, notes, metrics, and reviews.

## Prerequisites

- Node.js 20 or newer
- npm (or a compatible package manager)

## Install

```bash
npm install
```

## Run locally

```bash
npm start
```

The app starts a local HTTP server on `http://localhost:3000` by default.

Optional environment variables:

- `PORT` — change the listening port
- `RUN_SERVER=1` — required for the bundled local server mode

Example:

```bash
RUN_SERVER=1 PORT=3000 npm start
```

## Use the app

- Open the local URL in your browser.
- Choose a Markdown folder when prompted.
- Review the overview dashboard, entity list, detail editor, and issues surface.
- Save edits back to the corresponding Markdown file.

## Tests

```bash
npm test
```

## Build / validation

This project uses a Node-based source check for build validation:

```bash
npm run build
```

Lint uses the same syntax check:

```bash
npm run lint
```

## Notes

- Markdown files remain the source of truth.
- Malformed files are surfaced as issues instead of blocking the workspace.
- Save operations include stale-file conflict detection.
