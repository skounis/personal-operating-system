# Implementation Plan

## 1. Foundation
1. Initialize the Tauri + React + Vite + TypeScript project.
2. Add Tailwind CSS and shadcn/ui primitives.
3. Set up app routing/state shell and shared layout.
4. Add config schema, logging guardrails, and workspace/session state.

## 2. Workspace access and scanning
1. Implement folder selection and workspace persistence for the current session.
2. Build filesystem enumeration for Markdown files.
3. Add metadata snapshot capture: path, size, mtime, content hash.
4. Implement initial scan and workspace counts.
5. Surface malformed files as issues without blocking valid items.

## 3. Markdown domain model
1. Define shared entity schema and per-type field schemas.
2. Implement parse/validate/serialize helpers.
3. Preserve unknown frontmatter keys in an `extra` bag.
4. Add round-trip tests for each supported entity type.

## 4. Core UI
1. Build app shell with sidebar, top bar, and main workspace area.
2. Implement overview dashboard cards and issues badge.
3. Implement list views for entity types with search/filter/sort.
4. Implement detail view with metadata panel and raw Markdown drawer.

## 5. Editing and saving
1. Build structured edit forms with React Hook Form and Zod.
2. Implement draft state and unsaved-changes indicators.
3. Add safe save flow with pre-write snapshot check.
4. Implement atomic file write path through the runtime adapter.
5. Add save success/failure notifications.

## 6. Conflict and stale-file handling
1. Implement file watch integration with polling fallback.
2. Mark affected entities stale on external change.
3. Block save when snapshot mismatch is detected.
4. Add compare/reload/copy-draft actions for conflict resolution.
5. Add test coverage for external-change detection.

## 7. Issues center and recovery
1. Build a dedicated issues list and issue detail view.
2. Include parse failures, stale items, validation issues, and write failures.
3. Support rescan after user fixes files externally.
4. Ensure valid files remain usable while issues exist.

## 8. Accessibility and responsive refinement
1. Verify keyboard navigation across navigation, lists, drawers, and forms.
2. Add screen-reader labels and status announcements.
3. Tune responsive layouts for narrow desktop and mobile widths.
4. Polish empty, loading, and error states.

## 9. Hardening and release readiness
1. Add integration and end-to-end tests for load/edit/save/conflict paths.
2. Add file-size and parse-depth limits.
3. Review logging to avoid leaking file contents.
4. Validate packaging for the desktop shell and local execution.

## Suggested delivery order
1. Workspace scan + valid entity loading
2. Overview dashboard + entity lists
3. Entity detail/edit/save
4. Conflict detection + issues center
5. Responsive polish + accessibility
6. Packaging and test hardening

## Definition of done for MVP technical implementation
- The app loads a folder of Markdown files locally.
- Supported entities render in dashboard/list/detail flows.
- Edits persist back to the same files.
- External edits are detected before save.
- Malformed files are isolated and visible in issues.
- The app remains local-only with no backend dependency.
