# Product Requirements

## Functional Requirements

FR-001. The product shall provide a local-first personal operating system experience for a single user.

FR-002. The product shall support Markdown files as the primary and authoritative data store.

FR-003. The product shall represent each managed entity as a separate Markdown file containing YAML frontmatter and Markdown content.

FR-004. The product shall support at minimum the following entity types: goals, projects, tasks, milestones, notes, metrics, and reviews.

FR-005. The product shall parse Markdown files into an internal data model for display and interaction.

FR-006. The product shall render interactive dashboards and views over the parsed personal data.

FR-007. The product shall allow users to edit supported data through the UI.

FR-008. The product shall write user edits back to the corresponding Markdown files.

FR-009. The product shall preserve the Markdown folder as the single source of truth for all managed data.

FR-010. The product shall support a modern, responsive interface.

FR-011. The product shall operate entirely on the user’s machine.

FR-012. The product shall support a lightweight desktop application as the preferred MVP form factor.

FR-013. The product shall support a browser-based application that opens locally in a new tab as an acceptable alternative MVP form factor.

FR-014. The product shall be modular enough to allow future integrations without replacing the core domain model or Markdown storage layer.

FR-015. The product shall recover gracefully when a managed Markdown file is malformed or cannot be parsed.

FR-016. The product shall detect when a managed Markdown file has changed outside the application before saving user edits.

FR-017. The product shall prevent silent overwrites when an external file change or concurrent edit is detected.

FR-018. The product shall provide the user with a clear outcome when a file conflict or parse failure prevents a safe save.

## Non-Functional Requirements

NFR-001. The product shall prioritize user ownership and local control of data.

NFR-002. The product shall be implementation-neutral at the product specification level.

NFR-003. The product shall preserve data portability by keeping Markdown files as the source of truth.

NFR-004. The product shall provide a responsive user experience suitable for modern desktop and browser usage.

NFR-005. The product shall not require a backend service or hosted database for the initial version.

## Business Rules

BR-001. Markdown files shall remain the authoritative record for managed entities.

BR-002. Changes made in the UI shall be persisted to the corresponding Markdown file.

BR-003. Future integrations shall not require replacing the Markdown-based storage layer for the core product.

BR-004. The application shall not claim AI-assisted functionality as part of MVP until scope, privacy, and operating constraints are separately approved.

## Notes and Constraints
- The product does not specify implementation technology beyond the allowed form factors.
- AI-assisted features remain a future product decision and are not included in the current MVP baseline.
- Standardized YAML field conventions and entity file naming rules remain open for follow-up definition.
