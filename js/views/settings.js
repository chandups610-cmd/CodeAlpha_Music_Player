/**
 * ============================================================================
 * AuraWave - Settings View (#settings)
 * ============================================================================
 */

const SettingsView = (() => {
  const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const ACCENT_COLORS = [
    { name: 'Spotify Green', hex: '#1db954' },
    { name: 'Electric Cyan', hex: '#00d2ff' },
    { name: 'Purple Dusk', hex: '#9b51e0' },
    { name: 'Sunset Orange', hex: '#ff7640' },
    { name: 'Electric Blue', hex: '#2f80ed' },
    { name: 'Rose Neon', hex: '#ff2d55' }
  ];

  async function render() {
    const container = document.createElement('div');
    container.className = 'view-page settings-view';
    container.style.paddingTop = '24px';

    const auth = window.AuraAuth;
    const audioQuality = (auth && auth.getSetting('audioQuality')) || 'normal';
    const autoplay = (auth && auth.getSetting('autoplay', true)) !== false;
    const theme = (auth && auth.getSetting('theme')) ||
                  (typeof storage !== 'undefined' && storage.get ? storage.get('theme', null) : null) ||
                  localStorage.getItem('theme') ||
                  document.documentElement.getAttribute('data-theme-preference') ||
                  document.documentElement.getAttribute('data-theme') ||
                  'dark';
    const accentColor = (auth && auth.getSetting('accentColor')) || '#E5A93C';
    const reduceMotion = (auth && auth.getSetting('reduceMotion', false)) === true;
    const currentLocale = (window.AuraI18n && typeof window.AuraI18n.getLocale === 'function') ? window.AuraI18n.getLocale() : (window.AuraI18n?.current || 'en');
    const privateSession = (auth && auth.getSetting('privateSession', false)) === true;

    container.innerHTML = `
      <div class="settings-header">
        <h1 class="page-title" style="margin: 0 0 16px 0; outline: none;"><i class="fa-solid fa-gear"></i> Settings</h1>
        <p class="page-subtitle" style="margin: 0;">Customize playback, visual appearance, language, and privacy.</p>
      </div>

      <div class="view-content-body settings-sections">
        <!-- 1. Playback & Audio -->
        <div class="settings-group">
          <h2 class="settings-group-title"><i class="fa-solid fa-sliders"></i> Audio & Playback</h2>
          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">Audio Streaming Quality</span>
              <span class="setting-desc">Select playback bitrate quality for music streams.</span>
            </div>
            <div class="setting-control">
              <select class="dropdown-select" id="select-audio-quality">
                <option value="low" ${audioQuality === 'low' ? 'selected' : ''}>Low (96 kbps)</option>
                <option value="normal" ${audioQuality === 'normal' ? 'selected' : ''}>Normal (160 kbps)</option>
                <option value="high" ${audioQuality === 'high' ? 'selected' : ''}>Very High (320 kbps)</option>
              </select>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">Autoplay</span>
              <span class="setting-desc">Keep listening to similar songs when your music ends.</span>
            </div>
            <div class="setting-control">
              <label class="toggle-switch">
                <input type="checkbox" id="toggle-autoplay" ${autoplay ? 'checked' : ''}>
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        <!-- 2. Appearance -->
        <div class="settings-group">
          <h2 class="settings-group-title"><i class="fa-solid fa-palette"></i> Appearance</h2>
          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">Theme Mode</span>
              <span class="setting-desc">Choose between dark, light, or match system settings.</span>
            </div>
            <div class="setting-control">
              <select class="dropdown-select" id="select-theme">
                <option value="dark" ${theme === 'dark' ? 'selected' : ''}>Dark</option>
                <option value="light" ${theme === 'light' ? 'selected' : ''}>Light</option>
                <option value="system" ${theme === 'system' ? 'selected' : ''}>System</option>
              </select>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">Accent Color</span>
              <span class="setting-desc">Pick an accent color highlight for controls, sliders, and active states.</span>
            </div>
            <div class="setting-control">
              <div class="accent-swatches-row">
                ${ACCENT_COLORS.map(c => `
                  <button class="accent-swatch ${c.hex.toLowerCase() === accentColor.toLowerCase() ? 'active' : ''}"
                          data-color="${c.hex}" title="${c.name}" aria-label="${c.name}" style="background-color: ${c.hex};"></button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">Reduce Motion</span>
              <span class="setting-desc">Minimize animations and transition effects throughout the interface.</span>
            </div>
            <div class="setting-control">
              <label class="toggle-switch">
                <input type="checkbox" id="toggle-reduce-motion" ${reduceMotion ? 'checked' : ''}>
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        <!-- 3. Language -->
        <div class="settings-group">
          <h2 class="settings-group-title"><i class="fa-solid fa-language"></i> Language</h2>
          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">App Language</span>
              <span class="setting-desc">Choose the display language for interface labels.</span>
            </div>
            <div class="setting-control">
              <select class="dropdown-select" id="select-language">
                <option value="en" selected>English</option>
              </select>
            </div>
          </div>
        </div>

        <!-- 4. Privacy & Social -->
        <div class="settings-group">
          <h2 class="settings-group-title"><i class="fa-solid fa-shield-halved"></i> Privacy & History</h2>
          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">Private Session</span>
              <span class="setting-desc">Listen anonymously. Songs will not be saved to your listening history.</span>
            </div>
            <div class="setting-control">
              <label class="toggle-switch">
                <input type="checkbox" id="toggle-private-session" ${privateSession ? 'checked' : ''}>
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">Clear Listening History</span>
              <span class="setting-desc">Remove all tracks from your recently played list.</span>
            </div>
            <div class="setting-control">
              <button class="btn btn-secondary btn-sm" id="btn-clear-history">Clear History</button>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">Clear Search History</span>
              <span class="setting-desc">Remove recent search queries and cached queries.</span>
            </div>
            <div class="setting-control">
              <button class="btn btn-secondary btn-sm" id="btn-clear-searches">Clear Searches</button>
            </div>
          </div>
        </div>

        <!-- 5. Data & Account -->
        <div class="settings-group danger-zone">
          <h2 class="settings-group-title"><i class="fa-solid fa-database"></i> Data & Account</h2>
          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label">Export All Data (JSON)</span>
              <span class="setting-desc">Download a complete copy of your playlists, saved songs, and preferences.</span>
            </div>
            <div class="setting-control">
              <button class="btn btn-secondary btn-sm" id="btn-export-data">
                <i class="fa-solid fa-download"></i> Export Data
              </button>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-text">
              <span class="setting-label text-danger">Delete Account & Data</span>
              <span class="setting-desc">Permanently remove your account and all associated playlists and saved songs.</span>
            </div>
            <div class="setting-control">
              <button class="btn btn-danger btn-sm" id="btn-delete-account">Delete Account</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Audio Quality
    const qualitySelect = container.querySelector('#select-audio-quality');
    qualitySelect?.addEventListener('change', (e) => {
      if (auth) auth.setSetting('audioQuality', e.target.value);
      if (window.showToast) window.showToast(`Audio quality set to ${e.target.value}`);
    });

    // Autoplay
    const autoplayToggle = container.querySelector('#toggle-autoplay');
    autoplayToggle?.addEventListener('change', (e) => {
      if (auth) auth.setSetting('autoplay', e.target.checked);
      if (window.showToast) window.showToast(`Autoplay ${e.target.checked ? 'enabled' : 'disabled'}`);
    });

    // Theme
    function applyAppTheme(mode) {
      const prefTheme = mode || 'dark';
      let effectiveTheme = prefTheme;
      if (prefTheme === 'system') {
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        effectiveTheme = prefersDark ? 'dark' : 'light';
      }

      document.documentElement.dataset.theme = effectiveTheme;
      document.documentElement.setAttribute('data-theme', effectiveTheme);
      document.documentElement.setAttribute('data-theme-preference', prefTheme);

      try { localStorage.setItem('theme', prefTheme); } catch (_) {}
      if (typeof storage !== 'undefined' && storage.set) {
        try { storage.set('theme', prefTheme); } catch (_) {}
      }
      if (typeof prefs !== 'undefined' && prefs.set) {
        try { prefs.set('theme', prefTheme); } catch (_) {}
      }
      if (auth && typeof auth.setSetting === 'function') {
        try { auth.setSetting('theme', prefTheme); } catch (_) {}
      }

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', effectiveTheme === 'light' ? '#f4f4f8' : '#121110');

      const themeIcon = document.getElementById('theme-icon');
      if (themeIcon) {
        themeIcon.className = effectiveTheme === 'light' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      }

      const themeQuickBtn = document.getElementById('theme-toggle');
      if (themeQuickBtn) {
        themeQuickBtn.setAttribute('aria-label', effectiveTheme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
        themeQuickBtn.setAttribute('title', effectiveTheme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
      }

      if (typeof window.applyTheme === 'function' && window.applyTheme !== applyAppTheme) {
        try { window.applyTheme(prefTheme); } catch (_) {}
      }
    }

    const handleThemeSelection = (e) => {
      const mode = (e && e.target && e.target.value) || e;
      if (!mode) return;
      applyAppTheme(mode);
      if (window.showToast) {
        window.showToast(`Theme updated to ${mode.charAt(0).toUpperCase() + mode.slice(1)}`);
      }
    };

    const themeSelect = container.querySelector('#select-theme');
    themeSelect?.addEventListener('change', handleThemeSelection);
    themeSelect?.addEventListener('input', handleThemeSelection);

    container.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'select-theme') {
        handleThemeSelection(e);
      }
    });
    container.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'select-theme') {
        handleThemeSelection(e);
      }
    });

    // Accent swatches
    const swatches = container.querySelectorAll('.accent-swatch');
    swatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        swatches.forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        const color = swatch.dataset.color;
        document.documentElement.style.setProperty('--accent-color', color);
        document.documentElement.style.setProperty('--primary-color', color);
        if (auth) auth.setSetting('accentColor', color);
        if (window.showToast) window.showToast(`Accent color set to ${swatch.title}`);
      });
    });

    // Reduce Motion
    const motionToggle = container.querySelector('#toggle-reduce-motion');
    motionToggle?.addEventListener('change', (e) => {
      const reduce = e.target.checked;
      if (auth) auth.setSetting('reduceMotion', reduce);
      document.documentElement.classList.toggle('reduce-motion', reduce);
      if (window.showToast) window.showToast(`Reduce motion ${reduce ? 'enabled' : 'disabled'}`);
    });

    // Language
    const handleLanguageChange = (loc) => {
      const targetLang = 'en';
      if (window.AuraI18n) {
        if (typeof window.AuraI18n.setLanguage === 'function') {
          window.AuraI18n.setLanguage(targetLang);
        } else if (typeof window.AuraI18n.setLocale === 'function') {
          window.AuraI18n.setLocale(targetLang);
        }
      }
      if (auth && typeof auth.setSetting === 'function') {
        try { auth.setSetting('language', targetLang); } catch (_) {}
      }
      try { localStorage.setItem('aurawave_lang', targetLang); } catch (_) {}
      try { localStorage.setItem('language', targetLang); } catch (_) {}
      if (window.showToast) {
        window.showToast('Language set to English');
      }
    };

    const langSelect = container.querySelector('#select-language');
    langSelect?.addEventListener('change', (e) => handleLanguageChange(e.target.value));
    langSelect?.addEventListener('input', (e) => handleLanguageChange(e.target.value));

    container.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'select-language') {
        handleLanguageChange(e.target.value);
      }
    });
    container.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'select-language') {
        handleLanguageChange(e.target.value);
      }
    });

    // Private Session
    const privateToggle = container.querySelector('#toggle-private-session');
    privateToggle?.addEventListener('change', (e) => {
      const val = e.target.checked;
      if (auth) auth.setSetting('privateSession', val);
      if (window.showToast) {
        window.showToast(val ? 'Private Session started' : 'Private Session ended');
      }
    });

    // Clear history
    container.querySelector('#btn-clear-history')?.addEventListener('click', () => {
      if (!window.AuraModal) return;
      window.AuraModal.confirm({
        title: 'Clear Listening History?',
        message: 'This will clear all items from your listening history.',
        confirmText: 'Clear',
        danger: true,
        onConfirm: async () => {
          try {
            await AuraAPI.delete('/me/player/recently-played');
            if (window.showToast) window.showToast('Listening history cleared');
          } catch (e) {}
        }
      });
    });

    // Clear search
    container.querySelector('#btn-clear-searches')?.addEventListener('click', () => {
      if (auth) auth.setSetting('recentSearches', []);
      if (window.showToast) window.showToast('Search history cleared');
    });

    // Export Data JSON
    container.querySelector('#btn-export-data')?.addEventListener('click', async () => {
      try {
        const [user, playlists, liked, recents] = await Promise.all([
          auth ? auth.getUser() : null,
          AuraAPI.get('/me/playlists'),
          AuraAPI.get('/me/tracks'),
          AuraAPI.get('/me/player/recently-played')
        ]);

        const exportPayload = {
          exportDate: new Date().toISOString(),
          app: 'AuraWave',
          user,
          playlists: playlists?.items || [],
          likedTracks: liked?.items || [],
          recentlyPlayed: recents?.items || [],
          settings: {
            theme: auth?.getSetting('theme'),
            accentColor: auth?.getSetting('accentColor'),
            audioQuality: auth?.getSetting('audioQuality'),
            language: (window.AuraI18n && typeof window.AuraI18n.getLocale === 'function') ? window.AuraI18n.getLocale() : (window.AuraI18n?.current || 'en')
          }
        };

        const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aurawave-export-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        if (window.showToast) window.showToast('Data exported successfully');
      } catch (err) {
        if (window.showToast) window.showToast('Failed to export data', 'error');
      }
    });

    // Delete Account
    container.querySelector('#btn-delete-account')?.addEventListener('click', () => {
      if (!window.AuraModal) return;
      window.AuraModal.prompt({
        title: 'Delete Account Permanently',
        label: 'Type "DELETE" below to confirm account and data deletion:',
        placeholder: 'DELETE',
        confirmText: 'Permanently Delete',
        danger: true,
        onConfirm: (val) => {
          if (val === 'DELETE') {
            if (auth) auth.deleteAccount();
            if (window.showToast) window.showToast('Account deleted');
            window.location.hash = '#login';
          } else {
            if (window.showToast) window.showToast('Confirmation did not match. Deletion cancelled.', 'error');
          }
        }
      });
    });

    return container;
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.SettingsView = SettingsView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SettingsView };
}

if (typeof window !== 'undefined') {
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.settings = SettingsView;
}
