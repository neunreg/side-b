# Side B

**Live:** [https://neunreg.github.io/side-b/](https://neunreg.github.io/side-b/)

A minimalist, **1978 Braun / Matte Hi-Fi Receiver** inspired directory of 18 curated music discovery platforms — paired with a matching **Atelier Charcoal** dark mode and an interactive **Playlist Lab** concept blueprint.

Zero build step. Zero trackers. Zero external fonts. Zero live Spotify OAuth or API calls.

---

## Features

- **Matte Hi-Fi Receiver UI** — Brushed silver/pewter faceplate default (`#d6d8d4`) with muted Braun orange-rust indicator dots (`#c0562e`), recessed dark LCD search readout, tactile rectangular switches, and a matching **Atelier Charcoal** dark theme toggle (`#1b1d1b`).
- **18 Curated Platforms** — Balanced across 6 sections (*Maps & Graphs*, *Global Radio*, *Time & Mood*, *Recommendations*, *Independent*, *Crate & Connections*), with 6 core picks subtly marked by an orange-rust dot.
- **18 Unique Line-Art SVG Icons** — Crisp unboxed monochrome technical icons rendered inline for every platform (no hotlinked thumbnails, no two-letter initials).
- **Fast Search & Filtering** — Recessed LCD search (`/` to focus, `Esc` to clear, inline `×` button) across names, taglines, descriptions, sections, tags, and domains; category switches; collapsible `FILTERS [+]` drawer (tags, account, mode); `RANDOM` pick; `SORT`; and `GRID` / `LIST` views.
- **Spec-Sheet Detail Dialog** — Click any card or list row to open a flat hardware spec sheet with keyboard focus trapping, `Esc` close, `< PREV` / `NEXT >` browsing, and direct `OPEN ↗` link.
- **Playlist Lab (Concept Preview)** — Clearly labeled *Concept* blueprint exploring how niche discovery sites can feed a cohesive Spotify-compatible playlist without blocked Spotify endpoints. Includes local simulated previews (Seed & Depth dial, client-side Crate parser, pale-sage Oscilloscope SVG arc curve) and 4 collapsible spec accordions.

---

## Project Structure

```text
.
├── index.html                      # App shell & Open Graph metadata
├── styles.css                      # Braun pewter & Atelier charcoal design system
├── app.js                          # Vanilla JS directory, 18 SVG icons & Lab UI
├── favicon.svg                     # Concentric rotary-dial icon
├── .nojekyll                       # Serve raw static files on GitHub Pages
├── .gitignore
├── data/
│   ├── platforms.json              # Source of truth for the 18 directory entries
│   ├── concept-data.json           # Source of truth for Playlist Lab concept
│   └── data-bundle.js              # Read-only mirror for file:// compatibility
└── docs/
    ├── design-spec.md              # Initial UX & accessibility notes
    ├── platforms-research.md       # Research notes on the 18 platforms
    └── spotify-playlist-concept.md # Spotify API (2024–2026) concept architecture
```

---

## Run Locally

### Option 1: Open directly
Double-click `index.html`. Works over `file://` via `data/data-bundle.js` with zero CORS errors.

### Option 2: Local HTTP server
```bash
python -m http.server 8000
```
Visit `http://localhost:8000`.

### Option 3: GitHub Pages
Configured to serve directly from `main` at `/` with `.nojekyll`.

---

## Adding or Editing Platforms

1. Edit `data/platforms.json` keeping the existing entry fields (`id`, `name`, `url`, `domain`, `tagline`, `description`, `category`, `tags`, `bestFor`, `discoveryMode`, `accountRequired`, `price`, `featuredByUser`, `source`, `yearOrOrigin`).
2. Add a matching inline SVG icon keyed by `id` in `RETRO_ICONS` inside `app.js` (otherwise a clean vinyl fallback is used).
3. Regenerate `data/data-bundle.js` so `file://` previews stay synced:
   ```bash
   node -e "const fs=require('fs');const platforms=JSON.parse(fs.readFileSync('data/platforms.json','utf8'));const concept=JSON.parse(fs.readFileSync('data/concept-data.json','utf8'));fs.writeFileSync('data/data-bundle.js','// Auto-generated read-only mirror of data/platforms.json & data/concept-data.json for file:// compatibility.\n// Do not edit directly — update the JSON files and regenerate.\nwindow.SIDE_B_DATA = '+JSON.stringify({platforms,concept},null,2)+';\n');"
   ```

---

## Notes

- Zero external runtime dependencies or font CDN requests.
- `Playlist Lab` is strictly a static concept preview — zero live Spotify OAuth or API calls are made.
- Honors `prefers-reduced-motion` and includes full keyboard navigation (skip link, `/` search, `Esc` close, focus trap inside spec dialog, Arrow-key mode tabs).
