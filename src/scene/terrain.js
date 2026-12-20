import * as THREE from 'three';
import { TERRAIN } from '../data/terrain-meta.js';
import { DEFAULT_REGION } from '../sim/balance.js';

// Gerçek Ay arazisi (NASA LRO LOLA yükseklik haritası, 40 m/piksel; kaynak: src/data/terrain-meta.js).
// Her bölge için 6 km × 6 km'lik parça; 1 sahne birimi = 50 m, yükseklik abartısı yok.
// Üssün kurulduğu 600 m'lik saha düzlenmiştir (Oyun: saha hazırlığı); dışı gerçek arazidir.
// Gökyüzü: siyah, yıldızlı; Dünya güney kutbundan bakınca 0° boylamı yönünde, ufka yakın görünür
// (yükseklik ≈ 90° − |enlem|; libration yok sayıldı, Oyun yaklaşıklığı).

const SKY_R = 220;
const EARTH_ANG_DEG = 1.9; // Ay'dan Dünya'nın görünen çapı (yaklaşık 1,9°)
// Kabartma ışığı: environment.js'teki güneşin yatay yönü (−12, 7), yükseklik 8°
const SUN_DIR = (() => {
  const el = (8 * Math.PI) / 180;
  const h = new THREE.Vector2(-12, 7).normalize();
  return new THREE.Vector3(h.x * Math.cos(el), Math.sin(el), h.y * Math.cos(el));
})();

function regolithTexture() {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  const img = g.createImageData(s, s);
  for (let i = 0; i < s * s; i++) {
    const v = 150 + Math.floor(Math.random() * 60);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v - 4;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(40, 40);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function earthTexture() {
  // Basit, logosuz Dünya: mavi okyanus, yeşil-kahve kara lekeleri, beyaz bulutlar (dosya gerekmez)
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#1d4f91';
  g.fillRect(0, 0, 256, 128);
  const blob = (color, n, r) => {
    g.fillStyle = color;
    for (let i = 0; i < n; i++) {
      g.beginPath();
      g.ellipse(Math.random() * 256, 20 + Math.random() * 88, r * (0.5 + Math.random()), r * (0.3 + Math.random() * 0.6), Math.random() * 3, 0, Math.PI * 2);
      g.fill();
    }
  };
  blob('#5b7a3a', 14, 14);
  blob('#8a7650', 6, 10);
  g.globalAlpha = 0.75;
  blob('#f2f5f8', 30, 9);
  g.globalAlpha = 1;
  g.fillStyle = '#f2f5f8';
  g.fillRect(0, 0, 256, 8);
  g.fillRect(0, 120, 256, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class Terrain {
  constructor(scene) {
    this.scene = scene;
    this.regionId = null;
    this.cache = new Map();
    const map = regolithTexture();
    this.material = new THREE.MeshStandardMaterial({ color: 0x9a978f, map, roughness: 1, metalness: 0 });
    this.shadedMaterial = new THREE.MeshStandardMaterial({ color: 0x8f8c85, map, vertexColors: true, roughness: 1, metalness: 0 });

    // Veri yüklenene (ya da yüklenemezse) kadar düz zemin
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), this.material);
    this.mesh.position.y = -0.04;
    scene.add(this.mesh);

    this.sky = new THREE.Group();
    this.sky.add(this.buildStars());
    this.earth = this.buildEarth();
    this.sky.add(this.earth);
    scene.add(this.sky);
  }

  buildStars() {
    const n = 1400;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // Yalnız ufkun üstü (y > 0)
      const u = Math.random();
      const v = Math.random() * 0.98 + 0.02;
      const th = u * Math.PI * 2;
      const y = v;
      const r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(th) * r * SKY_R, y * SKY_R, Math.sin(th) * r * SKY_R], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xdfe8f5, size: 0.9, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false,
    }));
  }

  buildEarth() {
    const dist = SKY_R * 0.9;
    const radius = Math.tan(((EARTH_ANG_DEG / 2) * Math.PI) / 180) * dist;
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 32, 16),
      new THREE.MeshBasicMaterial({ map: earthTexture(), fog: false }),
    );
    earth.userData.dist = dist;
    return earth;
  }

  // Dünya'yı bölgenin enlemine göre yerleştirir: harita +y (0° boylamı yönü) = sahne −z.
  placeEarth(meta) {
    const elev = ((90 - Math.abs(meta?.siteLat ?? -87)) * Math.PI) / 180;
    const d = this.earth.userData.dist;
    this.earth.position.set(0, Math.sin(elev) * d, -Math.cos(elev) * d);
    this.earth.rotation.y = Math.PI / 2;
  }

  async load(regionId) {
    if (this.cache.has(regionId)) return this.cache.get(regionId);
    const meta = TERRAIN[regionId];
    if (!meta) return null;
    const res = await fetch(`${import.meta.env.BASE_URL}${meta.file}`);
    if (!res.ok) throw new Error(`arazi yüklenemedi: ${res.status}`);
    const heights = new Float32Array(await res.arrayBuffer());
    const geo = new THREE.PlaneGeometry(meta.size, meta.size, meta.n - 1, meta.n - 1).rotateX(-Math.PI / 2);
    // PlaneGeometry köşeleri satır satır: ilk satır −z (harita kuzeyi), veri ile aynı sıra
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) p.setY(k, heights[k]);
    geo.computeVertexNormals();
    // Gölgeli kabartma (hillshade): kutupta güneş ufka yakındır, bu yüzden yamaçlar güçlü ışık-gölge
    // alır. Sahnedeki güneşle aynı yönden, 8° yükseklikten hesaplanır ve köşe rengine işlenir.
    const n = geo.attributes.normal;
    const colors = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) {
      const lit = Math.max(0, n.getX(k) * SUN_DIR.x + n.getY(k) * SUN_DIR.y + n.getZ(k) * SUN_DIR.z);
      // Düz zemin (n.y = 1) ≈ 0,14 → taban 0,62; güneşe dönük yamaç parlak, sırtı dönük yamaç koyu
      const v = Math.min(1.25, 0.5 + lit * 0.85);
      colors.set([v, v, v * 0.98], k * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.cache.set(regionId, geo);
    return geo;
  }

  setRegion(regionId) {
    const id = TERRAIN[regionId] ? regionId : DEFAULT_REGION;
    if (id === this.regionId) return;
    this.regionId = id;
    this.placeEarth(TERRAIN[id]);
    this.load(id)
      .then((geo) => {
        if (!geo || this.regionId !== id) return;
        this.mesh.geometry = geo;
        this.mesh.material = this.shadedMaterial;
        this.mesh.position.y = 0;
      })
      .catch((err) => {
        // İnternetsiz/dosyadan açılışta veri gelmezse düz zemin kalır
        console.warn(err);
      });
  }
}
