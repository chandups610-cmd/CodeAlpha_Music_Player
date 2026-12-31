// ==========================================================================
// UI / UX POLISH: Element selector and alias compatibility
// Supports #progress-slider, #volume-slider, #audio, and legacy identifiers
// ==========================================================================
const _origGetElementById = document.getElementById.bind(document);
document.getElementById = function(id) {
  let el = _origGetElementById(id);
  if (!el) {
    if (id === "progress-bar-wrap" || id === "progress-slider") {
      return _origGetElementById("progress-slider") || _origGetElementById("progress-bar-wrap");
    }
    if (id === "volume-slider-wrap" || id === "volume-slider") {
      return _origGetElementById("volume-slider") || _origGetElementById("volume-slider-wrap");
    }
    if (id === "audio" || id === "audio-player") {
      return _origGetElementById("audio-player") || _origGetElementById("audio");
    }
    if (id === "main-content" || id === "main") {
      return _origGetElementById("main") || _origGetElementById("main-content");
    }
    if (id === "sidebar-toggle-btn" || id === "sidebar-toggle") {
      return _origGetElementById("sidebar-toggle") || _origGetElementById("sidebar-toggle-btn");
    }
    if (id === "app-layout" || id === "app") {
      return _origGetElementById("app") || _origGetElementById("app-layout");
    }
    if (id === "theme-quick-btn" || id === "theme-toggle") {
      return _origGetElementById("theme-toggle") || _origGetElementById("theme-quick-btn");
    }
  }
  return el;
};

/**
 * AuraWave Web Music Player - Core Application Logic
 * Spotify-inspired web music player built with vanilla HTML5, CSS3, & JavaScript.
 * Suitable for GitHub Pages deployment.
 */

// ==========================================================================
// 8. DATA: SAMPLE SONGS, PLAYLISTS, AND ARTISTS
// EDIT HERE: Modify, add, or replace songs, playlists, and artists below.
// ==========================================================================

// Modular dataset imported from songs.js (with inline fallback)
const SAMPLE_SONGS = (typeof window !== "undefined" && (window.songs || window.SAMPLE_SONGS)) ? (window.songs || window.SAMPLE_SONGS) : [
  {
    id: 1,
    title: "Retrograde Sunset",
    artist: "Synthwave Collective",
    album: "Neon Horizon EP",
    discNumber: 1,
    genre: "Synthwave",
    year: "2026",
    src: "assets/music/midnight-city-dreams.wav",
    cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=600&q=80",
    duration: 185, // 3:05
    dominantColor: "#6366f1",
    dateAdded: "2 days ago",
    releaseDate: "2026-11-14",
    defaultPlayCount: 94200,
    lyrics: [
      { time: 0, text: "(Intro — ambient synth chords swell)" },
      { time: 14, text: "Neon reflections shining on wet asphalt" },
      { time: 28, text: "Walking through midnight, nobody's fault" },
      { time: 42, text: "The boulevard is quiet, the city never sleeps" },
      { time: 58, text: "Promises of retro waves that the future keeps" },
      { time: 74, text: "Lost inside midnight city dreams" },
      { time: 90, text: "Nothing is quite as fragile as it seems" },
      { time: 106, text: "(Analog synth solo soaring high)" },
      { time: 124, text: "Electric violet glow upon the horizon sky" },
      { time: 142, text: "We chase the dawn before the darkness says goodbye" },
      { time: 162, text: "Drifting forever in the midnight flow" },
      { time: 176, text: "(Outro fade — distant electronic drums)" }
    ]
  },
  {
    id: 2,
    title: "Drifting Clouds",
    artist: "Aetheria",
    album: "Deep Resonance",
    genre: "Ambient",
    year: "2026",
    src: "assets/music/drifting-clouds.mp3",
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    duration: 142, // 2:22
    dominantColor: "#ec4899",
    dateAdded: "3 days ago",
    releaseDate: "2026-11-12",
    defaultPlayCount: 88100,
    lyrics: "(Gentle acoustic piano and atmospheric strings)\nSunlight falling through glass and morning dew\nEvery breath begins a chapter brand new\nBreathe in stillness, let the worries fade away\nFloating into the peaceful calm of today\nSolaris light warming up the soul\nFinding the pieces that make us whole\n(Warm harmonic resolution and fading piano)"
  },
  {
    id: 3,
    title: "Ocean Breeze Echoes",
    artist: "Mira Sunset",
    album: "Coastal Vibes",
    discNumber: 1,
    genre: "Chill",
    year: "2026",
    src: "assets/music/golden-hour-odyssey.wav",
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    duration: 218, // 3:38
    dominantColor: "#f59e0b",
    dateAdded: "5 days ago",
    releaseDate: "2026-11-09",
    defaultPlayCount: 76300,
    lyrics: [
      { time: 0, text: "(Acoustic guitar and gentle chill beats)" },
      { time: 16, text: "Amber rays touching the ocean waves" },
      { time: 34, text: "A summer memory that everyone saves" },
      { time: 52, text: "Feel the salty breeze across the open sand" },
      { time: 70, text: "Holding the sunset right in the palm of your hand" },
      { time: 92, text: "Golden hour odyssey, carry us along" },
      { time: 114, text: "Where every heartbeat hums a timeless song" },
      { time: 138, text: "Shadows stretching as twilight settles down" },
      { time: 162, text: "Leaving the hustle of the distant town" },
      { time: 188, text: "Forever golden in the evening tide" },
      { time: 206, text: "(Gentle waves and mellow acoustic fade)" }
    ]
  },
  {
    id: 4,
    title: "Rain on Chrome",
    artist: "Kurogane",
    album: "Neo Tokyo Nights",
    genre: "Electronic",
    year: "2026",
    src: "assets/music/cyberpunk-rain.wav",
    cover: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80",
    duration: 195, // 3:15
    dominantColor: "#06b6d4",
    dateAdded: "1 week ago",
    releaseDate: "2026-11-06",
    defaultPlayCount: 82500,
    lyrics: [
      { time: 0, text: "(Sub-bass frequencies and digital raindrop FX)" },
      { time: 15, text: "Chrome towers piercing the heavy smog" },
      { time: 32, text: "Footsteps echoing through digital fog" },
      { time: 48, text: "Holograms flickering in shades of ice cyan" },
      { time: 66, text: "A machine with a heart, stronger than a man" },
      { time: 84, text: "Cyberpunk rain falling from the heights" },
      { time: 104, text: "Washing the grime off the neon lights" },
      { time: 126, text: "(Glitch breakdown and drum patterns)" },
      { time: 148, text: "Signal lost, reconnection in play" },
      { time: 168, text: "We survive until another virtual day" },
      { time: 184, text: "(Glitch echo fade out)" }
    ]
  },
  {
    id: 5,
    title: "Echoes in the Deep",
    artist: "Aetheria",
    album: "Ethereal Echoes",
    genre: "Focus",
    year: "2026",
    src: "assets/music/echoes-in-the-deep.wav",
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80",
    duration: 168, // 2:48
    dominantColor: "#8b5cf6",
    dateAdded: "1 week ago",
    releaseDate: "2026-10-30",
    defaultPlayCount: 61400,
    lyrics: [
      { time: 0, text: "(Deep water reverberation and ambient pad)" },
      { time: 20, text: "Descending beneath the surface calm" },
      { time: 42, text: "Quiet oceans offer a healing balm" },
      { time: 64, text: "Mysteries hidden in the bioluminescent blue" },
      { time: 88, text: "Echoes calling back from me to you" },
      { time: 112, text: "Drifting deep where currents intertwine" },
      { time: 136, text: "Timeless silence in this world of mine" },
      { time: 155, text: "(Resonant sub-bass and tranquil wash)" }
    ]
  },
  {
    id: 6,
    title: "Neon Highway",
    artist: "Synthwave Collective",
    album: "Neon Horizon EP",
    discNumber: 2,
    genre: "Workout",
    year: "2026",
    src: "assets/music/neon-boulevard.wav",
    cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80",
    duration: 190, // 3:10
    dominantColor: "#d946ef",
    dateAdded: "2 weeks ago",
    releaseDate: "2026-10-24",
    defaultPlayCount: 52100,
    lyrics: [
      { time: 0, text: "(80s drum beat and bass groove begins)" },
      { time: 18, text: "Headlights carving paths across the open road" },
      { time: 36, text: "Cruising away from the heavy overload" },
      { time: 56, text: "Synth chords pumping in the midnight car" },
      { time: 76, text: "We drive towards the brightest falling star" },
      { time: 98, text: "Neon boulevard, never look back" },
      { time: 118, text: "Wheels rolling smooth on an endless track" },
      { time: 140, text: "(Synth lead solo with tape saturation)" },
      { time: 164, text: "The night is young and the air is clear" },
      { time: 180, text: "(Fade into the engine hum)" }
    ]
  },
  {
    id: 7,
    title: "Starlight Symphony",
    artist: "Celestial Horizon",
    album: "Orchestral Chill",
    genre: "Classical",
    year: "2026",
    src: "assets/music/starlight-symphony.wav",
    cover: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80",
    duration: 204, // 3:24
    dominantColor: "#3b82f6",
    dateAdded: "2 weeks ago",
    releaseDate: "2026-10-18",
    defaultPlayCount: 44300,
    lyrics: [
      { time: 0, text: "(Celeste bells and soft orchestral backdrop)" },
      { time: 20, text: "Constellations align in the velvet space" },
      { time: 44, text: "Watching infinity with quiet grace" },
      { time: 68, text: "Each note a beacon across the void" },
      { time: 92, text: "A symphony of wonder fully deployed" },
      { time: 118, text: "Starlight dancing on celestial shores" },
      { time: 144, text: "Opening ancient cosmic doors" },
      { time: 172, text: "Harmony rings through the darkest night" },
      { time: 194, text: "(Soft strings decay into silence)" }
    ]
  },
  {
    id: 8,
    title: "Amber Horizon",
    artist: "Mira Sunset",
    album: "Coastal Vibes",
    discNumber: 1,
    genre: "Romance",
    year: "2026",
    src: "assets/music/amber-horizon.mp3",
    cover: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80",
    duration: 175, // 2:55
    dominantColor: "#e11d48",
    dateAdded: "3 weeks ago",
    releaseDate: "2026-10-10",
    defaultPlayCount: 68900,
    lyrics: [
      { time: 0, text: "(Vinyl crackle and mellow rhodes piano)" },
      { time: 16, text: "Sipping coffee as the daylight starts to fold" },
      { time: 34, text: "Watching the crimson and the dusk unfold" },
      { time: 54, text: "Soft lofi chords to ease the weary mind" },
      { time: 74, text: "Leaving the noisy hurried days behind" },
      { time: 96, text: "Velvet dusk wrapped around the room" },
      { time: 118, text: "Dispersing all the shadows and the gloom" },
      { time: 142, text: "Just relax and let the music play" },
      { time: 164, text: "(Vinyl crackle and gentle acoustic outro)" }
    ]
  },
  {
    id: 9,
    title: "Black Market Pulse",
    artist: "Street Beat",
    album: "Concrete Jungle",
    genre: "Hip-Hop",
    year: "2026",
    src: "assets/music/urban-groove.wav",
    cover: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=600&q=80",
    duration: 158, // 2:38
    dominantColor: "#10b981",
    dateAdded: "3 weeks ago",
    releaseDate: "2026-09-28",
    defaultPlayCount: 39100,
    lyrics: [
      { time: 0, text: "(Punchy boom-bap drums and funky bassline)" },
      { time: 14, text: "Concrete avenues and buzzing streetlights" },
      { time: 28, text: "Vibrant city colors on late urban nights" },
      { time: 44, text: "Nod your head to the rhythm and the rhyme" },
      { time: 60, text: "Living in the moment, stopping all of time" },
      { time: 78, text: "Urban groove running through our veins" },
      { time: 96, text: "Break the barriers and shatter the chains" },
      { time: 116, text: "(Scratch breakdown and syncopated beat)" },
      { time: 136, text: "Feel the pulse of the block right under your feet" },
      { time: 150, text: "(Final bass slap and rimshot)" }
    ]
  },
  {
    id: 10,
    title: "Midnight Coffee",
    artist: "Lo-Fi Beats",
    album: "Study & Relax Vol. 1",
    genre: "Jazz",
    year: "2026",
    src: "assets/music/midnight-coffee.mp3",
    cover: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
    duration: 165, // 2:45
    dominantColor: "#14b8a6",
    dateAdded: "1 month ago",
    releaseDate: "2026-09-20",
    defaultPlayCount: 34500,
    lyrics: [
      { time: 0, text: "(Chill jazz chords and soft rain outside)" },
      { time: 18, text: "Study session, pages turning slow" },
      { time: 36, text: "Desk lamp bathing in a golden glow" },
      { time: 55, text: "Thoughts flowing effortless and clear" },
      { time: 75, text: "Finding comfort in the calm right here" },
      { time: 98, text: "Chill horizon stretching far and wide" },
      { time: 120, text: "Peace of mind sitting right by our side" },
      { time: 145, text: "Keep on dreaming till the morning light" },
      { time: 160, text: "(Rain sound and soft tape loop fade)" }
    ]
  },
  {
    id: 11,
    title: "Ghost in the Wires",
    artist: "Velvet Echo",
    album: "Neon Reflections",
    genre: "Rock",
    year: "2026",
    src: "assets/music/lost-in-translation.wav",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80",
    duration: 210, // 3:30
    dominantColor: "#7c3aed",
    dateAdded: "1 month ago",
    releaseDate: "2026-09-12",
    defaultPlayCount: 51200,
    lyrics: [
      { time: 0, text: "(Echoing electric guitar and shimmer reverb)" },
      { time: 18, text: "Words unsaid between the lines we trace" },
      { time: 38, text: "Looking for meaning in a crowded space" },
      { time: 58, text: "Lost in translation, but the feeling stays true" },
      { time: 80, text: "Every unspoken chord belongs to you" },
      { time: 104, text: "Neon reflections shimmer in our eyes" },
      { time: 128, text: "Underneath the sprawling metro skies" },
      { time: 152, text: "(Guitar chorus solo soaring over bass)" },
      { time: 178, text: "No words needed when the music speaks" },
      { time: 200, text: "(Shimmering delay tail)" }
    ]
  },
  {
    id: 12,
    title: "Astral Drift",
    artist: "Cosmic Journey",
    album: "Infinite Space",
    genre: "Sleep",
    year: "2026",
    src: "assets/music/astral-drift.wav",
    cover: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80",
    duration: 225, // 3:45
    dominantColor: "#6d28d9",
    dateAdded: "2 months ago",
    releaseDate: "2026-08-30",
    defaultPlayCount: 42000,
    lyrics: null
  },
  {
    id: 37,
    title: "Rain on Windowpanes",
    artist: "Synthwave Collective",
    album: "Neon Horizon EP",
    discNumber: 1,
    genre: "Synthwave",
    year: "2026",
    src: "assets/music/rain-on-windowpanes.mp3",
    cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=600&q=80",
    duration: 185,
    dominantColor: "#6366f1",
    dateAdded: "2 days ago",
    releaseDate: "2026-11-14",
    defaultPlayCount: 94200,
    lyrics: null
  },
  {
    id: 38,
    title: "2 AM Study Session",
    artist: "Mira Sunset",
    album: "Coastal Vibes",
    discNumber: 1,
    genre: "Chill",
    year: "2026",
    src: "assets/music/2-am-study-session.mp3",
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    duration: 218,
    dominantColor: "#f59e0b",
    dateAdded: "5 days ago",
    releaseDate: "2026-11-09",
    defaultPlayCount: 76300,
    lyrics: null
  },
  {
    id: 39,
    title: "Neon Streetlights",
    artist: "Aetheria",
    album: "Ethereal Echoes",
    genre: "Focus",
    year: "2026",
    src: "assets/music/neon-streethights.mp3",
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80",
    duration: 168,
    dominantColor: "#8b5cf6",
    dateAdded: "1 week ago",
    releaseDate: "2026-10-30",
    defaultPlayCount: 61400,
    lyrics: null
  },
  {
    id: 40,
    title: "Quiet Metro Ride",
    artist: "Mira Sunset",
    album: "Coastal Vibes",
    discNumber: 1,
    genre: "Romance",
    year: "2026",
    src: "assets/music/quiet-metro-ride.mp3",
    cover: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80",
    duration: 175,
    dominantColor: "#e11d48",
    dateAdded: "3 weeks ago",
    releaseDate: "2026-10-10",
    defaultPlayCount: 68900,
    lyrics: null
  },
  {
    id: 41,
    title: "Warm Vinyl Crackle",
    artist: "Lo-Fi Beats",
    album: "Study & Relax Vol. 1",
    genre: "Jazz",
    year: "2026",
    src: "assets/music/warm-vinyl-crackle.mp3",
    cover: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
    duration: 165,
    dominantColor: "#14b8a6",
    dateAdded: "1 month ago",
    releaseDate: "2026-09-20",
    defaultPlayCount: 34500,
    lyrics: null
  }
];

// EDIT HERE: "Made for You" Mixes Data
const MADE_FOR_YOU_MIXES = [
  {
    id: "mix-1",
    title: "Daily Mix 1",
    subtitle: "Synthwave Collective, Kurogane, and more",
    cover: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80",
    dominantColor: "#06b6d4",
    songIds: [1, 4, 6, 11]
  },
  {
    id: "mix-2",
    title: "Daily Mix 2",
    subtitle: "Aetheria, Celestial Horizon, and ambient flow",
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    dominantColor: "#ec4899",
    songIds: [2, 5, 7, 12]
  },
  {
    id: "mix-3",
    title: "Chill Mix",
    subtitle: "Mira Sunset, Lo-Fi Beats, and mellow tunes",
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    dominantColor: "#f59e0b",
    songIds: [3, 8, 10, 2]
  },
  {
    id: "mix-4",
    title: "Discover Mix",
    subtitle: "Fresh tracks picked weekly for you",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80",
    dominantColor: "#7c3aed",
    songIds: [7, 9, 11, 12]
  },
  {
    id: "mix-5",
    title: "Deep Focus Flow",
    subtitle: "Pure instrumental piano & electronic study rhythms",
    cover: "assets/covers/deep-focus-01.svg",
    dominantColor: "#10b981",
    songIds: [13, 14, 15, 17, 18, 22]
  },
  {
    id: "mix-6",
    title: "Night Drive Pulse",
    subtitle: "Neon beats to fuel your late night cruise",
    cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80",
    dominantColor: "#d946ef",
    songIds: [1, 4, 6, 9]
  }
];

// EDIT HERE: 5 SAMPLE PLAYLISTS
const INITIAL_PLAYLISTS = [
  {
    id: "pl-1",
    title: "Today's Top Hits",
    description: "The hottest tracks on the global charts right now.",
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80",
    songIds: [1, 2, 4, 6, 8, 9]
  },
  {
    id: "pl-2",
    title: "Deep Focus & Ambient",
    description: "Atmospheric beats and calm soundscapes to maximize your focus.",
    cover: "assets/covers/deep-focus-02.svg",
    songIds: [13, 25, 14, 26, 17, 29, 22, 36]
  },
  {
    id: "pl-3",
    title: "Synthwave & Cyberpunk",
    description: "Retro-futuristic synthesizers, neon highways, and analog vibes.",
    cover: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80",
    songIds: [1, 4, 6]
  },
  {
    id: "pl-4",
    title: "Sunset Chillout",
    description: "Warm melodies and breezy tunes for watching the golden hour.",
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    songIds: [3, 8, 10, 2]
  },
  {
    id: "pl-5",
    title: "Late Night Lo-Fi",
    description: "Cozy lo-fi study beats for late nights and rainy days.",
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    songIds: [37, 38, 39, 40, 41]
  },
  {
    id: "pl-6",
    title: "Deep Focus",
    description: "12 dedicated tracks crafted for unbroken concentration and deep work.",
    cover: "assets/covers/deep-focus-01.svg",
    songIds: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
  },
  {
    id: "pl-7",
    title: "Ambient",
    description: "12 celestial soundscapes for calm reflection and drifting weightlessly.",
    cover: "assets/covers/ambient-01.svg",
    songIds: [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36]
  }
];

// EDIT HERE: 3 SAMPLE ARTISTS
const ARTISTS = {
  "Synthwave Collective": {
    name: "Synthwave Collective",
    listeners: "2,450,120 monthly listeners",
    bio: "Berlin-based electronic production duo pioneering nostalgic 80s analog synth soundscapes infused with high-energy cyberpunk drums.",
    banner: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80"
  },
  "Aetheria": {
    name: "Aetheria",
    listeners: "1,890,400 monthly listeners",
    bio: "Neo-classical and ambient composer blending delicate grand piano motifs with ethereal strings and spacey reverb environments.",
    banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
  },
  "Mira Sunset": {
    name: "Mira Sunset",
    listeners: "1,220,800 monthly listeners",
    bio: "Coastal indie-pop songwriter delivering sun-drenched acoustic chords, dreamy reverbs, and introspective vocal harmonies.",
    banner: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80"
  },
  "NeuroWave": {
    name: "NeuroWave",
    listeners: "1,640,200 monthly listeners",
    bio: "Minimalist sound designer crafting steady polyrhythmic pulses and warm analog textures tailored for deep flow states.",
    banner: "assets/covers/deep-focus-01.svg"
  },
  "Lumina Focus": {
    name: "Lumina Focus",
    listeners: "1,380,500 monthly listeners",
    bio: "Instrumental producer weaving crystalline Rhodes harmonics and subtle alpha-wave drones for sustained concentration.",
    banner: "assets/covers/deep-focus-02.svg"
  },
  "Cortex Sound": {
    name: "Cortex Sound",
    listeners: "1,110,900 monthly listeners",
    bio: "Precision ambient-electronic duo exploring quiet architectural motifs and calm cognitive clarity.",
    banner: "assets/covers/deep-focus-04.svg"
  },
  "Zenith Labs": {
    name: "Zenith Labs",
    listeners: "980,400 monthly listeners",
    bio: "Deep-work audio collective producing distraction-free instrumental soundscapes for late-night study and engineering.",
    banner: "assets/covers/deep-focus-07.svg"
  },
  "Astral Horizons": {
    name: "Astral Horizons",
    listeners: "1,750,300 monthly listeners",
    bio: "Space-ambient composer sculpting expansive celestial pads, distant starlight chimes, and timeless nebulae.",
    banner: "assets/covers/ambient-01.svg"
  },
  "Etheric Sound": {
    name: "Etheric Sound",
    listeners: "1,490,800 monthly listeners",
    bio: "Atmospheric sound artist blending weightless harmonic swells and serene floating overtones.",
    banner: "assets/covers/ambient-02.svg"
  },
  "Tidal Mist": {
    name: "Tidal Mist",
    listeners: "1,195,600 monthly listeners",
    bio: "Ambient oceanographer of sound pairing horizon-wide reverb washes with quiet midnight stillness.",
    banner: "assets/covers/ambient-05.svg"
  },
  "Celestial Horizon": {
    name: "Celestial Horizon",
    listeners: "1,520,100 monthly listeners",
    bio: "Cosmic neo-ambient project uniting delicate celeste bells and shimmering aurora soundscapes.",
    banner: "assets/covers/ambient-10.svg"
  }
};

const BROWSE_CATEGORIES = [
  { id: "cat-pop", name: "Pop", color: "linear-gradient(135deg, #ec4899, #f43f5e)", image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80", genreTag: "Pop" },
  { id: "cat-chill", name: "Chill", color: "linear-gradient(135deg, #8b5cf6, #c084fc)", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80", genreTag: "Chill" },
  { id: "cat-workout", name: "Workout", color: "linear-gradient(135deg, #f43f5e, #fb7185)", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=400&q=80", genreTag: "Workout" },
  { id: "cat-focus", name: "Deep Focus", color: "linear-gradient(135deg, #064e3b, #0d9488)", image: "assets/covers/deep-focus-01.svg", genreTag: "Deep Focus" },
  { id: "cat-ambient", name: "Ambient", color: "linear-gradient(135deg, #312e81, #7c3aed)", image: "assets/covers/ambient-01.svg", genreTag: "Ambient" },
  { id: "cat-party", name: "Party", color: "linear-gradient(135deg, #f59e0b, #ef4444)", image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=400&q=80", genreTag: "Electronic" },
  { id: "cat-romance", name: "Romance", color: "linear-gradient(135deg, #e11d48, #be123c)", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80", genreTag: "Romance" },
  { id: "cat-hiphop", name: "Hip-Hop", color: "linear-gradient(135deg, #d97706, #b45309)", image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=400&q=80", genreTag: "Hip-Hop" },
  { id: "cat-rock", name: "Rock", color: "linear-gradient(135deg, #ef4444, #f97316)", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80", genreTag: "Rock" },
  { id: "cat-jazz", name: "Jazz", color: "linear-gradient(135deg, #06b6d4, #3b82f6)", image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80", genreTag: "Jazz" },
  { id: "cat-classical", name: "Classical", color: "linear-gradient(135deg, #6366f1, #a855f7)", image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=400&q=80", genreTag: "Classical" },
  { id: "cat-sleep", name: "Sleep", color: "linear-gradient(135deg, #4f46e5, #7c3aed)", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80", genreTag: "Sleep" },
  { id: "cat-travel", name: "Travel", color: "linear-gradient(135deg, #14b8a6, #06b6d4)", image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80", genreTag: "Travel" }
];

// ==========================================================================
// LOCAL STORAGE WRAPPER (Safe try/catch)
// ==========================================================================

const storage = {
  get(key, defaultValue) {
    try {
      // Check direct key first, then fallback to prefixed key
      let data = localStorage.getItem(key);
      if (data === null) {
        data = localStorage.getItem(`aurawave_${key}`);
      }
      return data !== null ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.warn(`LocalStorage read failed for ${key}:`, e);
      return defaultValue;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      localStorage.setItem(`aurawave_${key}`, JSON.stringify(value));
    } catch (e) {
      console.warn(`LocalStorage write failed for ${key}:`, e);
    }
  }
};

// ==========================================================================
// APPLICATION STATE
// ==========================================================================

let state = {
  currentSong: null,
  isPlaying: false,
  queue: storage.get("queue", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  queueIndex: 0,
  likedSongs: new Set(
    (window.AuraAPI && typeof window.AuraAPI.getLikedIds === "function")
      ? window.AuraAPI.getLikedIds()
      : storage.get("likedSongs", storage.get("liked_songs", [1, 2, 4]))
  ),
  customPlaylists: (storage.get("userPlaylists", storage.get("custom_playlists", []))).map(p => ({
    id: p.id,
    name: p.name || p.title || "My Playlist",
    title: p.name || p.title || "My Playlist",
    description: p.description || "",
    songIds: p.songIds || [],
    createdAt: p.createdAt || new Date().toISOString(),
    cover: p.cover || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80"
  })),
  recentlyPlayed: storage.get("recentlyPlayed", storage.get("recently_played", [1, 2, 3])),
  recentPlaylists: storage.get("recent_playlists", ["pl-1", "pl-2", "pl-3", "pl-4", "pl-5"]),
  playCounts: storage.get("play_counts", {}),
  userProfileName: (window.AuraAuth && typeof window.AuraAuth.getUser === "function" && window.AuraAuth.getUser()?.name) || "",
  volume: storage.get("volume", 0.8),
  isMuted: false,
  previousVolume: 0.8,
  shuffle: storage.get("shuffle", false),
  repeatMode: storage.get("repeat", 0), // 0: off, 1: all, 2: one
  autoplay: storage.get("autoplay", true),
  theme: storage.get("theme", "dark"),
  currentView: "home",
  previousViewBeforeLyrics: "home",
  activePlaylist: null,
  navHistory: ["home"],
  historyIndex: 0,
  isBuffering: false,
  fsMode: "cover", // "cover" or "lyrics"
  libraryFilter: storage.get("library_filter", "all"), // 'all', 'playlists', 'liked'
  librarySort: storage.get("librarySort", storage.get("library_sort", "recents")), // 'recents', 'alpha_asc', 'alpha_desc', 'recently_added'
  libraryViewMode: storage.get("library_view_mode", "grid"), // 'grid' or 'list'
  librarySearchQuery: "",
  pinnedIds: storage.get("pinned_library_ids", []),
  playlistSortCol: null,
  playlistSortDir: "asc",
  selectedCoverGradient: "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)",
  customCoverDataUrl: null,
  editingPlaylistId: null,
  searchQuery: "",
  searchFilter: "all",
  recentSearches: storage.get("recent_searches", ["Synthwave", "Chill", "Lo-Fi Beats", "Aetheria"]),
  lastSessionSearchQuery: "",
  savedAlbums: storage.get("saved_albums", ["album-neon-horizon-ep"]),
  activeCollection: null,
  collectionFilterQuery: "",
  collectionSortBy: "custom",
  selectedSongRowId: null
};

// ==========================================================================
// DOM ELEMENT CACHE
// ==========================================================================

const appLayout = document.getElementById("app-layout");
const audio = document.getElementById("audio-player");
// audio.crossOrigin will be set dynamically per source (same-origin only)

const mainContent = document.getElementById("main-content");
const dynamicGradientBg = document.getElementById("dynamic-gradient-bg");
const topBar = document.getElementById("top-bar");

// Sidebar
const sidebar = document.getElementById("sidebar");
const sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");
const sidebarPlaylistsContainer = document.getElementById("sidebar-playlists");
const sidebarLikedCount = document.getElementById("sidebar-liked-count");
const createPlaylistBtn = document.getElementById("create-playlist-btn");

// Top Bar Navigation
const historyBackBtn = document.getElementById("history-back");
const historyForwardBtn = document.getElementById("history-forward");
const topSearchInput = document.getElementById("top-search-input");
const searchClearBtn = document.getElementById("search-clear-btn");
const mobileSearchInput = document.getElementById("mobile-search-input");
const mobileSearchClearBtn = document.getElementById("mobile-search-clear-btn");
const searchFilterChipsBar = document.getElementById("search-filter-chips");
const searchFilterChips = document.querySelectorAll(".search-filter-chips .chip");
const searchRecentSection = document.getElementById("search-recent-section");
const searchRecentList = document.getElementById("search-recent-list");
const btnClearRecentAll = document.getElementById("btn-clear-recent-all");
const searchSkeletonLoader = document.getElementById("search-skeleton-loader");
const searchAriaAnnouncer = document.getElementById("search-aria-announcer");
const searchAllGroups = document.getElementById("search-all-groups");
const searchTopResultCard = document.getElementById("search-top-result-card");
const searchSongsList = document.getElementById("search-songs-list");
const btnShowAllSongs = document.getElementById("btn-show-all-songs");
const searchArtistsSection = document.getElementById("search-artists-section");
const searchArtistsRow = document.getElementById("search-artists-row");
const searchAlbumsSection = document.getElementById("search-albums-section");
const searchAlbumsRow = document.getElementById("search-albums-row");
const searchPlaylistsSection = document.getElementById("search-playlists-section");
const searchPlaylistsRow = document.getElementById("search-playlists-row");
const searchFilteredView = document.getElementById("search-filtered-view");
const searchFilteredHeading = document.getElementById("search-filtered-heading");
const searchFilteredContent = document.getElementById("search-filtered-content");
const noResultsState = document.getElementById("no-results-state");
const noResultsQuery = document.getElementById("no-results-query");
const btnClearNoResults = document.getElementById("btn-clear-no-results");
const ctxGoArtist = document.getElementById("ctx-go-artist");
const ctxGoAlbum = document.getElementById("ctx-go-album");
const themeQuickBtn = document.getElementById("theme-toggle") || document.getElementById("theme-quick-btn");
const themeIcon = document.getElementById("theme-icon");
const profileBtn = document.getElementById("profile-btn");
const profileMenu = document.getElementById("profile-menu");

// Views
const views = {
  home: document.getElementById("view-home"),
  search: document.getElementById("view-search"),
  playlist: document.getElementById("view-playlist"),
  library: document.getElementById("view-library"),
  lyrics: document.getElementById("view-lyrics"),
  artist: document.getElementById("view-artist")
};

// Bottom Player Bar
const playerBar = document.getElementById("player-bar");
const miniProgressLine = document.getElementById("mini-progress-line");
const miniProgressFill = document.getElementById("mini-progress-fill");
const barCoverWrap = document.getElementById("bar-cover-wrap");
const barCover = document.getElementById("bar-cover");
const barTrackInfo = document.getElementById("bar-track-info");
const barTitleWrap = document.getElementById("bar-title-wrap");
const barSongTitle = document.getElementById("bar-song-title");
const barSongArtist = document.getElementById("bar-song-artist");
const barHeartBtn = document.getElementById("bar-heart-btn");
const barPlayPauseBtn = document.getElementById("bar-play-pause-btn");
const barPlayIcon = document.getElementById("bar-play-icon");
const barPauseIcon = document.getElementById("bar-pause-icon");
const barSpinnerIcon = document.getElementById("bar-spinner-icon");
const barPrevBtn = document.getElementById("bar-prev-btn");
const barNextBtn = document.getElementById("bar-next-btn");
const barShuffleBtn = document.getElementById("bar-shuffle-btn");
const barRepeatBtn = document.getElementById("bar-repeat-btn");
const barRepeatBadge = document.getElementById("bar-repeat-badge");
const barCurrentTime = document.getElementById("bar-current-time");
const barTotalDuration = document.getElementById("bar-total-duration");
const progressBarWrap = document.getElementById("progress-slider") || document.getElementById("progress-bar-wrap");
const progressTrack = progressBarWrap ? (progressBarWrap.querySelector("#progress-track") || progressBarWrap) : null;
const progressBuffered = progressBarWrap ? (progressBarWrap.querySelector("#progress-buffered, .slider-buffer") || document.getElementById("progress-buffered")) : null;
const progressFill = progressBarWrap ? (progressBarWrap.querySelector("#progress-fill, .slider-fill") || document.getElementById("progress-fill")) : null;
const progressThumb = progressBarWrap ? (progressBarWrap.querySelector("#progress-thumb, .slider-thumb") || document.getElementById("progress-thumb")) : null;
const progressTooltip = document.getElementById("progress-tooltip");
const barLyricsBtn = document.getElementById("bar-lyrics-btn");
const barFullscreenBtn = document.getElementById("bar-fullscreen-btn");
const barPanelToggleBtn = document.getElementById("bar-panel-toggle-btn");
const barMuteBtn = document.getElementById("bar-mute-btn");
const volSvgHigh = document.getElementById("vol-svg-high");
const volSvgMed = document.getElementById("vol-svg-med");
const volSvgLow = document.getElementById("vol-svg-low");
const volSvgMute = document.getElementById("vol-svg-mute");
const volumeBox = document.getElementById("volume-box");
const volumeSliderWrap = document.getElementById("volume-slider") || document.getElementById("volume-slider-wrap");
const volumeSlider = volumeSliderWrap;
const volumeFill = volumeSliderWrap ? (volumeSliderWrap.querySelector("#volume-fill, .slider-fill") || document.getElementById("volume-fill")) : null;
const volumeThumb = volumeSliderWrap ? (volumeSliderWrap.querySelector("#volume-thumb, .slider-thumb") || document.getElementById("volume-thumb")) : null;
const volumeTooltip = document.getElementById("volume-tooltip");
const bufferSpinner = document.getElementById("buffer-spinner");

// Synchronized Lyrics View
const viewLyrics = document.getElementById("view-lyrics");
const lyricsBackdrop = document.getElementById("lyrics-backdrop");
const lyricsSongTitle = document.getElementById("lyrics-song-title");
const lyricsSongArtist = document.getElementById("lyrics-song-artist");
const lyricsCloseBtn = document.getElementById("lyrics-close-btn");
const lyricsScrollContainer = document.getElementById("lyrics-scroll-container");
const lyricsLinesContainer = document.getElementById("lyrics-lines");
const lyricsEmpty = document.getElementById("lyrics-empty");

// Fullscreen Player Overlay
const fullscreenOverlay = document.getElementById("fullscreen-overlay");
const fsBgBlur = document.getElementById("fs-bg-blur");
const fsPlaylistName = document.getElementById("fs-playlist-name");
const fsModeBtn = document.getElementById("fs-mode-btn");
const fsModeText = document.getElementById("fs-mode-text");
const fsCloseBtn = document.getElementById("fs-close-btn");
const fsCoverMode = document.getElementById("fs-cover-mode");
const fsCoverArtWrap = document.getElementById("fs-cover-art-wrap");
const fsCoverArt = document.getElementById("fs-cover-art");
const fsSongTitle = document.getElementById("fs-song-title");
const fsSongArtist = document.getElementById("fs-song-artist");
const fsHeartBtn = document.getElementById("fs-heart-btn");
const fsLyricsMode = document.getElementById("fs-lyrics-mode");
const fsLyricsLines = document.getElementById("fs-lyrics-lines");
const fsCurrentTime = document.getElementById("fs-current-time");
const fsTotalDuration = document.getElementById("fs-total-duration");
const fsProgressWrap = document.getElementById("fs-progress-wrap");
const fsProgressBuffered = document.getElementById("fs-progress-buffered");
const fsProgressFill = document.getElementById("fs-progress-fill");
const fsProgressThumb = document.getElementById("fs-progress-thumb");
const fsProgressTooltip = document.getElementById("fs-progress-tooltip");
const fsShuffleBtn = document.getElementById("fs-shuffle-btn");
const fsPrevBtn = document.getElementById("fs-prev-btn");
const fsPlayPauseBtn = document.getElementById("fs-play-pause-btn");
const fsPlayIcon = document.getElementById("fs-play-icon");
const fsPauseIcon = document.getElementById("fs-pause-icon");
const fsSpinnerIcon = document.getElementById("fs-spinner-icon");
const fsNextBtn = document.getElementById("fs-next-btn");
const fsRepeatBtn = document.getElementById("fs-repeat-btn");
const fsRepeatBadge = document.getElementById("fs-repeat-badge");
const fsMuteBtn = document.getElementById("fs-mute-btn");
const fsVolSvgHigh = document.getElementById("fs-vol-svg-high");
const fsVolSvgMute = document.getElementById("fs-vol-svg-mute");
const fsVolumeSliderWrap = document.getElementById("fs-volume-slider-wrap");
const fsVolumeSlider = document.getElementById("fs-volume-slider");
const fsVolumeFill = document.getElementById("fs-volume-fill");
const fsVolumeThumb = document.getElementById("fs-volume-thumb");

// Right Panel
const rightPanel = document.getElementById("right-panel");
const rightPanelCloseBtn = document.getElementById("right-panel-close-btn");
const rpCover = document.getElementById("rp-cover");
const rpSongTitle = document.getElementById("rp-song-title");
const rpSongArtist = document.getElementById("rp-song-artist");
const rpHeartBtn = document.getElementById("rp-heart-btn");
const rpHeartIcon = document.getElementById("rp-heart-icon");
const rpArtistBanner = document.getElementById("rp-artist-banner");
const rpArtistName = document.getElementById("rp-artist-name");
const rpArtistListeners = document.getElementById("rp-artist-listeners");
const rpArtistBio = document.getElementById("rp-artist-bio");
const queueList = document.getElementById("queue-list");
const queueClearBtn = document.getElementById("queue-clear-btn");

// Modals & Context Menus
const createPlaylistModal = document.getElementById("create-playlist-modal");
const createPlaylistForm = document.getElementById("create-playlist-form");
const newPlaylistNameInput = document.getElementById("new-playlist-name");
const newPlaylistDescInput = document.getElementById("new-playlist-desc");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalCancelBtn = document.getElementById("modal-cancel-btn");
const contextMenu = document.getElementById("context-menu");
const toastContainer = document.getElementById("toast-container");

// Library View Elements
const libCreatePlaylistBtn = document.getElementById("lib-create-playlist-btn");
const mobileFabCreatePlaylist = document.getElementById("mobile-fab-create-playlist");
const libraryFilterChips = document.querySelectorAll(".library-filter-chips .chip");
const libSearchInput = document.getElementById("lib-search-input");
const libSearchClear = document.getElementById("lib-search-clear");
const librarySortSelect = document.getElementById("library-sort-select");
const viewToggleGrid = document.getElementById("view-toggle-grid");
const viewToggleList = document.getElementById("view-toggle-list");
const libraryContentContainer = document.getElementById("library-content-container");
const libraryEmptyState = document.getElementById("library-empty-state");
const libraryTotalCount = document.getElementById("library-total-count");
const emptyActionBtn = document.getElementById("empty-action-btn");
const emptyTitle = document.getElementById("empty-title");
const emptyDesc = document.getElementById("empty-desc");

// Playlist Hero & Actions Elements
const playlistHeroCoverWrap = document.getElementById("playlist-hero-cover-wrap");
const playlistHeroCoverOverlay = document.getElementById("playlist-hero-cover-overlay");
const heroEditTitleBtn = document.getElementById("hero-edit-title-btn");
const playlistHeroTitle = document.getElementById("playlist-hero-title");
const heroMoreBtn = document.getElementById("hero-more-btn");
const playlistDropdownMenu = document.getElementById("playlist-dropdown-menu");
const plMenuPlay = document.getElementById("pl-menu-play");
const plMenuAddQueue = document.getElementById("pl-menu-add-queue");
const plMenuPin = document.getElementById("pl-menu-pin");
const plMenuPinText = document.getElementById("pl-menu-pin-text");
const plMenuCustomDivider = document.getElementById("pl-menu-custom-divider");
const plMenuEdit = document.getElementById("pl-menu-edit");
const plMenuDelete = document.getElementById("pl-menu-delete");
const findSongsSearchInput = document.getElementById("find-songs-search-input");
const findSongsResults = document.getElementById("find-songs-results");

// Create / Edit Playlist Modal Elements
const modalPlaylistTitle = document.getElementById("modal-playlist-title");
const editPlaylistId = document.getElementById("edit-playlist-id");
const playlistNameCharCount = document.getElementById("playlist-name-char-count");
const playlistDescCharCount = document.getElementById("playlist-desc-char-count");
const playlistFormError = document.getElementById("playlist-form-error");
const coverPreviewBox = document.getElementById("cover-preview-box");
const coverPreviewImg = document.getElementById("cover-preview-img");
const gradientPreview = document.getElementById("gradient-preview");
const gradientSwatches = document.getElementById("gradient-swatches");
const playlistCoverUpload = document.getElementById("playlist-cover-upload");
const modalCreateBtn = document.getElementById("modal-create-btn");

// Delete Playlist Dialog
const deletePlaylistDialog = document.getElementById("delete-playlist-dialog");
const deleteDialogTargetName = document.getElementById("delete-dialog-target-name");
const deleteCancelBtn = document.getElementById("delete-cancel-btn");
const deleteConfirmBtn = document.getElementById("delete-confirm-btn");

// Library Item Context Menu
const libraryItemMenu = document.getElementById("library-item-menu");
const libCtxPlay = document.getElementById("lib-ctx-play");
const libCtxQueue = document.getElementById("lib-ctx-queue");
const libCtxPin = document.getElementById("lib-ctx-pin");
const libCtxPinText = document.getElementById("lib-ctx-pin-text");
const libCtxCustomDivider = document.getElementById("lib-ctx-custom-divider");
const libCtxEdit = document.getElementById("lib-ctx-edit");
const libCtxDelete = document.getElementById("lib-ctx-delete");

// Song Context Menu Reorder Items
const ctxReorderDivider = document.getElementById("ctx-reorder-divider");
const ctxMoveUp = document.getElementById("ctx-move-up");
const ctxMoveDown = document.getElementById("ctx-move-down");

// ==========================================================================
// UTILITY FUNCTIONS
// ==========================================================================

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeUrl(url, fallback = "") {
  if (typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (/^(https?:\/\/|\/|\.\/|\.\.\/|assets\/|data:image\/|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function openModal(modalId) {
  let modal = typeof modalId === "string" ? document.getElementById(modalId) : modalId;
  if (!modal && typeof modalId === "string") {
    const aliasMap = {
      "modal-create-playlist": "create-playlist-modal",
      "modal-rename-playlist": "create-playlist-modal",
      "modal-confirm": "delete-playlist-dialog"
    };
    if (aliasMap[modalId]) modal = document.getElementById(aliasMap[modalId]);
  }
  if (!modal) return;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  const focusable = modal.querySelector("input:not([type=hidden]), textarea, button:not([disabled])");
  if (focusable) focusable.focus();
}

function closeModal(modalId) {
  let modal = typeof modalId === "string" ? document.getElementById(modalId) : modalId;
  if (!modal && typeof modalId === "string") {
    const aliasMap = {
      "modal-create-playlist": "create-playlist-modal",
      "modal-rename-playlist": "create-playlist-modal",
      "modal-confirm": "delete-playlist-dialog"
    };
    if (aliasMap[modalId]) modal = document.getElementById(aliasMap[modalId]);
  }
  if (!modal) return;
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

function formatTime(seconds) {
  if (window.Playback && typeof window.Playback.formatTime === "function") {
    return window.Playback.formatTime(seconds);
  }
  if (seconds === null || seconds === undefined || seconds === "") return "--:--";
  const num = Number(seconds);
  if (!Number.isFinite(num) || num < 0) return "--:--";
  const total = Math.floor(num);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function getTrackDurationSeconds(songOrId) {
  if (window.Playback && typeof window.Playback.getDurationSeconds === "function") {
    return window.Playback.getDurationSeconds(songOrId);
  }
  if (songOrId && typeof songOrId === "object") {
    const d = typeof songOrId.durationSeconds === "number" ? songOrId.durationSeconds : Number(songOrId.duration);
    return Number.isFinite(d) && d > 0 ? d : null;
  }
  return null;
}

/* ---------- Availability tracking ---------- */
const unavailableIds = new Set(
  (typeof songs !== "undefined" ? songs : SAMPLE_SONGS)
    .filter(s => s.unavailable)
    .map(s => s.id)
);
let consecutiveFailures = 0;
const MAX_CONSECUTIVE_FAILURES = 3;

function isPlayable(song) {
  if (!song) return false;
  const id = (typeof song === "object" ? song.id : Number(song));
  return !unavailableIds.has(id);
}

// Find the next playable song in the current queue (wraps around), or null if none
function findNextPlayableIndex(fromIndex, direction = 1) {
  const q = state.queue;
  const n = q.length;
  if (!n) return null;
  for (let step = 1; step <= n; step++) {
    const i = (fromIndex + direction * step + n * step) % n;
    const s = getSongById(q[i]);
    if (s && isPlayable(s)) return i;
  }
  return null;
}

/* ---------- Toasts: dedupe + cap + auto-dismiss ---------- */
const MAX_TOASTS = 3;
const recentToasts = new Map();                 // message -> timestamp
function showToast(message, options = {}) {
  let type = 'info';
  let duration = 3000;
  let key = message;
  let actionText = null;
  let actionCallback = null;

  if (typeof options === 'string') {
    actionText = options;
    if (typeof arguments[2] === 'function') actionCallback = arguments[2];
    if (typeof arguments[3] === 'number') duration = arguments[3];
  } else if (options && typeof options === 'object') {
    if (options.type) type = options.type;
    if (options.duration) duration = options.duration;
    if (options.key) key = options.key;
    if (options.actionText) actionText = options.actionText;
    if (options.actionCallback) actionCallback = options.actionCallback;
  }

  const now = Date.now();
  if (recentToasts.has(key) && now - recentToasts.get(key) < 4000) return;   // same message within 4s: ignore
  recentToasts.set(key, now);

  let container = document.querySelector('#toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  while (container.children.length >= MAX_TOASTS) container.firstChild.remove();

  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.textContent = message;                     // textContent, never innerHTML

  if (actionText && typeof actionCallback === "function") {
    const actionBtn = document.createElement("button");
    actionBtn.type = "button";
    actionBtn.className = "toast-undo-btn";
    actionBtn.textContent = actionText;
    actionBtn.addEventListener("click", () => {
      try {
        actionCallback();
      } catch (err) {
        console.error("Toast action callback error:", err);
      }
      el.remove();
    });
    el.appendChild(actionBtn);
  }

  container.appendChild(el);
  setTimeout(() => el.remove(), duration);

  return {
    dismiss: () => el.remove()
  };
}

function markSongUnavailableInUI(songId) {
  document.querySelectorAll(`[data-song-id="${songId}"]`).forEach(el => {
    el.classList.add('is-unavailable');
    el.setAttribute('aria-disabled', 'true');
    el.title = 'This song is unavailable';
  });
}

async function checkSongAvailability() {
  const allSongs = typeof songs !== "undefined" ? songs : SAMPLE_SONGS;
  const results = await Promise.all(allSongs.map(async (s) => {
    if (s.unavailable) return s.id;
    if (s.src.startsWith("http://") || s.src.startsWith("https://")) {
      return null;
    }
    try {
      const res = await fetch(s.src, { method: 'HEAD' });
      return res.ok ? null : s.id;
    } catch (e) { return s.id; }
  }));
  results.filter(Boolean).forEach(id => unavailableIds.add(id));
  unavailableIds.forEach(markSongUnavailableInUI);
  if (unavailableIds.size) {
    console.warn('Unavailable songs:', allSongs.filter(s => unavailableIds.has(s.id)).map(s => `${s.title} (${s.src})`));
  }
}

function getSongById(id) {
  return SAMPLE_SONGS.find(s => s.id === Number(id));
}

function getAllPlaylists() {
  const customSorted = [...state.customPlaylists].sort((a, b) => {
    const ta = Number(a.createdAt || 0) || Date.parse(a.createdAt || 0) || 0;
    const tb = Number(b.createdAt || 0) || Date.parse(b.createdAt || 0) || 0;
    return tb - ta;
  });
  return [...customSorted, ...INITIAL_PLAYLISTS];
}

function getNextDefaultPlaylistName() {
  if (window.AuraAPI && typeof window.AuraAPI.nextDefaultPlaylistName === "function") {
    return window.AuraAPI.nextDefaultPlaylistName();
  }
  const existing = new Set(getAllPlaylists().map(p => String(p.name || p.title || "").trim().toLowerCase()));
  let n = 1;
  while (existing.has(`my playlist #${n}`)) n += 1;
  return `My Playlist #${n}`;
}

// Dynamically group songs by Album
function getDerivedAlbums() {
  const albumsMap = new Map();
  SAMPLE_SONGS.forEach(song => {
    if (!song.album) return;
    if (!albumsMap.has(song.album)) {
      const year = song.releaseDate ? song.releaseDate.split("-")[0] : "2026";
      albumsMap.set(song.album, {
        id: `album-${song.album.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        title: song.album,
        artist: song.artist,
        type: "Album",
        cover: song.cover,
        year: year,
        songIds: [song.id]
      });
    } else {
      const album = albumsMap.get(song.album);
      if (!album.songIds.includes(song.id)) album.songIds.push(song.id);
      if (album.artist !== song.artist && !album.artist.includes("Various")) {
        album.artist = "Various Artists";
      }
    }
  });
  return Array.from(albumsMap.values());
}

// Dynamically group songs by Artist
function getDerivedArtists() {
  const artistsMap = new Map();
  SAMPLE_SONGS.forEach(song => {
    if (!song.artist) return;
    if (!artistsMap.has(song.artist)) {
      const meta = ARTISTS[song.artist] || {};
      artistsMap.set(song.artist, {
        id: `artist-${song.artist.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        title: song.artist,
        name: song.artist,
        type: "Artist",
        cover: meta.banner || song.cover,
        listeners: meta.listeners || "Popular Artist",
        bio: meta.bio || "",
        songIds: [song.id]
      });
    } else {
      const artist = artistsMap.get(song.artist);
      if (!artist.songIds.includes(song.id)) artist.songIds.push(song.id);
    }
  });
  return Array.from(artistsMap.values());
}

// Liked Songs Collection Object
function getLikedSongsCollection() {
  return {
    id: "pl-liked",
    title: "Liked Songs",
    type: "Playlist",
    isLikedSpecial: true,
    description: "All the favorite tracks you have liked and saved.",
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    gradientCover: "linear-gradient(135deg, #8b5cf6, #ec4899)",
    songIds: Array.from(state.likedSongs)
  };
}

// Get All Library Items (Liked Songs, Playlists, Albums, Artists)
function getAllLibraryItems() {
  const liked = getLikedSongsCollection();
  const playlists = getAllPlaylists().map(p => ({ ...p, type: "Playlist" }));
  const albums = getDerivedAlbums();
  const artists = getDerivedArtists();
  return [liked, ...playlists, ...albums, ...artists];
}

// Filter Library Items by Filter Chip and Search Query
function filterLibrary(items, filterType, query) {
  let filtered = [...items];
  
  if (filterType === "playlists") {
    filtered = filtered.filter(i => i.type === "Playlist" && i.id !== "pl-liked");
  } else if (filterType === "liked" || filterType === "liked_songs") {
    filtered = filtered.filter(i => i.id === "pl-liked");
  } else if (filterType === "artists") {
    filtered = filtered.filter(i => i.type === "Artist");
  } else if (filterType === "albums") {
    filtered = filtered.filter(i => i.type === "Album");
  }

  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    filtered = filtered.filter(item => {
      const matchTitle = (item.title || item.name || "").toLowerCase().includes(q);
      const matchArtist = (item.artist || "").toLowerCase().includes(q);
      const matchSongs = item.songIds && item.songIds.some(sId => {
        const s = getSongById(sId);
        return s && (s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q) || (s.album && s.album.toLowerCase().includes(q)));
      });
      return matchTitle || matchArtist || matchSongs;
    });
  }

  return filtered;
}

// Sort Library Items (Supports Recents, Alphabetical (A-Z), Alphabetical (Z-A), Recently Added)
function sortLibrary(typeOrItems, maybeType) {
  let items, sortKey;
  if (Array.isArray(typeOrItems)) {
    items = typeOrItems;
    sortKey = maybeType || state.librarySort || "recents";
  } else {
    sortKey = typeOrItems || state.librarySort || "recents";
    items = filterLibrary(getAllLibraryItems(), state.libraryFilter, state.librarySearchQuery);
  }

  state.librarySort = sortKey;
  storage.set("librarySort", sortKey);
  storage.set("library_sort", sortKey);

  const liked = items.find(i => i.id === "pl-liked");
  const nonLiked = items.filter(i => i.id !== "pl-liked");

  const pinned = nonLiked.filter(i => state.pinnedIds.includes(i.id));
  const unpinned = nonLiked.filter(i => !state.pinnedIds.includes(i.id));

  const compare = (a, b) => {
    if (sortKey === "alpha_asc") {
      return (a.title || a.name || "").localeCompare(b.title || b.name || "");
    } else if (sortKey === "alpha_desc") {
      return (b.title || b.name || "").localeCompare(a.title || a.name || "");
    } else if (sortKey === "recents" || sortKey === "recently_played") {
      const idxA = state.recentPlaylists.indexOf(a.id);
      const idxB = state.recentPlaylists.indexOf(b.id);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return 0;
    } else if (sortKey === "recently_added") {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    }
    return 0;
  };

  pinned.sort(compare);
  unpinned.sort(compare);

  const result = [];
  if (liked) result.push(liked);
  result.push(...pinned, ...unpinned);
  return result;
}

// Helper to generate a 300x300 image data URL from a CSS linear gradient
function generateGradientCoverDataUrl(gradientCss) {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80";

    const matches = gradientCss.match(/#[a-fA-F0-9]{3,6}/g);
    const color1 = matches && matches[0] ? matches[0] : "#8b5cf6";
    const color2 = matches && matches[1] ? matches[1] : "#ec4899";

    const grad = ctx.createLinearGradient(0, 0, 300, 300);
    grad.addColorStop(0, color1);
    grad.addColorStop(1, color2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 300, 300);

    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.font = "bold 110px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♫", 150, 150);

    return canvas.toDataURL("image/png");
  } catch (e) {
    return "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80";
  }
}

// Toggle Pin Status for any Library Item
function togglePinItem(id) {
  if (id === "pl-liked") return; // Liked songs is permanently pinned
  if (state.pinnedIds.includes(id)) {
    state.pinnedIds = state.pinnedIds.filter(x => x !== id);
    showToast("Unpinned from Your Library");
  } else {
    state.pinnedIds.push(id);
    showToast("Pinned to Your Library");
  }
  storage.set("pinned_library_ids", state.pinnedIds);
  renderLibraryView();
  renderSidebarPlaylists();
}

// ==========================================================================
// THEME & PERSISTENCE
// ==========================================================================

function applyTheme(theme) {
  const prefTheme = theme || 'dark';
  state.theme = prefTheme;

  let effectiveTheme = prefTheme;
  if (prefTheme === 'system') {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    effectiveTheme = prefersDark ? 'dark' : 'light';
  }

  document.documentElement.dataset.theme = effectiveTheme;
  document.documentElement.setAttribute("data-theme", effectiveTheme);
  document.documentElement.setAttribute("data-theme-preference", prefTheme);

  if (typeof storage !== "undefined") storage.set("theme", prefTheme);
  if (typeof prefs !== "undefined") prefs.set("theme", prefTheme);
  try { localStorage.setItem("theme", prefTheme); } catch (_) {}
  if (window.AuraAuth && typeof window.AuraAuth.setSetting === "function") {
    try { window.AuraAuth.setSetting("theme", prefTheme); } catch (_) {}
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", effectiveTheme === "light" ? "#f4f4f8" : "#121212");
  if (themeIcon) {
    themeIcon.className = effectiveTheme === "light" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }
  if (themeQuickBtn) {
    themeQuickBtn.setAttribute("aria-label", effectiveTheme === "light" ? "Switch to dark theme" : "Switch to light theme");
    themeQuickBtn.setAttribute("title", effectiveTheme === "light" ? "Switch to dark theme" : "Switch to light theme");
  }

  const themeSelect = document.getElementById("select-theme");
  if (themeSelect && themeSelect.value !== prefTheme) {
    themeSelect.value = prefTheme;
  }
}
window.applyTheme = applyTheme;

if (window.matchMedia) {
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      const currentPref = (window.AuraAuth && window.AuraAuth.getSetting('theme')) ||
                          (typeof storage !== "undefined" ? storage.get("theme") : null) ||
                          localStorage.getItem("theme") ||
                          state.theme;
      if (currentPref === 'system') {
        applyTheme('system');
      }
    });
  } catch (_) {}
}

if (themeQuickBtn) {
  themeQuickBtn.addEventListener("click", () => {
    const currentEffective = document.documentElement.getAttribute("data-theme") || state.theme;
    const nextTheme = currentEffective === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    if (typeof showToast === "function") showToast(`Switched to ${nextTheme === "light" ? "Light" : "Dark"} theme`);
  });
}

const menuThemeToggle = document.getElementById("menu-theme-toggle");
if (menuThemeToggle) {
  menuThemeToggle.addEventListener("click", () => {
    const currentEffective = document.documentElement.getAttribute("data-theme") || state.theme;
    const nextTheme = currentEffective === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    if (typeof showToast === "function") showToast(`Switched to ${nextTheme === "light" ? "Light" : "Dark"} theme`);
    if (typeof closeProfileMenu === "function") closeProfileMenu();
  });
}

// ==========================================================================
// IN-APP NAVIGATION HISTORY & VIEW SWITCHING
// ==========================================================================

function navigateTo(viewName, data = null, pushHistory = true) {
  if (window.AuraRouter) {
    let targetHash = '#home';
    if (viewName === 'home') targetHash = '#home';
    else if (viewName === 'search') {
      const q = typeof data === 'object' && data ? (data.query || data.q || '') : (data || '');
      targetHash = q ? `#search/${encodeURIComponent(q)}` : '#search';
    } else if (viewName === 'library') targetHash = '#library';
    else if (viewName === 'liked') targetHash = '#liked';
    else if (viewName === 'queue') targetHash = '#queue';
    else if (viewName === 'recent') targetHash = '#recent';
    else if (viewName === 'lyrics') targetHash = '#lyrics';
    else if (viewName === 'profile') targetHash = '#profile';
    else if (viewName === 'settings') targetHash = '#settings';
    else if (viewName === 'playlist') {
      const id = typeof data === 'object' && data ? (data.id || data.slug) : data;
      if (id === 'pl-liked' || id === 'liked') targetHash = '#liked';
      else targetHash = id ? `#playlist/${id}` : '#library';
    } else if (viewName === 'album') {
      const id = typeof data === 'object' && data ? (data.id || data.slug || data.title) : data;
      targetHash = id ? `#album/${id}` : '#home';
    } else if (viewName === 'artist') {
      const id = typeof data === 'object' && data ? (data.id || data.name) : data;
      targetHash = id ? `#artist/${id}` : '#home';
    } else if (viewName === 'category') {
      const id = typeof data === 'object' && data ? (data.id || data.name) : data;
      targetHash = id ? `#category/${id}` : '#search';
    }

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      window.AuraRouter.resolveRoute();
    }
    return;
  }
  if (pushHistory) {
    state.navHistory = state.navHistory.slice(0, state.historyIndex + 1);
    state.navHistory.push({ view: viewName, data });
    state.historyIndex = state.navHistory.length - 1;
  }

  updateHistoryButtons();
  state.currentView = viewName;

  // Switch view visibility
  Object.keys(views).forEach(key => {
    if (views[key]) {
      views[key].style.display = (key === viewName) ? "flex" : "none";
    }
  });

  // Highlight active sidebar navigation link and nav items
  const isLikedView = (viewName === "playlist" && data && (data.id === "pl-liked" || data === "pl-liked"));
  document.querySelectorAll(".nav-item, .nav-link").forEach(btn => {
    const v = btn.getAttribute("data-view");
    const active = (btn.id === "nav-liked" && isLikedView) || (v === viewName && !isLikedView);
    btn.classList.toggle("active", Boolean(active));
  });

  if (barLyricsBtn) {
    barLyricsBtn.classList.toggle("active", viewName === "lyrics");
    barLyricsBtn.setAttribute("aria-pressed", viewName === "lyrics" ? "true" : "false");
  }

  // Update window.location.hash without triggering hashchange reload
  try {
    let expectedHash = "#" + viewName;
    if (!viewName || viewName === "undefined") expectedHash = "#home";
    if (isLikedView) {
      expectedHash = "#liked";
    } else if (viewName === "playlist" && data) {
      const plId = (typeof data === "object" ? data.id : data);
      expectedHash = (plId && plId !== "undefined") ? "#playlist-" + plId : "#playlist";
    } else if (viewName === "album" && data) {
      const albId = (typeof data === "object" ? data.id : data);
      expectedHash = (albId && albId !== "undefined") ? "#album-" + albId : "#home";
    } else if (viewName === "artist" && data) {
      const artId = (typeof data === "object" ? data.id : data);
      expectedHash = (artId && artId !== "undefined") ? "#artist-" + artId : "#artist";
    }
    if (!expectedHash || expectedHash === "#undefined") expectedHash = "#home";
    if (window.location.hash !== expectedHash) {
      history.replaceState(null, "", expectedHash);
    }
  } catch (e) {}

  // Render view-specific content
  if (viewName === "home") {
    renderHomeView();
  } else if (viewName === "search") {
    renderSearchView();
  } else if (viewName === "playlist") {
    if (data && (data.type === "Album" || data.type === "album")) {
      renderCollectionPage("album", data.id || data, pushHistory);
    } else {
      renderCollectionPage("playlist", data ? (data.id || data) : "pl-1", pushHistory);
    }
  } else if (viewName === "album") {
    renderCollectionPage("album", data ? (data.id || data) : "album-neon-horizon-ep", pushHistory);
  } else if (viewName === "artist") {
    renderArtistView(data ? (data.id || data) : "the-midnight");
  } else if (viewName === "library") {
    renderLibraryView();
  } else if (viewName === "lyrics") {
    renderLyricsView(state.currentSong);
  }

  // Scroll to top of view
  if (mainContent) mainContent.scrollTop = 0;
}

function updateHistoryButtons() {
  if (historyBackBtn) historyBackBtn.disabled = (state.historyIndex <= 0);
  if (historyForwardBtn) historyForwardBtn.disabled = (state.historyIndex >= state.navHistory.length - 1);
}

if (historyBackBtn) {
  historyBackBtn.addEventListener("click", () => {
    if (window.AuraRouter) return;
    if (state.historyIndex > 0) {
      state.historyIndex--;
      const item = state.navHistory[state.historyIndex];
      navigateTo(item.view, item.data, false);
    }
  });
}

if (historyForwardBtn) {
  historyForwardBtn.addEventListener("click", () => {
    if (window.AuraRouter) return;
    if (state.historyIndex < state.navHistory.length - 1) {
      state.historyIndex++;
      const item = state.navHistory[state.historyIndex];
      navigateTo(item.view, item.data, false);
    }
  });
}

// Home button in top bar next to back/forward
const historyHomeBtn = document.getElementById("history-home");
if (historyHomeBtn) {
  historyHomeBtn.addEventListener("click", () => navigateTo("home"));
}

// Clickable Brand Logo Area (goes Home)
const brandLink = document.getElementById("sidebar-brand-link");
if (brandLink) {
  brandLink.addEventListener("click", (e) => {
    e.preventDefault();
    navigateTo("home");
  });
}

// Sidebar Nav Links
const navHomeBtn = document.getElementById("nav-home");
if (navHomeBtn) navHomeBtn.addEventListener("click", () => navigateTo("home"));

const navSearchBtn = document.getElementById("nav-search");
if (navSearchBtn) {
  navSearchBtn.addEventListener("click", () => {
    navigateTo("search");
    if (window.innerWidth <= 768 && mobileSearchInput) {
      mobileSearchInput.focus();
    } else if (topSearchInput) {
      topSearchInput.focus();
    }
  });
}

const navLibraryBtn = document.getElementById("nav-library");
if (navLibraryBtn) navLibraryBtn.addEventListener("click", () => navigateTo("library"));

// Liked Songs navigation in sidebar
const navLikedBtn = document.getElementById("nav-liked");
if (navLikedBtn) {
  navLikedBtn.addEventListener("click", (e) => {
    if (window.AuraRouter) {
      e.preventDefault();
      navigateTo("liked");
      return;
    }
    renderCollectionPage("playlist", "pl-liked", true);
  });
}

// Recently Played navigation in sidebar
const navRecentBtn = document.getElementById("nav-recent");
if (navRecentBtn) {
  navRecentBtn.addEventListener("click", () => {
    navigateTo("home");
    setTimeout(() => {
      const recentSection = document.getElementById("shelf-recently-played-section");
      if (recentSection) recentSection.scrollIntoView({ behavior: "smooth" });
    }, 80);
  });
}

// Quick Access Mood Cards (Chill, Workout, Focus, Party)
function initMoodCards() {
  document.querySelectorAll("#row-home-moods .mood-card").forEach(card => {
    card.addEventListener("click", () => {
      const mood = card.getAttribute("data-mood");
      if (mood) {
        if (topSearchInput) topSearchInput.value = mood;
        if (mobileSearchInput) mobileSearchInput.value = mood;
        navigateTo("search");
      }
    });
  });
}
initMoodCards();

// Keyboard Shortcuts: "/" and Ctrl+K (Search), plus G then H (Home), G then S (Search), G then L (Library)
let lastGTime = 0;
let awaitingGCombo = false;

document.addEventListener("keydown", (e) => {
  const isInputActive = e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable;
  if (isInputActive) return;

  const now = Date.now();

  // Two-key chord: 'G' followed by 'H' / 'S' / 'L' within 1.2s
  if (awaitingGCombo && (now - lastGTime < 1200)) {
    const key = e.key.toLowerCase();
    if (key === "h") {
      e.preventDefault();
      navigateTo("home");
      awaitingGCombo = false;
      return;
    } else if (key === "s") {
      e.preventDefault();
      navigateTo("search");
      setTimeout(() => {
        if (topSearchInput) { topSearchInput.focus(); topSearchInput.select(); }
      }, 50);
      awaitingGCombo = false;
      return;
    } else if (key === "l") {
      e.preventDefault();
      navigateTo("library");
      awaitingGCombo = false;
      return;
    }
  }

  if (e.key.toLowerCase() === "g" && !e.ctrlKey && !e.altKey && !e.metaKey) {
    awaitingGCombo = true;
    lastGTime = now;
  } else {
    awaitingGCombo = false;
  }

  // "/" or Ctrl+K / Cmd+K Search trigger
  if (e.key === "/" || ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K"))) {
    e.preventDefault();
    if (state.currentView !== "search") {
      navigateTo("search");
    }
    setTimeout(() => {
      if (window.innerWidth <= 768 && mobileSearchInput) {
        mobileSearchInput.focus();
        mobileSearchInput.select();
      } else if (topSearchInput) {
        topSearchInput.focus();
        topSearchInput.select();
      }
    }, 50);
  }
});

// URL Hash Navigation Sync
function handleHashRouting() {
  if (window.AuraRouter) return;
  const hash = window.location.hash;
  if (!hash || hash === "#home" || hash === "#" || hash === "#undefined") {
    if (window.location.hash === "#undefined") {
      history.replaceState(null, "", "#home");
    }
    navigateTo("home", null, false);
  } else if (hash.startsWith("#search")) {
    const qIndex = hash.indexOf("?q=");
    const q = qIndex !== -1 ? decodeURIComponent(hash.substring(qIndex + 3)) : "";
    if (state.currentView !== "search") {
      navigateTo("search", null, false);
    }
    if (q && q !== state.searchQuery) {
      setSearchQuery(q);
    }
  } else if (hash === "#library") {
    if (state.currentView !== "library") navigateTo("library", null, false);
  } else if (hash === "#liked") {
    renderCollectionPage("playlist", "pl-liked", false);
  } else if (hash === "#recent") {
    if (state.currentView !== "home") navigateTo("home", null, false);
    setTimeout(() => {
      const recentSection = document.getElementById("shelf-recently-played-section");
      if (recentSection) recentSection.scrollIntoView({ behavior: "smooth" });
    }, 80);
  } else if (hash.startsWith("#playlist-")) {
    const id = hash.substring(10);
    renderCollectionPage("playlist", id, false);
  } else if (hash.startsWith("#playlist/")) {
    const id = hash.substring(10);
    renderCollectionPage("playlist", id, false);
  } else if (hash.startsWith("#album-")) {
    const id = hash.substring(7);
    renderCollectionPage("album", id, false);
  } else if (hash.startsWith("#album/")) {
    const id = hash.substring(7);
    renderCollectionPage("album", id, false);
  } else if (hash.startsWith("#artist-")) {
    const id = hash.substring(8);
    navigateTo("artist", id, false);
  } else if (hash.startsWith("#artist/")) {
    const id = hash.substring(8);
    navigateTo("artist", id, false);
  }
}

window.addEventListener("hashchange", handleHashRouting);

// Trigger initial hash route on load if present
if (window.location.hash && window.location.hash !== "#home") {
  setTimeout(handleHashRouting, 80);
}

// Top bar scroll solid effect
if (mainContent) {
  mainContent.addEventListener("scroll", () => {
    if (mainContent.scrollTop > 40) {
      topBar.classList.add("scrolled");
    } else {
      topBar.classList.remove("scrolled");
    }
  });
}

// Sidebar collapse toggle handled in Responsive Design Controller below

// ==========================================================================
// AUDIO ENGINE & PLAYBACK CORE (HTML5 Audio API)
// ==========================================================================

function loadAndPlaySong(song, addToRecent = true) {
  if (!song) {
    renderPlaceholderPlayer();
    return;
  }

  // Guard: if user clicked an unavailable song, do NOT try to load it. Show one toast & stay on current song.
  if (!isPlayable(song)) {
    showToast("This song is unavailable", { type: "error", key: "unavail-" + song.id });
    return;
  }

  // Only set crossOrigin for same-origin files; remove for external URLs to avoid CORS playback failure
  const isExternal = song.src.startsWith("http://") || song.src.startsWith("https://");
  const isSameOrigin = !isExternal || song.src.startsWith(window.location.origin);
  if (isSameOrigin) {
    audio.crossOrigin = "anonymous";
  } else {
    audio.removeAttribute("crossOrigin");
  }

  state.currentSong = song;
  window.currentSong = song;
  audio.src = song.src;

  // Re-enable playback controls
  barPlayPauseBtn.disabled = false;
  barPrevBtn.disabled = false;
  barNextBtn.disabled = false;
  barShuffleBtn.disabled = false;
  barRepeatBtn.disabled = false;
  progressBarWrap.removeAttribute("aria-disabled");

  // Update Bottom Player Bar Left Zone
  barCover.src = song.cover;
  barCover.alt = song.title;
  barSongTitle.textContent = song.title;
  barSongArtist.textContent = song.artist;
  if (barCurrentTime) barCurrentTime.textContent = formatTime(0);
  barTotalDuration.textContent = formatTime(getTrackDurationSeconds(song));

  // Check marquee overflow for long titles
  setTimeout(() => {
    if (barSongTitle.scrollWidth > barTitleWrap.clientWidth) {
      barSongTitle.classList.add("marquee");
    } else {
      barSongTitle.classList.remove("marquee");
    }
  }, 100);

  // Update Right Panel Now Playing Card
  rpCover.src = song.cover;
  rpSongTitle.textContent = song.title;
  rpSongArtist.textContent = song.artist;

  // Update About the Artist Card
  const artistData = ARTISTS[song.artist] || {
    name: song.artist,
    listeners: "950,000 monthly listeners",
    bio: "Prominent digital recording artist crafting rich evocative soundscapes and contemporary beats.",
    banner: song.cover
  };
  rpArtistBanner.src = artistData.banner;
  rpArtistName.textContent = artistData.name;
  rpArtistListeners.textContent = artistData.listeners;
  rpArtistBio.textContent = artistData.bio;

  // Update Heart Button States across Bar, Panel, and Fullscreen
  updateHeartButtons(song.id);

  // Update Dynamic Background Gradient in Main Viewport
  updateDynamicGradient(song.dominantColor || "#8b5cf6");

  // Update Fullscreen Overlay if open or ready
  if (fsCoverArt) fsCoverArt.src = song.cover;
  if (fsSongTitle) fsSongTitle.textContent = song.title;
  if (fsSongArtist) fsSongArtist.textContent = song.artist;
  if (fsCurrentTime) fsCurrentTime.textContent = formatTime(0);
  if (fsTotalDuration) fsTotalDuration.textContent = formatTime(getTrackDurationSeconds(song));
  if (fsBgBlur) fsBgBlur.style.backgroundImage = `url("${song.cover}")`;
  if (fsPlaylistName) {
    fsPlaylistName.textContent = state.activePlaylist ? state.activePlaylist.title : "Today's Top Hits";
  }

  // Render Synced Lyrics if Lyrics View or Fullscreen Lyrics is active
  renderLyricsView(song);
  renderFullscreenLyrics(song);

  // Save to Recently Played via AuraAPI (Deduplicate, most recent first, max 20)
  if (addToRecent) {
    if (window.AuraAPI && typeof AuraAPI.recordPlay === "function") {
      AuraAPI.recordPlay(song.id);
    }
    addToRecentlyPlayed(song.id);
  }

  // Update Previous / Next button disabled states
  updatePrevNextDisabled();

  // Media Session API for lock screen and headphones
  if (typeof LyricsController !== "undefined") LyricsController.render(song);
  syncNowPlayingUI(song);
  updateMediaSession(song);
  if (window.NowPlayingMarker) {
    window.NowPlayingMarker.set(song, !audio.paused, null, state.activeContextUri);
  }

  // Play audio safely handling browser autoplay policies
  playAudio();

  // Re-render UI table rows and queue to reflect active song equalizer
  highlightPlayingSongs();
  renderQueueList();
}

function highlightPlayingSongs() {
  if (window.NowPlayingMarker) {
    window.NowPlayingMarker.apply();
    return;
  }
  const currentId = state.currentSong ? state.currentSong.id : null;
  document.querySelectorAll(".song-row[data-song-id]").forEach(row => {
    const rowId = parseInt(row.getAttribute("data-song-id"), 10);
    const isThis = currentId !== null && rowId === currentId;
    row.classList.toggle("playing", isThis);
    row.classList.toggle("active", isThis);
  });
}

function renderPlaceholderPlayer() {
  barSongTitle.textContent = "Choose a song to play";
  barSongArtist.textContent = "Select from library or search";
  barCover.src = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=120&q=80";
  barCover.alt = "No song selected";
  barCurrentTime.textContent = "0:00";
  barTotalDuration.textContent = "--:--";
  progressFill.style.width = "0%";
  progressThumb.style.left = "0%";
  if (miniProgressFill) miniProgressFill.style.width = "0%";
  barPlayPauseBtn.disabled = true;
  barPrevBtn.disabled = true;
  barNextBtn.disabled = true;
  barShuffleBtn.disabled = true;
  barRepeatBtn.disabled = true;
  progressBarWrap.setAttribute("aria-disabled", "true");
}

function playAudio() {
  const promise = audio.play();
  if (promise !== undefined) {
    promise
      .then(() => {
        state.isPlaying = true;
        updatePlayPauseUI(true);
      })
      .catch((err) => {
        console.warn("Autoplay block notice (waiting for user interaction):", err.message);
        state.isPlaying = false;
        updatePlayPauseUI(false);
      });
  }
}

function pauseAudio() {
  audio.pause();
  state.isPlaying = false;
  updatePlayPauseUI(false);
}

// ==========================================================================
// CORE REUSABLE PLAYBACK FUNCTIONS (playSong, pauseSong, nextSong, prevSong, updateProgress)
// ==========================================================================

/**
 * Play a specific song object or resume current playback
 * @param {Object} [song] - Optional song object to load and play
 */
function playSong(song) {
  if (song) {
    loadAndPlaySong(song);
  } else if (!state.currentSong) {
    if (state.queue && state.queue.length > 0) {
      loadAndPlaySong(getSongById(state.queue[0]));
    } else if (SAMPLE_SONGS && SAMPLE_SONGS.length > 0) {
      loadAndPlaySong(SAMPLE_SONGS[0]);
    }
  } else {
    playAudio();
  }
}

/**
 * Pause the currently playing audio
 */
function pauseSong() {
  pauseAudio();
}

/**
 * Skip to the next track in the queue (or shuffled index)
 */
function nextSong() {
  playNextSong();
}

/**
 * Skip to the previous track or restart current track if > 3s
 */
function prevSong() {
  playPreviousSong();
}

/**
 * Update the visual progress bar, thumb, and timestamp indicators
 * @param {number} [val] - Optional time value in seconds to seek to
 */
function updateProgress(val) {
  const realDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
  if (typeof val === "number" && realDur > 0) {
    const clamped = Math.max(0, Math.min(val, realDur));
    if (window.Playback && typeof window.Playback.beginSeek === "function") {
      window.Playback.beginSeek(clamped);
    }
    audio.currentTime = clamped;
  }
  if (realDur <= 0) return;
  const cur = Math.min(audio.currentTime || 0, realDur);
  const dur = realDur;
  const pct = (cur / dur) * 100;

  if (progressFill) progressFill.style.width = `${pct}%`;
  if (progressThumb) progressThumb.style.left = `${pct}%`;
  if (progressBarWrap) {
    progressBarWrap.setAttribute("aria-valuenow", Math.round(pct));
    progressBarWrap.setAttribute("aria-valuetext", `${formatTime(cur)} of ${formatTime(dur)}`);
  }
  if (barCurrentTime) barCurrentTime.textContent = formatTime(cur);

  if (miniProgressFill) miniProgressFill.style.width = `${pct}%`;

  if (fsProgressFill) fsProgressFill.style.width = `${pct}%`;
  if (fsProgressThumb) fsProgressThumb.style.left = `${pct}%`;
  if (fsCurrentTime) fsCurrentTime.textContent = formatTime(cur);
}

// Make core playback functions globally accessible
if (typeof window !== "undefined") {
  window.playSong = playSong;
  window.pauseSong = pauseSong;
  window.nextSong = nextSong;
  window.prevSong = prevSong;
  window.updateProgress = updateProgress;
  window.togglePlayPause = togglePlayPause;
  window.updatePlayPauseUI = updatePlayPauseUI;
}

function togglePlayPause() {
  if (window.Playback && typeof window.Playback.togglePlayPause === "function") {
    const pbState = window.Playback.getState ? window.Playback.getState() : {};
    if (pbState.currentSong) {
      window.Playback.togglePlayPause();
      return;
    }
  }

  const curSong = state.currentSong || window.currentSong || (window.Playback && window.Playback.getState().currentSong);
  if (!curSong) {
    if (state.queue && state.queue.length > 0) {
      loadAndPlaySong(getSongById(state.queue[0]));
    } else {
      const allSongs = typeof songs !== "undefined" ? songs : SAMPLE_SONGS;
      loadAndPlaySong(allSongs[0]);
    }
    return;
  }

  if ((audio && !audio.paused) || state.isPlaying) {
    pauseAudio();
  } else {
    playAudio();
  }
}

function updatePlayPauseUI(playing) {
  if (playing) {
    barPlayIcon.style.display = "none";
    barPauseIcon.style.display = "block";
    barSpinnerIcon.style.display = "none";
    barPlayPauseBtn.title = "Pause (Space)";
    barPlayPauseBtn.setAttribute("aria-label", "Pause");

    if (fsPlayIcon) fsPlayIcon.style.display = "none";
    if (fsPauseIcon) fsPauseIcon.style.display = "block";
    if (fsSpinnerIcon) fsSpinnerIcon.style.display = "none";
    if (fsPlayPauseBtn) fsPlayPauseBtn.title = "Pause (Space)";
    if (fsCoverArtWrap) fsCoverArtWrap.classList.add("playing");
  } else {
    barPlayIcon.style.display = "block";
    barPauseIcon.style.display = "none";
    barSpinnerIcon.style.display = "none";
    barPlayPauseBtn.title = "Play (Space)";
    barPlayPauseBtn.setAttribute("aria-label", "Play");

    if (fsPlayIcon) fsPlayIcon.style.display = "block";
    if (fsPauseIcon) fsPauseIcon.style.display = "none";
    if (fsSpinnerIcon) fsSpinnerIcon.style.display = "none";
    if (fsPlayPauseBtn) fsPlayPauseBtn.title = "Play (Space)";
    if (fsCoverArtWrap) fsCoverArtWrap.classList.remove("playing");
  }
  highlightPlayingSongs();

  // Also sync hero buttons and track rows
  if (window.Playback && typeof window.Playback.syncPlayPauseUI === "function") {
    window.Playback.syncPlayPauseUI(playing);
  }
}

// Audio Buffering Event Listeners
audio.addEventListener("waiting", () => {
  state.isBuffering = true;
  barPlayIcon.style.display = "none";
  barPauseIcon.style.display = "none";
  barSpinnerIcon.style.display = "block";
  const bSpinner = document.getElementById("buffer-spinner");
  if (bSpinner) bSpinner.hidden = false;
  if (fsPlayIcon) fsPlayIcon.style.display = "none";
  if (fsPauseIcon) fsPauseIcon.style.display = "none";
  if (fsSpinnerIcon) fsSpinnerIcon.style.display = "block";
});

audio.addEventListener("loadstart", () => {
  state.isBuffering = true;
  const bSpinner = document.getElementById("buffer-spinner");
  if (bSpinner) bSpinner.hidden = false;
});

audio.addEventListener("playing", () => {
  state.isBuffering = false;
  const bSpinner = document.getElementById("buffer-spinner");
  if (bSpinner) bSpinner.hidden = true;
  updatePlayPauseUI(true);
});

audio.addEventListener("canplay", () => {
  state.isBuffering = false;
  const bSpinner = document.getElementById("buffer-spinner");
  if (bSpinner) bSpinner.hidden = true;
  if (!state.isPlaying) {
    updatePlayPauseUI(false);
  }
});

audio.addEventListener("seeked", () => {
  const bSpinner = document.getElementById("buffer-spinner");
  if (bSpinner) bSpinner.hidden = true;
});

/* ---------- The single audio error handler ---------- */
audio.addEventListener('error', () => {
  const song = state.currentSong || getSongById(state.queue[state.queueIndex]);
  if (!song) return;
  unavailableIds.add(song.id);
  consecutiveFailures++;
  markSongUnavailableInUI(song.id);

  if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
    audio.removeAttribute('src');
    updatePlayPauseUI(false);
    state.isPlaying = false;
    showToast('Several songs in this playlist are unavailable. Playback stopped.', { type: 'error', key: 'many-failed' });
    consecutiveFailures = 0;
    return;
  }
  const next = findNextPlayableIndex(state.queueIndex, 1);
  if (next === null) {
    audio.removeAttribute('src');
    updatePlayPauseUI(false);
    state.isPlaying = false;
    showToast('No playable songs in this list.', { type: 'error', key: 'none-playable' });
    return;
  }
  showToast(`"${song.title}" is unavailable. Playing the next song.`, { type: 'error', key: 'fail-' + song.id });
  state.queueIndex = next;
  loadAndPlaySong(getSongById(state.queue[next]));
});

// A successful load resets the failure counter
audio.addEventListener('playing', () => { consecutiveFailures = 0; });

function playNextSong() {
  // Check AuraAPI user queue first before normal queue advancement
  if (window.AuraAPI && typeof AuraAPI.takeFromQueue === "function") {
    const queued = AuraAPI.takeFromQueue();
    if (queued && isPlayable(queued)) {
      if (window.Playback && typeof window.Playback.playSong === "function") {
        window.Playback.playSong(queued, true);
      } else {
        loadAndPlaySong(queued, true);
      }
      updatePrevNextDisabled();
      return;
    }
  }

  if (state.queue.length === 0) return;

  if (state.shuffle) {
    const playableIndices = [];
    state.queue.forEach((id, idx) => {
      if (isPlayable(getSongById(id)) && (state.queue.length === 1 || idx !== state.queueIndex)) {
        playableIndices.push(idx);
      }
    });
    if (playableIndices.length > 0) {
      state.queueIndex = playableIndices[Math.floor(Math.random() * playableIndices.length)];
    } else {
      const next = findNextPlayableIndex(state.queueIndex, 1);
      if (next === null) {
        audio.removeAttribute('src');
        updatePlayPauseUI(false);
        state.isPlaying = false;
        showToast('No playable songs in this list.', { type: 'error', key: 'none-playable' });
        return;
      }
      state.queueIndex = next;
    }
  } else {
    const next = findNextPlayableIndex(state.queueIndex, 1);
    if (next === null) {
      audio.removeAttribute('src');
      updatePlayPauseUI(false);
      state.isPlaying = false;
      showToast('No playable songs in this list.', { type: 'error', key: 'none-playable' });
      return;
    }
    state.queueIndex = next;
  }

  const nextSongId = state.queue[state.queueIndex];
  loadAndPlaySong(getSongById(nextSongId));
}

function playPreviousSong() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }

  if (state.queue.length === 0) return;
  state.queueIndex = (state.queueIndex - 1 + state.queue.length) % state.queue.length;
  const prevSongId = state.queue[state.queueIndex];
  loadAndPlaySong(getSongById(prevSongId));
}

function updatePrevNextDisabled() {
  const isRepeatOff = (state.repeatMode === 0) && !state.shuffle;
  const hasQueuedNext = Boolean(window.AuraAPI && typeof AuraAPI.getQueueLength === "function" && AuraAPI.getQueueLength() > 0);
  const atStart = isRepeatOff && (state.queueIndex <= 0) && (audio.currentTime <= 3);
  const atEnd = isRepeatOff && !hasQueuedNext && (state.queueIndex >= state.queue.length - 1);

  barPrevBtn.disabled = atStart;
  barPrevBtn.classList.toggle("btn-disabled", atStart);
  if (fsPrevBtn) {
    fsPrevBtn.disabled = atStart;
    fsPrevBtn.classList.toggle("btn-disabled", atStart);
  }

  barNextBtn.disabled = atEnd;
  barNextBtn.classList.toggle("btn-disabled", atEnd);
  if (fsNextBtn) {
    fsNextBtn.disabled = atEnd;
    fsNextBtn.classList.toggle("btn-disabled", atEnd);
  }
}

// Track Finished: Handles Repeat modes & Autoplay (delegated to Playback when present to avoid double-advance)
audio.addEventListener("ended", () => {
  if (window.Playback) return;
  if (state.repeatMode === 2) {
    // Repeat One
    audio.currentTime = 0;
    playAudio();
  } else if (state.repeatMode === 1 || state.queueIndex < state.queue.length - 1 || state.shuffle) {
    playNextSong();
  } else if (state.autoplay) {
    // Autoplay loops smoothly to first song
    playNextSong();
  } else {
    pauseAudio();
  }
});

// Old secondary error handler removed; single error handler handles all audio errors with consecutive failure guard

// Real-time Progress Bar & Buffering
audio.addEventListener("timeupdate", () => {
  const isSeeking = window.Playback && typeof window.Playback.isSeekPending === "function" && window.Playback.isSeekPending();
  if (!isDraggingProgress && !isSeeking && Number.isFinite(audio.duration) && audio.duration > 0) {
    const dur = audio.duration;
    const cur = Math.min(audio.currentTime || 0, dur);
    const pct = (cur / dur) * 100;

    // Bottom Player Bar
    progressFill.style.width = `${pct}%`;
    progressThumb.style.left = `${pct}%`;
    progressBarWrap.setAttribute("aria-valuenow", Math.round(pct));
    progressBarWrap.setAttribute("aria-valuetext", `${formatTime(cur)} of ${formatTime(dur)}`);
    barCurrentTime.textContent = formatTime(cur);

    // Mobile Mini Progress Line
    if (miniProgressFill) {
      miniProgressFill.style.width = `${pct}%`;
    }

    // Fullscreen Overlay Timeline
    if (fsProgressFill) fsProgressFill.style.width = `${pct}%`;
    if (fsProgressThumb) fsProgressThumb.style.left = `${pct}%`;
    if (fsCurrentTime) fsCurrentTime.textContent = formatTime(cur);

    if (typeof LyricsController !== "undefined") LyricsController.update(cur);

    // Synchronized Lyrics Auto-Scroll & Highlight
    updateSyncedLyrics(cur);
    updatePrevNextDisabled();
  }
});

audio.addEventListener("progress", () => {
  if (audio.buffered.length > 0 && audio.duration) {
    const bufferedEnd = audio.buffered.end(audio.buffered.length - 1);
    const bufferedPercent = (bufferedEnd / audio.duration) * 100;
    const clampedPct = `${Math.min(100, bufferedPercent)}%`;
    progressBuffered.style.width = clampedPct;
    if (fsProgressBuffered) fsProgressBuffered.style.width = clampedPct;
  }
});

// Interactive Progress Bar Drag & Click to Seek
let isDraggingProgress = false;

function getActiveDurationForSeek() {
  if (Number.isFinite(audio.duration) && audio.duration > 0) return audio.duration;
  const known = getTrackDurationSeconds(state.currentSong || window.currentSong);
  return Number.isFinite(known) && known > 0 ? known : 0;
}

function seekFromEvent(e, targetWrap = progressBarWrap) {
  if (!targetWrap) return 0;
  const rect = targetWrap.getBoundingClientRect();
  const clientX = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : (e.changedTouches && e.changedTouches.length > 0 ? e.changedTouches[0].clientX : e.clientX);
  const offsetX = Math.max(0, Math.min(clientX - rect.left, rect.width));
  const percent = rect.width > 0 ? offsetX / rect.width : 0;
  const dur = getActiveDurationForSeek();
  if (dur <= 0) return 0;
  const seekTime = percent * dur;

  if (progressFill) progressFill.style.width = `${percent * 100}%`;
  if (progressThumb) progressThumb.style.left = `${percent * 100}%`;
  if (barCurrentTime) barCurrentTime.textContent = formatTime(seekTime);
  if (miniProgressFill) miniProgressFill.style.width = `${percent * 100}%`;
  targetWrap.setAttribute("aria-valuenow", Math.round(percent * 100));
  targetWrap.setAttribute("aria-valuetext", `${formatTime(seekTime)} of ${formatTime(dur)}`);

  if (fsProgressFill) fsProgressFill.style.width = `${percent * 100}%`;
  if (fsProgressThumb) fsProgressThumb.style.left = `${percent * 100}%`;
  if (fsCurrentTime) fsCurrentTime.textContent = formatTime(seekTime);

  return seekTime;
}

if (progressBarWrap) {
  progressBarWrap.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    isDraggingProgress = true;
    progressBarWrap.classList.add("dragging");
    const seekTime = seekFromEvent(e, progressBarWrap);
    if (window.Playback && typeof window.Playback.beginSeek === "function") window.Playback.beginSeek(seekTime);
    if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = seekTime;
  });

  progressBarWrap.addEventListener("mousemove", (e) => {
    const rect = progressBarWrap.getBoundingClientRect();
    const offsetX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = rect.width > 0 ? offsetX / rect.width : 0;
    const dur = getActiveDurationForSeek();
    if (progressTooltip) {
      progressTooltip.style.left = `${percent * 100}%`;
      progressTooltip.textContent = dur > 0 ? formatTime(percent * dur) : "--:--";
    }

    if (isDraggingProgress) {
      seekFromEvent(e, progressBarWrap);
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (isDraggingProgress) {
      const seekTime = seekFromEvent(e, progressBarWrap);
      if (window.Playback && typeof window.Playback.seekTo === "function") window.Playback.seekTo(seekTime);
      else if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = seekTime;
      isDraggingProgress = false;
      progressBarWrap.classList.remove("dragging");
    }
  });

  // Touch support for progress bar (draggable)
  progressBarWrap.addEventListener("touchstart", (e) => {
    isDraggingProgress = true;
    progressBarWrap.classList.add("dragging");
    seekFromEvent(e, progressBarWrap);
  }, { passive: true });

  progressBarWrap.addEventListener("touchmove", (e) => {
    if (isDraggingProgress) {
      if (e.cancelable) e.preventDefault();
      seekFromEvent(e, progressBarWrap);
    }
  }, { passive: false });

  progressBarWrap.addEventListener("touchend", (e) => {
    if (isDraggingProgress) {
      const seekTime = seekFromEvent(e, progressBarWrap);
      if (window.Playback && typeof window.Playback.seekTo === "function") window.Playback.seekTo(seekTime);
      else if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = seekTime;
      isDraggingProgress = false;
      progressBarWrap.classList.remove("dragging");
    }
  });

  // Keyboard Slider Navigation on Progress Bar (role="slider")
  progressBarWrap.addEventListener("keydown", (e) => {
    const dur = getActiveDurationForSeek();
    if (dur <= 0) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      if (window.Playback && typeof window.Playback.seekTo === "function") window.Playback.seekTo(Math.min(dur, audio.currentTime + 5));
      else audio.currentTime = Math.min(dur, audio.currentTime + 5);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      if (window.Playback && typeof window.Playback.seekTo === "function") window.Playback.seekTo(Math.max(0, audio.currentTime - 5));
      else audio.currentTime = Math.max(0, audio.currentTime - 5);
    } else if (e.key === "PageUp") {
      e.preventDefault();
      if (window.Playback && typeof window.Playback.seekTo === "function") window.Playback.seekTo(Math.min(dur, audio.currentTime + 15));
      else audio.currentTime = Math.min(dur, audio.currentTime + 15);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      if (window.Playback && typeof window.Playback.seekTo === "function") window.Playback.seekTo(Math.max(0, audio.currentTime - 15));
      else audio.currentTime = Math.max(0, audio.currentTime - 15);
    } else if (e.key === "Home") {
      e.preventDefault();
      if (window.Playback && typeof window.Playback.seekTo === "function") window.Playback.seekTo(0);
      else audio.currentTime = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      if (window.Playback && typeof window.Playback.seekTo === "function") window.Playback.seekTo(Math.max(0, dur - 0.5));
      else audio.currentTime = Math.max(0, dur - 0.5);
    }
  });
}

// Fullscreen Progress Bar seeking
if (fsProgressWrap) {
  fsProgressWrap.addEventListener("mousedown", (e) => {
    isDraggingProgress = true;
    const seekTime = seekFromEvent(e, fsProgressWrap);
    if (window.Playback && typeof window.Playback.seekTo === "function") window.Playback.seekTo(seekTime);
    else if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = seekTime;
  });

  fsProgressWrap.addEventListener("mousemove", (e) => {
    const rect = fsProgressWrap.getBoundingClientRect();
    const offsetX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = rect.width > 0 ? offsetX / rect.width : 0;
    const dur = getActiveDurationForSeek();
    if (fsProgressTooltip) {
      fsProgressTooltip.style.left = `${percent * 100}%`;
      fsProgressTooltip.textContent = dur > 0 ? formatTime(percent * dur) : "--:--";
    }
    if (isDraggingProgress) seekFromEvent(e, fsProgressWrap);
  });

  fsProgressWrap.addEventListener("touchstart", (e) => {
    isDraggingProgress = true;
    seekFromEvent(e, fsProgressWrap);
  }, { passive: true });

  fsProgressWrap.addEventListener("touchmove", (e) => {
    if (isDraggingProgress) seekFromEvent(e, fsProgressWrap);
  }, { passive: true });

  fsProgressWrap.addEventListener("touchend", () => {
    if (isDraggingProgress) isDraggingProgress = false;
  });
}

// Controls Listeners
barPlayPauseBtn.addEventListener("click", togglePlayPause);
barNextBtn.addEventListener("click", playNextSong);
barPrevBtn.addEventListener("click", playPreviousSong);

// Shuffle Toggle
function toggleShuffle() {
  state.shuffle = !state.shuffle;
  barShuffleBtn.classList.toggle("active", state.shuffle);
  barShuffleBtn.setAttribute("aria-pressed", state.shuffle ? "true" : "false");
  barShuffleBtn.title = state.shuffle ? "Shuffle (On) (S)" : "Enable shuffle (S)";
  if (fsShuffleBtn) {
    fsShuffleBtn.classList.toggle("active", state.shuffle);
    fsShuffleBtn.setAttribute("aria-pressed", state.shuffle ? "true" : "false");
    fsShuffleBtn.title = state.shuffle ? "Shuffle (On) (S)" : "Shuffle (Off) (S)";
  }
  storage.set("shuffle", state.shuffle);
  showToast(state.shuffle ? "Shuffle enabled" : "Shuffle disabled");
  updatePrevNextDisabled();
}

barShuffleBtn.addEventListener("click", toggleShuffle);
if (fsShuffleBtn) fsShuffleBtn.addEventListener("click", toggleShuffle);

// Repeat Toggle (Cycle: 0 = Off -> 1 = All -> 2 = One -> 0)
function toggleRepeat() {
  state.repeatMode = (state.repeatMode + 1) % 3;
  storage.set("repeat", state.repeatMode);

  const applyRepeatUI = (btn, badge) => {
    if (!btn) return;
    if (state.repeatMode === 0) {
      btn.classList.remove("active", "repeat-one");
      if (badge) badge.style.display = "none";
      btn.setAttribute("aria-pressed", "false");
      btn.title = "Enable repeat (R)";
    } else if (state.repeatMode === 1) {
      btn.classList.add("active");
      btn.classList.remove("repeat-one");
      if (badge) badge.style.display = "none";
      btn.setAttribute("aria-pressed", "true");
      btn.title = "Repeat Playlist (All) (R)";
    } else if (state.repeatMode === 2) {
      btn.classList.add("active", "repeat-one");
      if (badge) badge.style.display = "flex";
      btn.setAttribute("aria-pressed", "true");
      btn.title = "Repeat Current Song (One) (R)";
    }
  };

  applyRepeatUI(barRepeatBtn, barRepeatBadge);
  applyRepeatUI(fsRepeatBtn, fsRepeatBadge);

  if (state.repeatMode === 0) showToast("Repeat off");
  else if (state.repeatMode === 1) showToast("Repeat all songs");
  else if (state.repeatMode === 2) showToast("Repeat current song");

  updatePrevNextDisabled();
}

barRepeatBtn.addEventListener("click", toggleRepeat);
if (fsRepeatBtn) fsRepeatBtn.addEventListener("click", toggleRepeat);

// Volume Controls
function setVolume(level) {
  const num = Number(level);
  const clamped = Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 0.8;
  audio.volume = clamped;
  audio.muted = clamped === 0;
  state.volume = clamped;
  if (clamped > 0) {
    state.previousVolume = clamped;
  }
  storage.set("volume", clamped);

  const pct = Math.round(clamped * 100);
  if (volumeSlider) {
    volumeSlider.value = pct;
    volumeSlider.setAttribute("aria-valuenow", pct);
    volumeSlider.setAttribute("aria-valuetext", `${pct}%`);
  }
  if (volumeSliderWrap) {
    volumeSliderWrap.setAttribute("aria-valuenow", pct);
    volumeSliderWrap.setAttribute("aria-valuetext", `${pct}%`);
  }
  if (volumeFill) volumeFill.style.width = `${pct}%`;
  if (volumeThumb) volumeThumb.style.left = `${pct}%`;
  if (volumeTooltip) {
    volumeTooltip.textContent = `${pct}%`;
    volumeTooltip.style.left = `${pct}%`;
  }

  // Sync Fullscreen Volume
  if (fsVolumeSlider) fsVolumeSlider.value = pct;
  if (fsVolumeFill) fsVolumeFill.style.width = `${pct}%`;
  if (fsVolumeThumb) fsVolumeThumb.style.left = `${pct}%`;
  if (fsVolumeSliderWrap) fsVolumeSliderWrap.setAttribute("aria-valuenow", pct);

  // Update Dynamic Speaker SVGs
  if (clamped === 0) {
    state.isMuted = true;
    showVolSvg("mute");
  } else if (clamped < 0.33) {
    state.isMuted = false;
    showVolSvg("low");
  } else if (clamped <= 0.66) {
    state.isMuted = false;
    showVolSvg("med");
  } else {
    state.isMuted = false;
    showVolSvg("high");
  }
}

if (typeof window !== "undefined") {
  window.setVolume = setVolume;
}

function showVolSvg(type) {
  if (volSvgHigh) volSvgHigh.style.display = (type === "high") ? "block" : "none";
  if (volSvgMed) volSvgMed.style.display = (type === "med") ? "block" : "none";
  if (volSvgLow) volSvgLow.style.display = (type === "low") ? "block" : "none";
  if (volSvgMute) volSvgMute.style.display = (type === "mute") ? "block" : "none";

  if (fsVolSvgHigh && fsVolSvgMute) {
    fsVolSvgHigh.style.display = (type === "mute") ? "none" : "block";
    fsVolSvgMute.style.display = (type === "mute") ? "block" : "none";
  }
}

// Draggable & Accessible Volume Slider (Mouse + Touch + Keyboard)
let isDraggingVolume = false;

function getVolumeFromEvent(e) {
  if (!volumeSliderWrap) return state.volume;
  const rect = volumeSliderWrap.getBoundingClientRect();
  const clientX = (e.touches && e.touches.length > 0)
    ? e.touches[0].clientX
    : ((e.changedTouches && e.changedTouches.length > 0) ? e.changedTouches[0].clientX : e.clientX);
  const offsetX = Math.max(0, Math.min(clientX - rect.left, rect.width));
  return rect.width > 0 ? offsetX / rect.width : 0;
}

if (volumeSliderWrap) {
  volumeSliderWrap.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    isDraggingVolume = true;
    volumeSliderWrap.classList.add("dragging");
    setVolume(getVolumeFromEvent(e));
  });

  volumeSliderWrap.addEventListener("touchstart", (e) => {
    isDraggingVolume = true;
    volumeSliderWrap.classList.add("dragging");
    setVolume(getVolumeFromEvent(e));
  }, { passive: true });

  volumeSliderWrap.addEventListener("touchmove", (e) => {
    if (isDraggingVolume) {
      if (e.cancelable) e.preventDefault();
      setVolume(getVolumeFromEvent(e));
    }
  }, { passive: false });

  volumeSliderWrap.addEventListener("touchend", (e) => {
    if (isDraggingVolume) {
      setVolume(getVolumeFromEvent(e));
      isDraggingVolume = false;
      volumeSliderWrap.classList.remove("dragging");
    }
  });

  // Keyboard navigation for Volume Slider
  volumeSliderWrap.addEventListener("keydown", (e) => {
    switch (e.key) {
      case "ArrowLeft":
      case "ArrowDown":
        e.preventDefault();
        e.stopPropagation();
        setVolume(state.volume - 0.05);
        break;
      case "ArrowRight":
      case "ArrowUp":
        e.preventDefault();
        e.stopPropagation();
        setVolume(state.volume + 0.05);
        break;
      case "PageDown":
        e.preventDefault();
        e.stopPropagation();
        setVolume(state.volume - 0.10);
        break;
      case "PageUp":
        e.preventDefault();
        e.stopPropagation();
        setVolume(state.volume + 0.10);
        break;
      case "Home":
        e.preventDefault();
        e.stopPropagation();
        setVolume(0);
        break;
      case "End":
        e.preventDefault();
        e.stopPropagation();
        setVolume(1);
        break;
    }
  });

  // Mouse Wheel Volume Adjustment on Slider Wrap (5% steps)
  volumeSliderWrap.addEventListener("wheel", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const delta = e.deltaY < 0 ? 0.05 : -0.05;
    setVolume(state.volume + delta);
  }, { passive: false });
}

if (volumeBox) {
  volumeBox.addEventListener("wheel", (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.05 : -0.05;
    setVolume(state.volume + delta);
  }, { passive: false });
}

if (fsVolumeSlider) {
  fsVolumeSlider.addEventListener("input", () => {
    setVolume(Number(fsVolumeSlider.value) / 100);
  });
  fsVolumeSlider.addEventListener("change", () => {
    setVolume(Number(fsVolumeSlider.value) / 100);
  });
}

if (fsVolumeSliderWrap) {
  fsVolumeSliderWrap.addEventListener("wheel", (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.05 : -0.05;
    setVolume(state.volume + delta);
  }, { passive: false });

  fsVolumeSliderWrap.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();
      setVolume(state.volume - 0.05);
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      setVolume(state.volume + 0.05);
    }
  });
}

window.addEventListener("mousemove", (e) => {
  if (isDraggingVolume && volumeSliderWrap) {
    setVolume(getVolumeFromEvent(e));
  }
});

window.addEventListener("mouseup", () => {
  if (isDraggingVolume) {
    isDraggingVolume = false;
    if (volumeSliderWrap) volumeSliderWrap.classList.remove("dragging");
  }
});

function toggleMute() {
  if (state.isMuted || state.volume === 0 || audio.muted) {
    setVolume(state.previousVolume > 0 ? state.previousVolume : 0.8);
    showToast("Volume unmuted");
  } else {
    state.previousVolume = audio.volume > 0 ? audio.volume : (state.volume > 0 ? state.volume : 0.8);
    setVolume(0);
    showToast("Volume muted");
  }
}

if (barMuteBtn) barMuteBtn.addEventListener("click", toggleMute);
if (fsMuteBtn) fsMuteBtn.addEventListener("click", toggleMute);

// Heart Like Toggle Functions
function isLiked(songId) {
  return state.likedSongs.has(Number(songId));
}

function toggleLike(songId) {
  const id = Number(songId);
  if (!id) return;
  const liked = state.likedSongs.has(id);
  if (liked) {
    state.likedSongs.delete(id);
    showToast("Removed from Liked Songs");
  } else {
    state.likedSongs.add(id);
    showToast("Added to Liked Songs");
  }

  // Persist in localStorage under 'likedSongs' as array of song IDs
  storage.set("likedSongs", Array.from(state.likedSongs));
  storage.set("liked_songs", Array.from(state.likedSongs));

  // Update heart states everywhere on the page immediately
  updateAllHeartButtons();

  if (sidebarLikedCount) sidebarLikedCount.textContent = state.likedSongs.size;

  // If viewing Liked Songs collection in legacy mode, re-render it
  if (state.activePlaylist?.id === "pl-liked" && !window.AuraRouter) {
    renderCollectionPage("playlist", "pl-liked", false);
  }
  // If in Library view, re-render
  if (state.currentView === "library") {
    renderLibrary();
  }
}

// Always route through active toggleLike implementation (AuraAPI-backed when initialized)
function toggleLikeSong(songId) {
  if (typeof window !== "undefined" && typeof window.toggleLike === "function") {
    return window.toggleLike(songId);
  }
  return toggleLike(songId);
}

function updateHeartButtons(currentSongId) {
  updateAllHeartButtons();
}

function updateAllHeartButtons() {
  const currentId = state.currentSong?.id || window.currentSong?.id || (window.Playback && window.Playback.getState ? window.Playback.getState().currentSong?.id : null);

  // 1. Bottom Player Bar Heart Button
  if (barHeartBtn) {
    const curLiked = currentId ? isLiked(currentId) : false;
    barHeartBtn.classList.toggle("active", curLiked);
    barHeartBtn.classList.toggle("liked", curLiked);
    barHeartBtn.setAttribute("aria-pressed", curLiked ? "true" : "false");
    barHeartBtn.title = curLiked ? "Remove from Liked Songs (L)" : "Save to Liked Songs (L)";
    const barOutline = barHeartBtn.querySelector(".heart-outline");
    const barFilled = barHeartBtn.querySelector(".heart-filled");
    if (barOutline && barFilled) {
      barOutline.style.display = curLiked ? "none" : "block";
      barFilled.style.display = curLiked ? "block" : "none";
    }
  }

  // 2. Right Panel Heart Button
  if (rpHeartBtn) {
    const curLiked = currentId ? isLiked(currentId) : false;
    rpHeartBtn.classList.toggle("active", curLiked);
    rpHeartBtn.classList.toggle("liked", curLiked);
    rpHeartBtn.setAttribute("aria-pressed", curLiked ? "true" : "false");
    rpHeartBtn.title = curLiked ? "Remove from Liked Songs (L)" : "Save to Liked Songs (L)";
    const rpOutline = rpHeartBtn.querySelector(".heart-outline");
    const rpFilled = rpHeartBtn.querySelector(".heart-filled");
    if (rpOutline && rpFilled) {
      rpOutline.style.display = curLiked ? "none" : "block";
      rpFilled.style.display = curLiked ? "block" : "none";
    } else if (rpHeartIcon) {
      rpHeartIcon.className = curLiked ? "fa-solid fa-heart" : "fa-regular fa-heart";
    }
  }

  // 3. Fullscreen Overlay Heart Button
  if (fsHeartBtn) {
    const curLiked = currentId ? isLiked(currentId) : false;
    fsHeartBtn.classList.toggle("active", curLiked);
    fsHeartBtn.classList.toggle("liked", curLiked);
    fsHeartBtn.setAttribute("aria-pressed", curLiked ? "true" : "false");
    fsHeartBtn.title = curLiked ? "Remove from Liked Songs (L)" : "Save to Liked Songs (L)";
    const fsOutline = fsHeartBtn.querySelector(".heart-outline");
    const fsFilled = fsHeartBtn.querySelector(".heart-filled");
    if (fsOutline && fsFilled) {
      fsOutline.style.display = curLiked ? "none" : "block";
      fsFilled.style.display = curLiked ? "block" : "none";
    }
  }

  // 4. All Song Row Heart Buttons
  document.querySelectorAll(".row-heart-btn").forEach(btn => {
    const sId = Number(btn.getAttribute("data-song-id"));
    const liked = isLiked(sId);
    btn.classList.toggle("liked", liked);
    btn.setAttribute("aria-label", liked ? "Unlike" : "Like");
    btn.title = liked ? "Remove from Liked Songs" : "Save to Liked Songs";
    const icon = btn.querySelector("i");
    if (icon) {
      icon.className = liked ? "fa-solid fa-heart" : "fa-regular fa-heart";
    }
  });

  // 5. All Song Card & Track Table Heart Buttons
  document.querySelectorAll(".card-heart-btn").forEach(btn => {
    const sId = Number(btn.getAttribute("data-song-id"));
    const liked = isLiked(sId);
    btn.classList.toggle("liked", liked);
    btn.setAttribute("aria-label", liked ? "Unlike" : "Like");
    btn.title = liked ? "Remove from Liked Songs" : "Save to Liked Songs";
    const icon = btn.querySelector("i");
    if (icon) {
      icon.className = liked ? "fa-solid fa-heart" : "fa-regular fa-heart";
    }
  });

  if (sidebarLikedCount) sidebarLikedCount.textContent = state.likedSongs.size;
}

// Recently Played manager functions
function addToRecentlyPlayed(songId) {
  const id = Number(songId);
  if (!id) return;
  state.recentlyPlayed = [id, ...state.recentlyPlayed.filter(x => x !== id)].slice(0, 20);
  storage.set("recentlyPlayed", state.recentlyPlayed);
  storage.set("recently_played", state.recentlyPlayed);
  if (state.currentView === "home") {
    renderHomeView();
  } else if (state.currentView === "library") {
    renderLibrary();
  }
}

function clearRecentlyPlayed() {
  state.recentlyPlayed = [];
  storage.set("recentlyPlayed", []);
  storage.set("recently_played", []);
  showToast("Cleared recently played history");
  if (state.currentView === "home") {
    renderHomeView();
  } else if (state.currentView === "library") {
    renderLibrary();
  }
}

barHeartBtn.addEventListener("click", () => {
  const active = state.currentSong || window.currentSong || (window.Playback && window.Playback.getState ? window.Playback.getState().currentSong : null);
  if (active) toggleLikeSong(active.id);
});
rpHeartBtn.addEventListener("click", () => {
  const active = state.currentSong || window.currentSong || (window.Playback && window.Playback.getState ? window.Playback.getState().currentSong : null);
  if (active) toggleLikeSong(active.id);
});
if (fsHeartBtn) {
  fsHeartBtn.addEventListener("click", () => {
    const active = state.currentSong || window.currentSong || (window.Playback && window.Playback.getState ? window.Playback.getState().currentSong : null);
    if (active) toggleLikeSong(active.id);
  });
}

// Open Fullscreen from Cover Art & Title
if (barCoverWrap) barCoverWrap.addEventListener("click", openFullscreen);
if (barSongTitle) barSongTitle.addEventListener("click", openFullscreen);

// Right Panel State Helper (Desktop grid column vs <=1099px slide-over drawer)
function isRightPanelOpen() {
  if (!rightPanel || !appLayout) return false;
  return window.innerWidth <= 1099
    ? rightPanel.classList.contains("drawer-open")
    : !appLayout.classList.contains("hide-right-panel");
}

function setRightPanelOpen(open) {
  if (!rightPanel || !appLayout) return;
  const isOpen = !!open;
  if (window.innerWidth <= 1099) {
    rightPanel.classList.toggle("drawer-open", isOpen);
  } else {
    rightPanel.classList.remove("drawer-open");
    appLayout.classList.toggle("hide-right-panel", !isOpen);
  }
  if (barPanelToggleBtn) {
    barPanelToggleBtn.setAttribute("aria-pressed", String(isOpen));
    barPanelToggleBtn.classList.toggle("active", isOpen);
  }
}

// Click Artist Name to Open & Focus Artist Card in Right Panel
if (barSongArtist) {
  barSongArtist.addEventListener("click", () => {
    setRightPanelOpen(true);
    const artistCard = document.querySelector(".rp-artist-card");
    if (artistCard) artistCard.scrollIntoView({ behavior: "smooth" });
  });
}

// Mobile / Narrow Mini-Player Tap opens Now Playing or Fullscreen
const playerLeft = document.getElementById("player-left");
if (playerLeft) {
  playerLeft.addEventListener("click", (e) => {
    if (e.target.closest("#bar-heart-btn, #np-expand")) return;
    if (window.innerWidth >= 640 && window.innerWidth < 768) {
      openFullscreen();
    }
  });
}

// Fullscreen Play/Pause listener
if (fsPlayPauseBtn) fsPlayPauseBtn.addEventListener("click", togglePlayPause);
if (fsNextBtn) fsNextBtn.addEventListener("click", playNextSong);
if (fsPrevBtn) fsPrevBtn.addEventListener("click", playPreviousSong);

// ==========================================================================
// 6. SYNCHRONIZED LYRICS VIEW (#view-lyrics)
// ==========================================================================

function toggleLyrics() {
  if (state.currentView === "lyrics") {
    navigateTo(state.previousViewBeforeLyrics || "home");
  } else {
    state.previousViewBeforeLyrics = state.currentView;
    navigateTo("lyrics");
  }
}

if (barLyricsBtn) barLyricsBtn.addEventListener("click", toggleLyrics);
if (lyricsCloseBtn) lyricsCloseBtn.addEventListener("click", () => navigateTo(state.previousViewBeforeLyrics || "home"));

function renderLyricsView(song) {
  if (!song) return;
  if (lyricsSongTitle) lyricsSongTitle.textContent = song.title;
  if (lyricsSongArtist) lyricsSongArtist.textContent = song.artist;
  if (lyricsBackdrop) lyricsBackdrop.style.backgroundImage = `url("${song.cover}")`;

  if (Array.isArray(song.lyrics) && song.lyrics.length > 0) {
    lyricsEmpty.style.display = "none";
    lyricsLinesContainer.style.display = "flex";
    lyricsLinesContainer.innerHTML = song.lyrics.map((line, idx) => `
      <div class="lyric-line" data-time="${line.time}" data-index="${idx}" tabindex="0" role="button" aria-label="Seek to ${formatTime(line.time)}">
        ${typeof escapeHtml === "function" ? escapeHtml(line.text) : line.text}
      </div>
    `).join("");

    // Click on any lyric line seeks to that timestamp
    lyricsLinesContainer.querySelectorAll(".lyric-line").forEach(el => {
      el.addEventListener("click", () => {
        const time = parseFloat(el.getAttribute("data-time"));
        audio.currentTime = time;
        if (!state.isPlaying) playAudio();
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const time = parseFloat(el.getAttribute("data-time"));
          audio.currentTime = time;
          if (!state.isPlaying) playAudio();
        }
      });
    });
  } else if (typeof song.lyrics === "string" && song.lyrics.trim().length > 0) {
    lyricsEmpty.style.display = "none";
    lyricsLinesContainer.style.display = "flex";
    const safeText = typeof escapeHtml === "function" ? escapeHtml(song.lyrics) : song.lyrics;
    lyricsLinesContainer.innerHTML = `<div class="lyrics-plain">${safeText}</div>`;
  } else {
    lyricsLinesContainer.style.display = "none";
    lyricsEmpty.style.display = "flex";
  }
}

function renderFullscreenLyrics(song) {
  if (!fsLyricsLines || !song) return;
  if (Array.isArray(song.lyrics) && song.lyrics.length > 0) {
    fsLyricsLines.innerHTML = song.lyrics.map((line, idx) => `
      <div class="fs-lyric-line" data-time="${line.time}" data-index="${idx}" tabindex="0" role="button">
        ${typeof escapeHtml === "function" ? escapeHtml(line.text) : line.text}
      </div>
    `).join("");

    fsLyricsLines.querySelectorAll(".fs-lyric-line").forEach(el => {
      el.addEventListener("click", () => {
        const time = parseFloat(el.getAttribute("data-time"));
        audio.currentTime = time;
        if (!state.isPlaying) playAudio();
      });
    });
  } else if (typeof song.lyrics === "string" && song.lyrics.trim().length > 0) {
    const safeText = typeof escapeHtml === "function" ? escapeHtml(song.lyrics) : song.lyrics;
    fsLyricsLines.innerHTML = `<div class="lyrics-plain">${safeText}</div>`;
  } else {
    fsLyricsLines.innerHTML = `<div class="lyrics-empty"><h3>Instrumental Track</h3><p>Enjoy the sonic flow.</p></div>`;
  }
}

function updateSyncedLyrics(currentTime) {
  if (!state.currentSong || !Array.isArray(state.currentSong.lyrics)) return;
  const lyrics = state.currentSong.lyrics;
  let activeIndex = -1;

  for (let i = 0; i < lyrics.length; i++) {
    if (currentTime >= lyrics[i].time) {
      activeIndex = i;
    } else {
      break;
    }
  }

  // Update in Main View Lyrics
  if (state.currentView === "lyrics" && lyricsLinesContainer) {
    const lines = lyricsLinesContainer.querySelectorAll(".lyric-line");
    lines.forEach((lineEl, idx) => {
      const isNowActive = (idx === activeIndex);
      if (lineEl.classList.contains("active") !== isNowActive) {
        lineEl.classList.toggle("active", isNowActive);
        if (isNowActive) {
          lineEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  }

  // Update in Fullscreen Lyrics Mode
  if (fullscreenOverlay.classList.contains("active") && state.fsMode === "lyrics" && fsLyricsLines) {
    const fsLines = fsLyricsLines.querySelectorAll(".fs-lyric-line");
    fsLines.forEach((lineEl, idx) => {
      const isNowActive = (idx === activeIndex);
      if (lineEl.classList.contains("active") !== isNowActive) {
        lineEl.classList.toggle("active", isNowActive);
        if (isNowActive) {
          lineEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  }
}

// ==========================================================================
// 7. FULLSCREEN NOW PLAYING OVERLAY
// ==========================================================================

function openFullscreen() {
  const song = state.currentSong || (window.Playback && typeof window.Playback.getState === "function" ? window.Playback.getState().currentSong : null) || window.currentSong;
  if (!song) {
    if (typeof showToast === "function") showToast("Select a song to expand Now Playing");
    return;
  }
  state.currentSong = song;

  state.lastFocusedElement = document.activeElement;
  fullscreenOverlay.classList.add("active");
  fullscreenOverlay.setAttribute("aria-hidden", "false");
  const expandBtn = document.getElementById("np-expand");
  if (expandBtn) expandBtn.setAttribute("aria-expanded", "true");

  // Try Native Fullscreen API
  if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {
      // Fallback overlay mode gracefully continues
    });
  }

  // Ensure state and elements are synced
  const durSecs = getTrackDurationSeconds(song);
  const formattedDur = formatTime(durSecs);
  if (fsCoverArt) fsCoverArt.src = song.cover || "";
  if (fsSongTitle) fsSongTitle.textContent = song.title || "Select a track";
  if (fsSongArtist) fsSongArtist.textContent = song.artist || "AuraWave";
  if (fsTotalDuration) fsTotalDuration.textContent = formattedDur;
  if (fsBgBlur && song.cover) fsBgBlur.style.backgroundImage = `url("${song.cover}")`;
  if (fsPlaylistName) fsPlaylistName.textContent = state.activePlaylist ? state.activePlaylist.title : "Today's Top Hits";
  if (fsCurrentTime && audio) fsCurrentTime.textContent = formatTime(audio.currentTime || 0);
  if (fsProgressFill && audio && Number.isFinite(audio.duration) && audio.duration > 0) {
    const pct = Math.min(100, Math.max(0, (audio.currentTime / audio.duration) * 100));
    fsProgressFill.style.width = `${pct}%`;
    if (fsProgressThumb) fsProgressThumb.style.left = `${pct}%`;
  }
  updateHeartButtons(song.id);
  renderFullscreenLyrics(song);
  updatePlayPauseUI(window.Playback && typeof window.Playback.getState === "function" ? window.Playback.getState().isPlaying : state.isPlaying);

  // Focus close button inside fullscreen overlay
  if (fsCloseBtn) fsCloseBtn.focus();
}

function closeFullscreen() {
  fullscreenOverlay.classList.remove("active");
  fullscreenOverlay.setAttribute("aria-hidden", "true");
  const expandBtn = document.getElementById("np-expand");
  if (expandBtn) expandBtn.setAttribute("aria-expanded", "false");

  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }

  if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
    state.lastFocusedElement.focus();
  }
}

function toggleFsMode() {
  state.fsMode = (state.fsMode === "cover") ? "lyrics" : "cover";
  if (state.fsMode === "lyrics") {
    fsCoverMode.style.display = "none";
    fsLyricsMode.style.display = "flex";
    fsModeBtn.classList.add("active");
    fsModeText.textContent = "Cover Art";
    updateSyncedLyrics(audio.currentTime);
  } else {
    fsCoverMode.style.display = "flex";
    fsLyricsMode.style.display = "none";
    fsModeBtn.classList.remove("active");
    fsModeText.textContent = "Lyrics";
  }
}

if (barFullscreenBtn) barFullscreenBtn.addEventListener("click", openFullscreen);
if (fsCloseBtn) fsCloseBtn.addEventListener("click", closeFullscreen);
if (fsModeBtn) fsModeBtn.addEventListener("click", toggleFsMode);

// Trap focus inside Fullscreen Overlay when open
fullscreenOverlay.addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    const focusables = fullscreenOverlay.querySelectorAll('button:not([disabled]), [role="slider"]:not([disabled]), input:not([disabled]), [tabindex="0"]');
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  } else if (e.key === "Escape") {
    e.preventDefault();
    closeFullscreen();
  }
});

// Dynamic Background Gradient
function updateDynamicGradient(hexColor) {
  dynamicGradientBg.style.background = `linear-gradient(180deg, ${hexColor}66 0%, rgba(16, 18, 28, 0) 100%)`;
}

// Media Session API
// updateMediaSession replaced by enhanced version below

// Right Panel Toggle
barPanelToggleBtn.addEventListener("click", () => {
  setRightPanelOpen(!isRightPanelOpen());
});

rightPanelCloseBtn.addEventListener("click", () => {
  setRightPanelOpen(false);
});

window.addEventListener("resize", () => {
  if (!rightPanel || !appLayout) return;
  if (window.innerWidth > 1099 && rightPanel.classList.contains("drawer-open")) {
    setRightPanelOpen(true);
  } else if (barPanelToggleBtn) {
    const isOpen = isRightPanelOpen();
    barPanelToggleBtn.setAttribute("aria-pressed", String(isOpen));
    barPanelToggleBtn.classList.toggle("active", isOpen);
  }
});

// ==========================================================================
// VIEWS RENDERING: HOME, SEARCH, PLAYLIST, & LIBRARY
// ==========================================================================

// 1. TIME-OF-DAY GREETING ENGINE
function getTimeGreeting() {
  const hour = new Date().getHours();
  let greeting;
  if (hour >= 5 && hour < 12) {
    greeting = "Good morning";
  } else if (hour >= 12 && hour < 17) {
    greeting = "Good afternoon";
  } else if (hour >= 17 && hour < 22) {
    greeting = "Good evening";
  } else {
    // 22:00 to 4:59
    greeting = "Good night";
  }

  const name = getAuthenticatedUserName();
  return name ? `${greeting}, ${name}` : greeting;
}

function getAuthenticatedUserName() {
  const authUser = window.AuraAuth && typeof window.AuraAuth.getUser === "function" ? window.AuraAuth.getUser() : null;
  if (authUser && authUser.name) return String(authUser.name).trim();
  return (state.userProfileName || "").trim();
}

function syncDisplayNameEverywhere(overrideName) {
  const resolved = (overrideName !== undefined ? String(overrideName).trim() : getAuthenticatedUserName());
  if (!resolved) return;
  state.userProfileName = resolved;

  const profileUsernameEl = document.querySelector(".profile-username");
  if (profileUsernameEl) profileUsernameEl.textContent = resolved;
  const userNameEl = document.querySelector(".menu-item-header .user-name");
  if (userNameEl) userNameEl.textContent = resolved;
  document.querySelectorAll(".hero-user-name").forEach((el) => {
    el.textContent = resolved;
  });
  const greetingEl = document.getElementById("greeting-heading");
  if (greetingEl) greetingEl.textContent = getTimeGreeting();
}

// Check and refresh greeting automatically every minute if hour rolls over
setInterval(() => {
  const greetingEl = document.getElementById("greeting-heading");
  if (greetingEl && state.currentView === "home") {
    greetingEl.textContent = getTimeGreeting();
  }
}, 60000);

// Playlist Recent Usage Tracker
function recordRecentPlaylist(playlistId) {
  if (!playlistId) return;
  state.recentPlaylists = [playlistId, ...state.recentPlaylists.filter(id => id !== playlistId)].slice(0, 8);
  storage.set("recent_playlists", state.recentPlaylists);
}

// 1. HOME VIEW
function renderHomeView() {
  // When AuraRouter + HomeView manages #home, never overwrite HomeView's quick-access grid
  if (window.AuraRouter && document.getElementById("router-view-container")) {
    return;
  }

  const viewHomeEl = document.getElementById("view-home");
  if (!viewHomeEl) return;

  // Update Greeting Heading
  const greetingEl = viewHomeEl.querySelector("#greeting-heading");
  if (greetingEl) {
    greetingEl.textContent = getTimeGreeting();
  }

  // Quick Access Grid of Playlists
  const quickGrid = viewHomeEl.querySelector("#quick-access-grid");
  if (!quickGrid) return;
  const allPlaylists = getAllPlaylists();
  
  // Fill from recent playlists in localStorage; fallback to default playlists
  const recentPlObjects = state.recentPlaylists
    .map(id => allPlaylists.find(p => p.id === id))
    .filter(Boolean);

  const combinedPlaylists = [...recentPlObjects];
  allPlaylists.forEach(pl => {
    if (!combinedPlaylists.some(p => p.id === pl.id)) {
      combinedPlaylists.push(pl);
    }
  });

  const displayPlaylists = combinedPlaylists.slice(0, 6);

  quickGrid.innerHTML = displayPlaylists.map(pl => `
    <div class="quick-card" data-playlist-id="${pl.id}" data-color="${pl.dominantColor || '#8b5cf6'}">
      <img src="${pl.cover}" alt="${pl.title}" class="quick-thumb">
      <span class="quick-title">${pl.title}</span>
      <button type="button" class="quick-play-btn" aria-label="Play ${pl.title}">
        <i class="fa-solid fa-play"></i>
      </button>
    </div>
  `).join("");

  quickGrid.querySelectorAll(".quick-card").forEach(card => {
    const plId = card.getAttribute("data-playlist-id");
    const plColor = card.getAttribute("data-color") || "#8b5cf6";
    const pl = allPlaylists.find(p => p.id === plId);

    // Hover background gradient sampling
    card.addEventListener("mouseenter", () => {
      updateDynamicGradient(plColor);
    });

    // Clicking tile opens playlist page
    card.addEventListener("click", (e) => {
      if (e.target.closest(".quick-play-btn")) {
        // Clicking play button plays playlist immediately without opening page
        e.stopPropagation();
        recordRecentPlaylist(plId);
        playPlaylistImmediately(pl);
      } else {
        recordRecentPlaylist(plId);
        navigateTo("playlist", pl);
      }
    });
  });

  // Reset gradient on quick grid mouse leave if song is playing
  quickGrid.addEventListener("mouseleave", () => {
    if (state.currentSong) {
      updateDynamicGradient(state.currentSong.dominantColor || "#8b5cf6");
    }
  });

  // ROW 1: "Made for You" (Curated Daily Mixes)
  renderShelfRow("row-made-for-you", MADE_FOR_YOU_MIXES, "mix");

  // ROW 2: "Recently Played" (From user's play history in localStorage)
  const recentSongs = state.recentlyPlayed.map(getSongById).filter(Boolean);
  const recentRow = document.getElementById("row-recently-played");
  if (recentSongs.length === 0) {
    recentRow.innerHTML = `
      <div class="empty-shelf-msg">
        <i class="fa-solid fa-clock-rotate-left"></i>
        <span>Play something to see your recently played songs here!</span>
      </div>
    `;
  } else {
    renderShelfRow("row-recently-played", recentSongs, "song");
  }

  // ROW 3: "Popular" (Most played songs using localStorage play counter)
  const popularSongs = [...SAMPLE_SONGS].sort((a, b) => {
    const countA = state.playCounts[a.id] || a.defaultPlayCount || 0;
    const countB = state.playCounts[b.id] || b.defaultPlayCount || 0;
    return countB - countA;
  });
  renderShelfRow("row-popular", popularSongs, "song");

  // ROW 4: "New Releases" (Sorted by releaseDate descending)
  const newReleases = [...SAMPLE_SONGS].sort((a, b) => {
    return new Date(b.releaseDate || 0) - new Date(a.releaseDate || 0);
  });
  renderShelfRow("row-new-releases", newReleases, "song");

  // Setup Arrow Buttons for Smooth Horizontal Scrolling
  setupShelfArrows();
}

function renderShelfRow(containerId, items, type = "song") {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (type === "mix") {
    container.innerHTML = items.map(mix => `
      <div class="music-card" data-mix-id="${mix.id}">
        <div class="card-cover-wrap">
          <img src="${mix.cover}" alt="${escapeHtml(mix.title)}" class="card-cover-img" loading="lazy">
          <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(mix.title)}">
            <i class="fa-solid fa-play"></i>
          </button>
        </div>
        <span class="card-title">${escapeHtml(mix.title)}</span>
        <span class="card-subtitle">${escapeHtml(mix.subtitle)}</span>
      </div>
    `).join("");

    container.querySelectorAll(".music-card").forEach(card => {
      card.addEventListener("click", (e) => {
        const mixId = card.getAttribute("data-mix-id");
        const mix = MADE_FOR_YOU_MIXES.find(m => m.id === mixId);
        if (e.target.closest(".card-play-btn")) {
          playPlaylistImmediately(mix);
        } else {
          navigateTo("playlist", mix);
        }
      });
    });
  } else {
    // Songs
    container.innerHTML = items.map(song => `
      <div class="music-card" data-song-id="${song.id}">
        <div class="card-cover-wrap">
          <img src="${song.cover}" alt="${escapeHtml(song.title)}" class="card-cover-img" loading="lazy">
          <button type="button" class="card-heart-btn ${isLiked(song.id) ? 'liked' : ''}" data-song-id="${song.id}" aria-label="${isLiked(song.id) ? 'Unlike' : 'Like'}" title="${isLiked(song.id) ? 'Remove from Liked Songs' : 'Save to Liked Songs'}">
            <i class="fa-${isLiked(song.id) ? 'solid' : 'regular'} fa-heart"></i>
          </button>
          <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(song.title)}">
            <i class="fa-solid fa-play"></i>
          </button>
        </div>
        <span class="card-title">${escapeHtml(song.title)}</span>
        <span class="card-subtitle">${escapeHtml(song.artist)} • ${escapeHtml(song.album || "")}</span>
      </div>
    `).join("");

    container.querySelectorAll(".music-card").forEach(card => {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".card-heart-btn")) return;
        const songId = Number(card.getAttribute("data-song-id"));
        const song = getSongById(songId);
        if (song) loadAndPlaySong(song);
      });

      card.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        const songId = Number(card.getAttribute("data-song-id"));
        openContextMenu(e.clientX, e.clientY, songId);
      });
    });
  }
}

// Arrow Buttons for Row Navigation
function setupShelfArrows() {
  document.querySelectorAll(".shelf-arrow").forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const targetId = btn.getAttribute("data-target");
      const row = document.getElementById(targetId);
      if (!row) return;

      const isLeft = btn.classList.contains("shelf-arrow-left");
      const scrollDistance = row.clientWidth * 0.75;

      row.scrollBy({
        left: isLeft ? -scrollDistance : scrollDistance,
        behavior: "smooth"
      });
    };
  });
}

function playPlaylistImmediately(playlist) {
  if (!playlist || playlist.songIds.length === 0) return;
  recordRecentPlaylist(playlist.id);
  state.queue = [...playlist.songIds];
  storage.set("queue", state.queue);

  const firstPlayable = findNextPlayableIndex(-1, 1);
  if (firstPlayable === null) {
    showToast('No playable songs in this list.', { type: 'error', key: 'none-playable' });
    return;
  }
  state.queueIndex = firstPlayable;
  loadAndPlaySong(getSongById(state.queue[firstPlayable]));
}

// 2. SEARCH VIEW (Comprehensive Real-Time Search, Multi-Word, Ranked Groups, Categories & Recents)

let SEARCH_INDEX = [];
let searchDebounceTimeout = null;

// Normalization: Lowercase, Accent removal, and Whitespace trimming
function normalizeStr(str) {
  if (!str) return "";
  return str
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

// (escapeHtml is defined globally above to avoid duplication)

// Highlight occurrences of query words with <mark class="search-highlight">
function highlightMatch(text, query) {
  if (!text || !query) return escapeHtml(text || "");
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return escapeHtml(text);

  let safe = escapeHtml(text);
  words.forEach(w => {
    const escapedWord = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    try {
      const regex = new RegExp(`(${escapedWord})`, "gi");
      safe = safe.replace(regex, '<mark class="search-highlight">$1</mark>');
    } catch (e) {}
  });
  return safe;
}

// Build Search Index Once at Startup
function buildSearchIndex() {
  const index = [];

  // 1. Songs
  SAMPLE_SONGS.forEach(song => {
    index.push({
      type: "song",
      id: song.id,
      entity: song,
      title: song.title,
      artist: song.artist,
      album: song.album,
      genre: song.genre || "",
      allText: normalizeStr(`${song.title} ${song.artist} ${song.album} ${song.genre || ""}`)
    });
  });

  // 2. Playlists
  getAllPlaylists().forEach(pl => {
    index.push({
      type: "playlist",
      id: pl.id,
      entity: pl,
      title: pl.title,
      description: pl.description || "",
      allText: normalizeStr(`${pl.title} ${pl.description || ""}`)
    });
  });

  // 3. Derived Albums
  getDerivedAlbums().forEach(album => {
    index.push({
      type: "album",
      id: album.id,
      entity: album,
      title: album.title,
      artist: album.artist,
      allText: normalizeStr(`${album.title} ${album.artist}`)
    });
  });

  // 4. Derived Artists
  getDerivedArtists().forEach(artist => {
    index.push({
      type: "artist",
      id: artist.id,
      entity: artist,
      title: artist.name,
      name: artist.name,
      allText: normalizeStr(artist.name)
    });
  });

  SEARCH_INDEX = index;
}

// Multi-Word Match and Ranking Algorithm
function rankResults(rawQuery) {
  if (!rawQuery) return { topResult: null, songs: [], artists: [], albums: [], playlists: [], totalCount: 0 };
  const q = rawQuery.slice(0, 100);
  const normQ = normalizeStr(q);
  if (!normQ) return { topResult: null, songs: [], artists: [], albums: [], playlists: [], totalCount: 0 };

  const words = normQ.split(" ").filter(Boolean);
  const scored = [];

  // Ensure index is ready
  if (SEARCH_INDEX.length === 0) buildSearchIndex();

  SEARCH_INDEX.forEach(item => {
    // Multi-word query: Every word must match somewhere in allText
    const allWordsMatch = words.every(w => item.allText.includes(w));
    if (!allWordsMatch) return;

    let score = 0;
    const normTitle = normalizeStr(item.title || item.name || "");
    const normArtist = normalizeStr(item.artist || "");
    const normAlbum = normalizeStr(item.album || "");

    // 1. Exact match on title/name
    if (normTitle === normQ) score += 100;
    else if (normArtist === normQ) score += 90;
    // 2. Starts with entire query
    else if (normTitle.startsWith(normQ)) score += 60;
    else if (normArtist.startsWith(normQ)) score += 50;
    // 3. Word in title starts with query
    else if (normTitle.split(" ").some(w => w.startsWith(normQ))) score += 35;
    // 4. Contains query
    else if (normTitle.includes(normQ)) score += 20;
    else if (normArtist.includes(normQ)) score += 15;
    else if (normAlbum.includes(normQ)) score += 12;
    else score += 8;

    // Word exact matches bonus
    if (words.some(w => normTitle.split(" ").includes(w))) score += 10;

    scored.push({ ...item, score });
  });

  // Sort descending by score
  scored.sort((a, b) => b.score - a.score);

  const songs = scored.filter(i => i.type === "song").map(i => i.entity);
  const artists = scored.filter(i => i.type === "artist").map(i => i.entity);
  const albums = scored.filter(i => i.type === "album").map(i => i.entity);
  const playlists = scored.filter(i => i.type === "playlist").map(i => i.entity);

  const topResult = scored.length > 0 ? scored[0] : null;
  const totalCount = scored.length;

  return { topResult, songs, artists, albums, playlists, totalCount };
}

// Recent Searches Management
function renderRecentSearches() {
  if (!searchRecentSection || !searchRecentList) return;
  const searches = state.recentSearches || [];
  if (searches.length === 0) {
    searchRecentSection.style.display = "none";
    return;
  }

  searchRecentSection.style.display = "flex";
  searchRecentList.innerHTML = searches.map((q, idx) => `
    <div class="recent-search-pill" data-recent-query="${escapeHtml(q)}" data-idx="${idx}" tabindex="0" role="button" aria-label="Search for ${escapeHtml(q)}">
      <i class="fa-solid fa-clock-rotate-left recent-icon"></i>
      <span>${escapeHtml(q)}</span>
      <button type="button" class="btn-remove-recent" data-idx="${idx}" aria-label="Remove ${escapeHtml(q)} from recent searches">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
  `).join("");

  searchRecentList.querySelectorAll(".recent-search-pill").forEach(pill => {
    pill.addEventListener("click", (e) => {
      if (e.target.closest(".btn-remove-recent")) return;
      const q = pill.getAttribute("data-recent-query");
      setSearchQuery(q);
    });

    pill.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (!e.target.closest(".btn-remove-recent")) {
          e.preventDefault();
          const q = pill.getAttribute("data-recent-query");
          setSearchQuery(q);
        }
      }
    });
  });

  searchRecentList.querySelectorAll(".btn-remove-recent").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const idx = Number(btn.getAttribute("data-idx"));
      removeRecentSearch(idx);
    });
  });
}

function saveRecentSearch(query) {
  if (!query) return;
  const q = query.trim().slice(0, 50);
  if (!q) return;

  state.recentSearches = state.recentSearches.filter(item => item.toLowerCase() !== q.toLowerCase());
  state.recentSearches.unshift(q);
  if (state.recentSearches.length > 8) state.recentSearches = state.recentSearches.slice(0, 8);
  storage.set("recent_searches", state.recentSearches);
  renderRecentSearches();
}

function removeRecentSearch(idx) {
  state.recentSearches.splice(idx, 1);
  storage.set("recent_searches", state.recentSearches);
  renderRecentSearches();
}

function clearAllRecentSearches() {
  state.recentSearches = [];
  storage.set("recent_searches", []);
  renderRecentSearches();
}

if (btnClearRecentAll) {
  btnClearRecentAll.addEventListener("click", clearAllRecentSearches);
}

// Browse Categories
function renderBrowseCategories() {
  const categoryGrid = document.getElementById("category-cards-grid");
  if (!categoryGrid) return;

  categoryGrid.innerHTML = BROWSE_CATEGORIES.map(cat => `
    <div class="category-card" style="background: ${cat.color};" data-cat-id="${cat.id}" tabindex="0" role="button" aria-label="Explore ${cat.name} music">
      <span class="category-card-name">${cat.name}</span>
      <img src="${cat.image}" alt="" class="category-card-img" loading="lazy">
    </div>
  `).join("");

  categoryGrid.querySelectorAll(".category-card").forEach((card, idx) => {
    const cat = BROWSE_CATEGORIES[idx];
    card.addEventListener("click", () => openCategoryPage(cat));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCategoryPage(cat);
      }
    });
  });
}

// Category Page Detail
function openCategoryPage(cat) {
  if (!cat) return;
  const matchingSongs = SAMPLE_SONGS.filter(s =>
    (s.genre && s.genre.toLowerCase() === cat.genreTag.toLowerCase()) ||
    (s.title && s.title.toLowerCase().includes(cat.name.toLowerCase())) ||
    (s.album && s.album.toLowerCase().includes(cat.name.toLowerCase()))
  );

  const songIds = matchingSongs.map(s => s.id);
  if (songIds.length < 3) {
    SAMPLE_SONGS.forEach(s => {
      if (songIds.length < 5 && !songIds.includes(s.id)) songIds.push(s.id);
    });
  }

  const categoryPlaylist = {
    id: `cat-${cat.id}`,
    title: cat.name,
    type: "Category",
    genre: cat.genreTag,
    description: `Essential ${cat.name} tracks, top curated mixes, and soundscapes.`,
    cover: cat.image,
    dominantColor: cat.color,
    songIds: songIds
  };
  navigateTo("playlist", categoryPlaylist);
}

// Programmatic Search Query Setter
function setSearchQuery(q) {
  state.searchQuery = q || "";
  state.lastSessionSearchQuery = state.searchQuery;
  if (topSearchInput) topSearchInput.value = state.searchQuery;
  if (mobileSearchInput) mobileSearchInput.value = state.searchQuery;
  if (searchClearBtn) searchClearBtn.style.display = state.searchQuery.trim() ? "flex" : "none";

  if (window.AuraRouter) {
    const trimmed = state.searchQuery.trim();
    const targetHash = trimmed ? `#search/${encodeURIComponent(trimmed)}` : "#search";
    if (window.AuraRouter.getCurrentRoute && window.AuraRouter.getCurrentRoute() === "search") {
      const pageInput = document.getElementById("search-page-input");
      if (pageInput && pageInput.value !== state.searchQuery) {
        pageInput.value = state.searchQuery;
        pageInput.dispatchEvent(new Event("input", { bubbles: true }));
      } else if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    } else {
      window.location.hash = targetHash;
    }
    return;
  }

  if (state.currentView !== "search") {
    navigateTo("search");
  } else {
    renderSearchView();
  }
}

// Main Search View Render
function renderSearchView() {
  const rawQ = (topSearchInput ? topSearchInput.value : "") || (mobileSearchInput ? mobileSearchInput.value : "");
  state.searchQuery = rawQ.trim();
  state.lastSessionSearchQuery = state.searchQuery;

  // Sync inputs
  if (topSearchInput && topSearchInput.value !== rawQ) topSearchInput.value = rawQ;
  if (mobileSearchInput && mobileSearchInput.value !== rawQ) mobileSearchInput.value = rawQ;

  const hasQuery = Boolean(state.searchQuery);
  if (searchClearBtn) searchClearBtn.style.display = hasQuery ? "flex" : "none";
  if (mobileSearchClearBtn) mobileSearchClearBtn.style.display = hasQuery ? "flex" : "none";

  // URL Hash Sync
  try {
    const newHash = hasQuery ? `#search?q=${encodeURIComponent(state.searchQuery)}` : "#search";
    if (window.location.hash !== newHash) {
      history.replaceState(null, "", newHash);
    }
  } catch (e) {}

  const browseSection = document.getElementById("search-browse-section");
  const resultsSection = document.getElementById("search-results-section");

  // Filter Chips Bar Visibility
  if (searchFilterChipsBar) {
    searchFilterChipsBar.style.display = hasQuery ? "flex" : "none";
  }

  // When empty: show browse categories & recent searches
  if (!hasQuery) {
    if (browseSection) browseSection.style.display = "flex";
    if (resultsSection) resultsSection.style.display = "none";
    if (searchSkeletonLoader) searchSkeletonLoader.style.display = "none";
    renderBrowseCategories();
    renderRecentSearches();
    return;
  }

  // When non-empty: hide browse categories and recent searches
  if (browseSection) browseSection.style.display = "none";
  if (searchRecentSection) searchRecentSection.style.display = "none";

  // Brief skeleton loader
  if (searchSkeletonLoader) searchSkeletonLoader.style.display = "block";
  if (resultsSection) resultsSection.style.display = "none";

  clearTimeout(searchDebounceTimeout);
  searchDebounceTimeout = setTimeout(() => {
    if (searchSkeletonLoader) searchSkeletonLoader.style.display = "none";
    if (resultsSection) resultsSection.style.display = "flex";
    executeSearchResultsDisplay(state.searchQuery);
  }, 150);
}

// Render Results Groupings & Ranking
function executeSearchResultsDisplay(query) {
  const results = rankResults(query);

  // Screen Reader polite announcement
  if (searchAriaAnnouncer) {
    searchAriaAnnouncer.textContent = `${results.totalCount} results found for ${query}`;
  }

  // Handle No Results Found
  if (results.totalCount === 0) {
    if (searchAllGroups) searchAllGroups.style.display = "none";
    if (searchFilteredView) searchFilteredView.style.display = "none";
    if (noResultsState) {
      noResultsState.style.display = "flex";
      if (noResultsQuery) noResultsQuery.textContent = query;
      if (btnClearNoResults) {
        btnClearNoResults.onclick = () => {
          setSearchQuery("");
          if (topSearchInput) topSearchInput.focus();
        };
      }
    }
    return;
  }

  if (noResultsState) noResultsState.style.display = "none";

  // Single Filter View (when chip != "all")
  if (state.searchFilter !== "all") {
    if (searchAllGroups) searchAllGroups.style.display = "none";
    if (searchFilteredView) {
      searchFilteredView.style.display = "flex";
      renderFilteredSearchCategory(state.searchFilter, results, query);
    }
    return;
  }

  // Default "All" view with Top Result, Songs, Artists, Albums, Playlists
  if (searchFilteredView) searchFilteredView.style.display = "none";
  if (searchAllGroups) searchAllGroups.style.display = "block";

  // 1. TOP RESULT CARD
  if (searchTopResultCard && results.topResult) {
    const tr = results.topResult;
    const isSong = tr.type === "song";
    const isArtist = tr.type === "artist";
    const isAlbum = tr.type === "album";
    const isPlaylist = tr.type === "playlist";

    let badgeText = "Song";
    let subtitle = "";
    let cover = "";

    if (isSong) {
      badgeText = "Song";
      subtitle = `${tr.entity.artist} • ${tr.entity.album}`;
      cover = tr.entity.cover;
    } else if (isArtist) {
      badgeText = "Artist";
      subtitle = tr.entity.listeners || "Popular Artist";
      cover = tr.entity.cover;
    } else if (isAlbum) {
      badgeText = "Album";
      subtitle = `${tr.entity.artist} • ${tr.entity.year || "2026"}`;
      cover = tr.entity.cover;
    } else if (isPlaylist) {
      badgeText = "Playlist";
      subtitle = `${tr.entity.songIds.length} songs`;
      cover = tr.entity.cover;
    }

    const titleHighlighted = highlightMatch(tr.title || tr.name, query);

    searchTopResultCard.className = `top-result-card ${isArtist ? "artist" : ""}`;
    searchTopResultCard.innerHTML = `
      <div class="top-result-thumb-wrap">
        <img src="${cover}" alt="" class="top-result-thumb" loading="lazy">
      </div>
      <h3 class="top-result-title">${titleHighlighted}</h3>
      <div class="top-result-meta-row">
        <span class="top-result-badge">${badgeText}</span>
        <span class="top-result-sub">${escapeHtml(subtitle)}</span>
      </div>
      <button type="button" class="top-result-play-btn" aria-label="Play ${escapeHtml(tr.title || tr.name)}">
        <i class="fa-solid fa-play"></i>
      </button>
    `;

    // Click on Top Result Card opens the item
    searchTopResultCard.onclick = (e) => {
      saveRecentSearch(query);
      if (e.target.closest(".top-result-play-btn")) {
        playTopResultItem(tr);
      } else {
        openTopResultItem(tr);
      }
    };
  }

  // 2. SONGS (Up to 5)
  if (searchSongsList) {
    const songsToShow = results.songs.slice(0, 5);
    const songsSection = document.getElementById("search-songs-col");
    if (songsSection) songsSection.style.display = songsToShow.length > 0 ? "block" : "none";

    searchSongsList.innerHTML = songsToShow.map((song, idx) => {
      const isPlaying = state.currentSong?.id === song.id && state.isPlaying;
      const titleHl = highlightMatch(song.title, query);
      const isLiked = state.likedSongs.has(song.id);

      return `
        <div class="song-row ${isPlaying ? "playing" : ""}" data-song-id="${song.id}" data-idx="${idx}" tabindex="0" role="button">
          <div class="col-num row-num-cell">
            <span class="row-index">${idx + 1}</span>
            <i class="fa-solid fa-play row-play-icon"></i>
            <div class="table-eq-bars" aria-hidden="true" style="display: ${isPlaying ? "flex" : "none"};">
              <span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span>
            </div>
          </div>
          <div class="col-title">
            <div class="row-title-cell">
              <img src="${song.cover}" alt="" class="row-thumb" loading="lazy">
              <div class="row-title-wrap">
                <span class="row-title">${titleHl}</span>
                <span class="row-artist">${escapeHtml(song.artist)}</span>
              </div>
            </div>
          </div>
          <span class="col-time" data-duration-song-id="${song.id}">${formatTime(getTrackDurationSeconds(song))}</span>
          <button type="button" class="ctrl-icon-btn song-row-heart" data-song-id="${song.id}" aria-label="${isLiked ? "Remove from Liked Songs" : "Save to Liked Songs"}">
            <i class="${isLiked ? "fa-solid fa-heart text-red" : "fa-regular fa-heart"}"></i>
          </button>
          <button type="button" class="ctrl-icon-btn song-row-more" data-song-id="${song.id}" aria-label="More options for ${escapeHtml(song.title)}">
            <i class="fa-solid fa-ellipsis"></i>
          </button>
        </div>
      `;
    }).join("");

    // Attach listeners on song rows
    searchSongsList.querySelectorAll(".song-row").forEach(row => {
      const songId = Number(row.getAttribute("data-song-id"));
      const song = getSongById(songId);

      row.addEventListener("click", (e) => {
        if (e.target.closest(".song-row-heart") || e.target.closest(".song-row-more")) return;
        saveRecentSearch(query);

        if (state.currentSong?.id === songId) {
          togglePlayPause();
        } else {
          state.queue = results.songs.map(s => s.id);
          state.queueIndex = results.songs.findIndex(s => s.id === songId);
          storage.set("queue", state.queue);
          loadAndPlaySong(song);
          showToast(`Playing "${song.title}"`);
        }
      });

      const heartBtn = row.querySelector(".song-row-heart");
      if (heartBtn) {
        heartBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleLikeSong(songId);
          const nowLiked = state.likedSongs.has(songId);
          heartBtn.innerHTML = `<i class="${nowLiked ? "fa-solid fa-heart text-red" : "fa-regular fa-heart"}"></i>`;
        });
      }

      const moreBtn = row.querySelector(".song-row-more");
      if (moreBtn) {
        moreBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const rect = moreBtn.getBoundingClientRect();
          openContextMenu(rect.left, rect.bottom + 5, songId, null, null, null);
        });
      }

      row.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        openContextMenu(e.clientX, e.clientY, songId, null, null, null);
      });
    });

    // "Show all" songs button
    if (btnShowAllSongs) {
      btnShowAllSongs.style.display = results.songs.length > 5 ? "inline-block" : "none";
      btnShowAllSongs.onclick = () => {
        state.searchFilter = "songs";
        updateSearchFilterChipsUI();
        renderSearchView();
      };
    }
  }

  // 3. ARTISTS ROW
  if (searchArtistsSection && searchArtistsRow) {
    if (results.artists.length === 0) {
      searchArtistsSection.style.display = "none";
    } else {
      searchArtistsSection.style.display = "block";
      searchArtistsRow.innerHTML = results.artists.slice(0, 6).map(artist => `
        <div class="music-card artist-card" data-artist-id="${artist.id}" tabindex="0" role="button">
          <div class="card-cover-wrap">
            <img src="${artist.cover}" alt="${escapeHtml(artist.name)}" class="card-cover-img" loading="lazy">
            <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(artist.name)}">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
          <span class="card-title">${highlightMatch(artist.name, query)}</span>
          <span class="card-subtitle">Artist</span>
        </div>
      `).join("");

      searchArtistsRow.querySelectorAll(".music-card").forEach((card, idx) => {
        const artist = results.artists[idx];
        card.addEventListener("click", (e) => {
          saveRecentSearch(query);
          if (e.target.closest(".card-play-btn")) {
            playPlaylistImmediately({ id: artist.id, songIds: artist.songIds });
            showToast(`Playing ${artist.name}`);
          } else {
            openLibraryItem(artist);
          }
        });
      });
    }
  }

  // 4. ALBUMS ROW
  if (searchAlbumsSection && searchAlbumsRow) {
    if (results.albums.length === 0) {
      searchAlbumsSection.style.display = "none";
    } else {
      searchAlbumsSection.style.display = "block";
      searchAlbumsRow.innerHTML = results.albums.slice(0, 6).map(album => `
        <div class="music-card" data-album-id="${album.id}" tabindex="0" role="button">
          <div class="card-cover-wrap">
            <img src="${album.cover}" alt="${escapeHtml(album.title)}" class="card-cover-img" loading="lazy">
            <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(album.title)}">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
          <span class="card-title">${highlightMatch(album.title, query)}</span>
          <span class="card-subtitle">${escapeHtml(album.artist)} • ${album.year || "2026"}</span>
        </div>
      `).join("");

      searchAlbumsRow.querySelectorAll(".music-card").forEach((card, idx) => {
        const album = results.albums[idx];
        card.addEventListener("click", (e) => {
          saveRecentSearch(query);
          if (e.target.closest(".card-play-btn")) {
            playPlaylistImmediately({ id: album.id, songIds: album.songIds });
            showToast(`Playing "${album.title}"`);
          } else {
            openLibraryItem(album);
          }
        });
      });
    }
  }

  // 5. PLAYLISTS ROW
  if (searchPlaylistsSection && searchPlaylistsRow) {
    if (results.playlists.length === 0) {
      searchPlaylistsSection.style.display = "none";
    } else {
      searchPlaylistsSection.style.display = "block";
      searchPlaylistsRow.innerHTML = results.playlists.slice(0, 6).map(pl => `
        <div class="music-card" data-pl-id="${pl.id}" tabindex="0" role="button">
          <div class="card-cover-wrap">
            <img src="${pl.cover}" alt="${escapeHtml(pl.title)}" class="card-cover-img" loading="lazy">
            <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(pl.title)}">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
          <span class="card-title">${highlightMatch(pl.title, query)}</span>
          <span class="card-subtitle">Playlist • ${pl.songIds.length} songs</span>
        </div>
      `).join("");

      searchPlaylistsRow.querySelectorAll(".music-card").forEach((card, idx) => {
        const pl = results.playlists[idx];
        card.addEventListener("click", (e) => {
          saveRecentSearch(query);
          if (e.target.closest(".card-play-btn")) {
            playPlaylistImmediately(pl);
            showToast(`Playing "${pl.title}"`);
          } else {
            navigateTo("playlist", pl);
          }
        });
      });
    }
  }
}

// Filtered Group View (Songs / Artists / Albums / Playlists)
function renderFilteredSearchCategory(filterKey, results, query) {
  if (!searchFilteredContent || !searchFilteredHeading) return;

  if (filterKey === "songs") {
    searchFilteredHeading.textContent = `Songs (${results.songs.length})`;
    searchFilteredContent.innerHTML = `
      <div class="search-songs-list" role="list">
        ${results.songs.map((song, idx) => {
          const isPlaying = state.currentSong?.id === song.id && state.isPlaying;
          const titleHl = highlightMatch(song.title, query);
          const isLiked = state.likedSongs.has(song.id);

          return `
            <div class="song-row ${isPlaying ? "playing" : ""}" data-song-id="${song.id}" data-idx="${idx}" tabindex="0" role="button">
              <div class="col-num row-num-cell">
                <span class="row-index">${idx + 1}</span>
                <i class="fa-solid fa-play row-play-icon"></i>
                <div class="table-eq-bars" aria-hidden="true" style="display: ${isPlaying ? "flex" : "none"};">
                  <span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span>
                </div>
              </div>
              <div class="col-title">
                <div class="row-title-cell">
                  <img src="${song.cover}" alt="" class="row-thumb" loading="lazy">
                  <div class="row-title-wrap">
                    <span class="row-title">${titleHl}</span>
                    <span class="row-artist">${escapeHtml(song.artist)} • ${escapeHtml(song.album)}</span>
                  </div>
                </div>
              </div>
              <span class="col-time" data-duration-song-id="${song.id}">${formatTime(getTrackDurationSeconds(song))}</span>
              <button type="button" class="ctrl-icon-btn song-row-heart" data-song-id="${song.id}" aria-label="Like">
                <i class="${isLiked ? "fa-solid fa-heart text-red" : "fa-regular fa-heart"}"></i>
              </button>
              <button type="button" class="ctrl-icon-btn song-row-more" data-song-id="${song.id}" aria-label="More">
                <i class="fa-solid fa-ellipsis"></i>
              </button>
            </div>
          `;
        }).join("")}
      </div>
    `;

    searchFilteredContent.querySelectorAll(".song-row").forEach(row => {
      const songId = Number(row.getAttribute("data-song-id"));
      const song = getSongById(songId);

      row.addEventListener("click", (e) => {
        if (e.target.closest(".song-row-heart") || e.target.closest(".song-row-more")) return;
        saveRecentSearch(query);
        state.queue = results.songs.map(s => s.id);
        state.queueIndex = results.songs.findIndex(s => s.id === songId);
        storage.set("queue", state.queue);
        loadAndPlaySong(song);
        showToast(`Playing "${song.title}"`);
      });

      const heartBtn = row.querySelector(".song-row-heart");
      if (heartBtn) {
        heartBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleLikeSong(songId);
          const nowLiked = state.likedSongs.has(songId);
          heartBtn.innerHTML = `<i class="${nowLiked ? "fa-solid fa-heart text-red" : "fa-regular fa-heart"}"></i>`;
        });
      }

      const moreBtn = row.querySelector(".song-row-more");
      if (moreBtn) {
        moreBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const rect = moreBtn.getBoundingClientRect();
          openContextMenu(rect.left, rect.bottom + 5, songId, null, null, null);
        });
      }
    });

  } else if (filterKey === "artists") {
    searchFilteredHeading.textContent = `Artists (${results.artists.length})`;
    searchFilteredContent.innerHTML = `
      <div class="search-cards-row search-artists-row">
        ${results.artists.map(artist => `
          <div class="music-card artist-card" data-artist-id="${artist.id}" tabindex="0" role="button">
            <div class="card-cover-wrap">
              <img src="${artist.cover}" alt="${escapeHtml(artist.name)}" class="card-cover-img" loading="lazy">
              <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(artist.name)}"><i class="fa-solid fa-play"></i></button>
            </div>
            <span class="card-title">${highlightMatch(artist.name, query)}</span>
            <span class="card-subtitle">Artist</span>
          </div>
        `).join("")}
      </div>
    `;

    searchFilteredContent.querySelectorAll(".music-card").forEach((card, idx) => {
      const artist = results.artists[idx];
      card.addEventListener("click", (e) => {
        saveRecentSearch(query);
        if (e.target.closest(".card-play-btn")) {
          playPlaylistImmediately({ id: artist.id, songIds: artist.songIds });
          showToast(`Playing ${artist.name}`);
        } else {
          openLibraryItem(artist);
        }
      });
    });

  } else if (filterKey === "albums") {
    searchFilteredHeading.textContent = `Albums (${results.albums.length})`;
    searchFilteredContent.innerHTML = `
      <div class="search-cards-row">
        ${results.albums.map(album => `
          <div class="music-card" data-album-id="${album.id}" tabindex="0" role="button">
            <div class="card-cover-wrap">
              <img src="${album.cover}" alt="${escapeHtml(album.title)}" class="card-cover-img" loading="lazy">
              <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(album.title)}"><i class="fa-solid fa-play"></i></button>
            </div>
            <span class="card-title">${highlightMatch(album.title, query)}</span>
            <span class="card-subtitle">${escapeHtml(album.artist)} • ${album.year || "2026"}</span>
          </div>
        `).join("")}
      </div>
    `;

    searchFilteredContent.querySelectorAll(".music-card").forEach((card, idx) => {
      const album = results.albums[idx];
      card.addEventListener("click", (e) => {
        saveRecentSearch(query);
        if (e.target.closest(".card-play-btn")) {
          playPlaylistImmediately({ id: album.id, songIds: album.songIds });
          showToast(`Playing "${album.title}"`);
        } else {
          openLibraryItem(album);
        }
      });
    });

  } else if (filterKey === "playlists") {
    searchFilteredHeading.textContent = `Playlists (${results.playlists.length})`;
    searchFilteredContent.innerHTML = `
      <div class="search-cards-row">
        ${results.playlists.map(pl => `
          <div class="music-card" data-pl-id="${pl.id}" tabindex="0" role="button">
            <div class="card-cover-wrap">
              <img src="${pl.cover}" alt="${escapeHtml(pl.title)}" class="card-cover-img" loading="lazy">
              <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(pl.title)}"><i class="fa-solid fa-play"></i></button>
            </div>
            <span class="card-title">${highlightMatch(pl.title, query)}</span>
            <span class="card-subtitle">Playlist • ${pl.songIds.length} songs</span>
          </div>
        `).join("")}
      </div>
    `;

    searchFilteredContent.querySelectorAll(".music-card").forEach((card, idx) => {
      const pl = results.playlists[idx];
      card.addEventListener("click", (e) => {
        saveRecentSearch(query);
        if (e.target.closest(".card-play-btn")) {
          playPlaylistImmediately(pl);
          showToast(`Playing "${pl.title}"`);
        } else {
          navigateTo("playlist", pl);
        }
      });
    });
  }
}

function updateSearchFilterChipsUI() {
  if (!searchFilterChips) return;
  searchFilterChips.forEach(chip => {
    const f = chip.getAttribute("data-search-filter");
    const isActive = f === state.searchFilter;
    chip.classList.toggle("active", isActive);
    chip.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
}

function playTopResultItem(tr) {
  if (!tr) return;
  if (tr.type === "song") {
    loadAndPlaySong(tr.entity);
    showToast(`Playing "${tr.entity.title}"`);
  } else if (tr.type === "artist" || tr.type === "album") {
    playPlaylistImmediately({ id: tr.entity.id, songIds: tr.entity.songIds });
    showToast(`Playing ${tr.entity.title || tr.entity.name}`);
  } else if (tr.type === "playlist") {
    playPlaylistImmediately(tr.entity);
    showToast(`Playing "${tr.entity.title}"`);
  }
}

function openTopResultItem(tr) {
  if (!tr) return;
  if (tr.type === "song") {
    loadAndPlaySong(tr.entity);
    showToast(`Playing "${tr.entity.title}"`);
  } else if (tr.type === "artist" || tr.type === "album") {
    openLibraryItem(tr.entity);
  } else if (tr.type === "playlist") {
    navigateTo("playlist", tr.entity);
  }
}

// Search Inputs Event Listeners (Debounced 250ms)
if (topSearchInput) {
  topSearchInput.addEventListener("input", () => {
    state.searchQuery = topSearchInput.value;
    if (mobileSearchInput) mobileSearchInput.value = state.searchQuery;
    if (searchClearBtn) searchClearBtn.style.display = state.searchQuery.trim() ? "flex" : "none";

    if (window.AuraRouter) {
      clearTimeout(searchDebounceTimeout);
      searchDebounceTimeout = setTimeout(() => {
        const trimmed = topSearchInput.value.trim();
        if (window.AuraRouter.getCurrentRoute && window.AuraRouter.getCurrentRoute() === "search") {
          const pageInput = document.getElementById("search-page-input");
          if (pageInput) {
            pageInput.value = topSearchInput.value;
            pageInput.dispatchEvent(new Event("input", { bubbles: true }));
            return;
          }
        }
        window.location.hash = trimmed ? `#search/${encodeURIComponent(trimmed)}` : "#search";
      }, 250);
      return;
    }

    clearTimeout(searchDebounceTimeout);
    searchDebounceTimeout = setTimeout(renderSearchView, 250);
  });

  topSearchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const q = topSearchInput.value.trim();
      if (window.AuraRouter) {
        window.location.hash = q ? `#search/${encodeURIComponent(q)}` : "#search";
        return;
      }
      if (q) {
        saveRecentSearch(q);
        const results = rankResults(q);
        if (results.topResult) {
          playTopResultItem(results.topResult);
        }
      }
    } else if (e.key === "Escape") {
      topSearchInput.value = "";
      setSearchQuery("");
    }
  });
}

if (searchClearBtn) {
  searchClearBtn.addEventListener("click", () => {
    if (topSearchInput) topSearchInput.value = "";
    if (mobileSearchInput) mobileSearchInput.value = "";
    setSearchQuery("");
    if (topSearchInput) topSearchInput.focus();
  });
}

if (mobileSearchInput) {
  mobileSearchInput.addEventListener("input", () => {
    state.searchQuery = mobileSearchInput.value;
    if (topSearchInput) topSearchInput.value = state.searchQuery;
    clearTimeout(searchDebounceTimeout);
    searchDebounceTimeout = setTimeout(renderSearchView, 250);
  });

  mobileSearchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const q = mobileSearchInput.value.trim();
      if (q) {
        saveRecentSearch(q);
        const results = rankResults(q);
        if (results.topResult) {
          playTopResultItem(results.topResult);
        }
      }
    } else if (e.key === "Escape") {
      mobileSearchInput.value = "";
      setSearchQuery("");
    }
  });
}

if (mobileSearchClearBtn) {
  mobileSearchClearBtn.addEventListener("click", () => {
    if (topSearchInput) topSearchInput.value = "";
    if (mobileSearchInput) mobileSearchInput.value = "";
    setSearchQuery("");
    if (mobileSearchInput) mobileSearchInput.focus();
  });
}

// Search Filter Chips Click Listeners
if (searchFilterChips) {
  searchFilterChips.forEach(chip => {
    chip.addEventListener("click", () => {
      const f = chip.getAttribute("data-search-filter");
      state.searchFilter = f;
      updateSearchFilterChipsUI();
      renderSearchView();
    });
  });
}

// ==========================================================================
// 3. REUSABLE COLLECTION PAGE (PLAYLIST & ALBUM VIEW RENDERER)
// ==========================================================================

// Format total collection duration using shared helper
function formatCollectionDuration(totalSeconds) {
  if (window.Playback && typeof window.Playback.formatTotalDuration === "function") {
    return window.Playback.formatTotalDuration(totalSeconds);
  }
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "--:--";
  if (totalSeconds === 0) return "0 sec";
  if (totalSeconds < 3600) {
    const m = Math.floor(totalSeconds / 60);
    const s = Math.floor(totalSeconds % 60);
    return s > 0 ? `${m} min ${s} sec` : `${m} min`;
  }
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
}

// Auto-shrink title font size based on length (fit-to-width, max 2 lines)
function fitTitleFontSize(titleEl, text) {
  if (!titleEl) return;
  titleEl.classList.remove("title-shrink-md", "title-shrink-sm");
  if (!text) return;
  if (text.length > 30) {
    titleEl.classList.add("title-shrink-sm");
  } else if (text.length > 18) {
    titleEl.classList.add("title-shrink-md");
  }
}

// Dynamic header gradient: Sample dominant color from cover image via <canvas>
function sampleCoverDominantColor(imgSrc, fallbackRgb, callback) {
  if (!imgSrc) {
    callback(fallbackRgb);
    return;
  }
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext("2d");
      if (!ctx) { callback(fallbackRgb); return; }
      ctx.drawImage(img, 0, 0, 16, 16);
      const data = ctx.getImageData(0, 0, 16, 16).data;
      let r = 0, g = 0, b = 0, count = 0;
      for (let i = 0; i < data.length; i += 4) {
        const cr = data[i], cg = data[i + 1], cb = data[i + 2];
        const brightness = (cr * 299 + cg * 587 + cb * 114) / 1000;
        if (brightness > 30 && brightness < 230) {
          r += cr;
          g += cg;
          b += cb;
          count++;
        }
      }
      if (count > 0) {
        callback(`${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)}`);
      } else {
        callback(fallbackRgb);
      }
    } catch (e) {
      callback(fallbackRgb);
    }
  };
  img.onerror = () => {
    callback(fallbackRgb);
  };
  img.src = imgSrc;
}

// Download custom or user playlist as JSON (Blob export)
function downloadPlaylistAsJson(playlist) {
  if (!playlist) return;
  const songs = (playlist.songIds || []).map(getSongById).filter(Boolean);
  const exportData = {
    id: playlist.id,
    title: playlist.title,
    description: playlist.description || "",
    creator: playlist.creator || "AuraWave User",
    exportedAt: new Date().toISOString(),
    songCount: songs.length,
    songs: songs.map((s, idx) => ({
      trackNumber: idx + 1,
      title: s.title,
      artist: s.artist,
      album: s.album,
      duration: s.duration,
      releaseDate: s.releaseDate || ""
    }))
  };
  const jsonString = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const cleanName = (playlist.title || "playlist").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  a.href = url;
  a.download = `${cleanName}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Exported "${playlist.title}" as JSON`);
}

// Open artist view
function openArtistDetails(artistName) {
  if (!artistName) return;
  if (window.AuraRouter) {
    window.location.hash = `#artist/${encodeURIComponent(artistName)}`;
    return;
  }
  setRightPanelOpen(true);
  const artistCard = document.querySelector(".rp-artist-card");
  if (artistCard) {
    artistCard.scrollIntoView({ behavior: "smooth" });
  }
  showToast(`Viewing artist ${artistName}`);
}

// Add all collection songs to user playlist
function openAddCollectionToPlaylistModal(collection) {
  if (!collection || !collection.songIds || collection.songIds.length === 0) return;
  if (state.customPlaylists.length === 0) {
    const newPlaylist = {
      id: `custom-${Date.now()}`,
      title: `${collection.title} (Saved)`,
      description: `Album by ${collection.artist || "AuraWave"}`,
      cover: collection.cover,
      songIds: [...collection.songIds],
      createdAt: new Date().toISOString()
    };
    state.customPlaylists.push(newPlaylist);
    storage.set("custom_playlists", state.customPlaylists);
    renderSidebarPlaylists();
    showToast(`Created new playlist with ${collection.songIds.length} songs`);
  } else {
    const target = state.customPlaylists[0];
    const newIds = collection.songIds.filter(id => !target.songIds.includes(id));
    target.songIds.push(...newIds);
    storage.set("custom_playlists", state.customPlaylists);
    renderSidebarPlaylists();
    showToast(`Added ${newIds.length} songs to "${target.title}"`);
  }
}

// Play / Pause button in collection action bar
function updateCollectionPlayButton(collection) {
  const playBtn = document.getElementById("hero-play-btn");
  const playIcon = document.getElementById("hero-play-icon");
  if (!playBtn || !playIcon) return;

  const isCurrentCollection = state.activePlaylist?.id === collection.id;
  const isPlayingActive = isCurrentCollection && state.isPlaying;

  playIcon.className = isPlayingActive ? "fa-solid fa-pause" : "fa-solid fa-play";
  playBtn.title = isPlayingActive ? "Pause" : "Play";

  playBtn.onclick = () => {
    if (isCurrentCollection && state.isPlaying) {
      pauseAudio();
    } else if (isCurrentCollection && !state.isPlaying && state.currentSong) {
      playAudio();
    } else {
      playPlaylistImmediately(collection);
    }
  };
}

// Accessible Dropdown Menu for Collection Action Bar
function setupCollectionDropdownMenu(collection, isAlbum, isCustom, isLiked) {
  const menu = document.getElementById("playlist-dropdown-menu");
  const btn = document.getElementById("hero-more-btn");
  if (!menu || !btn) return;

  const btnPlay = document.getElementById("pl-menu-play");
  const btnAddQueue = document.getElementById("pl-menu-add-queue");
  const btnPin = document.getElementById("pl-menu-pin");
  const btnPinText = document.getElementById("pl-menu-pin-text");
  const btnGoArtist = document.getElementById("pl-menu-go-artist");
  const btnAddPlaylist = document.getElementById("pl-menu-add-to-playlist");
  const btnDownloadJson = document.getElementById("pl-menu-download-json");
  const divider = document.getElementById("pl-menu-custom-divider");
  const btnEdit = document.getElementById("pl-menu-edit");
  const btnDelete = document.getElementById("pl-menu-delete");

  btn.onclick = (e) => {
    e.stopPropagation();
    const isShown = menu.style.display === "flex";
    closeAllDropdowns();
    if (!isShown) {
      menu.style.display = "flex";
      btn.setAttribute("aria-expanded", "true");

      if (btnPin) btnPin.style.display = (!isAlbum && !isLiked) ? "flex" : "none";
      if (btnPinText) {
        btnPinText.textContent = state.pinnedIds.includes(collection.id) ? "Unpin from Your Library" : "Pin to Your Library";
      }
      if (btnGoArtist) btnGoArtist.style.display = isAlbum ? "flex" : "none";
      if (btnAddPlaylist) btnAddPlaylist.style.display = isAlbum ? "flex" : "none";
      if (btnDownloadJson) btnDownloadJson.style.display = (!isAlbum) ? "flex" : "none";
      if (divider) divider.style.display = isCustom ? "block" : "none";
      if (btnEdit) btnEdit.style.display = isCustom ? "flex" : "none";
      if (btnDelete) btnDelete.style.display = isCustom ? "flex" : "none";

      const firstItem = menu.querySelector(".menu-item:not([style*='display: none'])");
      if (firstItem) firstItem.focus();
    }
  };

  if (btnPlay) {
    btnPlay.onclick = () => {
      closeAllDropdowns();
      playPlaylistImmediately(collection);
    };
  }
  if (btnAddQueue) {
    btnAddQueue.onclick = () => {
      closeAllDropdowns();
      if (collection.songIds && collection.songIds.length > 0) {
        state.queue.push(...collection.songIds);
        storage.set("queue", state.queue);
        renderQueueList();
        showToast(`Added ${collection.songIds.length} songs to queue`);
      }
    };
  }
  if (btnPin) {
    btnPin.onclick = () => {
      closeAllDropdowns();
      togglePinItem(collection.id);
      const likeBtn = document.getElementById("hero-like-btn");
      const likeIcon = document.getElementById("hero-like-icon");
      if (likeBtn && likeIcon) {
        const nowPinned = state.pinnedIds.includes(collection.id);
        likeBtn.classList.toggle("liked", nowPinned);
        likeIcon.className = nowPinned ? "fa-solid fa-heart" : "fa-regular fa-heart";
      }
    };
  }
  if (btnGoArtist) {
    btnGoArtist.onclick = () => {
      closeAllDropdowns();
      openArtistDetails(collection.artist);
    };
  }
  if (btnAddPlaylist) {
    btnAddPlaylist.onclick = () => {
      closeAllDropdowns();
      openAddCollectionToPlaylistModal(collection);
    };
  }
  if (btnDownloadJson) {
    btnDownloadJson.onclick = () => {
      closeAllDropdowns();
      downloadPlaylistAsJson(collection);
    };
  }
  if (btnEdit) {
    btnEdit.onclick = () => {
      closeAllDropdowns();
      openEditPlaylistModal(collection);
    };
  }
  if (btnDelete) {
    btnDelete.onclick = () => {
      closeAllDropdowns();
      confirmDeletePlaylist(collection);
    };
  }

  // Keyboard accessibility
  menu.onkeydown = (e) => {
    const items = Array.from(menu.querySelectorAll(".menu-item")).filter(el => el.style.display !== "none");
    const currentIndex = items.indexOf(document.activeElement);

    if (e.key === "Escape") {
      closeAllDropdowns();
      btn.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIndex = (currentIndex + 1) % items.length;
      items[nextIndex].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevIndex = (currentIndex - 1 + items.length) % items.length;
      items[prevIndex].focus();
    }
  };
}

// Table Header Sort Buttons setup
function setupTableHeaderSortButtons(collection) {
  document.querySelectorAll(".th-sort-btn").forEach(btn => {
    const col = btn.getAttribute("data-sort-col");
    const icon = btn.querySelector(".sort-indicator");

    if (col === state.playlistSortCol) {
      btn.classList.add("active-sort");
      if (icon) icon.className = `fa-solid fa-sort-${state.playlistSortDir === "asc" ? "up" : "down"} sort-indicator`;
    } else {
      btn.classList.remove("active-sort");
      if (icon) icon.className = "fa-solid fa-sort sort-indicator";
    }

    btn.onclick = () => {
      if (col === "index") {
        state.playlistSortCol = null;
        state.collectionSortBy = "custom";
        const sortSel = document.getElementById("collection-sort-select");
        if (sortSel) sortSel.value = "custom";
      } else {
        if (state.playlistSortCol === col) {
          state.playlistSortDir = state.playlistSortDir === "asc" ? "desc" : "asc";
        } else {
          state.playlistSortCol = col;
          state.playlistSortDir = "asc";
        }
      }
      renderCollectionSongRows(collection);
      setupTableHeaderSortButtons(collection);
    };
  });
}

// Play song directly from collection and update queue
function playSongFromCollection(songId, collection, songList) {
  const song = getSongById(songId);
  if (!isPlayable(song)) {
    showToast("This song is unavailable", { type: "error", key: "unavail-" + songId });
    return;
  }
  const currentSongIds = songList.map(s => s.id);
  state.queue = [...currentSongIds];
  state.queueIndex = currentSongIds.indexOf(songId);
  storage.set("queue", state.queue);
  state.activePlaylist = collection;
  loadAndPlaySong(song);
}

// Setup row listeners: click selection, double-click play, enter play, arrows navigation, drag reorder
function setupSongRowListeners(tbody, collection, songList, isCustom) {
  const rows = tbody.querySelectorAll(".song-row");

  rows.forEach(row => {
    const songId = Number(row.getAttribute("data-song-id"));
    const rowIdx = Number(row.getAttribute("data-row-idx"));

    // Single click: select row (or show toast if unavailable)
    row.addEventListener("click", (e) => {
      if (!isPlayable(getSongById(songId))) {
        showToast("This song is unavailable", { type: "error", key: "unavail-" + songId });
        return;
      }
      if (e.target.closest(".row-play-icon")) {
        playSongFromCollection(songId, collection, songList);
        return;
      }
      rows.forEach(r => r.classList.remove("selected"));
      row.classList.add("selected");
      state.selectedSongRowId = songId;
    });

    // Double click: play song (or show toast if unavailable)
    row.addEventListener("dblclick", () => {
      if (!isPlayable(getSongById(songId))) {
        showToast("This song is unavailable", { type: "error", key: "unavail-" + songId });
        return;
      }
      playSongFromCollection(songId, collection, songList);
    });

    // Keyboard navigation (Enter to play, Arrow Up/Down to navigate)
    row.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        playSongFromCollection(songId, collection, songList);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        let nextEl = row.nextElementSibling;
        while (nextEl && !nextEl.classList.contains("song-row")) {
          nextEl = nextEl.nextElementSibling;
        }
        if (nextEl) {
          rows.forEach(r => r.classList.remove("selected"));
          nextEl.classList.add("selected");
          nextEl.focus();
          state.selectedSongRowId = Number(nextEl.getAttribute("data-song-id"));
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        let prevEl = row.previousElementSibling;
        while (prevEl && !prevEl.classList.contains("song-row")) {
          prevEl = prevEl.previousElementSibling;
        }
        if (prevEl) {
          rows.forEach(r => r.classList.remove("selected"));
          prevEl.classList.add("selected");
          prevEl.focus();
          state.selectedSongRowId = Number(prevEl.getAttribute("data-song-id"));
        }
      }
    });

    // Right-click context menu
    row.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      openContextMenu(e.clientX, e.clientY, songId, collection.id, rowIdx, collection);
    });

    // Drag-to-reorder for custom playlists (in custom order with no filter)
    if (isCustom && (!state.playlistSortCol) && (state.collectionSortBy === "custom") && (!state.collectionFilterQuery)) {
      row.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", JSON.stringify({ type: "song_row", songId, index: rowIdx }));
        row.classList.add("dragging");
      });

      row.addEventListener("dragend", () => {
        row.classList.remove("dragging");
        tbody.querySelectorAll(".song-row").forEach(r => r.classList.remove("drag-over"));
      });

      row.addEventListener("dragover", (e) => {
        e.preventDefault();
        row.classList.add("drag-over");
      });

      row.addEventListener("dragleave", () => {
        row.classList.remove("drag-over");
      });

      row.addEventListener("drop", (e) => {
        e.preventDefault();
        row.classList.remove("drag-over");
        try {
          const payload = JSON.parse(e.dataTransfer.getData("text/plain"));
          if (payload && payload.type === "song_row" && payload.index !== rowIdx) {
            reorderPlaylistSongs(collection.id, payload.index, rowIdx);
            renderCollectionSongRows(collection);
          }
        } catch (err) {
          console.error("Row drop parse error:", err);
        }
      });
    }
  });
}

// Render Song Rows in Table
function renderCollectionSongRows(collection) {
  const tbody = document.getElementById("playlist-song-rows");
  if (!tbody) return;

  const isAlbum = collection.type === "Album" || (state.activeCollection && state.activeCollection.type === "album");
  const isCustom = collection.id && collection.id.startsWith("custom-");

  let songList = (collection.songIds || []).map(getSongById).filter(Boolean);

  // 1. Live In-Page Filter
  if (state.collectionFilterQuery) {
    const q = state.collectionFilterQuery;
    songList = songList.filter(s =>
      (s.title || "").toLowerCase().includes(q) ||
      (s.artist || "").toLowerCase().includes(q) ||
      (s.album || "").toLowerCase().includes(q)
    );
  }

  // 2. Sorting
  if (state.playlistSortCol) {
    const col = state.playlistSortCol;
    const dir = state.playlistSortDir === "desc" ? -1 : 1;
    songList.sort((a, b) => {
      if (col === "title") return (a.title || "").localeCompare(b.title || "") * dir;
      if (col === "artist") return (a.artist || "").localeCompare(b.artist || "") * dir;
      if (col === "album") return (a.album || "").localeCompare(b.album || "") * dir;
      if (col === "date") return (a.releaseDate || a.dateAdded || "").localeCompare(b.releaseDate || b.dateAdded || "") * dir;
      if (col === "duration") return ((a.duration || 0) - (b.duration || 0)) * dir;
      return 0;
    });
  } else if (state.collectionSortBy && state.collectionSortBy !== "custom") {
    const sBy = state.collectionSortBy;
    songList.sort((a, b) => {
      if (sBy === "title") return (a.title || "").localeCompare(b.title || "");
      if (sBy === "artist") return (a.artist || "").localeCompare(b.artist || "");
      if (sBy === "album") return (a.album || "").localeCompare(b.album || "");
      if (sBy === "duration") return (a.duration || 0) - (b.duration || 0);
      return 0;
    });
  }

  // 3. Empty State
  if (songList.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="${isAlbum ? 3 : 5}" class="table-empty-row">
          <div class="empty-table-msg">
            <i class="fa-solid fa-music"></i>
            <span>${state.collectionFilterQuery ? "No songs match your filter." : "This playlist is empty. Add some songs!"}</span>
            ${(!state.collectionFilterQuery && isCustom) ? `
              <button type="button" class="btn-primary-compact" id="btn-empty-add-songs" style="margin-top: 14px;">
                <i class="fa-solid fa-plus"></i>
                <span>Add songs</span>
              </button>
            ` : ""}
          </div>
        </td>
      </tr>
    `;
    return;
  }

  // 4. Group by Disc for albums with discNumber
  const hasDiscs = isAlbum && songList.some(s => s.discNumber);
  if (hasDiscs && !state.playlistSortCol && state.collectionSortBy === "custom") {
    songList.sort((a, b) => (a.discNumber || 1) - (b.discNumber || 1));
  }

  let html = "";
  let currentDisc = null;

  songList.forEach((song, idx) => {
    if (hasDiscs && song.discNumber && song.discNumber !== currentDisc) {
      currentDisc = song.discNumber;
      html += `
        <tr class="disc-header-row">
          <td colspan="${isAlbum ? 3 : 5}">
            <i class="fa-solid fa-compact-disc"></i> Disc ${currentDisc}
          </td>
        </tr>
      `;
    }

    const isCurrent = state.currentSong?.id === song.id;
    const isPlayingThis = isCurrent && state.isPlaying;
    const isPausedThis = isCurrent && !state.isPlaying;
    const isSelected = state.selectedSongRowId === song.id;

    const isUnavail = !isPlayable(song);
    const rowClasses = [
      "song-row",
      isCurrent ? "playing" : "",
      isPausedThis ? "paused" : "",
      isSelected ? "selected" : "",
      isUnavail ? "is-unavailable" : ""
    ].filter(Boolean).join(" ");

    const canDrag = isCustom && (!state.playlistSortCol) && (state.collectionSortBy === "custom") && (!state.collectionFilterQuery);

    html += `
      <tr class="${rowClasses}" data-song-id="${song.id}" data-row-idx="${idx}" draggable="${canDrag}" tabindex="0" role="row" ${isUnavail ? 'aria-disabled="true" title="This song is unavailable"' : ''}>
        <td class="col-num row-num-cell">
          <span class="row-index">${idx + 1}</span>
          <i class="fa-solid fa-play row-play-icon" title="Play"></i>
          <div class="table-eq-bars" aria-hidden="true" style="display: ${isCurrent ? "flex" : "none"}">
            <span class="eq-bar"></span>
            <span class="eq-bar"></span>
            <span class="eq-bar"></span>
          </div>
        </td>
        <td class="col-title">
          <div class="row-title-cell">
            <img src="${song.cover || 'assets/covers/cover-1.jpg'}" alt="" class="row-thumb" loading="lazy">
            <div class="row-title-wrap">
              <span class="row-title">${song.title || "-"}</span>
              <span class="row-artist">${song.artist || "-"}</span>
            </div>
          </div>
        </td>
        ${isAlbum ? "" : `<td class="col-album">${song.album || "-"}</td>`}
        ${isAlbum ? "" : `<td class="col-date">${song.dateAdded || "-"}</td>`}
        <td class="col-time">
          <button type="button" class="row-heart-btn ${isLiked(song.id) ? 'liked' : ''}" data-song-id="${song.id}" aria-label="${isLiked(song.id) ? 'Unlike' : 'Like'}" title="${isLiked(song.id) ? 'Remove from Liked Songs' : 'Save to Liked Songs'}">
            <i class="fa-${isLiked(song.id) ? 'solid' : 'regular'} fa-heart"></i>
          </button>
          <span class="row-duration" data-duration-song-id="${song.id}">${formatTime(getTrackDurationSeconds(song))}</span>
          <button type="button" class="row-options-btn" data-song-id="${song.id}" aria-label="More options for ${escapeHtml(song.title)}" title="More options">
            <i class="fa-solid fa-ellipsis"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;

  // 5. Row Listeners
  setupSongRowListeners(tbody, collection, songList, isCustom);
}

// Populate Collection Header & Details
function populateCollectionDetails(type, collection) {
  state.activePlaylist = collection;
  state.activeCollection = { type, id: collection.id, data: collection };
  state.collectionFilterQuery = "";
  state.selectedSongRowId = null;

  const isAlbum = type === "album" || collection.type === "Album";
  const isCustom = collection.id && collection.id.startsWith("custom-");
  const isLiked = collection.id === "pl-liked";

  const viewPlaylistEl = document.getElementById("view-playlist");
  if (viewPlaylistEl) {
    viewPlaylistEl.classList.toggle("view-is-album", isAlbum);
  }

  // Cover Image
  const heroCover = document.getElementById("playlist-hero-cover");
  if (heroCover) {
    heroCover.src = collection.cover || "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=600&q=80";
  }

  // Cover Photo Edit Overlay
  if (playlistHeroCoverOverlay) {
    playlistHeroCoverOverlay.style.display = isCustom ? "flex" : "none";
    playlistHeroCoverOverlay.onclick = () => {
      if (isCustom) openEditPlaylistModal(collection);
    };
  }

  // Edit Title Button
  if (heroEditTitleBtn) {
    heroEditTitleBtn.style.display = isCustom ? "inline-flex" : "none";
    heroEditTitleBtn.onclick = () => {
      if (isCustom) openEditPlaylistModal(collection);
    };
  }

  // Hero Title & Auto-shrink
  const titleEl = document.getElementById("playlist-hero-title");
  if (titleEl) {
    titleEl.textContent = collection.title;
    fitTitleFontSize(titleEl, collection.title);
    titleEl.style.cursor = isCustom ? "pointer" : "default";
    titleEl.onclick = () => {
      if (isCustom) openEditPlaylistModal(collection);
    };
  }

  // Type Tag
  const typeTag = document.getElementById("playlist-type-tag");
  if (typeTag) {
    if (isAlbum) typeTag.textContent = "ALBUM";
    else if (isLiked) typeTag.textContent = "SAVED PLAYLIST";
    else if (isCustom) typeTag.textContent = "CUSTOM PLAYLIST";
    else typeTag.textContent = "PLAYLIST";
  }

  // Subtitle / Description / Artist Link
  const subWrap = document.getElementById("playlist-hero-sub");
  if (subWrap) {
    if (isAlbum) {
      subWrap.innerHTML = `
        <div class="playlist-hero-album-artist">
          <a href="javascript:void(0)" class="hero-artist-link" id="hero-artist-link">${collection.artist}</a>
          <span class="meta-dot">•</span>
          <span id="hero-album-year">${collection.year || "2026"}</span>
        </div>
      `;
      const artistLink = document.getElementById("hero-artist-link");
      if (artistLink) {
        artistLink.onclick = () => openArtistDetails(collection.artist);
      }
    } else {
      subWrap.innerHTML = `<p class="playlist-hero-desc" id="playlist-hero-desc">${collection.description || "Curated tracks and chill beats."}</p>`;
    }
  }

  // Meta Line
  const colSongs = (collection.songIds || [])
    .map(getSongById)
    .filter(Boolean);
  const totalSeconds = window.Playback && typeof window.Playback.getTotalDurationSeconds === "function"
    ? window.Playback.getTotalDurationSeconds(colSongs)
    : colSongs.reduce((acc, s) => acc + (getTrackDurationSeconds(s) || 0), 0);

  const creatorEl = document.getElementById("playlist-creator");
  if (creatorEl) {
    creatorEl.textContent = collection.artist || collection.creator || "AuraWave";
  }
  const countEl = document.getElementById("playlist-song-count");
  if (countEl) {
    countEl.textContent = `${collection.songIds.length} ${collection.songIds.length === 1 ? "song" : "songs"}`;
  }
  const durEl = document.getElementById("playlist-total-duration");
  if (durEl) {
    durEl.setAttribute("data-collection-duration-ids", (collection.songIds || []).join(","));
    durEl.textContent = formatCollectionDuration(totalSeconds);
  }

  // Dynamic Dominant Color Gradient
  sampleCoverDominantColor(collection.cover, "108, 92, 231", (rgbStr) => {
    const heroEl = document.getElementById("playlist-hero");
    if (heroEl) {
      heroEl.style.setProperty("--collection-dominant-rgb", rgbStr);
    }
  });

  // Action Bar Play/Pause Button
  updateCollectionPlayButton(collection);

  // Shuffle Button
  const shuffleBtn = document.getElementById("hero-shuffle-btn");
  if (shuffleBtn) {
    shuffleBtn.classList.toggle("active", state.shuffle);
    shuffleBtn.setAttribute("aria-pressed", state.shuffle ? "true" : "false");
    shuffleBtn.onclick = () => {
      state.shuffle = !state.shuffle;
      shuffleBtn.classList.toggle("active", state.shuffle);
      shuffleBtn.setAttribute("aria-pressed", state.shuffle ? "true" : "false");
      if (barShuffleBtn) {
        barShuffleBtn.classList.toggle("active", state.shuffle);
        barShuffleBtn.setAttribute("aria-pressed", state.shuffle ? "true" : "false");
      }
      playPlaylistImmediately(collection);
    };
  }

  // Heart (Like) Button
  const likeBtn = document.getElementById("hero-like-btn");
  const likeIcon = document.getElementById("hero-like-icon");
  if (likeBtn && likeIcon) {
    const isSaved = isAlbum
      ? (state.savedAlbums || []).includes(collection.id)
      : state.pinnedIds.includes(collection.id);

    likeBtn.classList.toggle("liked", isSaved);
    likeIcon.className = isSaved ? "fa-solid fa-heart" : "fa-regular fa-heart";
    likeBtn.title = isAlbum
      ? (isSaved ? "Remove album from Your Library" : "Save album to Your Library")
      : (isSaved ? "Unpin from Your Library" : "Save to Your Library");

    likeBtn.onclick = () => {
      likeBtn.classList.add("pop");
      setTimeout(() => likeBtn.classList.remove("pop"), 350);

      if (isAlbum) {
        if (!state.savedAlbums) state.savedAlbums = [];
        const idx = state.savedAlbums.indexOf(collection.id);
        if (idx > -1) {
          state.savedAlbums.splice(idx, 1);
          likeBtn.classList.remove("liked");
          likeIcon.className = "fa-regular fa-heart";
          showToast(`Removed "${collection.title}" from Your Library`);
        } else {
          state.savedAlbums.push(collection.id);
          likeBtn.classList.add("liked");
          likeIcon.className = "fa-solid fa-heart";
          showToast(`Saved "${collection.title}" to Your Library`);
        }
        storage.set("saved_albums", state.savedAlbums);
        renderSidebarPlaylists();
        if (state.currentView === "library") renderLibraryView();
      } else {
        togglePinItem(collection.id);
        const nowPinned = state.pinnedIds.includes(collection.id);
        likeBtn.classList.toggle("liked", nowPinned);
        likeIcon.className = nowPinned ? "fa-solid fa-heart" : "fa-regular fa-heart";
      }
    };
  }

  // More Options Menu
  setupCollectionDropdownMenu(collection, isAlbum, isCustom, isLiked);

  // In-Page Filter Input & Clear Button
  const filterInput = document.getElementById("collection-filter-input");
  const filterClear = document.getElementById("collection-filter-clear");
  if (filterInput) {
    filterInput.value = "";
    if (filterClear) filterClear.style.display = "none";

    filterInput.oninput = (e) => {
      state.collectionFilterQuery = e.target.value.trim().toLowerCase();
      if (filterClear) filterClear.style.display = state.collectionFilterQuery ? "block" : "none";
      renderCollectionSongRows(collection);
    };
  }
  if (filterClear) {
    filterClear.onclick = () => {
      if (filterInput) filterInput.value = "";
      state.collectionFilterQuery = "";
      filterClear.style.display = "none";
      renderCollectionSongRows(collection);
    };
  }

  // Sort by Select Dropdown
  const sortSelect = document.getElementById("collection-sort-select");
  if (sortSelect) {
    sortSelect.value = state.collectionSortBy || "custom";
    sortSelect.onchange = (e) => {
      state.collectionSortBy = e.target.value;
      state.playlistSortCol = null;
      renderCollectionSongRows(collection);
    };
  }

  // Table Header Sort Buttons
  setupTableHeaderSortButtons(collection);

  // Render Rows
  renderCollectionSongRows(collection);

  // Recommendation Catalog at bottom for custom playlists
  renderFindSongsToAdd(collection);

  // Record Recent Playlist
  if (!isAlbum) {
    recordRecentPlaylist(collection.id);
  }
}

// Helper: Open Library / Collection Item (Album, Playlist, Artist)
function openLibraryItem(item) {
  if (!item) return;
  const itemType = (item.type || "").toLowerCase();
  const itemId = item.id || item;

  if (itemType === "artist") {
    const artistTarget = item.id || item.name || item.title || "";
    if (window.AuraRouter) {
      window.location.hash = `#artist/${encodeURIComponent(artistTarget)}`;
    } else {
      navigateTo("artist", artistTarget);
    }
  } else if (itemType === "album" || (typeof itemId === "string" && itemId.startsWith("album-"))) {
    renderCollectionPage("album", itemId, true);
  } else {
    renderCollectionPage("playlist", itemId, true);
  }
}

// 1 REUSABLE PAGE RENDERER: renderCollectionPage(type, id, pushHistory = true)
function renderCollectionPage(type, id, pushHistory = true) {
  type = (type || "playlist").toLowerCase();

  if (window.AuraRouter) {
    if (type === "album") {
      navigateTo("album", id, pushHistory);
    } else if (id === "pl-liked" || id === "liked") {
      navigateTo("liked", null, pushHistory);
    } else {
      navigateTo("playlist", id, pushHistory);
    }
    return;
  }

  let collection = null;
  const isAlbumTarget = type === "album";

  if (isAlbumTarget) {
    const albums = getDerivedAlbums();
    collection = albums.find(a => a.id === id || a.title.toLowerCase() === id.toLowerCase() || a.id.toLowerCase() === `album-${id.toLowerCase()}`);
  } else {
    if (id === "pl-liked") {
      collection = getLikedSongsCollection();
    } else {
      const playlists = getAllPlaylists();
      collection = playlists.find(p => p.id === id || p.title.toLowerCase() === id.toLowerCase());
      if (!collection && (id.startsWith("album-") || getDerivedAlbums().some(a => a.id === id))) {
        type = "album";
        collection = getDerivedAlbums().find(a => a.id === id);
      }
    }
  }

  state.currentView = "playlist";
  Object.keys(views).forEach(key => {
    if (views[key]) {
      views[key].style.display = (key === "playlist") ? "flex" : "none";
    }
  });

  document.querySelectorAll(".nav-link").forEach(btn => {
    btn.classList.remove("active");
  });

  const targetHash = (type && id && id !== "undefined") ? `#${type}/${id}` : "#home";
  if (window.location.hash !== targetHash) {
    try {
      history.replaceState(null, "", targetHash);
    } catch (e) {}
  }

  if (pushHistory) {
    if (state.historyIndex < state.navHistory.length - 1) {
      state.navHistory = state.navHistory.slice(0, state.historyIndex + 1);
    }
    state.navHistory.push({ view: type, data: { type, id } });
    state.historyIndex = state.navHistory.length - 1;
    updateHistoryButtons();
  }

  // 200ms Skeleton Loader Preview
  const skeletonEl = document.getElementById("collection-skeleton-loader");
  const contentEl = document.getElementById("collection-content");
  const notFoundEl = document.getElementById("collection-not-found");

  if (skeletonEl) skeletonEl.style.display = "flex";
  if (contentEl) contentEl.style.display = "none";
  if (notFoundEl) notFoundEl.style.display = "none";
  mainContent.scrollTop = 0;
  unavailableIds.forEach(markSongUnavailableInUI);

  setTimeout(() => {
    unavailableIds.forEach(markSongUnavailableInUI);
    if (skeletonEl) skeletonEl.style.display = "none";

    // 404 / Not Found State
    if (!collection) {
      if (notFoundEl) notFoundEl.style.display = "flex";
      if (contentEl) contentEl.style.display = "none";
      const btnHome = document.getElementById("btn-collection-home");
      if (btnHome) {
        btnHome.onclick = () => navigateTo("home");
      }
      return;
    }

    if (notFoundEl) notFoundEl.style.display = "none";
    if (contentEl) contentEl.style.display = "block";

    populateCollectionDetails(type, collection);
  }, 200);
}

// Backwards-compatibility wrapper for existing calls
function renderPlaylistView(playlist) {
  if (!playlist) return;
  const isAlbum = playlist.type === "Album" || (typeof playlist.id === "string" && playlist.id.startsWith("album-"));
  const type = isAlbum ? "album" : "playlist";
  renderCollectionPage(type, playlist.id || playlist, false);
}

// "Find Songs to Add" section at bottom of playlist page
function renderFindSongsToAdd(playlist) {
  if (!findSongsResults) return;
  const isCustom = playlist.id && playlist.id.startsWith("custom-");
  const findSongsWrap = document.getElementById("playlist-find-songs");
  if (findSongsWrap) {
    findSongsWrap.style.display = isCustom ? "block" : "none";
  }
  if (!isCustom) return;

  const q = findSongsSearchInput ? findSongsSearchInput.value.trim().toLowerCase() : "";
  let songsToShow = SAMPLE_SONGS;
  if (q) {
    songsToShow = SAMPLE_SONGS.filter(s =>
      s.title.toLowerCase().includes(q) ||
      s.artist.toLowerCase().includes(q) ||
      s.album.toLowerCase().includes(q)
    );
  } else {
    // Show catalog songs not in playlist first
    songsToShow = SAMPLE_SONGS.filter(s => !playlist.songIds.includes(s.id)).slice(0, 6);
  }

  if (songsToShow.length === 0) {
    findSongsResults.innerHTML = `
      <div class="find-songs-empty">
        <span>No matching songs found in the catalog.</span>
      </div>
    `;
    return;
  }

  findSongsResults.innerHTML = songsToShow.map(song => {
    const isAdded = playlist.songIds.includes(song.id);
    return `
      <div class="find-song-row" data-song-id="${song.id}">
        <img src="${song.cover}" alt="" class="find-song-thumb" loading="lazy">
        <div class="find-song-meta">
          <span class="find-song-title">${song.title}</span>
          <span class="find-song-artist">${song.artist} • ${song.album}</span>
        </div>
        <span class="find-song-duration" data-duration-song-id="${song.id}">${formatTime(getTrackDurationSeconds(song))}</span>
        <button type="button" class="btn-add-song ${isAdded ? "added" : ""}" data-song-id="${song.id}" ${isAdded ? "disabled" : ""} aria-label="${isAdded ? "Already added" : "Add to playlist"}">
          <i class="fa-solid ${isAdded ? "fa-check" : "fa-plus"}"></i>
          <span>${isAdded ? "Added" : "Add"}</span>
        </button>
      </div>
    `;
  }).join("");

  findSongsResults.querySelectorAll(".btn-add-song").forEach(btn => {
    if (btn.disabled) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const songId = Number(btn.getAttribute("data-song-id"));
      addSongToPlaylist(songId, playlist.id);
    });
  });
}

if (findSongsSearchInput) {
  findSongsSearchInput.addEventListener("input", () => {
    if (state.activePlaylist) renderFindSongsToAdd(state.activePlaylist);
  });
}

// 4. YOUR LIBRARY VIEW (Complete with Filter Chips, Sort, Search, Recently Played, Grid/List Modes)
function renderLibrary() {
  const container = libraryContentContainer;
  if (!container) return;

  // Render Recently Played Section inside Library
  const recentSection = document.getElementById("library-recently-played-section");
  const recentRow = document.getElementById("lib-recent-row");
  const recentSongs = state.recentlyPlayed.map(getSongById).filter(Boolean);

  if (recentSection && recentRow) {
    if (recentSongs.length > 0 && (state.libraryFilter === "all" || state.libraryFilter === "recents")) {
      recentSection.style.display = "block";
      recentRow.innerHTML = recentSongs.map(song => `
        <div class="library-recent-card" data-song-id="${song.id}">
          <div class="library-recent-thumb-wrap">
            <img src="${song.cover}" alt="${escapeHtml(song.title)}" class="library-recent-thumb" loading="lazy">
            <button type="button" class="card-heart-btn ${isLiked(song.id) ? 'liked' : ''}" data-song-id="${song.id}" aria-label="${isLiked(song.id) ? 'Unlike' : 'Like'}" title="${isLiked(song.id) ? 'Remove from Liked Songs' : 'Save to Liked Songs'}">
              <i class="fa-${isLiked(song.id) ? 'solid' : 'regular'} fa-heart"></i>
            </button>
            <button type="button" class="library-recent-play-btn" data-song-id="${song.id}" aria-label="Play ${escapeHtml(song.title)}">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
          <span class="library-recent-title">${escapeHtml(song.title)}</span>
          <span class="library-recent-artist">${escapeHtml(song.artist)}</span>
        </div>
      `).join("");

      recentRow.querySelectorAll(".library-recent-play-btn, .library-recent-card").forEach(el => {
        el.addEventListener("click", (e) => {
          if (e.target.closest(".card-heart-btn")) return;
          const sId = Number(el.getAttribute("data-song-id"));
          const song = getSongById(sId);
          if (song) {
            state.queue = [...state.recentlyPlayed];
            state.queueIndex = state.recentlyPlayed.indexOf(sId);
            storage.set("queue", state.queue);
            loadAndPlaySong(song);
          }
        });
      });
    } else {
      recentSection.style.display = "none";
    }
  }

  // Clear History Button handler inside Library
  const libClearBtn = document.getElementById("lib-clear-history-btn");
  if (libClearBtn) {
    libClearBtn.onclick = () => clearRecentlyPlayed();
  }

  // Render Filtered & Sorted Library Items
  const allItems = getAllLibraryItems();
  const filtered = filterLibrary(allItems, state.libraryFilter, state.librarySearchQuery);
  const sorted = sortLibrary(filtered, state.librarySort);

  // Sync Library Sort Select value
  const sortSelect = document.getElementById("library-sort-select");
  if (sortSelect) {
    sortSelect.value = state.librarySort || "recents";
  }

  // Sync Filter Chips active state
  document.querySelectorAll(".library-filter-chips .chip").forEach(chip => {
    const filter = chip.getAttribute("data-filter");
    const isActive = filter === state.libraryFilter;
    chip.classList.toggle("active", isActive);
    chip.setAttribute("aria-pressed", isActive ? "true" : "false");
  });

  // Update Item Count Badge
  if (libraryTotalCount) {
    libraryTotalCount.textContent = `${sorted.length} ${sorted.length === 1 ? "item" : "items"}`;
  }

  // Update View Mode container class & toggle buttons
  container.className = `library-content-container view-${state.libraryViewMode}`;
  if (viewToggleGrid) {
    viewToggleGrid.classList.toggle("active", state.libraryViewMode === "grid");
    viewToggleGrid.setAttribute("aria-pressed", state.libraryViewMode === "grid" ? "true" : "false");
  }
  if (viewToggleList) {
    viewToggleList.classList.toggle("active", state.libraryViewMode === "list");
    viewToggleList.setAttribute("aria-pressed", state.libraryViewMode === "list" ? "true" : "false");
  }

  // Handle Empty State
  if (sorted.length === 0) {
    container.style.display = "none";
    if (libraryEmptyState) {
      libraryEmptyState.style.display = "flex";
      if (state.librarySearchQuery) {
        emptyTitle.textContent = `No results found for "${escapeHtml(state.librarySearchQuery)}"`;
        emptyDesc.textContent = "Check spelling or try a different search query.";
        emptyActionBtn.textContent = "Clear Search";
        emptyActionBtn.onclick = () => {
          libSearchInput.value = "";
          state.librarySearchQuery = "";
          if (libSearchClear) libSearchClear.style.display = "none";
          renderLibrary();
        };
      } else if (state.libraryFilter === "liked") {
        emptyTitle.textContent = "Songs you like will appear here";
        emptyDesc.textContent = "Save songs by tapping the heart icon anywhere in the app.";
        emptyActionBtn.textContent = "Find songs";
        emptyActionBtn.onclick = () => navigateTo("search");
      } else if (state.libraryFilter === "playlists") {
        emptyTitle.textContent = "Create your first playlist";
        emptyDesc.textContent = "It's easy, we'll help you.";
        emptyActionBtn.textContent = "Create playlist";
        emptyActionBtn.onclick = openCreatePlaylistModal;
      } else {
        emptyTitle.textContent = "Your library is empty";
        emptyDesc.textContent = "Create playlists and save your favorite tracks to build your library.";
        emptyActionBtn.textContent = "Create Playlist";
        emptyActionBtn.onclick = openCreatePlaylistModal;
      }
    }
    return;
  }

  if (libraryEmptyState) libraryEmptyState.style.display = "none";
  container.style.display = state.libraryViewMode === "grid" ? "grid" : "flex";

  // Render Grid or List View
  if (state.libraryViewMode === "grid") {
    container.innerHTML = sorted.map(item => {
      const isPinned = state.pinnedIds.includes(item.id) || item.id === "pl-liked";
      const isPlaying = state.isPlaying && state.currentSong && item.songIds.includes(state.currentSong.id);
      const isArtist = item.type === "Artist";

      let subtitle = "";
      if (item.type === "Playlist") subtitle = `Playlist • ${item.songIds.length} songs`;
      else if (item.type === "Album") subtitle = `Album • ${item.artist}`;
      else if (item.type === "Artist") subtitle = `Artist • ${item.listeners || "Popular"}`;

      return `
        <div class="music-card ${isArtist ? "artist-card" : ""}" data-item-id="${item.id}" data-item-type="${item.type}">
          <div class="card-cover-wrap">
            <img src="${item.cover}" alt="${escapeHtml(item.title || item.name)}" class="card-cover-img" loading="lazy">
            ${isPinned ? `<span class="pin-badge" title="Pinned to Your Library"><i class="fa-solid fa-thumbtack"></i></span>` : ""}
            ${isPlaying ? `
              <div class="card-playing-indicator" aria-label="Currently playing from this collection">
                <span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span>
              </div>
            ` : ""}
            <button type="button" class="card-play-btn" aria-label="Play ${escapeHtml(item.title || item.name)}">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
          <span class="card-title">${escapeHtml(item.title || item.name)}</span>
          <span class="card-subtitle">${escapeHtml(subtitle)}</span>
        </div>
      `;
    }).join("");
  } else {
    // List View
    container.innerHTML = sorted.map(item => {
      const isPinned = state.pinnedIds.includes(item.id) || item.id === "pl-liked";
      const isPlaying = state.isPlaying && state.currentSong && item.songIds.includes(state.currentSong.id);

      let subtitle = "";
      if (item.type === "Playlist") subtitle = `Playlist • ${item.songIds.length} songs`;
      else if (item.type === "Album") subtitle = `Album • ${item.artist}`;
      else if (item.type === "Artist") subtitle = `Artist • ${item.listeners || "Popular"}`;

      return `
        <div class="library-list-row ${isPlaying ? "playing" : ""}" data-item-id="${item.id}" data-item-type="${item.type}">
          <div class="list-row-left">
            <div class="list-thumb-wrap">
              <img src="${item.cover}" alt="${escapeHtml(item.title || item.name)}" class="list-thumb" loading="lazy">
              ${isPlaying ? `<i class="fa-solid fa-volume-high list-playing-icon"></i>` : ""}
            </div>
            <div class="list-text-wrap">
              <span class="list-title">${escapeHtml(item.title || item.name)}</span>
              <span class="list-sub">${escapeHtml(subtitle)}</span>
            </div>
          </div>
          <div class="list-row-right">
            ${isPinned ? `<i class="fa-solid fa-thumbtack list-pin-icon" title="Pinned"></i>` : ""}
            <span class="list-type-badge">${item.type}</span>
            <button type="button" class="list-play-btn" aria-label="Play ${escapeHtml(item.title || item.name)}">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  // Event Listeners for library items
  container.querySelectorAll(".music-card, .library-list-row").forEach(el => {
    const itemId = el.getAttribute("data-item-id");
    const item = sorted.find(i => i.id === itemId);
    if (!item) return;

    el.addEventListener("click", (e) => {
      if (e.target.closest(".card-play-btn, .list-play-btn")) {
        e.stopPropagation();
        playPlaylistImmediately(item);
      } else {
        openLibraryItem(item);
      }
    });

    el.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      openLibraryContextMenu(e.clientX, e.clientY, item);
    });
  });
}

// Backwards compatibility alias
const renderLibraryView = renderLibrary;

// ==========================================================================
// SIDEBAR & PLAYLISTS MANAGEMENT (Enhanced with Drag & Drop Song Insertion)
// ==========================================================================

function renderSidebarPlaylists() {
  if (sidebarLikedCount) sidebarLikedCount.textContent = state.likedSongs.size;

  const userCreatedPlaylists = [...state.customPlaylists].sort((a, b) => {
    const ta = Number(a.createdAt || 0) || Date.parse(a.createdAt || 0) || 0;
    const tb = Number(b.createdAt || 0) || Date.parse(b.createdAt || 0) || 0;
    return tb - ta;
  });

  sidebarPlaylistsContainer.innerHTML = userCreatedPlaylists.map(pl => {
    const isPinned = state.pinnedIds.includes(pl.id);
    const isActive = state.activePlaylist?.id === pl.id;
    const coverSrc = pl.cover || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=120&q=80";
    const plName = pl.title || pl.name;

    return `
      <div class="playlist-entry ${isActive ? "active" : ""}" data-playlist-id="${pl.id}" title="${escapeHtml(plName)}">
        <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(plName)}" class="entry-cover" loading="lazy">
        <div class="entry-meta">
          <div class="entry-title-wrap">
            <span class="entry-title">${escapeHtml(plName)}</span>
            ${isPinned ? `<i class="fa-solid fa-thumbtack sidebar-pin-icon" title="Pinned"></i>` : ""}
          </div>
          <span class="entry-sub">Playlist • ${(pl.songIds || []).length} songs</span>
        </div>
        <button type="button" class="icon-btn sidebar-pl-delete-btn" aria-label="Delete ${escapeHtml(plName)}" title="Delete playlist">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;
  }).join("");

  const drawerPlaylistsEl = document.getElementById("drawer-playlists");
  const drawerLikedCount = document.getElementById("drawer-liked-count");
  if (drawerLikedCount) drawerLikedCount.textContent = state.likedSongs.size;
  if (drawerPlaylistsEl) {
    drawerPlaylistsEl.innerHTML = userCreatedPlaylists.map(pl => {
      const isActive = state.activePlaylist?.id === pl.id;
      const coverSrc = pl.cover || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=120&q=80";
      const plName = pl.title || pl.name;
      return `
        <a href="#playlist/${encodeURIComponent(pl.id)}" class="drawer-playlist-item${isActive ? ' active' : ''}" data-playlist-id="${escapeHtml(pl.id)}">
          <img src="${escapeHtml(coverSrc)}" alt="" class="drawer-playlist-thumb" loading="lazy">
          <span>${escapeHtml(plName)}</span>
        </a>
      `;
    }).join("");
  }

  sidebarPlaylistsContainer.querySelectorAll(".playlist-entry").forEach(entry => {
    const plId = entry.getAttribute("data-playlist-id");
    const pl = userCreatedPlaylists.find(p => p.id === plId);

    entry.addEventListener("click", (e) => {
      if (e.target.closest(".sidebar-pl-delete-btn")) return;
      navigateTo("playlist", pl);
    });

    const delBtn = entry.querySelector(".sidebar-pl-delete-btn");
    if (delBtn && pl) {
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        confirmDeletePlaylist(pl);
      });
    }

    // Drag and drop song drop-target support
    entry.addEventListener("dragover", (e) => {
      e.preventDefault();
      entry.classList.add("drag-over");
    });

    entry.addEventListener("dragleave", () => {
      entry.classList.remove("drag-over");
    });

    entry.addEventListener("drop", (e) => {
      e.preventDefault();
      entry.classList.remove("drag-over");
      try {
        const payload = JSON.parse(e.dataTransfer.getData("text/plain"));
        if (payload && payload.songId) {
          addSongToPlaylist(Number(payload.songId), plId);
        }
      } catch (err) {
        console.error("Sidebar drop error:", err);
      }
    });

    // Context menu on sidebar playlist entry
    entry.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      openLibraryContextMenu(e.clientX, e.clientY, { ...pl, type: "Playlist" });
    });
  });
}

// Sidebar Liked Songs click
const sidebarLikedSongsEntry = document.getElementById("sidebar-liked-songs");
if (sidebarLikedSongsEntry) {
  sidebarLikedSongsEntry.addEventListener("click", () => {
    navigateTo("playlist", getLikedSongsCollection());
  });
}

// ==========================================================================
// MODAL: CREATE & EDIT PLAYLIST MANAGEMENT
// ==========================================================================

function openCreatePlaylistModal() {
  clearPlaylistFormError();
  if (editPlaylistId) editPlaylistId.value = "";
  if (modalPlaylistTitle) modalPlaylistTitle.textContent = "Create New Playlist";
  if (modalCreateBtn) modalCreateBtn.textContent = "Create";

  const defaultName = getNextDefaultPlaylistName();
  newPlaylistNameInput.value = defaultName;
  if (playlistNameCharCount) playlistNameCharCount.textContent = `${defaultName.length}/50`;
  newPlaylistDescInput.value = "";
  if (playlistDescCharCount) playlistDescCharCount.textContent = "0/150";

  state.customCoverDataUrl = null;
  state.selectedCoverGradient = "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)";
  if (gradientSwatches) {
    gradientSwatches.querySelectorAll(".swatch").forEach((s, idx) => {
      s.classList.toggle("active", idx === 0);
    });
  }
  if (coverPreviewImg) coverPreviewImg.style.display = "none";
  if (gradientPreview) {
    gradientPreview.style.display = "flex";
    gradientPreview.style.background = state.selectedCoverGradient;
  }

  createPlaylistModal.classList.add("show");
  createPlaylistModal.setAttribute("aria-hidden", "false");
  newPlaylistNameInput.focus();
  newPlaylistNameInput.select();
}

function isUserOwnedPlaylist(playlist) {
  if (!playlist || !playlist.id || playlist.builtin) return false;
  return playlist.id.startsWith("custom-") ||
    playlist.id.startsWith("pl_") ||
    state.customPlaylists.some(p => p.id === playlist.id);
}

function openEditPlaylistModal(playlist) {
  if (!playlist) return;
  if (!isUserOwnedPlaylist(playlist)) {
    showToast("Default playlists cannot be edited");
    return;
  }
  clearPlaylistFormError();
  if (editPlaylistId) editPlaylistId.value = playlist.id;
  if (modalPlaylistTitle) modalPlaylistTitle.textContent = "Edit Playlist Details";
  if (modalCreateBtn) modalCreateBtn.textContent = "Save Changes";

  newPlaylistNameInput.value = playlist.title;
  if (playlistNameCharCount) playlistNameCharCount.textContent = `${playlist.title.length}/50`;
  newPlaylistDescInput.value = playlist.description || "";
  if (playlistDescCharCount) playlistDescCharCount.textContent = `${(playlist.description || "").length}/150`;

  state.customCoverDataUrl = playlist.cover;
  if (coverPreviewImg) {
    coverPreviewImg.src = playlist.cover;
    coverPreviewImg.style.display = "block";
  }
  if (gradientPreview) gradientPreview.style.display = "none";

  createPlaylistModal.classList.add("show");
  createPlaylistModal.setAttribute("aria-hidden", "false");
  newPlaylistNameInput.focus();
  newPlaylistNameInput.select();
}

function closeCreatePlaylistModal() {
  createPlaylistModal.classList.remove("show");
  createPlaylistModal.setAttribute("aria-hidden", "true");
  clearPlaylistFormError();
}

function showPlaylistFormError(msg) {
  if (!playlistFormError) return;
  playlistFormError.textContent = msg;
  playlistFormError.style.display = "block";
  playlistFormError.classList.remove("shake");
  void playlistFormError.offsetWidth;
  playlistFormError.classList.add("shake");
}

function clearPlaylistFormError() {
  if (!playlistFormError) return;
  playlistFormError.textContent = "";
  playlistFormError.style.display = "none";
}

// Character Counters
if (newPlaylistNameInput) {
  newPlaylistNameInput.addEventListener("input", () => {
    if (playlistNameCharCount) playlistNameCharCount.textContent = `${newPlaylistNameInput.value.length}/50`;
    clearPlaylistFormError();
  });
}
if (newPlaylistDescInput) {
  newPlaylistDescInput.addEventListener("input", () => {
    if (playlistDescCharCount) playlistDescCharCount.textContent = `${newPlaylistDescInput.value.length}/150`;
  });
}

// Preset Gradient Swatch Picker
if (gradientSwatches) {
  gradientSwatches.querySelectorAll(".swatch").forEach(swatch => {
    swatch.addEventListener("click", () => {
      gradientSwatches.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
      swatch.classList.add("active");
      const gradient = swatch.getAttribute("data-gradient");
      state.selectedCoverGradient = gradient;
      state.customCoverDataUrl = null;
      if (coverPreviewImg) coverPreviewImg.style.display = "none";
      if (gradientPreview) {
        gradientPreview.style.display = "flex";
        gradientPreview.style.background = gradient;
      }
    });
  });
}

// Custom Cover Image Upload (Resized to 300x300 via Canvas)
if (playlistCoverUpload) {
  playlistCoverUpload.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !file.type.startsWith("image/")) {
      showPlaylistFormError("Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (readEvt) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 300;
        canvas.height = 300;
        const ctx = canvas.getContext("2d");
        const scale = Math.max(300 / img.width, 300 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const x = (300 - w) / 2;
        const y = (300 - h) / 2;
        ctx.drawImage(img, x, y, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        state.customCoverDataUrl = dataUrl;
        if (coverPreviewImg) {
          coverPreviewImg.src = dataUrl;
          coverPreviewImg.style.display = "block";
        }
        if (gradientPreview) gradientPreview.style.display = "none";
      };
      img.src = readEvt.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Modal open buttons
createPlaylistBtn.addEventListener("click", openCreatePlaylistModal);
if (libCreatePlaylistBtn) libCreatePlaylistBtn.addEventListener("click", openCreatePlaylistModal);
if (mobileFabCreatePlaylist) mobileFabCreatePlaylist.addEventListener("click", openCreatePlaylistModal);
modalCloseBtn.addEventListener("click", closeCreatePlaylistModal);
modalCancelBtn.addEventListener("click", closeCreatePlaylistModal);

// Form Submit: Create or Edit Playlist
function createPlaylist(name, desc = "") {
  name = (name || "").trim();
  desc = (desc || "").trim();
  if (!name) {
    showPlaylistFormError("Playlist name cannot be empty.");
    return null;
  }
  if (name.length > 40) {
    showPlaylistFormError("Playlist name must be 40 characters or less.");
    return null;
  }

  const isDup = getAllPlaylists().some(p => (p.name || p.title || "").toLowerCase() === name.toLowerCase());
  if (isDup) {
    showPlaylistFormError(`A playlist named "${name}" already exists.`);
    return null;
  }

  let cover = state.customCoverDataUrl;
  if (!cover) {
    cover = generateGradientCoverDataUrl(state.selectedCoverGradient || "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)");
  }

  const newPlaylist = {
    id: `custom-${Date.now()}`,
    name: name,
    title: name,
    description: desc || "A custom playlist created by you.",
    songIds: [],
    createdAt: new Date().toISOString(),
    cover: cover
  };

  state.customPlaylists.push(newPlaylist);
  storage.set("userPlaylists", state.customPlaylists);
  storage.set("custom_playlists", state.customPlaylists);
  showToast(`Created playlist "${name}"`);
  renderSidebarPlaylists();
  if (state.currentView === "library") renderLibrary();
  navigateTo("playlist", newPlaylist);
  return newPlaylist;
}

function renamePlaylist(id, newName) {
  newName = (newName || "").trim();
  if (!newName) {
    showToast("Playlist name cannot be empty");
    return false;
  }
  if (newName.length > 40) {
    showToast("Playlist name must be 40 characters or less");
    return false;
  }

  const isDup = state.customPlaylists.some(p => p.id !== id && (p.name || p.title || "").toLowerCase() === newName.toLowerCase());
  if (isDup) {
    showToast(`A playlist named "${newName}" already exists`);
    return false;
  }

  const pl = state.customPlaylists.find(p => p.id === id);
  if (!pl) return false;

  pl.name = newName;
  pl.title = newName;
  storage.set("userPlaylists", state.customPlaylists);
  storage.set("custom_playlists", state.customPlaylists);
  showToast(`Renamed playlist to "${newName}"`);
  renderSidebarPlaylists();
  if (state.currentView === "library") renderLibrary();
  if (state.currentView === "playlist" && state.activePlaylist?.id === id) {
    renderCollectionPage("playlist", id, false);
  }
  return true;
}

function deletePlaylist(id) {
  const target = state.customPlaylists.find(p => p.id === id);
  if (!target) return false;

  state.customPlaylists = state.customPlaylists.filter(p => p.id !== id);
  state.pinnedIds = state.pinnedIds.filter(pid => pid !== id);
  state.recentPlaylists = state.recentPlaylists.filter(pid => pid !== id);
  storage.set("userPlaylists", state.customPlaylists);
  storage.set("custom_playlists", state.customPlaylists);
  storage.set("pinned_library_ids", state.pinnedIds);
  storage.set("recent_playlists", state.recentPlaylists);

  showToast(`Deleted playlist "${target.name || target.title}"`);
  renderSidebarPlaylists();
  if (state.currentView === "playlist" && state.activePlaylist?.id === id) {
    navigateTo("library");
  } else if (state.currentView === "library") {
    renderLibrary();
  }
  return true;
}

createPlaylistForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  let name = newPlaylistNameInput.value.trim();
  const desc = newPlaylistDescInput.value.trim();
  const targetId = editPlaylistId ? editPlaylistId.value : "";

  if (!targetId && !name) {
    name = getNextDefaultPlaylistName();
  }

  if (!name) {
    showPlaylistFormError("Playlist name cannot be empty.");
    return;
  }
  if (name.length > 40) {
    showPlaylistFormError("Playlist name must be 40 characters or less.");
    return;
  }

  const allPl = getAllPlaylists();
  const isDuplicate = allPl.some(pl => {
    if (targetId && pl.id === targetId) return false;
    return (pl.name || pl.title || "").toLowerCase() === name.toLowerCase();
  });
  if (isDuplicate) {
    showPlaylistFormError(`A playlist named "${name}" already exists.`);
    return;
  }

  if (targetId) {
    renamePlaylist(targetId, name);
    const targetPl = state.customPlaylists.find(p => p.id === targetId);
    if (targetPl) {
      targetPl.description = desc || "A custom playlist created by you.";
      if (state.customCoverDataUrl) targetPl.cover = state.customCoverDataUrl;
      storage.set("userPlaylists", state.customPlaylists);
      storage.set("custom_playlists", state.customPlaylists);
    }
    closeCreatePlaylistModal();
  } else {
    const cover = state.customCoverDataUrl || generateGradientCoverDataUrl(state.selectedCoverGradient || "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)");
    const created = await createPlaylist(name, desc, cover);
    if (created) closeCreatePlaylistModal();
  }
});

// ==========================================================================
// MODAL: DELETE PLAYLIST CONFIRMATION DIALOG (With 5-Second Undo Toast)
// ==========================================================================

let pendingDeleteTargetPlaylist = null;

function confirmDeletePlaylist(playlist) {
  if (!playlist) return;
  if (!isUserOwnedPlaylist(playlist)) {
    showToast("Default playlists cannot be deleted");
    return;
  }
  if (window.AuraModal && typeof window.AuraModal.confirm === "function") {
    const plTitle = playlist.name || playlist.title || "this playlist";
    window.AuraModal.confirm({
      title: "Delete Playlist?",
      message: `Are you sure you want to delete "${escapeHtml(plTitle)}"? This cannot be undone.`,
      confirmText: "Delete",
      danger: true,
      onConfirm: async () => {
        const curHash = window.location.hash || "";
        const deleted = await window.deletePlaylist(playlist.id);
        if (deleted && curHash === `#playlist/${encodeURIComponent(playlist.id)}`) {
          window.location.hash = "#library";
        }
      }
    });
    return;
  }
  pendingDeleteTargetPlaylist = playlist;
  if (deleteDialogTargetName) deleteDialogTargetName.textContent = `"${playlist.name || playlist.title}"`;
  openModal("delete-playlist-dialog");
  deleteCancelBtn.focus();
}

function closeDeletePlaylistDialog() {
  closeModal("delete-playlist-dialog");
  pendingDeleteTargetPlaylist = null;
}

if (deleteCancelBtn) deleteCancelBtn.addEventListener("click", closeDeletePlaylistDialog);

if (deleteConfirmBtn) {
  deleteConfirmBtn.addEventListener("click", () => {
    if (!pendingDeleteTargetPlaylist) return;
    const target = pendingDeleteTargetPlaylist;
    const targetIdx = state.customPlaylists.findIndex(p => p.id === target.id);
    deletePlaylist(target.id);
    closeDeletePlaylistDialog();

    // 5-second Undo option
    showToast(`Deleted playlist "${target.name || target.title}"`, "Undo", () => {
      if (targetIdx >= 0) {
        state.customPlaylists.splice(targetIdx, 0, target);
      } else {
        state.customPlaylists.push(target);
      }
      storage.set("userPlaylists", state.customPlaylists);
      storage.set("custom_playlists", state.customPlaylists);
      renderSidebarPlaylists();
      if (state.currentView === "library") renderLibrary();
      showToast(`Restored playlist "${target.name || target.title}"`);
    }, 5000);
  });
}

// ==========================================================================
// LIBRARY ITEM CONTEXT MENU
// ==========================================================================

let libCtxTargetItem = null;

function openLibraryContextMenu(x, y, item) {
  libCtxTargetItem = item;
  closeAllDropdowns();

  if (libCtxPinText) {
    libCtxPinText.textContent = state.pinnedIds.includes(item.id) ? "Unpin from Your Library" : "Pin to Your Library";
  }

  const isCustom = isUserOwnedPlaylist(item);
  if (libCtxCustomDivider) libCtxCustomDivider.style.display = isCustom ? "block" : "none";
  if (libCtxEdit) libCtxEdit.style.display = isCustom ? "flex" : "none";
  if (libCtxDelete) libCtxDelete.style.display = isCustom ? "flex" : "none";

  // Position within viewport bounds
  const menuWidth = 190;
  const menuHeight = 220;
  const posX = (x + menuWidth > window.innerWidth) ? x - menuWidth : x;
  const posY = (y + menuHeight > window.innerHeight) ? y - menuHeight : y;

  libraryItemMenu.style.left = `${posX}px`;
  libraryItemMenu.style.top = `${posY}px`;
  libraryItemMenu.style.display = "flex";
}

function closeLibraryContextMenu() {
  if (libraryItemMenu) libraryItemMenu.style.display = "none";
  libCtxTargetItem = null;
}

if (libCtxPlay) {
  libCtxPlay.addEventListener("click", () => {
    if (libCtxTargetItem) playPlaylistImmediately(libCtxTargetItem);
    closeLibraryContextMenu();
  });
}
if (libCtxQueue) {
  libCtxQueue.addEventListener("click", () => {
    if (libCtxTargetItem && libCtxTargetItem.songIds.length > 0) {
      state.queue.push(...libCtxTargetItem.songIds);
      storage.set("queue", state.queue);
      renderQueueList();
      showToast(`Added ${libCtxTargetItem.songIds.length} songs to queue`);
    }
    closeLibraryContextMenu();
  });
}
if (libCtxPin) {
  libCtxPin.addEventListener("click", () => {
    if (libCtxTargetItem) togglePinItem(libCtxTargetItem.id);
    closeLibraryContextMenu();
  });
}
if (libCtxEdit) {
  libCtxEdit.addEventListener("click", () => {
    if (libCtxTargetItem) openEditPlaylistModal(libCtxTargetItem);
    closeLibraryContextMenu();
  });
}
if (libCtxDelete) {
  libCtxDelete.addEventListener("click", () => {
    if (libCtxTargetItem) confirmDeletePlaylist(libCtxTargetItem);
    closeLibraryContextMenu();
  });
}

// Close helper for all floating menus
function closeAllDropdowns() {
  if (contextMenu) contextMenu.style.display = "none";
  if (libraryItemMenu) libraryItemMenu.style.display = "none";
  if (playlistDropdownMenu) playlistDropdownMenu.style.display = "none";
}

// ==========================================================================
// RIGHT PANEL QUEUE (Drag-to-Reorder & Item Removal)
// ==========================================================================

function renderQueueList() {
  queueList.innerHTML = "";

  state.queue.forEach((songId, idx) => {
    const song = getSongById(songId);
    if (!song) return;

    const isCurrent = state.currentSong && String(state.currentSong.id) === String(song.id);

    const item = document.createElement("div");
    item.className = `queue-item ${isCurrent ? "playing" : ""}`;
    item.setAttribute("draggable", "true");
    item.setAttribute("data-queue-idx", idx);
    item.setAttribute("data-song-id", song.id);

    item.innerHTML = `
      <img src="${song.cover}" alt="" class="queue-thumb">
      <div class="queue-info">
        <span class="queue-title">${song.title}</span>
        <span class="queue-artist">${song.artist}</span>
      </div>
      <button type="button" class="queue-remove-btn" aria-label="Remove from queue">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    // Click to play directly
    item.addEventListener("click", (e) => {
      if (e.target.closest(".queue-remove-btn")) return;
      state.queueIndex = idx;
      loadAndPlaySong(song);
    });

    // Remove from queue
    item.querySelector(".queue-remove-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      state.queue.splice(idx, 1);
      if (idx < state.queueIndex) state.queueIndex--;
      storage.set("queue", state.queue);
      renderQueueList();
      showToast(`Removed "${song.title}" from queue`);
    });

    // Drag-to-reorder handlers
    item.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", idx);
      item.classList.add("dragging");
    });

    item.addEventListener("dragend", () => {
      item.classList.remove("dragging");
    });

    item.addEventListener("dragover", (e) => {
      e.preventDefault();
    });

    item.addEventListener("drop", (e) => {
      e.preventDefault();
      const fromIdx = Number(e.dataTransfer.getData("text/plain"));
      const toIdx = idx;

      if (fromIdx !== toIdx) {
        const movedItem = state.queue.splice(fromIdx, 1)[0];
        state.queue.splice(toIdx, 0, movedItem);
        storage.set("queue", state.queue);
        renderQueueList();
      }
    });

    queueList.appendChild(item);
  });
  if (window.NowPlayingMarker) {
    window.NowPlayingMarker.apply(queueList);
  }
}

queueClearBtn.addEventListener("click", () => {
  if (state.currentSong) {
    state.queue = [state.currentSong.id];
    state.queueIndex = 0;
  } else {
    state.queue = [];
    state.queueIndex = 0;
  }
  storage.set("queue", state.queue);
  renderQueueList();
  showToast("Queue cleared");
});

// ==========================================================================
// CONTEXT MENU (Right Click or "..." Options on Songs)
// ==========================================================================

let contextMenuTargetSongId = null;
let contextMenuTargetPlaylistId = null;
let contextMenuTargetIndex = null;
let contextMenuTargetPlaylistObj = null;

function openContextMenu(x, y, songId, playlistId = null, rowIndex = null, playlistObj = null) {
  contextMenuTargetSongId = songId;
  contextMenuTargetPlaylistId = playlistId;
  contextMenuTargetIndex = rowIndex;
  contextMenuTargetPlaylistObj = playlistObj;

  const song = getSongById(songId);
  if (!song) return;
  closeAllDropdowns();

  // Like button text toggle
  const isLiked = state.likedSongs.has(songId);
  document.getElementById("ctx-like-text").textContent = isLiked ? "Remove from Liked Songs" : "Save to Liked Songs";
  document.getElementById("ctx-heart-icon").className = isLiked ? "fa-solid fa-heart text-red" : "fa-regular fa-heart";

  // Submenu: Add to Playlist list (with checkmarks + "New playlist")
  const submenu = document.getElementById("ctx-playlist-submenu");
  const allPlaylists = getAllPlaylists();
  submenu.innerHTML = `
    <button type="button" class="ctx-item ctx-new-playlist-item" id="ctx-create-new-pl-btn">
      <i class="fa-solid fa-plus"></i>
      <span>New playlist</span>
    </button>
    <div class="ctx-divider"></div>
  ` + allPlaylists.map(pl => {
    const hasSong = pl.songIds.includes(songId);
    return `
      <button type="button" class="ctx-item ${hasSong ? "already-in" : ""}" data-pl-id="${pl.id}">
        <span>${pl.title}</span>
        ${hasSong ? `<i class="fa-solid fa-check ctx-check-icon"></i>` : ""}
      </button>
    `;
  }).join("");

  const newPlBtn = document.getElementById("ctx-create-new-pl-btn");
  if (newPlBtn) {
    newPlBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeContextMenu();
      openCreatePlaylistModal();
    });
  }

  submenu.querySelectorAll(".ctx-item[data-pl-id]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const plId = btn.getAttribute("data-pl-id");
      addSongToPlaylist(songId, plId);
      closeContextMenu();
    });
  });

  // Reorder Options in Context Menu (Move Up / Move Down)
  const isCustomPl = playlistId && playlistId.startsWith("custom-");
  if (ctxReorderDivider) ctxReorderDivider.style.display = isCustomPl ? "block" : "none";
  if (ctxMoveUp) {
    ctxMoveUp.style.display = (isCustomPl && rowIndex > 0) ? "flex" : "none";
    ctxMoveUp.onclick = () => {
      if (playlistObj && rowIndex > 0) {
        reorderPlaylistSongs(playlistId, rowIndex, rowIndex - 1);
        closeContextMenu();
      }
    };
  }
  if (ctxMoveDown) {
    ctxMoveDown.style.display = (isCustomPl && playlistObj && rowIndex < playlistObj.songIds.length - 1) ? "flex" : "none";
    ctxMoveDown.onclick = () => {
      if (playlistObj && rowIndex < playlistObj.songIds.length - 1) {
        reorderPlaylistSongs(playlistId, rowIndex, rowIndex + 1);
        closeContextMenu();
      }
    };
  }

  // Remove from playlist option (if right-clicked inside a custom playlist)
  const removeDivider = document.getElementById("ctx-remove-divider");
  const removeBtn = document.getElementById("ctx-remove-from-playlist");
  if (isCustomPl) {
    removeDivider.style.display = "block";
    removeBtn.style.display = "flex";
  } else {
    removeDivider.style.display = "none";
    removeBtn.style.display = "none";
  }

  // Position within viewport bounds
  const menuWidth = 210;
  const menuHeight = 260;
  const posX = (x + menuWidth > window.innerWidth) ? x - menuWidth : x;
  const posY = (y + menuHeight > window.innerHeight) ? y - menuHeight : y;

  contextMenu.style.left = `${posX}px`;
  contextMenu.style.top = `${posY}px`;
  contextMenu.style.display = "flex";
}

function closeContextMenu() {
  contextMenu.style.display = "none";
}

document.getElementById("ctx-play-now").addEventListener("click", () => {
  if (contextMenuTargetSongId) {
    loadAndPlaySong(getSongById(contextMenuTargetSongId));
    closeContextMenu();
  }
});

document.getElementById("ctx-add-queue").addEventListener("click", async () => {
  if (contextMenuTargetSongId) {
    const song = getSongById(contextMenuTargetSongId);
    if (song && !isPlayable(song)) {
      showToast("This song is unavailable", { type: "error" });
      closeContextMenu();
      return;
    }
    if (window.AuraAPI) {
      try {
        await AuraAPI.post(`/me/player/queue?uri=aura:track:${contextMenuTargetSongId}`);
        updatePrevNextDisabled();
      } catch (e) {}
    } else {
      state.queue.push(contextMenuTargetSongId);
      storage.set("queue", state.queue);
      renderQueueList();
    }
    showToast(song ? `Added "${song.title}" to queue` : "Added to queue");
    closeContextMenu();
  }
});

const ctxPlayNextBtn = document.getElementById("ctx-play-next");
if (ctxPlayNextBtn) {
  ctxPlayNextBtn.addEventListener("click", async () => {
    if (contextMenuTargetSongId) {
      const song = getSongById(contextMenuTargetSongId);
      if (song && !isPlayable(song)) {
        showToast("This song is unavailable", { type: "error" });
        closeContextMenu();
        return;
      }
      if (window.AuraAPI) {
        try {
          await AuraAPI.post(`/me/player/queue?uri=aura:track:${contextMenuTargetSongId}&position=next`);
          updatePrevNextDisabled();
        } catch (e) {}
      } else {
        const insertAt = Math.min(state.queue.length, Math.max(0, state.queueIndex + 1));
        state.queue.splice(insertAt, 0, contextMenuTargetSongId);
        storage.set("queue", state.queue);
        renderQueueList();
      }
      showToast(song ? `Will play "${song.title}" next` : "Will play next");
      closeContextMenu();
    }
  });
}

document.getElementById("ctx-like-song").addEventListener("click", () => {
  if (contextMenuTargetSongId) {
    toggleLikeSong(contextMenuTargetSongId);
    closeContextMenu();
  }
});

document.getElementById("ctx-remove-from-playlist").addEventListener("click", () => {
  if (contextMenuTargetSongId && contextMenuTargetPlaylistId) {
    removeSongFromPlaylist(contextMenuTargetSongId, contextMenuTargetPlaylistId);
    closeContextMenu();
  }
});

if (ctxGoArtist) {
  ctxGoArtist.addEventListener("click", () => {
    if (contextMenuTargetSongId) {
      const song = getSongById(contextMenuTargetSongId);
      if (song && song.artist) {
        if (window.AuraRouter) {
          window.location.hash = `#artist/${encodeURIComponent(song.artist)}`;
        } else {
          const artist = getDerivedArtists().find(a => a.name.toLowerCase() === song.artist.toLowerCase());
          if (artist) openLibraryItem(artist);
          else showToast(`Artist "${song.artist}"`);
        }
      }
    }
    closeContextMenu();
  });
}

if (ctxGoAlbum) {
  ctxGoAlbum.addEventListener("click", () => {
    if (contextMenuTargetSongId) {
      const song = getSongById(contextMenuTargetSongId);
      if (song && song.album) {
        if (window.AuraRouter) {
          window.location.hash = `#album/${encodeURIComponent(song.album)}`;
        } else {
          const album = getDerivedAlbums().find(a => a.title.toLowerCase() === song.album.toLowerCase());
          if (album) openLibraryItem(album);
          else showToast(`Album "${song.album}"`);
        }
      }
    }
    closeContextMenu();
  });
}

// Add Song to Playlist with Duplicate Prevention
function addSongToPlaylist(a, b) {
  let playlistId, songId;
  if (typeof a === "string" && (typeof b === "number" || typeof b === "string")) {
    playlistId = a;
    songId = Number(b);
  } else {
    songId = Number(a);
    playlistId = String(b);
  }

  const pl = getAllPlaylists().find(p => p.id === playlistId);
  if (!pl) return false;

  const song = getSongById(songId);
  const songTitle = song ? song.title : "Song";
  const plTitle = pl.name || pl.title || "Playlist";

  if (pl.songIds.includes(songId)) {
    showToast(`"${songTitle}" is already in "${plTitle}"`);
    return false;
  }

  pl.songIds.push(songId);
  if (playlistId.startsWith("custom-")) {
    storage.set("userPlaylists", state.customPlaylists);
    storage.set("custom_playlists", state.customPlaylists);
  }
  showToast(`Added "${songTitle}" to "${plTitle}"`);
  renderSidebarPlaylists();
  if (state.currentView === "library") renderLibrary();
  if (state.currentView === "playlist" && state.activePlaylist?.id === pl.id) {
    renderCollectionPage("playlist", pl.id, false);
  }
  return true;
}

function removeSongFromPlaylist(a, b) {
  let playlistId, songId;
  if (typeof a === "string" && (typeof b === "number" || typeof b === "string")) {
    playlistId = a;
    songId = Number(b);
  } else {
    songId = Number(a);
    playlistId = String(b);
  }

  const pl = state.customPlaylists.find(p => p.id === playlistId);
  if (!pl) return false;

  const removedIdx = pl.songIds.indexOf(songId);
  if (removedIdx === -1) return false;

  const song = getSongById(songId);
  const songTitle = song ? song.title : "Song";
  const plTitle = pl.name || pl.title || "Playlist";

  pl.songIds.splice(removedIdx, 1);
  storage.set("userPlaylists", state.customPlaylists);
  storage.set("custom_playlists", state.customPlaylists);

  showToast(`Removed "${songTitle}" from "${plTitle}"`, "Undo", () => {
    pl.songIds.splice(removedIdx, 0, songId);
    storage.set("userPlaylists", state.customPlaylists);
    storage.set("custom_playlists", state.customPlaylists);
    renderSidebarPlaylists();
    if (state.currentView === "library") renderLibrary();
    if (state.currentView === "playlist" && state.activePlaylist?.id === pl.id) {
      renderCollectionPage("playlist", pl.id, false);
    }
    showToast(`Restored "${songTitle}" to "${plTitle}"`);
  });

  renderSidebarPlaylists();
  if (state.currentView === "library") renderLibrary();
  if (state.currentView === "playlist" && state.activePlaylist?.id === pl.id) {
    renderCollectionPage("playlist", pl.id, false);
  }
  return true;
}

// Reorder Songs in Custom Playlist
function reorderPlaylistSongs(playlistId, fromIdx, toIdx) {
  const pl = state.customPlaylists.find(p => p.id === playlistId);
  if (!pl) return;
  const moved = pl.songIds.splice(fromIdx, 1)[0];
  pl.songIds.splice(toIdx, 0, moved);
  storage.set("custom_playlists", state.customPlaylists);
  renderPlaylistView(pl);
}

window.addEventListener("click", (e) => {
  if (contextMenu && !contextMenu.contains(e.target)) closeContextMenu();
  if (libraryItemMenu && !libraryItemMenu.contains(e.target)) closeLibraryContextMenu();
  if (playlistDropdownMenu && !playlistDropdownMenu.contains(e.target) && (!heroMoreBtn || !heroMoreBtn.contains(e.target))) {
    playlistDropdownMenu.style.display = "none";
  }
  if (!profileMenu.contains(e.target) && !profileBtn.contains(e.target)) closeProfileMenu();
});

// Profile Dropdown
profileBtn.addEventListener("click", () => {
  profileMenu.classList.toggle("show");
});

function closeProfileMenu() {
  profileMenu.classList.remove("show");
}

// Profile Modal Management
const profileModal = document.getElementById("profile-modal");
const profileForm = document.getElementById("profile-form");
const profileNameInput = document.getElementById("profile-name-input");
const profileModalCloseBtn = document.getElementById("profile-modal-close-btn");
const profileModalCancelBtn = document.getElementById("profile-modal-cancel-btn");
const menuProfileBtn = document.getElementById("menu-profile");

if (menuProfileBtn) {
  menuProfileBtn.addEventListener("click", () => {
    closeProfileMenu();
    window.location.hash = "#profile";
  });
}

const menuSettingsBtn = document.getElementById("menu-settings");
if (menuSettingsBtn) {
  menuSettingsBtn.addEventListener("click", () => {
    closeProfileMenu();
    window.location.hash = "#settings";
  });
}

const menuLogoutBtn = document.getElementById("menu-logout");
if (menuLogoutBtn) {
  menuLogoutBtn.addEventListener("click", () => {
    closeProfileMenu();
    if (window.AuraAuth && typeof window.AuraAuth.logOut === "function") {
      window.AuraAuth.logOut();
    }
  });
}

if (profileModalCloseBtn) {
  profileModalCloseBtn.addEventListener("click", () => profileModal.classList.remove("show"));
}
if (profileModalCancelBtn) {
  profileModalCancelBtn.addEventListener("click", () => profileModal.classList.remove("show"));
}

if (profileForm) {
  profileForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newName = profileNameInput.value.trim();
    state.userProfileName = newName;
    storage.set("user_profile_name", newName);

    if (newName && window.AuraAuth && typeof window.AuraAuth.updateProfile === "function") {
      window.AuraAuth.updateProfile({ name: newName });
    }
    syncDisplayNameEverywhere(newName || "User");

    profileModal.classList.remove("show");
    showToast(newName ? `Profile updated: ${newName}` : "Profile updated");
  });
}

// ==========================================================================
// 9. KEYBOARD SHORTCUTS
// Space = play/pause, Left/Right = seek 5s, Up/Down = volume,
// N = next, P = prev, M = mute, L = like
// ==========================================================================

document.addEventListener("keydown", (e) => {
  // Ignore shortcuts when user is focused inside an input or textarea
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
    if (e.key === "Escape") {
      e.target.blur();
      closeContextMenu();
      closeProfileMenu();
      createPlaylistModal.classList.remove("show");
    }
    return;
  }

  switch (e.code) {
    case "Space":
      e.preventDefault();
      togglePlayPause();
      break;
    case "ArrowRight":
      e.preventDefault();
      audio.currentTime = Math.min(audio.currentTime + 5, audio.duration || 100);
      break;
    case "ArrowLeft":
      e.preventDefault();
      audio.currentTime = Math.max(audio.currentTime - 5, 0);
      break;
    case "ArrowUp":
      e.preventDefault();
      setVolume(Math.min(1, state.volume + 0.05));
      break;
    case "ArrowDown":
      e.preventDefault();
      setVolume(Math.max(0, state.volume - 0.05));
      break;
    case "KeyN":
      e.preventDefault();
      playNextSong();
      break;
    case "KeyP":
      e.preventDefault();
      playPreviousSong();
      break;
    case "KeyM":
      e.preventDefault();
      toggleMute();
      break;
    case "KeyL":
      e.preventDefault();
      if (state.currentSong) toggleLikeSong(state.currentSong.id);
      break;
    case "KeyS":
      e.preventDefault();
      toggleShuffle();
      break;
    case "KeyR":
      e.preventDefault();
      toggleRepeat();
      break;
    case "KeyF":
      e.preventDefault();
      if (fullscreenOverlay.classList.contains("active")) {
        closeFullscreen();
      } else {
        openFullscreen();
      }
      break;
    case "KeyY":
      e.preventDefault();
      toggleLyrics();
      break;
    case "KeyQ":
      e.preventDefault();
      barPanelToggleBtn.click();
      break;
    case "Escape":
      if (fullscreenOverlay.classList.contains("active")) {
        closeFullscreen();
      } else if (state.currentView === "lyrics") {
        navigateTo(state.previousViewBeforeLyrics || "home");
      } else {
        closeContextMenu();
        closeLibraryContextMenu();
        closeProfileMenu();
        if (playlistDropdownMenu) playlistDropdownMenu.style.display = "none";
        closeCreatePlaylistModal();
        closeDeletePlaylistDialog();
        if (profileModal) profileModal.classList.remove("show");
      }
      break;
  }
});

// ==========================================================================
// INITIAL MOUNT & INITIALIZATION
// ==========================================================================

window.addEventListener("DOMContentLoaded", () => {
  // Apply saved theme
  const savedTheme = (window.AuraAuth && typeof window.AuraAuth.getSetting === "function" && window.AuraAuth.getSetting('theme')) ||
                     (typeof storage !== "undefined" && storage.get ? storage.get("theme", null) : null) ||
                     localStorage.getItem("theme") ||
                     state.theme ||
                     "dark";
  applyTheme(savedTheme);

  // Restore saved settings
  setVolume(state.volume);
  if (barShuffleBtn) barShuffleBtn.classList.toggle("active", state.shuffle);
  const barAutoplayBtn = document.getElementById("bar-autoplay-btn");
  if (barAutoplayBtn) barAutoplayBtn.classList.toggle("active", state.autoplay);

  if (barRepeatBtn) {
    if (state.repeatMode === 1) {
      barRepeatBtn.classList.add("active");
    } else if (state.repeatMode === 2) {
      barRepeatBtn.classList.add("active", "repeat-one");
      if (barRepeatBadge) barRepeatBadge.style.display = "flex";
    }
  }

  // Sync profile display name across Top Bar, Dropdown, and active views from AuraAuth
  syncDisplayNameEverywhere();
  window.addEventListener("auth:profile", (e) => {
    syncDisplayNameEverywhere(e && e.detail && e.detail.name);
  });
  if (window.AuraAuth && typeof window.AuraAuth.onAuthChange === "function") {
    window.AuraAuth.onAuthChange((u) => {
      if (u && u.name) syncDisplayNameEverywhere(u.name);
    });
  }

  // Restore Library Filter and View Mode
  if (libraryFilterChips) {
    libraryFilterChips.forEach(chip => {
      const filter = chip.getAttribute("data-filter");
      const isActive = filter === state.libraryFilter;
      chip.classList.toggle("active", isActive);
      chip.setAttribute("aria-pressed", isActive ? "true" : "false");

      chip.addEventListener("click", () => {
        if (state.libraryFilter === filter && filter !== "all") {
          state.libraryFilter = "all";
        } else {
          state.libraryFilter = filter;
        }
        storage.set("library_filter", state.libraryFilter);
        libraryFilterChips.forEach(c => {
          const act = c.getAttribute("data-filter") === state.libraryFilter;
          c.classList.toggle("active", act);
          c.setAttribute("aria-pressed", act ? "true" : "false");
        });
        renderLibraryView();
      });
    });
  }

  // Restore Library Sort Select
  if (librarySortSelect) {
    librarySortSelect.value = state.librarySort;
    librarySortSelect.addEventListener("change", () => {
      state.librarySort = librarySortSelect.value;
      storage.set("library_sort", state.librarySort);
      renderLibraryView();
    });
  }

  // View Mode Toggles
  if (viewToggleGrid) {
    viewToggleGrid.addEventListener("click", () => {
      state.libraryViewMode = "grid";
      storage.set("library_view_mode", "grid");
      renderLibraryView();
    });
  }
  if (viewToggleList) {
    viewToggleList.addEventListener("click", () => {
      state.libraryViewMode = "list";
      storage.set("library_view_mode", "list");
      renderLibraryView();
    });
  }

  // Library Search Box (Debounced 200ms)
  let libSearchTimeout = null;
  if (libSearchInput) {
    libSearchInput.addEventListener("input", () => {
      clearTimeout(libSearchTimeout);
      libSearchTimeout = setTimeout(() => {
        state.librarySearchQuery = libSearchInput.value.trim();
        if (libSearchClear) libSearchClear.style.display = state.librarySearchQuery ? "block" : "none";
        renderLibraryView();
      }, 200);
    });
  }
  if (libSearchClear) {
    libSearchClear.addEventListener("click", () => {
      libSearchInput.value = "";
      state.librarySearchQuery = "";
      libSearchClear.style.display = "none";
      renderLibraryView();
      libSearchInput.focus();
    });
  }

  // Populate Sidebar Playlists
  renderSidebarPlaylists();

  // Render initial Home View
  renderHomeView();

  // Build In-Memory Search Index
  buildSearchIndex();

  // Handle Initial Search Query if present in Hash
  if (window.location.hash.startsWith("#search")) {
    const qIndex = window.location.hash.indexOf("?q=");
    if (qIndex !== -1) {
      const q = decodeURIComponent(window.location.hash.substring(qIndex + 3));
      setSearchQuery(q);
    }
  }

  // Run availability check quietly (no toast spam) and mark unavailable songs
  checkSongAvailability();

  // Ensure Home view is active if no valid hash
  if (!window.location.hash || window.location.hash === "#home" || window.location.hash === "#undefined") {
    navigateTo("home", null, false);
  } else {
    handleHashRouting();
  }

  // Load first song in queue into the player (without autoplaying sound)
  const initialSong = getSongById(state.queue[0]) || SAMPLE_SONGS[0];
  loadAndPlaySong(initialSong, false);
  pauseAudio(); // Ensure compliant with browser autoplay rules

  // Render Queue in Right Panel
  renderQueueList();
});

// Global Event Delegation for Dynamic Buttons (.row-heart-btn, .card-heart-btn, .row-options-btn, .btn-clear-history, modal overlays)
document.addEventListener("click", (e) => {
  // 1. Heart buttons delegation
  const heartBtn = e.target.closest(".row-heart-btn, .card-heart-btn");
  if (heartBtn) {
    e.stopPropagation();
    e.preventDefault();
    const songId = Number(heartBtn.getAttribute("data-song-id"));
    if (songId) toggleLike(songId);
    return;
  }

  // 2. Row 3-dot options button delegation
  const optionsBtn = e.target.closest(".row-options-btn");
  if (optionsBtn) {
    e.stopPropagation();
    e.preventDefault();
    const songId = Number(optionsBtn.getAttribute("data-song-id"));
    const rect = optionsBtn.getBoundingClientRect();
    const plId = state.activePlaylist ? state.activePlaylist.id : null;
    openContextMenu(rect.left, rect.bottom + 4, songId, plId);
    return;
  }

  // 3. Clear history buttons delegation
  const clearBtn = e.target.closest(".btn-clear-history, #lib-clear-history-btn, #home-clear-history-btn");
  if (clearBtn) {
    e.stopPropagation();
    e.preventDefault();
    clearRecentlyPlayed();
    return;
  }

  // 4. Close modals on backdrop click
  if (e.target.classList.contains("modal-overlay")) {
    closeModal(e.target);
  }
});

// Global Keyboard Accessibility: Esc closes all modals and menus
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-overlay.show").forEach(m => closeModal(m));
    closeAllDropdowns();
  }
});


// ==========================================================================
// TOOLTIPS ON ALL ICON BUTTONS
// Automatically transfers title/aria-label to data-tooltip for sleek hover tooltips
// ==========================================================================
function initTooltips() {
  const selector = 'button, [role="button"], .icon-btn, .ctrl-btn, .ctrl-icon-btn, .bar-ctrl-btn, .row-heart-btn, .card-heart-btn, .row-options-btn, .btn-clear-history, .hero-circle-btn';
  document.querySelectorAll(selector).forEach(btn => {
    const tip = btn.getAttribute("title") || btn.getAttribute("aria-label");
    if (tip && !btn.hasAttribute("data-tooltip")) {
      btn.setAttribute("data-tooltip", tip);
    }
    if (btn.hasAttribute("title")) {
      btn.dataset.originalTitle = btn.getAttribute("title");
      btn.removeAttribute("title");
    }
  });
}

// Live hover delegation for dynamically injected icon buttons
document.addEventListener("mouseenter", (e) => {
  const btn = e.target.closest && e.target.closest('button, [role="button"], .icon-btn, .ctrl-btn, .ctrl-icon-btn, .bar-ctrl-btn, .row-heart-btn, .card-heart-btn, .row-options-btn, .btn-clear-history, .hero-circle-btn');
  if (!btn) return;
  if (btn.hasAttribute("title")) {
    const text = btn.getAttribute("title");
    btn.dataset.originalTitle = text;
    btn.setAttribute("data-tooltip", text);
    btn.removeAttribute("title");
  } else if (!btn.hasAttribute("data-tooltip") && btn.getAttribute("aria-label")) {
    btn.setAttribute("data-tooltip", btn.getAttribute("aria-label"));
  }
}, true);

// Initialize tooltips on load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTooltips);
} else {
  initTooltips();
}


// ==========================================================================
// CREATE SLIDER HELPER (Progress & Seek Dragging)
// ==========================================================================
function createSlider(el, { onInput, onChange } = {}) {
  if (!el) return null;
  let dragging = false;
  const fill = el.querySelector('.slider-fill');
  const thumb = el.querySelector('.slider-thumb');

  function getPct(e) {
    const rect = el.getBoundingClientRect();
    const clientX = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const offsetX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    return rect.width > 0 ? offsetX / rect.width : 0;
  }

  function setUI(pct) {
    const clamped = Math.max(0, Math.min(1, pct));
    if (fill) fill.style.width = (clamped * 100) + '%';
    if (thumb) thumb.style.left = (clamped * 100) + '%';
    el.setAttribute('aria-valuenow', Math.round(clamped * 100));
  }

  el.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    el.classList.add('dragging');
    const p = getPct(e);
    setUI(p);
    if (onInput) onInput(p);
    if (onChange) onChange(p);
  });

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const p = getPct(e);
    setUI(p);
    if (onInput) onInput(p);
  });

  window.addEventListener('mouseup', (e) => {
    if (dragging) {
      dragging = false;
      el.classList.remove('dragging');
      const p = getPct(e);
      if (onChange) onChange(p);
    }
  });

  el.addEventListener('touchstart', (e) => {
    dragging = true;
    el.classList.add('dragging');
    const p = getPct(e);
    setUI(p);
    if (onInput) onInput(p);
    if (onChange) onChange(p);
  }, { passive: true });

  el.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    if (e.cancelable) e.preventDefault();
    const p = getPct(e);
    setUI(p);
    if (onInput) onInput(p);
  }, { passive: false });

  el.addEventListener('touchend', (e) => {
    if (dragging) {
      dragging = false;
      el.classList.remove('dragging');
      const p = getPct(e);
      if (onChange) onChange(p);
    }
  });

  el.addEventListener('keydown', (e) => {
    let currentPct = parseFloat(el.getAttribute('aria-valuenow') || 0) / 100;
    let newPct = currentPct;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') newPct = Math.min(1, currentPct + 0.05);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') newPct = Math.max(0, currentPct - 0.05);
    else if (e.key === 'PageUp') newPct = Math.min(1, currentPct + 0.1);
    else if (e.key === 'PageDown') newPct = Math.max(0, currentPct - 0.1);
    else if (e.key === 'Home') newPct = 0;
    else if (e.key === 'End') newPct = 1;
    else return;

    e.preventDefault();
    setUI(newPct);
    if (onInput) onInput(newPct);
    if (onChange) onChange(newPct);
  });

  return {
    setUI,
    isDragging: () => dragging
  };
}

// ==========================================================================
// RESPONSIVE DESIGN CONTROLLER (Step 3 JS)
// Desktop (1024px+), Tablet (640px-1023px), Mobile (<640px)
// ==========================================================================

/* ---------- Breakpoints ---------- */
const mqMobile = window.matchMedia('(max-width: 767px)');

/* ---------- Collapsible sidebar (desktop >= 768px) & Slide-in Drawer (mobile < 768px) ---------- */
const appEl = document.querySelector('#app') || document.querySelector('#app-layout');
const sidebarToggle = document.querySelector('#sidebar-toggle') || document.querySelector('#sidebar-toggle-btn');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenuIcon = document.getElementById('mobile-menu-icon');
const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
const mobileNavBackdrop = document.getElementById('mobile-nav-backdrop');
const drawerCloseBtn = document.getElementById('drawer-close-btn');
const drawerCreatePlBtn = document.getElementById('drawer-create-playlist-btn');
const drawerAuthBtn = document.getElementById('drawer-auth-btn');
const drawerAuthLabel = document.getElementById('drawer-auth-label');
const sidebarHoverTooltip = document.getElementById('sidebar-hover-tooltip');

function setSidebarCollapsed(collapsed, { persist = true } = {}) {
  if (!appEl || !sidebarToggle) return;
  appEl.classList.toggle('sidebar-collapsed', collapsed);
  sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
  sidebarToggle.setAttribute('aria-label', collapsed ? 'Open menu' : 'Close menu');
  if (sidebarHoverTooltip) sidebarHoverTooltip.hidden = true;
  if (persist && !mqMobile.matches) {
    try { localStorage.setItem('sidebarCollapsed', String(collapsed)); } catch (e) {}
  }
}

function initSidebar() {
  if (mqMobile.matches) {
    setSidebarCollapsed(false, { persist: false });
    return;
  }
  closeMobileNavDrawer({ restoreFocus: false });
  let saved = false;
  try { saved = localStorage.getItem('sidebarCollapsed') === 'true'; } catch (e) {}
  setSidebarCollapsed(saved, { persist: false });
}

if (sidebarToggle) {
  sidebarToggle.addEventListener('click', () => {
    setSidebarCollapsed(!appEl.classList.contains('sidebar-collapsed'));
  });
}

// Collapsed sidebar hover tooltip (desktop >= 768px)
const sidebarEl = document.getElementById('sidebar');
if (sidebarEl && sidebarHoverTooltip) {
  const showCollapsedTip = (target) => {
    if (!appEl || !appEl.classList.contains('sidebar-collapsed') || mqMobile.matches) return;
    const item = target.closest('.nav-item, .playlist-entry, .sidebar-toggle-btn');
    if (!item) {
      sidebarHoverTooltip.hidden = true;
      return;
    }
    const label = item.getAttribute('title') || item.querySelector('.nav-label, .entry-title')?.textContent?.trim();
    if (!label) return;
    const rect = item.getBoundingClientRect();
    sidebarHoverTooltip.textContent = label;
    sidebarHoverTooltip.hidden = false;
    sidebarHoverTooltip.style.left = `${rect.right + 10}px`;
    sidebarHoverTooltip.style.top = `${Math.max(8, rect.top + (rect.height - sidebarHoverTooltip.offsetHeight) / 2)}px`;
  };
  sidebarEl.addEventListener('mouseover', (e) => showCollapsedTip(e.target));
  sidebarEl.addEventListener('focusin', (e) => showCollapsedTip(e.target));
  sidebarEl.addEventListener('mouseleave', () => { sidebarHoverTooltip.hidden = true; });
  sidebarEl.addEventListener('focusout', () => { sidebarHoverTooltip.hidden = true; });
}

function syncDrawerAuthLabel() {
  if (!drawerAuthLabel) return;
  const auth = window.AuraAuth;
  const isSignedIn = auth && typeof auth.isAuthenticated === 'function' && auth.isAuthenticated() && !auth.getUser()?.isGuest;
  drawerAuthLabel.textContent = isSignedIn ? 'Log out' : 'Log in / Sign up';
}

let drawerLastFocus = null;

function openMobileNavDrawer() {
  if (!mobileNavDrawer || !mobileNavBackdrop || !mqMobile.matches) return;
  drawerLastFocus = document.activeElement;
  syncDrawerAuthLabel();
  mobileNavBackdrop.hidden = false;
  mobileNavDrawer.hidden = false;
  requestAnimationFrame(() => {
    mobileNavBackdrop.classList.add('open');
    mobileNavDrawer.classList.add('open');
  });
  document.body.classList.add('drawer-open');
  if (mobileMenuBtn) {
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
    mobileMenuBtn.setAttribute('aria-label', 'Close menu');
  }
  if (mobileMenuIcon) {
    mobileMenuIcon.className = 'fa-solid fa-xmark';
  }
  setTimeout(() => {
    if (drawerCloseBtn) drawerCloseBtn.focus();
  }, 20);
}

function closeMobileNavDrawer({ restoreFocus = true } = {}) {
  if (!mobileNavDrawer || !mobileNavBackdrop) return;
  const wasOpen = mobileNavDrawer.classList.contains('open') || !mobileNavDrawer.hidden;
  if (!wasOpen) return;
  mobileNavBackdrop.classList.remove('open');
  mobileNavDrawer.classList.remove('open');
  document.body.classList.remove('drawer-open');
  if (mobileMenuBtn) {
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileMenuBtn.setAttribute('aria-label', 'Open menu');
  }
  if (mobileMenuIcon) {
    mobileMenuIcon.className = 'fa-solid fa-bars';
  }
  const hideDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200;
  setTimeout(() => {
    if (!mobileNavDrawer.classList.contains('open')) {
      mobileNavDrawer.hidden = true;
      mobileNavBackdrop.hidden = true;
    }
  }, hideDelay);
  if (restoreFocus && mobileMenuBtn && mqMobile.matches) {
    mobileMenuBtn.focus();
  } else if (restoreFocus && drawerLastFocus && typeof drawerLastFocus.focus === 'function') {
    drawerLastFocus.focus();
  }
}

window.closeMobileNavDrawer = closeMobileNavDrawer;

if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener('click', () => {
    if (mobileNavDrawer && mobileNavDrawer.classList.contains('open')) {
      closeMobileNavDrawer();
    } else {
      openMobileNavDrawer();
    }
  });
}

if (drawerCloseBtn) {
  drawerCloseBtn.addEventListener('click', () => closeMobileNavDrawer());
}

if (mobileNavBackdrop) {
  mobileNavBackdrop.addEventListener('click', () => closeMobileNavDrawer());
}

if (drawerCreatePlBtn) {
  drawerCreatePlBtn.addEventListener('click', () => {
    closeMobileNavDrawer({ restoreFocus: false });
    if (typeof openCreatePlaylistModal === 'function') openCreatePlaylistModal();
  });
}

if (drawerAuthBtn) {
  drawerAuthBtn.addEventListener('click', () => {
    closeMobileNavDrawer({ restoreFocus: false });
    if (window.AuraAuth && typeof window.AuraAuth.logOut === 'function') {
      window.AuraAuth.logOut();
    } else {
      window.location.hash = '#login';
    }
  });
}

if (mobileNavDrawer) {
  mobileNavDrawer.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (link) {
      closeMobileNavDrawer({ restoreFocus: false });
    }
  });

  // Keep Tab focus inside open drawer on mobile
  mobileNavDrawer.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !mobileNavDrawer.classList.contains('open')) return;
    const focusables = Array.from(mobileNavDrawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(el => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileNavDrawer && mobileNavDrawer.classList.contains('open')) {
    e.preventDefault();
    closeMobileNavDrawer();
  }
});

mqMobile.addEventListener('change', initSidebar);
initSidebar();

/* ---------- Keep sidebar nav and bottom tab bar in sync ---------- */
function setActiveNav(view) {
  document.querySelectorAll('[data-view]').forEach((el) => {
    const active = el.dataset.view === view;
    el.classList.toggle('active', active);
    if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
  });
}

function showView(view) {
  if (typeof navigateTo === 'function') {
    navigateTo(view);
  }
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-view]');
  if (!link) return;
  e.preventDefault();
  const view = link.dataset.view;
  setActiveNav(view);
  if (typeof showView === 'function') showView(view);
  const mainEl = document.querySelector('#main') || document.querySelector('#main-content');
  if (mainEl) mainEl.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---------- Full-screen Now Playing (mobile) ---------- */
const npOverlay = document.querySelector('#np-overlay');
// const playerBar already declared at top-level (reusing existing reference)
let npLastFocus = null;

function openNowPlaying() {
  if (!npOverlay || !mqMobile.matches || npOverlay.classList.contains('open')) return;
  const activeSong = state.currentSong || (window.Playback && typeof window.Playback.getState === 'function' ? window.Playback.getState().currentSong : null) || window.currentSong;
  if (activeSong) syncNowPlayingUI(activeSong);
  npLastFocus = document.activeElement;
  npOverlay.hidden = false;
  requestAnimationFrame(() => npOverlay.classList.add('open')); // lets the slide-up transition run
  document.body.classList.add('np-open');
  if (npExpandBtn) npExpandBtn.setAttribute('aria-expanded', 'true');
  history.pushState({ np: true }, '');                           // phone Back button closes the overlay
  const closeBtn = document.querySelector('#np-close');
  if (closeBtn) setTimeout(() => closeBtn.focus(), 50);
}

function closeNowPlaying(fromPopState = false) {
  if (!npOverlay || !npOverlay.classList.contains('open')) return;
  npOverlay.classList.remove('open');
  document.body.classList.remove('np-open');
  if (npExpandBtn) npExpandBtn.setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (!npOverlay.classList.contains('open')) npOverlay.hidden = true; }, 320);
  if (npLastFocus && typeof npLastFocus.focus === 'function') npLastFocus.focus();
  if (!fromPopState && history.state && history.state.np) history.back();
}

// Open: tap the mini player (but not its buttons)
if (playerBar) {
  playerBar.addEventListener('click', (e) => {
    if (!mqMobile.matches) return;
    if (e.target.closest('button:not(.np-expand), .slider, a')) return;
    openNowPlaying();
  });
}

const npCloseBtn = document.querySelector('#np-close');
if (npCloseBtn) npCloseBtn.addEventListener('click', () => closeNowPlaying());

const npExpandBtn = document.querySelector('#np-expand');
if (npExpandBtn) npExpandBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (mqMobile.matches) {
    if (npOverlay && npOverlay.classList.contains('open')) {
      closeNowPlaying();
    } else {
      openNowPlaying();
    }
  } else {
    if (fullscreenOverlay && fullscreenOverlay.classList.contains('active')) {
      closeFullscreen();
    } else {
      openFullscreen();
    }
  }
});

window.addEventListener('popstate', () => closeNowPlaying(true));
mqMobile.addEventListener('change', () => { if (!mqMobile.matches) closeNowPlaying(); });

// Esc closes, Tab stays inside the overlay (focus trap)
document.addEventListener('keydown', (e) => {
  if (!npOverlay || !npOverlay.classList.contains('open')) return;
  if (e.key === 'Escape') return closeNowPlaying();
  if (e.key !== 'Tab') return;
  const items = [...npOverlay.querySelectorAll('button, [tabindex="0"], a[href]')].filter((el) => !el.disabled);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

// Swipe down on the header to close
(() => {
  const handle = document.querySelector('#np-header');
  if (!handle || !npOverlay) return;
  let startY = null, dy = 0;
  handle.addEventListener('touchstart', (e) => {
    startY = e.touches[0].clientY; dy = 0; npOverlay.style.transition = 'none';
  }, { passive: true });
  handle.addEventListener('touchmove', (e) => {
    if (startY === null) return;
    dy = Math.max(0, e.touches[0].clientY - startY);
    npOverlay.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  handle.addEventListener('touchend', () => {
    if (startY === null) return;
    npOverlay.style.transition = ''; npOverlay.style.transform = '';
    if (dy > 120) closeNowPlaying();
    startY = null;
  });
})();

/* ---------- Keep the full-screen view in sync with the player ---------- */
function syncNowPlayingUI(song) {
  if (!song) return;
  const art = document.querySelector('#np-art');
  if (art) {
    art.src = song.cover;
    art.alt = `${song.title} album art`;
  }
  const titleEl = document.querySelector('#np-title');
  if (titleEl) titleEl.textContent = song.title;
  const artistEl = document.querySelector('#np-artist');
  if (artistEl) artistEl.textContent = song.artist;
  const totalEl = document.querySelector('#np-total');
  if (totalEl) totalEl.textContent = formatTime(getTrackDurationSeconds(song));
  const curEl = document.querySelector('#np-current');
  if (curEl) curEl.textContent = formatTime(audio && Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
  setThemeColorFromImage(song.cover);
}

// setThemeColorFromImage replaced by enhanced version below

// Proxy the full-screen buttons to existing buttons so no playback logic is duplicated
const proxyMap = {
  '#np-play': '#bar-play-pause-btn',
  '#np-next': '#bar-next-btn',
  '#np-prev': '#bar-prev-btn',
  '#np-shuffle': '#bar-shuffle-btn',
  '#np-repeat': '#bar-repeat-btn',
  '#np-like': '#bar-heart-btn',
};

Object.entries(proxyMap).forEach(([npSel, origSel]) => {
  const np = document.querySelector(npSel), orig = document.querySelector(origSel);
  if (!np || !orig) return;
  np.addEventListener('click', () => orig.click());
  const mirror = () => {
    np.innerHTML = orig.innerHTML;                                    // copies icon (play/pause swap, heart fill)
    np.classList.toggle('active', orig.classList.contains('active') || orig.classList.contains('liked')); // active state
    if (orig.classList.contains('liked')) np.classList.add('liked'); else np.classList.remove('liked');
    const pressed = orig.getAttribute('aria-pressed');
    if (pressed !== null) np.setAttribute('aria-pressed', pressed);
    np.setAttribute('aria-label', orig.getAttribute('aria-label') || np.getAttribute('aria-label'));
  };
  new MutationObserver(mirror).observe(orig, { attributes: true, childList: true, subtree: true });
  mirror();
});

// Progress: full-screen slider + mini-player line + time labels
const npAudio = audio; // reuse existing audio constant
const npProgress = typeof createSlider === 'function'
  ? createSlider(document.querySelector('#np-progress'), {
      onInput: (p) => {
        const dur = getActiveDurationForSeek();
        if (dur > 0) {
          const curEl = document.querySelector('#np-current');
          if (curEl) curEl.textContent = formatTime(p * dur);
        }
      },
      onChange: (p) => {
        const dur = getActiveDurationForSeek();
        if (dur > 0) {
          if (window.Playback && typeof window.Playback.seekTo === 'function') window.Playback.seekTo(p * dur);
          else if (npAudio) npAudio.currentTime = p * dur;
        }
      },
    })
  : null;

if (npAudio) {
  npAudio.addEventListener('timeupdate', () => {
    const isSeeking = window.Playback && typeof window.Playback.isSeekPending === 'function' && window.Playback.isSeekPending();
    if (isSeeking || !Number.isFinite(npAudio.duration) || npAudio.duration <= 0) return;
    const pct = npAudio.currentTime / npAudio.duration;
    const miniFill = document.querySelector('#mini-progress-fill');
    if (miniFill) miniFill.style.width = pct * 100 + '%';
    if (npProgress && !npProgress.isDragging()) {
      npProgress.setUI(pct);
      const curEl = document.querySelector('#np-current');
      if (curEl) curEl.textContent = formatTime(Math.min(npAudio.currentTime, npAudio.duration));
    }
  });

  const syncNpTotal = () => {
    if (Number.isFinite(npAudio.duration) && npAudio.duration > 0) {
      const totalEl = document.querySelector('#np-total');
      if (totalEl) totalEl.textContent = formatTime(npAudio.duration);
    }
  };
  npAudio.addEventListener('loadedmetadata', syncNpTotal);
  npAudio.addEventListener('durationchange', syncNpTotal);

  npAudio.addEventListener('play', () => document.body.classList.remove('is-paused'));
  npAudio.addEventListener('pause', () => document.body.classList.add('is-paused'));
}

// updateMediaSession replaced by enhanced version below

// Initial sync on app load
if (state.currentSong) {
  syncNowPlayingUI(state.currentSong);
}


// =====================================================================
// ADVANCED FEATURES: AudioEngine, Visualizer, Lyrics, SleepTimer,
// Equalizer, Dynamic Background, Theme Toggle, Media Session API
// =====================================================================

const prefs = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  },
};

const AudioEngine = (() => {
  const BANDS = [
    { freq: 60,    type: 'lowshelf',  label: '60 Hz' },
    { freq: 230,   type: 'peaking',   label: '230 Hz' },
    { freq: 910,   type: 'peaking',   label: '910 Hz' },
    { freq: 3600,  type: 'peaking',   label: '3.6 kHz' },
    { freq: 14000, type: 'highshelf', label: '14 kHz' },
  ];

  const PRESETS = {
    'Flat': [0, 0, 0, 0, 0],
    'Bass Boost': [6, 4, 0, 0, -2],
    'Treble Boost': [-2, 0, 1, 4, 6],
    'Vocal': [-2, 1, 4, 3, 0],
    'Electronic': [5, 3, -1, 2, 4],
    'Rock': [4, 2, -1, 3, 5],
    'Acoustic': [3, 2, 1, 2, 3],
    'Classical': [4, 2, 0, 2, 4],
  };

  let ctx = null, source = null, filters = [], analyser = null, fadeGain = null, ready = false, failed = false;
  let gains = prefs.get('eqGains', [0, 0, 0, 0, 0]);

  function init() {
    if (ready) return true;
    if (failed) return false;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      source = ctx.createMediaElementSource(audio);

      filters = BANDS.map((b, i) => {
        const f = ctx.createBiquadFilter();
        f.type = b.type;
        f.frequency.value = b.freq;
        if (b.type === 'peaking') f.Q.value = 1.0;
        f.gain.value = gains[i] || 0;
        return f;
      });

      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;

      fadeGain = ctx.createGain();
      fadeGain.gain.value = 1.0;

      let prevNode = source;
      filters.forEach(f => {
        prevNode.connect(f);
        prevNode = f;
      });
      prevNode.connect(analyser);
      analyser.connect(fadeGain);
      fadeGain.connect(ctx.destination);

      ready = true;
      return true;
    } catch (e) {
      console.warn("Web Audio API not supported or blocked:", e);
      failed = true;
      return false;
    }
  }

  function ensure() {
    if (!ready) init();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function setGain(i, val) {
    ensure();
    val = Number(val);
    gains[i] = val;
    if (filters[i] && ctx) {
      filters[i].gain.setTargetAtTime(val, ctx.currentTime, 0.05);
    }
    prefs.set('eqGains', gains);
  }

  function getGains() {
    return [...gains];
  }

  function applyPreset(name) {
    const vals = PRESETS[name];
    if (!vals) return;
    vals.forEach((v, i) => setGain(i, v));
  }

  function getAnalyser() {
    ensure();
    return analyser;
  }

  function fadeTo(targetGain, durationSec) {
    ensure();
    if (!fadeGain || !ctx) return;
    const now = ctx.currentTime;
    fadeGain.gain.cancelScheduledValues(now);
    fadeGain.gain.setValueAtTime(fadeGain.gain.value, now);
    fadeGain.gain.linearRampToValueAtTime(targetGain, now + durationSec);
  }

  function resetFade() {
    if (fadeGain && ctx) {
      fadeGain.gain.cancelScheduledValues(ctx.currentTime);
      fadeGain.gain.setValueAtTime(1.0, ctx.currentTime);
    }
  }

  return {
    init,
    ensure,
    BANDS,
    PRESETS,
    setGain,
    getGains,
    applyPreset,
    getAnalyser,
    fadeTo,
    resetFade
  };
})();

// Resume Web Audio on first play
audio.addEventListener('play', () => {
  AudioEngine.ensure();
});

// ---------- Light/Dark Theme Toggle Controller ----------
function initThemeToggle() {
  const currentTheme = document.documentElement.dataset.theme || (typeof prefs !== "undefined" ? prefs.get('theme', 'dark') : (state.theme || 'dark'));
  applyTheme(currentTheme);
}

// ---------- Dynamic Background Color from Album Art ----------
function setThemeColorFromImage(src) {
  if (!src) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      const dynColor = `rgb(${r * 0.45 | 0}, ${g * 0.45 | 0}, ${b * 0.45 | 0})`;
      document.documentElement.style.setProperty('--dyn-color', dynColor);
      document.documentElement.style.setProperty('--np-color', dynColor);
    } catch (e) {
      document.documentElement.style.setProperty('--dyn-color', '#1E1C1A');
      document.documentElement.style.setProperty('--np-color', '#1E1C1A');
    }
  };
  img.onerror = () => {
    document.documentElement.style.setProperty('--dyn-color', '#1E1C1A');
    document.documentElement.style.setProperty('--np-color', '#1E1C1A');
  };
  img.src = src;
}

// ---------- Media Session API (Lock screen + Browser media keys) ----------
function updateMediaSession(song) {
  if (!('mediaSession' in navigator) || !song) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title,
      artist: song.artist,
      album: song.album || '',
      artwork: [
        { src: song.cover, sizes: '96x96', type: 'image/jpeg' },
        { src: song.cover, sizes: '192x192', type: 'image/jpeg' },
        { src: song.cover, sizes: '512x512', type: 'image/jpeg' },
      ],
    });

    navigator.mediaSession.setActionHandler('play', () => {
      playAudio();
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      pauseAudio();
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      playPreviousSong();
    });
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      playNextSong();
    });
    navigator.mediaSession.setActionHandler('seekbackward', (details) => {
      const skip = details.seekOffset || 10;
      audio.currentTime = Math.max(0, audio.currentTime - skip);
    });
    navigator.mediaSession.setActionHandler('seekforward', (details) => {
      const skip = details.seekOffset || 10;
      audio.currentTime = Math.min(audio.duration || 100, audio.currentTime + skip);
    });
    navigator.mediaSession.setActionHandler('seekto', (details) => {
      if (details.seekTime !== undefined && details.seekTime !== null) {
        audio.currentTime = details.seekTime;
      }
    });

    if (Number.isFinite(audio.duration) && audio.duration > 0 && 'setPositionState' in navigator.mediaSession) {
      navigator.mediaSession.setPositionState({
        duration: audio.duration,
        playbackRate: audio.playbackRate || 1,
        position: Math.max(0, Math.min(audio.currentTime || 0, audio.duration))
      });
    }
  } catch (e) {}
}

// ---------- Audio Visualizer (Web Audio API + Canvas) ----------
const Visualizer = (() => {
  const canvas = document.querySelector('#visualizer');
  const modeBtn = document.querySelector('#viz-mode');
  let ctx = null;
  let animId = null;
  let mode = 'bars'; // 'bars' | 'wave'
  let running = false;

  function setupCanvas() {
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = (rect.width || 320) * dpr;
    canvas.height = (rect.height || 220) * dpr;
  }

  function render() {
    if (!running || !canvas || !ctx) return;
    const analyser = AudioEngine.getAnalyser();
    if (!analyser) {
      animId = requestAnimationFrame(render);
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#E5A93C';

    if (mode === 'bars') {
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyser.getByteFrequencyData(dataArray);

      const bars = Math.min(48, bufferLength);
      const barWidth = (w / bars) - (2 * dpr);
      let x = 0;

      for (let i = 0; i < bars; i++) {
        const val = dataArray[i];
        const barHeight = (val / 255) * h * 0.9 + (2 * dpr);

        const grad = ctx.createLinearGradient(0, h, 0, h - barHeight);
        grad.addColorStop(0, accentColor);
        grad.addColorStop(1, '#F0B84F');

        ctx.fillStyle = grad;
        ctx.fillRect(x, h - barHeight, Math.max(1, barWidth), barHeight);
        x += barWidth + (2 * dpr);
      }
    } else {
      const bufferLength = analyser.fftSize;
      const dataArray = new Uint8Array(bufferLength);
      analyser.getByteTimeDomainData(dataArray);

      ctx.lineWidth = 2.5 * dpr;
      ctx.strokeStyle = accentColor;
      ctx.beginPath();

      const sliceWidth = w / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * h) / 2;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);

        x += sliceWidth;
      }

      ctx.lineTo(w, h / 2);
      ctx.stroke();
    }

    animId = requestAnimationFrame(render);
  }

  function start() {
    if (running) return;
    setupCanvas();
    running = true;
    animId = requestAnimationFrame(render);
  }

  function stop() {
    running = false;
    if (animId) cancelAnimationFrame(animId);
    animId = null;
  }

  if (modeBtn) {
    modeBtn.addEventListener('click', () => {
      mode = mode === 'bars' ? 'wave' : 'bars';
      modeBtn.textContent = mode === 'bars' ? 'Mode: Bars' : 'Mode: Wave';
    });
  }

  window.addEventListener('resize', () => {
    if (running) setupCanvas();
  });

  return { start, stop };
})();

// ---------- Lyrics Controller (Synced, Plain, Empty State) ----------
const LyricsController = (() => {
  const bodyEl = document.querySelector('#lyrics-body');

  function render(song) {
    if (!bodyEl) return;
    if (!song || !song.lyrics) {
      bodyEl.innerHTML = `
        <div class="lyrics-empty">
          <i class="fa-solid fa-microphone-slash" style="font-size: 36px; margin-bottom: 14px; opacity: 0.4;"></i>
          <p>No lyrics available for this track.</p>
        </div>
      `;
      return;
    }

    if (typeof song.lyrics === 'string') {
      bodyEl.innerHTML = `<div class="lyrics-plain">${escapeHtml(song.lyrics)}</div>`;
      return;
    }

    if (Array.isArray(song.lyrics)) {
      bodyEl.innerHTML = song.lyrics.map((l, i) => `
        <div class="lyric-line ${i === 0 ? 'active' : ''}" data-time="${l.time}">
          ${escapeHtml(l.text)}
        </div>
      `).join('');

      bodyEl.querySelectorAll('.lyric-line[data-time]').forEach(line => {
        line.addEventListener('click', () => {
          const t = parseFloat(line.getAttribute('data-time'));
          if (!isNaN(t)) {
            audio.currentTime = t;
            if (audio.paused) audio.play().catch(() => {});
          }
        });
      });
    }
  }

  function update(currentTime) {
    if (!bodyEl) return;
    const lines = bodyEl.querySelectorAll('.lyric-line[data-time]');
    if (!lines.length) return;

    let activeIndex = -1;
    lines.forEach((line, i) => {
      const t = parseFloat(line.getAttribute('data-time'));
      if (currentTime >= t) {
        activeIndex = i;
      }
    });

    lines.forEach((line, i) => {
      const isActive = i === activeIndex;
      line.classList.toggle('active', isActive);
      if (isActive) {
        const containerTop = bodyEl.getBoundingClientRect().top;
        const lineTop = line.getBoundingClientRect().top;
        const offset = lineTop - containerTop - (bodyEl.clientHeight * 0.35);
        bodyEl.scrollBy({ top: offset, behavior: 'smooth' });
      }
    });
  }

  return { render, update };
})();

// ---------- Sleep Timer Controller (Presets, Countdown, 15s Fade-out) ----------
const SleepTimer = (() => {
  const PRESET_MINS = [5, 15, 30, 45, 60, "end"];
  const optionsEl = document.querySelector('#sleep-options');
  const statusEl = document.querySelector('#sleep-status');
  const badgeEl = document.querySelector('#sleep-badge'); if (badgeEl) { badgeEl.hidden = true; badgeEl.textContent = ''; }
  const cancelBtn = document.querySelector('#sleep-cancel');
  const customForm = document.querySelector('#sleep-custom-form');
  const customInput = document.querySelector('#sleep-custom-mins');
  let timer = null;
  let expireTimeout = null;
  let endTimestamp = null;
  let fadeWindowMs = 15000;
  let isEndOfTrack = false;
  let fadingStarted = false;

  const nowMs = () => (typeof performance !== 'undefined' && typeof performance.now === 'function')
    ? performance.now()
    : Date.now();

  function initUI() {
    if (!optionsEl) return;
    optionsEl.innerHTML = PRESET_MINS.map(m => {
      const label = m === "end" ? "End of Track" : `${m} min`;
      return `<button type="button" class="chip" data-mins="${m}">${label}</button>`;
    }).join('');

    optionsEl.addEventListener('click', (e) => {
      const chip = e.target.closest('button[data-mins]');
      if (!chip) return;
      const val = chip.getAttribute('data-mins');
      startTimer(val === "end" ? "end" : parseInt(val, 10));
    });

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => cancelTimer(true));
    }

    if (customForm && customInput) {
      customForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const mins = Number(String(customInput.value || '').trim());
        if (!Number.isFinite(mins) || mins <= 0 || mins > 480) {
          showToast("Please enter a valid time (1 to 480 minutes)", { type: "error" });
          customInput.focus();
          return;
        }
        startTimer(mins);
      });
    }
  }

  function expireTimer() {
    if (endTimestamp === null) return;
    const remainingMs = endTimestamp - nowMs();
    if (remainingMs > 50) {
      expireTimeout = setTimeout(expireTimer, remainingMs);
      return;
    }
    if (typeof pauseAudio === 'function') {
      pauseAudio();
    } else {
      audio.pause();
    }
    cancelTimer(false);
    showToast("Sleep timer ended");
  }

  function startTimer(duration) {
    cancelTimer(false);

    if (duration === "end") {
      isEndOfTrack = true;
      if (statusEl) statusEl.textContent = "Timer set for end of current track.";
      if (badgeEl) { badgeEl.textContent = "End"; badgeEl.hidden = false; }
      if (cancelBtn) cancelBtn.hidden = false;
      showToast("Sleep timer set for end of track");
      updateChips("end");
      return;
    }

    const totalMs = Math.round(duration * 60 * 1000);
    const fadeSec = Math.min(15, Math.max(1, Math.round((totalMs / 1000) * 0.05)));
    fadeWindowMs = Math.min(totalMs, fadeSec * 1000);
    endTimestamp = nowMs() + totalMs;
    fadingStarted = false;
    if (cancelBtn) cancelBtn.hidden = false;
    updateChips(duration);
    showToast(`Sleep timer set for ${duration} ${duration === 1 ? 'minute' : 'minutes'}`);

    tick();
    timer = setInterval(tick, 250);
    expireTimeout = setTimeout(expireTimer, totalMs);
  }

  function tick() {
    if (endTimestamp === null) return;
    const remainingMs = Math.max(0, endTimestamp - nowMs());

    if (remainingMs <= 0) {
      expireTimer();
      return;
    }

    if (remainingMs <= fadeWindowMs && !fadingStarted) {
      fadingStarted = true;
      AudioEngine.fadeTo(0, remainingMs / 1000);
    }

    const remainingSec = Math.ceil(remainingMs / 1000);
    const mins = Math.floor(remainingSec / 60);
    const secs = remainingSec % 60;
    const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

    if (statusEl) statusEl.textContent = `Stopping playback in ${timeStr}`;
    if (badgeEl) {
      badgeEl.textContent = mins > 0 ? `${mins}m` : `${secs}s`;
      badgeEl.hidden = false;
    }
  }

  function cancelTimer(notify = true) {
    if (timer) clearInterval(timer);
    if (expireTimeout) clearTimeout(expireTimeout);
    timer = null;
    expireTimeout = null;
    endTimestamp = null;
    fadeWindowMs = 15000;
    isEndOfTrack = false;
    fadingStarted = false;
    AudioEngine.resetFade();

    if (statusEl) statusEl.textContent = "Timer is off.";
    if (badgeEl) badgeEl.hidden = true;
    if (cancelBtn) cancelBtn.hidden = true;
    updateChips(null);
    if (notify) showToast("Sleep timer cancelled");
  }

  function updateChips(activeVal) {
    if (!optionsEl) return;
    optionsEl.querySelectorAll('button[data-mins]').forEach(btn => {
      const val = btn.getAttribute('data-mins');
      btn.classList.toggle('active', String(val) === String(activeVal));
    });
  }

  audio.addEventListener('ended', () => {
    if (isEndOfTrack) {
      audio.pause();
      cancelTimer(false);
      showToast("Sleep timer ended (end of track)");
    }
  });

  return { initUI, startTimer, cancelTimer, isEndOfTrackActive: () => isEndOfTrack };
})();

// ---------- Equalizer UI Controller ----------
function initEqualizerUI() {
  const presetSelect = document.querySelector('#eq-preset');
  const bandsContainer = document.querySelector('#eq-bands');
  const resetBtn = document.querySelector('#eq-reset');

  if (presetSelect) {
    presetSelect.innerHTML = Object.keys(AudioEngine.PRESETS).map(name =>
      `<option value="${name}">${name}</option>`
    ).join('') + `<option value="Custom">Custom</option>`;

    presetSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val !== 'Custom') {
        AudioEngine.applyPreset(val);
        updateBandSliders();
      }
    });
  }

  if (bandsContainer) {
    const gains = AudioEngine.getGains();
    bandsContainer.innerHTML = AudioEngine.BANDS.map((band, i) => `
      <div class="eq-row">
        <span class="muted">${band.label}</span>
        <input type="range" min="-12" max="12" step="1" value="${gains[i] || 0}" data-band="${i}">
        <output>${(gains[i] || 0) > 0 ? '+' : ''}${gains[i] || 0} dB</output>
      </div>
    `).join('');

    bandsContainer.addEventListener('input', (e) => {
      const slider = e.target.closest('input[data-band]');
      if (!slider) return;
      const bandIdx = parseInt(slider.getAttribute('data-band'), 10);
      const db = parseInt(slider.value, 10);
      if (slider.nextElementSibling) {
        slider.nextElementSibling.textContent = `${db > 0 ? '+' : ''}${db} dB`;
      }
      AudioEngine.setGain(bandIdx, db);
      if (presetSelect) presetSelect.value = 'Custom';
    });
  }

  function updateBandSliders() {
    if (!bandsContainer) return;
    const gains = AudioEngine.getGains();
    bandsContainer.querySelectorAll('input[data-band]').forEach((slider, i) => {
      const val = gains[i] || 0;
      slider.value = val;
      if (slider.nextElementSibling) {
        slider.nextElementSibling.textContent = `${val > 0 ? '+' : ''}${val} dB`;
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      AudioEngine.applyPreset('Flat');
      if (presetSelect) presetSelect.value = 'Flat';
      updateBandSliders();
      showToast("Equalizer reset to Flat");
    });
  }
}

// ---------- Extras Panel Controller (Lyrics, Viz, EQ, Sleep tabs) ----------
function initExtrasPanel() {
  const panel = document.querySelector('#extras-panel');
  const openBtn = document.querySelector('#extras-btn');
  const closeBtn = document.querySelector('#extras-close');
  const sleepBtn = document.querySelector('#sleep-btn');
  const lyricsBtn = document.querySelector('#bar-lyrics-btn');
  const tabs = document.querySelectorAll('.extras-tabs button[data-tab]');
  const sections = document.querySelectorAll('.extras-section[data-panel]');

  function openTab(tabName) {
    tabs.forEach(t => {
      const isSelected = t.getAttribute('data-tab') === tabName;
      t.setAttribute('aria-selected', String(isSelected));
    });
    sections.forEach(s => {
      const isMatch = s.getAttribute('data-panel') === tabName;
      s.hidden = !isMatch;
    });

    if (tabName === 'visualizer') {
      Visualizer.start();
    } else {
      Visualizer.stop();
    }
  }

  function openPanel(tabName = 'lyrics') {
    if (!panel) return;
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    openTab(tabName);
  }

  function closePanel() {
    if (!panel) return;
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    Visualizer.stop();
  }

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      if (panel && panel.classList.contains('open')) closePanel();
      else openPanel();
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closePanel);

  if (sleepBtn) {
    sleepBtn.addEventListener('click', () => {
      openPanel('sleep');
    });
  }

  if (lyricsBtn) {
    lyricsBtn.addEventListener('click', () => {
      openPanel('lyrics');
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      openTab(tab.getAttribute('data-tab'));
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel && panel.classList.contains('open')) {
      closePanel();
    }
  });
}

// Initialize all advanced components on startup
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    SleepTimer.initUI();
    initEqualizerUI();
    initExtrasPanel();
    if (state.currentSong) {
      LyricsController.render(state.currentSong);
      syncNowPlayingUI(state.currentSong);
      updateMediaSession(state.currentSong);
    }
  });
} else {
  initThemeToggle();
  SleepTimer.initUI();
  initEqualizerUI();
  initExtrasPanel();
  if (state.currentSong) {
    LyricsController.render(state.currentSong);
    syncNowPlayingUI(state.currentSong);
    updateMediaSession(state.currentSong);
  }
}


/* ==========================================================================
   AuraWave Spotify-Style API Integration & Views Controller
   All components, player adapter, queue, and developer console
   ========================================================================== */

(function initAuraApiIntegration() {
  if (typeof window === "undefined" || !window.AuraAPI) return;

  const AuraAPI = window.AuraAPI;

  AuraAPI.on('queue', () => {
    if (typeof updatePrevNextDisabled === 'function') {
      updatePrevNextDisabled();
    }
  });

  // Safe API helper that shows single error toast and never crashes
  async function apiCall(promise, fallback = null) {
    try {
      return await promise;
    } catch (err) {
      const msg = (err && err.message) ? err.message : 'API Request failed';
      showToast(msg, { type: 'error', key: 'api-err-' + (err.status || 500) });
      return fallback;
    }
  }

  // 1. Register Player with AuraAPI Adapter
  AuraAPI.registerPlayer({
    play(ids, startIndex, contextUri) {
      if (contextUri !== undefined && contextUri !== null) {
        state.activeContextUri = contextUri;
        if (window.NowPlayingMarker) window.NowPlayingMarker.setContext(contextUri);
      }
      if (Array.isArray(ids) && ids.length > 0) {
        state.queue = ids.map(id => {
          const num = Number(id);
          return isNaN(num) ? id : num;
        });
        state.queueIndex = Math.max(0, Math.min(startIndex || 0, state.queue.length - 1));
        const targetId = state.queue[state.queueIndex];
        if (state.currentSong && String(state.currentSong.id) === String(targetId) && audio && !audio.paused) {
          if (window.NowPlayingMarker) window.NowPlayingMarker.apply();
          return;
        }
        const song = getSongById(targetId);
        if (song && isPlayable(song)) {
          loadAndPlaySong(song);
        } else {
          playNextSong();
        }
      } else {
        playAudio();
      }
    },
    resume() {
      playAudio();
    },
    pause() {
      pauseAudio();
    },
    next() {
      playNextSong();
    },
    previous() {
      playPreviousSong();
    },
    seek(ms) {
      if (!isNaN(ms)) {
        audio.currentTime = ms / 1000;
      }
    },
    setVolume(pct) {
      const val = Math.max(0, Math.min(100, Number(pct) || 0)) / 100;
      setVolume(val);
    },
    setShuffle(on) {
      state.shuffle = Boolean(on);
      storage.set("shuffle", state.shuffle);
      if (barShuffleBtn) {
        barShuffleBtn.classList.toggle("active", state.shuffle);
        barShuffleBtn.setAttribute("aria-pressed", String(state.shuffle));
      }
      if (fsShuffleBtn) {
        fsShuffleBtn.classList.toggle("active", state.shuffle);
        fsShuffleBtn.setAttribute("aria-pressed", String(state.shuffle));
      }
    },
    setRepeat(mode) {
      let m = 0;
      if (mode === 'track' || mode === 2 || mode === 'one') m = 2;
      else if (mode === 'context' || mode === 1 || mode === 'all') m = 1;
      else m = 0;
      state.repeatMode = m;
      storage.set("repeat", m);
      updateRepeatUI();
    },
    getState() {
      const curr = state.currentSong || (state.queue && state.queue[state.queueIndex] ? getSongById(state.queue[state.queueIndex]) : null);
      return {
        is_playing: !audio.paused,
        item: curr ? {
          id: curr.id,
          title: curr.title,
          artist: curr.artist,
          album: curr.album,
          duration: curr.duration,
          cover: curr.cover,
          src: curr.src,
          unavailable: Boolean(curr.unavailable)
        } : null,
        progress_ms: Math.round((audio.currentTime || 0) * 1000),
        volume_percent: Math.round((audio.volume || 0) * 100),
        shuffle_state: Boolean(state.shuffle),
        repeat_state: state.repeatMode === 2 ? 'track' : (state.repeatMode === 1 ? 'context' : 'off'),
        context_uri: state.activePlaylist ? `aura:playlist:${state.activePlaylist.id || state.activePlaylist}` : null
      };
    }
  });

  // 2. Reactive Event Listeners
  const syncLikedFromApi = async () => {
    try {
      const res = await AuraAPI.get('/me/tracks?limit=200');
      if (res && res.items) {
        state.likedSongs = new Set(res.items.map(t => Number(t.id)));
        storage.set("likedSongs", Array.from(state.likedSongs));
        storage.set("liked_songs", Array.from(state.likedSongs));
        updateAllHeartButtons();
        if (sidebarLikedCount) sidebarLikedCount.textContent = state.likedSongs.size;
        if (window.NowPlayingMarker) window.NowPlayingMarker.apply();
      }
    } catch (e) {}
  };

  syncLikedFromApi();
  AuraAPI.on('library', syncLikedFromApi);
  if (window.AuraAuth && typeof window.AuraAuth.onAuthChange === 'function') {
    window.AuraAuth.onAuthChange(() => { syncLikedFromApi(); });
  }

  AuraAPI.on('playlists', async () => {
    try {
      const res = await AuraAPI.get('/me/playlists?limit=100');
      if (res && res.items) {
        state.customPlaylists = res.items.filter(p => !p.builtin);
        renderSidebarPlaylists();
        if (window.NowPlayingMarker) window.NowPlayingMarker.apply();
      }
    } catch (e) {}
  });

  AuraAPI.on('queue', () => {
    renderQueueList();
    if (window.NowPlayingMarker) window.NowPlayingMarker.apply();
  });

  AuraAPI.on('recent', async () => {
    try {
      const res = await AuraAPI.get('/me/player/recently-played');
      if (res && res.items) {
        state.recentlyPlayed = res.items.map(t => Number(t.id));
        if (window.NowPlayingMarker) window.NowPlayingMarker.apply();
      }
    } catch (e) {}
  });

  // 3. API-driven Liked Songs Toggle
  window.toggleLike = async function(songId) {
    const id = Number(songId);
    if (!id) return;
    const isCurrentlyLiked = (typeof AuraAPI.getLikedIds === 'function')
      ? AuraAPI.getLikedIds().map(Number).includes(id)
      : state.likedSongs.has(id);

    try {
      if (isCurrentlyLiked) {
        await AuraAPI.delete('/me/tracks', { ids: [String(id)] });
        state.likedSongs.delete(id);
        showToast("Removed from Liked Songs");
      } else {
        await AuraAPI.put('/me/tracks', { ids: [String(id)] });
        state.likedSongs.add(id);
        showToast("Added to Liked Songs");
      }
      storage.set("likedSongs", Array.from(state.likedSongs));
      storage.set("liked_songs", Array.from(state.likedSongs));
    } catch (err) {
      showToast(err.message || "Failed to update Liked Songs", { type: "error" });
      return;
    }

    updateAllHeartButtons();
    if (sidebarLikedCount) sidebarLikedCount.textContent = state.likedSongs.size;
  };

  // 4. API-driven Playlist CRUD Operations
  window.createPlaylist = async function(name, desc = "", cover = null) {
    name = (name || "").trim();
    desc = (desc || "").trim();
    if (!name) {
      name = getNextDefaultPlaylistName();
    }
    if (name.length > 40) {
      showPlaylistFormError("Playlist name must be 40 characters or less.");
      showToast("Playlist name must be 40 characters or less.", { type: "error" });
      return null;
    }

    try {
      const payload = { name, description: desc };
      if (cover) payload.cover = cover;
      const pl = await AuraAPI.post('/users/me/playlists', payload);
      state.customPlaylists = [pl, ...state.customPlaylists.filter(p => p.id !== pl.id)];
      renderSidebarPlaylists();
      showToast(`Created playlist "${pl.name}"`);
      return pl;
    } catch (err) {
      showPlaylistFormError(err.message);
      showToast(err.message, { type: "error" });
      return null;
    }
  };

  window.addSongToPlaylist = async function(a, b) {
    let playlistId, songId;
    if (typeof a === "string" && (typeof b === "number" || typeof b === "string")) {
      playlistId = a;
      songId = Number(b);
    } else {
      songId = Number(a);
      playlistId = String(b);
    }

    try {
      const res = await AuraAPI.post(`/playlists/${playlistId}/tracks`, { songIds: [songId] });
      if (res && res.skipped && res.skipped.length > 0) {
        showToast("Song is already in this playlist", { type: "info" });
      } else {
        showToast("Added song to playlist");
      }
      return true;
    } catch (err) {
      showToast(err.message, { type: "error" });
      return false;
    }
  };

  window.removeSongFromPlaylist = async function(a, b) {
    let playlistId, songId;
    if (typeof a === "string" && (typeof b === "number" || typeof b === "string")) {
      playlistId = a;
      songId = Number(b);
    } else {
      songId = Number(a);
      playlistId = String(b);
    }

    try {
      await AuraAPI.delete(`/playlists/${playlistId}/tracks`, { songIds: [songId] });
      showToast("Removed song from playlist");
      return true;
    } catch (err) {
      showToast(err.message, { type: "error" });
      return false;
    }
  };

  window.deletePlaylist = async function(id) {
    try {
      await AuraAPI.delete(`/playlists/${id}`);
      showToast("Deleted playlist");
      if (state.currentView === "playlist" && state.activePlaylist?.id === id) {
        navigateTo("library");
      }
      return true;
    } catch (err) {
      showToast(err.message, { type: "error" });
      return false;
    }
  };

  window.renamePlaylist = async function(id, newName) {
    newName = (newName || "").trim();
    if (!newName) {
      showToast("Name cannot be empty", { type: "error" });
      return false;
    }
    try {
      await AuraAPI.put(`/playlists/${id}`, { name: newName });
      showToast(`Renamed playlist to "${newName}"`);
      return true;
    } catch (err) {
      showToast(err.message, { type: "error" });
      return false;
    }
  };

  // 5. Up Next Queue Panel
  window.renderQueueList = async function() {
    const qList = document.getElementById("queue-list");
    if (!qList) return;

    try {
      const res = await AuraAPI.get('/me/player/queue');
      const nowPlaying = res.currently_playing;
      const upNext = res.queue || [];

      qList.innerHTML = '';

      // Now Playing Section
      const npHeader = document.createElement('div');
      npHeader.style.cssText = "font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; padding: 8px 12px 4px;";
      npHeader.textContent = "Now Playing";
      qList.appendChild(npHeader);

      if (nowPlaying) {
        const npItem = document.createElement('div');
        npItem.className = 'queue-item playing';
        npItem.innerHTML = `
          <img src="${escapeHtml(nowPlaying.cover)}" alt="" class="queue-thumb">
          <div class="queue-info">
            <span class="queue-title">${escapeHtml(nowPlaying.title)}</span>
            <span class="queue-artist clickable-artist" data-artist-id="${escapeHtml(nowPlaying.artist)}">${escapeHtml(nowPlaying.artist)}</span>
          </div>
          <span style="font-size:10px;font-weight:700;color:var(--accent);margin-left:auto;">PLAYING</span>
        `;
        qList.appendChild(npItem);
      } else {
        const npEmpty = document.createElement('div');
        npEmpty.style.cssText = "padding: 8px 12px; font-size: 12px; opacity: 0.6;";
        npEmpty.textContent = "No track currently playing";
        qList.appendChild(npEmpty);
      }

      // Next in Queue Section
      const unHeader = document.createElement('div');
      unHeader.style.cssText = "font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; padding: 14px 12px 4px;";
      unHeader.textContent = "Next in Queue";
      qList.appendChild(unHeader);

      if (upNext.length === 0) {
        const unEmpty = document.createElement('div');
        unEmpty.style.cssText = "padding: 8px 12px; font-size: 12px; opacity: 0.6;";
        unEmpty.textContent = 'Queue is empty. Select "Add to queue" from any track menu.';
        qList.appendChild(unEmpty);
      } else {
        upNext.forEach((song, idx) => {
          const item = document.createElement('div');
          item.className = 'queue-item';
          item.innerHTML = `
            <img src="${escapeHtml(song.cover)}" alt="" class="queue-thumb">
            <div class="queue-info">
              <span class="queue-title">${escapeHtml(song.title)}</span>
              <span class="queue-artist clickable-artist" data-artist-id="${escapeHtml(song.artist)}">${escapeHtml(song.artist)}</span>
            </div>
            <button type="button" class="queue-remove-btn" aria-label="Remove from queue" title="Remove from queue" style="margin-left:auto;background:none;border:none;color:var(--text-muted);cursor:pointer;padding:6px;">
              <i class="fa-solid fa-xmark"></i>
            </button>
          `;

          item.querySelector('.queue-remove-btn').onclick = async (e) => {
            e.stopPropagation();
            try {
              await AuraAPI.delete(`/me/player/queue?index=${idx}`);
              showToast("Removed from queue");
            } catch (err) {
              showToast(err.message, { type: "error" });
            }
          };

          item.onclick = () => {
            loadAndPlaySong(song);
          };

          qList.appendChild(item);
        });
      }
    } catch (err) {
      qList.innerHTML = `<div style="padding:16px;color:#f87171;font-size:12px;">Failed to load queue: ${escapeHtml(err.message)}</div>`;
    }
  };

  // Queue Clear button
  const qClearBtn = document.getElementById("queue-clear-btn");
  if (qClearBtn) {
    qClearBtn.onclick = async () => {
      try {
        await AuraAPI.delete('/me/player/queue');
        showToast("Queue cleared");
      } catch (err) {
        showToast(err.message, { type: "error" });
      }
    };
  }

  // Context Menu "Add to queue"
  const ctxAddQ = document.getElementById("ctx-add-queue");
  if (ctxAddQ) {
    ctxAddQ.onclick = async () => {
      if (contextMenuTargetSongId) {
        try {
          await AuraAPI.post(`/me/player/queue?uri=aura:track:${contextMenuTargetSongId}`);
          showToast("Added to queue");
        } catch (err) {
          showToast(err.message, { type: "error" });
        }
      }
    };
  }

  // 6. Live Debounced API Search
  window.executeSearchResultsDisplay = async function(query) {
    if (searchSkeletonLoader) searchSkeletonLoader.style.display = "block";
    if (searchAllGroups) searchAllGroups.style.display = "none";
    if (searchFilteredView) searchFilteredView.style.display = "none";
    if (noResultsState) noResultsState.style.display = "none";

    let searchData;
    try {
      searchData = await AuraAPI.get(`/search?q=${encodeURIComponent(query)}&type=track,artist,album,playlist`);
    } catch (err) {
      if (searchSkeletonLoader) searchSkeletonLoader.style.display = "none";
      showToast(err.message, { type: "error" });
      if (noResultsState) noResultsState.style.display = "flex";
      return;
    }

    if (searchSkeletonLoader) searchSkeletonLoader.style.display = "none";

    const tracks = (searchData.tracks && searchData.tracks.items) || [];
    const artists = (searchData.artists && searchData.artists.items) || [];
    const albums = (searchData.albums && searchData.albums.items) || [];
    const playlists = (searchData.playlists && searchData.playlists.items) || [];
    const totalCount = (searchData.tracks?.total || 0) + (searchData.artists?.total || 0) + (searchData.albums?.total || 0) + (searchData.playlists?.total || 0);

    if (searchAriaAnnouncer) {
      searchAriaAnnouncer.textContent = `${totalCount} results found for ${query}`;
    }

    if (totalCount === 0) {
      if (searchAllGroups) searchAllGroups.style.display = "none";
      if (searchFilteredView) searchFilteredView.style.display = "none";
      if (noResultsState) {
        noResultsState.style.display = "flex";
        if (noResultsQuery) noResultsQuery.textContent = query;
        if (btnClearNoResults) {
          btnClearNoResults.onclick = () => {
            setSearchQuery("");
            if (topSearchInput) topSearchInput.focus();
          };
        }
      }
      return;
    }

    if (noResultsState) noResultsState.style.display = "none";
    if (searchFilteredView) searchFilteredView.style.display = "none";
    if (searchAllGroups) searchAllGroups.style.display = "block";

    // 1. Top Result
    const topResultItem = tracks[0] || artists[0] || albums[0] || playlists[0];
    if (searchTopResultCard && topResultItem) {
      const isArtist = Boolean(topResultItem.monthlyListeners || topResultItem.genres);
      const isAlbum = Boolean(topResultItem.total_tracks);
      const isPlaylist = Boolean(topResultItem.type === 'playlist' || topResultItem.songIds);
      const badgeText = isArtist ? "Artist" : (isAlbum ? "Album" : (isPlaylist ? "Playlist" : "Song"));
      const title = topResultItem.name || topResultItem.title;
      const sub = isArtist ? `${Number(topResultItem.monthlyListeners || 1200000).toLocaleString()} listeners` : (isAlbum ? (topResultItem.artist || "Album") : (isPlaylist ? `${topResultItem.tracks?.total || topResultItem.songIds?.length || 0} tracks` : (topResultItem.artist || "Song")));

      searchTopResultCard.className = `top-result-card ${isArtist ? "artist" : ""}`;
      searchTopResultCard.innerHTML = `
        <div class="top-result-thumb-wrap">
          <img src="${escapeHtml(topResultItem.cover || '')}" alt="" class="top-result-thumb" loading="lazy">
        </div>
        <h3 class="top-result-title">${highlightMatch(title, query)}</h3>
        <div class="top-result-meta-row">
          <span class="top-result-badge">${badgeText}</span>
          <span class="top-result-sub">${escapeHtml(sub)}</span>
        </div>
        <button type="button" class="top-result-play-btn" aria-label="Play ${escapeHtml(title)}">
          <i class="fa-solid fa-play"></i>
        </button>
      `;

      searchTopResultCard.onclick = (e) => {
        saveRecentSearch(query);
        if (e.target.closest(".top-result-play-btn")) {
          if (isArtist) AuraAPI.put('/me/player/play', { context_uri: `aura:artist:${topResultItem.id}` });
          else if (isAlbum) AuraAPI.put('/me/player/play', { context_uri: `aura:album:${topResultItem.id}` });
          else if (isPlaylist) AuraAPI.put('/me/player/play', { context_uri: `aura:playlist:${topResultItem.id}` });
          else if (topResultItem.id) loadAndPlaySong(topResultItem);
        } else {
          if (isArtist) navigateTo("artist", topResultItem.id);
          else if (isAlbum) navigateTo("album", topResultItem.id);
          else if (isPlaylist) navigateTo("playlist", topResultItem);
          else if (topResultItem.id) loadAndPlaySong(topResultItem);
        }
      };
    }

    // 2. Songs (Up to 5)
    if (searchSongsList) {
      const songsCol = document.getElementById("search-songs-col");
      if (songsCol) songsCol.style.display = tracks.length > 0 ? "block" : "none";

      searchSongsList.innerHTML = tracks.slice(0, 5).map((song, idx) => {
        const isPlaying = state.currentSong?.id === song.id && state.isPlaying;
        const isSongLiked = state.likedSongs.has(song.id);
        return `
          <div class="song-row ${isPlaying ? "playing" : ""}" data-song-id="${song.id}" tabindex="0" role="button">
            <div class="col-num row-num-cell">
              <span class="row-index">${idx + 1}</span>
              <i class="fa-solid fa-play row-play-icon"></i>
            </div>
            <div class="col-title">
              <img src="${escapeHtml(song.cover)}" alt="" class="row-thumb" loading="lazy">
              <div class="row-info">
                <span class="row-title">${highlightMatch(song.title, query)}</span>
                <span class="row-artist clickable-artist" data-artist-id="${escapeHtml(song.artist)}">${escapeHtml(song.artist)}</span>
              </div>
            </div>
            <div class="col-album clickable-album" data-album-id="${escapeHtml(song.album || '')}">${escapeHtml(song.album || "")}</div>
            <div class="col-duration">
              <button type="button" class="card-heart-btn ${isSongLiked ? 'liked' : ''}" data-song-id="${song.id}" aria-label="Like" title="Like">
                <i class="fa-${isSongLiked ? 'solid' : 'regular'} fa-heart"></i>
              </button>
              <span class="row-dur" data-duration-song-id="${song.id}">${formatTime(getTrackDurationSeconds(song))}</span>
            </div>
          </div>
        `;
      }).join("");

      searchSongsList.querySelectorAll(".song-row").forEach(row => {
        const sId = Number(row.getAttribute("data-song-id"));
        const song = getSongById(sId);
        row.onclick = (e) => {
          if (e.target.closest(".card-heart-btn")) {
            e.stopPropagation();
            toggleLike(sId);
            return;
          }
          if (e.target.closest(".clickable-artist")) {
            e.stopPropagation();
            navigateTo("artist", song ? song.artist : null);
            return;
          }
          if (e.target.closest(".clickable-album")) {
            e.stopPropagation();
            navigateTo("album", song ? song.album : null);
            return;
          }
          if (song) {
            state.queue = tracks.map(t => t.id);
            state.queueIndex = tracks.findIndex(t => t.id === sId);
            loadAndPlaySong(song);
          }
        };
      });
    }

    // 3. Artists
    if (searchArtistsSection && searchArtistsRow) {
      searchArtistsSection.style.display = artists.length > 0 ? "block" : "none";
      searchArtistsRow.innerHTML = artists.map(art => `
        <div class="music-card artist-card" data-artist-id="${art.id}" tabindex="0" role="button">
          <div class="card-thumb-wrap circle">
            <img src="${escapeHtml(art.cover || '')}" alt="${escapeHtml(art.name)}" class="card-thumb" loading="lazy">
          </div>
          <span class="card-title">${highlightMatch(art.name, query)}</span>
          <span class="card-sub">Artist</span>
        </div>
      `).join("");

      searchArtistsRow.querySelectorAll(".artist-card").forEach(card => {
        const aId = card.getAttribute("data-artist-id");
        card.onclick = () => navigateTo("artist", aId);
      });
    }

    // 4. Albums
    if (searchAlbumsSection && searchAlbumsRow) {
      searchAlbumsSection.style.display = albums.length > 0 ? "block" : "none";
      searchAlbumsRow.innerHTML = albums.map(alb => `
        <div class="music-card album-card" data-album-id="${alb.id}" tabindex="0" role="button">
          <div class="card-thumb-wrap">
            <img src="${escapeHtml(alb.cover || '')}" alt="${escapeHtml(alb.name)}" class="card-thumb" loading="lazy">
          </div>
          <span class="card-title">${highlightMatch(alb.name, query)}</span>
          <span class="card-sub clickable-artist" data-artist-id="${escapeHtml(alb.artist)}">${escapeHtml(alb.artist)}</span>
        </div>
      `).join("");

      searchAlbumsRow.querySelectorAll(".album-card").forEach(card => {
        const albId = card.getAttribute("data-album-id");
        card.onclick = (e) => {
          if (e.target.closest(".clickable-artist")) {
            e.stopPropagation();
            const artName = e.target.getAttribute("data-artist-id");
            navigateTo("artist", artName);
            return;
          }
          navigateTo("album", albId);
        };
      });
    }

    // 5. Playlists
    if (searchPlaylistsSection && searchPlaylistsRow) {
      searchPlaylistsSection.style.display = playlists.length > 0 ? "block" : "none";
      searchPlaylistsRow.innerHTML = playlists.map(pl => `
        <div class="music-card playlist-card" data-playlist-id="${pl.id}" tabindex="0" role="button">
          <div class="card-thumb-wrap">
            <img src="${escapeHtml(pl.cover || '')}" alt="${escapeHtml(pl.name || pl.title)}" class="card-thumb" loading="lazy">
          </div>
          <span class="card-title">${highlightMatch(pl.name || pl.title, query)}</span>
          <span class="card-sub">By ${escapeHtml(pl.owner || "AuraWave")}</span>
        </div>
      `).join("");

      searchPlaylistsRow.querySelectorAll(".playlist-card").forEach(card => {
        const plId = card.getAttribute("data-playlist-id");
        const pl = playlists.find(p => p.id === plId);
        card.onclick = () => navigateTo("playlist", pl || plId);
      });
    }
  };

  // 7. Browse Categories API Hook
  window.renderBrowseCategories = async function() {
    const categoryGrid = document.getElementById("category-cards-grid");
    if (!categoryGrid) return;

    try {
      const res = await AuraAPI.get('/browse/categories');
      const categories = res.categories || BROWSE_CATEGORIES;

      categoryGrid.innerHTML = categories.map(cat => `
        <div class="category-card" style="background: ${cat.color};" data-cat-id="${cat.id}" tabindex="0" role="button" aria-label="Explore ${escapeHtml(cat.name)} music">
          <span class="category-card-name">${escapeHtml(cat.name)}</span>
          <img src="${escapeHtml(cat.image || cat.cover || '')}" alt="" class="category-card-img" loading="lazy">
        </div>
      `).join("");

      categoryGrid.querySelectorAll(".category-card").forEach(card => {
        const catId = card.getAttribute("data-cat-id");
        card.onclick = async () => {
          try {
            const catData = await AuraAPI.get(`/browse/categories/${catId}`);
            const catPlaylist = {
              id: `cat-${catData.id}`,
              title: catData.name,
              name: catData.name,
              type: "Playlist",
              owner: "AuraWave",
              description: catData.description || `Explore ${catData.name} music on AuraWave.`,
              cover: catData.image || catData.cover,
              songIds: catData.playlists?.[0]?.songIds || (catData.tracks ? catData.tracks.map(t => t.id) : [1, 2, 3])
            };
            navigateTo("playlist", catPlaylist);
          } catch (err) {
            showToast(err.message, { type: "error" });
          }
        };
      });
    } catch (err) {
      // fallback
    }
  };

  // 8. Artist Profile View
  window.renderArtistView = async function(artistId) {
    const container = document.getElementById("artist-view-content");
    if (!container) return;

    container.innerHTML = `
      <div style="padding: 40px; text-align: center; color: var(--text-muted);">
        <i class="fa-solid fa-spinner fa-spin" style="font-size: 24px; margin-bottom: 12px; color: var(--accent);"></i>
        <p>Loading artist profile...</p>
      </div>
    `;

    try {
      const cleanId = String(artistId).replace(/^artist-/, '');
      const [artist, topTracksRes, albumsRes] = await Promise.all([
        AuraAPI.get(`/artists/${cleanId}`),
        AuraAPI.get(`/artists/${cleanId}/top-tracks`),
        AuraAPI.get(`/artists/${cleanId}/albums`)
      ]);

      const topTracks = topTracksRes.tracks || [];
      const albums = albumsRes.albums || [];

      const listenersFormatted = artist.monthlyListeners
        ? Number(artist.monthlyListeners).toLocaleString()
        : "1,240,500";

      const heroBg = artist.cover
        ? `url('${artist.cover}')`
        : "linear-gradient(135deg, #4c1d95, #1e1b4b)";

      container.innerHTML = `
        <div class="artist-hero" style="background-image: ${heroBg};">
          <div class="artist-hero-backdrop"></div>
          <div class="artist-hero-content">
            <span class="artist-verified-badge">
              <i class="fa-solid fa-circle-check"></i>
              <span>Verified Artist</span>
            </span>
            <h1 class="artist-hero-name">${escapeHtml(artist.name)}</h1>
            <p class="artist-listeners-count">${listenersFormatted} monthly listeners</p>
            <div class="artist-actions-bar">
              <button type="button" class="artist-play-btn" id="artist-hero-play-btn" aria-label="Play all by ${escapeHtml(artist.name)}" title="Play">
                <i class="fa-solid fa-play"></i>
              </button>
            </div>
          </div>
        </div>

        <div class="artist-popular-section">
          <h2 class="artist-section-title">Popular Tracks</h2>
          <div class="artist-top-tracks-list">
            ${topTracks.map((song, idx) => `
              <div class="artist-track-item ${state.currentSong?.id === song.id ? 'playing' : ''}" data-song-id="${song.id}">
                <span class="artist-track-num">${idx + 1}</span>
                <img src="${escapeHtml(song.cover)}" alt="" class="artist-track-cover" loading="lazy">
                <div class="artist-track-info">
                  <span class="artist-track-title">${escapeHtml(song.title)}</span>
                  <span class="artist-track-album">${escapeHtml(song.album || '')}</span>
                </div>
                <span class="artist-track-dur" data-duration-song-id="${song.id}">${formatTime(getTrackDurationSeconds(song))}</span>
                <button type="button" class="card-heart-btn ${isLiked(song.id) ? 'liked' : ''}" data-song-id="${song.id}" aria-label="Like" title="Like">
                  <i class="fa-${isLiked(song.id) ? 'solid' : 'regular'} fa-heart"></i>
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        ${albums.length > 0 ? `
          <div class="artist-albums-section">
            <h2 class="artist-section-title">Albums & Discography</h2>
            <div class="cards-grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px;">
              ${albums.map(alb => `
                <div class="music-card album-card" data-album-id="${alb.id}" tabindex="0" role="button">
                  <div class="card-thumb-wrap">
                    <img src="${escapeHtml(alb.cover)}" alt="${escapeHtml(alb.name)}" class="card-thumb" loading="lazy">
                  </div>
                  <span class="card-title">${escapeHtml(alb.name)}</span>
                  <span class="card-sub">${alb.total_tracks || alb.trackIds?.length || 1} tracks</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      `;

      // Hero play button
      const heroPlayBtn = container.querySelector("#artist-hero-play-btn");
      if (heroPlayBtn) {
        heroPlayBtn.onclick = async () => {
          try {
            await AuraAPI.put('/me/player/play', { context_uri: `aura:artist:${cleanId}` });
          } catch (err) {
            showToast(err.message, { type: 'error' });
          }
        };
      }

      // Track click
      container.querySelectorAll(".artist-track-item").forEach(item => {
        const sId = Number(item.getAttribute("data-song-id"));
        const song = getSongById(sId);
        item.onclick = (e) => {
          if (e.target.closest(".card-heart-btn")) {
            e.stopPropagation();
            toggleLike(sId);
            return;
          }
          if (song) {
            state.queue = topTracks.map(t => t.id);
            state.queueIndex = topTracks.findIndex(t => t.id === sId);
            loadAndPlaySong(song);
          }
        };
      });

      // Album card click
      container.querySelectorAll(".album-card").forEach(card => {
        const aId = card.getAttribute("data-album-id");
        card.onclick = () => {
          navigateTo("album", aId);
        };
      });

    } catch (err) {
      container.innerHTML = `
        <div style="padding: 40px; text-align: center; color: #f87171;">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 32px; margin-bottom: 12px;"></i>
          <h2>Artist not found</h2>
          <p>${escapeHtml(err.message || 'Unable to load artist profile')}</p>
          <button type="button" class="chip" style="margin-top: 16px; cursor: pointer;" onclick="navigateTo('home')">Return Home</button>
        </div>
      `;
      showToast(err.message || 'Artist not found', { type: 'error' });
    }
  };

  // 9. Global Click Interceptor for Artist and Album Links
  document.addEventListener("click", (e) => {
    const artEl = e.target.closest(".clickable-artist, [data-artist-id]");
    if (artEl && !e.target.closest("button") && !e.target.closest("input") && !e.target.closest(".artist-hero")) {
      const artId = artEl.getAttribute("data-artist-id") || artEl.textContent.trim();
      if (artId) {
        e.preventDefault();
        navigateTo("artist", artId);
        return;
      }
    }

    const albEl = e.target.closest(".clickable-album, [data-album-id]");
    if (albEl && !e.target.closest("button") && !e.target.closest("input")) {
      const albId = albEl.getAttribute("data-album-id") || albEl.textContent.trim();
      if (albId) {
        e.preventDefault();
        navigateTo("album", albId);
        return;
      }
    }
  });

  // 11. Initial Library Load via API on Startup
  (async function initApiLibrary() {
    try {
      const [likedRes, plRes] = await Promise.all([
        AuraAPI.get('/me/tracks'),
        AuraAPI.get('/me/playlists?limit=100')
      ]);
      if (likedRes && likedRes.items) {
        state.likedSongs = new Set(likedRes.items.map(t => Number(t.id)));
        updateAllHeartButtons();
        if (sidebarLikedCount) sidebarLikedCount.textContent = state.likedSongs.size;
      }
      if (plRes && plRes.items) {
        state.customPlaylists = plRes.items.filter(p => !p.builtin);
        renderSidebarPlaylists();
      }
    } catch (e) {}
  })();

  // Initialize Devices Popover
  const devBtn = document.getElementById('devices-btn');
  if (devBtn && window.AuraDevices) {
    devBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.AuraDevices.togglePopover();
    });
  }

  // Close devices popover on outside click
  document.addEventListener('click', (e) => {
    const pop = document.getElementById('devices-popover');
    if (pop && !pop.hidden && !e.target.closest('#devices-popover') && !e.target.closest('#devices-btn')) {
      pop.hidden = true;
    }
  });

  // Player-Bar Demo "Connect to a device" Button & Popup Controller
  (function initConnectDevicePopup() {
    const STORAGE_KEY = 'aurawave_connect_device';
    const DEMO_DEVICES = [
      { id: 'this-device', name: 'This device', type: 'Web player', icon: 'fa-solid fa-laptop' },
      { id: 'living-room-speaker', name: 'Living Room Speaker', type: 'Smart speaker', icon: 'fa-solid fa-volume-high' },
      { id: 'bedroom-tv', name: 'Bedroom TV', type: 'Television', icon: 'fa-solid fa-tv' },
      { id: 'car-audio', name: 'Car Audio', type: 'Bluetooth', icon: 'fa-solid fa-car' },
      { id: 'studio-headphones', name: 'Studio Headphones', type: 'Headphones', icon: 'fa-solid fa-headphones' }
    ];

    const popup = document.getElementById('connect-device-popup');
    const backdrop = document.getElementById('connect-device-backdrop');
    const listEl = document.getElementById('connect-device-list');
    const subtitleEl = document.getElementById('connect-device-subtitle');
    const barBtn = document.getElementById('bar-connect-device-btn');
    const npBtn = document.getElementById('np-connect-device-btn');
    const triggers = [barBtn, npBtn].filter(Boolean);
    if (!popup || !listEl || !triggers.length) return;

    const loadSavedDeviceId = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && DEMO_DEVICES.some(d => d.id === saved)) return saved;
      } catch (e) {}
      return 'this-device';
    };

    const saveDeviceId = (id) => {
      try {
        localStorage.setItem(STORAGE_KEY, id);
      } catch (e) {}
    };

    let selectedId = loadSavedDeviceId();
    if (typeof state !== 'undefined' && state) state.selectedDeviceId = selectedId;
    let lastTriggerBtn = barBtn || triggers[0];
    let closeDelayTimer = null;

    const getSelectedDevice = () => DEMO_DEVICES.find(d => d.id === selectedId) || DEMO_DEVICES[0];

    const syncPlaybackAnimState = () => {
      const audioEl = (window.Playback && typeof window.Playback.getAudioElement === 'function')
        ? window.Playback.getAudioElement()
        : document.getElementById('audio-player');
      const playing = Boolean(audioEl && !audioEl.paused && !audioEl.ended);
      popup.classList.toggle('is-playing', playing);
    };

    const syncButtonsAndHeader = () => {
      const current = getSelectedDevice();
      const isRemoteDemo = current.id !== 'this-device';
      triggers.forEach(btn => {
        btn.classList.toggle('device-connected', isRemoteDemo);
      });
      if (subtitleEl) {
        subtitleEl.textContent = `Playing on ${current.name}`;
      }
    };

    const renderList = () => {
      listEl.innerHTML = DEMO_DEVICES.map(dev => {
        const isSel = dev.id === selectedId;
        return `
          <button type="button" class="connect-device-item${isSel ? ' selected' : ''}" role="option" aria-selected="${isSel ? 'true' : 'false'}" data-device-id="${dev.id}">
            <i class="${dev.icon} connect-device-item-icon" aria-hidden="true"></i>
            <span class="connect-device-item-text">
              <span class="connect-device-item-name-row">
                <span class="connect-device-item-name">${dev.name}</span>
                ${isSel ? '<span class="connect-device-eq" aria-hidden="true"><span></span><span></span><span></span></span>' : ''}
              </span>
              <span class="connect-device-item-type">${dev.type}</span>
            </span>
          </button>
        `;
      }).join('');
    };

    const positionPopup = () => {
      if (window.innerWidth < 768) {
        popup.style.right = '';
        popup.style.bottom = '';
        return;
      }
      const playerBar = document.querySelector('.player-bar');
      if (playerBar) {
        const rect = playerBar.getBoundingClientRect();
        popup.style.bottom = `${Math.max(8, Math.round(window.innerHeight - rect.top + 8))}px`;
        popup.style.right = `${Math.max(12, Math.round(window.innerWidth - rect.right))}px`;
      }
    };

    const openPopup = (triggerBtn) => {
      if (closeDelayTimer) {
        clearTimeout(closeDelayTimer);
        closeDelayTimer = null;
      }
      lastTriggerBtn = triggerBtn || barBtn || triggers[0];
      renderList();
      syncButtonsAndHeader();
      syncPlaybackAnimState();
      positionPopup();

      popup.hidden = false;
      if (backdrop && window.innerWidth < 768) backdrop.hidden = false;
      triggers.forEach(btn => btn.setAttribute('aria-expanded', 'true'));

      const targetOption = listEl.querySelector('.connect-device-item.selected') || listEl.querySelector('.connect-device-item');
      if (targetOption) {
        requestAnimationFrame(() => targetOption.focus());
      }
    };

    const closePopup = (restoreFocus = true) => {
      if (closeDelayTimer) {
        clearTimeout(closeDelayTimer);
        closeDelayTimer = null;
      }
      if (popup.hidden) return;
      popup.hidden = true;
      if (backdrop) backdrop.hidden = true;
      triggers.forEach(btn => btn.setAttribute('aria-expanded', 'false'));
      if (restoreFocus && lastTriggerBtn && typeof lastTriggerBtn.focus === 'function') {
        lastTriggerBtn.focus();
      }
    };

    const selectDevice = (id) => {
      if (!DEMO_DEVICES.some(d => d.id === id)) return;
      selectedId = id;
      if (typeof state !== 'undefined' && state) state.selectedDeviceId = selectedId;
      saveDeviceId(selectedId);
      syncButtonsAndHeader();
      renderList();
      syncPlaybackAnimState();

      if (closeDelayTimer) clearTimeout(closeDelayTimer);
      closeDelayTimer = setTimeout(() => {
        closeDelayTimer = null;
        closePopup(true);
      }, 150);
    };

    triggers.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (popup.hidden) openPopup(btn);
        else closePopup(true);
      });
    });

    listEl.addEventListener('click', (e) => {
      const opt = e.target.closest('.connect-device-item[data-device-id]');
      if (!opt) return;
      selectDevice(opt.getAttribute('data-device-id'));
    });

    popup.addEventListener('keydown', (e) => {
      const options = Array.from(listEl.querySelectorAll('.connect-device-item'));
      if (!options.length) return;
      const curIdx = options.indexOf(document.activeElement);

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closePopup(true);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIdx = curIdx >= 0 ? (curIdx + 1) % options.length : 0;
        options[nextIdx].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIdx = curIdx >= 0 ? (curIdx - 1 + options.length) % options.length : options.length - 1;
        options[prevIdx].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        options[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        options[options.length - 1].focus();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        if (e.shiftKey) {
          const prevIdx = curIdx > 0 ? curIdx - 1 : options.length - 1;
          options[prevIdx].focus();
        } else {
          const nextIdx = curIdx >= 0 ? (curIdx + 1) % options.length : 0;
          options[nextIdx].focus();
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        const focusedOpt = document.activeElement?.closest('.connect-device-item[data-device-id]');
        if (focusedOpt) {
          e.preventDefault();
          selectDevice(focusedOpt.getAttribute('data-device-id'));
        }
      }
    });

    if (backdrop) {
      backdrop.addEventListener('click', () => closePopup(true));
    }

    document.addEventListener('click', (e) => {
      if (popup.hidden) return;
      if (e.target.closest('#connect-device-popup') || e.target.closest('#bar-connect-device-btn') || e.target.closest('#np-connect-device-btn')) {
        return;
      }
      closePopup(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !popup.hidden) {
        e.preventDefault();
        closePopup(true);
      }
    });

    window.addEventListener('resize', () => {
      if (!popup.hidden) {
        positionPopup();
        if (backdrop) backdrop.hidden = window.innerWidth >= 768;
      }
    });

    const audioEl = (window.Playback && typeof window.Playback.getAudioElement === 'function')
      ? window.Playback.getAudioElement()
      : document.getElementById('audio-player');
    if (audioEl) {
      ['play', 'playing', 'pause', 'ended'].forEach(evt => {
        audioEl.addEventListener(evt, syncPlaybackAnimState);
      });
    }

    syncButtonsAndHeader();
    renderList();
    syncPlaybackAnimState();
  })();

  // Refresh any cached song titles stored in localStorage from current catalog
  (function refreshSavedSongTitles() {
    const catalog = (typeof window !== 'undefined' && Array.isArray(window.songs)) ? window.songs : SAMPLE_SONGS;
    if (!Array.isArray(catalog) || !catalog.length) return;
    const byId = new Map(catalog.map((s) => [String(s.id), s]));
    const syncEntry = (item) => {
      if (!item || typeof item !== 'object') return false;
      const match = item.id !== undefined ? byId.get(String(item.id)) : null;
      if (match && item.title !== match.title) {
        item.title = match.title;
        return true;
      }
      return false;
    };
    const baseKeys = ['recentlyPlayed', 'recently_played', 'userQueue', 'queue', 'lastPlayed', 'last_played', 'currentSong', 'userPlaylists', 'custom_playlists'];
    const allKeys = new Set();
    baseKeys.forEach((k) => {
      allKeys.add(k);
      allKeys.add(`aurawave_${k}`);
      if (window.AuraAuth && typeof window.AuraAuth.userKey === 'function') {
        allKeys.add(window.AuraAuth.userKey(k));
      }
    });
    allKeys.forEach((k) => {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        let changed = false;
        if (Array.isArray(parsed)) {
          parsed.forEach((entry) => {
            if (syncEntry(entry)) changed = true;
            if (entry && Array.isArray(entry.tracks)) {
              entry.tracks.forEach((t) => { if (syncEntry(t)) changed = true; });
            }
            if (entry && Array.isArray(entry.items)) {
              entry.items.forEach((t) => { if (syncEntry(t)) changed = true; });
            }
          });
        } else if (syncEntry(parsed)) {
          changed = true;
        }
        if (changed) localStorage.setItem(k, JSON.stringify(parsed));
      } catch (e) {}
    });
  })();

  // Sync state.currentSong with Playback
  if (window.Playback) {
    window.Playback.onSongChange((song) => {
      state.currentSong = song;
      if (typeof syncNowPlayingUI === 'function') {
        syncNowPlayingUI(song);
      }
      if (typeof renderLyricsView === 'function') {
        renderLyricsView(song);
      }
      if (typeof renderFullscreenLyrics === 'function') {
        renderFullscreenLyrics(song);
      }
      if (window.NowPlayingMarker) {
        window.NowPlayingMarker.set(song, !window.Playback.getAudioElement().paused);
      }
    });
  }

  // Initialize Router
  if (window.AuraRouter) {
    window.AuraRouter.init();
  }

  // Initial marker application
  if (window.NowPlayingMarker && window.Playback) {
    const cur = window.Playback.getState();
    window.NowPlayingMarker.set(cur.currentSong, cur.isPlaying);
  }
})();