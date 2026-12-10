/**
 * ============================================================================
 * AuraI18n - Minimal Internationalization Module
 * AuraWave Music Player
 *
 * Supports English (en) for core UI text, greetings, nav items, and empty states.
 * ============================================================================
 */

const AuraI18n = (() => {
  const DICTIONARY = {
    en: {
      nav_home: "Home",
      nav_search: "Search",
      nav_library: "Your Library",
      nav_liked: "Liked Songs",
      nav_create_playlist: "Create Playlist",
      nav_recent: "Recently Played",
      nav_queue: "Queue",
      nav_settings: "Settings",
      nav_lyrics: "Lyrics",

      greeting_morning: "Good morning",
      greeting_afternoon: "Good afternoon",
      greeting_evening: "Good evening",

      quick_access: "Quick Access",
      made_for_you: "Made for You",
      trending: "Trending Now",
      popular_artists: "Popular Artists",
      new_releases: "New Releases",
      mood_categories: "Browse by Mood",
      because_you_played: "Because you played",

      search_placeholder: "What do you want to play?",
      search_browse_all: "Browse All",
      search_no_results: "No results found for",
      search_recent: "Recent Searches",
      search_clear_all: "Clear all",

      chip_all: "All",
      chip_songs: "Songs",
      chip_artists: "Artists",
      chip_albums: "Albums",
      chip_playlists: "Playlists",

      btn_play: "Play",
      btn_pause: "Pause",
      btn_shuffle: "Shuffle",
      btn_save: "Save",
      btn_cancel: "Cancel",
      btn_delete: "Delete",
      btn_retry: "Retry",
      btn_show_all: "Show all",
      btn_clear: "Clear",

      empty_queue: "Your queue is empty",
      empty_library: "Your library is empty",
      empty_playlist: "This playlist is empty. Add some songs!",
      empty_history: "No recently played songs yet",
      empty_liked: "You haven't liked any songs yet",

      auth_login_title: "Log in to AuraWave",
      auth_signup_title: "Sign up for AuraWave",
      auth_email: "Email address",
      auth_password: "Password",
      auth_name: "Profile name",
      auth_remember_me: "Remember me",
      auth_continue_guest: "Continue as guest",
      auth_continue_google: "Continue with Google (Demo)",
      auth_continue_apple: "Continue with Apple (Demo)",
      auth_free_plan: "Free Plan",
      auth_premium_plan: "Premium Plan",
      auth_demo_badge: "Demo authentication - no real account used",

      settings_title: "Settings",
      settings_audio: "Audio Quality",
      settings_appearance: "Appearance",
      settings_language: "Language",
      settings_privacy: "Privacy & Data"
    }
  };

  const SUPPORTED_LANGS = ['en'];

  const getSavedLang = () => {
    try {
      if (window.AuraAuth && typeof window.AuraAuth.getSetting === 'function') {
        const authLang = window.AuraAuth.getSetting('language');
        if (authLang && SUPPORTED_LANGS.includes(authLang)) return authLang;
      }
      const saved = localStorage.getItem('aurawave_lang') || localStorage.getItem('language');
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
      return 'en';
    } catch (e) {
      return 'en';
    }
  };

  let currentLang = getSavedLang();

  const updateStaticDom = (lang) => {
    const d = DICTIONARY[lang] || DICTIONARY.en;

    // Sidebar navigation items
    const navItems = [
      { id: 'nav-home', text: d.nav_home },
      { id: 'nav-search', text: d.nav_search },
      { id: 'nav-library', text: d.nav_library },
      { id: 'nav-liked', text: d.nav_liked },
      { id: 'create-playlist-btn', text: d.nav_create_playlist },
      { id: 'nav-recent', text: d.nav_recent },
      { id: 'nav-queue', text: d.nav_queue },
      { id: 'nav-settings', text: d.nav_settings }
    ];

    navItems.forEach(({ id, text }) => {
      const el = document.getElementById(id);
      if (el) {
        const label = el.querySelector('.nav-label');
        if (label && text) label.textContent = text;
        else if (text && !el.querySelector('.nav-icon')) el.textContent = text;
      }
    });

    // Top search bar
    const searchInput = document.getElementById('top-search-input');
    if (searchInput && d.search_placeholder) {
      searchInput.placeholder = d.search_placeholder;
      searchInput.setAttribute('aria-label', d.search_placeholder);
    }

    // Home greeting
    const greetingEl = document.getElementById('greeting-heading');
    if (greetingEl) {
      const hour = new Date().getHours();
      let greetKey = 'greeting_evening';
      if (hour < 12) greetKey = 'greeting_morning';
      else if (hour < 18) greetKey = 'greeting_afternoon';
      greetingEl.textContent = d[greetKey] || DICTIONARY.en[greetKey];
    }

    // Settings view elements if currently visible
    const settingsHeaderTitle = document.querySelector('.settings-header .page-title');
    if (settingsHeaderTitle) {
      settingsHeaderTitle.innerHTML = `<i class="fa-solid fa-gear"></i> ${d.settings_title || 'Settings'}`;
    }
    const settingsSubtitle = document.querySelector('.settings-header .page-subtitle');
    if (settingsSubtitle) {
      settingsSubtitle.textContent = 'Customize playback, visual appearance, language, and privacy.';
    }

    const groupTitles = document.querySelectorAll('.settings-group-title');
    groupTitles.forEach(gt => {
      const txt = gt.textContent.trim();
      if (txt.includes('Audio & Playback')) {
        gt.innerHTML = `<i class="fa-solid fa-sliders"></i> Audio & Playback`;
      } else if (txt.includes('Appearance')) {
        gt.innerHTML = `<i class="fa-solid fa-palette"></i> Appearance`;
      } else if (txt.includes('Language')) {
        gt.innerHTML = `<i class="fa-solid fa-globe"></i> Language`;
      } else if (txt.includes('Privacy & History')) {
        gt.innerHTML = `<i class="fa-solid fa-shield-halved"></i> Privacy & History`;
      }
    });

    const settingItems = document.querySelectorAll('.setting-item');
    settingItems.forEach(item => {
      const label = item.querySelector('.setting-label');
      const desc = item.querySelector('.setting-desc');
      if (!label) return;
      const t = label.textContent.trim();

      if (t === 'Audio Streaming Quality') {
        label.textContent = 'Audio Streaming Quality';
        if (desc) desc.textContent = 'Select playback bitrate quality for music streams.';
      } else if (t === 'Autoplay') {
        label.textContent = 'Autoplay';
        if (desc) desc.textContent = 'Keep listening to similar songs when your music ends.';
      } else if (t === 'Theme Mode') {
        label.textContent = 'Theme Mode';
        if (desc) desc.textContent = 'Choose between dark, light, or match system settings.';
      } else if (t === 'Accent Color') {
        label.textContent = 'Accent Color';
        if (desc) desc.textContent = 'Pick an accent color highlight for controls, sliders, and active states.';
      } else if (t === 'Reduce Motion') {
        label.textContent = 'Reduce Motion';
        if (desc) desc.textContent = 'Minimize animations and transition effects throughout the interface.';
      } else if (t === 'App Language') {
        label.textContent = 'App Language';
        if (desc) desc.textContent = 'Choose the display language for interface labels.';
      } else if (t === 'Private Session') {
        label.textContent = 'Private Session';
        if (desc) desc.textContent = 'Listen discreetly; temporarily stops saving listening history.';
      } else if (t === 'Listening History') {
        label.textContent = 'Listening History';
        if (desc) desc.textContent = 'Clear record of recently played tracks from this account.';
      }
    });

    const clearBtn = document.getElementById('btn-clear-history');
    if (clearBtn) {
      const span = clearBtn.querySelector('span') || clearBtn;
      span.textContent = 'Clear History';
    }

    const selectLangEl = document.getElementById('select-language');
    if (selectLangEl && selectLangEl.value !== lang) {
      selectLangEl.value = lang;
    }
  };

  const applyLang = (lang) => {
    if (!SUPPORTED_LANGS.includes(lang)) lang = 'en';
    currentLang = lang;
    if (document.documentElement) {
      document.documentElement.lang = lang;
    }
    // Update data-i18n elements in DOM if any
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key && DICTIONARY[lang] && DICTIONARY[lang][key]) {
        el.textContent = DICTIONARY[lang][key];
      }
    });

    // Update static DOM elements (sidebar, search bar, greeting, settings)
    updateStaticDom(lang);
  };

  return {
    get current() {
      return currentLang;
    },

    getLocale() {
      return currentLang || 'en';
    },

    setLocale(lang) {
      return this.setLanguage(lang);
    },

    t(key, fallback = '') {
      if (DICTIONARY[currentLang] && DICTIONARY[currentLang][key]) {
        return DICTIONARY[currentLang][key];
      }
      if (DICTIONARY['en'] && DICTIONARY['en'][key]) {
        return DICTIONARY['en'][key];
      }
      return fallback || key;
    },

    setLanguage(lang) {
      applyLang(lang);
      try {
        if (window.AuraAuth && window.AuraAuth.setSetting) {
          AuraAuth.setSetting('language', lang);
        }
        localStorage.setItem('aurawave_lang', lang);
      } catch (e) {}

      // Trigger custom event so active views re-render
      window.dispatchEvent(new CustomEvent('aurawave:langchange', { detail: { lang } }));
    },

    init() {
      applyLang(getSavedLang());
    }
  };
})();

// Global Export
if (typeof window !== 'undefined') {
  window.AuraI18n = AuraI18n;
  document.addEventListener('DOMContentLoaded', () => AuraI18n.init());
  window.addEventListener('hashchange', () => {
    setTimeout(() => {
      if (window.AuraI18n && typeof window.AuraI18n.getLocale === 'function') {
        AuraI18n.setLanguage(AuraI18n.getLocale());
      }
    }, 60);
  });
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuraI18n };
}
