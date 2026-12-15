/**
 * ============================================================================
 * AuraWave - Playlist View (#playlist/<id>)
 * ============================================================================
 */

const PlaylistView = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const formatTotalDuration = (seconds) => (
    window.Playback && typeof window.Playback.formatTotalDuration === 'function'
      ? window.Playback.formatTotalDuration(seconds)
      : '--:--'
  );

  async function render(params) {
    const container = document.createElement('div');
    container.className = 'view-page playlist-view';

    const rawId = params?.id;
    if (!rawId) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-compact-disc"></i>
          <h2>Playlist not found</h2>
          <a href="#library" class="btn btn-primary">Go to Library</a>
        </div>
      `;
      return container;
    }

    try {
      const pl = await AuraAPI.get(`/playlists/${rawId}`);
      const isOwner = pl.owner !== 'AuraWave' && !pl.builtin;
      const tracks = pl.items || [];
      const trackIds = tracks.map(t => t.id);
      const totalSecs = window.Playback && typeof window.Playback.getTotalDurationSeconds === 'function'
        ? window.Playback.getTotalDurationSeconds(tracks)
        : tracks.reduce((acc, t) => acc + (Number(t.durationSeconds ?? t.duration) || 0), 0);

      // Render mosaic or cover
      let coverMarkup = '';
      if (pl.cover) {
        coverMarkup = `<img src="${escapeHtml(pl.cover)}" alt="${escapeHtml(pl.name || pl.title)}" class="hero-cover-img">`;
      } else if (tracks.length >= 4) {
        // 2x2 mosaic
        coverMarkup = `
          <div class="mosaic-cover-grid">
            <img src="${escapeHtml(tracks[0]?.cover || 'assets/cover1.jpg')}" alt="Cover 1">
            <img src="${escapeHtml(tracks[1]?.cover || 'assets/cover2.jpg')}" alt="Cover 2">
            <img src="${escapeHtml(tracks[2]?.cover || 'assets/cover3.jpg')}" alt="Cover 3">
            <img src="${escapeHtml(tracks[3]?.cover || 'assets/cover4.jpg')}" alt="Cover 4">
          </div>
        `;
      } else {
        coverMarkup = `
          <div class="default-playlist-cover">
            <i class="fa-solid fa-music"></i>
          </div>
        `;
      }

      const currentUser = window.AuraAuth ? window.AuraAuth.getUser() : null;
      const ownerName = isOwner
        ? ((currentUser && currentUser.name) || (pl.owner && pl.owner !== 'You' ? pl.owner : 'Guest Listener'))
        : (pl.owner || 'AuraWave');

      container.innerHTML = `
        <div class="playlist-hero hero-header" style="background: linear-gradient(180deg, rgba(40,37,31,0.85) 0%, rgba(18,17,16,0.95) 100%);">
          <div class="hero-cover ${tracks.length >= 4 && !pl.cover ? 'mosaic-cover' : ''}">
            ${coverMarkup}
          </div>
          <div class="hero-meta">
            <span class="hero-type">Playlist</span>
            <h1 class="hero-title ${isOwner ? 'editable-title' : ''}" title="${isOwner ? 'Click to rename' : ''}">
              <span class="title-text">${escapeHtml(pl.name || pl.title)}</span>
              ${isOwner ? '<i class="fa-solid fa-pencil rename-hint-icon"></i>' : ''}
            </h1>
            <p class="hero-description">${escapeHtml(pl.description || 'Curated playlist on AuraWave.')}</p>
            <div class="hero-stats">
              <span class="hero-owner"><strong>${isOwner ? `<span class="hero-user-name">${escapeHtml(ownerName)}</span>` : escapeHtml(ownerName)}</strong></span>
              <span class="bullet">•</span>
              <span><strong>${tracks.length}</strong> songs</span>
              ${tracks.length > 0 ? `<span class="bullet">•</span> <span data-collection-duration-ids="${trackIds.join(',')}">${formatTotalDuration(totalSecs)}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="view-content-body">
          <div class="action-bar playlist-action-bar">
            <button class="btn-play-hero play-playlist-btn" data-play-context="true" data-context-ids="${trackIds.join(',')}" aria-label="Play playlist" ${tracks.length === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-play"></i>
            </button>
            <button class="icon-btn shuffle-playlist-btn" aria-label="Shuffle playlist" title="Shuffle" ${tracks.length === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-shuffle"></i>
            </button>
            ${isOwner ? `
              <div class="playlist-owner-actions">
                <button type="button" class="btn btn-secondary btn-sm delete-playlist-btn" aria-label="Delete playlist" title="Delete playlist">
                  <i class="fa-solid fa-trash"></i> Delete Playlist
                </button>
                <div class="playlist-menu-wrap">
                  <button class="icon-btn playlist-more-btn" aria-label="More options" title="More options">
                    <i class="fa-solid fa-ellipsis"></i>
                  </button>
                  <div class="playlist-dropdown-menu playlist-dropdown" style="display: none;">
                    <button type="button" class="ctx-item rename-action"><i class="fa-solid fa-pen"></i> Rename</button>
                    <button type="button" class="ctx-item edit-desc-action"><i class="fa-solid fa-align-left"></i> Edit Details</button>
                    <button type="button" class="ctx-item delete-action ctx-danger"><i class="fa-solid fa-trash"></i> Delete Playlist</button>
                  </div>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="playlist-table-container"></div>

          ${isOwner ? `
            <div class="playlist-add-section">
              <div class="divider"></div>
              <h3>Find songs for your playlist</h3>
              <div class="search-add-box">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" class="add-song-input" placeholder="Search for songs to add..." aria-label="Search songs to add">
              </div>
              <div class="add-song-results"></div>
            </div>
          ` : ''}
        </div>
      `;

      const playBtn = container.querySelector('.play-playlist-btn');
      const shuffleBtn = container.querySelector('.shuffle-playlist-btn');
      const tableWrap = container.querySelector('.playlist-table-container');

      // Playback events
      playBtn?.addEventListener('click', () => {
        if (window.Playback && trackIds.length) {
          window.Playback.play(trackIds, 0, `playlist:${pl.id}`);
        }
      });

      shuffleBtn?.addEventListener('click', () => {
        if (window.Playback && trackIds.length) {
          window.Playback.setShuffle(true);
          const randIdx = Math.floor(Math.random() * trackIds.length);
          window.Playback.play(trackIds, randIdx, `playlist:${pl.id}`);
        }
      });

      // Render track table
      function renderTable() {
        tableWrap.innerHTML = '';
        if (tracks.length === 0) {
          tableWrap.innerHTML = `
            <div class="empty-state">
              <i class="fa-solid fa-music"></i>
              <h3>This playlist is empty</h3>
              <p>Add songs from any song's menu or search below to add tracks.</p>
            </div>
          `;
          return;
        }

        const table = window.renderTrackTable ? window.renderTrackTable(tracks, {
          context_uri: `playlist:${pl.id}`,
          showAlbum: true,
          showRemove: isOwner,
          reorderable: isOwner,
          playlistId: pl.id,
          onReorder: async (fromIndex, toIndex) => {
            try {
              await AuraAPI.put(`/playlists/${pl.id}/tracks`, {
                range_start: fromIndex,
                insert_before: toIndex
              });
              // Local update
              const [moved] = tracks.splice(fromIndex, 1);
              tracks.splice(toIndex, 0, moved);
            } catch (e) {
              if (window.showToast) window.showToast('Failed to reorder tracks', 'error');
            }
          }
        }) : document.createElement('div');

        tableWrap.appendChild(table);
        if (window.NowPlayingMarker) {
          window.NowPlayingMarker.apply(tableWrap);
        }
      }
      renderTable();
      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.apply(container);
      }

      // Owner options: rename, delete, edit desc
      if (isOwner) {
        const moreBtn = container.querySelector('.playlist-more-btn');
        const menu = container.querySelector('.playlist-dropdown');
        const titleEl = container.querySelector('.hero-title');

        const toggleMenu = (open) => {
          if (!menu) return;
          menu.style.display = open ? 'flex' : 'none';
        };

        moreBtn?.addEventListener('click', (e) => {
          e.stopPropagation();
          const isOpen = menu.style.display === 'flex';
          toggleMenu(!isOpen);
        });

        const heroEl = container.querySelector('.playlist-hero');
        heroEl?.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleMenu(true);
        });

        document.addEventListener('click', () => toggleMenu(false));

        const syncHeroMeta = (nextTracks) => {
          const statsEl = container.querySelector('.hero-stats');
          const nextIds = nextTracks.map(t => t.id);
          const nextTotalSecs = window.Playback && typeof window.Playback.getTotalDurationSeconds === 'function'
            ? window.Playback.getTotalDurationSeconds(nextTracks)
            : nextTracks.reduce((acc, t) => acc + (Number(t.durationSeconds ?? t.duration) || 0), 0);
          if (statsEl) {
            statsEl.innerHTML = `
              <span class="hero-owner"><strong><span class="hero-user-name">${escapeHtml(ownerName)}</span></strong></span>
              <span class="bullet">•</span>
              <span><strong>${nextTracks.length}</strong> ${nextTracks.length === 1 ? 'song' : 'songs'}</span>
              ${nextTracks.length > 0 ? `<span class="bullet">•</span> <span data-collection-duration-ids="${nextIds.join(',')}">${formatTotalDuration(nextTotalSecs)}</span>` : ''}
            `;
          }
          if (playBtn) {
            playBtn.disabled = nextTracks.length === 0;
            playBtn.setAttribute('data-context-ids', nextIds.join(','));
          }
          if (shuffleBtn) {
            shuffleBtn.disabled = nextTracks.length === 0;
          }
        };

        if (window.AuraAPI && typeof window.AuraAPI.on === 'function') {
          AuraAPI.on('playlists', async (evt) => {
            if (!document.body.contains(container)) return;
            if (evt && evt.id && String(evt.id) !== String(pl.id)) return;
            try {
              const latest = await AuraAPI.get(`/playlists/${rawId}`);
              if (!document.body.contains(container)) return;
              pl.name = latest.name;
              pl.title = latest.title;
              pl.description = latest.description;
              const txt = container.querySelector('.title-text');
              if (txt) txt.textContent = latest.name || latest.title;
              tracks.length = 0;
              (latest.items || []).forEach(t => tracks.push(t));
              trackIds.length = 0;
              tracks.forEach(t => trackIds.push(t.id));
              syncHeroMeta(tracks);
              renderTable();
            } catch (_) {}
          });
        }

        const triggerRename = () => {
          if (!window.AuraModal) return;
          window.AuraModal.prompt({
            title: 'Rename Playlist',
            label: 'Playlist Name',
            defaultValue: pl.name || pl.title,
            onConfirm: async (newName) => {
              if (!newName || newName === pl.name) return;
              try {
                await AuraAPI.put(`/playlists/${pl.id}`, { name: newName });
                pl.name = newName;
                pl.title = newName;
                const txt = container.querySelector('.title-text');
                if (txt) txt.textContent = newName;
                if (window.showToast) window.showToast('Playlist renamed');
              } catch (e) {
                if (window.showToast) window.showToast('Failed to rename playlist', 'error');
              }
            }
          });
        };

        titleEl?.addEventListener('click', triggerRename);
        container.querySelector('.rename-action')?.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleMenu(false);
          triggerRename();
        });

        container.querySelector('.edit-desc-action')?.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleMenu(false);
          if (!window.AuraModal) return;
          window.AuraModal.prompt({
            title: 'Edit Description',
            label: 'Playlist Description',
            defaultValue: pl.description || '',
            onConfirm: async (newDesc) => {
              try {
                await AuraAPI.put(`/playlists/${pl.id}`, { description: newDesc });
                pl.description = newDesc;
                const descEl = container.querySelector('.hero-description');
                if (descEl) descEl.textContent = newDesc;
                if (window.showToast) window.showToast('Description updated');
              } catch (e) {
                if (window.showToast) window.showToast('Failed to update description', 'error');
              }
            }
          });
        });

        const triggerDelete = () => {
          if (!window.AuraModal) return;
          window.AuraModal.confirm({
            title: 'Delete from Your Library?',
            message: `This will delete "${escapeHtml(pl.name || pl.title)}" from Your Library.`,
            confirmText: 'Delete',
            danger: true,
            onConfirm: async () => {
              try {
                await AuraAPI.delete(`/playlists/${pl.id}`);
                if (window.showToast) window.showToast('Playlist deleted');
                window.location.hash = '#library';
              } catch (e) {
                if (window.showToast) window.showToast('Failed to delete playlist', 'error');
              }
            }
          });
        };

        container.querySelector('.delete-playlist-btn')?.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleMenu(false);
          triggerDelete();
        });

        container.querySelector('.delete-action')?.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleMenu(false);
          triggerDelete();
        });

        // "Add songs" live search
        const addSongInput = container.querySelector('.add-song-input');
        const addSongResults = container.querySelector('.add-song-results');
        let searchTimer = null;

        addSongInput?.addEventListener('input', (e) => {
          clearTimeout(searchTimer);
          const q = e.target.value.trim();
          if (!q) {
            addSongResults.innerHTML = '';
            return;
          }

          searchTimer = setTimeout(async () => {
            try {
              const res = await AuraAPI.get(`/search?q=${encodeURIComponent(q)}&type=track`);
              const searchTracks = res?.tracks?.items || [];
              addSongResults.innerHTML = '';

              if (searchTracks.length === 0) {
                addSongResults.innerHTML = '<div class="no-add-results">No songs found</div>';
                return;
              }

              searchTracks.slice(0, 5).forEach(song => {
                const isAlreadyIn = tracks.some(t => String(t.id) === String(song.id));
                const row = document.createElement('div');
                row.className = 'add-song-row';
                row.innerHTML = `
                  <div class="add-song-left">
                    <img src="${escapeHtml(song.cover || 'assets/cover1.jpg')}" alt="${escapeHtml(song.title)}">
                    <div class="add-song-meta">
                      <span class="add-title">${escapeHtml(song.title)}</span>
                      <span class="add-artist">${escapeHtml(song.artist)}</span>
                    </div>
                  </div>
                  <button class="btn btn-secondary btn-sm add-track-btn" ${isAlreadyIn ? 'disabled' : ''}>
                    ${isAlreadyIn ? 'Added' : 'Add'}
                  </button>
                `;

                const btn = row.querySelector('.add-track-btn');
                btn.addEventListener('click', async () => {
                  try {
                    await AuraAPI.post(`/playlists/${pl.id}/tracks`, { uris: [`aura:track:${song.id}`] });
                    if (!tracks.some(t => String(t.id) === String(song.id))) {
                      tracks.push(song);
                      trackIds.push(song.id);
                    }
                    btn.disabled = true;
                    btn.textContent = 'Added';
                    renderTable();
                    if (window.showToast) window.showToast(`Added to "${pl.name || pl.title}"`);
                  } catch (err) {
                    if (window.showToast) window.showToast('Could not add song', 'error');
                  }
                });

                addSongResults.appendChild(row);
              });
            } catch (err) {}
          }, 250);
        });
      }

      return container;
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <h2>Playlist Unavailable</h2>
          <p>${escapeHtml(err.message || 'Could not load playlist')}</p>
          <a href="#library" class="btn btn-primary">Back to Library</a>
        </div>
      `;
      return container;
    }
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.PlaylistView = PlaylistView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PlaylistView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.playlist = PlaylistView;
}
