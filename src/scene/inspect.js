import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import structuresData from '../content/structures.json';
import crewData from '../content/crew.json';
import {
  makePlaceholder, loadModelAsset, instantiateModel, countTriangles, MODEL_TRIANGLE_LIMIT,
} from './models.js';

// Model inceleme sayfası (site Faz 3 "bitti sayılır": modeller yakından kontrol edildi).
// Oyundan ayrıdır; yalnız structures.json ve crew.json'daki 'model' alanını okur.
const items = [
  ...structuresData.structures.map((s) => ({ id: s.id, name: s.name, model: s.model, kind: 'yapı' })),
  ...crewData.crew.map((c) => ({ id: c.id, name: c.name, model: c.model, kind: 'astronot' })),
];

const view = document.getElementById('view');
const info = document.getElementById('info');
const list = document.getElementById('list');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
view.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b131b);
scene.add(new THREE.HemisphereLight(0xdfe9f2, 0x1a242d, 1.3));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(3, 5, 4);
scene.add(sun);
const grid = new THREE.GridHelper(2, 8, 0x3a5266, 0x22313d);
scene.add(grid);
const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 50);
camera.position.set(1.1, 0.9, 1.3);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.3, 0);
controls.enableDamping = true;

let current = null;

function resize() {
  const w = view.clientWidth;
  const h = view.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
new ResizeObserver(resize).observe(view);

async function show(item, btn) {
  list.querySelectorAll('.item').forEach((b) => b.classList.remove('sel'));
  btn.classList.add('sel');
  if (current) scene.remove(current);
  current = makePlaceholder(0x5fb3e8);
  scene.add(current);
  if (!item.model) {
    info.textContent = `${item.name}: GLB bekleniyor (geçici blok).`;
    return;
  }
  info.textContent = `${item.name}: yükleniyor…`;
  const src = await loadModelAsset(item.model);
  if (!src) { info.textContent = `${item.name}: ${item.model} yüklenemedi (konsola bak).`; return; }
  scene.remove(current);
  current = instantiateModel(src);
  scene.add(current);
  const tri = countTriangles(src);
  info.textContent = `${item.name} · ${item.model} · ${tri.toLocaleString('tr-TR')} üçgen ${tri > MODEL_TRIANGLE_LIMIT ? `(hedef ${MODEL_TRIANGLE_LIMIT} üstü!)` : '(hedef içinde)'}`;
}

items.forEach((item) => {
  const btn = document.createElement('button');
  btn.className = 'item';
  btn.innerHTML = `<span>${item.name}</span><span class="st ${item.model ? 'ok' : ''}">${item.model ? 'GLB' : 'bekliyor'}</span>`;
  btn.addEventListener('click', () => show(item, btn));
  list.appendChild(btn);
});

resize();
renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
show(items[0], list.firstChild);
