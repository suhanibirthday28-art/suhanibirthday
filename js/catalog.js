// 100 cute curated stickers (54 original pink/coquette + 46 Japanese/Indian/American/European)
// & 100 photo frames (22 original + 78 themed across Pink/Japanese/Indian/American/European).
import { WORLD_STICKERS, WORLD_FRAMES } from './catalog-world.js';

const s = (inner, bg = '') => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${bg}${inner}</svg>`;

export const STICKER_CATEGORIES = ['All', 'Cats', 'Pink', 'Tea & Treats', 'Nature', 'Sparkles', 'Japanese', 'Indian', 'American', 'European'];
export const FRAME_CATEGORIES = ['All', 'Pink', 'Japanese', 'Indian', 'American', 'European'];

const BASE_STICKERS = [
  // --- CATS (10) ---
  { id: 'cat-white', cat: 'Cats', label: 'White Cat', svg: s('<circle cx="32" cy="36" r="18" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><path d="M16 25 L15 10 L27 20 Z" fill="#fff" stroke="#3a2f2a" stroke-width="2" stroke-linejoin="round"/><path d="M48 25 L49 10 L37 20 Z" fill="#fff" stroke="#3a2f2a" stroke-width="2" stroke-linejoin="round"/><path d="M18 22 L18 14 L24 19 Z" fill="#f7c4d0"/><path d="M46 22 L46 14 L40 19 Z" fill="#f7c4d0"/><circle cx="25" cy="35" r="2.2" fill="#3a2f2a"/><circle cx="39" cy="35" r="2.2" fill="#3a2f2a"/><ellipse cx="21" cy="40" rx="3.5" ry="2" fill="#f8c8d4" opacity=".8"/><ellipse cx="43" cy="40" rx="3.5" ry="2" fill="#f8c8d4" opacity=".8"/><path d="M29 39 Q32 42 35 39" fill="none" stroke="#c84231" stroke-width="1.8" stroke-linecap="round"/>') },
  { id: 'cat-sleepy', cat: 'Cats', label: 'Sleepy Cat', svg: s('<ellipse cx="32" cy="40" rx="22" ry="14" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><path d="M14 34 L16 21 L25 29 Z" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><path d="M50 34 L48 21 L39 29 Z" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><path d="M22 39 Q26 42 29 39" fill="none" stroke="#3a2f2a" stroke-width="2" stroke-linecap="round"/><path d="M35 39 Q38 42 42 39" fill="none" stroke="#3a2f2a" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="42" r="1.5" fill="#e58ca0"/><text x="45" y="19" font-size="11" fill="#8fa399" font-family="serif" font-style="italic">z</text><text x="51" y="13" font-size="8" fill="#8fa399" font-family="serif" font-style="italic">z</text>') },
  { id: 'cat-bow', cat: 'Cats', label: 'Bow Cat', svg: s('<circle cx="32" cy="37" r="18" fill="#fff8f5" stroke="#3a2f2a" stroke-width="2"/><path d="M16 26 L15 12 L27 21 Z" fill="#fff8f5" stroke="#3a2f2a" stroke-width="2"/><path d="M48 26 L49 12 L37 21 Z" fill="#fff8f5" stroke="#3a2f2a" stroke-width="2"/><circle cx="26" cy="36" r="2.2" fill="#3a2f2a"/><circle cx="38" cy="36" r="2.2" fill="#3a2f2a"/><path d="M30 41 Q32 43 34 41" fill="none" stroke="#c84231" stroke-width="1.8" stroke-linecap="round"/><path d="M40 18 Q48 10 50 18 Q46 24 40 18 Z" fill="#f08aa3" stroke="#3a2f2a" stroke-width="1.5"/><path d="M40 18 Q34 12 32 19 Q36 25 40 18 Z" fill="#f08aa3" stroke="#3a2f2a" stroke-width="1.5"/><circle cx="40" cy="18" r="2.5" fill="#d95b78"/>') },
  { id: 'cat-calico', cat: 'Cats', label: 'Calico Cat', svg: s('<circle cx="32" cy="36" r="18" fill="#fffdf8" stroke="#3a2f2a" stroke-width="2"/><path d="M16 25 L15 10 L27 20 Z" fill="#d98b55" stroke="#3a2f2a" stroke-width="2"/><path d="M48 25 L49 10 L37 20 Z" fill="#4a423e" stroke="#3a2f2a" stroke-width="2"/><circle cx="21" cy="31" r="6" fill="#e59a62" opacity=".75"/><circle cx="44" cy="33" r="5" fill="#4a423e" opacity=".75"/><circle cx="26" cy="36" r="2.2" fill="#3a2f2a"/><circle cx="38" cy="36" r="2.2" fill="#3a2f2a"/><path d="M29 41 Q32 44 35 41" fill="none" stroke="#c84231" stroke-width="1.8" stroke-linecap="round"/>') },
  { id: 'cat-black', cat: 'Cats', label: 'Black Cat', svg: s('<circle cx="32" cy="36" r="18" fill="#383438" stroke="#221f22" stroke-width="2"/><path d="M16 25 L15 10 L27 20 Z" fill="#383438" stroke="#221f22" stroke-width="2"/><path d="M48 25 L49 10 L37 20 Z" fill="#383438" stroke="#221f22" stroke-width="2"/><circle cx="25" cy="35" r="3" fill="#f7d56c"/><circle cx="39" cy="35" r="3" fill="#f7d56c"/><circle cx="25" cy="35" r="1.4" fill="#221f22"/><circle cx="39" cy="35" r="1.4" fill="#221f22"/><path d="M30 41 Q32 43 34 41" fill="none" stroke="#f3a6c0" stroke-width="1.8" stroke-linecap="round"/>') },
  { id: 'cat-paw', cat: 'Cats', label: 'Pink Paw', svg: s('<ellipse cx="32" cy="40" rx="14" ry="11" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><ellipse cx="32" cy="41" rx="8.5" ry="6.5" fill="#f5b3c4"/><circle cx="19" cy="27" r="6" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><circle cx="19" cy="27" r="3.4" fill="#f5b3c4"/><circle cx="29" cy="20" r="6" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><circle cx="29" cy="20" r="3.4" fill="#f5b3c4"/><circle cx="40" cy="21" r="6" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><circle cx="40" cy="21" r="3.4" fill="#f5b3c4"/><circle cx="47" cy="31" r="5.5" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><circle cx="47" cy="31" r="3" fill="#f5b3c4"/>') },
  { id: 'cat-cup', cat: 'Cats', label: 'Teacup Cat', svg: s('<circle cx="32" cy="25" r="11" fill="#fff" stroke="#3a2f2a" stroke-width="1.8"/><path d="M22 20 L21 11 L28 17 Z" fill="#fff" stroke="#3a2f2a" stroke-width="1.8"/><path d="M42 20 L43 11 L36 17 Z" fill="#fff" stroke="#3a2f2a" stroke-width="1.8"/><circle cx="28" cy="24" r="1.5" fill="#3a2f2a"/><circle cx="36" cy="24" r="1.5" fill="#3a2f2a"/><path d="M16 32 L48 32 L44 50 Q32 56 20 50 Z" fill="#f7cdd8" stroke="#3a2f2a" stroke-width="2"/><path d="M47 36 Q55 36 53 43 Q51 47 45 45" fill="none" stroke="#3a2f2a" stroke-width="2"/>') },
  { id: 'bunny', cat: 'Cats', label: 'Soft Bunny', svg: s('<ellipse cx="24" cy="18" rx="6" ry="13" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><ellipse cx="40" cy="18" rx="6" ry="13" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><ellipse cx="24" cy="18" rx="3" ry="8" fill="#f8c8d4"/><ellipse cx="40" cy="18" rx="3" ry="8" fill="#f8c8d4"/><circle cx="32" cy="38" r="16" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><circle cx="26" cy="37" r="2" fill="#3a2f2a"/><circle cx="38" cy="37" r="2" fill="#3a2f2a"/><circle cx="32" cy="41" r="1.8" fill="#f08aa3"/>') },
  { id: 'bear', cat: 'Cats', label: 'Honey Bear', svg: s('<circle cx="19" cy="22" r="7" fill="#d9b08c" stroke="#3a2f2a" stroke-width="2"/><circle cx="45" cy="22" r="7" fill="#d9b08c" stroke="#3a2f2a" stroke-width="2"/><circle cx="32" cy="36" r="17" fill="#d9b08c" stroke="#3a2f2a" stroke-width="2"/><ellipse cx="32" cy="41" rx="7" ry="5.5" fill="#f5e6d3"/><circle cx="26" cy="33" r="2" fill="#3a2f2a"/><circle cx="38" cy="33" r="2" fill="#3a2f2a"/><circle cx="32" cy="39" r="2" fill="#3a2f2a"/>') },
  { id: 'frog', cat: 'Cats', label: 'Matcha Frog', svg: s('<circle cx="22" cy="23" r="7" fill="#9bc49a" stroke="#3a2f2a" stroke-width="2"/><circle cx="42" cy="23" r="7" fill="#9bc49a" stroke="#3a2f2a" stroke-width="2"/><ellipse cx="32" cy="38" rx="20" ry="15" fill="#9bc49a" stroke="#3a2f2a" stroke-width="2"/><circle cx="22" cy="23" r="2.2" fill="#3a2f2a"/><circle cx="42" cy="23" r="2.2" fill="#3a2f2a"/><ellipse cx="20" cy="40" rx="4" ry="2.2" fill="#f5b3c4"/><ellipse cx="44" cy="40" rx="4" ry="2.2" fill="#f5b3c4"/><path d="M27 42 Q32 46 37 42" fill="none" stroke="#3a2f2a" stroke-width="1.8" stroke-linecap="round"/>') },

  // --- PINK & COQUETTE (10) ---
  { id: 'ribbon-pink', cat: 'Pink', label: 'Pink Bow', svg: s('<path d="M32 30 Q14 10 10 26 Q8 38 32 30 Z" fill="#f49fb5" stroke="#8f3d52" stroke-width="2"/><path d="M32 30 Q50 10 54 26 Q56 38 32 30 Z" fill="#f49fb5" stroke="#8f3d52" stroke-width="2"/><path d="M29 31 L18 52 L26 48 L30 33" fill="#f49fb5" stroke="#8f3d52" stroke-width="1.8" stroke-linejoin="round"/><path d="M35 31 L46 52 L38 48 L34 33" fill="#f49fb5" stroke="#8f3d52" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="32" cy="30" rx="5.5" ry="5" fill="#e57592" stroke="#8f3d52" stroke-width="1.8"/>') },
  { id: 'ribbon-red', cat: 'Pink', label: 'Cherry Bow', svg: s('<path d="M32 28 Q13 10 10 25 Q10 36 32 28 Z" fill="#d94e4e" stroke="#6d1d1d" stroke-width="2"/><path d="M32 28 Q51 10 54 25 Q54 36 32 28 Z" fill="#d94e4e" stroke="#6d1d1d" stroke-width="2"/><path d="M29 30 L19 52 L27 47 L31 32" fill="#d94e4e" stroke="#6d1d1d" stroke-width="1.8"/><path d="M35 30 L45 52 L37 47 L33 32" fill="#d94e4e" stroke="#6d1d1d" stroke-width="1.8"/><circle cx="32" cy="28" r="5" fill="#b83232" stroke="#6d1d1d" stroke-width="1.8"/>') },
  { id: 'heart-blush', cat: 'Pink', label: 'Blush Heart', svg: s('<path d="M32 52 C13 38 9 23 19 16 C26 11 32 19 32 22 C32 19 38 11 45 16 C55 23 51 38 32 52 Z" fill="#f6adc0" stroke="#9e4259" stroke-width="2"/>') },
  { id: 'heart-cherry', cat: 'Pink', label: 'Red Heart', svg: s('<path d="M32 52 C13 38 9 23 19 16 C26 11 32 19 32 22 C32 19 38 11 45 16 C55 23 51 38 32 52 Z" fill="#c84231" stroke="#6b1d14" stroke-width="2"/><path d="M20 22 Q23 18 27 20" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>') },
  { id: 'hearts-pair', cat: 'Pink', label: 'Twin Hearts', svg: s('<path d="M24 44 C12 36 10 26 16 22 C20 19 24 24 24 26 C24 24 28 19 32 22 C38 26 36 36 24 44 Z" fill="#f6adc0" stroke="#9e4259" stroke-width="1.8"/><path d="M41 36 C32 30 30 22 35 19 C38 17 41 20 41 22 C41 20 44 17 47 19 C52 22 50 30 41 36 Z" fill="#d95f7c" stroke="#7a2a3d" stroke-width="1.8"/>') },
  { id: 'envelope', cat: 'Pink', label: 'Love Letter', svg: s('<rect x="10" y="18" width="44" height="29" rx="4" fill="#fff5f7" stroke="#9e4259" stroke-width="2"/><path d="M11 20 L32 35 L53 20" fill="none" stroke="#9e4259" stroke-width="2"/><path d="M32 40 C26 36 25 31 28 29 C30 28 32 30 32 31 C32 30 34 28 36 29 C39 31 38 36 32 40 Z" fill="#e56381"/>') },
  { id: 'cherry', cat: 'Pink', label: 'Sweet Cherries', svg: s('<path d="M22 36 Q26 16 34 12 Q40 20 42 36" fill="none" stroke="#5b7c54" stroke-width="2.2" stroke-linecap="round"/><path d="M34 14 Q43 10 47 18 Q40 21 34 14 Z" fill="#7aa670" stroke="#44613f" stroke-width="1.5"/><circle cx="22" cy="41" r="10" fill="#d94141" stroke="#6b1d14" stroke-width="2"/><circle cx="42" cy="42" r="10" fill="#e85858" stroke="#6b1d14" stroke-width="2"/><circle cx="19" cy="38" r="2.2" fill="#fff" opacity=".7"/><circle cx="39" cy="39" r="2.2" fill="#fff" opacity=".7"/>') },
  { id: 'ballet', cat: 'Pink', label: 'Ballet Shoe', svg: s('<path d="M14 42 Q28 48 48 44 Q52 38 42 34 Q28 36 16 30 Q10 34 14 42 Z" fill="#f7c4d2" stroke="#9e4259" stroke-width="2"/><path d="M24 34 L20 14 M30 35 L34 16 M22 24 Q28 21 32 25" fill="none" stroke="#d95f7c" stroke-width="2" stroke-linecap="round"/>') },
  { id: 'stamp-kiss', cat: 'Pink', label: 'Blush Seal', svg: s('<circle cx="32" cy="32" r="22" fill="#f6c1cf" stroke="#b5526c" stroke-width="2" stroke-dasharray="4 3"/><circle cx="32" cy="32" r="16" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M32 41 C23 35 21 28 26 25 C29 23 32 27 32 28 C32 27 35 23 38 25 C43 28 41 35 32 41 Z" fill="#c84231"/>') },
  { id: 'crown-pink', cat: 'Pink', label: 'Tiny Crown', svg: s('<path d="M12 44 L16 20 L26 32 L32 16 L38 32 L48 20 L52 44 Z" fill="#f9d876" stroke="#8a6423" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="37" r="3" fill="#f08aa3"/>') },

  // --- TEA & TREATS (10) ---
  { id: 'cake', cat: 'Tea & Treats', label: 'Birthday Cake', svg: s('<rect x="14" y="30" width="36" height="22" rx="4" fill="#f7c4d2" stroke="#3a2f2a" stroke-width="2"/><path d="M14 38 Q23 44 32 38 Q41 44 50 38" fill="none" stroke="#fff" stroke-width="3.5"/><rect x="30" y="16" width="4" height="14" fill="#c84231"/><circle cx="32" cy="12" r="4" fill="#ffd166"/>') },
  { id: 'shortcake', cat: 'Tea & Treats', label: 'Strawberry Cake', svg: s('<path d="M14 48 L14 30 L50 22 L50 48 Z" fill="#fff7ea" stroke="#3a2f2a" stroke-width="2" stroke-linejoin="round"/><path d="M14 39 L50 33" stroke="#f39ab0" stroke-width="4"/><path d="M14 30 L50 22" stroke="#fff" stroke-width="4"/><circle cx="31" cy="20" r="6" fill="#d94141" stroke="#6b1d14" stroke-width="1.5"/>') },
  { id: 'matcha', cat: 'Tea & Treats', label: 'Matcha Latte', svg: s('<rect x="18" y="20" width="28" height="32" rx="5" fill="#d7e6cf" stroke="#3a2f2a" stroke-width="2"/><rect x="20" y="24" width="24" height="13" rx="2" fill="#88b07b"/><rect x="15" y="16" width="34" height="6" rx="3" fill="#fff" stroke="#3a2f2a" stroke-width="1.8"/><line x1="36" y1="8" x2="33" y2="28" stroke="#d98b55" stroke-width="3" stroke-linecap="round"/>') },
  { id: 'coffee', cat: 'Tea & Treats', label: 'Warm Tea', svg: s('<path d="M14 26 L44 26 L41 46 Q29 52 17 46 Z" fill="#fffaf0" stroke="#3a2f2a" stroke-width="2"/><path d="M43 30 Q52 30 50 38 Q48 43 42 41" fill="none" stroke="#3a2f2a" stroke-width="2"/><ellipse cx="29" cy="26" rx="15" ry="4" fill="#c98a5b" stroke="#3a2f2a" stroke-width="1.5"/><path d="M23 18 Q25 13 23 9 M31 18 Q33 13 31 9" fill="none" stroke="#b5a898" stroke-width="1.8" stroke-linecap="round"/>') },
  { id: 'croissant', cat: 'Tea & Treats', label: 'Croissant', svg: s('<path d="M12 40 Q20 18 32 22 Q44 18 52 40 Q42 32 32 36 Q22 32 12 40 Z" fill="#e6b174" stroke="#6e441e" stroke-width="2" stroke-linejoin="round"/><path d="M25 22 L27 34 M39 22 L37 34" stroke="#8f5b2c" stroke-width="1.8"/>') },
  { id: 'strawberry', cat: 'Tea & Treats', label: 'Strawberry', svg: s('<path d="M32 52 C17 46 14 28 21 21 C27 16 37 16 43 21 C50 28 47 46 32 52 Z" fill="#e85869" stroke="#6b1d26" stroke-width="2"/><path d="M22 20 Q32 25 42 20 L37 14 L32 19 L27 14 Z" fill="#6fa168" stroke="#3d5e39" stroke-width="1.5"/><circle cx="27" cy="30" r="1.4" fill="#ffe8c2"/><circle cx="37" cy="30" r="1.4" fill="#ffe8c2"/><circle cx="32" cy="38" r="1.4" fill="#ffe8c2"/>') },
  { id: 'macaron', cat: 'Tea & Treats', label: 'Pink Macaron', svg: s('<ellipse cx="32" cy="25" rx="19" ry="9" fill="#f7b7c8" stroke="#9e4259" stroke-width="2"/><rect x="14" y="29" width="36" height="6" rx="3" fill="#fff8f2" stroke="#9e4259" stroke-width="1.5"/><ellipse cx="32" cy="40" rx="19" ry="8" fill="#f7b7c8" stroke="#9e4259" stroke-width="2"/>') },
  { id: 'icecream', cat: 'Tea & Treats', label: 'Gelato Cone', svg: s('<polygon points="22,34 42,34 32,56" fill="#e6be8a" stroke="#7a5126" stroke-width="2" stroke-linejoin="round"/><circle cx="27" cy="28" r="9" fill="#f7c4d2" stroke="#9e4259" stroke-width="1.8"/><circle cx="37" cy="28" r="9" fill="#fff5d6" stroke="#8a6c34" stroke-width="1.8"/><circle cx="32" cy="18" r="9" fill="#b7d9b0" stroke="#476e40" stroke-width="1.8"/>') },
  { id: 'donut', cat: 'Tea & Treats', label: 'Berry Donut', svg: s('<circle cx="32" cy="32" r="20" fill="#e2b483" stroke="#6e441e" stroke-width="2"/><path d="M12 32 A20 20 0 0 1 52 32 Q44 37 38 32 Q32 39 25 32 Q18 37 12 32 Z" fill="#f6a7bc"/><circle cx="32" cy="32" r="6.5" fill="#fff" stroke="#6e441e" stroke-width="1.8"/>') },
  { id: 'boba', cat: 'Tea & Treats', label: 'Milk Tea', svg: s('<path d="M20 22 L44 22 L41 52 Q32 55 23 52 Z" fill="#ebd3b5" stroke="#5a3e28" stroke-width="2"/><path d="M18 22 A14 10 0 0 1 46 22 Z" fill="#fff"/><line x1="32" y1="8" x2="32" y2="30" stroke="#d95f7c" stroke-width="4" stroke-linecap="round"/><circle cx="27" cy="48" r="2.2" fill="#3a2f2a"/><circle cx="33" cy="49" r="2.2" fill="#3a2f2a"/><circle cx="37" cy="46" r="2.2" fill="#3a2f2a"/>') },

  // --- NATURE & FLOWERS (10) ---
  { id: 'sakura', cat: 'Nature', label: 'Sakura', svg: s('<g fill="#f7c4d2" stroke="#b0566e" stroke-width="1.3"><circle cx="32" cy="18" r="9"/><circle cx="45" cy="27" r="9"/><circle cx="40" cy="43" r="9"/><circle cx="24" cy="43" r="9"/><circle cx="19" cy="27" r="9"/></g><circle cx="32" cy="32" r="6" fill="#ffd97a"/>') },
  { id: 'daisy', cat: 'Nature', label: 'White Daisy', svg: s('<g fill="#fff" stroke="#8a7f70" stroke-width="1.3"><ellipse cx="32" cy="16" rx="5.5" ry="10"/><ellipse cx="32" cy="48" rx="5.5" ry="10"/><ellipse cx="16" cy="32" rx="10" ry="5.5"/><ellipse cx="48" cy="32" rx="10" ry="5.5"/><ellipse cx="21" cy="21" rx="6" ry="9" transform="rotate(-45 21 21)"/><ellipse cx="43" cy="43" rx="6" ry="9" transform="rotate(-45 43 43)"/><ellipse cx="43" cy="21" rx="6" ry="9" transform="rotate(45 43 21)"/><ellipse cx="21" cy="43" rx="6" ry="9" transform="rotate(45 21 43)"/></g><circle cx="32" cy="32" r="7" fill="#f7cf62"/>') },
  { id: 'tulip', cat: 'Nature', label: 'Pink Tulip', svg: s('<path d="M32 54 L32 32" stroke="#5c8a56" stroke-width="3.2" stroke-linecap="round"/><path d="M32 46 Q20 40 16 32 Q25 32 32 42" fill="#7aa670"/><path d="M32 46 Q44 40 48 32 Q39 32 32 42" fill="#7aa670"/><path d="M20 20 Q20 38 32 38 Q44 38 44 20 L38 25 L32 14 L26 25 Z" fill="#f49fb5" stroke="#9e4259" stroke-width="1.8" stroke-linejoin="round"/>') },
  { id: 'rose', cat: 'Nature', label: 'Garden Rose', svg: s('<circle cx="32" cy="28" r="15" fill="#e5637d" stroke="#8a2c40" stroke-width="1.8"/><path d="M24 27 Q32 18 40 27 Q36 37 26 33 Q24 27 32 25 Q36 27 33 31" fill="none" stroke="#ffd8e0" stroke-width="2" stroke-linecap="round"/><path d="M32 43 L32 56" stroke="#5c8a56" stroke-width="3"/>') },
  { id: 'leaf', cat: 'Nature', label: 'Sage Sprig', svg: s('<path d="M18 52 Q30 34 46 14" fill="none" stroke="#5a7d68" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="26" cy="38" rx="9" ry="5" transform="rotate(-40 26 38)" fill="#96b8a2"/><ellipse cx="38" cy="30" rx="9" ry="5" transform="rotate(20 38 30)" fill="#96b8a2"/><ellipse cx="34" cy="22" rx="8" ry="4.5" transform="rotate(-45 34 22)" fill="#7fa38c"/>') },
  { id: 'clover', cat: 'Nature', label: 'Lucky Clover', svg: s('<path d="M32 34 L34 55" stroke="#4f7d49" stroke-width="2.5" stroke-linecap="round"/><g fill="#7bb074" stroke="#41693b" stroke-width="1.5"><circle cx="24" cy="24" r="9"/><circle cx="40" cy="24" r="9"/><circle cx="24" cy="36" r="9"/><circle cx="40" cy="36" r="9"/></g>') },
  { id: 'butterfly', cat: 'Nature', label: 'Butterfly', svg: s('<path d="M31 32 Q12 10 14 28 Q16 38 31 34" fill="#f7c4d2" stroke="#9e4259" stroke-width="1.8"/><path d="M33 32 Q52 10 50 28 Q48 38 33 34" fill="#f7c4d2" stroke="#9e4259" stroke-width="1.8"/><path d="M31 35 Q16 40 20 50 Q28 52 31 38" fill="#fce1e8" stroke="#9e4259" stroke-width="1.6"/><path d="M33 35 Q48 40 44 50 Q36 52 33 38" fill="#fce1e8" stroke="#9e4259" stroke-width="1.6"/><rect x="30.5" y="22" width="3" height="22" rx="2" fill="#3a2f2a"/>') },
  { id: 'mushroom', cat: 'Nature', label: 'Toadstool', svg: s('<rect x="25" y="34" width="14" height="20" rx="4" fill="#f6ead7" stroke="#5a3e28" stroke-width="2"/><path d="M10 36 A22 20 0 0 1 54 36 Z" fill="#d94e4e" stroke="#6b1d14" stroke-width="2"/><circle cx="23" cy="27" r="4" fill="#fff"/><circle cx="38" cy="24" r="3.5" fill="#fff"/><circle cx="44" cy="31" r="2.5" fill="#fff"/>') },
  { id: 'cloud', cat: 'Nature', label: 'Fluffy Cloud', svg: s('<path d="M18 44 H46 A10 10 0 0 0 46 24 A13 13 0 0 0 22 22 A11 11 0 0 0 18 44 Z" fill="#fff" stroke="#8fa3b0" stroke-width="2"/>') },
  { id: 'rainbow', cat: 'Nature', label: 'Pastel Rainbow', svg: s('<path d="M10 46 A22 22 0 0 1 54 46" fill="none" stroke="#f49fb5" stroke-width="5" stroke-linecap="round"/><path d="M16 46 A16 16 0 0 1 48 46" fill="none" stroke="#f9d876" stroke-width="5" stroke-linecap="round"/><path d="M22 46 A10 10 0 0 1 42 46" fill="none" stroke="#96c4a8" stroke-width="5" stroke-linecap="round"/>') },

  // --- SPARKLES, STARS & STATIONERY (14) ---
  { id: 'star-gold', cat: 'Sparkles', label: 'Gold Star', svg: s('<polygon points="32,8 39,24 56,26 43,38 47,55 32,46 17,55 21,38 8,26 25,24" fill="#f7d56c" stroke="#946e1c" stroke-width="2" stroke-linejoin="round"/>') },
  { id: 'sparkles', cat: 'Sparkles', label: 'Sparkles', svg: s('<path d="M26 10 L30 24 L44 28 L30 32 L26 46 L22 32 L8 28 L22 24 Z" fill="#f7d56c" stroke="#946e1c" stroke-width="1.5" stroke-linejoin="round"/><path d="M48 36 L50 43 L57 45 L50 47 L48 54 L46 47 L39 45 L46 43 Z" fill="#f6adc0"/>') },
  { id: 'moon', cat: 'Sparkles', label: 'Crescent Moon', svg: s('<path d="M40 12 A20 20 0 1 0 50 44 A15 15 0 1 1 40 12 Z" fill="#f9df86" stroke="#946e1c" stroke-width="2" stroke-linejoin="round"/>') },
  { id: 'sparkle-pink', cat: 'Sparkles', label: 'Pink Twinkle', svg: s('<path d="M32 8 Q34 28 54 32 Q34 36 32 56 Q30 36 10 32 Q30 28 32 8 Z" fill="#f6adc0" stroke="#9e4259" stroke-width="1.6"/>') },
  { id: 'note-1', cat: 'Sparkles', label: 'Music Note', svg: s('<path d="M24 44 L24 16 L46 12 L46 40" fill="none" stroke="#c84231" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="19" cy="44" rx="7" ry="5" fill="#c84231"/><ellipse cx="41" cy="40" rx="7" ry="5" fill="#c84231"/>') },
  { id: 'house', cat: 'Sparkles', label: 'Cat House', svg: s('<polygon points="10,32 32,12 54,32" fill="#c84231" stroke="#3a2f2a" stroke-width="2" stroke-linejoin="round"/><rect x="16" y="32" width="32" height="22" fill="#fff5e6" stroke="#3a2f2a" stroke-width="2"/><rect x="27" y="40" width="10" height="14" fill="#6a8e7a" stroke="#3a2f2a" stroke-width="1.6"/>') },
  { id: 'book-mini', cat: 'Sparkles', label: 'Little Diary', svg: s('<rect x="14" y="10" width="36" height="44" rx="4" fill="#c84231" stroke="#6b1d14" stroke-width="2"/><rect x="22" y="18" width="20" height="10" rx="2" fill="#fbf7ec"/><line x1="20" y1="10" x2="20" y2="54" stroke="#6b1d14" stroke-width="2"/>') },
  { id: 'camera', cat: 'Sparkles', label: 'Film Camera', svg: s('<rect x="10" y="20" width="44" height="28" rx="5" fill="#f7e8ec" stroke="#3a2f2a" stroke-width="2"/><rect x="22" y="14" width="16" height="7" rx="2" fill="#f49fb5" stroke="#3a2f2a" stroke-width="1.8"/><circle cx="32" cy="34" r="9" fill="#4a5a50" stroke="#3a2f2a" stroke-width="2"/><circle cx="32" cy="34" r="4" fill="#9fb5a9"/>') },
  { id: 'gift', cat: 'Sparkles', label: 'Gift Box', svg: s('<rect x="14" y="24" width="36" height="28" rx="3" fill="#f7c4d2" stroke="#8f3d52" stroke-width="2"/><rect x="11" y="18" width="42" height="8" rx="2" fill="#f49fb5" stroke="#8f3d52" stroke-width="2"/><rect x="29" y="18" width="6" height="34" fill="#c84231"/>') },
  { id: 'balloon', cat: 'Sparkles', label: 'Pink Balloon', svg: s('<ellipse cx="32" cy="24" rx="14" ry="17" fill="#f6adc0" stroke="#9e4259" stroke-width="2"/><path d="M32 41 Q26 48 32 54" fill="none" stroke="#9e4259" stroke-width="1.6"/>') },
  { id: 'stamp-ok', cat: 'Sparkles', label: 'Good Day', svg: s('<rect x="6" y="18" width="52" height="28" rx="6" fill="#fff5f7" stroke="#c84231" stroke-width="2" stroke-dasharray="4 2"/><text x="32" y="36" text-anchor="middle" font-size="10.5" font-weight="700" fill="#c84231" font-family="serif">GOOD DAY</text>') },
  { id: 'stamp-love', cat: 'Sparkles', label: 'Loved', svg: s('<rect x="8" y="18" width="48" height="28" rx="14" fill="#f7d6df" stroke="#9e4259" stroke-width="2"/><text x="32" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="#9e4259" font-family="serif" font-style="italic">loved ♥</text>') },
  { id: 'stamp-2027', cat: 'Sparkles', label: '2027 Seal', svg: s('<circle cx="32" cy="32" r="22" fill="#f6f1e4" stroke="#6a8e7a" stroke-width="2.2"/><text x="32" y="36" text-anchor="middle" font-size="12" font-weight="700" fill="#4f6d5c" font-family="serif">2027</text>') },
  { id: 'stamp-bday', cat: 'Sparkles', label: 'Dec 28', svg: s('<rect x="6" y="16" width="52" height="32" rx="6" fill="#fff0f4" stroke="#c84231" stroke-width="2"/><text x="32" y="30" text-anchor="middle" font-size="8.5" font-weight="700" fill="#c84231" font-family="sans-serif">HAPPY BDAY</text><text x="32" y="42" text-anchor="middle" font-size="9.5" font-weight="700" fill="#8f3d52" font-family="serif">DEC 28</text>') }
];

// Assign tactile physical finishes (glossy vinyl, matte paper, translucent washi) to all 100 stickers
function withFinish(list) {
  return list.map((item, idx) => {
    if (item.finish) return item;
    let finish = 'matte';
    if (item.id.includes('stamp') || item.id.includes('wax') || item.id.includes('leaf') || item.id.includes('sakura') || item.id.includes('lavender') || item.id.includes('cloud')) {
      finish = 'washi';
    } else if (item.cat === 'Pink' || item.cat === 'Sparkles' || item.cat === 'Cats' || idx % 3 === 0) {
      finish = 'glossy';
    }
    return { ...item, finish };
  });
}

export const STICKERS = withFinish([...BASE_STICKERS, ...WORLD_STICKERS]);

// 22 original cute photo frame styles + 78 new themed frames = 100 total
const BASE_FRAMES = [
  { id: 'polaroid', theme: 'Pink', name: 'Cream Polaroid', caption: true },
  { id: 'polaroid-pink', theme: 'Pink', name: 'Blush Polaroid', caption: true },
  { id: 'polaroid-cherry', theme: 'Pink', name: 'Cherry Check', caption: true },
  { id: 'polaroid-bows', theme: 'Pink', name: 'Coquette Bows', caption: true },
  { id: 'washi-pink', theme: 'Pink', name: 'Pink Washi', caption: false },
  { id: 'washi-floral', theme: 'Pink', name: 'Floral Washi', caption: false },
  { id: 'washi-mint', theme: 'Japanese', name: 'Sage Washi', caption: false },
  { id: 'washi-corners', theme: 'Pink', name: 'Corner Tapes', caption: false },
  { id: 'stamp', theme: 'European', name: 'Vintage Stamp', caption: false },
  { id: 'stamp-pink', theme: 'Pink', name: 'Pink Airmail', caption: false },
  { id: 'scalloped', theme: 'Pink', name: 'Pink Lace', caption: false },
  { id: 'scalloped-cream', theme: 'European', name: 'Cream Doily', caption: false },
  { id: 'arch', theme: 'European', name: 'Dollhouse Arch', caption: false },
  { id: 'heart-frame', theme: 'Pink', name: 'Sweetheart', caption: false },
  { id: 'filmstrip', theme: 'American', name: '35mm Film', caption: false },
  { id: 'ticket', theme: 'American', name: 'Cinema Ticket', caption: false },
  { id: 'notebook', theme: 'Japanese', name: 'Torn Grid', caption: false },
  { id: 'ribbon-bow', theme: 'Pink', name: 'Satin Bow Top', caption: false },
  { id: 'sparkle-aura', theme: 'Pink', name: 'Pink Glow', caption: false },
  { id: 'double-stitch', theme: 'Japanese', name: 'Stitched Red', caption: false },
  { id: 'checkered', theme: 'American', name: 'Picnic Check', caption: false },
  { id: 'free', theme: 'Japanese', name: 'Soft Minimal', caption: false }
];

// Enrich all 100 frames with physical scrapbook attachments & surface treatments
function withPhysicalDetails(list) {
  return list.map((f, idx) => {
    if (f.attach || f.fx) return f;
    const id = f.id;
    let attach = null;
    let fx = null;
    if (id.includes('washi-corner')) attach = 'washi-corners';
    else if (id.includes('washi')) attach = 'washi';
    else if (id.includes('bow')) attach = 'bow';
    else if (id.includes('wax') || id.includes('paris') || id.includes('victorian') || id.includes('venetian') || id.includes('royal') || id.includes('love-note')) attach = 'wax';
    else if (id.includes('notebook') || id.includes('kraft') || id.includes('library') || id.includes('shoji') || id.includes('linen')) attach = 'clip';
    else if (id.includes('roadtrip') || id.includes('diner') || id.includes('varsity') || id.includes('kyoto') || id.includes('jaipur')) attach = 'pin';
    else if (id.includes('antique') || id.includes('tuscany') || id.includes('sumi') || id.includes('denim') || id.includes('french')) attach = 'mounts';
    else if (id.includes('polaroid') || id.includes('instax')) attach = idx % 2 === 0 ? 'washi-top-mini' : null;

    if (id.includes('film') || id.includes('retro') || id.includes('california') || id.includes('sunset') || id.includes('saffron') || id.includes('caramel')) fx = 'lightleak';
    else if (id.includes('gold') || id.includes('kinpaku') || id.includes('kundan') || id.includes('gilded')) fx = 'foil';
    else if (id.includes('stamp') || id.includes('ticket') || id.includes('bandhani')) fx = 'deckled';
    return { ...f, attach, fx };
  });
}

export const PHOTO_STYLES = withPhysicalDetails([...BASE_FRAMES, ...WORLD_FRAMES]);
