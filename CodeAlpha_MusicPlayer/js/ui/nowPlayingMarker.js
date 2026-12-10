/**
 * ============================================================================
 * NowPlayingMarker - Single Source of Truth for Active Playback Markers
 * AuraWave Music Player
 *
 * Applies active/playing classes to track rows, cards, queue items, and page
 * play buttons based exclusively on song ID / context URI and real audio state.
 * Never relies on row index, queue index, or click position.
 * ============================================================================
 */

const NowPlayingMarker = (() => {
  let currentId = null;
  let playing = false;
  let activeRowIdx = null; // optional tie-break for duplicate songs in a playlist
  let currentContextUri = null;

  function normalizeContext(uri) {
    if (!uri) return '';
    let s = String(uri).trim().toLowerCase();
    if (s === 'collection:tracks' || s === 'aura:user:liked' || s === 'liked' || s === 'pl-liked' || s === 'user:liked') {
      return 'liked';
    }
    if (s.startsWith('aura:')) s = s.slice(5);
    return s;
  }

  function apply(root = document) {
    if (!root) root = document;

    // 1. Update all song elements carrying data-song-id
    const elements = root.querySelectorAll('[data-song-id]');
    elements.forEach((el) => {
      const songId = el.getAttribute('data-song-id') || el.dataset.songId;
      const isCurrent = currentId !== null && String(songId) === String(currentId);

      // Tie-break if multiple identical song IDs exist in the same list and a specific row was clicked
      const rowIdx = el.getAttribute('data-row-idx') || el.getAttribute('data-idx') || el.dataset.row;
      const matchesTieBreak = activeRowIdx === null || rowIdx === null || String(rowIdx) === String(activeRowIdx);
      const isMarked = isCurrent && matchesTieBreak;

      el.classList.toggle('is-current', isMarked);
      el.classList.toggle('is-playing', isMarked && playing);
      el.classList.toggle('playing', isMarked); // backwards-compatibility

      if (isMarked) {
        el.setAttribute('aria-current', 'true');
      } else {
        el.removeAttribute('aria-current');
      }

      // Update row-level play button icon if present inside the row
      const rowPlayBtn = el.querySelector('.row-play-btn, .row-play-icon');
      if (rowPlayBtn) {
        const icon = rowPlayBtn.tagName === 'I' ? rowPlayBtn : rowPlayBtn.querySelector('i');
        if (icon) {
          if (isMarked && playing) {
            icon.className = 'fa-solid fa-pause';
          } else {
            icon.className = 'fa-solid fa-play';
          }
        }
        if (rowPlayBtn.hasAttribute('aria-label')) {
          rowPlayBtn.setAttribute('aria-label', isMarked && playing ? 'Pause' : 'Play');
        }
      }
    });

    // 2. Context cards / rows (Library playlists, albums, artists, Liked Songs card)
    const normActiveCtx = normalizeContext(currentContextUri);
    root.querySelectorAll('[data-context-uri]').forEach((card) => {
      const cardCtx = normalizeContext(card.getAttribute('data-context-uri') || card.dataset.contextUri);
      const isCtxCurrent = Boolean(normActiveCtx && cardCtx && normActiveCtx === cardCtx);

      card.classList.toggle('is-current', isCtxCurrent);
      card.classList.toggle('is-playing', isCtxCurrent && playing);
      if (isCtxCurrent) {
        card.setAttribute('aria-current', 'true');
      } else {
        card.removeAttribute('aria-current');
      }

      const playBtn = card.querySelector('.card-play-btn, .play-row-btn');
      if (playBtn) {
        const icon = playBtn.querySelector('i');
        if (icon) {
          icon.className = isCtxCurrent && playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
        }
        const labelBase = card.getAttribute('data-title') || '';
        playBtn.setAttribute('aria-label', `${isCtxCurrent && playing ? 'Pause' : 'Play'} ${labelBase}`.trim());
      }
    });

    // 3. Page-level hero play buttons: show "pause" only if current song belongs to THIS page's context
    const contextBtns = root.querySelectorAll('[data-play-context]');
    contextBtns.forEach((btn) => {
      const rawIds = btn.getAttribute('data-context-ids') || btn.dataset.contextIds || '';
      const ids = rawIds ? rawIds.split(',').map(s => String(s).trim()) : [];
      const here = currentId !== null && ids.includes(String(currentId));

      btn.classList.toggle('is-playing', here && playing);
      btn.setAttribute('aria-label', here && playing ? 'Pause' : 'Play');

      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = here && playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
      }
    });
  }

  function set(song, isPlaying, rowIdx = null, contextUri = undefined) {
    currentId = song ? (song.id !== undefined ? song.id : song) : null;
    playing = !!isPlaying;
    activeRowIdx = rowIdx !== undefined ? rowIdx : null;
    if (contextUri !== undefined) {
      currentContextUri = contextUri;
    }
    apply();
  }

  function setContext(contextUri) {
    currentContextUri = contextUri || null;
    apply();
  }

  function setPlaying(p) {
    playing = !!p;
    apply();
  }

  return {
    set,
    apply,
    setPlaying,
    setContext,
    getId: () => currentId,
    getContext: () => currentContextUri,
    isPlaying: () => playing
  };
})();

// Browser & CommonJS exports
if (typeof window !== 'undefined') {
  window.NowPlayingMarker = NowPlayingMarker;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { NowPlayingMarker };
}
