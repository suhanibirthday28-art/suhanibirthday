import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { initSync, loadPage, savePage, saveCloudSettings, loadCloudSettings, pullCloudPages, exportBackupJSON } from './db.js';
import { getSpreadSpec, renderPageHTML } from './pages.js';
import { INK_COLORS, inkState, attachInkCanvas, undoPage, redoPage } from './ink.js';
import { STICKERS, compressPhotoFile, renderMediaLayer } from './media.js';
import { attachPageFlip, animateTurn } from './flip.js';
import { setAudioMuted } from './audio.js';
import { initMusicBox } from './musicbox.js';

const SUPABASE_URL = 'https://mhliacvhgknswgeriayt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_sqeBDb8aXyztFD9N2FWMow_3a-ntRry';
const EMAIL_DOMAIN = 'suhanibook.app';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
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

/* ---------- Helpers ---------- */
async function sha256hex(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function emailFor(username) {
  return (await sha256hex(username.trim().toLowerCase())).slice(0, 32) + '@' + EMAIL_DOMAIN;
}
function setState(s) { body.className = 'state-' + s; }
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2600); }
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/* ---------- Brute-force cooldown ---------- */
let fails = Number(sessionStorage.getItem('f') || 0);
let lockedUntil = Number(sessionStorage.getItem('l') || 0);
function cooldownLeft() { return Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000)); }

/* ---------- Boot ---------- */
(async function boot() {
  setState('locked');
  initUIControls();
  initMusicBox((muted) => setAudioMuted(muted));
  attachPageFlip($('book'), () => stepSpread(-1), () => stepSpread(1));

  leftInkCtrl = attachInkCanvas($('leftInk'), () => currentSpread?.leftId, () => leftRec);
  rightInkCtrl = attachInkCanvas($('rightInk'), () => currentSpread?.rightId, () => rightRec);

  const { data } = await sb.auth.getSession();
  if (data.session) {
    $('loginForm').classList.add('hidden');
    $('welcomeBack').classList.remove('hidden');
    setState('welcome');
  }
})();

/* ---------- Login ---------- */
$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $('msg'); msg.textContent = '';
  const wait = cooldownLeft();
  if (wait) { msg.textContent = `Take a breath… try again in ${wait}s`; return; }
  const u = $('u').value, p = $('p').value;
  if (!u.trim() || !p) { msg.textContent = 'Please fill both fields 🐾'; return; }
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
    msg.textContent = (err && /network|fetch/i.test(err.message || '')) ? 'No internet connection 📶' : 'That’s not right, try again 💌';
    btn.disabled = false; btn.textContent = 'Open my book';
  }
});
$('resumeBtn').addEventListener('click', unlock);
$('lockBtn').addEventListener('click', async () => {
  await sb.auth.signOut();
  $('welcomeBack').classList.add('hidden'); $('loginForm').classList.remove('hidden'); setState('locked');
});

/* ---------- Unlock & Resume ---------- */
async function unlock() {
  setState('opening');
  confetti();
  await pullCloudPages();
  const cloud = await loadCloudSettings();
  const localPos = JSON.parse(localStorage.getItem('lastPos') || 'null');
  const pos = cloud?.last_page_id ? JSON.parse(cloud.last_page_id) : localPos;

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
  await sleep(1250);
  setState('open');
  $('bar').classList.remove('hidden');
  $('dock').classList.remove('hidden');
  leftInkCtrl.resize();
  rightInkCtrl.resize();

  const d = new Date();
  const isBday = d.getMonth() === 11 && d.getDate() === 28;
  toast(isBday ? 'Happy Birthday Suhani! 🎂💖' : 'Welcome back 🐾');
}

$('closeBtn').addEventListener('click', () => {
  setState('welcome');
  $('bar').classList.add('hidden');
  $('dock').classList.add('hidden');
  $('loginForm').classList.add('hidden');
  $('welcomeBack').classList.remove('hidden');
});

/* ---------- Spread Rendering ---------- */
async function renderSpread(dir = null) {
  currentSpread = getSpreadSpec(state);
  $('barDate').textContent = currentSpread.label;
  document.querySelectorAll('.vtab').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));

  leftRec = await loadPage(currentSpread.leftId);
  rightRec = await loadPage(currentSpread.rightId);

  $('leftContent').innerHTML = renderPageHTML(currentSpread.leftSpec, leftRec);
  $('rightContent').innerHTML = renderPageHTML(currentSpread.rightSpec, rightRec);

  wireCheckboxes($('leftContent'), currentSpread.leftId, leftRec);
  wireCheckboxes($('rightContent'), currentSpread.rightId, rightRec);

  renderMediaLayer($('leftMedia'), currentSpread.leftId, leftRec);
  renderMediaLayer($('rightMedia'), currentSpread.rightId, rightRec);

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

/* ---------- UI Controls ---------- */
function initUIControls() {
  $('prevBtn').addEventListener('click', () => stepSpread(-1));
  $('nextBtn').addEventListener('click', () => stepSpread(1));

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
    const style = $('photoStyle').value;
    for (const file of e.target.files) {
      const src = await compressPhotoFile(file);
      rightRec.media.push({
        id: crypto.randomUUID(),
        kind: 'photo',
        style,
        src,
        x: 0.5,
        y: 0.45,
        w: 0.46,
        rot: (Math.random() - 0.5) * 8,
        caption: 'memories 🐾'
      });
    }
    e.target.value = '';
    await savePage(currentSpread.rightId, rightRec);
    renderMediaLayer($('rightMedia'), currentSpread.rightId, rightRec);
    toast('Photo added! Switch to ✋ to move it');
  });

  const stickerPop = document.createElement('div');
  stickerPop.className = 'sticker-pop hidden';
  STICKERS.forEach(st => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = st.svg;
    b.title = st.label;
    b.addEventListener('click', async () => {
      stickerPop.classList.add('hidden');
      if (!currentSpread) return;
      rightRec.media.push({
        id: crypto.randomUUID(),
        kind: 'sticker',
        stickerId: st.id,
        x: 0.3 + Math.random() * 0.4,
        y: 0.3 + Math.random() * 0.4,
        w: 0.16,
        rot: (Math.random() - 0.5) * 15
      });
      await savePage(currentSpread.rightId, rightRec);
      renderMediaLayer($('rightMedia'), currentSpread.rightId, rightRec);
    });
    stickerPop.appendChild(b);
  });
  $('stage').appendChild(stickerPop);

  $('stickerBtn').addEventListener('click', () => {
    stickerPop.classList.toggle('hidden');
  });

  document.querySelector('.ribbon-navy').addEventListener('click', () => toggleRibbon('navy'));
  document.querySelector('.ribbon-cream').addEventListener('click', () => toggleRibbon('cream'));
}

function toggleRibbon(name) {
  const saved = state.ribbons[name];
  if (!saved) {
    state.ribbons[name] = { view: state.view, yearlyHalf: state.yearlyHalf, monthIdx: state.monthIdx, weekIdx: state.weekIdx, dailySpreadIdx: state.dailySpreadIdx };
    toast(`Saved ${name} ribbon here 🎀`);
  } else {
    Object.assign(state, saved);
    renderSpread('next');
    toast(`Jumped to ${name} ribbon 🎀`);
  }
  saveCloudSettings({ bookmarks: state.ribbons });
}

/* ---------- Settings & Backup ---------- */
$('gearBtn').addEventListener('click', () => $('settings').classList.remove('hidden'));
function closeSettings() { $('settings').classList.add('hidden'); ['cu', 'cp', 'nu', 'np', 'np2'].forEach(i => $(i).value = ''); $('credMsg').textContent = ''; }
$('credCancel').addEventListener('click', closeSettings);

$('exportBtn').addEventListener('click', async () => {
  const json = await exportBackupJSON();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  a.download = `suhani-hobonichi-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  toast('Backup downloaded 💾');
});

$('credForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const m = $('credMsg'); m.textContent = '';
  const cu = $('cu').value, cp = $('cp').value, nu = $('nu').value, np = $('np').value, np2 = $('np2').value;
  if (!cu.trim() || !cp) { m.textContent = 'Enter your current name and secret word.'; return; }
  if (!nu.trim() && !np) { m.textContent = 'Nothing to change.'; return; }
  if (np && np.length < 6) { m.textContent = 'New secret word needs at least 6 characters.'; return; }
  if (np && np !== np2) { m.textContent = 'The new secret words don’t match.'; return; }
  const { error: e1 } = await sb.auth.signInWithPassword({ email: await emailFor(cu), password: cp });
  if (e1) { m.textContent = 'Current name or secret word is wrong.'; return; }
  const patch = {};
  if (np) patch.password = np;
  if (nu.trim()) patch.email = await emailFor(nu);
  const { error } = await sb.auth.updateUser(patch);
  if (error) { m.textContent = 'Could not save: ' + error.message; return; }
  closeSettings(); toast('Saved 💖');
});

/* ---------- Confetti ---------- */
function confetti() {
  const c = $('confetti'), ctx = c.getContext('2d'); const dpr = Math.min(devicePixelRatio, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const cols = ['#e8321e', '#f3a6c0', '#e9dfc4', '#2f7f8c', '#c9c23b', '#fff'];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * .55, vx: (Math.random() - .5) * 16, vy: -Math.random() * 15 - 4,
    r: Math.random() * 6 + 3, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[Math.random() * cols.length | 0] }));
  let t = 0;
  (function f() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); });
    if (++t < 110) requestAnimationFrame(f); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })();
}
