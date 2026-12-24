// Real 3D paper-leaf turn animation + touch swipe + paper rustle
import { playPaperRustle } from './audio.js';

export function attachPageFlip(bookEl, onPrev, onNext) {
  let startX = null;
  let startT = 0;

  bookEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    startX = e.clientX;
    startT = Date.now();
  }, { passive: true });

  bookEl.addEventListener('pointerup', (e) => {
    if (startX === null || e.pointerType !== 'touch') return;
    const dx = e.clientX - startX;
    const dt = Math.max(1, Date.now() - startT);
    startX = null;
    if (Math.abs(dx) > 55) {
      const speed = Math.min(2.5, Math.abs(dx) / dt);
      playPaperRustle(speed);
      if (dx < 0) onNext();
      else onPrev();
    }
  }, { passive: true });
}

export function animateTurn(leftEl, rightEl, dir) {
  const inside = rightEl.closest('.inside');
  if (!inside) return;

  // Remove any previous flipping leaf
  inside.querySelectorAll('.turn-leaf').forEach(n => n.remove());

  const leaf = document.createElement('div');
  leaf.className = `turn-leaf ${dir === 'next' ? 'leaf-next' : 'leaf-prev'}`;
  leaf.innerHTML = `<div class="leaf-front"></div><div class="leaf-back"></div>`;
  inside.appendChild(leaf);

  const shadow = document.createElement('div');
  shadow.className = `turn-shadow ${dir === 'next' ? 'sh-next' : 'sh-prev'}`;
  inside.appendChild(shadow);

  playPaperRustle(1);

  setTimeout(() => {
    leaf.remove();
    shadow.remove();
  }, 620);
}
