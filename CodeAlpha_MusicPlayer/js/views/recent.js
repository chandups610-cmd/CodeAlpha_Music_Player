/**
 * ============================================================================
 * AuraWave - Recently Played View (#recent)
 * ============================================================================
 */

const RecentView = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return 'Recently';
    const now = Date.now();
    const diff = Math.floor((now - timestamp) / 1000);
    if (diff < 60) return 'Just now';
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days === 1) return 'Yesterday';
    return `${days}d ago`;
  };

  async function render() {
    const container = document.createElement('div');
    container.className = 'view-page recent-view';

    try {
      const res = await AuraAPI.get('/me/player/recently-played?limit=30');
      let tracks = res?.items || [];
      const isPrivateSession = window.AuraAuth ? window.AuraAuth.getSetting('privateSession', false) : false;

      container.innerHTML = `
        <div class="recent-header">
          <div class="recent-title-row">
            <h1 class="page-title"><i class="fa-solid fa-clock-rotate-left"></i> Recently Played</h1>
            ${tracks.length > 0 ? `
              <button class="btn btn-secondary btn-sm clear-recent-btn">
                <i class="fa-solid fa-trash"></i> Clear History
              </button>
            ` : ''}
          </div>

          ${isPrivateSession ? `
            <div class="private-session-banner">
              <i class="fa-solid fa-user-secret"></i>
              <span><strong>Private Session is active.</strong> Tracks you listen to now will not be saved to your history or recommendations.</span>
            </div>
          ` : ''}
        </div>

        <div class="view-content-body">
          <div class="recent-table-container"></div>
        </div>
      `;

      const clearBtn = container.querySelector('.clear-recent-btn');
      const tableWrap = container.querySelector('.recent-table-container');

      clearBtn?.addEventListener('click', () => {
        if (!window.AuraModal) return;
        window.AuraModal.confirm({
          title: 'Clear Listening History?',
          message: 'This will remove all songs from your Recently Played list. This cannot be undone.',
          confirmText: 'Clear History',
          danger: true,
          onConfirm: async () => {
            try {
              await AuraAPI.delete('/me/player/recently-played');
              tracks = [];
              renderTable();
              if (clearBtn) clearBtn.style.display = 'none';
              if (window.showToast) window.showToast('Listening history cleared');
            } catch (err) {
              if (window.showToast) window.showToast('Failed to clear history', 'error');
            }
          }
        });
      });

      function renderTable() {
        tableWrap.innerHTML = '';
        if (tracks.length === 0) {
          tableWrap.innerHTML = `
            <div class="empty-state">
              <i class="fa-solid fa-clock-rotate-left"></i>
              <h3>No recently played music</h3>
              <p>Songs you listen to will show up here so you can easily jump back in.</p>
              <a href="#search" class="btn btn-primary">Discover Music</a>
            </div>
          `;
          return;
        }

        if (window.renderTrackTable) {
          const table = window.renderTrackTable(tracks, {
            showAlbum: true
          });
          tableWrap.appendChild(table);
          if (window.NowPlayingMarker) {
            window.NowPlayingMarker.apply(tableWrap);
          }
        }
      }

      renderTable();
      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.apply(container);
      }
      return container;
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <h2>Failed to load history</h2>
          <p>${escapeHtml(err.message || 'Unknown error occurred')}</p>
        </div>
      `;
      return container;
    }
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.RecentView = RecentView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { RecentView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.recent = RecentView;
}
