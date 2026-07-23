# Technical Design

## 1. Scope and design goals

This MVP is a local-first single-user application that reads and writes a user-selected folder of Markdown files. It must:

- load supported files into an internal model;
- render dashboards, lists, detail views, and editors;
- persist edits back to the same Markdown files;
- detect malformed files without breaking the workspace;
- detect external changes before save and prevent silent overwrite;
- stay fully local with no backend service.

## 2. Selected implementation stack

### Runtime and packaging
- **Desktop shell:** Tauri 2
- **Language:** TypeScript for the app layer; Rust for filesystem bridge only where required by Tauri
- **Package manager / tooling:** pnpm
- **Build tool:** Vite

### UI stack
- **Framework:** React
- **Styling:** Tailwind CSS
- **Component primitives:** shadcn/ui pattern set
- **State management:** Zustand for workspace/UI state; React Query for async file/workspace loading where useful
- **Forms:** React Hook Form + Zod validation

### File/content libraries
- **Markdown parsing/rendering:** unified ecosystem (`remark-parse`, `remark-frontmatter`, `remark-gfm`, `remark-stringify`) plus a YAML frontmatter parser
- **File watching:** Tauri file watch when stable; polling fallback in the app layer for consistency across platforms
- **Hashing / change tokens:** compute a content hash in the app layer for conflict checks when filesystem metadata is insufficient

### Why this stack
- Tauri best matches the approved preferred desktop form factor and gives direct local file access without a backend.
- React + Tailwind + shadcn/ui are a good fit for the approved responsive desktop-style UX.
- The selected libraries are mature and sufficient for structured Markdown round-tripping and validation.

## 3. Repository / module structure

Recommended top-level structure:

- `src/app/` — app bootstrap, providers, routing, shell
- `src/features/workspace/` — folder selection, scan state, workspace settings
- `src/features/entities/` — list, detail, edit, search, filters for all entity types
- `src/features/issues/` — parse failures, stale files, save conflicts
- `src/domain/` — entity types, shared invariants, domain helpers
- `src/storage/` — filesystem adapter, watch/poll service, metadata snapshotting
- `src/markdown/` — parse, validate, serialize, round-trip helpers
- `src/ui/` — shared layout and reusable components
- `src/config/` — runtime config schema and env loading

Keep entity-specific field definitions in one place, likely `src/domain/schemas/`, so parser, forms, and list views share the same contracts.

## 4. Domain model

### Core entities
A managed record is represented internally as:

- `entityType`: `goal | project | task | milestone | note | metric | review`
- `id`: stable internal identifier derived from file path or file slug
- `title`: display title
- `slug`: canonical file stem when present
- `frontmatter`: typed structured fields plus preserved extras
- `content`: Markdown body content
- `filePath`: absolute path
- `fileState`: last known size, modified time, and content hash
- `status`: loaded | stale | invalid | unsaved | conflict
- `parseIssues`: field-level or file-level warnings/errors

### Workspace model
- `workspace.rootPath`
- `workspace.scanStatus`
- `workspace.entityCounts`
- `workspace.issues`
- `workspace.selectedEntityId`
- `workspace.viewState` (active page, filters, search, sort)

### Entity metadata approach
Use a shared base schema plus entity-specific extensions.

Common frontmatter fields for MVP should be standardized as:
- `type` (required)
- `title` (required)
- `status` (optional, entity-specific allowed values)
- `created` (optional ISO date)
- `updated` (optional ISO date)
- `tags` (optional string array)
- `links` (optional array of relationship refs)

Entity-specific fields are added per type, e.g.:
- goal: `horizon`, `objective`, `reviewCadence`
- project: `dueDate`, `area`, `milestoneIds`
- task: `priority`, `dueDate`, `completed`, `projectId`
- milestone: `date`, `projectId`, `goalId`
- note: `pinned`, `source`
- metric: `unit`, `currentValue`, `trend`
- review: `periodStart`, `periodEnd`, `reflectionPrompt`

Any unknown frontmatter keys should be preserved in an `extra` bag and round-tripped when possible.

## 5. File conventions

### File naming
Use a configurable but MVP-standard naming convention:
- file stem: lowercase kebab-case derived from title
- suffix: `.md`
- folder placement: user-defined within the selected workspace
- type may be encoded in frontmatter, not inferred solely from folder

If duplicate slugs occur, the scanner should disambiguate internally and surface a warning rather than silently renaming user files.

### Serialization order
For stable output, serialize frontmatter in this order:
1. `type`
2. `title`
3. shared fields (`status`, `created`, `updated`, `tags`, `links`)
4. entity-specific fields
5. preserved extras in original key order when possible

Markdown body should be written using normalized line endings and a single blank line after frontmatter.

## 6. Parsing and validation behavior

### Load pipeline
1. Enumerate candidate Markdown files.
2. Read file contents plus metadata snapshot.
3. Parse frontmatter and body.
4. Validate common fields and entity-specific schema.
5. Build domain objects for valid or partially valid items.
6. Record issues for malformed, unsupported, or duplicate files.

### Recovery policy
Use a **hybrid best-effort** policy:
- If frontmatter is readable but some fields fail validation, load the entity with warnings and mark invalid fields.
- If frontmatter or Markdown syntax prevents reliable parsing, isolate the file as an issue and exclude it from normal entity views.
- Never block the whole workspace because of one bad file.

### Validation responsibilities
- required frontmatter presence
- entity type supported
- field type checks
- date parsing
- relationship reference shape checks
- file-path consistency where naming rules are enforced
- safe-save preconditions (no stale snapshot, no unresolved validation errors)

## 7. Save and conflict model

### Safe save contract
A save is allowed only when all are true:
- the entity currently has a valid in-memory draft;
- required fields pass validation;
- the on-disk file still matches the last loaded snapshot;
- no unresolved issue marks the entity as unsafe to write.

### Conflict detection
Before write:
- re-read file metadata and content hash;
- compare to stored snapshot;
- if metadata/hash differ, mark as conflict and block overwrite.

### Conflict resolution UX behavior
For MVP, the implementation should support:
- **reload from disk** (discard local draft and reload current file)
- **copy local changes** (copy draft content for manual resolution)
- **retry after external fix** (after user resolves the file outside the app)

Do not perform automatic overwrite in a conflict state.

### Write strategy
- write to a temporary file in the same directory when possible;
- flush and rename atomically to the target file;
- refresh the file snapshot after successful write.

## 8. Change detection strategy

Use a hybrid approach:
- prefer native watcher events when available;
- backstop with polling on a short interval for active workspace files;
- if a watcher event is missed or unsupported, the polling pass updates stale state.

Track each file with:
- `mtimeMs`
- `size`
- `contentHash`

This is enough for reliable stale detection without a backend.

## 9. UI/application structure

### App shell
- left navigation rail
- main workspace panel
- optional right metadata panel
- top bar with workspace status and search

### Main screens
- folder selection
- overview dashboard
- entity type list
- entity detail/edit view
- issues center
- settings

### Shared interaction pattern
Use one list/detail/edit flow for all entity types, with type-specific form sections.

## 10. Error model

Define structured error categories:
- `WORKSPACE_NOT_SELECTED`
- `WORKSPACE_READ_FAILED`
- `FILE_NOT_FOUND`
- `FILE_PARSE_FAILED`
- `FILE_VALIDATION_FAILED`
- `FILE_STALE_CONFLICT`
- `FILE_WRITE_FAILED`
- `UNSUPPORTED_ENTITY_TYPE`
- `UNKNOWN_RUNTIME_WRITE_UNAVAILABLE`

Each issue should include:
- code
- message
- filePath when relevant
- entityId when relevant
- recoverability hint
- timestamp

User-facing copy should be concise and action-oriented.

## 11. Configuration and secrets

### Runtime config
Load configuration from environment and packaged app config only. Required values are limited to non-secret settings such as:
- default polling interval
- max file size for parsing
- supported extension list
- log verbosity

### Secrets
The MVP should not require user-managed secrets. No API keys should be stored or transmitted because AI and external services are out of scope.

### Logging rules
- never log file contents by default
- never log folder contents in debug output unless explicitly enabled locally
- keep parse errors readable but redact content excerpts where practical

## 12. Security and privacy considerations

- request explicit folder access from the user
- keep all file operations local to the machine
- validate all file input before parsing or saving
- bound file size and parse depth to avoid resource abuse
- treat raw Markdown as untrusted input
- avoid persisting temporary drafts beyond the current workspace session unless the user explicitly saves
- preserve user ownership by never syncing or transmitting data

## 13. Testing boundaries

### Unit tests
- field schema validation
- file naming helpers
- Markdown parse/serialize round-trip for supported cases
- conflict detection logic
- issue normalization

### Integration tests
- scan workspace folder
- parse valid and malformed files
- save edits with unchanged snapshot
- detect external file change before save
- write atomic file update path

### UI tests
- folder selection state
- dashboard renders counts and issues
- entity edit/save flow
- conflict blocking flow
- parse failure issue display

### End-to-end tests
- open workspace, load files, edit an entity, save to disk
- change file externally, confirm safe-save block
- malformed file stays isolated while other files load

## 14. Assumptions and unresolved questions

### Assumptions
- The approved MVP will be delivered in the desktop shell path, not the browser-only path.
- Hybrid best-effort parsing is acceptable for malformed but partially recoverable files.
- A conflict screen with reload/copy/retry actions is sufficient for MVP.

### Unresolved questions requiring human input only if scope changes
- exact per-entity required fields beyond the shared base
- whether raw Markdown editing should be first-class or secondary only
- which post-MVP integration seam should be formalized first
