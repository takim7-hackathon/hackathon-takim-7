import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import crewData from '../content/crew.json';
import { GAME } from '../sim/balance.js';
import { eventsOnDay } from '../sim/rates.js';
import { loadModelAsset, instantiateModel } from './models.js';

// Mürettebat görünümü (K-057, yalnız görüntü; sim kurallarını ve puanı değiştirmez).
// Astronotlar çalışan yapıların kapısının önünde durur:
//  · Bugün görevi yapılmış yapı (sera toplama, bilim ölçümü, oksijen takviyesi) önce gelir: biri oraya yürür.
//  · Sonra iş yapılan yapılar, öncelik sırasıyla (sera, bilim istasyonu, yaşam desteği ...).
//  · Yer bulamayan astronot üssün güney kenarındaki bekleme yerinde durur.
//  · "Uzun gece" sürerken uyku alanı çalışıyorsa hepsi oraya yürüyüp içeri girer (görünmez).
// Bekleyen astronot yavaşça sağa sola döner; görevi yapılmış yapıdaki astronot öne eğilip çalışır.
const CELL = 1.0;
const COLS = GAME.grid.cols;
const ROWS = GAME.grid.rows;
const wx = (gx) => (gx - (COLS - 1) / 2) * CELL;
const wz = (gz) => (gz - (ROWS - 1) / 2) * CELL;
const WAIT_Z = (ROWS * CELL) / 2 + 0.9;
const SPEED = 1.6; // birim/saniye (yalnız görüntü)

const WORK_PRIORITY = [
  'greenhouse', 'science-station', 'life-support', 'rover-garage', 'medbay', 'water-refinery',
  'water-recovery', 'galley', 'central-hub', 'hygiene-exercise', 'cooling', 'landing-pad', 'reactor',
];

// Yapının yanında durulacak yer: önce kapı yönü, sonra öteki yanlar; komşu karesi boş olan ilk yan
// (kapı çoğu zaman koridora bakar, astronot koridorun içine girmesin diye)
function workSpot(s, side, occupied) {
  const a = (s.rot || 0) * (Math.PI / 2);
  const dirs = [0, 1, -1, 2].map((k) => [Math.round(Math.sin(a + k * Math.PI / 2)), Math.round(Math.cos(a + k * Math.PI / 2))]);
  const free = dirs.find(([dx, dz]) => {
    const nx = s.x + dx; const nz = s.z + dz;
    return nx >= 0 && nz >= 0 && nx < COLS && nz < ROWS && !occupied.has(`${nx},${nz}`);
  }) || dirs[0];
  const [dx, dz] = free;
  const x = wx(s.x) + dx * 0.62 - dz * side * 0.2;
  const z = wz(s.z) + dz * 0.62 + dx * side * 0.2;
  return { x, z, lookX: wx(s.x), lookZ: wz(s.z) };
}

function placeholderAstronaut() {
  const g = new THREE.Group();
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
  g.add(body, visor);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export class CrewView {
  constructor(scene) {
    this.group = new THREE.Group();
    this.members = crewData.crew.map((c, i) => {
      const holder = new THREE.Group(); // konum + yön
      const pose = new THREE.Group(); // eğilme / sallanma
      holder.add(pose);
      pose.add(placeholderAstronaut());
      const home = { x: (i - 1.5) * 0.8, z: WAIT_Z, lookX: (i - 1.5) * 0.8, lookZ: 0 };
      holder.position.set(home.x, 0, home.z);
      this.group.add(holder);
      if (c.model) {
        loadModelAsset(c.model).then((src) => {
          if (!src) return;
          pose.clear();
          const m = instantiateModel(src, -90); // modeller +x'e bakıyor; yürüyüş yönü +z
          m.scale.setScalar(0.5); // astronot yapılardan küçük görünsün
          m.traverse((o) => { if (o.isMesh) o.castShadow = true; });
          pose.add(m);
        });
      }
      return {
        holder, pose, home, phase: i * 1.7, target: home, targetUid: null, working: false, hideOnArrive: false,
      };
    });

    this.pad = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.72),
      new THREE.MeshBasicMaterial({ color: 0x14212c, transparent: true, opacity: 0.75 }),
    );
    this.pad.rotation.x = -Math.PI / 2;
    this.pad.position.set(0, 0.002, WAIT_Z);
    this.group.add(this.pad);

    this.labelEl = document.createElement('div');
    this.labelEl.className = 'tag3d';
    this.label = new CSS2DObject(this.labelEl);
    this.label.position.set(0, 0.75, WAIT_Z);
    this.group.add(this.label);
    scene.add(this.group);
    this.last = null;
  }

  update(state, operational) {
    const members = this.members;
    const night = eventsOnDay(state.day).longNight;
    const active = state.structures.filter((s) => s.status === 'active' && operational.has(s.uid));
    const sleep = active.find((s) => s.type === 'sleep-quarters');
    const occupied = new Set(state.structures.map((s) => `${s.x},${s.z}`));

    if (night && sleep) {
      members.forEach((m, i) => {
        m.target = workSpot(sleep, i % 2 ? 1 : -1, occupied);
        m.targetUid = sleep.uid;
        m.working = false;
        m.hideOnArrive = true;
      });
      this.labelEl.innerHTML = '<b>Mürettebat</b> <span class="tag-meta">uyku alanında · uzun gece</span>';
      this.label.position.set(m0(sleep).x, 1.45, m0(sleep).z);
      this.label.visible = true;
      this.pad.visible = false;
      return;
    }

    // İş yerleri: bugün görevi yapılan yapılar önce, sonra öncelik sırası; her yapıya bir astronot
    const spots = active
      .filter((s) => WORK_PRIORITY.includes(s.type))
      .sort((a, b) => ((b.usesToday || 0) - (a.usesToday || 0))
        || (WORK_PRIORITY.indexOf(a.type) - WORK_PRIORITY.indexOf(b.type))
        || (a.uid < b.uid ? -1 : 1))
      .slice(0, members.length);
    const chosen = new Map(spots.map((s) => [s.uid, s]));
    // Yeri hâlâ listede olan astronot yerinde kalır (gereksiz yer değiştirme olmasın)
    const taken = new Set();
    const free = [];
    for (const m of members) {
      if (m.targetUid && chosen.has(m.targetUid) && !taken.has(m.targetUid)) taken.add(m.targetUid);
      else free.push(m);
    }
    const open = spots.filter((s) => !taken.has(s.uid));
    for (const m of free) {
      const s = open.shift();
      m.targetUid = s ? s.uid : null;
    }
    let waiting = 0;
    members.forEach((m, i) => {
      const s = m.targetUid ? chosen.get(m.targetUid) : null;
      m.hideOnArrive = false;
      m.holder.visible = true;
      if (s) {
        m.target = workSpot(s, i % 2 ? 1 : -1, occupied);
        m.working = (s.usesToday || 0) >= 1;
      } else {
        m.target = m.home;
        m.working = false;
        waiting += 1;
      }
    });
    this.pad.visible = waiting > 0;
    this.label.visible = waiting > 0;
    this.label.position.set(0, 0.75, WAIT_Z);
    this.labelEl.innerHTML = waiting === members.length
      ? `<b>Mürettebat</b> <span class="tag-meta">${members.length} kişi</span>`
      : `<b>Bekleyen</b> <span class="tag-meta">${waiting} kişi</span>`;
  }

  // Herkes yürümeden bekleme yerine döner (açılış sahnesinin başı ve sonu)
  reset() {
    for (const m of this.members) {
      m.holder.position.set(m.home.x, 0, m.home.z);
      m.holder.rotation.y = Math.PI;
      m.holder.visible = true;
    }
  }

  tick(t) {
    const now = t / 1000;
    const dt = this.last === null ? 0 : Math.min(0.1, now - this.last);
    this.last = now;
    for (const m of this.members) {
      const p = m.holder.position;
      const dx = m.target.x - p.x; const dz = m.target.z - p.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.02) {
        // Yürüyor: hedefe dön, adım adım ilerle, hafif zıpla
        m.holder.visible = true;
        const stepLen = Math.min(dist, SPEED * dt);
        p.x += (dx / dist) * stepLen;
        p.z += (dz / dist) * stepLen;
        m.holder.rotation.y = turn(m.holder.rotation.y, Math.atan2(dx, dz), dt * 10);
        m.pose.position.y = Math.abs(Math.sin(now * 9 + m.phase)) * 0.04;
        m.pose.rotation.set(0.08, 0, 0);
        continue;
      }
      if (m.hideOnArrive) { m.holder.visible = false; continue; }
      const look = Math.atan2(m.target.lookX - p.x, m.target.lookZ - p.z);
      if (m.working) {
        // Çalışıyor: yapıya dönük, öne eğilip kalkar
        m.holder.rotation.y = turn(m.holder.rotation.y, look, dt * 6);
        m.pose.rotation.set(0.18 + Math.sin(now * 2.2 + m.phase) * 0.12, 0, 0);
        m.pose.position.y = 0;
      } else {
        // Bekliyor: yavaşça sağa sola bakar, hafifçe nefes alır
        m.holder.rotation.y = turn(m.holder.rotation.y, look + Math.sin(now * 0.5 + m.phase) * 0.6, dt * 2);
        m.pose.rotation.set(0, 0, Math.sin(now * 1.1 + m.phase) * 0.03);
        m.pose.position.y = Math.sin(now * 1.6 + m.phase) * 0.006;
      }
    }
  }
}

function m0(s) {
  return { x: wx(s.x), z: wz(s.z) };
}

// Açıyı en kısa yönden hedefe yaklaştır
function turn(from, to, k) {
  let d = to - from;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return from + d * Math.min(1, k);
}
