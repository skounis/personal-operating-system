# Solution Architecture

## Overview

This MVP is a local-first single-user application that treats a user-selected Markdown folder as the source of truth. The application parses entity files into an internal domain model, renders dashboards and views, allows edits in the UI, and writes changes back to the corresponding Markdown files. No backend service or hosted database is required.

The simplest proportionate architecture is a local web application with a clear separation between UI, domain logic, and filesystem access. A lightweight desktop shell is preferred, but the application should also be deployable as a browser-based app opened locally.

## Architectural Drivers

- Local-first ownership and portability of user data
- Markdown files as authoritative storage
- Single-user operation on the user’s machine
- Responsive modern UI
- Safe editing with conflict detection
- Graceful handling of malformed files
- Modularity for future integrations without replacing the storage model

## System Context

```mermaid
flowchart LR
  User((Single User))
  FS[(Local Markdown Folder)]
  App[Local Personal Operating System]
  OS[Desktop OS / Browser]

  User --> OS --> App
  App <--> FS
```

### Boundary and Trust

- The application runs locally and accesses only user-authorized local files.
- The local Markdown folder is the system of record.
- File contents are untrusted input and must be validated before parsing and saving.
- No network dependency is required for the MVP.

## Major Components

### 1. Presentation Layer
Responsibilities:
- render responsive dashboards, lists, detail views, and editors
- present parse errors, validation issues, and save conflicts clearly
- collect user edits and user decisions during conflict handling

### 2. Application / Domain Layer
Responsibilities:
- define the internal model for goals, projects, tasks, milestones, notes, metrics, and reviews
- convert parsed files into typed domain objects
- enforce business rules for supported entity types and safe persistence
- coordinate read, edit, validate, and save flows

### 3. Markdown Parsing and Serialization Layer
Responsibilities:
- read Markdown files with YAML frontmatter
- parse supported fields into the internal model
- preserve or round-trip content as needed for safe updates
- serialize domain changes back to Markdown in a stable format

### 4. Local Storage Adapter
Responsibilities:
- enumerate files in the selected folder
- read file contents and metadata
- detect external changes before save using file timestamps, sizes, hashes, or version tokens
- write files atomically where the platform permits

### 5. File Watch / Change Detection
Responsibilities:
- notice changes made outside the application when the platform supports it
- refresh affected in-memory models
- prevent silent overwrites on concurrent edits

> For the MVP, file watching can be implemented with a polling fallback if native watch support is unreliable across the chosen runtime.

## Data Model Direction

Each managed entity is stored as its own Markdown file with YAML frontmatter and Markdown body content. The internal model should normalize common attributes across supported entity types while preserving entity-specific metadata in frontmatter.

Because standardized file naming and YAML field conventions are still open, the architecture should support a configurable schema definition for:
- entity type identification
- required and optional frontmatter fields
- file naming rules
- parse validation rules
- serialization order

## Key Flows

### 1. Initial Load
1. User opens the application.
2. User selects or grants access to a Markdown folder.
3. The app scans files and parses supported entities.
4. Invalid files are isolated as errors without blocking valid files.
5. The UI renders dashboards from the parsed model.

### 2. Edit and Save
1. User edits an entity in the UI.
2. The app validates the edited model.
3. The app re-reads file metadata and compares it with the last known state.
4. If unchanged, the app serializes and writes the Markdown file.
5. If changed externally, the app blocks silent overwrite and surfaces a conflict resolution outcome.

### 3. External File Change
1. A file is changed outside the app.
2. The app detects the change via watcher or polling.
3. The affected entity is reloaded or marked stale.
4. The UI reflects updated state and prevents saves based on stale data.

### 4. Parse Failure
1. A file cannot be parsed.
2. The app records the failure with enough detail for user action.
3. The UI excludes the file from normal views where appropriate and shows a recoverable error state.

```mermaid
sequenceDiagram
  participant U as User
  participant UI as Presentation Layer
  participant D as Domain Layer
  participant P as Parser/Serializer
  participant S as Storage Adapter

  U->>UI: Edit entity
  UI->>D: Submit changes
  D->>P: Validate and serialize
  P->>S: Re-read file state
  alt file unchanged
    P->>S: Write atomically
    S-->>UI: Save success
  else file changed externally
    S-->>UI: Conflict detected
    UI-->>U: Show clear conflict outcome
  end
```

## Technology Direction

The product should use a local UI stack that supports responsive interaction and simple local file access. A practical MVP direction is:

- frontend: modern component-based web UI
- runtime: local desktop shell or locally served browser app
- data access: direct filesystem adapter in the local runtime

This keeps the architecture simple and reversible while enabling a good desktop-like experience. The architecture does not require a separate backend process.

## Security and Privacy

- Keep all data local by default.
- Minimize logging of file contents; logs should avoid sensitive payloads.
- Treat all Markdown and YAML input as potentially malformed.
- Use explicit user authorization for folder access.
- Do not transmit user data to external services in the MVP.
- Store no secrets beyond what the chosen runtime needs for local operation.

## Reliability and Failure Handling

- Malformed files: preserve valid data, surface parse failure, and do not block the rest of the workspace.
- Save conflicts: detect and block unsafe writes; require user action before overwrite.
- Write failures: report the error clearly and keep the in-memory edit state intact when possible.
- Partial recoverability: prefer best-effort parsing with explicit error reporting over hard failure of the whole workspace.

## Deployment and Operations

Preferred MVP deployment:
- a lightweight desktop application packaged for local execution

Acceptable alternative:
- a browser-based app launched locally and granted access to a folder or file selection mechanism supported by the runtime

Operationally, the app is self-contained. No service scaling, background infrastructure, or hosted data operations are required.

## Architectural Decisions

### ADR-001: Local filesystem is the system of record
Rationale: directly satisfies portability, ownership, and no-backend constraints.
Trade-off: synchronization and conflict handling must be handled at the file level.

### ADR-002: Separate parsing/serialization from presentation
Rationale: keeps file format logic isolated and supports future integrations.
Trade-off: adds some internal layering, but avoids UI coupling to Markdown details.

### ADR-003: Conflict detection before save is mandatory
Rationale: prevents silent data loss when files change externally.
Trade-off: saves may be blocked more often, but safety is prioritized.

### ADR-004: Unsupported or malformed files are isolated, not fatal
Rationale: one bad file should not break the whole workspace.
Trade-off: UI and model must represent partial failure states explicitly.

## Assumptions

- Entity naming and frontmatter conventions will be defined later and can be configured.
- The chosen runtime can provide reliable local file access and atomic writes, or a safe fallback path.
- Initial integrations are out of scope for MVP and should be designed only as extension points.

## Risks and Trade-offs

- Markdown round-tripping may be imperfect if users hand-edit files with unexpected formatting.
- File watcher behavior differs across runtimes and operating systems.
- Conflict handling UX is still undefined at the product level.
- A browser-based local app may have more constrained filesystem access than a desktop shell.

## Open Questions

See `architecture/open-questions.md` for unresolved decisions that need human input or later validation.
