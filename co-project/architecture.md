# G12 Physics Project Architecture

This repository follows ACP as an external protocol reference.

Protocol repository:
https://github.com/tong815/ACP

## Local Metadata Boundary

`co-project/` stores project-specific metadata for `tong815/G12-physics`.

`co-ai/` is not copied into this repository. ACP rules are read from the ACP repository when working on this project.

## Project Source of Truth

- Repository: `https://github.com/tong815/G12-physics`
- Chapter manifest: `data/chapters.json`
- Chapter 1 data: `data/chapter-1-kinematics.json`
- Chapter 2 data: `data/chapters/chapter-2.json`
- Renderer files: `index.html`, `style.css`, `app.js`

## Metadata Role

`co-project/` helps AI collaborators understand current project state without reading the entire repository first. It should summarize project state, active data files, validation expectations, risks, and recent implementation results.

## ACP Usage

When working on this repository:

1. Read ACP from `https://github.com/tong815/ACP`.
2. Read this repository's `co-project/` metadata.
3. Inspect only relevant source files.
4. Implement the requested change.
5. Validate JSON, app syntax, and any available tests.
6. Update `co-project/` metadata.
7. Commit and push when requested.

## Teaching Content Architecture

Teaching content remains JSON-driven. Do not hard-code chapter teaching content into HTML.

The current dashboard loads `data/chapters.json`, then loads the selected chapter JSON with `fetch()`.
