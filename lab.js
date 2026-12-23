/* Side B — Finished Client-Side Playlist Lab Workbench
 * Zero backend, zero hardcoded secrets, zero fake Spotify URIs.
 * Features: persistent draft crate (Undo/Edit/Starter/Clear), Seed+Vibe generator + MusicBrainz search,
 * Crate Collector (text/URL/CSV/TXT/JSON parser with inline editing), Arc Sequencer + live LCD oscilloscope SVG,
 * real Copy/Download exports (Soundiiz CSV, Exportify CSV, M3U8, TXT, JSON, Spotify URIs/links),
 * and optional BYO Client ID Spotify OAuth 2.0 PKCE sync (POST /me/playlists + /playlists/{id}/items).
 */
(function () {
  'use strict';

  var STORAGE_CRATE = 'sideb_lab_crate_v1';
  var STORAGE_SPOTIFY_CID = 'sideb_spotify_cid_v1';
  var SESSION_PKCE_VERIFIER = 'sideb_pkce_verifier';
  var SESSION_PKCE_STATE = 'sideb_pkce_state';
  var SESSION_SPOTIFY_TOKEN = 'sideb_spotify_token';

  var GENRES = ['Ambient', 'Global', 'Jazz', 'Post-Punk', 'Dub', 'City Pop', 'Electronic', 'Soul', 'Indie'];
  var LENGTHS = [8, 12, 16, 24];
  var ARC_LABELS = { steady: 'STEADY', rising: 'RISING', fade: 'FADE', wave: 'WAVE' };

  var state = {
    host: null,
    concept: null,
    mode: 'seed-vibe',
    title: 'SIDE B MIX 01',
    crate: [],
    undoStack: [],
    clearConfirm: false,
    // Mode 01: Seed + Vibe
    selectedGenres: new Set(['Ambient', 'Global', 'Jazz']),
    depth: 55,
    targetLen: 8,
    genBehavior: 'replace',
    mbQuery: '',
    mbStatus: '',
    mbResults: [],
    mbBusy: false,
    // Mode 02: Crate Collector
    collectorText: '',
    parsedRows: [],
    collectorNote: '',
    // Mode 03: Arc Sequencer
    arcPreset: 'wave',
    hoverTrackId: null,
    // Export
    exportStatus: '',
    // Spotify BYO PKCE
    spClientId: '',
    spToken: null,
    spUser: null,
    spStatus: '',
    spBusy: false,
    spPlaylistUrl: '',
    spOpen: false,
    refOpen: false,
    uidSeq: 1
  };

  /* ---------- Safe Storage & Helpers ---------- */

  function readLS(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeLS(key, val) {
    try { localStorage.setItem(key, val); } catch (e) { /* private mode safe */ }
  }
  function removeLS(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }
  function readSS(key) {
    try { return sessionStorage.getItem(key); } catch (e) { return null; }
  }
  function writeSS(key, val) {
    try { sessionStorage.setItem(key, val); } catch (e) { /* ignore */ }
  }
  function removeSS(key) {
    try { sessionStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function nextId() {
    state.uidSeq += 1;
    return 't_' + Date.now().toString(36) + '_' + state.uidSeq;
  }

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function normKey(artist, title) {
    return (String(artist || '') + '|' + String(title || '')).toLowerCase().replace(/[^a-z0-9|]+/g, ' ').trim();
  }

  function spotifySearchUrl(track) {
    if (track.spotifyUri && /^spotify:track:[A-Za-z0-9]+$/.test(track.spotifyUri)) {
      return 'https://open.spotify.com/track/' + track.spotifyUri.split(':')[2];
    }
    var q = [track.artist, track.title].filter(Boolean).join(' ').trim();
    return 'https://open.spotify.com/search/' + encodeURIComponent(q);
  }

  function trackDurationSec(t) {
    return typeof t.durationSec === 'number' && t.durationSec > 0 ? t.durationSec : 240;
  }

  function formatMins(tracks) {
    var total = tracks.reduce(function (sum, t) { return sum + trackDurationSec(t); }, 0);
    return Math.max(1, Math.round(total / 60));
  }

  function getCatalog() {
    return Array.isArray(window.SIDE_B_TRACKS) ? window.SIDE_B_TRACKS : [];
  }

  function makeTrack(raw) {
    return {
      id: raw.id || nextId(),
      artist: String(raw.artist || 'Unknown Artist').trim(),
      title: String(raw.title || 'Untitled').trim(),
      year: raw.year ? String(raw.year) : '',
      genre: raw.genre ? String(raw.genre) : '',
      region: raw.region ? String(raw.region) : '',
      energy: clamp(Math.round(Number(raw.energy) || 3), 1, 5),
      depth: clamp(Math.round(Number(raw.depth) || 3), 1, 5),
      durationSec: typeof raw.durationSec === 'number' && raw.durationSec > 0 ? Math.round(raw.durationSec) : 240,
      source: raw.source || 'CAT',
      sourceUrl: raw.sourceUrl || '',
      spotifyUri: raw.spotifyUri || '',
      pin: raw.pin === 'first' || raw.pin === 'last' ? raw.pin : null
    };
  }

  function saveCrate() {
    writeLS(STORAGE_CRATE, JSON.stringify({
      title: state.title,
      crate: state.crate,
      arcPreset: state.arcPreset
    }));
  }

  function pushUndo() {
    var snap = JSON.stringify({ title: state.title, crate: state.crate });
    var top = state.undoStack[state.undoStack.length - 1];
    if (top !== snap) {
      state.undoStack.push(snap);
      if (state.undoStack.length > 15) state.undoStack.shift();
    }
  }

  function doUndo() {
    if (state.undoStack.length === 0) return;
    try {
      var prev = JSON.parse(state.undoStack.pop());
      state.title = prev.title || state.title;
      state.crate = (prev.crate || []).map(makeTrack);
      state.clearConfirm = false;
      saveCrate();
      render();
    } catch (e) { /* ignore */ }
  }

  function loadStarterCrate() {
    var cat = getCatalog();
    if (cat.length === 0) return;
    var starterPicks = [
      'Hiroshi Yoshimura', 'Mulatu Astatke', 'Khruangbin', 'Boards of Canada',
      'Mariya Takeuchi', 'Talking Heads', 'Cymande', 'Fishmans'
    ];
    var picked = [];
    starterPicks.forEach(function (name) {
      var found = cat.find(function (t) { return t.artist === name; });
      if (found) picked.push(makeTrack(Object.assign({}, found, { source: 'CAT' })));
    });
    if (picked.length === 0) picked = cat.slice(0, 8).map(function (t) { return makeTrack(t); });
    return picked;
  }

  function hydrateState() {
    state.spClientId = readLS(STORAGE_SPOTIFY_CID) || '';
    state.spToken = readSS(SESSION_SPOTIFY_TOKEN) || null;

    var raw = readLS(STORAGE_CRATE);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.crate)) {
          state.title = typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : 'SIDE B MIX 01';
          state.crate = parsed.crate.map(makeTrack);
          if (parsed.arcPreset && ARC_LABELS[parsed.arcPreset]) state.arcPreset = parsed.arcPreset;
          return;
        }
      } catch (e) { /* fall through to starter */ }
    }
    state.crate = loadStarterCrate() || [];
    saveCrate();
  }

  /* ---------- Mode 01: Seed + Vibe Generator ---------- */

  function generateSet() {
    var cat = getCatalog();
    if (cat.length === 0) return;

    var targetDepth = 1 + (state.depth / 100) * 4; // 1..5
    var existingKeys = new Set(state.genBehavior === 'append' ? state.crate.map(function (t) { return normKey(t.artist, t.title); }) : []);
    var scored = cat
      .filter(function (t) { return !existingKeys.has(normKey(t.artist, t.title)); })
      .map(function (t) {
        var genreBonus = state.selectedGenres.size === 0 || state.selectedGenres.has(t.genre) ? 4.5 : 0.4;
        var depthScore = 3.2 - Math.abs((t.depth || 3) - targetDepth);
        var jitter = Math.random() * 2.1;
        return { raw: t, score: genreBonus + depthScore + jitter };
      })
      .sort(function (a, b) { return b.score - a.score; });

    var chosen = [];
    var usedArtists = {};
    var i;
    // First pass: prefer unique artists
    for (i = 0; i < scored.length && chosen.length < state.targetLen; i++) {
      var a = scored[i].raw.artist.toLowerCase();
      if (usedArtists[a]) continue;
      usedArtists[a] = true;
      chosen.push(makeTrack(Object.assign({}, scored[i].raw, { source: 'CAT' })));
    }
    // Second pass if more tracks requested than unique artists
    for (i = 0; i < scored.length && chosen.length < state.targetLen; i++) {
      var cand = scored[i].raw;
      if (chosen.some(function (c) { return c.artist === cand.artist && c.title === cand.title; })) continue;
      chosen.push(makeTrack(Object.assign({}, cand, { source: 'CAT' })));
    }

    pushUndo();
    if (state.genBehavior === 'append') {
      state.crate = state.crate.concat(chosen);
    } else {
      state.crate = chosen;
    }
    state.clearConfirm = false;
    saveCrate();
    render();
  }

  function runMusicBrainzSearch(query) {
    var q = String(query || '').trim();
    if (!q) {
      state.mbStatus = 'ENTER ARTIST OR TITLE';
      state.mbResults = [];
      render();
      return;
    }
    state.mbBusy = true;
    state.mbStatus = 'SEARCHING MUSICBRAINZ...';
    state.mbResults = [];
    render();

    var url = 'https://musicbrainz.org/ws/2/recording/?query=' + encodeURIComponent(q) + '&fmt=json&limit=6';
    fetch(url, { headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (json) {
        state.mbBusy = false;
        var recs = Array.isArray(json.recordings) ? json.recordings : [];
        state.mbResults = recs.map(function (rec) {
          var artistCredit = Array.isArray(rec['artist-credit'])
            ? rec['artist-credit'].map(function (ac) { return (ac.name || (ac.artist && ac.artist.name) || '') + (ac.joinphrase || ''); }).join('').trim()
            : 'Unknown';
          var rel = Array.isArray(rec.releases) && rec.releases[0] ? rec.releases[0] : null;
          var year = rel && rel.date ? rel.date.slice(0, 4) : '';
          return {
            artist: artistCredit || 'Unknown',
            title: rec.title || 'Untitled',
            year: year,
            durationSec: rec.length ? Math.round(rec.length / 1000) : 240,
            energy: 3,
            source: 'MB',
            sourceUrl: rec.id ? 'https://musicbrainz.org/recording/' + rec.id : ''
          };
        });
        state.mbStatus = state.mbResults.length ? state.mbResults.length + ' FOUND' : 'NO MATCHES';
        render();
      })
      .catch(function () {
        state.mbBusy = false;
        state.mbResults = [];
        state.mbStatus = 'OFFLINE / RATE-LIMITED';
        render();
      });
  }

  /* ---------- Mode 02: Crate Collector / Importer ---------- */

  function parseCsvRows(text) {
    var lines = String(text || '').split(/\r?\n/).filter(function (l) { return l.trim().length > 0; });
    if (lines.length < 2) return null;
    var header = lines[0].split(',').map(function (h) { return h.replace(/^"|"$/g, '').trim().toLowerCase(); });
    var idxArtist = header.findIndex(function (h) { return h.indexOf('artist') !== -1; });
    var idxTitle = header.findIndex(function (h) { return h.indexOf('title') !== -1 || h.indexOf('track name') !== -1 || h === 'name'; });
    var idxUri = header.findIndex(function (h) { return h.indexOf('uri') !== -1 || h === 'url'; });
    if (idxArtist === -1 && idxTitle === -1) return null;

    var out = [];
    for (var i = 1; i < lines.length; i++) {
      var cols = [];
      var cur = '';
      var inQ = false;
      for (var c = 0; c < lines[i].length; c++) {
        var ch = lines[i][c];
        if (ch === '"') { inQ = !inQ; }
        else if (ch === ',' && !inQ) { cols.push(cur.trim()); cur = ''; }
        else { cur += ch; }
      }
      cols.push(cur.trim());
      var artist = idxArtist >= 0 ? (cols[idxArtist] || '') : '';
      var title = idxTitle >= 0 ? (cols[idxTitle] || '') : '';
      var uriRaw = idxUri >= 0 ? (cols[idxUri] || '') : '';
      if (!artist && !title) continue;
      var spMatch = uriRaw.match(/spotify:track:([A-Za-z0-9]+)|open\.spotify\.com\/track\/([A-Za-z0-9]+)/i);
      var spUri = spMatch ? 'spotify:track:' + (spMatch[1] || spMatch[2]) : '';
      out.push({
        artist: artist || 'Unknown Artist',
        title: title || 'Untitled',
        source: spUri ? 'SP' : 'TXT',
        sourceUrl: /^https?:\/\//i.test(uriRaw) ? uriRaw : '',
        spotifyUri: spUri,
        energy: 3
      });
    }
    return out;
  }

  function parseCollectorText(rawText) {
    var trimmedAll = String(rawText || '').trim();
    if (!trimmedAll) {
      state.parsedRows = [];
      state.collectorNote = '';
      return;
    }

    var crateKeys = new Set(state.crate.map(function (t) { return normKey(t.artist, t.title); }));
    var seenBuf = new Set();
    var rows = [];

    function pushCandidate(cand) {
      var key = normKey(cand.artist, cand.title);
      if (cand.spotifyUri) key += '|' + cand.spotifyUri;
      var isDup = crateKeys.has(normKey(cand.artist, cand.title)) || seenBuf.has(key);
      if (seenBuf.has(key)) isDup = true;
      seenBuf.add(key);
      rows.push({
        id: nextId(),
        artist: cand.artist,
        title: cand.title,
        source: cand.source || 'TXT',
        sourceUrl: cand.sourceUrl || '',
        spotifyUri: cand.spotifyUri || '',
        energy: cand.energy || 3,
        durationSec: cand.durationSec || 240,
        dup: isDup,
        include: !isDup
      });
    }

    // Try JSON backup first
    if (trimmedAll[0] === '{' || trimmedAll[0] === '[') {
      try {
        var json = JSON.parse(trimmedAll);
        var arr = Array.isArray(json) ? json : (Array.isArray(json.tracks) ? json.tracks : (Array.isArray(json.crate) ? json.crate : null));
        if (arr) {
          arr.forEach(function (item) {
            if (item && (item.artist || item.title)) pushCandidate(item);
          });
          state.parsedRows = rows;
          state.collectorNote = 'JSON: ' + rows.length + ' ITEMS';
          return;
        }
      } catch (e) { /* fall through to line parser */ }
    }

    // Try CSV
    var csvRows = parseCsvRows(trimmedAll);
    if (csvRows && csvRows.length > 0) {
      csvRows.forEach(pushCandidate);
      state.parsedRows = rows;
      state.collectorNote = 'CSV: ' + rows.length + ' ROWS';
      return;
    }

    // Line-by-line parser
    var lines = trimmedAll.split(/\r?\n/);
    lines.forEach(function (line) {
      var cleaned = line.trim();
      if (!cleaned || cleaned.indexOf('#EXT') === 0) return;
      // Strip leading track numbers / bullets / timestamps
      cleaned = cleaned
        .replace(/^\[?\d{1,2}:\d{2}(?::\d{2})?\]?\s*[-–—]?\s*/, '')
        .replace(/^[-*•]\s+/, '')
        .replace(/^\d+[\.\)\-]\s+/, '')
        .trim();
      if (!cleaned) return;

      // Raw spotify URI
      var uriOnly = cleaned.match(/^spotify:track:([A-Za-z0-9]+)$/i);
      if (uriOnly) {
        pushCandidate({ artist: 'Spotify Track', title: uriOnly[1], source: 'SP', spotifyUri: 'spotify:track:' + uriOnly[1], sourceUrl: 'https://open.spotify.com/track/' + uriOnly[1] });
        return;
      }

      // URL line
      if (/^https?:\/\//i.test(cleaned)) {
        var sp = cleaned.match(/open\.spotify\.com\/track\/([A-Za-z0-9]+)/i);
        if (sp) {
          pushCandidate({ artist: 'Spotify Track', title: sp[1], source: 'SP', spotifyUri: 'spotify:track:' + sp[1], sourceUrl: cleaned });
          return;
        }
        var src = 'URL';
        if (/soundcloud\.com/i.test(cleaned)) src = 'SC';
        else if (/bandcamp\.com/i.test(cleaned)) src = 'BC';
        else if (/youtu\.?be/i.test(cleaned)) src = 'YT';
        var tail = cleaned.split('?')[0].split('/').filter(Boolean).pop() || 'link';
        var pretty = decodeURIComponent(tail).replace(/[-_]+/g, ' ').trim();
        pushCandidate({ artist: src + ' Link', title: pretty.slice(0, 48), source: src, sourceUrl: cleaned });
        return;
      }

      // Artist - Title / Artist — Title / Artist – Title
      var parts = cleaned.split(/\s+[-–—]\s+/);
      if (parts.length >= 2) {
        pushCandidate({ artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim(), source: 'TXT' });
      } else {
        pushCandidate({ artist: 'Unknown Artist', title: cleaned, source: 'TXT' });
      }
    });

    state.parsedRows = rows;
    var okCount = rows.filter(function (r) { return r.include; }).length;
    var dupCount = rows.filter(function (r) { return r.dup; }).length;
    state.collectorNote = okCount + ' READY / ' + dupCount + ' DUP';
  }

  function addParsedToCrate() {
    var picks = state.parsedRows.filter(function (r) { return r.include; });
    if (picks.length === 0) return;
    pushUndo();
    picks.forEach(function (r) {
      state.crate.push(makeTrack({
        artist: r.artist,
        title: r.title,
        source: r.source,
        sourceUrl: r.sourceUrl,
        spotifyUri: r.spotifyUri,
        energy: r.energy,
        durationSec: r.durationSec
      }));
    });
    state.parsedRows = [];
    state.collectorText = '';
    state.collectorNote = 'ADDED ' + picks.length + ' TO CRATE';
    saveCrate();
    render();
  }

  /* ---------- Mode 03: Arc Sequencer ---------- */

  function targetEnergyAt(preset, t) {
    // t in [0..1] → energy in [1..5]
    if (preset === 'steady') return 3.0;
    if (preset === 'rising') return 1.2 + t * 3.6;
    if (preset === 'fade') return 4.6 - t * 3.4;
    // wave: warm-up -> peak (~0.58) -> cool-down
    return 1.5 + Math.sin(t * Math.PI * 0.96) * 3.2;
  }

  function autoSequenceCrate() {
    if (state.crate.length < 2) return;
    pushUndo();

    var pinnedFirst = state.crate.filter(function (t) { return t.pin === 'first'; });
    var pinnedLast = state.crate.filter(function (t) { return t.pin === 'last'; });
    var pool = state.crate.filter(function (t) { return t.pin !== 'first' && t.pin !== 'last'; });

    var totalSlots = pinnedFirst.length + pool.length + pinnedLast.length;
    var result = pinnedFirst.slice();

    for (var slot = pinnedFirst.length; slot < totalSlots - pinnedLast.length; slot++) {
      var pos = totalSlots <= 1 ? 0 : slot / (totalSlots - 1);
      var target = targetEnergyAt(state.arcPreset, pos);
      var prevArtist = result.length > 0 ? result[result.length - 1].artist.toLowerCase() : '';

      var bestIdx = 0;
      var bestCost = Infinity;
      for (var i = 0; i < pool.length; i++) {
        var cand = pool[i];
        var cost = Math.abs(cand.energy - target);
        if (cand.artist.toLowerCase() === prevArtist) cost += 2.2;
        if (cost < bestCost) { bestCost = cost; bestIdx = i; }
      }
      result.push(pool.splice(bestIdx, 1)[0]);
    }

    state.crate = result.concat(pinnedLast);
    saveCrate();
    render();
  }

  function renderOscilloscopeSvg() {
    var w = 480;
    var h = 122;
    var padX = 24;
    var padY = 18;
    var plotW = w - padX * 2;
    var plotH = h - padY * 2;
    var tracks = state.crate;

    function yFor(energy) {
      return padY + (1 - (clamp(energy, 1, 5) - 1) / 4) * plotH;
    }

    // Target dashed guide path
    var guidePts = [];
    for (var g = 0; g <= 20; g++) {
      var gt = g / 20;
      guidePts.push((g === 0 ? 'M ' : 'L ') + (padX + gt * plotW).toFixed(1) + ' ' + yFor(targetEnergyAt(state.arcPreset, gt)).toFixed(1));
    }

    // Actual crate energy line + interactive dots
    var actualPath = '';
    var dots = '';
    if (tracks.length > 0) {
      var pts = tracks.map(function (tr, i) {
        var x = tracks.length === 1 ? padX + plotW / 2 : padX + (i / (tracks.length - 1)) * plotW;
        var y = yFor(tr.energy);
        return { x: x, y: y, tr: tr, idx: i };
      });
      actualPath = pts.map(function (pt, i) {
        return (i === 0 ? 'M ' : 'L ') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1);
      }).join(' ');

      dots = pts.map(function (pt) {
        var isHover = state.hoverTrackId === pt.tr.id;
        var r = isHover ? 5.2 : 3.6;
        var fill = pt.tr.pin ? 'var(--accent)' : 'var(--lcd-bg)';
        var label = (pt.idx + 1) + '. ' + pt.tr.artist + ' — ' + pt.tr.title + ' (E' + pt.tr.energy + ')';
        return '<circle class="osc-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" ' +
          'fill="' + fill + '" stroke="var(--accent)" stroke-width="1.6" data-osc-track="' + esc(pt.tr.id) + '" tabindex="0" role="img" aria-label="' + esc(label) + '"><title>' + esc(label) + '</title></circle>';
      }).join('');
    }

    var gridH = [1, 2, 3, 4, 5].map(function (e) {
      var y = yFor(e).toFixed(1);
      return '<line x1="' + padX + '" y1="' + y + '" x2="' + (w - padX) + '" y2="' + y + '" stroke="var(--lcd-grid)" stroke-width="0.8"/>';
    }).join('');

    return (
      '<svg class="arc-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Crate energy curve">' +
        gridH +
        '<path d="' + guidePts.join(' ') + '" fill="none" stroke="var(--lcd-muted)" stroke-width="1" stroke-dasharray="3 4" opacity="0.65"/>' +
        (actualPath ? '<path d="' + actualPath + '" fill="none" stroke="var(--lcd-ink)" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>' : '') +
        dots +
      '</svg>'
    );
  }

  /* ---------- Exports & Clipboard ---------- */

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildExport(kind) {
    var list = state.crate;
    if (kind === 'soundiiz') {
      return ['title,artist,album,isrc,duration,url'].concat(list.map(function (t) {
        return [csvCell(t.title), csvCell(t.artist), '', '', trackDurationSec(t) * 1000, csvCell(spotifySearchUrl(t))].join(',');
      })).join('\n');
    }
    if (kind === 'exportify') {
      return ['Track URI,Track Name,Artist Name(s),Track Duration (ms),Source,Energy'].concat(list.map(function (t) {
        return [csvCell(t.spotifyUri || ''), csvCell(t.title), csvCell(t.artist), trackDurationSec(t) * 1000, csvCell(t.source), t.energy].join(',');
      })).join('\n');
    }
    if (kind === 'm3u8') {
      return ['#EXTM3U', '#PLAYLIST:' + state.title].concat(list.map(function (t) {
        return '#EXTINF:' + trackDurationSec(t) + ',' + t.artist + ' - ' + t.title + '\n' + spotifySearchUrl(t);
      })).join('\n');
    }
    if (kind === 'txt') {
      return list.map(function (t, i) {
        return String(i + 1).padStart(2, '0') + '. ' + t.artist + ' - ' + t.title + (t.spotifyUri ? ' [' + t.spotifyUri + ']' : '');
      }).join('\n');
    }
    if (kind === 'spotify') {
      return list.map(function (t) {
        return t.spotifyUri ? t.spotifyUri : spotifySearchUrl(t);
      }).join('\n');
    }
    // json
    return JSON.stringify({
      title: state.title,
      arcPreset: state.arcPreset,
      exportedAt: new Date().toISOString(),
      tracks: list
    }, null, 2);
  }

  function exportFilename(kind) {
    var slug = state.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'side-b-mix';
    var ext = kind === 'soundiiz' || kind === 'exportify' ? 'csv' : (kind === 'm3u8' ? 'm3u8' : (kind === 'json' ? 'json' : 'txt'));
    return slug + '-' + kind + '.' + ext;
  }

  function copyWithFeedback(text, label) {
    function finish(ok) {
      state.exportStatus = ok ? ('COPIED ' + label) : 'COPY FAILED';
      renderExportStatus();
      setTimeout(function () {
        if (state.exportStatus === (ok ? ('COPIED ' + label) : 'COPY FAILED')) {
          state.exportStatus = '';
          renderExportStatus();
        }
      }, 1500);
    }

    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        finish(!!ok);
      } catch (e) {
        finish(false);
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { finish(true); }).catch(fallback);
    } else {
      fallback();
    }
  }

  function downloadText(content, filename, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
    state.exportStatus = 'SAVED ' + filename;
    renderExportStatus();
    setTimeout(function () { state.exportStatus = ''; renderExportStatus(); }, 1800);
  }

  function renderExportStatus() {
    var el = document.getElementById('lab-export-status');
    if (el) el.textContent = state.exportStatus || (state.crate.length ? 'READY' : 'EMPTY CRATE');
  }

  /* ---------- Optional BYO Client ID Spotify OAuth 2.0 PKCE ---------- */

  function redirectUri() {
    if (window.location.protocol === 'file:') return 'http://127.0.0.1:8000/';
    return window.location.origin + window.location.pathname;
  }

  function b64url(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function startSpotifyPkce() {
    var cid = state.spClientId.trim();
    if (!cid) {
      state.spStatus = 'ENTER CLIENT ID FIRST';
      render();
      return;
    }
    if (!window.crypto || !window.crypto.subtle) {
      state.spStatus = 'CRYPTO API UNAVAILABLE (USE HTTPS OR 127.0.0.1)';
      render();
      return;
    }
    writeLS(STORAGE_SPOTIFY_CID, cid);
    var verifierBytes = new Uint8Array(48);
    window.crypto.getRandomValues(verifierBytes);
    var verifier = b64url(verifierBytes);
    var stateNonce = b64url(window.crypto.getRandomValues(new Uint8Array(12)));

    writeSS(SESSION_PKCE_VERIFIER, verifier);
    writeSS(SESSION_PKCE_STATE, stateNonce);

    window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)).then(function (hash) {
      var challenge = b64url(new Uint8Array(hash));
      var params = new URLSearchParams({
        client_id: cid,
        response_type: 'code',
        redirect_uri: redirectUri(),
        code_challenge_method: 'S256',
        code_challenge: challenge,
        state: stateNonce,
        scope: 'playlist-modify-public playlist-modify-private user-read-private'
      });
      window.location.href = 'https://accounts.spotify.com/authorize?' + params.toString();
    }).catch(function () {
      state.spStatus = 'PKCE SETUP FAILED';
      render();
    });
  }

  function handleSpotifyCallback() {
    var params = new URLSearchParams(window.location.search);
    var code = params.get('code');
    var retState = params.get('state');
    var err = params.get('error');
    if (!code && !err) return false;

    // Clean URL immediately
    try { history.replaceState(null, '', window.location.pathname + '#lab'); } catch (e) { /* ignore */ }
    state.spOpen = true;

    if (err) {
      state.spStatus = 'AUTH CANCELLED: ' + err.toUpperCase();
      return true;
    }

    var expectedState = readSS(SESSION_PKCE_STATE);
    var verifier = readSS(SESSION_PKCE_VERIFIER);
    var cid = readLS(STORAGE_SPOTIFY_CID) || '';
    removeSS(SESSION_PKCE_STATE);
    removeSS(SESSION_PKCE_VERIFIER);

    if (!verifier || !cid || (expectedState && retState !== expectedState)) {
      state.spStatus = 'STATE MISMATCH — RETRY';
      return true;
    }

    state.spStatus = 'EXCHANGING TOKEN...';
    fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: cid,
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirectUri(),
        code_verifier: verifier
      }).toString()
    })
      .then(function (r) {
        if (!r.ok) throw new Error('Token HTTP ' + r.status);
        return r.json();
      })
      .then(function (tok) {
        if (!tok.access_token) throw new Error('No token');
        state.spToken = tok.access_token;
        writeSS(SESSION_SPOTIFY_TOKEN, tok.access_token);
        state.spStatus = 'CONNECTED';
        render();
      })
      .catch(function (e) {
        state.spStatus = 'AUTH FAILED: ' + e.message.toUpperCase();
        render();
      });
    return true;
  }

  function disconnectSpotify() {
    state.spToken = null;
    state.spUser = null;
    state.spClientId = '';
    state.spPlaylistUrl = '';
    state.spStatus = 'DISCONNECTED';
    removeSS(SESSION_SPOTIFY_TOKEN);
    removeLS(STORAGE_SPOTIFY_CID);
    render();
  }

  function createSpotifyPlaylistFromCrate() {
    if (!state.spToken || state.crate.length === 0) return;
    state.spBusy = true;
    state.spPlaylistUrl = '';
    state.spStatus = 'RESOLVING TRACKS...';
    render();

    var headers = { Authorization: 'Bearer ' + state.spToken, 'Content-Type': 'application/json' };
    var uris = [];
    var idx = 0;

    function resolveNext() {
      if (idx >= state.crate.length) return Promise.resolve();
      var tr = state.crate[idx++];
      if (tr.spotifyUri && /^spotify:track:[A-Za-z0-9]+$/.test(tr.spotifyUri)) {
        uris.push(tr.spotifyUri);
        return resolveNext();
      }
      var q = 'track:' + tr.title + (tr.artist && tr.artist !== 'Unknown Artist' ? ' artist:' + tr.artist : '');
      return fetch('https://api.spotify.com/v1/search?type=track&limit=10&q=' + encodeURIComponent(q), { headers: headers })
        .then(function (r) {
          if (r.status === 401) throw new Error('TOKEN EXPIRED — RECONNECT');
          if (!r.ok) return null;
          return r.json();
        })
        .then(function (json) {
          var first = json && json.tracks && Array.isArray(json.tracks.items) && json.tracks.items[0];
          if (first && first.uri) {
            uris.push(first.uri);
            tr.spotifyUri = first.uri;
          }
          return resolveNext();
        });
    }

    var createdPlaylist = null;
    resolveNext()
      .then(function () {
        if (uris.length === 0) throw new Error('NO SPOTIFY MATCHES');
        state.spStatus = 'CREATING PLAYLIST (' + uris.length + ')...';
        render();
        return fetch('https://api.spotify.com/v1/me/playlists', {
          method: 'POST',
          headers: headers,
          body: JSON.stringify({
            name: state.title || 'SIDE B MIX',
            description: 'Built with Side B Playlist Lab',
            public: false
          })
        });
      })
      .then(function (r) {
        if (!r.ok) throw new Error('CREATE FAILED HTTP ' + r.status);
        return r.json();
      })
      .then(function (pl) {
        createdPlaylist = pl;
        var chunks = [];
        for (var i = 0; i < uris.length; i += 100) chunks.push(uris.slice(i, i + 100));
        return chunks.reduce(function (p, chunk) {
          return p.then(function () {
            return fetch('https://api.spotify.com/v1/playlists/' + encodeURIComponent(pl.id) + '/items', {
              method: 'POST',
              headers: headers,
              body: JSON.stringify({ uris: chunk })
            }).then(function (r) {
              if (!r.ok) throw new Error('ADD ITEMS HTTP ' + r.status);
            });
          });
        }, Promise.resolve());
      })
      .then(function () {
        state.spBusy = false;
        state.spPlaylistUrl = createdPlaylist && createdPlaylist.external_urls ? createdPlaylist.external_urls.spotify : '';
        state.spStatus = 'SAVED ' + uris.length + '/' + state.crate.length + ' TRACKS';
        saveCrate();
        render();
      })
      .catch(function (e) {
        state.spBusy = false;
        state.spStatus = e.message.toUpperCase();
        render();
      });
  }

  /* ---------- Rendering ---------- */

  function renderModePanel() {
    if (state.mode === 'seed-vibe') {
      var genreChips = GENRES.map(function (g) {
        var active = state.selectedGenres.has(g);
        return '<button type="button" class="lab-chip' + (active ? ' is-active' : '') + '" data-lab-genre="' + esc(g) + '" aria-pressed="' + active + '">' + esc(g.toUpperCase()) + '</button>';
      }).join('');

      var lenBtns = LENGTHS.map(function (n) {
        var active = state.targetLen === n;
        return '<button type="button" class="lab-chip' + (active ? ' is-active' : '') + '" data-lab-len="' + n + '" aria-pressed="' + active + '">' + n + '</button>';
      }).join('');

      var mbList = state.mbResults.map(function (r, idx) {
        return (
          '<li class="parsed-item">' +
            '<span class="parsed-text">' + esc(r.artist) + ' — ' + esc(r.title) + (r.year ? ' (' + esc(r.year) + ')' : '') + '</span>' +
            '<button type="button" class="lcd-mini-btn" data-mb-add="' + idx + '">+ ADD</button>' +
          '</li>'
        );
      }).join('');

      return (
        '<div class="mode-panel">' +
          '<div class="lab-col">' +
            '<div class="lab-field-label">GENRES</div>' +
            '<div class="chip-grid">' + genreChips + '</div>' +
            '<div class="lab-row-split">' +
              '<div class="lab-field">' +
                '<div class="lab-field-label"><span>DEPTH</span><span id="lab-depth-val">' + state.depth + '%</span></div>' +
                '<input type="range" min="0" max="100" value="' + state.depth + '" id="lab-depth-slider" class="sim-range" aria-label="Discovery depth">' +
                '<div class="sim-range-labels"><span>FAMILIAR</span><span>DEEP</span></div>' +
              '</div>' +
              '<div class="lab-field">' +
                '<div class="lab-field-label">LENGTH</div>' +
                '<div class="chip-grid">' + lenBtns + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="lab-actions-row">' +
              '<button type="button" class="hw-switch hw-switch-lcd" id="lab-generate">GENERATE SET</button>' +
              '<button type="button" class="hw-switch hw-switch-sm" id="lab-gen-mode" aria-pressed="' + (state.genBehavior === 'append') + '">' +
                (state.genBehavior === 'append' ? 'MODE: APPEND' : 'MODE: REPLACE') +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div class="lcd-screen">' +
            '<div class="lcd-screen-head"><span>MUSICBRAINZ LOOKUP</span><span>' + esc(state.mbStatus || 'KEY-FREE') + '</span></div>' +
            '<form class="lcd-form" id="lab-mb-form">' +
              '<input type="text" class="lcd-inline-input" id="lab-mb-input" value="' + esc(state.mbQuery) + '" placeholder="ARTIST OR TRACK..." aria-label="Search MusicBrainz">' +
              '<button type="submit" class="lcd-mini-btn"' + (state.mbBusy ? ' disabled' : '') + '>' + (state.mbBusy ? '...' : 'FIND') + '</button>' +
            '</form>' +
            (mbList ? '<ul class="parsed-list">' + mbList + '</ul>' : '<div class="lcd-hint">ADD ANY REAL RECORDING DIRECTLY TO YOUR CRATE.</div>') +
          '</div>' +
        '</div>'
      );
    }

    if (state.mode === 'discovery-crate') {
      var parsedHtml = state.parsedRows.map(function (r, idx) {
        return (
          '<li class="collector-row' + (r.dup ? ' is-dup' : '') + '">' +
            '<input type="checkbox" class="collector-check" data-parse-toggle="' + idx + '"' + (r.include ? ' checked' : '') + ' aria-label="Include row ' + (idx + 1) + '">' +
            '<input type="text" class="collector-input" data-parse-artist="' + idx + '" value="' + esc(r.artist) + '" aria-label="Artist">' +
            '<input type="text" class="collector-input" data-parse-title="' + idx + '" value="' + esc(r.title) + '" aria-label="Title">' +
            '<span class="collector-badge">' + esc(r.dup ? 'DUP' : r.source) + '</span>' +
          '</li>'
        );
      }).join('');

      var readyCount = state.parsedRows.filter(function (r) { return r.include; }).length;

      return (
        '<div class="mode-panel">' +
          '<div class="lab-col">' +
            '<div class="lab-field-label">PASTE TRACKLIST / URLS / CSV / JSON</div>' +
            '<textarea class="lab-textarea" id="lab-collector-text" placeholder="Artist - Title&#10;https://open.spotify.com/track/...&#10;https://soundcloud.com/...&#10;https://bandcamp.com/..." aria-label="Paste tracklist or URLs">' + esc(state.collectorText) + '</textarea>' +
            '<div class="lab-actions-row">' +
              '<button type="button" class="hw-switch hw-switch-sm" id="lab-parse-btn">PARSE</button>' +
              '<label class="hw-switch hw-switch-sm file-btn">UPLOAD<input type="file" id="lab-file-input" accept=".csv,.txt,.json,.m3u,.m3u8" hidden></label>' +
              '<button type="button" class="hw-switch hw-switch-lcd hw-switch-sm" id="lab-add-parsed"' + (readyCount === 0 ? ' disabled' : '') + '>ADD TO CRATE (' + readyCount + ')</button>' +
            '</div>' +
          '</div>' +

          '<div class="lcd-screen">' +
            '<div class="lcd-screen-head"><span>PARSED BUFFER</span><span>' + esc(state.collectorNote || 'WAITING') + '</span></div>' +
            (parsedHtml ? '<ul class="collector-list">' + parsedHtml + '</ul>' : '<div class="lcd-hint">PASTE TEXT, SPOTIFY/SC/BC/YT LINKS, OR DROP A CSV/TXT/JSON FILE.</div>') +
          '</div>' +
        '</div>'
      );
    }

    // Mode 03: Arc Sequencer
    var presetBtns = Object.keys(ARC_LABELS).map(function (key) {
      var active = state.arcPreset === key;
      return '<button type="button" class="lcd-chip' + (active ? ' is-active' : '') + '" data-arc="' + key + '" aria-pressed="' + active + '">' + ARC_LABELS[key] + '</button>';
    }).join('');

    var hoverTrack = state.crate.find(function (t) { return t.id === state.hoverTrackId; });
    var hoverIdx = hoverTrack ? state.crate.indexOf(hoverTrack) : -1;
    var oscReadout = hoverTrack
      ? (String(hoverIdx + 1).padStart(2, '0') + ' · ' + hoverTrack.artist + ' — ' + hoverTrack.title + ' [E' + hoverTrack.energy + ']')
      : ('TARGET: ' + ARC_LABELS[state.arcPreset] + ' · ' + state.crate.length + ' NODES');

    return (
      '<div class="mode-panel">' +
        '<div class="lab-col">' +
          '<div class="lab-field-label">ENERGY CONTOUR</div>' +
          '<p class="lab-micro">Reorders your live crate to match the target curve while keeping 1ST and END pins locked and spacing duplicate artists.</p>' +
          '<div class="lab-actions-row">' +
            '<button type="button" class="hw-switch hw-switch-lcd" id="lab-auto-seq"' + (state.crate.length < 2 ? ' disabled' : '') + '>AUTO-SEQUENCE</button>' +
          '</div>' +
          '<div class="lab-micro">Tip: click energy bars in the rack below to tweak any track (1–5) and watch the oscilloscope redraw live.</div>' +
        '</div>' +

        '<div class="lcd-screen">' +
          '<div class="lcd-screen-head"><span>OSCILLOSCOPE</span><span>' + ARC_LABELS[state.arcPreset] + '</span></div>' +
          '<div class="chip-grid">' + presetBtns + '</div>' +
          '<div class="arc-svg-wrap" id="lab-osc-svg">' + renderOscilloscopeSvg() + '</div>' +
          '<div class="lcd-readout" id="lab-osc-readout">' + esc(oscReadout) + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderTrackRack() {
    if (state.crate.length === 0) {
      return (
        '<div class="rack-empty">' +
          '<span>CRATE EMPTY</span>' +
          '<button type="button" class="hw-switch hw-switch-sm" id="lab-load-starter">LOAD STARTER</button>' +
        '</div>'
      );
    }

    var rows = state.crate.map(function (t, i) {
      var bars = [1, 2, 3, 4, 5].map(function (level) {
        return '<button type="button" class="e-bar' + (level <= t.energy ? ' is-on' : '') + '" ' +
          'data-set-energy="' + esc(t.id) + ':' + level + '" ' +
          'aria-label="Set energy ' + level + ' for ' + esc(t.title) + '"></button>';
      }).join('');

      var pinLabel = t.pin === 'first' ? '1ST' : (t.pin === 'last' ? 'END' : 'PIN');
      return (
        '<div class="rack-row' + (t.pin ? ' is-pinned' : '') + '">' +
          '<span class="rack-num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<div class="rack-move">' +
            '<button type="button" class="rack-btn" data-move="' + esc(t.id) + ':-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
            '<button type="button" class="rack-btn" data-move="' + esc(t.id) + ':1" aria-label="Move down"' + (i === state.crate.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '</div>' +
          '<div class="rack-info">' +
            '<span class="rack-title">' + esc(t.title) + '</span>' +
            '<span class="rack-artist">' + esc(t.artist) + (t.year ? ' · ' + esc(t.year) : '') + '</span>' +
          '</div>' +
          '<div class="energy-bars" role="group" aria-label="Energy ' + t.energy + ' of 5">' + bars + '</div>' +
          '<button type="button" class="rack-pin' + (t.pin ? ' is-active' : '') + '" data-pin="' + esc(t.id) + '" aria-label="Cycle pin lock">' + pinLabel + '</button>' +
          '<span class="rack-src">' + esc(t.source) + '</span>' +
          '<a class="rack-ext" href="' + esc(spotifySearchUrl(t)) + '" target="_blank" rel="noopener noreferrer" aria-label="Find ' + esc(t.artist + ' ' + t.title) + ' on Spotify">↗</a>' +
          '<button type="button" class="rack-del" data-remove-track="' + esc(t.id) + '" aria-label="Remove track">×</button>' +
        '</div>'
      );
    }).join('');

    return '<div class="rack-table">' + rows + '</div>';
  }

  function renderReferenceSpecs() {
    var c = state.concept;
    if (!c) return '';
    var layers = (c.recommendationEngine.layers || []).map(function (l) {
      var pct = typeof l.weight === 'number' ? Math.round(l.weight * 100) + '%' : 'SPINE';
      return '<div class="compact-row"><span class="compact-key">' + esc(l.layer + ' ' + l.name) + '</span><span class="compact-mid">' + esc(l.source) + '</span><span class="compact-val">' + pct + '</span></div>';
    }).join('');
    var dep = (c.spotifyApiRealities.deprecatedEndpoints || []).map(function (ep) {
      return '<div class="compact-row"><code class="endpoint-code">' + esc(ep.endpoint) + '</code><span class="tone-bad">[' + esc(ep.status) + ']</span></div>';
    }).join('');
    var ok = (c.spotifyApiRealities.workingEndpoints || []).map(function (ep) {
      return '<div class="compact-row"><code class="endpoint-code">' + esc(ep.endpoint) + '</code><span class="tone-ok">[ok]</span></div>';
    }).join('');
    return (
      '<div class="acc-body">' +
        '<div class="compact-list"><span class="acc-sublabel">Scoring Model</span>' + layers + '</div>' +
        '<div class="api-grid">' +
          '<div class="compact-list"><span class="acc-sublabel">Blocked / Removed</span>' + dep + '</div>' +
          '<div class="compact-list"><span class="acc-sublabel">Working</span>' + ok + '<p class="acc-footnote">PKCE: 127.0.0.1 loopback or HTTPS only.</p></div>' +
        '</div>' +
      '</div>'
    );
  }

  function render() {
    if (!state.host) return;
    var activeFocusId = document.activeElement && document.activeElement.id ? document.activeElement.id : null;
    var mins = formatMins(state.crate);
    var modes = [
      { id: 'seed-vibe', num: '01', name: 'SEED + VIBE', sub: 'Generate & lookup' },
      { id: 'discovery-crate', num: '02', name: 'CRATE COLLECT', sub: 'Paste & import' },
      { id: 'arc-sequencer', num: '03', name: 'ARC SEQUENCE', sub: 'Energy contour' }
    ];

    var tabsHtml = modes.map(function (m) {
      var active = state.mode === m.id;
      return (
        '<button type="button" role="tab" class="mode-tab" id="tab-' + m.id + '" ' +
          'aria-selected="' + active + '" aria-controls="lab-mode-panel" tabindex="' + (active ? 0 : -1) + '" ' +
          'data-lab-mode="' + m.id + '">' +
          '<span class="mode-tab-top"><span>' + m.num + '</span><span class="core-dot mode-tab-dot" aria-hidden="true"></span></span>' +
          '<span class="mode-tab-name">' + m.name + '</span>' +
          '<span class="mode-tab-tagline">' + m.sub + '</span>' +
        '</button>'
      );
    }).join('');

    var clearControls = state.clearConfirm
      ? '<span class="confirm-inline"><span>CLEAR?</span><button type="button" class="util-link reset-link" id="lab-clear-yes">YES</button><button type="button" class="util-link" id="lab-clear-no">NO</button></span>'
      : '<button type="button" class="hw-switch hw-switch-sm" id="lab-clear-ask"' + (state.crate.length === 0 ? ' disabled' : '') + '>CLEAR</button>';

    var exportItems = [
      { id: 'soundiiz', label: 'SOUNDIIZ CSV' },
      { id: 'exportify', label: 'EXPORTIFY CSV' },
      { id: 'm3u8', label: 'M3U8' },
      { id: 'txt', label: 'TXT' },
      { id: 'json', label: 'JSON' },
      { id: 'spotify', label: 'SPOTIFY URIS' }
    ];

    var exportBtns = exportItems.map(function (ex) {
      return (
        '<div class="export-pair">' +
          '<span class="export-pair-label">' + ex.label + '</span>' +
          '<div class="export-pair-btns">' +
            '<button type="button" class="rack-btn" data-export-copy="' + ex.id + '">COPY</button>' +
            '<button type="button" class="rack-btn" data-export-dl="' + ex.id + '">SAVE</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var spBody = state.spToken
      ? '<div class="sp-row">' +
          '<button type="button" class="hw-switch hw-switch-lcd hw-switch-sm" id="sp-create-pl"' + (state.spBusy || state.crate.length === 0 ? ' disabled' : '') + '>' + (state.spBusy ? 'SYNCING...' : 'CREATE PLAYLIST') + '</button>' +
          '<button type="button" class="hw-switch hw-switch-sm" id="sp-disconnect">DISCONNECT</button>' +
          (state.spPlaylistUrl ? '<a class="hw-switch hw-switch-sm" href="' + esc(state.spPlaylistUrl) + '" target="_blank" rel="noopener noreferrer">OPEN PLAYLIST ↗</a>' : '') +
        '</div>'
      : '<div class="sp-row">' +
          '<input type="text" class="sp-input" id="sp-client-id" value="' + esc(state.spClientId) + '" placeholder="SPOTIFY CLIENT ID (PERSONAL TIER)" aria-label="Spotify Client ID">' +
          '<button type="button" class="hw-switch hw-switch-lcd hw-switch-sm" id="sp-connect">CONNECT PKCE</button>' +
        '</div>' +
        '<p class="acc-footnote">Redirect URI: <code>' + esc(redirectUri()) + '</code> · Zero client secrets stored.</p>';

    state.host.innerHTML =
      '<div class="lab-shell">' +
        '<header class="lab-header">' +
          '<div class="lab-title-group">' +
            '<input type="text" class="lab-title-input" id="lab-mix-title" value="' + esc(state.title) + '" aria-label="Playlist title">' +
            '<span class="lab-readout-pill">[' + state.crate.length + ' TRACKS · ~' + mins + ' MIN]</span>' +
          '</div>' +
          '<div class="lab-header-actions">' +
            '<button type="button" class="hw-switch hw-switch-sm" id="lab-undo"' + (state.undoStack.length === 0 ? ' disabled' : '') + '>UNDO</button>' +
            '<button type="button" class="hw-switch hw-switch-sm" id="lab-starter-top">STARTER</button>' +
            clearControls +
          '</div>' +
        '</header>' +

        '<section aria-label="Playlist Lab modes">' +
          '<div class="mode-tabs" role="tablist" aria-label="Lab modes">' + tabsHtml + '</div>' +
          '<div id="lab-mode-panel" role="tabpanel" aria-labelledby="tab-' + state.mode + '">' + renderModePanel() + '</div>' +
        '</section>' +

        '<section class="lab-rack-section" aria-label="Draft crate tracklist">' +
          '<div class="rack-head">' +
            '<span>CRATE RACK</span>' +
            '<span>' + state.crate.length + ' ITEMS</span>' +
          '</div>' +
          renderTrackRack() +
        '</section>' +

        '<section class="lab-export-section" aria-label="Export playlist">' +
          '<div class="rack-head">' +
            '<span>EXPORT</span>' +
            '<div class="export-head-right">' +
              '<span id="lab-export-status">' + esc(state.exportStatus || (state.crate.length ? 'READY' : 'EMPTY CRATE')) + '</span>' +
              '<label class="util-link file-btn">IMPORT JSON<input type="file" id="lab-json-import" accept=".json" hidden></label>' +
            '</div>' +
          '</div>' +
          '<div class="export-strip">' + exportBtns + '</div>' +
        '</section>' +

        '<section class="lab-accordions" aria-label="Optional sync and notes">' +
          '<details class="lab-accordion" id="acc-spotify"' + (state.spOpen ? ' open' : '') + '>' +
            '<summary><span class="acc-prefix">Spotify Direct Sync (BYO Client ID)</span><span class="acc-meta">' + esc(state.spStatus || (state.spToken ? 'CONNECTED' : 'OPTIONAL PKCE')) + '</span></summary>' +
            '<div class="acc-body">' + spBody + (state.spStatus ? '<p class="acc-footnote">STATUS: ' + esc(state.spStatus) + '</p>' : '') + '</div>' +
          '</details>' +
          '<details class="lab-accordion" id="acc-ref"' + (state.refOpen ? ' open' : '') + '>' +
            '<summary><span class="acc-prefix">Engine &amp; API Notes</span><span class="acc-meta">2024–2026</span></summary>' +
            renderReferenceSpecs() +
          '</details>' +
        '</section>' +
      '</div>';

    // Restore focus cleanly if user was typing in an inline control
    if (activeFocusId) {
      var el = document.getElementById(activeFocusId);
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
        el.focus();
      }
    }
  }

  /* ---------- Event Binding ---------- */

  function bindEvents() {
    state.host.addEventListener('click', function (e) {
      var t = e.target;

      var modeTab = t.closest('[data-lab-mode]');
      if (modeTab) {
        state.mode = modeTab.getAttribute('data-lab-mode');
        render();
        return;
      }

      var genreBtn = t.closest('[data-lab-genre]');
      if (genreBtn) {
        var g = genreBtn.getAttribute('data-lab-genre');
        if (state.selectedGenres.has(g)) state.selectedGenres.delete(g);
        else state.selectedGenres.add(g);
        render();
        return;
      }

      var lenBtn = t.closest('[data-lab-len]');
      if (lenBtn) {
        state.targetLen = Number(lenBtn.getAttribute('data-lab-len'));
        render();
        return;
      }

      if (t.id === 'lab-generate') { generateSet(); return; }
      if (t.id === 'lab-gen-mode') {
        state.genBehavior = state.genBehavior === 'replace' ? 'append' : 'replace';
        render();
        return;
      }

      var mbAdd = t.closest('[data-mb-add]');
      if (mbAdd) {
        var idx = Number(mbAdd.getAttribute('data-mb-add'));
        var rec = state.mbResults[idx];
        if (rec) {
          pushUndo();
          state.crate.push(makeTrack(rec));
          saveCrate();
          state.mbStatus = 'ADDED: ' + rec.title.slice(0, 18).toUpperCase();
          render();
        }
        return;
      }

      if (t.id === 'lab-parse-btn') {
        parseCollectorText(state.collectorText);
        render();
        return;
      }
      if (t.id === 'lab-add-parsed') { addParsedToCrate(); return; }

      var arcBtn = t.closest('[data-arc]');
      if (arcBtn) {
        state.arcPreset = arcBtn.getAttribute('data-arc');
        saveCrate();
        render();
        return;
      }
      if (t.id === 'lab-auto-seq') { autoSequenceCrate(); return; }

      if (t.id === 'lab-undo') { doUndo(); return; }
      if (t.id === 'lab-starter-top' || t.id === 'lab-load-starter') {
        pushUndo();
        state.crate = loadStarterCrate() || [];
        state.clearConfirm = false;
        saveCrate();
        render();
        return;
      }
      if (t.id === 'lab-clear-ask') { state.clearConfirm = true; render(); return; }
      if (t.id === 'lab-clear-no') { state.clearConfirm = false; render(); return; }
      if (t.id === 'lab-clear-yes') {
        pushUndo();
        state.crate = [];
        state.clearConfirm = false;
        saveCrate();
        render();
        return;
      }

      var energyBtn = t.closest('[data-set-energy]');
      if (energyBtn) {
        var ep = energyBtn.getAttribute('data-set-energy').split(':');
        var tr = state.crate.find(function (item) { return item.id === ep[0]; });
        if (tr) {
          pushUndo();
          tr.energy = clamp(Number(ep[1]), 1, 5);
          saveCrate();
          render();
        }
        return;
      }

      var moveBtn = t.closest('[data-move]');
      if (moveBtn) {
        var mp = moveBtn.getAttribute('data-move').split(':');
        var cur = state.crate.findIndex(function (item) { return item.id === mp[0]; });
        var delta = Number(mp[1]);
        var next = cur + delta;
        if (cur !== -1 && next >= 0 && next < state.crate.length) {
          pushUndo();
          var tmp = state.crate[cur];
          state.crate[cur] = state.crate[next];
          state.crate[next] = tmp;
          saveCrate();
          render();
        }
        return;
      }

      var pinBtn = t.closest('[data-pin]');
      if (pinBtn) {
        var pid = pinBtn.getAttribute('data-pin');
        var pt = state.crate.find(function (item) { return item.id === pid; });
        if (pt) {
          pushUndo();
          pt.pin = pt.pin === null ? 'first' : (pt.pin === 'first' ? 'last' : null);
          saveCrate();
          render();
        }
        return;
      }

      var delBtn = t.closest('[data-remove-track]');
      if (delBtn) {
        var did = delBtn.getAttribute('data-remove-track');
        pushUndo();
        state.crate = state.crate.filter(function (item) { return item.id !== did; });
        saveCrate();
        render();
        return;
      }

      var copyBtn = t.closest('[data-export-copy]');
      if (copyBtn) {
        var cKind = copyBtn.getAttribute('data-export-copy');
        copyWithFeedback(buildExport(cKind), cKind.toUpperCase());
        return;
      }

      var dlBtn = t.closest('[data-export-dl]');
      if (dlBtn) {
        var dKind = dlBtn.getAttribute('data-export-dl');
        var mime = dKind === 'json' ? 'application/json' : (dKind === 'soundiiz' || dKind === 'exportify' ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8');
        downloadText(buildExport(dKind), exportFilename(dKind), mime);
        return;
      }

      if (t.id === 'sp-connect') { startSpotifyPkce(); return; }
      if (t.id === 'sp-disconnect') { disconnectSpotify(); return; }
      if (t.id === 'sp-create-pl') { createSpotifyPlaylistFromCrate(); }
    });

    state.host.addEventListener('submit', function (e) {
      if (e.target.id === 'lab-mb-form') {
        e.preventDefault();
        runMusicBrainzSearch(state.mbQuery);
      }
    });

    state.host.addEventListener('input', function (e) {
      var t = e.target;
      if (t.id === 'lab-mix-title') {
        state.title = t.value;
        saveCrate();
        return;
      }
      if (t.id === 'lab-depth-slider') {
        state.depth = Number(t.value);
        var dv = document.getElementById('lab-depth-val');
        if (dv) dv.textContent = state.depth + '%';
        return;
      }
      if (t.id === 'lab-mb-input') { state.mbQuery = t.value; return; }
      if (t.id === 'lab-collector-text') { state.collectorText = t.value; return; }
      if (t.id === 'sp-client-id') { state.spClientId = t.value; return; }

      if (t.hasAttribute('data-parse-artist')) {
        var ai = Number(t.getAttribute('data-parse-artist'));
        if (state.parsedRows[ai]) state.parsedRows[ai].artist = t.value;
        return;
      }
      if (t.hasAttribute('data-parse-title')) {
        var ti = Number(t.getAttribute('data-parse-title'));
        if (state.parsedRows[ti]) state.parsedRows[ti].title = t.value;
      }
    });

    state.host.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-parse-toggle')) {
        var idx = Number(t.getAttribute('data-parse-toggle'));
        if (state.parsedRows[idx]) {
          state.parsedRows[idx].include = t.checked;
          render();
        }
        return;
      }
      if (t.id === 'lab-file-input' && t.files && t.files[0]) {
        var file = t.files[0];
        var reader = new FileReader();
        reader.onload = function () {
          state.collectorText = String(reader.result || '');
          parseCollectorText(state.collectorText);
          render();
        };
        reader.readAsText(file);
        return;
      }
      if (t.id === 'lab-json-import' && t.files && t.files[0]) {
        var jf = t.files[0];
        var jr = new FileReader();
        jr.onload = function () {
          try {
            var parsed = JSON.parse(String(jr.result || ''));
            var arr = Array.isArray(parsed) ? parsed : (parsed.tracks || parsed.crate);
            if (!Array.isArray(arr)) throw new Error('Invalid JSON');
            pushUndo();
            if (parsed.title) state.title = String(parsed.title);
            state.crate = arr.map(makeTrack);
            state.exportStatus = 'IMPORTED ' + state.crate.length + ' TRACKS';
            saveCrate();
            render();
          } catch (err) {
            state.exportStatus = 'IMPORT FAILED';
            renderExportStatus();
          }
        };
        jr.readAsText(jf);
      }
    });

    state.host.addEventListener('toggle', function (e) {
      if (e.target.id === 'acc-spotify') state.spOpen = e.target.open;
      if (e.target.id === 'acc-ref') state.refOpen = e.target.open;
    }, true);

    state.host.addEventListener('mouseover', function (e) {
      var dot = e.target.closest('[data-osc-track]');
      if (!dot) return;
      state.hoverTrackId = dot.getAttribute('data-osc-track');
      var ro = document.getElementById('lab-osc-readout');
      var tr = state.crate.find(function (item) { return item.id === state.hoverTrackId; });
      if (ro && tr) ro.textContent = String(state.crate.indexOf(tr) + 1).padStart(2, '0') + ' · ' + tr.artist + ' — ' + tr.title + ' [E' + tr.energy + ']';
    });

    state.host.addEventListener('keydown', function (e) {
      if (e.target && e.target.getAttribute && e.target.getAttribute('role') === 'tab') {
        var tabs = Array.from(state.host.querySelectorAll('.mode-tab'));
        var idx = tabs.indexOf(e.target);
        if (idx !== -1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
          e.preventDefault();
          var dir = e.key === 'ArrowRight' ? 1 : -1;
          var nextTab = tabs[(idx + dir + tabs.length) % tabs.length];
          state.mode = nextTab.getAttribute('data-lab-mode');
          render();
          var refocused = document.getElementById('tab-' + state.mode);
          if (refocused) refocused.focus();
        }
      }
    });
  }

  window.SideBLab = {
    mount: function (hostEl, conceptData) {
      if (!hostEl) return;
      state.host = hostEl;
      state.concept = conceptData || null;
      hydrateState();
      var hadCallback = handleSpotifyCallback();
      bindEvents();
      render();
      return hadCallback;
    }
  };
})();
