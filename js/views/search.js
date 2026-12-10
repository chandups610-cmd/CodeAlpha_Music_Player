/**
 * ============================================================================
 * Search View (#search, #search/<query>)
 * AuraWave Music Player
 *
 * Implements 250ms debounced live search, hash query sync, top result card,
 * grouped results (Songs, Artists, Albums, Playlists), filter chips,
 * recent searches via AuraAPI, "Browse all" categories, and the full
 * paginated/sortable/filterable "All songs" track table.
 * ============================================================================
 */

window.AuraViews = window.AuraViews || {};

window.AuraViews.search = {
  title: 'Search',

  async render(params = {}) {
    const rawQuery = params && params.query ? decodeURIComponent(params.query) : '';

    // DOM Builder Helpers (strictly textContent, never innerHTML with data)
    const createEl = (tag, className = '', text = null) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== null && text !== undefined) node.textContent = String(text);
      return node;
    };

    const createIcon = (faClass) => {
      const i = document.createElement('i');
      i.className = faClass;
      i.setAttribute('aria-hidden', 'true');
      return i;
    };

    const clearNode = (node) => {
      while (node.firstChild) {
        node.removeChild(node.firstChild);
      }
    };

    const renderInlineError = (targetEl, message, onRetry) => {
      clearNode(targetEl);
      const box = createEl('div', 'search-error-box');
      const iconEl = createIcon('fa-solid fa-circle-exclamation');
      const msgEl = createEl('p', 'search-error-text', message || 'Failed to load content.');
      const retryBtn = createEl('button', 'btn btn-secondary btn-sm search-retry-btn', 'Retry');
      retryBtn.type = 'button';
      retryBtn.prepend(createIcon('fa-solid fa-rotate-right'), document.createTextNode(' '));
      retryBtn.addEventListener('click', onRetry);
      box.append(iconEl, msgEl, retryBtn);
      targetEl.appendChild(box);
    };

    const markPlaying = (root) => {
      if (window.NowPlayingMarker && typeof window.NowPlayingMarker.apply === 'function') {
        window.NowPlayingMarker.apply(root || container);
      }
    };

    const container = createEl('div', 'view-page view-search-container');

    // Visually hidden page heading for accessibility & router semantics
    const h1 = createEl('h1', 'sr-only', 'Search');
    container.appendChild(h1);

    // ------------------------------------------------------------------------
    // Header: Search Box + Filter Chips (visible only when query exists)
    // ------------------------------------------------------------------------
    const header = createEl('div', 'search-page-header');
    const inputBox = createEl('div', 'search-input-box');
    inputBox.setAttribute('role', 'search');

    const searchIcon = createIcon('fa-solid fa-magnifying-glass search-icon');
    const input = createEl('input', 'search-main-input');
    input.type = 'search';
    input.id = 'search-page-input';
    input.placeholder = 'What do you want to play?';
    input.value = rawQuery;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', 'Search songs, artists, albums, and playlists');

    const clearBtn = createEl('button', 'btn-clear-search');
    clearBtn.type = 'button';
    clearBtn.id = 'btn-clear-search';
    clearBtn.setAttribute('aria-label', 'Clear search text');
    clearBtn.style.display = rawQuery.trim() ? 'flex' : 'none';
    clearBtn.appendChild(createIcon('fa-solid fa-xmark'));

    inputBox.append(searchIcon, input, clearBtn);
    header.appendChild(inputBox);

    // Filter Chips Bar (All, Songs, Artists, Albums, Playlists)
    const chipsBar = createEl('div', 'search-chips-bar');
    chipsBar.id = 'search-chips-bar';
    chipsBar.setAttribute('role', 'toolbar');
    chipsBar.setAttribute('aria-label', 'Search result filters');
    chipsBar.style.display = rawQuery.trim() ? 'flex' : 'none';

    const FILTER_OPTIONS = [
      { id: 'all', label: 'All' },
      { id: 'tracks', label: 'Songs' },
      { id: 'artists', label: 'Artists' },
      { id: 'albums', label: 'Albums' },
      { id: 'playlists', label: 'Playlists' }
    ];

    let activeFilter = 'all';
    const filterButtons = [];

    FILTER_OPTIONS.forEach((opt) => {
      const btn = createEl('button', `filter-chip${opt.id === activeFilter ? ' active' : ''}`, opt.label);
      btn.type = 'button';
      btn.setAttribute('data-filter', opt.id);
      btn.setAttribute('aria-pressed', opt.id === activeFilter ? 'true' : 'false');
      btn.addEventListener('click', () => {
        activeFilter = opt.id;
        filterButtons.forEach((b) => {
          const isAct = b.getAttribute('data-filter') === activeFilter;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        });
        renderFilteredUI();
      });
      filterButtons.push(btn);
      chipsBar.appendChild(btn);
    });

    header.appendChild(chipsBar);
    container.appendChild(header);

    // ------------------------------------------------------------------------
    // State 1: Empty-Query Content (Recent Searches, Browse All, All Songs)
    // ------------------------------------------------------------------------
    const emptyView = createEl('div', 'search-empty-state-view');
    emptyView.id = 'search-empty-state-view';
    emptyView.style.display = rawQuery.trim() ? 'none' : 'block';

    // 1. Recent Searches section
    const recentsWrap = createEl('section', 'search-recents-wrap');
    recentsWrap.id = 'search-recents-wrap';
    emptyView.appendChild(recentsWrap);

    // 2. Browse All Categories section
    const browseSection = createEl('section', 'browse-categories-section');
    browseSection.id = 'browse-categories-section';
    const browseHeading = createEl('h2', 'browse-heading search-section-title', 'Browse all');
    const categoriesGrid = createEl('div', 'category-cards-grid');
    categoriesGrid.id = 'category-cards-grid';
    browseSection.append(browseHeading, categoriesGrid);
    emptyView.appendChild(browseSection);

    // 3. All Songs section
    const allSongsSection = createEl('section', 'search-all-songs-section');
    allSongsSection.id = 'search-all-songs-section';

    const allSongsHeader = createEl('div', 'all-songs-header');
    const allSongsTitleWrap = createEl('div', 'all-songs-title-wrap');
    const allSongsHeading = createEl('h2', 'search-section-title all-songs-title', 'All songs');
    allSongsTitleWrap.appendChild(allSongsHeading);

    const allSongsControls = createEl('div', 'all-songs-controls');

    // Sort dropdown
    const sortWrap = createEl('div', 'all-songs-sort-wrap');
    const sortLabel = createEl('label', 'sr-only', 'Sort all songs by');
    sortLabel.setAttribute('for', 'search-all-songs-sort');
    const sortSelect = createEl('select', 'dropdown-select all-songs-sort-select');
    sortSelect.id = 'search-all-songs-sort';
    sortSelect.setAttribute('aria-label', 'Sort songs');
    [
      { value: 'title', label: 'Title A-Z' },
      { value: 'artist', label: 'Artist' },
      { value: 'recent', label: 'Recently added' }
    ].forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      sortSelect.appendChild(o);
    });
    sortWrap.append(sortLabel, sortSelect);

    // Play & Shuffle buttons
    const allPlayBtn = createEl('button', 'btn-play-hero all-songs-play-btn');
    allPlayBtn.type = 'button';
    allPlayBtn.setAttribute('aria-label', 'Play all songs');
    allPlayBtn.setAttribute('title', 'Play all songs');
    allPlayBtn.setAttribute('data-play-context', 'true');
    allPlayBtn.setAttribute('data-context-ids', '');
    allPlayBtn.appendChild(createIcon('fa-solid fa-play'));

    const allShuffleBtn = createEl('button', 'icon-btn all-songs-shuffle-btn');
    allShuffleBtn.type = 'button';
    allShuffleBtn.setAttribute('aria-label', 'Shuffle all songs');
    allShuffleBtn.setAttribute('title', 'Shuffle');
    allShuffleBtn.appendChild(createIcon('fa-solid fa-shuffle'));

    allSongsControls.append(sortWrap, allPlayBtn, allShuffleBtn);
    allSongsHeader.append(allSongsTitleWrap, allSongsControls);

    // Genre/Mood filter chips row
    const genreChipsRow = createEl('div', 'all-songs-genre-chips');
    genreChipsRow.id = 'all-songs-genre-chips';
    genreChipsRow.setAttribute('role', 'toolbar');
    genreChipsRow.setAttribute('aria-label', 'Filter all songs by mood or genre');

    const allSongsTableWrap = createEl('div', 'all-songs-table-wrap');
    allSongsTableWrap.id = 'all-songs-table-wrap';

    const allSongsFooter = createEl('div', 'all-songs-footer');
    const showMoreBtn = createEl('button', 'btn btn-secondary btn-show-more', 'Show more');
    showMoreBtn.type = 'button';
    showMoreBtn.style.display = 'none';
    allSongsFooter.appendChild(showMoreBtn);

    allSongsSection.append(allSongsHeader, genreChipsRow, allSongsTableWrap, allSongsFooter);
    emptyView.appendChild(allSongsSection);

    container.appendChild(emptyView);

    // ------------------------------------------------------------------------
    // State 2: Live Search Results Container
    // ------------------------------------------------------------------------
    const resultsView = createEl('div', 'search-results-view');
    resultsView.id = 'search-results-view';
    resultsView.style.display = rawQuery.trim() ? 'block' : 'none';

    const ariaAnnouncer = createEl('div', 'sr-only');
    ariaAnnouncer.setAttribute('aria-live', 'polite');

    const resultsContent = createEl('div', 'search-results-content');
    resultsContent.id = 'search-results-content';

    resultsView.append(ariaAnnouncer, resultsContent);
    container.appendChild(resultsView);

    // ------------------------------------------------------------------------
    // Section 1: Recent Searches (via AuraAPI)
    // ------------------------------------------------------------------------
    const renderRecentsUI = async () => {
      try {
        const res = await AuraAPI.get('/me/searches');
        const recents = Array.isArray(res?.items) ? res.items : [];
        clearNode(recentsWrap);
        if (!recents.length) {
          recentsWrap.style.display = 'none';
          return;
        }
        recentsWrap.style.display = 'block';

        const rHeader = createEl('div', 'recents-header');
        const rTitle = createEl('h2', 'recents-title search-section-title', 'Recent searches');
        const clearAllBtn = createEl('button', 'btn-clear-recents', 'Clear all');
        clearAllBtn.type = 'button';
        clearAllBtn.id = 'btn-clear-all-recents';
        clearAllBtn.addEventListener('click', async () => {
          try {
            await AuraAPI.delete('/me/searches');
            clearNode(recentsWrap);
            recentsWrap.style.display = 'none';
          } catch (err) {}
        });
        rHeader.append(rTitle, clearAllBtn);

        const pillsRow = createEl('div', 'recents-pills-row');
        recents.slice(0, 8).forEach((q) => {
          const pill = createEl('div', 'recent-pill');
          pill.setAttribute('data-query', q);
          pill.setAttribute('tabindex', '0');
          pill.setAttribute('role', 'button');

          const pillText = createEl('span', 'pill-text', q);
          const removeBtn = createEl('button', 'pill-remove-btn');
          removeBtn.type = 'button';
          removeBtn.setAttribute('aria-label', `Remove ${q} from recent searches`);
          removeBtn.appendChild(createIcon('fa-solid fa-xmark'));

          removeBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            try {
              await AuraAPI.delete(`/me/searches?q=${encodeURIComponent(q)}`);
              renderRecentsUI();
            } catch (err) {}
          });

          const openRecent = () => {
            input.value = q;
            triggerSearch(q);
          };

          pill.addEventListener('click', (e) => {
            if (e.target.closest('.pill-remove-btn')) return;
            openRecent();
          });
          pill.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              if (e.target.closest('.pill-remove-btn')) return;
              e.preventDefault();
              openRecent();
            }
          });

          pill.append(createIcon('fa-solid fa-clock-rotate-left recent-icon'), pillText, removeBtn);
          pillsRow.appendChild(pill);
        });

        recentsWrap.append(rHeader, pillsRow);
      } catch (e) {
        clearNode(recentsWrap);
        recentsWrap.style.display = 'none';
      }
    };

    // ------------------------------------------------------------------------
    // Section 2: Browse All Categories + Genre Chips (via AuraAPI)
    // ------------------------------------------------------------------------
    let loadedCategories = [];
    let activeGenre = 'all';

    const renderGenreChips = () => {
      clearNode(genreChipsRow);
      const chipsData = [{ id: 'all', name: 'All' }, ...loadedCategories];
      chipsData.forEach((cat) => {
        const chip = createEl('button', `genre-chip${activeGenre === cat.id ? ' active' : ''}`, cat.name);
        chip.type = 'button';
        chip.setAttribute('data-genre-id', cat.id);
        chip.setAttribute('aria-pressed', activeGenre === cat.id ? 'true' : 'false');
        chip.addEventListener('click', () => {
          if (activeGenre === cat.id) return;
          activeGenre = cat.id;
          renderGenreChips();
          if (activeGenre === 'all') {
            loadAllSongs(true);
          } else {
            loadCategorySongs(cat);
          }
        });
        genreChipsRow.appendChild(chip);
      });
    };

    const renderCategories = async () => {
      clearNode(categoriesGrid);
      for (let i = 0; i < 6; i++) {
        categoriesGrid.appendChild(createEl('div', 'category-card skeleton-card'));
      }

      try {
        const catRes = await AuraAPI.get('/browse/categories?limit=50');
        const categories = Array.isArray(catRes?.items) ? catRes.items : (Array.isArray(catRes?.categories) ? catRes.categories : []);
        loadedCategories = categories;

        clearNode(categoriesGrid);
        if (!categories.length) {
          const msg = createEl('p', 'search-muted-note', 'No categories available right now.');
          categoriesGrid.appendChild(msg);
        } else {
          categories.forEach((cat) => {
            const card = createEl('div', 'category-card');
            card.style.background = cat.color || 'linear-gradient(135deg, #6366f1, #a855f7)';
            card.setAttribute('data-cat-id', cat.id);
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `Explore ${cat.name}`);

            const nameEl = createEl('span', 'category-card-name', cat.name);
            card.appendChild(nameEl);

            if (cat.image || cat.cover) {
              const img = document.createElement('img');
              img.src = cat.image || cat.cover;
              img.alt = '';
              img.className = 'category-card-img';
              img.loading = 'lazy';
              card.appendChild(img);
            }

            const openCat = () => {
              window.location.hash = `#category/${encodeURIComponent(cat.id)}`;
            };

            card.addEventListener('click', openCat);
            card.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openCat();
              }
            });

            categoriesGrid.appendChild(card);
          });
        }

        renderGenreChips();
      } catch (err) {
        renderInlineError(categoriesGrid, err?.message || 'Could not load categories.', renderCategories);
        renderGenreChips();
      }
    };

    // ------------------------------------------------------------------------
    // Section 3: All Songs List (Paged GET /tracks/all + Genre Chip Filter)
    // ------------------------------------------------------------------------
    const PAGE_SIZE = 20;
    let currentSort = 'title';
    let allTracks = [];
    let allTotal = 0;
    let allSongsSeq = 0;
    let isLoadingMore = false;

    const sortLocalList = (list, sort) => {
      const copy = [...list];
      if (sort === 'artist') {
        copy.sort((a, b) => String(a.artist || '').localeCompare(String(b.artist || '')) || String(a.title || '').localeCompare(String(b.title || '')));
      } else if (sort === 'recent') {
        copy.sort((a, b) => String(b.releaseDate || '').localeCompare(String(a.releaseDate || '')) || (Number(b.id) - Number(a.id)));
      } else {
        copy.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
      }
      return copy;
    };

    const renderSongsSkeleton = (targetEl, count = 5) => {
      clearNode(targetEl);
      const wrap = createEl('div', 'skeleton-songs-col');
      for (let i = 0; i < count; i++) {
        wrap.appendChild(createEl('div', 'skeleton-row'));
      }
      targetEl.appendChild(wrap);
    };

    const updateAllSongsUI = (headerLabel) => {
      allSongsHeading.textContent = `${headerLabel} (${allTotal})`;
      allPlayBtn.setAttribute('data-context-ids', allTracks.map(t => t.id).join(','));
      const hasPlayable = allTracks.length > 0;
      allPlayBtn.disabled = !hasPlayable;
      allShuffleBtn.disabled = !hasPlayable;

      clearNode(allSongsTableWrap);

      if (allTotal === 0 && activeGenre === 'all') {
        const emptyState = createEl('div', 'empty-state');
        emptyState.append(
          createIcon('fa-solid fa-music'),
          createEl('h3', '', 'No songs yet. Add songs to your songs data file.')
        );
        allSongsTableWrap.appendChild(emptyState);
        showMoreBtn.style.display = 'none';
        markPlaying(allSongsSection);
        return;
      }

      if (!allTracks.length) {
        const emptyCat = createEl('div', 'empty-state');
        const showAllBtn = createEl('button', 'btn btn-secondary btn-sm', 'Show all songs');
        showAllBtn.type = 'button';
        showAllBtn.addEventListener('click', () => {
          activeGenre = 'all';
          renderGenreChips();
          loadAllSongs(true);
        });
        emptyCat.append(
          createIcon('fa-solid fa-compact-disc'),
          createEl('p', '', 'No songs match this category yet.'),
          showAllBtn
        );
        allSongsTableWrap.appendChild(emptyCat);
        showMoreBtn.style.display = 'none';
        markPlaying(allSongsSection);
        return;
      }

      const contextUri = activeGenre === 'all' ? 'aura:all' : `category:${activeGenre}`;
      const table = window.renderTrackTable
        ? window.renderTrackTable(allTracks, { context_uri: contextUri, showAlbum: true })
        : createEl('div');
      allSongsTableWrap.appendChild(table);

      const hasMore = activeGenre === 'all' && allTracks.length < allTotal;
      showMoreBtn.style.display = hasMore ? 'inline-flex' : 'none';
      showMoreBtn.disabled = false;
      showMoreBtn.textContent = hasMore ? `Show more (${allTotal - allTracks.length} remaining)` : 'Show more';

      markPlaying(allSongsSection);
    };

    const loadAllSongs = async (reset = true) => {
      const seq = ++allSongsSeq;
      if (reset) {
        allTracks = [];
        allTotal = 0;
        showMoreBtn.style.display = 'none';
        renderSongsSkeleton(allSongsTableWrap, 6);
      }

      try {
        const offset = reset ? 0 : allTracks.length;
        const res = await AuraAPI.get(`/tracks/all?limit=${PAGE_SIZE}&offset=${offset}&sort=${encodeURIComponent(currentSort)}`);
        if (seq !== allSongsSeq || activeGenre !== 'all') return;

        const items = Array.isArray(res?.items) ? res.items : [];
        allTotal = typeof res?.total === 'number' ? res.total : items.length;
        allTracks = reset ? items : [...allTracks, ...items];

        updateAllSongsUI('All songs');
      } catch (err) {
        if (seq !== allSongsSeq) return;
        showMoreBtn.style.display = 'none';
        renderInlineError(allSongsTableWrap, err?.message || 'Failed to load songs.', () => loadAllSongs(true));
      } finally {
        isLoadingMore = false;
      }
    };

    const loadCategorySongs = async (cat) => {
      const seq = ++allSongsSeq;
      allTracks = [];
      allTotal = 0;
      showMoreBtn.style.display = 'none';
      renderSongsSkeleton(allSongsTableWrap, 4);

      try {
        const res = await AuraAPI.get(`/browse/categories/${encodeURIComponent(cat.id)}?limit=50`);
        if (seq !== allSongsSeq || activeGenre !== cat.id) return;

        const rawItems = Array.isArray(res?.tracks?.items) ? res.tracks.items : [];
        allTracks = sortLocalList(rawItems, currentSort);
        allTotal = typeof res?.tracks?.total === 'number' ? res.tracks.total : allTracks.length;

        updateAllSongsUI(cat.name);
      } catch (err) {
        if (seq !== allSongsSeq) return;
        renderInlineError(allSongsTableWrap, err?.message || `Failed to load ${cat.name} songs.`, () => loadCategorySongs(cat));
      }
    };

    sortSelect.addEventListener('change', () => {
      currentSort = sortSelect.value || 'title';
      if (activeGenre === 'all') {
        loadAllSongs(true);
      } else {
        allTracks = sortLocalList(allTracks, currentSort);
        const catObj = loadedCategories.find(c => c.id === activeGenre);
        updateAllSongsUI(catObj ? catObj.name : 'Filtered songs');
      }
    });

    showMoreBtn.addEventListener('click', () => {
      if (isLoadingMore || activeGenre !== 'all') return;
      isLoadingMore = true;
      showMoreBtn.disabled = true;
      showMoreBtn.textContent = 'Loading...';
      loadAllSongs(false);
    });

    allPlayBtn.addEventListener('click', async () => {
      if (!allTracks.length) return;
      const pb = window.Playback;
      const curState = pb && pb.getState ? pb.getState() : {};
      const ids = allTracks.map(t => String(t.id));
      const isCurrentInList = curState.currentSong && ids.includes(String(curState.currentSong.id));

      if (isCurrentInList && pb && typeof pb.togglePlayPause === 'function') {
        pb.togglePlayPause();
        return;
      }

      try {
        const contextUri = activeGenre === 'all' ? 'aura:all' : `category:${activeGenre}`;
        await AuraAPI.put('/me/player/play', {
          context_uri: contextUri,
          offset: { position: 0, uri: `aura:track:${allTracks[0].id}` }
        });
      } catch (err) {
        if (pb) {
          pb.setQueue(allTracks.map(t => t.id), 0);
          pb.playSong(allTracks[0]);
        }
      }
    });

    allShuffleBtn.addEventListener('click', async () => {
      if (!allTracks.length) return;
      const randIdx = Math.floor(Math.random() * allTracks.length);
      try {
        await AuraAPI.put('/me/player/shuffle?state=true');
        const contextUri = activeGenre === 'all' ? 'aura:all' : `category:${activeGenre}`;
        await AuraAPI.put('/me/player/play', {
          context_uri: contextUri,
          offset: { position: randIdx, uri: `aura:track:${allTracks[randIdx].id}` }
        });
      } catch (err) {
        if (window.Playback) {
          window.Playback.setShuffle(true);
          window.Playback.setQueue(allTracks.map(t => t.id), randIdx);
          window.Playback.playSong(allTracks[randIdx]);
        }
      }
    });

    // ------------------------------------------------------------------------
    // Section 4: Live Search Results (never called with empty query)
    // ------------------------------------------------------------------------
    let currentResults = null;
    let searchSeq = 0;

    const renderSearchSkeleton = () => {
      clearNode(resultsContent);
      const loader = createEl('div', 'search-skeleton-loader');
      loader.setAttribute('aria-hidden', 'true');
      const row = createEl('div', 'skeleton-top-songs-row');
      row.appendChild(createEl('div', 'skeleton-card skeleton-top-card'));
      const col = createEl('div', 'skeleton-songs-col');
      for (let i = 0; i < 4; i++) {
        col.appendChild(createEl('div', 'skeleton-row'));
      }
      row.appendChild(col);
      loader.appendChild(row);
      resultsContent.appendChild(loader);
    };

    const renderFilteredUI = () => {
      if (!currentResults) return;
      clearNode(resultsContent);

      const tracks = currentResults.tracks?.items || [];
      const artists = currentResults.artists?.items || [];
      const albums = currentResults.albums?.items || [];
      const playlists = currentResults.playlists?.items || [];
      const total =
        (currentResults.tracks?.total || 0) +
        (currentResults.artists?.total || 0) +
        (currentResults.albums?.total || 0) +
        (currentResults.playlists?.total || 0);

      ariaAnnouncer.textContent = `${total} results found for ${input.value.trim()}`;

      if (total === 0) {
        const noRes = createEl('div', 'no-results-box no-results-state');
        const iconWrap = createEl('div', 'no-results-icon-wrap');
        iconWrap.appendChild(createIcon('fa-solid fa-magnifying-glass no-results-icon'));
        const heading = createEl('h2', '', `No results for "${input.value.trim()}"`);
        const hint = createEl('p', 'no-results-hint', 'Please check your spelling, or try searching for a different artist, track or album.');
        const browseLink = createEl('a', 'btn btn-primary btn-browse-all-songs', 'Browse all songs');
        browseLink.href = '#search';
        browseLink.addEventListener('click', (e) => {
          e.preventDefault();
          input.value = '';
          input.focus({ preventScroll: true });
          triggerSearch('');
        });
        noRes.append(iconWrap, heading, hint, browseLink);
        resultsContent.appendChild(noRes);
        markPlaying(resultsContent);
        return;
      }

      if (activeFilter === 'all') {
        const topResultWrap = createEl('div', 'search-top-songs-row search-top-and-songs-grid');

        const topItem = tracks[0] || artists[0] || albums[0] || playlists[0];
        if (topItem) {
          const isArt = topItem.type === 'artist' || Boolean(topItem.monthlyListeners || topItem.genres);
          const isAlb = topItem.type === 'album' || Boolean(topItem.total_tracks || topItem.trackIds);
          const isPl = topItem.type === 'playlist' || Boolean(topItem.songIds);
          const isSong = !isArt && !isAlb && !isPl;
          const badgeText = isArt ? 'Artist' : (isAlb ? 'Album' : (isPl ? 'Playlist' : 'Song'));
          const titleText = topItem.name || topItem.title || 'Untitled';
          const subText = isArt
            ? `${Number(topItem.monthlyListeners || 1200000).toLocaleString()} listeners`
            : (isAlb
              ? (topItem.artist || 'Album')
              : (isPl
                ? `${topItem.tracks?.total ?? topItem.songIds?.length ?? 0} songs`
                : (topItem.artist || 'Song')));

          const topCol = createEl('div', 'top-result-col');
          topCol.appendChild(createEl('h2', 'search-section-title', 'Top result'));

          const topCard = createEl('div', `top-result-card${isArt ? ' artist' : ''}`);
          topCard.setAttribute('role', 'button');
          topCard.setAttribute('tabindex', '0');
          if (isSong && topItem.id !== undefined) {
            topCard.setAttribute('data-song-id', String(topItem.id));
          }

          const thumbWrap = createEl('div', 'top-result-thumb-wrap');
          const img = document.createElement('img');
          img.src = topItem.cover || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=240&q=80';
          img.alt = '';
          img.className = 'top-result-thumb';
          img.loading = 'lazy';
          thumbWrap.appendChild(img);

          const titleEl = createEl('h3', 'top-result-title', titleText);
          const metaRow = createEl('div', 'top-result-meta-row');
          metaRow.append(
            createEl('span', 'top-result-badge', badgeText),
            createEl('span', 'top-result-sub', subText)
          );

          const playBtn = createEl('button', 'top-result-play-btn');
          playBtn.type = 'button';
          playBtn.setAttribute('aria-label', `Play ${titleText}`);
          playBtn.title = 'Play';
          playBtn.appendChild(createIcon('fa-solid fa-play'));

          const playTopItem = (e) => {
            if (e) e.stopPropagation();
            if (isArt) AuraAPI.put('/me/player/play', { context_uri: `aura:artist:${topItem.id}` }).catch(() => {});
            else if (isAlb) AuraAPI.put('/me/player/play', { context_uri: `aura:album:${topItem.id}` }).catch(() => {});
            else if (isPl) AuraAPI.put('/me/player/play', { context_uri: `aura:playlist:${topItem.id}` }).catch(() => {});
            else if (window.Playback) Playback.playSong(topItem);
          };

          const openTopItem = () => {
            if (isArt) window.location.hash = `#artist/${encodeURIComponent(topItem.id)}`;
            else if (isAlb) window.location.hash = `#album/${encodeURIComponent(topItem.id)}`;
            else if (isPl) window.location.hash = `#playlist/${encodeURIComponent(topItem.id)}`;
            else playTopItem();
          };

          playBtn.addEventListener('click', playTopItem);
          topCard.addEventListener('click', openTopItem);
          topCard.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openTopItem();
            }
          });

          topCard.append(thumbWrap, titleEl, metaRow, playBtn);
          topCol.appendChild(topCard);
          topResultWrap.appendChild(topCol);
        }

        if (tracks.length > 0) {
          const songsCol = createEl('div', 'search-songs-col');
          const songsHeader = createEl('div', 'songs-col-header search-heading-row');
          songsHeader.appendChild(createEl('h2', 'search-section-title', 'Songs'));

          if (tracks.length > 4) {
            const seeAllBtn = createEl('button', 'btn-show-all-songs', 'Show all');
            seeAllBtn.type = 'button';
            seeAllBtn.id = 'btn-see-all-songs';
            seeAllBtn.addEventListener('click', () => {
              const songsChip = chipsBar.querySelector('[data-filter="tracks"]');
              if (songsChip) songsChip.click();
            });
            songsHeader.appendChild(seeAllBtn);
          }

          songsCol.appendChild(songsHeader);
          if (window.renderTrackTable) {
            songsCol.appendChild(window.renderTrackTable(tracks.slice(0, 4), { showAlbum: true }));
          }
          topResultWrap.appendChild(songsCol);
        }

        resultsContent.appendChild(topResultWrap);

        if (artists.length > 0 && window.renderShelf) {
          resultsContent.appendChild(window.renderShelf('Artists', artists));
        }
        if (albums.length > 0 && window.renderShelf) {
          resultsContent.appendChild(window.renderShelf('Albums', albums));
        }
        if (playlists.length > 0 && window.renderShelf) {
          resultsContent.appendChild(window.renderShelf('Playlists', playlists));
        }
      } else if (activeFilter === 'tracks') {
        const fullTracksSection = createEl('div', 'filtered-full-tracks');
        fullTracksSection.appendChild(createEl('h2', 'search-section-title', `Songs (${tracks.length})`));
        if (!tracks.length) {
          fullTracksSection.appendChild(createEl('p', 'search-muted-note', 'No matching songs found.'));
        } else if (window.renderTrackTable) {
          fullTracksSection.appendChild(window.renderTrackTable(tracks, { showAlbum: true }));
        }
        resultsContent.appendChild(fullTracksSection);
      } else if (activeFilter === 'artists') {
        if (!artists.length) {
          resultsContent.appendChild(createEl('p', 'search-muted-note', 'No matching artists found.'));
        } else if (window.renderCard) {
          const grid = createEl('div', 'cards-grid');
          artists.forEach(a => grid.appendChild(window.renderCard(a)));
          resultsContent.appendChild(grid);
        }
      } else if (activeFilter === 'albums') {
        if (!albums.length) {
          resultsContent.appendChild(createEl('p', 'search-muted-note', 'No matching albums found.'));
        } else if (window.renderCard) {
          const grid = createEl('div', 'cards-grid');
          albums.forEach(alb => grid.appendChild(window.renderCard(alb)));
          resultsContent.appendChild(grid);
        }
      } else if (activeFilter === 'playlists') {
        if (!playlists.length) {
          resultsContent.appendChild(createEl('p', 'search-muted-note', 'No matching playlists found.'));
        } else if (window.renderCard) {
          const grid = createEl('div', 'cards-grid');
          playlists.forEach(pl => grid.appendChild(window.renderCard(pl)));
          resultsContent.appendChild(grid);
        }
      }

      markPlaying(resultsContent);
    };

    const triggerSearch = async (q) => {
      const trimmed = String(q || '').trim();
      const seq = ++searchSeq;

      // Sync hash as #search/<query> or #search
      const newHash = trimmed ? `#search/${encodeURIComponent(trimmed)}` : '#search';
      if (window.location.hash !== newHash) {
        try { history.replaceState(null, '', newHash); } catch (e) {}
      }

      // Sync top bar input if present
      const topSearch = document.getElementById('top-search-input');
      if (topSearch && topSearch.value !== q) {
        topSearch.value = q;
      }
      const topClear = document.getElementById('search-clear-btn');
      if (topClear) {
        topClear.style.display = trimmed ? 'flex' : 'none';
      }

      // Empty query MUST NEVER call GET /search
      if (!trimmed) {
        currentResults = null;
        clearBtn.style.display = 'none';
        chipsBar.style.display = 'none';
        emptyView.style.display = 'block';
        resultsView.style.display = 'none';
        renderRecentsUI();
        markPlaying(emptyView);
        return;
      }

      clearBtn.style.display = 'flex';
      chipsBar.style.display = 'flex';
      emptyView.style.display = 'none';
      resultsView.style.display = 'block';
      renderSearchSkeleton();

      try {
        const res = await AuraAPI.get(`/search?q=${encodeURIComponent(trimmed)}&type=track,artist,album,playlist`);
        // Ignore stale response if query changed or input was cleared meanwhile
        if (seq !== searchSeq || input.value.trim() !== trimmed) return;

        currentResults = res;
        AuraAPI.post('/me/searches', { q: trimmed }).catch(() => {});
        renderFilteredUI();
      } catch (err) {
        if (seq !== searchSeq) return;
        renderInlineError(resultsContent, err?.message || 'Search failed. Please try again.', () => triggerSearch(trimmed));
      }
    };

    // 250ms Debounced Input & Escape handling
    let debounceTimer = null;
    input.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      const val = input.value;
      clearBtn.style.display = val.trim() ? 'flex' : 'none';
      debounceTimer = setTimeout(() => {
        triggerSearch(val);
      }, 250);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        clearTimeout(debounceTimer);
        input.value = '';
        triggerSearch('');
      }
    });

    clearBtn.addEventListener('click', () => {
      clearTimeout(debounceTimer);
      input.value = '';
      input.focus({ preventScroll: true });
      triggerSearch('');
    });

    // Initial async hydration of empty-state sections (independent try/catch inside each)
    renderRecentsUI();
    renderCategories();
    loadAllSongs(true);

    if (rawQuery.trim()) {
      triggerSearch(rawQuery);
    } else {
      markPlaying(container);
    }

    // Auto-focus search input after router mounts & sets initial h1 focus
    setTimeout(() => {
      if (document.body.contains(input)) {
        input.focus({ preventScroll: true });
      }
    }, 0);

    return container;
  }
};

if (typeof window !== 'undefined') {
  window.SearchView = window.AuraViews.search;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SearchView: window.AuraViews.search };
}
