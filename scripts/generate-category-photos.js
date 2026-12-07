const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'public', 'images', 'categories');
fs.mkdirSync(outDir, { recursive: true });

const PRESETS = [
  {
    id: 'general',
    label: 'General',
    bg1: '#10b981',
    bg2: '#0f766e',
    glow: '#a7f3d0',
    art: `
      <rect x="24" y="24" width="32" height="32" rx="9" fill="#ffffff" fill-opacity="0.96"/>
      <rect x="64" y="24" width="32" height="32" rx="9" fill="#a7f3d0"/>
      <rect x="24" y="64" width="32" height="32" rx="9" fill="#a7f3d0"/>
      <circle cx="80" cy="80" r="16" fill="#fde047"/>
      <path d="M80 71 V89 M71 80 H89" stroke="#065f46" stroke-width="4.5" stroke-linecap="round"/>
    `
  },
  {
    id: 'fuel',
    label: 'Fuel',
    bg1: '#ff6b35',
    bg2: '#b91c1c',
    glow: '#fde047',
    art: `
      <rect x="30" y="28" width="44" height="62" rx="8" fill="#ffffff" fill-opacity="0.95"/>
      <rect x="37" y="36" width="30" height="20" rx="4" fill="#ef4444"/>
      <path d="M74 44 L84 34 L90 40 L84 48 L84 74 C84 79 80 83 75 83 L74 83" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="24" y="88" width="56" height="8" rx="4" fill="#fef08a"/>
      <path d="M52 63 C52 63 45 71 45 75 C45 79 48 82 52 82 C56 82 59 79 59 75 C59 71 52 63 52 63 Z" fill="#f97316"/>
    `
  },
  {
    id: 'coffee',
    label: 'Coffee',
    bg1: '#a16207',
    bg2: '#451a03',
    glow: '#fed7aa',
    art: `
      <path d="M40 32 C40 26 44 26 44 20 M56 32 C56 26 60 26 60 20 M72 32 C72 26 76 26 76 20" stroke="#fde68a" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M28 42 H82 V68 C82 82 70 90 55 90 C40 90 28 82 28 68 Z" fill="#ffffff" fill-opacity="0.96"/>
      <path d="M82 48 H90 C96 48 99 53 99 59 C99 65 96 70 90 70 H82" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="55" cy="42" rx="27" ry="6" fill="#92400e"/>
      <rect x="24" y="92" width="64" height="6" rx="3" fill="#fde68a"/>
    `
  },
  {
    id: 'gym',
    label: 'Fitness',
    bg1: '#059669',
    bg2: '#064e3b',
    glow: '#6ee7b7',
    art: `
      <rect x="20" y="42" width="12" height="36" rx="5" fill="#ffffff"/>
      <rect x="34" y="34" width="10" height="52" rx="5" fill="#a7f3d0"/>
      <rect x="44" y="54" width="32" height="12" rx="4" fill="#ffffff"/>
      <rect x="76" y="34" width="10" height="52" rx="5" fill="#a7f3d0"/>
      <rect x="88" y="42" width="12" height="36" rx="5" fill="#ffffff"/>
    `
  },
  {
    id: 'movies',
    label: 'Movies',
    bg1: '#7c3aed',
    bg2: '#3b0764',
    glow: '#f0abfc',
    art: `
      <rect x="22" y="44" width="76" height="50" rx="10" fill="#ffffff" fill-opacity="0.96"/>
      <path d="M22 44 L98 30 L95 44 L22 52 Z" fill="#f5d0fe"/>
      <polygon points="52,58 74,69 52,80" fill="#7c3aed"/>
      <circle cx="34" cy="36" r="4" fill="#3b0764"/>
      <circle cx="52" cy="33" r="4" fill="#3b0764"/>
      <circle cx="70" cy="30" r="4" fill="#3b0764"/>
    `
  },
  {
    id: 'education',
    label: 'Study',
    bg1: '#2563eb',
    bg2: '#1e3a8a',
    glow: '#93c5fd',
    art: `
      <polygon points="60,26 104,48 60,70 16,48" fill="#ffffff"/>
      <path d="M34 57 V78 C34 86 46 92 60 92 C74 92 86 86 86 78 V57" fill="#bfdbfe"/>
      <line x1="98" y1="50" x2="98" y2="78" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>
      <circle cx="98" cy="82" r="5" fill="#fde047"/>
    `
  },
  {
    id: 'fashion',
    label: 'Clothes',
    bg1: '#ec4899',
    bg2: '#831843',
    glow: '#fbcfe8',
    art: `
      <path d="M44 26 L20 40 L30 56 L40 50 V94 H80 V50 L90 56 L100 40 L76 26 C72 34 66 38 60 38 C54 38 48 34 44 26 Z" fill="#ffffff" fill-opacity="0.96"/>
      <circle cx="60" cy="54" r="3.5" fill="#ec4899"/>
      <circle cx="60" cy="68" r="3.5" fill="#ec4899"/>
    `
  },
  {
    id: 'salon',
    label: 'Salon',
    bg1: '#f43f5e',
    bg2: '#881337',
    glow: '#fda4af',
    art: `
      <circle cx="40" cy="80" r="13" fill="none" stroke="#ffffff" stroke-width="6"/>
      <circle cx="80" cy="80" r="13" fill="none" stroke="#ffffff" stroke-width="6"/>
      <line x1="48" y1="70" x2="82" y2="26" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>
      <line x1="72" y1="70" x2="38" y2="26" stroke="#fecdd3" stroke-width="6.5" stroke-linecap="round"/>
      <circle cx="60" cy="54" r="4" fill="#fbbf24"/>
    `
  },
  {
    id: 'gadgets',
    label: 'Gadgets',
    bg1: '#0284c7',
    bg2: '#0f172a',
    glow: '#38bdf8',
    art: `
      <rect x="34" y="20" width="52" height="80" rx="11" fill="#ffffff" fill-opacity="0.96"/>
      <rect x="40" y="30" width="40" height="54" rx="4" fill="#0ea5e9"/>
      <circle cx="60" cy="92" r="3.5" fill="#0f172a"/>
      <rect x="52" y="24" width="16" height="3" rx="1.5" fill="#94a3b8"/>
      <path d="M50 58 L57 65 L72 48" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    `
  },
  {
    id: 'wifi',
    label: 'Mobile/WiFi',
    bg1: '#0d9488',
    bg2: '#134e4a',
    glow: '#5eead4',
    art: `
      <path d="M22 48 C43 28 77 28 98 48" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
      <path d="M35 63 C49 50 71 50 85 63" fill="none" stroke="#99f6e4" stroke-width="7" stroke-linecap="round"/>
      <path d="M48 77 C55 71 65 71 72 77" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
      <circle cx="60" cy="91" r="6.5" fill="#fde047"/>
    `
  },
  {
    id: 'pets',
    label: 'Pets',
    bg1: '#d97706',
    bg2: '#78350f',
    glow: '#fde68a',
    art: `
      <ellipse cx="34" cy="48" rx="9" ry="12" transform="rotate(-18 34 48)" fill="#ffffff"/>
      <ellipse cx="51" cy="36" rx="9" ry="12" transform="rotate(-6 51 36)" fill="#ffffff"/>
      <ellipse cx="69" cy="36" rx="9" ry="12" transform="rotate(6 69 36)" fill="#ffffff"/>
      <ellipse cx="86" cy="48" rx="9" ry="12" transform="rotate(18 86 48)" fill="#ffffff"/>
      <path d="M60 56 C44 56 34 68 38 80 C41 88 49 88 60 85 C71 88 79 88 82 80 C86 68 76 56 60 56 Z" fill="#fef3c7"/>
    `
  },
  {
    id: 'gift',
    label: 'Gifts',
    bg1: '#e11d48',
    bg2: '#4c0519',
    glow: '#fda4af',
    art: `
      <rect x="26" y="52" width="68" height="44" rx="8" fill="#ffffff" fill-opacity="0.96"/>
      <rect x="22" y="38" width="76" height="16" rx="5" fill="#ffe4e6"/>
      <rect x="54" y="38" width="12" height="58" fill="#fbbf24"/>
      <path d="M60 38 C52 24 36 22 36 32 C36 38 48 38 60 38 Z" fill="#fbbf24"/>
      <path d="M60 38 C68 24 84 22 84 32 C84 38 72 38 60 38 Z" fill="#fde047"/>
    `
  },
  {
    id: 'snacks',
    label: 'Snacks',
    bg1: '#ea580c',
    bg2: '#7c2d12',
    glow: '#fdba74',
    art: `
      <path d="M26 70 C26 42 94 42 94 70 Z" fill="#fef08a"/>
      <path d="M28 70 Q38 60 48 70 T68 70 T88 70" fill="none" stroke="#f43f5e" stroke-width="6" stroke-linecap="round"/>
      <rect x="24" y="72" width="72" height="18" rx="8" fill="#ffffff"/>
      <circle cx="60" cy="36" r="8" fill="#ef4444"/>
      <path d="M60 28 C64 22 70 22 72 24" stroke="#22c55e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    `
  },
  {
    id: 'home',
    label: 'Home',
    bg1: '#4f46e5',
    bg2: '#1e1b4b',
    glow: '#a5b4fc',
    art: `
      <rect x="22" y="54" width="76" height="28" rx="10" fill="#ffffff" fill-opacity="0.96"/>
      <rect x="30" y="38" width="60" height="22" rx="8" fill="#c7d2fe"/>
      <rect x="28" y="82" width="8" height="12" rx="3" fill="#fde047"/>
      <rect x="84" y="82" width="8" height="12" rx="3" fill="#fde047"/>
    `
  },
  {
    id: 'vehicle',
    label: 'Service',
    bg1: '#475569',
    bg2: '#0f172a',
    glow: '#94a3b8',
    art: `
      <path d="M84 30 C76 24 64 26 58 34 C54 40 54 46 56 51 L28 79 C24 83 24 89 28 93 C32 97 38 97 42 93 L70 65 C75 67 81 67 87 63 C95 57 97 45 91 37 L79 49 L72 42 Z" fill="#ffffff"/>
      <circle cx="35" cy="86" r="3.5" fill="#0f172a"/>
    `
  },
  {
    id: 'sports',
    label: 'Sports',
    bg1: '#16a34a',
    bg2: '#14532d',
    glow: '#86efac',
    art: `
      <circle cx="60" cy="60" r="36" fill="#ffffff" fill-opacity="0.96"/>
      <polygon points="60,44 74,54 68,70 52,70 46,54" fill="#14532d"/>
      <line x1="60" y1="24" x2="60" y2="44" stroke="#14532d" stroke-width="3.5"/>
      <line x1="74" y1="54" x2="93" y2="48" stroke="#14532d" stroke-width="3.5"/>
      <line x1="68" y1="70" x2="80" y2="88" stroke="#14532d" stroke-width="3.5"/>
      <line x1="52" y1="70" x2="40" y2="88" stroke="#14532d" stroke-width="3.5"/>
      <line x1="46" y1="54" x2="27" y2="48" stroke="#14532d" stroke-width="3.5"/>
    `
  },
  {
    id: 'kids',
    label: 'Kids',
    bg1: '#06b6d4',
    bg2: '#164e63',
    glow: '#a5f3fc',
    art: `
      <circle cx="60" cy="58" r="28" fill="#ffffff" fill-opacity="0.96"/>
      <circle cx="34" cy="40" r="10" fill="#cffafe"/>
      <circle cx="86" cy="40" r="10" fill="#cffafe"/>
      <circle cx="50" cy="54" r="4" fill="#0e7490"/>
      <circle cx="70" cy="54" r="4" fill="#0e7490"/>
      <path d="M50 68 Q60 76 70 68" fill="none" stroke="#f43f5e" stroke-width="4.5" stroke-linecap="round"/>
    `
  },
  {
    id: 'laundry',
    label: 'Laundry',
    bg1: '#3b82f6',
    bg2: '#1d4ed8',
    glow: '#bfdbfe',
    art: `
      <rect x="28" y="22" width="64" height="76" rx="10" fill="#ffffff" fill-opacity="0.96"/>
      <line x1="28" y1="40" x2="92" y2="40" stroke="#cbd5e1" stroke-width="3"/>
      <circle cx="40" cy="31" r="3.5" fill="#3b82f6"/>
      <circle cx="52" cy="31" r="3.5" fill="#22c55e"/>
      <circle cx="60" cy="68" r="20" fill="#dbeafe" stroke="#3b82f6" stroke-width="5"/>
      <path d="M44 70 Q52 62 60 70 T76 70" fill="none" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>
    `
  },
  {
    id: 'ott',
    label: 'Subscriptions',
    bg1: '#9333ea',
    bg2: '#4c1d95',
    glow: '#d8b4fe',
    art: `
      <rect x="20" y="30" width="80" height="54" rx="10" fill="#ffffff" fill-opacity="0.96"/>
      <rect x="27" y="37" width="66" height="40" rx="5" fill="#581c87"/>
      <polygon points="53,47 72,57 53,67" fill="#fde047"/>
      <rect x="44" y="88" width="32" height="6" rx="3" fill="#e9d5ff"/>
    `
  },
  {
    id: 'savings',
    label: 'Savings/Gold',
    bg1: '#ca8a04',
    bg2: '#713f12',
    glow: '#fef08a',
    art: `
      <ellipse cx="60" cy="40" rx="28" ry="10" fill="#fef08a"/>
      <path d="M32 40 V54 C32 60 44 64 60 64 C76 64 88 60 88 54 V40" fill="#facc15"/>
      <path d="M32 56 V70 C32 76 44 80 60 80 C76 80 88 76 88 70 V56" fill="#eab308"/>
      <path d="M32 72 V84 C32 90 44 94 60 94 C76 94 88 90 88 84 V72" fill="#f59e0b"/>
    `
  },
  {
    id: 'clinic',
    label: 'Clinic',
    bg1: '#10b981',
    bg2: '#065f46',
    glow: '#a7f3d0',
    art: `
      <rect x="22" y="34" width="76" height="58" rx="12" fill="#ffffff" fill-opacity="0.96"/>
      <path d="M46 34 V26 C46 22 49 20 53 20 H67 C71 20 74 22 74 26 V34" fill="none" stroke="#ffffff" stroke-width="6"/>
      <rect x="54" y="48" width="12" height="30" rx="3" fill="#ef4444"/>
      <rect x="45" y="57" width="30" height="12" rx="3" fill="#ef4444"/>
    `
  }
];

for (const item of PRESETS) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <defs>
    <linearGradient id="bg_${item.id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${item.bg1}" />
      <stop offset="100%" stop-color="${item.bg2}" />
    </linearGradient>
    <radialGradient id="gl_${item.id}" cx="25%" cy="20%" r="70%">
      <stop offset="0%" stop-color="${item.glow}" stop-opacity="0.35" />
      <stop offset="100%" stop-color="${item.glow}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_${item.id})" />
  <rect width="120" height="120" rx="28" fill="url(#gl_${item.id})" />
  ${item.art}
</svg>`;
  fs.writeFileSync(path.join(outDir, `${item.id}.svg`), svg.trim() + '\n', 'utf8');
}

console.log(`✅ Generated ${PRESETS.length} variety category photos in ${outDir}`);
