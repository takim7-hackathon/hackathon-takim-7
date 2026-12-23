// Açılış sahnesi (K-047, K-055): Ay yüzeyi ve üs üzerinde kamera turu, 3 kısa yazı, Esc ile geçilir.
import * as THREE from 'three';
import content from '../content/opening.json';
import { loadModelAsset, instantiateModel } from './models.js';

const SEEN_KEY = 'takim7-habitat-opening-seen';
// [model, x, z, boy] · yalnız görüntü; oyun durumuyla ilgisi yok
const BASE = [
  ['central-hub', 0, 0, 2.2], ['sleep-quarters', -1.9, 0.3, 1.5], ['greenhouse', 1.9, 0.5, 1.6],
  ['life-support', -0.6, -1.8, 1.4], ['landing-pad', 3.2, -2.2, 2], ['reactor', -4, -2.4, 1.6],
  ['astronaut-1', 0.5, 1.7, 0.6], ['astronaut-2', -0.4, 2, 0.6],
];

export function openingSeen() {
  try { return window.localStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
}

// Sabit tohumlu sayı üreteci: kraterler ve yıldızlar her oynatmada aynı yerde.
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

function buildWorld(scene) {
  const rand = seeded(7);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: 0x8b8f96, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const craterMat = new THREE.MeshStandardMaterial({ color: 0x666b73, roughness: 1 });
  for (let i = 0; i < 70; i += 1) {
    const a = rand() * Math.PI * 2;
    const d = 5 + rand() * 24;
    const r = 0.15 + rand() * 0.9;
    const crater = new THREE.Mesh(new THREE.RingGeometry(r * 0.6, r, 24), craterMat);
    crater.rotation.x = -Math.PI / 2;
    crater.position.set(Math.cos(a) * d, 0.01, Math.sin(a) * d);
    scene.add(crater);
  }
  const stars = [];
  for (let i = 0; i < 600; i += 1) {
    const a = rand() * Math.PI * 2;
    const h = 3 + rand() * 45;
    stars.push(Math.cos(a) * 60, h, Math.sin(a) * 60);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false })));
  const earth = new THREE.Mesh(new THREE.SphereGeometry(2.4, 32, 24), new THREE.MeshStandardMaterial({ color: 0x4f9fe0, roughness: 0.8 }));
  earth.position.set(-9, 6, -30);
  scene.add(earth);
  const sun = new THREE.DirectionalLight(0xfff2dd, 2.6);
  sun.position.set(8, 6, 4);
  scene.add(sun, new THREE.HemisphereLight(0x8fa8c8, 0x30343a, 0.9));
  BASE.forEach(([name, x, z, size]) => {
    loadModelAsset(`${name}.glb`).then((source) => {
      if (!source) return;
      const model = instantiateModel(source);
      model.scale.setScalar(size);
      model.position.set(x, 0, z);
      scene.add(model);
    });
  });
}

export function playOpening(host = document.body) {
  if (host.querySelector('.opening')) return;
  const el = document.createElement('div');
  el.className = 'opening';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Açılış sahnesi');
  el.innerHTML = `
    <div class="opening-caption" aria-live="polite"><p></p><small><span class="opening-badge"></span> <span class="opening-source"></span></small></div>
    <button class="btn opening-skip">Geç <span class="sub">Esc</span></button>`;
  host.appendChild(el);
  try { window.localStorage.setItem(SEEN_KEY, '1'); } catch { /* depolama kapalı */ }

  let renderer = null;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b12);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    el.prepend(renderer.domElement);
    buildWorld(scene);
  } catch { /* 3B açılamazsa yazılar yine gösterilir */ }

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = content.slides.length * content.secondsPerSlide;
  const start = performance.now();
  const caption = el.querySelector('.opening-caption');
  let shown = -1;
  let frame = 0;

  const close = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', onKey, true);
    renderer?.dispose();
    renderer?.forceContextLoss();
    el.remove();
  };
  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    close();
  };
  window.addEventListener('keydown', onKey, true);
  el.querySelector('.opening-skip').addEventListener('click', close);

  const tick = () => {
    const t = (performance.now() - start) / 1000;
    if (t >= total) { close(); return; }
    const i = Math.floor(t / content.secondsPerSlide);
    if (i !== shown) {
      shown = i;
      const slide = content.slides[i];
      caption.querySelector('p').textContent = slide.text;
      caption.querySelector('.opening-badge').textContent = slide.badge;
      caption.querySelector('.opening-source').textContent = slide.source;
    }
    if (renderer) {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const k = still ? 0.5 : t / total;
      const angle = -0.6 + k * 1.2;
      const dist = 13 - k * 4;
      camera.position.set(Math.sin(angle) * dist, 4.6 - k * 1.4, Math.cos(angle) * dist);
      camera.lookAt(0, 0.8, 0);
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(tick);
  };
  tick();
}
