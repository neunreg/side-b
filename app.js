/* Side B — 1978 Braun / Matte Hi-Fi Receiver UI
 * Zero build step. Zero Google Fonts. Zero forced login.
 * Mounts finished Playlist Lab workbench from lab.js.
 */
(function () {
  'use strict';

  var STORAGE_THEME = 'sideb_theme_v3';
  var STORAGE_LAYOUT = 'sideb_layout_v3';

  var state = {
    view: 'directory',
    layout: 'grid',
    query: '',
    category: 'all',
    tags: new Set(),
    account: 'all',
    mode: 'all',
    sort: 'curated',
    drawerOpen: false,
    detailId: null,
    lastOpener: null
  };

  var data = {
    catalog: null,
    concept: null,
    platforms: [],
    filtered: []
  };

  var CAT_SHORT_LABELS = {
    'Maps & Graphs': 'MAPS',
    'Global Radio': 'RADIO',
    'Time & Mood': 'MOOD',
    'Recommendations': 'RECS',
    'Independent': 'INDIE',
    'Crate & Connections': 'CRATE'
  };

  /* 18 bespoke clean monochrome technical line-art icons (viewBox 0 0 24 24) */
  var RETRO_ICONS = {
    'every-noise-at-once':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<path d="M3 20h18M4 20V4"/>' +
        '<circle cx="7.5" cy="14" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="10.5" cy="10" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="11.5" cy="15.5" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="14.5" cy="7" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="15.5" cy="12.5" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="18.5" cy="9" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="18.5" cy="15.5" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="7.5" cy="8" r="0.9" fill="currentColor" stroke="none"/>' +
      '</svg>',
    'musicmap':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<path d="M12 6.2v4.3M12 10.5H5.5v4M12 10.5h6.5v4M12 10.5v4"/>' +
        '<circle cx="12" cy="4.8" r="1.6"/>' +
        '<circle cx="5.5" cy="16.2" r="1.6"/>' +
        '<circle cx="12" cy="16.2" r="1.6"/>' +
        '<circle cx="18.5" cy="16.2" r="1.6"/>' +
      '</svg>',
    'music-map':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">' +
        '<path d="M12 12L5.5 7M12 12L18.5 6.5M12 12L17.5 18M12 12L6 17.5"/>' +
        '<circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none"/>' +
        '<circle cx="5.5" cy="7" r="1.5"/>' +
        '<circle cx="18.5" cy="6.5" r="1.4"/>' +
        '<circle cx="17.5" cy="18" r="1.6"/>' +
        '<circle cx="6" cy="17.5" r="1.3"/>' +
      '</svg>',
    'radio-garden':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="8.5"/>' +
        '<ellipse cx="12" cy="12" rx="4.2" ry="8.5"/>' +
        '<path d="M3.7 12h16.6M5.2 7.6h13.6M5.2 16.4h13.6"/>' +
      '</svg>',
    'nts-radio':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">' +
        '<path d="M12 9.5L8.2 20M12 9.5L15.8 20M9.8 15.8h4.4M10.8 12.8h2.4"/>' +
        '<circle cx="12" cy="8.5" r="1.1" fill="currentColor" stroke="none"/>' +
        '<path d="M8.5 5.4a5 5 0 0 0 0 6.8M15.5 5.4a5 5 0 0 1 0 6.8"/>' +
        '<path d="M5.8 3.2a8.2 8.2 0 0 0 0 11.2M18.2 3.2a8.2 8.2 0 0 1 0 11.2"/>' +
      '</svg>',
    'somafm':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<rect x="2.8" y="5.2" width="18.4" height="13.6" rx="1"/>' +
        '<path d="M5 12c1.2-4 2.6-4 3.8 0s2.6 4 3.8 0 2.6-4 3.8 0 1.9 3 2.6 0"/>' +
        '<path d="M3.5 16h17" stroke-width="0.7" opacity="0.5"/>' +
      '</svg>',
    'radiooooo':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="6"/>' +
        '<circle cx="12" cy="12" r="4.5" stroke-width="0.8"/>' +
        '<path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>' +
        '<path d="M8.3 3.2l.8 1.8M15.7 3.2l-.8 1.8M3.2 8.3l1.8.8M3.2 15.7l1.8-.8M20.8 8.3l-1.8.8M20.8 15.7l-1.8-.8M8.3 20.8l.8-1.8M15.7 20.8l-.8-1.8" stroke-width="0.85"/>' +
        '<path d="M12 12L14.8 9.2" stroke-width="1.2"/>' +
      '</svg>',
    'poolsuite':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<rect x="2.8" y="6.2" width="18.4" height="11.6" rx="1"/>' +
        '<path d="M5.8 17.8l1.2-2.6h10l1.2 2.6"/>' +
        '<rect x="6.2" y="8.8" width="11.6" height="4.4" rx="0.5"/>' +
        '<circle cx="9" cy="11" r="1.2"/>' +
        '<circle cx="15" cy="11" r="1.2"/>' +
      '</svg>',
    '1001-albums-generator':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<rect x="4" y="4.8" width="3.5" height="14.4"/>' +
        '<rect x="8.8" y="4.8" width="3.5" height="14.4"/>' +
        '<path d="M13.8 5.4l3.3-.6 2.8 14.2-3.3.6z"/>' +
        '<path d="M5 7.8h1.5M9.8 7.8h1.5M15.2 8.2l1.4-.3"/>' +
      '</svg>',
    'gnoosic':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">' +
        '<circle cx="12" cy="8.5" r="4.8"/>' +
        '<circle cx="8.2" cy="14.8" r="4.8"/>' +
        '<circle cx="15.8" cy="14.8" r="4.8"/>' +
      '</svg>',
    'listenbrainz':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<path d="M4.5 18.5v-5M7.5 18.5v-9M10.5 18.5v-13M13.5 18.5v-7M16.5 18.5v-10M19.5 18.5v-4"/>' +
        '<path d="M2.8 20h18.4" stroke-width="0.9"/>' +
      '</svg>',
    'chosic':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<path d="M6.5 4.2v15.6M12 4.2v15.6M17.5 4.2v15.6"/>' +
        '<rect x="4.5" y="12.5" width="4" height="2.4" fill="var(--surface)"/>' +
        '<rect x="10" y="7" width="4" height="2.4" fill="var(--surface)"/>' +
        '<rect x="15.5" y="14.2" width="4" height="2.4" fill="var(--surface)"/>' +
      '</svg>',
    'soundcloud':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">' +
        '<path d="M3.5 14v-3M6 16v-7M8.5 17V7M11 19V5M13.5 17V7M16 18V6M18.5 15.5v-7M21 14v-4"/>' +
      '</svg>',
    'bandcamp-discover':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<circle cx="15" cy="12" r="5.5"/>' +
        '<circle cx="15" cy="12" r="1.4"/>' +
        '<rect x="3" y="5.6" width="11.2" height="12.8" fill="var(--surface)"/>' +
        '<path d="M5.2 9h5.6M5.2 12h3.6"/>' +
      '</svg>',
    'kexp':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<rect x="9" y="3.5" width="6" height="9.8" rx="3"/>' +
        '<path d="M9.6 7h4.8M9.6 9.5h4.8"/>' +
        '<path d="M6.4 11a5.6 5.6 0 0 0 11.2 0M12 16.6v3.8M8.6 20.4h6.8"/>' +
      '</svg>',
    'discogs':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="8.6"/>' +
        '<circle cx="12" cy="12" r="2.2"/>' +
        '<path d="M10.8 4.4c1.6.1 2.8 1.2 3.1 2.8l-2 .6c-.4-.9-1-1.3-1.8-1.4z"/>' +
        '<path d="M19.3 15.6c-.9 1.3-2.5 1.8-4 1.3l.5-2c1 .1 1.6-.2 2.1-.8z"/>' +
        '<path d="M5.2 16.2c-.8-1.4-.5-3 .6-4.1l1.5 1.5c-.6.8-.6 1.5-.3 2.2z"/>' +
      '</svg>',
    'whosampled':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<circle cx="6.8" cy="15.2" r="3.4"/>' +
        '<circle cx="6.8" cy="15.2" r="0.9" fill="currentColor" stroke="none"/>' +
        '<circle cx="17.2" cy="15.2" r="3.4"/>' +
        '<circle cx="17.2" cy="15.2" r="0.9" fill="currentColor" stroke="none"/>' +
        '<path d="M6.8 11C8.2 5.8 15.8 5.8 17.2 11"/>' +
        '<path d="M15.4 9.2l1.8 2 1.8-1.9"/>' +
      '</svg>',
    'rate-your-music':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">' +
        '<rect x="3.5" y="4.8" width="17" height="14.4" rx="0.5"/>' +
        '<path d="M3.5 9h17M6.5 12.6h8.5M6.5 15.8h6"/>' +
        '<path d="M17.2 12.5l.55 1.1 1.2.18-.88.85.2 1.2-1.07-.56-1.08.56.2-1.2-.88-.85 1.2-.18z" fill="currentColor" stroke="none"/>' +
      '</svg>',
    'default':
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="8.2"/>' +
        '<circle cx="12" cy="12" r="2.1"/>' +
      '</svg>'
  };

  /* ---------- Utilities ---------- */

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (typeof url !== 'string') return '#';
    var trimmed = url.trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : '#';
  }

  function padIndex(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function iconMarkup(id, sizeClass) {
    var svg = RETRO_ICONS[id] || RETRO_ICONS['default'];
    return '<span class="hw-icon' + (sizeClass ? ' ' + sizeClass : '') + '" aria-hidden="true">' + svg + '</span>';
  }

  function readStorage(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function writeStorage(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode safe */ }
  }

  /* ---------- Theme ---------- */

  function applyTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    writeStorage(STORAGE_THEME, next);

    var tc = document.getElementById('meta-theme-color');
    if (tc) tc.setAttribute('content', next === 'dark' ? '#1b1d1b' : '#d6d8d4');

    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = next === 'light' ? 'DARK' : 'LIGHT';
      btn.setAttribute('aria-pressed', String(next === 'dark'));
      btn.setAttribute('aria-label', next === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    }
  }

  /* ---------- Data Loading ---------- */

  function loadData() {
    var bundled = window.SIDE_B_DATA;
    if (window.location.protocol === 'file:' && bundled && bundled.platforms && bundled.concept) {
      return Promise.resolve({ catalog: bundled.platforms, concept: bundled.concept });
    }
    return Promise.all([
      fetch('./data/platforms.json').then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }),
      fetch('./data/concept-data.json').then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
    ])
      .then(function (results) {
        return { catalog: results[0], concept: results[1] };
      })
      .catch(function () {
        if (bundled && bundled.platforms && bundled.concept) {
          return { catalog: bundled.platforms, concept: bundled.concept };
        }
        throw new Error('Could not load data files.');
      });
  }

  /* ---------- Directory Filtering & Rendering ---------- */

  function hasActiveFilters() {
    return (
      state.query.trim().length > 0 ||
      state.category !== 'all' ||
      state.tags.size > 0 ||
      state.account !== 'all' ||
      state.mode !== 'all'
    );
  }

  function secondaryFilterCount() {
    var count = state.tags.size;
    if (state.account !== 'all') count += 1;
    if (state.mode !== 'all') count += 1;
    return count;
  }

  function computeFiltered() {
    var q = state.query.trim().toLowerCase();
    var list = data.platforms.filter(function (p) {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (state.account !== 'all' && p.accountRequired !== state.account) return false;
      if (state.mode !== 'all' && p.discoveryMode !== state.mode) return false;
      if (state.tags.size > 0) {
        var pTags = p.tags || [];
        var allMatch = true;
        state.tags.forEach(function (t) {
          if (pTags.indexOf(t) === -1) allMatch = false;
        });
        if (!allMatch) return false;
      }
      if (q) {
        var haystack = [
          p.name, p.tagline, p.description, p.category,
          (p.tags || []).join(' '), p.bestFor, p.domain, p.discoveryMode, p.yearOrOrigin
        ].join(' ').toLowerCase();
        if (haystack.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (state.sort === 'az') {
      list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    } else if (state.sort === 'featured') {
      list.sort(function (a, b) {
        if (a.featuredByUser !== b.featuredByUser) return a.featuredByUser ? -1 : 1;
        return a._curatedIndex - b._curatedIndex;
      });
    } else {
      list.sort(function (a, b) { return a._curatedIndex - b._curatedIndex; });
    }

    data.filtered = list;
  }

  function renderCategorySwitches() {
    var container = document.getElementById('category-pills');
    if (!container) return;

    var html = '<button type="button" class="cat-switch' + (state.category === 'all' ? ' is-active' : '') +
      '" data-cat="all" aria-pressed="' + (state.category === 'all') + '">' +
      '<span class="hw-dot" aria-hidden="true"></span><span>ALL</span></button>';

    (data.catalog.categories || []).forEach(function (cat) {
      var active = state.category === cat.name;
      var shortLabel = CAT_SHORT_LABELS[cat.name] || cat.name.toUpperCase();
      html += '<button type="button" class="cat-switch' + (active ? ' is-active' : '') +
        '" data-cat="' + escapeHtml(cat.name) + '" title="' + escapeHtml(cat.name) + '" aria-pressed="' + active + '">' +
        '<span class="hw-dot" aria-hidden="true"></span><span>' + escapeHtml(shortLabel) + '</span></button>';
    });

    container.innerHTML = html;
  }

  function renderSecondaryFilterChips() {
    var tagBox = document.getElementById('tag-chips');
    var accountBox = document.getElementById('account-chips');
    var modeBox = document.getElementById('mode-chips');

    if (tagBox) {
      tagBox.innerHTML = (data.catalog.tags || []).map(function (tag) {
        var active = state.tags.has(tag);
        return '<button type="button" class="filter-chip' + (active ? ' is-active' : '') +
          '" data-tag="' + escapeHtml(tag) + '" aria-pressed="' + active + '">' +
          escapeHtml(tag) + '</button>';
      }).join('');
    }

    if (accountBox) {
      var accounts = [
        { value: 'all', label: 'Any' },
        { value: 'No', label: 'None' },
        { value: 'Optional', label: 'Optional' },
        { value: 'Yes', label: 'Required' }
      ];
      accountBox.innerHTML = accounts.map(function (opt) {
        var active = state.account === opt.value;
        return '<button type="button" class="filter-chip' + (active ? ' is-active' : '') +
          '" data-account="' + escapeHtml(opt.value) + '" aria-pressed="' + active + '">' +
          escapeHtml(opt.label) + '</button>';
      }).join('');
    }

    if (modeBox) {
      var modesSet = new Set();
      data.platforms.forEach(function (p) { if (p.discoveryMode) modesSet.add(p.discoveryMode); });
      var modes = [{ value: 'all', label: 'Any' }].concat(
        Array.from(modesSet).sort().map(function (m) { return { value: m, label: m }; })
      );
      modeBox.innerHTML = modes.map(function (opt) {
        var active = state.mode === opt.value;
        return '<button type="button" class="filter-chip' + (active ? ' is-active' : '') +
          '" data-mode="' + escapeHtml(opt.value) + '" aria-pressed="' + active + '">' +
          escapeHtml(opt.label) + '</button>';
      }).join('');
    }
  }

  function renderActiveChipsAndStatus() {
    var activeBox = document.getElementById('active-chips');
    var resetBtn = document.getElementById('reset-filters');
    var badge = document.getElementById('filter-badge');
    var countEl = document.getElementById('result-count');
    var clearSearchBtn = document.getElementById('search-clear');

    if (clearSearchBtn) clearSearchBtn.hidden = state.query.length === 0;

    var chips = [];
    if (state.category !== 'all') chips.push({ kind: 'cat', value: state.category, label: CAT_SHORT_LABELS[state.category] || state.category });
    state.tags.forEach(function (t) { chips.push({ kind: 'tag', value: t, label: t }); });
    if (state.account !== 'all') chips.push({ kind: 'account', value: state.account, label: 'ACCT:' + state.account });
    if (state.mode !== 'all') chips.push({ kind: 'mode', value: state.mode, label: state.mode });

    if (activeBox) {
      activeBox.innerHTML = chips.map(function (c) {
        return '<span class="active-chip"><span>' + escapeHtml(c.label) + '</span>' +
          '<button type="button" data-remove-kind="' + c.kind + '" data-remove-value="' + escapeHtml(c.value) +
          '" aria-label="Remove ' + escapeHtml(c.label) + '">×</button></span>';
      }).join('');
    }

    if (resetBtn) resetBtn.hidden = !hasActiveFilters();

    var secCount = secondaryFilterCount();
    if (badge) {
      badge.textContent = secCount > 0 ? '(' + secCount + ')' : '';
      badge.hidden = secCount === 0;
    }

    if (countEl) {
      var shown = data.filtered.length;
      var total = data.platforms.length;
      countEl.textContent = shown === total ? '[' + total + ']' : '[' + shown + '/' + total + ']';
    }
  }

  function renderCard(p) {
    var url = safeUrl(p.url);
    var idx = padIndex(p._curatedIndex + 1);
    var dot = p.featuredByUser
      ? '<span class="core-dot" title="Core pick" aria-hidden="true"></span><span class="sr-only">Core pick</span>'
      : '';
    var tagsText = (p.tags || []).slice(0, 2).map(escapeHtml).join(' · ');

    return (
      '<article class="platform-card" data-card-open="' + escapeHtml(p.id) + '">' +
        '<div class="card-top">' +
          iconMarkup(p.id, '') +
          '<span class="card-num-group">' + dot + '<span>' + idx + '</span></span>' +
        '</div>' +
        '<div class="card-body">' +
          '<h2 class="card-title"><button type="button" class="card-title-btn" data-open-detail="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + '</button></h2>' +
          '<p class="card-tagline">' + escapeHtml(p.tagline) + '</p>' +
        '</div>' +
        '<div class="card-foot">' +
          '<span class="card-tags-line">' + tagsText + '</span>' +
          '<a class="card-ext-link" href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer" aria-label="Open ' + escapeHtml(p.name) + ' in new tab">↗</a>' +
        '</div>' +
      '</article>'
    );
  }

  function renderListRow(p) {
    var url = safeUrl(p.url);
    var idx = padIndex(p._curatedIndex + 1);
    var dot = p.featuredByUser
      ? '<span class="core-dot" title="Core pick" aria-hidden="true"></span><span class="sr-only">Core pick</span>'
      : '';

    return (
      '<div class="list-row" role="listitem" data-card-open="' + escapeHtml(p.id) + '">' +
        '<div class="list-num-cell"><span>' + idx + '</span>' + dot + '</div>' +
        '<div>' + iconMarkup(p.id, 'hw-icon-sm') + '</div>' +
        '<button type="button" class="list-name-btn" data-open-detail="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + '</button>' +
        '<div class="list-tagline list-col-tagline" title="' + escapeHtml(p.tagline) + '">' + escapeHtml(p.tagline) + '</div>' +
        '<div class="list-category list-col-category">' + escapeHtml(p.category) + '</div>' +
        '<a class="list-ext-link" href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer" aria-label="Open ' + escapeHtml(p.name) + ' in new tab">↗</a>' +
      '</div>'
    );
  }

  function renderDirectory() {
    computeFiltered();
    renderCategorySwitches();
    renderSecondaryFilterChips();
    renderActiveChipsAndStatus();

    var container = document.getElementById('catalog-container');
    var empty = document.getElementById('empty-state');
    if (!container || !empty) return;

    if (data.filtered.length === 0) {
      container.hidden = true;
      container.innerHTML = '';
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    container.hidden = false;

    if (state.layout === 'list') {
      container.className = 'catalog-list';
      container.setAttribute('role', 'list');
      container.innerHTML =
        '<div class="list-head" aria-hidden="true">' +
          '<span>No.</span><span></span><span>Name</span><span class="list-col-tagline">Summary</span><span class="list-col-category">Section</span><span></span>' +
        '</div>' +
        data.filtered.map(renderListRow).join('');
    } else {
      container.className = 'catalog-grid';
      container.removeAttribute('role');
      container.innerHTML = data.filtered.map(renderCard).join('');
    }
  }

  function setLayout(layout) {
    state.layout = layout === 'list' ? 'list' : 'grid';
    writeStorage(STORAGE_LAYOUT, state.layout);
    document.querySelectorAll('.layout-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-layout') === state.layout;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    renderDirectory();
  }

  function resetAllFilters() {
    state.query = '';
    state.category = 'all';
    state.tags.clear();
    state.account = 'all';
    state.mode = 'all';
    var input = document.getElementById('search-input');
    if (input) input.value = '';
    renderDirectory();
  }

  function toggleFilterDrawer(force) {
    var btn = document.getElementById('filters-toggle');
    var glyph = document.getElementById('filter-toggle-glyph');
    var drawer = document.getElementById('filter-drawer');
    if (!btn || !drawer) return;
    state.drawerOpen = typeof force === 'boolean' ? force : !state.drawerOpen;
    btn.setAttribute('aria-expanded', String(state.drawerOpen));
    drawer.hidden = !state.drawerOpen;
    if (glyph) glyph.textContent = state.drawerOpen ? '[-]' : '[+]';
  }

  /* ---------- Spec Sheet Detail Dialog (with real focus trap + scroll lock) ---------- */

  function lockBodyScroll() {
    var sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (sbw > 0) document.body.style.paddingRight = sbw + 'px';
  }

  function unlockBodyScroll() {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }

  function openDetail(platformId, openerEl) {
    var p = data.platforms.find(function (item) { return item.id === platformId; });
    if (!p) return;

    state.detailId = platformId;
    if (openerEl) state.lastOpener = openerEl;

    var drawer = document.getElementById('detail-drawer');
    var backdrop = document.getElementById('detail-backdrop');
    var body = document.getElementById('detail-body');
    var idxEl = document.getElementById('detail-index');
    var featEl = document.getElementById('detail-featured');
    var linkEl = document.getElementById('detail-open-link');

    if (idxEl) idxEl.textContent = 'SPEC ' + padIndex(p._curatedIndex + 1);
    if (featEl) featEl.hidden = !p.featuredByUser;
    if (linkEl) {
      linkEl.href = safeUrl(p.url);
      linkEl.setAttribute('aria-label', 'Open ' + p.name + ' in new tab');
    }

    if (body) {
      body.innerHTML =
        '<div class="detail-identity">' +
          iconMarkup(p.id, 'hw-icon-lg') +
          '<div>' +
            '<h2 class="detail-title" id="detail-title">' + escapeHtml(p.name) + '</h2>' +
            '<p class="detail-domain">' + escapeHtml(p.domain) + '</p>' +
          '</div>' +
        '</div>' +
        '<p class="detail-description">' + escapeHtml(p.description) + '</p>' +
        '<dl class="detail-ledger">' +
          '<dt>Section</dt><dd>' + escapeHtml(p.category) + '</dd>' +
          '<dt>Mode</dt><dd>' + escapeHtml(p.discoveryMode) + '</dd>' +
          '<dt>Account</dt><dd>' + escapeHtml(p.accountRequired) + '</dd>' +
          '<dt>Price</dt><dd>' + escapeHtml(p.price) + '</dd>' +
          '<dt>Best for</dt><dd>' + escapeHtml(p.bestFor) + '</dd>' +
          '<dt>Origin</dt><dd>' + escapeHtml(p.yearOrOrigin) + '</dd>' +
          '<dt>Tags</dt><dd>' + escapeHtml((p.tags || []).join(' · ')) + '</dd>' +
        '</dl>';
    }

    if (backdrop) backdrop.hidden = false;
    if (drawer) {
      drawer.hidden = false;
      var closeBtn = document.getElementById('detail-close');
      if (closeBtn) closeBtn.focus();
      else drawer.focus();
    }
    lockBodyScroll();
  }

  function closeDetail() {
    var drawer = document.getElementById('detail-drawer');
    var backdrop = document.getElementById('detail-backdrop');
    if (drawer) drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
    unlockBodyScroll();
    state.detailId = null;
    if (state.lastOpener && typeof state.lastOpener.focus === 'function') {
      state.lastOpener.focus();
      state.lastOpener = null;
    }
  }

  function trapFocusInDialog(e) {
    if (!state.detailId || e.key !== 'Tab') return;
    var drawer = document.getElementById('detail-drawer');
    if (!drawer) return;
    var focusables = Array.from(drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
    if (focusables.length === 0) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function stepDetail(delta) {
    var pool = data.filtered.length > 0 ? data.filtered : data.platforms;
    if (pool.length === 0) return;
    var cur = pool.findIndex(function (p) { return p.id === state.detailId; });
    var nextIdx = cur === -1 ? 0 : (cur + delta + pool.length) % pool.length;
    openDetail(pool[nextIdx].id, null);
  }

  /* ---------- View Routing ---------- */

  function setView(viewName, updateHash) {
    var next = viewName === 'lab' ? 'lab' : 'directory';
    state.view = next;

    var dirView = document.getElementById('directory-view');
    var labView = document.getElementById('lab-view');
    var footerSwitch = document.getElementById('footer-switch');

    if (dirView) dirView.hidden = next !== 'directory';
    if (labView) labView.hidden = next !== 'lab';

    document.querySelectorAll('[data-view-target]').forEach(function (btn) {
      var active = btn.getAttribute('data-view-target') === next;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (footerSwitch) footerSwitch.textContent = next === 'directory' ? 'LAB →' : '← INDEX';

    if (updateHash !== false) {
      var targetHash = next === 'lab' ? '#lab' : '#index';
      if (window.location.hash !== targetHash) {
        try { history.pushState({ view: next }, '', targetHash); } catch (e) { /* ignore */ }
      }
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---------- Event Binding ---------- */

  function bindEvents() {
    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        applyTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
      });
    }

    var brandHome = document.getElementById('brand-home');
    if (brandHome) {
      brandHome.addEventListener('click', function (e) {
        e.preventDefault();
        setView('directory');
      });
    }

    document.querySelectorAll('[data-view-target]').forEach(function (btn) {
      btn.addEventListener('click', function () { setView(btn.getAttribute('data-view-target')); });
    });

    var footerSwitch = document.getElementById('footer-switch');
    if (footerSwitch) {
      footerSwitch.addEventListener('click', function () {
        setView(state.view === 'directory' ? 'lab' : 'directory');
      });
    }

    var searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value;
        renderDirectory();
      });
    }

    var searchClear = document.getElementById('search-clear');
    if (searchClear) {
      searchClear.addEventListener('click', function () {
        state.query = '';
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        renderDirectory();
      });
    }

    var filtersToggle = document.getElementById('filters-toggle');
    if (filtersToggle) filtersToggle.addEventListener('click', function () { toggleFilterDrawer(); });

    var resetBtn = document.getElementById('reset-filters');
    if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);

    var emptyReset = document.getElementById('empty-reset');
    if (emptyReset) emptyReset.addEventListener('click', resetAllFilters);

    var sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        renderDirectory();
      });
    }

    document.querySelectorAll('.layout-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { setLayout(btn.getAttribute('data-layout')); });
    });

    var randomBtn = document.getElementById('random-pick');
    if (randomBtn) {
      randomBtn.addEventListener('click', function () {
        var pool = data.filtered.length > 0 ? data.filtered : data.platforms;
        if (pool.length === 0) return;
        openDetail(pool[Math.floor(Math.random() * pool.length)].id, randomBtn);
      });
    }

    document.addEventListener('click', function (e) {
      if (state.view !== 'directory' && !e.target.closest('#detail-drawer')) return;

      var catBtn = e.target.closest('[data-cat]');
      if (catBtn) { state.category = catBtn.getAttribute('data-cat'); renderDirectory(); return; }

      var tagBtn = e.target.closest('[data-tag]');
      if (tagBtn) {
        var tag = tagBtn.getAttribute('data-tag');
        if (state.tags.has(tag)) state.tags.delete(tag); else state.tags.add(tag);
        renderDirectory();
        return;
      }

      var accBtn = e.target.closest('[data-account]');
      if (accBtn) { state.account = accBtn.getAttribute('data-account'); renderDirectory(); return; }

      var modeBtn = e.target.closest('[data-mode]');
      if (modeBtn) { state.mode = modeBtn.getAttribute('data-mode'); renderDirectory(); return; }

      var removeBtn = e.target.closest('[data-remove-kind]');
      if (removeBtn) {
        var kind = removeBtn.getAttribute('data-remove-kind');
        var val = removeBtn.getAttribute('data-remove-value');
        if (kind === 'cat') state.category = 'all';
        else if (kind === 'tag') state.tags.delete(val);
        else if (kind === 'account') state.account = 'all';
        else if (kind === 'mode') state.mode = 'all';
        renderDirectory();
        return;
      }

      var openBtn = e.target.closest('[data-open-detail]');
      if (openBtn) { openDetail(openBtn.getAttribute('data-open-detail'), openBtn); return; }

      var cardOpen = e.target.closest('[data-card-open]');
      if (cardOpen && !e.target.closest('a')) {
        openDetail(cardOpen.getAttribute('data-card-open'), cardOpen.querySelector('[data-open-detail]') || cardOpen);
      }
    });

    var closeBtn = document.getElementById('detail-close');
    var backdrop = document.getElementById('detail-backdrop');
    var prevBtn = document.getElementById('detail-prev');
    var nextBtn = document.getElementById('detail-next');
    if (closeBtn) closeBtn.addEventListener('click', closeDetail);
    if (backdrop) backdrop.addEventListener('click', closeDetail);
    if (prevBtn) prevBtn.addEventListener('click', function () { stepDetail(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepDetail(1); });

    document.addEventListener('keydown', function (e) {
      trapFocusInDialog(e);

      var tag = (e.target && e.target.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (state.view === 'directory' && !state.detailId && searchInput) {
          e.preventDefault();
          searchInput.focus();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (state.detailId) { e.preventDefault(); closeDetail(); }
        else if (state.drawerOpen && state.view === 'directory') { e.preventDefault(); toggleFilterDrawer(false); }
        else if (document.activeElement === searchInput && state.query) {
          e.preventDefault();
          state.query = '';
          searchInput.value = '';
          renderDirectory();
        }
      }
    });

    function syncViewFromHash() {
      if (window.location.hash === '#lab') setView('lab', false);
      else setView('directory', false);
    }
    window.addEventListener('hashchange', syncViewFromHash);
    window.addEventListener('popstate', syncViewFromHash);
  }

  /* ---------- Init ---------- */

  function init() {
    applyTheme(readStorage(STORAGE_THEME) === 'dark' ? 'dark' : 'light');

    state.layout = readStorage(STORAGE_LAYOUT) === 'list' ? 'list' : 'grid';
    document.querySelectorAll('.layout-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-layout') === state.layout;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    bindEvents();

    loadData()
      .then(function (loaded) {
        data.catalog = loaded.catalog;
        data.concept = loaded.concept;
        data.platforms = (loaded.catalog.platforms || []).map(function (p, i) {
          return Object.assign({}, p, { _curatedIndex: i });
        });

        var footerLeft = document.getElementById('footer-left');
        if (footerLeft) {
          footerLeft.textContent = 'SIDE B · ' + data.platforms.length + ' MODULES · NO ADS';
        }

        renderDirectory();

        var labHost = document.getElementById('lab-content');
        var hadSpCallback = false;
        if (window.SideBLab && labHost) {
          hadSpCallback = window.SideBLab.mount(labHost, data.concept);
        }

        if (hadSpCallback || window.location.hash === '#lab') {
          setView('lab', false);
        } else {
          setView('directory', false);
        }
      })
      .catch(function (err) {
        var countEl = document.getElementById('result-count');
        if (countEl) countEl.textContent = '[ERR]';
        var container = document.getElementById('catalog-container');
        if (container) {
          container.innerHTML = '<div class="empty-state"><p class="empty-copy">' + escapeHtml(err.message) + '</p></div>';
        }
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
