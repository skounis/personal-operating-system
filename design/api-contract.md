# API / Application Contract

## 1. Boundary

The MVP does not require a network API. The significant contract is the local application boundary between UI features and the workspace/file services.

All calls are local, in-process application actions with filesystem access provided by the desktop runtime.

## 2. Core application actions

### Workspace actions
- `selectWorkspaceFolder(path)`
- `scanWorkspace(path)`
- `rescanWorkspace()`
- `closeWorkspace()`

### Entity actions
- `listEntities(entityType?, filters?, search?)`
- `getEntity(entityId)`
- `updateEntityDraft(entityId, patch)`
- `validateEntityDraft(entityId)`
- `saveEntity(entityId)`
- `reloadEntityFromDisk(entityId)`
- `copyDraftForManualResolution(entityId)`

### Issues actions
- `listIssues(filter?)`
- `getIssue(issueId)`
- `acknowledgeIssue(issueId)`

### UI support actions
- `watchWorkspace(path)`
- `stopWatchingWorkspace()`
- `pollWorkspaceStatus()`

## 3. Result shapes

### Common success envelope
```ts
type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: AppError };
```

### Common error shape
```ts
type AppError = {
  code:
    | 'WORKSPACE_NOT_SELECTED'
    | 'WORKSPACE_READ_FAILED'
    | 'FILE_NOT_FOUND'
    | 'FILE_PARSE_FAILED'
    | 'FILE_VALIDATION_FAILED'
    | 'FILE_STALE_CONFLICT'
    | 'FILE_WRITE_FAILED'
    | 'UNSUPPORTED_ENTITY_TYPE'
    | 'UNKNOWN_RUNTIME_WRITE_UNAVAILABLE';
  message: string;
  filePath?: string;
  entityId?: string;
  issueId?: string;
  recoverable: boolean;
  details?: Record<string, unknown>;
};
```

## 4. Workspace scan output

```ts
type WorkspaceScanResult = {
  rootPath: string;
  counts: {
    loaded: number;
    warnings: number;
    invalid: number;
    stale: number;
  };
  entities: EntitySummary[];
  issues: IssueSummary[];
  scannedAt: string;
};
```

## 5. Entity summary and detail

```ts
type EntitySummary = {
  id: string;
  entityType: 'goal' | 'project' | 'task' | 'milestone' | 'note' | 'metric' | 'review';
  title: string;
  status?: string;
  filePath: string;
  modifiedAt?: string;
  issueCount: number;
  stale: boolean;
};

type EntityDetail = EntitySummary & {
  frontmatter: Record<string, unknown>;
  content: string;
  rawMarkdown: string;
  fileState: {
    size?: number;
    mtimeMs?: number;
    contentHash?: string;
  };
  parseIssues: ParseIssue[];
};
```

## 6. Draft update and save contract

### Draft patch input
```ts
type EntityPatch = {
  frontmatter?: Record<string, unknown>;
  content?: string;
};
```

### Save result
```ts
type SaveResult =
  | { ok: true; data: { entityId: string; savedAt: string; fileState: EntityDetail['fileState'] } }
  | { ok: false; error: AppError & { code: 'FILE_STALE_CONFLICT' | 'FILE_VALIDATION_FAILED' | 'FILE_WRITE_FAILED' } };
```

### Save preconditions
The save action must fail with `FILE_STALE_CONFLICT` if the on-disk snapshot differs from the loaded snapshot.

## 7. Parse and validation contract

```ts
type ParseIssue = {
  code: string;
  message: string;
  severity: 'warning' | 'error';
  field?: string;
  line?: number;
  column?: number;
};
```

Parsing should produce:
- a valid `EntityDetail` when the entity is safe to load;
- a loaded entity plus warnings when recoverable issues exist;
- an issue record and exclusion from normal views when parsing fails.

## 8. Conflict resolution contract

When a conflict is detected, the UI should be able to request one of these outcomes:
- reload current file from disk
- copy draft Markdown to clipboard or local buffer
- discard draft only after explicit user confirmation

Automatic overwrite is not part of the MVP contract.

## 9. File system behavior expectations

The local runtime adapter should provide:
- directory enumeration
- file read/write
- file metadata read
- file watch events when available
- atomic write support when available

If atomic write is unavailable on a platform, the adapter must still prevent silent overwrite through pre-write snapshot comparison.

## 10. Non-goals for this contract

- No HTTP routes
- No authentication protocol
- No remote sync protocol
- No backend API versioning
- No AI request/response contract in MVP
