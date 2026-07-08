# Implementation Report

**Project:** SPH4U Physics 12 Teaching Prep System
**Build or Version:** Split AI Protocol and Project Metadata Folders
**Date:** 2026-07-08
**Phase:** Metadata Architecture / Review

## Goal

Split the old `co-gpt` folder into two clearer layers:

- `co-ai/` for universal AI collaboration rules.
- `co-project/` for SPH4U project-specific metadata.

This prevents universal collaboration rules from being mixed with the current project's state.

## Folder Structure Changed

New structure:

```text
co-ai/
  protocol.md
  workflow.md
  metadata-spec.md
  chatgpt-rules.md
  codex-rules.md

co-project/
  context-header.md
  project-state.json
  project-map.json
  change-log.md
  implementation-report.md
```

The old `co-gpt/` folder was removed after migration.

## Files Moved

Project-specific metadata was migrated conceptually from `co-gpt/` into `co-project/`:

- `co-gpt/context-header.md` -> `co-project/context-header.md`
- `co-gpt/project-state.json` -> `co-project/project-state.json`
- `co-gpt/project-map.json` -> `co-project/project-map.json`
- `co-gpt/change-log.md` -> `co-project/change-log.md`
- `co-gpt/implementation-report.md` -> `co-project/implementation-report.md`

## Files Added

Universal protocol files:

- `co-ai/protocol.md`
- `co-ai/workflow.md`
- `co-ai/metadata-spec.md`
- `co-ai/chatgpt-rules.md`
- `co-ai/codex-rules.md`

Project metadata files:

- `co-project/context-header.md`
- `co-project/project-state.json`
- `co-project/project-map.json`
- `co-project/change-log.md`
- `co-project/implementation-report.md`

## Files Removed or Deprecated

Removed:

- `co-gpt/architecture.md`
- `co-gpt/context-header.md`
- `co-gpt/project-state.json`
- `co-gpt/project-map.json`
- `co-gpt/change-log.md`
- `co-gpt/implementation-report.md`

No `co-gpt/README.md` was left because deletion was safe.

## New AI Startup Order

1. `co-ai/protocol.md`
2. `co-ai/workflow.md`
3. `co-ai/metadata-spec.md`
4. `co-ai/chatgpt-rules.md` or `co-ai/codex-rules.md` depending on agent
5. `co-project/context-header.md`
6. `co-project/project-state.json`
7. `co-project/project-map.json`
8. `co-project/change-log.md`
9. `co-project/implementation-report.md`
10. relevant source files

## Tests Run

Validation completed:

- `co-project/project-state.json` parsed as valid JSON.
- `co-project/project-map.json` parsed as valid JSON.
- `node --check app.js` passed.
- Confirmed `co-gpt/` folder was removed.
- Confirmed no important metadata remains only in `co-gpt/`.

Current metadata counts:

```text
project-state.json architectureVersion: 2.1
project-map.json knownConcepts: 16
project-map.json relationships: 32
```

## Risks / Notes

This task intentionally did not change teaching dashboard behavior.

No changes were made to:

- `data/chapter-1-kinematics.json`
- `index.html`
- `style.css`
- `app.js`

The dashboard still uses `fetch()`, so it should be opened through a local server or GitHub Pages. It should not be expected to work reliably from `file://`.

