import * as THREE from 'three';
import { SUN_DIR } from './sun.js';

// Gökyüzü (K-068): yıldızlar, Samanyolu, Güneş ve Dünya.
// Gerçeğe uyan: Dünya'nın görünen çapı (~1,9°), ufka yakın yeri, ışığı Güneş'ten alması (evre) ve
// güney kutbundan bakınca güneyinin yukarıda olması. Ay'da hava olmadığı için yıldızlar titremez.
// Oyun yaklaşıklığı: yıldızların yeri, Samanyolu'nun biçimi ve parlaklığı temsilidir (gerçekte
// gündüz fotoğraflarında yıldızlar görünmez); Güneş'in ışık halkası kamera etkisidir.

const SKY_R = 220;
const EARTH_ANG_DEG = 1.9; // Ay'dan Dünya'nın görünen çapı (yaklaşık 1,9°)
const STAR_COUNT = 9000;
const GALAXY_POLE = new THREE.Vector3(0.62, 0.55, 0.56).normalize(); // Samanyolu kuşağının ekseni (Oyun)
const GALAXY_CORE = new THREE.Vector3(0.35, 0.3, -1).projectOnPlane(GALAXY_POLE).normalize(); // parlak merkez

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// Her açılışta aynı gökyüzü (tohumlu rastgele)
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 3B değer gürültüsü: küre üstünde dikiş izi olmaz
function makeNoise(seed) {
  const rand = rng(seed);
  const val = Float32Array.from({ length: 4096 }, rand);
  const at = (x, y, z) => val[(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & 4095];
  const noise = (x, y, z) => {
    const xi = Math.floor(x); const yi = Math.floor(y); const zi = Math.floor(z);
    let u = x - xi; let v = y - yi; let w = z - zi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const l = (a, b, t) => a + (b - a) * t;
    return l(
      l(l(at(xi, yi, zi), at(xi + 1, yi, zi), u), l(at(xi, yi + 1, zi), at(xi + 1, yi + 1, zi), u), v),
      l(l(at(xi, yi, zi + 1), at(xi + 1, yi, zi + 1), u), l(at(xi, yi + 1, zi + 1), at(xi + 1, yi + 1, zi + 1), u), v), w);
  };
  return (x, y, z, oct) => {
    let sum = 0; let amp = 0.5; let f = 1;
    for (let i = 0; i < oct; i++) { sum += noise(x * f, y * f, z * f) * amp; amp *= 0.5; f *= 2.03; }
    return sum / (1 - 0.5 ** oct);
  };
}

// Enlem-boylam resmi; yön hesabı SphereGeometry'nin uv düzeniyle aynıdır
function paintSphere(W, H, pixel) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const img = g.createImageData(W, H);
  const out = [0, 0, 0];
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H) * Math.PI; const y = Math.cos(th); const r = Math.sin(th);
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W) * Math.PI * 2;
      pixel(-Math.cos(ph) * r, y, Math.sin(ph) * r, out);
      const o = (j * W + i) * 4;
      img.data[o] = out[0]; img.data[o + 1] = out[1]; img.data[o + 2] = out[2]; img.data[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function milkyWay() {
  const fbm = makeNoise(11); const rand = rng(5);
  const P = GALAXY_POLE; const C = GALAXY_CORE;
  const tex = paintSphere(1024, 512, (x, y, z, out) => {
    const d = x * P.x + y * P.y + z * P.z; // kuşak düzleminden uzaklık
    if (y < -0.15 || Math.abs(d) > 0.5) { out[0] = 0; out[1] = 0; out[2] = 0; return; }
    const core = smooth(-0.2, 1, x * C.x + y * C.y + z * C.z);
    const cloud = fbm(x * 7 + 9, y * 7, z * 7, 5);
    const width = 0.12 + core * 0.06;
    const wob = d + (fbm(x * 2.2, y * 2.2 + 5, z * 2.2, 3) - 0.5) * 0.12;
    let b = Math.exp(-(wob * wob) / (width * width)) * (0.5 + core * 0.4) * (0.25 + smooth(0.3, 0.75, cloud)) * 0.95;
    // ortadaki karanlık toz şeridi
    const dust = Math.exp(-(wob * wob) / 0.0022) * smooth(0.38, 0.62, fbm(x * 7, y * 7, z * 7 + 3, 4));
    b *= 1 - dust * 0.8;
    const grain = (rand() - 0.5) * 2.2 * Math.min(1, b * 8); // koyu geçişlerde basamak izi olmasın
    out[0] = b * (52 + core * 14) + grain; out[1] = b * (62 + core * 4) + grain; out[2] = b * (98 - core * 14) + grain;
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(SKY_R + 2, 48, 24),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  dome.renderOrder = -5;
  return dome;
}

function stars() {
  const rand = rng(2026);
  const pos = []; const col = []; const size = [];
  const v = new THREE.Vector3(); const c = new THREE.Color();
  const tints = [0x9db8ff, 0xc4d4ff, 0xf4f6ff, 0xffffff, 0xfff0d8, 0xffd9ae, 0xffbf8a];
  while (size.length < STAR_COUNT) {
    v.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);
    const len = v.length();
    if (len > 1 || len < 0.05) continue;
    v.divideScalar(len);
    if (v.y < -0.06) continue;
    const band = Math.exp(-((v.dot(GALAXY_POLE) / 0.2) ** 2));
    if (rand() > 0.38 + band * 0.62) continue; // Samanyolu boyunca daha sık
    const mag = rand() ** 7; // çoğu sönük, birkaçı parlak
    c.set(tints[Math.floor(rand() * tints.length)]).multiplyScalar(0.16 + rand() ** 2 * 0.5 + mag * 0.9);
    pos.push(v.x * SKY_R, v.y * SKY_R, v.z * SKY_R);
    col.push(c.r, c.g, c.b);
    size.push(1.7 + mag * 3.2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.Float32BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { ratio: { value: Math.min(globalThis.devicePixelRatio || 1, 2) } },
    vertexShader: `attribute float size; attribute vec3 color; uniform float ratio; varying vec3 vC;
      void main() { vC = color; gl_PointSize = size * ratio; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vC;
      void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 1.4);
        gl_FragColor = vec4(vC * a * 1.8, 1.0);
        #include <colorspace_fragment>
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  points.renderOrder = -4;
  points.frustumCulled = false;
  return points;
}

function sun() {
  const S = 512; const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const g = c.getContext('2d');
  const img = g.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = (i + 0.5) / S * 2 - 1; const y = (j + 0.5) / S * 2 - 1;
    const r = Math.hypot(x, y); const a = Math.atan2(y, x);
    const edge = smooth(1, 0.35, r);
    const ray = (Math.abs(Math.cos(a * 3)) ** 60 + Math.abs(Math.cos(a * 4 + 0.6)) ** 90 * 0.4) * Math.exp(-r * 5.5) * 0.55;
    const glow = (0.3 * Math.exp(-r * 5) + 0.75 * Math.exp(-((r / 0.075) ** 2)) + ray) * edge;
    const disc = smooth(0.04, 0.03, r);
    const o = (j * S + i) * 4;
    img.data[o] = 255 * Math.min(1, glow + disc);
    img.data[o + 1] = 255 * Math.min(1, glow * 0.93 + disc);
    img.data[o + 2] = 255 * Math.min(1, glow * 0.8 + disc);
    img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, fog: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  sprite.position.copy(SUN_DIR).multiplyScalar(SKY_R * 0.95);
  sprite.scale.setScalar(SKY_R * 0.42);
  sprite.renderOrder = -3;
  return sprite;
}

// Kodla çizilen temsili Dünya (Oyun): gerçek harita değildir
function earthTexture() {
  const fbm = makeNoise(77);
  return paintSphere(768, 384, (x, y, z, out) => {
    const lat = Math.abs(y);
    const h = fbm(x * 1.9 + 4, y * 1.9 + 1, z * 1.9, 6);
    const land = smooth(0.515, 0.53, h);
    const shelf = smooth(0.46, 0.515, h);
    const dry = smooth(0.42, 0.6, fbm(x * 3 + 20, y * 3, z * 3, 3)) * smooth(0.72, 0.35, lat);
    let r = 8 + shelf * 14; let g = 30 + shelf * 44; let b = 78 + shelf * 40;
    const mix = (R, G, B, k) => { r += (R - r) * k; g += (G - g) * k; b += (B - b) * k; };
    mix(58 + dry * 112, 84 + dry * 50, 44 + dry * 40, land);
    mix(232, 240, 246, smooth(0.87, 0.93, lat + (h - 0.5) * 0.25));
    // bulutlar: bükülmüş gürültü, girdap ve şerit görünümü verir
    const w = fbm(x * 2.4, y * 2.4 + 8, z * 2.4, 3) * 2.2;
    const cl = fbm(x * 3 + w, y * 6.5 + w * 0.7, z * 3 - w, 5);
    mix(250, 252, 255, smooth(0.5, 0.72, cl) * 0.94);
    out[0] = r; out[1] = g; out[2] = b;
  });
}

const EARTH_VERT = `varying vec3 vN; varying vec3 vW; varying vec2 vUv;
  void main() { vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w; }`;

function earth() {
  const dist = SKY_R * 0.9;
  const radius = Math.tan(((EARTH_ANG_DEG / 2) * Math.PI) / 180) * dist;
  const group = new THREE.Group();
  const map = earthTexture();
  map.anisotropy = 4;
  const globe = new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 40), new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, sun: { value: SUN_DIR.clone() } },
    vertexShader: EARTH_VERT,
    fragmentShader: `uniform sampler2D map; uniform vec3 sun; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
      void main() {
        vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);
        float l = dot(n, sun); float day = smoothstep(-0.10, 0.32, l);
        vec3 base = texture2D(map, vUv).rgb;
        float sea = smoothstep(0.02, 0.10, base.b - base.r);
        vec3 col = base * (day * 1.25 + 0.012);
        col += vec3(1.0, 0.92, 0.78) * pow(max(dot(n, normalize(sun + v)), 0.0), 38.0) * sea * 0.45 * day; // denizde güneş parıltısı
        col *= mix(vec3(1.0), vec3(1.0, 0.72, 0.5), smoothstep(0.30, 0.02, l) * day); // gün batımı çizgisi
        float rim = pow(1.0 - max(dot(n, v), 0.0), 2.6);
        col = mix(col, vec3(0.30, 0.58, 1.0) * (day + 0.01), rim * 0.75); // hava tabakası
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  globe.rotation.set(0, Math.PI / 2, Math.PI, 'ZYX'); // güney kutbundan bakınca güney yukarıda
  const halo = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.07, 64, 40), new THREE.ShaderMaterial({
    uniforms: { sun: { value: SUN_DIR.clone() } },
    vertexShader: EARTH_VERT,
    fragmentShader: `uniform vec3 sun; varying vec3 vN; varying vec3 vW;
      void main() {
        vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);
        float a = pow(clamp(-dot(n, v) / 0.36, 0.0, 1.0), 1.8) * smoothstep(-0.35, 0.5, dot(n, sun));
        gl_FragColor = vec4(vec3(0.24, 0.52, 1.0) * a * 0.5, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  halo.renderOrder = -2;
  group.add(globe, halo);
  group.userData.dist = dist;
  return group;
}

export class Sky {
  constructor(scene) {
    this.group = new THREE.Group();
    this.earth = earth();
    this.group.add(milkyWay(), stars(), sun(), this.earth);
    scene.add(this.group);
  }

  // Dünya'yı bölgenin enlemine göre yerleştirir: harita +y (0° boylamı yönü) = sahne −z.
  place(meta) {
    const elev = ((90 - Math.abs(meta?.siteLat ?? -87)) * Math.PI) / 180;
    const d = this.earth.userData.dist;
    this.earth.position.set(0, Math.sin(elev) * d, -Math.cos(elev) * d);
  }
}
