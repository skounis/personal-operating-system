# Architecture Open Questions

- AQ-001. What is the initial standardized schema for entity file naming and YAML frontmatter fields?
- AQ-002. Should malformed files be parsed with best-effort recovery, strict rejection, or a hybrid approach with field-level warnings?
- AQ-003. What is the exact user experience for file conflict resolution before save: reload, compare, duplicate, or manual merge?
- AQ-004. What file change detection strategy should be primary for the MVP: watcher, polling, or hybrid?
- AQ-005. Which metadata, if any, should be preserved verbatim during Markdown serialization to maximize round-tripping fidelity?
- AQ-006. Which future integration seams should be prioritized in the architecture for the first post-MVP extension path?
- AQ-007. If the browser-based form factor is later prioritized for MVP, what runtime/file-access mechanism will be approved for local Markdown persistence?
