# Implementation Report

**Project:** SPH4U Physics 12 Teaching Prep System
**Build or Version:** Formula Subscript Rendering Fix
**Date:** 2026-07-08
**Phase:** Renderer Polish / Review

## Goal

Fix formula rendering in the teaching dashboard so formulas with underscore variables display in a clean physics/math style.

Examples:

```text
F_net -> F<sub>net</sub>
F_g -> F<sub>g</sub>
v_i -> v<sub>i</sub>
v_f -> v<sub>f</sub>
Δd_x -> Δd<sub>x</sub>
```

## What Changed

Added a reusable `formatFormula()` helper in `app.js`.

The helper:

- escapes formula text first
- converts underscore-style variable suffixes into safe HTML `<sub>` elements
- works globally for formula map rendering in Teacher and Student views
- avoids hard-coding specific formulas such as `F_net` or `F_g`

Updated `formulaGroups()` so formula cells use `formatFormula(item.formula)` instead of plain escaped text.

## CSS Update

Updated `.formula` styling in `style.css`:

- keeps formula chips readable
- prevents awkward wrapping inside formula labels
- sizes and aligns `<sub>` text cleanly

## Files Updated

- `app.js`
- `style.css`
- `co-project/change-log.md`
- `co-project/implementation-report.md`
- `co-project/project-state.json`

## Files Not Changed

Teaching content was not changed.

Unchanged:

- `data/chapter-1-kinematics.json`
- `data/chapters.json`
- `data/chapters/chapter-2.json`
- `index.html`

## Validation

Validation completed:

- Read ACP from `https://github.com/tong815/ACP` before project work.
- Read local `co-project` metadata before source changes.
- `node --check app.js` passed.
- `node scripts/validate-data.js` passed.
- Local HTTP server check passed:

```text
index=200 manifest=200 chapter2=200
```

- Formula helper output check passed:

```text
F_net = ma -> F<sub>net</sub> = ma
F_g = mg -> F<sub>g</sub> = mg
v_i -> v<sub>i</sub>
v_f -> v<sub>f</sub>
Δd_x -> Δd<sub>x</sub>
F_s <= mu_s F_N -> F<sub>s</sub> <= mu<sub>s</sub> F<sub>N</sub>
```

## Risks / Notes

The dashboard still needs to be opened through a local server or GitHub Pages because it uses `fetch()` to load JSON.

This fix changes formula presentation only. It does not alter chapter data, concept IDs, dependency graphs, or dashboard navigation behavior.
