# Change Log

## 2026-07-08 - Added Chapter 1 Projectile Motion Visualization

- Added a Chapter 1 `projectile_2d` activity to `data/chapter-1-kinematics.json` with defaults, units, equations, display settings, and bilingual explanation text.
- Updated `app.js` so Student Version discovers and renders projectile activities from JSON.
- Added a canvas graph with trajectory curve, starting point, initial velocity vector, editable `x0`, `y0`, `vx0`, and `vy0` inputs, and ground-contact status.
- Added CSS for the projectile controls, graph canvas, legend, and status panel.
- Updated `scripts/validate-data.js` to validate projectile activity data.
# Change Log

## 2026-07-08 - Added Chapter 1 Projectile Motion Visualization

- Added a Chapter 1 `projectile_2d` activity to `data/chapter-1-kinematics.json` with defaults, units, equations, display settings, and bilingual explanation text.
- Updated `app.js` so Student Version discovers and renders projectile activities from JSON.
- Added a canvas graph with trajectory curve, starting point, initial velocity vector, editable `x0`, `y0`, `vx0`, and `vy0` inputs, and ground-contact status.
- Added CSS for the projectile controls, graph canvas, legend, and status panel.
- Updated `scripts/validate-data.js` to validate projectile activity data.
## 2026-07-08 - Fixed Formula Subscript Rendering

- Added reusable formula formatting in `app.js` so underscore variables render as HTML subscripts.
- Examples now render cleanly: `F_net` -> `F<sub>net</sub>`, `F_g` -> `F<sub>g</sub>`, `v_i` -> `v<sub>i</sub>`, and `Δd_x` -> `Δd<sub>x</sub>`.
- Updated `.formula` CSS so subscripts align cleanly inside formula cards.
- Preserved JSON as the teaching-content source of truth.
- Did not change Chapter 1 or Chapter 2 teaching data.
## 2026-07-08 - Recorded External ACP Protocol Reference

- Added structured `protocol` metadata to `co-project/project-state.json`.
- Recorded ACP as an external protocol reference: `https://github.com/tong815/ACP`.
- Added `co-project/architecture.md` to clarify the local project metadata boundary.
- Updated `co-project/context-header.md` with the project identity note.
- Confirmed this repository does not need a local `co-ai` copy.
- No app behavior, chapter data, or source code logic was changed.
## 2026-07-08 - Added Chapter 2 Dynamics Data and Manifest Loader

- Added `data/chapters/chapter-2.json` for Chapter 2: Dynamics.
- Added `data/chapters.json` as the chapter manifest.
- Updated `app.js` to load the manifest and switch between Chapter 1 and Chapter 2.
- Added a small chapter selector to the dashboard metadata panel.
- Added `scripts/validate-data.js` for chapter JSON validation.
- Updated `style.css` for the chapter selector.
- Updated `co-project` metadata to include Chapter 2, the manifest, and validation script.
## 2026-07-08 - Split AI Protocol and Project Metadata Folders

- Created `co-ai/` for universal AI collaboration protocol.
- Created `co-project/` for SPH4U project-specific metadata.
- Added `co-ai/protocol.md`.
- Added `co-ai/workflow.md`.
- Added `co-ai/metadata-spec.md`.
- Added `co-ai/chatgpt-rules.md`.
- Added `co-ai/codex-rules.md`.
- Migrated project metadata from `co-gpt/` to `co-project/`.
- Removed deprecated `co-gpt/` after migration.
- Kept dashboard behavior unchanged.

## 2026-07-08 - Refactored co-gpt into AI Collaboration Protocol

- Refactored `co-gpt` into a stable AI Collaboration Protocol layer.
- Added `architecture.md`.
- Added `project-state.json`.
- Added `project-map.json`.
- Added `change-log.md`.
- Removed obsolete `gpt-copy-paste.md` to avoid duplicated handoff content.
- Preserved and rewrote `context-header.md` as a short current-state orientation file.
- Preserved and rewrote `implementation-report.md` for this metadata refactor.
- Kept dashboard behavior unchanged.

## 2026-07-08 - Fixed Formula Subscript Rendering

- Added reusable formula formatting in `app.js` so underscore variables render as HTML subscripts.
- Examples now render cleanly: `F_net` -> `F<sub>net</sub>`, `F_g` -> `F<sub>g</sub>`, `v_i` -> `v<sub>i</sub>`, and `Δd_x` -> `Δd<sub>x</sub>`.
- Updated `.formula` CSS so subscripts align cleanly inside formula cards.
- Preserved JSON as the teaching-content source of truth.
- Did not change Chapter 1 or Chapter 2 teaching data.
## 2026-07-08 - Recorded External ACP Protocol Reference

- Added structured `protocol` metadata to `co-project/project-state.json`.
- Recorded ACP as an external protocol reference: `https://github.com/tong815/ACP`.
- Added `co-project/architecture.md` to clarify the local project metadata boundary.
- Updated `co-project/context-header.md` with the project identity note.
- Confirmed this repository does not need a local `co-ai` copy.
- No app behavior, chapter data, or source code logic was changed.
## 2026-07-08 - Added Chapter 2 Dynamics Data and Manifest Loader

- Added `data/chapters/chapter-2.json` for Chapter 2: Dynamics.
- Added `data/chapters.json` as the chapter manifest.
- Updated `app.js` to load the manifest and switch between Chapter 1 and Chapter 2.
- Added a small chapter selector to the dashboard metadata panel.
- Added `scripts/validate-data.js` for chapter JSON validation.
- Updated `style.css` for the chapter selector.
- Updated `co-project` metadata to include Chapter 2, the manifest, and validation script.
## 2026-07-08 - Split AI Protocol and Project Metadata Folders

- Created `co-ai/` for universal AI collaboration protocol.
- Created `co-project/` for SPH4U project-specific metadata.
- Added `co-ai/protocol.md`.
- Added `co-ai/workflow.md`.
- Added `co-ai/metadata-spec.md`.
- Added `co-ai/chatgpt-rules.md`.
- Added `co-ai/codex-rules.md`.
- Migrated project metadata from `co-gpt/` to `co-project/`.
- Removed deprecated `co-gpt/` after migration.
- Kept dashboard behavior unchanged.

## 2026-07-08 - Refactored co-gpt into AI Collaboration Protocol

- Refactored `co-gpt` into a stable AI Collaboration Protocol layer.
- Added `architecture.md`.
- Added `project-state.json`.
- Added `project-map.json`.
- Added `change-log.md`.
- Removed obsolete `gpt-copy-paste.md` to avoid duplicated handoff content.
- Preserved and rewrote `context-header.md` as a short current-state orientation file.
- Preserved and rewrote `implementation-report.md` for this metadata refactor.
- Kept dashboard behavior unchanged.
