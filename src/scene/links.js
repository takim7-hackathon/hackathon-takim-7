import * as THREE from 'three';
import { DOOR_DIRS, PRESSURIZED_CONNECTORS } from '../sim/balance.js';
import { connectorFits, isConnector } from '../sim/layout.js';
import { nodesJoin } from '../sim/guide.js';

// Yapılar arasındaki görünür bağlantılar (K-059, yalnız görüntü; bağlantı kuralı sim'de K-042).
// Çalışan bir yapının kapısı ile baktığı düğüm arasına ve komşu düğümlerin arasına çizilir:
// Koridor hattı ile yol hattını hava kilidi birleştirir: bir ucu koridora, öteki ucu rampayla yola (K-061).
//  · tünel: basınçlı düğüme (koridor, hava kilidi, merkez yapı) · rampa: yola · kablo: röle ve menzil genişleticiye
const tubeGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.62, 14).rotateX(Math.PI / 2);
const ringGeo = new THREE.TorusGeometry(0.112, 0.016, 8, 18);
const rampGeo = new THREE.BoxGeometry(0.3, 0.035, 0.5);
const cableGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.66, 8).rotateX(Math.PI / 2);
const tubeMat = new THREE.MeshStandardMaterial({ color: 0xc3c8cd, roughness: 0.7, metalness: 0.15 });
const ringMat = new THREE.MeshStandardMaterial({ color: 0x8d959c, roughness: 0.55, metalness: 0.35 });
const rampMat = new THREE.MeshStandardMaterial({ color: 0x9ea4a9, roughness: 0.85 });
const cableMat = new THREE.MeshStandardMaterial({ color: 0xe9b44c, emissive: 0x4a3208, roughness: 0.6 });

function part(geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function makeLink(kind) {
  const g = new THREE.Group();
  if (kind === 'tube') {
    g.add(part(tubeGeo, tubeMat, 0, 0.16, 0));
    for (const z of [-0.14, 0, 0.14]) g.add(part(ringGeo, ringMat, 0, 0.16, z));
  } else if (kind === 'ramp') {
    g.add(part(rampGeo, rampMat, 0, 0.018, 0));
  } else {
    for (const x of [-0.05, 0.05]) g.add(part(cableGeo, cableMat, x, 0.024, 0));
  }
  return g;
}

function kindFor(a, b) {
  const pa = PRESSURIZED_CONNECTORS.has(a.type);
  const pb = PRESSURIZED_CONNECTORS.has(b.type);
  if (isConnector(a.type) && pa !== pb) return nodesJoin(a.type, b.type) ? 'ramp' : null; // koridor yola doğrudan açılmaz
  if (pb) return 'tube';
  return b.type === 'road' || a.type === 'road' ? 'ramp' : 'cable';
}

// Hangi bağlantılar çizilecek? passageAxis(s): geçidin uzandığı eksen 'x' | 'z', geçit değilse null.
export function findLinks(structures, passageAxis) {
  const byCell = new Map(structures.filter((s) => s.status === 'active').map((s) => [`${s.x},${s.z}`, s]));
  const links = [];
  for (const s of byCell.values()) {
    if (!isConnector(s.type)) {
      const [dx, dz] = DOOR_DIRS[(((s.rot || 0) % 4) + 4) % 4];
      const n = byCell.get(`${s.x + dx},${s.z + dz}`);
      if (n && connectorFits(s.type, n.type)) links.push({ from: s, dx, dz, kind: kindFor(s, n), door: true });
      continue;
    }
    for (const [dx, dz] of [[1, 0], [0, 1]]) { // her düğüm çifti bir kez
      const n = byCell.get(`${s.x + dx},${s.z + dz}`);
      if (!n || !isConnector(n.type)) continue;
      const kind = kindFor(s, n);
      const axis = dx ? 'x' : 'z';
      const pa = passageAxis(s); const pb = passageAxis(n);
      if (!kind || (pa && pb && (pa === axis) === (pb === axis))) continue; // uç uca zaten birleşik ya da yan yana paralel
      links.push({ from: s, dx, dz, kind, door: false });
    }
  }
  return links;
}

export class LinkView {
  constructor(scene, worldPos) {
    this.group = new THREE.Group();
    this.worldPos = worldPos;
    this.key = '';
    scene.add(this.group);
  }

  // Bağlantıları tazeler; kapısı bağlı yapıların uid kümesini döndürür.
  update(structures, passageAxis) {
    const links = findLinks(structures, passageAxis);
    const key = links.map((l) => `${l.from.x},${l.from.z},${l.dx},${l.dz},${l.kind}`).join('|');
    if (key !== this.key) {
      this.key = key;
      this.group.clear(); // geometri ve malzeme ortaktır, silinmez
      for (const l of links) {
        const g = makeLink(l.kind);
        const p = this.worldPos(l.from.x, l.from.z);
        g.position.set(p.x + l.dx * 0.5, 0, p.z + l.dz * 0.5);
        g.rotation.y = Math.atan2(l.dx, l.dz);
        this.group.add(g);
      }
    }
    return new Set(links.filter((l) => l.door).map((l) => l.from.uid));
  }
}
