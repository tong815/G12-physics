# Architecture

## Protocol

G12-physics follows ACP as an external protocol repository:

https://github.com/tong815/ACP

`co-project` stores project-specific metadata for G12-physics. A local `co-ai` copy is not maintained in this repository. ACP rules are read from the ACP repository when working on the project.

## Application Shape

The dashboard is a plain HTML/CSS/JavaScript static site.

- `index.html` provides stable mounting points and tabs.
- `style.css` owns classroom-friendly layout, bilingual text display, and formula styling.
- `app.js` loads the chapter manifest and active chapter JSON with `fetch()`.
- `data/chapters.json` is the chapter manifest and UI-label source.
- Chapter JSON files are the teaching-content source of truth.

## Multilingual Data Shape

User-facing text should use this reusable JSON shape:

```json
{ "en": "Velocity", "zh": "速度" }
```

The renderer supports:

- English only
- Chinese only
- Bilingual

Bilingual is the default mode. For compatibility during migration, the renderer also accepts legacy `{ "english": "...", "chinese": "..." }` and plain strings.

## Formula Rendering

Formula strings remain formula data in JSON. The renderer formats underscore notation globally:

- `F_net` -> `F<sub>net</sub>`
- `F_g` -> `F<sub>g</sub>`
- `v_i` -> `v<sub>i</sub>`
- `Δd_x` -> `Δd<sub>x</sub>`

## Validation

Use:

```powershell
node --check app.js
node --check scripts\validate-data.js
node scripts\validate-data.js
```

Open through a local server or GitHub Pages because browser `fetch()` is not reliable from `file://`.
## JSON-Driven Activities

Chapter JSON files may include an `activities` array. Activity renderers are selected by `type` in `app.js` so data remains the source of truth.

Current activity type:

- `projectile_2d`: canvas visualization for Chapter 1 projectile motion using `x0`, `y0`, `vx0`, `vy0`, fixed `g = 10 m/s^2`, display settings, units, equations, and localized explanation text.
