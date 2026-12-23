import { GAME } from '../sim/balance.js';
import { badge } from './format.js';
import { icon } from './icons.js';

// Açılış yazıları: her kare için bir tane (scene/opening.js SHOTS ile aynı sırada).
// Sayılar yalnız doğrulanmış NASA bilgisi ya da oyunun kendi değeridir (arastirma-faz3-7.md bölüm D).
export const CAPTIONS = [
  `<h2>Ay’ın güney kutbu</h2><p>NASA, insanlı iniş için burada 9 aday bölge açıkladı ${badge('NASA')}</p>`,
  `<h2>Dört astronot</h2><p>Bu kez dönmek için değil, kalmak için geldiler.</p>`,
  `<h2>${GAME.totalDays} gün, 24 yapı ${badge('Oyun')}</h2><p>Hava, su, yiyecek ve enerji: hepsini sen kuracaksın.</p>`,
  '<h1>İlk Kalıcı Üs</h1><p>Takım REGOLİT</p>',
];

export const openingHtml = (sound) => `
  <div class="op-bar top"></div><div class="op-bar bottom"></div>
  <div class="op-text" aria-live="polite"><p class="op-load">Ay’a iniliyor <b>%0</b></p></div>
  <div class="op-btns">
    <button class="btn op-sound" data-action="sound" title="Sesi aç / kapat" aria-label="Sesi aç / kapat">${icon(sound ? 'soundOn' : 'soundOff', 16)}</button>
    <button class="btn op-skip" data-action="skip-opening">Geç ${icon('chevR', 14)} <span class="sub">Esc</span></button>
  </div>`;

// Tarayıcılar sayfaya dokunulmadan ses çalmaz: ilk gelişte film bu düğmeyle başlar
export const openingGateHtml = () => `
  <h1>İlk Kalıcı Üs</h1>
  <button class="btn btn-primary btn-lg" data-action="start-opening">Başlat</button>`;
