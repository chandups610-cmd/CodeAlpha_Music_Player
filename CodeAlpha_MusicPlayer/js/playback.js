/**
 * ============================================================================
 * Playback - Central Audio Playback Controller
 * AuraWave Music Player
 *
 * The ONLY module in the entire application allowed to touch the <audio> element.
 * Encapsulates playback states, Web Audio API hooks, MediaSession, unplayable track guards,
 * deduplicated error handling, queue consumption, and cross-tab sync.
 * ============================================================================
 */

const Playback = (() => {
  // Locate or create the singleton <audio> element
  let audio = document.getElementById('audio-player') || document.getElementById('audio');
  if (!audio) {
    audio = document.createElement('audio');
    audio.id = 'audio-player';
    audio.preload = 'metadata';
    document.body.appendChild(audio);
  }

  // State
  let currentSong = null;
  let currentContextUri = null;
  let isPlaying = false;
  let isBuffering = false;
  let volume = 0.8;
  let shuffle = false;
  let repeatMode = 0; // 0: off, 1: all, 2: one
  let playbackQueue = [];
  let queueIndex = 0;
  let consecutiveErrors = 0;
  const MAX_CONSECUTIVE_ERRORS = 5;

  // Event listeners registry
  const listeners = {
    play: [],
    pause: [],
    timeupdate: [],
    songchange: [],
    durationchange: [],
    ended: [],
    error: [],
    volumechange: [],
    buffering: []
  };

  // Real audio durations cache (keyed by String(song.id)) + localStorage persistence tied to src & catalog version
  const realDurations = Object.create(null);
  const DURATION_CACHE_KEY = 'aurawave_real_durations_v1';
  let durationStore = null;
  let seekPendingTarget = null;
  let seekPendingUntil = 0;

  const getCatalog = () => (typeof songs !== 'undefined' && Array.isArray(songs))
    ? songs
    : (typeof window !== 'undefined' && Array.isArray(window.songs) ? window.songs : []);

  const getCatalogVersion = () => {
    if (typeof document === 'undefined') return 'songs.js';
    const scriptEl = document.querySelector('script[src*="songs.js"]');
    return scriptEl ? scriptEl.getAttribute('src') : 'songs.js';
  };

  const getDurationCacheEntryKey = (song) => {
    if (!song || song.id === undefined || song.id === null || !song.src) return null;
    return `${getCatalogVersion()}|${song.id}|${song.src}`;
  };

  const loadDurationStore = () => {
    if (durationStore) return durationStore;
    durationStore = Object.create(null);
    try {
      const raw = localStorage.getItem(DURATION_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.assign(durationStore, parsed);
        }
      }
    } catch (e) {}
    // Hydrate matching catalog entries and prune stale keys
    const cat = getCatalog();
    const activeKeys = new Set();
    cat.forEach((s) => {
      const key = getDurationCacheEntryKey(s);
      if (!key) return;
      activeKeys.add(key);
      const cached = Number(durationStore[key]);
      if (Number.isFinite(cached) && cached > 0) {
        realDurations[String(s.id)] = cached;
      }
    });
    if (cat.length > 0) {
      let pruned = false;
      Object.keys(durationStore).forEach((k) => {
        if (!activeKeys.has(k)) {
          delete durationStore[k];
          pruned = true;
        }
      });
      if (pruned) {
        try { localStorage.setItem(DURATION_CACHE_KEY, JSON.stringify(durationStore)); } catch (e) {}
      }
    }
    return durationStore;
  };

  const saveDurationToStore = (song, seconds) => {
    const key = getDurationCacheEntryKey(song);
    if (!key) return;
    const storeMap = loadDurationStore();
    storeMap[key] = seconds;
    try { localStorage.setItem(DURATION_CACHE_KEY, JSON.stringify(storeMap)); } catch (e) {}
  };

  const getSongRecord = (songOrId) => {
    if (!songOrId && songOrId !== 0) return null;
    if (typeof songOrId === 'object') return songOrId;
    return getCatalog().find((s) => String(s.id) === String(songOrId)) || null;
  };

  const getDurationSeconds = (songOrId) => {
    const song = getSongRecord(songOrId);
    const id = song ? String(song.id) : (songOrId !== undefined && songOrId !== null ? String(songOrId) : null);
    if (id && currentSong && String(currentSong.id) === id && Number.isFinite(audio.duration) && audio.duration > 0) {
      return audio.duration;
    }
    if (id && Number.isFinite(realDurations[id]) && realDurations[id] > 0) {
      return realDurations[id];
    }
    if (song) {
      const typed = typeof song.durationSeconds === 'number' ? song.durationSeconds : Number(song.duration);
      if (Number.isFinite(typed) && typed > 0) return typed;
    }
    return null;
  };

  const getTotalDurationSeconds = (tracksOrIds = []) => {
    return (tracksOrIds || []).reduce((acc, item) => {
      const sec = getDurationSeconds(item);
      return acc + (Number.isFinite(sec) && sec > 0 ? sec : 0);
    }, 0);
  };

  const formatTime = (seconds) => {
    if (seconds === null || seconds === undefined || seconds === '') return '--:--';
    const num = Number(seconds);
    if (!Number.isFinite(num) || num < 0) return '--:--';
    const total = Math.floor(num);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const formatTotalDuration = (totalSeconds) => {
    if (totalSeconds === null || totalSeconds === undefined || !Number.isFinite(Number(totalSeconds)) || Number(totalSeconds) < 0) {
      return '--:--';
    }
    const total = Math.floor(Number(totalSeconds));
    if (total === 0) return '0 sec';
    if (total < 60) return `${total} sec`;
    if (total < 3600) {
      const m = Math.floor(total / 60);
      const s = total % 60;
      return s > 0 ? `${m} min ${s} sec` : `${m} min`;
    }
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
  };

  const getActiveSong = () => currentSong || (typeof window !== 'undefined' ? window.currentSong : null) || (typeof state !== 'undefined' && state ? state.currentSong : null);

  const syncDurationUI = (songId) => {
    const idStr = String(songId);
    const durSec = getDurationSeconds(idStr);
    const label = formatTime(durSec);

    if (typeof document === 'undefined') return;

    const active = getActiveSong();
    if (active && String(active.id) === idStr) {
      const barTotal = document.getElementById('bar-total-duration');
      const fsTotal = document.getElementById('fs-total-duration');
      const npTotal = document.getElementById('np-total');
      if (barTotal) barTotal.textContent = label;
      if (fsTotal) fsTotal.textContent = label;
      if (npTotal) npTotal.textContent = label;
    }

    document.querySelectorAll(`[data-duration-song-id="${idStr}"]`).forEach((el) => {
      el.textContent = label;
    });

    document.querySelectorAll(`.song-row[data-song-id="${idStr}"]`).forEach((row) => {
      const durSpan = row.querySelector('.row-dur, .row-duration, .col-time');
      if (durSpan && !durSpan.querySelector('.row-duration')) {
        durSpan.textContent = label;
      }
    });

    document.querySelectorAll('[data-collection-duration-ids]').forEach((el) => {
      const rawIds = el.getAttribute('data-collection-duration-ids') || '';
      const idList = rawIds.split(',').map((x) => x.trim()).filter(Boolean);
      if (idList.includes(idStr)) {
        el.textContent = formatTotalDuration(getTotalDurationSeconds(idList));
      }
    });
  };

  const recordRealDuration = (song, seconds) => {
    const s = getSongRecord(song);
    if (!s || !Number.isFinite(seconds) || seconds <= 0) return;
    const idStr = String(s.id);
    const prev = realDurations[idStr];
    const changed = prev === undefined || Math.abs(prev - seconds) > 0.05;
    realDurations[idStr] = seconds;
    saveDurationToStore(s, seconds);
    if (changed) {
      syncDurationUI(idStr);
      emit('durationchange', { id: s.id, song: s, duration: seconds });
    }
  };

  loadDurationStore();

  const emit = (event, data) => {
    if (listeners[event]) {
      listeners[event].forEach(fn => {
        try { fn(data); } catch (e) { console.error('Playback listener error:', e); }
      });
    }
  };

  // Helper to test if a song is playable
  const isPlayable = (song) => {
    if (!song) return false;
    if (song.unavailable === true) return false;
    if (!song.src || song.src.trim() === '') return false;
    return true;
  };

  // Update MediaSession
  const updateMediaSession = (song) => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !song) return;

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title || 'Unknown Title',
        artist: song.artist || 'Unknown Artist',
        album: song.album || 'AuraWave',
        artwork: song.cover ? [
          { src: song.cover, sizes: '96x96', type: 'image/jpeg' },
          { src: song.cover, sizes: '128x128', type: 'image/jpeg' },
          { src: song.cover, sizes: '256x256', type: 'image/jpeg' },
          { src: song.cover, sizes: '512x512', type: 'image/jpeg' }
        ] : []
      });

      navigator.mediaSession.setActionHandler('play', () => {
        if (window.AuraAPI) AuraAPI.put('/me/player/play');
        else Playback.play();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (window.AuraAPI) AuraAPI.put('/me/player/pause');
        else Playback.pause();
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        if (window.AuraAPI) AuraAPI.post('/me/player/next');
        else Playback.next();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        if (window.AuraAPI) AuraAPI.post('/me/player/previous');
        else Playback.previous();
      });
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime !== undefined) {
          if (window.AuraAPI) AuraAPI.put(`/me/player/seek?position_ms=${Math.round(details.seekTime * 1000)}`);
          else Playback.seekTo(details.seekTime);
        }
      });

      syncMediaSessionPosition();
    } catch (e) {}
  };

  const syncMediaSessionPosition = () => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !('setPositionState' in navigator.mediaSession)) return;
    const active = getActiveSong();
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : null;
    if (!active || !dur) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: dur,
        playbackRate: audio.playbackRate || 1,
        position: Math.max(0, Math.min(audio.currentTime || 0, dur))
      });
    } catch (e) {}
  };

  // Sync Bottom Player Bar and Mini Player UI
  const syncPlayerBar = (song) => {
    if (!song) return;

    const barCover = document.getElementById('bar-cover');
    const barTitle = document.getElementById('bar-song-title');
    const barArtist = document.getElementById('bar-song-artist');
    const barTotalDuration = document.getElementById('bar-total-duration');
    const barCurrentTime = document.getElementById('bar-current-time');
    const barHeart = document.getElementById('bar-heart-btn');
    const fsCover = document.getElementById('fs-cover-img');
    const fsTitle = document.getElementById('fs-song-title');
    const fsArtist = document.getElementById('fs-song-artist');
    const fsTotalDuration = document.getElementById('fs-total-duration');
    const fsCurrentTime = document.getElementById('fs-current-time');
    const fsBgBlur = document.getElementById('fs-bg-blur');
    const fsHeart = document.getElementById('fs-heart-btn');
    const npTotal = document.getElementById('np-total');
    const npCurrent = document.getElementById('np-current');
    const rpCover = document.getElementById('rp-cover');
    const rpTitle = document.getElementById('rp-song-title');
    const rpArtist = document.getElementById('rp-song-artist');
    const rpHeart = document.getElementById('rp-heart-btn');

    const durLabel = formatTime(getDurationSeconds(song));

    if (barCover) {
      barCover.src = song.cover || '';
      barCover.alt = song.title || '';
    }
    if (barTitle) {
      barTitle.textContent = song.title || 'Select a track';
      barTitle.title = song.title || '';
    }
    if (barArtist) {
      barArtist.textContent = song.artist || 'AuraWave';
      barArtist.title = `View artist: ${song.artist}`;
      barArtist.setAttribute('data-artist-id', song.artist || '');
    }
    if (barTotalDuration) barTotalDuration.textContent = durLabel;
    if (barCurrentTime) barCurrentTime.textContent = formatTime(0);

    if (fsCover) {
      fsCover.src = song.cover || '';
      fsCover.alt = song.title || '';
    }
    if (fsTitle) fsTitle.textContent = song.title || '';
    if (fsArtist) fsArtist.textContent = song.artist || '';
    if (fsTotalDuration) fsTotalDuration.textContent = durLabel;
    if (fsCurrentTime) fsCurrentTime.textContent = formatTime(0);
    if (npTotal) npTotal.textContent = durLabel;
    if (npCurrent) npCurrent.textContent = formatTime(0);
    if (fsBgBlur && song.cover) fsBgBlur.style.backgroundImage = `url("${song.cover}")`;

    if (rpCover) {
      rpCover.src = song.cover || '';
      rpCover.alt = song.title || '';
    }
    if (rpTitle) rpTitle.textContent = song.title || '';
    if (rpArtist) rpArtist.textContent = song.artist || '';

    // Check liked status via AuraAPI, state, or store
    let isLiked = false;
    try {
      if (typeof window !== 'undefined' && window.AuraAPI && typeof window.AuraAPI.getLikedIds === 'function') {
        isLiked = window.AuraAPI.getLikedIds().map(Number).includes(Number(song.id));
      } else if (typeof state !== 'undefined' && state && state.likedSongs) {
        isLiked = state.likedSongs.has(Number(song.id));
      } else {
        const auth = window.AuraAuth;
        const key = auth && auth.userKey ? auth.userKey('likedSongs') : 'likedSongs';
        const raw = localStorage.getItem(key) || localStorage.getItem('likedSongs');
        if (raw) {
          const arr = JSON.parse(raw);
          isLiked = arr.map(Number).includes(Number(song.id));
        }
      }
    } catch (e) {}

    const applyHeartBtnState = (btn, iconEl) => {
      if (!btn) return;
      btn.classList.toggle('active', isLiked);
      btn.classList.toggle('liked', isLiked);
      btn.setAttribute('aria-pressed', String(isLiked));
      btn.title = isLiked ? 'Remove from Liked Songs (L)' : 'Save to Liked Songs (L)';
      const outline = btn.querySelector('.heart-outline');
      const filled = btn.querySelector('.heart-filled');
      if (outline && filled) {
        outline.style.display = isLiked ? 'none' : 'block';
        filled.style.display = isLiked ? 'block' : 'none';
      } else if (iconEl) {
        iconEl.className = isLiked ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
      }
    };

    applyHeartBtnState(barHeart);
    applyHeartBtnState(fsHeart);
    applyHeartBtnState(rpHeart, document.getElementById('rp-heart-icon'));
    if (typeof window !== 'undefined' && typeof window.updateHeartButtons === 'function') {
      window.updateHeartButtons(song.id);
    }

    // Dynamic background gradient sampling if album art has dominant color
    if (song.dominantColor && window.updateDynamicGradient) {
      window.updateDynamicGradient(song.dominantColor);
    }
  };

  // Update Play/Pause Buttons UI across entire app
  const syncPlayPauseUI = (playing) => {
    isPlaying = playing;
    if (typeof state !== 'undefined' && state) {
      state.isPlaying = playing;
    }

    // 1. Bottom Player Bar Play/Pause Button
    const barPlayIcon = document.getElementById('bar-play-icon');
    const barPauseIcon = document.getElementById('bar-pause-icon');
    const barSpinnerIcon = document.getElementById('bar-spinner-icon');
    if (barPlayIcon && barPauseIcon) {
      barPlayIcon.style.display = playing ? 'none' : 'block';
      barPauseIcon.style.display = playing ? 'block' : 'none';
      if (barSpinnerIcon) barSpinnerIcon.style.display = 'none';
    }
    const barBtn = document.getElementById('bar-play-pause-btn') || document.getElementById('bar-play-btn');
    if (barBtn) {
      barBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      barBtn.title = playing ? 'Pause (Space)' : 'Play (Space)';
      const btnIcon = barBtn.querySelector('i');
      if (btnIcon) btnIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
    }

    // 2. Fullscreen Play/Pause Button
    const fsPlayIcon = document.getElementById('fs-play-icon');
    const fsPauseIcon = document.getElementById('fs-pause-icon');
    const fsSpinnerIcon = document.getElementById('fs-spinner-icon');
    if (fsPlayIcon && fsPauseIcon) {
      fsPlayIcon.style.display = playing ? 'none' : 'block';
      fsPauseIcon.style.display = playing ? 'block' : 'none';
      if (fsSpinnerIcon) fsSpinnerIcon.style.display = 'none';
    }
    const fsBtn = document.getElementById('fs-play-pause-btn') || document.getElementById('fs-play-btn');
    if (fsBtn) {
      fsBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      fsBtn.title = playing ? 'Pause (Space)' : 'Play (Space)';
      const fsIcon = fsBtn.querySelector('i');
      if (fsIcon) fsIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
    }

    // 3. Mobile Play/Pause Button
    const mobileBtn = document.getElementById('mobile-play-btn');
    if (mobileBtn) {
      const mIcon = mobileBtn.querySelector('i');
      if (mIcon) mIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
      mobileBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    }

    // 4. Drive NowPlayingMarker (Unified active state & context play buttons)
    if (window.NowPlayingMarker) {
      window.NowPlayingMarker.setPlaying(playing);
    } else {
      document.querySelectorAll('.btn-play-hero, .hero-play-btn, .play-liked-btn').forEach(btn => {
        const icon = btn.querySelector('i');
        if (icon) {
          icon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
        }
        btn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      });
    }
  };

  // Wire HTMLAudioElement events
  audio.addEventListener('play', () => {
    isPlaying = true;
    if (typeof state !== 'undefined' && state) {
      state.isPlaying = true;
    }
    syncPlayPauseUI(true);
    emit('play', currentSong);
    if (window.AuraDevices && window.AuraDevices.notifyPlaybackStarted) {
      window.AuraDevices.notifyPlaybackStarted();
    }
  });

  audio.addEventListener('pause', () => {
    isPlaying = false;
    if (typeof state !== 'undefined' && state) {
      state.isPlaying = false;
    }
    syncPlayPauseUI(false);
    emit('pause', currentSong);
  });

  const handleAudioDuration = () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      const active = getActiveSong();
      if (active) {
        recordRealDuration(active, audio.duration);
      }
      const durLabel = formatTime(audio.duration);
      const barTotalDuration = document.getElementById('bar-total-duration');
      const fsTotalDuration = document.getElementById('fs-total-duration');
      const npTotal = document.getElementById('np-total');
      if (barTotalDuration) barTotalDuration.textContent = durLabel;
      if (fsTotalDuration) fsTotalDuration.textContent = durLabel;
      if (npTotal) npTotal.textContent = durLabel;
      syncMediaSessionPosition();
    }
  };

  audio.addEventListener('loadedmetadata', handleAudioDuration);
  audio.addEventListener('durationchange', handleAudioDuration);

  audio.addEventListener('seeked', () => {
    seekPendingTarget = null;
    seekPendingUntil = 0;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (getDurationSeconds(getActiveSong()) || 0);
    const cur = dur > 0 ? Math.max(0, Math.min(audio.currentTime || 0, dur)) : (audio.currentTime || 0);
    const miniFill = document.getElementById('mini-progress-fill');
    if (miniFill && dur > 0) miniFill.style.width = `${(cur / dur) * 100}%`;
    syncMediaSessionPosition();
  });

  audio.addEventListener('timeupdate', () => {
    if (audio.seeking || (seekPendingUntil && Date.now() < seekPendingUntil)) return;
    const active = getActiveSong();
    const dur = Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
      : (active ? (getDurationSeconds(active) || 0) : 0);
    const cur = dur > 0 ? Math.min(audio.currentTime || 0, dur) : (audio.currentTime || 0);
    emit('timeupdate', { currentTime: cur, duration: dur, percent: dur > 0 ? (cur / dur) * 100 : 0 });

    // Update mini-progress line
    const miniFill = document.getElementById('mini-progress-fill');
    if (miniFill && dur > 0) {
      miniFill.style.width = `${(cur / dur) * 100}%`;
    }
  });

  audio.addEventListener('waiting', () => {
    isBuffering = true;
    emit('buffering', true);
  });

  audio.addEventListener('playing', () => {
    isBuffering = false;
    consecutiveErrors = 0;
    emit('buffering', false);
  });

  audio.addEventListener('ended', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      const endLabel = formatTime(audio.duration);
      const barCur = document.getElementById('bar-current-time');
      const fsCur = document.getElementById('fs-current-time');
      const npCur = document.getElementById('np-current');
      const pFill = document.getElementById('progress-fill');
      const pThumb = document.getElementById('progress-thumb');
      const fsFill = document.getElementById('fs-progress-fill');
      const fsThumb = document.getElementById('fs-progress-thumb');
      const miniFill = document.getElementById('mini-progress-fill');
      if (barCur) barCur.textContent = endLabel;
      if (fsCur) fsCur.textContent = endLabel;
      if (npCur) npCur.textContent = endLabel;
      if (pFill) pFill.style.width = '100%';
      if (pThumb) pThumb.style.left = '100%';
      if (fsFill) fsFill.style.width = '100%';
      if (fsThumb) fsThumb.style.left = '100%';
      if (miniFill) miniFill.style.width = '100%';
    }
    emit('ended', currentSong);
    if (typeof SleepTimer !== 'undefined' && SleepTimer.isEndOfTrackActive && SleepTimer.isEndOfTrackActive()) {
      return;
    }
    const activeRepeat = (typeof state !== 'undefined' && typeof state.repeatMode === 'number')
      ? state.repeatMode
      : repeatMode;
    if (activeRepeat === 2) {
      // Repeat One
      audio.currentTime = 0;
      audio.play().catch(e => console.warn('Replay failed:', e));
    } else {
      Playback.next();
    }
  });

  // Dedicated single error handler
  audio.addEventListener('error', (e) => {
    console.warn('Audio playback error on:', audio.src, e);
    consecutiveErrors++;

    if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
      if (window.showToast) {
        window.showToast('Unable to play audio. Playback paused.', { type: 'error', key: 'max-audio-errors' });
      }
      Playback.pause();
      consecutiveErrors = 0;
      return;
    }

    if (window.showToast) {
      window.showToast('Audio file unavailable, skipping to next track...', { type: 'error', key: 'audio-load-error' });
    }

    setTimeout(() => {
      Playback.next();
    }, 400);
  });

  return {
    getAudioElement() {
      return audio;
    },

    getState() {
      const active = getActiveSong();
      const dur = Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : (active ? (getDurationSeconds(active) || 0) : 0);
      return {
        isPlaying: !audio.paused && isPlaying,
        currentSong: getActiveSong(),
        currentTime: this.isSeekPending() ? seekPendingTarget : (audio.currentTime || 0),
        duration: dur,
        volume: typeof audio.volume === 'number' ? audio.volume : volume,
        shuffle,
        repeatMode,
        isBuffering
      };
    },

    formatTime,
    formatTotalDuration,
    getDurationSeconds,
    getTotalDurationSeconds,
    recordRealDuration,
    refreshVisibleDurations: syncDurationUI,
    syncMediaSessionPosition,

    beginSeek(seconds) {
      if (Number.isFinite(seconds) && seconds >= 0) {
        seekPendingTarget = seconds;
        seekPendingUntil = Date.now() + 350;
      }
    },

    isSeekPending() {
      return Boolean(audio.seeking || (seekPendingUntil && Date.now() < seekPendingUntil));
    },

    getSeekPreviewTime() {
      return seekPendingTarget;
    },

    on(event, callback) {
      if (listeners[event]) listeners[event].push(callback);
    },

    onSongChange(callback) {
      this.on('songchange', callback);
    },

    loadSong(song) {
      if (!song) return;
      seekPendingTarget = null;
      seekPendingUntil = 0;
      currentSong = song;
      window.currentSong = song;
      if (typeof state !== 'undefined' && state) {
        state.currentSong = song;
      }

      // Same-origin CORS vs external audio
      const isExternal = song.src && (song.src.startsWith('http://') || song.src.startsWith('https://'));
      const isSameOrigin = !isExternal || (song.src && song.src.startsWith(window.location.origin));
      if (isSameOrigin) {
        audio.crossOrigin = 'anonymous';
      } else {
        audio.removeAttribute('crossOrigin');
      }

      audio.src = song.src;
      syncPlayerBar(song);
      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.set(song, !audio.paused, null, currentContextUri);
      }
      syncPlayPauseUI(!audio.paused);
      updateMediaSession(song);
      emit('songchange', song);
    },

    syncPlayPauseUI(playing) {
      syncPlayPauseUI(playing !== undefined ? playing : !audio.paused);
    },

    async playSong(song, addToRecent = true) {
      if (!song) return;

      if (!isPlayable(song)) {
        if (window.showToast) {
          window.showToast('This track is unavailable', { type: 'error', key: 'unavail-' + song.id });
        }
        return;
      }

      this.loadSong(song);

      if (addToRecent && window.AuraAPI && typeof window.AuraAPI.recordPlay === 'function') {
        window.AuraAPI.recordPlay(song.id);
      }

      try {
        await audio.play();
        isPlaying = true;
        consecutiveErrors = 0;
      } catch (err) {
        console.warn('Audio play prevented:', err);
      }
    },

    play(ids, startIndex = 0, contextUri = null) {
      if (contextUri !== undefined && contextUri !== null) {
        currentContextUri = contextUri;
        if (window.NowPlayingMarker) window.NowPlayingMarker.setContext(currentContextUri);
      }
      if (Array.isArray(ids) && ids.length > 0) {
        this.setQueue(ids, startIndex);
        const targetId = ids[startIndex] !== undefined ? ids[startIndex] : ids[0];
        const cat = typeof songs !== 'undefined' ? songs : (window.songs || window.SAMPLE_SONGS || []);
        const song = cat.find(s => String(s.id) === String(targetId));
        if (song) {
          this.playSong(song);
          return;
        }
      }
      if (!currentSong) {
        this.next();
        return;
      }
      audio.play().catch(e => console.warn('Play prevented:', e));
    },

    pause() {
      audio.pause();
    },

    togglePlayPause() {
      if (audio.paused) this.play();
      else this.pause();
    },

    next() {
      // 1. Check user queue first (takeFromQueue)
      if (window.AuraAPI && typeof window.AuraAPI.takeFromQueue === 'function') {
        const queued = window.AuraAPI.takeFromQueue();
        if (queued && isPlayable(queued)) {
          this.playSong(queued, true);
          return;
        }
      }

      // 2. Play from queue list (adopt active script queue if playbackQueue wasn't initialized)
      if (!playbackQueue.length && typeof state !== 'undefined' && Array.isArray(state.queue) && state.queue.length) {
        playbackQueue = state.queue.slice();
        queueIndex = Math.max(0, Math.min(Number(state.queueIndex) || 0, playbackQueue.length - 1));
      }
      if (!playbackQueue.length) {
        // Fall back to catalog tracks
        const cat = (typeof songs !== 'undefined' ? songs : (window.songs || [])).filter(isPlayable);
        if (cat.length) {
          playbackQueue = cat.map(s => s.id);
          queueIndex = 0;
        } else {
          return;
        }
      }

      if (shuffle) {
        const remaining = playbackQueue.map((id, i) => i).filter(i => i !== queueIndex);
        if (remaining.length) {
          queueIndex = remaining[Math.floor(Math.random() * remaining.length)];
        } else {
          queueIndex = 0;
        }
      } else {
        queueIndex = (queueIndex + 1) % playbackQueue.length;
      }

      const nextId = playbackQueue[queueIndex];
      const catalog = typeof songs !== 'undefined' ? songs : (window.songs || []);
      const song = catalog.find(s => String(s.id) === String(nextId));

      if (song && isPlayable(song)) {
        this.playSong(song, true);
      } else if (consecutiveErrors < MAX_CONSECUTIVE_ERRORS) {
        this.next();
      }
    },

    previous() {
      if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
      }

      if (!playbackQueue.length) return;
      queueIndex = (queueIndex - 1 + playbackQueue.length) % playbackQueue.length;

      const prevId = playbackQueue[queueIndex];
      const catalog = typeof songs !== 'undefined' ? songs : (window.songs || []);
      const song = catalog.find(s => String(s.id) === String(prevId));

      if (song && isPlayable(song)) {
        this.playSong(song, true);
      } else {
        this.next();
      }
    },

    seekTo(seconds) {
      if (!isNaN(seconds)) {
        const dur = Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : (getDurationSeconds(getActiveSong()) || 0);
        if (dur <= 0) return;
        const target = Math.max(0, Math.min(Number(seconds), dur));
        this.beginSeek(target);
        audio.currentTime = target;
        const pct = (target / dur) * 100;
        const label = formatTime(target);
        const barCur = document.getElementById('bar-current-time');
        const fsCur = document.getElementById('fs-current-time');
        const npCur = document.getElementById('np-current');
        const pFill = document.getElementById('progress-fill');
        const pThumb = document.getElementById('progress-thumb');
        const fsFill = document.getElementById('fs-progress-fill');
        const fsThumb = document.getElementById('fs-progress-thumb');
        const miniFill = document.getElementById('mini-progress-fill');
        if (barCur) barCur.textContent = label;
        if (fsCur) fsCur.textContent = label;
        if (npCur) npCur.textContent = label;
        if (pFill) pFill.style.width = `${pct}%`;
        if (pThumb) pThumb.style.left = `${pct}%`;
        if (fsFill) fsFill.style.width = `${pct}%`;
        if (fsThumb) fsThumb.style.left = `${pct}%`;
        if (miniFill) miniFill.style.width = `${pct}%`;
        syncMediaSessionPosition();
      }
    },

    seekPercent(pct) {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : (getDurationSeconds(getActiveSong()) || 0);
      if (dur > 0) {
        this.seekTo((pct / 100) * dur);
      }
    },

    setVolume(level) {
      const num = Number(level);
      volume = Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 0.8;
      if (typeof window !== 'undefined' && typeof window.setVolume === 'function') {
        window.setVolume(volume);
      } else {
        audio.volume = volume;
        audio.muted = volume === 0;
      }
      emit('volumechange', volume);
    },

    setShuffle(bool) {
      shuffle = Boolean(bool);
      const btns = document.querySelectorAll('#bar-shuffle-btn, #fs-shuffle-btn');
      btns.forEach(b => {
        b.classList.toggle('active', shuffle);
        b.setAttribute('aria-pressed', String(shuffle));
      });
    },

    setRepeat(mode) {
      // 0: off, 1: all, 2: one
      let m = 0;
      if (mode === 'one' || mode === 2 || mode === 'track') m = 2;
      else if (mode === 'all' || mode === 1 || mode === 'context') m = 1;
      else m = 0;
      repeatMode = m;

      const btns = document.querySelectorAll('#bar-repeat-btn, #fs-repeat-btn');
      btns.forEach(b => {
        b.classList.toggle('active', repeatMode > 0);
        const dot = b.querySelector('.repeat-dot, .active-dot');
        if (dot) dot.style.display = repeatMode > 0 ? 'block' : 'none';
        b.setAttribute('aria-pressed', String(repeatMode > 0));

        let badge = b.querySelector('.repeat-badge-one');
        if (repeatMode === 2) {
          if (!badge) {
            badge = document.createElement('span');
            badge.className = 'repeat-badge-one';
            badge.textContent = '1';
            b.appendChild(badge);
          }
          badge.style.display = 'block';
        } else if (badge) {
          badge.style.display = 'none';
        }
      });
    },

    setQueue(ids, startIndex = 0) {
      if (Array.isArray(ids)) {
        playbackQueue = ids.map(id => {
          const n = Number(id);
          return isNaN(n) ? id : n;
        });
        queueIndex = Math.max(0, Math.min(startIndex, playbackQueue.length - 1));
      }
    }
  };
})();

// Global Export & Quiet Background Metadata Scanner (max 3 concurrent)
if (typeof window !== 'undefined') {
  window.Playback = Playback;
  window.formatTime = Playback.formatTime;

  setTimeout(() => {
    const cat = (typeof songs !== 'undefined' && Array.isArray(songs))
      ? songs
      : (Array.isArray(window.songs) ? window.songs : []);
    const queue = cat.filter((s) => s && s.unavailable !== true && s.src && String(s.src).trim() !== '');
    if (!queue.length) return;

    let idx = 0;
    let activeCount = 0;
    const MAX_CONCURRENT = 3;

    const pump = () => {
      while (activeCount < MAX_CONCURRENT && idx < queue.length) {
        const song = queue[idx++];
        activeCount++;
        let probe = new Audio();
        probe.preload = 'metadata';

        const cleanup = () => {
          if (!probe) return;
          probe.removeEventListener('loadedmetadata', onMeta);
          probe.removeEventListener('durationchange', onMeta);
          probe.removeEventListener('error', onDone);
          try {
            probe.removeAttribute('src');
            probe.load();
          } catch (e) {}
          probe = null;
          activeCount--;
          pump();
        };

        const onMeta = () => {
          if (probe && Number.isFinite(probe.duration) && probe.duration > 0) {
            Playback.recordRealDuration(song, probe.duration);
          }
          cleanup();
        };

        const onDone = () => cleanup();

        probe.addEventListener('loadedmetadata', onMeta);
        probe.addEventListener('durationchange', onMeta);
        probe.addEventListener('error', onDone);
        try {
          probe.src = song.src;
        } catch (e) {
          cleanup();
        }
      }
    };

    pump();
  }, 150);
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Playback };
}


// Auto-register with AuraAPI if present
if (typeof window !== 'undefined' && window.AuraAPI && typeof window.AuraAPI.registerPlayer === 'function') {
  window.AuraAPI.registerPlayer({
    play(ids, startIndex, contextUri) {
      if (contextUri !== undefined && contextUri !== null) {
        currentContextUri = contextUri;
        if (window.NowPlayingMarker) window.NowPlayingMarker.setContext(currentContextUri);
      }
      if (Array.isArray(ids) && ids.length > 0) {
        Playback.setQueue(ids, startIndex || 0);
        const targetId = ids[startIndex || 0];
        const curState = Playback.getState();
        if (curState.currentSong && String(curState.currentSong.id) === String(targetId) && curState.isPlaying) {
          return;
        }
        const cat = typeof songs !== 'undefined' ? songs : (window.songs || []);
        const song = cat.find(s => String(s.id) === String(targetId));
        if (song) Playback.playSong(song);
        else Playback.next();
      } else {
        Playback.play();
      }
    },
    resume() { Playback.play(); },
    pause() { Playback.pause(); },
    next() { Playback.next(); },
    previous() { Playback.previous(); },
    seek(ms) { Playback.seekTo(ms / 1000); },
    setVolume(pct) { Playback.setVolume(pct / 100); },
    setShuffle(on) { Playback.setShuffle(on); },
    setRepeat(mode) { Playback.setRepeat(mode); },
    getState() {
      const s = Playback.getState();
      return {
        is_playing: s.isPlaying,
        item: s.currentSong ? {
          id: s.currentSong.id,
          title: s.currentSong.title,
          artist: s.currentSong.artist,
          album: s.currentSong.album,
          duration: s.currentSong.duration,
          cover: s.currentSong.cover,
          src: s.currentSong.src,
          unavailable: Boolean(s.currentSong.unavailable)
        } : null,
        progress_ms: Math.round(s.currentTime * 1000),
        volume_percent: Math.round(s.volume * 100),
        shuffle_state: s.shuffle,
        repeat_state: s.repeatMode === 2 ? 'track' : (s.repeatMode === 1 ? 'context' : 'off'),
        context_uri: null
      };
    }
  });
}
