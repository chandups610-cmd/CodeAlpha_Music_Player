/**
 * ============================================================================
 * AuraCards - Card and Shelf UI Components
 * AuraWave Music Player
 *
 * Implements Spotify-style media cards with sliding hover play buttons and
 * horizontal scrolling shelves with smooth scroll snap and arrow navigation.
 * ============================================================================
 */

const AuraCards = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /**
   * Render a single Spotify-style music card (Playlist, Album, Artist, Mix)
   */
  const renderCard = (item, options = {}) => {
    const isArtist = item.type === 'artist' || Boolean(item.monthlyListeners);
    const isAlbum = item.type === 'album' || Boolean(item.total_tracks);
    const isPlaylist = item.type === 'playlist' || item.type === 'mix' || Boolean(item.songIds);
    const isSongCard = !isArtist && !isAlbum && !isPlaylist && Boolean(item.src || (!item.trackIds && item.artist && item.id));

    const title = item.name || item.title || 'Untitled';
    const sub = isArtist
      ? 'Artist'
      : (isAlbum ? (item.artist || 'Album') : (isSongCard ? item.artist : (item.description || (item.owner ? `By ${item.owner}` : 'Playlist'))));
    const cover = item.cover || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80';

    const card = document.createElement('div');
    card.className = `music-card ${isArtist ? 'artist-card' : ''}`;
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${title}, ${sub}`);

    card.innerHTML = `
      <div class="card-thumb-wrap ${isArtist ? 'circle' : ''}">
        <img src="${escapeHtml(cover)}" alt="" class="card-thumb" loading="lazy">
        ${isSongCard ? `
          <button type="button" class="card-add-playlist-btn" aria-label="Add ${escapeHtml(title)} to playlist" title="Add to playlist">
            <i class="fa-solid fa-plus"></i>
          </button>
        ` : ''}
        <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(title)}" title="Play">
          <i class="fa-solid fa-play"></i>
        </button>
      </div>
      <span class="card-title">${escapeHtml(title)}</span>
      <span class="card-sub">${escapeHtml(sub)}</span>
    `;

    const addBtn = card.querySelector('.card-add-playlist-btn');
    if (addBtn) {
      addBtn.onclick = (e) => {
        e.stopPropagation();
        if (window.openAddToPlaylistModal) {
          window.openAddToPlaylistModal(item.id);
        }
      };
    }

    // Play button handler
    const playBtn = card.querySelector('.card-play-btn');
    playBtn.onclick = (e) => {
      e.stopPropagation();
      if (window.AuraAPI) {
        if (isArtist) {
          AuraAPI.put('/me/player/play', { context_uri: `aura:artist:${item.id}` });
        } else if (isAlbum) {
          AuraAPI.put('/me/player/play', { context_uri: `aura:album:${item.id}` });
        } else if (isSongCard) {
          AuraAPI.put('/me/player/play', { uris: [`aura:track:${item.id}`] });
        } else {
          AuraAPI.put('/me/player/play', { context_uri: `aura:playlist:${item.id}` });
        }
      } else if (item.songIds && window.Playback) {
        Playback.setQueue(item.songIds);
        Playback.next();
      }
    };

    // Card click navigation
    card.onclick = () => {
      if (options.onClick) {
        options.onClick(item);
        return;
      }
      if (isArtist) {
        window.location.hash = `#artist/${item.id}`;
      } else if (isAlbum) {
        window.location.hash = `#album/${item.id}`;
      } else {
        window.location.hash = `#playlist/${item.id}`;
      }
    };

    card.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    };

    return card;
  };

  /**
   * Render a horizontal scrolling shelf of cards with desktop arrow controls
   */
  const renderShelf = (title, items = [], { seeAllHref = null, sub = null, id = null } = {}) => {
    if (!items || !items.length) {
      const empty = document.createElement('div');
      return empty;
    }

    const shelf = document.createElement('section');
    shelf.className = 'shelf-section';
    if (id) shelf.id = id;

    const shelfHeader = document.createElement('div');
    shelfHeader.className = 'shelf-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'shelf-title-wrap';

    const h2 = document.createElement('h2');
    h2.className = 'shelf-title';
    h2.textContent = title;
    titleWrap.appendChild(h2);

    if (sub) {
      const spanSub = document.createElement('span');
      spanSub.className = 'shelf-sub';
      spanSub.textContent = sub;
      titleWrap.appendChild(spanSub);
    }
    shelfHeader.appendChild(titleWrap);

    // Controls: Desktop scroll arrows + Optional See All link
    const controls = document.createElement('div');
    controls.className = 'shelf-controls';

    if (seeAllHref) {
      const seeAll = document.createElement('a');
      seeAll.href = seeAllHref;
      seeAll.className = 'shelf-see-all';
      seeAll.textContent = window.AuraI18n ? window.AuraI18n.t('btn_show_all', 'Show all') : 'Show all';
      controls.appendChild(seeAll);
    }

    const arrowLeft = document.createElement('button');
    arrowLeft.type = 'button';
    arrowLeft.className = 'shelf-arrow shelf-arrow-left';
    arrowLeft.setAttribute('aria-label', `Scroll ${title} left`);
    arrowLeft.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';

    const arrowRight = document.createElement('button');
    arrowRight.type = 'button';
    arrowRight.className = 'shelf-arrow shelf-arrow-right';
    arrowRight.setAttribute('aria-label', `Scroll ${title} right`);
    arrowRight.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';

    controls.appendChild(arrowLeft);
    controls.appendChild(arrowRight);
    shelfHeader.appendChild(controls);

    shelf.appendChild(shelfHeader);

    // Cards scroll row
    const row = document.createElement('div');
    row.className = 'shelf-row';
    items.forEach(item => {
      row.appendChild(renderCard(item));
    });

    // Arrow click handlers
    arrowLeft.onclick = () => {
      row.scrollBy({ left: -row.clientWidth * 0.75, behavior: 'smooth' });
    };
    arrowRight.onclick = () => {
      row.scrollBy({ left: row.clientWidth * 0.75, behavior: 'smooth' });
    };

    shelf.appendChild(row);
    return shelf;
  };

  return {
    renderCard,
    renderShelf
  };
})();

// Global Export
if (typeof window !== 'undefined') {
  window.AuraCards = AuraCards;
  window.renderCard = AuraCards.renderCard;
  window.renderShelf = AuraCards.renderShelf;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuraCards };
}
