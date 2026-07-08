# SPH4U Teaching System Architecture

**Code is for computers. co-gpt is for AI collaborators.**

This document defines the project architecture and the AI Collaboration Protocol for the SPH4U Physics 12 Teaching Prep System.

## Core Principles

- Repository is the source of truth.
- `co-gpt` is the communication layer between AI agents.
- AI reads metadata before source code.
- Every implementation must update metadata.
- JSON is the teaching-content source of truth.
- Never hard-code chapter content inside HTML.
- Use stable Concept IDs.
- Use a concept dependency DAG, not only a tree.
- Build the knowledge model before implementation.
- ChatGPT is the Curriculum Architect; Codex is the Implementation Engineer.

## AI Collaboration Roles

| Role | Responsibility |
|---|---|
| ChatGPT | Curriculum architecture, semantic analysis, teaching logic, concept dependency planning |
| Codex | Repository inspection, implementation, validation, Git commits, metadata updates |

## Project Workflow

```text
PDF -> ChatGPT semantic analysis -> Codex prompt -> JSON update -> website render
```

The teaching source should be analyzed semantically before implementation. Codex should then update structured JSON and rendering code only where necessary.

## Standard JSON Hierarchy

```text
course -> unit -> chapter -> lesson -> concept
```

Current implementation is chapter-level and concept-aware. Future chapters should follow the same hierarchy and add lesson-level structure when needed.

## Website Views

The current dashboard renders these views from JSON:

- Teacher View
- Student View
- Lesson Script
- Curriculum Designer

## Teaching Content Rules

- Chapter content belongs in `data/*.json`.
- HTML provides containers and navigation only.
- JavaScript renders JSON into views.
- CSS controls layout and classroom-friendly presentation.
- Teacher-facing bilingual support should live in JSON, not HTML.

## Concept Model Rules

Each major concept should use a stable ID such as `PHY-KIN-001`.

Each concept should include:

- `id`
- `title`
- `shortDefinition`
- `dependsOn`
- `usedBy`
- `chapterSection`
- `category`
- `teachingNote`

The dependency model should be a DAG so concepts can support multiple later concepts. Do not rely only on a linear tree.

## Current Website Architecture

| File | Purpose |
|---|---|
| `index.html` | Static page shell and tab containers |
| `style.css` | Classroom-friendly dashboard styling |
| `app.js` | Fetches JSON, validates dependencies, renders views |
| `data/chapter-1-kinematics.json` | Current teaching-content source of truth |

## co-gpt File Protocol

| File | Purpose |
|---|---|
| `context-header.md` | Short current project state for quick AI orientation |
| `architecture.md` | Long-term architecture and collaboration protocol |
| `project-state.json` | Machine-readable current project state |
| `project-map.json` | Machine-readable project structure and concept map summary |
| `change-log.md` | Reverse chronological metadata and architecture changes |
| `implementation-report.md` | Latest implementation report and validation notes |

## AI Startup Procedure

Future AI agents should read files in this order:

1. `co-gpt/context-header.md`
2. `co-gpt/project-state.json`
3. `co-gpt/project-map.json`
4. `co-gpt/architecture.md`
5. `co-gpt/change-log.md`
6. Relevant source files only after the metadata context is understood

## Validation Expectations

For metadata-only updates:

- parse `co-gpt/project-state.json`
- parse `co-gpt/project-map.json`
- run `node --check app.js` when Node is available

For teaching-content or renderer updates:

- parse active chapter JSON
- validate concept dependency IDs
- run `node --check app.js`
- serve locally or through GitHub Pages because `fetch()` does not reliably work from `file://`
