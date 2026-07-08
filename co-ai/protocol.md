# Universal AI Collaboration Protocol

This folder contains reusable collaboration rules for Human, ChatGPT, and Codex across projects.

## Core Principles

- Repository is the source of truth.
- Code is for computers. Project metadata is for AI collaborators.
- AI reads metadata before source code.
- Every implementation must update metadata.
- Structured metadata is the communication layer between AI agents.
- Knowledge model before implementation.
- ChatGPT is the Curriculum Architect.
- Codex is the Implementation Engineer.

## Universal vs Project-Specific Separation

| Folder | Purpose |
|---|---|
| `co-ai/` | General collaboration protocol that can be reused across projects |
| `co-project/` | Current project metadata for this repository |

## Operating Rule

AI collaborators should not treat previous conversation as the source of truth. The repository and its metadata files define the current project state.

## Standard Startup Order

1. Read the universal protocol in `co-ai/`.
2. Read project metadata in `co-project/`.
3. Inspect only the source files relevant to the current task.
4. Implement the requested change.
5. Validate the change.
6. Update project metadata.
7. Commit and report results when requested.
