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
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  build: '<path d="M3 21h18M6 21V9l6-5 6 5v12"/><path d="M10 21v-6h4v6"/>',
  satellite: '<path d="M5 13l6 6M8 10l6 6"/><rect x="9.5" y="6.5" width="6" height="6" rx="1" transform="rotate(45 12.5 9.5)"/><path d="M4 20l3-3M16 4a4 4 0 0 1 4 4"/>',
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
