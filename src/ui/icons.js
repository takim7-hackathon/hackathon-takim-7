// Küçük çizgi ikonlar (SVG, dosya gerekmez). Renk: currentColor.
const svg = (body, size = 16) => `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const PATHS = {
  o2: '<circle cx="9" cy="13" r="5"/><circle cx="17" cy="7" r="3"/><circle cx="18" cy="17" r="2"/>',
  water: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
  food: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
  morale: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
  energy: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  success: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  science: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  crew: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 19a4.5 4.5 0 0 1 6-4.2"/>',
  day: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  soundOn: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  soundOff: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  build: '<path d="M3 21h18M6 21V9l6-5 6 5v12"/><path d="M10 21v-6h4v6"/>',
  satellite: '<path d="M5 13l6 6M8 10l6 6"/><rect x="9.5" y="6.5" width="6" height="6" rx="1" transform="rotate(45 12.5 9.5)"/><path d="M4 20l3-3M16 4a4 4 0 0 1 4 4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.8 2.8 0 1 1 4 2.6c-.9.5-1.3 1-1.3 2M12 17h.01"/>',
  target: '<circle cx="12" cy="12" r="8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  link: '<path d="M9 12h6"/><path d="M10 7H7a5 5 0 0 0 0 10h3M14 7h3a5 5 0 0 1 0 10h-3"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  storm: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2l1 4M12 22l-1-4M2 12l4-1M22 12l-4 1M5 5l3 2.5M19 19l-3-2.5M19 5l-2.5 3M5 19l2.5-3"/>',
  ship: '<path d="M12 2c3 3 4 6 4 10l-1.5 4h-5L8 12c0-4 1-7 4-10z"/><path d="M8 13l-3 5 4-1M16 13l3 5-4-1M12 19v3"/>',
  flag: '<path d="M5 22V4M5 4h13l-3 4 3 4H5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  hand: '<path d="M5 3l6 16 2.3-6.7L20 10z"/>',
  gamepad: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><path d="M15.5 12h.01M18 13.5h.01"/>',
};

export function icon(name, size) {
  return PATHS[name] ? svg(PATHS[name], size) : '';
}

// Veri kaynağı işareti: NASA = mavi uydu, Oyun = gri oyun kolu (kit: her sayının yanında rozet).
export function srcMark(tag) {
  const nasa = tag === 'NASA';
  const tip = nasa ? 'NASA verisi: resmî NASA kaynağında karşılığı var' : 'Oyun değeri: takımın oyun kuralı';
  return `<span class="src ${nasa ? 'src-nasa' : 'src-oyun'}" title="${tip}" aria-label="${nasa ? 'NASA' : 'Oyun'}">${icon(nasa ? 'satellite' : 'gamepad', 11)}</span>`;
}

export const thumbUrl = (id) => `${import.meta.env.BASE_URL}thumbs/${id}.png`;
