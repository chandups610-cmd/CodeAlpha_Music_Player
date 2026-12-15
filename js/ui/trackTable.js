/**
 * ============================================================================
 * AuraTrackTable - Shared Spotify-Style Track Table Component
 * AuraWave Music Player
 *
 * Implements standard track rows with column numbering, hover play toggle,
 * animated active EQ bars, heart buttons, 3-dot dropdown menus, drag/keyboard
 * reordering, and mobile column responsiveness (<640px).
 * ============================================================================
 */

const AuraTrackTable = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const formatTrackDuration = (track) => {
    if (window.Playback && typeof window.Playback.getDurationSeconds === 'function') {
      return window.Playback.formatTime(window.Playback.getDurationSeconds(track));
    }
    return window.formatTime ? window.formatTime(track?.duration) : '--:--';
  };

  /**
   * Render Spotify-style tracks table
   */
  const renderTrackTable = (tracks = [], options = {}) => {
    const {
      context_uri = null,
      showAlbum = true,
      showRemove = false,
      reorderable = false,
      playlistId = null,
      onReorder = null
    } = options;

    const tableWrap = document.createElement('div');
    tableWrap.className = 'track-table-container';

    if (!tracks || !tracks.length) {
      const empty = document.createElement('div');
      empty.className = 'track-table-empty';
      empty.innerHTML = `
        <i class="fa-solid fa-music"></i>
        <p>No tracks found</p>
      `;
      tableWrap.appendChild(empty);
      return tableWrap;
    }

    const table = document.createElement('div');
    table.className = `track-table ${showAlbum ? 'has-album' : 'no-album'}`;
    table.setAttribute('role', 'table');
    table.setAttribute('aria-label', 'Tracks List');

    // Table Header
    const header = document.createElement('div');
    header.className = 'track-row track-header-row';
    header.setAttribute('role', 'row');
    header.innerHTML = `
      <div class="col-num" role="columnheader">#</div>
      <div class="col-title" role="columnheader">Title</div>
      ${showAlbum ? '<div class="col-album hide-mobile" role="columnheader">Album</div>' : ''}
      <div class="col-duration" role="columnheader"><i class="fa-regular fa-clock"></i></div>
    `;
    table.appendChild(header);

    // Track rows
    const pb = window.Playback;
    const currentState = pb && pb.getState ? pb.getState() : {};
    const currentPlayingId = currentState.currentSong ? currentState.currentSong.id : null;
    const isPlaybackActive = Boolean(currentState.isPlaying);

    // Get current user liked songs
    let likedSet = new Set();
    try {
      if (typeof window !== 'undefined' && window.AuraAPI && typeof window.AuraAPI.getLikedIds === 'function') {
        likedSet = new Set(window.AuraAPI.getLikedIds().map(Number));
      } else if (typeof window !== 'undefined' && window.state && window.state.likedSongs) {
        likedSet = new Set(Array.from(window.state.likedSongs).map(Number));
      } else {
        const auth = window.AuraAuth;
        const key = auth && auth.userKey ? auth.userKey('likedSongs') : 'likedSongs';
        const raw = localStorage.getItem(key) || localStorage.getItem('likedSongs');
        if (raw) likedSet = new Set(JSON.parse(raw).map(Number));
      }
    } catch (e) {}

    let draggedIdx = null;

    tracks.forEach((track, idx) => {
      const isUnavailable = Boolean(track.unavailable) || (typeof window !== 'undefined' && window.unavailableIds && window.unavailableIds.has(Number(track.id)));
      const isLiked = likedSet.has(Number(track.id));

      const row = document.createElement('div');
      row.className = `track-row ${isUnavailable ? 'unavailable is-unavailable' : ''}`;
      row.setAttribute('role', 'row');
      row.setAttribute('tabindex', '0');
      row.setAttribute('data-song-id', String(track.id));
      row.setAttribute('data-row-idx', String(idx));
      row.setAttribute('data-idx', String(idx));
      if (isUnavailable) {
        row.setAttribute('aria-disabled', 'true');
        row.setAttribute('title', 'This song is unavailable');
      }

      if (reorderable) {
        row.setAttribute('draggable', 'true');
      }

      row.innerHTML = `
        <div class="col-num" role="cell">
          <span class="track-num row-num">${idx + 1}</span>
          <button type="button" class="row-play-btn" aria-label="Play ${escapeHtml(track.title)}" ${isUnavailable ? 'disabled' : ''}>
            <i class="fa-solid fa-play"></i>
          </button>
          <div class="eq-bars table-eq-bars" aria-hidden="true">
            <span class="eq-bar"></span>
            <span class="eq-bar"></span>
            <span class="eq-bar"></span>
          </div>
        </div>

        <div class="col-title" role="cell">
          <img src="${escapeHtml(track.cover || '')}" alt="" class="row-thumb" loading="lazy">
          <div class="row-info">
            <span class="track-title row-title">${escapeHtml(track.title)}</span>
            <a href="#artist/${encodeURIComponent(track.artist || '')}" class="row-artist clickable-artist" data-artist-id="${escapeHtml(track.artist || '')}">
              ${escapeHtml(track.artist || 'Unknown')}
            </a>
          </div>
        </div>

        ${showAlbum ? `
          <div class="col-album hide-mobile" role="cell">
            <a href="#album/${encodeURIComponent(track.album || '')}" class="clickable-album" data-album-id="${escapeHtml(track.album || '')}">
              ${escapeHtml(track.album || '-')}
            </a>
          </div>
        ` : ''}

        <div class="col-duration" role="cell">
          <button type="button" class="card-heart-btn ${isLiked ? 'liked' : ''}" data-song-id="${track.id}" aria-label="${isLiked ? 'Unlike' : 'Like'}" title="${isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}">
            <i class="fa-${isLiked ? 'solid' : 'regular'} fa-heart"></i>
          </button>
          <span class="row-dur" data-duration-song-id="${track.id}">${formatTrackDuration(track)}</span>
          <button type="button" class="row-menu-btn icon-btn" aria-label="More options for ${escapeHtml(track.title)}" title="More options">
            <i class="fa-solid fa-ellipsis"></i>
          </button>
        </div>
      `;

      // Play / Pause toggle action on row or play button
      const handleRowPlayToggle = () => {
        if (isUnavailable) {
          if (window.showToast) window.showToast('This track is unavailable', { type: 'error' });
          return;
        }
        const pb = window.Playback;
        const curState = pb && pb.getState ? pb.getState() : {};
        const isCurrentTrack = curState.currentSong && String(curState.currentSong.id) === String(track.id);

        if (isCurrentTrack) {
          // If this track is already active, toggle play / pause!
          if (pb && typeof pb.togglePlayPause === 'function') {
            pb.togglePlayPause();
          } else if (typeof window.togglePlayPause === 'function') {
            window.togglePlayPause();
          }
        } else {
          // If different track, play it!
          if (pb) {
            pb.setQueue(tracks.map(t => t.id), idx);
            pb.playSong(track);
          } else if (window.playSong) {
            window.playSong(track);
          }
          if (window.AuraAPI) {
            try {
              if (context_uri) {
                window.AuraAPI.put('/me/player/play', { context_uri, offset: { position: idx, uri: `aura:track:${track.id}` } });
              } else {
                window.AuraAPI.put('/me/player/play', { uris: tracks.map(t => `aura:track:${t.id}`), offset: { position: idx, uri: `aura:track:${track.id}` } });
              }
            } catch (e) {
              console.warn('AuraAPI play error:', e);
            }
          }
        }
      };

      row.onclick = (e) => {
        if (e.target.closest('a') || e.target.closest('button')) return;
        handleRowPlayToggle();
      };

      row.querySelector('.row-play-btn').onclick = (e) => {
        e.stopPropagation();
        handleRowPlayToggle();
      };

      row.ondblclick = (e) => {
        if (e.target.closest('a') || e.target.closest('button')) return;
        handleRowPlayToggle();
      };

      // Keyboard navigation
      row.onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleRowPlayToggle();
        } else if (e.key === ' ') {
          e.preventDefault(); // do not scroll
          handleRowPlayToggle();
        } else if (reorderable && (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown'))) {
          e.preventDefault();
          const targetIdx = e.key === 'ArrowUp' ? idx - 1 : idx + 1;
          if (targetIdx >= 0 && targetIdx < tracks.length && onReorder) {
            onReorder(idx, targetIdx);
          }
        }
      };

      // Like button
      const heartBtn = row.querySelector('.card-heart-btn');
      heartBtn.onclick = (e) => {
        e.stopPropagation();
        if (window.toggleLike) {
          window.toggleLike(track.id);
        } else if (window.AuraAPI) {
          const liked = heartBtn.classList.contains('liked');
          if (liked) AuraAPI.delete('/me/tracks', { ids: [String(track.id)] });
          else AuraAPI.put('/me/tracks', { ids: [String(track.id)] });
        }
      };

      // Three-dot options menu
      const menuBtn = row.querySelector('.row-menu-btn');
      menuBtn.onclick = (e) => {
        e.stopPropagation();
        openTrackContextMenu(e, track, { playlistId, showRemove, idx, onReorder });
      };

      // Drag and drop reordering
      if (reorderable) {
        row.ondragstart = (e) => {
          draggedIdx = idx;
          row.classList.add('dragging');
          e.dataTransfer.effectAllowed = 'move';
        };
        row.ondragend = () => {
          row.classList.remove('dragging');
          draggedIdx = null;
          table.querySelectorAll('.drag-over').forEach(r => r.classList.remove('drag-over'));
        };
        row.ondragover = (e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          row.classList.add('drag-over');
        };
        row.ondragleave = () => {
          row.classList.remove('drag-over');
        };
        row.ondrop = (e) => {
          e.preventDefault();
          row.classList.remove('drag-over');
          if (draggedIdx !== null && draggedIdx !== idx && onReorder) {
            onReorder(draggedIdx, idx);
          }
        };
      }

      table.appendChild(row);
    });

    tableWrap.appendChild(table);
    if (window.NowPlayingMarker) {
      window.NowPlayingMarker.apply(tableWrap);
    }
    return tableWrap;
  };

  // Track context menu popup
  const openTrackContextMenu = (event, track, { playlistId, showRemove, idx, onReorder }) => {
    // Remove existing popups
    document.querySelectorAll('.track-context-popup').forEach(p => p.remove());

    const menu = document.createElement('div');
    menu.className = 'context-menu track-context-popup';
    menu.setAttribute('role', 'menu');

    let html = `
      <button type="button" class="ctx-item" data-action="add-queue"><i class="fa-solid fa-list-check"></i> Add to queue</button>
      <button type="button" class="ctx-item" data-action="play-next"><i class="fa-solid fa-angles-right"></i> Play next</button>
      <button type="button" class="ctx-item" data-action="add-playlist"><i class="fa-solid fa-plus"></i> Add to playlist</button>
      <div class="ctx-divider"></div>
      <button type="button" class="ctx-item" data-action="go-artist"><i class="fa-solid fa-user"></i> Go to artist</button>
      <button type="button" class="ctx-item" data-action="go-album"><i class="fa-solid fa-compact-disc"></i> Go to album</button>
    `;

    if (showRemove && playlistId) {
      html += `
        <div class="ctx-divider"></div>
        <button type="button" class="ctx-item danger" data-action="remove-playlist"><i class="fa-solid fa-trash"></i> Remove from this playlist</button>
      `;
    }

    if (onReorder) {
      html += `
        <div class="ctx-divider"></div>
        <button type="button" class="ctx-item" data-action="move-up"><i class="fa-solid fa-arrow-up"></i> Move up</button>
        <button type="button" class="ctx-item" data-action="move-down"><i class="fa-solid fa-arrow-down"></i> Move down</button>
      `;
    }

    menu.innerHTML = html;
    document.body.appendChild(menu);

    // Position menu near button (fixed viewport coordinates)
    const triggerEl = event.currentTarget || event.target;
    const rect = triggerEl.getBoundingClientRect();
    menu.style.top = `${Math.max(10, Math.min(window.innerHeight - 260, rect.bottom + 4))}px`;
    menu.style.left = `${Math.max(10, Math.min(window.innerWidth - 210, rect.right - 190))}px`;

    // Handlers
    const isTrackUnavailable = Boolean(track.unavailable) || (typeof window !== 'undefined' && window.unavailableIds && window.unavailableIds.has(Number(track.id)));

    menu.querySelector('[data-action="add-queue"]').onclick = async () => {
      menu.remove();
      if (isTrackUnavailable) {
        if (window.showToast) window.showToast('This track is unavailable', { type: 'error' });
        return;
      }
      if (window.AuraAPI) {
        try {
          await AuraAPI.post(`/me/player/queue?uri=aura:track:${track.id}`);
          if (window.showToast) window.showToast(`Added "${track.title}" to queue`);
        } catch (err) {
          if (window.showToast) window.showToast(err?.message || 'Failed to add to queue', { type: 'error' });
        }
      }
    };

    menu.querySelector('[data-action="play-next"]').onclick = async () => {
      menu.remove();
      if (isTrackUnavailable) {
        if (window.showToast) window.showToast('This track is unavailable', { type: 'error' });
        return;
      }
      if (window.AuraAPI) {
        try {
          await AuraAPI.post(`/me/player/queue?uri=aura:track:${track.id}&position=next`);
          if (window.showToast) window.showToast(`Will play "${track.title}" next`);
        } catch (err) {
          if (window.showToast) window.showToast(err?.message || 'Failed to schedule next track', { type: 'error' });
        }
      }
    };

    menu.querySelector('[data-action="add-playlist"]').onclick = () => {
      menu.remove();
      if (window.openAddToPlaylistModal) {
        window.openAddToPlaylistModal(track.id);
      } else {
        openAddToPlaylistModalFallback(track.id);
      }
    };

    menu.querySelector('[data-action="go-artist"]').onclick = () => {
      menu.remove();
      if (track.artist) {
        window.location.hash = `#artist/${encodeURIComponent(track.artist)}`;
      } else if (window.showToast) {
        window.showToast('Artist information unavailable', { type: 'info' });
      }
    };

    menu.querySelector('[data-action="go-album"]').onclick = () => {
      menu.remove();
      if (track.album) {
        window.location.hash = `#album/${encodeURIComponent(track.album)}`;
      } else if (window.showToast) {
        window.showToast('Album information unavailable', { type: 'info' });
      }
    };

    if (showRemove && playlistId) {
      menu.querySelector('[data-action="remove-playlist"]').onclick = async () => {
        menu.remove();
        if (window.AuraAPI) {
          try {
            await AuraAPI.delete(`/playlists/${playlistId}/tracks`, { ids: [String(track.id)] });
            if (window.showToast) window.showToast('Removed from playlist');
          } catch (err) {
            if (window.showToast) window.showToast(err.message, { type: 'error' });
          }
        }
      };
    }

    if (onReorder) {
      const upBtn = menu.querySelector('[data-action="move-up"]');
      if (upBtn) {
        upBtn.onclick = () => {
          menu.remove();
          if (idx > 0) onReorder(idx, idx - 1);
        };
      }
      const downBtn = menu.querySelector('[data-action="move-down"]');
      if (downBtn) {
        downBtn.onclick = () => {
          menu.remove();
          onReorder(idx, idx + 1);
        };
      }
    }

    // Close on outside click
    const closeListener = (e) => {
      if (!menu.contains(e.target)) {
        menu.remove();
        document.removeEventListener('click', closeListener);
      }
    };
    setTimeout(() => document.addEventListener('click', closeListener), 10);
  };

  const openAddToPlaylistModalFallback = async (songId) => {
    if (!window.AuraAPI || !window.AuraModal) return;
    try {
      const res = await AuraAPI.get('/me/playlists?limit=100');
      const userPlaylists = (res.items || []).filter(p => !p.builtin);

      if (!userPlaylists.length) {
        AuraModal.show({
          title: 'Add to Playlist',
          content: '<p class="modal-confirm-msg">You have no created playlists yet. Create one first to add songs.</p>',
          buttons: [
            { text: 'Close', primary: false },
            {
              text: 'Create Playlist',
              primary: true,
              onClick: () => {
                setTimeout(() => {
                  if (typeof window.openCreatePlaylistModal === 'function') window.openCreatePlaylistModal();
                }, 0);
                return true;
              }
            }
          ]
        });
        return;
      }

      const listDiv = document.createElement('div');
      listDiv.className = 'add-playlist-modal-list';
      userPlaylists.forEach(pl => {
        const plName = pl.name || pl.title;
        const alreadyIn = Array.isArray(pl.songIds) && pl.songIds.map(String).includes(String(songId));
        const count = pl.tracks?.total ?? pl.songIds?.length ?? 0;
        const item = document.createElement('button');
        item.type = 'button';
        item.className = `modal-playlist-option${alreadyIn ? ' already-in' : ''}`;
        item.innerHTML = `
          <span class="modal-pl-left"><i class="fa-solid fa-list"></i> <span>${escapeHtml(plName)}</span></span>
          <span class="modal-pl-meta">${alreadyIn ? '<i class="fa-solid fa-check"></i> Added' : `${count} ${count === 1 ? 'song' : 'songs'}`}</span>
        `;
        item.onclick = async () => {
          try {
            const addRes = await AuraAPI.post(`/playlists/${pl.id}/tracks`, { ids: [String(songId)] });
            if (addRes && addRes.skipped && addRes.skipped.length) {
              if (window.showToast) window.showToast(`Already in "${plName}"`, { type: 'info' });
            } else {
              if (window.showToast) window.showToast(`Added to "${plName}"`);
            }
            AuraModal.close();
          } catch (err) {
            if (window.showToast) window.showToast(err.message, { type: 'error' });
          }
        };
        listDiv.appendChild(item);
      });

      AuraModal.show({
        title: 'Add to Playlist',
        content: listDiv,
        buttons: [{ text: 'Cancel', primary: false }]
      });
    } catch (e) {}
  };

  if (typeof window !== 'undefined') {
    window.openAddToPlaylistModal = openAddToPlaylistModalFallback;
  }

  return {
    renderTrackTable
  };
})();

// Global Export
if (typeof window !== 'undefined') {
  window.AuraTrackTable = AuraTrackTable;
  window.renderTrackTable = AuraTrackTable.renderTrackTable;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuraTrackTable };
}
