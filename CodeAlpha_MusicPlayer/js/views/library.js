/**
 * ============================================================================
 * AuraWave - Your Library View (#library)
 * ============================================================================
 * Complete AuraAPI-backed library view with Create Playlist modal, live search,
 * sort modes, Grid/List toggle, filter chips with counts, built-in vs custom
 * playlist actions, Artist Follow/Following toggle, Liked Songs track table,
 * NowPlayingMarker support, and Recently Played shelf with Clear History.
 * ============================================================================
 */

const LibraryView = (() => {
  // Pure DOM helpers (strictly createElement + textContent, never innerHTML with data)
  const createEl = (tag, className = '', text = null) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== null && text !== undefined) node.textContent = String(text);
    return node;
  };

  const createIcon = (faClass, title = null) => {
    const i = document.createElement('i');
    i.className = faClass;
    i.setAttribute('aria-hidden', 'true');
    if (title) i.title = title;
    return i;
  };

  const clearNode = (node) => {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  };

  const FALLBACK_GRADIENTS = [
    'linear-gradient(135deg, #6366f1, #8b5cf6)',
    'linear-gradient(135deg, #ec4899, #f43f5e)',
    'linear-gradient(135deg, #10b981, #14b8a6)',
    'linear-gradient(135deg, #f59e0b, #ef4444)',
    'linear-gradient(135deg, #3b82f6, #06b6d4)',
    'linear-gradient(135deg, #7c3aed, #db2777)'
  ];

  const coverImg = (src, name, isRound = false) => {
    const wrap = createEl('div', `cover-img-box${isRound ? ' is-round' : ''}`);
    const label = String(name || 'A').trim();
    const initial = label ? label.charAt(0).toUpperCase() : 'A';
    const gradIdx = (label.charCodeAt(0) || 0) % FALLBACK_GRADIENTS.length;

    const makeFallback = () => {
      const fb = createEl('div', 'cover-fallback-gradient', initial);
      fb.style.background = FALLBACK_GRADIENTS[gradIdx];
      fb.setAttribute('aria-hidden', 'true');
      return fb;
    };

    if (!src) {
      wrap.appendChild(makeFallback());
      return wrap;
    }

    const img = document.createElement('img');
    img.src = src;
    img.alt = label;
    img.className = 'card-cover-img';
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      if (img.parentNode === wrap) {
        wrap.replaceChild(makeFallback(), img);
      }
    });
    wrap.appendChild(img);
    return wrap;
  };

  const formatRelativeTime = (ts) => {
    const num = Number(ts);
    if (!num || isNaN(num)) return 'recently';
    const diffSec = Math.max(0, Math.floor((Date.now() - num) / 1000));
    if (diffSec < 60) return 'just now';
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    return `${months}mo ago`;
  };

  async function render() {
    const container = createEl('div', 'view-page view-library-container');

    // View State
    let activeFilter = 'all';
    let sortMode = 'recents';
    let viewMode = 'grid';
    let searchQuery = '';

    // Section data + status
    const sectionState = {
      playlists: { loading: true, error: null, items: [] },
      liked: { loading: true, error: null, items: [] },
      albums: { loading: true, error: null, items: [] },
      artists: { loading: true, error: null, items: [] },
      recent: { loading: true, error: null, items: [] }
    };

    // Load saved per-user preferences first (fast, in-memory/local AuraAPI)
    try {
      const prefs = await AuraAPI.get('/me/preferences');
      if (prefs) {
        if (['all', 'playlists', 'liked', 'albums', 'artists'].includes(prefs.libraryFilter)) {
          activeFilter = prefs.libraryFilter;
        }
        if (['recents', 'az', 'za', 'added'].includes(prefs.librarySort)) {
          sortMode = prefs.librarySort;
        }
        if (['grid', 'list'].includes(prefs.libraryView)) {
          viewMode = prefs.libraryView;
        }
      }
    } catch (e) {}

    const savePrefs = (patch) => {
      if (window.AuraAPI) {
        AuraAPI.put('/me/preferences', patch).catch(() => {});
      }
    };

    // ------------------------------------------------------------------------
    // Header & Two-Row Toolbar (Step 3)
    // ------------------------------------------------------------------------
    const header = createEl('header', 'library-header-section');

    const titleRow = createEl('div', 'library-title-row');
    const h1 = createEl('h1', 'library-view-heading', 'Your Library');
    titleRow.appendChild(h1);
    header.appendChild(titleRow);

    // Toolbar Row 1: [Create playlist (+)] [Search in Your Library] [Sort] [Grid/List]
    const toolbarRow1 = createEl('div', 'library-toolbar-row1');

    const createPlBtn = createEl('button', 'btn btn-primary library-create-btn');
    createPlBtn.type = 'button';
    createPlBtn.setAttribute('aria-label', 'Create playlist');
    createPlBtn.append(createIcon('fa-solid fa-plus'), createEl('span', '', 'Create playlist'));

    // Search input box
    const searchBox = createEl('div', 'library-search-box');
    searchBox.appendChild(createIcon('fa-solid fa-magnifying-glass lib-search-icon'));
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.id = 'library-search-input';
    searchInput.className = 'lib-search-input';
    searchInput.placeholder = 'Search in Your Library';
    searchInput.autocomplete = 'off';
    searchInput.spellcheck = false;
    searchInput.setAttribute('aria-label', 'Search in Your Library');

    const searchClearBtn = createEl('button', 'lib-search-clear');
    searchClearBtn.type = 'button';
    searchClearBtn.setAttribute('aria-label', 'Clear library search');
    searchClearBtn.style.display = 'none';
    searchClearBtn.appendChild(createIcon('fa-solid fa-xmark'));
    searchBox.append(searchInput, searchClearBtn);

    // Sort + Grid/List controls group
    const controlsRight = createEl('div', 'library-controls-group');

    const sortWrap = createEl('div', 'library-sort-box');
    const sortLabel = createEl('label', 'sr-only', 'Sort library items');
    sortLabel.setAttribute('for', 'library-sort-select');
    const sortSelect = createEl('select', 'library-sort-select');
    sortSelect.id = 'library-sort-select';
    sortSelect.setAttribute('aria-label', 'Sort by');
    [
      { value: 'recents', label: 'Recents' },
      { value: 'az', label: 'Alphabetical (A-Z)' },
      { value: 'za', label: 'Alphabetical (Z-A)' },
      { value: 'added', label: 'Recently added' }
    ].forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      if (opt.value === sortMode) o.selected = true;
      sortSelect.appendChild(o);
    });
    sortWrap.append(sortLabel, createIcon('fa-solid fa-arrow-up-wide-short sort-label'), sortSelect);

    const viewToggle = createEl('div', 'library-view-toggle');
    viewToggle.setAttribute('role', 'group');
    viewToggle.setAttribute('aria-label', 'View mode');

    const gridBtn = createEl('button', `view-toggle-btn${viewMode === 'grid' ? ' active' : ''}`);
    gridBtn.type = 'button';
    gridBtn.setAttribute('aria-label', 'Grid view');
    gridBtn.setAttribute('aria-pressed', viewMode === 'grid' ? 'true' : 'false');
    gridBtn.title = 'Grid view';
    gridBtn.appendChild(createIcon('fa-solid fa-grip'));

    const listBtn = createEl('button', `view-toggle-btn${viewMode === 'list' ? ' active' : ''}`);
    listBtn.type = 'button';
    listBtn.setAttribute('aria-label', 'List view');
    listBtn.setAttribute('aria-pressed', viewMode === 'list' ? 'true' : 'false');
    listBtn.title = 'List view';
    listBtn.appendChild(createIcon('fa-solid fa-list'));

    viewToggle.append(gridBtn, listBtn);
    controlsRight.append(sortWrap, viewToggle);
    toolbarRow1.append(createPlBtn, searchBox, controlsRight);
    header.appendChild(toolbarRow1);

    // Toolbar Row 2: Filter chips with counts
    const toolbarRow2 = createEl('div', 'library-filter-chips');
    toolbarRow2.setAttribute('role', 'toolbar');
    toolbarRow2.setAttribute('aria-label', 'Filter library');

    const CHIP_DEFS = [
      { id: 'all', label: 'All' },
      { id: 'playlists', label: 'Playlists' },
      { id: 'liked', label: 'Liked Songs' },
      { id: 'albums', label: 'Albums' },
      { id: 'artists', label: 'Artists' }
    ];

    const chipElements = {};
    CHIP_DEFS.forEach((def) => {
      const btn = createEl('button', `chip${activeFilter === def.id ? ' active' : ''}`);
      btn.type = 'button';
      btn.setAttribute('data-filter', def.id);
      btn.setAttribute('aria-pressed', activeFilter === def.id ? 'true' : 'false');

      const labelSpan = createEl('span', 'chip-label', def.label);
      const countSpan = createEl('span', 'chip-count', '');
      btn.append(labelSpan, document.createTextNode(' '), countSpan);

      btn.addEventListener('click', () => {
        if (activeFilter === def.id) return;
        activeFilter = def.id;
        Object.entries(chipElements).forEach(([id, el]) => {
          const isAct = id === activeFilter;
          el.btn.classList.toggle('active', isAct);
          el.btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        });
        savePrefs({ libraryFilter: activeFilter });
        renderMainContent();
      });

      chipElements[def.id] = { btn, countSpan };
      toolbarRow2.appendChild(btn);
    });

    header.appendChild(toolbarRow2);
    container.appendChild(header);

    // Main Content Area + Extra Liked Songs Track Table Container
    const mainSection = createEl('section', 'library-main-section');
    const itemsContainer = createEl('div', `library-content-container ${viewMode === 'list' ? 'view-list' : 'view-grid'}`);
    itemsContainer.id = 'library-items-container';
    const likedTableSection = createEl('div', 'library-liked-table-wrap');
    likedTableSection.id = 'library-liked-table-wrap';
    likedTableSection.style.display = 'none';
    mainSection.append(itemsContainer, likedTableSection);
    container.appendChild(mainSection);

    // Recently Played Section below main content
    const recentSection = createEl('section', 'library-recently-played-section');
    const recentHeader = createEl('div', 'library-section-header');
    const recentTitle = createEl('h2', 'library-section-title');
    recentTitle.append(createIcon('fa-solid fa-clock-rotate-left'), document.createTextNode('Recently played'));

    const clearHistoryBtn = createEl('button', 'btn btn-secondary btn-sm library-clear-history-btn', 'Clear history');
    clearHistoryBtn.type = 'button';
    clearHistoryBtn.setAttribute('aria-label', 'Clear recently played history');
    clearHistoryBtn.style.display = 'none';

    recentHeader.append(recentTitle, clearHistoryBtn);
    const recentBody = createEl('div', 'library-recent-body');
    recentSection.append(recentHeader, recentBody);
    container.appendChild(recentSection);

    // ------------------------------------------------------------------------
    // Helpers: Context Menu, Create Playlist Modal, Rename/Desc/Delete Modals
    // ------------------------------------------------------------------------
    const openCreatePlaylistDialog = () => {
      if (!window.AuraModal) return;

      const form = document.createElement('form');
      form.className = 'library-modal-form';
      form.noValidate = true;

      const existingNames = new Set(sectionState.playlists.items.map(p => String(p.name || p.title || '').trim().toLowerCase()));
      const getNextDefaultName = () => {
        if (window.AuraAPI && typeof window.AuraAPI.nextDefaultPlaylistName === 'function') {
          return window.AuraAPI.nextDefaultPlaylistName();
        }
        let n = 1;
        while (existingNames.has(`my playlist #${n}`)) n += 1;
        return `My Playlist #${n}`;
      };

      const nameField = createEl('div', 'modal-form-field');
      const nameLabel = createEl('label', 'modal-label', 'Playlist Name');
      nameLabel.setAttribute('for', 'lib-modal-pl-name');
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.id = 'lib-modal-pl-name';
      nameInput.className = 'modal-input';
      nameInput.maxLength = 40;
      nameInput.placeholder = 'Enter playlist name (max 40 chars)';
      nameInput.value = getNextDefaultName();
      nameField.append(nameLabel, nameInput);

      const descField = createEl('div', 'modal-form-field');
      const descLabel = createEl('label', 'modal-label', 'Description (optional)');
      descLabel.setAttribute('for', 'lib-modal-pl-desc');
      const descInput = document.createElement('textarea');
      descInput.id = 'lib-modal-pl-desc';
      descInput.className = 'modal-input';
      descInput.rows = 2;
      descInput.maxLength = 200;
      descInput.placeholder = 'Add an optional description...';
      descField.append(descLabel, descInput);

      const errMsg = createEl('p', 'form-error');
      errMsg.hidden = true;
      errMsg.setAttribute('role', 'alert');

      form.append(nameField, descField, errMsg);

      const handleSubmit = async () => {
        let name = nameInput.value.trim();
        const description = descInput.value.trim();
        if (!name) {
          name = getNextDefaultName();
        }
        if (name.length > 40) {
          errMsg.textContent = 'Playlist name must be 40 characters or fewer.';
          errMsg.hidden = false;
          nameInput.focus();
          return false;
        }
        const duplicate = sectionState.playlists.items.some(
          p => (p.name || p.title || '').toLowerCase() === name.toLowerCase()
        );
        if (duplicate) {
          errMsg.textContent = `A playlist named "${name}" already exists.`;
          errMsg.hidden = false;
          nameInput.focus();
          return false;
        }

        try {
          const newPl = await AuraAPI.post('/users/me/playlists', { name, description });
          if (window.showToast) {
            window.showToast(`Created playlist "${newPl.name}"`, {
              actionText: 'Open',
              actionCallback: () => {
                window.location.hash = `#playlist/${encodeURIComponent(newPl.id)}`;
              }
            });
          }
          return true;
        } catch (err) {
          errMsg.textContent = err?.message || 'Failed to create playlist.';
          errMsg.hidden = false;
          return false;
        }
      };

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const ok = await handleSubmit();
        if (ok) window.AuraModal.close();
      });

      window.AuraModal.open({
        title: 'Create Playlist',
        body: form,
        confirmText: 'Create',
        cancelText: 'Cancel',
        onConfirm: handleSubmit
      });
    };

    const openRenamePlaylistModal = (pl) => {
      if (!window.AuraModal) return;
      const form = document.createElement('form');
      form.className = 'library-modal-form';

      const field = createEl('div', 'modal-form-field');
      const label = createEl('label', 'modal-label', 'New Playlist Name');
      label.setAttribute('for', 'lib-rename-input');
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.id = 'lib-rename-input';
      inp.className = 'modal-input';
      inp.maxLength = 40;
      inp.value = pl.name || pl.title || '';
      field.append(label, inp);

      const errEl = createEl('p', 'form-error');
      errEl.hidden = true;
      form.append(field, errEl);

      const submit = async () => {
        const nextName = inp.value.trim();
        if (!nextName || nextName.length > 40) {
          errEl.textContent = 'Name must be 1 to 40 characters.';
          errEl.hidden = false;
          return false;
        }
        try {
          await AuraAPI.put(`/playlists/${encodeURIComponent(pl.id)}`, { name: nextName });
          if (window.showToast) window.showToast(`Renamed to "${nextName}"`);
          return true;
        } catch (err) {
          errEl.textContent = err?.message || 'Could not rename playlist.';
          errEl.hidden = false;
          return false;
        }
      };

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (await submit()) window.AuraModal.close();
      });

      window.AuraModal.open({
        title: 'Rename Playlist',
        body: form,
        confirmText: 'Save',
        onConfirm: submit
      });
    };

    const openDescriptionModal = (pl) => {
      if (!window.AuraModal) return;
      const form = document.createElement('form');
      form.className = 'library-modal-form';

      const field = createEl('div', 'modal-form-field');
      const label = createEl('label', 'modal-label', 'Playlist Description');
      label.setAttribute('for', 'lib-desc-input');
      const textarea = document.createElement('textarea');
      textarea.id = 'lib-desc-input';
      textarea.className = 'modal-input';
      textarea.rows = 3;
      textarea.maxLength = 200;
      textarea.value = pl.description || '';
      textarea.placeholder = 'Describe the mood or theme...';
      field.append(label, textarea);
      form.appendChild(field);

      const submit = async () => {
        try {
          await AuraAPI.put(`/playlists/${encodeURIComponent(pl.id)}`, { description: textarea.value.trim() });
          if (window.showToast) window.showToast('Playlist description updated');
          return true;
        } catch (err) {
          if (window.showToast) window.showToast(err?.message || 'Failed to update description', { type: 'error' });
          return false;
        }
      };

      window.AuraModal.open({
        title: 'Edit Description',
        body: form,
        confirmText: 'Save',
        onConfirm: submit
      });
    };

    const openDeletePlaylistModal = (pl) => {
      if (!window.AuraModal) return;
      const msg = createEl('p', 'modal-confirm-msg', `Are you sure you want to delete "${pl.name || pl.title}"? This action cannot be undone.`);
      window.AuraModal.open({
        title: 'Delete Playlist',
        body: msg,
        confirmText: 'Delete',
        danger: true,
        onConfirm: async () => {
          try {
            await AuraAPI.delete(`/playlists/${encodeURIComponent(pl.id)}`);
            if (window.showToast) window.showToast(`Deleted "${pl.name || pl.title}"`);
            return true;
          } catch (err) {
            if (window.showToast) window.showToast(err?.message || 'Failed to delete playlist', { type: 'error' });
            return false;
          }
        }
      });
    };

    const openPlaylistMenu = (triggerBtn, pl) => {
      document.querySelectorAll('.library-context-popup').forEach(p => p.remove());

      const menu = createEl('div', 'context-menu track-context-popup library-context-popup');
      menu.setAttribute('role', 'menu');

      const addItem = (labelText, iconClass, isDanger, handler) => {
        const btn = createEl('button', `ctx-item${isDanger ? ' ctx-danger danger' : ''}`);
        btn.type = 'button';
        btn.setAttribute('role', 'menuitem');
        btn.append(createIcon(iconClass), document.createTextNode(' ' + labelText));
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          menu.remove();
          handler();
        });
        menu.appendChild(btn);
      };

      addItem('Rename', 'fa-solid fa-pen', false, () => openRenamePlaylistModal(pl));
      addItem('Add description', 'fa-solid fa-align-left', false, () => openDescriptionModal(pl));
      menu.appendChild(createEl('div', 'ctx-divider'));
      addItem('Delete', 'fa-solid fa-trash', true, () => openDeletePlaylistModal(pl));

      document.body.appendChild(menu);
      const rect = triggerBtn.getBoundingClientRect();
      menu.style.top = `${Math.max(10, Math.min(window.innerHeight - 170, rect.bottom + 4))}px`;
      menu.style.left = `${Math.max(12, Math.min(window.innerWidth - 205, rect.right - 190))}px`;

      const closeHandler = (e) => {
        if (!menu.contains(e.target) && e.target !== triggerBtn) {
          menu.remove();
          document.removeEventListener('click', closeHandler);
        }
      };
      setTimeout(() => document.addEventListener('click', closeHandler), 10);
    };

    // ------------------------------------------------------------------------
    // Toolbar Event Listeners
    // ------------------------------------------------------------------------
    createPlBtn.addEventListener('click', openCreatePlaylistDialog);

    let searchTimer = null;
    searchInput.addEventListener('input', () => {
      const val = searchInput.value;
      searchClearBtn.style.display = val ? 'inline-flex' : 'none';
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        searchQuery = val.trim().toLowerCase();
        renderMainContent();
      }, 200);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        clearTimeout(searchTimer);
        searchInput.value = '';
        searchQuery = '';
        searchClearBtn.style.display = 'none';
        renderMainContent();
      }
    });

    searchClearBtn.addEventListener('click', () => {
      clearTimeout(searchTimer);
      searchInput.value = '';
      searchQuery = '';
      searchClearBtn.style.display = 'none';
      searchInput.focus();
      renderMainContent();
    });

    sortSelect.addEventListener('change', () => {
      sortMode = sortSelect.value || 'recents';
      savePrefs({ librarySort: sortMode });
      renderMainContent();
    });

    const setViewMode = (nextMode) => {
      viewMode = nextMode;
      gridBtn.classList.toggle('active', viewMode === 'grid');
      gridBtn.setAttribute('aria-pressed', viewMode === 'grid' ? 'true' : 'false');
      listBtn.classList.toggle('active', viewMode === 'list');
      listBtn.setAttribute('aria-pressed', viewMode === 'list' ? 'true' : 'false');
      itemsContainer.classList.toggle('view-grid', viewMode === 'grid');
      itemsContainer.classList.toggle('view-list', viewMode === 'list');
      savePrefs({ libraryView: viewMode });
      renderMainContent();
    };

    gridBtn.addEventListener('click', () => setViewMode('grid'));
    listBtn.addEventListener('click', () => setViewMode('list'));

    clearHistoryBtn.addEventListener('click', () => {
      if (!window.AuraModal) return;
      const msg = createEl('p', 'modal-confirm-msg', 'Clear all songs from your Recently Played history? This cannot be undone.');
      window.AuraModal.open({
        title: 'Clear Listening History',
        body: msg,
        confirmText: 'Clear history',
        danger: true,
        onConfirm: async () => {
          try {
            await AuraAPI.delete('/me/player/recently-played');
            if (window.showToast) window.showToast('Recently played history cleared');
            return true;
          } catch (err) {
            if (window.showToast) window.showToast(err?.message || 'Failed to clear history', { type: 'error' });
            return false;
          }
        }
      });
    });

    // ------------------------------------------------------------------------
    // Helpers: Counts, Normalization, Sorting, Skeleton, Error
    // ------------------------------------------------------------------------
    const updateChipCounts = () => {
      const plCount = sectionState.playlists.items.length;
      const likedCount = sectionState.liked.items.length;
      const albCount = sectionState.albums.items.length;
      const artCount = sectionState.artists.items.length;
      const allCount = 1 + plCount + albCount + artCount;

      chipElements.all.countSpan.textContent = String(allCount);
      chipElements.playlists.countSpan.textContent = String(plCount);
      chipElements.liked.countSpan.textContent = String(likedCount);
      chipElements.albums.countSpan.textContent = String(albCount);
      chipElements.artists.countSpan.textContent = String(artCount);
    };

    const renderSectionError = (targetEl, message, onRetry) => {
      clearNode(targetEl);
      const box = createEl('div', 'library-error-box search-error-box');
      box.append(
        createIcon('fa-solid fa-circle-exclamation'),
        createEl('p', 'search-error-text', message || 'Failed to load section.')
      );
      const retryBtn = createEl('button', 'btn btn-secondary btn-sm', 'Retry');
      retryBtn.type = 'button';
      retryBtn.prepend(createIcon('fa-solid fa-rotate-right'), document.createTextNode(' '));
      retryBtn.addEventListener('click', onRetry);
      box.appendChild(retryBtn);
      targetEl.appendChild(box);
    };

    const renderLoadingSkeleton = () => {
      clearNode(itemsContainer);
      const count = 8;
      for (let i = 0; i < count; i++) {
        if (viewMode === 'list') {
          itemsContainer.appendChild(createEl('div', 'library-skeleton-row skeleton-row'));
        } else {
          const skCard = createEl('div', 'library-skeleton-card');
          skCard.append(
            createEl('div', 'library-skeleton-cover'),
            createEl('div', 'library-skeleton-line'),
            createEl('div', 'library-skeleton-line short')
          );
          itemsContainer.appendChild(skCard);
        }
      }
    };

    const handlePlayContext = async (item) => {
      const marker = window.NowPlayingMarker;
      const curCtx = marker && marker.getContext ? marker.getContext() : null;
      const norm = (u) => String(u || '').toLowerCase().replace(/^aura:/, '').replace(/^collection:tracks$/, 'user:liked');
      const isSameCtx = curCtx && item.contextUri && norm(curCtx) === norm(item.contextUri);

      if (isSameCtx && window.Playback && typeof window.Playback.togglePlayPause === 'function') {
        window.Playback.togglePlayPause();
        return;
      }

      try {
        await AuraAPI.put('/me/player/play', { context_uri: item.contextUri });
      } catch (err) {
        if (window.showToast) window.showToast(err?.message || 'Unable to play', { type: 'error' });
      }
    };

    const buildLibraryItems = () => {
      const items = [];
      const likedList = sectionState.liked.items;

      // Liked Songs special item (pinned first in All and Liked Songs)
      if (activeFilter === 'all' || activeFilter === 'liked') {
        items.push({
          id: 'pl-liked',
          type: 'liked',
          typeLabel: 'Liked Songs',
          title: 'Liked Songs',
          subtitle: `Playlist • ${likedList.length} ${likedList.length === 1 ? 'song' : 'songs'}`,
          description: 'Your saved favorite songs',
          artist: 'You',
          countLabel: `${likedList.length} ${likedList.length === 1 ? 'song' : 'songs'}`,
          cover: null,
          isSpecialLiked: true,
          isPinnedLiked: true,
          href: '#liked',
          contextUri: 'collection:tracks',
          createdAt: Number.MAX_SAFE_INTEGER,
          recentAt: Number.MAX_SAFE_INTEGER,
          raw: { id: 'pl-liked' }
        });
      }

      if (activeFilter === 'all' || activeFilter === 'playlists') {
        sectionState.playlists.items.forEach((pl) => {
          const isBuiltIn = Boolean(pl.builtin);
          const songCount = pl.tracks?.total ?? pl.songIds?.length ?? 0;
          const ownerLabel = isBuiltIn ? 'AuraWave' : 'By you';
          items.push({
            id: pl.id,
            type: 'playlist',
            typeLabel: 'Playlist',
            title: pl.name || pl.title || 'Untitled Playlist',
            subtitle: `Playlist • ${ownerLabel} • ${songCount} ${songCount === 1 ? 'song' : 'songs'}`,
            description: pl.description || '',
            artist: ownerLabel,
            countLabel: `${songCount} ${songCount === 1 ? 'song' : 'songs'}`,
            cover: pl.cover,
            isBuiltIn,
            isOwnPlaylist: !isBuiltIn,
            href: `#playlist/${encodeURIComponent(pl.id)}`,
            contextUri: `aura:playlist:${pl.id}`,
            createdAt: Number(pl.createdAt || 0),
            recentAt: Number(pl.recentAt || pl.createdAt || 0),
            raw: pl
          });
        });
      }

      if (activeFilter === 'all' || activeFilter === 'albums') {
        sectionState.albums.items.forEach((alb) => {
          const count = alb.tracks?.total ?? alb.trackIds?.length ?? alb.trackCount ?? 0;
          const yr = alb.releaseYear || '2026';
          items.push({
            id: alb.id,
            type: 'album',
            typeLabel: 'Album',
            title: alb.title || alb.name || 'Untitled Album',
            subtitle: `${yr} • ${alb.artist || 'Unknown Artist'}`,
            description: '',
            artist: alb.artist || '',
            countLabel: `${count} ${count === 1 ? 'song' : 'songs'}`,
            cover: alb.cover,
            href: `#album/${encodeURIComponent(alb.id)}`,
            contextUri: `aura:album:${alb.id}`,
            createdAt: Number(alb.releaseYear || 0),
            recentAt: Number(alb.recentAt || 0),
            raw: alb
          });
        });
      }

      if (activeFilter === 'all' || activeFilter === 'artists') {
        sectionState.artists.items.forEach((art) => {
          const count = art.trackCount || 0;
          items.push({
            id: art.id,
            type: 'artist',
            typeLabel: 'Artist',
            title: art.name || 'Unknown Artist',
            subtitle: 'Artist',
            description: (art.genres || []).join(', '),
            artist: art.name || '',
            countLabel: count ? `${count} ${count === 1 ? 'song' : 'songs'}` : 'Artist',
            cover: art.cover,
            isRound: true,
            isFollowing: Boolean(art.isFollowing),
            href: `#artist/${encodeURIComponent(art.id)}`,
            contextUri: `aura:artist:${art.id}`,
            createdAt: 0,
            recentAt: Number(art.recentAt || 0),
            raw: art
          });
        });
      }

      // Live search filter by name, artist, or description
      let filtered = items;
      if (searchQuery) {
        filtered = items.filter((it) =>
          it.title.toLowerCase().includes(searchQuery) ||
          it.artist.toLowerCase().includes(searchQuery) ||
          it.description.toLowerCase().includes(searchQuery) ||
          it.subtitle.toLowerCase().includes(searchQuery)
        );
      }

      // Sort (keeping Liked Songs pinned first in All & Playlists)
      filtered.sort((a, b) => {
        if (a.isPinnedLiked) return -1;
        if (b.isPinnedLiked) return 1;

        if (sortMode === 'az') {
          return a.title.localeCompare(b.title);
        }
        if (sortMode === 'za') {
          return b.title.localeCompare(a.title);
        }
        if (sortMode === 'added') {
          return (b.createdAt || 0) - (a.createdAt || 0) || a.title.localeCompare(b.title);
        }
        // 'recents' default: recently played timestamp falling back to createdAt
        return (b.recentAt || 0) - (a.recentAt || 0) || (b.createdAt || 0) - (a.createdAt || 0);
      });

      return filtered;
    };

    const toggleFollowArtist = async (artItem, btn) => {
      const nextFollow = !artItem.isFollowing;
      btn.disabled = true;
      try {
        if (nextFollow) {
          await AuraAPI.put('/me/following', { type: 'artist', ids: [artItem.id] });
          if (window.showToast) window.showToast(`Following ${artItem.title}`);
        } else {
          await AuraAPI.delete('/me/following', { type: 'artist', ids: [artItem.id] });
          if (window.showToast) window.showToast(`Unfollowed ${artItem.title}`);
        }
      } catch (err) {
        if (window.showToast) window.showToast(err?.message || 'Failed to update follow status', { type: 'error' });
        btn.disabled = false;
      }
    };

    // ------------------------------------------------------------------------
    // Render Main Content Area
    // ------------------------------------------------------------------------
    const renderMainContent = () => {
      updateChipCounts();
      clearNode(likedTableSection);
      likedTableSection.style.display = 'none';

      // Check loading state for active filter
      const activeLoading =
        (activeFilter === 'all' && (sectionState.playlists.loading || sectionState.liked.loading || sectionState.albums.loading || sectionState.artists.loading)) ||
        (activeFilter !== 'all' && sectionState[activeFilter]?.loading);

      if (activeLoading && !(
        (activeFilter === 'playlists' && sectionState.playlists.items.length) ||
        (activeFilter === 'albums' && sectionState.albums.items.length) ||
        (activeFilter === 'artists' && sectionState.artists.items.length) ||
        (activeFilter === 'liked' && sectionState.liked.items.length)
      )) {
        renderLoadingSkeleton();
        return;
      }

      // Check section-specific error for dedicated tab
      if (activeFilter !== 'all' && sectionState[activeFilter]?.error) {
        renderSectionError(itemsContainer, sectionState[activeFilter].error, () => loadSection(activeFilter));
        return;
      }

      // On 'All' tab, if all 4 sections failed, show retry
      if (activeFilter === 'all' && sectionState.playlists.error && sectionState.liked.error && sectionState.albums.error && sectionState.artists.error) {
        renderSectionError(itemsContainer, 'Could not load Your Library.', () => refreshAllSections(true));
        return;
      }

      const items = buildLibraryItems();
      clearNode(itemsContainer);

      // Search no-results state
      if (searchQuery && items.length === 0) {
        const emptySearch = createEl('div', 'library-empty-state');
        const iconWrap = createEl('div', 'empty-icon-wrap');
        iconWrap.appendChild(createIcon('fa-solid fa-magnifying-glass'));
        const title = createEl('h2', 'empty-title', `No results for "${searchInput.value.trim()}" in your library`);
        const clrBtn = createEl('button', 'btn btn-secondary btn-sm', 'Clear search');
        clrBtn.type = 'button';
        clrBtn.addEventListener('click', () => {
          searchInput.value = '';
          searchQuery = '';
          searchClearBtn.style.display = 'none';
          renderMainContent();
        });
        emptySearch.append(iconWrap, title, clrBtn);
        itemsContainer.appendChild(emptySearch);
        return;
      }

      // Empty states per dedicated chip when no items exist
      if (!searchQuery && activeFilter === 'playlists' && sectionState.playlists.items.length === 0) {
        // Show Liked Songs card + "Create your first playlist" CTA
        const ctaCard = createEl('div', 'library-empty-cta');
        const firstPlBtn = createEl('button', 'btn btn-primary', 'Create your first playlist');
        firstPlBtn.type = 'button';
        firstPlBtn.addEventListener('click', openCreatePlaylistDialog);
        ctaCard.append(createEl('p', '', 'No custom or saved playlists yet.'), firstPlBtn);
        likedTableSection.appendChild(ctaCard);
        likedTableSection.style.display = 'block';
      }

      if (!searchQuery && (activeFilter === 'albums' || activeFilter === 'artists') && items.length === 0) {
        const emptyLib = createEl('div', 'library-empty-state');
        const iconWrap = createEl('div', 'empty-icon-wrap');
        iconWrap.appendChild(createIcon(activeFilter === 'albums' ? 'fa-solid fa-compact-disc' : 'fa-solid fa-user'));
        const browseLink = createEl('a', 'btn btn-primary', 'Browse all');
        browseLink.href = '#search';
        emptyLib.append(
          iconWrap,
          createEl('h2', 'empty-title', 'Play or like songs to build your library.'),
          browseLink
        );
        itemsContainer.appendChild(emptyLib);
        return;
      }

      if (!searchQuery && activeFilter === 'liked' && sectionState.liked.items.length === 0) {
        const emptyLiked = createEl('div', 'library-empty-state');
        const iconWrap = createEl('div', 'empty-icon-wrap');
        iconWrap.appendChild(createIcon('fa-regular fa-heart'));
        emptyLiked.append(
          iconWrap,
          createEl('h2', 'empty-title', 'Songs you like will appear here. Tap the heart on any song.')
        );
        itemsContainer.appendChild(emptyLiked);
        return;
      }

      // Render Grid Cards or List Rows
      items.forEach((item) => {
        if (viewMode === 'grid') {
          const card = createEl('div', `music-card library-card ${item.type}-card${item.isRound ? ' is-artist' : ''}${item.isSpecialLiked ? ' special-liked-card' : ''}`);
          card.setAttribute('tabindex', '0');
          card.setAttribute('role', 'button');
          card.setAttribute('data-context-uri', item.contextUri);
          card.setAttribute('data-title', item.title);
          card.setAttribute('aria-label', `${item.title}, ${item.subtitle}`);

          const coverWrap = createEl('div', `card-cover-wrap${item.isRound ? ' cover-circle' : ''}`);
          if (item.isSpecialLiked) {
            const grad = createEl('div', 'liked-cover-gradient');
            grad.appendChild(createIcon('fa-solid fa-heart'));
            coverWrap.appendChild(grad);
          } else {
            coverWrap.appendChild(coverImg(item.cover, item.title, item.isRound));
          }

          // Top badges: Liked pin / Built-in lock / Context Now-Playing EQ
          if (item.isSpecialLiked) {
            const pinBadge = createEl('span', 'card-pin-badge');
            pinBadge.title = 'Pinned';
            pinBadge.appendChild(createIcon('fa-solid fa-thumbtack'));
            coverWrap.appendChild(pinBadge);
          } else if (item.isBuiltIn) {
            const lockBadge = createEl('span', 'card-lock-badge');
            lockBadge.title = 'Built-in playlist (read-only)';
            lockBadge.setAttribute('aria-label', 'Built-in playlist');
            lockBadge.appendChild(createIcon('fa-solid fa-lock'));
            coverWrap.appendChild(lockBadge);
          }

          const eqIndicator = createEl('div', 'card-playing-indicator');
          eqIndicator.setAttribute('aria-hidden', 'true');
          eqIndicator.append(createEl('span', 'eq-bar'), createEl('span', 'eq-bar'), createEl('span', 'eq-bar'));
          coverWrap.appendChild(eqIndicator);

          const playBtn = createEl('button', 'card-play-btn');
          playBtn.type = 'button';
          playBtn.setAttribute('aria-label', `Play ${item.title}`);
          playBtn.title = `Play ${item.title}`;
          playBtn.appendChild(createIcon('fa-solid fa-play'));
          playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            handlePlayContext(item);
          });
          coverWrap.appendChild(playBtn);

          const info = createEl('div', 'card-info');
          const titleRow = createEl('div', 'card-title-row');
          const titleEl = createEl('div', 'card-title', item.title);
          titleEl.title = item.title;
          titleRow.appendChild(titleEl);

          if (item.isOwnPlaylist) {
            const delBtn = createEl('button', 'icon-btn library-delete-btn');
            delBtn.type = 'button';
            delBtn.setAttribute('aria-label', `Delete ${item.title}`);
            delBtn.title = 'Delete playlist';
            delBtn.appendChild(createIcon('fa-solid fa-trash'));
            delBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              openDeletePlaylistModal(item.raw);
            });
            titleRow.appendChild(delBtn);

            const moreBtn = createEl('button', 'icon-btn card-more-btn');
            moreBtn.type = 'button';
            moreBtn.setAttribute('aria-label', `Options for ${item.title}`);
            moreBtn.title = 'More options';
            moreBtn.appendChild(createIcon('fa-solid fa-ellipsis'));
            moreBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              openPlaylistMenu(moreBtn, item.raw);
            });
            titleRow.appendChild(moreBtn);
          }

          const subEl = createEl('div', 'card-subtitle', item.subtitle);
          info.append(titleRow, subEl);

          if (activeFilter === 'artists' && item.type === 'artist') {
            const followBtn = createEl('button', `btn btn-sm library-follow-btn${item.isFollowing ? ' active' : ''}`, item.isFollowing ? 'Following' : 'Follow');
            followBtn.type = 'button';
            followBtn.setAttribute('aria-pressed', item.isFollowing ? 'true' : 'false');
            followBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              toggleFollowArtist(item, followBtn);
            });
            info.appendChild(followBtn);
          }

          const openItem = () => {
            window.location.hash = item.href;
          };
          card.addEventListener('click', (e) => {
            if (e.target.closest('button')) return;
            openItem();
          });
          card.addEventListener('keydown', (e) => {
            if (e.target !== card) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openItem();
            }
          });

          card.append(coverWrap, info);
          itemsContainer.appendChild(card);
        } else {
          // List View Row (48px cover, name, subtitle, type, count)
          const row = createEl('div', `library-list-row ${item.type}-row${item.isSpecialLiked ? ' special-liked-row' : ''}`);
          row.setAttribute('tabindex', '0');
          row.setAttribute('role', 'button');
          row.setAttribute('data-context-uri', item.contextUri);
          row.setAttribute('data-title', item.title);
          row.setAttribute('aria-label', `${item.title}, ${item.subtitle}`);

          const thumbWrap = createEl('div', `list-row-thumb-wrap${item.isRound ? ' is-artist' : ''}`);
          if (item.isSpecialLiked) {
            const grad = createEl('div', 'liked-thumb-gradient');
            grad.appendChild(createIcon('fa-solid fa-heart'));
            thumbWrap.appendChild(grad);
          } else {
            thumbWrap.appendChild(coverImg(item.cover, item.title, item.isRound));
          }

          const rowPlayBtn = createEl('button', 'list-row-play-btn play-row-btn');
          rowPlayBtn.type = 'button';
          rowPlayBtn.setAttribute('aria-label', `Play ${item.title}`);
          rowPlayBtn.appendChild(createIcon('fa-solid fa-play'));
          rowPlayBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            handlePlayContext(item);
          });
          thumbWrap.appendChild(rowPlayBtn);

          const meta = createEl('div', 'list-row-meta');
          const titleRow = createEl('div', 'list-row-title-row');
          const titleEl = createEl('span', 'list-row-title', item.title);
          titleRow.appendChild(titleEl);

          if (item.isSpecialLiked) {
            titleRow.appendChild(createIcon('fa-solid fa-thumbtack list-row-pin-icon', 'Pinned'));
          } else if (item.isBuiltIn) {
            titleRow.appendChild(createIcon('fa-solid fa-lock list-row-lock-icon', 'Built-in playlist'));
          }

          const eqInline = createEl('div', 'list-playing-eq');
          eqInline.setAttribute('aria-hidden', 'true');
          eqInline.append(createEl('span', 'eq-bar'), createEl('span', 'eq-bar'), createEl('span', 'eq-bar'));
          titleRow.appendChild(eqInline);

          const subEl = createEl('span', 'list-row-sub', item.subtitle);
          meta.append(titleRow, subEl);

          const typeBadge = createEl('span', 'list-row-badge', item.typeLabel);
          const countEl = createEl('span', 'list-row-count', item.countLabel);

          const actions = createEl('div', 'list-row-actions');
          if (activeFilter === 'artists' && item.type === 'artist') {
            const followBtn = createEl('button', `btn btn-sm library-follow-btn${item.isFollowing ? ' active' : ''}`, item.isFollowing ? 'Following' : 'Follow');
            followBtn.type = 'button';
            followBtn.setAttribute('aria-pressed', item.isFollowing ? 'true' : 'false');
            followBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              toggleFollowArtist(item, followBtn);
            });
            actions.appendChild(followBtn);
          }

          if (item.isOwnPlaylist) {
            const delBtn = createEl('button', 'icon-btn library-delete-btn');
            delBtn.type = 'button';
            delBtn.setAttribute('aria-label', `Delete ${item.title}`);
            delBtn.title = 'Delete playlist';
            delBtn.appendChild(createIcon('fa-solid fa-trash'));
            delBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              openDeletePlaylistModal(item.raw);
            });
            actions.appendChild(delBtn);

            const moreBtn = createEl('button', 'icon-btn list-row-more-btn');
            moreBtn.type = 'button';
            moreBtn.setAttribute('aria-label', `More options for ${item.title}`);
            moreBtn.title = 'More options';
            moreBtn.appendChild(createIcon('fa-solid fa-ellipsis'));
            moreBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              openPlaylistMenu(moreBtn, item.raw);
            });
            actions.appendChild(moreBtn);
          }

          const openItem = () => {
            window.location.hash = item.href;
          };
          row.addEventListener('click', (e) => {
            if (e.target.closest('button')) return;
            openItem();
          });
          row.addEventListener('keydown', (e) => {
            if (e.target !== row) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openItem();
            }
          });

          row.append(thumbWrap, meta, typeBadge, countEl, actions);
          itemsContainer.appendChild(row);
        }
      });

      // On 'Liked Songs' chip, render track table of liked songs right below the Liked Songs card
      if (activeFilter === 'liked' && sectionState.liked.items.length > 0 && window.renderTrackTable) {
        let tracksForTable = sectionState.liked.items;
        if (searchQuery) {
          tracksForTable = tracksForTable.filter(t =>
            (t.title || '').toLowerCase().includes(searchQuery) ||
            (t.artist || '').toLowerCase().includes(searchQuery) ||
            (t.album || '').toLowerCase().includes(searchQuery)
          );
        }
        if (tracksForTable.length > 0) {
          likedTableSection.appendChild(createEl('h2', 'library-section-title', `Saved songs (${tracksForTable.length})`));
          likedTableSection.appendChild(window.renderTrackTable(tracksForTable, { context_uri: 'collection:tracks', showAlbum: true }));
          likedTableSection.style.display = 'block';
        }
      }

      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.apply(container);
      }
    };

    // ------------------------------------------------------------------------
    // Render Recently Played Shelf
    // ------------------------------------------------------------------------
    const renderRecentShelf = () => {
      clearNode(recentBody);

      if (sectionState.recent.loading && !sectionState.recent.items.length) {
        clearHistoryBtn.style.display = 'none';
        const row = createEl('div', 'library-recent-row');
        for (let i = 0; i < 4; i++) {
          row.appendChild(createEl('div', 'library-skeleton-card recent-skeleton-card'));
        }
        recentBody.appendChild(row);
        return;
      }

      if (sectionState.recent.error) {
        clearHistoryBtn.style.display = 'none';
        renderSectionError(recentBody, sectionState.recent.error, () => loadSection('recent'));
        return;
      }

      const playableRecent = sectionState.recent.items.filter(t => !t.unavailable);
      if (!playableRecent.length) {
        clearHistoryBtn.style.display = 'none';
        recentBody.appendChild(createEl('p', 'library-recent-empty', 'Songs you play will show up here.'));
        return;
      }

      clearHistoryBtn.style.display = 'inline-flex';
      const row = createEl('div', 'library-recent-row');

      playableRecent.slice(0, 20).forEach((track) => {
        const card = createEl('div', 'library-recent-card');
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('data-song-id', String(track.id));
        card.setAttribute('aria-label', `Play ${track.title} by ${track.artist}`);

        const thumbWrap = createEl('div', 'library-recent-thumb-wrap');
        const cov = coverImg(track.cover, track.title);
        cov.classList.add('library-recent-thumb');
        thumbWrap.appendChild(cov);

        const playBtn = createEl('button', 'library-recent-play-btn');
        playBtn.type = 'button';
        playBtn.setAttribute('aria-label', `Play ${track.title}`);
        playBtn.appendChild(createIcon('fa-solid fa-play'));
        thumbWrap.appendChild(playBtn);

        const titleEl = createEl('span', 'library-recent-title', track.title);
        const artistEl = createEl('span', 'library-recent-artist', track.artist);
        const timeEl = createEl('span', 'library-recent-time', `Played ${formatRelativeTime(track.played_at)}`);

        const playTrack = () => {
          AuraAPI.put('/me/player/play', {
            uris: playableRecent.map(t => `aura:track:${t.id}`),
            offset: { uri: `aura:track:${track.id}` }
          }).catch(() => {
            if (window.Playback) window.Playback.playSong(track);
          });
        };

        playBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          playTrack();
        });
        card.addEventListener('click', playTrack);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            playTrack();
          }
        });

        card.append(thumbWrap, titleEl, artistEl, timeEl);
        row.appendChild(card);
      });

      recentBody.appendChild(row);
      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.apply(recentBody);
      }
    };

    // ------------------------------------------------------------------------
    // Independent Section Loaders (each wrapped in its own try/catch)
    // ------------------------------------------------------------------------
    const loadSection = async (key) => {
      const mainEl = document.getElementById('main') || document.querySelector('.main');
      const prevScroll = mainEl ? mainEl.scrollTop : 0;

      if (key === 'playlists') {
        try {
          const res = await AuraAPI.get('/me/playlists?limit=100');
          sectionState.playlists = { loading: false, error: null, items: res?.items || [] };
        } catch (err) {
          sectionState.playlists = { loading: false, error: err?.message || 'Failed to load playlists.', items: [] };
        }
        renderMainContent();
      } else if (key === 'liked') {
        try {
          const res = await AuraAPI.get('/me/tracks?limit=100');
          sectionState.liked = { loading: false, error: null, items: res?.items || [] };
        } catch (err) {
          sectionState.liked = { loading: false, error: err?.message || 'Failed to load liked songs.', items: [] };
        }
        renderMainContent();
      } else if (key === 'albums') {
        try {
          const res = await AuraAPI.get('/me/albums?limit=50');
          sectionState.albums = { loading: false, error: null, items: res?.items || [] };
        } catch (err) {
          sectionState.albums = { loading: false, error: err?.message || 'Failed to load albums.', items: [] };
        }
        renderMainContent();
      } else if (key === 'artists') {
        try {
          const res = await AuraAPI.get('/me/artists?limit=50');
          sectionState.artists = { loading: false, error: null, items: res?.items || [] };
        } catch (err) {
          sectionState.artists = { loading: false, error: err?.message || 'Failed to load artists.', items: [] };
        }
        renderMainContent();
      } else if (key === 'recent') {
        try {
          const res = await AuraAPI.get('/me/player/recently-played?limit=20');
          sectionState.recent = { loading: false, error: null, items: res?.items || [] };
        } catch (err) {
          sectionState.recent = { loading: false, error: err?.message || 'Failed to load recently played.', items: [] };
        }
        renderRecentShelf();
      }

      if (mainEl && prevScroll > 0) {
        mainEl.scrollTop = prevScroll;
      }
    };

    const refreshAllSections = (showSkeleton = false) => {
      if (showSkeleton) {
        Object.values(sectionState).forEach((s) => { s.loading = true; s.error = null; });
        renderLoadingSkeleton();
        renderRecentShelf();
      }
      Promise.all([
        loadSection('playlists'),
        loadSection('liked'),
        loadSection('albums'),
        loadSection('artists'),
        loadSection('recent')
      ]);
    };

    // Live updates on AuraAPI events (guarded so detached DOM never runs)
    if (window.AuraAPI && typeof window.AuraAPI.on === 'function') {
      const safeRefresh = (keys) => {
        if (!document.body.contains(container)) return;
        keys.forEach((k) => loadSection(k));
      };
      AuraAPI.on('library', () => safeRefresh(['liked', 'albums', 'artists']));
      AuraAPI.on('playlists', () => safeRefresh(['playlists']));
      AuraAPI.on('recent', () => safeRefresh(['recent', 'albums', 'artists']));
    }

    // Initial render with loading skeletons, then async populate each section
    renderLoadingSkeleton();
    renderRecentShelf();
    refreshAllSections(false);

    return container;
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.LibraryView = LibraryView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LibraryView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.library = LibraryView;
}
