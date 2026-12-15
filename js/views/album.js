/**
 * ============================================================================
 * AuraWave - Album View (#album/<id>)
 * ============================================================================
 */

const AlbumView = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const formatTotalDuration = (seconds) => (
    window.Playback && typeof window.Playback.formatTotalDuration === 'function'
      ? window.Playback.formatTotalDuration(seconds)
      : '--:--'
  );

  async function render(params) {
    const container = document.createElement('div');
    container.className = 'view-page album-view';

    const rawId = params?.id;
    if (!rawId) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-compact-disc"></i>
          <h2>Album not found</h2>
          <a href="#search" class="btn btn-primary">Find Albums</a>
        </div>
      `;
      return container;
    }

    try {
      const album = await AuraAPI.get(`/albums/${rawId}`);
      const tracks = album.tracks || [];
      const trackIds = tracks.map(t => t.id);
      const totalSecs = window.Playback && typeof window.Playback.getTotalDurationSeconds === 'function'
        ? window.Playback.getTotalDurationSeconds(tracks)
        : tracks.reduce((acc, t) => acc + (Number(t.durationSeconds ?? t.duration) || 0), 0);
      const artistSlug = slug(album.artist);

      container.innerHTML = `
        <div class="album-hero hero-header" style="background: linear-gradient(180deg, rgba(40,37,31,0.85) 0%, rgba(18,17,16,0.95) 100%);">
          <div class="hero-cover album-cover-wrap">
            <img src="${escapeHtml(album.cover || 'assets/cover1.jpg')}" alt="${escapeHtml(album.title || album.name)}" class="hero-cover-img">
          </div>
          <div class="hero-meta">
            <span class="hero-type">Album</span>
            <h1 class="hero-title">${escapeHtml(album.title || album.name)}</h1>
            <div class="hero-stats">
              <span class="album-artist-link"><a href="#artist/${artistSlug}"><strong>${escapeHtml(album.artist)}</strong></a></span>
              <span class="bullet">•</span>
              <span>${escapeHtml(album.releaseYear || '2026')}</span>
              <span class="bullet">•</span>
              <span><strong>${tracks.length}</strong> songs</span>
              ${tracks.length > 0 ? `<span class="bullet">•</span> <span data-collection-duration-ids="${trackIds.join(',')}">${formatTotalDuration(totalSecs)}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="view-content-body">
          <div class="action-bar album-action-bar">
            <button class="btn-play-hero play-album-btn" data-play-context="true" data-context-ids="${trackIds.join(',')}" aria-label="Play album" ${tracks.length === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-play"></i>
            </button>
            <button class="icon-btn shuffle-album-btn" aria-label="Shuffle album" title="Shuffle" ${tracks.length === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-shuffle"></i>
            </button>
          </div>

          <div class="album-table-container"></div>

          <div class="more-by-artist-section" style="margin-top: 48px;">
            <div class="shelf-header">
              <h2 class="shelf-title">More by ${escapeHtml(album.artist)}</h2>
            </div>
            <div class="more-albums-shelf"></div>
          </div>
        </div>
      `;

      const playBtn = container.querySelector('.play-album-btn');
      const shuffleBtn = container.querySelector('.shuffle-album-btn');
      const tableWrap = container.querySelector('.album-table-container');

      playBtn?.addEventListener('click', () => {
        if (window.Playback && trackIds.length) {
          window.Playback.play(trackIds, 0, `album:${album.id}`);
        }
      });

      shuffleBtn?.addEventListener('click', () => {
        if (window.Playback && trackIds.length) {
          window.Playback.setShuffle(true);
          const randIdx = Math.floor(Math.random() * trackIds.length);
          window.Playback.play(trackIds, randIdx, `album:${album.id}`);
        }
      });

      if (window.renderTrackTable) {
        const table = window.renderTrackTable(tracks, {
          context_uri: `album:${album.id}`,
          showAlbum: false
        });
        tableWrap.appendChild(table);
        if (window.NowPlayingMarker) {
          window.NowPlayingMarker.apply(tableWrap);
        }
      }

      // Load more albums by this artist
      const moreAlbumsContainer = container.querySelector('.more-albums-shelf');
      try {
        const artistAlbumsRes = await AuraAPI.get(`/artists/${artistSlug}/albums`);
        const otherAlbums = (artistAlbumsRes?.items || []).filter(a => a.id !== album.id);

        if (otherAlbums.length > 0 && window.renderShelf) {
          const cards = otherAlbums.map(a => {
            return window.renderCard ? window.renderCard({
              title: a.title || a.name,
              subtitle: `${a.releaseYear || '2026'} • Album`,
              image: a.cover,
              onClick: () => { window.location.hash = `#album/${a.id}`; },
              onPlay: () => {
                if (window.Playback && a.trackIds?.length) {
                  window.Playback.play(a.trackIds, 0, `album:${a.id}`);
                }
              }
            }) : null;
          }).filter(Boolean);

          const shelf = window.renderShelf({
            title: '',
            cards
          });
          moreAlbumsContainer.appendChild(shelf);
        } else {
          container.querySelector('.more-by-artist-section').style.display = 'none';
        }
      } catch (e) {
        container.querySelector('.more-by-artist-section').style.display = 'none';
      }

      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.apply(container);
      }
      return container;
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <h2>Album Unavailable</h2>
          <p>${escapeHtml(err.message || 'Could not load album')}</p>
          <a href="#search" class="btn btn-primary">Back to Search</a>
        </div>
      `;
      return container;
    }
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.AlbumView = AlbumView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AlbumView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.album = AlbumView;
}
