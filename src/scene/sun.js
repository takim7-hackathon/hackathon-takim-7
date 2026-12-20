import * as THREE from 'three';

// Sahnedeki güneşin yönü (ışık, gerçek zamanlı gölge ve araziye işlenen gölge hep aynı yönü kullanır).
// Güney kutbunda güneş ufkun yalnızca birkaç derece üstündedir (NASA: en fazla ~1,5°); oyunun okunur
// kalması için 10° seçildi (Oyun). Yatay yön sabit (Oyun).
export const SUN_ELEV_DEG = 10;
export const SUN_DIR = (() => {
  const el = (SUN_ELEV_DEG * Math.PI) / 180;
  const h = new THREE.Vector2(-12, 7).normalize();
  return new THREE.Vector3(h.x * Math.cos(el), Math.sin(el), h.y * Math.cos(el));
})();
