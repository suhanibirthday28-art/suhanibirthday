import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { initSync, loadPage, savePage, saveCloudSettings, loadCloudSettings, pullCloudPages, flushSync, exportBackupJSON } from './db.js';
import { getSpreadSpec, renderPageHTML } from './pages.js';
import { INK_COLORS, inkState, attachInkCanvas, undoPage, redoPage } from './ink.js';
import { STICKER_CATEGORIES, FRAME_CATEGORIES, STICKERS, PHOTO_STYLES } from './catalog.js';
import {
  compressPhotoFile, renderSpreadMedia, getSpreadItems,
  persistSpreadItems, applyStyleToSelected, setOnMediaSelect, clearMediaSelection, markJustDropped
} from './media.js';
import { attachPageFlip, animateTurn } from './flip.js';
import { setAudioMuted } from './audio.js';
import { initMusicBox } from './musicbox.js';
import { initSpotify } from './spotify.js';

const SUPABASE_URL = 'https://mhliacvhgknswgeriayt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_sqeBDb8aXyztFD9N2FWMow_3a-ntRry';
const EMAIL_DOMAIN = 'suhanibook.app';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: true } });
initSync(sb);

const $ = (id) => document.getElementById(id);
const body = document.body;

/* ---------- Book Navigation State ---------- */
const state = {
  view: 'daily',
  yearlyHalf: 0,
  monthIdx: 0,
  weekIdx: 0,
  dailySpreadIdx: 0,
  ribbons: { navy: null, cream: null }
};

let currentSpread = null;
let leftRec = null;
let rightRec = null;
let leftInkCtrl = null;
let rightInkCtrl = null;
let musicBoxCtrl = null;
let spotifyCtrl = null;
let defaultPhotoStyle = 'polaroid-pink';
let activeStickerCat = 'All';
let activeFrameCat = 'All';
let stickerQuery = '';
let recentStickerIds = JSON.parse(localStorage.getItem('recentStickers') || '[]');

/* ---------- Helpers ---------- */
async function sha256hex(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function emailFor(username) {
  return (await sha256hex(username.trim().toLowerCase())).slice(0, 32) + '@' + EMAIL_DOMAIN;
}
function setState(s) {
  const keepPanel = body.classList.contains('panel-open');
  const keepSp = body.classList.contains('spotify-open');
  body.className = 'state-' + s
    + (keepPanel && s === 'open' ? ' panel-open' : '')
    + (keepSp && s === 'open' ? ' spotify-open' : '');
}
function toast(t) {
  const el = $('toast');
  el.textContent = t;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2500);
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
function mediaCtx() {
  return { layerEl: $('spreadMedia'), leftId: currentSpread.leftId, leftRec, rightId: currentSpread.rightId, rightRec };
}

/* ---------- Brute-force cooldown ---------- */
let fails = Number(sessionStorage.getItem('f') || 0);
let lockedUntil = Number(sessionStorage.getItem('l') || 0);
function cooldownLeft() { return Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000)); }

/* ---------- Boot ---------- */
(async function boot() {
  setState('locked');
  initUIControls();
  initJumpPopover();
  initSidePanel();
  musicBoxCtrl = initMusicBox(
    (muted) => setAudioMuted(muted),
    () => spotifyCtrl?.pause()
  );
  spotifyCtrl = initSpotify({
    onPlayStart: () => musicBoxCtrl?.pause(),
    onOpenDrawer: () => closePanel(),
    toast
  });
  attachPageFlip($('book'), () => stepSpread(-1), () => stepSpread(1));

  leftInkCtrl = attachInkCanvas($('leftInk'), () => currentSpread?.leftId, () => leftRec);
  rightInkCtrl = attachInkCanvas($('rightInk'), () => currentSpread?.rightId, () => rightRec);

  setOnMediaSelect((item) => {
    if (item && item.kind === 'photo') {
      defaultPhotoStyle = item.style || defaultPhotoStyle;
      highlightFrameCard(defaultPhotoStyle);
    }
  });

  // Clicking empty ink area deselects any active photo/sticker
  [$('leftInk'), $('rightInk')].forEach(c => {
    c.addEventListener('pointerdown', () => {
      if (currentSpread) clearMediaSelection($('spreadMedia'), currentSpread.leftId, leftRec, currentSpread.rightId, rightRec);
    });
  });

  // Always start locked & require Name + Secret word every time the link is opened
  await sb.auth.signOut().catch(() => {});
  $('welcomeBack').classList.add('hidden');
  $('loginForm').classList.remove('hidden');
  setState('locked');
})();

/* ---------- Login ---------- */
$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $('msg'); msg.textContent = '';
  const wait = cooldownLeft();
  if (wait) { msg.textContent = `Please wait ${wait}s before trying again.`; return; }
  const u = $('u').value, p = $('p').value;
  if (!u.trim() || !p) { msg.textContent = 'Please fill both fields.'; return; }
  const btn = $('go'); btn.disabled = true; btn.textContent = 'Opening…';
  try {
    const { error } = await sb.auth.signInWithPassword({ email: await emailFor(u), password: p });
    if (error) throw error;
    $('u').value = ''; $('p').value = '';
    fails = 0; sessionStorage.removeItem('f');
    await unlock();
  } catch (err) {
    fails++; sessionStorage.setItem('f', fails);
    if (fails >= 5) { lockedUntil = Date.now() + Math.min(300, 30 * (fails - 4)) * 1000; sessionStorage.setItem('l', lockedUntil); }
    const t = $('tag'); t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake');
    msg.textContent = (err && /network|fetch/i.test(err.message || '')) ? 'No internet connection.' : 'Name or secret word is incorrect.';
    btn.disabled = false; btn.textContent = 'Open Book';
  }
});
$('resumeBtn').addEventListener('click', unlock);
$('lockBtn').addEventListener('click', async () => {
  await sb.auth.signOut();
  $('welcomeBack').classList.add('hidden');
  $('loginForm').classList.remove('hidden');
  setState('locked');
});

/* ---------- Unlock & Resume ---------- */
async function unlock() {
  setState('opening');
  confetti();
  await pullCloudPages();
  const cloud = await loadCloudSettings();
  const localPos = JSON.parse(localStorage.getItem('lastPos') || 'null');
  let pos = localPos;
  if (cloud?.last_page_id) {
    try { pos = JSON.parse(cloud.last_page_id); } catch (_) {}
  }

  if (pos) {
    Object.assign(state, pos);
  } else {
    const now = new Date();
    const start2027 = new Date(2027, 0, 1);
    const diff = Math.floor((now - start2027) / 86400000);
    state.view = 'daily';
    state.dailySpreadIdx = diff >= 0 && diff < 365 ? Math.floor(diff / 2) : 0;
  }
  if (cloud?.bookmarks) state.ribbons = cloud.bookmarks;

  await renderSpread();
  await sleep(1150);
  setState('open');
  $('bar').classList.remove('hidden');
  $('dock').classList.remove('hidden');
  leftInkCtrl.resize();
  rightInkCtrl.resize();

  const d = new Date();
  const isBday = d.getMonth() === 11 && d.getDate() === 28;
  toast(isBday ? 'Happy Birthday, Suhani' : 'Welcome back');
}

$('closeBtn').addEventListener('click', async () => {
  await sb.auth.signOut();
  musicBoxCtrl?.pause();
  spotifyCtrl?.pause();
  spotifyCtrl?.closeDrawer();
  body.classList.remove('panel-open', 'spotify-open');
  $('sidePanel').classList.add('hidden');
  $('spMiniPill')?.classList.add('hidden');
  $('bar').classList.add('hidden');
  $('dock').classList.add('hidden');
  $('jumpPop').classList.add('hidden');
  $('welcomeBack').classList.add('hidden');
  $('loginForm').classList.remove('hidden');
  $('u').value = '';
  $('p').value = '';
  $('msg').textContent = '';
  setState('locked');
});

/* ---------- Spread Rendering ---------- */
async function renderSpread(dir = null) {
  currentSpread = getSpreadSpec(state);
  $('barDate').textContent = currentSpread.label;
  document.querySelectorAll('.vtab').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));

  // Shift apparent left/right Tomoe River paper stack thickness based on date position (Jan -> Dec)
  const prog = currentSpread.progress ?? 0.5;
  const bookEl = $('book');
  bookEl.style.setProperty('--stack-l', (0.7 + prog * 1.9).toFixed(2));
  bookEl.style.setProperty('--stack-r', (0.7 + (1 - prog) * 1.9).toFixed(2));

  leftRec = await loadPage(currentSpread.leftId);
  rightRec = await loadPage(currentSpread.rightId);

  $('leftContent').innerHTML = renderPageHTML(currentSpread.leftSpec, leftRec);
  $('rightContent').innerHTML = renderPageHTML(currentSpread.rightSpec, rightRec);

  wireCheckboxes($('leftContent'), currentSpread.leftId, leftRec);
  wireCheckboxes($('rightContent'), currentSpread.rightId, rightRec);

  renderSpreadMedia($('spreadMedia'), currentSpread.leftId, leftRec, currentSpread.rightId, rightRec);

  leftInkCtrl.redraw();
  rightInkCtrl.redraw();

  if (dir) animateTurn($('pageLeft'), $('pageRight'), dir);

  const pos = { view: state.view, yearlyHalf: state.yearlyHalf, monthIdx: state.monthIdx, weekIdx: state.weekIdx, dailySpreadIdx: state.dailySpreadIdx };
  localStorage.setItem('lastPos', JSON.stringify(pos));
  saveCloudSettings({ last_page_id: JSON.stringify(pos), last_view: state.view, bookmarks: state.ribbons });
}

function wireCheckboxes(container, pageId, rec) {
  container.querySelectorAll('.day-chk').forEach(btn => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.chk);
      rec.checks[idx] = !rec.checks[idx];
      btn.classList.toggle('checked', rec.checks[idx]);
      btn.textContent = rec.checks[idx] ? '✓' : '';
      await savePage(pageId, rec);
    });
  });
}

function stepSpread(delta) {
  if (state.view === 'yearly') state.yearlyHalf = (state.yearlyHalf + 1) % 2;
  else if (state.view === 'monthly') state.monthIdx = Math.max(0, Math.min(11, state.monthIdx + delta));
  else if (state.view === 'weekly') state.weekIdx = Math.max(0, Math.min(51, state.weekIdx + delta));
  else state.dailySpreadIdx = Math.max(0, Math.min(182, state.dailySpreadIdx + delta));
  renderSpread(delta > 0 ? 'next' : 'prev');
}

function jumpToDate(isoStr) {
  const parts = isoStr.split('-').map(Number);
  if (parts.length !== 3) return;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const start = new Date(2027, 0, 1);
  const diff = Math.floor((target - start) / 86400000);
  state.view = 'daily';
  state.dailySpreadIdx = Math.max(0, Math.min(182, Math.floor(diff / 2)));
  renderSpread('next');
}

/* ---------- Jump to Page Popover ---------- */
function initJumpPopover() {
  const pop = $('jumpPop');
  $('jumpBtn').addEventListener('click', () => pop.classList.toggle('hidden'));
  $('jumpClose').addEventListener('click', () => pop.classList.add('hidden'));

  $('jumpDateInput').addEventListener('change', (e) => {
    if (e.target.value) { jumpToDate(e.target.value); pop.classList.add('hidden'); }
  });
  $('jumpStartBtn').addEventListener('click', () => { jumpToDate('2027-01-01'); pop.classList.add('hidden'); });
  $('jumpBdayBtn').addEventListener('click', () => { jumpToDate('2027-12-28'); pop.classList.add('hidden'); });
  $('jumpYearBtn').addEventListener('click', () => { state.view = 'yearly'; state.yearlyHalf = 0; renderSpread('next'); pop.classList.add('hidden'); });

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const wrap = $('jumpMonths');
  monthNames.forEach((m, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = m;
    b.addEventListener('click', () => {
      state.view = 'monthly';
      state.monthIdx = idx;
      renderSpread('next');
      pop.classList.add('hidden');
    });
    wrap.appendChild(b);
  });
}

/* ---------- Right-Hand Studio Panel (54 Stickers & 22 Photo Frames) ---------- */
function openPanelTab(tab) {
  spotifyCtrl?.closeDrawer();
  const panel = $('sidePanel');
  panel.classList.remove('hidden');
  body.classList.add('panel-open');
  document.querySelectorAll('.sp-tab').forEach(t => t.classList.toggle('active', t.dataset.sptab === tab));
  $('spStickersPane').classList.toggle('hidden', tab !== 'stickers');
  $('spFramesPane').classList.toggle('hidden', tab !== 'frames');
  setTimeout(() => { leftInkCtrl?.resize(); rightInkCtrl?.resize(); }, 250);
}

function closePanel() {
  $('sidePanel').classList.add('hidden');
  body.classList.remove('panel-open');
  setTimeout(() => { leftInkCtrl?.resize(); rightInkCtrl?.resize(); }, 250);
}

function highlightFrameCard(styleId) {
  document.querySelectorAll('.sp-frame-card').forEach(c => {
    c.classList.toggle('active', c.dataset.style === styleId);
  });
}

function recordRecentSticker(id) {
  recentStickerIds = [id, ...recentStickerIds.filter(x => x !== id)].slice(0, 8);
  try { localStorage.setItem('recentStickers', JSON.stringify(recentStickerIds)); } catch (_) {}
  renderRecentStickers();
}

function renderRecentStickers() {
  const wrap = $('recentStickersWrap');
  const row = $('recentStickersRow');
  if (!wrap || !row) return;
  if (!recentStickerIds.length) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  row.innerHTML = '';
  recentStickerIds.forEach(id => {
    const st = STICKERS.find(s => s.id === id);
    if (!st) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sp-sticker-btn sp-recent-btn';
    b.title = st.label;
    b.draggable = true;
    b.innerHTML = st.svg;
    b.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/sticker-id', st.id);
      e.dataTransfer.effectAllowed = 'copy';
    });
    b.addEventListener('click', () => addStickerAt(st.id, 0.35 + Math.random() * 0.3, 0.32 + Math.random() * 0.36));
    row.appendChild(b);
  });
}

function renderStickerGrid() {
  const grid = $('stickerGrid');
  grid.innerHTML = '';
  const q = stickerQuery.trim().toLowerCase();
  const list = STICKERS.filter(s => {
    const catOk = activeStickerCat === 'All' || s.cat === activeStickerCat;
    const qOk = !q || s.label.toLowerCase().includes(q) || s.cat.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
    return catOk && qOk;
  });

  list.forEach(st => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sp-sticker-btn';
    b.title = `${st.label} (${st.finish || 'matte'})`;
    b.draggable = true;
    b.innerHTML = st.svg;

    b.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/sticker-id', st.id);
      e.dataTransfer.effectAllowed = 'copy';
    });
    b.addEventListener('click', () => {
      addStickerAt(st.id, 0.35 + Math.random() * 0.3, 0.32 + Math.random() * 0.36);
    });
    grid.appendChild(b);
  });
}

async function addStickerAt(stickerId, sx, y) {
  if (!currentSpread) return;
  const items = getSpreadItems(leftRec, rightRec);
  const newId = crypto.randomUUID();
  items.push({
    id: newId,
    kind: 'sticker',
    stickerId,
    _sx: Math.max(0.06, Math.min(0.94, sx)),
    y: Math.max(0.08, Math.min(0.92, y)),
    w: 0.16,
    rot: (Math.random() - 0.5) * 14
  });
  markJustDropped(newId);
  recordRecentSticker(stickerId);
  await persistSpreadItems(items, currentSpread.leftId, leftRec, currentSpread.rightId, rightRec);
  renderSpreadMedia($('spreadMedia'), currentSpread.leftId, leftRec, currentSpread.rightId, rightRec);
}

function initSidePanel() {
  $('panelToggleBtn').addEventListener('click', () => {
    if ($('sidePanel').classList.contains('hidden')) openPanelTab('stickers');
    else closePanel();
  });
  $('stickerBtn').addEventListener('click', () => openPanelTab('stickers'));
  $('framesBtn').addEventListener('click', () => openPanelTab('frames'));
  $('spClose').addEventListener('click', closePanel);

  document.querySelectorAll('.sp-tab').forEach(t => {
    t.addEventListener('click', () => openPanelTab(t.dataset.sptab));
  });

  // Sticker categories
  const catsWrap = $('stickerCats');
  STICKER_CATEGORIES.forEach(cat => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sp-cat' + (cat === 'All' ? ' active' : '');
    b.textContent = cat;
    b.addEventListener('click', () => {
      activeStickerCat = cat;
      catsWrap.querySelectorAll('.sp-cat').forEach(c => c.classList.toggle('active', c === b));
      renderStickerGrid();
    });
    catsWrap.appendChild(b);
  });
  // Sticker search & recent row
  const searchEl = $('stickerSearch');
  if (searchEl) {
    searchEl.addEventListener('input', () => {
      stickerQuery = searchEl.value;
      renderStickerGrid();
    });
  }
  renderRecentStickers();
  renderStickerGrid();

  // 100 Cute Photo Frame Cards with theme filters
  if ($('stickerCount')) $('stickerCount').textContent = STICKERS.length;
  if ($('frameCount')) $('frameCount').textContent = PHOTO_STYLES.length;

  function renderFrameGrid() {
    const fGrid = $('frameGrid');
    fGrid.innerHTML = '';
    const list = activeFrameCat === 'All'
      ? PHOTO_STYLES
      : PHOTO_STYLES.filter(st => st.theme === activeFrameCat);
    list.forEach(st => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'sp-frame-card' + (st.id === defaultPhotoStyle ? ' active' : '');
      card.dataset.style = st.id;
      const inline = st.css
        ? `background:${st.css.bg};border:${st.css.border};border-radius:${st.css.radius};padding:4px;`
        : '';
      card.innerHTML = `<div class="sp-frame-preview"><div class="mini-ph frame-${st.id}" style="${inline}"></div></div><span>${st.name}</span>`;
      card.addEventListener('click', () => {
        defaultPhotoStyle = st.id;
        highlightFrameCard(st.id);
        if (currentSpread) {
          const applied = applyStyleToSelected(st.id, mediaCtx());
          toast(applied ? `Applied ${st.name}` : `${st.name} set for next photo`);
        }
      });
      fGrid.appendChild(card);
    });
  }

  const fCatsWrap = $('frameCats');
  FRAME_CATEGORIES.forEach(cat => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sp-cat' + (cat === 'All' ? ' active' : '');
    b.textContent = cat;
    b.addEventListener('click', () => {
      activeFrameCat = cat;
      fCatsWrap.querySelectorAll('.sp-cat').forEach(c => c.classList.toggle('active', c === b));
      renderFrameGrid();
    });
    fCatsWrap.appendChild(b);
  });
  renderFrameGrid();

  // Allow dropping stickers anywhere onto the open book spread
  const book = $('book');
  book.addEventListener('dragover', (e) => {
    if (e.dataTransfer.types.includes('text/sticker-id')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  });
  book.addEventListener('drop', (e) => {
    const stId = e.dataTransfer.getData('text/sticker-id');
    if (!stId || !currentSpread) return;
    e.preventDefault();
    const rect = $('spreadMedia').getBoundingClientRect();
    const sx = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    addStickerAt(stId, sx, y);
  });
}

/* ---------- UI Controls ---------- */
function initUIControls() {
  $('prevBtn').addEventListener('click', () => stepSpread(-1));
  $('nextBtn').addEventListener('click', () => stepSpread(1));

  // Explicit Save button -> persists current spread + pushes ALL pages & settings to Supabase
  $('saveBtn').addEventListener('click', async () => {
    const btn = $('saveBtn');
    const label = btn.querySelector('span');
    btn.disabled = true;
    label.textContent = 'Saving…';
    try {
      if (currentSpread && leftRec && rightRec) {
        await savePage(currentSpread.leftId, leftRec);
        await savePage(currentSpread.rightId, rightRec);
      }
      const pos = { view: state.view, yearlyHalf: state.yearlyHalf, monthIdx: state.monthIdx, weekIdx: state.weekIdx, dailySpreadIdx: state.dailySpreadIdx };
      localStorage.setItem('lastPos', JSON.stringify(pos));
      const setRes = await saveCloudSettings({ last_page_id: JSON.stringify(pos), last_view: state.view, bookmarks: state.ribbons });
      const res = await flushSync(true);
      if (res.ok && setRes.ok) {
        toast(`Saved ${res.count} page${res.count === 1 ? '' : 's'} to cloud`);
      } else {
        const err = res.error || setRes.error || 'Unknown error';
        toast(`Save error: ${err}`);
      }
    } catch (e) {
      toast(`Save failed: ${e?.message || e}`);
    } finally {
      btn.disabled = false;
      label.textContent = 'Save';
    }
  });

  document.querySelectorAll('.vtab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      renderSpread('next');
    });
  });

  document.querySelectorAll('.tbtn[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      inkState.tool = btn.dataset.tool;
      document.querySelectorAll('.tbtn[data-tool]').forEach(b => b.classList.toggle('active', b === btn));
      const hand = inkState.tool === 'hand';
      $('pageLeft').classList.toggle('hand-mode', hand);
      $('pageRight').classList.toggle('hand-mode', hand);
    });
  });

  // Pen thickness buttons
  document.querySelectorAll('.sz-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      inkState.size = Number(btn.dataset.size);
      document.querySelectorAll('.sz-btn').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  const swWrap = $('colorSwatches');
  INK_COLORS.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch' + (i === 0 ? ' active' : '');
    b.style.background = c.hex;
    b.title = c.name;
    b.addEventListener('click', () => {
      inkState.color = c.hex;
      swWrap.querySelectorAll('.swatch').forEach(s => s.classList.toggle('active', s === b));
    });
    swWrap.appendChild(b);
  });

  $('undoBtn').addEventListener('click', () => {
    if (!currentSpread) return;
    undoPage(currentSpread.rightId, () => rightRec, () => rightInkCtrl.redraw());
    undoPage(currentSpread.leftId, () => leftRec, () => leftInkCtrl.redraw());
  });
  $('redoBtn').addEventListener('click', () => {
    if (!currentSpread) return;
    redoPage(currentSpread.rightId, () => rightRec, () => rightInkCtrl.redraw());
    redoPage(currentSpread.leftId, () => leftRec, () => leftInkCtrl.redraw());
  });

  $('addPhotoBtn').addEventListener('click', () => $('photoInput').click());
  $('photoInput').addEventListener('change', async (e) => {
    if (!e.target.files?.length || !currentSpread) return;
    const items = getSpreadItems(leftRec, rightRec);
    for (const file of e.target.files) {
      const src = await compressPhotoFile(file);
      items.push({
        id: crypto.randomUUID(),
        kind: 'photo',
        style: defaultPhotoStyle,
        src,
        _sx: 0.72,
        y: 0.45,
        w: 0.46,
        rot: (Math.random() - 0.5) * 6,
        caption: 'memories'
      });
    }
    e.target.value = '';
    await persistSpreadItems(items, currentSpread.leftId, leftRec, currentSpread.rightId, rightRec);
    renderSpreadMedia($('spreadMedia'), currentSpread.leftId, leftRec, currentSpread.rightId, rightRec);
    openPanelTab('frames');
    toast('Photo added — tap to move or restyle');
  });

  document.querySelector('.ribbon-navy').addEventListener('click', () => toggleRibbon('navy'));
  document.querySelector('.ribbon-cream').addEventListener('click', () => toggleRibbon('cream'));
}

function toggleRibbon(name) {
  const saved = state.ribbons[name];
  if (!saved) {
    state.ribbons[name] = { view: state.view, yearlyHalf: state.yearlyHalf, monthIdx: state.monthIdx, weekIdx: state.weekIdx, dailySpreadIdx: state.dailySpreadIdx };
    toast(`Saved ${name} ribbon here`);
  } else {
    Object.assign(state, saved);
    renderSpread('next');
    toast(`Jumped to ${name} ribbon`);
  }
  saveCloudSettings({ bookmarks: state.ribbons });
}

/* ---------- Settings & Backup ---------- */
$('gearBtn').addEventListener('click', () => $('settings').classList.remove('hidden'));
function closeSettings() {
  $('settings').classList.add('hidden');
  ['cu', 'cp', 'nu', 'np', 'np2'].forEach(i => $(i).value = '');
  $('credMsg').textContent = '';
}
$('credCancel').addEventListener('click', closeSettings);

$('exportBtn').addEventListener('click', async () => {
  const json = await exportBackupJSON();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  a.download = `suhani-hobonichi-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  toast('Backup downloaded');
});

$('credForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const m = $('credMsg'); m.textContent = '';
  const cu = $('cu').value, cp = $('cp').value, nu = $('nu').value, np = $('np').value, np2 = $('np2').value;
  if (!cu.trim() || !cp) { m.textContent = 'Enter your current name and secret word.'; return; }
  if (!nu.trim() && !np) { m.textContent = 'Nothing to change.'; return; }
  if (np && np.length < 6) { m.textContent = 'New secret word needs at least 6 characters.'; return; }
  if (np && np !== np2) { m.textContent = 'The new secret words do not match.'; return; }
  const { error: e1 } = await sb.auth.signInWithPassword({ email: await emailFor(cu), password: cp });
  if (e1) { m.textContent = 'Current name or secret word is wrong.'; return; }
  const patch = {};
  if (np) patch.password = np;
  if (nu.trim()) patch.email = await emailFor(nu);
  const { error } = await sb.auth.updateUser(patch);
  if (error) { m.textContent = 'Could not save: ' + error.message; return; }
  closeSettings();
  toast('Saved');
});

/* ---------- Subtle Confetti ---------- */
function confetti() {
  const c = $('confetti'), ctx = c.getContext('2d');
  const dpr = Math.min(devicePixelRatio, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const cols = ['#c93d2b', '#f3b5c6', '#e8dec3', '#6a8e7a', '#d4af37', '#fff'];
  const ps = Array.from({ length: 120 }, () => ({
    x: innerWidth / 2, y: innerHeight * .55,
    vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4,
    r: Math.random() * 5 + 2.5, a: Math.random() * 6, va: (Math.random() - .5) * .35,
    c: cols[Math.random() * cols.length | 0]
  }));
  let t = 0;
  (function f() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach(p => {
      p.vy += .34; p.x += p.vx; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore();
    });
    if (++t < 105) requestAnimationFrame(f); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })();
}
