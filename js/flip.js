// Page-turn animation + touch swipe + paper rustle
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
  const target = dir === 'next' ? rightEl : leftEl;
  target.classList.remove('turn-next', 'turn-prev');
  void target.offsetWidth;
  target.classList.add(dir === 'next' ? 'turn-next' : 'turn-prev');
  playPaperRustle(1);
}
