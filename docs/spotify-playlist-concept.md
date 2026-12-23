# Spotify-Compatible Playlist & Generator Concept ("Playlist Lab")

> **Status:** Concept & Architecture Blueprint only — **no live Spotify OAuth or API integration yet.**
> **API facts last verified:** December 2026 against Spotify for Developers changelog, community documentation, and open metadata API docs.

---

## 1. Core Insight

Most playlist generators fail because they try to copy Spotify's own black-box radio. Meanwhile, the best music discovery already happens *outside* Spotify — on genre scatterplots (**Every Noise at Once**), spatial radio (**Radio Garden**), time-travel maps (**Radiooooo**), taste-neighbor graphs (**Gnoosic**), visual genre genealogies (**musicmap.info**), underground feeds (**SoundCloud**), and editorial archives (**NTS Radio**, **Bandcamp**, **KEXP**, **Discogs**).

The gap isn't discovery — it's **capture and sequencing**.

**Playlist Lab** turns this discovery hub into a **bridge**:

```text
Discovery Platforms (Every Noise, Radiooooo, Gnoosic, Musicmap, SoundCloud, Radio Garden)
        │
        ▼
Unified Discovery Crate (one calm queue; paste text, URLs, or add seeds)
        │
        ▼
Hybrid Open Metadata Engine (MusicBrainz + Last.fm + ListenBrainz + Discogs + optional audio proxy)
        │
        ▼
Intentional Arc Sequencer (Warm-up → Lift → Peak → Cool-down, anti-whiplash rules)
        │
        ▼
Spotify-Compatible Output (Zero-API export first; optional OAuth 2.0 PKCE sync later)
```

---

## 2. Verified Spotify Web API Realities (2024–2026)

Any Spotify-compatible tool built in 2026 must be designed around what **actually works today** — not outdated 2022 blog tutorials.

### 2.1 Developer Tier Overhaul (Personal / Business / Partner)

Spotify replaced its old Development Mode / Extended Quota terminology with a three-tier structure:

| Tier | Who It's For | Key Limits & Rules |
| :--- | :--- | :--- |
| **Personal** *(formerly Development Mode)* | Hobbyists, personal tools, prototypes | Owner **must have active Spotify Premium** (Family/Duo count; test users do not). Capped at **owner + 5 allowlisted users**. Up to **25 Client IDs** per developer account (quota pooled at account level). `/v1/search` capped at **10 results per type**. |
| **Business** *(formerly Extended Quota)* | Registered companies shipping public apps | Old 250,000 MAU prerequisite **removed**, but requires a **registered business entity**, mandatory **KYB verification**, and compliance/security review (anti-scraping & AI-training rules). |
| **Partner** | Strategic, high-scale integrations | Invite-only direct collaboration with Spotify. |

### 2.2 Deprecated / Restricted Endpoints (Do NOT Depend On These)

Since **November 27, 2024** (and reinforced in the **February 2026** update), new / Personal-tier apps receive `403 Forbidden` or stripped payloads on:

- `GET /v1/recommendations` — seed-based recommendations blocked.
- `GET /v1/audio-features` & `GET /v1/audio-analysis` — tempo, key, energy, valence, danceability blocked.
- `GET /v1/artists/{id}/related-artists` — similar-artist graph blocked.
- Featured Playlists, Category Playlists, algorithmic/editorial playlists — blocked.
- 30-second track `preview_url` fields — stripped from catalog responses.
- Several auxiliary/bulk routes and fields (`GET /markets`, artist follower counts, popularity scores, bulk catalog lookups, artist top tracks, new releases) — restricted or removed in Personal tier.

### 2.3 Updated & Working Playlist Endpoints (Feb 2026+)

Playlist creation and editing **still work**, provided you use the renamed endpoints:

| Action | Status / Endpoint | Notes |
| :--- | :--- | :--- |
| Create playlist | **`POST /me/playlists`** | `POST /users/{user_id}/playlists` was **removed**. |
| Read playlist items | **`GET /playlists/{playlist_id}/items`** | Renamed from `/tracks`. |
| Add items | **`POST /playlists/{playlist_id}/items`** | Renamed from `/tracks`. Hard limit: **100 URIs per request** in JSON body (`{ "uris": [...] }`). |
| Reorder / replace items | **`PUT /playlists/{playlist_id}/items`** | Renamed from `/tracks`. |
| Remove items | **`DELETE /playlists/{playlist_id}/items`** | Renamed from `/tracks`. |
| Track/artist search | `GET /v1/search` | Works for resolution, but **capped at max 10 results per type per request** in Personal tier. |

### 2.4 OAuth 2.0 PKCE Redirect URI Rules

- **`localhost` is rejected** (`INVALID_CLIENT: Invalid redirect URI`).
- Local HTTP development **must** use an explicit loopback IP with a port: `http://127.0.0.1:5173/callback` (or `[::1]`).
- Non-loopback production redirect URIs **must** use `https://`.
- Minimal required scopes: `playlist-modify-public`, `playlist-modify-private`, `user-read-private` (only ask for what playlist creation needs).

> **Design Takeaway:** Because Personal tier caps users at 5 allowlisted accounts and removes Spotify's native recommendation/audio endpoints, **Playlist Lab must NEVER make Spotify's API a hard dependency** for discovery, generation, or export.

---

## 3. Viable Legal / Open Metadata Alternatives

| Source | Role in Playlist Lab | Auth & Rate Limit | Honest Notes & Trade-Offs |
| :--- | :--- | :--- | :--- |
| **MusicBrainz API** | Canonical spine: artist/recording MBIDs, **ISRCs**, release years, durations, tags | No key; mandatory descriptive `User-Agent`; **1 req/s** (`503` if exceeded) | Gold standard for resolving ambiguity and deduplicating live/remaster editions. Slower for live typing — cache aggressively. |
| **Last.fm API** | Similarity graph: `track.getSimilar`, `artist.getSimilar`, community tags | API key; **~5 req/s** (error `29` on throttle) | Best free substitute for `/related-artists` and collaborative track similarity. Weaker on brand-new micro-releases. |
| **ListenBrainz API + LB Radio** | Open-source listening/CF recommendations (`GET /1/lb-radio/artist/{seed_mbid}`, tags, Troi playlists) | Token for personal/write; **~1 req/s** (`X-RateLimit-*` headers) | Non-profit (MetaBrainz), CC0 open datasets, Last.fm-compatible proxy layer. Great for deep-cut discovery. |
| **Discogs API** | Physical crate metadata: styles, labels, pressing years, countries, credits | Token for **60 req/min** (25 unauth), custom `User-Agent` | Ideal for era/region filtering (e.g., 1970s Nigerian funk, 1990s Tokyo dub). |
| **ReccoBeats API** *(optional plugin)* | Audio features (`acousticness`, `danceability`, `energy`, `loudness`) + `/track/recommendation` with `seeds` & `avoid` | No mandatory key; dynamic throttling (`429` + `Retry-After`) | Accepts Spotify IDs natively. **Caveat:** independent third-party service — always treat as an optional enrichment layer with graceful fallback if unavailable or rate-limited. |
| **Every Noise at Once Archives** | Read-only micro-genre adjacency clusters | Static snapshot (GitHub mirrors) | Original live site froze after late-2023 Spotify layoffs; static JSON/CSV maps remain superb for genre-neighbor jumps. |
| **Editorial / Human Sources** | Radiooooo, NTS Radio, KEXP, Bandcamp, SoundCloud, Radio Garden | Manual paste / URL / tracklist import | Brings human taste and underground tracks algorithms never surface. |
| **User CSV / Exportify** | Seed playlists & existing library taste profile | Zero API calls (client-side file parse) | Instant privacy-friendly onboarding; no Spotify login required. |

---

## 4. Three Generator Modes That Actually Work Well

Instead of one bloated form with 30 sliders, Playlist Lab offers **three focused, high-craft modes** sharing the same unified crate:

### Mode 1: Seed + Vibe Builder
*For turning a spark into a cohesive 25–60 minute set.*

- **Inputs:**
  - 1–5 seed artists or tracks (typed, pasted, or dragged from the crate).
  - Compact vibe facets: **Era** (e.g., `70s`, `90s`, `2020s`, `Any`), **Region/Scene** (e.g., `Japan`, `West Africa`, `UK Bass`), and **Energy Shape** (`Steady`, `Rising`, `Late-Night Fade`, `Peak Wave`).
  - **Discovery Dial** (0–100): `Familiar` (core Last.fm neighbors & well-scrobbled cuts) → `Balanced` → `Deep Cuts` (long-tail ListenBrainz/Discogs/genre-cluster picks, popularity penalty applied).
- **Why it works:** Combines multi-source similarity with explicit era/region filters and a visible "why this track was picked" cue (e.g., *"Similar to seed via Last.fm + 1978 Tokyo tag"*).

### Mode 2: Discovery Crate / Link Collector
*The killer feature built specifically for this directory.*

- **Inputs:** Paste anything — raw track lists (`Artist - Title`), Spotify/SoundCloud/Bandcamp/YouTube/Last.fm URLs, radio tracklists copied from **NTS** or **Radiooooo**, or an **Exportify/CSV** file.
- **Behavior:**
  1. Auto-parses lines, strips timestamps/track numbers/junk (`[Official Video]`, `(128kbps)`, track indexes).
  2. Deduplicates near-identical entries.
  3. Cross-resolves each track to canonical metadata (MusicBrainz ISRC + artist/title/duration) and, when available, a Spotify URI.
  4. Surfaces **missing / platform-exclusive tracks** (e.g., SoundCloud bootlegs or Bandcamp exclusives) honestly instead of silently dropping them, keeping their original source link intact.
- **Why it works:** Eliminates the 15-tab copy-paste nightmare when exploring the sites in our directory.

### Mode 3: Arc / Journey Sequencer
*For turning a good pile of tracks into a great listening sequence.*

- **Inputs:** Any existing crate, draft playlist, or pasted tracklist.
- **Behavior:** Assigns each track to an arc zone — **Warm-up (0–20%) → Lift (20–50%) → Peak (50–80%) → Cool-down (80–100%)** — using real audio features when available (optional ReccoBeats/user data) or heuristic proxies (genre tag intensity, release-era density, title/version cues like `ambient`, `dub`, `remix`, `acoustic`).
- **Sequencing Rules (anti-whiplash):**
  - Never place the same primary artist within `N` tracks (default `N = 3`).
  - Smooth step changes in energy/tempo between neighbors unless user enables "Contrast Cuts".
  - Option to lock specific opener/closer tracks while re-sequencing the middle.
  - Visualized as a minimal hairline SVG energy contour — no noisy gauges.

---

## 5. Technical Architecture (Realistic & Resilient)

### 5.1 Hybrid 5-Layer Recommendation & Scoring Pipeline

When Spotify's `/v1/recommendations` is unavailable, a transparent client/edge-friendly pipeline replaces it with better curation control:

1. **Seed Normalization (MusicBrainz spine)**
   Resolve seed artists/tracks into canonical MBIDs, normalized names, ISRCs, release years, and base tags.
2. **Parallel Candidate Gathering (Recall)**
   Pull candidates from 3–4 complementary sources and union them:
   - *Last.fm* (`track.getSimilar`, `artist.getSimilar` → top tracks) for crowd-validated taste neighbors.
   - *ListenBrainz LB Radio* (artist/tag seeds) for open collaborative filtering and long-tail diversity.
   - *Every Noise Static Cluster Map* for adjacent micro-genre hopping (no live API needed).
   - *Discogs* (optional when era/country/label constraint is set) for authentic crate-digging cuts.
3. **Optional Audio Feature Enrichment**
   Enrich surviving candidates via *ReccoBeats* (if enabled by the user/instance) or cached open features to attach `energy`, `danceability`, `acousticness`, and `tempo`. If unavailable, fall back gracefully to **tag-derived mood/energy priors** (documented so the app never breaks).
4. **Transparent Hybrid Scoring**
   Score each candidate `c` against seeds `S` and user dials:
   ```text
   Score(c) = 0.30 * similarityOverlap(c, S)     // cross-source agreement (Last.fm + LB)
            + 0.20 * genreClusterProximity(c, S) // Every Noise / MusicBrainz tag cosine
            + 0.15 * constraintMatch(c, era, region)
            + 0.15 * audioOrProxyFit(c, targetEnergy)
            + 0.10 * discoveryNovelty(c, dial)   // boosts deep cuts when dial > 50
            + 0.10 * diversityBonus(c, chosen)   // penalizes repeat artists/albums
   ```
   Hard filters drop exact duplicates, karaoke/tribute/sped-up clones, and user-blocked artists.
5. **Arc Placement & Explainability**
   Order final tracks through the Mode 3 Arc Sequencer and attach a compact `reason` tag to every track so the user understands *why* it earned a spot.

### 5.2 Resolution & Confidence Matching

Wrong covers, live recordings, karaoke versions, and mismatched remixes ruin auto-generated playlists. Every candidate resolved to Spotify uses a deterministic confidence score (`0–100`):

| Signal | Weight | Detail |
| :--- | :---: | :--- |
| **ISRC exact match** | Instant `98–100` | Gold standard via MusicBrainz ↔ catalog metadata (when available). |
| **Normalized Title + Artist similarity** | `50` | Lowercase, strip diacritics, strip `(Remastered 20xx)`, `feat.`, punctuation. Token-set / Jaro-Winkler match. |
| **Duration delta** | `25` | Within `±3s` = full points; `±10s` = partial; `>25s` = likely radio edit / live / extended mismatch. |
| **Album / Year alignment** | `15` | Rewards original release match over random compilation albums. |
| **Anti-junk penalty** | `-40` | Flags `karaoke`, `tribute`, `cover`, `8-bit`, `lullaby`, `slowed`, `sped up`, `live` unless explicitly requested in the input. |

**UI Confidence Badges:**
- `Exact` (`≥ 92`, muted sage dot) — ready to export.
- `Check` (`70–91`, muted amber dot) — subtle one-click **Swap** button shows top 3 alternate candidates.
- `Unmatched` (`< 70`, muted slate dash) — kept in draft with original source link (SoundCloud/Bandcamp/search link) so nothing disappears.

### 5.3 Client-Side OAuth 2.0 PKCE (Phase 2 — Optional Module)

- Pure browser-side **Authorization Code + PKCE** flow (no client secret exposed).
- Redirect URI configured with `http://127.0.0.1:<port>/callback` locally and `https://...` in production.
- Minimal scopes only: `playlist-modify-public playlist-modify-private user-read-private`.
- Tokens kept in `sessionStorage` (never hardcoded or sent to a third-party DB); silent refresh before 1-hour expiry, graceful re-auth prompt on `401`.
- Chunked playlist writes: `POST /me/playlists` → batch `POST /playlists/{id}/items` in chunks of **≤ 100 URIs** with `429 Retry-After` backoff.

### 5.4 Zero-Friction Fallback Export Path (Works With ZERO Spotify Approval)

Because Personal tier caps users at 5 allowlisted accounts, **every user can always export cleanly**:

1. **Spotify URI Batch List** (`spotify:track:...`, one per line) — copy and paste directly into any playlist in the Spotify desktop app.
2. **Soundiiz / TuneMyMusic CSV** — UTF-8, comma-delimited, quoted cells, standard headers: `title,artist,album,isrc,duration,url`.
3. **Exportify-Style CSV** — `Track URI,Track Name,Artist Name(s),Album Name,Track Duration (ms),ISRC,Source Platform,Confidence`.
4. **M3U / Extended M3U** — for local players (mpv, foobar2000, Navidrome, Jellyfin).
5. **Draft JSON** — full lossless backup including arc positions, discovery notes, and unmatched non-Spotify links.
6. **Direct "Open in Spotify" Links** — `https://open.spotify.com/track/{id}` when resolved, or `https://open.spotify.com/search/{artist}%20{title}` when unmatched.

---

## 6. Minimal Data Model (Draft Playlist & Track Entry)

```json
{
  "id": "pl_2026_midnight_dub",
  "title": "Midnight Transit — Dub & Balearic",
  "description": "Built from Radiooooo 1984 + Gnoosic seeds.",
  "mode": "seed-vibe",
  "createdAt": "2026-12-22T23:50:00Z",
  "arcProfile": "late-night-fade",
  "discoveryDial": 72,
  "seeds": [
    { "type": "artist", "name": "Khruangbin", "mbid": null },
    { "type": "track", "name": "Floating Points - Silhouettes", "mbid": null }
  ],
  "tracks": [
    {
      "id": "trk_01",
      "position": 1,
      "arcZone": "warm-up",
      "title": "Example Track",
      "artist": "Example Artist",
      "album": "Example LP",
      "year": 1984,
      "durationMs": 274000,
      "isrc": "GBXXX8400001",
      "mbid": null,
      "sourcePlatform": "radiooooo",
      "sourceUrl": "https://app.radiooooo.com/",
      "reason": "1980s warm-up tag + Last.fm neighbor",
      "spotify": {
        "uri": "spotify:track:0000000000000000000000",
        "url": "https://open.spotify.com/track/0000000000000000000000",
        "matchConfidence": 96,
        "matchStatus": "exact",
        "matchedBy": "isrc"
      },
      "audioProxy": {
        "source": "tag-prior",
        "energy": 0.34,
        "tempo": 92
      }
    }
  ]
}
```

---

## 7. Minimal UX Flow (5 Crisp Steps)

1. **Pick a Starting Mode** — Choose *Seed + Vibe*, *Discovery Crate*, or *Arc Sequencer* via a quiet segmented tab bar.
2. **Feed the Crate** — Add 1–5 seeds or paste links/tracklists from Radiooooo, NTS, Every Noise, Gnoosic, Musicmap, or SoundCloud (or drop a CSV).
3. **Tune Two Quiet Controls** — Adjust the *Discovery Dial* (`Familiar` ↔ `Deep Cuts`) and pick an *Arc Shape* (`Steady`, `Rising`, `Late-Night Fade`, `Peak Wave`).
4. **Curate & Verify** — Review the minimal hairline energy contour and compact track list; check confidence dots (`Exact` / `Check` / `Unmatched`), click `Swap` on any uncertain match, lock opener/closer, or drag to nudge order.
5. **Export Anywhere** — One click to **Copy Spotify URIs**, **Download CSV (Soundiiz/TuneMyMusic/Exportify)**, **Export M3U/JSON**, or *(optional Phase 2)* **Save via Spotify PKCE**.

**Restraint principle:** No floating wizard popups, no fake telemetry charts, no neon album-art walls, no login wall before trying the tool. Everything lives cleanly in `localStorage` until the user exports.

---

## 8. Phased Roadmap

| Phase | Scope | Spotify API Needed? | User Value |
| :--- | :--- | :---: | :--- |
| **Phase 1 — Zero-Backend Crate & Export** | Discovery Crate parser (text, URLs, CSV), localStorage persistence, manual/heuristic Arc Sequencer, CSV (Soundiiz/TuneMyMusic/Exportify) + M3U + JSON + Open-in-Spotify export. | **No** | Works for **100% of users immediately**, static hosting, zero maintenance risk. |
| **Phase 2 — Open Metadata Engine + Optional PKCE** | Last.fm + MusicBrainz + ListenBrainz LB Radio candidate pipeline, static Every Noise cluster map, confidence matcher with Swap, optional ReccoBeats enrichment, optional client-side Spotify PKCE (`POST /me/playlists` + `/items` batching) for personal/owner allowlist. | **Optional** (Personal tier: owner + 5 users) | Real multi-source generation + 1-click sync for allowlisted users. |
| **Phase 3 — Cross-Platform Imports & Arc Tuning** | Rich URL parsers for Bandcamp/SoundCloud/NTS/Radiooooo tracklists, Discogs era/label filter, deeper anti-whiplash sequencing & key/BPM hints where available, duplicate/version collapsing. | Optional | Best-in-class bridge between niche discovery sites and cohesive playlists. |
| **Phase 4 — Public Sync / Shared Crates** | Shareable read-only crate URLs (URL-hash or lightweight KV store), collaborative crates, and — *only if justified as a registered entity* — Spotify **Business Tier** KYB verification to unlock public OAuth for all users. | Optional Business Tier | Scales publicly without ever locking non-Spotify users out. |

---

## 9. Honest Risks & Mitigations

| Risk | Reality / Impact | Concrete Mitigation |
| :--- | :--- | :--- |
| **Spotify Personal Tier 5-user cap & Premium requirement** | Public visitors cannot all log in directly unless the project is a KYB-verified registered business on Business Tier. | Ship **Zero-API export** (Soundiiz/TuneMyMusic CSV, URI batch, Open-in-Spotify links) as a first-class path for everyone. |
| **Missing indie / SoundCloud / Bandcamp-only tracks** | Bootlegs, DJ edits, and self-released tracks frequently don't exist on Spotify. | Never silently drop tracks. Mark as `Unmatched`, preserve the original `sourceUrl`, and include them in JSON/M3U/notes exports. |
| **Wrong versions (covers, karaoke, live, sped-up)** | Fuzzy search alone pulls lookalikes — especially when `/v1/search` is capped at 10 results/type. | Use MusicBrainz ISRC first, duration delta check, anti-junk keyword penalties, confidence badges, and a 1-click **Swap** picker. |
| **Third-party API fragility / rate limits** | MusicBrainz enforces `1 req/s`; ReccoBeats is unofficial and dynamically throttled; Last.fm keys can be rate-limited. | Queue + local caching (IndexedDB/memory), exponential backoff honoring `Retry-After`, graceful fallback to tag priors & static Every Noise maps. |
| **OAuth token expiry & CORS/redirect pitfalls** | `localhost` redirects fail; access tokens expire after 1 hour; browser-only flows cannot hide secrets. | Use PKCE with `127.0.0.1` locally and HTTPS in prod, store tokens in `sessionStorage`, handle `401` re-auth cleanly, and keep OAuth strictly optional. |
| **Every Noise snapshot staleness** | Original site stopped updating after late 2023. | Treat static genre maps strictly as *adjacency priors* paired with live MusicBrainz/Last.fm/ListenBrainz data for newer releases. |
