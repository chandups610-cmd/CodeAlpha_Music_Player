/**
 * ============================================================================
 * AuraWave - Artist View (#artist/<id>)
 * ============================================================================
 */

const ArtistView = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  async function render(params) {
    const container = document.createElement('div');
    container.className = 'view-page artist-view';

    const rawId = params?.id;
    if (!rawId) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-user"></i>
          <h2>Artist not found</h2>
          <a href="#search" class="btn btn-primary">Discover Artists</a>
        </div>
      `;
      return container;
    }

    try {
      const artist = await AuraAPI.get(`/artists/${rawId}`);
      const topTracksRes = await AuraAPI.get(`/artists/${artist.id}/top-tracks`);
      const topTracks = topTracksRes?.tracks || [];
      const trackIds = topTracks.map(t => t.id);

      // Followed state from AuraAPI
      let isFollowed = false;
      try {
        const followRes = await AuraAPI.get(`/me/following/contains?type=artist&ids=${encodeURIComponent(artist.id)}`);
        isFollowed = Array.isArray(followRes) && Boolean(followRes[0]);
      } catch (e) {
        const followedList = (window.AuraAuth && window.AuraAuth.getSetting('followedArtists')) || [];
        isFollowed = followedList.includes(artist.id);
      }

      const listenersFormatted = Number(artist.monthlyListeners || 1245000).toLocaleString();

      container.innerHTML = `
        <div class="artist-hero hero-header" style="background: linear-gradient(180deg, rgba(24,22,20,0.4) 0%, rgba(18,17,16,0.95) 100%), url('${escapeHtml(artist.cover || 'assets/cover1.jpg')}') center/cover no-repeat;">
          <div class="artist-hero-inner">
            <div class="verified-badge">
              <i class="fa-solid fa-circle-check"></i> <span>Verified Artist</span>
            </div>
            <h1 class="artist-hero-name">${escapeHtml(artist.name)}</h1>
            <p class="artist-monthly-listeners">${listenersFormatted} monthly listeners</p>
          </div>
        </div>

        <div class="view-content-body">
          <div class="action-bar artist-action-bar">
            <button class="btn-play-hero play-artist-btn" data-play-context="true" data-context-ids="${topTracks.map(t=>t.id).join(',')}" aria-label="Play ${escapeHtml(artist.name)}" ${topTracks.length === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-play"></i>
            </button>
            <button class="icon-btn shuffle-artist-btn" aria-label="Shuffle ${escapeHtml(artist.name)}" title="Shuffle" ${topTracks.length === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-shuffle"></i>
            </button>
            <button class="btn btn-outline follow-artist-btn ${isFollowed ? 'active' : ''}">
              ${isFollowed ? 'Following' : 'Follow'}
            </button>
          </div>

          <div class="artist-section popular-tracks-section">
            <h2 class="section-title">Popular</h2>
            <div class="artist-popular-table"></div>
            ${topTracks.length > 5 ? `
              <button class="btn btn-text btn-see-more-tracks">See more</button>
            ` : ''}
          </div>

          <div class="artist-section discography-section" style="margin-top: 40px;">
            <div class="shelf-header">
              <h2 class="shelf-title">Discography</h2>
            </div>
            <div class="discography-shelf"></div>
          </div>

          <div class="artist-section related-section" style="margin-top: 40px;">
            <div class="shelf-header">
              <h2 class="shelf-title">Fans Also Like</h2>
            </div>
            <div class="related-shelf"></div>
          </div>

          <div class="artist-section about-section" style="margin-top: 48px;">
            <h2 class="section-title">About</h2>
            <div class="artist-about-card" style="background: linear-gradient(135deg, #1E1C1A 0%, #181614 100%);">
              <div class="about-thumb">
                <img src="${escapeHtml(artist.cover || 'assets/cover1.jpg')}" alt="${escapeHtml(artist.name)}">
              </div>
              <div class="about-details">
                <div class="about-stat">
                  <span class="about-stat-number">${listenersFormatted}</span>
                  <span class="about-stat-label">MONTHLY LISTENERS</span>
                </div>
                <p class="about-bio">
                  ${escapeHtml(artist.name)} creates forward-thinking electronic, atmospheric, and pop-driven soundscapes on AuraWave.
                  Genres: ${escapeHtml((artist.genres || ['Electronic', 'Pop', 'Ambient']).join(', '))}.
                </p>
              </div>
            </div>
          </div>
        </div>
      `;

      const playBtn = container.querySelector('.play-artist-btn');
      const shuffleBtn = container.querySelector('.shuffle-artist-btn');
      const followBtn = container.querySelector('.follow-artist-btn');
      const popularTableWrap = container.querySelector('.artist-popular-table');
      const seeMoreBtn = container.querySelector('.btn-see-more-tracks');

      // Playback buttons
      playBtn?.addEventListener('click', () => {
        if (window.Playback && trackIds.length) {
          window.Playback.play(trackIds, 0, `artist:${artist.id}`);
        }
      });

      shuffleBtn?.addEventListener('click', () => {
        if (window.Playback && trackIds.length) {
          window.Playback.setShuffle(true);
          const randIdx = Math.floor(Math.random() * trackIds.length);
          window.Playback.play(trackIds, randIdx, `artist:${artist.id}`);
        }
      });

      // Follow toggle via AuraAPI
      followBtn?.addEventListener('click', async () => {
        const nextFollow = !isFollowed;
        followBtn.disabled = true;
        try {
          if (nextFollow) {
            await AuraAPI.put('/me/following', { type: 'artist', ids: [artist.id] });
            isFollowed = true;
            followBtn.textContent = 'Following';
            followBtn.classList.add('active');
            if (window.showToast) window.showToast(`Saved ${artist.name} to your artists`);
          } else {
            await AuraAPI.delete('/me/following', { type: 'artist', ids: [artist.id] });
            isFollowed = false;
            followBtn.textContent = 'Follow';
            followBtn.classList.remove('active');
            if (window.showToast) window.showToast(`Unfollowed ${artist.name}`);
          }
        } catch (err) {
          if (window.showToast) window.showToast(err?.message || 'Failed to update follow status', { type: 'error' });
        } finally {
          followBtn.disabled = false;
        }
      });

      // Popular tracks table (first 5 by default)
      let showingAll = false;
      function renderPopularTracks() {
        popularTableWrap.innerHTML = '';
        const displayTracks = showingAll ? topTracks.slice(0, 10) : topTracks.slice(0, 5);

        if (window.renderTrackTable) {
          const table = window.renderTrackTable(displayTracks, {
            context_uri: `artist:${artist.id}`,
            showAlbum: true
          });
          popularTableWrap.appendChild(table);
          if (window.NowPlayingMarker) {
            window.NowPlayingMarker.apply(popularTableWrap);
          }
        }
      }
      renderPopularTracks();

      seeMoreBtn?.addEventListener('click', () => {
        showingAll = !showingAll;
        seeMoreBtn.textContent = showingAll ? 'Show less' : 'See more';
        renderPopularTracks();
      });

      // Discography shelf
      const discographyContainer = container.querySelector('.discography-shelf');
      try {
        const albumsRes = await AuraAPI.get(`/artists/${artist.id}/albums`);
        const albums = albumsRes?.items || [];
        if (albums.length > 0 && window.renderShelf) {
          const cards = albums.map(a => window.renderCard ? window.renderCard({
            title: a.title || a.name,
            subtitle: `${a.releaseYear || '2026'} • Album`,
            image: a.cover,
            onClick: () => { window.location.hash = `#album/${a.id}`; },
            onPlay: () => {
              if (window.Playback && a.trackIds?.length) {
                window.Playback.play(a.trackIds, 0, `album:${a.id}`);
              }
            }
          }) : null).filter(Boolean);

          discographyContainer.appendChild(window.renderShelf({ title: '', cards }));
        } else {
          container.querySelector('.discography-section').style.display = 'none';
        }
      } catch (e) {
        container.querySelector('.discography-section').style.display = 'none';
      }

      // Related artists shelf
      const relatedContainer = container.querySelector('.related-shelf');
      try {
        const relRes = await AuraAPI.get(`/artists/${artist.id}/related`);
        const relArtists = relRes?.artists || [];
        if (relArtists.length > 0 && window.renderShelf) {
          const cards = relArtists.map(rel => window.renderCard ? window.renderCard({
            title: rel.name,
            subtitle: 'Artist',
            image: rel.cover,
            isRound: true,
            onClick: () => { window.location.hash = `#artist/${slug(rel.name)}`; },
            onPlay: async () => {
              const res = await AuraAPI.get(`/artists/${slug(rel.name)}/top-tracks`);
              if (window.Playback && res?.tracks?.length) {
                window.Playback.play(res.tracks.map(t => t.id), 0, `artist:${slug(rel.name)}`);
              }
            }
          }) : null).filter(Boolean);

          relatedContainer.appendChild(window.renderShelf({ title: '', cards }));
        } else {
          container.querySelector('.related-section').style.display = 'none';
        }
      } catch (e) {
        container.querySelector('.related-section').style.display = 'none';
      }

      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.apply(container);
      }
      return container;
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <h2>Artist Unavailable</h2>
          <p>${escapeHtml(err.message || 'Could not load artist')}</p>
          <a href="#search" class="btn btn-primary">Back to Search</a>
        </div>
      `;
      return container;
    }
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.ArtistView = ArtistView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ArtistView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.artist = ArtistView;
}
