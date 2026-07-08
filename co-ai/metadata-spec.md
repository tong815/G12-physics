# Project Metadata Specification

Project-specific metadata belongs in `co-project/`.

## Required Files

| File | Purpose | Update When |
|---|---|---|
| `co-project/context-header.md` | Short current orientation for AI collaborators | Every meaningful project phase or goal change |
| `co-project/project-state.json` | Machine-readable current project state | Architecture, source-of-truth, active files, features, risks, or next task changes |
| `co-project/project-map.json` | Machine-readable structure and concept map summary | Course, unit, chapter, concept, dependency, or file structure changes |
| `co-project/change-log.md` | Reverse chronological record of protocol and architecture changes | Every implementation or metadata change |
| `co-project/implementation-report.md` | Latest implementation summary and validation report | Every completed implementation task |

## Metadata Rules

- Metadata should summarize current state, not duplicate full source content.
- Project metadata should point AI agents to the right source files.
- JSON metadata must remain valid JSON.
- Concept IDs and dependency relationships should be summarized in `project-map.json`, while detailed teaching content remains in data files.
- Every implementation that changes behavior, data, architecture, or workflow must update the relevant metadata files.
