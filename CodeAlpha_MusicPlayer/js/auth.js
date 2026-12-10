/**
 * ============================================================================
 * AuraAuth - Demo Authentication & User Session Manager
 * AuraWave Music Player
 *
 * Implements demo authentication with SHA-256 password hashing (via Web Crypto),
 * plan selection, per-user localStorage key namespacing, and data migration.
 * ============================================================================
 */

const AUTH_CONFIG = {
  googleClientId: 'PASTE_YOUR_CLIENT_ID.apps.googleusercontent.com',   // empty string = Google falls back to the demo dialog
};

const AuraAuth = (() => {
  // Step 2: Shared constants & helpers
  const USERS_KEY = 'aw_users';
  const LAST_EMAIL_KEY = 'aw_last_email';            // remembers the last email only, never the password
  const SESSION_STORAGE_KEY = 'aurawave_session';
  const MIGRATION_FLAG_PREFIX = 'aurawave_migrated_';

  const normalizeEmail = (e) => String(e || '').trim().toLowerCase();
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  async function hashPassword(password, salt) {
    if (!(window.crypto && window.crypto.subtle)) throw new Error('NO_CRYPTO');
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + password));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  const randomSalt = () => {
    if (window.crypto && window.crypto.getRandomValues) {
      return [...window.crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    const arr = [];
    for (let i = 0; i < 16; i++) arr.push(Math.floor(Math.random() * 256).toString(16).padStart(2, '0'));
    return arr.join('');
  };

  function timingSafeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let r = 0;
    for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return r === 0;
  }

  // Default pre-seeded demo user account
  const DEFAULT_DEMO_USER = {
    id: 'usr_demo_listener',
    name: 'Demo Listener',
    email: 'demo@aurawave.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    plan: 'premium',
    salt: 'demo_salt_aurawave',
    hash: '0ee4717ee370412edbaafbeadc4d24f1fabe66678bdc90b5c2c2e48e068dd14d',
    createdAt: 1700000000000
  };

  function loadUsers() {
    try {
      const v = JSON.parse(localStorage.getItem(USERS_KEY));
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }

  function saveUsers(list) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Migrate users found under older keys into aw_users without duplicates
  function migrateUsersFromLegacyKeys() {
    try {
      const existing = loadUsers();
      const emailMap = new Map();
      existing.forEach(u => {
        if (u && u.email) {
          emailMap.set(normalizeEmail(u.email), u);
        }
      });

      const oldKeys = ['aurawave_users'];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.endsWith('_users') || k.endsWith('_aurawave_users')) && k !== USERS_KEY) {
            oldKeys.push(k);
          }
        }
      } catch (_) {}

      let modified = false;
      oldKeys.forEach(k => {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) return;
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach(u => {
              if (!u || !u.email) return;
              const ne = normalizeEmail(u.email);
              const cur = emailMap.get(ne);
              if (!cur) {
                emailMap.set(ne, u);
                modified = true;
              } else if (!cur.hash && u.hash) {
                emailMap.set(ne, Object.assign({}, cur, u));
                modified = true;
              }
            });
          }
        } catch (_) {}
      });

      if (!emailMap.has('demo@aurawave.com')) {
        emailMap.set('demo@aurawave.com', DEFAULT_DEMO_USER);
        modified = true;
      }

      if (modified || (existing.length === 0 && emailMap.size > 0)) {
        saveUsers(Array.from(emailMap.values()));
      }
    } catch (err) {
      console.warn('User migration warning:', err);
    }
  }

  // Common localStorage keys to namespace and migrate on first user login
  const DATA_KEYS_TO_MIGRATE = [
    'likedSongs',
    'liked_songs',
    'userPlaylists',
    'custom_playlists',
    'recentlyPlayed',
    'recently_played',
    'userQueue',
    'queue',
    'librarySort',
    'library_sort',
    'libraryFilter',
    'library_filter',
    'library_view_mode',
    'aurawave_theme',
    'theme',
    'volume',
    'shuffle',
    'repeat',
    'pinned_library_ids',
    'recent_playlists',
    'aurawave_settings',
    'aurawave_recent_searches',
    'user_following_artists'
  ];

  // Default preset avatars for profile selection
  const DEFAULT_AVATARS = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=256&q=80',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80',
    'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=256&q=80'
  ];

  // In-memory current session
  let currentSession = null;
  const authListeners = [];
  function notifyAuthChange(user) {
    authListeners.forEach(fn => {
      try { fn(user); } catch (e) { console.error('AuthListener error:', e); }
    });
  }

  // Migrate unprefixed keys to namespaced user keys on first user login
  const migrateExistingDataForUser = (userId) => {
    if (!userId) return;
    const flag = MIGRATION_FLAG_PREFIX + userId;
    if (localStorage.getItem(flag)) return; // already migrated

    try {
      DATA_KEYS_TO_MIGRATE.forEach(key => {
        const existingVal = localStorage.getItem(key);
        const userSpecificKey = `u_${userId}_${key}`;
        if (existingVal !== null && localStorage.getItem(userSpecificKey) === null) {
          localStorage.setItem(userSpecificKey, existingVal);
        }
      });
      localStorage.setItem(flag, 'true');
    } catch (e) {
      console.warn('Data migration warning:', e);
    }
  };

  // Helper for initials gradient avatar
  const getInitialsAvatar = (name) => {
    const initial = (name || 'U').trim().charAt(0).toUpperCase() || 'U';
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%236366f1"/><stop offset="100%" stop-color="%23a855f7"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(%23g)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="%23ffffff" font-size="110" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-weight="700">${initial}</text></svg>`;
  };

  // Update top bar user info
  const updateTopBarUI = () => {
    const avatarEl = document.querySelector('.profile-avatar');
    const usernameEl = document.querySelector('.profile-username');
    const menuHeaderName = document.querySelector('.profile-menu .user-name');
    const menuHeaderTier = document.querySelector('.profile-menu .user-tier');

    if (currentSession && currentSession.user) {
      const u = currentSession.user;
      let tierLabel = '';
      if (u.provider === 'google') {
        tierLabel = u.isReal ? 'Signed in with Google' : 'Signed in with Google (demo)';
      } else if (u.provider === 'apple') {
        tierLabel = 'Signed in with Apple (demo)';
      } else if (u.isGuest) {
        tierLabel = 'Guest (Demo Mode)';
      } else {
        tierLabel = u.plan === 'premium' ? 'Premium Plan' : 'Free Plan';
      }

      if (avatarEl) {
        avatarEl.src = u.avatar || getInitialsAvatar(u.name);
        avatarEl.onerror = () => {
          avatarEl.onerror = null;
          avatarEl.src = getInitialsAvatar(u.name);
        };
      }
      if (usernameEl) usernameEl.textContent = u.name || 'User';
      if (menuHeaderName) menuHeaderName.textContent = u.name || 'User';
      if (menuHeaderTier) menuHeaderTier.textContent = tierLabel;
    } else {
      if (usernameEl) usernameEl.textContent = 'Sign In';
      if (menuHeaderName) menuHeaderName.textContent = 'Guest';
      if (menuHeaderTier) menuHeaderTier.textContent = 'Demo Mode';
    }
  };

  // Sync on profile event
  window.addEventListener('auth:profile', () => {
    updateTopBarUI();
  });

  // Load session from storage
  const loadSession = () => {
    try {
      let raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) {
        raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      }
      if (raw) {
        currentSession = JSON.parse(raw);
        updateTopBarUI();
        return currentSession;
      }
    } catch (e) {
      currentSession = null;
    }
    updateTopBarUI();
    return null;
  };

  // Save session
  const saveSession = (session, remember = true) => {
    currentSession = session;
    const str = JSON.stringify(session);
    try {
      if (remember) {
        localStorage.setItem(SESSION_STORAGE_KEY, str);
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } else {
        sessionStorage.setItem(SESSION_STORAGE_KEY, str);
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Session save warning:', e);
    }
    migrateExistingDataForUser(session.user.id);
    updateTopBarUI();
    notifyAuthChange(session.user);
  };

  const startSession = (user, { remember = true } = {}) => {
    const session = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        googleAvatar: user.googleAvatar || null,
        plan: user.plan || 'free',
        provider: user.provider || 'email',
        createdAt: user.createdAt
      },
      token: (user.provider ? `${user.provider}_token_` : 'demo_token_') + Date.now(),
      createdAt: Date.now()
    };
    saveSession(session, remember);
    return session;
  };

  // Helper for consuming return target
  const consumeReturnTarget = () => {
    if (window.AuraRouter && typeof window.AuraRouter.getReturnTarget === 'function') {
      const t = window.AuraRouter.getReturnTarget();
      if (t && t !== '#login' && t !== '#signup') return t;
    }
    return '#home';
  };

  // Step 3: Login logic with clear results
  async function loginWithEmail({ email, password, remember = true }) {
    const clean = normalizeEmail(email);
    const matches = loadUsers().filter((u) => normalizeEmail(u.email) === clean);
    const user = matches.find((u) => u.hash); // an account that has a password
    if (!user) {
      return {
        ok: false,
        code: matches.length ? 'PROVIDER_ONLY' : 'NO_ACCOUNT',
        provider: matches[0] && matches[0].provider
      };
    }
    let hash;
    try {
      hash = await hashPassword(password, user.salt);
    } catch (e) {
      return { ok: false, code: e.message === 'NO_CRYPTO' ? 'NO_CRYPTO' : 'ERROR', error: e };
    }

    let isMatch = timingSafeEqual(hash, user.hash);
    if (!isMatch) {
      // Check legacy salt + '::' + password format and auto-upgrade if valid
      try {
        const oldBuf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(user.salt + '::' + password));
        const oldHash = [...new Uint8Array(oldBuf)].map((b) => b.toString(16).padStart(2, '0')).join('');
        if (timingSafeEqual(oldHash, user.hash)) {
          user.hash = hash;
          const all = loadUsers().map(u => u.id === user.id ? user : u);
          saveUsers(all);
          isMatch = true;
        }
      } catch (_) {}
    }

    if (!isMatch) return { ok: false, code: 'BAD_PASSWORD' };

    startSession(user, { remember });
    migrateExistingDataForUser(user.id);
    try { localStorage.setItem(LAST_EMAIL_KEY, clean); } catch (e) {}
    return { ok: true, user };
  }

  // Step 4: Signup logic
  async function signUpWithEmail({ name, email, password, plan = 'free' }) {
    const clean = normalizeEmail(email);
    if (!clean || !EMAIL_RE.test(clean)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const users = loadUsers();
    if (users.some(u => normalizeEmail(u.email) === clean)) {
      const err = new Error('An account with this email already exists. Log in instead.');
      err.code = 'EMAIL_EXISTS';
      throw err;
    }

    const salt = randomSalt();
    const hash = await hashPassword(password, salt);
    const rawName = String(name || '').trim();
    const namePart = clean.split('@')[0];
    const finalName = rawName || (namePart.charAt(0).toUpperCase() + namePart.slice(1));

    const newUser = {
      id: 'usr_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: finalName,
      email: clean,
      avatar: DEFAULT_AVATARS[Math.floor(Math.random() * DEFAULT_AVATARS.length)],
      plan: plan === 'premium' ? 'premium' : 'free',
      salt,
      hash,
      createdAt: Date.now()
    };

    users.push(newUser);
    if (!saveUsers(users)) {
      throw new Error('Could not save your account. Check that browser storage is enabled.');
    }

    startSession(newUser, { remember: true });
    migrateExistingDataForUser(newUser.id);
    try { localStorage.setItem(LAST_EMAIL_KEY, clean); } catch (e) {}
    return { ok: true, user: newUser };
  }

  // Step 5: Password reset helper (demo)
  async function resetPassword({ email, newPassword }) {
    const clean = normalizeEmail(email);
    const users = loadUsers();
    const user = users.find(u => normalizeEmail(u.email) === clean && u.hash);
    if (!user) throw new Error('No account found for this email.');
    if (!newPassword || newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const salt = randomSalt();
    const hash = await hashPassword(newPassword, salt);
    user.salt = salt;
    user.hash = hash;
    if (!saveUsers(users)) {
      throw new Error('Could not save your new password. Check browser storage.');
    }
    return true;
  }

  // Social provider login
  async function signInWithProvider(provider, profile = {}) {
    const email = normalizeEmail(profile.email || '');
    const users = loadUsers();
    let user = users.find((u) => u.provider === provider && (profile.sub ? u.sub === profile.sub : normalizeEmail(u.email) === email));

    if (!user) {
      user = {
        id: 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: String(profile.name || 'Listener').trim().slice(0, 40),
        email,
        avatar: profile.avatar || null,
        googleAvatar: provider === 'google' ? (profile.avatar || null) : null,
        plan: 'free',
        provider,
        sub: profile.sub || null,
        isReal: Boolean(profile.isReal),
        createdAt: Date.now()
      };
      users.push(user);
      saveUsers(users);
    } else {
      let dirty = false;
      if (profile.name && user.name !== profile.name) {
        user.name = String(profile.name).trim().slice(0, 40);
        dirty = true;
      }
      if (profile.avatar && user.avatar !== profile.avatar) {
        user.avatar = profile.avatar;
        dirty = true;
      }
      if (provider === 'google' && profile.avatar && !user.googleAvatar) {
        user.googleAvatar = profile.avatar;
        dirty = true;
      }
      if (profile.isReal !== undefined && user.isReal !== profile.isReal) {
        user.isReal = profile.isReal;
        dirty = true;
      }
      if (dirty) saveUsers(users);
    }

    startSession(user, { remember: true });
    migrateExistingDataForUser(user.id);
    if (typeof showToast === 'function') showToast(`Welcome, ${user.name}`);
    location.replace(consumeReturnTarget() || '#home');
    return user;
  }

  // Real Google sign-in with popup token client
  let googleTokenClient = null;
  function loadGoogleScript() {
    return new Promise((resolve, reject) => {
      if (window.google && google.accounts && google.accounts.oauth2) return resolve();
      const existing = document.querySelector('script[data-gsi]');
      if (existing) {
        existing.addEventListener('load', resolve);
        existing.addEventListener('error', reject);
        return;
      }
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      s.dataset.gsi = '1';
      s.onload = resolve;
      s.onerror = () => reject(new Error('blocked'));
      document.head.appendChild(s);
    });
  }

  function decodeJwt(token) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  }

  function setBusy(btn, on) {
    if (!btn) return;
    if (on) {
      btn.setAttribute('aria-busy', 'true');
      btn.disabled = true;
      btn.dataset.prevHtml = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true" style="margin-right:8px;"></i><span>Connecting...</span>';
    } else {
      btn.removeAttribute('aria-busy');
      btn.disabled = false;
      if (btn.dataset.prevHtml) {
        btn.innerHTML = btn.dataset.prevHtml;
        delete btn.dataset.prevHtml;
      }
    }
  }

  function showAuthError(message, { action } = {}) {
    const errBox = document.getElementById('auth-form-error');
    if (errBox) {
      errBox.textContent = '';
      const textSpan = document.createElement('span');
      textSpan.textContent = message || 'An error occurred';
      errBox.appendChild(textSpan);
      if (Array.isArray(action) && action.length >= 2) {
        const [label, onClick] = action;
        const actBtn = document.createElement('button');
        actBtn.type = 'button';
        actBtn.className = 'btn-link';
        actBtn.style.cssText = 'margin-left: 10px; text-decoration: underline; background: none; border: none; color: inherit; cursor: pointer; font-weight: 700;';
        actBtn.textContent = label;
        actBtn.onclick = (e) => {
          e.preventDefault();
          if (typeof onClick === 'function') onClick();
        };
        errBox.appendChild(actBtn);
      }
      errBox.hidden = false;
      errBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (typeof showToast === 'function') {
      showToast(message || 'An error occurred');
    }
  }

  async function onGoogleClick(btn) {
    if (btn && btn.getAttribute('aria-busy') === 'true') return;
    if (!AUTH_CONFIG.googleClientId || AUTH_CONFIG.googleClientId.startsWith('PASTE_')) {
      return openDemoDialog('google');
    }
    if (btn) setBusy(btn, true);
    try {
      if (!window.google || !google.accounts || !google.accounts.oauth2) {
        await loadGoogleScript();
      }
      googleTokenClient = googleTokenClient || google.accounts.oauth2.initTokenClient({
        client_id: AUTH_CONFIG.googleClientId,
        scope: 'openid email profile',
        callback: async (resp) => {
          try {
            if (resp.error) throw new Error(resp.error);
            const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${resp.access_token}` }
            });
            if (!r.ok) throw new Error('userinfo ' + r.status);
            const p = await r.json();
            await signInWithProvider('google', {
              name: p.name || p.email,
              email: p.email,
              avatar: p.picture,
              sub: p.sub,
              isReal: true
            });
          } catch (e) {
            showAuthError('Google sign-in failed. Please try again or use email.');
          } finally {
            if (btn) setBusy(btn, false);
          }
        },
        error_callback: (err) => {
          if (btn) setBusy(btn, false);
          if (err && err.type === 'popup_closed') return;
          showAuthError('The Google popup was blocked. Allow popups for this site and try again.');
        },
      });
      googleTokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (e) {
      if (btn) setBusy(btn, false);
      showAuthError('Google sign-in could not load (offline or blocked). You can use the demo sign-in instead.',
        { action: ['Use demo sign-in', () => openDemoDialog('google')] });
    }
  }

  function openDemoDialog(provider = 'apple') {
    const isGoogle = provider === 'google';
    const providerTitle = isGoogle ? 'Google' : 'Apple';
    const subtitleText = isGoogle
      ? 'Demo sign-in, no real Google account is used'
      : 'Demo sign-in, no real Apple account is used';

    const container = document.createElement('div');
    container.className = 'demo-dialog-content';

    const desc = document.createElement('p');
    desc.className = 'demo-dialog-desc';
    desc.textContent = subtitleText;
    container.appendChild(desc);

    const form = document.createElement('form');
    form.className = 'demo-dialog-form';
    form.noValidate = true;
    form.onsubmit = (e) => e.preventDefault();

    const nameField = document.createElement('div');
    nameField.className = 'field';
    const nameLabel = document.createElement('label');
    nameLabel.htmlFor = 'demo-name';
    nameLabel.textContent = 'Name';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.id = 'demo-name';
    nameInput.name = 'name';
    nameInput.maxLength = 40;
    nameInput.placeholder = isGoogle ? 'e.g. Alex Rivera' : 'e.g. Taylor Smith';
    nameInput.value = isGoogle ? 'Alex Rivera' : 'Taylor Smith';
    nameInput.autocomplete = 'name';
    nameInput.required = true;
    const nameErr = document.createElement('p');
    nameErr.className = 'field-msg text-danger';
    nameErr.id = 'demo-name-err';
    nameErr.hidden = true;
    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);
    nameField.appendChild(nameErr);
    form.appendChild(nameField);

    const emailField = document.createElement('div');
    emailField.className = 'field';
    const emailLabel = document.createElement('label');
    emailLabel.htmlFor = 'demo-email';
    emailLabel.textContent = 'Email (optional)';
    const emailInput = document.createElement('input');
    emailInput.type = 'email';
    emailInput.id = 'demo-email';
    emailInput.name = 'email';
    emailInput.placeholder = isGoogle ? 'alex@gmail.com' : 'taylor@icloud.com';
    emailInput.autocomplete = 'email';
    const emailErr = document.createElement('p');
    emailErr.className = 'field-msg text-danger';
    emailErr.id = 'demo-email-err';
    emailErr.hidden = true;
    emailField.appendChild(emailLabel);
    emailField.appendChild(emailInput);
    emailField.appendChild(emailErr);
    form.appendChild(emailField);

    container.appendChild(form);

    const submitAction = async () => {
      nameErr.hidden = true;
      nameErr.textContent = '';
      nameInput.removeAttribute('aria-invalid');
      emailErr.hidden = true;
      emailErr.textContent = '';
      emailInput.removeAttribute('aria-invalid');

      const rawName = nameInput.value.trim();
      if (rawName.length < 2 || rawName.length > 40) {
        nameErr.textContent = 'Enter your name (2 to 40 characters).';
        nameErr.hidden = false;
        nameInput.setAttribute('aria-invalid', 'true');
        nameInput.focus();
        return false;
      }

      const rawEmail = emailInput.value.trim().toLowerCase();
      if (rawEmail && !EMAIL_RE.test(rawEmail)) {
        emailErr.textContent = 'Enter a valid email address.';
        emailErr.hidden = false;
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.focus();
        return false;
      }

      const emailSlug = rawName.toLowerCase().replace(/[^a-z0-9]+/g, '.') || provider;
      const finalEmail = rawEmail || `${emailSlug}@${provider}.demo`;

      const avatar = isGoogle
        ? `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(rawName)}`
        : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(rawName)}`;

      try {
        await signInWithProvider(provider, {
          name: rawName,
          email: finalEmail,
          avatar,
          isReal: false
        });
        return true;
      } catch (err) {
        nameErr.textContent = err.message || 'Failed to sign in';
        nameErr.hidden = false;
        return false;
      }
    };

    [nameInput, emailInput].forEach(inp => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const footerBtn = document.querySelector('#modal-footer .btn-modal.primary, #modal-footer .btn-primary');
          if (footerBtn) footerBtn.click();
        }
      });
    });

    const modalApi = window.Modal || window.AuraModal;
    if (modalApi && typeof modalApi.open === 'function') {
      modalApi.open({
        title: `Sign in with ${providerTitle} (Demo)`,
        body: container,
        confirmText: 'Continue',
        cancelText: 'Cancel',
        onConfirm: submitAction
      });
    } else if (modalApi && typeof modalApi.show === 'function') {
      modalApi.show({
        title: `Sign in with ${providerTitle} (Demo)`,
        content: container,
        buttons: [
          { text: 'Cancel', primary: false, onClick: () => true },
          { text: 'Continue', primary: true, onClick: submitAction }
        ]
      });
    }

    setTimeout(() => {
      if (nameInput && typeof nameInput.focus === 'function') {
        nameInput.focus();
        nameInput.select();
      }
    }, 100);
  }

  // Event delegation for social login and logout buttons
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-provider]');
    if (btn) {
      e.preventDefault();
      if (btn.getAttribute('aria-busy') === 'true') return;
      const provider = (btn.dataset.provider || '').toLowerCase();
      if (provider === 'google') {
        onGoogleClick(btn);
      } else {
        openDemoDialog('apple');
      }
      return;
    }

    const logoutBtn = e.target.closest('#menu-logout, .logout-item');
    if (logoutBtn) {
      e.preventDefault();
      const menu = document.getElementById('profile-menu');
      if (menu) menu.classList.remove('show');
      const profileBtn = document.getElementById('profile-btn');
      if (profileBtn) profileBtn.setAttribute('aria-expanded', 'false');
      if (window.Playback && typeof window.Playback.pause === 'function') {
        window.Playback.pause();
      }
      clearSession();
      window.location.hash = '#login';
    }
  });

  // Clear session
  const clearSession = () => {
    currentSession = null;
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (e) {}
    updateTopBarUI();
  };

  // Reset all demo data
  function resetDemoData() {
    try {
      localStorage.removeItem(USERS_KEY);
      localStorage.removeItem('aurawave_users');
      localStorage.removeItem(LAST_EMAIL_KEY);
      localStorage.removeItem(SESSION_STORAGE_KEY);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      saveUsers([DEFAULT_DEMO_USER]);
      currentSession = null;
      updateTopBarUI();
      return true;
    } catch (e) {
      return false;
    }
  }

  // Debug helper
  function debug() {
    const users = loadUsers();
    const masked = users.map(u => {
      const e = normalizeEmail(u.email || '');
      const parts = e.split('@');
      if (parts.length !== 2) return e;
      const userPart = parts[0];
      const m = userPart.length > 1 ? userPart[0] + '***' : '*';
      return m + '@' + parts[1];
    });
    return {
      usersCount: users.length,
      emails: masked,
      hasSession: Boolean(currentSession && currentSession.user),
      origin: window.location.origin
    };
  }

  // Auto-init on script evaluation
  migrateUsersFromLegacyKeys();
  loadSession();

  return {
    AUTH_CONFIG,
    DEFAULT_AVATARS,
    USERS_KEY,
    LAST_EMAIL_KEY,

    // Step 2 Shared Helpers
    normalizeEmail,
    EMAIL_RE,
    hashPassword,
    randomSalt,
    timingSafeEqual,
    loadUsers,
    saveUsers,

    init() {
      return loadSession();
    },

    startSession,
    clearSession,
    signInWithProvider,
    loadGoogleScript,
    decodeJwt,
    onGoogleClick,
    openDemoDialog,
    setBusy,
    showAuthError,
    migrateLegacyKeysIfFirstUser(user) {
      if (user && user.id) migrateExistingDataForUser(user.id);
      else if (typeof user === 'string') migrateExistingDataForUser(user);
    },
    consumeReturnTarget,
    getReturnTarget: consumeReturnTarget,

    onAuthChange(fn) {
      if (typeof fn === 'function') authListeners.push(fn);
    },

    // Step 3 Login
    loginWithEmail,
    logIn(args) {
      return loginWithEmail(args);
    },
    login(email, password, remember = true) {
      return loginWithEmail({ email, password, remember });
    },

    // Step 4 Signup
    signUpWithEmail,
    signUp(args) {
      return signUpWithEmail(args);
    },
    signup(data) {
      return signUpWithEmail(data);
    },

    // Step 5 Reset
    resetPassword,
    resetDemoData,

    // Step 7 Debug
    debug,

    isAuthenticated() {
      return Boolean(currentSession && currentSession.user);
    },

    getUser() {
      return currentSession ? currentSession.user : null;
    },

    getSession() {
      return currentSession;
    },

    // Return namespaced localStorage key
    userKey(key) {
      if (currentSession && currentSession.user && currentSession.user.id) {
        return `u_${currentSession.user.id}_${key}`;
      }
      return `guest_${key}`;
    },

    // Get a user-specific setting
    getSetting(key, fallback = null) {
      try {
        const k = this.userKey('settings');
        const s = JSON.parse(localStorage.getItem(k) || '{}');
        return s[key] !== undefined ? s[key] : fallback;
      } catch (e) {
        return fallback;
      }
    },

    // Set a user-specific setting
    setSetting(key, value) {
      try {
        const k = this.userKey('settings');
        const s = JSON.parse(localStorage.getItem(k) || '{}');
        s[key] = value;
        localStorage.setItem(k, JSON.stringify(s));
        return s;
      } catch (e) {
        return {};
      }
    },

    // Continue as guest
    continueAsGuest() {
      const guestUser = {
        id: 'guest_' + Date.now().toString(36),
        name: 'Guest Listener',
        email: 'guest@aurawave.local',
        avatar: DEFAULT_AVATARS[0],
        plan: 'free',
        isGuest: true,
        provider: 'guest',
        createdAt: Date.now()
      };
      startSession(guestUser, { remember: false });
      return guestUser;
    },

    // Demo Social Login (Google / Apple)
    continueWithDemo(provider = 'Google', chosenName = '') {
      const name = String(chosenName || '').trim() || (provider === 'Google' ? 'Alex Google' : 'Taylor Apple');
      const email = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@demo.${provider.toLowerCase()}.com`;

      let users = loadUsers();
      let user = users.find(u => normalizeEmail(u.email) === normalizeEmail(email));

      if (!user) {
        user = {
          id: 'demo_' + provider.toLowerCase() + '_' + Date.now().toString(36),
          name,
          email,
          avatar: DEFAULT_AVATARS[provider.toLowerCase() === 'google' ? 0 : 1],
          plan: 'premium',
          salt: randomSalt(),
          hash: 'social_demo_no_password',
          provider: provider.toLowerCase(),
          createdAt: Date.now()
        };
        users.push(user);
        saveUsers(users);
      }

      startSession(user, { remember: true });
      return user;
    },

    // Update Profile
    updateProfile({ name, avatar, plan, googleAvatar }) {
      if (!currentSession || !currentSession.user) return null;
      const uid = currentSession.user.id;

      if (name !== undefined) currentSession.user.name = String(name).trim().slice(0, 40);
      if (avatar !== undefined) currentSession.user.avatar = avatar;
      if (plan !== undefined) currentSession.user.plan = plan;
      if (googleAvatar !== undefined) currentSession.user.googleAvatar = googleAvatar;

      // Update in stored users list
      const users = loadUsers();
      const idx = users.findIndex(u => u.id === uid);
      if (idx !== -1) {
        if (name !== undefined) users[idx].name = currentSession.user.name;
        if (avatar !== undefined) users[idx].avatar = currentSession.user.avatar;
        if (plan !== undefined) users[idx].plan = currentSession.user.plan;
        if (googleAvatar !== undefined) users[idx].googleAvatar = currentSession.user.googleAvatar;
        saveUsers(users);
      }

      // Re-save session
      const remember = localStorage.getItem(SESSION_STORAGE_KEY) !== null;
      saveSession(currentSession, remember);
      updateTopBarUI();

      try {
        window.dispatchEvent(new CustomEvent('auth:profile', { detail: currentSession.user }));
      } catch (e) {}
      if (window.AuraAPI && typeof window.AuraAPI.emit === 'function') {
        try { window.AuraAPI.emit('auth:profile', currentSession.user); } catch (e) {}
      }

      return currentSession.user;
    },

    // Log Out
    logOut() {
      if (window.Playback && typeof window.Playback.pause === 'function') {
        window.Playback.pause();
      }
      clearSession();
      if (window.location.hash !== '#login') {
        window.location.hash = '#login';
      }
    },

    // Delete current user account and data
    deleteAccount() {
      if (!currentSession || !currentSession.user) return false;
      const uid = currentSession.user.id;

      // Remove from users list
      const users = loadUsers().filter(u => u.id !== uid);
      saveUsers(users);

      // Clean up namespaced localStorage keys
      const prefix = `u_${uid}_`;
      try {
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(prefix)) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach(k => localStorage.removeItem(k));
        localStorage.removeItem(MIGRATION_FLAG_PREFIX + uid);
      } catch (e) {}

      this.logOut();
      return true;
    },

    getInitialsAvatar
  };
})();

// Global Export
if (typeof window !== 'undefined') {
  window.AuraAuth = AuraAuth;
  window.Auth = AuraAuth;
  window.AUTH_CONFIG = AUTH_CONFIG;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuraAuth, Auth: AuraAuth, AUTH_CONFIG };
}
