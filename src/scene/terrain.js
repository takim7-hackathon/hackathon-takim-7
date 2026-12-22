import * as THREE from 'three';
import { TERRAIN } from '../data/terrain-meta.js';
import { DEFAULT_REGION } from '../sim/balance.js';
import { SUN_DIR } from './sun.js';

// Gerçek Ay arazisi (NASA LRO LOLA yükseklik haritası, 40 m/piksel; kaynak: src/data/terrain-meta.js).
// Her bölge için 6 km × 6 km'lik parça; 1 sahne birimi = 50 m, yükseklik abartısı yok.
// Üssün kurulduğu 600 m'lik saha düzlenmiştir (Oyun: saha hazırlığı); dışı gerçek arazidir.
//
// Görsel ayrıntı (Oyun, K-056): 40 m/piksel veri küçük kraterleri ve kayaları göstermez. Bu yüzden
// gerçek yüksekliğin ÜSTÜNE bölgeye göre sabit (tohumlu) rastgele küçük kraterler, kayalar, zemin
// renk farkı ve ince doku eklenir. Büyük şekil (tepeler, krater yamaçları) yine NASA verisidir.
// Gölgeler: güneşin yönünden araziye ışın gönderilerek hesaplanır ve köşe rengine işlenir
// (uzaktaki tepelerin uzun gölgesi dahil); yapıların gölgesi gerçek zamanlı (gameScene.js).
//
// Gökyüzü: siyah, yıldızlı; Dünya güney kutbundan bakınca 0° boylamı yönünde, ufka yakın görünür
// (yükseklik ≈ 90° − |enlem|; libration yok sayıldı, Oyun yaklaşıklığı).

const SKY_R = 220;
const EARTH_ANG_DEG = 1.9; // Ay'dan Dünya'nın görünen çapı (yaklaşık 1,9°)
const DETAIL = 2; // veri ızgarası 2 kat sıklaştırılır (40 m → 20 m), küçük kraterler görünsün diye
const KEEP_OUT = 8.5; // üs sahası ve yakını (birim): krater ve kaya konmaz
const SUN_H = Math.hypot(SUN_DIR.x, SUN_DIR.z);
const SUN_TAN = SUN_DIR.y / SUN_H;
const SUN_X = SUN_DIR.x / SUN_H;
const SUN_Z = SUN_DIR.z / SUN_H;

// Bölgeye göre hep aynı sonucu veren rastgele sayı üreteci (her açılışta aynı kraterler)
function rng(seedText) {
  let h = 2166136261;
  for (const ch of seedText) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// Yumuşak değer gürültüsü (zemin renk lekeleri için)
function valueNoise(rand, cells) {
  const g = new Float32Array((cells + 1) * (cells + 1));
  for (let i = 0; i < g.length; i++) g[i] = rand() * 2 - 1;
  return (u, v) => {
    const x = u * cells; const y = v * cells;
    const i = Math.min(cells - 1, Math.floor(x)); const j = Math.min(cells - 1, Math.floor(y));
    const fx = x - i; const fy = y - j;
    const sx = fx * fx * (3 - 2 * fx); const sy = fy * fy * (3 - 2 * fy);
    const at = (a, b) => g[b * (cells + 1) + a];
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * sx;
    const bot = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * sx;
    return top + (bot - top) * sy;
  };
}

// İnce zemin dokusu: tane tane regolit + metre boyutunda minik kraterler (güneş yönüne göre gölgeli)
function regolithTexture() {
  const s = 1024;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  const img = g.createImageData(s, s);
  const rand = rng('regolit');
  for (let i = 0; i < s * s; i++) {
    const v = 158 + Math.floor(rand() * 52);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v - 5;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // Tuvalde x = sahne +x, aşağı = sahne +z. Güneşe bakan iç duvar aydınlık, öbür yan gölgeli.
  const crater = (x, y, r) => {
    const ox = SUN_X * r * 0.35; const oy = SUN_Z * r * 0.35;
    let grad = g.createRadialGradient(x + ox, y + oy, r * 0.1, x, y, r);
    grad.addColorStop(0, 'rgba(30,30,32,0.3)');
    grad.addColorStop(0.75, 'rgba(30,30,32,0.12)');
    grad.addColorStop(1, 'rgba(25,25,28,0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    grad = g.createRadialGradient(x - ox * 1.6, y - oy * 1.6, r * 0.2, x - ox, y - oy, r * 0.95);
    grad.addColorStop(0, 'rgba(255,252,244,0.22)');
    grad.addColorStop(1, 'rgba(255,252,244,0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(x - ox * 0.6, y - oy * 0.6, r * 0.8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(235,232,222,0.12)';
    g.lineWidth = Math.max(1, r * 0.12);
    g.beginPath(); g.arc(x, y, r * 1.02, 0, Math.PI * 2); g.stroke();
  };
  for (let k = 0; k < 170; k++) {
    const r = 2 + Math.pow(rand(), 4) * 34;
    const x = rand() * s; const y = rand() * s;
    // Kenardan taşanı karşı kenara da çiz: doku dikişsiz tekrar etsin
    for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) {
      if (x + dx + r * 1.2 > 0 && x + dx - r * 1.2 < s && y + dy + r * 1.2 > 0 && y + dy - r * 1.2 < s) crater(x + dx, y + dy, r);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12); // her tekrar 10 birim = 500 m
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function earthTexture() {
  // Kodla çizilen temsili Dünya (Oyun): gürültüyle kıta, bulut ve kutup buzu; gerçek harita değildir
  const W = 512; const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const img = g.createImageData(W, H);
  const rand = rng('dunya-1');
  // Küre üstünde kesintisiz gürültü: 3B konumdan örneklenen sinüs dalgaları (dikiş izi olmaz)
  const waves = (n, base) => Array.from({ length: n }, (_, i) => {
    const k = base * 1.55 ** (i / 4);
    const u = rand() * 2 - 1; const a = rand() * Math.PI * 2; const r = Math.sqrt(1 - u * u);
    return [Math.cos(a) * r * k, u * k, Math.sin(a) * r * k, rand() * 6.28, base / k];
  });
  const land = waves(26, 2.4); const cloud = waves(30, 4.5);
  const sum = (list, x, y, z) => list.reduce((v, w) => v + Math.sin(x * w[0] + y * w[1] + z * w[2] + w[3]) * w[4], 0) / Math.sqrt(list.length);
  const put = (o, r, gr, bl, k) => {
    img.data[o] += (r - img.data[o]) * k; img.data[o + 1] += (gr - img.data[o + 1]) * k; img.data[o + 2] += (bl - img.data[o + 2]) * k;
  };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const lat = Math.PI * (0.5 - (j + 0.5) / H); const lon = (i / W) * Math.PI * 2;
    const x = Math.cos(lat) * Math.cos(lon); const y = Math.sin(lat); const z = Math.cos(lat) * Math.sin(lon);
    const o = (j * W + i) * 4;
    img.data[o] = 22; img.data[o + 1] = 62; img.data[o + 2] = 128; img.data[o + 3] = 255;
    const l = sum(land, x, y, z);
    const dry = smooth(0.15, 0.5, 1 - Math.abs(Math.abs(y) - 0.38) * 3);
    put(o, 74 + dry * 70, 98 + dry * 14, 58 + dry * 20, smooth(0.12, 0.24, l));
    put(o, 236, 242, 247, smooth(0.86, 0.94, Math.abs(y) + l * 0.05));
    put(o, 246, 249, 252, smooth(0.1, 0.75, sum(cloud, x, y * 2.2, z)) * 0.88);
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Kaya: biraz bozulmuş çok yüzlü (tek çizim çağrısıyla yüzlerce kopya)
function rockGeometry() {
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const p = geo.attributes.position;
  const rand = rng('kaya');
  const seen = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!seen.has(key)) seen.set(key, 0.78 + rand() * 0.4);
    const k = seen.get(key);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k);
  }
  geo.computeVertexNormals();
  return geo;
}

export class Terrain {
  constructor(scene) {
    this.scene = scene;
    this.regionId = null;
    this.cache = new Map();
    const map = regolithTexture();
    this.material = new THREE.MeshStandardMaterial({ color: 0x9a978f, map, roughness: 1, metalness: 0 });
    this.shadedMaterial = new THREE.MeshStandardMaterial({ color: 0x9a978f, map, vertexColors: true, roughness: 1, metalness: 0 });
    this.rockGeo = rockGeometry();
    this.rockMat = new THREE.MeshStandardMaterial({ color: 0x8d8a83, roughness: 0.95, metalness: 0, flatShading: true });

    // Veri yüklenene (ya da yüklenemezse) kadar düz zemin
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), this.material);
    this.mesh.position.y = -0.04;
    this.mesh.receiveShadow = true;
    scene.add(this.mesh);
    this.rocks = null;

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
    const raw = new Float32Array(await res.arrayBuffer());
    const built = this.build(regionId, meta, raw);
    this.cache.set(regionId, built);
    return built;
  }

  build(regionId, meta, raw) {
    const n = meta.n;
    const size = meta.size;
    const half = size / 2;
    const N = (n - 1) * DETAIL + 1;
    const step = size / (N - 1);
    const rand = rng(regionId);

    // 1) NASA yüksekliği, sık ızgaraya yumuşak ara değerle (satır 0 = harita kuzeyi = sahne −z)
    const H = new Float32Array(N * N);
    for (let j = 0; j < N; j++) {
      const y = j / DETAIL; const j0 = Math.min(n - 2, Math.floor(y)); const fy = y - j0;
      for (let i = 0; i < N; i++) {
        const x = i / DETAIL; const i0 = Math.min(n - 2, Math.floor(x)); const fx = x - i0;
        const a = raw[j0 * n + i0]; const b = raw[j0 * n + i0 + 1];
        const c = raw[(j0 + 1) * n + i0]; const d = raw[(j0 + 1) * n + i0 + 1];
        H[j * N + i] = (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
      }
    }
    const sample = (x, z) => {
      const fi = (x + half) / step; const fj = (z + half) / step;
      if (fi < 0 || fj < 0 || fi > N - 1 || fj > N - 1) return null;
      const i0 = Math.min(N - 2, Math.floor(fi)); const j0 = Math.min(N - 2, Math.floor(fj));
      const fx = fi - i0; const fy = fj - j0;
      const a = H[j0 * N + i0]; const b = H[j0 * N + i0 + 1];
      const c = H[(j0 + 1) * N + i0]; const d = H[(j0 + 1) * N + i0 + 1];
      return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
    };

    // 2) Küçük kraterler (Oyun süsü): çok sayıda küçük, az sayıda büyük; üs sahasına girmez
    const craters = [];
    for (let k = 0; k < 170; k++) {
      const r = k < 8 ? 3.5 + rand() * 4 : 0.35 + Math.pow(rand(), 2.4) * 3.2;
      const x = (rand() * 2 - 1) * (half - 2);
      const z = (rand() * 2 - 1) * (half - 2);
      if (Math.max(Math.abs(x), Math.abs(z)) < KEEP_OUT + r * 1.6) continue;
      const fresh = rand() < 0.3; // taze kraterler daha derin, çevresi daha açık renk
      const depth = r * (fresh ? 0.36 : 0.16 + rand() * 0.12);
      craters.push({ x, z, r, depth, rim: depth * 0.28, fresh });
    }
    for (const cr of craters) {
      const reach = cr.r * 1.7;
      const i0 = Math.max(0, Math.floor((cr.x - reach + half) / step));
      const i1 = Math.min(N - 1, Math.ceil((cr.x + reach + half) / step));
      const j0 = Math.max(0, Math.floor((cr.z - reach + half) / step));
      const j1 = Math.min(N - 1, Math.ceil((cr.z + reach + half) / step));
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const dx = i * step - half - cr.x; const dz = j * step - half - cr.z;
          const t = Math.hypot(dx, dz) / cr.r;
          let dh = 0;
          if (t < 1) dh = -cr.depth * (1 - t * t) + cr.rim * t * t * t * t;
          else if (t < 1.7) dh = cr.rim * Math.pow((1.7 - t) / 0.7, 2);
          H[j * N + i] += dh;
        }
      }
    }

    // 3) Geometri
    const geo = new THREE.PlaneGeometry(size, size, N - 1, N - 1).rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) p.setY(k, H[k]);
    geo.computeVertexNormals();

    // 4) Köşe rengi = zemin tonu × ışık × gölge × kenarda kararma
    const nrm = geo.attributes.normal;
    const colors = new Float32Array(p.count * 3);
    const macro = valueNoise(rand, 7);
    const micro = valueNoise(rand, 28);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = j * N + i;
        const x = i * step - half; const z = j * step - half; const h = H[k];
        // Güneşe doğru ışın: önündeki arazi ışından yüksekse burası gölgede (yumuşak kenarlı)
        let occl = -1;
        for (let d = 0.3; d < 45; d += d < 4 ? 0.3 : d * 0.08) {
          const hs = sample(x + SUN_X * d, z + SUN_Z * d);
          if (hs === null) break;
          occl = Math.max(occl, hs - (h + d * SUN_TAN));
          if (occl > 0.2) break;
        }
        // Üs sahası güneş alan yere kurulur (Artemis bölgeleri aydınlanmaya göre seçilir): sahada gölge yok
        const site = 1 - smooth(KEEP_OUT - 1, KEEP_OUT + 4, Math.max(Math.abs(x), Math.abs(z)));
        const sun = Math.max(site, 1 - smooth(-0.02, 0.12, occl));
        const lit = Math.max(0, nrm.getX(k) * SUN_DIR.x + nrm.getY(k) * SUN_DIR.y + nrm.getZ(k) * SUN_DIR.z);
        // Zemin tonu: geniş açık-koyu lekeler + küçük lekeler + taze kraterlerin çevresi açık
        let albedo = 1 + 0.12 * macro((x + half) / size, (z + half) / size) + 0.05 * micro((x + half) / size, (z + half) / size);
        for (const cr of craters) {
          if (!cr.fresh) continue;
          const t = Math.hypot(x - cr.x, z - cr.z) / cr.r;
          if (t < 3) albedo += 0.12 * (1 - smooth(1, 3, t));
        }
        const edge = smooth(0, 16, Math.min(half - Math.abs(x), half - Math.abs(z)));
        const v = Math.min(1.35, albedo * (0.24 + sun * (0.3 + 1.05 * lit))) * (0.08 + 0.92 * edge);
        colors.set([v, v * 0.995, v * 0.975], k * 3);
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // 5) Kayalar (Oyun süsü): çoğu krater kenarında, gerisi dağınık; üs sahasının dışında
    const placements = [];
    const addRock = (x, z, s) => {
      if (Math.max(Math.abs(x), Math.abs(z)) < KEEP_OUT - 0.5 || Math.abs(x) > half - 3 || Math.abs(z) > half - 3) return;
      const y = sample(x, z);
      if (y === null) return;
      placements.push([x, y - s * 0.25, z, s]);
    };
    for (const cr of craters) {
      const count = Math.round(cr.r * (cr.fresh ? 9 : 3));
      for (let q = 0; q < count; q++) {
        const a = rand() * Math.PI * 2; const t = 0.9 + rand() * 1.1;
        addRock(cr.x + Math.cos(a) * cr.r * t, cr.z + Math.sin(a) * cr.r * t, 0.03 + Math.pow(rand(), 3) * 0.22);
      }
    }
    for (let q = 0; q < 900; q++) {
      const x = (rand() * 2 - 1) * half; const z = (rand() * 2 - 1) * half;
      addRock(x, z, 0.025 + Math.pow(rand(), 4) * 0.16);
    }
    // Sahanın hemen çevresine az sayıda çakıl: göz yakında da ayrıntı görsün
    for (let q = 0; q < 160; q++) {
      const a = rand() * Math.PI * 2; const r = KEEP_OUT - 0.4 + rand() * 5;
      addRock(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 0.02 + rand() * 0.05);
    }
    const rocks = new THREE.InstancedMesh(this.rockGeo, this.rockMat, placements.length);
    const m = new THREE.Matrix4(); const qn = new THREE.Quaternion(); const e = new THREE.Euler();
    const sc = new THREE.Vector3(); const pos = new THREE.Vector3();
    placements.forEach(([x, y, z, s], idx) => {
      e.set(rand() * 0.6, rand() * Math.PI * 2, rand() * 0.6);
      qn.setFromEuler(e);
      sc.set(s * (0.8 + rand() * 0.5), s * (0.6 + rand() * 0.5), s * (0.8 + rand() * 0.5));
      m.compose(pos.set(x, y, z), qn, sc);
      rocks.setMatrixAt(idx, m);
    });
    rocks.castShadow = true;
    rocks.receiveShadow = true;
    return { geo, rocks };
  }

  setRegion(regionId) {
    const id = TERRAIN[regionId] ? regionId : DEFAULT_REGION;
    if (id === this.regionId) return;
    this.regionId = id;
    this.placeEarth(TERRAIN[id]);
    this.ready = this.load(id)
      .then((built) => {
        if (!built || this.regionId !== id) return;
        this.mesh.geometry = built.geo;
        this.mesh.material = this.shadedMaterial;
        this.mesh.position.y = 0;
        if (this.rocks) this.scene.remove(this.rocks);
        this.rocks = built.rocks;
        this.scene.add(this.rocks);
      })
      .catch((err) => {
        // İnternetsiz/dosyadan açılışta veri gelmezse düz zemin kalır
        console.warn(err);
      });
  }
}
