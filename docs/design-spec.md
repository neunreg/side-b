# Side B — Design Specification

> **Purpose:** Minimalist visual, layout, and interaction specification for **Side B** (*"The quiet flip side of music discovery"*), a calm music discovery directory with a subtle musical identity and an integrated **Playlist Lab (Concept)** preview.
>
> **Inspiration Note:** `https://ohne-b.github.io/browser-group-games/` (BGG) is strictly a UX and structural reference for calm directory scannability. Do **not** list BGG as a music platform inside the directory.

---

## 1. Reference Observations (`ohne-b.github.io/browser-group-games/`)

### What was directly verified from the live HTML
Fetched directly from `https://ohne-b.github.io/browser-group-games/` (`index.html`):
- **Single-page utility skeleton:** Minimal `<main>` container followed by a single-line `<footer>`, with zero nav bloat, zero hero banners, and zero marketing fluff.
- **Ultra-compact `.toolbar`:** Houses a short `<h1>` acronym/wordmark (`BGG`) directly inline with a single `<input type="search">` prefixed by a thin-stroke 24×24 magnifier SVG icon (`placeholder="Search games and tags"`, `autocomplete="off"`).
- **Calm, progressive `.filters` bar:**
  - Collapsible tag filter trigger button (`#toggle`, `aria-expanded="false"`, `aria-controls="tags"`) with a small downward chevron SVG.
  - Inline `#selected` chip container for active filters.
  - Conditional `Clear all` button (`#clear`, hidden until filters are active).
  - Live result counter (`#count` with `role="status"`) for quiet accessibility feedback.
  - Hidden-by-default `#tags` drawer that expands on demand instead of dumping every chip onto the page at once.
- **Directory container + graceful empty state:** `#games` list/grid region paired with a single-sentence `#empty` fallback (`"No matches. Try removing a tag or clearing the search."`).
- **One-line minimal `<footer>`:** Credit text separated by a middot (`·`) and one secondary link (`© OhneB · Artwork credits`).
- **Semantic accessibility hooks:** `aria-label`, `aria-expanded`, `aria-controls`, `role="status"`, `aria-hidden="true"` on decorative SVGs, and `hidden` attributes for state management.

> **Verification Transparency:** `index.html` was directly retrieved and audited. `style.css` and `games.js` were **not** fetched (permission prompt timed out during retrieval), so exact BGG colors, font families, and CSS transitions were not inspected. All palette, typography, elevation, and motion tokens below are **original design decisions** tailored to echo BGG's calm, restrained utility while giving Side B its own unmistakable musical character.

### Echo vs. Diverge

| Dimension | Echo from BGG | Diverge for Side B (Musical Touch) |
| :--- | :--- | :--- |
| **Page architecture** | One calm `<main>` directory + single-line `<footer>`; instant scannability, zero clutter. | Add a slim top hairline header with a tiny `Directory` / `Playlist Lab` switcher and light/dark theme toggle. |
| **Search & filters** | Single inline search input, collapsible attribute-tag drawer (`aria-expanded`), active chips, `Clear all`, live `role="status"` count. | Add **one row of 6 primary category pills** (`Maps & Graphs`, `Global Radio`, etc.) above the collapsible attribute-tag drawer, plus a compact **Grid / Index List** toggle and Sort selector. |
| **Visual atmosphere** | Flat, quiet, distraction-free directory where content leads. | Swap generic utility flatness for warm hi-fi/vinyl-sleeve tactility: matte obsidian or archival cotton paper, hairline grooves, monospace catalog numerals (`01`–`18`), and one restrained brass accent. |
| **Card identity** | Fast-scanning catalog entries with clean titles and tags. | Subtle index numeral, monogram/favicon emblem inside a vinyl-label square, external arrow (`↗`), max 2–3 muted tags, and a whisper-subtle hover needle/equalizer hairline accent. |
| **Secondary depth** | Lightweight footer link for credits. | Minimal footer with credit + quiet teaser link to the **Playlist Lab (Concept)** preview (clearly labeled *Concept Preview* — zero live Spotify OAuth). |

---

## 2. Aesthetic Direction

**Concept: "Warm Hi-Fi Index / Record Sleeve"**
Think of a thoughtfully organized listening room: matte charcoal amplifier faceplates, brushed brass toggle switches, cotton inner sleeves, and typewritten index cards—not a glowing nightclub dashboard.

- **Default Primary Theme (`dark` — *Sleeve Dark*):** Matte warm obsidian (`#141413`) with warm charcoal cards (`#1c1b19`), crisp parchment-white ink (`#ece8e1`), stone secondary text (`#b3ada3`), and a single muted **Warm Brass** accent (`#c9a46c`).
- **Optional Toggle Theme (`light` — *Liner Light*):** Warm archival paper (`#f4f1ea`) with cream cards (`#fbf9f5`), espresso-charcoal ink (`#1a1917`), hairline graphite dividers (`#dcd6ca`), and darkened **Burnished Bronze** (`#7a5a2b`) for crisp contrast.
- **Tactile Cues (subtle, never gimmicky):**
  - `1px` crisp hairline borders instead of heavy shadows.
  - Monospace catalog numerals (`01`, `02`, … `18`) with `font-variant-numeric: tabular-nums`.
  - A delicate **3-bar hairline equalizer / groove mark** in the brand wordmark and on card hover (tiny, monochromatic/brass, 2–3px wide strokes, pauses cleanly under `prefers-reduced-motion`).
  - Subtle `1px` concentric-groove or rule-line dividers inspired by vinyl liner notes.

---

## 3. Restraint Rules (What NOT to Do)

1. **No neon or electric palettes:** Zero `#00ffff` cyan, `#ff00ff` magenta, acid green, or Spotify-bright `#1db954` dominance. (Even the Spotify-concept badge stays muted brass/sage, never loud green.)
2. **No glowing blobs or mesh gradients:** Zero floating radial orbs, glassmorphism blur walls, or iridescent hero gradients.
3. **No heavy drop shadows:** Rely on surface-step contrast (`--bg` → `--surface` → `--surface-hover`) and `1px` hairline borders. Keep shadows to a whisper (`0 8px 24px rgba(...)` only on hover lift or modal/drawer).
4. **No cluttered telemetry:** No fake listener counts, fake "live BPM" readouts, star ratings, or crowded multi-metric bars on directory cards.
5. **No dense tag soup:** Cap visible tags on each card at **2–3 muted pills** (even when `platforms.json` holds 4); show full metadata gently in expanded detail or compact list tooltips.
6. **No autoplay audio or jumpy animations:** Keep motion strictly under `220ms`, `ease-out`, and fully disabled when `prefers-reduced-motion: reduce`.
7. **No deceptive Spotify claims:** The Playlist Lab view must always carry a calm, clear **`Concept Preview`** pill stating that zero live Spotify OAuth or API calls occur.

---

## 4. Color System & Verified WCAG Contrast

Every foreground/background pairing below was mathematically checked for WCAG 2.1 contrast and passes **AA (`>= 4.5:1`)** or **AAA (`>= 7.0:1`)**.

### Primary Theme: *Sleeve Dark* (`[data-theme="dark"]`, default)
| Role | Token | Hex | Notes / Contrast |
| :--- | :--- | :--- | :--- |
| Page background | `--bg` | `#141413` | Matte warm obsidian (never harsh `#000`) |
| Card / panel surface | `--surface` | `#1c1b19` | Soft matte charcoal step |
| Card hover / active | `--surface-hover` | `#23221f` | Subtle tactile lift |
| Recessed input / chip | `--surface-sunken` | `#171614` | Quiet inset feel for search & index rows |
| Primary hairline border | `--border` | `#2e2c28` | Crisp sleeve divider |
| Hover / focus border | `--border-strong` | `#47433c` | Subtle definition on interaction |
| Primary text | `--text` | `#ece8e1` | **15.10:1** on `--bg`, **14.09:1** on `--surface` (AAA) |
| Secondary / tagline text | `--text-muted` | `#b3ada3` | **8.27:1** on `--bg`, **7.72:1** on `--surface` (AAA) |
| Tertiary / index / meta | `--text-subtle` | `#969086` | **5.82:1** on `--bg`, **5.43:1** on `--surface` (AA) |
| Primary accent (Brass) | `--accent` | `#c9a46c` | **7.91:1** on `--bg`, **7.38:1** on `--surface` (AAA) |
| Accent button ink | `--accent-ink` | `#141413` | **7.91:1** on `--accent` (AAA) |
| Accent soft tint | `--accent-soft` | `rgba(201, 164, 108, 0.12)` | Active pills, subtle highlights |
| Semantic Exact / Free | `--sage` | `#8ca997` | **6.75:1** on `--surface` (AA) |
| Semantic Caution / Check | `--amber` | `#c9a46c` | Shared with muted brass (AA/AAA) |
| Semantic Removed / Unmatched | `--rose` | `#c98880` | **6.00:1** on `--surface` (AA) |

### Toggle Theme: *Liner Light* (`[data-theme="light"]`)
| Role | Token | Hex | Notes / Contrast |
| :--- | :--- | :--- | :--- |
| Page background | `--bg` | `#f4f1ea` | Archival cotton sleeve paper |
| Card / panel surface | `--surface` | `#fbf9f5` | Warm off-white card stock |
| Card hover / active | `--surface-hover` | `#ffffff` | Crisp clean lift (**17.57:1** text) |
| Recessed input / chip | `--surface-sunken` | `#ece7dd` | Inset search & secondary bands |
| Primary hairline border | `--border` | `#dcd6ca` | Quiet graphite rule |
| Hover / focus border | `--border-strong` | `#b9b1a1` | Clear hover state |
| Primary text | `--text` | `#1a1917` | **15.57:1** on `--bg`, **16.71:1** on `--surface` (AAA) |
| Secondary / tagline text | `--text-muted` | `#4f4b44` | **7.69:1** on `--bg`, **8.24:1** on `--surface` (AAA) |
| Tertiary / index / meta | `--text-subtle` | `#625d54` | **5.79:1** on `--bg`, **6.22:1** on `--surface` (AA) |
| Primary accent (Bronze) | `--accent` | `#7a5a2b` | **5.60:1** on `--bg`, **6.01:1** on `--surface` (AA) |
| Accent button ink | `--accent-ink` | `#fbf9f5` | **6.01:1** on `--accent` (AA) |
| Accent soft tint | `--accent-soft` | `rgba(122, 90, 43, 0.10)` | Active pills, subtle highlights |
| Semantic Exact / Free | `--sage` | `#3d614e` | **6.62:1** on `--surface` (AA) |
| Semantic Caution / Check | `--amber` | `#7a5a2b` | Shared with bronze (AA) |
| Semantic Removed / Unmatched | `--rose` | `#8e453e` | **6.50:1** on `--surface` (AA) |

---

## 5. Typography Pairing

Clean humanist grotesk for effortless reading paired with a crisp technical monospace for catalog numerals, metadata tags, domain labels, and API endpoints.

- **UI & Editorial Sans:** `'Instrument Sans'` (Google Fonts, weights `400, 500, 600`)
  - Fallback stack: `'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- **Catalog & Technical Mono:** `'IBM Plex Mono'` (Google Fonts, weights `400, 500`)
  - Fallback stack: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

> **Tip:** Load with `display=swap` and a minimal subset query:
> `https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600&display=swap`

### Type Scale
| Role | Font | Size | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Hero Title | Sans | `clamp(1.75rem, 3vw, 2.25rem)` | `600` | `1.15` | `-0.025em` |
| Section Heading | Sans | `1.125rem` (18px) | `600` | `1.3` | `-0.015em` |
| Header Brand | Sans | `0.95rem` (15px) | `600` | `1` | `-0.01em` |
| Card Title | Sans | `1rem` (16px) | `600` | `1.3` | `-0.01em` |
| Hero Subtitle | Sans | `0.95rem` (15px) | `400` | `1.55` | `0` |
| Card Tagline | Sans | `0.875rem` (14px) | `400` | `1.5` | `0` |
| Nav / Filter Pills | Sans | `0.8125rem` (13px) | `500` | `1` | `0` |
| Index Numeral / Domain | Mono | `0.75rem` (12px) | `400` | `1` | `0.02em` |
| Tags / Micro Badges | Mono | `0.6875rem` (11px) | `400` | `1` | `0.03em` |
| Endpoint / Code Label | Mono | `0.75rem` (12px) | `400` | `1.45` | `0` |

Always apply `font-variant-numeric: tabular-nums;` to index numerals (`01`–`18`), result counts (`18 platforms`), step labels (`01`–`05`), and track counts.

---

## 6. Layout Blueprint

### Page Container
- Max width: **`1080px`** centered, horizontal padding `clamp(1rem, 3vw, 2rem)`.
- Vertical rhythm: generous whitespace, calm breathing room—avoid edge-to-edge card crowding.

### 6.1 Slim Minimal Header (`height: 56px`, sticky top with subtle solid/92% backdrop + `1px` bottom hairline)
```text
[ ◎ Side B  ▎▎▎ ]                    [ Directory | Playlist Lab · Concept ]   [ ◐ ]
```
- **Left:** Brand lockup — minimal concentric vinyl hairline mark (`20×20` SVG: outer ring, inner ring, brass center spindle dot) + **`Side B`** wordmark + ultra-subtle 3-bar hairline frequency accent (`opacity: 0.55`).
- **Right:**
  - Segmented pill nav: **`Directory`** (default active) and **`Playlist Lab`** (with a subtle dot or tiny `LAB` / `CONCEPT` indicator).
  - Single icon-only **Theme Toggle** (`32×32` square button, `border-radius: 8px`, subtle sun/moon SVG, `aria-label="Switch color theme"`).
- **Mobile (`< 640px`):** Keep brand left, compact `Directory / Lab` switcher and theme toggle right—all single-row, no hamburger menu needed for 2 routes.

### 6.2 Calm Hero Block (echoing BGG's instant utility, gently elevated)
Compact vertical footprint (`padding: 2.25rem 0 1.5rem`) so cards appear **above the fold** on laptop screens!
```text
Curated Music Discovery
The quiet flip side of music discovery — maps, global radio, and deeper cuts.

[ ⌕  Search platforms, genres, or moods...                         / ]
18 platforms · 6 curated picks marked · 0 accounts required to browse
```
- **Title:** Concise editorial H1 (`Curated Music Discovery` or `Side B Index`).
- **Subtitle:** 1 crisp line, muted ink (`max-width: 60ch`).
- **Inline Search Bar:** Full-width up to `540px`, `height: 44px`, `--surface-sunken` background, `1px` `--border`, subtle left magnifier SVG (echoing BGG), and faint monospace `/` keyboard-hint badge on the right (hidden on touch/mobile). Clears cleanly with `Escape` or native search `×`.
- **Subtle Stats / Count Line:** Single monospace line below search (`--text-subtle`, `12px`, `role="status"`). Updates quietly when filtering (e.g., `Showing 6 of 18 · Global Radio`).

### 6.3 Filter Bar, Tag Drawer & View Controls (BGG-inspired progressive disclosure)
Two slim, aligned rows directly above the directory:

**Row A — Primary Category Pills (single horizontal scroll strip on mobile, wrap neatly on desktop):**
`All (18)` · `Maps & Graphs` · `Global Radio` · `Time & Mood` · `Recommendations` · `Independent` · `Crate & Connections`
- Active pill: `--accent-soft` fill, `1px solid --accent`, `--accent` text (or solid `--accent` with `--accent-ink` only for `All`/selected emphasis — keep it understated!).

**Row B — Utility Controls (direct echo of BGG's `.filters` bar):**
```text
[ Filter by tag ⌄ ]  [ Clear all ]                  Sort: Curated ⌄   [ ⊞ Grid | ≡ Index ]
```
- **`Filter by tag` button:** `aria-expanded="false"`, `aria-controls="tag-drawer"`. Opens a quiet bordered panel (`--surface-sunken`, `padding: 0.75rem`, `border-radius: 10px`) listing the 12 attribute tags from `platforms.json` (`Free`, `No Account`, `Interactive`, `Visual`, `Audio Stream`, etc.) as compact mono toggle chips.
- **Active tag pills:** Appear inline beside the button when selected, plus `Clear all` (hidden until search, category, or tags are active).
- **Sort select:** Minimal borderless/hairline select (`Curated`, `A–Z`, `Featured First`, `Discovery Mode`).
- **View Toggle (`Grid` vs `Compact Index List`):** Inspired by flipping record crates vs scanning a library index ledger. Persist choice in `localStorage`.

### 6.4 Card Anatomy — Grid View
- **Grid:** `grid-template-columns: repeat(auto-fill, minmax(295px, 1fr))`, `gap: 1rem` (16px). At `1080px`, renders a crisp **3-column** layout.
- **Card surface:** `--surface`, `1px solid --border`, `border-radius: 10px`, `padding: 1.125rem` (18px), flexbox column with consistent height (`justify-content: space-between`).

```text
┌─────────────────────────────────────────────┐
│  01                              [●]  ↗     │  ← index numeral (mono) · featured dot (optional) · ext arrow
│  ┌────┐  Every Noise at Once                │  ← 34×34 monogram/favicon tile + title
│  │ EN │  quint-t.github.io                  │  ← clean domain (mono, subtle)
│  └────┘                                     │
│  Scatter-plot map of thousands of musical   │  ← 1-line/2-line max tagline
│  micro-genres.                              │
│                                             │
│  [ Free ]  [ Visual ]  [ Micro-Genres ]     │  ← max 2–3 muted mono pills
└─────────────────────────────────────────────┘
  ▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░   ← 1.5px brass stylus line grows subtly on hover
```

- **Emblem Tile (`34×34px`, `border-radius: 7px`):** Monogram fallback (2 clean letters in `IBM Plex Mono`, `--surface-sunken`, `1px solid --border`) or monochrome/muted favicon if loaded reliably. Never loud unstyled rainbow icons — apply gentle `filter: grayscale(0.35)` resting, transitioning to natural subtle tone on hover.
- **Featured Marker (User's 6 core picks):** A single quiet `5px` brass dot (`--accent`) beside the index numeral with `title="Core pick"` / accessible `sr-only` label. Do **not** slap loud "FEATURED" ribbons across cards.
- **Hover State (restraint!):**
  1. `transform: translateY(-2px)` (`180ms ease-out`).
  2. Border shifts `--border` → `--border-strong`, surface shifts `--surface` → `--surface-hover`.
  3. External arrow `↗` nudges `translate(2px, -2px)` and tints `--accent`.
  4. Bottom hairline stylus bar (`height: 1.5px`) sweeps left-to-right from `scaleX(0)` → `scaleX(1)` in `--accent` (`opacity: 0.75`).
  5. Tiny 3-bar equalizer hairline icon (if shown inside active/hovered header) subtly oscillates between `4px` and `10px` height (`animation: eq-pulse`, muted `--accent`).
- **Tag Cap:** Render at most **3** concise tags per card (`platform.tags.slice(0, 3)`).

### 6.5 Compact Index List View (Crate / Catalog Ledger)
Alternative view toggled from the controls row — directly honors the archival index spirit!
- Single bordered table-like stack (`--surface`, `1px` bottom `--border` between rows, zero outer gap).
- **Columns (desktop):**
  1. `01` — Mono index numeral (`36px`).
  2. Emblem (`24×24`) + Platform Name + inline subtle domain on hover/meta (`minmax(200px, 1.3fr)`).
  3. Tagline (`minmax(220px, 1.6fr)`, truncated cleanly with `text-overflow: ellipsis`).
  4. Category label (muted mono, `130px`).
  5. Mode / Access cue (`Free · Visual`, `110px`, hidden `< 768px`).
  6. External arrow `↗` (`24px`, right-aligned).
- Row hover: `--surface-hover`, subtle `2px` left brass needle accent bar (`box-shadow: inset 2px 0 0 var(--accent)`).

### 6.6 Optional Quick-Detail Drawer / Modal (for `description`, `bestFor`, `yearOrOrigin`)
If the builder wants cards to open external URLs directly on click while still surfacing `description` and `bestFor`, add a subtle **`i` / Notes** button on each card (or click-row info icon in Index view) that opens a calm right-side sleeve drawer (`max-width: 420px`, `--surface`, `1px` left border) showing liner notes (`description`, `bestFor`, `discoveryMode`, `accountRequired`, `yearOrOrigin`, full tag list, and primary `Open platform ↗` button). Keep card clicks fast and frictionless!

### 6.7 Empty State (echoing BGG's single calm sentence)
Centered inside a dashed `1px solid --border` box (`padding: 3rem 1.5rem`, `border-radius: 10px`):
- Short mono heading: `No matching entries`
- Calm copy: `No matches. Try removing a tag or clearing the search.`
- Quiet secondary button: `Reset filters`

### 6.8 Minimal Footer (echoing BGG's 1-line footer)
Top `1px solid --border`, `padding: 1.5rem 0 2.5rem`, flexbox row (`justify-content: space-between`, wraps cleanly on mobile):
- Left: `Side B · Curated music discovery index`
- Right: `Next idea: Playlist Lab (Concept) →` (switches to the Playlist Lab view)

---

## 7. Playlist Lab (Concept) View Blueprint

Renders smoothly as the second top-level view (`Directory | Playlist Lab`) — OR accessible via the footer teaser — inside the **exact same** `1080px` container, typography, and muted palette. Must bind cleanly to [`../data/concept-data.json`](../data/concept-data.json).

### Visual Hierarchy
1. **Top Header Strip (Honesty First):**
   - Small pill badge: **`Concept Preview`** (`--accent-soft`, `1px solid --accent`, mono uppercase `10px`–`11px`).
   - Status note beside it: `No live Spotify OAuth or API calls` (`--text-subtle`, small neutral hollow dot, never flashing green).
   - Headline (`overview.headline`) + concise summary (`overview.summary`).
2. **Horizontal 5-Step Bridge Flow (`overview.bridgeFlow`):**
   - Five clean minimal steps connected by subtle `→` hairlines: `01 Discover` → `02 Unified Crate` → `03 Open Engine` → `04 Arc Flow` → `05 Export`.
   - Wraps to vertical stepper cleanly on mobile (`< 768px`).
3. **3 Generator Modes (`modes` — interactive tab selector or 3-column card row):**
   - `01 Seed + Vibe Builder`
   - `02 Discovery Crate / Link Collector`
   - `03 Arc / Journey Sequencer`
   - Clicking a mode tab highlights its inputs, output, and `whyItWorks` note inside a quiet matte panel — **plus** for *Arc Sequencer*, render a delicate **static SVG hairline energy contour** (`Warm-up → Lift → Peak → Cool-down`, `1.5px` brass stroke, zero flashy gradient fills!).
   - Keep interactive previews **honestly simulated / static** (e.g., clickable shape selector switching the SVG hairline curve between `Steady`, `Rising`, `Late-Night Fade`, `Peak Wave`, clearly labeled *Interactive sketch*).
4. **5-Step User Pipeline (`pipelineSteps`):**
   - Clean horizontal or vertical ledger rows numbered `01`–`05` in monospace.
5. **Spotify API Realities (2024–2026) Panel (`spotifyApiRealities`):**
   - Collapsible or two-column sleeve card comparing:
     - **Blocked / Removed / Restricted endpoints** (subtle `--rose` status dot + monospace endpoint string).
     - **Working endpoints** (subtle `--sage` status dot + monospace endpoint string).
   - Three compact tier cards below (`Personal Tier`, `Business Tier`, `Partner Tier`) + PKCE rules bullet list (`127.0.0.1` loopback note).
6. **Hybrid Recommendation Engine, Export Formats & Phased Roadmap:**
   - Render remaining sections from `concept-data.json` as calm, scannable hairline cards/tables (never walls of text; use accordions or compact sub-tabs so the view stays as serene as the directory!).

---

## 8. Exact CSS Custom Properties Block

Ready for direct copy-paste into the frontend stylesheet:

```css
:root {
  /* Typography */
  --font-sans: 'Instrument Sans', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'IBM Plex Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  /* Spacing & Layout */
  --container-max: 1080px;
  --header-h: 56px;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;

  /* Radii */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-pill: 999px;

  /* Motion */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-fast: 140ms;
  --dur-base: 200ms;

  /* Z-layers */
  --z-header: 20;
  --z-drawer: 40;
}

/* Primary Default Theme: Sleeve Dark (matte warm obsidian + brass) */
:root,
[data-theme="dark"] {
  color-scheme: dark;
  --bg: #141413;
  --surface: #1c1b19;
  --surface-hover: #23221f;
  --surface-sunken: #171614;
  --header-bg: rgba(20, 20, 19, 0.92);

  --border: #2e2c28;
  --border-strong: #47433c;

  --text: #ece8e1;
  --text-muted: #b3ada3;
  --text-subtle: #969086;

  --accent: #c9a46c;
  --accent-ink: #141413;
  --accent-soft: rgba(201, 164, 108, 0.12);
  --accent-ring: rgba(201, 164, 108, 0.45);

  --sage: #8ca997;
  --sage-soft: rgba(140, 169, 151, 0.12);
  --amber: #c9a46c;
  --amber-soft: rgba(201, 164, 108, 0.12);
  --rose: #c98880;
  --rose-soft: rgba(201, 136, 128, 0.12);

  --shadow-hover: 0 8px 24px rgba(0, 0, 0, 0.28);
  --shadow-drawer: -12px 0 36px rgba(0, 0, 0, 0.45);
}

/* Secondary Toggle Theme: Liner Light (archival cotton paper + bronze) */
[data-theme="light"] {
  color-scheme: light;
  --bg: #f4f1ea;
  --surface: #fbf9f5;
  --surface-hover: #ffffff;
  --surface-sunken: #ece7dd;
  --header-bg: rgba(244, 241, 234, 0.92);

  --border: #dcd6ca;
  --border-strong: #b9b1a1;

  --text: #1a1917;
  --text-muted: #4f4b44;
  --text-subtle: #625d54;

  --accent: #7a5a2b;
  --accent-ink: #fbf9f5;
  --accent-soft: rgba(122, 90, 43, 0.10);
  --accent-ring: rgba(122, 90, 43, 0.40);

  --sage: #3d614e;
  --sage-soft: rgba(61, 97, 78, 0.10);
  --amber: #7a5a2b;
  --amber-soft: rgba(122, 90, 43, 0.10);
  --rose: #8e453e;
  --rose-soft: rgba(142, 69, 62, 0.10);

  --shadow-hover: 0 8px 24px rgba(26, 25, 23, 0.08);
  --shadow-drawer: -12px 0 36px rgba(26, 25, 23, 0.12);
}

/* Subtle Equalizer Hairline Keyframes (pause when idle / reduced motion) */
@keyframes eq-pulse {
  0%, 100% { transform: scaleY(0.35); }
  50% { transform: scaleY(1); }
}

/* Visible Keyboard Focus Ring */
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

/* Reduced Motion Guard */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### Subtle Hover Stylus / Equalizer Pattern (CSS Sketch)
```css
.platform-card {
  position: relative;
  overflow: hidden;
  transition: transform var(--dur-base) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out),
              background-color var(--dur-fast) var(--ease-out),
              box-shadow var(--dur-base) var(--ease-out);
}
.platform-card::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 1.5px;
  background: var(--accent);
  opacity: 0.72;
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 240ms var(--ease-out);
}
.platform-card:hover,
.platform-card:focus-within {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  background: var(--surface-hover);
  box-shadow: var(--shadow-hover);
}
.platform-card:hover::after,
.platform-card:focus-within::after {
  transform: scaleX(1);
}
```

---

## 9. Responsive Breakpoints

| Breakpoint | Width | Layout Adjustments |
| :--- | :--- | :--- |
| **Desktop** | `>= 960px` | 3-column card grid; full single-row filter bar; horizontal 5-step bridge flow in Playlist Lab; all columns visible in Compact Index List. |
| **Tablet** | `640px – 959px` | 2-column card grid; filter controls wrap gracefully into two aligned lines; Index List hides `Mode/Access` column to preserve tagline width. |
| **Mobile** | `< 640px` | 1-column card stack; slim header keeps brand + compact 2-item nav + theme button; category pills horizontally scroll (`scrollbar-width: none`, fade hint or clean padding); search `/` shortcut badge hidden; Index List shows numeral, title, category pill, and `↗` arrow. |

---

## 10. Accessibility Checklist

- **Skip link:** First focusable element (`Skip to directory`), visually hidden until `:focus`.
- **Keyboard shortcuts:**
  - `/` focuses the search input (ignored when already typing in an input/textarea).
  - `Escape` clears focused search OR closes the tag drawer / detail drawer.
- **ARIA & Screen Readers (extending BGG's pattern):**
  - Search input has explicit `aria-label="Search music platforms, genres, or tags"`.
  - Tag toggle button sets `aria-expanded` and `aria-controls="tag-drawer"`.
  - Result count line uses `role="status"` and `aria-live="polite"`.
  - Category pills use `aria-pressed="true|false"` (or `role="tablist"` if behaving as exclusive tabs).
  - Directory / Playlist Lab nav uses `aria-current="page"`.
  - Decorative SVGs (vinyl hairline mark, search icon, equalizer bars, arrows) carry `aria-hidden="true"`.
  - Theme toggle updates `aria-label` dynamically (`Switch to light theme` / `Switch to dark theme`).
- **Focus management:** Visible `2px` `--accent` outline via `:focus-visible`; when opening the detail drawer, move focus inside and return it to the trigger on `Escape`/close.
- **Contrast & zoom:** All text pairings pass WCAG AA (`5.43:1`–`17.57:1`). Layout remains readable and unclipped at **200% browser zoom**.
- **Color independence:** Never convey status by color alone (always pair `--sage`/`--amber`/`--rose` dots with explicit text labels like `Exact`, `Check`, `Unmatched`, `Blocked`, `Working`).
- **Reduced motion:** All hover lifts, stylus sweeps, and equalizer hairline pulses collapse immediately under `@media (prefers-reduced-motion: reduce)`.
- **Theme persistence:** Respect `prefers-color-scheme` on first load if no user preference is saved in `localStorage` (falling back to `dark` as Side B's default signature mood).

---

## 11. Data-to-UI Mapping Reference

| Data File | Field | UI Slot |
| :--- | :--- | :--- |
| `data/platforms.json` | `brandRecommendations[0]` | Header wordmark (`Side B`) & hero subtitle (`The quiet flip side of music discovery.`) |
| `data/platforms.json` | `categories[].name` | Row A category filter pills + Index List category column |
| `data/platforms.json` | `tags[]` | Collapsible `#tag-drawer` toggle chips (echoing BGG) |
| `data/platforms.json` | `platforms[].name` / `domain` | Card title + subtle monospace domain |
| `data/platforms.json` | `platforms[].tagline` | 1–2 line calm card description & Index List tagline |
| `data/platforms.json` | `platforms[].tags` | Show first 2–3 muted mono pills on card; full list in detail drawer |
| `data/platforms.json` | `platforms[].featuredByUser` | Subtle `5px` brass indicator dot beside index numeral (6 user picks) |
| `data/platforms.json` | `platforms[].description`, `bestFor`, `discoveryMode`, `accountRequired`, `price`, `yearOrOrigin` | Quick-Detail liner-notes drawer (keeps cards crisp and minimal) |
| `data/concept-data.json` | `meta.badge`, `meta.disclaimer` | Persistent `Concept Preview` pill + calm honesty note |
| `data/concept-data.json` | `overview.bridgeFlow` | 5-step horizontal hairline flow (`Discover → Export`) |
| `data/concept-data.json` | `modes[]` | 3 interactive mode tabs + static SVG hairline energy curve for Arc Sequencer |
| `data/concept-data.json` | `pipelineSteps[]` | Numbered `01`–`05` workflow ledger |
| `data/concept-data.json` | `spotifyApiRealities` | Blocked vs. Working endpoints table + 3 tier summary cards + PKCE notes |
| `data/concept-data.json` | Remaining sections | Accordion / sub-tabbed blueprint cards (open metadata layers, exports, roadmap) |
