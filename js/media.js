// Spread-wide media layer: always clickable/draggable even in pen mode,
// drags seamlessly across the gutter between left & right pages (e.g. Jan 2 -> Jan 1).
import { savePage } from './db.js';
import { STICKERS, PHOTO_STYLES } from './catalog.js';

export { STICKERS, PHOTO_STYLES };

export async function compressPhotoFile(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const maxDim = 1400;
  const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return c.toDataURL('image/webp', 0.82);
}

let selectedId = null;
let onSelectCallback = null;

export function setOnMediaSelect(fn) { onSelectCallback = fn; }
export function getSelectedMediaId() { return selectedId; }

// Combine left & right page media into unified spread coordinates (x in 0..1 of full spread)
export function getSpreadItems(leftRec, rightRec) {
  const items = [];
  if (leftRec?.media) {
    for (const m of leftRec.media) {
      items.push({ ...m, _sx: m.sx !== undefined ? m.sx : m.x * 0.5 });
    }
  }
  if (rightRec?.media) {
    for (const m of rightRec.media) {
      items.push({ ...m, _sx: m.sx !== undefined ? m.sx : 0.5 + m.x * 0.5 });
    }
  }
  return items;
}

export async function persistSpreadItems(items, leftId, leftRec, rightId, rightRec) {
  const nextL = [];
  const nextR = [];
  for (const raw of items) {
    const { _sx, ...rest } = raw;
    const sx = Math.max(0.04, Math.min(0.96, _sx));
    if (sx < 0.5) {
      nextL.push({ ...rest, sx, x: sx * 2 });
    } else {
      nextR.push({ ...rest, sx, x: (sx - 0.5) * 2 });
    }
  }
  leftRec.media = nextL;
  rightRec.media = nextR;
  await Promise.all([savePage(leftId, leftRec), savePage(rightId, rightRec)]);
}

function getStyleMeta(id) {
  return PHOTO_STYLES.find(s => s.id === id) || PHOTO_STYLES[0];
}

function decorHTML(styleId) {
  if (styleId === 'washi-pink' || styleId === 'washi-floral' || styleId === 'washi-mint') {
    return `<div class="washi-strip ${styleId}"></div>`;
  }
  if (styleId === 'washi-corners') {
    return `<div class="washi-corner wc-tl"></div><div class="washi-corner wc-tr"></div>`;
  }
  if (styleId === 'ribbon-bow' || styleId === 'polaroid-bows') {
    return `<div class="bow-top" aria-hidden="true"><svg viewBox="0 0 60 28"><path d="M30 14 Q12 0 8 13 Q7 22 30 14 Z" fill="#f39cb2" stroke="#9e4259" stroke-width="1.5"/><path d="M30 14 Q48 0 52 13 Q53 22 30 14 Z" fill="#f39cb2" stroke="#9e4259" stroke-width="1.5"/><path d="M27 15 L19 27 L25 24 L29 16" fill="#f39cb2" stroke="#9e4259" stroke-width="1.2"/><path d="M33 15 L41 27 L35 24 L31 16" fill="#f39cb2" stroke="#9e4259" stroke-width="1.2"/><circle cx="30" cy="14" r="3.6" fill="#e06f8c" stroke="#9e4259" stroke-width="1.3"/></svg></div>`;
  }
  if (styleId === 'stamp-pink') {
    return `<div class="airmail-badge">AIR MAIL</div>`;
  }
  if (styleId === 'ticket') {
    return `<div class="ticket-meta"><span>ADMIT ONE</span><span>2027</span></div>`;
  }
  return '';
}

export function applyStyleToSelected(styleId, ctx) {
  if (!selectedId) return false;
  const items = getSpreadItems(ctx.leftRec, ctx.rightRec);
  const target = items.find(i => i.id === selectedId);
  if (!target || target.kind === 'sticker') return false;
  target.style = styleId;
  persistSpreadItems(items, ctx.leftId, ctx.leftRec, ctx.rightId, ctx.rightRec).then(() => {
    renderSpreadMedia(ctx.layerEl, ctx.leftId, ctx.leftRec, ctx.rightId, ctx.rightRec);
  });
  return true;
}

export function renderSpreadMedia(layerEl, leftId, leftRec, rightId, rightRec) {
  layerEl.innerHTML = '';
  const items = getSpreadItems(leftRec, rightRec);

  // Clicking empty background deselects
  layerEl._ctx = { layerEl, leftId, leftRec, rightId, rightRec };

  for (const item of items) {
    const isSticker = item.kind === 'sticker';
    const isSel = item.id === selectedId;
    const styleId = item.style || 'polaroid';
    const meta = getStyleMeta(styleId);

    const el = document.createElement('div');
    el.className = `media-item ${isSticker ? 'media-sticker' : 'frame-' + styleId}${isSel ? ' is-selected' : ''}`;
    if (!isSticker && meta.css) {
      el.style.background = meta.css.bg;
      el.style.border = meta.css.border;
      el.style.borderRadius = meta.css.radius;
      el.style.padding = meta.css.pad;
      el.style.boxShadow = '0 4px 12px rgba(48,30,20,.16)';
    }
    el.style.left = (item._sx * 100) + '%';
    el.style.top = (item.y * 100) + '%';
    // Width is relative to the full spread (half of single-page width)
    const spreadW = isSticker ? (item.w || 0.14) * 0.55 : (item.w || 0.44) * 0.5;
    el.style.width = (spreadW * 100) + '%';
    el.style.transform = `translate(-50%, -50%) rotate(${item.rot || 0}deg)`;

    if (isSticker) {
      const st = STICKERS.find(s => s.id === item.stickerId) || STICKERS[0];
      el.innerHTML = `<div class="sticker-box">${st.svg}</div>`;
    } else {
      const cap = meta.caption
        ? `<div class="pol-cap" contenteditable="true" spellcheck="false">${item.caption ?? 'memories'}</div>`
        : '';
      el.innerHTML = `${decorHTML(styleId)}<div class="frame-img-wrap"><img src="${item.src}" draggable="false" alt="Photo"></div>${cap}`;
      if (meta.caption) {
        const capEl = el.querySelector('.pol-cap');
        capEl.addEventListener('pointerdown', (e) => e.stopPropagation());
        capEl.addEventListener('input', () => {
          item.caption = capEl.textContent;
          persistSpreadItems(items, leftId, leftRec, rightId, rightRec);
        });
      }
    }

    if (isSel) {
      const bar = document.createElement('div');
      bar.className = 'media-bar';
      bar.addEventListener('pointerdown', (e) => e.stopPropagation());

      const mkBtn = (txt, title, fn) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = txt; b.title = title;
        b.onclick = fn;
        return b;
      };

      bar.appendChild(mkBtn('−', 'Smaller', async () => {
        item.w = Math.max(0.1, (item.w || 0.3) - 0.06);
        await persistSpreadItems(items, leftId, leftRec, rightId, rightRec);
        renderSpreadMedia(layerEl, leftId, leftRec, rightId, rightRec);
      }));
      bar.appendChild(mkBtn('+', 'Larger', async () => {
        item.w = Math.min(0.95, (item.w || 0.3) + 0.06);
        await persistSpreadItems(items, leftId, leftRec, rightId, rightRec);
        renderSpreadMedia(layerEl, leftId, leftRec, rightId, rightRec);
      }));
      bar.appendChild(mkBtn('⟲', 'Rotate left', async () => {
        item.rot = (item.rot || 0) - 6;
        await persistSpreadItems(items, leftId, leftRec, rightId, rightRec);
        renderSpreadMedia(layerEl, leftId, leftRec, rightId, rightRec);
      }));
      bar.appendChild(mkBtn('⟳', 'Rotate right', async () => {
        item.rot = (item.rot || 0) + 6;
        await persistSpreadItems(items, leftId, leftRec, rightId, rightRec);
        renderSpreadMedia(layerEl, leftId, leftRec, rightId, rightRec);
      }));
      bar.appendChild(mkBtn('×', 'Delete', async () => {
        const filtered = items.filter(m => m.id !== item.id);
        selectedId = null;
        await persistSpreadItems(filtered, leftId, leftRec, rightId, rightRec);
        renderSpreadMedia(layerEl, leftId, leftRec, rightId, rightRec);
        if (onSelectCallback) onSelectCallback(null);
      }));
      el.appendChild(bar);
    }

    // Always draggable across the ENTIRE spread (even while a pen tool is active!)
    let dragging = false, moved = false, sx = 0, sy = 0, osx = item._sx, oy = item.y;
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.pol-cap') || e.target.closest('.media-bar')) return;
      e.stopPropagation();
      dragging = true; moved = false;
      sx = e.clientX; sy = e.clientY;
      osx = item._sx; oy = item.y;
      el.setPointerCapture(e.pointerId);
      if (selectedId !== item.id) {
        selectedId = item.id;
        if (onSelectCallback) onSelectCallback(item);
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 3) moved = true;
      const rect = layerEl.getBoundingClientRect();
      item._sx = Math.max(0.04, Math.min(0.96, osx + (e.clientX - sx) / rect.width));
      item.y = Math.max(0.06, Math.min(0.94, oy + (e.clientY - sy) / rect.height));
      el.style.left = (item._sx * 100) + '%';
      el.style.top = (item.y * 100) + '%';
    });
    el.addEventListener('pointerup', async () => {
      if (!dragging) return;
      dragging = false;
      if (moved) await persistSpreadItems(items, leftId, leftRec, rightId, rightRec);
      renderSpreadMedia(layerEl, leftId, leftRec, rightId, rightRec);
    });

    layerEl.appendChild(el);
  }
}

export function clearMediaSelection(layerEl, leftId, leftRec, rightId, rightRec) {
  if (!selectedId) return;
  selectedId = null;
  if (onSelectCallback) onSelectCallback(null);
  renderSpreadMedia(layerEl, leftId, leftRec, rightId, rightRec);
}
