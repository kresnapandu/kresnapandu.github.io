# Portfolio — Kresna Pandu

Personal portfolio site: Data Analyst & AI Engineer. Static HTML/CSS/JS, no build step.

- Dark and light modes (toggle in the nav, remembered per visitor)
- Glass UI over a background of soft orbs, leaves and faint data plots
- Tabs: Projects, Experience, Skills (each skill backed by numbers from work and projects)
- Hero with name, role, availability and three headline numbers
- Animated neural-network / decision-tree / histogram illustrations in `charts.js`

## Run locally

```bash
python -m http.server 5178
```

Then open http://localhost:5178.

## Edit content

All text content lives at the top of `app.js`: `CASES`, `FEATURED`, `PROJECTS`,
`EXPERIENCE`, `EDUCATION`, `SKILLS`. Hero and contact text are in `index.html`.

After changing `styles.css`, `theme-light.css`, `app.js` or `charts.js`, bump the
`?v=` number on their links in `index.html` so browsers fetch the new version.

## Deploy

GitHub Pages serves the `main` branch at https://kresnapandu.github.io. Every push updates it.
If the address changes, update `canonical`, `og:url`, `og:image` and `twitter:image` in `index.html`.

## Files

| File | What it is |
|---|---|
| `index.html` | Page markup |
| `styles.css` | Base (dark) styles |
| `theme-light.css` | Light-mode overrides, active on `<html data-theme="light">` |
| `app.js` | Content, rendering, tabs, theme toggle |
| `charts.js` | Background plots, ANN / decision tree / histogram |
| `assets/` | SVG illustrations, `shot-*.webp` project screenshots, and `og.png`, the link-preview image |
