/**
 * ============================================================================
 * AuraWave - Liked Songs View (#liked)
 * ============================================================================
 */

const LikedView = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const formatTotalDuration = (seconds) => (
    window.Playback && typeof window.Playback.formatTotalDuration === 'function'
      ? window.Playback.formatTotalDuration(seconds)
      : '--:--'
  );

  async function render() {
    const container = document.createElement('div');
    container.className = 'view-page liked-view';

    try {
      const res = await AuraAPI.get('/me/tracks?limit=200');
      let tracks = res?.items || [];
      const user = window.AuraAuth ? window.AuraAuth.getUser() : null;
      const userName = (user && user.name) ? user.name : 'Guest Listener';

      const totalSecs = window.Playback && typeof window.Playback.getTotalDurationSeconds === 'function'
        ? window.Playback.getTotalDurationSeconds(tracks)
        : tracks.reduce((acc, t) => acc + (Number(t.durationSeconds ?? t.duration) || 0), 0);
      const trackIds = tracks.map(t => t.id);

      container.innerHTML = `
        <div class="liked-header hero-header" style="background: linear-gradient(180deg, #8C5E2A 0%, #121110 100%);">
          <div class="hero-cover liked-cover-box">
            <i class="fa-solid fa-heart"></i>
          </div>
          <div class="hero-meta">
            <span class="hero-type">Playlist</span>
            <h1 class="hero-title">Liked Songs</h1>
            <div class="hero-stats">
              <span class="hero-user-name">${escapeHtml(userName)}</span>
              <span class="bullet">•</span>
              <span class="track-count-badge"><strong>${tracks.length}</strong> songs</span>
              ${tracks.length > 0 ? `<span class="bullet">•</span> <span data-collection-duration-ids="${trackIds.join(',')}">${formatTotalDuration(totalSecs)}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="view-content-body">
          <div class="action-bar liked-action-bar">
            <button class="btn-play-hero play-liked-btn" data-play-context="true" data-context-ids="${trackIds.join(',')}" aria-label="Play all liked songs" ${tracks.length === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-play"></i>
            </button>
            <button class="icon-btn shuffle-liked-btn" aria-label="Shuffle liked songs" title="Shuffle" ${tracks.length === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-shuffle"></i>
            </button>
            <div class="filter-search-wrap">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" class="table-search-input" placeholder="Search in Liked Songs..." aria-label="Search within liked songs">
            </div>
          </div>

          <div class="liked-table-container"></div>
        </div>
      `;

      const playBtn = container.querySelector('.play-liked-btn');
      const shuffleBtn = container.querySelector('.shuffle-liked-btn');
      const searchInput = container.querySelector('.table-search-input');
      const tableWrap = container.querySelector('.liked-table-container');

      function updateTable(listToRender) {
        tableWrap.innerHTML = '';
        if (listToRender.length === 0) {
          tableWrap.innerHTML = `
            <div class="empty-state">
              <i class="fa-regular fa-heart"></i>
              <h3>${tracks.length === 0 ? 'Songs you like will appear here' : 'No matching songs found'}</h3>
              <p>${tracks.length === 0 ? 'Save songs by tapping the heart icon next to any song.' : 'Try a different search term.'}</p>
              ${tracks.length === 0 ? '<a href="#search" class="btn btn-primary">Find Songs</a>' : ''}
            </div>
          `;
          return;
        }

        const table = window.renderTrackTable ? window.renderTrackTable(listToRender, {
          context_uri: 'collection:tracks',
          showAlbum: true
        }) : document.createElement('div');

        tableWrap.appendChild(table);
        if (window.NowPlayingMarker) {
          window.NowPlayingMarker.apply(tableWrap);
        }
      }

      playBtn.addEventListener('click', () => {
        if (!tracks.length) return;
        const pb = window.Playback;
        const curState = pb && pb.getState ? pb.getState() : {};
        const isCurrentLiked = curState.currentSong && trackIds.map(String).includes(String(curState.currentSong.id));

        if (isCurrentLiked) {
          if (pb && typeof pb.togglePlayPause === 'function') {
            pb.togglePlayPause();
          } else if (typeof window.togglePlayPause === 'function') {
            window.togglePlayPause();
          }
        } else {
          if (pb) {
            pb.setQueue(trackIds, 0);
            pb.playSong(tracks[0]);
          } else if (window.playSong) {
            window.playSong(tracks[0]);
          }
          if (window.AuraAPI) {
            try {
              window.AuraAPI.put('/me/player/play', { context_uri: 'collection:tracks', offset: { position: 0 } });
            } catch (e) {}
          }
        }
      });

      shuffleBtn.addEventListener('click', () => {
        if (tracks.length) {
          const randIdx = Math.floor(Math.random() * tracks.length);
          if (window.Playback) {
            window.Playback.setShuffle(true);
            window.Playback.setQueue(trackIds, randIdx);
            window.Playback.playSong(tracks[randIdx]);
          } else if (window.playSong) {
            window.playSong(tracks[randIdx]);
          }
          if (window.AuraAPI) {
            try {
              window.AuraAPI.put('/me/player/shuffle?state=true');
              window.AuraAPI.put('/me/player/play', { context_uri: 'collection:tracks', offset: { position: randIdx } });
            } catch (e) {}
          }
        }
      });

      searchInput.addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        if (!q) {
          updateTable(tracks);
          return;
        }
        const filtered = tracks.filter(t =>
          (t.title && t.title.toLowerCase().includes(q)) ||
          (t.artist && t.artist.toLowerCase().includes(q)) ||
          (t.album && t.album.toLowerCase().includes(q))
        );
        updateTable(filtered);
      });

      updateTable(tracks);
      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.apply(container);
      }
      return container;
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-circle-exclamation"></i>
          <h2>Failed to load Liked Songs</h2>
          <p>${escapeHtml(err.message || 'Unknown error occurred')}</p>
        </div>
      `;
      return container;
    }
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.LikedView = LikedView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LikedView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.liked = LikedView;
}
