/**
 * ============================================================================
 * AuraWave - Profile View (#profile)
 * Redesigned Profile Management & Device Photo Upload
 * ============================================================================
 */

const ProfileView = (() => {
  // Processing constants
  const MAX_BYTES = 5 * 1024 * 1024;
  const ALLOWED = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']; // NO SVG

  // Fallback gradient initials generator
  function getInitialsAvatar(name) {
    if (window.AuraAuth && typeof window.AuraAuth.getInitialsAvatar === 'function') {
      return window.AuraAuth.getInitialsAvatar(name);
    }
    const initial = (name || 'U').trim().charAt(0).toUpperCase() || 'U';
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%236366f1"/><stop offset="100%" stop-color="%23a855f7"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(%23g)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="%23ffffff" font-size="110" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-weight="700">${initial}</text></svg>`;
  }

  // 6 preset vector avatars with elegant gradients & icons
  const PRESET_AVATARS = [
    {
      id: 'preset-indigo',
      title: 'Indigo Wave',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="p1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%236366f1"/><stop offset="100%" stop-color="%23a855f7"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(%23p1)"/><circle cx="128" cy="100" r="38" fill="%23ffffff" opacity="0.9"/><path d="M72 200 C72 160, 184 160, 184 200 Z" fill="%23ffffff" opacity="0.9"/></svg>'
    },
    {
      id: 'preset-emerald',
      title: 'Emerald Beats',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="p2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23059669"/><stop offset="100%" stop-color="%2310b981"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(%23p2)"/><path d="M100 170 A20 16 0 1 1 80 154 L120 74 L170 86 L170 148 A20 16 0 1 1 150 132 L150 102 L116 94 L100 170 Z" fill="%23ffffff" opacity="0.95"/></svg>'
    },
    {
      id: 'preset-sunset',
      title: 'Sunset Vinyl',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="p3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23f97316"/><stop offset="100%" stop-color="%23e11d48"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(%23p3)"/><circle cx="128" cy="128" r="46" fill="none" stroke="%23ffffff" stroke-width="12" opacity="0.9"/><circle cx="128" cy="128" r="20" fill="%23ffffff" opacity="0.9"/></svg>'
    },
    {
      id: 'preset-ocean',
      title: 'Ocean Play',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="p4" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2306b6d4"/><stop offset="100%" stop-color="%233b82f6"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(%23p4)"/><polygon points="106,86 176,128 106,170" fill="%23ffffff" opacity="0.95"/></svg>'
    },
    {
      id: 'preset-neon',
      title: 'Neon Star',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="p5" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23ec4899"/><stop offset="100%" stop-color="%238b5cf6"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(%23p5)"/><path d="M128 88 L142 116 L174 120 L150 144 L156 176 L128 160 L100 176 L106 144 L82 120 L114 116 Z" fill="%23ffffff" opacity="0.95"/></svg>'
    },
    {
      id: 'preset-cosmic',
      title: 'Cosmic Rings',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="p6" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231e293b"/><stop offset="100%" stop-color="%230f766e"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(%23p6)"/><circle cx="128" cy="128" r="48" fill="none" stroke="%2338bdf8" stroke-width="8" opacity="0.9"/><circle cx="128" cy="128" r="28" fill="none" stroke="%2338bdf8" stroke-width="6" opacity="0.6"/><circle cx="128" cy="128" r="10" fill="%2338bdf8" opacity="0.9"/></svg>'
    }
  ];

  // Image processing helpers
  async function fileToBitmap(file) {
    if (!ALLOWED.includes(file.type)) {
      throw new Error('Please choose a PNG, JPG, WebP or GIF image.');
    }
    if (file.size > MAX_BYTES) {
      throw new Error('That image is larger than 5 MB. Please choose a smaller one.');
    }
    return createImageBitmap(file, { imageOrientation: 'from-image' });
  }

  function renderAvatar(bitmap, { zoom, offsetX, offsetY }) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    const base = Math.max(size / bitmap.width, size / bitmap.height) * zoom;
    const w = bitmap.width * base;
    const h = bitmap.height * base;
    ctx.drawImage(bitmap, (size - w) / 2 + offsetX, (size - h) / 2 + offsetY, w, h);
    return c.toDataURL('image/jpeg', 0.85);
  }

  // Pure createElement helper
  function makeEl(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    for (const [key, val] of Object.entries(attrs)) {
      if (key === 'className') {
        el.className = val;
      } else if (key === 'textContent') {
        el.textContent = val;
      } else if (key.startsWith('on') && typeof val === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (typeof val === 'boolean') {
        if (val) el.setAttribute(key, '');
        else el.removeAttribute(key);
      } else if (val !== null && val !== undefined) {
        el.setAttribute(key, val);
      }
    }
    const childList = Array.isArray(children) ? children : [children];
    for (const child of childList) {
      if (typeof child === 'string') {
        el.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        el.appendChild(child);
      }
    }
    return el;
  }

  async function render() {
    // Root container: starts cleanly below sticky top bar with padding 24px and max-width 960px
    const page = makeEl('main', { className: 'view-page profile-page', id: 'profile-main' });

    // Visually hidden h1 for accessibility
    const pageHeading = makeEl('h1', { className: 'visually-hidden', textContent: 'Profile' });
    page.appendChild(pageHeading);

    try {
      const user = (window.AuraAuth && window.AuraAuth.getUser()) || {
        name: 'Guest Listener',
        email: 'guest@aurawave.local',
        avatar: null,
        plan: 'free',
        provider: 'guest',
        isGuest: true
      };

      // Fetch user data via AuraAPI
      const [playlistsRes, likedRes, recentRes] = await Promise.all([
        window.AuraAPI ? window.AuraAPI.get('/me/playlists').catch(() => ({ items: [] })) : { items: [] },
        window.AuraAPI ? window.AuraAPI.get('/me/tracks').catch(() => ({ items: [] })) : { items: [] },
        window.AuraAPI ? window.AuraAPI.get('/me/player/recently-played').catch(() => ({ items: [] })) : { items: [] }
      ]);

      const playlists = playlistsRes?.items || [];
      const likedTracks = likedRes?.items || [];
      const recentTracks = recentRes?.items || [];

      // Determine top artist from recent tracks
      const artistCounts = {};
      recentTracks.forEach(t => {
        if (t.artist) artistCounts[t.artist] = (artistCounts[t.artist] || 0) + 1;
      });
      let topArtist = 'Not enough plays yet';
      let maxCount = 0;
      Object.entries(artistCounts).forEach(([artist, count]) => {
        if (count > maxCount) {
          maxCount = count;
          topArtist = artist;
        }
      });

      let currentPlan = user.plan || 'free';
      let currentAvatar = user.avatar || getInitialsAvatar(user.name);

      // Provider badge label
      let providerLabel = 'Signed in with Email';
      let providerIconClass = 'fa-regular fa-envelope';
      if (user.provider === 'google') {
        providerLabel = user.isReal ? 'Signed in with Google' : 'Signed in with Google (demo)';
        providerIconClass = 'fa-brands fa-google';
      } else if (user.provider === 'apple') {
        providerLabel = 'Signed in with Apple (demo)';
        providerIconClass = 'fa-brands fa-apple';
      } else if (user.isGuest) {
        providerLabel = 'Guest Mode';
        providerIconClass = 'fa-solid fa-user-secret';
      }

      // ======================================================================
      // HEADER CARD
      // ======================================================================
      const headerCard = makeEl('section', { className: 'profile-card profile-header-card', 'aria-label': 'Profile overview' });

      // Avatar wrap
      const avatarWrap = makeEl('div', { className: 'profile-avatar-wrapper' });
      const avatarImg = makeEl('img', {
        className: 'profile-avatar-large',
        src: currentAvatar,
        alt: user.name || 'Profile photo'
      });
      avatarImg.onerror = () => {
        avatarImg.onerror = null;
        avatarImg.src = getInitialsAvatar(user.name);
      };

      const cameraBtn = makeEl('button', {
        type: 'button',
        className: 'profile-camera-btn',
        'aria-label': 'Change profile photo',
        title: 'Change profile photo'
      }, [
        makeEl('i', { className: 'fa-solid fa-camera', 'aria-hidden': 'true' })
      ]);

      avatarWrap.appendChild(avatarImg);
      avatarWrap.appendChild(cameraBtn);
      headerCard.appendChild(avatarWrap);

      // Meta info
      const headerInfo = makeEl('div', { className: 'profile-header-info' });
      const nameHeading = makeEl('h2', { className: 'profile-display-name', textContent: user.name || 'Listener' });
      const emailText = makeEl('p', { className: 'profile-email', textContent: user.email || 'guest@aurawave.local' });

      const badgesRow = makeEl('div', { className: 'profile-badges-row' });
      const headerPlanBadge = makeEl('span', {
        className: `plan-badge ${currentPlan}`,
        textContent: currentPlan === 'premium' ? 'AuraWave Premium' : 'AuraWave Free'
      });
      const demoTag = makeEl('span', { className: 'demo-tag', textContent: 'Demo' });
      const providerTag = makeEl('span', { className: 'profile-provider-tag' }, [
        makeEl('i', { className: providerIconClass, 'aria-hidden': 'true' }),
        document.createTextNode(' ' + providerLabel)
      ]);
      badgesRow.appendChild(headerPlanBadge);
      badgesRow.appendChild(demoTag);
      badgesRow.appendChild(providerTag);

      // Header actions
      const actionsRow = makeEl('div', { className: 'profile-header-actions' });
      const changePhotoBtn = makeEl('button', {
        type: 'button',
        className: 'btn btn-secondary',
        id: 'btn-change-photo'
      }, [
        makeEl('i', { className: 'fa-solid fa-camera', 'aria-hidden': 'true' }),
        document.createTextNode(' Change photo')
      ]);

      const removePhotoBtn = makeEl('button', {
        type: 'button',
        className: 'btn btn-secondary btn-outline',
        id: 'btn-remove-photo'
      }, [
        makeEl('i', { className: 'fa-solid fa-trash-can', 'aria-hidden': 'true' }),
        document.createTextNode(' Remove photo')
      ]);

      const useGooglePhotoBtn = makeEl('button', {
        type: 'button',
        className: 'btn btn-secondary',
        id: 'btn-use-google-photo'
      }, [
        makeEl('i', { className: 'fa-brands fa-google', 'aria-hidden': 'true' }),
        document.createTextNode(' Use Google photo')
      ]);

      const updateGooglePhotoBtnVisibility = () => {
        const u = (window.AuraAuth && window.AuraAuth.getUser()) || user;
        const hasGooglePhoto = Boolean(u.googleAvatar || (u.provider === 'google' && u.avatar && !u.avatar.startsWith('data:')));
        const isCustomPhoto = Boolean(u.avatar && u.avatar.startsWith('data:') && u.googleAvatar && u.avatar !== u.googleAvatar);
        useGooglePhotoBtn.style.display = (u.provider === 'google' && hasGooglePhoto && isCustomPhoto) ? 'inline-flex' : 'none';
      };
      updateGooglePhotoBtnVisibility();

      actionsRow.appendChild(changePhotoBtn);
      actionsRow.appendChild(removePhotoBtn);
      actionsRow.appendChild(useGooglePhotoBtn);

      headerInfo.appendChild(nameHeading);
      headerInfo.appendChild(emailText);
      headerInfo.appendChild(badgesRow);
      headerInfo.appendChild(actionsRow);
      headerCard.appendChild(headerInfo);
      page.appendChild(headerCard);

      // ======================================================================
      // CARD: PROFILE DETAILS
      // ======================================================================
      const detailsSection = makeEl('section', { className: 'profile-card profile-section', 'aria-labelledby': 'profile-details-heading' });
      const detailsHeading = makeEl('h2', { id: 'profile-details-heading', className: 'profile-section-title', textContent: 'Profile details' });
      detailsSection.appendChild(detailsHeading);

      const detailsForm = makeEl('form', { className: 'profile-form', id: 'profile-details-form' });

      // Display name group
      const nameGroup = makeEl('div', { className: 'profile-form-group' });
      const nameLabel = makeEl('label', { htmlFor: 'profile-name-input', className: 'profile-label', textContent: 'Display name' });
      const nameInput = makeEl('input', {
        type: 'text',
        id: 'profile-name-input',
        className: 'form-input profile-input',
        value: user.name || '',
        required: true,
        minLength: '2',
        maxLength: '40',
        autocomplete: 'name'
      });
      nameGroup.appendChild(nameLabel);
      nameGroup.appendChild(nameInput);
      detailsForm.appendChild(nameGroup);

      // Email address group
      const emailGroup = makeEl('div', { className: 'profile-form-group' });
      const emailLabel = makeEl('label', { htmlFor: 'profile-email-input', className: 'profile-label', textContent: 'Email address' });
      const emailInput = makeEl('input', {
        type: 'email',
        id: 'profile-email-input',
        className: 'form-input profile-input',
        value: user.email || 'guest@aurawave.local',
        disabled: true,
        readOnly: true
      });
      const emailHelper = makeEl('p', { className: 'form-hint', textContent: "Your email can't be changed in this demo." });
      emailGroup.appendChild(emailLabel);
      emailGroup.appendChild(emailInput);
      emailGroup.appendChild(emailHelper);
      detailsForm.appendChild(emailGroup);

      // Actions
      const formActions = makeEl('div', { className: 'profile-form-actions' });
      const saveChangesBtn = makeEl('button', {
        type: 'submit',
        className: 'btn btn-primary',
        id: 'btn-save-profile',
        disabled: true,
        textContent: 'Save changes'
      });
      const cancelBtn = makeEl('button', {
        type: 'button',
        className: 'btn btn-secondary',
        id: 'btn-cancel-profile',
        textContent: 'Cancel'
      });
      formActions.appendChild(saveChangesBtn);
      formActions.appendChild(cancelBtn);
      detailsForm.appendChild(formActions);
      detailsSection.appendChild(detailsForm);
      page.appendChild(detailsSection);

      // Input change listener to toggle Save changes button
      nameInput.addEventListener('input', () => {
        const currentUser = (window.AuraAuth && window.AuraAuth.getUser()) || user;
        const val = nameInput.value.trim();
        const hasChanged = val !== (currentUser.name || '').trim();
        const isValid = val.length >= 2 && val.length <= 40;
        saveChangesBtn.disabled = !(hasChanged && isValid);
      });

      // Cancel button resets input
      cancelBtn.addEventListener('click', () => {
        const currentUser = (window.AuraAuth && window.AuraAuth.getUser()) || user;
        nameInput.value = currentUser.name || '';
        saveChangesBtn.disabled = true;
      });

      // Save changes handler
      detailsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newName = nameInput.value.trim();
        if (newName.length < 2 || newName.length > 40) return;

        if (window.AuraAuth) {
          window.AuraAuth.updateProfile({ name: newName });
        }
        nameHeading.textContent = newName;
        saveChangesBtn.disabled = true;
        if (window.showToast) window.showToast('Profile saved');
      });

      // ======================================================================
      // CARD: SUBSCRIPTION
      // ======================================================================
      const subSection = makeEl('section', { className: 'profile-card profile-section', 'aria-labelledby': 'profile-subscription-heading' });
      const subHeading = makeEl('h2', { id: 'profile-subscription-heading', className: 'profile-section-title', textContent: 'Subscription' });
      subSection.appendChild(subHeading);

      const subBody = makeEl('div', { className: 'profile-subscription-body' });
      const subInfo = makeEl('div', { className: 'profile-subscription-info' });

      const subBadgeRow = makeEl('div', { className: 'profile-sub-badge-row' });
      const subPlanBadge = makeEl('span', {
        className: `plan-badge ${currentPlan}`,
        id: 'profile-sub-plan-badge',
        textContent: currentPlan === 'premium' ? 'AuraWave Premium' : 'AuraWave Free'
      });
      const subDemoTag = makeEl('span', { className: 'demo-tag', textContent: 'Demo' });
      subBadgeRow.appendChild(subPlanBadge);
      subBadgeRow.appendChild(subDemoTag);

      const subDesc = makeEl('p', {
        className: 'profile-plan-desc',
        id: 'profile-sub-desc',
        textContent: currentPlan === 'premium'
          ? 'Ad-free listening, high audio quality, unlimited skips'
          : 'Standard audio quality with occasional demo announcements'
      });
      subInfo.appendChild(subBadgeRow);
      subInfo.appendChild(subDesc);

      const subActionWrap = makeEl('div', { className: 'profile-subscription-action' });
      const togglePlanBtn = makeEl('button', {
        type: 'button',
        className: 'btn btn-secondary',
        id: 'btn-toggle-plan',
        textContent: currentPlan === 'premium' ? 'Switch to Free' : 'Upgrade to Premium (demo)'
      });
      subActionWrap.appendChild(togglePlanBtn);

      subBody.appendChild(subInfo);
      subBody.appendChild(subActionWrap);
      subSection.appendChild(subBody);
      page.appendChild(subSection);

      // Subscription toggle handler
      togglePlanBtn.addEventListener('click', () => {
        currentPlan = currentPlan === 'premium' ? 'free' : 'premium';
        if (window.AuraAuth) {
          window.AuraAuth.updateProfile({ plan: currentPlan });
        }

        const isPrem = currentPlan === 'premium';
        headerPlanBadge.className = `plan-badge ${currentPlan}`;
        headerPlanBadge.textContent = isPrem ? 'AuraWave Premium' : 'AuraWave Free';

        subPlanBadge.className = `plan-badge ${currentPlan}`;
        subPlanBadge.textContent = isPrem ? 'AuraWave Premium' : 'AuraWave Free';

        subDesc.textContent = isPrem
          ? 'Ad-free listening, high audio quality, unlimited skips'
          : 'Standard audio quality with occasional demo announcements';

        togglePlanBtn.textContent = isPrem ? 'Switch to Free' : 'Upgrade to Premium (demo)';

        if (window.showToast) {
          window.showToast(isPrem ? 'Switched to Premium plan' : 'Switched to Free plan');
        }
      });

      // ======================================================================
      // SECTION: YOUR LISTENING STATUS
      // ======================================================================
      const statsSection = makeEl('section', { className: 'profile-section', 'aria-labelledby': 'profile-stats-heading' });
      const statsHeading = makeEl('h2', { id: 'profile-stats-heading', className: 'profile-section-title', textContent: 'Your listening status' });
      statsSection.appendChild(statsHeading);

      const statsGrid = makeEl('div', { className: 'profile-stats-grid' });

      // Stat 1: Liked songs
      const statLikedCard = makeEl('div', { className: 'profile-stat-card' }, [
        makeEl('span', { className: 'stat-value', textContent: String(likedTracks.length) }),
        makeEl('span', { className: 'stat-label', textContent: likedTracks.length === 1 ? 'Liked song' : 'Liked songs' })
      ]);

      // Stat 2: Playlists
      const statPlaylistsCard = makeEl('div', { className: 'profile-stat-card' }, [
        makeEl('span', { className: 'stat-value', textContent: String(playlists.length) }),
        makeEl('span', { className: 'stat-label', textContent: playlists.length === 1 ? 'Playlist' : 'Playlists' })
      ]);

      // Stat 3: Recent plays
      const statRecentCard = makeEl('div', { className: 'profile-stat-card' }, [
        makeEl('span', { className: 'stat-value', textContent: String(recentTracks.length) }),
        makeEl('span', { className: 'stat-label', textContent: recentTracks.length === 1 ? 'Recent play' : 'Recent plays' })
      ]);

      // Stat 4: Top artist
      const statArtistCard = makeEl('div', { className: 'profile-stat-card' }, [
        makeEl('span', { className: 'stat-value', textContent: topArtist }),
        makeEl('span', { className: 'stat-label', textContent: 'Top artist' })
      ]);

      statsGrid.appendChild(statLikedCard);
      statsGrid.appendChild(statPlaylistsCard);
      statsGrid.appendChild(statRecentCard);
      statsGrid.appendChild(statArtistCard);
      statsSection.appendChild(statsGrid);
      page.appendChild(statsSection);

      // ======================================================================
      // SECTION: PUBLIC PLAYLISTS
      // ======================================================================
      const playlistsSection = makeEl('section', { className: 'profile-section', 'aria-labelledby': 'profile-playlists-heading' });
      const playlistsHeading = makeEl('h2', { id: 'profile-playlists-heading', className: 'profile-section-title', textContent: 'Public playlists' });
      playlistsSection.appendChild(playlistsHeading);

      const playlistsContainer = makeEl('div', { className: 'profile-playlists-content' });
      if (playlists.length > 0 && typeof window.renderCard === 'function') {
        const cardsGrid = makeEl('div', { className: 'card-grid', style: 'display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 16px;' });
        playlists.forEach(pl => {
          const card = window.renderCard({
            title: pl.name || pl.title || 'Untitled Playlist',
            subtitle: `Playlist • ${pl.songIds ? pl.songIds.length : (pl.items ? pl.items.length : 0)} songs`,
            image: pl.cover,
            onClick: () => { window.location.hash = `#playlist/${pl.id}`; },
            onPlay: () => {
              if (window.Playback && pl.songIds?.length) {
                window.Playback.play(pl.songIds, 0, `playlist:${pl.id}`);
              }
            }
          });
          if (card) cardsGrid.appendChild(card);
        });
        playlistsContainer.appendChild(cardsGrid);
      } else {
        // Empty state
        const emptyState = makeEl('div', { className: 'profile-empty-state' }, [
          makeEl('i', { className: 'fa-solid fa-music', 'aria-hidden': 'true' }),
          makeEl('p', { textContent: 'No public playlists yet. Create a playlist from the sidebar and it will appear here.' })
        ]);
        playlistsContainer.appendChild(emptyState);
      }
      playlistsSection.appendChild(playlistsContainer);
      page.appendChild(playlistsSection);

      // ======================================================================
      // PHOTO UPDATE UI SYNCHRONIZER
      // ======================================================================
      const applyAvatarUpdate = (newAvatarUrl) => {
        avatarImg.src = newAvatarUrl || getInitialsAvatar(nameInput.value || user.name);
        updateGooglePhotoBtnVisibility();
      };

      // ======================================================================
      // REMOVE PHOTO ACTION
      // ======================================================================
      removePhotoBtn.addEventListener('click', () => {
        if (!window.AuraModal) return;
        window.AuraModal.confirm({
          title: 'Remove Profile Photo?',
          message: 'Your photo will be removed and replaced with your initials.',
          confirmText: 'Remove',
          cancelText: 'Cancel',
          danger: true,
          onConfirm: () => {
            const initialsAvatar = getInitialsAvatar(nameInput.value || user.name);
            if (window.AuraAuth) {
              window.AuraAuth.updateProfile({ avatar: null });
            }
            applyAvatarUpdate(initialsAvatar);
            if (window.showToast) window.showToast('Photo removed');
          }
        });
      });

      // ======================================================================
      // USE GOOGLE PHOTO ACTION
      // ======================================================================
      useGooglePhotoBtn.addEventListener('click', () => {
        const u = (window.AuraAuth && window.AuraAuth.getUser()) || user;
        const gAvatar = u.googleAvatar;
        if (!gAvatar) return;

        if (window.AuraAuth) {
          window.AuraAuth.updateProfile({ avatar: gAvatar });
        }
        applyAvatarUpdate(gAvatar);
        if (window.showToast) window.showToast('Photo updated');
      });

      // ======================================================================
      // STEP 3: PHOTO UPLOAD MODAL (SHARED COMPONENT)
      // ======================================================================
      const openAvatarModal = () => {
        if (!window.AuraModal) return;

        let currentBitmap = null;
        let selectedPreset = null;
        let zoom = 1;
        let offsetX = 0;
        let offsetY = 0;
        let isDragging = false;
        let dragStartX = 0;
        let dragStartY = 0;
        let startOffsetX = 0;
        let startOffsetY = 0;

        const modalBody = makeEl('div', { className: 'avatar-modal-body' });

        // Inline error alert
        const errorAlert = makeEl('div', {
          className: 'modal-alert-error',
          role: 'alert',
          style: 'display: none;'
        });
        modalBody.appendChild(errorAlert);

        const showError = (msg) => {
          errorAlert.textContent = msg;
          errorAlert.style.display = 'flex';
        };
        const clearError = () => {
          errorAlert.textContent = '';
          errorAlert.style.display = 'none';
        };

        // Drop zone
        const dropZone = makeEl('div', {
          className: 'avatar-drop-zone',
          tabIndex: '0',
          'aria-label': 'Drag and drop photo here or choose a file'
        });
        const dropIcon = makeEl('i', { className: 'fa-solid fa-cloud-arrow-up dropzone-icon', 'aria-hidden': 'true' });
        const dropText = makeEl('p', { className: 'drop-zone-text', textContent: 'Drag a photo here or choose a file' });
        const chooseFileBtn = makeEl('button', {
          type: 'button',
          className: 'btn btn-secondary btn-choose-file',
          textContent: 'Choose file'
        });
        const fileInput = makeEl('input', {
          type: 'file',
          accept: 'image/png,image/jpeg,image/webp,image/gif',
          style: 'display: none;'
        });

        dropZone.appendChild(dropIcon);
        dropZone.appendChild(dropText);
        dropZone.appendChild(chooseFileBtn);
        dropZone.appendChild(fileInput);
        modalBody.appendChild(dropZone);

        // Circular crop & preview section
        const cropWrap = makeEl('div', { className: 'avatar-crop-wrap', style: 'display: none;' });
        const circleMask = makeEl('div', { className: 'crop-circle-mask' });
        const cropCanvas = makeEl('canvas', {
          width: '256',
          height: '256',
          className: 'avatar-crop-canvas',
          tabIndex: '0',
          'aria-label': 'Crop photo. Use arrow keys to reposition, plus and minus keys to zoom.'
        });
        circleMask.appendChild(cropCanvas);
        cropWrap.appendChild(circleMask);

        // Zoom controls
        const zoomControls = makeEl('div', { className: 'crop-zoom-controls' });
        const zoomMinusIcon = makeEl('i', { className: 'fa-solid fa-magnifying-glass-minus', 'aria-hidden': 'true' });
        const zoomSlider = makeEl('input', {
          type: 'range',
          className: 'crop-zoom-slider',
          min: '1',
          max: '3',
          step: '0.05',
          value: '1',
          'aria-label': 'Zoom photo'
        });
        const zoomPlusIcon = makeEl('i', { className: 'fa-solid fa-magnifying-glass-plus', 'aria-hidden': 'true' });
        zoomControls.appendChild(zoomMinusIcon);
        zoomControls.appendChild(zoomSlider);
        zoomControls.appendChild(zoomPlusIcon);
        cropWrap.appendChild(zoomControls);

        const cropHint = makeEl('p', {
          className: 'crop-hint-text',
          textContent: 'Drag photo to reposition. Use arrow keys or +/- to zoom.'
        });
        cropWrap.appendChild(cropHint);
        modalBody.appendChild(cropWrap);

        // Presets section
        const presetsWrap = makeEl('div', { className: 'avatar-presets-wrap' });
        const presetsHeading = makeEl('p', { className: 'presets-heading', textContent: 'Or choose a preset avatar:' });
        const presetsGrid = makeEl('div', { className: 'presets-grid' });

        const presetButtons = [];
        PRESET_AVATARS.forEach((preset, idx) => {
          const btn = makeEl('button', {
            type: 'button',
            className: 'preset-item',
            'aria-label': `Preset avatar ${idx + 1}: ${preset.title}`
          }, [
            makeEl('img', {
              className: 'preset-avatar-img',
              src: preset.dataUrl,
              alt: preset.title
            })
          ]);
          presetButtons.push(btn);
          presetsGrid.appendChild(btn);
        });

        presetsWrap.appendChild(presetsHeading);
        presetsWrap.appendChild(presetsGrid);
        modalBody.appendChild(presetsWrap);

        // Canvas drawing helper
        const drawPreview = () => {
          const size = 256;
          const ctx = cropCanvas.getContext('2d');
          ctx.clearRect(0, 0, size, size);

          if (currentBitmap) {
            ctx.imageSmoothingQuality = 'high';
            const base = Math.max(size / currentBitmap.width, size / currentBitmap.height) * zoom;
            const w = currentBitmap.width * base;
            const h = currentBitmap.height * base;

            // Constrain offsets to keep canvas covered
            const maxOffsetX = Math.max(0, (w - size) / 2);
            const maxOffsetY = Math.max(0, (h - size) / 2);
            offsetX = Math.max(-maxOffsetX, Math.min(maxOffsetX, offsetX));
            offsetY = Math.max(-maxOffsetY, Math.min(maxOffsetY, offsetY));

            ctx.drawImage(currentBitmap, (size - w) / 2 + offsetX, (size - h) / 2 + offsetY, w, h);
          } else if (selectedPreset) {
            const img = new Image();
            img.onload = () => {
              ctx.clearRect(0, 0, size, size);
              ctx.drawImage(img, 0, 0, size, size);
            };
            img.src = selectedPreset;
          }
        };

        // File processing routine
        const processFile = async (file) => {
          if (!file) return;
          clearError();
          try {
            const bitmap = await fileToBitmap(file);
            if (currentBitmap) {
              currentBitmap.close();
            }
            currentBitmap = bitmap;
            selectedPreset = null;
            zoom = 1;
            offsetX = 0;
            offsetY = 0;
            zoomSlider.value = '1';

            // Deselect all presets
            presetButtons.forEach(b => b.classList.remove('selected'));

            cropWrap.style.display = 'flex';
            drawPreview();
            enableSaveBtn(true);
          } catch (err) {
            showError(err.message || 'Could not process the selected image.');
          }
        };

        // Select preset routine
        const selectPreset = (presetDataUrl, btn) => {
          clearError();
          if (currentBitmap) {
            currentBitmap.close();
            currentBitmap = null;
          }
          selectedPreset = presetDataUrl;
          zoom = 1;
          offsetX = 0;
          offsetY = 0;
          zoomSlider.value = '1';

          presetButtons.forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');

          cropWrap.style.display = 'flex';
          drawPreview();
          enableSaveBtn(true);
        };

        presetButtons.forEach((btn, i) => {
          btn.addEventListener('click', () => {
            selectPreset(PRESET_AVATARS[i].dataUrl, btn);
          });
        });

        // Drop zone events
        dropZone.addEventListener('click', (e) => {
          if (e.target !== fileInput) fileInput.click();
        });

        dropZone.addEventListener('dragenter', (e) => {
          e.preventDefault();
          dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragover', (e) => {
          e.preventDefault();
          dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', (e) => {
          e.preventDefault();
          dropZone.classList.remove('drag-over');
        });

        dropZone.addEventListener('drop', (e) => {
          e.preventDefault();
          dropZone.classList.remove('drag-over');
          const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (file) processFile(file);
        });

        fileInput.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (file) processFile(file);
          fileInput.value = '';
        });

        // Paste support (Ctrl+V)
        const onPaste = (e) => {
          const items = e.clipboardData && e.clipboardData.items;
          if (!items) return;
          for (let i = 0; i < items.length; i++) {
            if (items[i].type && items[i].type.startsWith('image/')) {
              const file = items[i].getAsFile();
              if (file) {
                e.preventDefault();
                processFile(file);
                break;
              }
            }
          }
        };
        window.addEventListener('paste', onPaste);

        // Pointer drag repositioning on preview canvas
        circleMask.addEventListener('pointerdown', (e) => {
          if (!currentBitmap) return;
          isDragging = true;
          circleMask.setPointerCapture(e.pointerId);
          dragStartX = e.clientX;
          dragStartY = e.clientY;
          startOffsetX = offsetX;
          startOffsetY = offsetY;
        });

        circleMask.addEventListener('pointermove', (e) => {
          if (!isDragging || !currentBitmap) return;
          // Scale pointer delta from CSS width (180) to canvas coordinate space (256)
          const scale = 256 / 180;
          offsetX = startOffsetX + (e.clientX - dragStartX) * scale;
          offsetY = startOffsetY + (e.clientY - dragStartY) * scale;
          drawPreview();
        });

        const endDrag = (e) => {
          if (!isDragging) return;
          isDragging = false;
          try {
            circleMask.releasePointerCapture(e.pointerId);
          } catch (_) {}
        };
        circleMask.addEventListener('pointerup', endDrag);
        circleMask.addEventListener('pointercancel', endDrag);

        // Zoom slider event
        zoomSlider.addEventListener('input', () => {
          zoom = parseFloat(zoomSlider.value);
          drawPreview();
        });

        // Keyboard navigation (arrows + zoom +/-)
        const handleCropKey = (e) => {
          if (!currentBitmap) return;
          let handled = false;
          if (e.key === 'ArrowLeft') {
            offsetX -= 8;
            handled = true;
          } else if (e.key === 'ArrowRight') {
            offsetX += 8;
            handled = true;
          } else if (e.key === 'ArrowUp') {
            offsetY -= 8;
            handled = true;
          } else if (e.key === 'ArrowDown') {
            offsetY += 8;
            handled = true;
          } else if (e.key === '+' || e.key === '=') {
            zoom = Math.min(3, zoom + 0.1);
            zoomSlider.value = String(zoom);
            handled = true;
          } else if (e.key === '-' || e.key === '_') {
            zoom = Math.max(1, zoom - 0.1);
            zoomSlider.value = String(zoom);
            handled = true;
          }
          if (handled) {
            e.preventDefault();
            drawPreview();
          }
        };
        cropCanvas.addEventListener('keydown', handleCropKey);
        dropZone.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInput.click();
          }
        });

        // Save button reference in modal footer
        let saveBtnRef = null;
        const enableSaveBtn = (enabled) => {
          if (saveBtnRef) {
            saveBtnRef.disabled = !enabled;
          }
        };

        window.AuraModal.show({
          title: 'Change profile photo',
          content: modalBody,
          buttons: [
            {
              text: 'Cancel',
              primary: false,
              onClick: () => window.AuraModal.close()
            },
            {
              text: 'Save photo',
              primary: true,
              className: 'btn-save-photo',
              onClick: async () => {
                if (!currentBitmap && !selectedPreset) {
                  showError('Please choose or upload a photo first.');
                  return false;
                }
                clearError();

                try {
                  let finalDataUrl = '';
                  if (currentBitmap) {
                    finalDataUrl = renderAvatar(currentBitmap, { zoom, offsetX, offsetY });
                  } else if (selectedPreset) {
                    finalDataUrl = selectedPreset;
                  }

                  if (window.AuraAuth) {
                    window.AuraAuth.updateProfile({ avatar: finalDataUrl });
                  }

                  applyAvatarUpdate(finalDataUrl);
                  if (window.showToast) window.showToast('Photo updated');
                  return true;
                } catch (err) {
                  showError("Couldn't save the photo. Try a smaller image or clear some browser data.");
                  return false; // keep modal open
                }
              }
            }
          ],
          onClose: () => {
            window.removeEventListener('paste', onPaste);
            if (currentBitmap) {
              currentBitmap.close();
              currentBitmap = null;
            }
          }
        });

        // Locate Save photo button and disable it initially
        const modalFooter = document.querySelector('.modal-actions, #modal-footer');
        if (modalFooter) {
          saveBtnRef = modalFooter.querySelector('.btn-save-photo');
          if (saveBtnRef) saveBtnRef.disabled = true;
        }
      };

      // Attach modal openers
      cameraBtn.addEventListener('click', openAvatarModal);
      changePhotoBtn.addEventListener('click', openAvatarModal);

      return page;
    } catch (err) {
      const errorPage = makeEl('main', { className: 'view-page profile-page' });
      const emptyState = makeEl('div', { className: 'profile-empty-state' }, [
        makeEl('i', { className: 'fa-solid fa-triangle-exclamation', 'aria-hidden': 'true' }),
        makeEl('h2', { textContent: 'Failed to load profile' }),
        makeEl('p', { textContent: err.message || 'An unexpected error occurred while loading your profile.' })
      ]);
      errorPage.appendChild(emptyState);
      return errorPage;
    }
  }

  return { render };
})();

if (typeof window !== 'undefined') {
  window.ProfileView = ProfileView;
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.profile = ProfileView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ProfileView };
}
