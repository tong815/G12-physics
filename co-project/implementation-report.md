# Implementation Report

**Project:** SPH4U Physics 12 Teaching Prep System
**Build or Version:** Chapter 2 Dynamics Data and Manifest Loader
**Date:** 2026-07-08
**Phase:** Data Layer / Loader Compatibility / Review

## Goal

Create Chapter 2 JSON data for Dynamics and make sure the existing static website can read it correctly.

This task followed ACP:

1. Read ACP rules from `https://github.com/tong815/ACP` after the remote project cleanup removed local `co-ai`.
2. Inspect the current repository and `co-project` metadata.
3. Implement the data-layer change.
4. Verify loading and validation.
5. Update `co-project` metadata.
6. Commit and push.

## What Changed

Added Chapter 2: Dynamics as a structured JSON data file and generalized the loader from a single Chapter 1 URL to a manifest-based chapter list.

The app still uses `fetch()` and still renders chapter content from JSON.

## Files Added

- `data/chapters.json`
- `data/chapters/chapter-2.json`
- `scripts/validate-data.js`

## Files Updated

- `app.js`
- `style.css`
- `co-project/context-header.md`
- `co-project/project-state.json`
- `co-project/project-map.json`
- `co-project/change-log.md`
- `co-project/implementation-report.md`

## Chapter 2 Data Included

Chapter 2 data includes:

- chapter id: `chapter-2`
- title: `Dynamics`
- big question: `How Does Our Understanding of Forces Affect the Design and Use of Technology?`
- key concepts
- vocabulary
- section summaries and core ideas
- investigations
- self-quiz reference
- review reference
- Teacher Version
- Student Version
- Lesson Script
- concept IDs
- dependency graph

Sections included:

- 2.1 Forces and Free-Body Diagrams
- 2.2 Newton's Laws of Motion
- 2.3 Applying Newton's Laws of Motion
- 2.4 Forces of Friction
- 2.5 Linear Actuators
- 2.6 Physics Journal: The Physics of Downhill Skiing

## Loader Compatibility

The app now loads:

```text
data/chapters.json
```

The manifest lists:

```text
data/chapter-1-kinematics.json
data/chapters/chapter-2.json
```

A chapter selector was added to the existing dashboard metadata panel.

If the manifest cannot load, the app falls back to:

```text
data/chapter-1-kinematics.json
```

## Validation Added

Added:

```text
scripts/validate-data.js
```

It checks:

- manifest parses correctly
- Chapter 2 is listed in the manifest
- each listed chapter file exists
- required chapter fields exist
- every section has `id`, `title`, and summary/core ideas
- concepts include required metadata
- concept dependencies resolve
- dependency graph edge IDs resolve

## Tests Run

Validation completed:

- `node scripts/validate-data.js` passed.
- `node --check app.js` passed.
- `data/chapters/chapter-2.json` parsed as valid JSON.
- `data/chapters.json` parsed as valid JSON.
- No `package.json` exists, so no `npm test` or `npm run build` scripts were available.
- Local server check passed:

```text
index=200 manifest=200 chapter2=200
```

Local test URL:

```text
http://127.0.0.1:8034/index.html
```


## ACP Source Note

During push integration, the remote `main` branch contained newer cleanup commits that removed the local `co-ai/` folder and old static draft files. This update respects that repository state.

ACP rules were read from:

```text
https://github.com/tong815/ACP
```

Current project-specific metadata remains in:

```text
co-project/
```
## Risks / Notes

- Chapter 2 is a useful first draft based on the provided section list and core ideas. It should be reviewed against the full Nelson Dynamics PDFs before final classroom use.
- The dashboard should be opened through a local server or GitHub Pages because `fetch()` may not work from `file://`.
- Chapter 1 still uses the legacy path `data/chapter-1-kinematics.json`; Chapter 2 uses `data/chapters/chapter-2.json`. The manifest supports both paths.
- This task did not redesign the dashboard or rewrite unrelated chapter data.
