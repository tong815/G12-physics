# Codex Rules

## Implementation Role

Codex must implement repository changes and keep the metadata current.

## Required Practices

- Preserve JSON as the teaching-content source of truth.
- Do not hard-code chapter content in HTML.
- Update `co-project` metadata after implementation.
- Update `project-state.json`, `project-map.json`, `change-log.md`, and `implementation-report.md` when relevant.
- Validate JSON files after editing them.
- Run `node --check app.js` when Node is available.
- Report tests and risks clearly.
- Do not change dashboard behavior during metadata-only tasks.

## Metadata Update Rule

If implementation changes architecture, data schema, active files, concept IDs, dependencies, views, or expected next tasks, Codex must update `co-project` before committing.
