/**
 * ============================================================================
 * Home View (#home)
 * AuraWave Music Player
 *
 * Implements time-based greeting, quick access 6-grid, personalized shelves:
 * Recently Played, Made for You, Trending, Moods, Popular Artists, New Releases,
 * and "Because you played <song>" recommendations.
 * ============================================================================
 */

window.AuraViews = window.AuraViews || {};

window.AuraViews.home = {
  title: 'Home',

  async render(params = {}) {
    const container = document.createElement('div');
    container.className = 'view-home-container';

    // Greeting determination
    const hour = new Date().getHours();
    let greetingKey = 'greeting_evening';
    if (hour >= 5 && hour < 12) greetingKey = 'greeting_morning';
    else if (hour >= 12 && hour < 18) greetingKey = 'greeting_afternoon';

    const greetingText = window.AuraI18n ? window.AuraI18n.t(greetingKey, 'Good evening') : 'Good evening';

    // Fetch data from AuraAPI
    const [recentRes, plRes, recRes] = await Promise.all([
      AuraAPI.get('/me/player/recently-played?limit=20').catch(() => ({ items: [] })),
      AuraAPI.get('/me/playlists?limit=100').catch(() => ({ items: [] })),
      AuraAPI.get('/me/recommendations').catch(() => ({ daily_mixes: [], trending: [], because_you_played: null }))
    ]);

    const recentTracks = recentRes.items || [];
    let userPlaylists = plRes.items || [];
    const curatedPlaylists = (AuraAPI && typeof AuraAPI.getCuratedPlaylists === 'function')
      ? AuraAPI.getCuratedPlaylists()
      : [];
    const dailyMixes = recRes.daily_mixes || [];
    const trendingTracks = recRes.trending || [];
    const becauseYouPlayed = recRes.because_you_played;

    // Header Greeting
    const greetingSection = document.createElement('section');
    greetingSection.className = 'home-greeting-section';
    greetingSection.innerHTML = `
      <h1 class="greeting-heading">${greetingText}</h1>
      <div class="quick-access-grid" id="home-quick-access-grid"></div>
    `;

    // Populate Quick-Access Tiles: Liked Songs + all user-created playlists + Today's Top Hits, Deep Focus & Ambient, Synthwave & Cyberpunk, Sunset Chillout, Late Night Lo-Fi
    const quickGrid = greetingSection.querySelector('#home-quick-access-grid');
    const renderQuickGrid = (createdList) => {
      quickGrid.innerHTML = '';
      const quickItems = [
        {
          id: 'pl-liked',
          title: 'Liked Songs',
          cover: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
          type: 'liked'
        }
      ];

      (createdList || []).forEach(pl => {
        quickItems.push({
          id: pl.id,
          title: pl.name || pl.title,
          cover: pl.cover || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
          type: 'playlist'
        });
      });

      curatedPlaylists.forEach(pl => {
        if (!quickItems.some(x => x.id === pl.id)) {
          quickItems.push({
            id: pl.id,
            title: pl.name || pl.title,
            cover: pl.cover || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
            type: 'playlist'
          });
        }
      });

      quickItems.forEach(item => {
        const tile = document.createElement('div');
        tile.className = 'quick-card';
        tile.setAttribute('tabindex', '0');
        tile.setAttribute('role', 'button');
        tile.setAttribute('aria-label', `Play ${item.title}`);

        tile.innerHTML = `
          <img src="${item.cover}" alt="" class="quick-thumb">
          <span class="quick-title">${item.title}</span>
          <button type="button" class="quick-play-btn" aria-label="Play ${item.title}" title="Play">
            <i class="fa-solid fa-play"></i>
          </button>
        `;

        tile.querySelector('.quick-play-btn').onclick = (e) => {
          e.stopPropagation();
          if (item.type === 'liked') {
            AuraAPI.put('/me/player/play', { context_uri: 'aura:user:liked' });
          } else {
            AuraAPI.put('/me/player/play', { context_uri: `aura:playlist:${item.id}` });
          }
        };

        tile.onclick = () => {
          if (item.type === 'liked') window.location.hash = '#liked';
          else window.location.hash = `#playlist/${item.id}`;
        };

        quickGrid.appendChild(tile);
      });
    };

    renderQuickGrid(userPlaylists);

    if (window.AuraAPI && typeof window.AuraAPI.on === 'function') {
      AuraAPI.on('playlists', async () => {
        if (!document.body.contains(container)) return;
        try {
          const latest = await AuraAPI.get('/me/playlists?limit=100');
          if (!document.body.contains(container)) return;
          userPlaylists = latest.items || [];
          renderQuickGrid(userPlaylists);
        } catch (_) {}
      });
    }

    container.appendChild(greetingSection);

    // Shelves Container
    const shelvesWrap = document.createElement('div');
    shelvesWrap.className = 'home-shelves-wrap';

    // Shelf 1: Recently Played (if history exists)
    if (recentTracks.length > 0) {
      shelvesWrap.appendChild(
        window.renderShelf('Recently Played', recentTracks, { seeAllHref: '#recent' })
      );
    }

    // Shelf 2: "Because you played <song>" (if recommendation exists)
    if (becauseYouPlayed && becauseYouPlayed.items && becauseYouPlayed.items.length > 0) {
      shelvesWrap.appendChild(
        window.renderShelf(becauseYouPlayed.title, becauseYouPlayed.items)
      );
    }

    // Shelf 3: Made for You (Daily Mixes)
    if (dailyMixes.length > 0) {
      shelvesWrap.appendChild(
        window.renderShelf('Made for You', dailyMixes, {
          sub: 'Personalized mixes that update daily'
        })
      );
    }

    // Shelf 4: Trending Tracks
    if (trendingTracks.length > 0) {
      shelvesWrap.appendChild(
        window.renderShelf('Trending Now', trendingTracks)
      );
    }

    // Shelf 5: Mood & Genre Categories
    const moodSection = document.createElement('section');
    moodSection.className = 'shelf-section';
    moodSection.innerHTML = `
      <div class="shelf-header">
        <div class="shelf-title-wrap">
          <h2 class="shelf-title">Browse by Mood & Genre</h2>
          <span class="shelf-sub">Curated vibes for every moment</span>
        </div>
      </div>
      <div class="mood-cards-grid">
        <div class="mood-card mood-chill" style="background: linear-gradient(135deg, #181614 0%, #2E2A26 60%, #121110 100%);" data-cat="cat-chill" role="button" tabindex="0">
          <span class="mood-name">Chill</span>
          <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80" alt="" class="mood-img">
        </div>
        <div class="mood-card mood-workout" style="background: linear-gradient(135deg, #1E1C1A 0%, #28251F 55%, #8C5E2A 100%);" data-cat="cat-workout" role="button" tabindex="0">
          <span class="mood-name">Workout</span>
          <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=300&q=80" alt="" class="mood-img">
        </div>
        <div class="mood-card mood-focus" style="background: linear-gradient(135deg, #181614 0%, #1E1C1A 55%, #2E2A26 100%);" data-cat="cat-focus" role="button" tabindex="0">
          <span class="mood-name">Deep Focus</span>
          <img src="assets/covers/deep-focus-01.svg" alt="" class="mood-img">
        </div>
        <div class="mood-card mood-ambient" style="background: linear-gradient(135deg, #181614 0%, #28251F 55%, #8C5E2A 100%);" data-cat="cat-ambient" role="button" tabindex="0">
          <span class="mood-name">Ambient</span>
          <img src="assets/covers/ambient-01.svg" alt="" class="mood-img">
        </div>
        <div class="mood-card mood-party" style="background: linear-gradient(135deg, #1E1C1A 0%, #8C5E2A 55%, #E5A93C 100%);" data-cat="cat-party" role="button" tabindex="0">
          <span class="mood-name">Party</span>
          <img src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=300&q=80" alt="" class="mood-img">
        </div>
      </div>
    `;

    moodSection.querySelectorAll('.mood-card').forEach(card => {
      const catId = card.getAttribute('data-cat');
      card.onclick = () => {
        window.location.hash = `#category/${catId}`;
      };
      card.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.location.hash = `#category/${catId}`;
        }
      };
    });

    shelvesWrap.appendChild(moodSection);

    // Shelf 6: Popular Artists
    const catalog = typeof songs !== 'undefined' ? songs : (window.songs || []);
    const artistNames = [...new Set(catalog.map(s => s.artist).filter(Boolean))];
    const artistItems = artistNames.map(name => {
      const artTracks = catalog.filter(s => s.artist === name);
      return {
        id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name,
        type: 'artist',
        cover: artTracks[0]?.cover || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=300&q=80',
        monthlyListeners: 1400000 + artTracks.length * 90000
      };
    });

    if (artistItems.length > 0) {
      shelvesWrap.appendChild(
        window.renderShelf('Popular Artists', artistItems.slice(0, 8))
      );
    }

    // Shelf 7: New Releases
    const newReleases = [...catalog].filter(s => !s.unavailable).sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 8);
    if (newReleases.length > 0) {
      shelvesWrap.appendChild(
        window.renderShelf('New Releases', newReleases)
      );
    }

    container.appendChild(shelvesWrap);
    return container;
  }
};

if (typeof window !== 'undefined') { window.HomeView = window.AuraViews.home; }
