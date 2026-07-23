# UX Design Specification

## 1. Experience Goals

The product should feel like a calm, capable local workspace for personal planning. It should prioritize:

- immediate understanding of what is in the system;
- fast movement between overview and detail;
- safe editing with clear file-state feedback;
- resilience when some files are malformed or stale;
- a desktop-quality experience that does not feel like a document editor.

### Design principles

1. **Local-first clarity**: always show that the folder on disk is the source of truth.
2. **Dashboard-first, detail-ready**: start with a useful overview, but keep entity editing one click away.
3. **Progressive disclosure**: show summary data by default; reveal metadata, file path, and raw Markdown only when needed.
4. **Safety over speed for saves**: make conflicts and parse issues explicit rather than risking silent data loss.
5. **Composable surfaces**: use a small set of reusable panels, tables, drawers, and form patterns across entity types.

## 2. Information Architecture

### Primary application regions

- **Left navigation rail**
  - Workspace name / folder status
  - Overview
  - Goals
  - Projects
  - Tasks
  - Milestones
  - Notes
  - Metrics
  - Reviews
  - Issues / file problems
  - Settings

- **Main content area**
  - Overview dashboard or entity list
  - Entity detail panel
  - Editor / preview surface
  - Empty, loading, and error states

- **Right contextual panel** (optional on desktop)
  - Selected entity metadata
  - file path, modified time, sync/conflict state
  - related items / quick actions

### Page structure

1. **Workspace access / folder selection**
2. **Overview dashboard**
3. **Entity type list pages**
4. **Entity detail page or split view**
5. **Issues center** for parse failures and conflicts
6. **Settings** for workspace and display preferences

## 3. End-to-End User Journey

### First run

1. User opens the app.
2. App explains that Markdown files are stored locally and asks for a folder.
3. User selects a folder.
4. App scans files, shows progress, and counts loaded entities, warnings, and failures.
5. If files load successfully, the overview dashboard appears.
6. If some files fail, the user sees the dashboard plus a visible issues badge.

### Daily use

1. User lands on the overview dashboard.
2. User inspects progress, overdue tasks, active projects, recent notes, and upcoming review items.
3. User drills into one entity type or searches for a specific item.
4. User opens an entity detail view.
5. User edits fields in a form-based editor.
6. User saves, and the system confirms whether the Markdown file was updated safely.

### Conflict / stale file path

1. User edits an item while the underlying file changes externally.
2. App detects the change before save.
3. Save is blocked.
4. App shows a compare-and-resolve screen with a clear choice to reload, overwrite, or discard local edits only if explicitly allowed by product policy.

### Parse failure path

1. App encounters malformed Markdown or frontmatter.
2. The item is excluded from normal lists or marked with an error badge.
3. User can open the issue, inspect the failure, and copy the path/error details.
4. If repair is possible, user can edit the raw Markdown or fix the structured fields and rescan.

## 4. Responsive Layout Behavior

### Desktop

- Use a three-region layout: navigation rail, primary workspace, optional context panel.
- Default width should favor the main content area.
- Tables and dashboards should use multi-column layouts.
- Detail views may open in-place or in a right-side drawer for lightweight inspection.

### Tablet / narrow desktop

- Collapse the right context panel into a tab or drawer.
- Keep navigation rail narrow or collapsible.
- Prefer stacked sections over side-by-side panels.

### Mobile / very narrow widths

- Convert to single-column layouts.
- Navigation becomes a slide-over menu.
- Detail editing is full-screen.
- Context metadata moves below the primary form sections.

## 5. Visual Hierarchy and Surface Treatment

### Overall feel

- neutral, modern, and low-glare;
- clear spacing and strong alignment;
- restrained color use with a single accent color for actions and status;
- no dense, spreadsheet-only presentation.

### Typography

- Use a clean sans-serif UI typeface for all navigation and controls.
- Use stronger weight and slightly larger size for entity titles and dashboard metrics.
- Body text in readable line lengths; avoid overly small metadata.
- Raw Markdown or code-like file details should use a monospace treatment.

### Spacing and composition

- Prefer 8px spacing system.
- Use generous panel padding and clear section separation.
- Cards should have subtle elevation or borders, not heavy shadows.
- Keep forms aligned in a consistent label-to-field rhythm.

### Status color use

- Success: muted green
- Warning: amber
- Error: red
- Information / selected state: accent blue or indigo

Use color sparingly and pair it with icons, labels, and text.

## 6. Component Inventory and Interaction Patterns

### Core components

- app shell with sidebar
- workspace selector / folder picker
- dashboard summary cards
- filter/search input
- segmented entity tabs or type chips
- sortable entity table/list
- entity detail header
- structured edit form
- Markdown preview panel
- raw Markdown drawer
- issues list and issue detail panel
- conflict comparison view
- confirmation dialog
- toast notifications for save and load outcomes
- empty state panels
- loading skeletons

### Interaction patterns

- **Search** filters the active entity set without leaving the page.
- **Filters** can include status, date range, type, and tags if present in the model.
- **Detail opening** should preserve list state so users can move back and forth easily.
- **Inline edits** should be reserved for low-risk fields; complex editing should use a full form.
- **Raw Markdown access** should be explicit and secondary, not the default editor surface.
- **Save actions** should be clearly labeled with file-safety status when relevant.

## 7. Detailed State Requirements

### Workspace not selected

- Centered explanation of local-first storage.
- Primary CTA: choose folder.
- Secondary text: app reads Markdown files locally and does not require a backend.

### Initial loading

- Skeleton dashboard and progress indicator.
- Message: scanning files and building views.
- If scan is slow, show a non-blocking progress state with counts of loaded items.

### Empty workspace

- Friendly empty state with explanation that no supported Markdown entities were found.
- CTA to add or point to a folder with files.

### Loaded with warnings

- Dashboard remains available.
- Issues badge shows counts for parse failures and stale files.
- Problem items are visible in a dedicated issues view.

### Editing state

- Show unsaved changes indicator in the editor header.
- Disable save when required fields are missing.
- Save button remains visible and anchored near the form actions.

### Saving state

- Button enters loading state.
- Prevent duplicate save submissions.
- On success, show a concise confirmation and update modified metadata.

### Conflict state

- Block save.
- Present a comparison of last loaded content vs current file content vs local edits where feasible.
- Offer clear recovery actions: reload from disk, copy local changes, or retry after resolving externally.

### Parse failure state

- Mark affected item as broken or invalid.
- Keep valid items usable.
- Show human-readable error details with file path and reason.
- Offer rescan after user correction.

### Read-only / unsafe state

- If the runtime cannot safely write, disable editing and explain why.
- If a file is temporarily unavailable, present a retry option.

## 8. Entity-Specific UX

### Goals

- show objective, status, horizon, and linked projects;
- emphasize progress and review cadence.

### Projects

- show status, due date, milestone progress, and active tasks;
- support grouped task summaries.

### Tasks

- optimize for quick scanning and status updates;
- support priority, due date, and completion state.

### Milestones

- show planned date and relationship to project/goal;
- use timeline or sequence cues.

### Notes

- prioritize title, tags, and modified date;
- allow content preview in list rows.

### Metrics

- emphasize current value, trend, and unit;
- show recent history or chart sparingly.

### Reviews

- present a structured reflection template;
- support date, period, and linked outcomes.

## 9. Accessibility Expectations

- full keyboard navigation across navigation, lists, drawers, and forms;
- visible focus states;
- sufficient color contrast for text and status indicators;
- descriptive labels for all controls;
- announced loading, save, error, and conflict status for assistive technologies;
- avoid encoding meaning by color alone;
- support screen-reader friendly headings and landmarks;
- preserve form state when validation fails.

## 10. Mapping to Approved UI Foundation

The UX should be implemented with a modern component-based web UI and a desktop-shell runtime that allows direct local file access.

Recommended UI foundation pattern:

- Tailwind-style utility layout for spacing, responsiveness, and status styling;
- shadcn/ui-style primitives for dialogs, buttons, tabs, drawers, tables, inputs, dropdowns, and toasts;
- local-state-driven panels for list/detail/edit workflows;
- filesystem-backed data layer with optimistic UI only when safe save checks pass.

This design assumes the app can use desktop-like window sizing and file access; the browser-based fallback should preserve the same layout patterns but may need a more limited persistence workflow.

## 11. Implementation Guidance

1. Build the app shell first: sidebar, main content, and optional context panel.
2. Make Overview and one entity list page highly polished before extending to all types.
3. Use a single detail/edit pattern across entity types with type-specific field sections.
4. Keep parse failures and conflicts in a first-class Issues view rather than hiding them in toasts.
5. Ensure every save path has a visible outcome and every failure path has a next action.
6. Preserve list scroll and filters when navigating into and out of detail views.
7. Make raw Markdown editable only when the user explicitly requests it.

## 12. Acceptance Criteria

- The app shows a clear folder-selection experience before any data is loaded.
- The overview dashboard surfaces entity counts, recent activity, overdue items, and issues.
- Each supported entity type has a list view and a detail/edit experience.
- Users can edit structured fields and persist changes to Markdown files.
- The UI blocks silent overwrite when files change externally.
- Malformed files are isolated and surfaced without breaking the rest of the workspace.
- The layout adapts cleanly across desktop and narrow screens.
- Keyboard, focus, and screen-reader behavior are usable throughout core flows.
- The interface communicates local ownership and file-backed storage clearly.
