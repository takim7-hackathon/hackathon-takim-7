import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import structuresData from '../content/structures.json';
import crewData from '../content/crew.json';
import { GAME, STRUCTURES } from '../sim/balance.js';
import { computeEfficiencies, problemFlags } from '../sim/layout.js';
import { storageCaps } from '../sim/rates.js';
import { makePlaceholder, loadModelAsset, instantiateModel } from './models.js';
import { Environment } from './environment.js';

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

const worldX = (gx) => (gx - (COLS - 1) / 2) * CELL;
const worldZ = (gz) => (gz - (ROWS - 1) / 2) * CELL;

const GHOST_OK = new THREE.Color(0x7cc79a);
const GHOST_BAD = new THREE.Color(0xe66b5f);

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
    this.renderer.domElement.setAttribute('aria-label', '3B üs sahası: ızgara üzerinde yapılar');
    container.appendChild(this.renderer.domElement);

    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.domElement.className = 'label-layer';
    container.appendChild(this.labelRenderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b131b);
    this.scene.fog = new THREE.Fog(0x0b131b, 22, 46);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
    this.camera.position.set(0.7, 11.4, 12.6);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.2, 0.6);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 26;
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
    this.buildCrew();

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.hitPoint = new THREE.Vector3();
    this.bindPointer();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.renderer.setAnimationLoop((t) => {
      this.controls.update();
      this.env.tick(t);
      this.renderer.render(this.scene, this.camera);
      this.labelRenderer.render(this.scene, this.camera);
    });
  }

  buildGround() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: 0x111b24, roughness: 1, metalness: 0 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.03;
    this.scene.add(ground);

    // Ufukta hafif Ay yüzeyi izlenimi: ızgaranın dışında kalan geniş halka
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(13, 24, 64),
      new THREE.MeshBasicMaterial({ color: 0x1a2a37, transparent: true, opacity: 0.32, side: THREE.DoubleSide }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = -0.02;
    this.scene.add(halo);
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
    const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x2d4254, transparent: true, opacity: 0.72 }));
    this.scene.add(lines);

    const borderPts = [
      -HALF_X, 0.006, -HALF_Z, HALF_X, 0.006, -HALF_Z,
      HALF_X, 0.006, -HALF_Z, HALF_X, 0.006, HALF_Z,
      HALF_X, 0.006, HALF_Z, -HALF_X, 0.006, HALF_Z,
      -HALF_X, 0.006, HALF_Z, -HALF_X, 0.006, -HALF_Z,
    ];
    const borderGeo = new THREE.BufferGeometry();
    borderGeo.setAttribute('position', new THREE.Float32BufferAttribute(borderPts, 3));
    this.scene.add(new THREE.LineSegments(borderGeo, new THREE.LineBasicMaterial({ color: 0x53728c, transparent: true, opacity: 0.85 })));
  }

  // Geçersiz karede renk körlüğünde de ayırt edilsin diye çapraz tarama (kit §6)
  hatchTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#fff';
    g.lineWidth = 12;
    for (let x = -128; x <= 128; x += 32) {
      g.beginPath();
      g.moveTo(x, 128);
      g.lineTo(x + 128, 0);
      g.stroke();
    }
    return new THREE.CanvasTexture(c);
  }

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
    this.ghost.userData = { planeMat, boxMat, hatch: this.hatchTexture() };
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

  buildCrew() {
    const group = new THREE.Group();
    const z = HALF_Z + 0.9;
    crewData.crew.forEach((c, i) => {
      const holder = new THREE.Group();
      holder.position.set((i - 1.5) * 0.8, 0, z);
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.115, 0.2, 4, 10),
        new THREE.MeshStandardMaterial({ color: 0xd9dde3, roughness: 0.55, metalness: 0.15 }),
      );
      body.position.y = 0.24;
      const visor = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0x24384c, roughness: 0.25, metalness: 0.5 }),
      );
      visor.position.set(0, 0.455, 0.02);
      holder.add(body, visor);
      group.add(holder);
      if (c.model) {
        loadModelAsset(c.model).then((src) => {
          if (!src || !holder.parent) return;
          holder.clear();
          const astronaut = instantiateModel(src);
          astronaut.scale.setScalar(0.5); // astronot yapılardan küçük görünsün
          holder.add(astronaut);
        });
      }
    });
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.72),
      new THREE.MeshBasicMaterial({ color: 0x14212c, transparent: true, opacity: 0.75 }),
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, 0.002, z);
    group.add(pad);
    const labelEl = document.createElement('div');
    labelEl.className = 'tag3d';
    labelEl.innerHTML = '<b>Mürettebat</b> <span class="tag-meta">4 kişi</span>';
    const label = new CSS2DObject(labelEl);
    label.position.set(0, 0.75, z);
    group.add(label);
    this.scene.add(group);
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
    if (!CONNECTOR_TYPES.has(s.type)) {
      const door = new THREE.Mesh(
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

    const record = { node, visual, labelEl, meshes: [], baseHex, statusClass: '', type: s.type, uid: s.uid };
    this.registerMeshes(record, visual);
    node.userData.record = record;

    // GLB varsa arka planda yükle ve geçici bloğun yerine koy
    if (entry.model) {
      loadModelAsset(entry.model).then((src) => {
        if (!src || !record.node.parent) return;
        const model = instantiateModel(src);
        model.rotation.y = THREE.MathUtils.degToRad(entry.yaw || 0); // modelin kapısı +z'ye baksın
        node.remove(record.visual);
        record.visual = model;
        record.meshes = [];
        node.add(model);
        this.registerMeshes(record, model);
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
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const mat of mats) {
        record.meshes.push({ mesh: o, mat, base: mat.color ? mat.color.getHex() : 0xffffff });
      }
    });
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
    const alive = new Set();
    for (const s of state.structures) {
      alive.add(s.uid);
      let record = this.nodes.get(s.uid);
      if (!record) record = this.createNode(s);
      record.node.position.copy(this.worldPos(s.x, s.z));
      record.node.rotation.y = (s.rot || 0) * (Math.PI / 2);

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

  // Yerleştirme/taşıma önizleme karesi: mode 'ok' | 'bad' | null
  setGhost(cell, mode) {
    if (!cell || !mode) {
      this.ghost.visible = false;
      return;
    }
    this.ghost.visible = true;
    this.ghost.position.set(worldX(cell.x), 0, worldZ(cell.z));
    const c = mode === 'ok' ? GHOST_OK : GHOST_BAD;
    this.ghost.userData.planeMat.color.copy(c);
    this.ghost.userData.boxMat.color.copy(c);
    const { planeMat, hatch } = this.ghost.userData;
    const map = mode === 'ok' ? null : hatch;
    if (planeMat.map !== map) {
      planeMat.map = map;
      planeMat.opacity = map ? 0.85 : 0.38;
      planeMat.needsUpdate = true;
    }
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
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

  bindPointer() {
    const el = this.renderer.domElement;
    el.addEventListener('pointermove', (ev) => {
      const cell = this.cellFromEvent(ev);
      const key = cell ? `${cell.x},${cell.z}` : '';
      if (key === this.lastHoverKey) return;
      this.lastHoverKey = key;
      this.onHover(cell);
    });
    el.addEventListener('pointerleave', () => {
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
      this.onCellClick(this.cellFromEvent(ev));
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
