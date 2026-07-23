# Architecture Open Questions

- AQ-001. Which runtime should be the preferred MVP delivery target: lightweight desktop shell or local browser-based app?
- AQ-002. What file access mechanism will be used in the browser-based alternative, if selected, and what OS/browser constraints does it imply?
- AQ-003. What is the initial standardized schema for entity file naming and YAML frontmatter fields?
- AQ-004. Should malformed files be parsed with best-effort recovery, strict rejection, or a hybrid approach with field-level warnings?
- AQ-005. What is the exact user experience for file conflict resolution before save: reload, compare, duplicate, or manual merge?
- AQ-006. What file change detection strategy should be primary for the MVP: watcher, polling, or hybrid?
- AQ-007. Which metadata, if any, should be preserved verbatim during Markdown serialization to maximize round-tripping fidelity?
- AQ-008. Which future integration seams should be prioritized in the architecture for the first post-MVP extension path?
