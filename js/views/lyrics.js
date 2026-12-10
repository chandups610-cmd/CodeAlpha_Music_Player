/**
 * ============================================================================
 * AuraWave - Lyrics View (#lyrics)
 * ============================================================================
 */

const LyricsView = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  async function render() {
    const container = document.createElement('div');
    container.className = 'view-page lyrics-page-view';

    const pState = window.Playback ? window.Playback.getState() : null;
    const currentSong = pState?.currentSong || window.currentSong || (window.state && window.state.currentSong) || null;

    if (!currentSong) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-microphone-lines"></i>
          <h2>No Song Playing</h2>
          <p>Play a track to view synchronized lyrics.</p>
          <a href="#home" class="btn btn-primary">Go to Home</a>
        </div>
      `;
      return container;
    }

    let lyricsData = currentSong.lyrics || [];
    const isSynced = Array.isArray(lyricsData) && lyricsData.length > 0 && typeof lyricsData[0] === 'object' && 'time' in lyricsData[0];
    let isUserScrolling = false;
    let userScrollTimeout = null;
    let fontSize = parseInt(localStorage.getItem('aurawave_lyrics_fontsize') || '28', 10);

    container.innerHTML = `
      <div class="lyrics-view-wrapper" style="--lyrics-font-size: ${fontSize}px;">
        <div class="lyrics-top-controls">
          <div class="lyrics-song-info">
            <img src="${escapeHtml(currentSong.cover || 'assets/cover1.jpg')}" alt="${escapeHtml(currentSong.title)}" class="lyrics-song-thumb">
            <div>
              <div class="lyrics-song-title">${escapeHtml(currentSong.title)}</div>
              <div class="lyrics-song-artist">${escapeHtml(currentSong.artist)}</div>
            </div>
          </div>

          <div class="lyrics-action-buttons">
            <button class="icon-btn btn-font-dec" title="Decrease font size" aria-label="Decrease font size">
              <span style="font-weight: bold; font-size: 13px;">A-</span>
            </button>
            <button class="icon-btn btn-font-inc" title="Increase font size" aria-label="Increase font size">
              <span style="font-weight: bold; font-size: 16px;">A+</span>
            </button>
          </div>
        </div>

        <div class="lyrics-lines-container" id="lyrics-lines-scroll">
          <!-- Lyrics lines dynamically populated here -->
        </div>

        <button class="jump-sync-btn" id="btn-jump-current" style="display: none;">
          <i class="fa-solid fa-arrows-to-dot"></i> Jump to current line
        </button>
      </div>
    `;

    const scrollContainer = container.querySelector('#lyrics-lines-scroll');
    const jumpBtn = container.querySelector('#btn-jump-current');
    const fontIncBtn = container.querySelector('.btn-font-inc');
    const fontDecBtn = container.querySelector('.btn-font-dec');
    const wrapper = container.querySelector('.lyrics-view-wrapper');

    // Font size controls
    fontIncBtn?.addEventListener('click', () => {
      fontSize = Math.min(48, fontSize + 4);
      wrapper.style.setProperty('--lyrics-font-size', `${fontSize}px`);
      localStorage.setItem('aurawave_lyrics_fontsize', String(fontSize));
    });

    fontDecBtn?.addEventListener('click', () => {
      fontSize = Math.max(18, fontSize - 4);
      wrapper.style.setProperty('--lyrics-font-size', `${fontSize}px`);
      localStorage.setItem('aurawave_lyrics_fontsize', String(fontSize));
    });

    // Detect manual scrolling
    scrollContainer?.addEventListener('scroll', () => {
      if (!isUserScrolling) {
        isUserScrolling = true;
        jumpBtn.style.display = 'inline-flex';
      }
      clearTimeout(userScrollTimeout);
      userScrollTimeout = setTimeout(() => {
        // after 4s idle, return to auto-scroll if desired or user can click jump button
      }, 4000);
    });

    jumpBtn?.addEventListener('click', () => {
      isUserScrolling = false;
      jumpBtn.style.display = 'none';
      scrollToActiveLine(true);
    });

    // Populate lyrics
    let lineElements = [];
    if (!lyricsData || lyricsData.length === 0) {
      scrollContainer.innerHTML = `
        <div class="empty-state lyrics-empty">
          <i class="fa-solid fa-microphone-slash"></i>
          <h3>No lyrics available</h3>
          <p>Looks like we don't have the lyrics for this song yet.</p>
        </div>
      `;
    } else if (isSynced) {
      scrollContainer.innerHTML = '';
      lineElements = lyricsData.map((item, idx) => {
        const line = document.createElement('div');
        line.className = 'lyrics-line';
        line.dataset.time = item.time;
        line.dataset.index = idx;
        line.textContent = item.text || '...';

        line.addEventListener('click', () => {
          if (window.Playback) {
            window.Playback.seekTo(item.time);
            isUserScrolling = false;
            jumpBtn.style.display = 'none';
          }
        });

        scrollContainer.appendChild(line);
        return line;
      });
    } else {
      // Plain text unsynced
      const text = Array.isArray(lyricsData) ? lyricsData.join('\n') : String(lyricsData);
      scrollContainer.innerHTML = `
        <div class="plain-lyrics-wrap">
          <p class="plain-lyrics-text">${escapeHtml(text).replace(/\n/g, '<br>')}</p>
        </div>
      `;
    }

    function scrollToActiveLine(smooth = true) {
      const activeEl = scrollContainer.querySelector('.lyrics-line.active');
      if (activeEl) {
        const topPos = activeEl.offsetTop - (scrollContainer.clientHeight / 2) + (activeEl.clientHeight / 2);
        scrollContainer.scrollTo({
          top: Math.max(0, topPos),
          behavior: smooth ? 'smooth' : 'auto'
        });
      }
    }

    // Time update sync
    let activeIndex = -1;
    const onTimeUpdate = () => {
      if (!isSynced || lineElements.length === 0) return;
      const audio = window.Playback ? window.Playback.getAudioElement() : null;
      if (!audio) return;
      const curTime = audio.currentTime || 0;

      let currentIdx = -1;
      for (let i = 0; i < lyricsData.length; i++) {
        if (curTime >= lyricsData[i].time) {
          currentIdx = i;
        } else {
          break;
        }
      }

      if (currentIdx !== activeIndex) {
        activeIndex = currentIdx;
        lineElements.forEach((el, idx) => {
          if (idx === activeIndex) {
            el.classList.add('active');
            el.classList.remove('passed');
          } else if (idx < activeIndex) {
            el.classList.remove('active');
            el.classList.add('passed');
          } else {
            el.classList.remove('active', 'passed');
          }
        });

        if (!isUserScrolling && activeIndex !== -1) {
          scrollToActiveLine(true);
        }
      }
    };

    const audioEl = window.Playback ? window.Playback.getAudioElement() : null;
    if (audioEl) {
      audioEl.addEventListener('timeupdate', onTimeUpdate);
      // Clean up when view is unmounted
      container.addEventListener('DOMNodeRemovedFromDocument', () => {
        audioEl.removeEventListener('timeupdate', onTimeUpdate);
      });
    }

    // Initial sync
    onTimeUpdate();

    return container;
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.LyricsView = LyricsView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LyricsView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.lyrics = LyricsView;
}
