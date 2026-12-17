/**
 * ============================================================================
 * AuraAPI - Spotify-Style REST API Layer for AuraWave
 * CodeAlpha Music Player
 *
 * Provides a clean client-side REST layer simulating a Spotify Web API backend.
 * All views, components, and controllers interact through this API rather than
 * mutating localStorage or catalog arrays directly.
 * ============================================================================
 */

const AuraAPI = (() => {
  const CONFIG = {
    remote: false,
    baseUrl: '/v1',
    latencyMs: 120 // simulated network latency for realistic feel
  };

  const KEYS = {
    liked: 'likedSongs',
    playlists: 'userPlaylists',
    recent: 'recentlyPlayed',
    queue: 'userQueue',
    recentSearches: 'recentSearches',
    following: 'followedArtists',
    preferences: 'libraryPreferences'
  };

  const emitter = new EventTarget();
  const emit = (name, detail) => emitter.dispatchEvent(new CustomEvent(name, { detail }));

  const resolveKey = (k) => {
    if (typeof window !== 'undefined' && window.AuraAuth && typeof window.AuraAuth.userKey === 'function') {
      return window.AuraAuth.userKey(k);
    }
    return k;
  };

  const store = {
    get(k, fb) {
      try {
        const namespaced = resolveKey(k);
        let v = localStorage.getItem(namespaced);
        if (v === null && namespaced !== k) {
          v = localStorage.getItem(k); // fallback to legacy unprefixed
        }
        return v === null ? fb : JSON.parse(v);
      } catch (e) {
        return fb;
      }
    },
    set(k, v) {
      try {
        const namespaced = resolveKey(k);
        localStorage.setItem(namespaced, JSON.stringify(v));
        // Also keep sync for legacy listeners
        if (namespaced !== k) {
          localStorage.setItem(k, JSON.stringify(v));
        }
      } catch (e) {}
    }
  };

  class ApiError extends Error {
    constructor(status, message) {
      super(message);
      this.status = status;
      this.name = 'ApiError';
    }
  }

  const notFound = (what) => {
    throw new ApiError(404, `${what} not found`);
  };

  const slug = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const uid = () => 'pl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const parseUri = (uri) => {
    const s = String(uri || '').trim();
    if (s.startsWith('aura:')) {
      const parts = s.split(':');
      return { prefix: parts[0], type: parts[1], id: parts[2] };
    }
    if (s.startsWith('collection:')) {
      const parts = s.split(':');
      return { prefix: parts[0], type: 'collection', id: parts[1] };
    }
    const colonIdx = s.indexOf(':');
    if (colonIdx > 0) {
      const head = s.slice(0, colonIdx);
      if (['category', 'playlist', 'album', 'artist', 'user', 'track'].includes(head)) {
        return { prefix: 'aura', type: head, id: s.slice(colonIdx + 1) };
      }
    }
    return { prefix: 'aura', type: 'track', id: s };
  };

  /* ---------- Catalog (Read-Only Source of Truth) ---------- */
  const getCatalogSongs = () => {
    if (typeof songs !== 'undefined' && Array.isArray(songs)) return songs;
    if (typeof window !== 'undefined') {
      if (Array.isArray(window.songs)) return window.songs;
      if (Array.isArray(window.SAMPLE_SONGS)) return window.SAMPLE_SONGS;
    }
    return [];
  };

  const trackById = (id) => getCatalogSongs().find((s) => String(s.id) === String(id));

  const catalogPlaylists = () => {
    if (typeof builtInPlaylists !== 'undefined' && Array.isArray(builtInPlaylists)) {
      return builtInPlaylists;
    }
    if (typeof INITIAL_PLAYLISTS !== 'undefined' && Array.isArray(INITIAL_PLAYLISTS)) {
      return INITIAL_PLAYLISTS;
    }
    return [
      {
        id: "pl-1",
        title: "Today's Top Hits",
        name: "Today's Top Hits",
        description: "The hottest tracks on the global charts right now.",
        cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80",
        songIds: [1, 2, 4, 6, 8, 9]
      },
      {
        id: "pl-2",
        title: "Deep Focus & Ambient",
        name: "Deep Focus & Ambient",
        description: "Atmospheric beats and calm soundscapes to maximize your focus.",
        cover: "assets/covers/deep-focus-02.svg",
        songIds: [13, 25, 14, 26, 17, 29, 22, 36]
      },
      {
        id: "pl-3",
        title: "Synthwave & Cyberpunk",
        name: "Synthwave & Cyberpunk",
        description: "Retro-futuristic synthesizers, neon highways, and analog vibes.",
        cover: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80",
        songIds: [1, 4, 6]
      },
      {
        id: "pl-4",
        title: "Sunset Chillout",
        name: "Sunset Chillout",
        description: "Warm melodies and breezy tunes for watching the golden hour.",
        cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
        songIds: [3, 8, 10, 2]
      },
      {
        id: "pl-5",
        title: "Late Night Lo-Fi",
        name: "Late Night Lo-Fi",
        description: "Cozy lo-fi study beats for late nights and rainy days.",
        cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
        songIds: [37, 38, 39, 40, 41]
      },
      {
        id: "pl-6",
        title: "Deep Focus",
        name: "Deep Focus",
        description: "12 dedicated tracks crafted for unbroken concentration and deep work.",
        cover: "assets/covers/deep-focus-01.svg",
        songIds: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
      },
      {
        id: "pl-7",
        title: "Ambient",
        name: "Ambient",
        description: "12 celestial soundscapes for calm reflection and drifting weightlessly.",
        cover: "assets/covers/ambient-01.svg",
        songIds: [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36]
      }
    ];
  };

  const DEFAULT_USER_PLAYLISTS = [
    {
      id: 'pl_user_1',
      name: 'Playlist 1',
      title: 'Playlist 1',
      description: 'Your personal mix of favorite vibes.',
      songIds: [1, 3, 8],
      createdAt: 1700000002000,
      cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'pl_user_2',
      name: 'Playlist 2',
      title: 'Playlist 2',
      description: 'Saved tracks for chill listening.',
      songIds: [4, 10, 36],
      createdAt: 1700000001000,
      cover: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80'
    }
  ];

  const userPlaylists = () => {
    const existing = store.get(KEYS.playlists, null);
    if (Array.isArray(existing)) return existing;
    const seeded = DEFAULT_USER_PLAYLISTS.map((p) => ({ ...p, songIds: [...p.songIds] }));
    store.set(KEYS.playlists, seeded);
    return seeded;
  };
  const userQueue = () => store.get(KEYS.queue, []);
  const liked = () => store.get(KEYS.liked, [1, 2, 4]); // default favorites
  const recent = () => store.get(KEYS.recent, [1, 4, 2, 9]); // default recents
  const followedArtists = () => {
    const stored = store.get(KEYS.following, null);
    if (Array.isArray(stored)) return stored.map(String);
    if (typeof window !== 'undefined' && window.AuraAuth && typeof window.AuraAuth.getSetting === 'function') {
      const legacy = window.AuraAuth.getSetting('followedArtists');
      if (Array.isArray(legacy) && legacy.length) return legacy.map(String);
    }
    return [];
  };
  const recentTimestampMap = () => {
    const map = new Map();
    const raw = recent();
    const now = Date.now();
    raw.forEach((entry, i) => {
      const id = typeof entry === 'object' && entry && entry.id !== undefined ? entry.id : entry;
      const at = typeof entry === 'object' && entry && entry.at ? Number(entry.at) : (now - (i + 1) * 600000);
      if (id !== undefined && id !== null && !map.has(String(id))) {
        map.set(String(id), at);
      }
    });
    return map;
  };

  const artistsOf = () => {
    const list = getCatalogSongs();
    const names = [...new Set(list.map((s) => s.artist).filter(Boolean))];
    return names.map((name) => {
      const artTracks = list.filter((s) => s.artist === name);
      return {
        id: slug(name),
        legacyId: `artist-${slug(name)}`,
        type: 'artist',
        name,
        genres: [...new Set(artTracks.map((s) => s.genre).filter(Boolean))],
        cover: artTracks[0]?.cover || null,
        monthlyListeners: 1420500 + (artTracks.length * 85000)
      };
    });
  };

  const albumsOf = () => {
    const map = new Map();
    getCatalogSongs().forEach((s) => {
      const name = s.album || 'Singles';
      const cleanSlug = slug(name);
      const id = cleanSlug;
      if (!map.has(id)) {
        map.set(id, {
          id,
          legacyId: `album-${cleanSlug}`,
          type: 'album',
          name,
          title: name,
          artist: s.artist,
          cover: s.cover,
          releaseYear: s.year || (s.releaseDate ? s.releaseDate.split('-')[0] : '2026'),
          trackIds: []
        });
      }
      map.get(id).trackIds.push(s.id);
    });
    return [...map.values()];
  };

  const categories = () => {
    if (typeof BROWSE_CATEGORIES !== 'undefined' && Array.isArray(BROWSE_CATEGORIES) && BROWSE_CATEGORIES.length) {
      return BROWSE_CATEGORIES.map(c => ({
        id: c.id,
        name: c.name,
        color: c.color,
        image: c.image,
        genreTag: c.genreTag || c.name
      }));
    }
    const genres = [...new Set(getCatalogSongs().flatMap((s) => [s.genre, ...(s.mood || [])]).filter(Boolean))];
    return genres.map((n) => ({
      id: 'cat-' + slug(n),
      name: n,
      color: 'linear-gradient(135deg, #6366f1, #a855f7)',
      genreTag: n
    }));
  };

  const sortedUserPlaylists = () =>
    [...userPlaylists()]
      .map((p) => ({
        ...p,
        name: p.name || p.title,
        title: p.title || p.name,
        builtin: false,
        owner: 'You'
      }))
      .sort((a, b) => (Number(b.createdAt || 0) || Date.parse(b.createdAt || 0) || 0) - (Number(a.createdAt || 0) || Date.parse(a.createdAt || 0) || 0));

  const allPlaylists = () => [
    ...sortedUserPlaylists(),
    ...catalogPlaylists().map((p) => ({
      ...p,
      name: p.name || p.title,
      title: p.title || p.name,
      builtin: true,
      owner: 'AuraWave'
    }))
  ];

  const nextDefaultPlaylistName = () => {
    const existing = new Set(allPlaylists().map((p) => String(p.name || p.title || '').trim().toLowerCase()));
    let n = 1;
    while (existing.has(`my playlist #${n}`)) n += 1;
    return `My Playlist #${n}`;
  };

  const findPlaylist = (id) => {
    const rawId = String(id || '').trim();
    if (rawId === 'pl-liked' || rawId === 'liked') {
      const likedTrackIds = liked();
      const likedSongs = likedTrackIds.map(trackById).filter(Boolean);
      return {
        id: 'pl-liked',
        type: 'playlist',
        name: 'Liked Songs',
        title: 'Liked Songs',
        description: 'Your collection of saved favorite tracks.',
        owner: 'You',
        editable: false,
        builtin: false,
        tracks: { total: likedSongs.length },
        cover: likedSongs[0]?.cover || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
        songIds: likedTrackIds,
        items: likedSongs
      };
    }
    const targetSlug = slug(rawId);
    const pl = allPlaylists().find((p) => {
      if (p.id === rawId || p.id === 'pl-' + rawId) return true;
      if (slug(p.name || p.title) === targetSlug) return true;
      if (rawId === 'top-hits' && (p.id === 'pl-1' || p.title.includes("Top Hits"))) return true;
      return false;
    });
    return pl || notFound('Playlist');
  };

  const _oldFindPlaylist = (id) => {
    if (id === 'pl-liked') {
      const likedTrackIds = liked();
      const likedSongs = likedTrackIds.map(trackById).filter(Boolean);
      return {
        id: 'pl-liked',
        type: 'playlist',
        name: 'Liked Songs',
        title: 'Liked Songs',
        description: 'Your collection of saved favorite tracks.',
        owner: 'You',
        editable: false,
        builtin: false,
        tracks: { total: likedSongs.length },
        cover: likedSongs[0]?.cover || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
        songIds: likedTrackIds,
        items: likedSongs
      };
    }
    return allPlaylists().find((p) => p.id === id) || notFound('Playlist');
  };

  const plDto = (p) => {
    const rMap = recentTimestampMap();
    const songIds = p.songIds || [];
    let recentAt = Number(p.createdAt || 0);
    songIds.forEach((id) => {
      const ts = rMap.get(String(id));
      if (ts && ts > recentAt) recentAt = ts;
    });
    return {
      id: p.id,
      type: 'playlist',
      name: p.name || p.title,
      title: p.title || p.name,
      description: p.description || '',
      owner: p.owner || (p.builtin ? 'AuraWave' : 'You'),
      editable: !p.builtin,
      builtin: Boolean(p.builtin),
      tracks: { total: songIds.length },
      cover: (trackById(songIds[0]) || {}).cover || p.cover || null,
      createdAt: p.createdAt || null,
      recentAt,
      songIds
    };
  };

  /* ---------- Pagination & Validation Helpers ---------- */
  function page(arr, query = {}, path = '') {
    const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 20));
    const offset = Math.max(0, parseInt(query.offset, 10) || 0);
    const link = (o) => `${path}?limit=${limit}&offset=${o}`;
    return {
      items: arr.slice(offset, offset + limit),
      total: arr.length,
      limit,
      offset,
      next: offset + limit < arr.length ? link(offset + limit) : null,
      previous: offset > 0 ? link(Math.max(0, offset - limit)) : null
    };
  }

  function idsFrom({ body = {}, query = {} }) {
    let ids = body.ids || body.songIds || (body.uris || []).map((u) => parseUri(u).id);
    if ((!ids || !ids.length) && query.ids) ids = query.ids.split(',');
    ids = (ids || []).map(String);
    if (!ids.length) throw new ApiError(400, 'No ids provided');
    if (ids.length > 50) throw new ApiError(400, 'Maximum 50 ids per request');
    const bad = ids.find((i) => !trackById(i));
    if (bad) throw new ApiError(400, `Unknown track id: ${bad}`);
    return ids;
  }

  const rank = (q, ...fields) => {
    let best = 0;
    fields.filter(Boolean).forEach((f) => {
      const t = String(f).toLowerCase();
      if (t.startsWith(q)) best = 2;
      else if (t.includes(q)) best = Math.max(best, 1);
    });
    return best;
  };

  const searchIn = (arr, q, fn) =>
    arr
      .map((x) => ({ x, r: rank(q, ...fn(x)) }))
      .filter((o) => o.r > 0)
      .sort((a, b) => b.r - a.r)
      .map((o) => o.x);

  const sortCatalogSongs = (list, sort = 'title') => {
    const mode = String(sort || 'title').toLowerCase();
    const copy = [...list];
    if (mode === 'artist') {
      copy.sort((a, b) => String(a.artist || '').localeCompare(String(b.artist || '')) || String(a.title || '').localeCompare(String(b.title || '')));
    } else if (mode === 'recent') {
      copy.sort((a, b) => String(b.releaseDate || '').localeCompare(String(a.releaseDate || '')) || (Number(b.id) - Number(a.id)));
    } else {
      copy.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
    }
    const unavailSet = typeof window !== 'undefined' && window.unavailableIds ? window.unavailableIds : null;
    return copy.map((s) => (unavailSet && unavailSet.has(Number(s.id)) ? { ...s, unavailable: true } : s));
  };

  function idsForContext(uri) {
    const s = String(uri || '').trim();
    if (s === 'aura:all' || s === 'all') {
      return sortCatalogSongs(getCatalogSongs(), 'title').map((song) => String(song.id));
    }
    if (s === 'collection:tracks' || s === 'aura:user:liked' || s === 'liked' || s === 'pl-liked' || s === 'user:liked') {
      return liked().map(String);
    }
    const { type, id } = parseUri(uri);
    if (type === 'all') return sortCatalogSongs(getCatalogSongs(), 'title').map((song) => String(song.id));
    if (type === 'category') {
      const catLookup = slug(id).replace(/^cat-/, '');
      const c = categories().find((x) => x.id === id || slug(x.name) === slug(id) || slug(x.name) === catLookup || x.id.replace(/^cat-/, '') === catLookup) || notFound('Category');
      const target = (c.genreTag || c.name).toLowerCase();
      return getCatalogSongs().filter((song) =>
        (song.genre && song.genre.toLowerCase() === target) ||
        (song.mood && song.mood.some(m => m.toLowerCase() === target)) ||
        slug(song.genre || '') === slug(c.name)
      ).map((song) => String(song.id));
    }
    if (type === 'collection' && id === 'tracks') return liked().map(String);
    if (type === 'user' && id === 'liked') return liked().map(String);
    if (type === 'user' && id === 'recent') return recent().map(String);
    if (type === 'track') return trackById(id) ? [String(id)] : notFound('Track');
    if (type === 'playlist') return findPlaylist(id).songIds.map(String);
    if (type === 'album') {
      const album = albumsOf().find((a) => a.id === id || a.legacyId === id || a.id === id.replace(/^album-/, '')) || notFound('Album');
      return album.trackIds.map(String);
    }
    if (type === 'artist') {
      const artist = artistsOf().find((a) => a.id === id || a.legacyId === id || a.id === id.replace(/^artist-/, '')) || notFound('Artist');
      return getCatalogSongs().filter((s) => s.artist.toLowerCase() === artist.name.toLowerCase()).map((s) => String(s.id));
    }
    throw new ApiError(400, `Unsupported context_uri: ${uri}`);
  }

  const mutatePlaylist = (id, fn) => {
    const list = userPlaylists();
    const p = list.find((x) => x.id === id);
    if (!p) {
      if (catalogPlaylists().some((c) => c.id === id)) {
        throw new ApiError(403, 'Built-in playlists are read-only');
      }
      notFound('Playlist');
    }
    fn(p);
    store.set(KEYS.playlists, list);
    emit('playlists', { id });
    return p;
  };

  
  /* ---------- Route Registry ---------- */
  const routes = [];
  function route(method, pattern, handler) {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:([a-zA-Z]+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
    routes.push({ method, pattern, re, keys, handler });
  }

  /* ---------- RECOMMENDATIONS & RELATED ARTISTS ---------- */
  route('GET', '/me/recommendations', () => {
    if (typeof window !== 'undefined' && window.AuraRecommend) {
      const rec = window.AuraRecommend;
      const mixes = rec.madeForYou();
      const trend = rec.trending();
      const recents = recent();
      let becauseYouPlayed = null;
      if (recents && recents.length) {
        const firstRecentId = typeof recents[0] === 'object' ? recents[0].id : recents[0];
        const seedSong = trackById(firstRecentId);
        if (seedSong) becauseYouPlayed = rec.becauseYouPlayed(seedSong);
      }
      return {
        daily_mixes: mixes,
        because_you_played: becauseYouPlayed,
        trending: trend
      };
    }
    return { daily_mixes: [], because_you_played: null, trending: [] };
  });

  const findArtist = (idOrName) => {
    const raw = String(idOrName || '').trim();
    if (!raw) return null;
    const stripped = raw.replace(/^artist-/i, '');
    const targetSlug = slug(stripped);
    const lower = raw.toLowerCase();
    return artistsOf().find((a) =>
      a.id === raw ||
      a.legacyId === raw ||
      a.id === stripped ||
      a.name.toLowerCase() === lower ||
      (targetSlug && (a.id === targetSlug || slug(a.name) === targetSlug))
    ) || null;
  };

  const findAlbum = (idOrName) => {
    const raw = String(idOrName || '').trim();
    if (!raw) return null;
    const stripped = raw.replace(/^album-/i, '');
    const targetSlug = slug(stripped);
    const lower = raw.toLowerCase();
    return albumsOf().find((a) =>
      a.id === raw ||
      a.legacyId === raw ||
      a.id === stripped ||
      (a.name && a.name.toLowerCase() === lower) ||
      (a.title && a.title.toLowerCase() === lower) ||
      (targetSlug && (a.id === targetSlug || slug(a.name) === targetSlug))
    ) || null;
  };

  route('GET', '/artists/:id/related', ({ params }) => {
    const a = findArtist(params.id) || notFound('Artist');
    if (typeof window !== 'undefined' && window.AuraRecommend) {
      return { artists: window.AuraRecommend.relatedArtists(a.name) };
    }
    return { artists: [] };
  });



  /* ---------- 1. SEARCH ENDPOINT ---------- */
  route('GET', '/search', ({ query }) => {
    const q = (query.q || '').trim().toLowerCase();
    if (!q) throw new ApiError(400, 'Query parameter "q" is required');
    const types = (query.type || 'track,artist,album,playlist').split(',');
    const out = {};
    if (types.includes('track')) {
      out.tracks = page(searchIn(getCatalogSongs(), q, (s) => [s.title, s.artist, s.album, s.genre]), query, '/search');
    }
    if (types.includes('artist')) {
      out.artists = page(searchIn(artistsOf(), q, (a) => [a.name]), query, '/search');
    }
    if (types.includes('album')) {
      out.albums = page(searchIn(albumsOf(), q, (a) => [a.name, a.artist]), query, '/search');
    }
    if (types.includes('playlist')) {
      out.playlists = page(searchIn(allPlaylists(), q, (p) => [p.name, p.title, p.description]).map(plDto), query, '/search');
    }
    return out;
  });

  /* ---------- 2. TRACKS, ALBUMS & ARTISTS ---------- */
  route('GET', '/tracks/all', ({ query }) => {
    const sorted = sortCatalogSongs(getCatalogSongs(), query.sort || 'title');
    return page(sorted, query, '/tracks/all');
  });

  route('GET', '/tracks', ({ query }) => ({
    tracks: (query.ids || '')
      .split(',')
      .filter(Boolean)
      .slice(0, 50)
      .map((id) => trackById(id) || null)
  }));

  route('GET', '/tracks/:id', ({ params }) => trackById(params.id) || notFound('Track'));

  route('GET', '/albums', ({ query }) => page(albumsOf(), query, '/albums'));

  route('GET', '/albums/:id', ({ params }) => {
    const a = findAlbum(params.id) || notFound('Album');
    return { ...a, tracks: a.trackIds.map(trackById).filter(Boolean) };
  });

  route('GET', '/artists', ({ query }) => page(artistsOf(), query, '/artists'));

  route('GET', '/artists/:id', ({ params }) => {
    return findArtist(params.id) || notFound('Artist');
  });

  route('GET', '/artists/:id/top-tracks', ({ params }) => {
    const a = findArtist(params.id) || notFound('Artist');
    const plays = recent().map(String);
    const mine = getCatalogSongs()
      .filter((s) => s.artist.toLowerCase() === a.name.toLowerCase())
      .sort((x, y) => plays.filter((i) => i === String(y.id)).length - plays.filter((i) => i === String(x.id)).length);
    return { tracks: mine.slice(0, 10) };
  });

  route('GET', '/artists/:id/albums', ({ params, query }) => {
    const a = findArtist(params.id) || notFound('Artist');
    return page(albumsOf().filter((al) => al.artist.toLowerCase() === a.name.toLowerCase()), query, `/artists/${a.id}/albums`);
  });

  /* ---------- 3. BROWSE CATEGORIES ---------- */
  route('GET', '/browse/categories', ({ query }) => page(categories(), query, '/browse/categories'));

  route('GET', '/browse/categories/:id', ({ params, query }) => {
    const catLookup = slug(params.id).replace(/^cat-/, '');
    const c = categories().find((x) => x.id === params.id || slug(x.name) === slug(params.id) || slug(x.name) === catLookup || x.id.replace(/^cat-/, '') === catLookup) || notFound('Category');
    const target = (c.genreTag || c.name).toLowerCase();
    const tracks = getCatalogSongs().filter((s) =>
      (s.genre && s.genre.toLowerCase() === target) ||
      (s.mood && s.mood.some(m => m.toLowerCase() === target)) ||
      slug(s.genre || '') === slug(c.name)
    );
    return { category: c, tracks: page(tracks, query, `/browse/categories/${c.id}`) };
  });

  /* ---------- 4. USER LIBRARY (LIKED SONGS) ---------- */
  route('GET', '/me/tracks', ({ query }) => page(liked().map(trackById).filter(Boolean), query, '/me/tracks'));

  route('GET', '/me/tracks/contains', ({ query }) => {
    const cur = liked().map(String);
    return (query.ids || '').split(',').filter(Boolean).map((id) => cur.includes(String(id)));
  });

  route('PUT', '/me/tracks', (req) => {
    const ids = idsFrom(req);
    const cur = liked().map(String);
    const updated = [...ids.filter((i) => !cur.includes(i)), ...cur].map(Number);
    store.set(KEYS.liked, updated);
    emit('library', { added: ids });
    return null;
  });

  route('DELETE', '/me/tracks', (req) => {
    const ids = idsFrom(req);
    const updated = liked().filter((i) => !ids.includes(String(i))).map(Number);
    store.set(KEYS.liked, updated);
    emit('library', { removed: ids });
    return null;
  });

  /* ---------- 4b. USER LIBRARY ALBUMS, ARTISTS, FOLLOWING & PREFERENCES ---------- */
  route('GET', '/me/albums', ({ query }) => {
    const likedSet = new Set(liked().map(String));
    const rMap = recentTimestampMap();
    const followedSet = new Set(followedArtists().map(String));
    const allAlbs = albumsOf();

    const matched = allAlbs.filter((alb) => {
      const hasTrack = (alb.trackIds || []).some((tid) => likedSet.has(String(tid)) || rMap.has(String(tid)));
      const hasFollowedArtist = followedSet.has(slug(alb.artist));
      return hasTrack || hasFollowedArtist;
    });

    const chosen = matched.length > 0 ? matched : allAlbs;
    const enriched = chosen.map((alb) => {
      let recentAt = 0;
      (alb.trackIds || []).forEach((tid) => {
        const ts = rMap.get(String(tid));
        if (ts && ts > recentAt) recentAt = ts;
      });
      return {
        ...alb,
        tracks: { total: (alb.trackIds || []).length },
        trackCount: (alb.trackIds || []).length,
        recentAt
      };
    });
    return page(enriched, query, '/me/albums');
  });

  route('GET', '/me/artists', ({ query }) => {
    const allArt = artistsOf();
    const byId = new Map(allArt.map((a) => [String(a.id), a]));
    const followedIds = followedArtists().map(String);
    const followedSet = new Set(followedIds);
    const rMap = recentTimestampMap();
    const catalog = getCatalogSongs();

    const ordered = [];
    const seen = new Set();

    // 1. Followed artists first
    followedIds.forEach((fid) => {
      const cleanId = fid.replace(/^artist-/, '');
      const art = byId.get(fid) || byId.get(cleanId);
      if (art && !seen.has(art.id)) {
        seen.add(art.id);
        ordered.push(art);
      }
    });

    // 2. Artists from liked songs and recently played songs
    const songIds = [...liked().map(String), ...Array.from(rMap.keys())];
    songIds.forEach((sid) => {
      const song = trackById(sid);
      if (!song || !song.artist) return;
      const artId = slug(song.artist);
      const art = byId.get(artId);
      if (art && !seen.has(art.id)) {
        seen.add(art.id);
        ordered.push(art);
      }
    });

    const enriched = ordered.map((art) => {
      const artSongs = catalog.filter((s) => slug(s.artist) === art.id);
      let recentAt = 0;
      artSongs.forEach((s) => {
        const ts = rMap.get(String(s.id));
        if (ts && ts > recentAt) recentAt = ts;
      });
      return {
        ...art,
        isFollowing: followedSet.has(art.id),
        trackCount: artSongs.length,
        recentAt
      };
    });

    return page(enriched, query, '/me/artists');
  });

  route('GET', '/me/following/contains', ({ query }) => {
    const type = String(query.type || 'artist').toLowerCase();
    if (type !== 'artist') throw new ApiError(400, 'Only type="artist" is supported');
    const cur = new Set(followedArtists().map((x) => String(x).replace(/^artist-/, '')));
    return (query.ids || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((id) => cur.has(String(id).replace(/^artist-/, '')));
  });

  route('PUT', '/me/following', ({ query, body }) => {
    const type = String(body.type || query.type || 'artist').toLowerCase();
    if (type !== 'artist') throw new ApiError(400, 'Only type="artist" is supported');
    let ids = body.ids || (query.ids ? query.ids.split(',') : []);
    ids = (Array.isArray(ids) ? ids : []).map((x) => String(x).trim().replace(/^artist-/, '')).filter(Boolean);
    if (!ids.length) throw new ApiError(400, 'No artist ids provided');
    const validIds = new Set(artistsOf().map((a) => a.id));
    const bad = ids.find((i) => !validIds.has(i));
    if (bad) throw new ApiError(404, `Artist not found: ${bad}`);

    const cur = followedArtists().map((x) => String(x).replace(/^artist-/, ''));
    const updated = [...ids.filter((i) => !cur.includes(i)), ...cur];
    store.set(KEYS.following, updated);
    if (typeof window !== 'undefined' && window.AuraAuth && typeof window.AuraAuth.setSetting === 'function') {
      try { window.AuraAuth.setSetting('followedArtists', updated); } catch (_) {}
    }
    emit('library', { followed: ids });
    return null;
  });

  route('DELETE', '/me/following', ({ query, body }) => {
    const type = String(body.type || query.type || 'artist').toLowerCase();
    if (type !== 'artist') throw new ApiError(400, 'Only type="artist" is supported');
    let ids = body.ids || (query.ids ? query.ids.split(',') : []);
    ids = (Array.isArray(ids) ? ids : []).map((x) => String(x).trim().replace(/^artist-/, '')).filter(Boolean);
    if (!ids.length) throw new ApiError(400, 'No artist ids provided');

    const removeSet = new Set(ids);
    const updated = followedArtists().map((x) => String(x).replace(/^artist-/, '')).filter((i) => !removeSet.has(i));
    store.set(KEYS.following, updated);
    if (typeof window !== 'undefined' && window.AuraAuth && typeof window.AuraAuth.setSetting === 'function') {
      try { window.AuraAuth.setSetting('followedArtists', updated); } catch (_) {}
    }
    emit('library', { unfollowed: ids });
    return null;
  });

  route('GET', '/me/preferences', () => {
    const prefs = store.get(KEYS.preferences, {});
    return {
      libraryFilter: prefs.libraryFilter || 'all',
      librarySort: prefs.librarySort || 'recents',
      libraryView: prefs.libraryView || 'grid'
    };
  });

  route('PUT', '/me/preferences', ({ body }) => {
    const cur = store.get(KEYS.preferences, {});
    const updated = {
      libraryFilter: body.libraryFilter !== undefined ? String(body.libraryFilter) : (cur.libraryFilter || 'all'),
      librarySort: body.librarySort !== undefined ? String(body.librarySort) : (cur.librarySort || 'recents'),
      libraryView: body.libraryView !== undefined ? String(body.libraryView) : (cur.libraryView || 'grid')
    };
    store.set(KEYS.preferences, updated);
    return updated;
  });

  /* ---------- 5. PLAYLISTS (USER & CATALOG) ---------- */
  route('GET', '/me/playlists', ({ query }) => {
    const q = { ...query, limit: Math.min(100, Math.max(1, parseInt(query.limit, 10) || 50)) };
    const arr = sortedUserPlaylists().map(plDto);
    const limit = q.limit;
    const offset = Math.max(0, parseInt(q.offset, 10) || 0);
    const link = (o) => `/me/playlists?limit=${limit}&offset=${o}`;
    return {
      items: arr.slice(offset, offset + limit),
      total: arr.length,
      limit,
      offset,
      next: offset + limit < arr.length ? link(offset + limit) : null,
      previous: offset > 0 ? link(Math.max(0, offset - limit)) : null
    };
  });

  const handleCreatePlaylist = ({ body }) => {
    let name = String(body.name || '').trim();
    if (!name) name = nextDefaultPlaylistName();
    if (name.length > 40) throw new ApiError(400, 'Name must be 40 characters or fewer');
    if (allPlaylists().some((p) => (p.name || p.title || '').toLowerCase() === name.toLowerCase())) {
      throw new ApiError(409, 'A playlist with this name already exists');
    }
    const p = {
      id: uid(),
      name,
      title: name,
      description: String(body.description || '').slice(0, 200),
      songIds: (body.songIds || []).map(Number),
      createdAt: Date.now(),
      cover: body.cover || null
    };
    store.set(KEYS.playlists, [p, ...userPlaylists()]);
    emit('playlists', { id: p.id });
    return plDto(p);
  };

  route('POST', '/users/:uid/playlists', handleCreatePlaylist);
  route('POST', '/me/playlists', handleCreatePlaylist);

  route('GET', '/playlists/:id', ({ params }) => {
    const p = findPlaylist(params.id);
    return { ...plDto(p), items: p.songIds.map(trackById).filter(Boolean) };
  });

  route('PUT', '/playlists/:id', ({ params, body }) => {
    const p = mutatePlaylist(params.id, (pl) => {
      if (body.name !== undefined) {
        const n = String(body.name).trim();
        if (!n || n.length > 40) throw new ApiError(400, 'Name must be 1 to 40 characters');
        if (userPlaylists().some((x) => x.id !== pl.id && (x.name || x.title || '').toLowerCase() === n.toLowerCase())) {
          throw new ApiError(409, 'Duplicate name');
        }
        pl.name = n;
        pl.title = n;
      }
      if (body.description !== undefined) {
        pl.description = String(body.description).slice(0, 200);
      }
    });
    return plDto(p);
  });

  route('DELETE', '/playlists/:id', ({ params }) => {
    mutatePlaylist(params.id, () => {});
    store.set(KEYS.playlists, userPlaylists().filter((p) => p.id !== params.id));
    emit('playlists', { id: params.id });
    return null;
  });

  route('GET', '/playlists/:id/tracks', ({ params, query }) =>
    page(findPlaylist(params.id).songIds.map(trackById).filter(Boolean), query, `/playlists/${params.id}/tracks`)
  );

  route('POST', '/playlists/:id/tracks', (req) => {
    const ids = idsFrom(req);
    let added = [], skipped = [];
    mutatePlaylist(req.params.id, (p) => {
      if (!p.songIds) p.songIds = [];
      ids.forEach((i) => {
        const strId = String(i);
        const numId = Number(i);
        if (p.songIds.map(String).includes(strId)) {
          skipped.push(strId);
        } else {
          added.push(strId);
          p.songIds.push(numId);
        }
      });
    });
    return { added, skipped };
  });

  route('DELETE', '/playlists/:id/tracks', (req) => {
    const ids = idsFrom(req);
    mutatePlaylist(req.params.id, (p) => {
      p.songIds = (p.songIds || []).filter((i) => !ids.includes(String(i)));
    });
    return null;
  });

  route('PUT', '/playlists/:id/tracks', ({ params, body }) => {
    const { range_start = 0, insert_before = 0, range_length = 1 } = body;
    mutatePlaylist(params.id, (p) => {
      const n = (p.songIds || []).length;
      if (range_start < 0 || range_start >= n || insert_before < 0 || insert_before > n) {
        throw new ApiError(400, 'Invalid range');
      }
      const moved = p.songIds.splice(range_start, range_length);
      p.songIds.splice(insert_before > range_start ? insert_before - moved.length : insert_before, 0, ...moved);
    });
    return null;
  });

  /* ---------- 6. RECENTLY PLAYED ---------- */
  route('GET', '/me/player/recently-played', ({ query }) => {
    const rawList = recent();
    const items = rawList.map(entry => {
      const id = typeof entry === 'object' && entry.id ? entry.id : entry;
      const at = typeof entry === 'object' && entry.at ? entry.at : (Date.now() - 3600000);
      const track = trackById(id);
      if (!track) return null;
      return {
        ...track,
        played_at: at
      };
    }).filter(Boolean);
    return page(items, { ...query, limit: Math.min(+query.limit || 20, 20) }, '/me/player/recently-played');
  });

  route('DELETE', '/me/player/recently-played', () => {
    store.set(KEYS.recent, []);
    emit('recent', {});
    return null;
  });

  /* ---------- 6b. RECENT SEARCHES ---------- */
  route('GET', '/me/searches', () => ({
    items: store.get(KEYS.recentSearches, [])
  }));

  route('POST', '/me/searches', ({ body }) => {
    const q = String(body.q || '').trim().slice(0, 60);
    if (!q) throw new ApiError(400, 'Search query "q" is required');
    const cur = store.get(KEYS.recentSearches, []);
    const updated = [q, ...cur.filter((x) => String(x).toLowerCase() !== q.toLowerCase())].slice(0, 8);
    store.set(KEYS.recentSearches, updated);
    return { items: updated };
  });

  route('DELETE', '/me/searches', ({ query, body }) => {
    const target = query.q !== undefined ? query.q : body.q;
    if (target !== undefined && String(target).length > 0) {
      const updated = store.get(KEYS.recentSearches, []).filter((x) => String(x) !== String(target));
      store.set(KEYS.recentSearches, updated);
      return { items: updated };
    }
    store.set(KEYS.recentSearches, []);
    return { items: [] };
  });

  /* ---------- 7. PLAYER & QUEUE (ADAPTER BRIDGE) ---------- */
  let adapter = null;
  const needPlayer = () => {
    if (!adapter) throw new ApiError(404, 'No active player registered');
    return adapter;
  };

  route('GET', '/me/player', () => needPlayer().getState());

  route('PUT', '/me/player/play', ({ body }) => {
    const p = needPlayer();
    const src = body.context_uri ? idsForContext(body.context_uri) : body.uris ? body.uris.map((u) => parseUri(u).id) : null;
    if (!src) {
      p.resume();
      return null;
    }
    if (!src.length) throw new ApiError(400, 'Nothing to play');
    let start = (body.offset && body.offset.position) || 0;
    if (body.offset && body.offset.uri) {
      const targetId = parseUri(body.offset.uri).id;
      const i = src.findIndex(id => String(id) === String(targetId));
      if (i >= 0) start = i;
    }
    p.play(src, start, body.context_uri || null);
    return null;
  });

  route('PUT', '/me/player/pause', () => {
    needPlayer().pause();
    return null;
  });

  route('POST', '/me/player/next', () => {
    needPlayer().next();
    return null;
  });

  route('POST', '/me/player/previous', () => {
    needPlayer().previous();
    return null;
  });

  route('PUT', '/me/player/seek', ({ query, body }) => {
    const val = query.position_ms !== undefined ? query.position_ms : body.position_ms;
    const ms = Number(val);
    if (!isFinite(ms) || ms < 0) throw new ApiError(400, 'position_ms must be a non-negative number');
    needPlayer().seek(ms);
    return null;
  });

  route('PUT', '/me/player/volume', ({ query, body }) => {
    const val = query.volume_percent !== undefined ? query.volume_percent : body.volume_percent;
    const v = Number(val);
    if (!isFinite(v) || v < 0 || v > 100) throw new ApiError(400, 'volume_percent must be 0 to 100');
    needPlayer().setVolume(v);
    return null;
  });

  route('PUT', '/me/player/shuffle', ({ query, body }) => {
    const s = query.state !== undefined ? query.state : body.state;
    needPlayer().setShuffle(s === 'true' || s === true);
    return null;
  });

  route('PUT', '/me/player/repeat', ({ query, body }) => {
    const s = query.state !== undefined ? query.state : body.state;
    if (!['off', 'context', 'track'].includes(s)) {
      throw new ApiError(400, 'state must be off, context or track');
    }
    needPlayer().setRepeat(s);
    return null;
  });

  route('GET', '/me/player/queue', () => ({
    currently_playing: adapter ? adapter.getState().item : null,
    queue: userQueue().map(trackById).filter(Boolean)
  }));

  route('POST', '/me/player/queue', ({ query, body }) => {
    const uri = query.uri || body.uri;
    if (!uri) throw new ApiError(400, 'URI parameter is required');
    const { id } = parseUri(uri);
    if (!trackById(id)) notFound('Track');
    const q = userQueue();
    const position = query.position || body.position;
    if (position === 'next') {
      q.unshift(String(id));
    } else {
      q.push(String(id));
    }
    store.set(KEYS.queue, q);
    emit('queue', {});
    return null;
  });

  route('PUT', '/me/player/queue', ({ body }) => {
    const { from, to } = body;
    const q = userQueue();
    if (from === undefined || to === undefined || from < 0 || from >= q.length || to < 0 || to >= q.length) {
      throw new ApiError(400, 'Invalid from or to index for queue reordering');
    }
    const [moved] = q.splice(from, 1);
    q.splice(to, 0, moved);
    store.set(KEYS.queue, q);
    emit('queue', {});
    return { success: true, queue: q };
  });

  route('DELETE', '/me/player/queue', ({ query }) => {
    const q = userQueue();
    if (query.index !== undefined) {
      const idx = Number(query.index);
      if (idx >= 0 && idx < q.length) q.splice(idx, 1);
    } else {
      q.length = 0;
    }
    store.set(KEYS.queue, q);
    emit('queue', {});
    return null;
  });

  /* ---------- Unified Request Engine ---------- */
  async function request(method, url, body) {
    if (CONFIG.remote) {
      const res = await fetch(CONFIG.baseUrl + url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new ApiError(res.status, errJson.error?.message || res.statusText);
      }
      return res.status === 204 ? null : res.json();
    }

    if (typeof body === 'string' && body.trim().length > 0) {
      try {
        body = JSON.parse(body);
      } catch (e) {
        throw new ApiError(400, 'Invalid JSON body: ' + e.message);
      }
    }

    if (CONFIG.latencyMs > 0) {
      await new Promise((r) => setTimeout(r, CONFIG.latencyMs));
    }

    const u = new URL(url, 'http://aura.local');
    const query = Object.fromEntries(u.searchParams);
    const path = u.pathname.replace(/^\/v1/, '').replace(/\/$/, '') || '/';

    for (const r of routes) {
      if (r.method !== method) continue;
      const m = path.match(r.re);
      if (!m) continue;
      const params = {};
      r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
      try {
        return await r.handler({ params, query, body: body || {} });
      } catch (e) {
        if (e instanceof ApiError) throw e;
        console.error("AuraAPI Execution Error:", e);
        throw new ApiError(500, e.message || 'Internal error');
      }
    }
    throw new ApiError(404, `No route: ${method} ${path}`);
  }

  return {
    ApiError,
    routes: () => routes.map((r) => `${r.method} ${r.pattern || r.re.source}`),
    get: (u) => request('GET', u),
    post: (u, b) => request('POST', u, b),
    put: (u, b) => request('PUT', u, b),
    delete: (u, b) => request('DELETE', u, b),
    on: (name, fn) => emitter.addEventListener(name, (e) => fn(e.detail)),
    getLikedIds: () => liked().map(Number),
    getCuratedPlaylists: () => catalogPlaylists()
      .filter((p) => ['pl-1', 'pl-2', 'pl-3', 'pl-4', 'pl-5'].includes(p.id))
      .map((p) => plDto({ ...p, name: p.name || p.title, title: p.title || p.name, builtin: true, owner: 'AuraWave' })),
    nextDefaultPlaylistName,
    registerPlayer: (a) => { adapter = a; },
    recordPlay(id) {
      if (typeof window !== 'undefined' && window.AuraAuth && window.AuraAuth.getSetting) {
        if (window.AuraAuth.getSetting('privateSession', false)) {
          return; // Private session is active, do not record history
        }
      }
      const rawCurrent = recent();
      const normalizedCurrent = rawCurrent.map(item => typeof item === 'object' && item.id ? item : { id: Number(item), at: Date.now() });
      const filtered = normalizedCurrent.filter(item => String(item.id) !== String(id));
      const updated = [{ id: Number(id), at: Date.now() }, ...filtered].slice(0, 20);
      store.set(KEYS.recent, updated);
      emit('recent', { id });
    },
    getQueueLength: () => userQueue().length,
    takeFromQueue() {
      const q = userQueue();
      if (!q || !q.length) return null;
      const id = q.shift();
      store.set(KEYS.queue, q);
      emit('queue', {});
      return id ? trackById(id) : null;
    }
  };
})();

// Export globally for browser & module environments
if (typeof window !== "undefined") {
  window.AuraAPI = AuraAPI;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { AuraAPI };
}
