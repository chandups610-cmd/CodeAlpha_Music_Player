/**
 * ============================================================================
 * AuraDevices - Connect-Lite Cross-Tab Synchronization Module
 * AuraWave Music Player
 *
 * Uses BroadcastChannel('aurawave') to detect other active tabs, advertise playback
 * state, switch playback between tabs ("Play here"), and auto-pause when another tab plays.
 * ============================================================================
 */

const AuraDevices = (() => {
  const CHANNEL_NAME = 'aurawave_devices_channel';
  let channel = null;
  const tabId = 'tab_' + Math.random().toString(36).slice(2, 9);
  let tabName = 'This device';

  // Remote discovered devices map: tabId -> { id, name, lastSeen, isPlaying, song, position }
  const remoteDevices = new Map();

  const isSupported = typeof window !== 'undefined' && 'BroadcastChannel' in window;

  const init = () => {
    if (!isSupported) {
      const devBtns = document.querySelectorAll('#bar-devices-btn, .devices-btn');
      devBtns.forEach(btn => btn.style.display = 'none');
      return;
    }

    try {
      channel = new BroadcastChannel(CHANNEL_NAME);

      channel.onmessage = (event) => {
        const msg = event.data;
        if (!msg || msg.sender === tabId) return;

        switch (msg.type) {
          case 'HEARTBEAT':
          case 'STATE_SYNC':
            remoteDevices.set(msg.sender, {
              id: msg.sender,
              name: msg.name || 'Other Tab',
              lastSeen: Date.now(),
              isPlaying: Boolean(msg.isPlaying),
              song: msg.song || null,
              position: msg.position || 0
            });
            renderDevicesList();
            break;

          case 'PLAY_HERE_REQUEST':
            if (msg.target === tabId) {
              // We were playing; someone said "Play here" on their tab -> pause our playback
              if (window.Playback && typeof window.Playback.pause === 'function') {
                window.Playback.pause();
              }
              showToast('Playback moved to another tab', { type: 'info' });
            }
            break;

          case 'TAB_STARTED_PLAYING':
            // Another tab began playing -> auto-pause us to avoid double audio
            if (window.Playback && typeof window.Playback.pause === 'function') {
              const state = window.Playback.getState ? window.Playback.getState() : {};
              if (state.isPlaying) {
                window.Playback.pause();
                showToast(`Playback resumed on ${msg.name || 'another tab'}`, { type: 'info' });
              }
            }
            break;

          case 'TAB_CLOSING':
            remoteDevices.delete(msg.sender);
            renderDevicesList();
            break;
        }
      };

      // Periodic prune & heartbeat
      setInterval(pruneAndHeartbeat, 3000);

      // Announce exit
      window.addEventListener('beforeunload', () => {
        try {
          channel.postMessage({ type: 'TAB_CLOSING', sender: tabId });
        } catch (e) {}
      });

      // Initial heartbeat
      heartbeat();
    } catch (e) {
      console.warn('BroadcastChannel error:', e);
    }
  };

  const heartbeat = () => {
    if (!channel) return;
    try {
      const pb = window.Playback;
      const state = pb && pb.getState ? pb.getState() : {};
      channel.postMessage({
        type: 'HEARTBEAT',
        sender: tabId,
        name: tabName,
        isPlaying: Boolean(state.isPlaying),
        song: state.currentSong || null,
        position: state.currentTime || 0
      });
    } catch (e) {}
  };

  const pruneAndHeartbeat = () => {
    const now = Date.now();
    for (const [id, dev] of remoteDevices.entries()) {
      if (now - dev.lastSeen > 8000) {
        remoteDevices.delete(id);
      }
    }
    heartbeat();
    renderDevicesList();
  };

  // Render the devices popover content
  const renderDevicesList = () => {
    const container = document.getElementById('devices-list-container');
    if (!container) return;

    const others = Array.from(remoteDevices.values());

    const pb = window.Playback;
    const currentState = pb && pb.getState ? pb.getState() : {};
    const thisIsPlaying = Boolean(currentState.isPlaying);

    let html = `
      <div class="devices-header">
        <h3 class="devices-title"><i class="fa-solid fa-laptop-file"></i> Connect to a device</h3>
      </div>
      <div class="devices-current-device">
        <i class="fa-solid fa-display device-icon active"></i>
        <div class="device-info">
          <span class="device-name">${tabName} (Current Tab)</span>
          <span class="device-status ${thisIsPlaying ? 'playing' : ''}">
            <i class="fa-solid fa-${thisIsPlaying ? 'volume-high' : 'check'}"></i>
            ${thisIsPlaying ? 'Listening on this device' : 'Ready to play'}
          </span>
        </div>
      </div>
    `;

    if (others.length === 0) {
      html += `
        <div class="devices-empty-note">
          <p>No other active AuraWave tabs detected.</p>
          <span style="font-size:11px;opacity:0.6;">Open AuraWave in another tab to switch playback instantly.</span>
        </div>
      `;
    } else {
      html += `<div class="devices-divider"></div><div class="devices-list-scroll">`;
      others.forEach((dev, idx) => {
        html += `
          <div class="device-item" data-device-id="${dev.id}">
            <i class="fa-solid fa-window-restore device-icon"></i>
            <div class="device-info">
              <span class="device-name">Tab ${idx + 2} (${dev.song ? dev.song.title : 'Idle'})</span>
              <span class="device-status ${dev.isPlaying ? 'playing' : ''}">
                ${dev.isPlaying ? '▶ Currently playing' : 'Idle'}
              </span>
            </div>
            <button type="button" class="btn-play-here chip" data-device-id="${dev.id}">
              Play here
            </button>
          </div>
        `;
      });
      html += `</div>`;
    }

    container.innerHTML = html;

    // Attach click listeners for "Play here" buttons
    container.querySelectorAll('.btn-play-here').forEach(btn => {
      btn.onclick = () => {
        const targetId = btn.getAttribute('data-device-id');
        const targetDev = remoteDevices.get(targetId);
        if (targetDev && channel) {
          channel.postMessage({
            type: 'PLAY_HERE_REQUEST',
            sender: tabId,
            target: targetId
          });
          if (targetDev.song && window.Playback && typeof window.Playback.playSong === 'function') {
            window.Playback.playSong(targetDev.song);
            if (targetDev.position && typeof window.Playback.seekTo === 'function') {
              setTimeout(() => window.Playback.seekTo(targetDev.position), 300);
            }
          }
          showToast('Playback moved to this tab');
        }
      };
    });
  };

  return {
    init,
    get tabId() { return tabId; },
    get isSupported() { return isSupported; },

    notifyPlaybackStarted() {
      if (!channel) return;
      try {
        channel.postMessage({
          type: 'TAB_STARTED_PLAYING',
          sender: tabId,
          name: tabName
        });
      } catch (e) {}
    },

    togglePopover() {
      const popover = document.getElementById('devices-popover');
      if (!popover) return;
      const isHidden = popover.hidden;
      popover.hidden = !isHidden;
      if (!popover.hidden) {
        renderDevicesList();
      }
    }
  };
})();

// Global Export
if (typeof window !== 'undefined') {
  window.AuraDevices = AuraDevices;
  document.addEventListener('DOMContentLoaded', () => AuraDevices.init());
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuraDevices };
}
