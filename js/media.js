// Photo frames (Polaroid, Washi Tape, Stamp, Scalloped, Free) + SVG Stickers
import { savePage } from './db.js';

export const PHOTO_STYLES = ['polaroid', 'washi', 'stamp', 'scalloped', 'free'];
export const STICKERS = [
  { id: 'cat', label: '🐱', svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="20" fill="#fff" stroke="#2b2420" stroke-width="2.5"/><polygon points="16,24 14,8 28,18" fill="#fff" stroke="#2b2420" stroke-width="2.5"/><polygon points="48,24 50,8 36,18" fill="#fff" stroke="#2b2420" stroke-width="2.5"/><circle cx="25" cy="34" r="2.5" fill="#2b2420"/><circle cx="39" cy="34" r="2.5" fill="#2b2420"/><path d="M29 40 Q32 43 35 40" fill="none" stroke="#e8321e" stroke-width="2" stroke-linecap="round"/></svg>' },
  { id: 'cake', label: '🎂', svg: '<svg viewBox="0 0 64 64"><rect x="14" y="30" width="36" height="22" rx="4" fill="#f3a6c0" stroke="#2b2420" stroke-width="2.5"/><path d="M14 38 Q23 44 32 38 Q41 44 50 38" fill="none" stroke="#fff" stroke-width="3"/><rect x="30" y="16" width="4" height="14" fill="#e8321e"/><circle cx="32" cy="12" r="4" fill="#ffd166"/></svg>' },
  { id: 'heart', label: '💖', svg: '<svg viewBox="0 0 64 64"><path d="M32 54 C12 40 8 24 18 16 C25 10 32 18 32 22 C32 18 39 10 46 16 C56 24 52 40 32 54 Z" fill="#e8321e" stroke="#2b2420" stroke-width="2.5"/></svg>' },
  { id: 'flower', label: '🌸', svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="18" r="10" fill="#f3a6c0"/><circle cx="46" cy="28" r="10" fill="#f3a6c0"/><circle cx="40" cy="44" r="10" fill="#f3a6c0"/><circle cx="24" cy="44" r="10" fill="#f3a6c0"/><circle cx="18" cy="28" r="10" fill="#f3a6c0"/><circle cx="32" cy="32" r="9" fill="#ffd166"/></svg>' },
  { id: 'star', label: '⭐', svg: '<svg viewBox="0 0 64 64"><polygon points="32,8 39,24 56,26 43,38 47,55 32,46 17,55 21,38 8,26 25,24" fill="#ffd166" stroke="#2b2420" stroke-width="2.5" stroke-linejoin="round"/></svg>' }
];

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

export function renderMediaLayer(layerEl, pageId, rec) {
  layerEl.innerHTML = '';
  if (!rec || !rec.media) return;

  for (const item of rec.media) {
    const isSticker = item.kind === 'sticker';
    const isSel = item.id === selectedId;
    const el = document.createElement('div');
    el.className = `media-item ${isSticker ? 'media-sticker' : 'media-' + (item.style || 'polaroid')}${isSel ? ' is-selected' : ''}`;
    el.style.left = (item.x * 100) + '%';
    el.style.top = (item.y * 100) + '%';
    el.style.width = (item.w * 100) + '%';
    el.style.transform = `translate(-50%, -50%) rotate(${item.rot || 0}deg)`;

    if (isSticker) {
      const st = STICKERS.find(s => s.id === item.stickerId) || STICKERS[0];
      el.innerHTML = `<div class="sticker-box">${st.svg}</div>`;
    } else {
      const tape = item.style === 'washi' ? '<div class="washi-tape"></div>' : '';
      const cap = item.style === 'polaroid' ? `<div class="pol-cap" contenteditable="true" spellcheck="false">${item.caption ?? 'memories 🐾'}</div>` : '';
      el.innerHTML = `${tape}<img src="${item.src}" draggable="false" alt="Photo">${cap}`;
      if (item.style === 'polaroid') {
        const capEl = el.querySelector('.pol-cap');
        capEl.addEventListener('pointerdown', (e) => e.stopPropagation());
        capEl.addEventListener('input', () => {
          item.caption = capEl.textContent;
          savePage(pageId, rec);
        });
      }
    }

    if (isSel) {
      const bar = document.createElement('div');
      bar.className = 'media-bar';
      bar.addEventListener('pointerdown', (e) => e.stopPropagation());

      const btnMinus = document.createElement('button');
      btnMinus.type = 'button'; btnMinus.textContent = '−'; btnMinus.title = 'Smaller';
      btnMinus.onclick = () => {
        item.w = Math.max(0.1, (item.w || 0.3) - 0.05);
        savePage(pageId, rec);
        renderMediaLayer(layerEl, pageId, rec);
      };

      const btnPlus = document.createElement('button');
      btnPlus.type = 'button'; btnPlus.textContent = '+'; btnPlus.title = 'Larger';
      btnPlus.onclick = () => {
        item.w = Math.min(0.85, (item.w || 0.3) + 0.05);
        savePage(pageId, rec);
        renderMediaLayer(layerEl, pageId, rec);
      };

      bar.append(btnMinus, btnPlus);

      if (!isSticker) {
        const sel = document.createElement('select');
        PHOTO_STYLES.forEach(st => {
          const o = document.createElement('option');
          o.value = st; o.textContent = st;
          if ((item.style || 'polaroid') === st) o.selected = true;
          sel.appendChild(o);
        });
        sel.onchange = () => {
          item.style = sel.value;
          savePage(pageId, rec);
          renderMediaLayer(layerEl, pageId, rec);
        };
        bar.appendChild(sel);
      }

      const del = document.createElement('button');
      del.type = 'button'; del.textContent = '🗑'; del.title = 'Delete';
      del.onclick = () => {
        rec.media = rec.media.filter(m => m.id !== item.id);
        selectedId = null;
        savePage(pageId, rec);
        renderMediaLayer(layerEl, pageId, rec);
      };
      bar.appendChild(del);
      el.appendChild(bar);
    }

    let dragging = false, moved = false, sx = 0, sy = 0, ox = item.x, oy = item.y;
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.pol-cap') || e.target.closest('.media-bar')) return;
      e.stopPropagation();
      dragging = true; moved = false;
      sx = e.clientX; sy = e.clientY; ox = item.x; oy = item.y;
      el.setPointerCapture(e.pointerId);
      if (selectedId !== item.id) {
        selectedId = item.id;
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 3) moved = true;
      const rect = layerEl.getBoundingClientRect();
      item.x = Math.max(0.08, Math.min(0.92, ox + (e.clientX - sx) / rect.width));
      item.y = Math.max(0.08, Math.min(0.92, oy + (e.clientY - sy) / rect.height));
      el.style.left = (item.x * 100) + '%';
      el.style.top = (item.y * 100) + '%';
    });
    el.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      if (moved) savePage(pageId, rec);
      renderMediaLayer(layerEl, pageId, rec);
    });

    layerEl.appendChild(el);
  }
}
