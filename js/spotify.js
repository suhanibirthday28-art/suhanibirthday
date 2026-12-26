// Built-in Spotify App (Slide-over Drawer + Mini-Player Pill)
// Uses OAuth 2.0 PKCE via popup window (so the always-locked diary never reloads!)
// + Spotify Web Playback SDK (iPad Safari EME activateElement) + Spotify Connect fallback.

// Public PKCE Client ID (no Client Secret is ever needed or stored in frontend code)
export const SPOTIFY_CLIENT_ID = '3b948a59f7994f45b3705a6d7d07c0fa';

const REDIRECT_URI = new URL('spotify-callback.html', window.location.href).href;
const SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-read-playback-state',
  'user-modify-playback-state',
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-library-read',
  'user-library-modify'
].join(' ');

const LS_KEY = 'suhani_spotify_tokens_v1';
const LS_CID = 'suhani_spotify_client_id';
const DEVICE_NAME = "Suhani's Hobonichi";

function getClientId() {
  return (SPOTIFY_CLIENT_ID || localStorage.getItem(LS_CID) || '').trim();
}

function randomString(len = 64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return [...arr].map(x => chars[x % chars.length]).join('');
}

async function sha256Base64Url(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function loadTokens() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (_) { return null; }
}
function saveTokens(t) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(t)); } catch (_) {}
}
function clearTokens() {
  try { localStorage.removeItem(LS_KEY); } catch (_) {}
}

function fmtTime(ms) {
  const s = Math.max(0, Math.floor((ms || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function initSpotify({ onPlayStart, onOpenDrawer, toast }) {
  const drawer = document.getElementById('spotifyDrawer');
  const openBtn = document.getElementById('spotifyBtn');
  const closeBtn = document.getElementById('spDrwClose');
  const loggedOutPane = document.getElementById('spLoggedOut');
  const loggedInPane = document.getElementById('spLoggedIn');
  const loginBtn = document.getElementById('spLoginBtn');
  const cidWrap = document.getElementById('spCidWrap');
  const cidInput = document.getElementById('spCidInput');
  const authMsg = document.getElementById('spAuthMsg');

  const userNameEl = document.getElementById('spUserName');
  const userAvatarEl = document.getElementById('spUserAvatar');
  const logoutBtn = document.getElementById('spLogoutBtn');
  const devicesBtn = document.getElementById('spDevicesBtn');
  const devicesPop = document.getElementById('spDevicesPop');

  const artEl = document.getElementById('spArt');
  const titleEl = document.getElementById('spTitle');
  const artistEl = document.getElementById('spArtist');
  const likeBtn = document.getElementById('spLikeBtn');
  const seekEl = document.getElementById('spSeek');
  const seekFillEl = document.getElementById('spSeekFill');
  const posEl = document.getElementById('spPos');
  const durEl = document.getElementById('spDur');
  const shuffleBtn = document.getElementById('spShuffleBtn');
  const prevBtn = document.getElementById('spPrevBtn');
  const playBtn = document.getElementById('spPlayBtn');
  const nextBtn = document.getElementById('spNextBtn');
  const repeatBtn = document.getElementById('spRepeatBtn');
  const volEl = document.getElementById('spVol');

  const libTabs = [...document.querySelectorAll('.sp-lib-tab')];
  const searchWrap = document.getElementById('spSearchWrap');
  const searchInput = document.getElementById('spSearchInput');
  const listWrap = document.getElementById('spList');

  // Floating mini-player pill
  const miniPill = document.getElementById('spMiniPill');
  const miniArt = document.getElementById('spMiniArt');
  const miniTitle = document.getElementById('spMiniTitle');
  const miniPlayBtn = document.getElementById('spMiniPlay');
  const miniNextBtn = document.getElementById('spMiniNext');
  const miniExpandBtn = document.getElementById('spMiniExpand');

  let tokens = loadTokens();
  let sdkPlayer = null;
  let sdkDeviceId = null;
  let activeDeviceId = null;
  let sdkLoaded = false;

  let currentTrack = null;
  let isPlaying = false;
  let isLiked = false;
  let isShuffled = false;
  let repeatMode = 'off'; // 'off' | 'context' | 'track'
  let positionMs = 0;
  let durationMs = 0;
  let lastStateTs = 0;
  let activeLibTab = 'playlists';
  let activePlaylist = null;
  let progressTimer = null;
  let pollTimer = null;

  // Hide Client ID setup box automatically once SPOTIFY_CLIENT_ID is configured
  function syncCidUI() {
    if (!cidWrap) return;
    if (SPOTIFY_CLIENT_ID) {
      cidWrap.classList.add('hidden');
    } else {
      cidWrap.classList.remove('hidden');
      if (cidInput) cidInput.value = localStorage.getItem(LS_CID) || '';
    }
  }
  syncCidUI();

  /* ---------- Token Management ---------- */
  async function refreshAccessToken() {
    if (!tokens?.refresh_token) return null;
    const cid = getClientId();
    if (!cid) return null;
    try {
      const body = new URLSearchParams({
        client_id: cid,
        grant_type: 'refresh_token',
        refresh_token: tokens.refresh_token
      });
      const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      });
      if (!res.ok) throw new Error('Token refresh failed');
      const data = await res.json();
      tokens = {
        access_token: data.access_token,
        refresh_token: data.refresh_token || tokens.refresh_token,
        expires_at: Date.now() + (data.expires_in - 120) * 1000
      };
      saveTokens(tokens);
      return tokens.access_token;
    } catch (_) {
      clearTokens();
      tokens = null;
      renderAuthState();
      return null;
    }
  }

  async function getValidToken() {
    if (!tokens?.access_token) return null;
    if (Date.now() >= (tokens.expires_at || 0)) return refreshAccessToken();
    return tokens.access_token;
  }

  async function spFetch(path, opts = {}) {
    const token = await getValidToken();
    if (!token) throw new Error('Not connected to Spotify');
    const res = await fetch(path.startsWith('http') ? path : `https://api.spotify.com/v1${path}`, {
      ...opts,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
        ...(opts.headers || {})
      }
    });
    if (res.status === 401) {
      const retryToken = await refreshAccessToken();
      if (!retryToken) throw new Error('Session expired');
      return spFetch(path, opts);
    }
    if (res.status === 204) return null;
    if (!res.ok) {
      let detail = `Spotify error (${res.status})`;
      try { const j = await res.json(); detail = j?.error?.message || detail; } catch (_) {}
      throw new Error(detail);
    }
    return res.json();
  }

  /* ---------- OAuth 2.0 PKCE via Popup (never reloads main diary!) ---------- */
  let pendingVerifier = null;
  let pendingState = null;

  async function exchangeCode(code, state) {
    if (!pendingVerifier || state !== pendingState) return;
    const verifier = pendingVerifier;
    pendingVerifier = null;
    pendingState = null;

    const cid = getClientId();
    const body = new URLSearchParams({
      client_id: cid,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: verifier
    });

    authMsg.textContent = 'Finishing Spotify sign-in…';
    try {
      const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      });
      const data = await res.json();
      if (!res.ok || !data.access_token) throw new Error(data.error_description || data.error || 'Token exchange failed');
      tokens = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Date.now() + (data.expires_in - 120) * 1000
      };
      saveTokens(tokens);
      authMsg.textContent = '';
      await onSignedIn();
      toast?.('Spotify connected');
    } catch (err) {
      authMsg.textContent = err.message || 'Could not sign in to Spotify.';
    }
  }

  window.addEventListener('message', (e) => {
    if (e.origin !== window.location.origin) return;
    if (e.data?.type !== 'SUHANI_SPOTIFY_AUTH') return;
    if (e.data.error) {
      authMsg.textContent = 'Spotify sign-in was cancelled.';
      return;
    }
    if (e.data.code) exchangeCode(e.data.code, e.data.state);
  });

  // Fallback listener if callback stored code in localStorage (popup-blocker edge case)
  window.addEventListener('storage', (e) => {
    if (e.key !== 'suhani_sp_pending_code' || !e.newValue) return;
    try {
      const { code, state } = JSON.parse(e.newValue);
      localStorage.removeItem('suhani_sp_pending_code');
      if (code) exchangeCode(code, state);
    } catch (_) {}
  });

  loginBtn?.addEventListener('click', async () => {
    authMsg.textContent = '';
    if (!SPOTIFY_CLIENT_ID && cidInput) {
      const v = cidInput.value.trim();
      if (v) localStorage.setItem(LS_CID, v);
    }
    const cid = getClientId();
    if (!cid) {
      authMsg.textContent = 'Paste your Spotify App Client ID above first.';
      return;
    }

    // Open blank popup synchronously inside click gesture so iPad Safari allows it!
    const popup = window.open('', 'suhani_spotify_oauth', 'width=480,height=680');
    if (!popup) {
      authMsg.textContent = 'Popup was blocked — please allow popups for this site in Safari.';
      return;
    }

    pendingVerifier = randomString(64);
    pendingState = randomString(16);
    const challenge = await sha256Base64Url(pendingVerifier);

    const url = new URL('https://accounts.spotify.com/authorize');
    url.searchParams.set('client_id', cid);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('redirect_uri', REDIRECT_URI);
    url.searchParams.set('code_challenge_method', 'S256');
    url.searchParams.set('code_challenge', challenge);
    url.searchParams.set('state', pendingState);
    url.searchParams.set('scope', SCOPES);
    url.searchParams.set('show_dialog', 'true');

    popup.location.href = url.toString();
  });

  /* ---------- Spotify Web Playback SDK (iPad Safari safe) ---------- */
  function loadSDK() {
    if (sdkLoaded || !tokens) return;
    sdkLoaded = true;

    window.onSpotifyWebPlaybackSDKReady = () => {
      sdkPlayer = new window.Spotify.Player({
        name: DEVICE_NAME,
        getOAuthToken: async (cb) => {
          const t = await getValidToken();
          if (t) cb(t);
        },
        volume: Number(volEl?.value || 75) / 100
      });

      sdkPlayer.addListener('ready', ({ device_id }) => {
        sdkDeviceId = device_id;
        if (!activeDeviceId) activeDeviceId = device_id;
      });
      sdkPlayer.addListener('not_ready', () => { sdkDeviceId = null; });
      sdkPlayer.addListener('player_state_changed', (st) => {
        if (!st) return;
        applyPlayerState(st.track_window?.current_track, !st.paused, st.position, st.duration, st.shuffle, st.repeat_mode);
      });
      sdkPlayer.addListener('account_error', () => {
        toast?.('Spotify Premium is required for in-browser audio');
      });
      sdkPlayer.addListener('initialization_error', () => {
        // Graceful fallback to Spotify Connect devices
      });
      sdkPlayer.connect();
    };

    const s = document.createElement('script');
    s.src = 'https://sdk.scdn.co/spotify-player.js';
    s.async = true;
    document.head.appendChild(s);
  }

  function unlockSafariAudio() {
    // Must run synchronously inside user click/tap for iPad Safari EME unlock
    if (sdkPlayer && typeof sdkPlayer.activateElement === 'function') {
      try { sdkPlayer.activateElement(); } catch (_) {}
    }
  }

  /* ---------- Playback State & UI Sync ---------- */
  function applyPlayerState(track, playing, pos, dur, shuf, rep) {
    if (playing && !isPlaying) onPlayStart?.();
    isPlaying = !!playing;
    positionMs = pos || 0;
    durationMs = dur || 0;
    lastStateTs = Date.now();
    if (typeof shuf === 'boolean') isShuffled = shuf;
    if (rep !== undefined) {
      repeatMode = typeof rep === 'number' ? (['off', 'context', 'track'][rep] || 'off') : rep;
    }

    if (track) {
      const changed = currentTrack?.id !== track.id;
      currentTrack = track;
      const img = track.album?.images?.[1]?.url || track.album?.images?.[0]?.url || '';
      const artists = (track.artists || []).map(a => a.name).join(', ');
      if (artEl) artEl.src = img;
      if (titleEl) titleEl.textContent = track.name || 'Not playing';
      if (artistEl) artistEl.textContent = artists || 'Choose a playlist or search';
      if (miniArt) miniArt.src = img;
      if (miniTitle) miniTitle.textContent = track.name || 'Spotify';
      if (changed && (track.uri || track.id)) checkLiked(track.uri || `spotify:track:${track.id}`);
    }

    updatePlaybackChrome();
  }

  function updatePlaybackChrome() {
    const icon = isPlaying ? '❚❚' : '▶';
    if (playBtn) playBtn.textContent = icon;
    if (miniPlayBtn) miniPlayBtn.textContent = icon;
    if (shuffleBtn) shuffleBtn.classList.toggle('active', isShuffled);
    if (repeatBtn) {
      repeatBtn.classList.toggle('active', repeatMode !== 'off');
      repeatBtn.title = `Repeat: ${repeatMode}`;
    }
    openBtn?.classList.toggle('sp-playing-dot', isPlaying);

    // Show floating mini-player pill only when book is open, a track is loaded, and drawer is closed
    const drawerHidden = drawer?.classList.contains('hidden');
    const bookOpen = document.body.classList.contains('state-open');
    if (miniPill) {
      miniPill.classList.toggle('hidden', !bookOpen || !tokens || !currentTrack || !drawerHidden);
    }
    renderProgress();
  }

  function renderProgress() {
    const cur = isPlaying ? Math.min(durationMs, positionMs + (Date.now() - lastStateTs)) : positionMs;
    const pct = durationMs > 0 ? Math.min(100, (cur / durationMs) * 100) : 0;
    if (seekEl) seekEl.value = String(pct);
    if (seekFillEl) seekFillEl.style.width = pct + '%';
    if (posEl) posEl.textContent = fmtTime(cur);
    if (durEl) durEl.textContent = fmtTime(durationMs);
  }

  async function pollRemotePlayback() {
    if (!tokens) return;
    try {
      const data = await spFetch('/me/player');
      if (!data || !data.item) return;
      activeDeviceId = data.device?.id || activeDeviceId;
      applyPlayerState(data.item, data.is_playing, data.progress_ms, data.item.duration_ms, data.shuffle_state, data.repeat_state);
    } catch (_) {}
  }

  async function checkLiked(trackUri) {
    try {
      const uri = trackUri.startsWith('spotify:') ? trackUri : `spotify:track:${trackUri}`;
      const arr = await spFetch(`/me/library/contains?uris=${encodeURIComponent(uri)}`);
      isLiked = !!arr?.[0];
      likeBtn?.classList.toggle('active', isLiked);
    } catch (_) {}
  }

  /* ---------- Playback Actions ---------- */
  async function ensureActiveDevice() {
    if (sdkDeviceId) return sdkDeviceId;
    if (activeDeviceId) return activeDeviceId;
    try {
      const d = await spFetch('/me/player/devices');
      const dev = d?.devices?.find(x => x.is_active) || d?.devices?.[0];
      if (dev) { activeDeviceId = dev.id; return dev.id; }
    } catch (_) {}
    return null;
  }

  async function playUri({ context_uri, uris, offset }) {
    unlockSafariAudio();
    onPlayStart?.();
    const devId = await ensureActiveDevice();
    if (!devId) {
      toast?.('Open Spotify once on this device or tap Devices');
      return;
    }
    const payload = {};
    if (context_uri) payload.context_uri = context_uri;
    if (uris) payload.uris = uris;
    if (offset) payload.offset = offset;
    try {
      await spFetch(`/me/player/play?device_id=${encodeURIComponent(devId)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      setTimeout(pollRemotePlayback, 550);
    } catch (err) {
      toast?.(err.message);
    }
  }

  async function togglePlayPause() {
    unlockSafariAudio();
    if (sdkPlayer && activeDeviceId === sdkDeviceId) {
      if (!isPlaying) onPlayStart?.();
      await sdkPlayer.togglePlay();
      return;
    }
    const devId = await ensureActiveDevice();
    try {
      if (isPlaying) {
        await spFetch(`/me/player/pause${devId ? `?device_id=${encodeURIComponent(devId)}` : ''}`, { method: 'PUT' });
        isPlaying = false;
      } else {
        onPlayStart?.();
        await spFetch(`/me/player/play${devId ? `?device_id=${encodeURIComponent(devId)}` : ''}`, { method: 'PUT' });
        isPlaying = true;
      }
      updatePlaybackChrome();
      setTimeout(pollRemotePlayback, 500);
    } catch (err) {
      toast?.(err.message);
    }
  }

  async function pausePlayback() {
    if (!tokens || !isPlaying) return;
    try {
      if (sdkPlayer && activeDeviceId === sdkDeviceId) await sdkPlayer.pause();
      else await spFetch('/me/player/pause', { method: 'PUT' });
      isPlaying = false;
      updatePlaybackChrome();
    } catch (_) {}
  }

  async function skipTrack(dir) {
    unlockSafariAudio();
    try {
      if (sdkPlayer && activeDeviceId === sdkDeviceId) {
        if (dir > 0) await sdkPlayer.nextTrack();
        else await sdkPlayer.previousTrack();
      } else {
        await spFetch(`/me/player/${dir > 0 ? 'next' : 'previous'}`, { method: 'POST' });
      }
      setTimeout(pollRemotePlayback, 500);
    } catch (err) { toast?.(err.message); }
  }

  /* ---------- Library Views (Playlists, Liked Songs, Search) ---------- */
  async function loadLibraryTab(tab) {
    activeLibTab = tab;
    activePlaylist = null;
    libTabs.forEach(t => t.classList.toggle('active', t.dataset.splib === tab));
    searchWrap?.classList.toggle('hidden', tab !== 'search');

    if (!tokens) return;
    if (tab === 'search') {
      if (!searchInput.value.trim()) {
        listWrap.innerHTML = `<p class="sp-empty-msg">Type a song, artist, or playlist name above.</p>`;
      } else {
        runSearch(searchInput.value.trim());
      }
      return;
    }

    listWrap.innerHTML = `<p class="sp-empty-msg">Loading…</p>`;
    try {
      if (tab === 'playlists') {
        const data = await spFetch('/me/playlists?limit=30');
        renderPlaylistCards(data?.items || []);
      } else if (tab === 'liked') {
        const data = await spFetch('/me/tracks?limit=30');
        const tracks = (data?.items || []).map(x => x.track).filter(Boolean);
        renderTrackRows(tracks);
      }
    } catch (err) {
      listWrap.innerHTML = `<p class="sp-empty-msg">${err.message}</p>`;
    }
  }

  function renderPlaylistCards(playlists) {
    if (!playlists.length) {
      listWrap.innerHTML = `<p class="sp-empty-msg">No playlists found.</p>`;
      return;
    }
    listWrap.innerHTML = '';
    playlists.forEach(pl => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'sp-row';
      const img = pl.images?.[0]?.url || '';
      const count = pl.items?.total ?? pl.tracks?.total;
      row.innerHTML = `
        <img class="sp-thumb" src="${img}" alt="">
        <div class="sp-row-meta">
          <b>${escapeHtml(pl.name)}</b>
          <small>${typeof count === 'number' ? `${count} tracks` : 'Playlist'}</small>
        </div>
        <span class="sp-row-go">›</span>
      `;
      row.addEventListener('click', () => openPlaylistTracks(pl));
      listWrap.appendChild(row);
    });
  }

  async function openPlaylistTracks(pl) {
    activePlaylist = pl;
    listWrap.innerHTML = `<p class="sp-empty-msg">Loading ${escapeHtml(pl.name)}…</p>`;
    try {
      // Feb 2026 Spotify Web API uses /playlists/{id}/items (replaces deprecated /tracks)
      const data = await spFetch(`/playlists/${encodeURIComponent(pl.id)}/items?limit=40`);
      const tracks = (data?.items || []).map(x => x.item || x.track).filter(t => t && t.uri);
      listWrap.innerHTML = '';

      const head = document.createElement('div');
      head.className = 'sp-pl-head';
      head.innerHTML = `
        <button type="button" class="sp-back-btn">← Playlists</button>
        <button type="button" class="sp-playall-btn">▶ Play All</button>
      `;
      head.querySelector('.sp-back-btn').onclick = () => loadLibraryTab('playlists');
      head.querySelector('.sp-playall-btn').onclick = () => playUri({ context_uri: pl.uri });
      listWrap.appendChild(head);

      renderTrackRows(tracks, pl.uri, true);
    } catch (err) {
      listWrap.innerHTML = `<div class="sp-pl-head"><button type="button" class="sp-back-btn">← Playlists</button><button type="button" class="sp-playall-btn">▶ Play Playlist</button></div><p class="sp-empty-msg">${escapeHtml(err.message)}</p>`;
      listWrap.querySelector('.sp-back-btn').onclick = () => loadLibraryTab('playlists');
      listWrap.querySelector('.sp-playall-btn').onclick = () => playUri({ context_uri: pl.uri });
    }
  }

  function renderTrackRows(tracks, contextUri = null, append = false) {
    if (!append) listWrap.innerHTML = '';
    if (!tracks.length) {
      listWrap.insertAdjacentHTML('beforeend', `<p class="sp-empty-msg">No tracks found.</p>`);
      return;
    }
    tracks.forEach((tr) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'sp-row';
      const img = tr.album?.images?.[2]?.url || tr.album?.images?.[0]?.url || '';
      const artists = (tr.artists || []).map(a => a.name).join(', ');
      row.innerHTML = `
        <img class="sp-thumb" src="${img}" alt="">
        <div class="sp-row-meta">
          <b>${escapeHtml(tr.name)}</b>
          <small>${escapeHtml(artists)}</small>
        </div>
        <span class="sp-row-dur">${fmtTime(tr.duration_ms)}</span>
      `;
      row.addEventListener('click', () => {
        if (contextUri) playUri({ context_uri: contextUri, offset: { uri: tr.uri } });
        else playUri({ uris: [tr.uri] });
      });
      listWrap.appendChild(row);
    });
  }

  let searchDebounce = null;
  async function runSearch(q) {
    if (!q) return;
    listWrap.innerHTML = `<p class="sp-empty-msg">Searching…</p>`;
    try {
      // Feb 2026 Spotify Development Mode caps /search limit at 10
      const data = await spFetch(`/search?q=${encodeURIComponent(q)}&type=track&limit=10`);
      renderTrackRows(data?.tracks?.items || []);
    } catch (err) {
      listWrap.innerHTML = `<p class="sp-empty-msg">${err.message}</p>`;
    }
  }
  searchInput?.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    const q = searchInput.value.trim();
    if (!q) {
      listWrap.innerHTML = `<p class="sp-empty-msg">Type a song, artist, or playlist name above.</p>`;
      return;
    }
    searchDebounce = setTimeout(() => runSearch(q), 320);
  });

  /* ---------- Devices Picker ---------- */
  devicesBtn?.addEventListener('click', async () => {
    devicesPop.classList.toggle('hidden');
    if (devicesPop.classList.contains('hidden')) return;
    devicesPop.innerHTML = `<p class="sp-dev-note">Checking devices…</p>`;
    try {
      const data = await spFetch('/me/player/devices');
      const devs = data?.devices || [];
      if (!devs.length) {
        devicesPop.innerHTML = `<p class="sp-dev-note">No active devices yet. Tap Play to start "${DEVICE_NAME}".</p>`;
        return;
      }
      devicesPop.innerHTML = '';
      devs.forEach(dev => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sp-dev-item' + (dev.id === activeDeviceId || dev.is_active ? ' active' : '');
        b.textContent = `${dev.name} (${dev.type})`;
        b.addEventListener('click', async () => {
          unlockSafariAudio();
          activeDeviceId = dev.id;
          devicesPop.classList.add('hidden');
          try {
            await spFetch('/me/player', { method: 'PUT', body: JSON.stringify({ device_ids: [dev.id], play: isPlaying }) });
            toast?.(`Switched to ${dev.name}`);
          } catch (err) { toast?.(err.message); }
        });
        devicesPop.appendChild(b);
      });
    } catch (err) {
      devicesPop.innerHTML = `<p class="sp-dev-note">${err.message}</p>`;
    }
  });

  /* ---------- Control Wiring ---------- */
  playBtn?.addEventListener('click', togglePlayPause);
  miniPlayBtn?.addEventListener('click', togglePlayPause);
  prevBtn?.addEventListener('click', () => skipTrack(-1));
  nextBtn?.addEventListener('click', () => skipTrack(1));
  miniNextBtn?.addEventListener('click', () => skipTrack(1));

  shuffleBtn?.addEventListener('click', async () => {
    try {
      isShuffled = !isShuffled;
      await spFetch(`/me/player/shuffle?state=${isShuffled}`, { method: 'PUT' });
      updatePlaybackChrome();
    } catch (err) { toast?.(err.message); }
  });

  repeatBtn?.addEventListener('click', async () => {
    const order = ['off', 'context', 'track'];
    repeatMode = order[(order.indexOf(repeatMode) + 1) % order.length];
    try {
      await spFetch(`/me/player/repeat?state=${repeatMode}`, { method: 'PUT' });
      updatePlaybackChrome();
    } catch (err) { toast?.(err.message); }
  });

  likeBtn?.addEventListener('click', async () => {
    const uri = currentTrack?.uri || (currentTrack?.id ? `spotify:track:${currentTrack.id}` : null);
    if (!uri) return;
    try {
      const next = !isLiked;
      await spFetch(`/me/library?uris=${encodeURIComponent(uri)}`, { method: next ? 'PUT' : 'DELETE' });
      isLiked = next;
      likeBtn.classList.toggle('active', isLiked);
      toast?.(isLiked ? 'Added to Liked Songs' : 'Removed from Liked Songs');
    } catch (err) { toast?.(err.message); }
  });

  seekEl?.addEventListener('input', () => {
    const pct = Number(seekEl.value);
    if (seekFillEl) seekFillEl.style.width = pct + '%';
    if (durationMs && posEl) posEl.textContent = fmtTime((pct / 100) * durationMs);
  });
  seekEl?.addEventListener('change', async () => {
    if (!durationMs) return;
    const ms = Math.floor((Number(seekEl.value) / 100) * durationMs);
    positionMs = ms;
    lastStateTs = Date.now();
    renderProgress();
    try {
      if (sdkPlayer && activeDeviceId === sdkDeviceId) await sdkPlayer.seek(ms);
      else await spFetch(`/me/player/seek?position_ms=${ms}`, { method: 'PUT' });
    } catch (_) {}
  });

  volEl?.addEventListener('input', () => {
    const v = Number(volEl.value);
    if (sdkPlayer) sdkPlayer.setVolume(v / 100).catch(() => {});
  });
  volEl?.addEventListener('change', () => {
    const v = Number(volEl.value);
    if (!sdkPlayer || activeDeviceId !== sdkDeviceId) {
      spFetch(`/me/player/volume?volume_percent=${v}`, { method: 'PUT' }).catch(() => {});
    }
  });

  libTabs.forEach(t => t.addEventListener('click', () => loadLibraryTab(t.dataset.splib)));

  logoutBtn?.addEventListener('click', async () => {
    await pausePlayback();
    if (sdkPlayer) { try { sdkPlayer.disconnect(); } catch (_) {} sdkPlayer = null; }
    sdkDeviceId = null;
    activeDeviceId = null;
    currentTrack = null;
    isPlaying = false;
    clearTokens();
    tokens = null;
    renderAuthState();
    toast?.('Disconnected Spotify');
  });

  /* ---------- Drawer Open / Close ---------- */
  function openDrawer() {
    onOpenDrawer?.();
    drawer.classList.remove('hidden');
    document.body.classList.add('spotify-open');
    updatePlaybackChrome();
    if (tokens && !listWrap.children.length) loadLibraryTab(activeLibTab);
    setTimeout(() => window.dispatchEvent(new Event('resize')), 260);
  }
  function closeDrawer() {
    drawer.classList.add('hidden');
    devicesPop?.classList.add('hidden');
    document.body.classList.remove('spotify-open');
    updatePlaybackChrome();
    setTimeout(() => window.dispatchEvent(new Event('resize')), 260);
  }

  openBtn?.addEventListener('click', () => {
    if (drawer.classList.contains('hidden')) openDrawer();
    else closeDrawer();
  });
  closeBtn?.addEventListener('click', closeDrawer);
  miniExpandBtn?.addEventListener('click', openDrawer);

  /* ---------- Auth State Init ---------- */
  async function onSignedIn() {
    devicesPop?.classList.add('hidden');
    renderAuthState();
    loadSDK();
    try {
      const me = await spFetch('/me');
      if (userNameEl) userNameEl.textContent = me?.display_name || 'Spotify';
      if (userAvatarEl) {
        const av = me?.images?.[0]?.url || '';
        userAvatarEl.src = av;
        userAvatarEl.classList.toggle('hidden', !av);
      }
    } catch (_) {}
    loadLibraryTab('playlists');
    pollRemotePlayback();
  }

  function renderAuthState() {
    const signedIn = !!tokens?.access_token;
    loggedOutPane?.classList.toggle('hidden', signedIn);
    loggedInPane?.classList.toggle('hidden', !signedIn);
    updatePlaybackChrome();
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Timers for smooth seek bar & occasional sync
  progressTimer = setInterval(() => { if (isPlaying) renderProgress(); }, 500);
  pollTimer = setInterval(() => { if (tokens && document.visibilityState === 'visible') pollRemotePlayback(); }, 9000);

  renderAuthState();
  if (tokens) onSignedIn();

  return {
    openDrawer,
    closeDrawer,
    pause: pausePlayback
  };
}
