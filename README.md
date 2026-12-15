# 🎵 AuraWave — Modern Web Music Player
> **CodeAlpha Frontend Internship Project** | A Spotify-inspired, responsive web music player built with vanilla **HTML5**, **CSS3 (Grid & Flexbox)**, and modern **JavaScript (ES6+)** with zero external frameworks or heavy libraries.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 🚀 Live Demo & Deployment Links

Experience the player live in your browser:

- **🌐 Live Demo (Netlify):** [https://your-app-name.netlify.app](https://brilliant-pasca-bb2712.netlify.app/#login) *(Replace with your Netlify deployment URL)*
- **🌐 Live Demo (GitHub Pages):** [https://<your-username>.github.io/<your-repo-name>/](https://github.com/chandups610-cmd/CodeAlpha_Music_Player.git) *(Replace with your GitHub Pages URL)*

---

## 📸 Screenshots & Previews

<!-- Replace these placeholder image links with actual screenshots of your application -->

### 1. Desktop Interface & Main Song View
![Desktop Main Interface](./assets/screenshots/desktop-main-preview.png)
*Modern full-screen 4-region layout featuring Left Navigation, Center Main View with Ambient Dynamic Gradient, and Persistent Playback Footer.*

### 2. Collapsible Right Sidebar (Now Playing & Queue View)
![Collapsible Right Sidebar](./assets/screenshots/now-playing-queue-preview.png)
*Real-time track details, high-resolution album artwork, verified artist profile, and interactive queue list.*

### 3. Light & Dark Theme Toggle with Micro-Interactions
![Light and Dark Theme](./assets/screenshots/theme-and-extras-preview.png)
*Smooth theme switching with CSS tokens, dynamic gradient backdrop, and interactive heart scaling micro-interactions.*

### 4. Mobile & Tablet Responsive View
![Mobile & Tablet Experience](./assets/screenshots/mobile-tablet-preview.png)
*Collapsible icon-only tablet sidebar, mobile bottom tab bar, floating mini-player, and slide-up full-screen Now Playing overlay.*

---

## ✨ Features & Professional Requirements

### 1. Clean File Structure & Data Modularization
- **Modular Directory Architecture**: Clear separation of markup (`index.html`), presentation (`style.css`), application logic (`script.js`), and playlist data (`songs.js`).
- **Dedicated `songs.js` File**: Stores the entire playlist as an array of structured track objects. Each object provides:
  - `title`: Track title string.
  - `artist`: Artist name string.
  - `album`: Album or collection title.
  - `src`: Direct audio stream URL or local path (`assets/music/...`).
  - `cover`: High-resolution cover artwork URL or local image path (`assets/covers/...`).
  - `duration`: Track length in seconds.
  - Extended metadata: `id`, `genre`, `year`, `lyrics`, and `dominantColor`.
- **Global & Module Accessibility**: Exported to `window.songs` and `window.SAMPLE_SONGS` for browser environments, and `module.exports` for test runners.
- **Dedicated `assets/` Folder**: Standardized directories for local audio tracks (`assets/music/`) and album artwork (`assets/covers/`).

### 2. Core Reusable JavaScript Functions
The core playback engine in `script.js` exposes modular, reusable functions:
- `playSong([song])`: Plays a specified song object or resumes audio playback.
- `pauseSong()`: Pauses the currently active audio.
- `nextSong()`: Skips to the next track in queue or randomly selects when Shuffle is active.
- `prevSong()`: Restarts the current track or skips back to the previous track.
- `updateProgress([val])`: Real-time timeline updater and seek calculator syncing sliders, thumbs, timestamps, and ARIA attributes.
- **Robust Error Handling (`audio.onerror`)**:
  - Listens for standard HTML5 `MediaError` codes (`MEDIA_ERR_ABORTED`, `MEDIA_ERR_NETWORK`, `MEDIA_ERR_DECODE`, `MEDIA_ERR_SRC_NOT_SUPPORTED`).
  - Gracefully displays a non-blocking toast alert notifying the user of missing/unplayable files.
  - Automatically recovers by skipping to the next playable track in the queue after a brief notification delay.

### 3. Spotify-Inspired UI/UX Interactions
- **Persistent Bottom Playback Bar**: Always visible footer providing quick-access controls, volume slider, timeline progress bar, and like toggle.
- **Collapsible Right Sidebar**: Displays "Now Playing" cover art, track metadata, "About the Artist" bio banner, and "Up Next" queue with a clean collapse toggle button (`#bar-panel-toggle-btn`).
- **Interactive State Toggling**:
  - **Shuffle (`#bar-shuffle-btn`)**: Dynamically toggles active state with accent color highlights (`var(--accent)`) and a glowing active indicator dot.
  - **Repeat (`#bar-repeat-btn`)**: 3-state toggle cycle (*Off* ➔ *Repeat All* ➔ *Repeat One* with badge indicator "1").
- **Like / Favorite Heart Button**:
  - Located on song rows, in the persistent playback bar, on cards, and inside the right panel.
  - Interactive micro-interaction: smooth scale-up on hover and spring scale pop (`heartPop` animation) on toggle.
  - Full persistence across sessions via `localStorage` (`likedSongs`).
- **Smooth Transitions & Hover Effects**:
  - Song rows smoothly highlight with background glow (`var(--bg-highlight)`) and display quick play buttons.
  - All interactive buttons feature micro-scaling (1.1x–1.2x) and 0.2s–0.3s cubic transitions.

### 4. Accessibility (a11y)
- **Descriptive ARIA Labels**: Comprehensive `aria-label` and `aria-pressed` attributes on all icon buttons (*Play*, *Pause*, *Previous*, *Next*, *Shuffle*, *Repeat*, *Mute*, *Volume Slider*, *Heart*).
- **Keyboard Focus Styles (`:focus-visible`)**: 2px high-contrast accent ring (`outline: 2px solid var(--accent); outline-offset: 2px`) guarantees visible navigation for keyboard and screen-reader users without mouse disruption.
- **Keyboard Navigation Shortcuts**: Full keyboard control including <kbd>Space</kbd> (Play/Pause), <kbd>N</kbd> (Next), <kbd>P</kbd> (Previous), <kbd>M</kbd> (Mute), <kbd>→</kbd>/<kbd>←</kbd> (Seek), <kbd>↑</kbd>/<kbd>↓</kbd> (Volume), and <kbd>L</kbd> (Like).

### 5. Advanced Enhancements Included
- **5-Band Graphic Equalizer**: Series biquad audio filters (60Hz, 230Hz, 910Hz, 3.6kHz, 14kHz) with 9 audio presets (*Bass Boost*, *Treble Boost*, *Vocal*, *Rock*, etc.) and a flat reset option.
- **Audio Visualizer**: HTML5 `<canvas id="visualizer">` animating frequency bars and oscilloscope waveforms via the Web Audio API.
- **Dual-Mode Lyrics Engine**: Supports timestamped synchronized lyrics with auto-scroll and click-to-seek, as well as plain-text stanzas and empty-state fallbacks.
- **Sleep Timer**: Presets (5m–60m, End of Track) featuring a gentle 15-second Web Audio gain fade-out and top-bar countdown badge.
- **Dynamic Background Color**: 1x1 canvas color extractor that reflects the playing song's artwork dominant color across the main content area.

---

## 📁 Clean Directory Architecture

```
musicplayer_codeaplha/
│
├── index.html              # Semantic HTML5 layout (sidebar, top bar, main views, footer)
├── style.css               # Modern CSS Grid, Dark/Light tokens, animations & focus states
├── script.js               # Core player logic, Web Audio graph, queue, and UI controller
├── songs.js                # Dedicated modular playlist dataset (globally accessible)
├── README.md               # Professional project documentation, demo links, and guide
└── assets/
    ├── music/              # Dedicated directory for local audio files (.mp3, .wav)
    │   └── README.md
    ├── covers/             # Dedicated directory for local artwork images (.jpg, .png)
    │   └── README.md
    └── screenshots/        # Project screenshots for documentation & submission
```

---

## 🛠️ Getting Started & Local Setup

### Prerequisites
A modern web browser supporting HTML5 Audio and Web Audio API (Google Chrome, Mozilla Firefox, Microsoft Edge, or Safari).

### Quick Local Run
Because the player leverages the Web Audio API and standard web fonts/audio streams, serving via a local HTTP server is recommended:

```bash
# Clone or navigate into the project repository
cd musicplayer_codeaplha

# Option 1: Python 3 built-in HTTP server
python -m http.server 8080

# Option 2: Node.js http-server / npx
npx http-server -p 8080
```
Open [http://localhost:8080](http://localhost:8080) in your browser.

---

## ⌨️ Complete Keyboard Shortcuts

| Key | Action | Description |
| :--- | :--- | :--- |
| <kbd>Space</kbd> | **Play / Pause** | Toggles playback of the current song |
| <kbd>N</kbd> | **Next Track** | Advances to the next track in the queue |
| <kbd>P</kbd> | **Previous Track** | Returns to previous track (or restarts if past 3s) |
| <kbd>→</kbd> / <kbd>←</kbd> | **Seek Forward / Rewind** | Jumps ±5 seconds |
| <kbd>↑</kbd> / <kbd>↓</kbd> | **Volume Up / Down** | Adjusts volume by ±5% |
| <kbd>M</kbd> | **Mute / Unmute** | Toggles master audio volume |
| <kbd>S</kbd> | **Shuffle Toggle** | Toggles shuffle mode with accent highlight |
| <kbd>R</kbd> | **Repeat Toggle** | Cycles Repeat (Off ➔ All ➔ One) |
| <kbd>L</kbd> | **Like / Favorite** | Toggles like status for the active song |
| <kbd>Q</kbd> | **Toggle Queue Panel** | Opens or collapses the right sidebar |
| <kbd>Esc</kbd> | **Close Overlays** | Closes modals, drawers, and menus |

*Note: Keyboard shortcuts are automatically bypassed when typing inside inputs or search boxes.*

---

## 📋 CodeAlpha Internship Submission Checklist

- [x] **Clean File Structure**: `index.html`, `style.css`, `script.js`, `songs.js`, and `assets/`.
- [x] **Data Modularization**: Standalone `songs.js` storing title, artist, album, src, cover, and duration.
- [x] **Core Reusable Functions**: `playSong()`, `pauseSong()`, `nextSong()`, `prevSong()`, `updateProgress()`.
- [x] **Robust Audio Error Handling**: `audio.onerror` listener with fallback, notification, and auto-skip.
- [x] **Spotify-Inspired Interactions**: Bottom player bar, collapsible right sidebar, interactive shuffle/repeat, animated heart with micro-interactions, smooth hover states.
- [x] **Accessibility (a11y)**: Descriptive ARIA labels on all icon buttons and high-contrast `:focus-visible` styles.
- [x] **Professional Documentation**: Comprehensive `README.md` with screenshot placeholders and live demo links.

---

## 📄 License & Credits
Developed as part of the **CodeAlpha Frontend Web Development Internship**.
All sample music tracks and artwork are royalty-free from [Pixabay](https://pixabay.com/) and [Unsplash](https://unsplash.com/).
