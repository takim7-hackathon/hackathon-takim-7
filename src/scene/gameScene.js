import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import structuresData from '../content/structures.json';
import { GAME, STRUCTURES } from '../sim/balance.js';
import { computeEfficiencies, problemFlags } from '../sim/layout.js';
import { storageCaps } from '../sim/rates.js';
import { makePlaceholder, loadModelAsset, instantiateModel, SLOT_SIZE } from './models.js';
import { Environment } from './environment.js';
import { Opening } from './opening.js';
import { Terrain } from './terrain.js';
import { CrewView } from './crew.js';
import { LinkView, PASSAGE_TYPES, makeRailGates } from './links.js';

const FLAG_TEXT = { 'bağsız': 'bağsız', o2: 'oksijen düşük', water: 'su düşük', food: 'yiyecek düşük', energy: 'enerji düşük' };

// Faz 5 · 3B üs sahası. Yalnızca durumu OKUR (sim'e yazmaz); tıklama/fare olaylarını uygulamaya bildirir.
const CELL = 1.0;
const COLS = GAME.grid.cols;
const ROWS = GAME.grid.rows;
const HALF_X = (COLS * CELL) / 2;
const HALF_Z = (ROWS * CELL) / 2;

const CAT_COLOR = Object.fromEntries(structuresData.categories.map((c) => [c.id, c.color]));
const ENTRY = Object.fromEntries(structuresData.structures.map((s) => [s.id, s]));
const CONNECTOR_TYPES = new Set(Object.entries(STRUCTURES).filter(([, v]) => v.connector).map(([k]) => k));

const flat = (g) => g.rotateX(-Math.PI / 2);
const HINT_GEO = {
  cell: flat(new THREE.PlaneGeometry(0.86, 0.86)),
  ring: flat(new THREE.RingGeometry(0.4, 0.48, 40)),
  arrow: new THREE.ConeGeometry(0.13, 0.28, 4).rotateX(Math.PI),
};
const HINT_MAT = {
  cell: new THREE.MeshBasicMaterial({ color: 0x7cc79a, transparent: true, opacity: 0.3, depthWrite: false }),
  plate: new THREE.MeshBasicMaterial({ color: 0xe9b44c, transparent: true, opacity: 0.28, depthWrite: false }),
  star: new THREE.MeshBasicMaterial({ color: 0xffc85a, transparent: true, depthWrite: false }),
  arrow: new THREE.MeshBasicMaterial({ color: 0xffc85a }),
};

const worldX = (gx) => (gx - (COLS - 1) / 2) * CELL;
const worldZ = (gz) => (gz - (ROWS - 1) / 2) * CELL;

const GHOST_OK = new THREE.Color(0x7cc79a);
const GHOST_BAD = new THREE.Color(0xe66b5f);

// Yapı konamayan kare: kırmızı çapraz tarama (kit Faz 5)
function hatchTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(230,107,95,0.2)';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(240,96,82,0.95)';
  g.lineWidth = 9;
  for (let i = -128; i < 256; i += 26) {
    g.beginPath();
    g.moveTo(i, 132);
    g.lineTo(i + 136, -4);
    g.stroke();
  }
  g.lineWidth = 12;
  g.strokeRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const FOV = 42;
const FIT_ASPECT = 1.25; // saha bu en/boy oranında tam sığar
export function fitFov(aspect) {
  const k = Math.max(1, FIT_ASPECT / aspect);
  return Math.min(75, 2 * Math.atan(Math.tan((FOV * Math.PI) / 360) * k) * (180 / Math.PI));
}

export class GameScene {
  constructor(container, { onHover, onCellClick, onCancel }) {
    this.container = container;
    this.onHover = onHover;
    this.onCellClick = onCellClick;
    this.onCancel = onCancel;
    this.nodes = new Map();
    this.lastHoverKey = '';
    this.pointerDown = null;

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true; // yapı ve kayaların uzun gölgeleri
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.setAttribute('aria-label', '3B üs sahası: ızgara üzerinde yapılar');
    container.appendChild(this.renderer.domElement);

    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.domElement.className = 'label-layer';
    container.appendChild(this.labelRenderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x030507);
    // Ay'da sis yoktur; çok uzakta hafif solma yalnızca 6 km'lik arazi parçasının kenarını yumuşatır
    // (kenar ayrıca arazi renginde karartılır). Yakın ve orta mesafedeki tepeler net görünür (Oyun).
    this.scene.fog = new THREE.Fog(0x030507, 70, 150);

    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
    this.camera.position.set(0.7, 11.4, 12.6);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.2, 0.6);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    // İki parmakla yakınlaştırma telefonda hızlı geliyordu (dış test, 23.12); farede hız aynı kalır
    this.renderer.domElement.addEventListener('pointerdown', (ev) => {
      this.controls.zoomSpeed = ev.pointerType === 'touch' ? 0.5 : 1;
    }, { capture: true });
    this.controls.minDistance = 6;
    this.controls.maxDistance = 42;
    this.controls.maxPolarAngle = Math.PI * 0.46;
    this.controls.minPolarAngle = 0.18;
    this.controls.update();

    this.env = new Environment(this.scene); // ışık, gün-gece, yapı ışıkları, iniş tozu (veriye bağlı)
    this.buildGround();
    this.buildGrid();

    this.structuresRoot = new THREE.Group();
    this.scene.add(this.structuresRoot);
    this.buildGhost();
    this.buildSelectionRing();
    this.hints = new THREE.Group(); // yerleştirme önerileri (K-060)
    this.scene.add(this.hints);
    this.links = new LinkView(this.scene, (x, z) => this.worldPos(x, z)); // tünel, rampa, kablo (K-059)
    this.hoverUid = null;
    this.placing = false;
    this.crew = new CrewView(this.scene); // astronotlar çalıştıkları yapının başında (K-057)

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.hitPoint = new THREE.Vector3();
    this.bindPointer();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.renderer.setAnimationLoop((t) => {
      const dt = Math.min(0.1, (t - (this.lastTick ?? t)) / 1000);
      this.lastTick = t;
      if (this.opening) this.opening.tick(dt);
      else this.controls.update();
      this.env.tick(t);
      this.crew.tick(t);
      if (this.star) {
        const w = Math.sin(t / 260);
        this.star.userData.ring.scale.setScalar(1 + w * 0.07);
        this.star.userData.arrow.position.y = 0.95 + w * 0.09;
      }
      this.renderer.render(this.scene, this.camera);
      this.labelRenderer.render(this.scene, this.camera);
    });
  }

  buildGround() {
    // Gerçek Ay arazisi (NASA LOLA) + yıldızlı gökyüzü ve Dünya; bölge update() içinde seçilir
    this.terrain = new Terrain(this.scene);
  }

  buildGrid() {
    const verts = [];
    for (let i = 0; i <= COLS; i += 1) {
      const x = -HALF_X + i * CELL;
      verts.push(x, 0.004, -HALF_Z, x, 0.004, HALF_Z);
    }
    for (let j = 0; j <= ROWS; j += 1) {
      const z = -HALF_Z + j * CELL;
      verts.push(-HALF_X, 0.004, z, HALF_X, 0.004, z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x5f8099, transparent: true, opacity: 0.55 }));
    this.grid = new THREE.Group();
    this.scene.add(this.grid);
    this.grid.add(lines);

    const borderPts = [
      -HALF_X, 0.006, -HALF_Z, HALF_X, 0.006, -HALF_Z,
      HALF_X, 0.006, -HALF_Z, HALF_X, 0.006, HALF_Z,
      HALF_X, 0.006, HALF_Z, -HALF_X, 0.006, HALF_Z,
      -HALF_X, 0.006, HALF_Z, -HALF_X, 0.006, -HALF_Z,
    ];
    const borderGeo = new THREE.BufferGeometry();
    borderGeo.setAttribute('position', new THREE.Float32BufferAttribute(borderPts, 3));
    this.grid.add(new THREE.LineSegments(borderGeo, new THREE.LineBasicMaterial({ color: 0x53728c, transparent: true, opacity: 0.85 })));
  }

  // Açılış sahnesi (K-047): bitince ya da geçilince stopOpening çağrılır
  playOpening(callbacks) {
    this.stopOpening();
    this.opening = new Opening(this, callbacks);
  }

  stopOpening() {
    this.opening?.stop();
    this.opening = null;
  }

  setGridVisible(on) { this.grid.visible = on; }

  buildGhost() {
    this.ghost = new THREE.Group();
    const planeMat = new THREE.MeshBasicMaterial({ color: GHOST_OK, transparent: true, opacity: 0.38, depthWrite: false });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), planeMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0.035;
    const boxMat = new THREE.LineBasicMaterial({ color: GHOST_OK, transparent: true, opacity: 0.95 });
    const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.54, 0.4, 0.54)), boxMat);
    box.position.y = 0.22;
    this.ghost.add(plane, box);
    const badMat = new THREE.MeshBasicMaterial({ map: hatchTexture(), transparent: true, depthWrite: false });
    this.ghost.userData = { plane, planeMat, badMat, boxMat };
    this.ghost.visible = false;
    this.scene.add(this.ghost);
  }

  buildSelectionRing() {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.56, 36),
      new THREE.MeshBasicMaterial({ color: 0xe9b44c, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.045;
    ring.visible = false;
    this.selectionRing = ring;
    this.scene.add(ring);
  }

  worldPos(gx, gz) {
    return new THREE.Vector3(worldX(gx), 0, worldZ(gz));
  }

  createNode(s) {
    const entry = ENTRY[s.type];
    const baseHex = CAT_COLOR[entry.category] || '#5fb3e8';
    const node = new THREE.Group();
    node.position.copy(this.worldPos(s.x, s.z));
    node.rotation.y = (s.rot || 0) * (Math.PI / 2);

    const color = new THREE.Color(baseHex);
    let visual = makePlaceholder(color);
    node.add(visual);

    // Kapı işareti (kapı kuralı): yapının +z yüzünde; node döndükçe kapı da döner.
    let door = null;
    if (!CONNECTOR_TYPES.has(s.type)) {
      door = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.025, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xe9b44c, emissive: 0x6a4a10, roughness: 0.5 }),
      );
      door.position.set(0, 0.015, 0.41); // yerde eşik şeridi: modelin önünü kapatmaz
      node.add(door);
    }

    const labelEl = document.createElement('div');
    labelEl.className = 'tag3d';
    const label = new CSS2DObject(labelEl);
    label.position.set(0, 1.02, 0);
    node.add(label);

    const record = { node, visual, door, label, labelImportant: false, labelEl, meshes: [], baseHex, statusClass: '', type: s.type, uid: s.uid };
    this.registerMeshes(record, visual);
    node.userData.record = record;

    // GLB varsa arka planda yükle ve geçici bloğun yerine koy
    if (entry.model) {
      loadModelAsset(entry.model).then((src) => {
        if (!src || !record.node.parent) return;
        const model = instantiateModel(src, entry.yaw);
        if (PASSAGE_TYPES.has(s.type)) model.scale.z = CELL / SLOT_SIZE; // geçit kare boyunca uzar, komşusuyla birleşir
        if (s.type === 'road') record.setGates = makeRailGates(model);
        node.remove(record.visual);
        record.visual = model;
        record.meshes = [];
        node.add(model);
        this.registerMeshes(record, model);
        this.applyPlan(record, record.planNode);
        this.applyStatus(record, record.statusClass);
      });
    }

    this.structuresRoot.add(node);
    this.nodes.set(s.uid, record);
    return record;
  }

  registerMeshes(record, visual) {
    visual.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const mat of mats) {
        record.meshes.push({ mesh: o, mat, base: mat.color ? mat.color.getHex() : 0xffffff });
      }
    });
  }

  // Bağlantı planının modele etkisi: köşedeki koridor yerine dirsek çizilir, yol korkuluğunda açıklık olur
  applyPlan(record, node) {
    record.planNode = node;
    if (!node) return;
    record.visual.visible = !(node.corner && node.s.type === 'corridor');
    const gate = (i) => node.gates?.[(node.angle + i) % 4] || 0;
    record.setGates?.(gate(1), gate(3));
  }

  applyStatus(record, statusClass) {
    record.statusClass = statusClass;
    for (const { mat, base } of record.meshes) {
      if (!mat.color) continue;
      if (statusClass === 'disconnected') {
        mat.color.setHex(0x66727e);
        mat.transparent = false;
        mat.opacity = 1;
      } else if (statusClass === 'building') {
        mat.color.setHex(base);
        mat.transparent = true;
        mat.opacity = 0.5;
      } else {
        mat.color.setHex(base);
        mat.transparent = false;
        mat.opacity = 1;
      }
      mat.needsUpdate = true;
    }
  }

  // Durumu sahneye yansıtır: yapıları ekler/günceller, etiketleri ve seçim halkasını tazeler.
  update(state, view) {
    const { operational, efficiency } = computeEfficiencies(state.structures);
    const flags = problemFlags(state.structures, state.resources, storageCaps(state));
    this.env.update(state, operational);
    this.terrain.setRegion(state.regionId);
    this.crew.update(state, operational);
    const alive = new Set();
    const plan = this.links.update(state.structures);
    this.placing = Boolean(view.selectedType || view.moveUid);
    for (const s of state.structures) {
      alive.add(s.uid);
      let record = this.nodes.get(s.uid);
      if (!record) record = this.createNode(s);
      record.node.position.copy(this.worldPos(s.x, s.z));
      record.cell = { x: s.x, z: s.z };
      record.node.rotation.y = (plan.nodes.get(s.uid)?.angle ?? (s.rot || 0)) * (Math.PI / 2);
      this.applyPlan(record, plan.nodes.get(s.uid));

      const entry = ENTRY[s.type];
      const selected = s.uid === view.selectedUid;
      let statusClass; let meta;
      if (s.status === 'building') {
        statusClass = 'building';
        meta = `${Math.max(0, Math.ceil(s.remainingHours))} sa`;
      } else if (!operational.has(s.uid)) {
        statusClass = 'disconnected';
        meta = 'bağsız';
      } else {
        statusClass = 'active';
        meta = `%${Math.round((efficiency.get(s.uid) ?? 1) * 100)}`;
      }
      this.applyStatus(record, statusClass);
      // Sorun ikonu (kit §6): bağsız yapı ya da deposu %20 altına düşen kaynağın üreticisi/deposu
      const f = flags.get(s.uid);
      const warn = f ? `<span class="tag-warn" title="${f.map((k) => FLAG_TEXT[k]).join(', ')}">⚠ ${FLAG_TEXT[f[0]]}</span>` : '';
      record.labelEl.className = `tag3d ${statusClass === 'active' ? '' : statusClass} ${selected ? 'selected' : ''} ${f ? 'problem' : ''}`;
      record.labelEl.innerHTML = `<b>${entry.name}</b> <span class="tag-meta">${meta}</span>${warn}`;
      // Etiket yalnız gerektiğinde görünür: seçili, inşaatta, bağsız ya da sorunlu; ayrıca üstüne gelince
      record.labelImportant = selected || statusClass !== 'active' || Boolean(f);
      record.label.visible = record.labelImportant || s.uid === this.hoverUid;
      if (record.door) record.door.visible = !plan.doors.has(s.uid); // bağlıysa bağlantının kendisi görünür
    }

    for (const [uid, record] of this.nodes) {
      if (alive.has(uid)) continue;
      this.structuresRoot.remove(record.node);
      record.labelEl.remove();
      this.nodes.delete(uid);
    }

    const sel = state.structures.find((s) => s.uid === view.selectedUid);
    if (sel) {
      this.selectionRing.position.set(worldX(sel.x), 0.045, worldZ(sel.z));
      this.selectionRing.visible = true;
    } else {
      this.selectionRing.visible = false;
    }
  }

  // Seçili yapı için uygun kareler (yeşil) ve önerilen kare (sarı halka + ok)
  setHints(cells, star) {
    const key = JSON.stringify([cells, star]);
    if (key === this.hintKey) return;
    this.hintKey = key;
    this.hints.clear();
    this.star = null;
    this.hintTotal = cells.length;
    for (const c of cells) {
      if (star && c.x === star.x && c.z === star.z) continue;
      const m = new THREE.Mesh(HINT_GEO.cell, HINT_MAT.cell);
      m.position.set(worldX(c.x), 0.03, worldZ(c.z));
      this.hints.add(m);
    }
    if (!star) return;
    this.star = new THREE.Group();
    const ring = new THREE.Mesh(HINT_GEO.ring, HINT_MAT.star);
    ring.position.y = 0.04;
    const plate = new THREE.Mesh(HINT_GEO.cell, HINT_MAT.plate);
    plate.position.y = 0.032;
    const arrow = new THREE.Mesh(HINT_GEO.arrow, HINT_MAT.arrow);
    this.star.add(ring, plate, arrow);
    this.star.userData = { ring, arrow };
    this.star.position.set(worldX(star.x), 0, worldZ(star.z));
    this.hints.add(this.star);
  }

  hasStar() { return Boolean(this.star); }

  hintCount() { return this.hintTotal || 0; }

  // Yerleştirme/taşıma önizleme karesi: mode 'ok' | 'bad' | null
  setGhost(cell, mode) {
    if (!cell || !mode) {
      this.ghost.visible = false;
      return;
    }
    this.ghost.visible = true;
    this.ghost.position.set(worldX(cell.x), 0, worldZ(cell.z));
    const c = mode === 'ok' ? GHOST_OK : GHOST_BAD;
    const { plane, planeMat, badMat } = this.ghost.userData;
    plane.material = mode === 'ok' ? planeMat : badMat;
    this.ghost.userData.boxMat.color.copy(c);
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    // Dik ekranda (telefon) görüş açısı genişler ki saha yanlardan taşmasın; açılış sahnesi kendi açısını kullanır
    if (!this.opening) this.camera.fov = fitFov(w / h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
  }

  cellFromEvent(ev) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    this.ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    if (!this.raycaster.ray.intersectPlane(this.groundPlane, this.hitPoint)) return null;
    const gx = Math.round(this.hitPoint.x / CELL + (COLS - 1) / 2);
    const gz = Math.round(this.hitPoint.z / CELL + (ROWS - 1) / 2);
    if (gx < 0 || gz < 0 || gx >= COLS || gz >= ROWS) return null;
    return { x: gx, z: gz };
  }

  // Farenin gerçekten üstünde durduğu yapı (yüksek modellerin tepesi arkadaki kareye düşmesin)
  pickStructure(ev) {
    this.cellFromEvent(ev); // ışını fare konumuna ayarlar
    let best = null; let bestDist = Infinity;
    for (const record of this.nodes.values()) {
      this.pickBox.setFromObject(record.visual);
      if (!this.raycaster.ray.intersectBox(this.pickBox, this.pickPoint)) continue;
      const d = this.pickPoint.distanceToSquared(this.raycaster.ray.origin);
      if (d < bestDist) { bestDist = d; best = record; }
    }
    return best;
  }

  setHover(uid) {
    if (uid === this.hoverUid) return;
    this.hoverUid = uid;
    for (const r of this.nodes.values()) r.label.visible = r.labelImportant || r.uid === uid;
  }

  bindPointer() {
    const el = this.renderer.domElement;
    this.pickBox = new THREE.Box3();
    this.pickPoint = new THREE.Vector3();
    el.addEventListener('pointermove', (ev) => {
      if (!ev.buttons) this.setHover(this.pickStructure(ev)?.uid ?? null);
      const cell = this.cellFromEvent(ev);
      const key = cell ? `${cell.x},${cell.z}` : '';
      if (key === this.lastHoverKey) return;
      this.lastHoverKey = key;
      this.onHover(cell);
    });
    el.addEventListener('pointerleave', () => {
      this.setHover(null);
      if (this.lastHoverKey === '') return;
      this.lastHoverKey = '';
      this.onHover(null);
    });
    el.addEventListener('pointerdown', (ev) => {
      if (ev.button === 0) this.pointerDown = { x: ev.clientX, y: ev.clientY };
      if (ev.button === 2) this.rightDown = { x: ev.clientX, y: ev.clientY };
    });
    el.addEventListener('pointerup', (ev) => {
      if (ev.button !== 0 || !this.pointerDown) return;
      const moved = Math.hypot(ev.clientX - this.pointerDown.x, ev.clientY - this.pointerDown.y);
      this.pointerDown = null;
      if (moved > 6) return; // sürükleme (kamera döndürme) tıklama sayılmaz
      // Yerleştirme/taşıma dışında tıklama, görünen yapıyı seçer
      const hit = this.placing ? null : this.pickStructure(ev);
      this.onCellClick(hit ? hit.cell : this.cellFromEvent(ev));
    });
    // Sağ tık (sürüklemeden): yerleştirme/taşımadan vazgeç. Sağ tık sürükle: kamera kaydırma.
    el.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      const d = this.rightDown;
      this.rightDown = null;
      if (d && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 6) return;
      if (this.onCancel) this.onCancel();
    });
  }
}
