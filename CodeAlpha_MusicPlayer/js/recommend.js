/**
 * ============================================================================
 * AuraRecommend - Pure Client-Side Music Recommendations Engine
 * AuraWave Music Player
 *
 * Implements deterministic taste-based recommendations, Daily Mix generation,
 * "Because you played" associations, and trending tracks. Pure functions, no network.
 * Always excludes unavailable songs.
 * ============================================================================
 */

const AuraRecommend = (() => {
  // Helper to fetch songs from catalog
  const getCatalog = () => {
    let list = [];
    if (typeof songs !== 'undefined' && Array.isArray(songs)) list = songs;
    else if (typeof window !== 'undefined') {
      if (Array.isArray(window.songs)) list = window.songs;
      else if (Array.isArray(window.SAMPLE_SONGS)) list = window.SAMPLE_SONGS;
    }
    // Filter out unavailable tracks
    return list.filter(s => !s.unavailable);
  };

  // Pseudo-random deterministic number generator seeded with string
  const seededRandom = (seedStr) => {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) {
      h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return () => {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  };

  // Get current date string for daily determinism
  const getTodaySeed = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };

  // Get user taste history (liked songs + recent plays)
  const getUserTasteProfile = () => {
    let likedIds = [];
    let recentIds = [];

    try {
      const auth = window.AuraAuth;
      const likedKey = auth && auth.userKey ? auth.userKey('likedSongs') : 'likedSongs';
      const recentKey = auth && auth.userKey ? auth.userKey('recentlyPlayed') : 'recentlyPlayed';

      const rawLiked = localStorage.getItem(likedKey) || localStorage.getItem('likedSongs');
      if (rawLiked) likedIds = JSON.parse(rawLiked);

      const rawRecent = localStorage.getItem(recentKey) || localStorage.getItem('recentlyPlayed');
      if (rawRecent) {
        const parsed = JSON.parse(rawRecent);
        recentIds = parsed.map(item => typeof item === 'object' && item.id ? item.id : item);
      }
    } catch (e) {}

    return {
      likedIds: likedIds.map(Number),
      recentIds: recentIds.map(Number)
    };
  };

  return {
    /**
     * Generate Daily Mix 1..3 grouped by genre, deterministic per day, 8-12 tracks each.
     */
    madeForYou() {
      const catalog = getCatalog();
      if (!catalog.length) return [];

      const { likedIds, recentIds } = getUserTasteProfile();
      const allInteracted = [...likedIds, ...recentIds];

      // Tally genres and artists user interacts with
      const genreScores = {};
      const artistScores = {};

      allInteracted.forEach((id, idx) => {
        const s = catalog.find(x => x.id === id);
        if (!s) return;
        const weight = Math.max(1, 20 - idx); // recency weight
        const g = (s.genre || 'electronic').toLowerCase();
        genreScores[g] = (genreScores[g] || 0) + weight;
        const a = (s.artist || '').toLowerCase();
        artistScores[a] = (artistScores[a] || 0) + weight;
      });

      // Default genre clusters if user is fresh
      const defaultClusters = [
        ['electronic', 'synthwave', 'dance', 'ambient'],
        ['pop', 'chillout', 'indie', 'acoustic'],
        ['hip-hop', 'lo-fi', 'rock', 'r&b']
      ];

      // Sort clusters by user taste
      const scoredClusters = defaultClusters.map(genres => {
        const score = genres.reduce((acc, g) => acc + (genreScores[g] || 0), 0);
        return { genres, score };
      }).sort((a, b) => b.score - a.score);

      const todaySeed = getTodaySeed();
      const rng = seededRandom(todaySeed);

      // Create 3 Daily Mixes
      const dailyMixes = scoredClusters.map((cluster, mixIdx) => {
        const mixNum = mixIdx + 1;
        // Find tracks matching this cluster's genres
        let matching = catalog.filter(s => cluster.genres.includes((s.genre || '').toLowerCase()));
        if (matching.length < 8) {
          // Fall back to general catalog tracks
          const remaining = catalog.filter(s => !matching.some(m => m.id === s.id));
          matching = [...matching, ...remaining];
        }

        // Deterministic shuffle
        const shuffled = [...matching].sort(() => rng() - 0.5).slice(0, 12);

        // Curated mix cover
        const covers = [
          'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80'
        ];

        const topArtists = [...new Set(shuffled.map(s => s.artist))].slice(0, 3).join(', ');

        return {
          id: `mix-${mixNum}`,
          name: `Daily Mix ${mixNum}`,
          title: `Daily Mix ${mixNum}`,
          type: 'mix',
          owner: 'Made for You',
          description: topArtists ? `${topArtists} and more` : 'A personalized blend of your favorite genres and fresh discoveries.',
          cover: covers[mixIdx % covers.length],
          songIds: shuffled.map(s => s.id),
          items: shuffled,
          trackCount: shuffled.length
        };
      });

      return dailyMixes;
    },

    /**
     * "Because you played <song>" recommendations based on genre, mood, and artist similarity.
     */
    becauseYouPlayed(seedSong) {
      if (!seedSong) return null;
      const catalog = getCatalog();
      const seedGenre = (seedSong.genre || '').toLowerCase();
      const seedArtist = (seedSong.artist || '').toLowerCase();

      const candidates = catalog.filter(s => s.id !== seedSong.id);

      const scored = candidates.map(s => {
        let score = 0;
        if ((s.artist || '').toLowerCase() === seedArtist) score += 5;
        if ((s.genre || '').toLowerCase() === seedGenre) score += 3;
        if (s.bpm && seedSong.bpm && Math.abs(s.bpm - seedSong.bpm) < 15) score += 2;
        return { song: s, score };
      }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);

      const top = scored.slice(0, 6).map(x => x.song);
      if (top.length < 3) {
        // Append fallback tracks
        const remaining = candidates.filter(s => !top.some(t => t.id === s.id)).slice(0, 4);
        top.push(...remaining);
      }

      return {
        seedSong,
        title: `Because you played ${seedSong.title}`,
        items: top
      };
    },

    /**
     * Related artists sharing common genres or moods.
     */
    relatedArtists(artistName) {
      if (!artistName) return [];
      const catalog = getCatalog();
      const cleanTarget = String(artistName).trim().toLowerCase();

      // Find genres associated with this artist
      const targetTracks = catalog.filter(s => (s.artist || '').toLowerCase() === cleanTarget);
      const targetGenres = new Set(targetTracks.map(s => (s.genre || '').toLowerCase()).filter(Boolean));

      // Group all other artists with their tracks
      const artistMap = new Map();
      catalog.forEach(s => {
        const aName = s.artist;
        if (!aName || aName.toLowerCase() === cleanTarget) return;
        if (!artistMap.has(aName)) {
          artistMap.set(aName, {
            name: aName,
            id: aName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            cover: s.cover,
            genres: new Set(),
            trackCount: 0
          });
        }
        const entry = artistMap.get(aName);
        if (s.genre) entry.genres.add(s.genre.toLowerCase());
        entry.trackCount++;
      });

      // Score by genre overlap
      const related = Array.from(artistMap.values()).map(art => {
        let overlap = 0;
        art.genres.forEach(g => {
          if (targetGenres.has(g)) overlap += 2;
        });
        return {
          id: art.id,
          name: art.name,
          cover: art.cover,
          genres: Array.from(art.genres),
          score: overlap + (art.trackCount * 0.1)
        };
      }).sort((a, b) => b.score - a.score).slice(0, 6);

      return related;
    },

    /**
     * Trending tracks computed with recency-weighted play counts.
     */
    trending() {
      const catalog = getCatalog();
      const { recentIds, likedIds } = getUserTasteProfile();

      const counts = {};
      recentIds.forEach((id, idx) => {
        counts[id] = (counts[id] || 0) + (20 - idx);
      });
      likedIds.forEach(id => {
        counts[id] = (counts[id] || 0) + 10;
      });

      const sorted = [...catalog].sort((a, b) => {
        const scoreA = (counts[a.id] || 0) + (a.defaultPlayCount || (100 - a.id));
        const scoreB = (counts[b.id] || 0) + (b.defaultPlayCount || (100 - b.id));
        return scoreB - scoreA;
      });

      return sorted.slice(0, 10);
    }
  };
})();

// Global Export
if (typeof window !== 'undefined') {
  window.AuraRecommend = AuraRecommend;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuraRecommend };
}
