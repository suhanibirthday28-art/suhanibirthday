import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

/* Public values (designed to be public; Row-Level Security protects the data). */
const SUPABASE_URL = 'https://mhliacvhgknswgeriayt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_sqeBDb8aXyztFD9N2FWMow_3a-ntRry';
const EMAIL_DOMAIN = 'suhanibook.app';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
const $ = (id) => document.getElementById(id);
const body = document.body;

/* ---------- helpers ---------- */
async function sha256hex(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// The username is never stored: it only becomes a one-way derived e-mail for the auth account.
async function emailFor(username) {
  return (await sha256hex(username.trim().toLowerCase())).slice(0, 32) + '@' + EMAIL_DOMAIN;
}
function setState(s) { body.className = 'state-' + s; }
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2600); }
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/* ---------- brute-force cooldown ---------- */
let fails = Number(sessionStorage.getItem('f') || 0);
let lockedUntil = Number(sessionStorage.getItem('l') || 0);
function cooldownLeft() { return Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000)); }

/* ---------- boot ---------- */
(async function boot() {
  setState('locked');
  const { data } = await sb.auth.getSession();
  if (data.session) {
    $('loginForm').classList.add('hidden');
    $('welcomeBack').classList.remove('hidden');
    setState('welcome');
  }
  renderStubPages();
})();

/* ---------- login ---------- */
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

/* ---------- unlock: open the cover, resume where she left ---------- */
async function unlock() {
  setState('opening');
  confetti();
  await sleep(1300);
  setState('open');
  $('bar').classList.remove('hidden');
  const pos = JSON.parse(localStorage.getItem('lastPos') || 'null');
  const d = new Date();
  renderStubPages(pos);
  const isBday = d.getMonth() === 11 && d.getDate() === 28;
  toast(isBday ? 'Happy Birthday Suhani! 🎂💖' : 'Welcome back 🐾');
}
$('closeBtn').addEventListener('click', () => { setState('welcome'); $('bar').classList.add('hidden'); $('loginForm').classList.add('hidden'); $('welcomeBack').classList.remove('hidden'); });

/* ---------- A6 spread placeholder (real pages come in the next phase) ---------- */
function renderStubPages(pos) {
  const d = new Date();
  const wd = d.toLocaleDateString('en-US', { weekday: 'long' });
  const mo = d.toLocaleDateString('en-US', { month: 'long' });
  $('barDate').textContent = `${wd}, ${d.getDate()} ${mo} ${d.getFullYear()}`;
  $('leftContent').innerHTML = `<div class="stub">${mo}<small>${d.getFullYear()}</small></div>`;
  $('rightContent').innerHTML = `<div class="stub">${d.getDate()}<small>${wd}</small></div>`;
}

/* ---------- settings: change name / secret word (nothing is ever written down) ---------- */
$('gearBtn').addEventListener('click', () => $('settings').classList.remove('hidden'));
function closeSettings() { $('settings').classList.add('hidden'); ['cu', 'cp', 'nu', 'np', 'np2'].forEach(i => $(i).value = ''); $('credMsg').textContent = ''; }
$('credCancel').addEventListener('click', closeSettings);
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

/* ---------- tiny confetti ---------- */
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
