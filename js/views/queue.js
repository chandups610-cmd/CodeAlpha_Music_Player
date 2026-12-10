/**
 * ============================================================================
 * AuraWave - Queue View (#queue)
 * ============================================================================
 */

const QueueView = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const formatDuration = (track) => {
    if (!track) return '--:--';
    if (window.Playback && typeof window.Playback.getDurationSeconds === 'function') {
      return window.Playback.formatTime(window.Playback.getDurationSeconds(track));
    }
    return window.formatTime ? window.formatTime(track.duration) : '--:--';
  };

  async function render() {
    const container = document.createElement('div');
    container.className = 'view-page queue-view';

    try {
      const qRes = await AuraAPI.get('/me/player/queue');
      const nowPlaying = qRes?.currently_playing;
      let queueList = qRes?.queue || [];

      container.innerHTML = `
        <div class="queue-header">
          <div class="queue-title-row">
            <h1 class="page-title"><i class="fa-solid fa-list-ol"></i> Play Queue</h1>
            ${queueList.length > 0 ? `
              <button class="btn btn-secondary btn-sm clear-queue-btn">
                <i class="fa-solid fa-trash"></i> Clear Queue
              </button>
            ` : ''}
          </div>
        </div>

        <div class="view-content-body queue-body">
          <div class="queue-section now-playing-section">
            <h3 class="queue-section-heading">Now Playing</h3>
            <div class="now-playing-card" ${nowPlaying ? `data-song-id="${nowPlaying.id}"` : ''}>
              ${nowPlaying ? `
                <div class="now-playing-thumb">
                  <img src="${escapeHtml(nowPlaying.cover || 'assets/cover1.jpg')}" alt="${escapeHtml(nowPlaying.title)}">
                  <div class="eq-bars active">
                    <span class="bar"></span><span class="bar"></span><span class="bar"></span><span class="bar"></span>
                  </div>
                </div>
                <div class="now-playing-info">
                  <div class="now-playing-title">${escapeHtml(nowPlaying.title)}</div>
                  <div class="now-playing-artist">
                    <a href="#artist/${escapeHtml((nowPlaying.artist || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'))}">
                      ${escapeHtml(nowPlaying.artist)}
                    </a>
                  </div>
                </div>
                <div class="now-playing-meta">
                  <span data-duration-song-id="${nowPlaying.id}">${escapeHtml(formatDuration(nowPlaying))}</span>
                </div>
              ` : `
                <div class="no-track-playing">
                  <i class="fa-solid fa-volume-xmark"></i>
                  <span>No song currently playing. Select a song to begin.</span>
                </div>
              `}
            </div>
          </div>

          <div class="queue-section next-up-section" style="margin-top: 32px;">
            <div class="next-up-header">
              <h3 class="queue-section-heading">Next In Queue</h3>
              <span class="queue-hint-text">Drag or use Alt+Up/Down to reorder</span>
            </div>

            <div class="queue-list-container" id="queue-items-list"></div>
          </div>
        </div>
      `;

      const listContainer = container.querySelector('#queue-items-list');
      const clearBtn = container.querySelector('.clear-queue-btn');

      clearBtn?.addEventListener('click', async () => {
        try {
          await AuraAPI.delete('/me/player/queue');
          queueList = [];
          renderQueueList();
          if (clearBtn) clearBtn.style.display = 'none';
          if (window.showToast) window.showToast('Queue cleared');
        } catch (e) {
          if (window.showToast) window.showToast('Failed to clear queue', 'error');
        }
      });

      function renderQueueList() {
        listContainer.innerHTML = '';
        if (!queueList || queueList.length === 0) {
          listContainer.innerHTML = `
            <div class="empty-state queue-empty">
              <i class="fa-solid fa-layer-group"></i>
              <h3>Your queue is empty</h3>
              <p>Add songs to queue using the 3-dot menu or "Play next" on any track.</p>
              <a href="#search" class="btn btn-primary">Find Songs</a>
            </div>
          `;
          if (clearBtn) clearBtn.style.display = 'none';
          return;
        }

        if (clearBtn) clearBtn.style.display = 'inline-flex';

        queueList.forEach((track, index) => {
          const row = document.createElement('div');
          row.className = 'queue-row';
          row.setAttribute('draggable', 'true');
          row.setAttribute('tabindex', '0');
          row.setAttribute('data-song-id', String(track.id));
          row.dataset.index = index;

          row.innerHTML = `
            <div class="queue-drag-handle" title="Drag to reorder" aria-label="Drag handle">
              <i class="fa-solid fa-grip-vertical"></i>
            </div>
            <span class="queue-index">${index + 1}</span>
            <div class="queue-thumb">
              <img src="${escapeHtml(track.cover || 'assets/cover1.jpg')}" alt="${escapeHtml(track.title)}">
            </div>
            <div class="queue-meta">
              <span class="queue-track-title">${escapeHtml(track.title)}</span>
              <span class="queue-track-artist">${escapeHtml(track.artist)}</span>
            </div>
            <div class="queue-row-right">
              <span class="queue-duration" data-duration-song-id="${track.id}">${escapeHtml(formatDuration(track))}</span>
              <button class="icon-btn remove-queue-btn" title="Remove from queue" aria-label="Remove from queue">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          `;

          // Remove item
          const removeBtn = row.querySelector('.remove-queue-btn');
          removeBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            try {
              await AuraAPI.delete(`/me/player/queue?index=${index}`);
              queueList.splice(index, 1);
              renderQueueList();
              if (window.showToast) window.showToast(`Removed from queue`);
            } catch (err) {}
          });

          // Play on row double click or enter
          row.addEventListener('dblclick', () => {
            if (window.Playback) {
              window.Playback.playSong(track);
              AuraAPI.delete(`/me/player/queue?index=${index}`).catch(() => {});
            }
          });

          // Drag and drop reordering
          row.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', String(index));
            row.classList.add('dragging');
          });

          row.addEventListener('dragend', () => {
            row.classList.remove('dragging');
          });

          row.addEventListener('dragover', (e) => {
            e.preventDefault();
            row.classList.add('drag-over');
          });

          row.addEventListener('dragleave', () => {
            row.classList.remove('drag-over');
          });

          row.addEventListener('drop', async (e) => {
            e.preventDefault();
            row.classList.remove('drag-over');
            const fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
            const toIdx = index;
            if (isNaN(fromIdx) || fromIdx === toIdx) return;

            try {
              await AuraAPI.put('/me/player/queue', { range_start: fromIdx, insert_before: toIdx });
              const [moved] = queueList.splice(fromIdx, 1);
              queueList.splice(toIdx, 0, moved);
              renderQueueList();
            } catch (err) {}
          });

          // Alt+Up / Alt+Down keyboard reordering
          row.addEventListener('keydown', async (e) => {
            if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
              e.preventDefault();
              const targetIdx = e.key === 'ArrowUp' ? index - 1 : index + 1;
              if (targetIdx < 0 || targetIdx >= queueList.length) return;

              try {
                await AuraAPI.put('/me/player/queue', { range_start: index, insert_before: targetIdx });
                const [moved] = queueList.splice(index, 1);
                queueList.splice(targetIdx, 0, moved);
                renderQueueList();
                // Focus reordered row
                const rows = listContainer.querySelectorAll('.queue-row');
                if (rows[targetIdx]) rows[targetIdx].focus();
              } catch (err) {}
            }
          });

          listContainer.appendChild(row);
        });
        if (window.NowPlayingMarker) {
          window.NowPlayingMarker.apply(listContainer);
        }
      }

      renderQueueList();
      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.apply(container);
      }
      return container;
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <h2>Failed to load Queue</h2>
          <p>${escapeHtml(err.message || 'Unknown error occurred')}</p>
        </div>
      `;
      return container;
    }
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.QueueView = QueueView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { QueueView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.queue = QueueView;
}
