/**
 * ============================================================================
 * AuraWave - Category View (#category/<id>)
 * ============================================================================
 */

const CategoryView = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  async function render(params) {
    const container = document.createElement('div');
    container.className = 'view-page category-view';

    const categoryId = params?.id;
    if (!categoryId) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <h2>Category Not Found</h2>
          <p>No category ID was provided.</p>
          <a href="#search" class="btn btn-primary">Browse All Categories</a>
        </div>
      `;
      return container;
    }

    try {
      const res = await AuraAPI.get(`/browse/categories/${categoryId}`);
      const category = res.category;
      const tracks = res.tracks?.items || [];
      const trackIds = tracks.map(t => t.id);

      const headerColor = category.color || '#E5A93C';
      const headerBg = headerColor.includes('gradient')
        ? headerColor
        : `linear-gradient(180deg, ${headerColor} 0%, rgba(18,17,16,0.85) 100%)`;
      const coverContent = category.image
        ? `<img src="${escapeHtml(category.image)}" alt="${escapeHtml(category.name)}" class="hero-cover-img">`
        : `<i class="${escapeHtml(category.icon || 'fa-solid fa-music')}"></i>`;

      container.innerHTML = `
        <div class="category-header hero-header" style="background: ${escapeHtml(headerBg)};">
          <div class="hero-cover category-cover-box" style="background: ${escapeHtml(headerColor)};">
            ${coverContent}
          </div>
          <div class="hero-meta">
            <span class="hero-type">Category</span>
            <h1 class="hero-title">${escapeHtml(category.name)}</h1>
            <p class="hero-description">${escapeHtml(category.name)} tracks and curated soundscapes.</p>
            <div class="hero-stats">
              <span><strong>${tracks.length}</strong> ${tracks.length === 1 ? 'song' : 'songs'}</span>
            </div>
          </div>
        </div>

        <div class="view-content-body">
          <div class="action-bar">
            <button class="btn-play-hero play-all-btn" data-play-context="true" data-context-ids="${trackIds.join(',')}" aria-label="Play all tracks">
              <i class="fa-solid fa-play"></i>
            </button>
            <button class="icon-btn shuffle-all-btn" aria-label="Shuffle all tracks" title="Shuffle">
              <i class="fa-solid fa-shuffle"></i>
            </button>
          </div>

          <div class="category-tracks-container"></div>
        </div>
      `;

      const playBtn = container.querySelector('.play-all-btn');
      const shuffleBtn = container.querySelector('.shuffle-all-btn');
      const tracksContainer = container.querySelector('.category-tracks-container');

      if (tracks.length > 0) {
        playBtn.addEventListener('click', () => {
          if (window.Playback) {
            const curState = window.Playback.getState ? window.Playback.getState() : {};
            const isHere = curState.currentSong && trackIds.map(String).includes(String(curState.currentSong.id));
            if (isHere && typeof window.Playback.togglePlayPause === 'function') {
              window.Playback.togglePlayPause();
            } else {
              window.Playback.play(trackIds, 0, `aura:category:${category.id}`);
            }
          }
        });

        shuffleBtn.addEventListener('click', () => {
          if (window.Playback) {
            window.Playback.setShuffle(true);
            const randIdx = Math.floor(Math.random() * trackIds.length);
            window.Playback.play(trackIds, randIdx, `aura:category:${category.id}`);
          }
        });

        const table = window.renderTrackTable ? window.renderTrackTable(tracks, {
          context_uri: `aura:category:${category.id}`,
          showAlbum: true
        }) : document.createElement('div');
        tracksContainer.appendChild(table);
        if (window.NowPlayingMarker) {
          window.NowPlayingMarker.apply(container);
        }
      } else {
        playBtn.disabled = true;
        playBtn.style.opacity = '0.5';
        shuffleBtn.disabled = true;
        tracksContainer.innerHTML = `
          <div class="empty-state">
            <i class="fa-solid fa-compact-disc"></i>
            <p>No tracks found in this category.</p>
            <a href="#search" class="btn btn-secondary">Explore Other Genres</a>
          </div>
        `;
      }

      return container;
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-circle-exclamation"></i>
          <h2>Failed to load category</h2>
          <p>${escapeHtml(err.message || 'Unknown error occurred')}</p>
          <a href="#search" class="btn btn-primary">Back to Search</a>
        </div>
      `;
      return container;
    }
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.CategoryView = CategoryView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CategoryView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.category = CategoryView;
}
