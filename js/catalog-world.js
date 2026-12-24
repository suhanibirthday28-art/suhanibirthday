// Additional 46 themed stickers (total 100) & 78 themed photo frames (total 100)
// Themes: Japanese, Indian, American, European (all original 54 pink stickers + 22 frames stay intact!)

const s = (inner) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

export const WORLD_STICKERS = [
  // --- JAPANESE (12) ---
  { id: 'jp-torii', cat: 'Japanese', label: 'Torii Gate', svg: s('<rect x="10" y="14" width="44" height="5" rx="2" fill="#c83e2b"/><rect x="14" y="24" width="36" height="4" fill="#c83e2b"/><rect x="18" y="18" width="5" height="36" fill="#b53322"/><rect x="41" y="18" width="5" height="36" fill="#b53322"/><rect x="29" y="18" width="6" height="8" fill="#2f2925"/>') },
  { id: 'jp-fuji', cat: 'Japanese', label: 'Mt. Fuji', svg: s('<polygon points="8,50 28,18 36,18 56,50" fill="#5e7fa0" stroke="#2d4359" stroke-width="1.8" stroke-linejoin="round"/><polygon points="22,27 28,18 36,18 42,27 37,25 32,29 27,25" fill="#fff"/>') },
  { id: 'jp-daruma', cat: 'Japanese', label: 'Daruma', svg: s('<circle cx="32" cy="34" r="21" fill="#d63f2e" stroke="#6b1d14" stroke-width="2"/><ellipse cx="32" cy="27" rx="13" ry="8" fill="#fff5e6"/><circle cx="26" cy="27" r="3.5" fill="#2f2925"/><circle cx="38" cy="27" r="3.5" fill="#fff" stroke="#2f2925" stroke-width="1.5"/><path d="M24 44 Q32 48 40 44" fill="none" stroke="#f2cf66" stroke-width="2.5" stroke-linecap="round"/>') },
  { id: 'jp-onigiri', cat: 'Japanese', label: 'Onigiri', svg: s('<path d="M32 12 L52 46 Q53 51 47 51 L17 51 Q11 51 12 46 Z" fill="#fffdf8" stroke="#3a2f2a" stroke-width="2" stroke-linejoin="round"/><rect x="22" y="37" width="20" height="14" rx="2" fill="#2f3a32"/><circle cx="26" cy="29" r="1.8" fill="#3a2f2a"/><circle cx="38" cy="29" r="1.8" fill="#3a2f2a"/>') },
  { id: 'jp-dango', cat: 'Japanese', label: 'Hanami Dango', svg: s('<line x1="14" y1="50" x2="50" y2="14" stroke="#9e7850" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="40" r="8" fill="#9bc49a" stroke="#476e40" stroke-width="1.6"/><circle cx="33" cy="31" r="8" fill="#fffaf4" stroke="#8a7f70" stroke-width="1.6"/><circle cx="42" cy="22" r="8" fill="#f7b7c8" stroke="#9e4259" stroke-width="1.6"/>') },
  { id: 'jp-fan', cat: 'Japanese', label: 'Folding Fan', svg: s('<path d="M32 48 L10 26 A30 30 0 0 1 54 26 Z" fill="#f9d8e0" stroke="#9e4259" stroke-width="1.8"/><path d="M32 48 L19 20 M32 48 L32 18 M32 48 L45 20" stroke="#9e4259" stroke-width="1" opacity=".6"/><circle cx="32" cy="32" r="5" fill="#d94e4e"/>') },
  { id: 'jp-crane', cat: 'Japanese', label: 'Paper Crane', svg: s('<polygon points="8,30 28,26 42,10 38,32 56,28 36,42 26,52 24,38" fill="#f6c4d2" stroke="#8f3d52" stroke-width="1.6" stroke-linejoin="round"/>') },
  { id: 'jp-lantern', cat: 'Japanese', label: 'Paper Lantern', svg: s('<line x1="32" y1="6" x2="32" y2="14" stroke="#3a2f2a" stroke-width="2"/><ellipse cx="32" cy="33" rx="15" ry="18" fill="#d94a38" stroke="#6b1d14" stroke-width="2"/><path d="M18 26 Q32 30 46 26 M17 34 Q32 38 47 34 M19 42 Q32 46 45 42" fill="none" stroke="#ffdfba" stroke-width="1.2"/><rect x="25" y="13" width="14" height="4" fill="#2f2925"/><rect x="25" y="49" width="14" height="4" fill="#2f2925"/>') },
  { id: 'jp-koi', cat: 'Japanese', label: 'Koi Fish', svg: s('<path d="M16 40 Q26 16 46 18 Q48 36 28 44 Z" fill="#e86f4c" stroke="#8c361e" stroke-width="1.8"/><polygon points="16,40 8,48 18,50" fill="#f4b39c" stroke="#8c361e" stroke-width="1.5"/><circle cx="39" cy="24" r="2" fill="#2f2925"/><circle cx="28" cy="30" r="4" fill="#fff" opacity=".8"/>') },
  { id: 'jp-neko', cat: 'Japanese', label: 'Lucky Cat', svg: s('<circle cx="32" cy="34" r="17" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><polygon points="17,24 16,10 27,20" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><polygon points="47,24 48,10 37,20" fill="#fff" stroke="#3a2f2a" stroke-width="2"/><rect x="19" y="43" width="26" height="5" rx="2.5" fill="#c83e2b"/><circle cx="32" cy="48" r="4" fill="#f2cf66" stroke="#8a6423" stroke-width="1.4"/><circle cx="26" cy="32" r="2" fill="#2f2925"/><circle cx="38" cy="32" r="2" fill="#2f2925"/>') },
  { id: 'jp-ramen', cat: 'Japanese', label: 'Ramen Bowl', svg: s('<path d="M12 32 H52 Q50 52 32 52 Q14 52 12 32 Z" fill="#c83e2b" stroke="#6b1d14" stroke-width="2"/><ellipse cx="32" cy="32" rx="20" ry="6" fill="#f6d899" stroke="#6b1d14" stroke-width="1.5"/><circle cx="26" cy="31" r="4" fill="#fff"/><circle cx="26" cy="31" r="2" fill="#f2a93b"/><line x1="36" y1="12" x2="48" y2="28" stroke="#6b4423" stroke-width="2.5" stroke-linecap="round"/>') },
  { id: 'jp-stamp', cat: 'Japanese', label: 'Hanko Seal', svg: s('<circle cx="32" cy="32" r="21" fill="none" stroke="#c83e2b" stroke-width="3"/><text x="32" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="#c83e2b" font-family="serif">福</text>') },

  // --- INDIAN (12) ---
  { id: 'in-diya', cat: 'Indian', label: 'Diya Lamp', svg: s('<path d="M10 38 Q32 58 54 38 Q42 32 32 36 Q22 32 10 38 Z" fill="#d97b38" stroke="#6e3614" stroke-width="2"/><path d="M32 34 Q22 20 32 10 Q42 20 32 34 Z" fill="#f9a826"/><path d="M32 31 Q27 22 32 16 Q37 22 32 31 Z" fill="#fff2a6"/>') },
  { id: 'in-lotus', cat: 'Indian', label: 'Lotus', svg: s('<path d="M32 14 Q42 30 32 48 Q22 30 32 14 Z" fill="#f49fb5" stroke="#9e4259" stroke-width="1.6"/><path d="M18 22 Q30 30 32 48 Q16 42 18 22 Z" fill="#f7c4d2" stroke="#9e4259" stroke-width="1.6"/><path d="M46 22 Q34 30 32 48 Q48 42 46 22 Z" fill="#f7c4d2" stroke="#9e4259" stroke-width="1.6"/><path d="M10 34 Q24 38 32 48 Q14 50 10 34 Z" fill="#e87996" stroke="#8a2c40" stroke-width="1.5"/><path d="M54 34 Q40 38 32 48 Q50 50 54 34 Z" fill="#e87996" stroke="#8a2c40" stroke-width="1.5"/>') },
  { id: 'in-marigold', cat: 'Indian', label: 'Marigold', svg: s('<circle cx="32" cy="32" r="20" fill="#f28c28"/><circle cx="32" cy="32" r="15" fill="#f7ab31"/><circle cx="32" cy="32" r="10" fill="#fcc744"/><circle cx="32" cy="32" r="5" fill="#d96b14"/>') },
  { id: 'in-mandala', cat: 'Indian', label: 'Mandala', svg: s('<circle cx="32" cy="32" r="22" fill="#fff6eb" stroke="#b5523b" stroke-width="2"/><circle cx="32" cy="32" r="15" fill="none" stroke="#d99438" stroke-width="2" stroke-dasharray="4 3"/><circle cx="32" cy="32" r="8" fill="#e87996" stroke="#7d2b40" stroke-width="1.6"/><circle cx="32" cy="32" r="3" fill="#f9d876"/>') },
  { id: 'in-peacock', cat: 'Indian', label: 'Peacock Feather', svg: s('<path d="M32 54 Q30 34 32 10" stroke="#2f5d46" stroke-width="2.2"/><ellipse cx="32" cy="24" rx="14" ry="18" fill="#3a8a78"/><ellipse cx="32" cy="24" rx="9" ry="12" fill="#f2b84b"/><ellipse cx="32" cy="24" rx="6" ry="8" fill="#1e4b8a"/><circle cx="32" cy="24" r="3" fill="#13294b"/>') },
  { id: 'in-jhumka', cat: 'Indian', label: 'Jhumka', svg: s('<circle cx="32" cy="14" r="5" fill="#e6b84c" stroke="#7a5812" stroke-width="1.6"/><path d="M18 38 Q32 14 46 38 Z" fill="#e6b84c" stroke="#7a5812" stroke-width="1.8"/><circle cx="20" cy="43" r="2.5" fill="#fff"/><circle cx="26" cy="45" r="2.5" fill="#fff"/><circle cx="32" cy="46" r="2.5" fill="#fff"/><circle cx="38" cy="45" r="2.5" fill="#fff"/><circle cx="44" cy="43" r="2.5" fill="#fff"/>') },
  { id: 'in-chai', cat: 'Indian', label: 'Kulhad Chai', svg: s('<path d="M18 22 H46 L42 50 Q32 54 22 50 Z" fill="#c97d4c" stroke="#6e3a1c" stroke-width="2"/><ellipse cx="32" cy="22" rx="14" ry="4" fill="#a8683a"/><path d="M26 15 Q28 10 26 7 M34 15 Q36 10 34 7" fill="none" stroke="#9e8e7e" stroke-width="1.8" stroke-linecap="round"/>') },
  { id: 'in-paisley', cat: 'Indian', label: 'Paisley', svg: s('<path d="M36 12 Q52 24 44 42 Q32 56 18 44 Q10 32 24 22 Q34 16 36 12 Z" fill="#d94e6f" stroke="#7a1d35" stroke-width="2"/><circle cx="28" cy="36" r="6" fill="#f9d876"/><circle cx="28" cy="36" r="2.5" fill="#c83e2b"/>') },
  { id: 'in-rangoli', cat: 'Indian', label: 'Rangoli', svg: s('<polygon points="32,8 56,32 32,56 8,32" fill="#f7c4d2" stroke="#b53355" stroke-width="2"/><polygon points="32,16 48,32 32,48 16,32" fill="#f9d876" stroke="#b56f14" stroke-width="1.8"/><circle cx="32" cy="32" r="6" fill="#3a8a78"/>') },
  { id: 'in-elephant', cat: 'Indian', label: 'Royal Elephant', svg: s('<circle cx="32" cy="34" r="16" fill="#8fa3ad" stroke="#3a4c54" stroke-width="2"/><ellipse cx="15" cy="34" rx="7" ry="12" fill="#8fa3ad" stroke="#3a4c54" stroke-width="2"/><ellipse cx="49" cy="34" rx="7" ry="12" fill="#8fa3ad" stroke="#3a4c54" stroke-width="2"/><path d="M32 38 Q32 54 40 52" fill="none" stroke="#8fa3ad" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="24" r="3" fill="#c83e2b"/>') },
  { id: 'in-garland', cat: 'Indian', label: 'Toran', svg: s('<path d="M6 16 Q32 42 58 16" fill="none" stroke="#4f7d49" stroke-width="3"/><circle cx="14" cy="22" r="5" fill="#f28c28"/><circle cx="23" cy="28" r="5" fill="#fcc744"/><circle cx="32" cy="30" r="6" fill="#c83e2b"/><circle cx="41" cy="28" r="5" fill="#fcc744"/><circle cx="50" cy="22" r="5" fill="#f28c28"/>') },
  { id: 'in-bindi', cat: 'Indian', label: 'Festive Seal', svg: s('<circle cx="32" cy="32" r="19" fill="#c83e2b" stroke="#f2cf66" stroke-width="3"/><circle cx="32" cy="32" r="6" fill="#f9df86"/>') },

  // --- AMERICAN (11) ---
  { id: 'us-milkshake', cat: 'American', label: 'Diner Shake', svg: s('<path d="M22 26 H42 L38 54 H26 Z" fill="#f6adc0" stroke="#7a2a3d" stroke-width="2"/><path d="M18 26 Q32 10 46 26 Z" fill="#fff"/><circle cx="32" cy="14" r="5" fill="#d93f3f"/><line x1="36" y1="6" x2="33" y2="24" stroke="#c83e2b" stroke-width="2.5"/>') },
  { id: 'us-vinyl', cat: 'American', label: 'Vinyl Record', svg: s('<circle cx="32" cy="32" r="22" fill="#262322"/><circle cx="32" cy="32" r="16" fill="none" stroke="#4a4442" stroke-width="1"/><circle cx="32" cy="32" r="8" fill="#d94e4e"/><circle cx="32" cy="32" r="2.2" fill="#fff"/>') },
  { id: 'us-cassette', cat: 'American', label: 'Mixtape', svg: s('<rect x="8" y="16" width="48" height="32" rx="4" fill="#f4b8c8" stroke="#6b2b3d" stroke-width="2"/><rect x="14" y="22" width="36" height="14" rx="2" fill="#fff"/><circle cx="24" cy="29" r="4" fill="#2f2925"/><circle cx="40" cy="29" r="4" fill="#2f2925"/>') },
  { id: 'us-roller', cat: 'American', label: 'Roller Skate', svg: s('<path d="M16 18 H34 L36 38 H50 Q52 46 44 46 H16 Z" fill="#fff" stroke="#3a2f2a" stroke-width="2" stroke-linejoin="round"/><circle cx="22" cy="51" r="4.5" fill="#f49fb5" stroke="#6b2b3d" stroke-width="1.5"/><circle cx="44" cy="51" r="4.5" fill="#f49fb5" stroke="#6b2b3d" stroke-width="1.5"/>') },
  { id: 'us-sunflower', cat: 'American', label: 'Sunflower', svg: s('<g fill="#f7c83b" stroke="#b57a10" stroke-width="1.2"><circle cx="32" cy="14" r="6"/><circle cx="32" cy="50" r="6"/><circle cx="14" cy="32" r="6"/><circle cx="50" cy="32" r="6"/><circle cx="20" cy="20" r="6"/><circle cx="44" cy="44" r="6"/><circle cx="44" cy="20" r="6"/><circle cx="20" cy="44" r="6"/></g><circle cx="32" cy="32" r="11" fill="#5e3a1c"/>') },
  { id: 'us-coffee', cat: 'American', label: 'Iced Coffee', svg: s('<path d="M20 22 H44 L40 52 H24 Z" fill="#b8845a" stroke="#4f331c" stroke-width="2"/><rect x="17" y="18" width="30" height="5" rx="2.5" fill="#fff" stroke="#4f331c" stroke-width="1.6"/><line x1="34" y1="8" x2="32" y2="26" stroke="#c83e2b" stroke-width="3" stroke-linecap="round"/>') },
  { id: 'us-soda', cat: 'American', label: 'Cherry Soda', svg: s('<rect x="20" y="16" width="24" height="36" rx="4" fill="#d94141" stroke="#6b1d14" stroke-width="2"/><rect x="20" y="28" width="24" height="10" fill="#fff"/><text x="32" y="36" text-anchor="middle" font-size="7" font-weight="700" fill="#c83e2b">POP</text>') },
  { id: 'us-pennant', cat: 'American', label: 'Lucky Banner', svg: s('<polygon points="10,16 54,32 10,48" fill="#1f3b6b" stroke="#10203a" stroke-width="2" stroke-linejoin="round"/><text x="26" y="35" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">YAY!</text>') },
  { id: 'us-pizza', cat: 'American', label: 'Pizza Slice', svg: s('<polygon points="32,12 52,48 12,48" fill="#f7ca57" stroke="#9e6d14" stroke-width="2" stroke-linejoin="round"/><path d="M12 48 Q32 56 52 48" fill="none" stroke="#c98038" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="32" r="4" fill="#c83e2b"/><circle cx="24" cy="42" r="3.5" fill="#c83e2b"/><circle cx="39" cy="41" r="3.5" fill="#c83e2b"/>') },
  { id: 'us-lightning', cat: 'American', label: 'Retro Zap', svg: s('<polygon points="36,8 14,36 30,36 26,56 50,28 34,28" fill="#f9d84b" stroke="#8a6412" stroke-width="2" stroke-linejoin="round"/>') },
  { id: 'us-boot', cat: 'American', label: 'Cowboy Boot', svg: s('<path d="M22 14 H36 V38 Q48 38 50 48 H18 V38 H22 Z" fill="#a85c3a" stroke="#4f2614" stroke-width="2" stroke-linejoin="round"/>') },

  // --- EUROPEAN (11) ---
  { id: 'eu-eiffel', cat: 'European', label: 'Eiffel Tower', svg: s('<path d="M32 8 L22 52 H27 L32 34 L37 52 H42 Z" fill="#5e544d" stroke="#2f2925" stroke-width="1.6" stroke-linejoin="round"/><line x1="20" y1="38" x2="44" y2="38" stroke="#2f2925" stroke-width="2.5"/><line x1="24" y1="24" x2="40" y2="24" stroke="#2f2925" stroke-width="2"/>') },
  { id: 'eu-balloon', cat: 'European', label: 'Hot Air Balloon', svg: s('<ellipse cx="32" cy="24" rx="16" ry="17" fill="#f49fb5" stroke="#8f3d52" stroke-width="1.8"/><path d="M26 8 Q32 24 26 40 M38 8 Q32 24 38 40" fill="none" stroke="#fff" stroke-width="2"/><rect x="26" y="45" width="12" height="9" rx="2" fill="#b8845a" stroke="#5a3e28" stroke-width="1.6"/>') },
  { id: 'eu-lavender', cat: 'European', label: 'Lavender', svg: s('<path d="M32 54 V14" stroke="#5a7d68" stroke-width="2.4"/><g fill="#a484c4"><ellipse cx="28" cy="18" rx="4" ry="3"/><ellipse cx="36" cy="20" rx="4" ry="3"/><ellipse cx="27" cy="26" rx="4.5" ry="3"/><ellipse cx="37" cy="28" rx="4.5" ry="3"/><ellipse cx="28" cy="34" rx="4" ry="3"/><ellipse cx="36" cy="36" rx="4" ry="3"/></g>') },
  { id: 'eu-olive', cat: 'European', label: 'Olive Branch', svg: s('<path d="M12 50 Q30 34 52 14" fill="none" stroke="#5e7858" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="24" cy="36" rx="8" ry="4" transform="rotate(-40 24 36)" fill="#8ca884"/><ellipse cx="38" cy="28" rx="8" ry="4" transform="rotate(20 38 28)" fill="#8ca884"/><circle cx="30" cy="38" r="4" fill="#4f6647"/>') },
  { id: 'eu-key', cat: 'European', label: 'Vintage Key', svg: s('<circle cx="20" cy="20" r="10" fill="none" stroke="#c99b3b" stroke-width="4"/><line x1="27" y1="27" x2="50" y2="50" stroke="#c99b3b" stroke-width="4" stroke-linecap="round"/><line x1="42" y1="42" x2="48" y2="36" stroke="#c99b3b" stroke-width="4"/>') },
  { id: 'eu-teacup', cat: 'European', label: 'Porcelain Cup', svg: s('<ellipse cx="32" cy="48" rx="22" ry="5" fill="#e6edf2" stroke="#5a768a" stroke-width="1.6"/><path d="M16 26 H46 L43 44 Q32 49 21 44 Z" fill="#fff" stroke="#5a768a" stroke-width="1.8"/><path d="M45 30 Q54 30 51 38 Q48 42 43 40" fill="none" stroke="#5a768a" stroke-width="1.8"/>') },
  { id: 'eu-tile', cat: 'European', label: 'Azulejo Tile', svg: s('<rect x="12" y="12" width="40" height="40" rx="3" fill="#fff" stroke="#2c5f9e" stroke-width="2.5"/><circle cx="32" cy="32" r="11" fill="#4a80c4"/><circle cx="32" cy="32" r="5" fill="#fff"/>') },
  { id: 'eu-wax', cat: 'European', label: 'Wax Seal', svg: s('<circle cx="32" cy="32" r="20" fill="#a82c24" stroke="#6b1a14" stroke-width="2"/><circle cx="32" cy="32" r="14" fill="none" stroke="#e58c84" stroke-width="1.5"/><text x="32" y="38" text-anchor="middle" font-size="18" font-family="serif" font-style="italic" fill="#ffdfda">S</text>') },
  { id: 'eu-airmail', cat: 'European', label: 'Paris Stamp', svg: s('<rect x="10" y="16" width="44" height="32" rx="2" fill="#fbf7ef" stroke="#2c5f9e" stroke-width="2" stroke-dasharray="4 2"/><text x="32" y="35" text-anchor="middle" font-size="9" font-weight="700" fill="#2c5f9e" font-family="serif">PARIS</text>') },
  { id: 'eu-pretzel', cat: 'European', label: 'Pretzel', svg: s('<path d="M16 40 Q12 18 32 22 Q52 18 48 40 Q38 54 32 36 Q26 54 16 40 Z" fill="none" stroke="#b57434" stroke-width="6" stroke-linecap="round"/>') },
  { id: 'eu-quill', cat: 'European', label: 'Quill Pen', svg: s('<path d="M48 12 Q28 16 18 36 L14 52 L28 46 Q46 34 48 12 Z" fill="#f7e6eb" stroke="#8a3d52" stroke-width="1.8"/><line x1="14" y1="52" x2="46" y2="14" stroke="#5a3e28" stroke-width="1.6"/>') }
];

// 78 NEW themed photo frame definitions (combined with existing 22 = 100 total!)
function mkFrames(theme, prefix, list) {
  return list.map(([slug, name, bg, border, radius, pad, caption]) => ({
    id: `${prefix}-${slug}`,
    name,
    theme,
    caption: !!caption,
    css: { bg, border, radius, pad }
  }));
}

export const WORLD_FRAMES = [
  // --- PINK & COQUETTE (18 new) ---
  ...mkFrames('Pink', 'pk', [
    ['rose-gold', 'Rose Gold', 'linear-gradient(135deg,#f6d5dc,#e8b4a0)', '2px solid #d49686', '8px', '6px', false],
    ['petal', 'Petal Soft', '#fff0f5', '2px solid #f4bdd0', '18px', '6px', false],
    ['ballet-pink', 'Ballet Ribbon', '#fdeef3', '2px double #e59ab0', '6px', '7px', true],
    ['strawberry-milk', 'Strawberry Milk', 'repeating-linear-gradient(45deg,#fde3ea 0 8px,#fff 8px 16px)', '1.5px solid #f0b2c3', '6px', '8px', false],
    ['cherry-blossom', 'Blossom Tint', '#fff3f6', '2px dotted #eb9ab2', '12px', '7px', false],
    ['peony', 'Peony Frame', '#f9d4df', '2px solid #d97e99', '10px', '6px', false],
    ['cotton-candy', 'Cotton Candy', 'linear-gradient(135deg,#ffd6e5,#d6ecff)', '2px solid #fff', '12px', '6px', false],
    ['macaron-pink', 'Macaron', '#fce8ee', '3px solid #f3b5c6', '22px', '6px', false],
    ['love-note', 'Love Note', '#fff6f8', '1.5px dashed #d97592', '4px', '7px', true],
    ['pink-grid', 'Pink Grid', 'linear-gradient(#f5ccd8 1px,transparent 1px),linear-gradient(90deg,#f5ccd8 1px,transparent 1px),#fff', '1.5px solid #edb3c4', '4px', '8px', false],
    ['velvet-rose', 'Velvet Rose', '#7c243c', '2px solid #d49aa8', '4px', '7px', false],
    ['sugar-plum', 'Sugar Plum', '#f3e3f5', '2px solid #cca2d1', '10px', '6px', false],
    ['blush-oval', 'Blush Oval', '#fdebf0', '2px solid #eb9ab2', '999px', '8px', false],
    ['pink-linen', 'Pink Linen', '#f9e6ec', '1.5px dashed #c87b92', '3px', '8px', true],
    ['peach-blush', 'Peach Cream', '#fff1e8', '2px solid #f0bfa4', '10px', '6px', false],
    ['rose-tea', 'Rose Tea', '#f7dfe6', '2px solid #d18c9f', '4px', '6px', false],
    ['sweet-dot', 'Polka Blush', 'radial-gradient(#f2b1c2 2px,transparent 2.5px) 0 0/10px 10px #fff7fa', '1.5px solid #e89cb0', '6px', '9px', false],
    ['ribbon-lace', 'Ribbon Lace', '#fff', '3px dotted #f0a1b8', '14px', '7px', false]
  ]),

  // --- JAPANESE (15 new) ---
  ...mkFrames('Japanese', 'jp', [
    ['washi-cream', 'Washi Cream', '#f8f2e4', '1px solid #d8ccb4', '2px', '7px', true],
    ['matcha', 'Matcha Frame', '#e3eee0', '2px solid #8eb086', '6px', '6px', false],
    ['kyoto-red', 'Kyoto Vermilion', '#fffbf7', '2.5px solid #c83e2b', '2px', '6px', false],
    ['indigo-breeze', 'Indigo Dye', '#e9eff5', '2.5px solid #2b4570', '3px', '6px', false],
    ['sakura-paper', 'Sakura Washi', '#fff2f4', '1.5px solid #eab3bf', '3px', '8px', true],
    ['tatami', 'Tatami Border', '#ece5c8', '3px solid #6a7d56', '2px', '6px', false],
    ['seigaiha', 'Wave Blue', '#dce8f2', '2px dashed #4a7096', '6px', '7px', false],
    ['kinpaku', 'Gold Leaf', 'linear-gradient(135deg,#f7e5b0,#d9b45b)', '1.5px solid #9e7a28', '3px', '6px', false],
    ['shoji', 'Shoji Screen', '#fbf8f1', '3px solid #7a5838', '1px', '6px', false],
    ['hanko-red', 'Seal Border', '#fffaf5', '2px double #c83e2b', '3px', '6px', false],
    ['bamboo', 'Bamboo Mist', '#eef2e8', '2px solid #7d966d', '5px', '7px', false],
    ['yuzu', 'Yuzu Yellow', '#fff9e0', '2px solid #e6c656', '8px', '6px', false],
    ['ume', 'Plum Blossom', '#f4e8f0', '2px solid #b57c9c', '8px', '6px', false],
    ['sumi-ink', 'Sumi Ink', '#f6f4ef', '3px solid #2b2927', '1px', '6px', false],
    ['harajuku', 'Soft Pastel', 'linear-gradient(135deg,#fde1ec,#e2f4ee)', '2px solid #fff', '12px', '6px', false]
  ]),

  // --- INDIAN (15 new) ---
  ...mkFrames('Indian', 'in', [
    ['marigold', 'Marigold Gold', '#fff5de', '3px solid #e8962c', '6px', '6px', false],
    ['rani-pink', 'Rani Pink', '#fce1ed', '2.5px solid #c92c6d', '4px', '6px', false],
    ['jaipur-terracotta', 'Jaipur Clay', '#faece4', '2.5px solid #c46a47', '4px', '7px', true],
    ['peacock', 'Peacock Teal', '#e3f2f0', '2.5px solid #1f7a73', '6px', '6px', false],
    ['royal-gold', 'Royal Zari', 'linear-gradient(135deg,#f5dfb0,#cfa042)', '2px solid #7d5814', '4px', '7px', false],
    ['mehndi', 'Mehndi Green', '#e8efe4', '2px dashed #4a6e3d', '6px', '7px', false],
    ['lotus-arch', 'Lotus Arch', '#fff0f5', '2px solid #d46c8e', '999px 999px 8px 8px', '6px', false],
    ['indigo-block', 'Block Print', '#e8eef5', '2px dotted #284b7a', '4px', '8px', false],
    ['saffron', 'Saffron Glow', '#fff0dc', '2.5px solid #d97a26', '5px', '6px', false],
    ['kundan', 'Kundan Trim', '#fff8eb', '3px double #c9972e', '10px', '7px', false],
    ['sindoor', 'Sindoor Red', '#fff4f2', '2.5px solid #b82924', '3px', '6px', false],
    ['bandhani', 'Bandhani Dot', 'radial-gradient(#c92c6d 1.5px,transparent 2px) 0 0/8px 8px #fff5f9', '2px solid #c92c6d', '4px', '8px', false],
    ['udaipur', 'Udaipur White', '#fdfcf8', '2px solid #8a9fb0', '999px 999px 4px 4px', '7px', false],
    ['haldi', 'Haldi Cream', '#fff9e2', '2.5px dashed #d4a11e', '6px', '7px', false],
    ['silk-plum', 'Banarasi Plum', '#f4e8f2', '2.5px solid #7d2e68', '4px', '6px', false]
  ]),

  // --- AMERICAN (15 new) ---
  ...mkFrames('American', 'us', [
    ['diner-red', 'Diner Check', 'repeating-conic-gradient(#fce1e1 0% 25%,#fff 0% 50%) 0 0/10px 10px', '2px solid #c93d2b', '4px', '8px', false],
    ['instax-wide', 'Instant Wide', '#fff', '1px solid #e2ddd3', '2px', '7px 7px 20px', true],
    ['denim', 'Classic Denim', '#e6edf5', '2px dashed #3d5f8c', '4px', '7px', false],
    ['retro-yellow', '70s Sunshine', '#fff4cc', '2.5px solid #d99b26', '8px', '6px', false],
    ['kraft', 'Brown Kraft', '#e6d3b3', '1px solid #b89f78', '2px', '8px', true],
    ['california', 'Sunset Fade', 'linear-gradient(135deg,#ffd5b8,#f6b8c9)', '2px solid #fff', '10px', '6px', false],
    ['varsity', 'Varsity Navy', '#f0f2f7', '3px solid #1f335c', '3px', '6px', false],
    ['soda-pop', 'Cherry Pop', '#fff0f0', '2px solid #d94141', '12px', '6px', false],
    ['roadtrip', 'Road Trip', '#f5f2e8', '2px dashed #7a6c56', '3px', '8px', true],
    ['mint-diner', 'Mint Diner', '#e3f4ef', '2.5px solid #5aa893', '8px', '6px', false],
    ['comic', 'Pop Art', '#fff', '3px solid #262322', '2px', '5px', false],
    ['film-bw', 'Mono Film', '#1f1d1c', '2px solid #3f3b39', '2px', '8px 6px', false],
    ['notebook-us', 'Lined Paper', 'repeating-linear-gradient(#fff 0 11px,#cfe0f2 11px 12px)', '1px solid #cfd8e3', '2px', '8px', false],
    ['starlight', 'Starlight', '#f0f4fa', '2px dotted #4a6fa5', '6px', '7px', false],
    ['caramel', 'Caramel Latte', '#f5e8d7', '2px solid #a87b52', '6px', '7px', false]
  ]),

  // --- EUROPEAN (15 new) ---
  ...mkFrames('European', 'eu', [
    ['paris-cream', 'Parisian Cream', '#faf5eb', '1.5px solid #c9bba2', '2px', '9px', true],
    ['french-blue', 'French Blue', '#eaf0f7', '2px double #3f6394', '3px', '7px', false],
    ['tuscany', 'Tuscan Linen', '#f5ecdf', '2px solid #b58c63', '2px', '8px', true],
    ['provence', 'Provence Lilac', '#f3eff7', '2px solid #9d84b8', '10px', '6px', false],
    ['azulejo', 'Lisbon Tile', '#eef4fa', '2.5px solid #2c5f9e', '3px', '7px', false],
    ['amalfi', 'Amalfi Lemon', '#fffbe6', '2.5px solid #e0be3a', '8px', '6px', false],
    ['victorian', 'Victorian Gold', '#fbf7ee', '3px double #b59247', '4px', '8px', false],
    ['greek-blue', 'Santorini', '#fff', '2.5px solid #2a70b8', '4px', '6px', false],
    ['olive', 'Olive Grove', '#eef2e8', '2px solid #6b8058', '4px', '7px', false],
    ['venetian', 'Venetian Red', '#faf0ee', '2.5px double #9e322a', '4px', '7px', false],
    ['antique', 'Antique Frame', '#ede2ce', '3px solid #8a7352', '3px', '7px', false],
    ['english-rose', 'English Rose', '#fcf0f3', '2px double #c98698', '10px', '7px', false],
    ['nordic', 'Nordic Minimal', '#f6f6f4', '1px solid #d4d4ce', '2px', '9px', false],
    ['library', 'Old Library', '#f2e8da', '2.5px solid #6b4e35', '2px', '7px', false],
    ['gilded-oval', 'Gilded Oval', '#fbf5e8', '2.5px solid #c9a24b', '999px', '8px', false]
  ])
];
