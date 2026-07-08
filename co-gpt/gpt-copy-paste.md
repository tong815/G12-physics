# GPT Copy-Paste Report

Please review this Chapter 1 concept-ID and dependency-graph architecture update for the SPH4U Physics 12 Teaching Prep System.

---

# Context Header

**Current Project:**

SPH4U Physics 12 Teaching Prep System

**Current Phase:**

Chapter 1 Concept ID and Dependency Graph Architecture

**Current Goal:**

Upgrade the JSON-driven teaching visualization system so Chapter 1 concepts have stable IDs, explicit dependencies, and a Curriculum Designer tab for course planning.

**Current Issue:**

The site already auto-loads `data/chapter-1-kinematics.json` with `fetch()`, but the curriculum data previously relied mostly on concept names and display sections. The system now needs stable concept IDs and a dependency graph so future SPH4U chapters can be mapped, validated, and extended consistently.

**Artifact:**

Implementation Report

**Project Link or Folder:**

GitHub: [https://github.com/tong815/G12-physics](https://github.com/tong815/G12-physics)

Local folder: `C:\Users\chena\Desktop\G12物理讲义`

---

# Implementation Report

**Project:** SPH4U Physics 12 Teaching Prep System
**Build or Version:** Chapter 1 Concept ID and Dependency Graph Architecture
**Date:** 2026-07-08
**Phase:** Implementation / Review

## Goal

This was a curriculum architecture upgrade for the existing JSON-driven teaching-prep site.

The main goal was to keep the existing JSON auto-loading behavior while adding stable concept IDs and a dependency graph:

```text
Chapter JSON remains the source of truth.
The website still loads data/chapter-1-kinematics.json with fetch().
Concepts now have stable IDs and explicit dependency relationships.
A new Curriculum Designer tab displays the course map and dependency structure.
```

## What Changed

Added a concept-ID layer to Chapter 1: Kinematics.

The JSON now includes a top-level `concepts` array with stable IDs such as:

- `PHY-KIN-001` Position
- `PHY-KIN-002` Displacement
- `PHY-KIN-003` Velocity
- `PHY-KIN-004` Acceleration
- `PHY-KIN-005` Motion Graphs
- `PHY-KIN-006` Equations of Motion
- `PHY-KIN-007` Vector Components
- `PHY-KIN-008` Two-Dimensional Motion
- `PHY-KIN-009` Projectile Motion
- `PHY-KIN-010` Relative Motion

Also added supporting prerequisite concepts for the dependency map:

- `PHY-KIN-011` Time
- `PHY-KIN-012` Vectors
- `PHY-KIN-013` Trigonometry
- `PHY-KIN-014` Acceleration due to Gravity
- `PHY-KIN-015` Vector Addition
- `PHY-KIN-016` Frame of Reference

Each concept includes:

- `id`
- `title`
- `shortDefinition`
- `dependsOn`
- `usedBy`
- `chapterSection`
- `category`
- `teachingNote`

## Dependency Graph Added

Added a top-level `dependencyGraph` object in:

- `data/chapter-1-kinematics.json`

The graph includes:

- `nodes`
- `edges`

Important dependency relationships now represented include:

- Displacement depends on Position.
- Velocity depends on Displacement and Time.
- Acceleration depends on Velocity and Time.
- Equations of Motion depend on Velocity, Acceleration, Displacement, and Time.
- Vector Components depend on Vectors and Trigonometry.
- Two-Dimensional Motion depends on Vector Components.
- Projectile Motion depends on Two-Dimensional Motion, Components, Equations of Motion, and Acceleration due to Gravity.
- Relative Motion depends on Velocity, Vector Addition, and Frame of Reference.

Current data count:

```text
Concepts: 16
Dependency graph nodes: 16
Dependency graph edges: 32
```

## Curriculum Designer Tab Added

Added a fourth website tab:

- Teacher Version
- Student Version
- Lesson Script
- Curriculum Designer

The Curriculum Designer tab shows:

- Course -> Unit -> Chapter -> Concepts
- A card-based dependency map
- Clickable concept cards
- Selected concept detail panel

When a concept is selected, the page shows:

- Concept ID
- Definition
- Depends on
- Used by
- Chapter section
- Category
- Teaching note

No external graph library was added. The dependency map is rendered with plain HTML/CSS/JavaScript.

## JSON Auto-Loading Preserved

The existing behavior was preserved:

```text
app.js still loads data/chapter-1-kinematics.json with fetch().
Chapter content is not hard-coded in index.html.
Teacher Version, Student Version, and Lesson Script still render from JSON.
The Knowledge Tree visualization still renders from JSON.
```

## Validation Added

Added basic data validation in `app.js`.

The validation checks:

- every ID listed in `dependsOn` exists in `concepts`
- every ID listed in `usedBy` exists in `concepts`
- every dependency graph edge `from` ID exists in graph nodes
- every dependency graph edge `to` ID exists in graph nodes

Missing data logs clear `console.warn()` messages instead of breaking the page.

## UI Updated

Updated:

- `index.html`
- `style.css`
- `app.js`

The new UI keeps the same clean dashboard style and adds styles for:

- curriculum hierarchy path
- dependency map cards
- concept ID labels
- active selected concept state
- selected concept detail panel

## Files Changed

Updated:

- `data/chapter-1-kinematics.json`
- `index.html`
- `style.css`
- `app.js`
- `co-gpt/context-header.md`
- `co-gpt/gpt-copy-paste.md`
- `co-gpt/implementation-report.md`

Preserved existing behavior and existing static draft files.

## Tests Run

Required checks completed:

- `node --check app.js`
- parsed `data/chapter-1-kinematics.json` as UTF-8 JSON
- confirmed concept, node, and edge counts
- validated all `dependsOn`, `usedBy`, and dependency graph edge IDs
- ran local server and confirmed `index.html` returned 200
- ran local server and confirmed `data/chapter-1-kinematics.json` returned 200

Local server result:

```text
index=200 json=200
```

Current local test URL:

```text
http://127.0.0.1:8033/index.html
```

## GitHub Repository

```text
https://github.com/tong815/G12-physics
```

## Risk / Note

Because the dashboard uses `fetch()` to load JSON, it should be opened through a local server or GitHub Pages.

Opening `index.html` directly through `file://` will not reliably load `data/chapter-1-kinematics.json`.

Future improvement: add a chapter selector when Chapter 2 and later JSON files are created.
