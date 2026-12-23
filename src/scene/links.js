import * as THREE from 'three';
import { DOOR_DIRS, PRESSURIZED_CONNECTORS } from '../sim/balance.js';
import { connectorFits, isConnector } from '../sim/layout.js';
import { nodesJoin } from '../sim/guide.js';

// Yapılar arasındaki görünür bağlantılar (K-059, K-062; yalnız görüntü, bağlantı kuralı sim'de K-042).
// planLinks: neyin nereye, hangi parçayla bağlanacağını hesaplar (three.js gerektirmez, testte denetlenir).
// LinkView: planı çizer. Bağlantı inşaat sürerken de görünür (yarı saydam).
//  · tube: yapı kapısı → koridor, hava kilidi, merkez yapı   · arm: basınçlı düğüm ↔ basınçlı düğüm (koridor kalınlığında)
//  · deck: yol ↔ yol kavşağı   · ramp: yol → yapı, hava kilidi, röle   · cable: röle ve menzil genişletici
export const PASSAGE_TYPES = new Set(['corridor', 'road']);

const keyOf = (x, z) => `${x},${z}`;

// Geçidin (koridor, yol) ve öteki düğümlerin görünen açısı; geçit komşu düğümlerinin çok olduğu eksene uzanır.
function nodeAngle(s, byCell) {
  const at = ([dx, dz]) => byCell.get(keyOf(s.x + dx, s.z + dz));
  if (PASSAGE_TYPES.has(s.type)) {
    const weight = (i) => {
      const n = at(DOOR_DIRS[i]);
      if (!n) return 0;
      if (nodesJoin(s.type, n.type)) return n.type === s.type ? 6 : 4;
      return !isConnector(n.type) && connectorFits(n.type, s.type) && (n.rot || 0) % 4 === (i + 2) % 4 ? 1 : 0;
    };
    const alongZ = weight(0) + weight(2); const alongX = weight(1) + weight(3);
    if (alongX !== alongZ) return alongX > alongZ ? 1 : 0;
    return (s.rot || 0) % 2;
  }
  const find = (test) => DOOR_DIRS.findIndex((d) => { const n = at(d); return n && test(n.type); });
  const inner = PRESSURIZED_CONNECTORS.has(s.type) ? find((t) => PRESSURIZED_CONNECTORS.has(t)) : -1;
  if (inner >= 0) return inner; // hava kilidinin bir ucu koridora, karşı ucu yola bakar
  const any = find((t) => nodesJoin(s.type, t));
  return any >= 0 ? any : (s.rot || 0) % 4;
}

export function planLinks(structures) {
  const byCell = new Map(structures.map((s) => [keyOf(s.x, s.z), s]));
  const nodes = new Map(); const links = []; const doors = new Set();
  const neighbor = (s, i) => byCell.get(keyOf(s.x + DOOR_DIRS[i][0], s.z + DOOR_DIRS[i][1]));

  for (const s of structures) {
    if (!isConnector(s.type)) continue;
    const joined = [0, 1, 2, 3].filter((i) => { const n = neighbor(s, i); return n && nodesJoin(s.type, n.type); });
    const corner = PASSAGE_TYPES.has(s.type) && joined.length === 2 && (joined[0] + joined[1]) % 2 === 1;
    nodes.set(s.uid, { s, angle: nodeAngle(s, byCell), joined, corner, used: new Set(joined) });
  }
  // Bu düğümün i yönü geçidin ucu mu (yanı mı)?
  const isEnd = (node, i) => PASSAGE_TYPES.has(node.s.type) && i % 2 === node.angle % 2;

  for (const s of structures) {
    const fade = (n) => s.status !== 'active' || n.status !== 'active';
    if (!isConnector(s.type)) {
      const i = (((s.rot || 0) % 4) + 4) % 4;
      const n = neighbor(s, i);
      if (!n || !connectorFits(s.type, n.type)) continue;
      const kind = PRESSURIZED_CONNECTORS.has(n.type) ? 'tube' : n.type === 'road' ? 'ramp' : 'cable';
      links.push({ from: s, to: n, dir: i, kind, fade: fade(n) });
      doors.add(s.uid);
      nodes.get(n.uid).used.add((i + 2) % 4);
      continue;
    }
    for (const i of [0, 1]) { // her düğüm çifti bir kez
      const n = neighbor(s, i);
      if (!n || !nodesJoin(s.type, n.type)) continue;
      const a = nodes.get(s.uid); const b = nodes.get(n.uid);
      // Aynı tür iki geçit uç uca: modeller zaten birleşir (köşe parçası hariç)
      if (s.type === n.type && isEnd(a, i) && isEnd(b, i) && (s.type === 'road' || (!a.corner && !b.corner))) continue;
      const pa = PRESSURIZED_CONNECTORS.has(s.type); const pb = PRESSURIZED_CONNECTORS.has(n.type);
      let kind = 'cable';
      if (pa && pb) kind = 'arm';
      else if (s.type === 'road' && n.type === 'road') kind = 'deck';
      else if (s.type === 'road' || n.type === 'road') kind = 'ramp';
      links.push({ from: s, to: n, dir: i, kind, fade: fade(n) });
    }
  }
  for (const node of nodes.values()) {
    const ends = [node.angle % 2, (node.angle % 2) + 2];
    // Koridorun boş ucu kapakla kapanır; yolun köşesinde boş uç korkulukla kapanır
    node.caps = node.s.type === 'corridor' && !node.corner ? ends.filter((i) => !node.joined.includes(i)) : [];
    node.closed = node.s.type === 'road' && node.corner ? ends.filter((i) => !node.used.has(i)) : [];
  }
  // Yolun yan korkuluğu, bağlantı olan yerde açılır: yöne göre yarım genişlik
  for (const l of links) {
    for (const [s, i] of [[l.from, l.dir], [l.to, (l.dir + 2) % 4]]) {
      const node = nodes.get(s.uid);
      if (s.type === 'road' && !isEnd(node, i)) (node.gates ??= {})[i] = l.kind === 'deck' ? ROAD.inner : ROAD.ramp;
    }
  }
  return { links, nodes, doors, isEnd };
}

// Model ölçüleri (sahne birimi, kare = 1): yol tablası, korkuluk; koridor gövdesi
const ROAD = { deck: 0.135, inner: 0.2, outer: 0.36, rail: 0.215, ramp: 0.15 };
const TUBE = { y: 0.19, body: 0.15, door: 0.105 };
// Yapının merkezinden bağlantı yüzüne uzaklık (GLB'lerden ölçüldü); parça modelin biraz içine girer
const REACH = {
  reactor: 0.14, 'range-extender': 0.13, 'rover-garage': 0.16, 'cargo-storage': 0.2, 'radiation-shelter': 0.2,
  'water-recovery': 0.25, 'landing-pad': 0.27, 'vehicle-park': 0.28, 'power-relay': 0.25, 'central-hub': 0.2, medbay: 0.28, airlock: 0.27,
};

const material = (color, roughness, metalness = 0, extra = {}) => {
  const solid = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const faded = solid.clone();
  faded.transparent = true; faded.opacity = 0.5; // inşaattaki yapılarla aynı görünüm
  return { solid, faded };
};
const MAT = {
  tube: material(0xd3d6d9, 0.7, 0.12),
  ring: material(0x8d959c, 0.55, 0.35),
  collar: material(0xc4c7ca, 0.75, 0.1),
  deck: material(0x92959a, 0.9),
  rail: material(0xc9cbcd, 0.8),
  cable: material(0xe9b44c, 0.6, 0, { emissive: 0x4a3208 }),
};

const GEO = {
  unitTube: new THREE.CylinderGeometry(1, 1, 1, 24).rotateX(Math.PI / 2),
  unitBox: new THREE.BoxGeometry(1, 1, 1),
  ball: new THREE.SphereGeometry(1, 28, 18),
  ringDoor: new THREE.TorusGeometry(0.112, 0.014, 8, 22),
  collarDoor: new THREE.TorusGeometry(0.118, 0.028, 10, 24),
  collarBody: new THREE.TorusGeometry(0.165, 0.032, 10, 28),
};
// Rampa: z=0'da yol tablası yüksekliğinde, z=1'de yapının eşiğinde
GEO.wedge = (() => {
  const shape = new THREE.Shape([[0, 0], [1, 0], [1, 0.045], [0, ROAD.deck]].map(([a, b]) => new THREE.Vector2(a, b)));
  return new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(-Math.PI / 2);
})();

// Parçalar bağlantının kendi ekseninde kurulur: +z karşı yapıya, başlangıç ilk yapının merkezi
function builder(fade) {
  const g = new THREE.Group();
  const add = (geo, mat, [x, y, z], scale = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, fade ? MAT[mat].faded : MAT[mat].solid);
    m.position.set(x, y, z); m.scale.set(...scale);
    m.castShadow = !fade; m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const pipe = (r, a, b) => add(GEO.unitTube, 'tube', [0, TUBE.y, (a + b) / 2], [r, r, b - a]);
  const box = (mat, x0, x1, y0, y1, z0, z1) => add(GEO.unitBox, mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0]);
  return { g, add, pipe, box };
}

function linkParts(link, plan) {
  const { from, to, dir, kind, fade } = link;
  const b = builder(fade);
  // Bir uçta parçanın başladığı uzaklık
  const start = (s, i) => {
    const node = plan.nodes.get(s.uid);
    if (s.type === 'corridor') return node.corner ? 0 : plan.isEnd(node, i) ? 0.47 : 0.13;
    if (s.type === 'road') return plan.isEnd(node, i) ? 0.49 : ROAD.inner - 0.01;
    return REACH[s.type] ?? 0.31;
  };
  const a = start(from, dir); const z = 1 - start(to, (dir + 2) % 4);
  if (kind === 'tube' || kind === 'arm') {
    const arm = kind === 'arm';
    b.pipe(arm ? TUBE.body : TUBE.door, a, z);
    // Koridorun yan duvarında ve yapı yüzünde bilezik: boru duvara oturur
    for (const [s, i, at, sign] of [[from, dir, a, 1], [to, (dir + 2) % 4, z, -1]]) {
      const node = plan.nodes.get(s.uid);
      const wall = s.type === 'corridor' && !node.corner && !plan.isEnd(node, i);
      // Hava kilidinin ağzı koridordan geniştir: aradaki boşluğu flanş kapatır
      if (s.type === 'airlock' && arm && i % 2 === node.angle % 2) b.add(GEO.unitTube, 'collar', [0, 0.3, at + sign * 0.06], [0.205, 0.205, 0.03]);
      if (wall) b.add(arm ? GEO.collarBody : GEO.collarDoor, 'collar', [0, TUBE.y, at + sign * 0.035]);
    }
    if (arm && plan.nodes.get(from.uid).corner && plan.nodes.get(to.uid).corner) b.add(GEO.collarBody, 'collar', [0, TUBE.y, 0.5]);
    if (!arm) {
      const n = Math.max(1, Math.round((z - a - 0.1) / 0.12));
      for (let k = 1; k <= n; k += 1) b.add(GEO.ringDoor, 'ring', [0, TUBE.y, a + ((z - a) * k) / (n + 1)]);
    }
  } else if (kind === 'deck') {
    b.box('deck', -ROAD.inner, ROAD.inner, 0, ROAD.deck, a, z);
    const edge = (s, i) => (plan.isEnd(plan.nodes.get(s.uid), i) ? 0.5 : ROAD.outer);
    const r0 = edge(from, dir); const r1 = 1 - edge(to, (dir + 2) % 4);
    if (r1 - r0 > 0.01) for (const s of [-1, 1]) b.box('rail', ...[s * ROAD.inner, s * ROAD.outer].sort((p, q) => p - q), 0, ROAD.rail, r0, r1);
  } else if (kind === 'ramp') {
    // Rampa her zaman yoldan başlar
    const road = from.type === 'road';
    const m = b.add(GEO.wedge, 'deck', [0, 0, road ? a : z], [ROAD.ramp * 2, 1, z - a]);
    if (!road) m.rotation.y = Math.PI;
  } else {
    for (const x of [-0.05, 0.05]) b.add(GEO.unitTube, 'cable', [x, 0.024, (a + z) / 2], [0.022, 0.022, z - a]);
  }
  return b.g;
}

// Düğümün kendi ek parçaları: koridor köşesi, uç kapağı, yol kapı kenarları, köşe korkuluğu
function nodeParts(node) {
  const fade = node.s.status !== 'active';
  const g = new THREE.Group();
  const side = (i) => { const b = builder(fade); b.g.rotation.y = i * (Math.PI / 2); g.add(b.g); return b; };
  if (node.s.type === 'corridor' && node.corner) side(0).add(GEO.ball, 'tube', [0, TUBE.y, 0], [0.185, 0.185, 0.185]);
  for (const i of node.caps) {
    const b = side(i);
    b.add(GEO.ball, 'tube', [0, TUBE.y, 0.47], [0.165, 0.165, 0.075]);
  }
  for (const i of node.closed) side(i).box('rail', -ROAD.outer, ROAD.outer, 0, ROAD.rail, 0.4, 0.5);
  for (const [i, half] of Object.entries(node.gates || {})) {
    const b = side(Number(i));
    for (const s of [-1, 1]) b.box('rail', ...[s * (half - 0.004), s * (half + 0.03)].sort((p, q) => p - q), 0, ROAD.rail, ROAD.inner, ROAD.outer);
    if (half === ROAD.ramp) b.box('deck', -half, half, 0, ROAD.deck - 0.002, ROAD.inner - 0.02, ROAD.inner + 0.01);
  }
  return g.children.length ? g : null;
}

export class LinkView {
  constructor(scene, worldPos) {
    this.group = new THREE.Group();
    this.worldPos = worldPos;
    this.key = '';
    scene.add(this.group);
  }

  // Bağlantıları tazeler; planı döndürür (açılar, köşeler, kapısı bağlı yapılar, yol kapıları).
  update(structures) {
    const key = structures.map((s) => `${s.type}${s.x},${s.z},${s.rot || 0},${s.status}${s.uid}`).join('|');
    if (key === this.key) return this.plan;
    this.key = key;
    this.plan = planLinks(structures);
    this.group.clear(); // geometri ve malzeme ortaktır, silinmez
    const place = (g, s) => { const p = this.worldPos(s.x, s.z); g.position.set(p.x, 0, p.z); this.group.add(g); };
    for (const l of this.plan.links) {
      const g = linkParts(l, this.plan);
      g.rotation.y = l.dir * (Math.PI / 2);
      place(g, l.from);
    }
    for (const node of this.plan.nodes.values()) {
      const g = nodeParts(node);
      if (g) place(g, node.s);
    }
    return this.plan;
  }
}

// Yol modelinin yan korkuluğunda açıklık: verilen aralığa düşen yüzeyler çizilmez.
// Dönen fonksiyon açıklıkları ayarlar: (+x yarım genişliği, −x yarım genişliği); 0 = kapalı.
export function makeRailGates(model) {
  const gates = { value: new THREE.Vector2(0, 0) };
  model.updateMatrixWorld(true);
  model.traverse((o) => {
    if (!o.isMesh) return;
    const toNode = { value: o.matrixWorld.clone() };
    for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uGates = gates; shader.uniforms.uToNode = toNode;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform mat4 uToNode; varying vec3 vNodePos;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNodePos = (uToNode * vec4(position, 1.0)).xyz;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform vec2 uGates; varying vec3 vNodePos;')
          .replace('void main() {', `void main() {
            float gate = vNodePos.x > 0.0 ? uGates.x : uGates.y;
            if (abs(vNodePos.x) > ${ROAD.inner.toFixed(3)} && abs(vNodePos.z) < gate) discard;`);
      };
      mat.customProgramCacheKey = () => 'rail-gates';
    }
  });
  return (px, nx) => gates.value.set(px, nx);
}
