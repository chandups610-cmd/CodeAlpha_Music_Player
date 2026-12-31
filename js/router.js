/**
 * ============================================================================
 * AuraWave - Universal Hash Router (js/router.js)
 * ============================================================================
 * Handles declarative client-side hash routing, route guarding with auth,
 * skeleton loader, error handling (ApiError), 404 page, scroll restoration,
 * focus management, accessibility attributes, and legacy route migrations.
 * ============================================================================
 */

const AuraRouter = (() => {
  let containerEl = null;
  let currentRoute = null;
  let currentParams = {};
  let returnTarget = '#home';
  let isNavigating = false;
  let lastScrollPositions = {};
  let navHistory = [];
  let historyIndex = -1;
  let pendingHistoryAction = null;

  // Route Definitions (supports both window.AuthView and window.AuraViews.auth)
  const routes = [
    { pattern: /^#(login|signup)$/, name: 'auth', view: () => window.AuthView || window.AuraViews?.auth, title: 'Authentication', paramKeys: ['mode'] },
    { pattern: /^#home$/, name: 'home', view: () => window.HomeView || window.AuraViews?.home, title: 'Home' },
    { pattern: /^#search(?:\/(.*))?$/, name: 'search', view: () => window.SearchView || window.AuraViews?.search, title: 'Search', paramKeys: ['query'] },
    { pattern: /^#category\/(.+)$/, name: 'category', view: () => window.CategoryView || window.AuraViews?.category, title: 'Category', paramKeys: ['id'] },
    { pattern: /^#library$/, name: 'library', view: () => window.LibraryView || window.AuraViews?.library, title: 'Your Library' },
    { pattern: /^#liked$/, name: 'liked', view: () => window.LikedView || window.AuraViews?.liked, title: 'Liked Songs' },
    { pattern: /^#playlist\/(.+)$/, name: 'playlist', view: () => window.PlaylistView || window.AuraViews?.playlist, title: 'Playlist', paramKeys: ['id'] },
    { pattern: /^#album\/(.+)$/, name: 'album', view: () => window.AlbumView || window.AuraViews?.album, title: 'Album', paramKeys: ['id'] },
    { pattern: /^#artist\/(.+)$/, name: 'artist', view: () => window.ArtistView || window.AuraViews?.artist, title: 'Artist', paramKeys: ['id'] },
    { pattern: /^#queue$/, name: 'queue', view: () => window.QueueView || window.AuraViews?.queue, title: 'Play Queue' },
    { pattern: /^#recent$/, name: 'recent', view: () => window.RecentView || window.AuraViews?.recent, title: 'Recently Played' },
    { pattern: /^#lyrics$/, name: 'lyrics', view: () => window.LyricsView || window.AuraViews?.lyrics, title: 'Lyrics' },
    { pattern: /^#profile$/, name: 'profile', view: () => window.ProfileView || window.AuraViews?.profile, title: 'Profile' },
    { pattern: /^#settings$/, name: 'settings', view: () => window.SettingsView || window.AuraViews?.settings, title: 'Settings' }
  ];

  /**
   * Migrate legacy hash patterns (e.g., #playlist-1 -> #playlist/1)
   */
  function migrateLegacyHash(hash) {
    if (!hash || hash === '#' || hash === '#undefined') {
      return '#home';
    }

    // Old hyphenated forms
    if (/^#playlist-(.+)$/.test(hash)) {
      return hash.replace(/^#playlist-(.+)$/, '#playlist/$1');
    }
    if (/^#album-(.+)$/.test(hash)) {
      return hash.replace(/^#album-(.+)$/, '#album/$1');
    }
    if (/^#artist-(.+)$/.test(hash)) {
      return hash.replace(/^#artist-(.+)$/, '#artist/$1');
    }
    if (/^#category-(.+)$/.test(hash)) {
      return hash.replace(/^#category-(.+)$/, '#category/$1');
    }

    return hash;
  }

  /**
   * Render Skeleton Loader while loading view
   */
  function renderSkeleton() {
    return `
      <div class="view-skeleton" aria-hidden="true">
        <div class="skeleton-hero">
          <div class="skeleton-box skeleton-cover"></div>
          <div class="skeleton-meta">
            <div class="skeleton-line skeleton-tag"></div>
            <div class="skeleton-line skeleton-title"></div>
            <div class="skeleton-line skeleton-desc"></div>
            <div class="skeleton-line skeleton-stats"></div>
          </div>
        </div>
        <div class="skeleton-rows">
          <div class="skeleton-row"></div>
          <div class="skeleton-row"></div>
          <div class="skeleton-row"></div>
          <div class="skeleton-row"></div>
          <div class="skeleton-row"></div>
        </div>
      </div>
    `;
  }

  /**
   * Render 404 Not Found Page
   */
  function render404(hash) {
    const div = document.createElement('div');
    div.className = 'view-page not-found-page';
    div.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-compass"></i>
        <h1>Page Not Found</h1>
        <p>The route <code>${escapeHtml(hash)}</code> does not exist or has been moved.</p>
        <a href="#home" class="btn btn-primary"><i class="fa-solid fa-house"></i> Back to Home</a>
      </div>
    `;
    return div;
  }

  /**
   * Render Error Page with Retry button
   */
  function renderError(error, onRetry) {
    const div = document.createElement('div');
    div.className = 'view-page router-error-page';
    div.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <h1>Something went wrong</h1>
        <p class="error-msg">${escapeHtml(error?.message || 'Failed to load page content')}</p>
        <div class="error-actions" style="margin-top: 16px;">
          <button class="btn btn-primary btn-retry"><i class="fa-solid fa-rotate-right"></i> Retry</button>
          <a href="#home" class="btn btn-secondary" style="margin-left: 8px;">Go to Home</a>
        </div>
      </div>
    `;
    div.querySelector('.btn-retry')?.addEventListener('click', onRetry);
    return div;
  }

  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /**
   * Update active nav items across sidebar, mobile nav, and top bar
   */
  function updateNavActiveStates(routeName, rawHash) {
    // 1. Sidebar navigation
    document.querySelectorAll('.sidebar .nav-item, .sidebar .nav-link, .sidebar-subnav a').forEach(el => {
      const href = el.getAttribute('href');
      const isMatch = href && (
        href === rawHash ||
        (routeName === 'home' && href === '#home') ||
        (routeName === 'search' && href.startsWith('#search')) ||
        (routeName === 'library' && href === '#library') ||
        (routeName === 'liked' && href === '#liked') ||
        (routeName === 'recent' && href === '#recent') ||
        (routeName === 'queue' && href === '#queue') ||
        (routeName === 'api' && href === '#api') ||
        (routeName === 'settings' && href === '#settings')
      );

      if (isMatch) {
        el.classList.add('active');
        el.setAttribute('aria-current', 'page');
      } else {
        el.classList.remove('active');
        el.removeAttribute('aria-current');
      }
    });

    // 2. Mobile Bottom Tab Bar
    document.querySelectorAll('.mobile-nav .tab-item, .mobile-tab-bar .tab-item').forEach(tab => {
      const href = tab.getAttribute('href');
      const isMatch = href && (
        href === rawHash ||
        (routeName === 'home' && href === '#home') ||
        (routeName === 'search' && href.startsWith('#search')) ||
        (routeName === 'library' && href === '#library')
      );
      tab.classList.toggle('active', Boolean(isMatch));
    });

    document.querySelectorAll('#mobile-nav-drawer .drawer-item[data-drawer-view]').forEach(el => {
      const dv = el.getAttribute('data-drawer-view');
      const isMatch = dv && routeName === dv;
      el.classList.toggle('active', Boolean(isMatch));
      if (isMatch) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });

    if (typeof window.closeMobileNavDrawer === 'function') {
      window.closeMobileNavDrawer({ restoreFocus: false });
    }

    // 3. Top bar search sync
    const topSearchInput = document.getElementById('top-search-input') || document.getElementById('search-input') || document.querySelector('.top-bar-search-input');
    if (topSearchInput) {
      if (routeName === 'search') {
        const q = currentParams.query ? decodeURIComponent(currentParams.query) : '';
        topSearchInput.value = q;
        const topClear = document.getElementById('search-clear-btn');
        if (topClear) topClear.style.display = q ? 'flex' : 'none';
      }
    }
  }

  /**
   * Main router navigation resolver
   */
  async function resolveRoute() {
    if (!containerEl) {
      containerEl = document.getElementById('router-view-container') || document.getElementById('view-container') || document.getElementById('main');
    }
    if (!containerEl) return;

    let rawHash = window.location.hash || '#home';
    const cleanHash = migrateLegacyHash(rawHash);

    // If migration altered hash, replace location silently
    if (cleanHash !== rawHash) {
      window.location.replace(cleanHash);
      return;
    }

    // Save previous scroll position
    const mainEl = document.getElementById('main') || document.querySelector('.main');
    if (currentRoute && mainEl) {
      lastScrollPositions[window.location.hash] = mainEl.scrollTop;
    }

    const isAuthRoute = cleanHash === '#login' || cleanHash === '#signup';

    // Toggle auth-mode on document.body on every navigation
    document.body.classList.toggle('auth-mode', isAuthRoute);

    // When entering auth-mode, pause playback and close panels, modals, and overlays
    if (isAuthRoute) {
      if (window.Playback && typeof window.Playback.pause === 'function') {
        try { window.Playback.pause(); } catch (e) {}
      } else {
        const audioEl = document.getElementById('audio') || document.getElementById('audio-player');
        if (audioEl && !audioEl.paused) audioEl.pause();
      }

      if (window.AuraModal && typeof window.AuraModal.close === 'function') {
        window.AuraModal.close();
      }
      const rightPanel = document.getElementById('right-panel');
      if (rightPanel) rightPanel.classList.remove('open');
      const extrasPanel = document.getElementById('extras-panel');
      if (extrasPanel) extrasPanel.classList.remove('open');
      const npOverlay = document.getElementById('np-overlay');
      if (npOverlay) npOverlay.classList.remove('open');
      const devPopover = document.getElementById('devices-popover');
      if (devPopover) devPopover.hidden = true;
    }

    // Authentication Guard
    const isAuth = window.AuraAuth ? window.AuraAuth.isAuthenticated() : false;

    if (isAuth && isAuthRoute) {
      const safeTarget = (typeof returnTarget === 'string' && returnTarget.startsWith('#')) ? returnTarget : '#home';
      const dest = (safeTarget !== '#login' && safeTarget !== '#signup') ? safeTarget : '#home';
      window.location.replace(dest);
      return;
    }

    if (!isAuth && !isAuthRoute) {
      returnTarget = cleanHash || '#home';
      window.location.replace('#login');
      return;
    }

    // Match route
    let matched = null;
    let params = {};

    for (const r of routes) {
      const match = cleanHash.match(r.pattern);
      if (match) {
        matched = r;
        if (r.paramKeys) {
          r.paramKeys.forEach((key, idx) => {
            params[key] = match[idx + 1] ? decodeURIComponent(match[idx + 1]) : null;
          });
        }
        break;
      }
    }

    // 404 handler
    if (!matched) {
      containerEl.innerHTML = '';
      containerEl.appendChild(render404(cleanHash));
      document.title = 'Page Not Found - Aurawave';
      if (mainEl) mainEl.scrollTop = 0;
      updateNavActiveStates('404', cleanHash);
      return;
    }

    currentRoute = matched.name;
    currentParams = params;
    if (!isAuthRoute) {
      if (pendingHistoryAction === cleanHash) {
        pendingHistoryAction = null;
      } else if (navHistory[historyIndex] !== cleanHash) {
        navHistory = navHistory.slice(0, historyIndex + 1);
        navHistory.push(cleanHash);
        historyIndex = navHistory.length - 1;
      }
      updateHistoryButtons();
    }
    updateNavActiveStates(matched.name, cleanHash);

    // Set page title
    document.title = matched.name === 'home' ? 'Aurawave' : `${matched.title} - Aurawave`;

    // Ensure legacy static .view-panel containers stay hidden when router mounts a view
    document.querySelectorAll('#main-content > .view-panel, .view-panel').forEach((panel) => {
      panel.style.display = 'none';
    });

    // Indicate loading state
    containerEl.setAttribute('aria-busy', 'true');
    containerEl.innerHTML = renderSkeleton();

    try {
      const viewModule = matched.view();
      if (!viewModule || typeof viewModule.render !== 'function') {
        throw new Error(`View module for "${matched.name}" is not loaded or missing render()`);
      }

      const domResult = await viewModule.render(params);

      // Mount into container
      containerEl.innerHTML = '';
      if (domResult instanceof HTMLElement) {
        containerEl.appendChild(domResult);
      } else if (typeof domResult === 'string') {
        containerEl.innerHTML = domResult;
      }

      containerEl.removeAttribute('aria-busy');

      // Apply now-playing markers to the newly mounted view
      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.apply(containerEl);
      }

      // Scroll position restoration
      if (mainEl) {
        const savedScroll = lastScrollPositions[cleanHash];
        if (savedScroll !== undefined) {
          mainEl.scrollTop = savedScroll;
        } else {
          mainEl.scrollTop = 0;
        }
      }

      // Accessibility: Move focus to the first <h1> if present
      const h1 = containerEl.querySelector('h1');
      if (h1) {
        h1.setAttribute('tabindex', '-1');
        h1.style.outline = 'none';
        h1.focus({ preventScroll: true });
      }

    } catch (err) {
      console.error(`[AuraRouter] Navigation Error on ${cleanHash}:`, err);
      containerEl.removeAttribute('aria-busy');
      containerEl.innerHTML = '';
      containerEl.appendChild(renderError(err, () => resolveRoute()));
    }
  }

  /**
   * Navigate to hash programmatically
   */
  function navigate(hash) {
    if (!hash.startsWith('#')) hash = '#' + hash;
    window.location.hash = hash;
  }

  /**
   * Sync Top Bar Back / Forward button disabled states
   */
  function updateHistoryButtons() {
    const backBtn = document.getElementById('history-back') || document.getElementById('back-btn') || document.querySelector('.top-bar-nav .btn-back');
    const fwdBtn = document.getElementById('history-forward') || document.getElementById('forward-btn') || document.querySelector('.top-bar-nav .btn-forward');
    if (backBtn) backBtn.disabled = historyIndex <= 0;
    if (fwdBtn) fwdBtn.disabled = historyIndex < 0 || historyIndex >= navHistory.length - 1;
  }

  /**
   * Initialize router listeners
   */
  function init() {
    containerEl = document.getElementById('router-view-container') || document.getElementById('view-container') || document.getElementById('main');

    window.addEventListener('hashchange', () => {
      resolveRoute();
    });

    // Re-render when auth changes
    if (window.AuraAuth && typeof window.AuraAuth.onAuthChange === 'function') {
      window.AuraAuth.onAuthChange((user) => {
        if (!user && window.location.hash !== '#login' && window.location.hash !== '#signup') {
          returnTarget = window.location.hash || '#home';
          window.location.hash = '#login';
        } else if (user && (window.location.hash === '#login' || window.location.hash === '#signup')) {
          window.location.hash = returnTarget || '#home';
        }
      });
    }

    // Re-render on AuraAPI events while avoiding interrupting modals or drag
    if (window.AuraAPI && window.AuraAPI.on) {
      const onStoreEvent = () => {
        if (window.AuraModal && window.AuraModal.isActive()) return;
        if (document.querySelector('.dragging')) return;
        // LibraryView handles its own live refreshes in place while keeping scroll, chip, sort and search
        if (currentRoute === 'liked' || currentRoute === 'playlist' || currentRoute === 'queue' || currentRoute === 'recent') {
          resolveRoute();
        }
      };

      window.AuraAPI.on('library', onStoreEvent);
      window.AuraAPI.on('playlists', onStoreEvent);
      window.AuraAPI.on('recent', onStoreEvent);
      window.AuraAPI.on('auth:profile', onStoreEvent);
      window.AuraAPI.on('queue', () => {
        if (currentRoute === 'queue') resolveRoute();
      });
    }

    // Top Bar Back / Forward button listeners
    const backBtn = document.getElementById('history-back') || document.getElementById('back-btn') || document.querySelector('.top-bar-nav .btn-back');
    const fwdBtn = document.getElementById('history-forward') || document.getElementById('forward-btn') || document.querySelector('.top-bar-nav .btn-forward');

    backBtn?.addEventListener('click', () => {
      if (historyIndex > 0) {
        historyIndex--;
        pendingHistoryAction = navHistory[historyIndex];
        updateHistoryButtons();
        window.location.hash = navHistory[historyIndex];
      }
    });
    fwdBtn?.addEventListener('click', () => {
      if (historyIndex < navHistory.length - 1) {
        historyIndex++;
        pendingHistoryAction = navHistory[historyIndex];
        updateHistoryButtons();
        window.location.hash = navHistory[historyIndex];
      }
    });

    // Resolve initial route
    resolveRoute();
  }

  return {
    init,
    navigate,
    resolveRoute,
    getCurrentRoute: () => currentRoute,
    getCurrentParams: () => currentParams,
    getReturnTarget: () => returnTarget,
    setReturnTarget: (t) => { returnTarget = t; }
  };
})();

// Global Export
if (typeof window !== 'undefined') {
  window.AuraRouter = AuraRouter;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuraRouter };
}
