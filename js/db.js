// IndexedDB (offline-first) + Supabase background sync
const DB_NAME = 'suhani_hobonichi_a6';
const DB_VER = 1;
let dbPromise = null;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('pages')) db.createObjectStore('pages', { keyPath: 'pageId' });
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function dbGet(store, key) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const r = db.transaction(store, 'readonly').objectStore(store).get(key);
    r.onsuccess = () => res(r.result || null);
    r.onerror = () => rej(r.error);
  });
}

export async function dbPut(store, val) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const r = db.transaction(store, 'readwrite').objectStore(store).put(val);
    r.onsuccess = () => res();
    r.onerror = () => rej(r.error);
  });
}

export async function dbGetAll(store) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const r = db.transaction(store, 'readonly').objectStore(store).getAll();
    r.onsuccess = () => res(r.result || []);
    r.onerror = () => rej(r.error);
  });
}

const pageCache = new Map();
const syncQueue = new Set();
let sbClient = null;
let syncTimer = null;

export function initSync(sb) {
  sbClient = sb;
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  window.addEventListener('online', flushSync);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSync();
  });
  syncTimer = setInterval(flushSync, 15000);
}

function hasContent(rec) {
  if (!rec) return false;
  return (rec.strokes?.length > 0) || (rec.media?.length > 0) || (rec.checks?.some(Boolean));
}

export async function loadPage(pageId) {
  if (pageCache.has(pageId)) return pageCache.get(pageId);
  let rec = await dbGet('pages', pageId);
  if (!rec) {
    rec = { pageId, strokes: [], media: [], checks: [false, false, false, false, false], updatedAt: 0, syncedAt: 0 };
  }
  pageCache.set(pageId, rec);
  return rec;
}

export async function savePage(pageId, rec) {
  // Never persist completely blank pages that were never synced before
  if (!hasContent(rec) && !rec.syncedAt) {
    pageCache.set(pageId, rec);
    return;
  }
  rec.updatedAt = Date.now();
  pageCache.set(pageId, rec);
  await dbPut('pages', rec);
  syncQueue.add(pageId);
}

export async function saveMeta(key, value) {
  await dbPut('meta', { key, value, updatedAt: Date.now() });
}

export async function loadMeta(key, fallback = null) {
  const r = await dbGet('meta', key);
  return r ? r.value : fallback;
}

export async function saveCloudSettings(patch) {
  if (!sbClient) return { ok: false, error: 'Not connected' };
  try {
    const { data: { session } } = await sbClient.auth.getSession();
    if (!session) return { ok: false, error: 'Not signed in' };
    const { error } = await sbClient.from('settings').upsert({
      user_id: session.user.id,
      ...patch,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (error) { console.error('Supabase settings error:', error); return { ok: false, error: error.message }; }
    return { ok: true };
  } catch (err) {
    console.error('Supabase settings exception:', err);
    return { ok: false, error: err?.message || 'Save failed' };
  }
}

export async function loadCloudSettings() {
  if (!sbClient) return null;
  try {
    const { data: { session } } = await sbClient.auth.getSession();
    if (!session) return null;
    const { data } = await sbClient.from('settings').select('*').eq('user_id', session.user.id).maybeSingle();
    return data || null;
  } catch (_) { return null; }
}

export async function flushSync(forceAll = false) {
  if (!sbClient) return { ok: false, error: 'Database not initialized' };
  if (!navigator.onLine) return { ok: false, error: 'Offline' };
  try {
    const { data: { session } } = await sbClient.auth.getSession();
    if (!session) return { ok: false, error: 'Not signed in' };

    let records = [];
    if (forceAll) {
      const all = await dbGetAll('pages');
      const byId = new Map(all.map(r => [r.pageId, r]));
      for (const [id, rec] of pageCache.entries()) byId.set(id, rec);
      // Only upload pages that were actually modified since their last cloud sync (skip untouched blank pages)
      records = [...byId.values()].filter(r =>
        syncQueue.has(r.pageId) || ((r.updatedAt || 0) > (r.syncedAt || 0) && (hasContent(r) || r.syncedAt > 0))
      );
    } else {
      for (const pageId of [...syncQueue]) {
        const rec = pageCache.get(pageId) || await dbGet('pages', pageId);
        if (rec) records.push(rec);
        else syncQueue.delete(pageId);
      }
    }

    if (records.length === 0) return { ok: true, count: 0 };

    let saved = 0;
    let lastError = null;
    for (const rec of records) {
      const { error } = await sbClient.from('pages').upsert({
        user_id: session.user.id,
        page_id: rec.pageId,
        data: { strokes: rec.strokes || [], media: rec.media || [], checks: rec.checks || [false, false, false, false, false] },
        updated_at: new Date(rec.updatedAt || Date.now()).toISOString()
      }, { onConflict: 'user_id,page_id' });
      if (error) {
        lastError = error.message || JSON.stringify(error);
        console.error('Supabase page upsert error:', rec.pageId, error);
      } else {
        rec.syncedAt = rec.updatedAt || Date.now();
        await dbPut('pages', rec);
        syncQueue.delete(rec.pageId);
        saved++;
      }
    }
    if (lastError) return { ok: false, count: saved, error: lastError };
    return { ok: true, count: saved };
  } catch (err) {
    console.error('Supabase sync exception:', err);
    return { ok: false, error: err?.message || 'Network error' };
  }
}

export async function pullCloudPages() {
  if (!sbClient || !navigator.onLine) return;
  try {
    const { data: { session } } = await sbClient.auth.getSession();
    if (!session) return;
    const { data } = await sbClient.from('pages').select('page_id,data,updated_at').eq('user_id', session.user.id);
    if (!data) return;
    for (const row of data) {
      const remoteTs = new Date(row.updated_at).getTime();
      const local = await dbGet('pages', row.page_id);
      if (!local || remoteTs > (local.updatedAt || 0)) {
        const merged = {
          pageId: row.page_id,
          strokes: row.data?.strokes || [],
          media: row.data?.media || [],
          checks: row.data?.checks || [false, false, false, false, false],
          updatedAt: remoteTs,
          syncedAt: remoteTs
        };
        pageCache.set(row.page_id, merged);
        await dbPut('pages', merged);
      }
    }
  } catch (_) {}
}

export async function exportBackupJSON() {
  const pages = await dbGetAll('pages');
  const meta = await dbGetAll('meta');
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), pages, meta }, null, 2);
}

export async function importBackupJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || !Array.isArray(parsed.pages)) throw new Error('Invalid backup file');
  for (const p of parsed.pages) {
    pageCache.set(p.pageId, p);
    await dbPut('pages', p);
    syncQueue.add(p.pageId);
  }
  if (Array.isArray(parsed.meta)) {
    for (const m of parsed.meta) await dbPut('meta', m);
  }
  flushSync();
}
